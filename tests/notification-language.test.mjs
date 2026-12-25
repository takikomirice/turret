import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {setup} from './helpers/delivery-environment.mjs';
import {adminEnvironment,validConfig} from './helpers/admin-environment.mjs';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';

const mixed=/[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}\u3000-\u303f\uff01-\uffef\u30fb-\u30fc]/u;
const english=s=>assert.doesNotMatch(s,mixed);
const preference=(e,language)=>e.userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language,theme:'system'}));
const menu=e=>{
 const entries=[],m={addItem(label,handler){entries.push([label,handler]);return this;},addToUi(){}};
 e.c.SpreadsheetApp.getUi=()=>({createMenu(title){entries.push([title]);return m;}});
 e.c.onOpen();return entries;
};

test('ブラウザのないメニューは保存設定、利用者ロケールの順で選ぶ',()=>{
 const old=setup('ja'),fresh=adminEnvironment({config:null});
 old.c.Session.getActiveUserLocale=()=> 'en-GB';
 const ja=menu(old);assert.equal(ja[0][0],'操作画面');
 preference(old,'en');const en=menu(old);english(JSON.stringify(en));
 assert.deepEqual(en.map(x=>x[1]),ja.map(x=>x[1]));
 for(const locale of ['ja-JP','ja','en-US','fr','jargon']){
  fresh.c.Session.getActiveUserLocale=()=>locale;
  assert.equal(menu(fresh)[0][0],['ja-JP','ja'].includes(locale)?'操作画面':'Turret');
 }
});
test('ロケールを取得できない初回メニューは英語で、日本語設定は日本語を維持する',()=>{
 const fresh=adminEnvironment({config:null}),old=setup('ja');
 for(const getLocale of [undefined,()=>'',()=>{throw Error('unavailable');}]){
  fresh.c.Session.getActiveUserLocale=old.c.Session.getActiveUserLocale=getLocale;
  assert.equal(menu(fresh)[0][0],'Turret');
  assert.equal(menu(old)[0][0],'操作画面');
 }
});
test('新規・接続済みのリンク、権限案内と成績メニューのエラーを英語で表示する',()=>{
 const e=setup('en'),{c,ss}=e;preference(e,'en');
 c.HtmlService={createHtmlOutput:body=>({body,setWidth(){return this;},setHeight(){return this;}})};
 let output;
 c.SpreadsheetApp.getUi=()=>({showModelessDialog(h,title){output=h.body+title;}});
 for(const url of [null,'https://script.google.com/macros/s/test/exec']){
  c.ScriptApp.getService=()=>({getUrl:()=>url});c.rememberWebConsoleUrl_();
  for(const open of [c.connectWebConsole,c.connectScoringConsole,c.openScoringRuleEditor]){
   open();english(output);assert.match(output,url?/Copy URL/:/Deploy/);
  }
 }
 ss.getActiveSheet=()=>({getActiveRange:()=>null});ss.toast=(text,title)=>{output=text+title;};
 c.gradeAdoptRow();english(output);assert.match(output,/one response/i);
 c.Session.getActiveUser=()=>({getEmail:()=> 'other@example.invalid'});
 assert.throws(()=>c.doGet(),/deploy/i);
});
for(const kind of ['templates','bundle'])test(kind+' の警告はルール番号と出力番号を保ち、英語だけで読める',()=>{
 const {c}=scoringEnvironment({config:null});c.withAppLock_(()=>c.initializeSheetsUnlocked_('en'));
 english(JSON.stringify(c.getConfig_()));
 const file=JSON.parse(c.exportConfigurationFile(kind,false).json);
 const rule={conditions:['>=2','','','',''],outputs:['','Good {slot1}',''],enabled:true,outputVisible:[true,true,true]};
 const pack=kind==='bundle'?file.templates:file;
 pack.templates=[{name:'Science',scorePolicy:Array.from({length:5},()=>({mode:'list',values:[1,2,3]})),rules:[rule,rule]}];
 const json=JSON.stringify(file),en=c.inspectConfigurationFile('auto',json,'en'),ja=c.inspectConfigurationFile('auto',json,'ja');
 english(en.summary+en.warnings.join(' '));assert.match(en.warnings[0],/Science.*Rule 1.*Rule 2.*Output 2/i);
 assert.match(ja.warnings[0],/ルール1と2の出力2/);assert.equal(ja.revision,en.revision);
});
for(const language of ['ja','en'])test(language+' 呼びかけは共有言語で固定し、診断・投稿確認・再送・自動実行が一致する',()=>{
 const config=validConfig();config.messageTemplate='Good work, {student_name}! Keep $&.';
 for(const resend of [false,true]){
  const e=setup(language,config),{c,answer,tab,posts}=e;
  answer.rows[1][1]=tab('students').rows[1][3]='Alex Sample';
  e.toggle();
  const greeting=language==='ja'?'Alex Sampleさんへ(個別メッセージ)':'To Alex Sample (private message)';
  const expected=greeting+'\n\nGood work, Alex Sample! Keep $&.';
  assert.equal(c.previewReplyTemplate(c.getConfig_(),'en').text,expected);
  const diagnostic=c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()),'en');
  assert.equal(diagnostic.samples[0].body,expected);
  c.prepareSendData();
  if(resend){
   const api=c.Classroom.Courses.Announcements,post=api.create;
   api.create=()=>{throw Error('timeout');};c.sendMessages();api.create=post;
   const item=c.getFormConsoleData({overview:true}).recovery.items[0];
   assert.equal(item.postText,expected);preference(e,language);
   c.recoverReturn({row:item.row,revision:item.revision,action:'resend'},'en');
  }else c.withAppLock_(()=>c.sendMessagesUnlocked_(null,true));
  c.sendMessages();
  assert.deepEqual(posts,[['course-a','id',expected]]);
  const record=c.getManagedRecords_().find(r=>r.kind==='announcement');
  assert.equal(record.postId,'post-1');if(language==='en')english(record.title);
 }
});

test('管理画面で配付言語を変更した直後に予約監視のトリガーを作成しない',async()=>{
 const {c,mail,posts}=setup('ja');
 c.saveManagedRecord_({id:'form:test',kind:'form',stage:'registered',openState:'waiting'});
 let timers=0;c.ensureManagedPublicationTimer_=()=>{timers++;return {registered:true};};
 const ui=vm.createContext({structuredClone,console,admin:c.getAdminConsoleData(),
  turretDisplay:{language:'en',languageLabels:{ja:'日本語',en:'English'},text:(key,args)=>c.text_('en',key,args)},
  invoke:async(name,...args)=>c[name](...args)});
 vm.runInContext(readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),ui);
 vm.runInContext("state.data=admin;state.panel='maintenance';readCurrent=status=render=renderUpdatedForms=()=>{};requireSaved=()=>true;confirmAction=async()=>true;task=fn=>fn();rpc=invoke;globalThis.document={getElementById:id=>id==='contentLanguage'?{value:'en'}:null,querySelectorAll:()=>[]}",ui);
 await ui.runAction('sheetNotes');
 assert.equal(vm.runInContext('state.formsError',ui),'');
 assert.equal(vm.runInContext('state.forms.defaults.titlePattern',ui),'{class_label} Lesson reflection');
 assert.equal(timers,0);assert.equal(posts.length,0);assert.equal(mail.length,0);
 c.getFormConsoleData({watchPublications:true});assert.equal(timers,1);
});

for(const language of ['ja','en'])test(language+' 投稿後の記録エラーは記録修正だけを案内し、再送を勧めない',()=>{
 const {c,tab,queue,email,status,ss}=setup(language);
 c.prepareSendData();queue.rows[1][9]=status.unconfirmed;
 tab('errors').appendRow(['old','Feedback posts',2,email,status.unconfirmed,'SEND_RECORD_ERROR','old']);
 const snapshot=c.returnSnapshot_(c.getConfig_(),c.getManagedRecords_(),ss);
 assert.equal(snapshot.issues.get(2).kind,'record');
 const m=c.reminderMessage_(snapshot,[]);
 assert.match(m.body,language==='ja'?/投稿済みとして記録する/:/Mark as posted/);
 assert.doesNotMatch(m.body,/この1件だけ再送|Resend this post only/);
});

function snapshot(n,causes=[],name='Grade 7'){
 const tab={className:name,ungraded:n,waiting:0,review:causes.length};
 return {overview:{...tab,tabs:[tab]},countsByCause:new Map([[tab,new Map(causes.map(k=>[k,1]))]])};
}
test('ブラウザなしで保存希望とパックだけから通知言語を決め、ブックやロケールで補わない',()=>{
 for(const withJa of [true,false]){
  const e=adminEnvironment({withJa}),{c}=e;
  c.Session.getActiveUserLocale=()=>{throw Error('no browser');};
  const message=n=>c.reminderMessage_({...snapshot(n),language:'ja'},[]);
  assert.equal(c.notificationLanguage_('ja'),'en');
  assert.equal(message(1).subject,'[Turret] 1 ungraded response');
  preference(e,'ja');
  for(const n of [1,2]){
   const m=message(n);
   assert.equal(m.subject,withJa?'【Turret】未採点'+n+'件':'[Turret] '+n+' ungraded response'+(n===1?'':'s'));
   assert.match(m.body,withJa?/採点画面で未採点/:/Grade these responses in Grading/);
  }
  const issues=c.reminderMessage_(snapshot(0,['verify','conflict']),[]);
  assert.match(issues.body,withJa?/投稿IDを再照合/:/Recheck post IDs/);
  assert.match(issues.body,withJa?/再送せず/:/Do not resend/);
  assert.doesNotMatch(issues.body,/この1件だけ再送|Resend this post only/);
 }
});
test('仏語の保存設定を実行者の件名・次の行動・即時通知に使い、欠落キーだけ英語に戻す',()=>{
 const e=adminEnvironment({withJa:false}),{c}=e,mail=[];
 c.turretLanguagePack_=()=>({language:'fr',label:'Français',messages:{
  'notification.totals':'[Turret FR] {title}','notification.grade':'Ouvrez la notation.','notification.alertSubject':'À vérifier'
 }});
 preference(e,'fr');assert.equal(c.notificationLanguage_('ja'),'fr');
 const m=c.reminderMessage_(snapshot(2),[]);
 assert.equal(m.subject,'[Turret FR] 2 ungraded responses');assert.match(m.body,/Ouvrez la notation/);
 c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.invalid'});
 c.GmailApp={sendEmail:(...args)=>mail.push(args)};c.alertReturnOwner_('MISMATCH','ja');
 assert.deepEqual(mail[0].slice(0,2),['owner@example.invalid','À vérifier']);assert.match(mail[0][2],/Do not resend/);
});
test('通知では60文字までの安全なクラス名を表示し、長すぎる名前は件数を保って伏せる',()=>{
 const {c}=setup('en');
 for(const lang of ['ja','en']){
  const name=(lang==='ja'?'理':'A').repeat(60);
  for(const extra of ['', 'B']){
   const message=c.reminderMessage_(snapshot(7,['duplicate'],name+extra),[],true,lang);
   const className=extra?c.text_(lang,'notification.fallbackClass'):name;
   assert.ok(message.body.includes(c.text_(lang,'notification.repeats',{className,ungraded:7,sets:1})));
   if(extra)assert.ok(!message.body.includes(name));
  }
 }
});
test('日英で同数の未採点、重複組、投稿結果不明を伝え、リンクと個人情報は伏せる',()=>{
 const {c}=setup('en');
 for(const n of [0,1,2])for(const details of [false,true]){
  const s=snapshot(n),msg=c.reminderMessage_(s,[],details,'en');
  if(!n){assert.equal(msg,null);continue;}
  english(msg.body+msg.subject);assert.match(msg.subject,new RegExp(n+' ungraded response'+(n===1?'\\b':'s')));
  assert.match(c.reminderMessage_(s,[],details,'ja').subject,new RegExp('未採点'+n+'件'));
  assert.match(msg.body,/JST/);assert.equal(msg.body.includes('Grading'),details);
 }
 const s=snapshot(1,['duplicate','unknown','save','verify','conflict'],'https://secret.invalid/a@example.invalid');
 const m=c.reminderMessage_(s,[],true,'en');english(m.body);
 assert.match(m.body,/1 additional set/);assert.match(m.body,/on hold/i);assert.match(m.body,/Classroom/);assert.match(m.body,/Save all/);
 assert.doesNotMatch(m.body,/secret|https?:|@/);
 assert.doesNotMatch(c.reminderMessage_(s,[],false,'en').body,/Grading|Classroom|Save all/);
});
test('429 で未着手と制限を区別し、詳細オフで再開手順を出さない',()=>{
 const {c}=setup('en'),s=snapshot(0);s.overview.waiting=s.overview.tabs[0].waiting=2;
 const runs=[{kind:'delivery',status:'stopped',rateLimited:true,remaining:2,message:'private@example.invalid'}];
 const body=c.reminderMessage_(s,runs,true,'en').body;english(body);
 assert.match(body,/2 posts.*1 hit.*1 wasn’t attempted/);assert.match(body,/Review posts/);assert.doesNotMatch(body,/private|@/);
 assert.doesNotMatch(c.reminderMessage_(s,runs,false,'en').body,/Review posts|→/);
});
for(const language of ['ja','en'])test(language+' 実行者の言語と定期メールの同日抑止、宛先変更、結果不明、即時通知の抑止を独立させる',()=>{
 const e=setup(language),{c,answer,mail,triggers,props}=e;
 e.useActualAutomation();c.assertAdminReadyForAutomation_=()=>{};answer.rows[1][3]='';
 let day='2026-12-22';c.Utilities.formatDate=()=>day;
 c.ScriptApp.newTrigger=handler=>({timeBased(){return this;},atHour(){return this;},everyDays(){return this;},inTimezone(){return this;},
  create(){const uid=c.Utilities.getUuid(),t={getUniqueId:()=>uid,getEventType:()=>'CLOCK',getHandlerFunction:()=>handler};triggers.push(t);return t;}});
 c.configureAutomation({...c.getAutomationSchedule_(),reminderEnabled:true},c.getAutomationState().revision,false,c.getConfigRevision_(c.getConfig_()));
 const fire=()=>c.managedAutomationReminder_({triggerUid:triggers[2].getUniqueId()});
 fire();e.toggle();fire();assert.equal(mail.length,1);
 const check=(s,l)=>l==='en'?english(s):assert.match(s,/未採点|投稿/);
 check(mail[0].slice(1).join(' '),language);
 day='2026-12-23';fire();assert.equal(mail.length,2);check(mail[1].slice(1).join(' '),language==='ja'?'en':'ja');
 c.alertReturnOwner_('MISMATCH','secret@example.invalid');preference(e,language);c.alertReturnOwner_('MISMATCH','private');
 assert.equal(mail.length,3);assert.doesNotMatch(mail[2][2],/@|https?:/);check(mail[2][2],language==='ja'?'en':'ja');
 let attempts=0;c.GmailApp.sendEmail=()=>{attempts++;throw Error('timeout');};
 day='2026-12-24';fire();fire();assert.equal(attempts,1);
 day='2026-12-25';props.set('APP_CONFIG',JSON.stringify({...c.getConfig_(),reminderTo:['new@example.invalid']}));fire();assert.equal(attempts,1);
});

test('新規英語ブックの実際の設定・フォーム初期値・投稿予定・ヘルプ・動的な件数に和文を混在させない',()=>{
 const {c}=scoringEnvironment({config:null});c.withAppLock_(()=>c.initializeSheetsUnlocked_('en'));
 const {admin,automation}=c.getAdminConsoleSnapshot();
 const ui=vm.createContext({structuredClone,console,turretDisplay:{language:'en',text:(key,args)=>c.text_('en',key,args)},admin:admin.value,automation:automation.value,forms:c.getFormConsoleData()});
 const html=readFileSync('Setting.html','utf8');
 assert.match(html,/data-display="language" data-copy-title="common.menuLanguage"/);
 assert.match(c.text_('en','common.menuLanguage'),/Reopen the spreadsheet/);
 vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),ui);
 vm.runInContext("state.data=admin;state.forms=forms;state.automation=automation;state.columns={legacy:[],missing:{Score:2,Grade:1},known:['Grade','Score'],outputs:[]}",ui);
 english(JSON.stringify(ui.defaultFormDraft()));
 english(ui.renderAutomation());english(ui.columnMessages());
 english(ui.scheduleDisplay('2026-12-24T05:45:00.000Z'));
 assert.match(ui.scheduleDisplay('2026-12-24T05:45:00.000Z'),/14:45.*JST/);
});

test('英語の送信エラーと確認メモは英語で、旧試行の日本語メモも確認待ちのまま保護する',()=>{
 const {c,queue,tab,posts}=setup('en');
 c.prepareSendData();
 const api=c.Classroom.Courses.Announcements,post=api.create;
 const cell=queue.getRange(2,10);cell.setNote('Keep this note');
 api.create=()=>{throw Error('投稿先不明 secret@example.invalid');};c.sendMessages();api.create=post;
 const message=tab('errors').rows[1][6];english(message);assert.match(message,/Classroom/);assert.doesNotMatch(message,/secret/);
 const note=cell.getNote(),trial=c.returnEvidence_(note);assert.ok(trial.attempt);
 assert.match(note,/Keep this note/);english(note);
 cell.setNote('Keep this note\nTurret返却確認 '+JSON.stringify(trial));
 c.sendMessages();assert.equal(posts.length,0);assert.equal(c.returnEvidence_(cell.getNote()).attempt,trial.attempt);
});

test('英語ブックで名簿の不一致と既存の再試行メモを保護し、修復後に一度だけ送る',()=>{
 const {c,tab,answer,email,posts}=setup('en');
 const roster=tab('students'),cell=answer.getRange(2,3);cell.setNote('Teacher note');
 roster.rows[1][1]='missing@example.invalid';c.prepareSendData();
 assert.equal(tab('errors').rows[1][6],'Check the course ID in Response mapping against Students: '+answer.name+' / course-a');
 assert.match(cell.getNote(),/Teacher note/);
 assert.doesNotMatch(cell.getNote(),/準備未完了/);
 const key=c.makeResponseKey_(c.getAppSpreadsheet_().getId(),answer.name,2);
 cell.setNote('Teacher note\nturret:準備未完了 '+JSON.stringify([key,email])+' roster');
 roster.rows[1][1]=email;c.prepareSendData();c.sendMessages();c.sendMessages();
 assert.equal(posts.length,1);assert.equal(cell.getNote(),'Teacher note');
});

test('英語画面の投稿確認と最終確認では日本語ブックの実際の呼びかけを保持し、操作案内だけ英語にする',async()=>{
 const {c}=setup('ja');
 const postText='Alex Sampleさんへ(個別メッセージ)\n\nOriginal <message>';
 const ui=vm.createContext({postText,structuredClone,console,turretDisplay:{language:'en',text:(key,args)=>c.text_('en',key,args)}});
 vm.runInContext(readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),ui);
 vm.runInContext("state.forms={recovery:{items:[{name:'Alex Sample',className:'Science',kind:'unknown',postText,body:'Original <message>',email:'test@example.invalid'}]}};globalThis.document={getElementById:()=>({close(){}})};rpc=async()=>'';showReturnDialog=(t,b)=>globalThis.review=b;confirmAction=async(t,s)=>{globalThis.summary=s;return false;}",ui);
 await ui.recoveryAction('open',0);
 assert.match(ui.review,/Alex Sampleさんへ.*\s+Original &lt;message&gt;/);assert.match(ui.review,/Decide later/);
 for(const action of ['resend','sent']){
  await ui.recoveryAction(action,0);assert.ok(ui.summary.includes(postText),ui.summary);assert.match(ui.summary,/Classroom/);
 }
});
test('英語ブックの直接実行でも削除前に影響を示し、キャンセルでデータを維持する',()=>{
 const {c,queue}=setup('en'),alerts=[];
 c.SpreadsheetApp.getUi=()=>({alert:(...a)=>{alerts.push(a.slice(0,2).join(' '));return 0;},ButtonSet:{OK_CANCEL:1},Button:{OK:1}});
 c.prepareSendData();const before=JSON.stringify(queue.rows);
 c.clearSendSheet();assert.equal(JSON.stringify(queue.rows),before);
 english(alerts.at(-1));assert.match(alerts.at(-1),/unposted|not posted/i);
 c.sendMessages();english(alerts.at(-1));assert.match(alerts.at(-1),/Posted: 1/);
});

test('新規英語環境の診断表示と各種通知には和文記号や例外を混在させない',()=>{
 const {c}=setup('en');
 const ui=vm.createContext({structuredClone,console,turretDisplay:{language:'en',text:(key,args)=>c.text_('en',key,args)}});
 vm.runInContext(readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),ui);
 vm.runInContext("state.diagnostic={status:'ok',samples:[{name:'Alex Sample',className:'Science',saved:true,body:'To Alex Sample (private message)'}]}",ui);
 english(ui.renderDiagnostics());
 const s=snapshot(2,['save','roster','date','mapping','body','header','error','other','verify','conflict','duplicate','unknown']);
 s.overview.publicationProblems=1;s.overview.orphan=2;
 const result=c.reminderMessage_(s,[{kind:'delivery',status:'error',message:'例外 private@example.invalid'}],true,'en');
 english(result.body);assert.doesNotMatch(result.body,/Unable to display|private|example|http/);
 for(const action of ['Resend this post only','Mark as posted','Decide later','Manage → Check post','Recheck post IDs'])assert.ok(result.body.includes(action),action);
 assert.match(result.body,/2 ungraded responses and 1 additional set/);
 c.Date=class extends Date{static now(){return Date.parse('2026-12-22T15:10:00Z');}};
 assert.match(c.reminderMessage_(s,[],true,'en').body,/2026-12-23 00:10 JST/);
});

test('英語ブックのフォーム登録で対応表のメモは英語のまま、教師が変更したら再登録しても維持する',()=>{
 const {c,ss,sheets}=scoringEnvironment({config:null});
 ss.getName=()=> 'Science';
 c.withAppLock_(()=>c.initializeSheetsUnlocked_('en'));
 const names=c.sheetSchema_('en').names;
 sheets.get(names.classes).rows.push(['Science','100','1']);
 const record={sheetName:'Form responses A',className:'Science',courseId:'100',input:{prefix:'Form responses',emailHeader:'Email Address',nameHeader:'Name',statusHeader:'Posting status',additionalColumns:[]}};
 const register=()=>c.withAppLock_(()=>c.registerManagedSource_(record));
 register();const row=sheets.get(names.mapping).rows[1];
 assert.equal(row[5],'Created by Turret');
 row[5]='先生のメモ';register();assert.equal(sheets.get(names.mapping).rows[1][5],'先生のメモ');
});
