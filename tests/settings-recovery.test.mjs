import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {setup} from './helpers/delivery-environment.mjs';
import {adminEnvironment,sourceId,validConfig} from './helpers/admin-environment.mjs';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const source={'Code.gs':read('Code.gs'),'Administration.gs':read('Administration.gs'),'Ja.gs':read('Ja.gs')};
const script=read('Setting.html')
  .match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
const raw='内部診断原文 PRIVATE_204 teacher@example.invalid';
function screen(language){
  const {c:server}=adminEnvironment({source});
  const region={dataset:{}};
  const c=vm.createContext({structuredClone,console,
    turretDisplay:{language,text:(key,args)=>server.text_(language,key,args)},
    document:{getElementById:id=>id==='statusRegion'?region:null}});
  const run=code=>vm.runInContext(code,c);
  run(script);
  return {server,c,run,region};
}
for(const lang of ['ja','en']){
  const en=lang==='en';
  for(const side of ['admin','automation'])test(lang+' '+side+' 再取得だけ失敗したら適用済みのまま原文を伏せる',async()=>{
    const {server,c,run,region}=screen(lang);
    const calls=[];
    server.getAdminConsoleDataUnlocked_=()=>({});
    server[side==='admin'?'getAdminConsoleDataUnlocked_':'getAutomationStateUnlocked_']=()=>{throw Error(raw)};
    // 適用成功と画面周辺だけを代替。部分失敗の生成から表示まで本体の処理を使う。
    const runRpc={withSuccessHandler(ok){
      return {withFailureHandler(fail){return {
        applyConfigurationFile(){calls.push('apply');ok({})},
        getAdminConsoleSnapshot(){
          calls.push('refresh');
          try{ok(server.getAdminConsoleSnapshot())}catch(e){fail(e)}
        }
      }}};
    }};
    c.google={script:{run:runRpc}};
    Object.assign(c,{setBusy(){},readCurrent(){},requireSaved:()=>true,confirmAction:async()=>true,
      acceptData(){},render(){},refreshHeadersInBackground:async()=>{}});
    run("state.data={};state.profile={kind:'scoring',inspection:{summary:'demo'},json:'{}'}");
    await run('applyProfile()');
    assert.equal(run('state.profile'),null);
    const first=region.textContent;
    await run('applyProfile()'); // 再度イベントが来ても適用を繰り返さない
    assert.equal(region.textContent,first);
    assert.deepEqual(calls,['apply','refresh']);
    assert.match(region.textContent,en?/settings (?:were |have been )?applied/i:/設定.*適用し|適用済み/);
    assert.match(region.textContent,en?/refresh/i:/状態を更新|再取得/);
    assert.doesNotMatch(region.textContent,/内部診断原文|PRIVATE_204|teacher@|再適用してください|再実行してください|please apply again/i);
    if(en)assert.doesNotMatch(region.textContent,/[一-龠ぁ-んァ-ヶ]/);
  });
  test(lang+' 復元未完了は自動実行を停止し、ファイル不備と区別する',()=>{
    const {c}=screen(lang);
    const message=s=>c.adminFailure(Error(s+raw),'applyConfigurationFile').message;
    const file=message('JSONを読み取れません。書き出したファイルを選んでください。');
    const restore=message('設定JSONの適用に失敗し、復旧も完了していません。自動実行を停止し、設定JSONと内部設定を確認してください。');
    assert.match(file,en?/file|JSON/i:/ファイル|JSON/);
    assert.doesNotMatch(file+restore,/PRIVATE_204|内部診断原文|teacher@/);
    assert.match(restore,en?/stop automation/i:/停止/);
    assert.match(restore,en?/backup|restore|recover/i:/バックアップ|復旧|復元/);
    assert.notEqual(file,restore);
  });
  test(lang+' 投稿結果の照合と予約時刻の修正を行ごとに区別する',()=>{
    const {c}=screen(lang);
    const row=s=>({error:s+raw});
    const [post,time]=c.adminResponse('runPublicationEdits',{results:[
      row('投稿済み・予約済み、または投稿結果の確認待ちです。投稿結果を照合してください。'),
      row('未来の日時を指定してください。')]}).results.map(r=>r.error);
    assert.match(time,en?/time|future/i:/時間|日時|未来/);
    assert.doesNotMatch(post+time,/PRIVATE_204|内部診断原文|teacher@/);
    assert.match(post,en?/check.*post|reconcile|verify.*post/i:/照合|投稿結果.*確認/);
    assert.notEqual(post,time);
  });
}

test('固定の本文見出しだけをブック言語で返し、独自の列名と回答は変えない',()=>{
 const {server:s}=screen('en');
 const config={fields:[{key:'note',sourceHeader:'My column'},{key:'score',sourceHeader:'Score'}]};
 const values={student_name:'Alex',class_name:'10A',course_id:'ABC',note:'原文',score:'99'};
 const render=lang=>s.renderTemplateWithSections_('{student_name}\n{class_name}\n{course_id}\n{note}\n{score}',values,config,lang);
 assert.equal(render('en'),'Name: Alex\nClass name: 10A\nCourse ID: ABC\nMy column: 原文\n99');
 assert.equal(render('ja'),'名前：Alex\nクラス名：10A\nコースID：ABC\nMy column：原文\n99');
});
test('旧履歴と日付不明は表示だけ訳し、担当者の自由文や不明なコードを表示しない',()=>{
 const {c}=screen('en');
 const old={action:'再送完了'};
 assert.equal(c.historyLabel(old),'Resent');
 assert.equal(old.action,'再送完了');
 assert.doesNotMatch(c.historyLabel({action:raw,code:'constructor'}),/teacher|PRIVATE|function/);
 assert.equal(c.gradeDisplayDate('日付不明'),'Unknown date');
 assert.equal(c.gradeDisplayDate('2026-12-24'),'2026-12-24');
 assert.equal(c.settingChanges({changeFields:['emails'],changeValues:[[['a@school','b@school'],['c@school']]]})[0],'Allowed email addresses: a@school, b@school → c@school');
});
test('復旧時の仮設定に物理ブックの初期値を使い、既存値と保存を混同しない',()=>{
 const {c,ss,props}=adminEnvironment({source});
 props.set('TURRET_SHEET_LANG_'+ss.getId(),'en');
 props.set('APP_CONFIG_STORAGE','properties-v1');
 props.set('APP_CONFIG','{');
 props.set('APP_CONFIG_BACKUP','{');
 const a=c.getAdminConsoleSnapshot().admin.value;
 assert.equal(a.config.replyBodyHeader,'Feedback message');
 assert.equal(a.placeholderConfig,true);
 assert.equal(a.recoveryRequired,true);
 assert.equal(props.get('APP_CONFIG'),'{');
 const {run}=screen('ja');
 run('state.data='+JSON.stringify(a));
 assert.equal(run('fixedStatusHeader()'),'Posting status');
 assert.equal(run('fixedBodyHeader()'),'Feedback message');
 run('state.data.config.formStatusHeader="独自名";state.data.config.replyBodyHeader="本文専用"');
 assert.equal(run('fixedStatusHeader()'),'独自名');
 assert.equal(run('fixedBodyHeader()'),'本文専用');
});
test('コードだけで復旧先が決まり、管理画面には安全な専用リンク以外を渡さない',()=>{
 const {c,server}=screen('en');
 for(const [code,answer] of Object.entries({ROSTER_DUP:/student/i,POST_CHECK:/post/i,TIME_FUTURE:/future/i,ICS_ZONE:/JST.*UTC/,FORM_CHUNK:/resume/i,CONFIG_RESTORE:/stop automation/i,RULE_RESTORE:/backup/i})){
  const err=server.recoveryError_(code);
  for(const value of [{code,message:raw},Error('Exception: '+err.message+raw)]){
   const m=c.adminFailure(value,'gradeSave').message;
   assert.match(m,answer);
   assert.doesNotMatch(m,/PRIVATE|teacher|[一-龠ぁ-んァ-ヶ]/);
  }
 }
 const url='https://docs.google.com/forms/d/abc123/edit';
 const msg=id=>c.adminFailure(server.recoveryError_('TEMPLATE_LINK',null,id),'createTemplateForm').message;
 assert.ok(msg(url).includes(url));
 assert.ok(!msg(url+'?token=private').includes('https:'));
 assert.ok(!msg('https://example.invalid/'+url).includes('https:'));
});
test('名前が空の設定書き出しと旧トリガーの警告は英語だけで読める',()=>{
 const {server}=screen('en');
 server.getAppSpreadsheet_=()=>({getName:()=>'...'});
 assert.equal(server.configurationFilename_('grade-all',new Date(0)),'turret-grade-all-workbook-19700101-090000.json');
 assert.match(server.text_('en','setting.warning.legacyStop'),/legacy triggers/i);
});

test('英語表示の手動実行で元の例外文、アドレス、列名を公開しない',()=>{
 const {c,userProps}=adminEnvironment({source});
 userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:'en',theme:'light'}));
 for(const [method,worker,code] of [['prepareSendData','prepareSendDataUnlocked_','PREPARE_CHECK'],['sendMessages','sendMessagesUnlocked_','RETURN_CHECK']]){
  c[worker]=()=>{throw Error(raw)};
  assert.throws(()=>c[method](),e=>{
   assert.equal(e.code,code);
   assert.equal(e.message,'[TURRET:'+code+'] '+c.text_('en','common.recovery.'+code));
   assert.doesNotMatch(e.message,/teacher|PRIVATE|[一-龠ぁ-んァ-ヶ]/);
   return true;
  });
 }
});
test('英語で初回管理画面を開いたときも物理シート言語を優先する',()=>{
 const {c,ss,props}=adminEnvironment({source});
 props.delete('APP_CONFIG');
 props.delete('APP_CONFIG_BACKUP');
 props.delete('APP_CONFIG_STORAGE');
 props.set('TURRET_SHEET_LANG_'+ss.getId(),'en');
 const first=c.getAdminConsoleData();
 assert.equal(first.config.replyBodyHeader,'Feedback message');
 assert.equal(JSON.parse(props.get('APP_CONFIG')).replyBodyHeader,'Feedback message');
 assert.equal(first.placeholderConfig,false);
 const {run}=screen('ja');
 run('state.data='+JSON.stringify(first)+';state.forms={defaults:{}}');
 assert.equal(run('defaultFormDraft().statusHeader'),'Posting status');
 assert.doesNotMatch(run('headerOptions("","")'),/Posting status/);
 assert.equal(run('fixedBodyHeader()'),'Feedback message');
});
test('一括投稿の旧クライアント復旧で他人のURLや自由文を連結しない',()=>{
 const {c}=screen('en');
 const url='https://docs.google.com/spreadsheets/d/safe-id/edit';
 for(const value of ['https://elsewhere.invalid/'+url,url+'?secret',url+'/more']){
   const error=Error('次期コピーの初期化を停止しました。複製先: '+value);
   assert.doesNotMatch(c.adminFailure(error,'createNextOperation').message,/https:|secret/);
 }
});
test('成績設定の適用後に成績データを再取得できなくても未適用扱いに戻さない',async()=>{
 const {c,run,region}=screen('en');
 const calls=[];
 c.document.querySelectorAll=()=>[];
 Object.assign(c,{setBusy(){},readCurrent(){},requireSaved:()=>true,confirmAction:async()=>true,
  rpc:async method=>{calls.push(method);return {}},gradeLoad:async()=>{throw Error(raw)}});
 run("state.data={};state.profile={kind:'grade-all',inspection:{summary:'fixture'},json:'{}'}");
 await run('applyProfile()');await run('applyProfile()');
 assert.deepEqual(calls,['applyConfigurationFile']);
 assert.match(region.textContent,/Settings applied.*Refresh/);
 assert.doesNotMatch(region.textContent,/PRIVATE|teacher@/);
});

test('テンプレートごとの8,000バイト上限と全体の容量不足を区別する',()=>{
 const {server}=screen('en');
 assert.throws(()=>server.scoringTemplatePolicyValues_([{name:'A',scorePolicy:'a'.repeat(8001)}]),
   e=>e.code==='RULE_ITEM_SIZE'&&/8,000/.test(server.text_('en','common.recovery.'+e.code)));
});
for(const lang of ['ja','en'])test(lang+' 見出し付き返却のプレビュー、診断、送信が共有言語に一致する',()=>{
 const config=validConfig();
 config.messageTemplate='{student_name}\n{class_name}\n{course_id}\n{score}';
 const {c,posts,toggle,run}=setup(lang,config);
 toggle();
 const display=lang==='en'?'ja':'en';
 const expected=lang==='ja'?'Sさんへ(個別メッセージ)\n\n名前：S\nクラス名：A\nコースID：course-a\nB+':
  'To S (private message)\n\nName: S\nClass name: A\nCourse ID: course-a\nB+';
 const preview=lang==='ja'?'Alex Sampleさんへ(個別メッセージ)\n\n名前：Alex Sample\nクラス名：Sample class\nコースID：sample-course\nA':
  'To 山田 太郎（例） (private message)\n\nName: 山田 太郎（例）\nClass name: サンプル授業\nCourse ID: sample-course\nA';
 assert.equal(c.previewReplyTemplate(c.getConfig_(),display).text,preview);
 assert.equal(c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()),display).samples[0].body,expected);
 assert.equal(posts.length,0);
 run();
 assert.deepEqual(posts,[['course-a','id',expected]]);
});

for(const lang of ['ja','en'])for(const fault of ['record','unknown','update'])test(lang+' エラー履歴に例外の原文を書き込まない '+fault,()=>{
 const {c,queue,status,answer,tab,posts,email}=setup(lang);
 const history=tab('errors');
 history.appendRow(['old','','','','','','old note']);
 const fail=()=>{throw Error(raw);};
 if(fault==='update'){
  answer.beforeWrite=fail;
  c.updateFormStatus_(c.getConfig_(),sourceId,'回答 1',2,'posted',null,email);
 }else{
  c.prepareSendData();
  if(fault==='record')queue.beforeWrite=values=>{if(values[0][0]===status.posted)fail();};
  else c.Classroom.Courses.Announcements.create=fail;
  c.sendMessages();
  assert.equal(queue.rows[1][9],status.unconfirmed);
 }
 assert.equal(history.rows.at(-1)[6],c.text_('en','sheet.failure.'+fault,{id:'post-1'}));
 assert.equal(history.rows[1][6],'old note');
 assert.equal(posts.length,fault==='record'?1:0);
});
