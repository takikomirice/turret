import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {adminEnvironment,plain} from './admin-environment.mjs';

export function owner() {
  const e=adminEnvironment();
  e.c.Session.getEffectiveUser=e.c.Session.getActiveUser=()=>({getEmail:()=> 'teacher@example.invalid'});
  e.c.ScriptApp.getService=()=>({getUrl:()=>null});
  e.c.ScriptApp.getScriptId=()=> 'demo';
  e.c.HtmlService={createHtmlOutputFromFile:name=>({
    content:readFileSync(name+'.html','utf8'),getContent(){return this.content;},setContent(value){this.content=value;return this;},
    setTitle(value){this.title=value;return this;},addMetaTag(){return this;}
  })};
  return e;
}

// 実際の配信HTMLを使い、表示設定の通信だけ任意の順番で完了させる。
export function client(locale,page='Setting',parent,options={}) {
  const {c}=owner();
  if(options.preferences)c.saveDisplayPreferences(options.preferences);
  const html=c.doGet({parameter:{page:page.toLowerCase()}}).getContent();
  const scripts=[...html.matchAll(/<script id="turret-display">([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,page==='Scoring'?2:1);
  const index=parent?1:0;
  const messages=[...html.matchAll(/<script type="application\/json" id="turret-messages">([\s\S]*?)<\/script>/g)][index][1];
  const initial=[...html.matchAll(/<script type="application\/json" id="turret-initial">([\s\S]*?)<\/script>/g)][index][1];
  const calls=[],events={},controls=[{dataset:{display:'language'}},{dataset:{display:'theme'}}];
  const title=[...html.matchAll(/data-display-controls data-display-title="([^"]+)"/g)][index][1];
  assert.equal(title,parent?'templates.title':page==='Scoring'?'scoring.title':page==='Templates'?'templates.title':'setting.title');
  const heading={dataset:{copy:title}},status={dataset:{}},input={value:'未保存',selectionStart:2};
  const doc={
    documentElement:{dataset:{}},activeElement:input,
    getElementById:id=>id==='turret-messages'?{textContent:messages}:id==='turret-initial'?{textContent:initial}:null,
    querySelector:sel=>sel==='[data-display-title]'?{dataset:{displayTitle:title}}:null,
    querySelectorAll:sel=>({'[data-display]':controls,'[data-copy]':[heading],'[data-display-status]':[status]}[sel]||[]),
    addEventListener:(type,fn)=>{events[type]=fn;}
  };
  const run={withSuccessHandler(ok){return {withFailureHandler(fail){return new Proxy({},{
    get:(_,method)=>(...args)=>calls.push({method,args:plain(args),ok,fail})
  });}};}};
  const context={matchMedia:options.matchMedia,document:doc,navigator:{language:locale},google:{script:{run}},
    frameElement:parent?{id:'ruleBuilderFrame'}:null,parent:parent?.context,addEventListener:(type,fn)=>{events[type]=fn;}};
  context.window=context;
  vm.runInNewContext(scripts[index][1],context);
  options.beforeReady?.(doc);
  events.DOMContentLoaded();
  return {calls,events,controls,heading,status,input,doc,context,
    choose(name,value){events.change({target:{dataset:{display:name},value},stopPropagation(){}});}};
}
