import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {readRows} from '../tools/check-copy.mjs';
import {adminEnvironment} from './helpers/admin-environment.mjs';

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n');
const guide = 'docs/localization/README.md';
const aiGuide = 'docs/localization/ai-language-pack.md';
const indexPath = 'docs/localization/messages.jsonl';
const data = read(indexPath).trimEnd().split('\n').map(JSON.parse);
const exampleRows = read(aiGuide).match(/```jsonl\n([\s\S]+?)\n```/)[1];
const exampleJson = read(aiGuide).match(/```json\n([\s\S]+?)\n```/)[1];

test('ガイドの追加パック例だけで英語とフランス語を選べ、欠訳は英語になる',()=>{
  const example=read(guide).match(/```js\n([\s\S]+?)\n```/);
  assert.ok(example,'追加パックの実行例');
  const source={'Code.gs':read('Code.gs'),'Administration.gs':read('Administration.gs'),'Fr.gs':example[1]};
  const {c}=adminEnvironment({source});
  assert.deepEqual(Array.from(c.availableLanguages_()),['en','fr']);
  assert.equal(c.text_('fr','common.grading'),'Évaluation');
  assert.equal(c.text_('fr','common.gradingLink'),'Évaluation');
  assert.equal(c.text_('fr','common.refresh'),c.text_('en','common.refresh'));
});

test('両方のREADMEから他言語ガイドと再生成可能な対訳へ進める',()=>{
  for(const root of ['README.md','README.ja.md']) assert.ok(read(root).includes('('+guide+')'));
  assert.match(read(guide),/\]\(messages\.jsonl\)/);
  for(const doc of [guide,aiGuide])for(const [,path] of read(doc).matchAll(/\]\(([^)]+)\)/g))assert.ok(existsSync(join(dirname(doc),path)),path);
  const check=spawnSync(process.execPath,['tools/export-localization.mjs','--check'],{encoding:'utf8'});
  assert.equal(check.status,0,check.stderr);
});

test('AI向け資料は辞書の全ID・原文・単複・変数を保持し、参照先は辞書定義の外にある',()=>{
  const code=read('Code.gs');
  assert.equal(new Set(data.map(r=>r.id)).size,data.length);
  assert.deepEqual(data.map(({id,ja,en})=>[id,ja,en]),readRows(code,read('Ja.gs')));
  const source=Object.fromEntries(['Setting.html','Scoring.html','Code.gs','Administration.gs'].map(f=>[f,read(f).split('\n')]));
  const start=source['Code.gs'].findIndex(l=>l.startsWith('const MESSAGE_ROWS_ = '));
  const end=source['Code.gs'].indexOf('];',start);
  for(const {id,scope,ja,hint,variables,references} of data){
    assert.equal(scope,id.split('.')[0]);
    assert.ok(hint,id);
    assert.deepEqual(variables,[...new Set([...ja.matchAll(/\{(\w+)\}/g)].map(m=>m[1]))].sort());
    for(const ref of references){
      const [file,line]=ref.split(':');
      assert.ok(file!=='Code.gs'||line-1<start||line-1>end,ref);
      assert.ok(source[file][line-1].includes(id.replace(/^common\.recovery\./,'')),ref);
    }
  }
  assert.ok(data.find(r=>r.id==='sheet.greeting').references.some(s=>s.startsWith('Code.gs:')));
});

test('翻訳対象は用途で区別し、同名のCSV列と説明、動的な通知を残す',()=>{
  const targets=new Map(data.map(r=>[r.id,r.translatable]));
  for(const [id,flag] of targets)assert.equal(typeof flag,'boolean',id);
  for(const id of [
    'sheet.classes','sheet.students','sheet.mapping','sheet.templates','sheet.feedbackPosts','sheet.errors',
    'sheet.system','sheet.evaluation','sheet.oldSystem','sheet.sync','sheet.visible','sheet.management',
    'sheet.content','sheet.postingStatus','sheet.posted','sheet.notPosted','sheet.failed','sheet.mappingCreated',
    'common.firstSlot','common.lastSlot','common.totalToken','setting.sheetLanguage','setting.sheetLanguageLabel',
    'sheet.languageSave','setting.switchLanguage','setting.newStatus','guide.deploy'
  ])assert.equal(targets.get(id),false,id);
  for(const id of [
    'common.grading','common.gradingLink','common.recovery.RETURN_CHECK','setting.contentLanguage','setting.rateLimit',
    'scoring.selected','templates.copy.usePlainTextWithoutTabsInsert','sheet.menu.templatesLink','sheet.syncNote',
    'sheet.outputNote','sheet.statusNote','sheet.conflict','sheet.name','sheet.email','sheet.gradeNumber',
    'notification.repeats','notification.action.unknown','sheet.formTemplate','sheet.formDescription',
    'sheet.dateQuestion','sheet.dateHelp','sheet.replyExample','sheet.greeting','sheet.feedbackTitle'
  ])assert.equal(targets.get(id),true,id);
});

test('依頼文の3件は配布する翻訳対象の原文と一致し、訳例も全変数を維持する',()=>{
  const rows=exampleRows.split('\n').map(JSON.parse),draft=JSON.parse(exampleJson);
  assert.deepEqual(rows.map(r=>r.id),['common.grading','sheet.greeting','notification.ungraded']);
  assert.deepEqual(Object.keys(draft).sort(),rows.map(r=>r.id).sort());
  for(const {id,en,ja,translatable} of rows){
    const source=data.find(r=>r.id===id);
    assert.equal(translatable,true,id);
    assert.equal(source.translatable,true,id);
    assert.deepEqual([en,ja],[source.en,source.ja],id);
    for(const text of typeof en==='string'?[en]:Object.values(en.forms)){
      assert.deepEqual(draft[id].match(/\{\w+\}/g),text.match(/\{\w+\}/g),id);
    }
  }
});

test('配布用の検品コマンドは掲載例と分割した翻訳を原文の対象IDに照合する',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'turret-pack-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  function save(name,text){
    const path=join(dir,name);
    writeFileSync(path,text);
    return path;
  }
  const source=save('batch.jsonl',exampleRows);
  function check(expected,...drafts){
    const files=drafts.map((text,i)=>save(i+'.json',text));
    return spawnSync(process.execPath,['tools/export-localization.mjs','--check-pack',expected,...files],{encoding:'utf8'});
  }
  const draft=JSON.parse(exampleJson);
  const first=JSON.stringify({'common.grading':'Une "note" : 1'});
  delete draft['common.grading'];
  const rest=JSON.stringify(draft);
  const duplicate=read(aiGuide).match(/`(\{"common\.grading":[^\n`]+\})`/)[1];
  assert.deepEqual(JSON.parse(duplicate),{'common.grading':'Évaluation'});
  for(const [name,error,...inputs] of [
    ['ID不足',/Missing.*common\.grading/,rest],
    ['エスケープした同値の重複',/Duplicate.*common\.grading/,duplicate,rest],
    ['ファイルをまたぐ重複',/Duplicate.*common\.grading/,first,exampleJson],
    ['未知ID',/Unexpected.*common\.unknown/,exampleJson.replace('common.grading','common.unknown')],
    ['対象外の固定タブ',/Unexpected.*sheet\.classes/,exampleJson.replace('common.grading','sheet.classes')],
    ['変数欠落',/Placeholder.*sheet\.greeting/,exampleJson.replace('{name}','')],
    ['変数の重複',/Placeholder.*notification\.ungraded/,exampleJson.replace('{count}','{count}{count}')],
    ['不正なJSON',/Invalid JSON/,exampleJson.slice(0,-1)],
    ['文字列以外',/string.*common\.grading/,exampleJson.replace('"Évaluation"','42')]
  ])await t.test(name,()=>{
    const result=check(source,...inputs);
    assert.notEqual(result.status,0);
    assert.match(result.stderr,error);
  });
  for(const inputs of [[exampleJson],[first,rest]]){
    const result=check(source,...inputs);
    assert.equal(result.status,0,result.stderr);
    assert.match(result.stdout,/3 messages/);
  }
  const full=Object.fromEntries(data.filter(r=>r.translatable).map(r=>[r.id,r.ja]));
  const result=check(indexPath,JSON.stringify(full));
  assert.equal(result.status,0,result.stderr);
});

test('対訳はIDで照合し、パックの並べ替えを許しつつ重複・欠落・未知IDを検出する',()=>{
  const code=read('Code.gs'),ja=read('Ja.gs');
  const entry=ja.match(/^ *"common\.grading": *"採点",$/m)?.[0];
  assert.ok(entry);
  const other=ja.match(/^ *"common\.refresh": *"[^"]+",$/m)[0];
  const rows=readRows(code,ja);
  assert.deepEqual(readRows(code,ja.replace(entry,'@@@').replace(other,entry).replace('@@@',other)),rows);
  assert.throws(()=>readRows(code,ja.replace(entry,entry+'\n'+entry)),/重複/);
  assert.throws(()=>readRows(code,ja.replace(entry,'')),/日本語欠落.*common\.grading/);
  assert.throws(()=>readRows(code,ja.replace(entry,entry+'\n'+entry.replace('grading','unknown'))),/英語欠落.*common\.unknown/);
  assert.throws(()=>readRows(code,''),/Ja\.gs/);
});
