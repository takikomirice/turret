import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {setup} from './helpers/delivery-environment.mjs';

const addResponse=e=>e.answer.rows.push(['b@example.invalid','T','',5,'2026-09-29','']);
const addStudent=e=>e.tab('students').rows.push([2,'b@example.invalid','','T','A','course-a','id-b','']);
const clear=e=>e.c.withAppLock_(()=>e.c.clearResolvedSendRows_(e.queue,e.c.getConfig_(),e.c.getManagedRecords_()));
const remove=e=>{e.queue.rows.splice(1,1);e.queue.notes.splice(1,1);};
const greetings=e=>e.c.getManagedRecords_().filter(r=>r.kind==='greeting');
const pending=e=>e.c.getFormConsoleData({overview:true}).recovery.items[0];

function rejectPost(c,code){
 const api=c.Classroom.Courses.Announcements,create=api.create;
 c.Utilities.sleep=()=>{};
 api.create=()=>{throw Object.assign(Error('denied'),{details:{code}});};
 return ()=>{api.create=create;};
}

for(const code of [404,403,429])for(const method of ['clear','delete'])test(code+' '+method+' 初回の明確な拒否なら名簿修正後の再準備で1件だけ投稿する',()=>{
 const e=setup('en'),{c,answer,queue,tab,status,posts}=e;
 c.prepareSendData();
 const restore=rejectPost(c,code);
 c.sendMessages();restore();
 assert.equal(queue.rows[1][9],code===429?status.notPosted:status.error);
 tab('students').rows[1][6]='id-new';
 if(method==='clear'){queue.rows[1][9]=status.notPosted;clear(e);}else remove(e);
 answer.rows[1][2]='';c.prepareSendData();c.sendMessages();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id-new']);
});

for(const code of [403,429])test(code+' 結果不明の個別再送を拒否されても、通常送信や再準備で再投稿しない',()=>{
 const e=setup('en'),{c,answer,queue,posts}=e;
 c.prepareSendData();
 const api=c.Classroom.Courses.Announcements,create=api.create;
 api.create=()=>{throw Error('timeout');};c.sendMessages();api.create=create;
 const old=greetings(e)[0],{row,revision}=pending(e);
 const restore=rejectPost(c,code);
 c.recoverReturn({row,revision,action:'resend'},'en');restore();
 assert.equal(greetings(e)[0].firstAttempt,old.firstAttempt);
 assert.ok(queue.getRange(2,10).getNote());
 assert.throws(()=>c.recoverReturn({row,revision,action:'resend'},'en'),{code:'RETURN_RESELECT'});
 c.sendMessages();
 assert.deepEqual(posts,[]);
 remove(e);answer.rows[1][2]='';c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts,[]);assert.deepEqual(greetings(e)[0],old);
});

test('試行済みの記録だけが残るときは通常送信も再準備も保留する',()=>{
 const e=setup('en'),{c,answer,posts}=e;
 c.prepareSendData();c.saveManagedRecord_({...greetings(e)[0],firstAttempt:'past'});
 c.sendMessages();assert.deepEqual(posts,[]);
 remove(e);answer.rows[1][2]='';c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts,[]);assert.equal(greetings(e)[0].firstAttempt,'past');
});

for(const reprepare of [false,true])test('初回の拒否後に再び拒否された行は自動再試行も再準備もしない 再準備='+reprepare,()=>{
 const e=setup('en'),{c,queue,answer,posts,status}=e;
 c.prepareSendData();
 const restore=rejectPost(c,429);
 c.sendMessages();assert.equal(queue.rows[1][9],status.notPosted);
 if(reprepare){clear(e);answer.rows[1][2]='';c.prepareSendData();}
 c.sendMessages();restore();
 assert.equal(queue.rows[1][9],status.unconfirmed);
 c.sendMessages();
 assert.deepEqual(posts,[]);
 remove(e);answer.rows[1][2]='';c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts,[]);
});

test('初回拒否の記録とエラー履歴の状態が矛盾したら再準備しない',()=>{
 const e=setup('en'),{c,answer,posts,tab,status}=e;
 c.prepareSendData();
 const restore=rejectPost(c,404);
 c.sendMessages();restore();
 tab('errors').rows.at(-1)[4]=status.unconfirmed;
 remove(e);answer.rows[1][2]='';
 c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts,[]);assert.equal(answer.rows[1][2],status.review);
});

test('別の課題で解決した過去のエラーは未試行の回答の再準備に影響しない',()=>{
 const e=setup('ja'),{c,answer,posts,tab,email}=e;
 tab('errors').appendRow(['old','Feedback posts',7,email,'済','SEND_ERROR','previous assignment']);
 c.prepareSendData();remove(e);answer.rows[1][2]='';
 c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id']);
});

for(const when of ['直前','直後'])test('名簿修正後に送信行の追加'+when+'で中断しても次の準備で復旧する',()=>{
 const e=setup('en'),{c,queue,answer,posts}=e;
 addResponse(e);c.prepareSendData();addStudent(e);
 const flush=c.SpreadsheetApp.flush;
 if(when==='直前')queue.beforeWrite=()=>{throw Error('interrupted');};
 else c.SpreadsheetApp.flush=()=>{if(queue.rows.length===3)throw Error('interrupted');};
 assert.throws(()=>c.prepareSendData(),{code:'PREPARE_CHECK'});
 queue.beforeWrite=null;c.SpreadsheetApp.flush=flush;
 assert.match(answer.getRange(3,3).getNote(),/unprepared/);
 c.prepareSendData();c.prepareSendData();c.sendMessages();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id','id-b']);
 assert.equal(answer.getRange(3,3).getNote(),'');
});

for(const code of [404,429])test(code+' 拒否を保存できなければ未確認のまま証拠を残し、ほかの生徒だけ返却する',()=>{
 const e=setup('en'),{c,queue,tab,posts,status}=e;
 addResponse(e);addStudent(e);c.prepareSendData();
 const api=c.Classroom.Courses.Announcements,create=api.create,id=greetings(e)[0].id;
 c.Utilities.sleep=()=>{};
 api.create=(data,course)=>{
  if(data.individualStudentsOptions.studentIds[0]==='id'){
   tab('system').beforeWrite=values=>{if(values[0][1]===id)throw Error('interrupted');};
   throw Error('HTTP '+code);
  }
  return create(data,course);
 };
 c.sendMessages();api.create=create;tab('system').beforeWrite=null;
 assert.equal(posts.length,code===429?0:1);
 c.sendMessages();
 assert.equal(queue.rows[1][9],status.unconfirmed);
 assert.ok(greetings(e)[0].firstAttempt);assert.ok(queue.getRange(2,10).getNote());
 assert.deepEqual(posts.map(p=>p[1]),['id-b']);
});

for(const orphan of [false,true])test('メモを確認する前に送信シートの不足行だけを確保する 残存メモ='+orphan,()=>{
 const e=setup('en'),{c,queue,posts}=e;
 addResponse(e);addStudent(e);
 if(orphan){
  queue.rows.push([]);
  c.returnNote_(queue.getRange(2,10),{attempt:'old'});
 }
 let max=2;
 const added=[],range=queue.getRange.bind(queue);
 queue.getMaxRows=()=>max;
 queue.insertRowsAfter=(after,n)=>{assert.equal(after,max);added.push(n);max+=n;};
 queue.getRange=(r,col,n=1,w=1)=>{
  if(r+n-1>max)throw Error('範囲外');
  return range(r,col,n,w);
 };
 c.prepareSendData();c.prepareSendData();
 assert.equal(max,orphan?4:3);assert.equal(added.reduce((sum,n)=>sum+n,0),max-2);
 if(orphan)assert.match(queue.getRange(2,10).getNote(),/old/);
 c.sendMessages();assert.deepEqual(posts.map(p=>p[1]),['id','id-b']);
});

for(const language of ['ja','en'])for(const method of ['clear','delete'])test(language+' '+method+' 未試行の行を再準備し、別の生徒の準備失敗も同時に復旧する',()=>{
 const e=setup(language),{c,answer,posts,ss}=e;
 addResponse(e);c.prepareSendData();
 const old=greetings(e)[0],cell=answer.getRange(3,3);
 assert.match(cell.getNote(),/unprepared/);
 if(method==='clear')clear(e);else remove(e);
 answer.rows[1][2]='';addStudent(e);
 c.saveBookContentLanguage_(ss,language==='ja'?'en':'ja');
 c.prepareSendData();c.prepareSendData();
 assert.equal(cell.getNote(),'');assert.equal(greetings(e).length,2);
 const replacement=greetings(e).find(r=>r.id===old.id);
 assert.notEqual(replacement.revision,old.revision);
 assert.equal(replacement.greeting,language==='ja'?'To S (private message)':'Sさんへ(個別メッセージ)');
 c.sendMessages();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id','id-b']);
 assert.equal(posts[0][2],replacement.greeting+'\n\n評価：B+');
});

for(const fault of ['投稿直前の中断','投稿結果不明','旧エラー','投稿記録','記録の所有者が違う','元回答が確認待ち'])test(fault+'の宛名は上書きせず、他の生徒だけを返却する',()=>{
 const e=setup('ja'),{c,answer,posts,queue,tab,email,status}=e;
 c.prepareSendData();
 if(fault==='投稿直前の中断'){
  const flush=c.SpreadsheetApp.flush;
  c.SpreadsheetApp.flush=()=>{if(queue.rows[1][9]===status.unconfirmed)throw Error('interrupted');};
  assert.throws(()=>c.sendMessages());c.SpreadsheetApp.flush=flush;
 }
 if(fault==='投稿結果不明'){
  const api=c.Classroom.Courses.Announcements,create=api.create;
  api.create=()=>{throw Error('timeout');};c.sendMessages();api.create=create;
 }
 if(fault==='旧エラー')tab('errors').appendRow(['old','Feedback posts',2,email,status.unconfirmed,'SEND_RESULT_UNKNOWN','old']);
 if(fault==='投稿記録')c.saveManagedRecord_({kind:'announcement',id:'announcement:legacy',sourceKey:greetings(e)[0].sourceKey,stage:'unknown'});
 if(fault==='記録の所有者が違う'){
  const row=tab('system').rows[1];row[2]=JSON.stringify({...JSON.parse(row[2]),ownerSpreadsheetId:'other'});
 }
 const before=greetings(e)[0];
 remove(e);answer.rows[1][2]=fault==='元回答が確認待ち'?status.review:'';
 addResponse(e);addStudent(e);c.prepareSendData();c.prepareSendData();c.sendMessages();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id-b']);assert.equal(answer.rows[1][2],status.review);
 assert.deepEqual(greetings(e).find(r=>r.id===before.id),before);
});

test('失われた送信行に照合メモだけが残っていても別の生徒へ引き継がない',()=>{
 const e=setup('ja'),{c,answer,queue,posts}=e;
 c.prepareSendData();
 const api=c.Classroom.Courses.Announcements,create=api.create;
 api.create=()=>{throw Error('timeout');};c.sendMessages();api.create=create;
 const note=queue.getRange(2,10).getNote();
 assert.ok(c.returnEvidence_(note));
 queue.getRange(2,1,1,queue.getLastColumn()).clearContent();answer.rows[1][2]='';
 addResponse(e);addStudent(e);c.prepareSendData();c.sendMessages();
 assert.equal(queue.getRange(2,10).getNote(),note);assert.equal(answer.rows[1][2],e.status.review);
 assert.deepEqual(posts.map(p=>p[1]),['id-b']);
});

test('旧宛名で初回試行の有無が分からなければ再作成を保留する',()=>{
 const e=setup('ja'),{c,answer,tab,posts}=e;
 c.prepareSendData();const old=greetings(e)[0];delete old.firstAttempt;
 tab('system').rows[1][2]=JSON.stringify(old);
 remove(e);answer.rows[1][2]='';addResponse(e);addStudent(e);c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id-b']);assert.deepEqual(greetings(e)[0],old);
});

test('初回試行を保存できない生徒には投稿せず、後続の生徒を返却する',()=>{
 const e=setup('ja'),{c,tab,posts}=e;
 addResponse(e);addStudent(e);c.prepareSendData();
 const id=greetings(e)[0].id;
 tab('system').beforeWrite=values=>{if(values[0][1]===id)throw Error('unavailable');};
 c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id-b']);
});

test('投稿済みとして記録した回答はクリア後に再準備しない',()=>{
 const e=setup('ja'),{c,queue,answer,status,posts}=e;
 c.prepareSendData();queue.rows[1][9]=status.unconfirmed;
 const {row,revision}=pending(e);c.recoverReturn({row,revision,action:'sent'});
 clear(e);answer.rows[1][2]='';addStudent(e);addResponse(e);
 c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id-b']);
});

test('再準備の途中で名簿の修正が必要になっても準備未完了の印から復旧できる',()=>{
 const e=setup('ja'),{c,answer,tab,email,posts}=e;
 c.prepareSendData();clear(e);answer.rows[1][2]='';tab('students').rows[1][1]='other@example.invalid';
 c.prepareSendData();assert.match(answer.getRange(2,3).getNote(),/unprepared/);
 tab('students').rows[1][1]=email;c.prepareSendData();c.sendMessages();
 assert.deepEqual(posts.map(p=>p[1]),['id']);
});

test('送信行の本文を変えると保留し、試行前の原文に戻してから元の設定を直して再準備する',()=>{
 const e=setup('ja'),{c,answer,queue,posts,props}=e;
 c.prepareSendData();const original=queue.rows[1].at(-1);
 queue.rows[1][queue.rows[1].length-1]='手で直した本文';c.sendMessages();
 assert.equal(posts.length,0);assert.equal(pending(e).kind,'conflict');
 assert.throws(()=>clear(e),{code:'UNRESOLVED'});
 queue.rows[1][queue.rows[1].length-1]=original;
 clear(e);answer.rows[1][2]='';
 props.set('APP_CONFIG',JSON.stringify({...c.getConfig_(),messageTemplate:'採点結果 {score}'}));
 c.prepareSendData();c.sendMessages();c.sendMessages();
 assert.deepEqual(posts,[['course-a','id','Sさんへ(個別メッセージ)\n\n採点結果 B+']]);
});

for(const state of ['notPosted','unconfirmed','error'])test('旧版の宛名記録がない行で投稿・再送・記録修正・クリアを拒否する '+state,()=>{
 const e=setup('en'),{c,queue,tab,posts,status}=e;
 c.prepareSendData();tab('system').rows.length=1;queue.rows[1][9]=status[state];
 c.prepareSendData();c.sendMessages();const item=pending(e);
 assert.equal(item.kind,'conflict');
 for(const action of ['resend','sent'])assert.throws(()=>c.recoverReturn({row:item.row,revision:item.revision,action}),{code:'RETURN_RESELECT'});
 assert.throws(()=>clear(e),{code:'UNRESOLVED'});assert.deepEqual(posts,[]);
});

function french(){
 const e=setup('en'),{c,userProps}=e;
 c.turretLanguagePack_=()=>({language:'fr',label:'Français',messages:{
  'setting.deliverySummary':'Publiés {posted}, erreurs {errors}, à vérifier {review}, restants {remaining}',
  'setting.marked':'Enregistré','setting.postedOne':'Renvoyé','setting.repairSummary':'Réparés {fixed}, en attente {review}'
 }});
 vm.runInContext('languagePackCache_=undefined',c);
 userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:'fr',theme:'light'}));
 assert.equal(c.savedDisplayLanguage_(),'fr');c.prepareSendData();return e;
}

test('第三言語の返却診断と設定取込の固定文に和文の区切りを混ぜない',()=>{
 const {c,tab}=french(),json=c.exportConfigurationFile('settings',true).json;
 const summary=c.inspectConfigurationFile('settings',json,'fr').summary;
 tab('students').rows[0][1]='X';tab('students').rows[0][3]='Y';
 const diagnostic=c.diagnoseSetup(c.getConfigRevision_(c.getConfig_()),'fr');
 assert.match(diagnostic.checks[0].detail,/Email address, Name/);
 assert.match(summary,/Response spreadsheet URL, Reminder recipients/);
});

for(const path of ['direct','admin'])test('第三言語の一括送信結果 '+path,()=>{
 const {c,posts}=french();let summary;
 if(path==='direct'){c.safeAlert_=text=>{summary=text;};c.sendMessages();}
 else{
  const d=c.getAdminConsoleData();
  summary=c.runAdminAction('send',{confirmed:true,revision:d.actionRevisions.send},d.revision,'fr').message;
 }
 assert.equal(posts.length,1);assert.equal(summary,'Publiés 1, erreurs 0, à vérifier 0, restants 0');
});

for(const action of ['resend','sent','check','timeout'])test('第三言語の投稿確認と不足キーの英語表示 '+action,()=>{
 const e=french(),{c,posts}=e,api=c.Classroom.Courses.Announcements,create=api.create;
 api.create=()=>{throw Error('timeout');};c.sendMessages();
 if(action!=='timeout')api.create=create;
 const {row,revision}=pending(e);
 const result=c.recoverReturn({action:action==='timeout'?'resend':action,row,revision},'fr');
 assert.equal(result.message,({resend:'Renvoyé',sent:'Enregistré',check:'Réparés 0, en attente 1',timeout:'Check Classroom and the posting record before continuing.'})[action]);
 assert.equal(posts.length,action==='resend'?1:0);
});

for(const [label,change,ok] of [
 ['CRLF',s=>s.replaceAll('\n','\r\n'),true],['CR',s=>s.replaceAll('\n','\r'),true],
 ['空行を削除',s=>s.replace('\n',''),false],['末尾改行',s=>s+'\n',false],
 ['末尾空白',s=>s+' ',false],['全角空白',s=>s.replace('S','S　'),false],['本文',s=>s.replace('B+','A'),false]
])test('投稿照合は改行コードだけを同一視する '+label,()=>{
 const e=setup('ja'),{c,posts,queue,answer,status}=e;e.run();
 queue.rows[1][9]=status.unconfirmed;answer.rows[1][2]=status.waiting;
 c.Classroom.Courses.Announcements.get=(courseId,id)=>({courseId,id,text:change(posts[0][2]),state:'PUBLISHED',assigneeMode:'INDIVIDUAL_STUDENTS',individualStudentsOptions:{studentIds:['id']}});
 c.recoverReturn({action:'check'},'ja');c.sendMessages();
 assert.equal(queue.rows[1][9],ok?status.posted:status.unconfirmed);
 if(!ok)assert.equal(pending(e).kind,'conflict');
 assert.equal(posts.length,1);
});

for(const en of [false,true])test((en?'en':'ja')+' 更新の前後と本文を直す場合の安全な返却手順を案内する',()=>{
 const read=file=>readFileSync((en?'docs/en/':'docs/')+file+'.md','utf8');
 for(const guide of [read('setup'),read('returns')]){
  assert.match(guide,en?/old version.*prepared feedback/i:/旧版.*準備済みの返却/);
  assert.match(guide,en?/restore.*old version.*original spreadsheet/i:/元のブック.*旧版.*戻/);
  assert.match(guide,en?/do not resend.*(unknown|uncertain|unconfirmed)/i:/結果が不明.*再送しない/);
 }
 assert.match(read('returns'),en?/edit.*recipient or message.*on hold/i:/宛先や本文.*直接変更.*保留/);
 assert.match(read('returns'),en?/first attempt.*explicitly rejected/i:/初回.*明確に拒否/);
 assert.match(read('returns'),en?/429.*prior attempt.*Posting unconfirmed/i:/429.*過去の試行.*Posting unconfirmed/);
});
