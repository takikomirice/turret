import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {readRows} from '../tools/check-copy.mjs';
import {adminEnvironment} from './helpers/admin-environment.mjs';

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n');
const guide = 'docs/localization/README.md';

test('ガイドの追加パック例だけで英語とフランス語を選べ、欠訳は英語になる',()=>{
  const example=read(guide).match(/```js\n([\s\S]+?)\n```/);
  assert.ok(example,'追加パックの実行例');
  const source={'Code.gs':read('Code.gs'),'Administration.gs':read('Administration.gs'),'Fr.gs':example[1]};
  const {c}=adminEnvironment({source});
  assert.deepEqual(Array.from(c.availableLanguages_()),['en','fr']);
  assert.equal(c.text_('fr','common.grading'),'Évaluation');
  assert.equal(c.text_('fr','common.refresh'),c.text_('en','common.refresh'));
});

test('両方のREADMEから他言語ガイドと再生成可能な対訳へ進める',()=>{
  for(const root of ['README.md','README.ja.md']) assert.ok(read(root).includes('('+guide+')'));
  assert.match(read(guide),/\]\(messages\.jsonl\)/);
  for(const [,path] of read(guide).matchAll(/\]\(([^)]+)\)/g))assert.ok(existsSync(join(dirname(guide),path)),path);
  const check=spawnSync(process.execPath,['tools/export-localization.mjs','--check'],{encoding:'utf8'});
  assert.equal(check.status,0,check.stderr);
});

test('AI向け資料は辞書の全ID・原文・単複・変数を保持し、参照先は辞書定義の外にある',()=>{
  const code=read('Code.gs');
  const data=read('docs/localization/messages.jsonl').trimEnd().split('\n').map(line=>JSON.parse(line));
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
