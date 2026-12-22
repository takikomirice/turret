import test from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment,validConfig,AdminSheet,sourceId} from './helpers/admin-environment.mjs';

function setup(scenario) {
 const config=validConfig();
 const {c,ss,sheets}=adminEnvironment({config});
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
 return {c,diagnose,queue,run,answer,map,roster,posts,mail,email,put,ss};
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
 run();
 assert.equal(answer.rows[1][2],'済');
 assert.equal(posts.length,1);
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
 assert.equal(c.getFormConsoleData({overview:true}).overview.review,2);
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
 const {run,posts,queue,answer}=setup();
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
 const result=c.scoringSaveRows({target,rows:[{rowNumber:2,scores:[5,'','','',''],comment:'よい'}]});
 assert.equal(result.ok,true);
 const value=h=>answer.rows[1][answer.rows[0].indexOf(h)];
 assert.equal(value('点数'),5);assert.equal(value('講評'),'よい');
 run();run();
 assert.equal(posts.length,1);assert.equal(value('状態'),'済');
 const q=queue();assert.equal(q.rows[1][q.rows[0].indexOf('返信本文')],'結果：A　よい');
});
