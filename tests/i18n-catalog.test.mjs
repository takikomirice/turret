import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
import {adminEnvironment,plain} from './helpers/admin-environment.mjs';
import {legacyLanguageFixture} from './helpers/legacy-language.mjs';

const checker='./tools/check-copy.mjs';
const audit=existsSync(checker)?await import('../tools/check-copy.mjs'):{};
test('長いクラス名を原文のまま保ち、未採点と重複組を独立に数える',()=>{
  const {c}=adminEnvironment();
  const className='10A – '+ 'Experimental Science & Technology '.repeat(5)+'{sets}';
  for(const ungraded of [0,1,7])for(const sets of [0,1,2]){
    const args={className,ungraded,sets};
    assert.ok(c.text_('ja','notification.repeats',args).startsWith(className+'　未採点'+ungraded+'件。ほかに、同じ授業日の重複回答が'+sets+'組'));
    const en=c.text_('en','notification.repeats',args);
    assert.ok(en.startsWith(className+' has '+ungraded+' ungraded response'+(ungraded===1?'':'s')+
      ' and '+sets+' additional set'+(sets===1?'':'s')+' of repeat submissions'));
  }
});
const core=Object.fromEntries(['Code.gs','Administration.gs','Setting.html','Scoring.html']
  .map(name=>[name,readFileSync(name,'utf8')]));
const jaSource=readFileSync('Ja.gs','utf8');
const source={...core,'Ja.gs':jaSource};
const pack={language:'fr',label:'Français',messages:{'common.grading':'Évaluation'}};
function withPack(value) {
  const file='function turretLanguagePack_(){return JSON.parse('+JSON.stringify(JSON.stringify(value))+');}';
  return adminEnvironment({source:{...core,'Fr.gs':file}});
}
function htmlService(c){
  c.ScriptApp.getScriptId=()=> 'local';
  c.HtmlService={createHtmlOutputFromFile:name=>({content:source[name+'.html'],getContent(){return this.content;},setContent(value){this.content=value;return this;}})};
}

for(const withJa of [false,true])test('英語本体と旧データの識別を維持する withJa='+withJa,()=>{
  const {c}=adminEnvironment({withJa});
  assert.equal(c.text_('ja','common.grading'),withJa?'採点':'Grading');
  assert.equal(c.text_('en','common.grading'),'Grading');
  assert.deepEqual(plain(c.availableLanguages_()),withJa?['en','ja']:['en']);
  assert.equal(c.effectiveLanguage_('ja'),withJa?'ja':'en');
  assert.equal(c.effectiveLanguage_('fr'),'en');
  assert.equal(c.messages_('ja','common')['common.grading'],withJa?'採点':'Grading');
  for(const language of ['ja','en']){
    const {tabs,...expected}=legacyLanguageFixture(language);
    assert.deepEqual(plain(c.sheetSchema_(language)),expected);
  }
  assert.equal(c.resolveColumns_(c.sheetSchema_('en'),['授業の日付を入力してください'],{dateHeader:''}).dateHeader,0);
  assert.equal(c.resolveColumns_(c.sheetSchema_('en'),['授業日'],{dateHeader:''}).dateHeader,0);
  if(!withJa){
    assert.match(c.recoveryError_('APP_BUSY','旧版の日本語').message,/Another operation/);
    htmlService(c);
    const html=c.createAppHtmlOutput_('Setting').getContent();
    const initial=JSON.parse(html.match(/id="turret-initial">([\s\S]*?)<\/script>/)[1]);
    assert.equal(initial.language,'en');
    assert.equal(initial.requestedLanguage,undefined);
  }
});

test('パックを先に置いても必要になるまで実行せず、同じ実行では1回だけ読む',()=>{
  const first='let calls=0; function turretLanguagePack_(){calls++;return '+JSON.stringify(pack)+';}';
  const {c}=adminEnvironment({source:{'Another.gs':first,...core}});
  assert.equal(c.text_('en','common.grading'),'Grading');
  assert.equal(vm.runInContext('calls',c),0);
  assert.deepEqual(plain(c.availableLanguages_()),['en','fr']);
  assert.equal(c.text_('fr','common.grading'),'Évaluation');
  assert.equal(c.text_('fr','common.refresh'),'Refresh');
  assert.equal(c.text_('ja','common.grading'),'Grading');
  assert.equal(c.messages_('fr','common')['common.grading'],'Évaluation');
  assert.equal(c.messages_('fr','common')['common.refresh'],'Refresh');
  assert.equal(c.text_('fr','notification.ungraded',{count:1}),'1 ungraded response');
  assert.equal(c.text_('fr','notification.ungraded',{count:0}),'0 ungraded responses');
  assert.equal(vm.runInContext('calls',c),1);
  const reversed=adminEnvironment({source:{'Ja.gs':jaSource,...core}}).c;
  assert.equal(reversed.text_('ja','common.grading'),'採点');
  assert.deepEqual(plain(adminEnvironment({source:core}).c.availableLanguages_()),['en']);
});

test('パックの訳は物理列・旧状態の判定に影響しない',()=>{
  const {c}=withPack({language:'ja',label:'日本語',messages:{
    'sheet.email':'連絡先','sheet.oldSystem':'別名','sheet.posted':'未','sheet.dateQuestion':'いつ？'
  }});
  assert.equal(c.text_('ja','sheet.email'),'連絡先');
  assert.equal(c.sheetSchema_('ja').headers.students[1],'メールアドレス');
  assert.equal(c.sheetSchema_('ja').status.posted,'済');
  assert.equal(c.sheetDefinitions_().get('フォーム管理').key,'legacySystem');
  assert.equal(c.resolveColumns_(c.sheetSchema_('ja'),['授業の日付を入力してください','いつ？'],{dateHeader:''}).dateHeader,0);
});

test('不正なパック・例外・予約キー・変数の破損は拒否し、英語の起動と辞書を保つ',()=>{
  for(const value of [null,[],...['en','EN','fr-FR','constructor','_','fr ','',12].map(language=>({...pack,language})),
    {...pack,label:''},{...pack,label:{}},...[[],{},null,'text',{'common.grading':3},{'common.grading':''},
      {'common.grading':{by:[],forms:{}}},{'common.unknown':'?'},
      {'sheet.greeting':'Bonjour'},{'sheet.greeting':'{name}{name}'},{'sheet.greeting':'{prenom}'},
      {'common.grading':'{bad-name}'},...['__proto__','toString','constructor','prototype'].map(key=>({[key]:'polluted'}))
    ].map(messages=>({...pack,messages}))]){
    const {c}=withPack(value);
    assert.deepEqual(plain(c.availableLanguages_()),['en'],JSON.stringify(value));
    assert.equal(c.text_('en','common.grading'),'Grading');
    assert.equal(c.text_('fr','common.grading'),'Grading');
  }
  const {c}=adminEnvironment({source:{...core,'Bad.gs':'function turretLanguagePack_(){throw Error("failed");}'}});
  assert.deepEqual(plain(c.availableLanguages_()),['en']);
  assert.equal(c.text_('ja','common.grading'),'Grading');
});

test('表示初期値は希望言語・有効言語・表示名を分け、パックの取り外しでも希望を保持する',()=>{
  const key='TURRET_DISPLAY_V1',prefs={language:'fr',theme:'dark'};
  const label='Français </script> & <b> $& \u2028\u2029';
  const installed=withPack({...pack,label}),removed=adminEnvironment({source:core});
  for(const e of [installed,removed]){
    e.c.Session.getEffectiveUser=e.c.Session.getActiveUser=()=>({getEmail:()=> 'teacher@example.invalid'});
    htmlService(e.c);
  }
  installed.c.Session.getActiveUserLocale=()=> 'fr-FR';
  assert.equal(installed.c.sheetMenuLanguage_(),'fr');
  installed.c.saveDisplayPreferences(prefs);
  removed.userProps.set(key,installed.userProps.get(key));
  for(const {c} of [installed,removed]){
    const fr=c===installed.c;
    assert.deepEqual(plain(c.getDisplayPreferences()),prefs);
    assert.equal(c.savedDisplayLanguage_(),fr?'fr':'en');
    assert.equal(c.adminLanguage_('fr'),fr?'fr':'en');
    const html=c.createAppHtmlOutput_('Setting',c.getDisplayPreferences()).getContent();
    const initial=html.match(/id="turret-initial">([\s\S]*?)<\/script>/)[1];
    assert.doesNotMatch(initial,/[<>&\u2028\u2029]/);
    const data=JSON.parse(initial);
    assert.equal(data.requestedLanguage,'fr');
    assert.equal(data.language,fr?'fr':'en');
    assert.deepEqual(data.languages,fr?['en','fr']:['en']);
    assert.deepEqual(data.languageLabels,fr?{en:'English',fr:label}:{en:'English'});
    const messages=JSON.parse(html.match(/id="turret-messages">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(Object.keys(messages),data.languages);
    assert.equal(messages[data.language]['common.grading'],fr?'Évaluation':'Grading');
  }
  removed.c.saveDisplayPreferences({language:'fr',theme:'light'});
  assert.throws(()=>removed.c.saveDisplayPreferences({language:'ja',theme:'dark'}),/INVALID_DISPLAY/);
  installed.userProps.set(key,removed.userProps.get(key));
  assert.deepEqual(plain(installed.c.getDisplayPreferences()),{language:'fr',theme:'light'});
  assert.equal(installed.c.savedDisplayLanguage_(),'fr');
});

test('クラス名は再置換せず、未採点数と重複組数を独立に数える',()=>{
  const {c}=adminEnvironment();
  assert.equal(typeof c.text_,'function');
  const className='$&<学級> "\' \n{sets} $1';
  for(const ungraded of [0,1,2]) for(const sets of [0,1,2]) {
    const args={className,ungraded,sets};
    const en=c.text_('en','notification.repeats',args);
    assert.ok(en.startsWith(className+' has '+ungraded+' ungraded '+['responses','response','responses'][ungraded]+
      ' and '+sets+' additional '+['sets','set','sets'][sets]+' of repeat submissions to review.'));
    assert.ok(c.text_('ja','notification.repeats',args).startsWith(className+'　未採点'+ungraded+'件。ほかに、同じ授業日の重複回答が'+sets+'組'));
  }
  for(const [remaining,pending,phrase] of [[1,0,'1 post '],[2,1,'1 wasn’t attempted'],[4,3,'Of the 4 posts left, 1 hit the limit and 3 weren’t attempted.']])
    assert.ok(c.text_('en','setting.rateLimit',{remaining,limited:1,pending}).includes(phrase));
});

test('未登録訳は英語を使い、両言語の欠落・引数不足・継承キーは共通エラーを返す',()=>{
  const {c}=withPack({language:'ja',label:'日本語',messages:{'common.error':'エラー'}});
  assert.equal(typeof c.messages_,'function');
  assert.equal(c.text_('ja','common.grading'),'Grading');
  vm.runInContext('MESSAGE_INDEX_',c).delete('common.grading');
  const error=c.messages_('ja','common')['common.error'];
  assert.equal(error,'エラー');
  for(const key of ['common.grading','missing','__proto__','constructor','notification.repeats'])
    assert.equal(c.text_('ja',key),error);
  assert.equal(c.text_('fr','common.refresh'),'Refresh');
});

for(const [page,sections] of [['Setting',['setting']],['Scoring',['scoring','templates']],['Templates',['templates']]]) {
  test(page+' は共通辞書を一度だけ配信し各文書の専用辞書をJSONとして復元できる',()=>{
    const attack='</ScRiPt><script>alert("x")</script> & $& $1 \u2028\u2029\n';
    const {c,props}=withPack({language:'ja',label:'日本語',messages:{'common.error':attack,'common.grading':'採点'}});
    htmlService(c);
    props.set('APP_CONFIG','private-name@example.invalid');
    assert.equal(typeof c.messages_,'function');
    const html=c.createAppHtmlOutput_(page).getContent();
    const scripts=[...html.matchAll(/<script type="application\/json" id="turret-messages">([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length,sections.length);
    for(const [i,match] of scripts.entries()) {
      assert.doesNotMatch(match[1],/[<>&\u2028\u2029]|private-name/);
      const data=JSON.parse(match[1]);
      assert.deepEqual(Object.keys(data).sort(),['en','ja']);
      for(const lang of ['en','ja']) {
        assert.deepEqual(new Set(Object.keys(data[lang]).map(k=>k.split('.')[0])),new Set(i===0?['common',sections[i]]:[sections[i]]));
        if(i===0)assert.equal(data[lang]['common.grading'],lang==='ja'?'採点':'Grading');
      }
      if(i===0)assert.equal(data.ja['common.error'],attack);
    }
  });
}

test('辞書の重複、片言語の欠落、変数の増減、数の誤りを一箇所ずつ検出する',()=>{
  assert.equal(typeof audit.checkRows,'function');
  function change(mutate,expected) {
    const rows=audit.readRows(source['Code.gs'],jaSource);
    const row=rows.find(([key])=>key==='notification.repeats');
    mutate(row,rows);
    assert.throws(()=>audit.checkRows(rows),expected);
  }
  change((r,rows)=>rows.push(r),/重複/);
  change(r=>r[1]='',/日本語/);
  change(r=>r[2]=null,/英語/);
  change(r=>r[1]+='{other}',/変数/);
  change(r=>r[1]+='{bad-name}',/変数/);
  change(r=>r[1]=r[1].replace('{sets}',''),/変数/);
  change(r=>r[2].by[0]=['ungraded'],/単複/);
  change(r=>r[2].forms.one_other=r[2].forms.other_other,/単複/);
  change(r=>r[2].forms.one_one=r[2].forms.one_one.replace('response and','responses and')+'!',/単複/);
  change(r=>delete r[2].forms.one_one,/単複/);
});

test('再生成で旧判定を外し、追加監査の照合値は対象の訳に固定する',()=>{
  const report=readFileSync('docs/reports/i18n-copy.md','utf8');
  const rows=audit.readRows(source['Code.gs'],jaSource);
  const entry=rows.find(([key])=>key==='common.manage');
  entry[2]='Administration';
  const changed=audit.inspectCopy(source,report,rows,true);
  assert.equal(changed.approvedTerms,21);
  const stamp=changed.report.match(/\|common.manage\|Code.gs (\w+)\|/)[1];
  const reviewed=changed.report+'|common.manage|'+stamp+'|試験用|承認|承認|採用|\n';
  assert.equal(audit.inspectCopy(source,reviewed,rows,true).unreviewed,changed.unreviewed-1);
  entry[1]='管理画面';
  assert.throws(()=>audit.inspectCopy(source,reviewed,rows,true),/再判定/);
});

test('台帳更新でも原稿の削除・未登録キーの参照は通らず、改行コードは判定に影響しない',()=>{
  const report=readFileSync('docs/reports/i18n-copy.md','utf8');
  const rows=audit.readRows(source['Code.gs'],jaSource);
  const unknown={...source,'Administration.gs':source['Administration.gs']+"\nfunction guide(lang){return text_(lang,'common.unknown');}"};
  assert.throws(()=>audit.inspectCopy(unknown,report,rows,true),/未登録.*common.unknown/);
  assert.throws(()=>audit.inspectCopy(source,report,rows.filter(([id])=>id!=='common.load'),true),/監査.*common.load/);
  assert.doesNotThrow(()=>audit.inspectCopy(source,report.replace(/\r?\n/g,'\r\n')));
});

test('管理画面は辞書IDと日本語の既定文を照合し、別の文字列を除外しない',()=>{
 const keys=new Set(audit.readRows(source['Code.gs'],jaSource).map(([id])=>id));
 const scan=fragment=>audit.extractCopy({...source,'Setting.html':'<script>'+fragment+'</script>'},keys).filter(r=>r.file==='Setting.html');
 assert.throws(()=>scan('ui("setting.unknownKey","案内")'),/未登録/);
 assert.throws(()=>scan('ui("setting.step.template","別の案内")'),/不一致/);
 assert.deepEqual(scan('ui("setting.step.template","メッセージ");show("未登録の案内")').map(r=>r.text),['未登録の案内']);
});

test('分割した属性や埋め込みスクリプトから本文を抜き、式の長さによる行ずれを防ぐ',()=>{
  const entries=audit.extractCopy({
    'Setting.html':"<script>view='<a href=\"'+url+'\" target=\"_blank\">管理画面</a>'; field='\" placeholder=\"例：点数\">';</script>",
    'Scoring.html':'<script>markup='+String.fromCharCode(96)+'<b>$'+'{values.map(format).join()}</b>\n<h2>入力欄</h2>'+String.fromCharCode(96)+'</script>',
    'Administration.gs':"const status='document.getElementById(\"status\").textContent=ok?\"コピーしました\":\"再試行\";';",
    'Code.gs':''
  });
  assert.deepEqual(entries.map(e=>e.text).sort(),['管理画面','例：点数','コピーしました','再試行','入力欄'].sort());
  assert.deepEqual(entries.find(e=>e.text==='入力欄').lines,[2]);
});

test('承認済み原稿の改変、両言語で揃った変数変更、場面の削除も古い判定で通さない',()=>{
  assert.equal(typeof audit.inspectCopy,'function');
  const report=readFileSync('docs/reports/i18n-copy.md','utf8');
  const baseline=audit.inspectCopy(source,report);
  assert.equal(baseline.approvedScenes,18);
  assert.equal(baseline.approvedTerms,22);
  assert.equal(baseline.unreviewed,0);
  const missing=report.trimEnd().split('\n').slice(0,-1).join('\n')+'\n';
  assert.equal(audit.inspectCopy(source,missing,undefined,true).unreviewed,1);
  const changed=report.trimEnd().replace(/\|承認\|承認\|採用\|$/, '|承認|未|未監査|');
  assert.equal(audit.inspectCopy(source,changed,undefined,true).unreviewed,1);
  const stale=report.replace(/(\|sheet.mappingCreated\|)[a-f0-9]{16}\|/,'$1outdated|');
  assert.throws(()=>audit.inspectCopy(source,stale,undefined,true),/監査版が古い/);
  assert.equal(baseline.untranslated,0);
  assert.ok(baseline.verifiedLocations>0);
  const rows=audit.readRows(source['Code.gs'],jaSource);
  const mutate=fn=>{
    const changed=structuredClone(rows);
    fn(changed);
    return audit.inspectCopy(source,report,changed);
  };
  assert.throws(()=>mutate(rows=>rows.find(([k])=>k==='common.grading')[2]='Score'),/監査/);
  assert.throws(()=>mutate(rows=>rows.find(([k])=>k==='common.grading')[1]='評点'),/監査/);
  assert.throws(()=>mutate(rows=>{
    const row=rows.find(([k])=>k==='notification.repeats');
    row[1]=row[1].replace('{className}','{course}');
    for(const form in row[2].forms) row[2].forms[form]=row[2].forms[form].replace('{className}','{course}');
  }),/監査/);
  assert.throws(()=>mutate(rows=>rows.splice(rows.findIndex(([k])=>k==='common.grading'),1)),/監査/);
});

test('本文・属性・ヘルプ・動的HTML・メモ・例外・通知を拾い、コメントとログは含めない',()=>{
  assert.equal(typeof audit.extractCopy,'function');
  const fragments={
    'Setting.html':'<h1>新しい画面</h1><button title="説明です" aria-label="選択する" data-help-body="手順です">Apply</button>'+
      '<script>box.innerHTML = '+String.fromCharCode(96)+'<b>残り$'+'{count}件</b>'+String.fromCharCode(96)+'; // 対象外の注釈\n</script>',
    'Scoring.html':'<script>if (x) throw Error("保存エラー");</script>',
    'Code.gs':"function reminderMessage_(){return '通知メール';} Logger.log('対象外のログ');",
    'Administration.gs':"sheet.setNote('列の説明');"
  };
  const entries=audit.extractCopy(fragments);
  for(const value of ['新しい画面','説明です','選択する','手順です','Apply','残り{count}件','保存エラー','通知メール','列の説明'])
    assert.ok(entries.some(entry=>entry.text===value),value);
  assert.doesNotMatch(JSON.stringify(entries),/対象外|innerHTML|<button/);
  const report=readFileSync('docs/reports/i18n-copy.md','utf8');
  for(const [file,fragment] of Object.entries(fragments))
    assert.throws(()=>audit.inspectCopy({...source,[file]:source[file]+'\n'+fragment},report),/未登録/);
});

test('通常検査と厳格検査で台帳が一致し、未翻訳・未監査が残っていない',()=>{
  const run=(...args)=>spawnSync(process.execPath,[checker,...args],{encoding:'utf8'});
  const normal=run();
  assert.equal(normal.status,0,normal.stderr);
  const strict=run('--strict');
  assert.equal(strict.status,0,strict.stderr);
  assert.match(strict.stdout,/未翻訳候補 0件、辞書の未監査 0件/);
});

test('採点と単独テンプレートの明示キーだけを照合し、隣の日本語は残す',()=>{
 const keys=new Set(audit.readRows(source['Code.gs'],jaSource).map(([id])=>id));
 const scan=html=>audit.extractCopy({...source,'Scoring.html':html},keys).filter(r=>r.file==='Scoring.html');
 assert.throws(()=>scan('<script>ui("scoring.title","別のタイトル")</script>'),/不一致/);
 assert.throws(()=>scan('<span data-copy="templates.missing">別のタイトル</span>'),/未登録/);
 const rows=scan('<span data-copy="common.saveAll">まとめて保存</span><b>別の案内</b><input data-copy-title="common.saveAll" title="まとめて保存"><p>まとめて保存</p>');
 assert.deepEqual(rows.map(r=>r.text).sort(),['まとめて保存','別の案内'].sort());
 assert.ok(scan('<span data-copy="common.saveAll">意図しない別の案内</span>').some(r=>r.text==='意図しない別の案内'));
});

test('英語辞書の通常文と単複の全組合せで和文文字・和文記号を拒否する',()=>{
 const rows=audit.readRows(source['Code.gs'],jaSource);
 for(const token of ['日本語','はい','シート','・','。','「','、','（','＋','　','〜','ｱ']){
  const next=structuredClone(rows);
  next.find(([id])=>id==='common.language')[2]+=token;
  assert.throws(()=>audit.checkRows(next),/英語.*common.language/);
 }
 for(const name of ['one_one','one_other','other_one','other_other']){
  const next=structuredClone(rows);
  next.find(([id])=>id==='notification.repeats')[2].forms[name]+='。';
  assert.throws(()=>audit.checkRows(next),/英語.*notification.repeats/);
 }
 assert.doesNotThrow(()=>audit.checkRows(rows));
});
