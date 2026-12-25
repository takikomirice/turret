import test from 'node:test';
import assert from 'node:assert/strict';
import {schedulingEnvironment} from './helpers/scheduling-environment.mjs';

const deadline={closesAt:'2026-10-01T11:00:00+09:00'};
const publication={scheduledTime:'2026-10-01T10:00:00+09:00'};
test('the shared clock checks scheduled materials with no deadline and records published state',()=>{
 const e=schedulingEnvironment();e.run('schedule',publication);
 assert.equal(e.triggers.length,1);const id=e.read().materialId,post=e.posts.get(id);
 const initialCalls=e.calls.length;e.fire();assert.equal(e.calls.length,initialCalls);
 e.advance(3600000);e.fire();assert.equal(e.calls.length,initialCalls+1);assert.equal(e.read().stage,'scheduled');
 post.state='PUBLISHED';post.alternateLink='https://classroom.google.com/material';
 e.c.managedFormScheduleTick_({triggerUid:'foreign'});assert.equal(e.read().stage,'scheduled');
 const get=e.service.get;e.service.get=()=>{throw Error('Classroom unavailable');};
 e.fire();assert.equal(e.read().stage,'scheduled');assert.equal(e.form.accepting,false);
 e.service.get=get;e.advance(300000);e.fire();assert.equal(e.read().stage,'published');assert.equal(e.read().postUrl,post.alternateLink);
 const currentCalls=e.calls.length;e.fire();assert.equal(e.calls.length,currentCalls);
 assert.equal(e.c.getManagedPublicationStatus(['f1']).publishProgress.state,'complete');
});

test('opening the publication step registers the clock for existing reservations',()=>{
 const e=schedulingEnvironment(),r=e.read();
 e.c.saveManagedRecord_({...r,materialId:'legacy',stage:'scheduled',scheduledTime:'2026-10-01T01:00:00Z'});
 e.c.getFormConsoleData({returnPage:0});assert.equal(e.triggers.length,0);
 const data=e.c.getFormConsoleData({returnPage:0,watchPublications:true});
 assert.equal(data.scheduleTimer.healthy,true);assert.equal(e.triggers.length,1);
 assert.equal(data.records[0].stage,'scheduled');
 e.c.getFormConsoleData({watchPublications:true});assert.equal(e.triggers.length,1);
});

test('failed clock creation blocks a reservation that would leave the form closed',()=>{
 const e=schedulingEnvironment(),preview=e.preview('schedule',publication);e.c.ScriptApp.newTrigger=()=>{throw Error('quota');};
 assert.throws(()=>e.c.runManagedFormAction('f1','schedule',preview.fingerprint,true,publication,true),/quota/);
 assert.equal(e.posts.size,0);assert.equal(e.form.accepting,false);
 assert.equal(e.read().stage,'registered');
});

test('deadline creates a separate shared clock without enabling daily return',()=>{
 const e=schedulingEnvironment();e.run('set-close',deadline);e.run('set-close',{closesAt:'2026-10-01T12:00:00+09:00'});
 assert.equal(e.read().closesAt,'2026-10-01T03:00:00.000Z');assert.equal(e.triggers.length,1);
 assert.equal(e.c.getAutomationSummary_().enabled,false);assert.equal(e.form.published,false);
});
test('clock closes only due forms, preserves answers and never calls Classroom',()=>{
 const e=schedulingEnvironment();e.run('publish');e.run('set-close',deadline);const before=e.calls.length;
 e.fire();assert.equal(e.form.accepting,true);e.advance(7200000);e.fire();
 assert.equal(e.form.accepting,false);assert.equal(e.read().closeState,'closed');assert.equal(e.calls.length,before);
 assert.throws(()=>e.run('open'),/終了|期限/);
 e.run('cancel-close');e.run('open');assert.equal(e.form.accepting,true);
});
test('a cancelled deadline never closes the form; changing the deadline uses the latest value',()=>{
 const e=schedulingEnvironment();e.run('publish');e.run('set-close',deadline);
 e.run('set-close',{closesAt:'2026-10-01T12:00:00+09:00'});e.advance(7200000);e.fire();assert.equal(e.form.accepting,true);
 e.run('cancel-close');e.advance(7200000);e.fire();assert.equal(e.form.accepting,true);
});
test('close failure is visible and retried; already closed forms need no second mutation',()=>{
 const e=schedulingEnvironment();e.run('publish');e.run('set-close',deadline);e.advance(7200000);
 const close=e.form.setAcceptingResponses;e.form.setAcceptingResponses=()=>{throw Error('Forms unavailable');};e.fire();
 assert.equal(e.read().closeState,'error');assert.equal(e.read().closeError,"CLOSE_VERIFY");
 e.form.setAcceptingResponses=close;e.fire();assert.equal(e.read().closeState,'closed');
 e.form.setAcceptingResponses=()=>{throw Error('should not repeat');};e.fire();assert.equal(e.read().closeState,'closed');
});
test('obsolete or foreign trigger invocations cannot close forms',()=>{
 const e=schedulingEnvironment();e.run('publish');e.run('set-close',deadline);e.advance(7200000);
 e.c.managedFormScheduleTick_({triggerUid:'foreign'});assert.equal(e.form.accepting,true);
 e.userProps.clear();e.fire();assert.equal(e.form.accepting,true);
 assert.throws(()=>e.run('set-close',{closesAt:'2026-10-01T13:00:00+09:00'}),/管理者/);
});
test('intake deadline must follow material publication in either editing direction',()=>{
 const e=schedulingEnvironment();e.run('schedule',{scheduledTime:'2026-10-01T12:00:00+09:00'});
 assert.throws(()=>e.run('set-close',deadline),/公開|投稿/);
 e.run('set-close',{closesAt:'2026-10-01T13:00:00+09:00'});
 assert.throws(()=>e.run('reschedule',{scheduledTime:'2026-10-01T14:00:00+09:00'}),/終了/);
});

test('a failed reschedule cannot substitute its intended time for the actual Classroom publication',()=>{
 const e=schedulingEnvironment();e.run('schedule',{scheduledTime:'2026-10-01T12:00:00+09:00'});
 e.service.patch=()=>{throw Error('request rejected');};
 assert.throws(()=>e.run('reschedule',{scheduledTime:'2026-10-01T10:00:00+09:00'}),/request rejected/);
 assert.throws(()=>e.run('set-close',{closesAt:'2026-10-01T11:00:00+09:00'}),/公開|照合/);
 assert.equal(e.read().closesAt,undefined);assert.equal(e.triggers.length,1);
});
test('failed timer creation leaves the deadline unset',()=>{
 const e=schedulingEnvironment();e.c.ScriptApp.newTrigger=()=>{throw Error('quota');};
 assert.throws(()=>e.run('set-close',deadline),/quota/);assert.equal(e.read().closesAt,undefined);
});
test('invalid and expired close dates cannot create a trigger or modify a form',()=>{
 const e=schedulingEnvironment();for(const closesAt of ['', '2026-02-30T10:00:00+09:00','2026-10-01T08:00:00+09:00'])assert.throws(()=>e.run('set-close',{closesAt}),/日時|未来/);
 assert.equal(e.triggers.length,0);assert.equal(e.form.published,false);
});

test('timer registration recognizes write-then-throw but an uncommitted orphan never runs',()=>{
 const e=schedulingEnvironment(),api=e.c.PropertiesService.getScriptProperties(),set=api.setProperty;
 e.c.PropertiesService.getScriptProperties=()=>({...api,setProperty(key,value){set(key,value);if(key==='TURRET_FORM_SCHEDULE_TRIGGER')throw Error('lost response');}});
 e.run('set-close',deadline);assert.equal(e.triggers.length,1);assert.equal(e.read().closeState,'scheduled');
 const f=schedulingEnvironment(),fapi=f.c.PropertiesService.getScriptProperties();
 f.c.PropertiesService.getScriptProperties=()=>({...fapi,setProperty(key,value){if(key==='TURRET_FORM_SCHEDULE_TRIGGER')throw Error('disk');fapi.setProperty(key,value);}});
 f.c.ScriptApp.deleteTrigger=()=>{throw Error('cleanup failed');};assert.throws(()=>f.run('set-close',deadline),/disk/);
 f.form.accepting=true;f.advance(7200000);f.fire();assert.equal(f.form.accepting,true);assert.equal(f.read().closesAt,undefined);
});

test('clock stops other forms after one failure and retries failed result persistence',()=>{
 const e=schedulingEnvironment();e.run('publish');e.run('set-close',deadline);
 const other=e.c.saveManagedRecord_({...e.read(),id:'f2',formId:'f2',revision:undefined});
 const form2={...e.form};e.c.FormApp.openById=id=>{if(id==='f')throw Error('inaccessible');return form2;};
 e.advance(7200000);e.fire();assert.equal(e.read().closeState,'error');assert.equal(e.c.loadManagedRecord_(other.id).closeState,'closed');assert.equal(form2.accepting,false);
});

test('予約時計はフォームだけを取得し、別種の管理行を維持する',()=>{
 const e=schedulingEnvironment();e.run('set-close',deadline);
 e.c.saveManagedRecord_({kind:'announcement',id:'post:1',postId:'p'});
 const sheet=e.c.managedSheet_(true),rows=sheet.rows;
 [rows[1],rows[2]]=[rows[2],rows[1]];
 const before=JSON.stringify(rows[1]),read=e.c.getManagedRecords_;let selected;
 e.c.getManagedRecords_=(book,cache)=>{selected=cache?.kinds;return read(book,cache);};
 e.advance(7200000);e.fire();assert.deepEqual([...selected],['form']);
 assert.equal(JSON.stringify(rows[1]),before);assert.equal(e.read().closeState,'closed');
});

for(const [stage,patch] of [['deleted',{state:'DELETED'}],['draft',{state:'DRAFT',scheduledTime:''}],['scheduled',{state:'DRAFT',scheduledTime:'2026-10-02T00:00:00Z'}]])test('外部で変更された資料は確定後の照会を止める '+stage,()=>{
 const e=schedulingEnvironment();e.run('schedule',publication);
 Object.assign(e.posts.get(e.read().materialId),patch);e.advance(3600000);e.fire();
 assert.equal(e.read().stage,stage);assert.ok(!e.read().materialWarning);const count=e.calls.length;e.advance(300000);e.fire();assert.equal(e.calls.length,count);
 assert.equal(e.form.accepting,false);
});
test('資料照合は障害時5分、15分、60分と延長し、受付終了を待たせず復旧する',()=>{
 const e=schedulingEnvironment();e.run('schedule',{...publication,closesAt:'2026-10-01T10:30:00+09:00'});
 const get=e.service.get;let calls=0;e.service.get=()=>{calls++;throw Error('ネットワーク障害');};
 e.advance(3600000);e.fire();e.fire();assert.equal(calls,1);
 for(const [delay,count] of [[5,2],[5,2],[10,3],[10,3]]){e.advance(delay*60000);e.fire();assert.equal(calls,count);}
 assert.equal(e.read().closeState,'closed');assert.equal(e.read().stage,'scheduled');
 assert.match(e.read().materialWarning,/60 minutes/);
 assert.equal(e.read().materialWarningCode,'MATERIAL_RETRY');
 assert.equal(e.read().materialRetryMinutes,60);
 const snapshot={overview:{tabs:[],review:0,waiting:0,ungraded:0,publicationProblems:1}};
 assert.match(e.c.reminderMessage_(snapshot,[]).body,/Scheduled materials/);
 assert.match(e.c.reminderMessage_(snapshot,[],true,'ja').body,/予約/);
 e.posts.get(e.read().materialId).state='PUBLISHED';e.service.get=get;e.advance(50*60000);e.fire();
 assert.equal(e.read().stage,'published');assert.ok(!e.read().materialWarning);assert.equal(e.form.accepting,false);
 assert.equal(e.read().materialWarningCode,undefined);
 assert.equal(e.read().materialRetryMinutes,undefined);
});

for(const [stage,materialWarning] of [['deleted','資料が削除されたため予約確認を停止しました。'],['draft','資料の予約が解除されたため予約確認を停止しました。']])
test('旧警告は状態照会ですぐ解消し、タイマーが再照会せずに保存する '+stage,()=>{
 const e=schedulingEnvironment();e.run('schedule',publication);
 e.c.saveManagedRecord_({...e.read(),stage,scheduledTime:'',materialWarning});
 const before=e.calls.length;
 assert.ok(!e.c.getManagedPublicationStatus([e.record.id]).records[0].materialWarning);
 e.fire();assert.equal(e.calls.length,before);
 assert.ok(!JSON.parse(e.c.managedSheet_(false).rows[1][2]).materialWarning);
});
