import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {schedulingEnvironment} from './helpers/scheduling-environment.mjs';
import {plain} from './helpers/admin-environment.mjs';
const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];

// 実際の画面制御からサーバー処理へ接続し、外部サービスだけを代替する。
function environment(){
 const e=schedulingEnvironment(),r=e.read(),topics=[],topicCalls=[];
 Object.assign(r.input,{titlePattern:'{class_label} フォーム',materialTitlePattern:'{class_label} 資料'});r.label='1A';r.materialSettingsSaved=false;e.c.saveManagedRecord_(r);
 e.c.Classroom.Courses.Topics={list:()=>({topic:plain(topics)}),create:(body,courseId)=>{const topic={...plain(body),courseId,topicId:'topic-one'};topics.push(topic);topicCalls.push(topic);return plain(topic);}};
 const c=vm.createContext({console,structuredClone,Date:e.c.Date});vm.runInContext(script.replace(/boot\(\);\s*$/,''),c);
 c.document={getElementById:()=>null,querySelectorAll:()=>[]};c.savedRecord=plain(e.read());c.backend=async(method,...args)=>plain(e.c[method](...args));
 vm.runInContext(`state.panel='setup';state.step='publish';state.forms={classes:[{courseId:'100'}],defaults:{},records:[savedRecord]};state.batchMaterialDraft={materialTitlePattern:'{class_label} 新しい資料',description:'新しい本文',topicName:'振り返り',topicChange:true};state.scheduleDrafts={'batch:publish':'2026-10-05T10:00','batch:close':'2026-10-06T10:00'};let confirmations=[],messages=[];rpc=backend;requireSaved=()=>true;task=async work=>work();render=()=>{};reloadForms=async()=>{};status=message=>messages.push(message);confirmAction=async(title,summary)=>{confirmations.push(summary);return true;};`,c);
 return {...e,ui:c,topics,topicCalls};
}
test('aggregate registration persists individual dates without posting, opening forms or installing a timer',async()=>{
 const e=environment();await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(e.read().input.description,'新しい本文');
 assert.equal(e.read().stage,'registered');assert.equal(e.posts.size,0);assert.equal(e.form.accepting,false);assert.equal(e.form.published,false);assert.equal(e.triggers.length,0);
 assert.deepEqual(plain(e.read().publishingSettings),{scheduledTime:'2026-10-05T01:00:00.000Z',closesAt:'2026-10-06T01:00:00.000Z'});
 assert.equal(vm.runInContext('confirmations.length',e.ui),1);
 e.ui.savedRecord=plain(e.read());vm.runInContext('state.forms.records=[savedRecord];state.scheduleDrafts={};',e.ui);
 assert.equal(vm.runInContext("scheduleDraftValue('publish:f1',publishingSettings(savedRecord).scheduledTime)",e.ui),'2026-10-05T10:00');
});

test('bulk registration saves ten drafts and their dates with three requests and no full reload',async()=>{
 const e=environment(),calls=postingClasses(e,10),writes=[];
 e.sheets.get('システム管理').beforeWrite=rows=>writes.push(rows.map(row=>JSON.parse(row[2])));
 vm.runInContext(`state.batchMaterialDraft.topicChange=false;state.scheduleDrafts={'batch:publish':'2026-10-05T10:00','batch:close':'2026-10-06T10:00'};
  let reloads=0;reloadForms=async()=>{reloads++;};`,e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.deepEqual(calls.map(([method])=>method),['previewManagedFormSettings','runManagedMaterialSettingsBatch','saveManagedPublishingSettings']);
 assert.equal(calls[1][1].length,10);assert.equal(vm.runInContext('reloads',e.ui),0);
 assert.deepEqual(writes.map(rows=>rows.length),[...Array(10).fill(1),10]);
 assert.ok(writes.flat().every(r=>!r.settingsUpdate));
 assert.ok(e.c.getManagedRecords_().every(r=>r.input.description==='新しい本文'&&r.publishingSettings.scheduledTime==='2026-10-05T01:00:00.000Z'));
 assert.equal(e.posts.size,0);
});

test('the open publication screen picks up a timed publication without a full reload',async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});
 e.run('schedule',{scheduledTime:'2026-10-01T01:00:00Z'});
 e.ui.savedRecord=plain(e.read());vm.runInContext(`state.forms.records=[savedRecord];let redraws=0,checks=0;
  renderUpdatedForms=()=>redraws++;rpc=async(...args)=>{checks++;return backend(...args);};
  materialSettingsDraft(savedRecord).description='編集中の本文';`,e.ui);
 await vm.runInContext('refreshDueMaterialPublications()',e.ui);
 assert.equal(vm.runInContext('checks',e.ui),0);
 e.advance(3600000);e.posts.get(e.read().materialId).state='PUBLISHED';e.fire();
 await vm.runInContext('refreshDueMaterialPublications()',e.ui);
 assert.equal(vm.runInContext('state.forms.records[0].stage',e.ui),'published');
 assert.equal(vm.runInContext("visibleProgress('publish').state",e.ui),'complete');
 assert.equal(vm.runInContext('redraws',e.ui),1);
 assert.equal(vm.runInContext('state.materialDrafts.f1.description',e.ui),'編集中の本文');
 assert.equal(vm.runInContext('state.materialDrafts.f1.revision',e.ui),e.read().revision);
});

test('a lost bulk registration response refreshes the saved group and retries only the remaining drafts',async()=>{
 const e=environment(),calls=postingClasses(e,12),backend=e.ui.rpc;
 let drop=true;e.ui.rpc=async(method,...args)=>{const result=await backend(method,...args);if(drop&&method==='runManagedMaterialSettingsBatch'){drop=false;throw Error('通信断');}return result;};
 e.ui.readRecords=()=>plain(e.c.getManagedRecords_());
 vm.runInContext(`state.batchMaterialDraft.topicChange=false;state.scheduleDrafts={'batch:publish':'2026-10-05T10:00'};
  let reloads=0;reloadForms=async()=>{reloads++;acceptFormConsoleData({...state.forms,records:readRecords()});};`,e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.deepEqual(calls.map(([method])=>method),['previewManagedFormSettings','runManagedMaterialSettingsBatch']);
 assert.equal(vm.runInContext('reloads',e.ui),1);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.deepEqual(calls.filter(([method])=>method==='runManagedMaterialSettingsBatch').map(([,targets])=>targets.length),[10,2]);
 assert.equal(vm.runInContext('reloads',e.ui),1);
 assert.ok(e.c.getManagedRecords_().every(r=>r.input.description==='新しい本文'&&r.publishingSettings.scheduledTime==='2026-10-05T01:00:00.000Z'));
});

test('bulk registration accepts a title without a class placeholder from the real UI',async()=>{
 const e=environment();vm.runInContext("state.batchMaterialDraft.materialTitlePattern='全クラス共通の振り返り';",e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(e.read().materialTitle,'全クラス共通の振り返り');
 assert.equal(e.read().materialSettingsBaseline.materialTitlePattern,'全クラス共通の振り返り');
 assert.equal(e.read().input.titlePattern,'{class_label} フォーム');assert.equal(e.posts.size,0);
});

test('an invalid visible date cannot register a previously valid hidden date',async()=>{
 const e=environment(),before=JSON.stringify(e.read());
 const native={id:'schedule-batch:publish',type:'datetime-local',value:'2026-10-05T10:00',dataset:{dateNative:'true',scheduleKey:'batch:publish'}};
 const display={id:'date-display-schedule-batch:publish',value:'2026/02/30 10:00',dataset:{dateInput:native.id},focus(){}};
 e.ui.document.getElementById=id=>id===native.id?native:id===display.id?display:null;
 e.ui.syncDateInput(display,true);
 await assert.rejects(vm.runInContext("formCommand('register-all')",e.ui),/日付|日時/);
 assert.equal(JSON.stringify(e.read()),before);assert.equal(e.posts.size,0);
 assert.equal(native.value,'2026-10-05T10:00');assert.equal(display.value,'2026/02/30 10:00');
});

for(const action of ['schedule-all','set-close-all'])test(`${action} saves only its date and does not activate either reservation`,async()=>{
 const e=environment();await vm.runInContext(`formCommand('${action}')`,e.ui);
 assert.equal(e.posts.size,0);assert.equal(e.form.published,false);assert.equal(e.triggers.length,0);
 assert.deepEqual(plain(e.read().publishingSettings),action==='schedule-all'?{scheduledTime:'2026-10-05T01:00:00.000Z',closesAt:''}:{scheduledTime:'',closesAt:'2026-10-06T01:00:00.000Z'});
});

test('bulk posting uses saved dates rather than unsaved bulk inputs and activates the deadline',async()=>{
 const e=environment();await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(e.posts.size,0);
 vm.runInContext("state.scheduleDrafts={'batch:publish':'2026-10-08T10:00','batch:close':'2026-10-09T10:00'};",e.ui);
 await vm.runInContext("formCommand('publish-all')",e.ui);
 assert.equal(e.posts.size,1);const post=[...e.posts.values()][0];assert.equal(post.state,'DRAFT');assert.equal(post.scheduledTime,'2026-10-05T01:00:00.000Z');
 assert.equal(e.read().closesAt,'2026-10-06T01:00:00.000Z');assert.equal(e.read().closeState,'scheduled');assert.equal(e.triggers.length,1);assert.equal(e.form.accepting,true);
 e.advance(6*86400000);e.fire();assert.equal(e.form.accepting,false);
});

function postingClasses(e,count){
 const initial=e.read(),forms=new Map();
 const records=Array.from({length:count},(_,i)=>{
  const id='f'+(i+1),courseId=String(100+i),formUrl='https://docs.google.com/forms/d/'+id+'/viewform';
  forms.set(id,{...e.form,getPublishedUrl:()=>formUrl});
  if(i)e.sheets.get('生徒一覧').rows.push(['kid'+i+'@example.com','生徒'+i,courseId]);
  return e.c.saveManagedRecord_({...initial,id,courseId,formId:id,formUrl,label:'第'+(i+1)+'組',materialSettingsSaved:true,
   publishingSettings:{scheduledTime:i%2?'2026-10-05T01:00:00.000Z':'',closesAt:''}});
 });
 e.c.FormApp.openById=id=>forms.get(id);e.ui.savedRecords=plain(records);
 vm.runInContext('state.forms.records=savedRecords;state.scheduleDrafts={};',e.ui);
 const calls=[];e.ui.rpc=async(method,...args)=>{calls.push([method,...args]);return e.ui.backend(method,...args);};return calls;
}

test('bulk posting confirms ten classes in one call, then submits them in groups of three',async()=>{
 const e=environment(),calls=postingClasses(e,10);
 vm.runInContext('let cancelled=0;confirmAction=async()=>{cancelled++;return false;};',e.ui);
 await vm.runInContext("formCommand('publish-all')",e.ui);
 assert.equal(e.posts.size,0);assert.equal(vm.runInContext('cancelled',e.ui),1);
 assert.deepEqual(calls.map(([method])=>method),['previewManagedFormPostingBatch']);calls.length=0;
 vm.runInContext('confirmAction=async()=>{confirmations.push(true);return true;};let reloads=0;reloadForms=async()=>{reloads++;};',e.ui);
 await vm.runInContext("formCommand('publish-all')",e.ui);
 assert.equal(vm.runInContext('confirmations.length',e.ui),1);assert.equal(vm.runInContext('reloads',e.ui),0);
 assert.deepEqual(calls.map(([method,targets])=>[method,targets.length]),[['previewManagedFormPostingBatch',10],...([3,3,3,1].map(n=>['runManagedFormPostingBatch',n]))]);
 assert.equal(e.posts.size,10);assert.equal(e.calls.filter(c=>c[0]==='create').length,10);
 assert.equal(vm.runInContext("state.forms.records.filter(r=>r.stage==='scheduled').length",e.ui),5);
 assert.equal(vm.runInContext("state.forms.records.filter(r=>r.stage==='published').length",e.ui),5);
});

test('bulk posting stops after a lost browser response and refreshes saved results once',async()=>{
 const e=environment(),calls=postingClasses(e,11),rpc=e.ui.rpc;let groups=0;
 e.ui.rpc=async(method,...args)=>{const result=await rpc(method,...args);if(method==='runManagedFormPostingBatch'&&++groups===2)throw Error('通信断');return result;};
 e.ui.readRecords=()=>plain(e.c.getManagedRecords_());
 vm.runInContext('let reloads=0;reloadForms=async()=>{reloads++;state.forms.records=readRecords();};',e.ui);
 await vm.runInContext("formCommand('publish-all')",e.ui);
 assert.deepEqual(calls.filter(([method])=>method==='previewManagedFormPostingBatch').map(([,targets])=>targets.length),[10,1]);
 assert.equal(groups,2);assert.equal(e.posts.size,6);assert.equal(vm.runInContext('reloads',e.ui),1);
 assert.match(vm.runInContext('messages.at(-1)',e.ui),/通信断.*投稿状態を確認/s);
 assert.equal(vm.runInContext("state.forms.records.filter(r=>r.stage==='registered').length",e.ui),5);
});

test('registration of dates keeps an existing deadline and scheduled Classroom material unchanged',async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run('schedule',{scheduledTime:'2026-10-03T01:00:00Z'});e.run('set-close',{closesAt:'2026-10-04T01:00:00Z'});
 const original=plain([...e.posts.values()][0]);e.ui.savedRecord=plain(e.read());vm.runInContext('state.forms.records=[savedRecord];',e.ui);
 await vm.runInContext("formCommand('set-close-all')",e.ui);await vm.runInContext("formCommand('schedule-all')",e.ui);
 assert.deepEqual(plain([...e.posts.values()][0]),original);assert.equal(e.read().closesAt,'2026-10-04T01:00:00.000Z');assert.equal(e.read().closeState,'scheduled');
 assert.deepEqual(plain(e.read().publishingSettings),{scheduledTime:'2026-10-05T01:00:00.000Z',closesAt:'2026-10-06T01:00:00.000Z'});
});

test('individual date overrides select immediate posting and defer the saved deadline until posting',async()=>{
 const e=environment();await vm.runInContext("formCommand('register-all')",e.ui);
 vm.runInContext("state.scheduleDrafts={'publish:f1':'','close:f1':'2026-10-07T12:00'};",e.ui);
 await vm.runInContext("formCommand('save-close-date','f1')",e.ui);
 assert.equal(e.triggers.length,0);assert.equal(vm.runInContext("state.scheduleDrafts['publish:f1']",e.ui),'');
 await vm.runInContext("formCommand('save-publish-date','f1')",e.ui);
 assert.equal(e.posts.size,0);assert.equal(e.form.published,false);
 await vm.runInContext("formCommand('publish','f1')",e.ui);
 assert.equal([...e.posts.values()][0].state,'PUBLISHED');assert.equal(e.read().closesAt,'2026-10-07T03:00:00.000Z');assert.equal(e.triggers.length,1);
});

test('successful individual posting updates the record, progress and timer without a full reload',async()=>{
 const e=environment();await vm.runInContext("formCommand('register-all')",e.ui);
 vm.runInContext('let reloads=0;reloadForms=async()=>{reloads++;};',e.ui);
 await vm.runInContext("formCommand('publish','f1')",e.ui);
 assert.equal(vm.runInContext('reloads',e.ui),0);
 assert.equal(vm.runInContext('state.forms.records[0].stage',e.ui),'scheduled');
 assert.match(vm.runInContext('state.forms.setupProgress.publish.detail',e.ui),/1件を予約済み/);
 assert.equal(vm.runInContext('state.forms.scheduleTimer.healthy',e.ui),true);
});

test('expired saved publication and deadline are rejected before any posting or timer changes',async()=>{
 for(const elapsed of [5*86400000,6*86400000]){
  const e=environment();await vm.runInContext("formCommand('register-all')",e.ui);e.advance(elapsed);
  await vm.runInContext("formCommand('publish-all')",e.ui);
  assert.equal(e.posts.size,0);assert.equal(e.form.published,false);assert.equal(e.triggers.length,0);assert.equal(e.read().stage,'registered');
  assert.match(vm.runInContext('messages.at(-1)',e.ui),/未来/);
 }
});

test('invalid, conflicting or foreign date batches leave every managed row unchanged',()=>{
 for(const invalid of ['past','reversed','stale','foreign','duplicate','unprepared','wrong-key']){
  const e=environment(),r=e.read(),other={...plain(r),id:'f2'};if(invalid==='foreign')other.ownerScriptId='another';if(invalid==='unprepared')other.stage='creating';
  if(invalid==='foreign'){const saved=e.c.saveManagedRecord_({...other,ownerScriptId:r.ownerScriptId});const sheet=e.sheets.get('システム管理'),values=sheet.getRange(3,1,1,3).getDisplayValues();values[0][2]=JSON.stringify({...saved,ownerScriptId:'another'});sheet.getRange(3,1,1,3).setValues(values);}else e.c.saveManagedRecord_(other);
  const before=plain(e.c.getManagedRecords_()),targets=before.map(x=>({id:x.id,revision:x.revision}));
  if(invalid==='stale')targets[1].revision='stale';if(invalid==='duplicate')targets[1]=targets[0];
  const changes=invalid==='past'?{closesAt:'2026-09-30T01:00:00Z'}:invalid==='reversed'?{scheduledTime:'2026-10-05T01:00:00Z',closesAt:'2026-10-05T01:00:00Z'}:invalid==='wrong-key'?{stage:'published'}:{closesAt:'2026-10-06T01:00:00Z'};
  assert.throws(()=>e.c.saveManagedPublishingSettings(targets,changes));assert.deepEqual(plain(e.c.getManagedRecords_()),before);
  assert.equal(e.posts.size,0);assert.equal(e.form.published,false);assert.equal(e.triggers.length,0);
 }
});

test('date saves preserve unrelated rows and old active deadlines survive after pending settings are saved',()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run('publish');e.run('set-close',{closesAt:'2026-10-02T01:00:00Z'});
 const other=e.c.saveManagedRecord_({...plain(e.read()),id:'f2'}),r=e.read();
 e.c.saveManagedPublishingSettings([{id:r.id,revision:r.revision}],{closesAt:'2026-10-06T01:00:00Z'});
 assert.deepEqual(plain(e.c.loadManagedRecord_('f2')),plain(other));assert.equal(e.read().closesAt,'2026-10-02T01:00:00.000Z');
 e.advance(2*86400000);e.fire();assert.equal(e.form.accepting,false);
});

test('cancelling active reservations clears their saved dates so a later post cannot reuse them',()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});let r=e.read();
 e.c.saveManagedPublishingSettings([{id:r.id,revision:r.revision}],{scheduledTime:'2026-10-05T01:00:00Z',closesAt:'2026-10-06T01:00:00Z'});
 e.run('schedule',{scheduledTime:'2026-10-05T01:00:00Z',closesAt:'2026-10-06T01:00:00Z'});
 e.run('cancel-schedule');assert.equal(e.read().publishingSettings.scheduledTime,'');
 e.run('cancel-close');assert.equal(e.read().publishingSettings.closesAt,'');assert.equal(e.read().closesAt,undefined);
});

test('a refreshed record cannot silently adopt the revision of a locally edited date',async()=>{
 const e=environment(),field={dataset:{scheduleKey:'close:f1',scheduleSaved:''},value:'2026-10-06T10:00'};
 e.ui.document={getElementById:()=>null,querySelectorAll:selector=>selector==='[data-schedule-key]'?[field]:[]};vm.runInContext('readScheduleDrafts()',e.ui);
 const r=e.c.saveManagedRecord_({...e.read(),publishingSettings:{scheduledTime:'',closesAt:'2026-10-07T01:00:00Z'}});e.ui.savedRecord=plain(r);vm.runInContext('acceptFormConsoleData({...state.forms,records:[savedRecord]});',e.ui);
 await assert.rejects(vm.runInContext("formCommand('save-close-date','f1')",e.ui),/更新|再確認/);
 assert.equal(e.read().publishingSettings.closesAt,'2026-10-07T01:00:00Z');assert.equal(vm.runInContext("state.scheduleDrafts['close:f1']",e.ui),'2026-10-06T10:00');
});
test('cancelled aggregate confirmation does not change backend records, topics, forms or posts',async()=>{
 const e=environment(),before=plain(e.read());vm.runInContext('confirmAction=async()=>false;',e.ui);await vm.runInContext("formCommand('register-all')",e.ui);
 assert.deepEqual(plain(e.read()),before);assert.equal(e.topicCalls.length,0);assert.equal(e.posts.size,0);assert.equal(e.form.published,false);
});
for(const [registration,posting,batch] of [['save-material-settings','publish',false],['register-all','publish-all',true]]){
 test(`${registration} creates a topic typed into the form after confirmation and posts under it`,async()=>{
  const e=environment(),c=e.ui;
  vm.runInContext('state.batchMaterialDraft=null;state.scheduleDrafts={};',c);
  const dataset=name=>batch?{batchMaterialField:name}:{materialField:name,record:'f1'};
  const fields=[{dataset:dataset('topicChange'),type:'checkbox',checked:true},
   {dataset:dataset('topicName'),value:'',selectedOptions:[{dataset:{newMaterialTopic:'true'}}]},
   {dataset:dataset('newTopicName'),value:'　新単元　 振り返り  '}];
  c.document.querySelectorAll=selector=>selector===(batch?'[data-batch-material-field]':'[data-material-field]')?fields:[];
  vm.runInContext('confirmAction=async(title,summary)=>{confirmations.push(summary);return false;};',c);
  await vm.runInContext(`formCommand('${registration}','f1')`,c);
  assert.match(vm.runInContext('confirmations[0]',c),/同名トピックがないクラス：\nテスト：新単元 振り返り/);
  assert.equal(e.topicCalls.length,0);
  vm.runInContext('confirmAction=async()=>true;',c);
  await vm.runInContext(`formCommand('${registration}','f1')`,c);
  assert.deepEqual(e.topicCalls,[{name:'新単元 振り返り',courseId:'100',topicId:'topic-one'}]);
  assert.equal(e.read().input.topicName,'新単元 振り返り');assert.equal(e.posts.size,0);
  c.document.querySelectorAll=()=>[];
  if(batch){
   const html=vm.runInContext('renderBatchMaterialSettings()',c);
   assert.match(html,/<option value="新単元 振り返り" selected>/);
  }
  await vm.runInContext(`formCommand('${posting}','f1')`,c);
  assert.equal([...e.posts.values()][0].topicId,'topic-one');
 });
}
test('aggregate deadline extension works against real server validation of the previous deadline',async()=>{
 const e=environment(),r=e.read();r.closesAt='2026-10-03T01:00:00Z';e.c.saveManagedRecord_(r);e.ui.savedRecord=plain(e.read());vm.runInContext('state.forms.records=[savedRecord];',e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(e.read().publishingSettings.scheduledTime,'2026-10-05T01:00:00.000Z');assert.equal(e.read().publishingSettings.closesAt,'2026-10-06T01:00:00.000Z');assert.equal(e.read().closesAt,'2026-10-03T01:00:00Z');
});

for(const stage of ['publish','schedule'])for(const command of ['save-material-settings','apply-batch-material-settings','register-all']){
 test(`${command} preserves a legacy manual topic while editing title and description on ${stage}`,async()=>{
  const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run(stage,stage==='schedule'?{scheduledTime:'2026-10-05T01:00:00Z'}:{});
  const r=e.read(),post=e.posts.get(r.materialId);post.topicId='legacy-manual';const original=plain(post);
  e.ui.savedRecord=plain(r);vm.runInContext(`state.forms.records=[savedRecord];state.batchMaterialDraft=null;state.scheduleDrafts={};Object.assign(materialSettingsDraft(savedRecord),{materialTitlePattern:'{class_label} 編集',description:'編集本文'});Object.assign(batchMaterialSettingsDraft(),{materialTitlePattern:'{class_label} 編集',description:'編集本文'});`,e.ui);
  await vm.runInContext(`formCommand('${command}','f1')`,e.ui);
  assert.equal(post.topicId,'legacy-manual');assert.equal(post.title,'1A 編集');assert.equal(post.description,'編集本文');
  assert.equal(post.state,original.state);assert.equal(post.scheduledTime,original.scheduledTime);assert.equal(post.id,original.id);
  const patch=e.calls.filter(c=>c[0]==='patch').at(-1);assert.equal(patch[4].updateMask.includes('topicId'),false);
  assert.match(vm.runInContext('confirmations[0]',e.ui),/トピック：変更しない/);
 });
}
test('explicit assignment then explicit blank clears only the topic and later edits preserve external reassignment',async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run('publish');const id=e.read().materialId;
 e.ui.savedRecord=plain(e.read());vm.runInContext(`state.forms.records=[savedRecord];state.scheduleDrafts={};Object.assign(materialSettingsDraft(savedRecord),{topicChange:true,topicName:'振り返り'});`,e.ui);
 await vm.runInContext("formCommand('save-material-settings','f1')",e.ui);
 assert.equal(e.posts.get(id).topicId,'topic-one');
 vm.runInContext(`Object.assign(materialSettingsDraft(state.forms.records[0]),{topicChange:true,topicName:''});`,e.ui);
 await vm.runInContext("formCommand('save-material-settings','f1')",e.ui);
 assert.equal(e.posts.get(id).topicId,undefined);assert.equal(e.posts.get(id).state,'PUBLISHED');
 e.posts.get(id).topicId='external-after-clear';
 vm.runInContext(`materialSettingsDraft(state.forms.records[0]).description='本文のみ変更';`,e.ui);
 await vm.runInContext("formCommand('save-material-settings','f1')",e.ui);
 assert.equal(e.posts.get(id).topicId,'external-after-clear');
});
test('bulk preserve keeps different manual topics on multiple existing materials',async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run('publish');const first=e.read();e.posts.get(first.materialId).topicId='manual-a';
 const second=plain(first);Object.assign(second,{id:'f2',materialId:'manual-material-b'});e.c.saveManagedRecord_(second);e.posts.set(second.materialId,{...plain(e.posts.get(first.materialId)),id:second.materialId,topicId:'manual-b'});
 e.ui.savedRecords=[plain(e.read()),plain(e.c.loadManagedRecord_('f2'))];
 vm.runInContext(`state.forms.records=savedRecords;state.batchMaterialDraft=null;state.scheduleDrafts={};batchMaterialSettingsDraft().description='共通本文だけ';`,e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(e.posts.get(first.materialId).topicId,'manual-a');assert.equal(e.posts.get(second.materialId).topicId,'manual-b');
 assert.equal(e.posts.get(first.materialId).description,'共通本文だけ');assert.equal(e.posts.get(second.materialId).description,'共通本文だけ');
});

for(const stage of ['publish','schedule'])test(`bulk registration restores the requested description when the ${stage} material differs from its saved record`,async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});
 e.run(stage,stage==='schedule'?{scheduledTime:'2026-10-05T01:00:00Z'}:{});
 const r=e.read(),post=e.posts.get(r.materialId);post.description='';post.topicId='manual-topic';
 e.ui.savedRecord=plain(r);
 vm.runInContext(`state.forms.records=[savedRecord];state.batchMaterialDraft=null;state.scheduleDrafts={};batchMaterialSettingsDraft().materialTitlePattern='{class_label} 編集';`,e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(post.title,'1A 編集');assert.equal(post.description,r.input.description);assert.equal(post.topicId,'manual-topic');
 assert.equal(post.id,r.materialId);assert.equal(post.state,stage==='publish'?'PUBLISHED':'DRAFT');
});

test('bulk registration reads title, multiline description and explicit topic selection from the input fields',async()=>{
 const e=environment();vm.runInContext('state.batchMaterialDraft=null;state.scheduleDrafts={};',e.ui);
 const fields=[{dataset:{batchMaterialField:'materialTitlePattern'},value:'{class_label} 画面の資料'},
  {dataset:{batchMaterialField:'description'},value:'画面の本文\n二行目'},
  {dataset:{batchMaterialField:'topicChange'},type:'checkbox',checked:true},
  {dataset:{batchMaterialField:'topicName'},value:'振り返り'}];
 e.ui.document={getElementById:()=>null,querySelectorAll:selector=>selector==='[data-batch-material-field]'?fields:[]};
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(e.read().materialTitle,'1A 画面の資料');assert.equal(e.read().input.description,'画面の本文\n二行目');assert.equal(e.read().topicId,'topic-one');
});

for(const description of ['回答してください',''])test(`unchanged saved text is reconciled against remote text for ${description?'nonempty':'empty'} descriptions`,async()=>{
 const e=environment();const initial=e.read();initial.input.description=description;initial.materialSettingsSaved=true;e.c.saveManagedRecord_(initial);e.run('publish');
 const r=e.read(),post=e.posts.get(r.materialId);post.description='Classroom 側の異なる本文';post.topicId='manual';
 r.materialSettingsBaseline={materialTitlePattern:r.input.materialTitlePattern,description,topicName:''};e.c.saveManagedRecord_(r);
 e.ui.savedRecord=plain(e.read());vm.runInContext('state.forms.records=[savedRecord];state.batchMaterialDraft=null;state.scheduleDrafts={};',e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(post.description,description);assert.equal(post.topicId,'manual');assert.match(vm.runInContext('confirmations[0]',e.ui),/Classroom の資料本文/);
 const patches=e.calls.filter(c=>c[0]==='patch').length;
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(e.calls.filter(c=>c[0]==='patch').length,patches);
});

test('remote description changes after confirmation reject registration even when saved input is unchanged',async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run('publish');
 const r=e.read(),post=e.posts.get(r.materialId);post.description='確認前の本文';e.ui.savedRecord=plain(r);
 vm.runInContext('state.forms.records=[savedRecord];state.batchMaterialDraft=null;state.scheduleDrafts={};',e.ui);
 e.ui.changeRemote=()=>{post.description='確認後の本文';};vm.runInContext('confirmAction=async()=>{changeRemote();return true;};',e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(post.description,'確認後の本文');assert.equal(e.calls.filter(c=>c[0]==='patch').length,0);
 assert.match(vm.runInContext('messages.at(-1)',e.ui),/再確認/);
});

test('bulk registration updates title, saved description and an explicitly selected topic on an existing material',async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run('publish');
 const r=e.read(),post=e.posts.get(r.materialId);post.description='';e.ui.savedRecord=plain(r);
 vm.runInContext(`state.forms.records=[savedRecord];state.batchMaterialDraft={materialTitlePattern:'{class_label} まとめて更新',description:savedRecord.input.description,topicName:'振り返り',topicChange:true};state.scheduleDrafts={};`,e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(post.title,'1A まとめて更新');assert.equal(post.description,r.input.description);assert.equal(post.topicId,'topic-one');
 assert.equal(e.read().input.topicName,'振り返り');assert.equal(post.id,r.materialId);assert.equal(e.posts.size,1);
});

test('bulk registration updates title, saved description and an explicitly selected topic on an existing material',async()=>{
 const e=environment();e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:true});e.run('publish');
 const r=e.read(),post=e.posts.get(r.materialId);post.description='';e.ui.savedRecord=plain(r);
 vm.runInContext(`state.forms.records=[savedRecord];state.batchMaterialDraft={materialTitlePattern:'{class_label} まとめて更新',description:savedRecord.input.description,topicName:'振り返り',topicChange:true};state.scheduleDrafts={};`,e.ui);
 await vm.runInContext("formCommand('register-all')",e.ui);
 assert.equal(post.title,'1A まとめて更新');assert.equal(post.description,r.input.description);assert.equal(post.topicId,'topic-one');
 assert.equal(e.read().input.topicName,'振り返り');assert.equal(post.id,r.materialId);assert.equal(e.posts.size,1);
});
