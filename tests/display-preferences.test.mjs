import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {client,owner} from './helpers/display-client.mjs';
import {plain} from './helpers/admin-environment.mjs';

const key='TURRET_DISPLAY_V1';
const en={language:'en',theme:'system'},ja={language:'ja',theme:'dark'};
const turn=()=>new Promise(resolve=>setImmediate(resolve));
const pack={language:'fr',label:'Français <test>',messages:{'common.grading':'Évaluation','setting.title':'Réglages'}};

for(const page of ['Setting','Scoring','Templates']){
 test(page+' は日本語パックを外した間もテーマ変更で希望を失わず、再追加で戻る',async()=>{
  const p=client('ja-JP',page,null,{withJa:false,preferences:ja});
  assert.equal(p.doc.documentElement.lang,'en');
  p.calls[0].ok(p.server.getDisplayPreferences());await turn();
  assert.equal(p.context.turretDisplay.language,'en');
  assert.equal(p.status.textContent,'');
  assert.equal(p.calls.length,1);
  if(page==='Setting')assert.equal(p.cycle.hidden,true);
  if(page==='Scoring')assert.doesNotMatch(p.host.innerHTML,/data-display="language"|value="ja"/);
  p.choose('theme','light');
  assert.deepEqual(p.calls[1].args,[{language:'ja',theme:'light'}]);
  const preferences=p.server.saveDisplayPreferences(...p.calls[1].args);
  p.calls[1].ok(preferences);await turn();
  assert.equal(p.doc.documentElement.lang,'en');
  const restored=client('en-US',page,null,{preferences});
  assert.equal(restored.doc.documentElement.lang,'ja');
  assert.equal(restored.doc.documentElement.dataset.theme,'light');
 });
}

test('任意のパックをブラウザで選び、保存・再起動・管理画面の切替でも同じコードと表示名を使う',async()=>{
 const p=client('fr-FR','Setting',null,{pack});
 assert.equal(p.doc.title,'Réglages');
 p.calls[0].ok(null);await turn();
 assert.deepEqual(p.calls[1].args,[{language:'fr',theme:'system'}]);
 const preferences=p.server.saveDisplayPreferences(...p.calls[1].args);
 const next=client('en-US','Setting',null,{pack,preferences});
 next.calls[0].ok(preferences);await turn();
 assert.equal(next.doc.documentElement.lang,'fr');
 assert.equal(next.cycle.hidden,false);
 assert.match(next.cycle['aria-label'],/English/);
 next.host.click({target:{closest:()=>next.cycle}});
 assert.equal(next.doc.documentElement.lang,'en');
 assert.ok(next.cycle.title.includes(pack.label));
 next.host.click({target:{closest:()=>next.cycle}});
 assert.equal(next.doc.documentElement.lang,'fr');
});

test('採点の選択肢は配信された表示名をテキストとして使い、埋込では共通辞書と保存待ちを親と共有する',async()=>{
 const p=client('fr-FR','Scoring',null,{pack});
 assert.deepEqual(p.select.options.map(o=>[o.value,o.textContent,o.lang]),[['en','English','en'],['fr',pack.label,'fr']]);
 assert.doesNotMatch(p.host.innerHTML,/<test>/);
 p.calls[0].ok(en);await turn();
 const child=client('en-US','Scoring',p,{pack});
 p.events.focus();
 p.choose('language','fr');
 p.calls[1].ok(en);await turn();
 assert.equal(child.context.turretDisplay.text('common.grading'),'Évaluation');
 assert.equal(child.context.turretDisplay.text('templates.copy.slot1'),'Slot 1');
 assert.equal(child.calls.length,0);
 assert.deepEqual(p.calls[2].args,[{language:'fr',theme:'system'}]);
});

test('英語のみでの初回保存と、後から受け取った未導入の希望言語を区別する',async()=>{
 const p=client('ja-JP','Setting',null,{withJa:false});
 p.calls[0].ok(null);await turn();
 assert.deepEqual(p.calls[1].args,[en]);
 p.calls[1].ok(en);await turn();
 p.events.focus();p.calls[2].ok(ja);await turn();
 assert.equal(p.context.turretDisplay.language,'en');
 assert.equal(p.doc.documentElement.dataset.theme,'dark');
 p.choose('theme','light');
 assert.deepEqual(p.calls[3].args,[{language:'ja',theme:'light'}]);
});

test('本人だけが表示設定を読み書きでき、未設定・壊れた値・不正な選択を区別する',()=>{
  const {c,userProps}=owner();
  assert.equal(typeof c.getDisplayPreferences,'function');
  assert.equal(c.getDisplayPreferences(),null);
  for(const broken of ['{','null','[]','{"language":"fr!","theme":"dark"}','{"language":"ja","theme":"custom"}']) {
    userProps.set(key,broken);
    assert.equal(c.getDisplayPreferences(),null);
  }
  c.saveDisplayPreferences({...ja,other:'ignore'});
  assert.deepEqual(JSON.parse(userProps.get(key)),ja);
  assert.deepEqual(plain(c.getDisplayPreferences()),ja);
  for(const value of [null,{}, {language:'en-US',theme:'light'}, {language:'fr',theme:'dark'}, {language:'ja',theme:'auto'}])
    assert.throws(()=>c.saveDisplayPreferences(value));
  for(const user of ['','someone@example.invalid']) {
    c.Session.getActiveUser=()=>({getEmail:()=>user});
    assert.throws(()=>c.getDisplayPreferences(),/本人/);
    assert.throws(()=>c.saveDisplayPreferences(en),/本人/);
  }
  assert.deepEqual(JSON.parse(userProps.get(key)),ja);
});

test('表示設定の保存はシート・投稿・トリガーと無関係で、設定JSON取込と進捗に混ざらない',()=>{
  const {c,props,userProps,triggers}=owner();
  assert.equal(typeof c.saveDisplayPreferences,'function');
  const before=c.getAdminConsoleData(),snapshot=[...props];
  const app=c.SpreadsheetApp;
  c.SpreadsheetApp=c.Classroom=new Proxy({},{get(){throw Error('業務データへのアクセス');}});
  c.saveDisplayPreferences(ja);
  assert.deepEqual(plain(c.getDisplayPreferences()),ja);
  assert.deepEqual([...props],snapshot);
  c.SpreadsheetApp=app;
  const after=c.getAdminConsoleData();
  for(const name of ['ready','progress','revision','actionRevisions'])assert.deepEqual(plain(after[name]),plain(before[name]));
  const profile=JSON.parse(c.exportSettingsProfile(true).json);
  assert.doesNotMatch(JSON.stringify(profile),/TURRET_DISPLAY|displayPreferences|"theme"|"language"/);
  profile.displayPreferences=en;
  assert.throws(()=>c.applySettingsProfile(JSON.stringify(profile),after.revision),/未対応/);
  assert.deepEqual(JSON.parse(userProps.get(key)),ja);
  delete profile.displayPreferences;
  profile.config.messageTemplate='変更＜score＞';
  c.applySettingsProfile(JSON.stringify(profile),after.revision);
  assert.equal(c.getConfig_().messageTemplate,'変更＜score＞');
  assert.deepEqual(JSON.parse(userProps.get(key)),ja);
  assert.equal(triggers.length,0);
});

test('各文書にある固定の表示キーを配信辞書だけで日英表示できる',()=>{
  const {c}=owner();
  for(const page of ['Setting','Scoring','Templates']) {
    const docs=c.createAppHtmlOutput_(page).getContent().split('<template id="ruleBuilderTemplate">');
    let parent;
    for(const doc of docs) {
      const data=JSON.parse(doc.match(/id="turret-messages">([\s\S]*?)<\/script>/)[1]);
      parent??=data;
      const keys=[...doc.matchAll(/data-(?:copy(?:-aria|-title)?|display-title)="([a-zA-Z.0-9]+)"/g)].map(m=>m[1]);
      for(const key of keys)for(const lang of ['ja','en'])assert.ok((key.startsWith('common.')?parent:data)[lang][key],page+' '+lang+' '+key);
      assert.ok(keys.includes('common.language')&&keys.includes('common.theme'));
      if(page==='Setting') {
        assert.equal((doc.match(/<span data-display-controls/g)||[]).length,1);
        assert.ok(keys.includes('common.gradeExport')&&keys.includes('setting.license'));
      }
    }
  }
});

for(const [locale,language] of [['ja-JP','ja'],['en-US','en'],['fr','en'],[undefined,'en']]) {
  test('初回のブラウザ選択を保存する '+locale,async()=>{
    const p=client(locale);
    assert.equal(p.calls[0].method,'getDisplayPreferences');
    p.calls[0].ok(null);await turn();
    assert.equal(p.doc.documentElement.lang,language);
    assert.equal(p.calls[1].method,'saveDisplayPreferences');
    assert.deepEqual(p.calls[1].args,[{language,theme:'system'}]);
  });
}

for(const [page,title] of [['Setting','管理'],['Scoring','採点'],['Templates','採点テンプレ作成']]) {
  test(page+' は保存済み言語を優先し、別タブ復帰で入力と選択位置を保つ',async()=>{
    const p=client('fr',page);
    p.calls[0].ok(ja);await turn();
    assert.equal(p.doc.documentElement.lang,'ja');
    assert.equal(p.doc.documentElement.dataset.theme,'dark');
    assert.ok(p.doc.title.includes(title));
    assert.ok(p.heading.textContent.includes(title));
    assert.equal(p.calls.length,1);
    p.events.focus();p.events.focus();
    p.calls[2].ok(en);await turn();
    p.calls[1].ok(ja);await turn();
    assert.equal(p.doc.documentElement.lang,'en');
    assert.equal(p.doc.documentElement.dataset.theme,'system');
    assert.equal(p.controls[0].value,'en');
    assert.match(p.doc.title,/Grading|grading|Manage|Settings/);
    assert.equal(p.doc.activeElement,p.input);
    assert.equal(p.input.selectionStart,2);
    assert.equal(p.input.value,'未保存');
    assert.deepEqual(p.calls.map(c=>c.method),Array(3).fill('getDisplayPreferences'));
  });
}

test('保存を直列化し、切替前の読込と古い保存失敗は最新の表示を戻さない',async()=>{
  const p=client('ja');
  p.calls[0].ok(en);await turn();
  p.events.focus();
  p.choose('language','ja');p.choose('theme','light');p.choose('theme','dark');
  assert.equal(p.calls.length,3);
  assert.deepEqual(p.calls[2].args,[{language:'ja',theme:'system'}]);
  p.calls[1].ok(en);await turn();
  assert.equal(p.doc.documentElement.lang,'ja');
  assert.equal(p.controls[1].value,'dark');
  p.calls[2].fail(Error('private'));await turn();
  assert.deepEqual(p.calls[3].args,[ja]);
  p.calls[3].ok(ja);await turn();
  assert.equal(p.status.textContent,'');
  assert.equal(p.calls.length,4);
});

test('保存失敗は未保存を明示し、復帰時に選択を上書きせず再試行できる',async()=>{
  const p=client('fr');
  p.calls[0].ok(en);await turn();
  p.choose('language','ja');p.calls[1].fail(Error('private'));await turn();
  assert.match(p.status.textContent,/未保存|保存できません/);
  assert.doesNotMatch(p.status.textContent,/private/);
  p.events.focus();await turn();
  assert.equal(p.calls.length,2);
  p.events.click({target:{dataset:{displayRetry:''}}});
  assert.deepEqual(p.calls[2].args,[{language:'ja',theme:'system'}]);
  p.calls[2].ok(p.calls[2].args[0]);await turn();
  assert.equal(p.status.textContent,'');
});

test('埋込テンプレートは親の表示設定と保存キューを共有する',async()=>{
  const p=client('ja','Scoring');
  p.calls[0].ok(ja);await turn();
  const child=client('en','Scoring',p);
  assert.equal(child.doc.documentElement.lang,'ja');
  assert.equal(child.context.turretDisplay.text('common.grading'),'採点');
  child.choose('language','en');
  assert.equal(child.context.turretDisplay.text('common.grading'),'Grading');
  assert.equal(child.context.turretDisplay.text('templates.unknown'),p.context.turretDisplay.text('common.error'));
  assert.equal(p.doc.documentElement.lang,'en');
  assert.equal(child.controls[0].value,'en');
  assert.equal(child.calls.length,0);
  p.choose('theme','light');
  assert.equal(child.controls[1].value,'light');
  assert.equal(p.calls.length,2);
  p.calls[1].ok({language:'en',theme:'dark'});await turn();
  assert.deepEqual(p.calls[2].args,[{language:'en',theme:'light'}]);
});

test('表示設定の読込障害でも画面を開き、保存済みの値を上書きせず再取得する',async()=>{
  const {c}=owner();
  c.ScriptApp.getService=()=>({getUrl:()=>null});
  c.PropertiesService.getUserProperties=()=>{throw Error('private');};
  assert.match(c.doGet().title,/Settings/);
  const p=client('ja');
  p.calls[0].fail(Error('private'));await turn();
  assert.match(p.status.textContent,/読み込めません/);
  assert.equal(p.calls.length,1);
  p.events.click({target:{dataset:{displayRetry:''}}});
  assert.equal(p.calls[1].method,'getDisplayPreferences');
  p.calls[1].ok(en);await turn();
  assert.equal(p.doc.documentElement.lang,'en');
  assert.equal(p.status.textContent,'');
});

test('IME確定前に他画面の選択を描画せず、外観だけの変更で8手順と自動実行の可否を変えない',async()=>{
  const p=client('en');
  p.calls[0].ok(en);await turn();
  const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
  const context=vm.createContext(p.context);
  vm.runInContext(script,context);
  vm.runInContext("state.data={ready:true,progress:[...new Set([...requiredSteps,...steps.map(s=>s.id)])].map(id=>({id,state:'complete'}))}",context);
  const progress=()=>plain(vm.runInContext("[steps.length,steps.filter(s=>visibleProgress(s.id).state==='complete').length,automationReady()]",context));
  assert.deepEqual(progress(),[8,8,true]);
  p.events.compositionstart();p.events.focus();
  p.calls[1].ok(ja);await turn();
  assert.equal(p.doc.documentElement.lang,'en');
  p.events.compositionend();
  assert.equal(p.doc.documentElement.lang,'ja');
  p.choose('theme','light');
  assert.deepEqual(progress(),[8,8,true]);
  vm.runInContext("progressFor('template').state='pending'",context);
  p.choose('theme','system');
  assert.deepEqual(progress(),[8,7,false]);
});
