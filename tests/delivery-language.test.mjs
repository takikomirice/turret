import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {adminEnvironment,sourceId,validConfig} from './helpers/admin-environment.mjs';

import {setup} from './helpers/delivery-environment.mjs';

const preparedText='Sさんへ(個別メッセージ)\n\n評価：B+';

test('空の返信本文だけに共有言語の文例を提示し、実際の差し込みキーを保ち自動保存しない',async()=>{
 const config=validConfig();config.fields[0].key='my_score';config.messageTemplate='';
 const {c,ss}=setup('ja',config);
 assert.equal(c.getAdminConsoleData().replyExample,'評価：{my_score}');
 const area={value:'',setRangeText(text){this.value=text;},focus(){}};
 const ui=vm.createContext({structuredClone,console,admin:c.getAdminConsoleData(),document:{getElementById:id=>id==='messageTemplate'?area:null,querySelectorAll:()=>[]},
  turretDisplay:{language:'en',text:(key,args)=>c.text_('en',key,args)}});
 vm.runInContext(readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),ui);
 vm.runInContext("state.data=admin;state.step='template';scheduleTemplatePreview=updateDirtyStatus=()=>{};",ui);
 assert.match(ui.renderTemplate(),/data-reply-example="true">評価：\{my_score\}/);
 await ui.handleClick({target:{closest:()=>({dataset:{replyExample:'true'}})}});
 assert.equal(ui.draftValue('template').messageTemplate,'評価：{my_score}');
 c.saveBookContentLanguage_(ss,'en');
 assert.equal(c.getAdminConsoleData().replyExample,'Grade: {my_score}');
 assert.equal(c.getConfig_().messageTemplate,'');
});

test('共有言語を変更しても準備済みの宛名・本文・宛先を保持し、変更だけでは送信も予約もしない',()=>{
 const {c,ss,queue,posts,mail,triggers,answer}=setup('ja');
 c.prepareSendData();
 const before=structuredClone(queue.rows),d=c.getAdminConsoleData();
 c.runAdminAction('sheetNotes',{confirmed:true,spreadsheetId:ss.getId(),previousLanguage:'ja',language:'en'},d.revision,'en');
 assert.deepEqual(queue.rows,before);assert.deepEqual([posts.length,mail.length,triggers.length],[0,0,0]);
 answer.rows.push([...answer.rows[1]]);answer.rows[2][2]='';answer.rows[2][4]='2026-10-01';
 c.prepareSendData();
 const samples=c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()),'en').samples;
 assert.deepEqual(Array.from(samples,x=>x.body),[preparedText,'To S (private message)\n\n評価：B+']);
 c.sendMessages();c.sendMessages();
 assert.deepEqual(posts,[['course-a','id',preparedText],['course-a','id','To S (private message)\n\n評価：B+']]);
});

test('パックを外した実行では新規準備を止め、保存済みの文だけを診断・投稿できる',()=>{
 const old=setup('ja');old.c.prepareSendData();
 const {c,answer,tab,queue,props,posts}=setup('ja',validConfig(),{withJa:false});
 props.set('TURRET_CONTENT_LANG_'+sourceId,'ja');
 for(const name of ['send','system'])tab(name).rows=structuredClone(old.tab(name).rows);
 answer.rows=structuredClone(old.answer.rows);
 answer.rows.push([...answer.rows[1]]);answer.rows[2][2]='';answer.rows[2][4]='2026-10-01';
 assert.throws(()=>c.prepareSendData(),{code:'CONTENT_PACK'});
 assert.throws(()=>c.previewReplyTemplate(c.getConfig_(),'en'),{code:'CONTENT_PACK'});
 assert.equal(queue.rows.length,2);assert.equal(answer.rows[2][2],'');
 const result=c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()),'en');
 assert.deepEqual(Array.from(result.samples,x=>x.body),[preparedText]);assert.equal(result.counts.blocked,1);
 c.sendMessages();assert.deepEqual(posts,[['course-a','id',preparedText]]);
});

for(const stop of ['system','send'])test(stop+' への書込中断後、次の準備で40人全員に重複なく返却する',()=>{
 const {c,tab,queue,posts,answer}=setup('ja');
 for(let i=1;i<40;i++){
  const email='s'+i+'@example.invalid';
  tab('students').rows.push([i+1,email,'','S'+i,'A','course-a','id-'+i,'']);
  answer.rows.push([email,'S'+i,'',4,'2026-09-29','']);
 }
 const target=stop==='system'?tab('system'):queue;
 target.beforeWrite=()=>{throw Error('interrupted');};
 assert.throws(()=>c.prepareSendData(),{code:'PREPARE_CHECK'});
 target.beforeWrite=null;
 assert.equal(queue.rows.length,1);
 assert.equal(c.getManagedRecords_().length,stop==='system'?0:40);
 c.prepareSendData();c.prepareSendData();c.sendMessages();c.sendMessages();
 assert.equal(queue.rows.length,41);assert.equal(posts.length,40);
 assert.deepEqual(posts.map(p=>p[1]),tab('students').rows.slice(1).map(row=>row[6]));
});

test('旧評価の移行も宛名確定後の中断なら同じ未処理行から復旧する',()=>{
 const {c,ss,schema,status,queue,run,email,posts}=setup('en');
 const legacy=ss.insertSheet(schema.names.evaluation);
 legacy.rows=[[...schema.headers.evaluation,'点数'],[sourceId,'回答 1',2,email,'S','',4]];
 queue.beforeWrite=()=>{throw Error('interrupted');};
 assert.throws(()=>c.prepareSendData(),{code:'PREPARE_CHECK'});
 queue.beforeWrite=null;
 assert.equal(c.getManagedRecords_().length,1);
 run();run();
 assert.equal(legacy.rows[1][5],status.prepared);assert.equal(posts.length,1);
});

for(const fault of ['宛名記録なし','宛名変更','本文変更','投稿直前の消失'])test(fault+'は自動投稿も個別再送も禁止する',()=>{
 const {c,tab,posts,queue}=setup('ja');c.prepareSendData();
 const registry=tab('system'),clear=()=>{registry.rows.length=1;};
 if(fault==='宛名記録なし')clear();
 if(fault==='宛名変更')for(const row of registry.rows.slice(1))row[2]=row[2].replace('Sさんへ','Tさんへ');
 if(fault==='本文変更')queue.rows[1][11]='別の本文';
 if(fault==='投稿直前の消失')c.SpreadsheetApp.flush=clear;
 c.sendMessages();c.sendMessages();
 assert.deepEqual(posts,[]);
 const item=c.getFormConsoleData({overview:true}).recovery.items[0];
 assert.ok(['blocked','conflict'].includes(item.kind));
 assert.throws(()=>c.recoverReturn({row:item.row,revision:item.revision,action:'resend'}),{code:'RETURN_RESELECT'});
 assert.deepEqual(posts,[]);
});

test('結果不明の投稿は言語変更後も準備時の原文で確認し、宛名記録が失われたら古い再送確認を拒否する',()=>{
 const {c,ss,tab,posts}=setup('ja');c.prepareSendData();
 const api=c.Classroom.Courses.Announcements,create=api.create;
 api.create=()=>{throw Error('timeout');};c.sendMessages();api.create=create;
 c.saveBookContentLanguage_(ss,'en');c.sendMessages();
 const item=c.getFormConsoleData({overview:true}).recovery.items[0];
 assert.equal(item.postText,preparedText);assert.equal(item.kind,'unknown');
 tab('system').rows.length=1;
 assert.throws(()=>c.recoverReturn({row:item.row,revision:item.revision,action:'resend'}),{code:'RETURN_RESELECT'});
 assert.equal(posts.length,0);
});

for(const text of ['To S (private message)\n\n評価：B+',undefined])test('照合で投稿文が異なるか取得できない場合は済にしない '+text,()=>{
 const {c,ss,queue,status,answer,posts,run}=setup('ja');run();
 queue.rows[1][9]=status.unconfirmed;answer.rows[1][2]=status.waiting;
 c.saveBookContentLanguage_(ss,'en');
 c.Classroom.Courses.Announcements.get=(courseId,id)=>({courseId,id,text,state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}});
 c.sendMessages();c.sendMessages();
 assert.equal(queue.rows[1][9],status.unconfirmed);assert.notEqual(answer.rows[1][2],status.posted);assert.equal(posts.length,1);
});

for(const lang of ['ja','en']){
 test(lang+' 未解決の返却によるクリア拒否は例外本文だけで管理画面に伝わる',()=>{
  const {c,queue,tab,email}=setup(lang);
  c.prepareSendData();
  tab('errors').appendRow(['old','送信シート',2,email,'送信確認待ち','SEND_RECORD_ERROR','投稿ID: old']);
  for(const action of ['clearSend','clearErrors']){
   const config=c.getConfig_(),revision=c.adminActionRevision_(action,config);
   assert.throws(()=>c.runAdminAction(action,{confirmed:true,revision},c.getConfigRevision_(config),lang),
    error=>/^\[TURRET:UNRESOLVED\]/.test(error.message));
   assert.equal(queue.rows.length,2);
   assert.equal(tab('errors').rows.length,2);
  }
  assert.throws(()=>c.assertErrorLogClearable_(c.getAppSpreadsheet_(),c.getConfig_()),
   error=>error.turretClearBlocked&&!error.message.includes('[TURRET:'));
 });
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
  c.Classroom.Courses.Announcements.get=(courseId,id)=>({courseId,id,text:posts[0][2],state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}});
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
 test(lang+' 任意列や本文に旧日本語の固定名を使っても混同しない',()=>{
  const config=validConfig(),name='名前';
  config.replyBodyHeader='送信状態';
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
 test(lang+' 空のブックでは旧画面が言語を指定しても英語のタブを再利用する',()=>{
  const {c,ss,props,sheets}=adminEnvironment({config:null});
  ss.insertSheet('Blank');
  const d=c.getAdminConsoleData();
  assert.equal('canChooseSheetLanguage' in d,false);
  const result=c.runAdminAction('initialize',{sheetLanguage:lang,spreadsheetId:ss.getId()},d.revision,lang).data;
  assert.equal(result.sheetLanguage,'en');assert.equal('canChooseSheetLanguage' in result,false);
  const posts=sheets.get('Feedback posts');
  c.runAdminAction('initialize',{spreadsheetId:ss.getId()},result.revision,lang);
  assert.equal(sheets.get('Feedback posts'),posts);assert.equal(c.sheetLanguage_(ss),'en');
  assert.equal(props.has('TURRET_SHEET_LANG_'+ss.getId()),false);
 });
 test(lang+' 独立GASの新規作成も英語固定',()=>{
  const {c,ss,props}=adminEnvironment({config:null});let created=0;
  c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.invalid'});
  c.SpreadsheetApp.getActiveSpreadsheet=()=>null;
  c.SpreadsheetApp.create=()=>{created++;return ss;};
  c.SpreadsheetApp.openById=()=>ss;
  ss.setSpreadsheetTimeZone=zone=>assert.equal(zone,'Asia/Tokyo');
  c.createWebOperation('Demo',lang);assert.equal(created,1);
  assert.equal(props.has('TURRET_SHEET_LANG_'+ss.getId()),false);
  assert.equal(c.sheetLanguage_(ss),'en');
 });
}
test('旧日本語・回答だけ・別のブックで新規選択を受理しない',()=>{
 const {ss,c,sheets}=adminEnvironment({config:null});
 const blank=c.getAdminConsoleData();
 assert.throws(()=>c.runAdminAction('initialize',{sheetLanguage:'en',spreadsheetId:'different'},blank.revision));
 assert.equal(sheets.size,0);
 const answer=ss.insertSheet('Answers');answer.rows=[['Timestamp','Email Address']];
 assert.equal('canChooseSheetLanguage' in c.getAdminConsoleData(),false);
 assert.throws(()=>c.runAdminAction('initialize',{sheetLanguage:'en',spreadsheetId:ss.getId()},blank.revision));
 assert.equal(sheets.size,1);
 ss.insertSheet('生徒一覧').rows=[['No','メールアドレス','名前','クラス名','コースID','studentId']];
 const d=c.getAdminConsoleData();
 assert.equal('canChooseSheetLanguage' in d,false);assert.equal(d.recoveryRequired,true);
});

test('保存済みの日本語メニューを英語タブでも維持する',()=>{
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
