import test from 'node:test';
import assert from 'node:assert/strict';
import {scoringEnvironment,AdminSheet,sourceId} from './helpers/scoring-environment.mjs';
import {scoringWorkload} from './helpers/scoring-workload.mjs';
const plain=value=>JSON.parse(JSON.stringify(value));

test('empty send with 5,000 answers does not open or read answer workbooks',()=>{
 const e=scoringWorkload(5000,5);e.resetMetrics();
 assert.match(e.c.sendMessagesUnlocked_(),/データがありません/);
 assert.equal(e.metrics.opens,0);assert.equal(e.metrics.valueReads,0);assert.equal(e.metrics.cells,0);
});

function queued(){
 const e=scoringEnvironment(),sheet=e.c.ensureSendSheet_(e.c.getConfig_());
 e.sheets.set('Students',new AdminSheet('Students',[e.c.sheetSchema_('en').headers.students,[1,'student@example.com','','生徒','授業','100','kid','']]));
 const headers=sheet.rows[0];
 const add=(row,status='未')=>{
  const data=headers.map(h=>({'Source spreadsheet ID':sourceId,'Source sheet':'回答 1','Source row':row,'Email address':'student@example.com','Name':'生徒','Course ID':'100','studentId':'kid','返信本文':'本文','Posting status':status}[h]??''));
  e.c.savePreparedGreetings_(sheet,[data],e.c.deliveryHeaderMap_('send',headers,e.c.operationSchema_()),e.c.getConfig_(),'en',e.c.getManagedRecords_());
 };
 return {...e,sheet,add};
}
test('sent, review and blank rows do not build the answer guard; review count is preserved',()=>{
 const e=queued();e.add(2,'済');e.add(3,'送信確認待ち');e.sheet.rows.push([]);
 e.c.scoringBuildReturnGuard_=()=>{throw Error('unnecessary answer scan');};
 assert.match(e.c.sendMessagesUnlocked_(),/確認待ち.*1|要確認.*1/);
});
test('eligible queued rows build even a null guard only once and retain send checkpoints',()=>{
 const e=queued();e.add(2);e.add(3);let guards=0,posts=0;
 e.answer.rows.push([...e.answer.rows[1]]);
 e.answer.rows[0][5]='旧日付';
 const guard=e.c.scoringBuildReturnGuard_;e.c.scoringBuildReturnGuard_=(...args)=>{guards++;return guard(...args);};
 e.c.Classroom={Courses:{Announcements:{create(){
  assert.equal(e.sheet.rows[posts+1][e.sheet.rows[0].indexOf('Posting status')],'Posting unconfirmed');
  return {id:'post-'+(++posts)};
 }}}};
 e.c.sendMessagesUnlocked_();assert.equal(guards,1);assert.equal(posts,2);
});
test('guard failure stops before any external send or queued status change',()=>{
 const e=queued();e.add(2);e.c.scoringBuildReturnGuard_=()=>{throw Error('answer unavailable');};
 assert.throws(()=>e.c.sendMessagesUnlocked_(),/answer unavailable/);
 assert.equal(e.sheet.rows[1][e.sheet.rows[0].indexOf('Posting status')],'未');
});

function historyEnvironment(count){
 const e=scoringEnvironment();
 const records=[{id:'form:one',kind:'form',stage:'registered'},{id:'template:one',kind:'template'},...Array.from({length:count},(_,i)=>({id:'post:'+i,kind:'announcement',title:'返却'+i,postId:'p'+i,revision:'revision-'+i,stage:'published'}))];
 for(const r of records)Object.assign(r,{schema:1,ownerSpreadsheetId:e.ss.getId(),ownerScriptId:e.c.ScriptApp.getScriptId()});
 e.sheets.set('System records',new AdminSheet('System records',[['Type','ID','Content (JSON)'],...records.map(r=>[r.kind,r.id,JSON.stringify(r)])]));
 return e;
}
test('console transfers 50 history records per page, keeps other records and legacy calls, and preserves all server history',()=>{
 const e=historyEnvironment(103),page=n=>e.c.getFormConsoleData({returnPage:n});
 const first=page(0),second=page(1),last=page(99);
 assert.deepEqual(plain(first.returnHistory),{page:0,pageSize:50,total:103});
 assert.equal(first.records.length,52);assert.deepEqual(plain(first.records.slice(2).map(r=>r.id)),Array.from({length:50},(_,i)=>'post:'+(i+53)));
 assert.deepEqual(plain(second.records.slice(2).map(r=>r.id)),Array.from({length:50},(_,i)=>'post:'+(i+3)));
 assert.equal(last.returnHistory.page,2);assert.deepEqual(plain(last.records.slice(2).map(r=>r.id)),['post:0','post:1','post:2']);
 assert.deepEqual(plain(first.setupProgress),plain(last.setupProgress));
 assert.equal(e.c.getFormConsoleData().records.length,105);assert.equal(e.c.getManagedRecords_().length,105);
 assert.equal(e.c.loadManagedRecord_('post:0','revision-0').postId,'p0');
});
test('empty history clamps to page zero; malformed page requests release the lock without mutations',()=>{
 const e=historyEnvironment(0),before=JSON.stringify(e.sheets.get('System records').rows);
 assert.deepEqual(plain(e.c.getFormConsoleData({returnPage:9}).returnHistory),{page:0,pageSize:50,total:0});
 for(const page of [-1,0.5,'1',Infinity,NaN])assert.throws(()=>e.c.getFormConsoleData({returnPage:page}),/ページ番号/);
 assert.equal(e.isLocked(),false);assert.equal(JSON.stringify(e.sheets.get('System records').rows),before);
});

for(const failure of ['none','registry','status','flush','lost'])test('投稿前の確定を維持し、投稿後の記録失敗でも後続の返却を上書きしない '+failure,()=>{
 const e=queued();e.add(2);e.add(3);
 e.answer.rows.push([...e.answer.rows[1]]);
 e.answer.rows[0][5]='旧日付';
 let posts=0,flushes=0,failed=false;
 const stop=stage=>{if(stage===failure&&!failed){failed=true;throw Error(stage);}};
 const registry=e.c.managedSheet_(true);
 registry.beforeWrite=values=>{if(values[0][0]==='announcement')stop('registry');};
 e.sheet.beforeWrite=values=>{if(values[0][0]==='Posted')stop('status');};
 const status=e.sheet.rows[0].indexOf('Posting status');
 e.c.SpreadsheetApp.flush=()=>{
  flushes++;
  if(posts!==1 || failed)return;
  // 投稿後の書き込みが両方失われても、投稿前に確定した状態だけは残る。
  if(failure==='lost'){
   registry.rows=registry.rows.filter(row=>row[0]!=='announcement');
   e.sheet.rows[1][status]='Posting unconfirmed';
   stop('lost');
  }
  stop('flush');
 };
 e.c.Classroom={Courses:{Announcements:{create(){
  if(failure==='none')assert.equal(flushes,posts*3+1);
  return {id:'post-'+(++posts)};
 }}}};
 e.c.sendMessagesUnlocked_();
 if(failure==='none')assert.equal(flushes,6);
 else assert.equal(failed,true);
 assert.equal(e.sheet.rows[1][status],failure==='none'?'Posted':'Posting unconfirmed');
 // 投稿IDだけ記録できた場合、次回は再投稿せずに済へ復旧する。
 const missingId=['registry','lost'].includes(failure);
 e.c.Classroom.Courses.Announcements.get=(courseId,id)=>{
  if(missingId)throw Error('照会失敗');
  return {courseId,id,text:'To 生徒 (private message)\n\n本文',state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['kid']}};
 };
 e.c.sendMessagesUnlocked_();
 assert.equal(posts,2);
 assert.deepEqual(Array.from(e.c.getManagedRecords_().filter(r=>r.kind==='announcement'),r=>r.postId),missingId?['post-2']:['post-1','post-2']);
 assert.equal(e.sheet.rows[1][status],missingId?'Posting unconfirmed':'Posted');
 assert.equal(e.sheet.rows[2][status],'Posted');
});

test('管理情報更新で集計と送信表・管理記録を共用し、集計失敗時も自動実行を返す',t=>{
 const e=queued();e.add(2);e.c.saveConfig_(e.c.getConfig_());
 let managed=0,send=0;const records=e.c.getManagedRecords_,range=e.sheet.getRange.bind(e.sheet);
 e.c.getManagedRecords_=(...a)=>{managed++;return records(...a);};
 e.sheet.getRange=(...a)=>{const x=range(...a),read=x.getDisplayValues;x.getDisplayValues=()=>{send++;return read();};return x;};
 const snap=e.c.getAdminConsoleSnapshot({overview:true,returnPage:0});
 if(!snap.forms)e.c.getFormConsoleData({overview:true});
 t.diagnostic(JSON.stringify({managed,send}));assert.equal(managed,1);assert.equal(send,1);
 assert.equal(snap.forms.value.overview.waiting,1);assert.equal(snap.automation.status,'fulfilled');
 e.c.returnDashboard_=()=>{throw Error('集計失敗');};
 const failed=e.c.getAdminConsoleSnapshot({overview:true});assert.equal(failed.automation.status,'fulfilled');assert.match(failed.forms.value.overviewError,/集計失敗/);
});
