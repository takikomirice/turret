import {saveLoaded} from './helpers/scoring-environment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {scoringEnvironment,AdminSheet,sourceId} from './helpers/scoring-environment.mjs';
function setup(){
 const e=scoringEnvironment();
 e.c.scoringSetConfig({nameCol:'B',displayCols:['G'],scoreCols:['D','','','',''],commentCol:'E',lessonDateHeader:'授業の日付を入力してください'});
 e.sheets.set('Students',new AdminSheet('Students',[['No','Email address','Name','Class name','Course ID','studentId'],[1,'student@example.com','生徒','授業A','course-a','student-a']]));
 e.sheets.set('Response mapping',new AdminSheet('Response mapping',[['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,'回答 1','授業A','course-a','']]));
 e.answer.rows[0].push('タイムスタンプ');e.answer.rows[1][3]=3;e.answer.rows[1].push('2026-09-29 10:00');
 e.posts=[];e.c.Classroom={Courses:{Announcements:{create(data,courseId){e.posts.push({data,courseId});return {id:'post-'+e.posts.length};}}}};
 return e;
}
const repeat=e=>e.answer.rows.push(e.answer.rows[0].map(h=>({'メール':' STUDENT@example.com ','名前':'生徒','点数':4,'授業の日付を入力してください':'2026-09-29','回答':'再提出','タイムスタンプ':'2026-09-30 10:00'}[h]??'')));
const review=e=>e.c.scoringGetReview({target:e.target});
function choose(e,indices){const group=review(e).groups[0];return e.c.scoringChooseResponses({target:e.target,groupId:group.id,fingerprint:group.fingerprint,accepted:indices.map(i=>group.responses[i].key)});}
const send=e=>{e.c.importFromFormsToEval();e.c.evalToSendSheet();e.c.sendMessagesUnlocked_();};

function gradeAdoptions(e,tabs=[e.answer]){
 const read=e.c.scoringReadContext_(),courseId='course-a',email='student@example.com',date='2026-09-29';
 const responses=tabs.flatMap(sheet=>{
  const target={spreadsheetId:sourceId,sheetId:sheet.sheetId,key:JSON.stringify([sourceId,sheet.sheetId])};
  const snapshot=e.c.scoringSnapshot_(read,target);
  return snapshot.values.slice(1).map((row,i)=>({id:JSON.stringify([sourceId,sheet.sheetId,i+2]),courseId,email,date}));
 });
 const mappings=e.c.readMappingEntries_(true),studentValues=e.sheets.get('Students').getDataRange().getDisplayValues();
 return JSON.parse(JSON.stringify(e.c.scoringGradeAdoptions_(read,{mappings,studentValues,responses})));
}

test('grade reuse returns all current scoring members and the only adopted response across tabs',()=>{
 const e=setup(),other=new AdminSheet('回答 2',e.answer.rows);
 e.source.sheets.set(other.name,other);e.sheets.get('Response mapping').rows.push([sourceId,other.name,'授業A','course-a','']);
 const expected=[e.answer,other].map(sheet=>JSON.stringify([sourceId,sheet.sheetId,2]));
 const group=review(e).groups[0];e.c.scoringChooseResponses({target:e.target,groupId:group.id,fingerprint:group.fingerprint,accepted:[expected[1]]});
 const unrelated=new AdminSheet('回答 3',e.answer.rows);
 e.source.sheets.set(unrelated.name,unrelated);e.sheets.get('Response mapping').rows.push([sourceId,unrelated.name,'授業B','course-b','']);
 unrelated.getRange=()=>{throw Error('other course read unnecessarily');};
 other.rows[1][other.rows[0].indexOf('点数')]=5;
 const before=structuredClone([e.answer.rows,other.rows]);
 assert.deepEqual(gradeAdoptions(e,[e.answer,other]),[{courseId:'course-a',email:'student@example.com',date:'2026-09-29',ids:expected.sort(),adoptedId:JSON.stringify([sourceId,other.sheetId,2])}]);
 assert.deepEqual([e.answer.rows,other.rows],before);
});

test('grade reuse checks unbound tabs for new members and invalidates an old scoring choice',()=>{
 const e=setup();repeat(e);choose(e,[0]);
 const unbound=new AdminSheet('回答 2',e.answer.rows.map(row=>row.filter((value,i)=>e.answer.rows[0][i]!=='管理')).slice(0,2));
 e.source.sheets.set(unbound.name,unbound);
 assert.deepEqual(gradeAdoptions(e),[]);
});

test('grade reuse accepts a valid legacy decision but requires its selected response to be a current member',()=>{
 const e=setup();repeat(e);
 const group=review(e).groups[0],ids=[2,3].map(row=>JSON.stringify([sourceId,e.answer.sheetId,row]));
 const legacy=new AdminSheet('_scoring_decisions',[['key','JSON'],[group.id,JSON.stringify({fingerprint:group.fingerprint,accepted:[ids[1]]})]]);
 e.sheets.set(legacy.name,legacy);
 assert.deepEqual(gradeAdoptions(e),[{courseId:'course-a',email:'student@example.com',date:'2026-09-29',ids,adoptedId:ids[1]}]);
 legacy.rows[1][1]=JSON.stringify({fingerprint:group.fingerprint,accepted:[JSON.stringify([sourceId,e.answer.sheetId,11])]});
 assert.deepEqual(gradeAdoptions(e),[]);
});

test('grade reuse holds stale, partial and corrupt management choices and never falls back to older legacy data',()=>{
 const e=setup();repeat(e);
 const {id,fingerprint,responses}=review(e).groups[0];
 e.sheets.set('_scoring_decisions',new AdminSheet('_scoring_decisions',[['key','JSON'],[id,JSON.stringify({fingerprint,accepted:[responses[1].key]})]]));
 choose(e,[0]);
 const column=e.answer.rows[0].indexOf('Turret records'),answer=e.answer.rows[0].indexOf('回答'),original=e.answer.rows[1][answer];
 e.answer.rows[1][answer]='編集';assert.deepEqual(gradeAdoptions(e),[]);e.answer.rows[1][answer]=original;
 choose(e,[0,1]);assert.deepEqual(gradeAdoptions(e),[]);choose(e,[0]);
 e.answer.rows[2][column]='';assert.deepEqual(gradeAdoptions(e),[]);
 e.answer.rows[2][column]='{broken';assert.deepEqual(gradeAdoptions(e),[]);
});

test('grade reuse leaves unbound tabs unread when duplicate answers have no scoring decisions',()=>{
 const e=setup();repeat(e);
 const unbound=new AdminSheet('回答 2',[['メール','授業の日付を入力してください'],['student@example.com','2026-09-29']]);
 e.source.sheets.set(unbound.name,unbound);
 unbound.getRange=()=>{throw Error('unbound tab read unnecessarily');};
 assert.deepEqual(gradeAdoptions(e),[]);
});

test('grade reuse leaves decisions for manual review when the optional scoring settings are unreadable',()=>{
 const e=setup();repeat(e);choose(e,[0]);
 e.props.set('TURRET_SCORING_CONFIG','{broken');
 assert.deepEqual(gradeAdoptions(e),[]);
 assert.throws(()=>review(e),/採点設定/);
});

function overview(e){
 return e.c.returnOverview_(e.c.getConfig_(),e.c.getManagedRecords_());
}
function pending(e){
 const s=overview(e);
 return s.ungraded+s.waiting+s.review;
}

test('a returned adopted answer and an ungraded excluded answer need no return summary',()=>{
 const e=setup();repeat(e);e.answer.rows[2][3]='';choose(e,[0]);send(e);
 assert.equal(e.posts.length,1);assert.equal(pending(e),0);
});

test('only adopted ungraded answers are counted after choosing among duplicates',()=>{
 const e=setup();repeat(e);e.answer.rows[1][3]='';e.answer.rows[2][3]='';choose(e,[1]);
 const summary=overview(e);assert.equal(summary.ungraded,1);
 assert.equal(summary.duplicates,0);
});

for(const graded of [false,true])test('unresolved duplicates share one return summary and are counted separately from ungraded answers: graded='+graded,()=>{
 const e=setup();repeat(e);if(!graded){e.answer.rows[1][3]='';e.answer.rows[2][3]='';}
 const s=overview(e);
 assert.equal(s.tabs.length,1);assert.equal(s.tabs[0].label,'回答ブック / 回答 1');
 assert.equal(s.ungraded,0);assert.equal(s.waiting,0);assert.equal(s.review,1);
 assert.equal(s.duplicates,1);assert.match(s.tabs[0].reasons[0].action,/採点画面/);
});

test('a new response invalidates the adoption decision and returns all three answers to review',()=>{
 const e=setup();repeat(e);choose(e,[0]);repeat(e);e.answer.rows[3][3]='';
 const summary=overview(e);assert.equal(summary.ungraded,0);
 assert.equal(summary.duplicates,1);
});

test('cross-tab duplicates use the shared adoption decision in return summaries',()=>{
 const e=setup();const other=new AdminSheet('回答 2',e.answer.rows);other.rows[1][3]='';
 e.source.sheets.set(other.name,other);
 e.sheets.get('Response mapping').rows.push([sourceId,other.name,'授業A','course-a','']);
 assert.equal(overview(e).duplicates,1);
 const group=review(e).groups[0],accepted=group.responses.find(r=>r.target.sheetId===e.answer.sheetId);
 e.c.scoringChooseResponses({target:e.target,groupId:group.id,fingerprint:group.fingerprint,accepted:[accepted.key]});
 assert.equal(pending(e),0);
});

test('ordinary ungraded answers and disabled duplicate checks retain their original return summary behavior',()=>{
 const e=setup();e.answer.rows[1][3]='';
 assert.equal(overview(e).ungraded,1);
 e.c.scoringSetConfig({...e.c.scoringGetConfig(),lessonDateHeader:''});repeat(e);e.answer.rows[2][3]='';
 const summary=overview(e);assert.equal(summary.ungraded,2);assert.equal(summary.duplicates,0);
});

test('accepting both duplicates counts both missing scores but treats zero as graded',()=>{
 const e=setup();repeat(e);e.answer.rows[1][3]='';e.answer.rows[2][3]='';choose(e,[0,1]);
 assert.equal(overview(e).ungraded,2);
 const scoreCol=e.answer.rows[0].indexOf('点数');
 e.answer.rows[1][scoreCol]=0;assert.equal(overview(e).ungraded,1);
 e.answer.rows[2][scoreCol]=0;assert.equal(pending(e),0);
});

test('unresolved duplicates count once and an adopted orphan still needs review',()=>{
 const e=setup();repeat(e);e.answer.rows[1][2]='準備〇';e.answer.rows[2][2]='送信エラー';
 const summary=overview(e);assert.equal(summary.waiting,0);assert.equal(summary.review,1);
 assert.equal(summary.duplicates,1);
 choose(e,[0]);const after=overview(e);assert.equal(after.review,1);assert.equal(after.duplicates,0);
});

test('return summaries use the send record when the response status write failed',()=>{
 const e=setup();
 e.c.prepareSendData();
 const send=e.sheets.get('Feedback posts'),status=send.rows[0].indexOf('Posting status');
 send.rows[1][status]='済';
 assert.equal(e.answer.rows[1][2],'Ready to post');
 assert.equal(pending(e),0);
 send.rows[1][status]='送信確認待ち';
 const summary=overview(e);
 assert.equal(summary.waiting,0);
 assert.equal(summary.review,1);
 assert.equal(e.answer.rows[1][2],'Ready to post');
});

test('legacy forms without lesson dates keep ordinary ungraded return summaries',()=>{
 const e=setup();e.props.delete('TURRET_SCORING_CONFIG');e.answer.rows[0][5]='自由記述';e.answer.rows[1][3]='';
 const summary=overview(e);assert.equal(summary.ungraded,1);assert.equal(summary.duplicates,0);
});

test('default lesson dates detect review waiting even before scoring settings are saved',()=>{
 const e=setup();e.props.delete('TURRET_SCORING_CONFIG');repeat(e);
 assert.equal(overview(e).duplicates,1);
});

test('return summaries preserve answers and adoption records and stop on unreadable decisions',()=>{
 const e=setup();repeat(e);choose(e,[0]);
 const before=structuredClone(e.answer.rows);overview(e);assert.deepEqual(e.answer.rows,before);
 const column=e.answer.rows[0].indexOf('Turret records');assert.notEqual(column,-1);
 e.answer.rows[1][column]='broken';const messages=[];
 e.c.GmailApp={sendEmail:(...args)=>messages.push(args)};
 assert.throws(()=>overview(e),/管理列/);
 assert.equal(messages.length,0);assert.equal(e.isLocked(),false);
});

test('same student, class and lesson date are duplicates even when submitted on different days',()=>{
 const e=setup();repeat(e);const r=review(e);assert.equal(r.groups.length,1);assert.equal(r.groups[0].responses.length,2);
 assert.equal(r.rows[2].state,'pending');assert.equal(r.rows[3].state,'pending');send(e);assert.equal(e.posts.length,0);
 choose(e,[1]);send(e);assert.equal(e.posts.length,1);assert.match(e.posts[0].data.text,/B\+/);assert.equal(e.answer.rows.length,3);
});

test('ordinary responses need no adoption step and accepting both sends both once',()=>{
 const e=setup();assert.equal(review(e).rows[2].state,'single');send(e);assert.equal(e.posts.length,1);
 repeat(e);choose(e,[0,1]);send(e);assert.equal(e.posts.length,2);send(e);assert.equal(e.posts.length,2);
});

test('a duplicate arriving after preparation holds the old queued post until reviewed',()=>{
 const e=setup();e.c.importFromFormsToEval();e.c.evalToSendSheet();repeat(e);
 e.c.sendMessagesUnlocked_();assert.equal(e.posts.length,0);choose(e,[1]);send(e);assert.equal(e.posts.length,1);assert.match(e.posts[0].data.text,/B\+/);
 choose(e,[0,1]);send(e);assert.equal(e.posts.length,2);
});

test('accepting a newer response after return adds a post and preserves the old one',()=>{
 const e=setup();send(e);const original=e.posts[0];repeat(e);send(e);assert.equal(e.posts.length,1);
 assert.equal(review(e).groups[0].responses[0].returned,true);choose(e,[1]);send(e);
 assert.equal(e.posts.length,2);assert.equal(e.posts[0],original);
});

test('new third response invalidates an old decision and rejects stale comparison choices',()=>{
 const e=setup();repeat(e);choose(e,[0]);const group=review(e).groups[0];
 repeat(e);
 assert.throws(()=>e.c.scoringChooseResponses({target:e.target,groupId:group.id,fingerprint:group.fingerprint,accepted:[group.responses[0].key]}),/更新|変更/);
 assert.equal(review(e).rows[2].state,'pending');send(e);assert.equal(e.posts.length,0);
});

test('different dates and different classes are independent; selected blank or invalid dates are held',()=>{
 const e=setup();repeat(e);e.answer.rows[2][5]='2026-09-30';assert.equal(review(e).groups.length,0);
 for(const date of ['', '2026-02-30','not a date']){e.answer.rows[2][5]=date;assert.equal(review(e).rows[3].state,'invalid-date');}
 const other=new AdminSheet('回答 2',[...e.answer.rows.map(row=>[...row])]);other.rows=other.rows.slice(0,2);e.source.sheets.set(other.name,other);
 e.sheets.get('Response mapping').rows.push([sourceId,other.name,'授業B','course-b','']);assert.equal(review(e).groups.length,0);
});

test('without a date mapping duplication checking is explicitly disabled',()=>{
 const e=setup();e.c.scoringSetConfig({...e.c.scoringGetConfig(),lessonDateHeader:''});repeat(e);
 const r=review(e);assert.equal(r.enabled,false);assert.equal(r.rows[2].state,'disabled');send(e);assert.equal(e.posts.length,2);
});

test('a partially failed grading write cannot be returned until a successful retry',()=>{
 const e=setup();e.answer.beforeWrite=values=>{if(values.some(row=>row.includes('失敗')))throw Error('write failed');};
 const p={target:e.target,rows:[{rowNumber:2,scores:[5,'','','',''],comment:'失敗'}]};assert.equal(saveLoaded(e.c,p).ok,false);
 send(e);assert.equal(e.posts.length,0);e.answer.beforeWrite=null;p.rows[0].comment='成功';assert.equal(saveLoaded(e.c,p).ok,true);
 send(e);assert.equal(e.posts.length,1);
});

test('a managed answer outside the registered return prefix remains held even after adoption',()=>{
 const e=setup();const managed=new AdminSheet('対象外の回答',e.answer.rows);e.sheets.set(managed.name,managed);
 e.c.saveManagedRecord_({id:'outside-form',kind:'form',responseSheetId:managed.sheetId,courseId:'course-b'});
 const index=e.c.scoringBuildReviewIndex_();const item=[...index.responses.values()].find(r=>r.target.sheetId===managed.sheetId);
 assert.equal(item.eligible,false);
});

test('default lesson-date detection also holds duplicates before the first scoring settings save',()=>{
 const e=setup();e.props.delete('TURRET_SCORING_CONFIG');repeat(e);
 assert.equal(review(e).rows[2].state,'pending');send(e);assert.equal(e.posts.length,0);
});

test('the second identically named lesson-date column is resolved and protected from grading writes',()=>{
 const e=setup();e.answer.rows[0].push('授業の日付を入力してください');e.answer.rows[1][5]='bad';e.answer.rows[1].push('2026-09-29');
 e.c.scoringSetConfig({...e.c.scoringGetConfig(),lessonDateHeader:'授業の日付を入力してください (2)'});
 assert.equal(review(e).rows[2].state,'single');
 e.c.scoringSetConfig({...e.c.scoringGetConfig(),scoreCols:['I','','','','']});
 assert.throws(()=>e.c.scoringSaveRows({target:e.target,rows:[{rowNumber:2,scores:[1]}]}),/識別|保存/);
});

test('タブをまたぐ採否待ちも管理とメールで1件、不採用の投稿結果不明だけは残す',()=>{
 const e=setup(),{c}=e;
 c.prepareSendData();
 const other=new AdminSheet('回答 2',e.answer.rows);other.rows[1][2]='';other.rows[1][3]='';
 e.source.sheets.set(other.name,other);e.sheets.get('Response mapping').rows.push([sourceId,other.name,'授業A','course-a','']);
 const snapshot=()=>c.returnSnapshot_(c.getConfig_(),c.getManagedRecords_(),e.ss);
 const s=snapshot();assert.deepEqual(Array.from(s.overview.tabs,t=>t.review),[1,0]);
 assert.match(c.reminderMessage_(s,[],true,'ja').body,/重複1件/);
 const group=review(e).groups[0];
 c.scoringChooseResponses({target:e.target,groupId:group.id,fingerprint:group.fingerprint,accepted:[group.responses.find(r=>r.target.sheetName===other.name).key]});
 assert.equal(snapshot().overview.review,0);
 e.sheets.get('Feedback posts').rows[1][9]='送信確認待ち';
 assert.equal(snapshot().overview.review,1);
});
