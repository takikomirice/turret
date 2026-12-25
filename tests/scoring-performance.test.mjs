import {saveLoaded} from './helpers/scoring-environment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {scoringWorkload} from './helpers/scoring-workload.mjs';
import {AdminSheet} from './helpers/scoring-environment.mjs';

test('採点一覧・回答読込・成績画面と詳細は候補外の管理タブの見出しを読まない',()=>{
 const e=scoringWorkload(1,1),{c,target}=e;
 const internal=new AdminSheet('Classes',[['Class name','Course ID','Sync (1)']]);
 e.source.sheets.set(internal.name,internal);
 const getRange=internal.getRange.bind(internal);
 let reads=0;
 internal.getRange=(...args)=>{reads++;return getRange(...args);};
 assert.equal(c.scoringGetTargets().length,1);
 assert.equal(c.scoringGetInitData({target,reviewMode:'summary'}).rows.length,1);
 assert.ok(c.gradeGetConsole().data.headers.includes('点数'));
 const id=JSON.stringify([target.spreadsheetId,target.sheetId,2]);
 const fingerprint=c.gradeResponseFingerprint_(id,e.answer.rows[1],e.answer.rows[0],'状態');
 assert.equal(c.gradeResponseDetails(id,fingerprint)['点数'],'3');
 assert.equal(reads,0);
});

test('summary loading reads each answer grid once and computes only the two required revisions per unique response',()=>{
 const e=scoringWorkload(5000),result=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});
 assert.equal(result.rows.length,1000);assert.equal(result.review.detailsDeferred,true);
 assert.equal(e.metrics.opens,1);assert.equal(e.metrics.valueReads,1);assert.equal(e.metrics.timezones,1);assert.ok(e.metrics.cells<11000);assert.ok(e.metrics.digests<2*result.rows.length+10);
 assert.ok(Buffer.byteLength(JSON.stringify(result))<2000000);
 assert.equal(result.review.rows[2].state,'single');assert.equal(result.review.rows[2].answers,undefined);
});

test('web scoring opens the operation spreadsheet once per load and sees later sheet edits',()=>{
 const e=scoringWorkload(10),operationId=e.ss.getId();
 e.props.set('TURRET_WEB_TARGET',operationId);
 e.c.SpreadsheetApp.getActiveSpreadsheet=()=>null;
 const open=e.c.SpreadsheetApp.openById,opened=[];
 e.c.SpreadsheetApp.openById=id=>{opened.push(id);return open(id);};
 const params={target:e.target,reviewMode:'summary'};

 const first=e.c.scoringGetInitData(params);
 assert.equal(first.rows[0].scores[0],'3');
 assert.equal(opened.filter(id=>id===operationId).length,1);

 e.answer.rows[1][3]=5;
 e.answer.rows.push([...e.answer.rows[1]]);
 const second=e.c.scoringGetInitData(params);
 assert.equal(second.rows[0].scores[0],5);
 assert.equal(second.review.rows[2].duplicateCount,2);
 assert.equal(opened.filter(id=>id===operationId).length,2);
});

test('summary review and return guards agree; comparison loads only the chosen group with unchanged fingerprints',()=>{
 const e=scoringWorkload(500);e.answer.rows.push([...e.answer.rows[1]]);
 const full=e.c.scoringGetReview({target:e.target}),summary=e.c.scoringGetReview({target:e.target,reviewMode:'summary'});
 assert.equal(summary.detailsDeferred,true);assert.equal(summary.rows[2].duplicateCount,2);
 const group=full.groups[0],detail=e.c.scoringGetComparison({target:e.target,groupId:group.id});
 assert.equal(detail.fingerprint,group.fingerprint);assert.deepEqual(JSON.parse(JSON.stringify(detail)),JSON.parse(JSON.stringify(group)));
 e.resetMetrics();const guard=e.c.scoringBuildReturnGuard_();
 for(const item of guard.responses.values())if(item.target.sheetId===e.answer.sheetId)assert.equal(item.eligible,summary.rows[item.rowNumber].eligible);
 assert.ok(e.metrics.digests<10);assert.equal(e.metrics.timezones,5);
 assert.throws(()=>e.c.scoringGetComparison({target:e.target,groupId:'other'}),/重複|変更|回答/);
});

test('adoption can return the updated summary in the same request without returning all answer text',()=>{
 const e=scoringWorkload(500);e.answer.rows.push([...e.answer.rows[1]]);
 const group=e.c.scoringGetReview({target:e.target}).groups[0];
 const result=e.c.scoringChooseResponses({target:e.target,groupId:group.id,fingerprint:group.fingerprint,accepted:[group.responses[0].key],reviewMode:'summary'});
 assert.equal(result.review.rows[group.responses[0].rowNumber].state,'adopted');
 assert.equal(result.review.rows[group.responses[1].rowNumber].state,'excluded');
 assert.equal(result.review.rows[2].answers,undefined);
});

test('request-scoped reads never retain answers, eligibility or authorization across requests',()=>{
 const e=scoringWorkload(500);let res=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});assert.equal(res.rows[0].scores[0],'3');
 e.answer.rows[1][3]=5;e.answer.rows.push([...e.answer.rows[1]]);
 res=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});assert.equal(res.rows[0].scores[0],5);assert.equal(res.review.rows[2].state,'pending');
 e.c.Session.getActiveUser=()=>({getEmail:()=> 'other@example.invalid'});
 assert.throws(()=>e.c.scoringGetComparison({target:e.target,groupId:res.review.rows[2].groupId}),/本人/);
});

test('comparison batches display reads per sheet even for many duplicate submissions',()=>{
 const e=scoringWorkload(5,1);for(let i=0;i<100;i++)e.answer.rows.push([...e.answer.rows[1]]);const review=e.c.scoringGetReview({target:e.target,reviewMode:'summary'});e.resetMetrics();const detail=e.c.scoringGetComparison({target:e.target,groupId:review.rows[2].groupId});assert.equal(detail.responses.length,101);assert.ok(e.metrics.displayReads<=2);
});

test('focused review includes same-course and unresolved tabs while ignoring only proven different courses',()=>{
 const e=scoringWorkload(10),mapping=e.sheets.get('Response mapping');
 mapping.rows[2][4]='course-0';mapping.rows[3][4]='';
 e.sheets.set('Students',new AdminSheet('Students',[
  ['Email address','Course ID'],['student-0@example.invalid','course-0'],['student-1@example.invalid','course-0']
 ]));
 const result=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});
 assert.equal(result.review.rows[2].duplicateCount,3);assert.equal(result.review.rows[2].state,'pending');
 assert.equal(e.metrics.valueReads,3);
 const full=e.c.scoringBuildReviewIndex_(null,{summary:true});
 const expected=e.c.scoringReviewForTarget_(full,result.target,true);
 assert.deepEqual(JSON.parse(JSON.stringify(result.review)),JSON.parse(JSON.stringify(expected)));
});

test('an unresolved selected class keeps the full review and mapping changes take effect on the next load',()=>{
 const e=scoringWorkload(10),mapping=e.sheets.get('Response mapping');mapping.rows[1][4]='';
 e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});assert.equal(e.metrics.valueReads,5);
 mapping.rows[1][4]='course-1';e.resetMetrics();
 const result=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});
 assert.equal(e.metrics.valueReads,2);assert.equal(result.review.rows[2].duplicateCount,2);
});

test('採点保存は保存先以外のタブの構成や別ブックを読まず、運用設定は1回だけ読む',()=>{
 const e=scoringWorkload(300,1),{c,target}=e;
 const other='other_12345678901234567890';
 e.addBook(other);
 e.configure({formSources:[{id:target.spreadsheetId},{id:other}]});
 const internal=new AdminSheet('Classes',[['Class name','Course ID','Sync (1)']]);
 e.source.sheets.set(internal.name,internal);
 c.scoringManagementColumn_(e.answer,true);
 const init=c.scoringGetInitData({target,reviewMode:'summary'});
 let headers=0,configs=0;
 const getRange=internal.getRange.bind(internal),getConfig=c.getConfig_;
 internal.getRange=(...args)=>{headers++;return getRange(...args);};
 c.getConfig_=(...args)=>{configs++;return getConfig(...args);};
 e.resetMetrics();
 const result=saveLoaded(c,{target,rows:[{rowNumber:2,scores:[4,'','','',''],comment:'変更'}]},init);
 assert.equal(result.ok,true);
 assert.deepEqual({headers,configs,opens:e.metrics.opens},{headers:0,configs:1,opens:1});
});

test('保存の直前に対象の登録・接頭辞・内部タブの構成を再確認する',()=>{
 const e=scoringWorkload(10,1),{c,target}=e;
 const init=c.scoringGetInitData({target,reviewMode:'summary'});
 const save=()=>saveLoaded(c,{target,rows:[{rowNumber:2,scores:[4,'','','',''],comment:'変更'}]},init);
 e.configure({formSources:[]});
 assert.throws(save,/採点対象/);
 e.configure({formSheetNamePrefix:['別の回答']});
 assert.throws(save,/採点対象/);
 e.configure({formSheetNamePrefix:['クラス']});
 e.answer.name='Classes';
 e.answer.rows[0]=['Class name','Course ID','Sync (1)'];
 e.answer.rows[1]=['1A','100',1];
 e.answer.rows.length=2;
 assert.throws(save,/採点対象/);
 assert.deepEqual(e.answer.rows[1],['1A','100',1]);
});

test('saving 1, 25 or 100 rows reads and verifies only the affected management range',()=>{
 for(const size of [1,25,100]) {
   const e=scoringWorkload(1000,1);e.c.scoringManagementColumn_(e.answer,true);
   const column=e.answer.rows[0].indexOf('Turret records')+1,getRange=e.answer.getRange.bind(e.answer),reads=[];
   e.answer.getRange=(...args)=>{const range=getRange(...args),getValues=range.getValues;range.getValues=()=>{if(args[0]>1&&args[1]===column&&args[3]===1)reads.push(args.slice(0,3));return getValues();};return range;};
   const rows=Array.from({length:size},(_,i)=>({rowNumber:502+i,scores:[4,'','','',''],comment:'変更'}));
   const result=saveLoaded(e.c,{target:e.target,rows});
   assert.equal(result.ok,true);assert.deepEqual(reads,Array(3).fill([502,column,size]));
 }
});

test('500件の採点保存で同一アドレスの回答を全て照合し他の生徒の長文を読まない',t=>{
 const e=scoringWorkload(500,1),init=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});
 e.resetMetrics();
 const read=e.c.getManagedRecords_;let kinds;
 e.c.getManagedRecords_=(ss,cache)=>{kinds=cache?.kinds;return read(ss,cache);};
 const result=saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[4,'','','',''],comment:'講評'}]},init);
 assert.deepEqual([...kinds],['form','column-plan']);
 assert.equal(result.ok,true);t.diagnostic('保存時の回答セル '+e.metrics.cells);assert.ok(e.metrics.cells<2000);
});

test('比較と採用は同じクラスと未確定だけ読み、他クラスを開かない',t=>{
 const e=scoringWorkload(10),mapping=e.sheets.get('Response mapping');
 mapping.rows[2][4]='course-0';mapping.rows[3][4]='';
 const summary=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});e.resetMetrics();
 const group=e.c.scoringGetComparison({target:e.target,groupId:summary.review.rows[2].groupId});
 const comparison=e.metrics.valueReads;e.resetMetrics();
 e.c.scoringChooseResponses({target:e.target,groupId:group.id,fingerprint:group.fingerprint,accepted:[group.responses[0].key]});
 t.diagnostic(JSON.stringify({comparison,choose:e.metrics.valueReads}));assert.equal(comparison,3);assert.equal(e.metrics.valueReads,7,'回答タブ3回と管理列の変更確認4回');
});
