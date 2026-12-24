import test from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment,sourceId,validConfig} from './helpers/admin-environment.mjs';

function setup(lang,config=validConfig()){
 const env=adminEnvironment({config}),{c,ss,sheets,userProps}=env;
 ss.getId=()=>sourceId;
 ss.getName=()=>'運用';
 c.SpreadsheetApp.openById=id=>{assert.equal(id,sourceId);return ss;};
 c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.invalid'});
 c.ScriptApp.getScriptId=()=> 'local';
 const posts=[],mail=[];
 c.Classroom={Courses:{Announcements:{create(data,course){posts.push([course,data.individualStudentsOptions.studentIds[0],data.text]);return {id:'post-'+posts.length};}}}};
 c.GmailApp={sendEmail:(...args)=>mail.push(args)};
 c.withAppLock_(()=>c.initializeSheetsUnlocked_(lang));
 const schema=c.sheetSchema_(lang),tab=k=>sheets.get(schema.names[k]),email='student@example.invalid';
 tab('students').rows.push([1,email,'','S','A','course-a','id','']);
 tab('mapping').rows.push([sourceId,'運用','回答 1','A','course-a','']);
 const answer=ss.insertSheet('回答 1');
 answer.rows=[['メール','名前','状態','点数','授業の日付を入力してください',schema.management],[email,'S','',4,'2026-09-29','']];
 const toggle=()=>userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:lang==='en'?'ja':'en',theme:'light'}));
 const run=()=>{c.prepareSendData();c.sendMessages();};
 const overview=()=>c.getFormConsoleData({overview:true}).overview;
 return {...env,run,toggle,posts,mail,answer,tab,email,schema,status:schema.status,queue:tab('send'),overview};
}

for(const lang of ['ja','en']){
 test(lang+' 固定列の状態を識別し、未定義と別種の値は保留する',()=>{
  const {c,schema,status}=setup(lang);
  for(const [key,label] of Object.entries(status)){
   assert.equal(c.writeStatus_(schema,key),label);
   for(const l of ['ja','en'])assert.equal(c.readStatus_(schema,c.sheetSchema_(l).status[key]),key);
  }
  assert.equal(c.readStatus_(schema,'???'),'unknown');
  assert.equal(c.readStatus_(schema,status.prepared,'send'),'unknown');
  assert.throws(()=>c.writeStatus_(schema,'unknown'));
 });
 test(lang+' 準備、旧「未」、再照合、投稿、履歴を物理言語で扱う',()=>{
  const {c,queue,status,answer,toggle,run,posts,overview}=setup(lang);
  c.prepareSendData();
  assert.equal(answer.rows[1][2],status.waiting);
  assert.equal(overview().waiting,1);
  assert.equal(c.diagnoseSetup(c.getConfigRevision_(c.getConfig_())).counts.eligible,1);
  queue.rows[1][9]='未';toggle();
  run();run();
  assert.equal(overview().returned,1);
  assert.equal(answer.rows[1][2],status.posted);
  assert.equal(queue.rows[1][9],status.posted);
  assert.equal(posts.length,1);
  assert.deepEqual(posts[0].slice(0,2),['course-a','id']);
  assert.match(posts[0][2],/評価/);
 });
 test(lang+' 記録失敗後もIDが先に残り、再投稿しない',()=>{
  const {c,queue,status,answer,toggle,run,posts}=setup(lang);
  c.prepareSendData();
  queue.beforeWrite=values=>{if(values[0][0]===status.posted)throw Error('interrupted');};
  c.sendMessages();queue.beforeWrite=null;
  assert.equal(queue.rows[1][9],status.unconfirmed);
  assert.match(queue.getRange(2,10).getNote(),/post-1/);
  c.Classroom.Courses.Announcements.get=(courseId,id)=>({courseId,id,state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}});
  toggle();run();run();
  assert.equal(posts.length,1);
  assert.equal(answer.rows[1][2],status.posted);
 });
 test(lang+' 429は未に戻して再開し、結果不明時は自動再送しない',()=>{
  for(const limited of [true,false]){
   const {c,queue,status,toggle,run,posts}=setup(lang);
   const api=c.Classroom.Courses.Announcements,create=api.create;
   api.create=()=>{throw Error(limited?'HTTP 429':'timeout');};
   run();assert.equal(queue.rows[1][9],limited?status.notPosted:status.unconfirmed);
   api.create=create;toggle();run();run();assert.equal(posts.length,limited?1:0);
  }
 });
 test(lang+' 旧ログの記録中断、エラー、未知の値は確認対象として保護する',()=>{
  for(const value of ['未','エラー','???','準備〇']){
   const {c,queue,email,tab,toggle,run,posts,overview}=setup(lang);
   c.prepareSendData();queue.rows[1][9]=value;
   if(value==='未')tab('errors').appendRow(['old','送信シート',2,email,'送信確認待ち','SEND_RECORD_ERROR','投稿ID: old']);
   toggle();run();assert.equal(posts.length,0);assert.equal(overview().review,1);
   assert.throws(()=>c.clearResolvedSendRows_(queue,c.getConfig_(),[]));
   assert.equal(queue.rows[1][9],value);
  }
 });
 test(lang+' キューがない準備途中や未知の回答を再作成しない',()=>{
  for(const value of ['準備〇','???','Posting unconfirmed']){
   const {answer,toggle,run,posts,overview}=setup(lang);
   answer.rows[1][2]=value;toggle();run();run();assert.equal(posts.length,0);assert.equal(overview().review,1);
  }
 });
 test(lang+' 270秒超過後の同日続行と通知はUI言語を変えても各1回',()=>{
  const {c,answer,triggers,posts,mail,status,toggle,useActualAutomation}=setup(lang);
  useActualAutomation();c.assertAdminReadyForAutomation_=()=>{};
  c.Utilities.formatDate=()=>'2026-12-22';
  answer.rows.push([...answer.rows[1]],[...answer.rows[1]]);answer.rows[2][4]='2026-09-30';answer.rows[3][3]='';answer.rows[3][4]='2026-10-01';
  let now=Date.now();
  c.Date=class extends Date {constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
  c.ScriptApp.newTrigger=handler=>({
   timeBased(){return this;},after(){return this;},atHour(){return this;},everyDays(){return this;},inTimezone(){return this;},
   create(){const uid=c.Utilities.getUuid(),t={getUniqueId:()=>uid,getEventType:()=>'CLOCK',getHandlerFunction:()=>handler};triggers.push(t);return t;}
  });
  c.configureAutomation({...c.getAutomationSchedule_(),reminderEnabled:true},c.getAutomationState().revision,false,c.getConfigRevision_(c.getConfig_()));
  const execute=t=>c[t.getHandlerFunction()]({triggerUid:t.getUniqueId()});
  const api=c.Classroom.Courses.Announcements,create=api.create;
  api.create=(...args)=>{const result=create(...args);if(posts.length===1)now+=271000;return result;};
  execute(triggers[0]);execute(triggers[1]);assert.equal(posts.length,1);toggle();
  const resume=triggers.find(t=>t.getHandlerFunction()==='managedAutomationResume_');
  execute(resume);execute(resume);assert.equal(posts.length,2);
  assert.equal(answer.rows[2][2],status.posted);
  execute(triggers[2]);execute(triggers[2]);assert.equal(mail.length,1);
 });
}

for(const lang of ['ja','en']){
 test(lang+' 任意列や本文に反対言語の固定名を使っても混同しない',()=>{
  const config=validConfig(),name=lang==='ja'?'Name':'名前';
  config.replyBodyHeader=lang==='ja'?'Posting status':'送信状態';
  config.fields.push({key:'custom',sourceHeader:name,evalHeader:name,sendHeader:name,type:'text'});
  config.messageTemplate+=' / ＜custom＞';
  const {c,answer,queue,posts,status}=setup(lang,config);
  answer.rows[0][1]='受講者';config.studentNameHeader='受講者';
  c.PropertiesService.getScriptProperties().setProperty('APP_CONFIG',JSON.stringify(config));
  answer.rows[0].push(name);answer.rows[1].push('Custom text');
  c.prepareSendData();
  assert.equal(queue.rows[1][5],'S');assert.equal(queue.rows[1][11],'Custom text');
  assert.match(queue.rows[1][12],/Custom text/);
  c.sendMessages();assert.equal(posts.length,1);assert.match(posts[0][2],/Custom text/);
  assert.equal(queue.rows[1][9],status.posted);
 });
 test(lang+' 同じ物理言語の固定列と任意列の衝突は書込前に拒否',()=>{
  const {c,answer,queue,schema,props}=setup(lang);
  const config=validConfig();config.fields[0].sourceHeader=config.scoreSourceHeader=schema.headers.send[9];
  props.set('APP_CONFIG',JSON.stringify(config));answer.rows[0][3]=config.scoreSourceHeader;
  assert.throws(()=>c.prepareSendData());assert.equal(queue.rows.length,1);assert.equal(answer.rows[1][2],'');
 });
 test(lang+' 管理画面で未投稿、保留、エラーの件数と履歴を照合し、解決後のクリアでは先生のメモを残す',()=>{
  const {c,queue,status,tab,toggle,run,schema}=setup(lang);
  c.prepareSendData();toggle();
  const read=()=>c.getAdminConsoleData();
  assert.equal(read().counts.pendingSend,1);
  queue.rows[1][9]=status.unconfirmed;assert.equal(read().counts.reviewSend,1);
  queue.rows[1][9]=status.error;assert.match(JSON.stringify(read().health),/SEND_ERROR/);
  queue.rows[1][9]=status.notPosted;
  queue.getRange(2,10).setNote('Teacher note');
  run();tab('errors').appendRow(['old',schema.names.send,2,'',status.error,'FATAL','details']);
  assert.equal(c.automationErrorRowCount_(),1);
  const clear=action=>{const d=read();c.runAdminAction(action,{confirmed:true,revision:d.actionRevisions[action]},d.revision);};
  clear('clearSend');assert.equal(queue.getLastRow(),1);assert.equal(queue.getRange(2,10).getNote(),'Teacher note');
  assert.equal(tab('errors').getLastRow(),2);clear('clearErrors');assert.equal(tab('errors').getLastRow(),1);
 });
 test(lang+' 旧評価から移行し処理済みを再作成しない',()=>{
  const {c,ss,schema,status,queue,run,email,posts}=setup(lang);
  const legacy=ss.insertSheet(schema.names.evaluation);
  legacy.rows=[[...schema.headers.evaluation,'点数'],[sourceId,'回答 1',2,email,'S','',4]];
  run();run();assert.equal(legacy.rows[1][5],status.prepared);assert.equal(queue.rows.length,2);assert.equal(posts.length,1);
  assert.equal(c.getAdminConsoleData().counts.legacyPending,0);
 });
 test(lang+' 成績CSVは固定名と授業回だけ画面言語にし、任意列と値は維持',()=>{
  const {c,toggle}=setup(lang);toggle();
  const base={classIds:[],start:'',end:'',dateHeader:'授業の日付を入力してください',valueHeader:'点数',leading:['roster:number','roster:name','roster:email','field:氏名'],sort:'name',mapping:{}};
  const data=c.gradeReadData_(base,false);
  assert.equal(data.language,lang==='ja'?'en':'ja');
  const email='student@example.invalid';
  data.responses=[{id:'r',courseId:'course-a',email,date:'2026-09-29',fingerprint:'f',fields:{点数:'0',氏名:'Teacher'}}];
  const rules={dates:[{courseId:'course-a',from:'2026-09-29',mode:'extra',to:'2026-09-29'}],answers:[],duplicates:[],fields:[]};
  const out=c.gradeBuild_(data,{base,rules,calendar:[]});
  const csv=c.gradeCsv_(out.classes[0].rows);
  assert.match(csv,data.language==='ja'?/出席番号.*名前.*メールアドレス.*氏名.*予定外/:/Student number.*Name.*Email address.*氏名.*Unscheduled/);
  assert.match(csv,/Teacher.*0/);
 });
 test(lang+' メニューは画面言語を使い処理名を変えない',()=>{
  const {c,userProps}=setup(lang),items=[];
  userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:lang,theme:'dark'}));
  const menu={addItem:(label,fn)=>{items.push([label,fn]);return menu;},addToUi(){}};
  c.SpreadsheetApp.getUi=()=>({createMenu:label=>{items.push([label]);return menu;}});c.onOpen();
  assert.equal(items[0][0],lang==='ja'?'操作画面':'Turret');
  assert.deepEqual(items[4],[lang==='ja'?'このシートを再チェック':'Recheck this sheet','gradeRecheckSheet']);
 });
}

for(const lang of ['ja','en']){
 test(lang+' 空のブックでは初回のみ明示選択、準備後は固定',()=>{
  const {c,ss,props,sheets}=adminEnvironment({config:null});
  ss.insertSheet('Blank');
  const d=c.getAdminConsoleData();
  assert.equal(d.canChooseSheetLanguage,true);
  assert.equal(props.has('TURRET_SHEET_LANG_'+ss.getId()),false);
  const result=c.runAdminAction('initialize',{sheetLanguage:lang,spreadsheetId:ss.getId()},d.revision).data;
  assert.equal(result.sheetLanguage,lang);assert.equal(result.canChooseSheetLanguage,false);
  assert.ok(sheets.has(c.sheetSchema_(lang).names.send));
  assert.throws(()=>c.runAdminAction('initialize',{sheetLanguage:lang==='en'?'ja':'en',spreadsheetId:ss.getId()},result.revision));
  assert.equal(c.sheetLanguage_(ss),lang);
 });
 test(lang+' 独立GASの新規作成も明示選択、未知言語は作成前に拒否',()=>{
  const {c,ss,props}=adminEnvironment({config:null});let created=0;
  c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.invalid'});
  c.SpreadsheetApp.getActiveSpreadsheet=()=>null;
  c.SpreadsheetApp.create=()=>{created++;return ss;};
  c.SpreadsheetApp.openById=()=>ss;
  ss.setSpreadsheetTimeZone=zone=>assert.equal(zone,'Asia/Tokyo');
  assert.throws(()=>c.createWebOperation('Demo','unknown'));assert.equal(created,0);
  c.createWebOperation('Demo',lang);assert.equal(created,1);
  assert.equal(props.get('TURRET_SHEET_LANG_'+ss.getId()),lang);
 });
}
test('旧日本語・回答だけ・別のブックで新規選択を受理しない',()=>{
 const {ss,c,sheets}=adminEnvironment({config:null});
 const blank=c.getAdminConsoleData();
 assert.throws(()=>c.runAdminAction('initialize',{sheetLanguage:'en',spreadsheetId:'different'},blank.revision));
 assert.equal(sheets.size,0);
 const answer=ss.insertSheet('Answers');answer.rows=[['Timestamp','Email Address']];
 assert.equal(c.getAdminConsoleData().canChooseSheetLanguage,false);
 assert.throws(()=>c.runAdminAction('initialize',{sheetLanguage:'en',spreadsheetId:ss.getId()},blank.revision));
 assert.equal(sheets.size,1);
 ss.insertSheet('生徒一覧').rows=[['No','メールアドレス','名前','クラス名','コースID','studentId']];
 const d=c.getAdminConsoleData();
 assert.equal(d.canChooseSheetLanguage,false);assert.equal(d.sheetLanguage,'ja');
});

test('未保存の画面言語では既存の日本語ブックのメニューを維持する',()=>{
 const {c}=setup('ja');
 c.Session.getActiveUserLocale=()=> 'en_US';
 let title;
 const menu={addItem:()=>menu,addToUi(){}};
 c.SpreadsheetApp.getUi=()=>({createMenu:label=>{title=label;return menu;}});
 c.onOpen();assert.equal(title,'操作画面');
});

for(const lang of ['ja','en']){
 test(lang+' 旧エラーのみ残った投稿の空欄と未は自動再送も根拠のクリアも禁止',()=>{
  for(const pending of ['','Not posted']){
   const {c,status,email,queue,tab,posts}=setup(lang);
   c.prepareSendData();queue.rows[1][9]=pending;
   tab('errors').appendRow(['old','Feedback posts',2,email,status.unconfirmed,'SEND_RESULT_UNKNOWN','old']);
   c.sendMessages();assert.equal(posts.length,0);
   const d=c.getAdminConsoleData();
   assert.throws(()=>c.runAdminAction('clearErrors',{confirmed:true,revision:d.actionRevisions.clearErrors},d.revision));
   assert.equal(tab('errors').getLastRow(),2);
  }
 });
 test(lang+' 不明な回答状態を待ちに戻して投稿せず、混在した旧済も再送しない',()=>{
  for(const state of ['???','送信確認待ち','Posting unconfirmed','済','Posted']){
   const {c,answer,run,posts}=setup(lang);
   c.prepareSendData();answer.rows[1][2]=state;
   run();run();assert.equal(posts.length,0);
  }
 });
 test(lang+' 行数を増やしても言語・接続先の読取とタブ列挙は一定',()=>{
  const measure=n=>{
   const {c,answer,props,ss,posts}=setup(lang);
   for(let i=1;i<n;i++){
    const row=[...answer.rows[1]];row[4]='2026-10-'+String(i).padStart(2,'0');answer.rows.push(row);
   }
   props.set('TURRET_WEB_TARGET',ss.getId());c.SpreadsheetApp.getActiveSpreadsheet=()=>null;
   const reads={schema:0,lists:0,target:0},get=props.get.bind(props),list=ss.getSheets;
   ss.getSheets=()=>{reads.lists++;return list();};
   props.get=key=>{if(key.startsWith('TURRET_SHEET_LANG_'))reads.schema++;if(key==='TURRET_WEB_TARGET')reads.target++;return get(key);};
   c.prepareSendData();c.sendMessages();assert.equal(posts.length,n);assert.equal(reads.schema,2);
   return reads;
  };
  assert.deepEqual(measure(15),measure(1));
 });
 test(lang+' 日英予約名と同じ実フォームをクリア・送信に流用しない',()=>{
  const {c,queue,posts}=setup(lang);
  c.prepareSendData();
  queue.getFormUrl=()=> 'form';
  const d=c.getAdminConsoleData();
  assert.throws(()=>c.runAdminAction('clearSend',{confirmed:true,revision:d.actionRevisions.clearSend},d.revision));
  assert.throws(()=>c.sendMessages());
  assert.equal(posts.length,0);assert.equal(queue.getLastRow(),2);
 });
}

for(const lang of ['ja','en'])test(lang+' 採点の状態コードと表示値を分け、画面設定が変わっても投稿判定を維持する',()=>{
 const {c,answer,toggle,status}=setup(lang);
 const item=()=>c.scoringBuildReturnGuard_(c.createFormStatusCache_()).responses.values().next().value;
 c.prepareSendData();
 assert.equal(item().returnCode,'waiting');assert.equal(item().returnState,status.waiting);
 toggle();c.sendMessages();
 assert.equal(answer.rows[1][2],status.posted);
 assert.equal(item().returnCode,'posted');assert.equal(item().returnState,status.posted);assert.equal(item().returned,true);
});

test('新規英語ブックで英語回答を送信し、表示言語の変化を検知してCSVを再プレビューする',()=>{
 const config=validConfig();
 config.emailHeader='Email Address';config.studentNameHeader='Name';config.formStatusHeader='Posting status';
 config.fields=[{key:'score',sourceHeader:'Score',type:'text'}];
 config.scoreSourceHeader='Score';config.replyBodyHeader='Feedback text';config.messageTemplate='Teacher’s text: ＜score＞';
 const {c,run,posts,answer,toggle,userProps}=setup('en',config);
 answer.rows[0].splice(0,5,'Email Address','Name','Posting status','Score','Enter the class date');
 answer.rows[1][3]=0;
 userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:'en',theme:'light'}));
 run();assert.equal(posts.length,1);assert.match(posts[0][2],/Teacher’s text: 0$/);
 const profile=c.gradeGetConsole().store.value.draft;
 assert.equal(profile.base.dateHeader,'Enter the class date');
 profile.base.valueHeader='Score';
 const preview=c.gradePreview(profile);
 assert.equal(preview.issues.length,0);assert.equal(preview.classes[0].rows[0][1],'Name');
 c.Utilities.newBlob=(data,type,name)=>({getName:()=>name,getBytes:()=>data});
 c.Utilities.base64Encode=bytes=>Buffer.from(bytes).toString('base64');
 const download=revision=>Buffer.from(c.gradeDownload(profile,revision).base64,'base64').toString('utf8');
 assert.match(download(preview.revision),/Name.*[\r\n]+,S,0/);
 toggle();assert.throws(()=>download(preview.revision),/プレビュー/);
 assert.match(download(c.gradePreview(profile).revision),/名前.*[\r\n]+,S,0/);
 assert.equal(posts.length,1);
});
