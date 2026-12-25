import {assertRecovery} from './helpers/assert-recovery.mjs';
import {saveLoaded} from './helpers/scoring-environment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment,validConfig,AdminSheet,sourceId} from './helpers/admin-environment.mjs';

function setup(scenario) {
 const config=validConfig();
 const {c,ss,sheets,useActualAutomation,triggers,props,userProps}=adminEnvironment({config});
 userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:'ja',theme:'light'}));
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
 const roster=put('Students',[['No','Email address','Student number (optional)','Name','Class name','Course ID','studentId','Exclude (1)'],[1,scenario==='rosterFixed'?'other@example.org':email,'','S','A','course-a','id','']]);
 const map=put('Response mapping',[['Source spreadsheet ID','Source spreadsheet','Source sheet','Class name','courseId','Notes'],[sourceId,'運用','回答 1','A','course-a','']]);
 const answer=put('回答 1',[['メール','名前','状態','点数','授業の日付を入力してください','管理'],[email,'S','',4,'2026-09-29','']]);

 const diagnose=()=>c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()));
 const queue=()=>sheets.get('Feedback posts');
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
 assert.equal(answer.rows[1][2],'Posted');
 assert.equal(posts.length,1);
 assert.equal(c.returnHistory_()[0].action,'回答表示を修復');
 assert.equal(c.returnHistory_()[0].row,2);
});
test('送信行消失は要確認のまま維持し、再生成しない',()=>{
 const {c,run,queue,posts,answer,diagnose}=setup();
 c.prepareSendData();
 queue().rows.pop();
 run();run();
 assert.equal(answer.rows[1][2],'Needs review');
 assert.equal(posts.length,0);
 assert.equal(c.getFormConsoleData({overview:true}).overview.review,1);
 assert.equal(diagnose().status,'error');
});
test('準備段階の宛先不備だけは修復後に自動復帰する',()=>{
 const {run,answer,roster,email,posts}=setup('rosterFixed');
 run();run();
 assert.equal(answer.rows[1][2],'Needs review');
 roster.rows[1][1]=email;
 run();run();
 assert.equal(answer.rows[1][2],'Posted');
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
 put('Errors',[['Timestamp','Sheet name','Row number','Email address','Posting status','Error type','Error message'],['old','回答 1',2,'','済','FORM_UPDATE_ERROR','old']]);
 assert.notEqual(c.getAdminConsoleDataUnlocked_().health.status,'attention');
});

test('同一ブックは外部接続せず、登録IDで接頭辞の違うタブの宛先を特定する',()=>{
 const {c,answer,map,roster,email,diagnose,run,posts,put,ss}=setup();
 c.SpreadsheetApp.openById=()=>{throw Error('外部接続は禁止');};
 answer.name='振り返りA';
 const lookup=ss.getSheetByName;ss.getSheetByName=name=>name===answer.name?answer:lookup.call(ss,name);
 map.rows.pop();
 roster.rows.push([2,email,'','S','B','course-b','id','']);
 c.saveManagedRecord_({kind:'form',id:'form:a',responseSheetId:answer.sheetId,sheetName:answer.name,courseId:'course-a'});
 put('回答 コピー',answer.rows);
 assert.equal(diagnose().samples[0].courseId,'course-a');
 run();
 assert.deepEqual(posts,['course-a']);
});
test('投稿IDが残っていれば送信シートの記録中断後も再投稿しない',()=>{
 const {run,posts,queue,answer,c}=setup();
 c.Classroom.Courses.Announcements.get=(courseId,id)=>({id,courseId,text:'To S (private message)\n\n評価：B+',state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}});
 run();
 queue().rows[1][9]='送信確認待ち';answer.rows[1][2]='準備〇';
 run();
 assert.equal(queue().rows[1][9],'Posted');
 assert.equal(answer.rows[1][2],'Posted');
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
 assert.equal(answer.rows[1][2],'Needs review');
 assert.equal(posts.length,0);
});
test('名簿訂正後の旧準備×と、結果不明の旧状態を区別する',()=>{
 for(const status of ['準備×','準備〇','送信確認待ち','再送待ち','送信エラー']){
  const {answer,run,posts}=setup();
  answer.rows[1][2]=status;
  run();run();
  assert.equal(posts.length,status==='準備×'?1:0);
  assert.equal(answer.rows[1][2],status==='準備×'?'Posted':'Needs review');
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
 assert.deepEqual(answer.rows.slice(1).map(row=>row[2]),['Ready to post','Posted']);
});
test('一括更新の直前にメールまたは済が変更された行を上書きしない',()=>{
 const {c,answer}=setup();
 answer.rows.push([...answer.rows[1]]);answer.rows[2][4]='2026-09-30';
 const append=c.appendRows_;
 c.appendRows_=(sheet,rows)=>{
  append(sheet,rows);
  if(sheet.getName()==='Feedback posts'){answer.rows[1][0]='other@example.org';answer.rows[2][2]='済';}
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
 put('Grade data',[['Source spreadsheet ID','Source sheet','Source row','Email address','Name','Processing status','点数','点数'],[sourceId,'過去',2,'old@example.invalid','旧','準備〇',4,4]]);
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
 assert.equal(posts.length,1);assert.equal(value('状態'),'Posted');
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
 assert.equal(posts.length,0);assert.equal(answer.rows[1][2],'Posted');
 assert.throws(()=>decide(a,'resend'),/更新|変更/);
 assert.equal(queue().rows[2][9],'Posting unconfirmed');
 decide(b,'resend');
 assert.equal(posts.length,1);assert.equal(answer.rows[2][2],'Posted');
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
 roster.rows[1][6]='new-id';
 decide(b,'resend');assert.equal(posts.length,0);
 c.Session.getActiveUser=()=>({getEmail:()=>''});
 assert.throws(()=>decide(b,'sent'),/本人/);
});
test('保存中断で残ったIDのみ照合する。API失敗時は保留、次回修復し以後は再照合しない',()=>{
 const {c,posts,answer,queue}=setup();
 c.prepareSendData();const registry=c.managedSheet_(true);
 registry.beforeWrite=values=>{if(values[0][0]==='announcement')throw Error('lost');};
 c.sendMessagesUnlocked_();registry.beforeWrite=null;
 const api=c.Classroom.Courses.Announcements;let n=0;
 api.get=(course,id)=>{
  n++;assert.equal(course,'course-a');assert.equal(id,'post-1');
  if(n===1)throw Error('timeout');
  return {id,courseId:course,text:'To S (private message)\n\n評価：B+',state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}};
 };
 c.sendMessagesUnlocked_();assert.equal(n,1);assert.equal(queue().rows[1][9],'Posting unconfirmed');
 c.sendMessagesUnlocked_();c.sendMessagesUnlocked_();
 assert.equal(n,2);assert.equal(queue().rows[1][9],'Posted');assert.equal(answer.rows[1][2],'Posted');
 assert.equal(posts.length,1);assert.equal(c.getManagedRecords_().find(r=>r.kind==='announcement').postId,'post-1');
});
test('同じ元回答に複数の投稿IDがある場合は停止して運用本人だけに一度通知する',()=>{
 const {c,posts,run,queue}=setup();run();
 const r=c.getManagedRecords_().find(item=>item.kind==='announcement');
 c.saveManagedRecord_({...r,id:'announcement:course-a:other',postId:'other'});
 const sent=[];c.GmailApp.sendEmail=(...args)=>sent.push(args);
 c.sendMessagesUnlocked_(null,true);c.sendMessagesUnlocked_(null,true);
 assert.equal(sent.length,1);assert.equal(sent[0][0],'owner@example.org');
 assert.doesNotMatch(sent[0][2],/test@example|評価：/);
 assert.equal(posts.length,1);assert.equal(queue().rows[1][9],'Posted');
 assert.equal(c.getFormConsoleData({overview:true}).recovery.items[0].kind,'conflict');
});
test('確認中に元回答が変われば済にせず、本人以外には本文を返さない',()=>{
 const {c,list,decide,answer,queue}=uncertain();
 const item=list().items[0];
 answer.rows[1][0]='other@example.org';
 assert.throws(()=>decide(item,'sent'),/元回答|確認/);
 assert.equal(queue().rows[1][9],'Posting unconfirmed');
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
 assert.equal(answer.rows[1][2],'Needs review');
 assert.equal(c.getFormConsoleData({overview:true}).overview.returned,0);
 assert.equal(posts.length,1);
});
test('状態だけ未に戻しても不明・記録中断の行を再投稿しない',()=>{
 const {c,posts,queue,list}=uncertain();
 queue().rows[1][9]='未';c.sendMessagesUnlocked_();
 assert.equal(posts.length,0);assert.equal(list().items[0].kind,'unknown');
 const e=setup();e.c.prepareSendData();
 const registry=e.c.managedSheet_(true);registry.beforeWrite=values=>{if(values[0][0]==='announcement')throw Error('lost');};
 e.c.sendMessagesUnlocked_();registry.beforeWrite=null;e.queue().rows[1][9]='Not posted';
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
 assert.equal(posts.length,1);assert.equal(answer.rows[1][2],'Posted');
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
   timeBased(){return this;},after(ms){assert.ok(ms>=60000);return this;},atHour(){return this;},everyDays(){return this;},inTimezone(){return this;},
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
 tomorrow();answer.rows[1][2]='Posted';fire();assert.equal(health().status,'ok');
 assert.equal(health().lastRuns[0].status,'empty');triggers.pop();assert.equal(health().status,'attention');
});
test('通知の集計失敗は送信せず、失敗を記録する',()=>{
 const e=daily();e.start();e.answer.getRange=()=>{throw Error('取得不能');};
 assertRecovery(e.c,e.fire,/取得不能/,'DAILY_CHECK');assert.equal(e.mail.length,0);assert.equal(e.health().status,'attention');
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
 tomorrow();answer.rows[1][2]='Posted';fire();assert.equal(health().status,'ok');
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

for(const admin of [false,true])for(const reason of ['SEND_RESULT_UNKNOWN','SEND_RECORD_ERROR'])
test('未確定行のクリアを拒否し、解消後は先生のメモと旧ログを残して再利用 '+admin+' '+reason,()=>{
 const {c,queue,answer,list,decide,posts}=uncertain(),s=queue(),cell=s.getRange(2,10);
 cell.setNote('先生のメモ\n'+cell.getNote());s.getRange(2,3).setNote('別列');
 c.SpreadsheetApp.getUi=()=>({alert:()=>1,ButtonSet:{OK_CANCEL:1},Button:{OK:1}});
 const clear=()=>admin?c.runAdminAction('clearSend',{confirmed:true,revision:c.adminActionRevision_('clearSend',c.getConfig_())},c.getConfigRevision_(c.getConfig_())):c.clearSendSheet();
 assert.throws(clear,/2、3行目.*確認/);assert.match(cell.getNote(),/Turret:feedback /);
 const log=c.getAppSpreadsheet_().getSheetByName('Errors');
 log.rows[1][5]=reason;
 const original=structuredClone(log.rows);
 for(const item of list().items)decide(item,'sent');
 clear();assert.deepEqual(structuredClone(log.rows),original);assert.equal(cell.getNote(),'先生のメモ');assert.equal(s.getRange(2,3).getNote(),'別列');
 answer.rows.push([...answer.rows[1]]);answer.rows[3][2]='';answer.rows[3][4]='2026-10-02';
 c.prepareSendData();s.rows[1][9]='Not posted';assert.equal(list().items.length,0);
 c.sendMessagesUnlocked_();assert.equal(posts.length,1);
});
test('同じ行と宛先の旧エラーだけで別の回答に投稿IDを紐づけない',()=>{
 const {c,email,queue,answer,put,posts}=setup();c.prepareSendData();
 queue().rows[1][9]='送信確認待ち';
 put('Errors',[['Timestamp','Sheet name','Row number','Email address','Posting status','Error type','Error message'],['old','Feedback posts',2,email,'送信確認待ち','SEND_RECORD_ERROR','投稿ID: old']]);
 c.Classroom.Courses.Announcements.get=(courseId,id)=>({courseId,id,state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}});
 c.sendMessagesUnlocked_();assert.notEqual(answer.rows[1][2],'Posted');assert.equal(posts.length,0);
});

function interruptReturn(change,scheduled=false){
 const e=setup(),{c,answer,queue}=e;
 answer.rows.push([...answer.rows[1]]);answer.rows[2][4]='2026-10-01';
 c.prepareSendData();const api=c.Classroom.Courses.Announcements,create=api.create;
 api.create=(...args)=>{const result=create(...args);if(e.posts.length===1)change(e);return result;};
 c.sendMessagesUnlocked_(null,scheduled);return e;
}
for(const [label,change] of [
 ['状態',e=>e.queue().rows[2][9]='済'],['本文',e=>e.queue().rows[2][11]='別本文'],
 ['宛先',e=>e.queue().rows[2][8]='別ID'],['元回答',e=>e.answer.rows[2][4]='2027-01-01'],
 ['クラス',e=>e.map.rows[1][4]='別クラス'],['元タブ',e=>e.answer.name='改名']
])test('一括・定時で先行投稿中に変更された2件目を送信しない '+label,()=>{
 for(const auto of [false,true])assert.equal(interruptReturn(change,auto).posts.length,1);
});
test('投稿中に送信行が入れ替わっても別の回答を済にせず投稿IDを保持する',()=>{
 const e=interruptReturn(({queue})=>{const rows=queue().rows;[rows[1],rows[2]]=[rows[2],rows[1]];});
 assert.equal(e.posts.length,1);assert.equal(e.queue().rows[1][9],'');assert.notEqual(e.answer.rows[2][2],'済');
 assert.equal(e.c.getManagedRecords_().find(x=>x.postId==='post-1').sourceKey,e.c.makeResponseKey_(sourceId,'回答 1',2));
});
test('投稿直後に同一生徒の元回答が移動した場合は済にしない',()=>{
 const e=interruptReturn(({answer})=>{const rows=answer.rows;[rows[1],rows[2]]=[rows[2],rows[1]];});
 assert.notEqual(e.answer.rows[1][2],'Posted');assert.notEqual(e.queue().rows[1][9],'Posted');
});
test('投稿前の試行を記録し、チェックポイントで中断後に状態を戻しても再送しない',()=>{
 const {c,queue,posts}=setup();c.prepareSendData();
 const flush=c.SpreadsheetApp.flush;c.SpreadsheetApp.flush=()=>{throw Error('中断');};
 assert.throws(()=>c.sendMessagesUnlocked_(),/中断/);c.SpreadsheetApp.flush=flush;
 assert.ok(c.returnEvidence_(queue().getRange(2,10).getNote()).attempt);
 queue().rows[1][9]='Not posted';c.sendMessagesUnlocked_();assert.equal(posts.length,0);
});
test('前後空白だけの回答見出しを許可し、重複なら列名を記録して準備しない',()=>{
 for(const dup of [false,true]){
  const {c,queue,answer,ss,posts}=setup();answer.rows[0][2]=' 状態 ';
  if(dup)answer.rows[0].push('状態');
  c.prepareSendData();c.sendMessagesUnlocked_();assert.equal(posts.length,dup?0:1);
  if(dup)assert.match(JSON.stringify(ss.getSheetByName('Errors').rows),/Duplicate headers.*状態/);
 }
});

for(const mismatch of [{courseId:'other'},{id:'other'},{state:'DRAFT'},{individualStudentsOptions:{studentIds:['wrong']}}])test('照合の矛盾を更新後も保持し個別操作を拒否 '+JSON.stringify(mismatch),()=>{
 const {run,c,queue,answer}=setup();run();queue().rows[1][9]='送信確認待ち';answer.rows[1][2]='送信待ち';
 const api=c.Classroom.Courses.Announcements;api.list=()=>assert.fail('一覧取得禁止');
 api.get=(courseId,id)=>({courseId,id,state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']},...mismatch});
 const result=c.recoverReturn({action:'check'});
 const item=c.getFormConsoleData({overview:true}).recovery.items[0];
 assert.equal(item.kind,'conflict');assert.equal(result.status,'pending');
 for(const action of ['sent','resend'])assert.throws(()=>c.recoverReturn({action,row:item.row,revision:item.revision}),/変更|更新/);
});
test('投稿IDがない成功応答を保留し再投稿しない',()=>{
 const {c,run,queue}=setup();let n=0;c.Classroom.Courses.Announcements.create=()=>{n++;return {};};
 run();run();assert.equal(n,1);assert.equal(queue().rows[1][9],'Posting unconfirmed');
 assert.equal(c.getFormConsoleData({overview:true}).recovery.items[0].kind,'unknown');
});
test('再送結果を完了・不明・拒否に分ける',()=>{
 for(const [error,status] of [[null,'success'],['timeout','pending'],['HTTP 403','error']]){
  const {api,decide,list}=uncertain();if(error)api.create=()=>{throw Error(error);};
  assert.equal(decide(list().items[0],'resend').status,status);
 }
});

function deliveryWindow(){
 const e=daily(),{c,start,answer,triggers,props}=e;
 for(let i=1;i<=4;i++)answer.rows.push([...answer.rows[1]]);
 answer.rows.slice(1).forEach((r,i)=>{r[3]=4;r[4]='2026-10-0'+(i+1);});
 let now=Date.now();
 c.Date=class extends Date {constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
 start();const execute=t=>c[t.getHandlerFunction()]({triggerUid:t.getUniqueId()});
 execute(triggers[0]);
 const create=c.Classroom.Courses.Announcements.create;
 c.Classroom.Courses.Announcements.create=(...args)=>{const result=create(...args);if(e.posts.length===2)now+=271000;return result;};
 return {...e,execute,deliver:()=>execute(triggers[1]),resume:()=>triggers.find(t=>t.getHandlerFunction()==='managedAutomationResume_'),history:()=>c.getAutomationState().lastRuns,advance:n=>now+=n};
}
test('270秒を跨いだ2件を記録し、残り3件だけを当日再開する',()=>{
 const e=deliveryWindow();e.deliver();assert.equal(e.posts.length,2);
 const first=e.history()[0];assert.equal(first.status,'continuing');assert.equal(first.remaining,3);
 const t=e.resume();e.deliver();assert.equal(e.posts.length,2);e.execute(t);e.execute(t);
 assert.equal(e.posts.length,5);assert.equal(e.history()[0].remaining,0);
 assert.ok(e.answer.rows.slice(1).every(r=>r[2]==='Posted'));
});
for(const reason of ['停止','変更','翌日','入替'])test('続行前の状態変化で古い再開を無効化 '+reason,()=>{
 const e=deliveryWindow();e.deliver();const t=e.resume();assert.ok(t);
 if(reason==='停止')e.c.stopAutomation(e.c.getAutomationState().revision,false);
 if(reason==='変更')e.start();if(reason==='翌日')e.tomorrow();
 if(reason==='入替')e.queue().rows[3][11]='他の本文';
 e.execute(t);assert.equal(e.posts.length,2);
});
test('再開予約失敗時は残数と停止理由を保持',()=>{
 const e=deliveryWindow();e.c.ScriptApp.newTrigger=()=>{throw Error('limit');};e.deliver();
 assert.equal(e.history()[0].remaining,3);assert.match(e.history()[0].message,/予約.*失敗/);
});
for(const i of [0,1,2])test('日次ロック競合は共通履歴を上書きせず当日1回だけ再試行 '+i,()=>{
 const e=deliveryWindow(),{c,props,triggers}=e,lock=c.LockService.getScriptLock,history=props.get('APP_AUTOMATION_RUNS');
 c.LockService.getScriptLock=()=>({tryLock:ms=>{assert.equal(ms,10000);return false;}});
 e.execute(triggers[i]);e.execute(triggers[i]);c.LockService.getScriptLock=lock;
 assert.equal(props.get('APP_AUTOMATION_RUNS'),history);assert.equal(e.history()[0].status,'missed');
 assert.equal(triggers.length,4);const t=e.resume();e.execute(t);assert.notEqual(e.history()[0].status,'missed');
});
test('手動は期限直前で止めて残数を表示し予約しない',()=>{
 const e=deliveryWindow();assert.match(e.c.sendMessagesUnlocked_(),/未着手.*3件/);assert.equal(e.posts.length,2);assert.equal(e.resume(),undefined);
});
test('長い制限待ちに入る直前に期限を確認',()=>{
 const e=deliveryWindow();let attempts=0;
 e.c.Classroom.Courses.Announcements.create=()=>{attempts++;e.advance(269900);throw Error('HTTP 429');};
 e.deliver();assert.equal(attempts,1);assert.equal(e.resume(),undefined);assert.match(e.history()[0].message,/進捗|制限/);
});
test('先に返却が起動した日は準備の未実行を表示する',()=>{
 const e=deliveryWindow();e.props.delete('APP_AUTOMATION_RUNS');e.deliver();
 assert.match(e.history()[0].message,/準備.*未実行/);
});

test('ロック例外でも5分タイマーと別の未実行記録を残す',()=>{
 const e=deliveryWindow(),before=e.props.get('APP_AUTOMATION_RUNS');
 const lock=e.c.LockService.getScriptLock;
 e.c.LockService.getScriptLock=()=>({tryLock:()=>{throw Error('busy');}});
 e.deliver();e.c.LockService.getScriptLock=lock;
 assert.equal(e.props.get('APP_AUTOMATION_RUNS'),before);
 e.c.recordAutomationRun_('import','success',new e.c.Date().toISOString());
 assert.equal(e.history()[0].status,'missed');assert.equal(e.history()[1].kind,'import');
});
test('同日3回の続行後は未着手を残して停止する',()=>{
 const e=deliveryWindow(),api=e.c.Classroom.Courses.Announcements,create=api.create;
 api.create=(...args)=>{const result=create(...args);e.advance(271000);return result;};
 e.deliver();for(let i=0;i<3;i++)e.execute(e.resume());
 assert.equal(e.posts.length,4);assert.equal(e.resume(),undefined);
 assert.equal(e.history()[0].remaining,1);assert.match(e.history()[0].message,/上限/);
});

for(const change of ['名前','重複','除外','宛先'])test('名簿再照合で別行を含む変更を検出 '+change,()=>{
 const e=interruptReturn(({roster})=>{
  if(change==='名前')roster.rows[1][3]='訂正';
  if(change==='重複')roster.rows.push(roster.rows[1].slice());
  if(change==='除外')roster.rows[1][7]='1';
  if(change==='宛先')roster.rows[1][6]='other';
 });
 assert.equal(e.posts.length,1);
});
test('要確認100件のメモはタブ単位で取得し返却済みの表示値は準備で取得しない',t=>{
 const e=setup(),{answer,c}=e;
 for(let i=0;i<99;i++)answer.rows.push(answer.rows[1].slice());
 answer.rows.slice(1).forEach((r,i)=>{r[2]='要確認';r[0]=i+'@example.invalid';});
 const range=answer.getRange.bind(answer);
 const reads={single:0,batch:0,display:0};
 answer.getRange=(r,col,h=1,w=1)=>{
  const x=range(r,col,h,w);
  for(const [method,key] of [['getNote','single'],['getNotes','batch'],['getDisplayValues','display']]){
   const read=x[method];x[method]=()=>{if(r>1||h>1)reads[key]++;return read();};
  }return x;
 };
 c.prepareSendData();const preparation={...reads};reads.single=reads.batch=reads.display=0;
 snapshot(e);const overview={...reads};answer.rows.slice(1).forEach(r=>r[2]='済');reads.display=0;c.prepareSendData();
 t.diagnostic(JSON.stringify({preparation,overview,returned:reads.display}));
 assert.equal(reads.display,0);assert.equal(preparation.batch,1);assert.equal(overview.batch,1);assert.equal(preparation.single+overview.single,0);
});
test('管理履歴の種類とIDを絞り、重複と破損を見落とさない',t=>{
 const {c}=setup(),sheet=c.managedSheet_(true);
 for(let i=0;i<500;i++){
  const kind=i===250?'form':i%2?'announcement':'grade',id=kind+':'+i;
  sheet.rows.push([kind,id,JSON.stringify({schema:1,id,kind})]);
 }
 const parse=JSON.parse;let count=0;c.JSON={...JSON,stringify:JSON.stringify,parse:s=>{if(s.includes('"schema"'))count++;return parse(s);}};
 const selected=c.getManagedRecords_(undefined,{kinds:['form'],ids:['form:250']});
 t.diagnostic('管理JSON '+count);assert.equal(count,1);assert.equal(selected.length,1);
 sheet.rows.push([...sheet.rows[1]]);assert.throws(()=>c.getManagedRecords_(undefined,{kinds:['form']}),/ID/);sheet.rows.pop();
 sheet.rows[251][2]='bad';assert.throws(()=>c.getManagedRecords_(undefined,{kinds:['form']}),/読/);
});

for(const missing of ['名前','取込','メール','状態'])test('必要列不足でも現存する送信行を元回答なしにしない '+missing,()=>{
 const e=setup(),{c,answer,queue,props}=e;c.prepareSendData();
 queue().rows[1][9]='送信確認待ち';
 answer.rows.push(['another@example.org','別','','','2026-10-01','']);
 if(missing==='取込'){
  const config=c.getConfig_();config.fields.push({key:'other',sourceHeader:'取込',type:'text'});props.set('APP_CONFIG',JSON.stringify(config));
 }else answer.rows[0][answer.rows[0].indexOf(missing)]='なし';
 const s=snapshot(e),causes=s.countsByCause.get(s.overview.tabs[0]);
 assert.equal(s.overview.orphan,0);assert.equal(causes.get('header'),1);
 if(['名前','取込'].includes(missing)){assert.equal(s.overview.ungraded,1);assert.equal(causes.get('unknown'),1);}
});
test('破損した通知履歴は再配信せず管理で停止できる',()=>{
 for(const bad of ['{broken','{}','null']){
  const {c,start,fire,props,mail}=daily();start();props.set('TURRET_REMINDER_'+sourceId,bad);
  const state=c.getAutomationState();assert.match(state.reminderWarning,/通知.*記録/);fire();assert.equal(mail.length,0);
  assert.equal(c.stopAutomation(c.getAutomationState().revision,false).enabled,false);
 }
});
test('宛先変更の保存失敗で設定が復旧すれば元の確認内容を維持する',()=>{
 const {c,start,props,fire,mail}=daily();start();
 const store=c.PropertiesService.getScriptProperties,old=props.get('APP_AUTOMATION_STATE');
 let fault=true;c.PropertiesService.getScriptProperties=()=>{const p=store(),write=p.setProperty;return {...p,setProperty(k,v){if(k==='APP_CONFIG'&&fault){fault=false;throw Error('保存不能');}return write(k,v);}};};
 assert.throws(()=>c.saveSetupSection('sources',{reminderTo:['new@example.invalid']},c.getConfigRevision_(c.getConfig_())),/保存不能/);
 assert.equal(props.get('APP_AUTOMATION_STATE'),old);fire();assert.equal(mail[0][0],'teacher@example.invalid');
});

for(const change of ['試行','名簿','宛先'])test('投稿前の確定中に変わった試行・宛先には送らない '+change,()=>{
 const {c,queue,roster,posts}=setup();c.prepareSendData();
 const cell=queue().getRange(2,10);
 let once=true;c.SpreadsheetApp.flush=()=>{
  if(!once)return;once=false;
  if(change==='試行')c.returnNote_(cell,{...c.returnEvidence_(cell.getNote()),attempt:'別の試行'});
  if(change==='名簿')roster.rows[1][3]='';
  if(change==='宛先')roster.rows[1][6]='別ID';
 };
 c.sendMessagesUnlocked_();assert.equal(posts.length,0);
});
test('投稿中に試行が変わったら済を記録せず照合・クリアとも保留する',()=>{
 const {c,queue,posts}=setup();c.prepareSendData();
 const cell=queue().getRange(2,10),api=c.Classroom.Courses.Announcements,create=api.create;
 api.create=(...args)=>{c.returnNote_(cell,{...c.returnEvidence_(cell.getNote()),attempt:'他の操作'});return create(...args);};
 c.sendMessagesUnlocked_();assert.equal(posts.length,1);assert.notEqual(cell.getValue(),'Posted');
 assert.equal(c.getFormConsoleData({overview:true}).recovery.items[0].kind,'conflict');
 assert.throws(()=>c.clearResolvedSendRows_(queue(),c.getConfig_(),c.getManagedRecords_()),/未解決/);
});
test('日を跨いだ継続予約を管理の継続待ちに残さず理由を表示',()=>{
 const e=deliveryWindow();e.deliver();e.tomorrow();e.execute(e.resume());
 assert.equal(e.history()[0].status,'stopped');assert.match(e.history()[0].message,/日付/);
});
test('ロック競合による再試行も再度競合したら打ち切る',()=>{
 const e=deliveryWindow(),lock=e.c.LockService.getScriptLock;
 e.c.LockService.getScriptLock=()=>({tryLock:()=>false});e.deliver();const retry=e.resume();e.execute(retry);e.deliver();
 e.c.LockService.getScriptLock=lock;
 assert.equal(e.triggers.length,4);assert.match(e.history()[0].message,/上限/);
});

for(const reason of ['SEND_RESULT_UNKNOWN','SEND_RECORD_ERROR'])test('旧エラーだけが残り「未」に戻された行を再投稿しない '+reason,()=>{
 const {c,email,queue,put,posts}=setup();c.prepareSendData();
 queue().rows[1][9]='未';
 put('Errors',[['Timestamp','Sheet name','Row number','Email address','Posting status','Error type','Error message'],['old','Feedback posts',2,email,'送信確認待ち',reason,'投稿ID: old']]);
 c.sendMessagesUnlocked_();assert.equal(posts.length,0);
 const issue=c.getFormConsoleData({overview:true}).recovery.items[0];assert.equal(issue.postId,'');
});

for(const count of [1,4])test('429打切りで当該行を含む残数を履歴と通知に出し、再実行で未投稿分だけ送る '+count,()=>{
 const e=deliveryWindow(),api=e.c.Classroom.Courses.Announcements,ids=[];let failures=0;
 api.create=()=>{if(ids.length===5-count){failures++;throw Error('HTTP 429');}return {id:String(ids.push(1))};};
 e.deliver();assert.equal(failures,3);assert.equal(e.resume(),undefined);
 const run=e.history()[0];
 assert.equal(run.status,'stopped');assert.equal(run.remaining,count);assert.equal(e.queue().rows[6-count][9],'Not posted');
 assert.match(run.message,new RegExp('保留 0件、再処理対象 '+count+'件.*制限.*1件.*未着手 '+(count-1)+'件'));
 e.fire();assert.match(e.mail[0][2],new RegExp('再処理対象 '+count+'件.*制限.*1件.*未着手 '+(count-1)+'件'));
 api.create=()=>({id:String(ids.push(1))});e.c.sendMessagesUnlocked_();e.c.sendMessagesUnlocked_();
 assert.equal(ids.length,5);assert.ok(e.answer.rows.slice(1).every(r=>r[2]==='Posted'));
});
test('手動429打切りでも当該行と未着手を分けて表示',()=>{
 const e=deliveryWindow();
 e.c.Classroom.Courses.Announcements.create=()=>{throw Error('HTTP 429');};
 assert.match(e.c.sendMessagesUnlocked_(),/再処理対象 5件.*制限.*1件.*未着手 4件/);
});
test('投稿直前の期限では試行を取り消して残数に戻し、再開で一度だけ返却する',()=>{
 const e=deliveryWindow(),{c,queue}=e,s=queue(),cell=s.getRange(3,10),flush=c.SpreadsheetApp.flush;
 cell.setNote('先生のメモ');
 c.SpreadsheetApp.flush=()=>{flush();if(cell.getValue()==='Posting unconfirmed')e.advance(271000);};
 e.deliver();assert.equal(e.posts.length,1);assert.equal(e.history()[0].remaining,4);
 assert.equal(cell.getValue(),'');assert.equal(cell.getNote(),'先生のメモ');
 assert.equal(c.getFormConsoleData({overview:true}).recovery.items.length,0);
 c.SpreadsheetApp.flush=flush;
 const first=e.resume();e.execute(first);assert.equal(e.posts.length,2);
 e.execute(first);assert.equal(e.posts.length,2);
 e.execute(e.triggers.at(-1));
 assert.equal(e.posts.length,5);
});
test('単独再送の投稿前に期限に達しても元の結果不明の試行を保持',()=>{
 const {c,list,queue,posts}=uncertain(),item=list().items[0],cell=queue().getRange(item.row,10);
 const before=cell.getNote(),budget={deadline:Date.now()+270000};
 c.SpreadsheetApp.flush=()=>{budget.deadline=0;};
 const result=c.sendMessagesUnlocked_({action:'resend',row:item.row,revision:item.revision},false,budget);
 assert.equal(posts.length,0);assert.equal(cell.getNote(),before);assert.equal(budget.remaining,1);assert.match(result.message,/未着手/);
});

test('クリア後に発生した旧形式の投稿結果不明は、同じ行・宛先でも再投稿しない',()=>{
 const {c,list,queue,decide,answer,posts,email}=uncertain();
 for(const item of list().items)decide(item,'sent');
 c.clearResolvedSendRows_(queue(),c.getConfig_(),c.getManagedRecords_());
 answer.rows.push([...answer.rows[1]]);answer.rows[3][2]='';answer.rows[3][4]='2026-10-02';
 c.prepareSendData();queue().rows[1][9]='未';
 c.ensureErrorSheet_().appendRow(['new','Feedback posts',2,email,'送信確認待ち','SEND_RECORD_ERROR','新しい履歴']);
 c.sendMessagesUnlocked_();assert.equal(list().items[0].reason,'SEND_RECORD_ERROR');assert.equal(posts.length,0);
});
for(const [stage,materialWarning] of [['deleted','資料が削除されたため予約確認を停止しました。'],['draft','資料の予約が解除されたため予約確認を停止しました。'],['scheduled','資料の予約状態を確認できません。5分後に再確認します。']])
test('旧資料の確定済みの警告だけを管理と定期通知から除く '+stage,()=>{
 const e=daily(),{c,answer,start,fire,mail}=e;answer.rows[1][2]='済';start();
 c.saveManagedRecord_({id:'form-old',kind:'form',stage,materialWarning});
 const data=c.getFormConsoleData({overview:true}),unresolved=stage==='scheduled';
 assert.equal(Boolean(data.records.find(r=>r.id==='form-old').materialWarning),unresolved);
 assert.equal(data.overview.publicationProblems||0,Number(unresolved));
 fire();assert.equal(mail.length,Number(unresolved));
 if(unresolved)assert.match(mail[0][2],/資料の予約確認1件/);
});

test('先行投稿中に別の試行が付いた行を未のまま上書きしない',()=>{
 const e=interruptReturn(({c,queue})=>c.returnNote_(queue().getRange(3,10),{attempt:'別の試行'}));
 assert.equal(e.posts.length,1);assert.equal(e.c.returnEvidence_(e.queue().getRange(3,10).getNote()).attempt,'別の試行');
});
test('1投稿の各書込境界で照合し、同一区間の送信表と元回答の二重読取を避ける',t=>{
 const {c,queue,answer,posts}=setup();c.prepareSendData();
 const reads={queue:0,answer:0};
 for(const [key,sheet] of [['queue',queue()],['answer',answer]]){
  const range=sheet.getRange.bind(sheet);
  sheet.getRange=(row,col,h=1,w=1)=>{
   const x=range(row,col,h,w);
   if(row===2)for(const method of ['getDisplayValues','getValues','getValue']){
    const orig=x[method];x[method]=()=>{reads[key]++;return orig();};
   }
   return x;
  };
 }
 c.sendMessagesUnlocked_();assert.equal(posts.length,1);assert.equal(answer.rows[1][2],'Posted');
 t.diagnostic(JSON.stringify(reads));assert.deepEqual(reads,{queue:4,answer:4});
});
for(const phase of ['投稿ID','送信済み'])for(const change of ['元回答','宛先','試行','状態','Response mapping'])
test('先行保存後の変更は元回答を確定させない '+phase+change,()=>{
 const {c,queue,answer,posts,map}=setup();c.prepareSendData();const s=queue(),cell=s.getRange(2,10);
 let changed=false;
 c.SpreadsheetApp.flush=()=>{
  if(changed||!posts.length||cell.getValue()!==(phase==='投稿ID'?'Posting unconfirmed':'Posted'))return;
  assert.equal(c.getManagedRecords_().find(r=>r.kind==='announcement').postId,'post-1');
  changed=true;
  if(change==='元回答')answer.rows[1][4]='2027-10-01';
  if(change==='宛先')s.rows[1][8]='別ID';
  if(change==='試行')c.returnNote_(cell,{...c.returnEvidence_(cell.getNote()),attempt:'別の試行'});
  if(change==='状態')cell.setValue('未');
  if(change==='Response mapping')map.rows[1][4]='別クラス';
 };
 c.sendMessagesUnlocked_();assert.equal(changed,true);assert.notEqual(answer.rows[1][2],'Posted');
 if(phase==='投稿ID')assert.notEqual(cell.getValue(),'Posted');
 c.sendMessagesUnlocked_();assert.equal(posts.length,1);
});

for(const change of ['メール','状態'])test('最終の対応表照会中に変わった回答の宛先・状態を上書きしない '+change,()=>{
 const {c,answer,queue,posts}=setup();c.prepareSendData();
 const read=c.readMappingEntries_;let changed=false;
 c.readMappingEntries_=(...args)=>{
  const result=read(...args);
  if(!changed&&queue().rows[1][9]==='Posted'){
   changed=true;
   if(change==='メール')answer.rows[1][0]='different@example.invalid';
   else answer.rows[1][2]='要確認';
  }
  return result;
 };
 c.sendMessagesUnlocked_();assert.equal(changed,true);assert.equal(posts.length,1);
 assert.notEqual(answer.rows[1][2],'Posted');
});
