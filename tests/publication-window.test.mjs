import test from 'node:test';
import assert from 'node:assert/strict';
import {schedulingEnvironment} from './helpers/scheduling-environment.mjs';

const scheduledTime='2026-10-01T01:00:00.000Z',opensAt='2026-10-01T02:00:00.000Z',closesAt='2026-10-01T03:00:00.000Z';
const hour=3600000;

test('linked intake waits for confirmed publication and manual pause survives later ticks',()=>{
 const e=schedulingEnvironment(),r=e.run('schedule',{scheduledTime,opensAt:'',closesAt});
 assert.equal(e.form.accepting,false);
 assert.equal(e.c.getManagedPublicationStatus(['f1']).publishProgress.state,'complete');
 e.advance(hour);e.fire();assert.equal(e.form.accepting,false);
 e.posts.get(r.materialId).state='PUBLISHED';e.fire();
 assert.equal(e.form.accepting,true);assert.equal(e.read().accepting,true);
 assert.equal(e.read().publishedAt,scheduledTime);
 assert.equal(e.read().scheduledTime,'');
 e.run('close');e.fire();assert.equal(e.form.accepting,false);
});

test('fixed opening is independent of immediate publication and closing never deletes a post',()=>{
 const e=schedulingEnvironment(),r=e.run('publish',{opensAt,closesAt});
 assert.equal(e.form.accepting,false);assert.equal(r.stage,'published');
 e.advance(2*hour);e.fire();assert.equal(e.form.accepting,true);
 e.advance(hour);e.fire();assert.equal(e.form.accepting,false);
 assert.equal(e.posts.get(r.materialId).state,'PUBLISHED');
});

test('automatic opening rechecks responder access and retries only while the window is valid',()=>{
 const e=schedulingEnvironment(),permissions=e.c.Drive.Permissions;
 e.run('publish',{opensAt,closesAt});e.advance(2*hour);
 const list=permissions.list;permissions.list=()=>({permissions:[]});
 e.fire();assert.equal(e.form.accepting,false);assert.equal(e.read().openError,"ACCESS_REVIEW");
 permissions.list=list;e.fire();assert.equal(e.form.accepting,true);
 assert.equal(e.read().openError,'');
});

test('a v7.1.0 reservation without an opening rule does not override an existing stop',()=>{
 const e=schedulingEnvironment(),r=e.run('schedule',{scheduledTime});
 delete r.openState;delete r.opensAt;delete r.publishingSettings;
 e.c.saveManagedRecord_(r);e.advance(hour);e.posts.get(r.materialId).state='PUBLISHED';e.fire();
 assert.equal(e.read().stage,'published');assert.equal(e.form.accepting,false);
});

test('date-only edits update the live window, preserve the material ID, and retry failed opening',()=>{
 const e=schedulingEnvironment(),r=e.run('publish',{opensAt:''});
 e.run('window',{opensAt,closesAt});assert.equal(e.form.accepting,false);
 e.advance(2*hour);const set=e.form.setAcceptingResponses;
 e.form.setAcceptingResponses=()=>{throw Error('offline')};e.fire();
 assert.equal(e.read().openError,"OPEN_VERIFY");
 e.form.setAcceptingResponses=set;e.fire();assert.equal(e.form.accepting,true);
 assert.equal(e.read().materialId,r.materialId);assert.equal(e.calls.filter(c=>c[0]==='create').length,1);
});

test('deadline wins when both timers are overdue and invalid windows do not write',()=>{
 const e=schedulingEnvironment();
 assert.throws(()=>e.preview('schedule',{scheduledTime,opensAt,closesAt:opensAt}),/終了/);
 assert.throws(()=>e.run('publish',{opensAt:'2020-01-01T00:00:00Z'}),/未来/);
 assert.equal(e.posts.size,0);
 e.run('publish',{opensAt,closesAt});e.advance(4*hour);e.fire();e.fire();
 assert.equal(e.form.accepting,false);assert.equal(e.read().closeState,'closed');
});

test('cancel leaves a linked form closed and reuses the draft on the next publication',()=>{
 const e=schedulingEnvironment(),r=e.run('schedule',{scheduledTime,opensAt:''});
 e.run('cancel-schedule');e.advance(hour);e.fire();assert.equal(e.form.accepting,false);
 const next=e.run('publish',{opensAt:''});assert.equal(next.materialId,r.materialId);assert.equal(e.form.accepting,true);
});

test('saving a draft only records dates and never opens the form',()=>{
 const e=schedulingEnvironment(),r=e.read();
 e.c.saveManagedPublishingSettings([{id:r.id,revision:r.revision}],{opensAt,closesAt});
 assert.equal(e.read().publishingSettings.opensAt,opensAt);assert.equal(e.triggers.length,0);
 assert.equal(e.form.accepting,false);assert.equal(e.posts.size,0);
});

function edit(e,opts={}){
 return {id:'f1',revision:e.read().revision,dates:{},...opts};
}
function submit(e,opts){
 const job=edit(e,opts);
 const plan=e.c.previewPublicationEdits([job]).results[0];assert.ok(!plan.error,plan.error);
 return e.c.runPublicationEdits([{...job,plan}],true).results[0];
}

test('a cancelled reservation keeps its live deadline editable without publishing the draft',()=>{
 const e=schedulingEnvironment();
 e.run('schedule',{scheduledTime,opensAt,closesAt});e.run('cancel-schedule');
 const result=submit(e,{dates:{opensAt:'',closesAt:'',scheduledTime}});
 assert.ok(!result.error,result.error);
 assert.equal(result.record.stage,'draft');
 assert.equal(result.record.publishingSettings.scheduledTime,scheduledTime);
 assert.equal(result.record.closesAt,'');
 assert.equal(result.record.opensAt,'');
 e.advance(4*hour);e.fire();assert.equal(e.form.accepting,false);
 assert.equal(e.read().closeState,'cancelled');
});

test('save and post applies text and dates once, then edits the reservation without another create',()=>{
 const e=schedulingEnvironment(),job={changes:{materialTitlePattern:'新資料',description:'本文'},dates:{scheduledTime,opensAt,closesAt}};
 const saved=submit(e,job);assert.ok(!saved.error,saved.error);assert.equal(e.posts.size,0);
 const posted=submit(e,{post:true});assert.equal(posted.record.stage,'scheduled');
 const id=posted.record.materialId;
 assert.equal(e.posts.get(id).title,'新資料');assert.equal(e.form.accepting,false);
 const revised=submit(e,{changes:{description:'修正'},dates:{scheduledTime:opensAt,closesAt:'2026-10-02T00:00:00Z'}});
 assert.ok(!revised.error,revised.error);assert.equal(e.posts.get(id).description,'修正');assert.equal(e.posts.get(id).scheduledTime,opensAt);
 assert.equal(e.posts.size,1);assert.equal(revised.record.closesAt,'2026-10-02T00:00:00.000Z');
});

test('confirmation is revision-bound, skips deleted materials and refuses stale or unconfirmed posting',()=>{
 const e=schedulingEnvironment(),job=edit(e,{post:true});
 const plan=e.c.previewPublicationEdits([job]).results[0];
 const exec=verified=>e.c.runPublicationEdits([{...job,plan}],verified).results[0];
 assert.match(exec(false).error,/確認済み/);assert.equal(e.posts.size,0);
 e.c.saveManagedRecord_({...e.read(),materialTitle:'更新あり'});
 assert.match(exec(true).error,/更新/);assert.equal(e.posts.size,0);
 e.run('publish');e.run('delete');
 assert.match(e.c.previewPublicationEdits([edit(e,{post:true})]).results[0].error,/投稿/);
});

test('an invalid date or a failed material save cannot post that row',()=>{
 const e=schedulingEnvironment();
 const job=edit(e,{post:true,dates:{opensAt,closesAt:scheduledTime},changes:{description:'更新'}});
 assert.match(e.c.previewPublicationEdits([job]).results[0].error,/終了/);
 assert.equal(e.read().input.description,'回答してください');
 e.c.runManagedFormSettings=()=>{throw Error('保存失敗')};
 assert.equal(submit(e,{post:true,changes:{description:'更新'}}).error,'[TURRET:UNKNOWN_RESULT] '+e.c.text_('ja','setting.failure'));
 assert.equal(e.posts.size,0);
});
