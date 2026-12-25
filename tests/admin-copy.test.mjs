import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment} from './helpers/admin-environment.mjs';
const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function model(language){
 const {c:s}=adminEnvironment();
 const c=vm.createContext({console,structuredClone,setTimeout,clearTimeout,turretDisplay:{language,text:(k,p)=>s.text_(language,k,p),paint(){}}});
 const run=code=>vm.runInContext(code,c);
 run(script.replace(/boot\(\);\s*$/,''));
 run("state.data={config:{fields:[],gradeScale:[],messageTemplate:'',formSources:[],formSheetNamePrefix:[],reminderTo:[]},revision:'r',counts:{pendingSend:2,reviewSend:1,sendRows:3},sheets:[],progress:requiredSteps.map(id=>({id,state:id==='template'?'pending':'complete',detail:''}))};state.automation={schedule:{importHour:5,deliveryHour:8,reminderHour:16,reminderEnabled:false}};state.forms={classes:[],defaults:{},records:[],overview:{review:1,waiting:2,returned:0,ungraded:0,tabs:[]},recovery:{items:[{kind:'unknown',row:2,name:'先生原文',className:'1年A組',body:'投稿',revision:'t',email:'fake@example.invalid'},{kind:'blocked',className:'X',name:'Y'}]}};");
 if(language==='en')run("state.forms.defaults={titlePattern:'English template',emailHeader:'Email',nameHeader:'Name',statusHeader:'Posting status'};state.data.statusHeader='Posting status';");
 return run;
}
for(const lang of ['ja','en']){
 const en=lang==='en';
 test(lang+' クリアを拒否したら、例外原文を出さずに管理での確認を案内する',()=>{
  const run=model(lang);
  const message=run("adminFailure(Error('Error: [TURRET:UNRESOLVED] fake@example.invalid'),'runAdminAction').message");
  assert.match(message,en?/cannot clear.*Manage/:/クリアできません.*管理/);
  assert.doesNotMatch(message,/fake@|TURRET:/);
 });
 test(lang+' 回答だけのブックでは元の回答を残し、新規の運用先と区別する',()=>{
  const run=model(lang);
  const msg=run("adminFailure(Error('Error: [TURRET:UNKNOWN_BOOK] fake@example.invalid'),'runAdminAction').message");
  assert.match(msg,en?/blank spreadsheet/:/空のブック/);
  assert.match(msg,en?/won’t automatically connect/:/自動.*接続されません/);
  assert.doesNotMatch(msg,/fake@|フォームの準備で|in Forms/);
 });
 test(lang+' 初回と日程・配布、未設定のメッセージを案内',()=>{
  const run=model(lang);
  for(const id of ['prepare','forms','publish','sources','classes','fields','template']){
   const markup=run("renderStep('"+id+"')");
   assert.ok(markup.length);
   if(en)assert.doesNotMatch(markup,/[\u3041-\u3096]/,id);
  }
  const setup=run('renderAutomation()');
  assert.match(setup,en?/Message/i:/メッセージ/);
  assert.doesNotMatch(setup,/手順1/);
  assert.match(setup,/data-command="automation-start" disabled/);
 });
 test(lang+' 管理とメンテナンスは未投稿、結果不明、宛先変更の対応を区別',()=>{
  const run=model(lang),html=run('renderMaintenance()');
  assert.match(html,en?/Check post/i:/投稿を確認/);
  assert.match(html,en?/recipient/i:/送信先|宛先/);
  assert.match(html,en?/waiting|not posted|pending/i:/送信待ち/);
  assert.match(html,/先生原文/);
  const clear=run("actionSummary('clearSend')");
  assert.match(clear,en?/cannot clear|blocked|stops/i:/停止|クリアできません/);
  assert.match(clear,en?/not .*recreat/i:/再作成されません/);
  assert.match(clear,en?/history/i:/履歴/);
 });
 test(lang+' 保留・記録・再送の確認とキャンセル',async()=>{
  const run=model(lang);
  run("let calls=[],dialog=[],ok=false;globalThis.document={getElementById:()=>({close(){}})};showReturnDialog=(...args)=>dialog=args;confirmAction=async(...args)=>{dialog=args;return ok};rpc=async(...args)=>{calls.push(args);return {}};task=fn=>fn();refresh=status=()=>{};");
  await run("recoveryAction('open',0)");
  assert.match(run("dialog.join(' ')"),en?/Decide later/i:/保留にする/);
  assert.deepEqual(Array.from(run("calls.map(r=>r[0])")),['getReturnCourseLink']);
  for(const action of ['sent','resend']){
   await run("ok=false;calls=[];recoveryAction('"+action+"',0)");
   assert.equal(run('calls.length'),0);
   assert.match(run("dialog.join(' ')"),action==='sent'?(en?/Nothing will be sent to the student/i:/再送しません|再送はありません|投稿しません/):(en?/only|one post/i:/だけ|のみ/));
   await run("ok=true;recoveryAction('"+action+"',0)");
   assert.deepEqual(structuredClone(run('calls')),[['recoverReturn',{action,row:2,revision:'t'}]]);
  }
 });
}
test('未知の例外は原文を表示しない',async()=>{
 const run=model('en');
 await run("let shown='';status=t=>shown=t;setBusy=()=>{};task(async()=>{throw new Error('fake@example.invalid')})");
 assert.doesNotMatch(run('shown'),/fake@/);
 assert.match(run('shown'),/try|refresh/i);
});
test('一括操作の個別エラー、保存済みエラーと既知コードを安全に表示する',async()=>{
 const run=model('en');
 run("state.forms.records=[{stage:'registered',kind:'form',id:'a',className:'投稿',label:'原文',lastError:'student@example.invalid',closeError:'student@example.invalid'}]");
 const form=run("renderFormRecords('prepare')");
 assert.doesNotMatch(form,/student@/);
 assert.match(form,/原文/);
 const result=run("adminResponse('previewPublicationEdits',{results:[{id:'one',error:'student@example.invalid'},{id:'two',error:'[TURRET:STALE] student@example.invalid'}]})");
 assert.match(result.results[0].error,/confirm/i);
 assert.match(result.results[1].error,/data changed/i);
 assert.doesNotMatch(JSON.stringify(result),/student@/);
 assert.match(run("adminFailure({code:'PERMISSION_DENIED',message:'[TURRET:STALE] student@example.invalid'}).message"),/permissions/);
});
test('日英の資料変更では表示文で分類せず、クラス名、トピック名と本文を保つ',()=>{
 const run=model('en');
 run("let preview={targets:[{label:'国語A',changes:['旧ラベル','旧ラベル'],changeFields:['topicName','remoteBody'],changeValues:[['前','新'],['本文','投稿済み']]}]}");
 assert.match(run("materialTopicSummary({topicChange:true,topicName:'新'},preview)"),/国語A.*Topic.*前.*新/);
 assert.match(run("remoteMaterialDifferencesSummary(preview)"),/国語A.*Classroom.*本文.*投稿済み/);
});
test('通知先の変更は自動実行の開始確認に反映し、キャンセルしたら登録しない',async()=>{
 const run=model('en');
 await run("let args,calls=[];state.data.progress.forEach(p=>p.state='complete');state.data.config.reminderTo=['test@example.invalid'];state.automation.schedule.reminderEnabled=true;state.automation.enabled=true;readCurrent=()=>{};rpc=async method=>calls.push(method);confirmAction=async(...values)=>{args=values;return false;};configureSchedule(false)");
 assert.match(run('args[1]'),/test@example\.invalid/);
 assert.match(run('args[1]'),/posts feedback to students every day/);
 assert.equal(run('args[2]'),'Update automation');
 assert.equal(run('calls.length'),0);
});
test('送信前の診断で未知の例外を伏せ、表示言語を使う',()=>{
 const {c}=adminEnvironment();
 c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=>"teacher@example.invalid"});
 c.saveDisplayPreferences({language:'en',theme:'light'});
 c.validateAppConfig_=()=>{throw Error('student@example.invalid')};
 const d=c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()));
 assert.equal(d.status,'error');
 assert.doesNotMatch(JSON.stringify(d.checks),/student@|[ぁ-龠]/);
});

test('確認待ち、投稿ID待ち、記録の矛盾には再送指示を渡さない',async()=>{
 const run=model('en');
 run("let calls=[];rpc=async(...args)=>calls.push(args);confirmAction=async()=>true;state.data.sendName='送信シート';state.data.statusHeader='送信状態';state.data.notPosted='未'");
 for(const kind of ['blocked','verify','record','conflict','error']){
  await run("state.forms.recovery.items[0].kind='"+kind+"';recoveryAction('resend',0)");
 }
 assert.equal(run('calls.length'),0);
 assert.match(run('renderMaintenance()'),/送信シート \/ 送信状態 \/ 未/);
 assert.match(run('renderMaintenance()'),/Don’t resend or edit the status/);
});

test('未保存の表示言語をプレビューへ渡す。差し込み名と先生の列名は書き換えない',()=>{
 const run=model('en');
 assert.match(run("renderStep('forms')"),/\{class_label\}/);
 assert.match(run("renderStep('template')"),/\{student_name\}/);
 assert.match(run("state.data.config.emailHeader='先生の列';renderStep('fields')"),/先生の列/);
 const {c}=adminEnvironment();
 const config=c.getConfig_();
 config.messageTemplate='{student_name} 本文 {class_name}';
 const example=c.previewReplyTemplate(config,'en');
 assert.match(example.text,/Alex Sample.*本文.*Sample class/s);
 assert.match(c.previewReplyTemplate(config,'ja').text,/山田 太郎（例）.*本文.*サンプル授業/s);
});

test('0、1、2件で英語の行数とクラス数を区別する',()=>{
 const run=model('en');
 for(const n of [0,1,2]){
  assert.equal(run('rowCount('+n+')'),n+(n===1?' row':' rows'));
  assert.equal(run('classCount('+n+')'),n+(n===1?' class':' classes'));
 }
});
