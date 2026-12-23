import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';

function page(){
 const html=fs.readFileSync('Scoring.html','utf8'),visible=html.split('<template id="ruleBuilderTemplate">')[0],elements=new Map(),events={},calls=[],storage=new Map();
 const element=()=>({value:'',textContent:'',innerHTML:'',style:{},dataset:{},children:[],classList:{values:new Set(),add(v){this.values.add(v);},remove(v){this.values.delete(v);},contains(v){return this.values.has(v);}},addEventListener(name,handler){const previous=this['on'+name];this['on'+name]=function(...args){if(previous)previous.apply(this,args);handler.apply(this,args);};},attributes:{},setAttribute(k,v){this.attributes[k]=String(v);},getAttribute(k){return this.attributes[k]||'';},appendChild(e){this.children.push(e);return e;},replaceChildren(...children){this.children=children;},get options(){return this.children;},querySelectorAll(){return [];},querySelector(){return null;},focus(){},select(){},click(){this.clicked=true;},remove(){},showModal(){this.open=true;},close(){this.open=false;}});
 for(const match of visible.matchAll(/\bid="([^"]+)"/g))elements.set(match[1],element());
 const groups={'.score-input':Array.from({length:5},element)};
 const document={body:element(),readyState:'loading',getElementById:id=>elements.get(id)||null,createElement:element,createDocumentFragment:element,createTextNode:text=>({textContent:text}),querySelectorAll:s=>groups[s]||[],addEventListener:(name,fn)=>{events[name]=fn;}};
 const window={__SCORING_TOOL_ENABLE_TEST_HOOKS__:true,addEventListener(name,fn){events["window:"+name]=fn;}};
 const c=vm.createContext({document,window,console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout:()=>1,clearTimeout(){},google:{script:{get run(){const run={withSuccessHandler(fn){this.success=fn;return this;},withFailureHandler(fn){this.failure=fn;return this;}};return new Proxy(run,{get:(o,k)=>k in o?o[k]:(...args)=>calls.push({method:k,payload:args[0],args,success:o.success,failure:o.failure})});}}}});
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('window.__scoringToolTestHooks = {','window.__scoringToolTestHooks = {state,els,loadRuleTemplates_,resolveRuleOutputSlots_,loadInitData,saveConfig,markDirty,reviewLabel_,comparisonCard_,handleScoresChanged,finishPendingFeedback_,saveCurrentRow,loadPendingEditFromLocalStorage,loadCurrentTemplateRules,renderRulesSummary,updateRulesSummaryHighlight_,renderCurrentRow,openComparison_,adoptComparison_,');
 vm.runInContext(script,c);return {events,calls,elements,window,storage,document,c,h:window.__scoringToolTestHooks};
}

test('screen title is editable and persists only in browser preferences',()=>{
 const p=page();p.events.DOMContentLoaded();
 const input=p.elements.get('screenTitleInput'),title=p.elements.get('screenTitle');
 assert.equal(input.value,'turret 採点');assert.equal(title.textContent,'turret 採点');
 input.value='化学の採点';input.onchange();
 assert.equal(title.textContent,'化学の採点');assert.equal(JSON.parse(p.storage.get('gradingUiPrefs')).screenTitle,'化学の採点');
 const again=page();again.storage.set('gradingUiPrefs',p.storage.get('gradingUiPrefs'));again.events.DOMContentLoaded();
 assert.equal(again.elements.get('screenTitle').textContent,'化学の採点');
 again.elements.get('screenTitleInput').value='';again.elements.get('screenTitleInput').onchange();
 assert.equal(again.elements.get('screenTitle').textContent,'turret 採点');
});

test('scoring settings and template packs download the shared JSON files with server filenames',async()=>{
 const p=page();p.events.DOMContentLoaded();p.h.state.config={};const blobs=[];
 p.c.Blob=Blob;p.c.URL={createObjectURL:blob=>{blobs.push(blob);return 'blob:download';},revokeObjectURL(){}};
 for(const [button,kind] of [['exportConfigBtn','scoring'],['exportTemplatePackBtn','templates']]) {
  p.elements.get(button).onclick();const request=p.calls.at(-1);assert.equal(request.method,'exportConfigurationFile');assert.equal(request.payload,kind);
  request.success({filename:'turret-'+kind+'-化学-20261001-153000.json',json:'{"saved":true}'});
  const link=p.elements.get(kind==='scoring'?'exportResult':'templatePackResult').children.at(-1);assert.equal(link.download,'turret-'+kind+'-化学-20261001-153000.json');assert.equal(link.clicked,true);
 }
 assert.equal(await blobs[0].text(),'{"saved":true}');assert.equal(await blobs[1].text(),'{"saved":true}');
});

test('scoring imports inspect before confirmation and apply only the inspected file revision',()=>{
 const server=scoringEnvironment(),p=page();receiveScoringSetup(p,beginScoringSetup(p),server);const prompts=[];
 p.c.FileReader=class {readAsText(){this.onload({target:{result:'{"config":{}}'}});}};
 p.window.confirm=text=>{prompts.push(text);return true;};
 const input=p.elements.get('importConfigFileInput');input.files=[{size:13}];input.onchange({target:input});
 const inspection=p.calls.at(-1);assert.equal(inspection.method,'inspectConfigurationFile');assert.deepEqual(inspection.args,['scoring','{"config":{}}']);assert.equal(prompts.length,0);
 inspection.success({summary:'採点設定を置き換えます',warnings:['列を確認してください'],revision:'file-revision'});
 const apply=p.calls.at(-1);assert.equal(apply.method,'applyConfigurationFile');assert.deepEqual(apply.args,['scoring','{"config":{}}','file-revision']);assert.match(prompts[0],/置き換え/);assert.match(prompts[0],/列を確認/);
 server.c.scoringSetConfig({startRow:3,slotLabels:['インポート済み']});
 const n=p.calls.length;apply.success({message:'インポート完了'});
 assert.deepEqual(p.calls.slice(n).map(call=>call.method),['scoringGetBootstrap']);
 receiveScoringSetup(p,p.calls.at(-1),server);
 assert.equal(p.h.state.config.slotLabels[0],'インポート済み');assert.equal(p.calls.at(-1).payload.startRow,3);
});

test('template import cancellation and oversized file selection do not apply or discard grading edits',()=>{
 const p=page();p.events.DOMContentLoaded();p.h.state.config={};p.c.FileReader=class {readAsText(){this.onload({target:{result:'{}'}});}};
 p.window.confirm=()=>false;
 const input=p.elements.get('importTemplatePackFileInput');input.files=[{size:2}];input.onchange({target:input});const inspection=p.calls.at(-1);
 assert.equal(inspection.method,'inspectConfigurationFile');assert.equal(inspection.payload,'templates');
 const n=p.calls.length;inspection.success({summary:'追加します',warnings:[],revision:'file-revision'});assert.equal(p.calls.length,n);
 input.files=[{size:1048577}];input.onchange({target:input});assert.equal(p.calls.length,n);assert.match(p.elements.get('templatePackResult').textContent,/1MiB/);
});

function readyPage(){
 const p=page();p.events.DOMContentLoaded();
 Object.assign(p.h.state,{config:{headerRow:1,startRow:2,scoreCols:['D','','','',''],colChecks:[false,true,false,false,false],displayCols:['G'],ruleOutputSlots:[]},colChecks:[false,true,false,false,false],operationId:'operation',currentSheet:'["book",1]',sheetNames:['["book",1]'],configRevision:'revision-1'});
 p.response=()=>({sheetName:p.h.state.currentSheet,config:JSON.parse(JSON.stringify(p.h.state.config)),configRevision:p.h.state.configRevision,rows:[{rowNumber:2,name:'生徒',displays:['回答'],scores:['','','','',''],comment:''}],headers:[],allHeaders:[{col:'D',header:'点数',label:'点数'},{col:'E',header:'新点数',label:'新点数'}],review:{rows:{},groups:[]}});
 p.load=()=>{p.h.loadInitData();p.calls.at(-1).success(p.response());};p.load();return p;
}

function savedDisplayPage(){
 const p=readyPage();p.h.state.headers=[{col:'G',header:'回答'}];p.h.renderCurrentRow();
 const answers=p.elements.get('answers');
 answers.querySelectorAll=selector=>{const found=[];const visit=el=>{if(el.className===selector.slice(1))found.push(el);(el.children||[]).forEach(visit);};visit(answers);return found;};
 return p;
}

test('saving refreshes visible answers and character counts without overwriting newer inputs or scrolling',()=>{
 const p=savedDisplayPage(),answers=p.elements.get('answers'),body=answers.querySelectorAll('.answer-body').at(-1),count=answers.querySelectorAll('.qcount').at(-1);
 // テスト用DOMのinnerHTML代入は子を消さないため、現在の表示要素に限定する。
 answers.querySelectorAll=s=>s==='.answer-body'?[body]:[count];answers.scrollTop=123;
 p.h.els.scoreInputs[0].value='3';p.h.markDirty();p.elements.get('btnFlush').onclick();
 const request=p.calls.at(-1);assert.equal(request.method,'scoringSaveRows');assert.equal(request.payload.refreshDisplays,true);
 p.h.els.scoreInputs[0].value='4';p.h.els.ruleOutInputs[0].value='追加入力';p.h.markDirty();
 request.success({results:[{rowNumber:2,ok:true}],displayRefresh:{columns:['G'],rows:[{rowNumber:2,displays:['採点 済み']} ]}});
 assert.equal(p.h.state.rows[0].displays[0],'採点 済み');assert.equal(body.textContent,'採点 済み');assert.equal(count.textContent,'(4字)');
 assert.equal(answers.scrollTop,123);assert.equal(p.h.els.scoreInputs[0].value,'4');assert.equal(p.h.els.ruleOutInputs[0].value,'追加入力');assert.equal(p.h.state.dirty,true);
});

for(const change of ['target','reload','columns'])test('saved displays do not overwrite a changed view: '+change,()=>{
 const p=savedDisplayPage();p.h.els.scoreInputs[0].value='3';p.h.markDirty();p.elements.get('btnFlush').onclick();const request=p.calls.at(-1);
 if(change==='target')p.h.state.currentSheet='["other",2]';
 if(change==='reload')p.h.state.loadRequestId++;
 if(change==='columns')p.h.state.headers=[{col:'E',header:'別列'}];
 request.success({results:[{rowNumber:2,ok:true}],displayRefresh:{columns:['G'],rows:[{rowNumber:2,displays:['旧画面用']} ]}});
 assert.equal(p.h.state.rows[0].displays[0],'回答');
});

test('display refresh failure reports saved grades separately and leaves previous display intact',()=>{
 const p=savedDisplayPage();p.h.els.scoreInputs[0].value='3';p.h.markDirty();p.elements.get('btnFlush').onclick();
 p.calls.at(-1).success({results:[{rowNumber:2,ok:true}],displayRefresh:{error:'読み取り失敗'}});
 assert.equal(p.h.loadPendingEditFromLocalStorage(p.h.state.currentSheet,2),null);assert.equal(p.h.state.rows[0].displays[0],'回答');
 assert.match(p.elements.get('statusText').textContent,/保存しました/);assert.match(p.elements.get('statusText').textContent,/表示.*更新/);
});

test('saving updates other saved rows for later navigation while failed rows keep their displays and drafts',()=>{
 const p=savedDisplayPage();
 p.h.els.scoreInputs[0].value='3';p.h.markDirty();p.h.saveCurrentRow();
 p.h.state.rows.push({rowNumber:3,name:'次の生徒',displays:['以前の表示'],scores:['','','','',''],comment:''});
 p.h.state.currentIndex=1;p.h.renderCurrentRow();p.h.els.scoreInputs[0].value='4';p.h.markDirty();p.elements.get('btnFlush').onclick();
 p.calls.at(-1).success({results:[{rowNumber:2,ok:true},{rowNumber:3,ok:false}],displayRefresh:{columns:['G'],rows:[{rowNumber:2,displays:[0]}]}});
 assert.equal(p.h.state.rows[0].displays[0],0);assert.equal(p.h.state.rows[1].displays[0],'以前の表示');
 assert.ok(p.h.loadPendingEditFromLocalStorage(p.h.state.currentSheet,3));
 p.h.state.currentIndex=0;p.h.renderCurrentRow();
 assert.equal(p.elements.get('answers').querySelectorAll('.answer-body').at(-1).textContent,'0');
});

test('initial save follows server management-column moves and subsequent saves still refresh the same fields',()=>{
 const server=scoringEnvironment();server.c.scoringSetConfig({nameCol:'B',displayCols:['D','E','G'],scoreCols:['D','','','',''],commentCol:'E',ruleOutputSlots:[],startRow:2,headerRow:1});
 const p=readyPage(),initial=server.c.scoringGetInitData({target:server.target,reviewMode:'summary'});
 p.h.state.currentSheet=initial.sheetName;p.h.loadInitData();p.calls.at(-1).success(initial);
 const answers=p.elements.get('answers'),cards=answers.children.at(-1).children;
 answers.querySelectorAll=selector=>cards.map(card=>selector==='.answer-body'?card.children[1]:card.children[0].children[selector==='.qtag'?0:2]);
 for(const score of ['3','4']){
  p.h.els.scoreInputs[0].value=score;p.h.markDirty();p.elements.get('btnFlush').onclick();const request=p.calls.at(-1);
  request.success(server.c.scoringSaveRows(request.payload));
  assert.equal(p.h.state.rows[0].displays[0],score);assert.equal(answers.querySelectorAll('.answer-body')[0].textContent,score);
  assert.equal(p.h.state.headers[0].col,'C');assert.equal(answers.querySelectorAll('.qtag')[0].textContent,'C');
 }
});

function namesPage(){
 const p=readyPage();p.h.state.targets={[p.h.state.currentSheet]:{namesAvailable:true}};p.load();return p;
}

test('name formula setup preserves grading drafts and refreshes only names without a full reload',()=>{
 const p=namesPage(),button=p.elements.get('refreshNamesBtn');assert.ok(button);assert.equal(button.disabled,false);
 p.h.els.scoreInputs[0].value='5';p.h.markDirty();button.onclick();
 const request=p.calls.at(-1);assert.equal(request.method,'scoringRefreshNames');assert.equal(request.payload,'["book",1]');
 assert.equal(button.disabled,true);const count=p.calls.length;button.onclick();assert.equal(p.calls.length,count);
 p.h.els.scoreInputs[0].value='6';p.h.markDirty();
 request.success({formulaEnabled:true,updated:1,unmatched:2,skipped:0,names:[{rowNumber:2,name:'補完した名前'}]});
 assert.equal(p.calls.length,count);
 assert.match(p.elements.get('studentName').textContent,/補完した名前/);assert.equal(p.h.els.scoreInputs[0].value,'6');
 assert.match(p.elements.get('nameRefreshStatus').textContent,/自動表示.*未照合 2件/);assert.equal(button.disabled,false);
});

test('name enrichment failures retain inputs and allow retry; unsupported targets do not send requests',()=>{
 const p=namesPage(),button=p.elements.get('refreshNamesBtn');assert.ok(button);
 p.h.els.scoreInputs[0].value='5';p.h.markDirty();button.onclick();p.calls.at(-1).failure(Error('名簿がありません'));
 assert.equal(button.disabled,false);assert.equal(p.h.els.scoreInputs[0].value,'5');assert.match(p.elements.get('nameRefreshStatus').textContent,/名簿がありません/);
 p.h.state.targets[p.h.state.currentSheet].namesAvailable=false;p.load();assert.equal(button.disabled,true);
 const count=p.calls.length;button.onclick();assert.equal(p.calls.length,count);
});

test('name refresh does not overlay names after another window changes only the name column',()=>{
 const p=namesPage();p.h.state.config.nameCol='B';p.elements.get('refreshNamesBtn').onclick();
 p.h.els.scoreInputs[0].value='6';p.h.markDirty();
 p.calls.at(-1).success({formulaEnabled:true,unmatched:0,configRevision:p.h.state.configRevision,nameColumn:'C',names:[{rowNumber:2,name:'別列の内容'}]});
 assert.equal(p.h.state.rows[0].name,'生徒');assert.equal(p.h.els.scoreInputs[0].value,'6');
 assert.match(p.elements.get('nameRefreshStatus').textContent,/表示設定が変わりました/);
});

test('a name enrichment response for the previous target cannot reload a newly selected sheet',()=>{
 const p=namesPage(),button=p.elements.get('refreshNamesBtn');assert.ok(button);button.onclick();const request=p.calls.at(-1);
 p.h.state.currentSheet='["other",2]';p.h.state.targets[p.h.state.currentSheet]={namesAvailable:true};p.load();const count=p.calls.length;
 request.success({updated:1,unmatched:0,skipped:0});assert.equal(p.calls.length,count);assert.equal(p.h.state.currentSheet,'["other",2]');
 assert.equal(p.elements.get('nameRefreshStatus').textContent,'');assert.equal(button.disabled,false);
});

test('loading, grading saves and failed local persistence prevent name enrichment requests',()=>{
 for(const blocked of ['loading','saving','storage']){
  const p=namesPage(),button=p.elements.get('refreshNamesBtn');assert.ok(button);
  if(blocked==='storage'){p.h.els.scoreInputs[0].value='5';p.h.markDirty();p.storage.set=()=>{throw Error('quota');};}
  else p.h.state[blocked]=true;
  const count=p.calls.length;button.onclick();assert.equal(p.calls.length,count);
 }
});

test('lesson timing and duplicate status have independent warning colors across row changes',()=>{
 const p=readyPage();
 const contents=el=>el.textContent+(el.children || []).map(contents).join('');
 for(const [daysLate,status,warnDate,warnReview,label] of [[0,'single',false,false,'当日提出'],[2,'single',true,false,'2日遅れ'],[0,'pending',false,true,'当日提出'],[99,'adopted',true,true,'99日遅れ'],[100,'excluded',true,true,'99日超'],[-365,'single',false,false,'授業日前'],[null,'invalid-date',false,false,'日付不明']]) {
  p.h.loadInitData();const response=p.response();
  response.review.rows[2]={state:status,returnState:'未返却',timing:{lessonDate:daysLate===null?'':'2026-09-29',submittedAt:'2026-10-01 10:00:00',daysLate}};
  p.calls.at(-1).success(response);
  const [date,details]=p.elements.get('duplicateStatus').children;
  assert.equal(date.className,'submission-timing');assert.match(contents(date),new RegExp(label));
  assert.equal(date.children.some(el=>el.className==='status-warning'),warnDate);
  assert.equal(details.children[0].className==='status-warning',warnReview);
  assert.notEqual(details.children[1].className,'status-warning');
  assert.match(date.title,/提出日時: 2026-10-01 10:00:00/);
  if(daysLate===100)assert.match(date.title,/100日遅れ/);
 }
});

test('successful loads restore editable scores while respecting locked columns',()=>{
 const p=readyPage();assert.deepEqual(Array.from(p.h.els.scoreInputs,e=>e.disabled),[false,true,false,false,false]);
 p.load();assert.equal(p.h.els.scoreInputs[0].disabled,false);
});

test('applying start row preserves the final dirty edit before any reload and retains the draft status',()=>{
 const p=readyPage();p.h.els.startRowInput.value='2';p.h.els.scoreInputs[0].disabled=false;p.h.els.scoreInputs[0].value='5';p.h.markDirty();
 p.elements.get('applyStartBtn').onclick();p.calls.filter(c=>c.method==='scoringGetInitData').at(-1).success(p.response());
 assert.equal(p.h.els.scoreInputs[0].value,'5');assert.ok([...p.storage.values()].some(v=>v.includes('revision-1')));
 assert.match(p.elements.get('statusText').textContent,/未送信|未反映/);
});

test('a failed local save prevents a reload from discarding edits',()=>{
 const p=readyPage();p.h.els.scoreInputs[0].disabled=false;p.h.els.scoreInputs[0].value='5';p.h.markDirty();
 p.storage.set=()=>{throw Error('quota');};const n=p.calls.length;p.h.loadInitData();
 assert.equal(p.calls.length,n);assert.equal(p.h.els.scoreInputs[0].value,'5');
});

test('changing only a score column reloads the write revision before new grading',()=>{
 const p=readyPage();p.h.els.scoreHeaderSelects[0].value='新点数';p.h.saveConfig();
 const save=p.calls.at(-1);assert.equal(save.method,'scoringSetConfig');save.success({...save.payload});
 assert.equal(p.calls.at(-1).method,'scoringGetInitData');p.calls.at(-1).success({...p.response(),configRevision:'revision-2'});
 assert.equal(p.h.state.configRevision,'revision-2');
});

test('a stale load error cannot overwrite a newer successful view',()=>{
 const p=readyPage();p.h.loadInitData();const stale=p.calls.at(-1);p.load();const status=p.elements.get('statusText').textContent;
 stale.failure(Error('stale'));assert.equal(p.elements.get('statusText').textContent,status);
});

function beginScoringSetup(p){
 p.events.DOMContentLoaded();
 assert.deepEqual(p.calls.map(call=>call.method),['scoringGetBootstrap']);
 return p.calls[0];
}

function receiveScoringSetup(p,request,server){
 const n=p.calls.length;
 request.success(server.c.scoringGetBootstrap());
 const [templates,targets]=p.calls.slice(n);
 assert.deepEqual(p.calls.slice(n).map(call=>call.method),['scoringGetRuleTemplates','scoringGetTargets']);
 let list;
 try{list=server.c.scoringGetTargets();}catch(error){targets.failure(error);return templates;}
 targets.success(list);
 return templates;
}

function restoreScoringSetup(p){
 p.window.confirm=()=>true;p.elements.get('restoreConfigBtn').onclick();
 const restore=p.calls.at(-1);assert.equal(restore.method,'scoringRestoreLatestConfigBackup');
 const n=p.calls.length;restore.success({});
 assert.deepEqual(p.calls.slice(n).map(call=>call.method),['scoringGetBootstrap']);
 return p.calls.at(-1);
}

const setupTemplate={ok:true,headers:['templateId','enabled','name'],templates:[{templateId:'講評',enabled:true,name:'授業の講評'}]};

for(const templateId of ['', '講評'])test('initial grading setup uses one request and preserves the selected template: '+(templateId || 'none'),()=>{
 const server=scoringEnvironment(),p=page();server.c.scoringSetConfig({ruleTemplateId:templateId,startRow:2,displayCols:['G'],scoreCols:['D']});
 server.c.getVerifiedWebConsoleUrl_=()=> 'https://script.google.com/macros/s/test/exec';
 beginScoringSetup(p).success(server.c.scoringGetBootstrap());
 assert.match(p.elements.get('scoringSettingsLink').href,/\/exec$/);
 assert.deepEqual(p.calls.slice(1).map(call=>call.method),['scoringGetRuleTemplates','scoringGetTargets']);
 const [,templates,targets]=p.calls;
 if(templateId){
  templates.success(setupTemplate);
  assert.equal(p.calls.at(-1).method,'scoringGetRules');
  assert.equal(p.calls.some(call=>call.method==='scoringGetInitData'),false);
 }
 targets.success(server.c.scoringGetTargets());
 const answers=p.calls.at(-1);assert.equal(answers.method,'scoringGetInitData');answers.success(server.c.scoringGetInitData(answers.payload));
 if(!templateId)templates.success(setupTemplate);
 if(templateId){
  const rules=p.calls.find(call=>call.method==='scoringGetRules');assert.equal(rules.payload.templateId,templateId);
  rules.success({ok:true,rules:[],headers:[]});assert.equal(p.h.state.currentRulesResult.ok,true);
 }else assert.equal(p.calls.length,4);
 assert.equal(p.h.els.ruleTemplateSelect.value,templateId);
 assert.equal(p.h.state.rows.length,1);assert.equal(p.h.els.sheetSelect.disabled,false);
 assert.equal(p.h.els.scoreInputs[0].disabled,false);
 assert.equal(p.h.els.scoreHeaderSelects[0].value,'点数');
});

test('restoring scoring settings ignores old setup, answer and template responses',()=>{
 const server=scoringEnvironment(),p=page();
 server.c.scoringSetConfig({startRow:1,displayCols:['G'],slotLabels:['バックアップ','','','','']});
 server.c.scoringImportConfig({config:{...server.c.scoringGetConfig(),startRow:2,slotLabels:['インポート済み','','','','']}});
 const oldResponse=server.c.scoringGetBootstrap();
 const oldTemplates=receiveScoringSetup(p,beginScoringSetup(p),server);
 const oldAnswers=p.calls.at(-1),oldRows=server.c.scoringGetInitData(oldAnswers.payload);
 restoreScoringSetup(p).success(oldResponse);
 const oldTargets=p.calls.at(-1),oldList=server.c.scoringGetTargets();
 const oldSetup=restoreScoringSetup(p),newSetup=restoreScoringSetup(p);
 server.c.scoringRestoreLatestConfigBackup();
 const templates=receiveScoringSetup(p,newSetup,server);
 assert.equal(p.calls.at(-1).payload.startRow,1);
 p.calls.at(-1).success(server.c.scoringGetInitData(p.calls.at(-1).payload));
 templates.success(setupTemplate);
 const status=p.h.els.statusText.textContent,n=p.calls.length;
 oldSetup.success(oldResponse);
 oldTargets.success(oldList);
 oldTemplates.success(setupTemplate);
 oldAnswers.success(oldRows);
 assert.equal(p.calls.length,n);assert.equal(p.h.state.config.startRow,1);assert.equal(p.h.state.config.slotLabels[0],'バックアップ');
 assert.equal(p.h.els.statusText.textContent,status);
 assert.deepEqual(p.h.els.ruleTemplateSelect.children.map(option=>option.textContent),['（未選択）','授業の講評']);
});

test('saving settings during target lookup does not start a load for the old target',()=>{
 const server=scoringEnvironment(),p=page();
 receiveScoringSetup(p,beginScoringSetup(p),server);
 const previous=p.calls.at(-1);previous.success(server.c.scoringGetInitData(previous.payload));
 restoreScoringSetup(p).success(server.c.scoringGetBootstrap());
 const targets=p.calls.at(-1);assert.equal(targets.method,'scoringGetTargets');
 p.elements.get('saveConfigBtn').onclick();
 const save=p.calls.at(-1);assert.equal(save.method,'scoringSetConfig');
 save.success(server.c.scoringSetConfig(save.payload));
 assert.equal(p.calls.at(-1),save);
 targets.failure(Error('permission denied'));
 assert.equal(p.h.state.rows.length,0);
});

test('an empty target list reports that no answer sheets are available',()=>{
 const server=scoringEnvironment(),p=page();server.source.sheets.delete(server.answer.name);
 receiveScoringSetup(p,beginScoringSetup(p),server);
 assert.equal(p.calls.some(call=>call.method==='scoringGetInitData'),false);
 assert.equal(p.h.els.sheetSelect.disabled,true);assert.equal(p.h.els.saveConfigBtn.disabled,false);
 assert.match(p.h.els.statusText.textContent,/対象の回答シートがありません/);
});

test('an inaccessible registered target clears earlier answers and keeps settings and templates usable',()=>{
 const server=scoringEnvironment(),p=page();
 receiveScoringSetup(p,beginScoringSetup(p),server);
 const answers=p.calls.at(-1);answers.success(server.c.scoringGetInitData(answers.payload));
 assert.equal(p.h.state.rows.length,1);
 const setup=restoreScoringSetup(p);
 server.c.scoringSetConfig({headerRow:2,ruleTemplateId:'講評',ruleOutputSlots:[{target:'講評',col:'E',enabled:true}]});
 server.c.SpreadsheetApp.openById=()=>{throw Error('permission denied');};
 const templates=receiveScoringSetup(p,setup,server);
 const targetError=p.elements.get('targetListError');
 assert.equal(targetError.hidden,false);assert.match(targetError.textContent,/シート一覧取得エラー: permission denied/);
 templates.success(setupTemplate);assert.equal(p.calls.at(-1).method,'scoringGetRules');
 p.calls.at(-1).success({ok:true,rules:[],headers:[]});
 assert.equal(p.h.els.headerRowInput.value,'2');assert.equal(p.h.els.ruleTemplateSelect.value,'講評');
 assert.equal(p.h.els.saveConfigBtn.disabled,false);assert.equal(p.h.state.currentRulesResult.ok,true);
 assert.equal(p.h.state.rows.length,0);assert.equal(p.h.state.currentSheet,'');
 for(const id of ['sheetSelect','applyStartBtn','btnFlush','btnOpenTargetSpreadsheet'])assert.equal(p.elements.get(id)?.disabled,true,id);
 assert.ok(p.h.els.scoreInputs.every(input=>input.disabled));assert.ok(p.h.els.ruleOutInputs.every(input=>input.disabled));
 assert.match(targetError.textContent,/シート一覧取得エラー: permission denied/);
 p.h.els.reloadTemplatesBtn.onclick();p.calls.at(-1).success({ok:true,headers:[],templates:[]});
 assert.match(targetError.textContent,/シート一覧取得エラー: permission denied/);
});

test('a target lookup error leaves explicit action results visible',()=>{
 const server=scoringEnvironment(),p=page(),openById=server.c.SpreadsheetApp.openById;
 server.c.SpreadsheetApp.openById=()=>{throw Error('permission denied');};
 const templates=receiveScoringSetup(p,beginScoringSetup(p),server);
 const targetError=p.elements.get('targetListError');
 assert.equal(targetError.hidden,false);assert.match(targetError.textContent,/シート一覧取得エラー: permission denied/);
 templates.success(setupTemplate);

 p.elements.get('saveConfigBtn').onclick();assert.equal(p.calls.at(-1).method,'scoringSetConfig');
 p.calls.at(-1).failure(Error('書き込みに失敗'));
 assert.equal(p.h.els.settingsStatus.textContent,'保存エラー: 書き込みに失敗');
 p.elements.get('saveConfigBtn').onclick();const save=p.calls.at(-1);
 save.success(server.c.scoringSetConfig(save.payload));
 assert.equal(p.h.els.settingsStatus.textContent,'保存しました');

 p.window.open=()=>null;p.elements.get('openRulesBtn').onclick();assert.equal(p.calls.at(-1).method,'scoringGetRulesEditUrl');
 p.calls.at(-1).failure(Error('ルール用シートを開けません'));
 assert.match(p.h.els.settingsStatus.textContent,/URL取得エラー: ルール用シートを開けません/);
 assert.match(targetError.textContent,/シート一覧取得エラー: permission denied/);

 server.c.SpreadsheetApp.openById=openById;
 receiveScoringSetup(p,restoreScoringSetup(p),server);
 assert.equal(targetError.hidden,true);assert.equal(targetError.textContent,'');
});

test('unconnected scoring startup stops after the bootstrap',()=>{
 const p=page(),server=scoringEnvironment();
 server.c.SpreadsheetApp.getActiveSpreadsheet=()=>null;
 beginScoringSetup(p).success(server.c.scoringGetBootstrap());
 assert.equal(p.calls.length,1);
 assert.match(p.h.els.statusText.textContent,/運用スプレッドシートを接続/);
 assert.equal(p.h.els.saveConfigBtn.disabled,true);
});

test('a scoring configuration error retains the failed setup status without loading templates or answers',()=>{
 const p=page(),server=scoringEnvironment();
 server.props.set('TURRET_SCORING_CONFIG','{broken');
 beginScoringSetup(p).success(server.c.scoringGetBootstrap());
 assert.equal(p.calls.length,1);assert.match(p.h.els.statusText.textContent,/設定取得エラー: 保存済みの採点設定を読み取れません/);
 assert.equal(p.h.els.applyStartBtn.disabled,true);
});


test('saving after restored target access fails keeps the stored column bindings and template',()=>{
 const server=scoringEnvironment(),p=page();
 const cfg={scoreCols:['D'],displayCols:['G'],commentCol:'E',ruleTemplateId:'講評',ruleOutputSlots:[{target:'講評',col:'E',enabled:true}]};
 server.c.scoringSetConfig(cfg);
 receiveScoringSetup(p,beginScoringSetup(p),server);
 const answers=p.calls.at(-1);answers.success(server.c.scoringGetInitData(answers.payload));
 const setup=restoreScoringSetup(p);
 server.c.scoringSetConfig(cfg);
 server.c.SpreadsheetApp.openById=()=>{throw Error('permission denied');};
 receiveScoringSetup(p,setup,server).success(setupTemplate);
 assert.deepEqual([p.h.els.scoreHeaderSelects[0].value,p.h.els.displayHeaderSelects[0].value,p.h.els.ruleOutColInputs[0].value],['D','G','E']);
 assert.equal(p.h.els.scoreHeaderSelects[0].disabled,true);
 p.elements.get('saveConfigBtn').onclick();
 const save=p.calls.at(-1);assert.equal(save.method,'scoringSetConfig');
 save.success(server.c.scoringSetConfig(save.payload));
 const saved=server.c.scoringGetConfig();
 assert.deepEqual([saved.scoreCols[0],saved.displayCols[0],saved.commentCol,saved.ruleOutputSlots[0]?.col,saved.ruleTemplateId],['D','G','E','E','講評']);
});

function loadFromServer(p,server) {
 const request=p.calls.at(-1);assert.equal(request.method,'scoringGetInitData');
 let response;
 try{response=server.c.scoringGetInitData(request.payload);}
 catch(error){request.failure(error);return;}
 request.success(response);
}

function saveSettingsToServer(p,server) {
 p.elements.get('saveConfigBtn').onclick();
 const request=p.calls.at(-1);assert.equal(request.method,'scoringSetConfig');
 request.success(server.c.scoringSetConfig(request.payload));
 return request.payload;
}

for (const change of ['wrong header row','renamed header']) test('settings can recover scoring after a '+change,()=>{
 const server=scoringEnvironment(),p=page();
 server.c.scoringSetConfig({headerRow:1,scoreCols:['D'],scoreHeaders:['点数'],displayCols:['G'],displayHeaders:['回答'],
  commentCol:'E',commentHeader:'講評',ruleOutputSlots:[{target:'講評・改善点',col:'E',header:'講評',enabled:true}]});
 receiveScoringSetup(p,beginScoringSetup(p),server);
 loadFromServer(p,server);
 assert.equal(p.h.state.rows.length,1);
 if(change==='wrong header row'){
  p.h.els.headerRowInput.value='2';
  assert.equal(saveSettingsToServer(p,server).headerRow,2);
 }else{
  server.answer.rows[0][3]='評価点';
  p.h.els.applyStartBtn.onclick();
 }
 loadFromServer(p,server);
 assert.match(p.h.els.statusText.textContent,/読み込みエラー: 設定したヘッダがありません/);
 assert.equal(p.h.state.rows.length,0);
 assert.equal(p.h.els.navFlush.disabled,true);
 assert.ok(p.h.els.scoreInputs.every(input=>input.disabled));
 assert.equal(p.h.els.headerRowInput.disabled,false);
 if(change==='wrong header row'){
  p.h.els.headerRowInput.value='1';
  // 誤った行で選んだ列は、行番号の訂正と一緒に保存しない。
  assert.ok(p.h.els.scoreHeaderSelects[0].options.some(option=>option.value==='生徒'));
  p.h.els.scoreHeaderSelects[0].value='生徒';
 }else{
  const select=p.h.els.scoreHeaderSelects[0];
  assert.equal(select.disabled,false);
  assert.equal(select.value,'点数');
  assert.ok(select.options.some(option=>option.value==='評価点'));
  const count=p.calls.length;
  p.elements.get('saveConfigBtn').onclick();
  assert.equal(p.calls.length,count);
  assert.match(p.h.els.settingsStatus.textContent,/点数.*選び直し/);
  select.value='評価点';
 }
 const saved=saveSettingsToServer(p,server);
 assert.equal(saved.headerRow,1);
 assert.equal(saved.scoreHeaders[0],change==='wrong header row'?'点数':'評価点');
 assert.deepEqual([saved.scoreCols[0],saved.displayCols[0],saved.commentCol],['D','G','E']);
 loadFromServer(p,server);
 assert.equal(p.h.state.rows.length,1);
 assert.equal(p.h.els.scoreInputs[0].disabled,false);
 assert.equal(p.h.els.navFlush.disabled,false);
 assert.equal(p.h.els.scoreHeaderSelects[0].value,saved.scoreHeaders[0]);
});

test('apply can retry the initial answer request for a single target',()=>{
 const server=scoringEnvironment(),p=page();
 receiveScoringSetup(p,beginScoringSetup(p),server);
 const answers=p.calls.at(-1);answers.failure(Error('回答取得の一時エラー'));
 assert.match(p.h.els.statusText.textContent,/回答取得の一時エラー/);
 assert.equal(p.h.els.applyStartBtn.disabled,false);
 p.h.els.applyStartBtn.onclick();
 const retry=p.calls.at(-1);assert.equal(retry.method,'scoringGetInitData');assert.notEqual(retry,answers);
 retry.success(server.c.scoringGetInitData(retry.payload));assert.equal(p.h.state.rows.length,1);
});

test('a delayed save cannot reopen target operations after access fails and remaining drafts trigger the leave warning',()=>{
 const server=scoringEnvironment(),p=page();
 receiveScoringSetup(p,beginScoringSetup(p),server);
 const answers=p.calls.at(-1);answers.success(server.c.scoringGetInitData(answers.payload));
 const target=p.h.state.currentSheet;
 p.h.els.ruleOutInputs[0].value='手入力の下書き';p.h.markDirty();p.elements.get('btnFlush').onclick();
 const save=p.calls.at(-1);assert.equal(save.method,'scoringSaveRows');
 const setup=restoreScoringSetup(p);
 server.c.SpreadsheetApp.openById=()=>{throw Error('permission denied');};
 receiveScoringSetup(p,setup,server);
 save.failure(Error('反映できません'));
 assert.ok(p.h.loadPendingEditFromLocalStorage(target,2));
 let warned=false;p.events['window:beforeunload']({preventDefault(){warned=true;}});
 assert.equal(warned,true);
 assert.equal(p.h.els.navFlush.disabled,true);
 assert.match(p.elements.get('targetListError').textContent,/permission denied/);
});

test('a template retry begun during restore cannot supply feedback for the previous configuration',()=>{
 const server=scoringEnvironment(),p=page();
 server.c.scoringSetConfig({ruleTemplateId:'T'});
 receiveScoringSetup(p,beginScoringSetup(p),server);
 p.calls.find(call=>call.method==='scoringGetRuleTemplates').failure(Error('一時エラー'));
 const setup=restoreScoringSetup(p), count=p.calls.length;
 p.h.els.reloadTemplatesBtn.onclick();
 const oldList=p.calls.length>count?p.calls.at(-1):null;
 server.c.scoringSetConfig({ruleTemplateId:'U'});
 receiveScoringSetup(p,setup,server);
 const answers=p.calls.at(-1);answers.success(server.c.scoringGetInitData(answers.payload));
 const list=(...names)=>({ok:true,headers:['templateId','enabled','name'],templates:names.map(name=>({templateId:name,enabled:true,name}))});
 const rules=message=>tableResult([message]);
 p.calls.findLast(call=>call.method==='scoringGetRuleTemplates').success(list('T','U'));
 p.calls.at(-1).success(rules('Uの講評'));
 const after=p.calls.length;
 if(oldList)oldList.success(list('T','U'));
 if(p.calls.length>after)p.calls.at(-1).success(rules('Tの講評'));
 assert.equal(p.h.state.currentTemplateId,'U');
 p.h.els.reapplyRulesBtn.onclick();p.h.finishPendingFeedback_();
 assert.equal(p.h.els.ruleOutInputs[0].value,'Uの講評');
});

test('saving while the template list fails retains the selected template ID',()=>{
 const server=scoringEnvironment(),p=page();
 server.c.scoringSetConfig({ruleTemplateId:'講評'});
 const select=p.elements.get('ruleTemplateSelect');
 receiveScoringSetup(p,beginScoringSetup(p),server);
 p.calls.find(call=>call.method==='scoringGetRuleTemplates').failure(Error('一覧を取得できません'));
 assert.equal(select.disabled,true);assert.equal(select.options[0].value,'講評');
 assert.match(select.options[0].textContent,/一覧を取得できません/);
 p.elements.get('saveConfigBtn').onclick();
 const save=p.calls.at(-1);assert.equal(save.method,'scoringSetConfig');
 assert.equal(save.payload.ruleTemplateId,'講評');
});

test('comparison escapes student content and clearly shows held and returned states',()=>{
 const p=page();const card=p.h.comparisonCard_({name:'生徒',target:{sheetName:'回答'},rowNumber:2,state:'pending',returnState:'済',date:'2026-09-29',answers:[{header:'回答',value:'<img src=x onerror=alert(1)>'}]});
 assert.match(card,/返却保留/);assert.match(card,/返却: 済/);assert.match(card,/&lt;img/);assert.doesNotMatch(card,/<img/);
});

function tableResult(messages,min){
 const rules=messages.map((message,i)=>({target:'出力'+(i+1),enabled:1,visible:1,message,_rowNumber:2,
  _tableConditions:Array.from({length:5},(_,slot)=>slot===0&&min!=null?{op:'>=',value:min}:{op:'any'}),_scorePolicy:anyPolicy()}));
 return {ok:true,tableFormat:true,scorePolicy:anyPolicy(),headers:['target','message','visible','enabled'],rules};
}
function rulesPage(){
 const p=readyPage(),result=tableResult(['auto A','auto B','auto C']);
 p.h.state.config.ruleTemplateId='test';
 p.h.state.currentRulesResult=result;p.h.state.currentRules=result.rules;
 p.h.state.ruleOutputSlotsResolved=result.rules.map(({target})=>({target}));
 return p;
}
test('テンプレート再取得時は前の条件を破棄し新しい点数で判定する',()=>{
 const p=rulesPage();p.h.loadCurrentTemplateRules('next');
 assert.equal(p.h.state.currentRules,null);
 p.calls.at(-1).success(tableResult(['new'],3));
 const evaluate=score=>p.h.evaluateRulesLocallyMulti_(p.h.state.currentRules,[score],p.h.state.ruleOutputSlotsResolved);
 assert.equal(evaluate(2).outputs[0],'');assert.equal(evaluate(3).outputs[0],'new');
});
test('pending re-evaluation is saved under the old target before switching sheets',()=>{
 const p=rulesPage();p.window.confirm=()=>false;p.h.handleScoresChanged();p.h.els.sheetSelect.value='["other-book",2]';p.h.els.sheetSelect.onchange();
 assert.equal(p.h.loadPendingEditFromLocalStorage('["book",1]',2).comment,'auto A');assert.equal(p.h.loadPendingEditFromLocalStorage('["other-book",2]',2),null);
});
test('explicit re-evaluation marks its generated feedback dirty',()=>{const p=rulesPage();p.h.handleScoresChanged();p.h.finishPendingFeedback_();assert.equal(p.h.state.dirty,true);});
for (const phase of ['scheduled','waiting for rules']) test('initial template listing preserves earlier score feedback '+phase,()=>{
 const server=scoringEnvironment(),p=page();
 server.c.scoringSetConfig({ruleTemplateId:'講評',nameCol:'B',displayCols:['G'],scoreCols:['D'],commentCol:'E'});
 const templates=receiveScoringSetup(p,beginScoringSetup(p),server);
 loadFromServer(p,server);
 assert.equal(p.h.state.rows.length,1);
 p.h.els.scoreInputs[0].value='4';
 p.h.els.scoreInputs[0].oninput();
 if(phase==='waiting for rules'){
  assert.equal(p.h.saveCurrentRow(),false);
  assert.match(p.h.els.statusText.textContent,/ルールを取得してから保存/);
 }
 templates.success(setupTemplate);
 let rules=p.calls.at(-1);assert.equal(rules.method,'scoringGetRules');assert.equal(rules.payload.templateId,'講評');
 if(phase==='waiting for rules'){
  const oldRules=rules,frame=p.elements.get('ruleBuilderFrame');
  frame.contentWindow={};
  p.events['window:message']({source:frame.contentWindow,data:{type:'template-table-saved'}});
  const refresh=p.calls.at(-1);assert.equal(refresh.method,'scoringGetRuleTemplates');
  refresh.success(setupTemplate);
  rules=p.calls.at(-1);assert.equal(rules.method,'scoringGetRules');assert.notEqual(rules,oldRules);
  oldRules.success(tableResult(['古い講評']));
  assert.equal(p.h.els.ruleOutInputs[0].value,'');
 }
 rules.success(tableResult(['入力した点数の講評'],4));
 p.h.finishPendingFeedback_();
 assert.equal(p.h.els.ruleOutInputs[0].value,'入力した点数の講評');
 assert.equal(p.h.saveCurrentRow(),true);
 assert.equal(p.h.loadPendingEditFromLocalStorage(p.h.state.currentSheet,2).comment,'入力した点数の講評');
});

test('unavailable rules preserve feedback and delay saving until the same row can be evaluated',()=>{
 const p=rulesPage();p.h.els.ruleOutInputs[0].value='existing';p.h.loadCurrentTemplateRules('test');const request=p.calls.at(-1);
 p.h.handleScoresChanged();p.h.finishPendingFeedback_();assert.equal(p.h.els.ruleOutInputs[0].value,'existing');assert.equal(p.h.saveCurrentRow(),false);
 request.failure(Error('offline'));assert.equal(p.h.els.ruleOutInputs[0].value,'existing');assert.equal(p.h.saveCurrentRow(),false);
 p.h.loadCurrentTemplateRules('test');p.calls.at(-1).success(tableResult(['ready']));assert.equal(p.h.els.ruleOutInputs[0].value,'ready');assert.equal(p.h.saveCurrentRow(),true);
});
test('manual feedback cancels pending evaluation including a late rule load',()=>{
 const p=rulesPage();p.h.loadCurrentTemplateRules('test');const request=p.calls.at(-1);p.h.handleScoresChanged();p.h.finishPendingFeedback_();
 p.h.els.ruleOutInputs[0].value='manual';p.h.els.ruleOutInputs[0].oninput();request.success(tableResult(['automatic']));p.h.finishPendingFeedback_();assert.equal(p.h.els.ruleOutInputs[0].value,'manual');assert.equal(p.h.saveCurrentRow(),true);
});
test('reapplying slot one does not replace manually edited slots two and three',()=>{
 const p=rulesPage();p.h.els.ruleOutInputs.forEach((e,i)=>{e.value='manual '+i;});p.h.els.reapplyRulesBtn.onclick();p.h.finishPendingFeedback_();assert.deepEqual(Array.from(p.h.els.ruleOutInputs,e=>e.value),['auto A','manual 1','manual 2']);
});
test('rule evaluation and rule summary share one fetch',()=>{const p=rulesPage();const before=p.calls.length;p.h.loadCurrentTemplateRules('test');p.h.renderRulesSummary('test');assert.equal(p.calls.length-before,1);});
test('grading loads summaries and comparison details are requested only when opened',()=>{
 const p=readyPage();assert.equal(p.calls.filter(c=>c.method==='scoringGetInitData').at(-1).payload.reviewMode,'summary');p.h.openComparison_('group','row');assert.equal(p.calls.at(-1).method,'scoringGetComparison');
 const request=p.calls.at(-1);p.elements.get('comparisonClose').onclick();request.success({id:'group',responses:[]});assert.equal(p.elements.get('comparisonDialog').open,false);assert.equal(p.h.state.comparison,null);
});

test('closing the page warns when rule loading prevents local persistence',()=>{const p=rulesPage();p.h.state.currentRules=null;p.h.handleScoresChanged();let prevented=false;const event={preventDefault(){prevented=true;}};p.events['window:beforeunload'](event);assert.equal(prevented,true);assert.equal(event.returnValue,'');});
test('retrying one slot after rule fetch failure preserves the other manual slots',()=>{
 const p=rulesPage();p.h.state.currentRules=null;p.h.state.currentRulesResult={ok:false};p.h.els.ruleOutInputs.forEach((e,i)=>{e.value='manual '+i;});p.h.els.reapplyRulesBtn.onclick();assert.equal(p.calls.at(-1).method,'scoringGetRules');
 p.calls.at(-1).success(tableResult(['retried']));assert.deepEqual(Array.from(p.h.els.ruleOutInputs,e=>e.value),['retried','manual 1','manual 2']);
});
test('adoption updates the summary in one RPC',()=>{
 const p=readyPage();p.h.state.comparison={group:{id:'group',fingerprint:'fingerprint'},current:'one',other:'two'};p.elements.get('comparisonDialog').open=true;const before=p.calls.length;p.h.adoptComparison_(['one']);const request=p.calls.at(-1);assert.equal(request.payload.reviewMode,'summary');request.success({ok:true,review:{rows:{},groups:[],detailsDeferred:true}});assert.equal(p.calls.length,before+1);assert.equal(p.elements.get('comparisonDialog').open,false);
});

test('comparison rejects a fresh group that no longer contains the displayed response',()=>{const p=readyPage();p.h.openComparison_('group','old-row');p.calls.at(-1).success({id:'group',responses:[{key:'other-row'}]});assert.equal(p.h.state.comparison,null);assert.match(p.elements.get('comparisonMessage').textContent,/読み直/);});

test('rule evaluation skips conditions for filled or unused output targets',()=>{
 const p=rulesPage();let evaluated=0;
 const skipped=()=>({target:'出力1',get _tableConditions(){evaluated++;return [];},message:'later'});
 const rules=[...tableResult(['first']).rules,...Array.from({length:2000},skipped),{...skipped(),target:'出力3'}];
 evaluated=0;
 const result=p.h.evaluateRulesLocallyMulti_(rules,[5],[{target:'出力1'}]);assert.equal(result.outputs[0],'first');assert.equal(evaluated,0);
});


test('table outputs keep fixed positions and reject invalid scores without replacing manual feedback',()=>{
 const p=readyPage();p.h.state.config.ruleTemplateId='表';
 const r={target:'出力3',whenExpr:'score1>=0',message:'値{枠1}',enabled:1,_tableConditions:[{op:'>=',value:0},{op:'any'},{op:'any'},{op:'any'},{op:'any'}],_scorePolicy:[{mode:'list',values:[0,.5,1]},...Array.from({length:4},()=>({mode:'any'}))]};
 const headers=['target','whenExpr','message','enabled'];p.h.state.currentRules=[r];p.h.state.currentRulesHeaders=headers;
 const slots=p.h.resolveRuleOutputSlots_({ruleOutputSlots:[{col:'E',enabled:true},{col:'F',enabled:true},{col:'G',enabled:true}]},[r],headers);
 assert.deepEqual(Array.from(slots,s=>s.target),['出力1','出力2','出力3']);assert.equal(slots[2].col,'G');
 const evaluate=value=>p.h.evaluateRulesLocallyMulti_([r],[value,'','','',''],slots);
 assert.deepEqual(Array.from(evaluate('.5').outputs),['','','値0.5']);assert.equal(evaluate('1.').outputs[2],'値1');assert.equal(evaluate('').outputs[2],'');assert.match(evaluate('oops').error,/数値/);
 p.h.state.ruleOutputSlotsResolved=slots;p.h.els.ruleOutInputs[0].value='手直し';p.h.els.scoreInputs[0].value='oops';p.h.handleScoresChanged();p.h.finishPendingFeedback_();assert.equal(p.h.els.ruleOutInputs[0].value,'手直し');
});

test('deleting the selected template clears cached conditions and preserves manual feedback',()=>{
 const p=rulesPage();p.h.els.ruleOutInputs[0].value='手直し';p.h.loadRuleTemplates_('test');p.calls.at(-1).success({ok:true,headers:['templateId','name','enabled'],templates:[]});
 assert.equal(p.h.state.config.ruleTemplateId,'');assert.equal(p.h.state.currentRules,null);
 p.h.handleScoresChanged();p.h.finishPendingFeedback_();assert.equal(p.h.els.ruleOutInputs[0].value,'手直し');
});

const anyPolicy=()=>Array.from({length:5},()=>({mode:'any'}));
function compactRule(row,output,message,visible=1,condition=1){return {target:'出力'+output,whenExpr:'score1=='+condition,whenLabel:'枠1 '+condition+'・枠2 '+condition,message,enabled:1,visible,_rowNumber:row,_tableConditions:[{op:'=',value:condition},{op:'=',value:condition},{op:'any'},{op:'any'},{op:'any'}],_scorePolicy:anyPolicy()};}
test('summary groups outputs by original row and individually filters display flags',()=>{
 const p=readyPage(),rules=[];for(let i=1;i<=4;i++){rules.push(compactRule(i+1,1,'ABCD'[i-1]+'1',1,i),compactRule(i+1,2,'ABCD'[i-1]+'2',1,i));}
 const rows=p.h.buildRulesSummaryRows_(rules,['target','whenExpr','whenLabel','message','visible']);
 assert.equal(rows.length,4);assert.equal(rows[0].when,'①:1・②:1');assert.deepEqual(Array.from(rows[0].outputs,x=>x.text),['A1','A2']);
 rules[0].visible=0;const filtered=p.h.buildRulesSummaryRows_(rules,['target','whenExpr','message','visible']);assert.equal(filtered.length,4);assert.deepEqual(Array.from(filtered[0].outputs,x=>x.text),['A2']);
 rules[1].visible=0;assert.equal(p.h.buildRulesSummaryRows_(rules,['target','whenExpr','message','visible']).length,3);
});
test('summary preserves comparison operators and never merges separate original rows',()=>{
 const p=readyPage(),a=compactRule(2,1,'zero'),b=compactRule(3,2,'other');a._tableConditions[0]={op:'>=',value:0};a._tableConditions[1]={op:'any'};
 const result=p.h.buildRulesSummaryRows_([a,b],['target','message','visible']);assert.equal(result.length,2);assert.equal(result[0].when,'①:>=0');
 a._tableConditions=Array.from({length:5},()=>({op:'any'}));assert.equal(p.h.buildRulesSummaryRows_([a],['target','message','visible'])[0].when,'条件なし');
});
test('table evaluation uses optional policy and reports matches independently of visibility',()=>{
 const p=readyPage(),a=compactRule(2,1,'A',0),b=compactRule(3,2,'B');b._tableConditions=Array.from({length:5},()=>({op:'any'}));
 const slots=[{target:'出力1'},{target:'出力2'},{target:'出力3'}],headers=['target','whenExpr','message','enabled'];
 const evaluate=scores=>p.h.evaluateRulesLocallyMulti_([a,b],scores,slots);
 let result=evaluate(['1','1','','','']);assert.deepEqual(Array.from(result.outputs),['A','B','']);assert.equal(result.matchedRowsByTarget['出力1'],2);assert.equal(result.matchedRowsByTarget['出力2'],3);
 result=evaluate(['-1.5','','','','']);assert.equal(result.error,null);assert.deepEqual(Array.from(result.outputs),['','B','']);
 a._scorePolicy[0]={mode:'list',values:[0,1]};assert.match(evaluate(['2','','','','']).error,/設定した点数/);assert.equal(evaluate(['0','','','','']).error,null);assert.equal(evaluate(['','','','','']).error,null);
});
test('empty table rules still enforce score policy from the table response',()=>{
 const p=readyPage();p.h.state.currentRulesResult={tableFormat:true,scorePolicy:[{mode:'list',values:[0]},...anyPolicy().slice(1)]};
 const result=p.h.evaluateRulesLocallyMulti_([],['2','','','',''],[]);assert.match(result.error,/設定した点数/);
});
test('summary highlights only the visible output adopted from its own source row',()=>{
 const p=readyPage(),a=compactRule(2,1,'A',0),b=compactRule(3,2,'B'),c=compactRule(4,2,'C');
 Object.assign(p.h.state,{currentTemplateId:'表',currentRulesResult:{ok:true,rules:[a,b,c],headers:['target','whenExpr','message','visible']},lastMatchedRule:{templateId:'表',matchedRowsByTarget:{出力1:2,出力2:3}}});
 p.h.renderRulesSummary('表');const container=p.h.els.rulesSummary;
 const spans=container.children.flatMap(line=>line.children).filter(el=>el.className==='rule-msg rule-output');container.querySelectorAll=()=>spans;
 p.h.updateRulesSummaryHighlight_('表');assert.equal(spans.length,2);assert.equal(spans[0].textContent,'B');assert.equal(spans[0].classList.contains('rule-output--matched'),true);assert.equal(spans[1].classList.contains('rule-output--matched'),false);
 p.h.updateRulesSummaryHighlight_('別');assert.equal(spans[0].classList.contains('rule-output--matched'),false);
});

test('summary retains the full text and condition for truncated rows',()=>{
 const p=readyPage(),message='長い講評'.repeat(30),rule=compactRule(2,1,message);
 Object.assign(p.h.state,{currentTemplateId:'表',currentRulesResult:{ok:true,rules:[rule],headers:['target','whenExpr','message','visible']}});
 p.h.renderRulesSummary('表');const line=p.h.els.rulesSummary.children[0],output=line.children.find(el=>el.className==='rule-msg rule-output');
 assert.equal(output.textContent,message);assert.match(line.title,/①/);assert.ok(line.title.includes(message));
});

test('rendering another answer clears output highlights from the previous student',()=>{
 const p=readyPage();p.h.state.lastMatchedRule={templateId:'表',matchedRowNumber:2,matchedRowsByTarget:{出力1:2,出力2:3}};p.h.renderCurrentRow();assert.equal(p.h.state.lastMatchedRule.templateId,'');assert.deepEqual(Object.keys(p.h.state.lastMatchedRule.matchedRowsByTarget),[]);
});
test('finite exponent-form scores round-trip stored decimal values without bypassing restrictions',()=>{
 const p=readyPage(),r=compactRule(2,1,'値{枠1}');r._tableConditions=Array.from({length:5},()=>({op:'any'}));r._scorePolicy[0]={mode:'list',values:[1e-7]};
 const evaluate=value=>p.h.evaluateRulesLocallyMulti_([r],[value,'','','',''],[{target:'出力1'}]);
 assert.equal(evaluate('1e-7').error,null);assert.equal(evaluate('1e-7').outputs[0],'値1e-7');assert.match(evaluate('2e-7').error,/設定した点数/);assert.match(evaluate('1e999').error,/数値/);
});

test('開始行・シート変更の前に元の採点を保存し、失敗・取消では留まる',()=>{
 for(const change of ['start','switch','cancel']){
  const p=readyPage(),{state,els}=p.h;els.scoreInputs[0].value='4';p.h.markDirty();const before=p.calls.length;
  p.window.confirm=()=>change!=='cancel';
  if(change==='switch'){els.sheetSelect.value='["book",2]';els.sheetSelect.onchange();}
  else{els.startRowInput.value='4';els.applyStartBtn.onclick();}
  assert.equal(state.config.startRow,2);assert.equal(state.currentSheet,'["book",1]');
  if(change==='cancel'){assert.equal(p.calls.length,before);assert.equal(Number(els.startRowInput.value),2);continue;}
  const save=p.calls.at(-1);assert.equal(save.method,'scoringSaveRows');
  save.success({results:[{rowNumber:2,ok:change==='start',error:'競合'}]});
  if(change==='start'){
   const configure=p.calls.at(-1);assert.equal(configure.method,'scoringSetConfig');assert.equal(configure.payload.startRow,4);
   configure.success(configure.payload);assert.equal(state.config.startRow,4);assert.equal(p.calls.at(-1).payload.startRow,4);
  }else{assert.equal(state.currentSheet,'["book",1]');assert.ok(p.h.loadPendingEditFromLocalStorage(state.currentSheet,2));}
 }
});

test('得点の複数桁・小数・負数とIMEは通常入力、1桁制限だけ高速入力',()=>{
 const p=readyPage(),input=p.h.els.scoreInputs[0];p.document.activeElement=input;input.classList.add('score-input');
 const policy=anyPolicy();p.h.state.currentRulesResult={scorePolicy:policy};
 const press=(key,isComposing=false)=>{let prevented=false;p.events.keydown({key,isComposing,preventDefault(){prevented=true;}});return prevented;};
 input.value='1';assert.equal(press('0'),false);assert.equal(input.value,'1');
 policy[0]={mode:'list',values:[10,-1,0.5]};for(const k of ['0','-','.','5'])assert.equal(press(k),false);
 policy[0]={mode:'list',values:[1,2,3]};assert.equal(press('2',true),false);assert.equal(press('2'),true);assert.equal(input.value,'2');
});
test('貼り付けの違反行は講評を維持して下書きだけに残る',()=>{
 const p=rulesPage(),{state,els}=p.h;state.currentRules[0]._scorePolicy[0]={mode:'list',values:[1,2,3]};
 els.ruleOutInputs[0].value='残す';els.scoreInputs[0].value='9';els.scoreInputs[0].oninput();
 const n=p.calls.length;p.elements.get('btnFlush').onclick();
 assert.equal(p.calls.length,n);assert.match(p.elements.get('statusText').textContent,/枠1/);
 assert.equal(p.h.loadPendingEditFromLocalStorage(state.currentSheet,2).comment,'残す');
});

test('開始行の確定中は追加入力を止め、設定保存失敗なら元の設定で復帰する',()=>{
 const {h,calls}=readyPage();h.els.startRowInput.value='4';h.els.applyStartBtn.onclick();
 assert.equal(h.els.scoreInputs[0].disabled,true);calls.at(-1).failure(Error('保存失敗'));
 assert.equal(h.els.scoreInputs[0].disabled,false);assert.equal(h.state.config.startRow,2);
});
