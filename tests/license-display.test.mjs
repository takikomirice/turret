import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {adminEnvironment} from './helpers/admin-environment.mjs';

const read=file=>readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const files=['appsscript.json','Code.gs','Administration.gs','Scoring.html','Setting.html'];
const source=Object.fromEntries(files.map(file=>[file,read(file)]));
const license=read('LICENSE').trim();
const version=JSON.parse(read('package.json')).version;

// LICENSE と package.json は期待値専用。英語版には追加のファイルを渡さない。
function serve(language){
 const {c}=adminEnvironment({source:language==='ja'?{...source,'Ja.gs':read('Ja.gs')}:source});
 c.HtmlService={createHtmlOutputFromFile(name){
   assert.equal(name,'Setting');
   return {html:source[name+'.html'],getContent(){return this.html;},setContent(html){this.html=html;return this;}};
 }};
 c.SpreadsheetApp=null;
 c.PropertiesService=null;
 return c.createAppHtmlOutput_('Setting',{language,theme:'light'}).getContent();
}
test('本体5ファイルにMITの全文を保持し、追加の配置対象は日本語パックのみ',()=>{
 assert.deepEqual(read('.claspignore').trim().split('\n').filter(s=>s.startsWith('!')).map(s=>s.slice(1)).sort(),[...files,'Ja.gs'].sort());
 const comment=source['Code.gs'].match(/^\/\*([\s\S]*?)\*\//)?.[1];
 assert.ok(comment);
 assert.match(comment,/Copyright \(c\) 2026 takikomirice/);
 assert.equal(comment.replace(/^\s*\* ?/gm,'').replace(/\s+/g,' ').trim(),license.replace(/\s+/g,' '));
 assert.match(source['Code.gs'],/scoring_tool .*94ef234 \(MIT\)/);
});

test('Apps Script に配置する .gs で論理代入演算子を使わない',()=>{
 for(const file of [...files,'Ja.gs'].filter(name=>name.endsWith('.gs'))){
  read(file).split('\n').forEach((line,i)=>assert.doesNotMatch(line,/\?\?=|\|\|=|&&=/,file+':'+(i+1)));
 }
});

for(const language of ['ja','en']){
 test(language+' タブ右端の情報ボタンから版と英語の原文を確認できる',()=>{
  const html=serve(language);
  const initial=JSON.parse(html.match(/id="turret-initial">([\s\S]*?)<\/script>/)[1]);
  const messages=JSON.parse(html.match(/id="turret-messages">([\s\S]*?)<\/script>/)[1])[language];
  assert.equal(initial.version,version);
  assert.deepEqual(initial.languages,language==='ja'?['en','ja']:['en']);
  assert.equal(initial.languageLabels[language],language==='ja'?'日本語':'English');
  assert.equal(messages['setting.license'],'MIT License');
  assert.equal(messages['common.close'],language==='ja'?'閉じる':'Close');
  const nav=html.match(/<nav class="top-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.deepEqual([...nav.matchAll(/data-panel="(\w+)"/g)].map(m=>m[1]),['setup','maintenance','grades']);
  assert.match(nav,/data-cycle="language"[\s\S]*data-cycle="theme"[\s\S]*data-license/);
  assert.equal((html.match(/<button[^>]*data-license/g)||[]).length,1);
  assert.equal((html.match(/<dialog id="licenseDialog"/g)||[]).length,1);
  const dialog=html.match(/<dialog id="licenseDialog" aria-labelledby="licenseTitle">([\s\S]*?)<\/dialog>/)[1];
  assert.match(dialog,/data-product-version/);
  const title=dialog.match(/<h2 id="licenseTitle"[^>]*>([^<]+)<\/h2>/)[1];
  const body=dialog.match(/<pre id="licenseText"[^>]*lang="en"[^>]*tabindex="0"[^>]*>([^<]+)<\/pre>/)[1];
  assert.equal(title+'\n\n'+body,license);
  assert.match(dialog,/<form method="dialog"[^>]*>[\s\S]*data-copy="common.close"/);
  assert.doesNotMatch(dialog,/(?:src|href|action)=|https?:|<script|@/);
 });
 test(language+' 情報を閉じたら操作元へ戻り、内容は先頭からスクロールできる',async()=>{
  const html=serve(language);
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
  let focused,close;
  const body={scrollTop:99,focus(){focused=this;}};
  const dialog={open:false,showModal(){this.open=true;},addEventListener(name,fn,options){
    assert.equal(name,'close');assert.equal(options.once,true);close=fn;
  }};
  const document={getElementById:id=>({licenseDialog:dialog,licenseText:body})[id]};
  const c=vm.createContext({document,structuredClone});
  vm.runInContext(script,c);
  for(const trigger of ['info']){
   const button={dataset:{license:''},isConnected:true,focus(){focused=this;},closest(){return this;}};
   document.activeElement=button;
   await c.handleClick({target:button});
   assert.equal(dialog.open,true,trigger);
   assert.equal(body.scrollTop,0);
   assert.equal(focused,body);
   body.scrollTop=50;
   // ネイティブのEscと method="dialog" はいずれも close イベントを発火する。
   dialog.open=false;close();
   assert.equal(focused,button);
  }
 });
}
