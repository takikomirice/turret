import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {adminEnvironment,plain} from './helpers/admin-environment.mjs';

const key='TURRET_DISPLAY_V1';
const en={language:'en',theme:'system'},ja={language:'ja',theme:'dark'};
const turn=()=>new Promise(resolve=>setImmediate(resolve));

function owner() {
  const e=adminEnvironment();
  e.c.Session.getEffectiveUser=e.c.Session.getActiveUser=()=>({getEmail:()=> 'teacher@example.invalid'});
  e.c.ScriptApp.getScriptId=()=> 'demo';
  e.c.HtmlService={createHtmlOutputFromFile:name=>({
    content:readFileSync(name+'.html','utf8'),getContent(){return this.content;},setContent(value){this.content=value;return this;},
    setTitle(value){this.title=value;return this;},addMetaTag(){return this;}
  })};
  return e;
}

test('本人だけが表示設定を読み書きでき、未設定・壊れた値・不正な選択を区別する',()=>{
  const {c,userProps}=owner();
  assert.equal(typeof c.getDisplayPreferences,'function');
  assert.equal(c.getDisplayPreferences(),null);
  for(const broken of ['{','null','[]','{"language":"fr","theme":"dark"}','{"language":"ja","theme":"custom"}']) {
    userProps.set(key,broken);
    assert.equal(c.getDisplayPreferences(),null);
  }
  c.saveDisplayPreferences({...ja,other:'ignore'});
  assert.deepEqual(JSON.parse(userProps.get(key)),ja);
  assert.deepEqual(plain(c.getDisplayPreferences()),ja);
  for(const value of [null,{}, {language:'en-US',theme:'light'}, {language:'ja',theme:'auto'}])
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

// 実際の配信HTMLを使い、表示設定の通信だけ任意の順番で完了させる。
function client(locale,page='Setting',parent) {
  const {c}=owner(),html=c.createAppHtmlOutput_(page).getContent();
  const scripts=[...html.matchAll(/<script id="turret-display">([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,page==='Scoring'?2:1);
  const index=parent?1:0;
  const messages=[...html.matchAll(/<script type="application\/json" id="turret-messages">([\s\S]*?)<\/script>/g)][index][1];
  const calls=[],events={},controls=[{dataset:{display:'language'}},{dataset:{display:'theme'}}];
  const title=[...html.matchAll(/data-display-controls data-display-title="([^"]+)"/g)][index][1];
  assert.equal(title,parent?'templates.title':page==='Scoring'?'scoring.title':page==='Templates'?'templates.title':'setting.title');
  const heading={dataset:{copy:title}},status={dataset:{}},input={value:'未保存',selectionStart:2};
  const doc={
    documentElement:{dataset:{}},activeElement:input,
    getElementById:id=>id==='turret-messages'?{textContent:messages}:null,
    querySelector:sel=>sel==='[data-display-title]'?{dataset:{displayTitle:title}}:null,
    querySelectorAll:sel=>({'[data-display]':controls,'[data-copy]':[heading],'[data-display-status]':[status]}[sel]||[]),
    addEventListener:(type,fn)=>{events[type]=fn;}
  };
  const run={withSuccessHandler(ok){return {withFailureHandler(fail){return new Proxy({},{
    get:(_,method)=>(...args)=>calls.push({method,args:plain(args),ok,fail})
  });}};}};
  const context={document:doc,navigator:{language:locale},google:{script:{run}},
    frameElement:parent?{id:'ruleBuilderFrame'}:null,parent:parent?.context,addEventListener:(type,fn)=>{events[type]=fn;}};
  context.window=context;
  vm.runInNewContext(scripts[index][1],context);
  events.DOMContentLoaded();
  return {calls,events,controls,heading,status,input,doc,context,
    choose(name,value){events.change({target:{dataset:{display:name},value},stopPropagation(){}});}};
}

test('各文書にある固定の表示キーを配信辞書だけで日英表示できる',()=>{
  const {c}=owner();
  for(const page of ['Setting','Scoring','Templates']) {
    const docs=c.createAppHtmlOutput_(page).getContent().split('<template id="ruleBuilderTemplate">');
    for(const doc of docs) {
      const data=JSON.parse(doc.match(/id="turret-messages">([\s\S]*?)<\/script>/)[1]);
      const keys=[...doc.matchAll(/data-(?:copy(?:-aria|-title)?|display-title)="([a-zA-Z.0-9]+)"/g)].map(m=>m[1]);
      for(const key of keys)for(const lang of ['ja','en'])assert.ok(data[lang][key],page+' '+lang+' '+key);
      assert.ok(keys.includes('common.language')&&keys.includes('common.theme'));
      if(page==='Setting') {
        assert.equal((doc.match(/<span data-display-controls/g)||[]).length,2);
        assert.ok(keys.includes('common.gradeExport')&&keys.includes('common.display'));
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
  child.choose('language','en');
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
