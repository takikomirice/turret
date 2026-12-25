import test from 'node:test';
import assert from 'node:assert/strict';
import {plain} from './helpers/admin-environment.mjs';
import {schedulingEnvironment} from './helpers/scheduling-environment.mjs';

const scheduled={scheduledTime:'2026-10-01T10:00:00+09:00'};

test('scheduled material is a draft with a UTC deadline, and waits for publication to accept responses',()=>{
 const e=schedulingEnvironment(),r=e.run('schedule',scheduled);
 assert.equal(r.stage,'scheduled');assert.equal(r.scheduledTime,'2026-10-01T01:00:00.000Z');
 assert.equal(e.form.accepting,false);assert.equal(e.form.published,false);
 assert.deepEqual(e.calls.find(c=>c[0]==='create')[1],{title:'資料',description:'回答してください',state:'DRAFT',scheduledTime:'2026-10-01T01:00:00.000Z',materials:[{link:{url:e.form.getPublishedUrl()}}]});
 assert.throws(()=>e.run('schedule',scheduled),/投稿|予約|確認/);assert.equal(e.calls.filter(c=>c[0]==='create').length,1);
});

test('rescheduling cannot bypass the active deadline with an unrelated replacement deadline option',()=>{
 const e=schedulingEnvironment();e.run('schedule',{scheduledTime:'2026-10-02T01:00:00Z'});e.run('set-close',{closesAt:'2026-10-03T01:00:00Z'});
 assert.throws(()=>e.run('reschedule',{scheduledTime:'2026-10-05T01:00:00Z',closesAt:'2026-10-06T01:00:00Z'}),/受付終了/);
 assert.equal(e.read().scheduledTime,'2026-10-02T01:00:00.000Z');assert.equal(e.read().closesAt,'2026-10-03T01:00:00.000Z');
});

for(const time of ['', 'yesterday', '2026-10-01T10:00', '2026-02-30T10:00:00+09:00', '2026-10-01T08:59:00+09:00'])test('invalid or past schedule is rejected without publication: '+time,()=>{
 const e=schedulingEnvironment();assert.throws(()=>e.run('schedule',{scheduledTime:time}),/日時|未来/);
 assert.equal(e.form.published,false);assert.equal(e.calls.length,0);
});

test('a changed preview time or time that expired during confirmation cannot publish',()=>{
 const e=schedulingEnvironment(),p=e.preview('schedule',scheduled);
 assert.throws(()=>e.c.runManagedFormAction('f1','schedule',p.fingerprint,true,{scheduledTime:'2026-10-01T11:00:00+09:00'}),/確認|更新/);
 e.advance(3600001);assert.throws(()=>e.c.runManagedFormAction('f1','schedule',p.fingerprint,true,scheduled),/未来/);
 assert.equal(e.form.published,false);
});

test('schedule changes and cancellation reuse the draft; cancellation does not open intake',()=>{
 const e=schedulingEnvironment(),r=e.run('schedule',scheduled);
 e.run('reschedule',{scheduledTime:'2026-10-01T11:00:00+09:00'});
 assert.equal(e.posts.get(r.materialId).scheduledTime,'2026-10-01T02:00:00.000Z');
 const cancelled=e.run('cancel-schedule');assert.equal(cancelled.stage,'draft');assert.equal(e.posts.get(r.materialId).scheduledTime,undefined);
 assert.equal(e.form.accepting,false);assert.equal(e.calls.filter(c=>c[0]==='remove').length,0);
 const published=e.run('publish');assert.equal(published.materialId,r.materialId);assert.equal(published.stage,'published');assert.equal(e.form.accepting,true);
 assert.equal(e.calls.filter(c=>c[0]==='create').length,1);
});

test('publication is observed from Classroom, never inferred solely from the clock',()=>{
 const e=schedulingEnvironment(),r=e.run('schedule',scheduled);e.advance(3600001);
 assert.equal(e.c.reconcileManagedPost(r.id,e.read().revision).stage,'scheduled');
 e.posts.get(r.materialId).state='PUBLISHED';e.posts.get(r.materialId).alternateLink='https://classroom.google.com/post';
 const done=e.c.reconcileManagedPost(r.id,e.read().revision);assert.equal(done.stage,'published');assert.equal(done.postUrl,'https://classroom.google.com/post');
 assert.throws(()=>e.run('cancel-schedule'),/公開|予約/);
});

test('a material published since confirmation cannot be unscheduled',()=>{
 const e=schedulingEnvironment(),r=e.run('schedule',scheduled),p=e.preview('cancel-schedule');
 e.posts.get(r.materialId).state='PUBLISHED';
 assert.throws(()=>e.c.runManagedFormAction(r.id,'cancel-schedule',p.fingerprint,true,{}),/公開|確認|予約/);
 assert.equal(e.calls.filter(c=>c[0]==='patch').length,0);
});

test('lost create response is reconciled among drafts without recreating the material',()=>{
 const e=schedulingEnvironment(),create=e.service.create;e.service.create=(...args)=>{create(...args);throw Error('timeout');};
 assert.throws(()=>e.run('schedule',scheduled),/timeout/);assert.equal(e.read().stage,'publish_review');
 assert.throws(()=>e.run('schedule',scheduled),/確認|投稿|予約/);
 const r=e.c.reconcileManagedPost('f1',e.read().revision);assert.equal(r.stage,'scheduled');assert.deepEqual([...e.posts.keys()],[r.materialId]);
 assert.ok(e.calls.find(c=>c[0]==='list')[2].courseWorkMaterialStates.includes('DRAFT'));
});

test('lost patch response keeps confirmation pending and can be reconciled',()=>{
 const e=schedulingEnvironment();e.run('schedule',scheduled);
 const patch=e.service.patch;e.service.patch=(...args)=>{patch(...args);throw Error('timeout');};
 assert.throws(()=>e.run('cancel-schedule'),/timeout/);assert.equal(e.read().stage,'schedule_review');
 assert.throws(()=>e.run('reschedule',scheduled),/照合|確認/);
 const r=e.c.reconcileManagedPost('f1',e.read().revision);assert.equal(r.stage,'draft');assert.equal(r.scheduledTime,'');
});

test('unknown public state and failed journal writes never trigger another create',()=>{
 const e=schedulingEnvironment();const save=e.c.saveManagedRecord_;
 e.c.saveManagedRecord_=r=>{if(r.stage==='scheduled')throw Error('disk');return save(r);};
 assert.throws(()=>e.run('schedule',scheduled),/disk/);assert.equal(e.read().stage,'publish_review');
 e.c.saveManagedRecord_=save;const r=e.c.reconcileManagedPost('f1',e.read().revision);
 assert.equal(r.stage,'scheduled');assert.equal(e.calls.filter(c=>c[0]==='create').length,1);
});

test('posting relocates and checks the journal when rows move during external requests',()=>{
 const e=schedulingEnvironment(),{c,sheets}=e,other=c.saveManagedRecord_({...e.read(),id:'other'}),sheet=sheets.get('System records');
 const moveRows=()=>{[sheet.rows[1],sheet.rows[2]]=[sheet.rows[2],sheet.rows[1]];};
 const list=c.Drive.Permissions.list;
 const preview=e.preview('publish');
 c.Drive.Permissions.list=(...args)=>{moveRows();return list(...args);};
 const create=e.service.create;e.service.create=(...args)=>{moveRows();return create(...args);};
 const result=c.runManagedFormAction('f1','publish',preview.fingerprint,true,{},true);
 assert.equal(e.read().materialId,result.record.materialId);assert.deepEqual(plain(c.loadManagedRecord_('other')),plain(other));
 assert.equal(e.calls.filter(call=>call[0]==='create').length,1);
});

test('scheduled forms are prepared, and progress distinguishes reservation from publication',()=>{
 const e=schedulingEnvironment();e.run('schedule',scheduled);
 const progress=plain(e.c.getFormSetupProgress_(true,e.c.getManagedRecords_()));
 assert.equal(progress.forms.state,'complete');assert.match(progress.publish.detail,/予約/);assert.match(progress.publish.detail,/0.*投稿済み|投稿済み.*0/);
});

test('posting batches reject duplicate IDs, oversized requests, unsupported actions and unconfirmed execution before side effects',()=>{
 const {c,calls}=schedulingEnvironment(),target={id:'f1',action:'publish',options:{}};
 const runTarget={...target,fingerprint:'test'};
 assert.throws(()=>c.previewManagedFormPostingBatch([target,target]),/重複/);
 assert.throws(()=>c.previewManagedFormPostingBatch(Array.from({length:11},(_,i)=>({...target,id:'f'+i}))),/10件/);
 assert.throws(()=>c.runManagedFormPostingBatch(Array.from({length:4},(_,i)=>({...runTarget,id:'f'+i})),true),/3件/);
 assert.throws(()=>c.runManagedFormPostingBatch([runTarget,runTarget],true),/重複/);
 assert.throws(()=>c.runManagedFormPostingBatch([{...runTarget,action:'delete'}],true),/操作/);
 assert.throws(()=>c.runManagedFormPostingBatch([runTarget],false),/確認済み/);assert.equal(calls.length,0);
});

test('bulk execution rechecks permissions and preserves other successes after a lost Classroom response',()=>{
 const e=schedulingEnvironment(),{c}=e,initial=e.read(),forms=new Map();
 const targets=Array.from({length:3},(_,i)=>{
  const id='f'+(i+1),formUrl=initial.formUrl.replace('/f/','/'+id+'/');
  forms.set(id,{...e.form,getPublishedUrl:()=>formUrl});
  c.saveManagedRecord_({...initial,id,formId:id,formUrl,materialTitle:'資料 '+id});
  return {id,action:'publish',options:{}};
 });
 c.FormApp.openById=id=>forms.get(id);
 const preview=c.previewManagedFormPostingBatch(targets),permissions=c.Drive.Permissions.list;
 c.Drive.Permissions.list=id=>id==='f1'?{permissions:[{type:'anyone',role:'reader',view:'published'}]}:permissions(id);
 const create=e.service.create;e.service.create=(body,course)=>{const post=create(body,course);if(body.title==='資料 f2')throw Error('応答消失');return post;};
 const result=c.runManagedFormPostingBatch(targets.map((t,i)=>({...t,fingerprint:preview.results[i].preview.fingerprint})),true);
 assert.match(result.results[0].error,/回答/);assert.equal(result.results[1].error,'[TURRET:POST_CHECK] '+c.text_('ja','common.recovery.POST_CHECK'));assert.equal(result.results[2].record.stage,'published');
 assert.equal(c.loadManagedRecord_('f1').stage,'registered');const waiting=c.loadManagedRecord_('f2');assert.equal(waiting.stage,'publish_review');
 assert.equal(c.reconcileManagedPost('f2',waiting.revision).stage,'published');assert.equal(e.calls.filter(call=>call[0]==='create').length,2);
});
