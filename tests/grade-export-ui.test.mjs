import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';
import {plain} from './helpers/admin-environment.mjs';
import {createPerformanceFixture} from './helpers/turret-performance-fixtures.mjs';

const source=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
function client(backend=scoringEnvironment()) {
 const elements=new Map(),selectors=new Map(),timers=new Map(),calls=[],messages=[];let tick=0;
 const c=vm.createContext({console,structuredClone,setTimeout:fn=>{timers.set(++tick,fn);return tick;},clearTimeout:id=>timers.delete(id),document:{getElementById:id=>elements.get(id)||null,querySelectorAll:s=>selectors.get(s)||[]}});
 vm.runInContext(source,c);vm.runInContext('render=()=>{};state.panel="grades";',c);
 c.status=(...args)=>messages.push(args);c.confirmAction=async()=>true;
 const g=vm.runInContext('gradeUI',c),profile=plain(backend.c.gradeDefault_());profile.base.valueHeader='点数';
 Object.assign(g,{loaded:true,profile,store:{revision:'',value:{draft:plain(profile),presets:[]}},data:{headers:['点数','授業日','名前'],classes:[{id:'a',name:'A',students:[]},{id:'b',name:'B',students:[]}]}});
 const server=async(method,...args)=>{
  calls.push({method,args:plain(args)});
  if(method==='gradePreview')return {revision:'preview',issues:[],responses:[],classes:[]};
  if(method==='gradeGetConsole')return {store:plain(backend.c.gradeReadStore_()),data:plain(g.data)};
  return plain(backend.c[method](...plain(args)));
 };
 c.rpc=server;
 const element=(id,value)=>{const el={id,value,dataset:{},matches:()=>true};elements.set(id,el);return el;};
 return {c,g,backend,elements,selectors,timers,calls,messages,server,element};
}

test('column reorder reads current selects and marks the result stale',async()=>{
 const e=client();e.element('gradeDateHeader','授業日');e.element('gradeValueHeader','点数');e.element('gradeSort','number');
 e.selectors.set('[data-grade-leading]',[{value:'roster:email'},{value:'field:名前'}]);e.g.result={revision:'old'};
 await e.c.gradeAction('up',{dataset:{index:'1'}});
 assert.deepEqual(plain(e.g.profile.base.leading),['field:名前','roster:email']);assert.equal(e.g.profile.base.sort,'number');assert.equal(e.g.dirty,true);assert.equal(e.g.result,null);
 assert.equal(e.timers.size,1);
});

test('class selection distinguishes all selected from no classes and captures period',()=>{
 const e=client();e.element('gradeStart','2026-09-01');e.element('gradeEnd','2026-09-30');
 e.selectors.set('[data-grade-class]:checked',[{dataset:{gradeClass:'a'}},{dataset:{gradeClass:'b'}}]);e.c.gradeReadInputs();assert.deepEqual(plain(e.g.profile.base.classIds),[]);
 e.selectors.set('[data-grade-class]:checked',[]);e.c.gradeReadInputs();assert.deepEqual(plain(e.g.profile.base.classIds),['__none__']);assert.equal(e.g.profile.base.start,'2026-09-01');
});

test('switching classes refreshes options for grades and leading fields without a reload',()=>{
 const e=client();e.g.step=2;e.g.data.headers.push('発表点');
 e.g.data.classes[0].headers=['授業日','点数'];e.g.data.classes[1].headers=['授業日','発表点'];
 e.g.profile.base.classIds=['a'];
 assert.doesNotMatch(e.c.renderGrades(),/発表点/);
 e.g.profile.base.classIds=['b'];
 const html=e.c.renderGrades();
 assert.match(html,/value="発表点"/);assert.match(html,/value="field:発表点"/);
 assert.doesNotMatch(html,/value="field:点数"/);assert.equal(e.calls.length,0);
});

test('failed autosave retains current inputs, dirty state and revision, then retry succeeds',async()=>{
 const e=client();e.g.profile.base.sort='number';e.c.gradeChanged();e.c.rpc=async()=>{throw Error('offline');};
 await assert.rejects(e.c.gradePersist(),/offline/);assert.equal(e.g.dirty,true);assert.equal(e.g.store.revision,'');assert.equal(e.g.profile.base.sort,'number');
 e.c.rpc=e.server;await e.c.gradePersist();assert.equal(e.g.dirty,false);assert.equal(e.backend.c.gradeReadStore_().value.draft.base.sort,'number');assert.ok(e.g.store.revision);
});

test('autosave response cannot mark edits made during a pending request as saved',async()=>{
 const e=client();let finish;e.c.rpc=async(method,...args)=>{await new Promise(resolve=>{finish=resolve;});return e.server(method,...args);};
 e.g.profile.base.sort='number';e.c.gradeChanged();const first=e.c.gradePersist();await Promise.resolve();await Promise.resolve();
 e.g.profile.base.sort='roster';e.c.gradeChanged();finish();await first;
 assert.equal(e.g.dirty,true);assert.equal(e.g.profile.base.sort,'roster');assert.equal(e.backend.c.gradeReadStore_().value.draft.base.sort,'number');
 e.c.rpc=e.server;await e.c.gradePersist();assert.equal(e.g.dirty,false);assert.equal(e.backend.c.gradeReadStore_().value.draft.base.sort,'roster');
});

test('named preset excludes scope by default while preserving the current working scope',async()=>{
 const e=client();e.g.profile.base.classIds=['a'];e.g.profile.base.start='2026-09-01';e.g.profile.base.end='2026-09-30';e.g.profile.base.sort='number';e.c.gradeChanged();e.element('gradePresetName','年間');
 await e.c.gradeAction('save-as',{});const saved=plain(e.backend.c.gradeReadStore_().value);
 assert.equal(e.calls.length,1);assert.equal(e.g.dirty,false);
 assert.equal(saved.presets.length,1);assert.equal(saved.presets[0].name,'年間');assert.deepEqual(saved.presets[0].profile.base.classIds,[]);assert.equal(saved.presets[0].profile.base.start,'');
 assert.deepEqual(saved.draft.base.classIds,['a']);assert.equal(saved.draft.base.start,'2026-09-01');assert.equal(saved.presets[0].profile.base.sort,'number');
 e.g.profile.base.sort='name';e.c.gradeChanged();await e.c.gradePersist();assert.equal(e.backend.c.gradeReadStore_().value.presets[0].profile.base.sort,'number');
});

test('saving a scoped preset keeps the scope in both records',async()=>{
 const e=client();e.g.remember=true;e.g.profile.base.classIds=['b'];e.element('gradePresetName','B組');
 await e.c.gradeAction('save-as',{});
 const saved=plain(e.backend.c.gradeReadStore_().value);
 assert.deepEqual(saved.presets[0].profile.base.classIds,['b']);assert.deepEqual(saved.presets[0].profile,saved.draft);
});

test('empty lesson dates share the individual answer key and never create a class correction',async()=>{
 const e=client(),r={courseId:'a',date:'',id:'row',fingerprint:'f'},issue={courseId:'a',type:'date',date:'',responses:[r]};
 e.g.course='a';e.g.result={issues:[issue],responses:[r]};
 assert.equal(e.c.gradeCorrectionKey('date-rule',issue),e.c.gradeCorrectionKey('answer-rule',r));
 const draft={date:'2026-09-24',mode:'planned'};
 assert.deepEqual(plain(e.c.gradeCorrectionRule('date-rule',issue,draft)),['answers',{id:'row',fingerprint:'f',to:draft.date,mode:'planned'}]);
 const details={open:true,dataset:{},hasAttribute:()=>true,lastElementChild:{}};
 await e.c.gradeOpenDetails(details);assert.equal(details.lastElementChild.innerHTML,'');
});

test('load preset makes an independent draft and saves it without changing the preset',async()=>{
 const e=client();e.element('gradePresetName','年度');e.g.remember=true;e.g.profile.base.classIds=['a'];e.c.gradeChanged();await e.c.gradeAction('save-as',{});
 const id=e.g.preset;e.element('gradePreset',id);e.g.profile.base.sort='number';e.c.gradeChanged();await e.c.gradeAction('load-preset',{});
 assert.equal(e.g.profile.base.sort,'name');assert.deepEqual(plain(e.g.profile.base.classIds),['a']);assert.equal(e.g.step,1);
 e.g.profile.base.sort='roster';e.c.gradeChanged();await e.c.gradePersist();assert.equal(e.backend.c.gradeReadStore_().value.presets[0].profile.base.sort,'name');
});

test('ICS confirmation cancel retains schedule and acceptance preserves correction decisions',async()=>{
 const e=client();e.g.profile.calendar=[{id:'old'}];e.g.profile.rules.dates=[{courseId:'a',from:'2026-09-25',to:'2026-09-24',mode:'planned'}];const before=plain(e.g.profile.rules),next=[{id:'new',title:'A',date:'2026-09-28',time:'09:00'}];
 e.c.rpc=async()=>next;e.c.confirmAction=async()=>false;const event={target:{id:'gradeIcs',files:[{size:100,text:async()=> 'ics'}]}};await e.c.gradeChange(event);assert.deepEqual(plain(e.g.profile.calendar),[{id:'old'}]);
 e.c.confirmAction=async()=>true;await e.c.gradeChange(event);assert.deepEqual(plain(e.g.profile.calendar),next);assert.deepEqual(plain(e.g.profile.rules),before);assert.equal(e.g.dirty,true);
});

test('all class mappings are read together and persist as one draft',async()=>{
 const e=client();e.selectors.set('[data-grade-mapping]',[{dataset:{gradeMapping:'a'},value:'授業A'},{dataset:{gradeMapping:'b'},value:'授業B'}]);
 await e.c.gradeChange({target:{id:'gradeMap0',matches:()=>true}});await e.c.gradePersist();
 assert.deepEqual(plain(e.backend.c.gradeReadStore_().value.draft.base.mapping),{a:'授業A',b:'授業B'});
});

test('editing a duplicate choice selects it and incomplete or conflicting choices never save',async()=>{
 const e=client(),result={issues:[{type:'duplicate',courseId:'a',key:'group',fingerprint:'fp',responses:[{id:'a'},{id:'b'}]}],responses:[]};
 Object.assign(e.g,{result,course:'a',step:3});
 const first=e.element('gradeAssignment0_0','0'),second=e.element('gradeAssignment0_1',''),checkbox={checked:false},row={dataset:{gradeCorrection:'duplicate-rule',index:'0'},querySelector:()=>checkbox};
 first.matches=second.matches=()=>false;first.closest=second.closest=()=>row;
 await e.c.gradeChange({target:first});assert.equal(checkbox.checked,true);
 await assert.rejects(e.c.gradeAction('apply-corrections',{}),/扱い/);
 assert.equal(e.g.profile.rules.duplicates.length,0);assert.equal(e.g.result,result);assert.equal(e.calls.length,0);
 first.value=second.value='1';await e.c.gradeChange({target:second});
 await assert.rejects(e.c.gradeAction('apply-corrections',{}),/同じ回/);
 first.value='0';await e.c.gradeChange({target:first});
 result.issues[0].responses.reverse();
 e.c.rpc=(method,{previewCourseId,...payload})=>e.server(method,payload);
 await e.c.gradeAction('apply-corrections',{});
 assert.deepEqual(plain(e.backend.c.gradeReadStore_().value.draft.rules.duplicates),[{key:'group',fingerprint:'fp',assignments:{a:0,b:1}}]);
 assert.ok(e.g.result.revision);
});

test('removing a saved correction preserves other kinds and persists before refreshing',async()=>{
 const e=client();e.g.profile.rules.dates=[{courseId:'a',from:'2026-09-25',to:'2026-09-24',mode:'planned'}];e.g.profile.rules.answers=[{id:'r',fingerprint:'f',to:'',mode:'extra'}];e.c.gradeChanged();await e.c.gradePersist();
 await e.c.gradeAction('remove-rule',{dataset:{kind:'dates',index:'0'}});const rules=plain(e.backend.c.gradeReadStore_().value.draft.rules);
 assert.equal(rules.dates.length,0);assert.equal(rules.answers.length,1);assert.equal(e.calls.at(-1).method,'gradeSave');assert.equal(e.calls.at(-1).args[0].preview,true);
});

test('preview arriving after a new edit cannot restore a stale actionable result',async()=>{
 const e=client();let finish,entered;const started=new Promise(resolve=>{entered=resolve;});e.c.rpc=async()=>new Promise(resolve=>{finish=resolve;entered();});const pending=e.c.gradeAnalyze();await started;
 e.g.profile.base.sort='number';e.c.gradeChanged();finish({revision:'old',issues:[{type:'date',courseId:'a',date:'2026-09-24'}],responses:[]});await pending;
 assert.equal(e.g.result,null);
});

test('date candidates prefer nearby lessons from the selected class only',()=>{
 const e=client();e.g.course='a';e.g.profile.base.mapping={a:'授業A',b:'授業B'};e.g.profile.calendar=[{title:'授業B',date:'2026-09-25'},{title:'授業A',date:'2026-09-28'},{title:'授業A',date:'2026-09-24'}];
 assert.deepEqual(plain(e.c.gradeDateCandidates('2026-09-25')),['2026-09-24','2026-09-28']);
});

test('grade period and correction inputs display weekdays while preserving date-only values',()=>{
 const e=client();e.g.profile.base.start='2026-10-09';e.g.profile.base.end='2026-10-15';
 let html=e.c.renderGrades();
 assert.match(html,/type="text"[^>]*value="2026\/10\/09（金）"/);assert.match(html,/type="text"[^>]*value="2026\/10\/15（木）"/);
 assert.match(html,/id="gradeStart"[^>]*value="2026-10-09"/);assert.match(html,/id="gradeEnd"[^>]*value="2026-10-15"/);
 html=e.c.gradeRuleControls('r0','2026-10-09');assert.match(html,/type="text"[^>]*value="2026\/10\/09（金）"/);
});

test('choosing a correction candidate refreshes its displayed weekday without changing the saved date format',async()=>{
 const e=client(),native=e.element('gradeDate0',''),display=e.element('date-display-gradeDate0','');native.type='date';native.dataset.dateNative='true';e.element('gradeMode0','extra');
 await e.c.gradeChange({target:{dataset:{gradeCandidate:'0'},value:'2026-10-09'}});
 assert.equal(native.value,'2026-10-09');assert.equal(display.value,'2026/10/09（金）');
});

test('an invalid visible grade date blocks navigation and cannot save the previous date silently',async()=>{
 const e=client(),native=e.element('gradeStart','2026-10-09'),display=e.element('date-display-gradeStart','2026/02/30');
 native.type='date';display.dataset.dateInput='gradeStart';display.focus=()=>{};
 e.c.syncDateInput(display,true);const before=plain(e.g.profile);
 await assert.rejects(e.c.gradeAction('next',{}),/日付|日時/);
 assert.equal(e.g.step,1);assert.deepEqual(plain(e.g.profile),before);assert.equal(e.calls.length,0);
});

test('a class batch applies 25 lesson choices with one save and preview request',async()=>{
 const e=client();e.g.course='a';e.g.step=3;
 const date='2026-09-24',students=Array.from({length:26},(_,i)=>({email:'student'+i+'@example.invalid',name:'生徒'+i,number:String(i+1)}));
 const classes=[{id:'a',name:'A',students:students.slice(0,25)},{id:'b',name:'B',students:students.slice(25)}];
 const responses=students.map((s,i)=>({id:'r'+i,fingerprint:'f'+i,email:s.email,date,fields:{'点数':'1'},courseId:i<25?'a':'b'}));
 e.g.profile.rules.lessons=classes.map(c=>({courseId:c.id,date,count:2}));
 e.backend.c.gradeReadData_=()=>({classes,responses,issues:[],headers:[]});
 e.g.result=plain(e.backend.c.gradePreview(e.g.profile,true));
 e.g.result.issues.forEach((issue,i)=>e.g.corrections.set(JSON.stringify(['duplicate',issue.key,issue.fingerprint]),{selected:true,assignments:{[issue.responses[0].id]:String(i%2+1)}}));
 await e.c.gradeAction('apply-corrections',{});
 assert.deepEqual(e.calls.map(c=>c.method),['gradeSave']);
 assert.equal(e.calls[0].args[0].preview,true);
 assert.equal(e.calls[0].args[0].previewCourseId,'a');
 assert.equal(e.backend.c.gradeReadStore_().value.draft.rules.duplicates.length,25);
 assert.equal(e.g.corrections.size,1);
 assert.equal(e.g.result.issues.length,1);assert.equal(e.g.result.issues[0].courseId,'b');
 assert.equal(e.g.result.revision,undefined);
});

test('a date batch validates all selected edits before applying class and individual rules',async()=>{
 const e=client();e.g.course='a';e.g.step=3;
 e.g.result={issues:[{type:'date',courseId:'a',date:'2026-09-25',key:'day'}],responses:[{courseId:'a',id:'r1',fingerprint:'f1'}],classes:[]};
 const dayKey=JSON.stringify(['dates','day','']),answerKey=JSON.stringify(['answers','r1','f1']);
 e.g.corrections.set(dayKey,{selected:true,date:'2026-09-24',mode:'planned'});
 e.g.corrections.set(answerKey,{selected:true,date:'',mode:'planned'});
 await assert.rejects(e.c.gradeAction('apply-corrections',{}),/日付/);
 assert.equal(e.calls.length,0);assert.equal(e.g.profile.rules.dates.length,0);
 e.g.corrections.get(answerKey).mode='extra';
 const before=e.g.result;e.c.rpc=async()=>{throw Error('offline');};
 await assert.rejects(e.c.gradeAction('apply-corrections',{}),/offline/);
 assert.equal(e.g.result,before);assert.equal(e.g.corrections.size,2);assert.equal(e.g.profile.rules.dates.length,0);
 e.c.rpc=e.server;e.backend.c.gradeReadData_=()=>({classes:[e.g.data.classes[0]],responses:[],issues:[],headers:[]});
 await e.c.gradeAction('apply-corrections',{});
 assert.deepEqual(e.calls.map(c=>c.method),['gradeSave']);
 assert.deepEqual(plain(e.g.profile.rules.dates),[{courseId:'a',from:'2026-09-25',to:'2026-09-24',mode:'planned'}]);
 assert.deepEqual(plain(e.g.profile.rules.answers),[{id:'r1',fingerprint:'f1',to:'',mode:'extra'}]);
});

test('a competing save cannot overwrite a newer draft or discard pending corrections',async()=>{
 const e=client(),answer={courseId:'a',id:'r1',fingerprint:'f1'},result={issues:[],responses:[answer]};
 Object.assign(e.g,{course:'a',step:3});
 e.c.gradeAcceptPreview(result);
 const key=e.c.gradeCorrectionKey('answer-rule',answer),edit={selected:true,date:'2026-09-24',mode:'planned'};
 e.g.corrections.set(key,edit);
 const other=plain(e.g.profile);other.base.sort='number';
 const newer=e.backend.c.gradeSave({revision:'',action:'draft',profile:other});
 e.backend.c.gradeReadData_=()=>({classes:[e.g.data.classes[0]],responses:[],issues:[],headers:[]});
 await assert.rejects(e.c.gradeAction('apply-corrections',{}),/変更されました/);
 assert.equal(e.g.result,result);
 assert.equal(e.g.corrections.get(key),edit);
 assert.equal(e.g.store.revision,'');
 assert.deepEqual(plain(e.backend.c.gradeReadStore_()),plain(newer));
 assert.deepEqual(e.calls.map(call=>call.method),['gradeSave']);
});

test('a scoped preview replaces only the applied class and preserves edits by response identity',async()=>{
 const e=client(),day='2026-09-24';
 const first={courseId:'a',id:'a1',fingerprint:'fa1',date:day},removed={courseId:'a',id:'a2',fingerprint:'fa2',date:day};
 const other={courseId:'b',id:'b1',fingerprint:'fb',date:day},fresh={...first,fingerprint:'new-fa1'};
 const oldIssue={type:'date',courseId:'a',key:'date-a',date:day,responses:[first],message:'Aの日付'};
 const otherIssue={type:'date',courseId:'b',key:'date-b',date:day,responses:[other],message:'Bの日付'};
 const globalIssue={type:'mapping',message:'クラス対応なし'};
 const oldClass={id:'a',rows:[['古いA']]},newClass={id:'a',rows:[['新しいA']]},otherClass={id:'b',rows:[['元のB']]};
 Object.assign(e.g,{course:'a',step:3,result:{revision:'old',issues:[globalIssue,oldIssue,otherIssue],responses:[first,removed,other],classes:[oldClass,otherClass]}});
 const applyKey=e.c.gradeCorrectionKey('date-rule',oldIssue),otherKey=e.c.gradeCorrectionKey('answer-rule',other);
 const pending={selected:true,date:'2026-09-25',mode:'extra'};
 e.g.corrections.set(applyKey,{selected:true,date:day,mode:'planned'});
 e.g.corrections.set(otherKey,pending);
 e.c.rpc=async(method,payload)=>{
  assert.equal(method,'gradeSave');
  assert.equal(payload.previewCourseId,'a');
  assert.equal(payload.preview,true);
  const scopedOnlyIssue={type:'class',message:'選択クラスに生徒がいません'};
  return {revision:'store',value:{draft:payload.profile,presets:[]},preview:{partialCourseId:'a',issues:[scopedOnlyIssue],responses:[fresh],classes:[newClass]}};
 };
 await e.c.gradeAction('apply-corrections',{});
 assert.deepEqual(plain(e.g.result.issues),[globalIssue,otherIssue]);
 assert.deepEqual(plain(e.g.result.responses),[fresh,other]);
 assert.deepEqual(plain(e.g.result.classes),[newClass,otherClass]);
 assert.equal(e.g.result.revision,undefined);
 assert.equal(e.g.corrections.has(applyKey),false);
 assert.equal(e.g.corrections.get(otherKey),pending);
 e.g.course='b';
 const details={open:true,dataset:{},hasAttribute:()=>true,lastElementChild:{}};
 await e.c.gradeOpenDetails(details);
 assert.match(details.lastElementChild.innerHTML,/2026-09-25/);
 assert.match(details.lastElementChild.innerHTML,/data-grade-include checked/);
});

for(const [step,type,expectedStep] of [[3,'assignment',3],[3,'date',3]]){
 test(`entering final preview from step ${step} rechecks all classes and opens the live ${type} issue`,async()=>{
  const e=client(),day='2026-09-24',answer={courseId:'b',id:'b1',fingerprint:'fb',date:day};
  const issue={type,courseId:'b',key:'new',fingerprint:'group',date:day,slots:2,responses:[answer]};
  Object.assign(e.g,{course:'a',step,result:{partialCourseId:'a',issues:[],responses:[answer],classes:[]}});
  const key=e.c.gradeCorrectionKey('answer-rule',answer);
  e.g.corrections.set(key,{selected:true,date:'2026-09-25',mode:'extra'});
  const calls=[];
  e.c.rpc=async(method,...args)=>{
   calls.push({method,args:plain(args)});
   return {revision:'fresh',issues:[{type:'mapping',message:'クラス対応なし'},issue],responses:[answer],classes:[]};
  };
  await e.c.gradeAction('next',{});
  assert.deepEqual(calls,[{method:'gradePreview',args:[plain(e.g.profile),true,'']}]);
  assert.equal(e.g.step,expectedStep);
  assert.equal(e.g.course,'b');
  assert.equal(e.g.result.revision,'fresh');
  assert.equal(e.g.corrections.get(key).selected,true);
 });
}

test('an unavailable full preview keeps the class review open so the final check can be retried',async()=>{
 const e=client(),partial={partialCourseId:'a',issues:[],responses:[],classes:[]};
 Object.assign(e.g,{step:3,course:'a',result:partial});
 e.c.rpc=async()=>{throw Error('offline');};
 await assert.rejects(e.c.gradeAction('next',{}),/offline/);
 assert.equal(e.g.step,3);
 assert.equal(e.g.result,partial);
 e.c.rpc=e.server;
 await e.c.gradeAction('next',{});
 assert.equal(e.g.step,4);
 assert.equal(e.g.result.revision,'preview');
 assert.deepEqual(e.calls.map(call=>call.method),['gradePreview']);
});

test('download cannot use a scoped snapshot or bypass issues found by the full preview',async()=>{
 const e=client(),issue={type:'date',courseId:'b',date:'2026-09-24',key:'new',responses:[]};
 Object.assign(e.g,{step:4,course:'a',result:{partialCourseId:'a',issues:[],responses:[],classes:[]}});
 assert.doesNotMatch(e.c.renderGradeReview(),/data-grade-action="download"/);
 const calls=[];
 e.c.rpc=async method=>{calls.push(method);return {revision:'fresh',issues:[issue],responses:[],classes:[]};};
 await e.c.gradeAction('download',{});
 assert.deepEqual(calls,['gradePreview']);
 assert.equal(e.g.step,3);
 assert.equal(e.g.course,'b');
});

test('an apply response cannot revive its preview after a newer profile edit',async()=>{
 const e=client(),response={courseId:'a',id:'a1',fingerprint:'fa',date:'2026-09-24'};
 Object.assign(e.g,{step:3,course:'a',result:{revision:'old',issues:[],responses:[response],classes:[]}});
 const key=e.c.gradeCorrectionKey('answer-rule',response),input={selected:true,date:'2026-09-25',mode:'extra'};
 e.g.corrections.set(key,input);
 let finish,started;
 const serverStarted=new Promise(resolve=>{started=resolve;});
 e.c.rpc=async()=>new Promise(resolve=>{finish=resolve;started();});
 const applying=e.c.gradeAction('apply-corrections',{});
 await serverStarted;
 e.g.profile.base.sort='number';e.c.gradeChanged();
 finish({revision:'saved',value:{},preview:{partialCourseId:'a',issues:[],responses:[response],classes:[]}});
 await applying;
 assert.equal(e.g.result,null);
 assert.equal(e.g.profile.base.sort,'number');
 assert.equal(e.g.corrections.get(key),input);
});

for(const scenario of ['resubmission','same-day','date-correction']){
 test(`${scenario}: 25 corrections reconcile every grade with one save and redraw only the review`,async()=>{
  const {env,profile,expected}=createPerformanceFixture(scenario),e=client(env),date=scenario==='date-correction';
  Object.assign(e.g,{profile,course:'course-1',step:3,data:plain(env.c.gradeGetConsole().data)});
  const initial=plain(env.c.gradePreview(profile,true));
  assert.deepEqual(initial.classes,expected.initial.classes);
  // 表示順の変更と、補正先の回答IDの一致を同時に確認する。
  initial.issues.reverse();
  initial.issues.forEach(issue=>issue.responses.reverse());
  e.c.gradeAcceptPreview(initial);

  let redraws=0,reviewWrites=0,responseReads=0;
  e.c.render=()=>{redraws++;};
  const control={disabled:false,dataset:{}},review=e.element('gradeReview',''),preset=e.element('gradePresetName','入力中の名前');
  const draftStatus=e.element('gradeDraftStatus','');
  let reviewHtml='';
  Object.defineProperty(review,'innerHTML',{set(html){reviewWrites++;reviewHtml=html;}});
  review.querySelectorAll=()=>[control];
  assert.ok(e.c.renderGrades().includes('id="gradeReview"'));

  initial.responses=new Proxy(initial.responses,{get(target,key,receiver){
   if(typeof key==='string'&&/^\d+$/.test(key))responseReads++;
   return Reflect.get(target,key,receiver);
  }});
  const openIndividual=async()=>{
   const details={open:true,dataset:{},hasAttribute:()=>true,lastElementChild:{}};
   await e.c.gradeOpenDetails(details);
   return details.lastElementChild.innerHTML;
  };
  const changeCourse=async value=>e.c.gradeChange({target:{id:'gradeCourse',value}});
  const capture=async(action,index,inputs,selected=true)=>{
   const checkbox={checked:selected,matches:()=>false};
   const row={dataset:{gradeCorrection:action,index:String(index)},querySelector:()=>checkbox};
   checkbox.closest=()=>row;
   for(const [id,value] of inputs)e.element(id,value);
   await e.c.gradeChange({target:checkbox});
  };
  if(date){
   const html=await openIndividual();
   assert.equal((html.match(/data-grade-correction="answer-rule"/g)||[]).length,300);
   const otherIndex=initial.responses.findIndex(r=>r.courseId==='course-2'),other=initial.responses[otherIndex];
   const otherKey=e.c.gradeCorrectionKey('answer-rule',other);
   await changeCourse('course-2');
   await capture('answer-rule',otherIndex,[['gradeDater'+otherIndex,other.date],['gradeModer'+otherIndex,'extra']]);
   await changeCourse('course-1');
   const apply=e.element('gradeApplyCorrections','');
   for(const {id,to,mode} of expected.corrections){
    const index=initial.responses.findIndex(r=>r.id===id);
    await capture('answer-rule',index,[['gradeDater'+index,to],['gradeModer'+index,mode]]);
   }
   assert.equal(apply.disabled,false);
   // 別クラスの表示・選択解除でも、チェック対象の回答はそのクラスの300件だけ。
   responseReads=0;
   await changeCourse('course-2');
   assert.match(reviewHtml,/id="gradeApplyCorrections"(?! disabled)/);
   assert.equal(responseReads,300);
   responseReads=0;
   assert.ok((await openIndividual()).includes('student-031@example.invalid'));
   assert.equal(responseReads,300);
   responseReads=0;
   await capture('answer-rule',otherIndex,[['gradeDater'+otherIndex,other.date],['gradeModer'+otherIndex,'extra']],false);
   assert.equal(apply.disabled,true);
   assert.equal(responseReads,301);
   await capture('answer-rule',otherIndex,[['gradeDater'+otherIndex,other.date],['gradeModer'+otherIndex,'extra']]);
   await changeCourse('course-1');

   // サーバーでは保存済みだが応答が届かなかった場合も、同じ25件で再試行できる。
   e.c.rpc=async(...args)=>{await e.server(...args);throw Error('offline');};
   const beforeFailure=reviewWrites;
   await assert.rejects(e.c.gradeAction('apply-corrections',{}),/offline/);
   assert.equal(reviewWrites,beforeFailure);
   assert.equal(e.g.result,initial);
   assert.equal(e.g.corrections.size,26);
   assert.equal(e.g.profile.rules.answers.length,0);
   e.c.rpc=e.server;
   assert.deepEqual(e.calls.map(call=>call.method),['gradeSave']);
   e.calls.length=0;
   assert.deepEqual(plain(e.g.corrections.get(otherKey)),{selected:true,date:other.date,mode:'extra'});
  }else{
   for(const {email,date:day,assignments} of expected.corrections){
    const index=initial.issues.findIndex(issue=>issue.email===email&&issue.date===day);
    await capture('duplicate-rule',index,initial.issues[index].responses.map(({id},j)=>['gradeAssignment'+index+'_'+j,String(assignments[id])]));
   }
   await changeCourse('course-2');
   assert.doesNotMatch(reviewHtml,/data-grade-correction="duplicate-rule"/);
   await changeCourse('course-1');
   assert.equal((reviewHtml.match(/data-grade-correction="duplicate-rule"/g)||[]).length,25);
  }

  vm.runInContext('state.busy=true',e.c);
  const beforeSave=reviewWrites;
  await e.c.gradeAction('apply-corrections',{});
  assert.equal(reviewWrites,beforeSave+1);
  assert.equal(control.disabled,true);
  assert.equal(control.dataset.wasDisabled,'false');
  assert.equal(redraws,0);
  assert.equal(preset.value,'入力中の名前');
  assert.equal(draftStatus.textContent,'下書き保存済み');
  assert.deepEqual(e.calls.map(call=>call.method),['gradeSave']);
  assert.equal(e.calls[0].args[0].preview,true);
  assert.equal(e.calls[0].args[0].previewCourseId,'course-1');
  const saved=e.calls[0].args[0].profile.rules;
  if(date){
   assert.deepEqual(saved.answers.map(({id,to,mode})=>({id,to,mode})),expected.corrections.map(({id,to,mode})=>({id,to,mode})));
   assert.deepEqual(plain([...e.g.corrections.values()]),[{selected:true,date:'2026-09-01',mode:'extra'}]);
   assert.match(reviewHtml,/id="gradeApplyCorrections" disabled/);
  }else{
   assert.deepEqual(saved.duplicates.map(rule=>rule.assignments).reverse(),expected.corrections.map(correction=>correction.assignments));
   assert.equal(e.g.corrections.size,0);
  }
  assert.equal(e.g.result.issues.length,0);
  assert.deepEqual(plain(e.g.result.classes),expected.corrected.classes);
 });
}
test('four steps combine all classes, sheet links and adoption, and block outstanding dates',async()=>{
 const e=client(),g=e.g;
 const r={courseId:'a',id:'["book",12,18]',date:'2026-09-24',excerpt:'<答え>',fingerprint:'fp'};
 const dup={type:'duplicate',key:'k',courseId:'a',fingerprint:'group',date:r.date,responses:[r,{...r,id:'["book",12,19]'}]};
 const live={revision:'first',issues:[dup,{type:'date',reason:'future',courseId:'b',responses:[{...r,id:'["other",42,10]',courseId:'b'}]}],classes:[],responses:[r]};
 e.c.rpc=async(name,payload)=>{
  if(name==='gradePreview')return live;
  e.calls.push({method:name,args:[payload]});
  return {revision:'saved',preview:{partialCourseId:'a',issues:[],responses:[],classes:[]}};
 };
 await e.c.gradeAction('next',{});
 await e.c.gradeAction('next',{});
 assert.equal(g.step,3);
 const html=e.c.renderGrades();
 assert.match(html,/出力前チェック/);
 assert.match(html,/other\/edit#gid=42/);
 assert.match(html,/&lt;答え&gt;/);
 assert.match(html,/提出日より後/);
 await e.c.gradeAction('next',{});
 assert.equal(g.step,3);
 await e.c.gradeAction('quick-adopt',{dataset:{index:'0',response:'1'}});
 assert.deepEqual(plain(g.profile.rules.duplicates[0].assignments),{[r.id]:0,[dup.responses[1].id]:1});
 assert.equal(e.calls.at(-1).args[0].mark,true);
 assert.equal(e.calls.at(-1).args[0].previewCourseId,'a');
 assert.equal(g.result.issues.length,1);
 assert.equal(g.result.issues[0].courseId,'b');
 assert.equal(g.result.revision,undefined);
});

test('inline split assigns the other students too',async()=>{
 const e=client(),date='2026-09-24';
 const groups=[['r1','r2'],['r3']].map((ids,i)=>({date,courseId:'a',ids,key:'k'+i,fingerprint:'fp'}));
 Object.assign(e.g,{step:3,course:'a',result:{issues:[{type:'duplicate',courseId:'a',date}],splitGroups:groups,responses:[],classes:[]}});
 e.c.rpc=async(name,payload)=>{
  assert.equal(payload.previewCourseId,'a');
  return {revision:'saved',preview:{partialCourseId:'a',issues:[],responses:[],classes:[]}};
 };
 e.element('gradeSplit0_0','1');e.element('gradeSplit0_1','2');e.element('gradeSplit1_0','2');
 await e.c.gradeAction('apply-split',{dataset:{index:'0'}});
 assert.deepEqual(plain(e.g.profile.rules.duplicates.map(x=>x.assignments)),[{r1:1,r2:2},{r3:2}]);
});

test('opening and closing an unmapped calendar leaves the preview profile intact',async()=>{
 const e=client(),before=plain(e.g.profile);
 e.g.step=3;e.selectors.set('[data-grade-mapping]',[{dataset:{gradeMapping:'a'},value:''}]);
 await e.c.gradeAction('calendar',{});
 assert.deepEqual(plain(e.g.profile),before);
});

test('a split decision can be undone as a class day without deleting another class',async()=>{
 const e=client(),keys=['a','a','b'].map((course,i)=>JSON.stringify([course,'student'+i,'2026-09-24',false]));
 e.g.step=3;
 e.g.profile.rules.duplicates=keys.map((key,i)=>({key,fingerprint:'fp',assignments:{['r'+i]:i+1}}));
 e.g.result={issues:[],classes:[],responses:[],revision:'rev'};
 assert.match(e.c.renderGradeReview(),/対応済みの判断/);
 await e.c.gradeAction('undo-split',{dataset:{index:'0'}});
 assert.deepEqual(plain(e.g.profile.rules.duplicates.map(x=>x.key)),[keys[2]]);
});
