import {saveLoaded} from './helpers/scoring-environment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment,validConfig,AdminSheet,sourceId} from './helpers/admin-environment.mjs';

function setup(scenario) {
 const config=validConfig();
 const {c,ss,sheets,useActualAutomation,triggers,props}=adminEnvironment({config});
 ss.getId=()=>sourceId;
 ss.getName=()=>'運用';
 c.SpreadsheetApp.openById=id=>{if(id!==sourceId)throw Error('外部参照');return ss;};
 c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.org'});
 c.ScriptApp.getScriptId=()=> 'local';
 const posts=[],mail=[];
 c.Classroom={Courses:{Announcements:{create(data,course){posts.push(course);return {id:'post-'+posts.length};}}}};
 c.GmailApp={sendEmail:(to,sub,body)=>mail.push(body.split('\n')[1])};
 const put=(name,rows)=>{const s=new AdminSheet(name,rows);sheets.set(name,s);return s;};
 const email='test@example.org';
 const roster=put('生徒一覧',[['No','メールアドレス','名前','クラス名','コースID','studentId'],[1,scenario==='rosterFixed'?'other@example.org':email,'S','A','course-a','id']]);
 const map=put('対応表',[['元SS_ID','元スプシ名','元シート名','クラス名','courseId','メモ'],[sourceId,'運用','回答 1','A','course-a','']]);
 const answer=put('回答 1',[['メール','名前','状態','点数','授業の日付を入力してください','管理'],[email,'S','',4,'2026-09-29','']]);

 const diagnose=()=>c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()));
 const queue=()=>sheets.get('送信シート');
 const run=()=>{c.prepareSendData();c.sendMessagesUnlocked_();};
 return {c,useActualAutomation,triggers,props,diagnose,queue,run,answer,map,roster,posts,mail,email,put,ss};
}

test('重複登録は診断・準備・保存済み送信のすべてで止める',()=>{
 const {c,diagnose,map,posts}=setup();
 c.prepareSendData();
 map.rows.push([sourceId,'運用','回答 1','B','course-b','']);
 assert.equal(diagnose().status,'error');
 assert.throws(()=>c.prepareSendData(),/対応表/);
 assert.throws(()=>c.sendMessagesUnlocked_(),/対応表/);
 assert.deepEqual(posts,[]);
});
test('回答への書き戻し失敗時も通知せず、次回復旧する',()=>{
 const {c,run,answer,posts,mail}=setup();
 c.prepareSendData();
 answer.beforeWrite=()=>{throw Error('write failed');};
 c.sendMessagesUnlocked_();
 answer.beforeWrite=null;
 c.remindUngradedAndErrors();
 assert.deepEqual(mail,[]);
 assert.equal(c.returnHistory_().length,0);
 run();
 assert.equal(answer.rows[1][2],'済');
 assert.equal(posts.length,1);
 assert.equal(c.returnHistory_()[0].action,'回答表示を修復');
 assert.equal(c.returnHistory_()[0].row,2);
});
test('送信行消失は要確認のまま維持し、再生成しない',()=>{
 const {c,run,queue,posts,answer,diagnose}=setup();
 c.prepareSendData();
 queue().rows.pop();
 run();run();
 assert.equal(answer.rows[1][2],'要確認');
 assert.equal(posts.length,0);
 assert.equal(c.getFormConsoleData({overview:true}).overview.review,1);
 assert.equal(diagnose().status,'error');
});
test('準備段階の宛先不備だけは修復後に自動復帰する',()=>{
 const {run,answer,roster,email,posts}=setup('rosterFixed');
 run();run();
 assert.equal(answer.rows[1][2],'要確認');
 roster.rows[1][1]=email;
 run();run();
 assert.equal(answer.rows[1][2],'済');
 assert.equal(posts.length,1);
});
test('準備後の重複回答も診断と送信の両方で保留する',()=>{
 const {c,run,answer,posts,diagnose}=setup();
 c.prepareSendData();
 answer.rows.push(answer.rows[1].slice());answer.rows[2][2]='';
 const result=diagnose();
 assert.equal(result.status,'error');
 assert.equal(result.samples.length,0);
 run();
 assert.equal(posts.length,0);
 assert.equal(c.getFormConsoleData({overview:true}).overview.review,1);
});
test('過去のエラー履歴だけでは要確認にしない',()=>{
 const {put,c}=setup();
 put('エラー',[['日時','シート','行','メール','状態','種別','内容'],['old','回答 1',2,'','済','FORM_UPDATE_ERROR','old']]);
 assert.notEqual(c.getAdminConsoleDataUnlocked_().health.status,'attention');
});

test('同一ブックは外部接続せず、登録IDで接頭辞の違うタブの宛先を特定する',()=>{
 const {c,answer,map,roster,email,diagnose,run,posts,put}=setup();
 c.SpreadsheetApp.openById=()=>{throw Error('外部接続は禁止');};
 answer.name='振り返りA';
 map.rows.pop();
 roster.rows.push([2,email,'S','B','course-b','id']);
 c.saveManagedRecord_({kind:'form',id:'form:a',responseSheetId:answer.sheetId,sheetName:answer.name,courseId:'course-a'});
 put('回答 コピー',answer.rows);
 assert.equal(diagnose().samples[0].courseId,'course-a');
 run();
 assert.deepEqual(posts,['course-a']);
});
test('投稿IDが残っていれば送信シートの記録中断後も再投稿しない',()=>{
 const {run,posts,queue,answer,c}=setup();
 c.Classroom.Courses.Announcements.get=(courseId,id)=>({id,courseId,state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}});
 run();
 queue().rows[1][9]='送信確認待ち';answer.rows[1][2]='準備〇';
 run();
 assert.equal(queue().rows[1][9],'済');
 assert.equal(answer.rows[1][2],'済');
 assert.deepEqual(posts,['course-a']);
});
test('準備から復旧後に送信行を失っても再試行の印を使い回さない',()=>{
 const {c,answer,roster,email,queue,run,posts}=setup('rosterFixed');
 answer.getRange(2,3).setNote('先生のメモ');
 c.prepareSendData();
 roster.rows[1][1]=email;
 c.prepareSendData();
 assert.equal(answer.getRange(2,3).getNote(),'先生のメモ');
 queue().rows.pop();
 run();run();
 assert.equal(answer.rows[1][2],'要確認');
 assert.equal(posts.length,0);
});
test('名簿訂正後の旧準備×と、結果不明の旧状態を区別する',()=>{
 for(const status of ['準備×','準備〇','送信確認待ち','再送待ち','送信エラー']){
  const {answer,run,posts}=setup();
  answer.rows[1][2]=status;
  run();run();
  assert.equal(posts.length,status==='準備×'?1:0);
  assert.equal(answer.rows[1][2],status==='準備×'?'済':'要確認');
 }
});
test('登録済みのタブと同名でも別IDなら送信しない',()=>{
 const {answer,c,run,posts}=setup();
 c.saveManagedRecord_({kind:'form',id:'form:a',responseSheetId:answer.sheetId+10000,sheetName:answer.name,courseId:'course-a'});
 assert.throws(run,/登録|回答タブ/);
 assert.equal(posts.length,0);
});
test('日付列のない従来運用でも元回答の済を再投稿しない',()=>{
 const {answer,c,run,posts}=setup();
 answer.rows[0]=answer.rows[0].slice(0,4);answer.rows[1]=answer.rows[1].slice(0,4);
 c.prepareSendData();answer.rows[1][2]='済';
 run();
 assert.equal(posts.length,0);
});
test('準備時は連続した回答の状態をまとめて更新する',()=>{
 const {c,answer}=setup();
 answer.rows.push([...answer.rows[1]]);answer.rows[2][4]='2026-09-30';
 const writes=[];
 answer.beforeWrite=values=>writes.push(values.length);
 c.prepareSendData();
 assert.deepEqual(writes,[2]);
});

test('新規準備と状態復旧が逆順に並んでも更新範囲を誤らない',()=>{
 const {c,answer,queue}=setup();
 answer.rows.push([...answer.rows[1]]);answer.rows[2][4]='2026-09-30';
 answer.rows[1][3]='';
 c.prepareSendData();
 answer.rows[1][3]=0;
 queue().rows[1][9]='済';
 c.prepareSendData();
 assert.deepEqual(answer.rows.slice(1).map(row=>row[2]),['送信待ち','済']);
});
test('一括更新の直前にメールまたは済が変更された行を上書きしない',()=>{
 const {c,answer}=setup();
 answer.rows.push([...answer.rows[1]]);answer.rows[2][4]='2026-09-30';
 const append=c.appendRows_;
 c.appendRows_=(sheet,rows)=>{
  append(sheet,rows);
  if(sheet.getName()==='送信シート'){answer.rows[1][0]='other@example.org';answer.rows[2][2]='済';}
 };
 c.prepareSendData();
 assert.deepEqual(answer.rows.slice(1).map(row=>row[2]),['','済']);
});

test('採点を取り消した場合は再試行の印を残さない',()=>{
 const {answer,c}=setup('rosterFixed');
 c.prepareSendData();answer.rows[1][3]='';
 c.prepareSendData();
 assert.equal(answer.rows[1][2],'');
 assert.equal(answer.getRange(2,3).getNote(),'');
});
test('移行完了後の旧評価データは古い項目列の重複を診断・準備の対象外にする',()=>{
 const {put,c,diagnose,queue}=setup();
 put('評価データ',[['元SS_ID','元シート名','元行番号','メールアドレス','名前','処理状態','点数','点数'],[sourceId,'過去',2,'old@example.invalid','旧','準備〇',4,4]]);
 assert.equal(diagnose().status,'ok');
 c.prepareSendData();
 assert.equal(queue().rows.length,2);
});

test('列追加・移動後も同じ回答に採点し、評価を変換して一度だけ返却する',()=>{
 const {c,answer,ss,run,posts,queue}=setup();
 answer.getFormUrl=()=> 'form';
 c.FormApp={openById:()=>({getDestinationId:()=>ss.getId()}),openByUrl:()=>({getId:()=> 'form'})};
 c.saveManagedRecord_({id:'target',kind:'form',stage:'registered',formId:'form',responseSheetId:answer.getSheetId(),sheetName:answer.name,
  baseHeaders:['メール','授業の日付を入力してください'],input:{emailHeader:'メール',nameHeader:'名前',statusHeader:'状態',additionalColumns:[{header:'点数',choices:[]}]}});
 const save=(fields,create)=>c.saveSetupSections({fields:{fields},template:{messageTemplate:'結果：{score}　{comment}'}},
   c.getConfigRevision_(c.getConfig_()),{create,revision:c.fetchHeadersFromSources(true).columns.revision});
 const score=c.getConfig_().fields[0],comment={key:'comment',sourceHeader:'講評',type:'text'};
 save([score,comment],['講評']);
 c.scoringSetConfig({headerRow:1,startRow:2,nameCol:'B',displayCols:['C'],scoreCols:['D','','','',''],commentCol:'E',ruleOutputSlots:[]});
 save([comment,score],[]);
 const target={spreadsheetId:ss.getId(),sheetId:answer.getSheetId()};
 const result=saveLoaded(c,{target,rows:[{rowNumber:2,scores:[5,'','','',''],comment:'よい'}]});
 assert.equal(result.ok,true);
 const value=h=>answer.rows[1][answer.rows[0].indexOf(h)];
 assert.equal(value('点数'),5);assert.equal(value('講評'),'よい');
 run();run();
 assert.equal(posts.length,1);assert.equal(value('状態'),'済');
 const q=queue();assert.equal(q.rows[1][q.rows[0].indexOf('返信本文')],'結果：A　よい');
});

function uncertain(){
 const e=setup(),{c,answer,queue,posts}=e;
 answer.rows.push([...answer.rows[1]]);answer.rows[2][4]='2026-10-01';
 c.prepareSendData();
 const api=c.Classroom.Courses.Announcements,create=api.create;
 api.create=()=>{throw Error('response lost')};
 c.sendMessagesUnlocked_();api.create=create;
 const list=()=>c.getFormConsoleData({overview:true}).recovery;
 const decide=(item,action)=>c.recoverReturn({action,row:item.row,revision:item.revision});
 return {...e,api,list,decide};
}
test('投稿IDがないときは本人が判断し、1件だけ再送する。古い画面の再実行は拒否',()=>{
 const {c,list,decide,posts,answer,queue,api}=uncertain();
 api.get=api.list=()=>assert.fail('IDのない投稿は検索しない');
 const [a,b]=list().items;
 assert.equal(a.kind,'unknown');assert.equal(a.body,'評価：B+');
 assert.equal(list().items.length,2);
 decide(a,'sent');
 assert.equal(posts.length,0);assert.equal(answer.rows[1][2],'済');
 assert.throws(()=>decide(a,'resend'),/更新|変更/);
 assert.equal(queue().rows[2][9],'送信確認待ち');
 decide(b,'resend');
 assert.equal(posts.length,1);assert.equal(answer.rows[2][2],'済');
 assert.throws(()=>decide(b,'resend'),/更新|変更/);
 c.sendMessagesUnlocked_();assert.equal(posts.length,1);
 assert.equal(list().items.length,0);assert.equal(list().history.length,2);
});
test('再送の結果が再び不明なら同じ確認操作で二重投稿しない',()=>{
 const {list,decide,api}=uncertain();let n=0;
 const item=list().items[0];
 api.create=()=>{n++;throw Error('timeout')};
 decide(item,'resend');
 assert.throws(()=>decide(item,'resend'),/更新|変更/);
 assert.equal(n,1);assert.equal(list().items[0].kind,'unknown');
});
test('本文変更・宛先変更・権限不一致・他の未送信行を巻き込まない',()=>{
 const {list,decide,posts,queue,c,roster}=uncertain();
 const [a,b]=list().items;
 queue().rows[1][queue().rows[0].indexOf('返信本文')]='別の本文';
 assert.throws(()=>decide(a,'resend'),/変更|更新/);
 roster.rows[1][5]='new-id';
 decide(b,'resend');assert.equal(posts.length,0);
 c.Session.getActiveUser=()=>({getEmail:()=>''});
 assert.throws(()=>decide(b,'sent'),/本人/);
});
test('保存中断で残ったIDのみ照合する。API失敗時は保留、次回修復し以後は再照合しない',()=>{
 const {c,posts,answer,queue}=setup();
 c.prepareSendData();const registry=c.managedSheet_(true);
 registry.beforeWrite=()=>{throw Error('lost')};
 c.sendMessagesUnlocked_();registry.beforeWrite=null;
 const api=c.Classroom.Courses.Announcements;let n=0;
 api.get=(course,id)=>{
  n++;assert.equal(course,'course-a');assert.equal(id,'post-1');
  if(n===1)throw Error('timeout');
  return {id,courseId:course,state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}};
 };
 c.sendMessagesUnlocked_();assert.equal(n,1);assert.equal(queue().rows[1][9],'送信確認待ち');
 c.sendMessagesUnlocked_();c.sendMessagesUnlocked_();
 assert.equal(n,2);assert.equal(queue().rows[1][9],'済');assert.equal(answer.rows[1][2],'済');
 assert.equal(posts.length,1);assert.equal(c.getManagedRecords_()[0].postId,'post-1');
});
test('同じ元回答に複数の投稿IDがある場合は停止して運用本人だけに一度通知する',()=>{
 const {c,posts,run,queue}=setup();run();
 const r=c.getManagedRecords_()[0];
 c.saveManagedRecord_({...r,id:'announcement:course-a:other',postId:'other'});
 const sent=[];c.GmailApp.sendEmail=(...args)=>sent.push(args);
 c.sendMessagesUnlocked_(null,true);c.sendMessagesUnlocked_(null,true);
 assert.equal(sent.length,1);assert.equal(sent[0][0],'owner@example.org');
 assert.doesNotMatch(sent[0][2],/test@example|評価：/);
 assert.equal(posts.length,1);assert.equal(queue().rows[1][9],'済');
 assert.equal(c.getFormConsoleData({overview:true}).recovery.items[0].kind,'conflict');
});
test('確認中に元回答が変われば済にせず、本人以外には本文を返さない',()=>{
 const {c,list,decide,answer,queue}=uncertain();
 const item=list().items[0];
 answer.rows[1][0]='other@example.org';
 assert.throws(()=>decide(item,'sent'),/元回答|確認/);
 assert.equal(queue().rows[1][9],'送信確認待ち');
 c.Session.getActiveUser=()=>({getEmail:()=>''});
 assert.throws(list,/本人/);
});
test('対応表が任意の1クラスでも対象の1行だけ再送できる',()=>{
 const {map,posts,list,decide}=uncertain();
 map.rows.pop();
 decide(list().items[0],'resend');
 assert.equal(posts.length,1);
});
test('台帳にIDが残っていてもGETに失敗したら準備・集計で済にしない',()=>{
 const {c,answer,run,queue,posts}=setup();run();
 queue().rows[1][9]='送信確認待ち';answer.rows[1][2]='送信待ち';
 c.Classroom.Courses.Announcements.get=()=>{throw Error('offline')};
 run();
 assert.equal(answer.rows[1][2],'要確認');
 assert.equal(c.getFormConsoleData({overview:true}).overview.returned,0);
 assert.equal(posts.length,1);
});
test('状態だけ未に戻しても不明・記録中断の行を再投稿しない',()=>{
 const {c,posts,queue,list}=uncertain();
 queue().rows[1][9]='未';c.sendMessagesUnlocked_();
 assert.equal(posts.length,0);assert.equal(list().items[0].kind,'unknown');
 const e=setup();e.c.prepareSendData();
 const registry=e.c.managedSheet_(true);registry.beforeWrite=()=>{throw Error('lost')};
 e.c.sendMessagesUnlocked_();registry.beforeWrite=null;e.queue().rows[1][9]='未';
 e.run();assert.equal(e.posts.length,1);
});
test('メモだけに同一投稿IDが残った2行は両方停止する',()=>{
 const {c,queue,list,api}=uncertain();
 for(const n of [2,3]){
   const cell=queue().getRange(n,10);
   cell.setNote(cell.getNote().replace('"postId":""','"postId":"same"'));
 }
 let calls=0;api.get=()=>{calls++};
 c.sendMessagesUnlocked_();
 assert.equal(calls,0);assert.ok(list().items.every(x=>x.kind==='conflict'));
});
test('投稿IDがあってもAPIが利用できない間は、本人が投稿を確認して記録だけ修正できる',()=>{
 const {run,answer,queue,posts,c}=setup();run();
 queue().rows[1][9]='送信確認待ち';answer.rows[1][2]='送信待ち';
 const item=c.getFormConsoleData({overview:true}).recovery.items[0];
 const choice={row:item.row,revision:item.revision};
 assert.throws(()=>c.recoverReturn({...choice,action:'resend'}),/変更|更新/);
 c.recoverReturn({...choice,action:'sent'});
 assert.equal(posts.length,1);assert.equal(answer.rows[1][2],'済');
});

const snapshot=({c,ss})=>c.returnSnapshot_(c.getConfig_(),c.getManagedRecords_(),ss);
test('メールと管理で重複送信行をまとめ、元回答なしはキー別、空キーは行別に数える',()=>{
 const e=setup(),{c,answer,map}=e;
 c.prepareSendData();
 map.rows[1][3]='https://secret.invalid/ 架空生徒';
 const rows=e.queue().rows;
 rows[1][9]='送信確認待ち'; answer.rows[1][2]='済';
 for(const n of [3,3,'','']){const row=rows[1].slice();row[2]=n;rows.push(row);}
 const s=snapshot(e),msg=c.reminderMessage_(s,[],true);
 assert.deepEqual([s.overview.ungraded,s.overview.review,s.overview.orphan],[0,1,3]);
 assert.match(msg.body,/Classroomで確認/);
 assert.doesNotMatch(msg.subject+msg.body,/example.org|架空生徒|https?:|www\.|<a\b|<button\b|返信サンプル/);
 assert.doesNotMatch(c.reminderMessage_(s,[],false).body,/→|Classroom/);
 rows.push(rows[1].slice());
 assert.equal(snapshot(e).overview.review,1);
 assert.equal(c.getFormConsoleData({overview:true}).overview.orphan,3);
});
test('準備失敗の原因を記録し復旧後は除去、停止中と解消済みは区別する',()=>{
 const e=setup('rosterFixed'),{c,answer,roster,email}=e;
 c.prepareSendData();
 assert.match(c.reminderMessage_(snapshot(e),[],true).body,/名簿/);
 roster.rows[1][1]=email;c.prepareSendData();
 assert.equal(answer.getRange(2,3).getNote(),'');
 assert.doesNotMatch(c.reminderMessage_(snapshot(e),[],true).body,/操作不要/);
 c.sendMessagesUnlocked_();
 const s=snapshot(e);
 assert.equal(c.reminderMessage_(s,[],true),null);
 const runs=[{kind:'delivery',status:'error',message:'秘密'}];
 assert.equal(c.reminderMessage_(s,runs,true).subject,'【Turret】運用の確認が必要です');
 assert.equal(c.reminderMessage_(s,[{kind:'delivery',status:'success'},...runs],true),null);
 answer.getRange=()=>{throw Error('読取エラー');};assert.throws(()=>snapshot(e),/読取エラー/);
});

function daily(){
 const e=setup(),{c,answer,props,triggers}=e;
 e.useActualAutomation();answer.rows[1][3]='';c.assertAdminReadyForAutomation_=()=>{};
 let day='2026-12-22';
 c.Utilities.formatDate=()=>day;
 const config=c.getConfig_();
 const recipients=list=>{config.reminderTo=list;props.set('APP_CONFIG',JSON.stringify(config));};
 recipients([' Teacher@example.invalid ','teacher@example.invalid']);
 c.ScriptApp.newTrigger=handler=>({
   timeBased(){return this;},atHour(){return this;},everyDays(){return this;},inTimezone(){return this;},
   create(){const uid=c.Utilities.getUuid(),t={getUniqueId:()=>uid,getEventType:()=>'CLOCK',getHandlerFunction:()=>handler};triggers.push(t);return t;}
 });
 const start=()=>c.configureAutomation({...c.getAutomationSchedule_(),reminderEnabled:true},c.getAutomationState().revision,false,c.getConfigRevision_(c.getConfig_()));
 const fire=()=>c.managedAutomationReminder_({triggerUid:triggers[2].getUniqueId()});
 const mail=[]; c.GmailApp.sendEmail=(...args)=>mail.push(args);
 return {...e,mail,start,fire,recipients,tomorrow:()=>{day='2026-12-23';},health:()=>c.buildAdminHealth_({},false)};
}
test('定時メールは当日1回、宛先や運用先の変更と停止で保留',()=>{
 const {c,start,fire,mail,recipients,tomorrow,props,health,triggers}=daily();
 start();c.remindUngradedAndErrors();c.managedAutomationReminder_({triggerUid:'old'});assert.equal(mail.length,0);
 fire();fire();assert.equal(mail.length,1);assert.equal(mail[0].length,3);assert.equal(mail[0][0],'teacher@example.invalid');
 tomorrow();recipients(['next@example.invalid']);fire();assert.equal(mail.length,1);assert.equal(health().status,'attention');
 start();assert.equal(health().status,'ok');
 const record=JSON.parse(props.get('APP_AUTOMATION_STATE'));record.reminderSpreadsheetId='';props.set('APP_AUTOMATION_STATE',JSON.stringify(record));
 fire();assert.equal(mail.length,1);assert.equal(health().status,'attention');
 start();const triggerUid=triggers[2].getUniqueId();c.stopAutomation(c.getAutomationState().revision,false);
 c.managedAutomationReminder_({triggerUid});assert.equal(mail.length,1);
});
test('通知の結果不明は同日再送せず、翌日の対象なしで正常に復帰し、欠損は検出',()=>{
 const {c,start,fire,tomorrow,answer,triggers,health}=daily();let attempts=0;
 c.GmailApp.sendEmail=()=>{attempts++;throw Error('通信障害');};
 start();fire();fire();assert.equal(attempts,1);assert.equal(health().status,'attention');
 assert.equal(health().lastRuns[0].status,'uncertain');
 tomorrow();answer.rows[1][2]='済';fire();assert.equal(health().status,'ok');
 assert.equal(health().lastRuns[0].status,'empty');triggers.pop();assert.equal(health().status,'attention');
});
test('通知の集計失敗は送信せず、失敗を記録する',()=>{
 const e=daily();e.start();e.answer.getRange=()=>{throw Error('取得不能');};
 assert.throws(e.fire,/取得不能/);assert.equal(e.mail.length,0);assert.equal(e.health().status,'attention');
});

test('旧世代で確認情報がない場合は通知だけ保留し、設定JSONで配信先を切り替えない',()=>{
 const e=daily(),{c,props,health}=e;
 const state=e.start(),record=JSON.parse(props.get('APP_AUTOMATION_STATE'));
 delete record.confirmedReminderTo;props.set('APP_AUTOMATION_STATE',JSON.stringify(record));
 e.fire();assert.equal(e.mail.length,0);assert.equal(health().status,'attention');
 assert.equal(c.getAutomationState().triggers.filter(t=>t.kind!=='reminder'&&t.active).length,2);
 const json=c.nextOperationResult_({}).settingsProfile.json,profile=JSON.parse(json);
 assert.deepEqual(profile.config.reminderTo,[]);assert.equal(profile.schedule.reminderEnabled,false);
 assert.throws(()=>c.applySettingsProfile(json,c.getConfigRevision_(c.getConfig_())),/停止/);
 assert.equal(state.enabled,true);
});

test('宛先を一度変更したら元に戻しても開始・変更まで未確認、準備と返却は継続',()=>{
 const {c,start,fire,mail,health,triggers}=daily();start();
 const save=to=>c.saveSetupSection('sources',{reminderTo:to},c.getConfigRevision_(c.getConfig_()));
 save(['new@example.invalid']);save(['teacher@example.invalid']);
 fire();assert.equal(mail.length,0);assert.equal(health().status,'attention');
 const calls=[];c.prepareSendDataUnlocked_=()=>calls.push('prepare');c.sendMessagesUnlocked_=()=>calls.push('send');
 c.managedAutomationImport_({triggerUid:triggers[0].getUniqueId()});c.managedAutomationDelivery_({triggerUid:triggers[1].getUniqueId()});
 assert.deepEqual(calls,['prepare','send']);
 start();fire();assert.equal(mail.length,1);
});
test('通知の未実行と送信試行直後の中断を管理で検出し、次回正常終了で復帰',()=>{
 const {c,start,fire,props,health,answer,tomorrow}=daily();start();
 const state=JSON.parse(props.get('APP_AUTOMATION_STATE'));state.reminderStartedAt='2025-01-01T00:00:00Z';props.set('APP_AUTOMATION_STATE',JSON.stringify(state));
 assert.match(c.getAutomationState().reminderWarning,/未実行/);assert.equal(health().status,'attention');
 props.set('TURRET_REMINDER_'+sourceId,JSON.stringify({date:'2026-12-22',status:'uncertain',count:1}));
 assert.match(c.getAutomationState().reminderWarning,/結果不明/);
 tomorrow();answer.rows[1][2]='済';fire();assert.equal(health().status,'ok');
});
test('送信待ちの自動返却が失敗したままなら操作不要と表示しない',()=>{
 const e=setup();e.c.prepareSendData();
 const s=snapshot(e);s.deliveryActive=true;
 assert.match(e.c.reminderMessage_(s,[],true).body,/操作不要/);
 assert.doesNotMatch(e.c.reminderMessage_(s,[{kind:'delivery',status:'error'}],true).body,/操作不要/);
});

test('内部設定が破損しバックアップの宛先を読んだ日は自動通知を保留',()=>{
 const {start,fire,props,mail,health}=daily();start();
 props.set('APP_CONFIG_STORAGE','properties-v1');
 props.set('APP_CONFIG_BACKUP',props.get('APP_CONFIG'));props.set('APP_CONFIG','{broken');
 fire();assert.equal(mail.length,0);assert.equal(health().status,'attention');
});

test('内部設定の保存失敗からの復旧が未完了なら自動通知を保留',()=>{
 const {start,fire,props,mail}=daily();start();
 props.set('APP_CONFIG_SAVE_ERROR','復元失敗');
 assert.throws(fire,/復旧が未完了/);assert.equal(mail.length,0);
});
