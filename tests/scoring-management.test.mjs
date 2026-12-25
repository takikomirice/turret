import {saveLoaded} from './helpers/scoring-environment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {scoringEnvironment,AdminSheet,sourceId} from './helpers/scoring-environment.mjs';
function setup(){
 const e=scoringEnvironment();
 e.c.scoringSetConfig({nameCol:'B',displayCols:['G'],scoreCols:['D','','','',''],commentCol:'E',lessonDateHeader:'授業の日付を入力してください'});
 e.sheets.set('Students',new AdminSheet('Students',[['No','Email address','Student number (optional)','Name','Class name','Course ID','studentId','Exclude (1)'],[1,'student@example.com','','生徒','授業A','course-a','student-a','']]));
 return e;
}
const review=e=>e.c.scoringGetReview({target:e.target});
const duplicate=e=>e.answer.rows.push(e.answer.rows[0].map(h=>({'メール':'student@example.com','名前':'生徒','点数':4,'授業の日付を入力してください':'2026-09-29','回答':'再提出'}[h]??'')));
const save=e=>saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[3,'','','',''],comment:'講評'}]});
const data=(sheet,row=2)=>JSON.parse(sheet.rows[row-1][sheet.rows[0].indexOf('Turret records')]);
test('adding management moves status to the right and preserves positional grading configuration and old drafts',()=>{
 const e=setup(),before=e.c.scoringGetInitData({target:e.target});
 const r=saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[3,'','','',''],comment:'講評',configRevision:before.configRevision}]});
 assert.equal(r.ok,true);assert.deepEqual(e.answer.rows[0],['メール','名前','点数','講評','授業の日付を入力してください','回答','Turret records','状態']);
 assert.equal(e.answer.rows[1][2],3);assert.equal(e.answer.rows[1][3],'講評');assert.equal(e.answer.rows[1][7],'');
 const after=e.c.scoringGetInitData({target:e.target});assert.equal(after.config.scoreCols[0],'C');assert.equal(after.config.commentCol,'D');
 assert.equal(save(e).ok,true);assert.equal(e.answer.rows[1][2],3);
});

test('saving a batch checks an older layout revision once and rejects unrelated revisions',()=>{
 const e=setup(),before=e.c.scoringGetInitData({target:e.target});
 e.c.scoringManagementColumn_(e.answer,true);
 const after=e.c.scoringGetInitData({target:e.target});
 assert.notEqual(before.configRevision,after.configRevision);
 for(let i=0;i<25;i++){const row=[...e.answer.rows[1]];row[0]='other'+i+'@example.org';e.answer.rows.push(row);}
 const init=e.c.scoringGetInitData({target:e.target});
 const getRange=e.answer.getRange.bind(e.answer);
 let headers=0,notes=0;
 e.answer.getRange=(row,col,height,width)=>{
  const range=getRange(row,col,height,width),display=range.getDisplayValues,note=range.getNote;
  const raw=range.getValues;
  range.getValues=()=>{if(row===1 && col===1 && width>1)headers++;return raw();};
  range.getDisplayValues=()=>{if(row===1 && col===1 && width>1)headers++;return display();};
  range.getNote=()=>{notes++;return note();};
  return range;
 };
 const rows=Array.from({length:26},(_,i)=>({
  rowNumber:i+2,configRevision:i===25?'unrelated':i===24?after.configRevision:before.configRevision,
  scores:[3,'','','',''],comment:'講評'
 }));
 const result=saveLoaded(e.c,{target:e.target,rows},init);
 assert.equal(result.ok,false);
 assert.ok(result.results.slice(0,25).every(row=>row.ok));
 assert.match(result.results[25].error,/列設定が変更/);
 assert.equal(e.answer.rows[26][e.answer.rows[0].indexOf('点数')],'');
 assert.deepEqual([headers,notes],[3,2]);
});

test('a moved score column rejects a stale revision and a new revision saves after adding a column',()=>{
 const e=setup();
 save(e);
 e.c.scoringSetConfig({...e.c.scoringGetConfig(),scoreHeaders:['点数','','','',''],commentHeader:'講評'});
 const before=e.c.scoringGetInitData({target:e.target});
 e.answer.moveColumns(e.answer.getRange(1,3,e.answer.getMaxRows(),1),2);
 e.answer.getRange(1,e.answer.getLastColumn()+1,2,1).setValues([['追加の列'],['既存値']]);
 const attempt=configRevision=>saveLoaded(e.c,{target:e.target,rows:[{
  rowNumber:2,configRevision,scores:[0,'','','',''],comment:'列移動後'
 }]});
 assert.match(attempt(before.configRevision).results[0].error,/列設定が変更/);
 assert.equal(e.answer.rows[1][e.answer.rows[0].indexOf('点数')],3);
 const updated=e.c.scoringGetInitData({target:e.target});
 assert.equal(attempt(updated.configRevision).ok,true);
 assert.deepEqual(e.answer.rows[0].slice(-3),['追加の列','Turret records','状態']);
 assert.equal(e.answer.rows[1][e.answer.rows[0].indexOf('点数')],0);
 assert.equal(e.answer.rows[1][e.answer.rows[0].indexOf('講評')],'列移動後');
 assert.equal(e.answer.rows[1][e.answer.rows[0].indexOf('追加の列')],'既存値');
});
const choose=(e,indices)=>{const g=review(e).groups[0];return e.c.scoringChooseResponses({target:e.target,groupId:g.id,fingerprint:g.fingerprint,accepted:indices===null?null:indices.map(i=>g.responses[i].key)});};
test('grading and duplicate choices persist in one answer column without creating journal tabs',()=>{
 const e=setup();duplicate(e);choose(e,[1]);assert.equal(save(e).ok,true);
 assert.equal(data(e.answer).save.state,'complete');assert.equal(data(e.answer).duplicate.choice,'excluded');
 assert.equal(review(e).rows[3].state,'adopted');assert.equal(e.sheets.has('_scoring_saves'),false);assert.equal(e.sheets.has('_scoring_decisions'),false);
 assert.equal(e.answer.rows[0].filter(h=>h==='Turret records').length,1);
 assert.ok(e.c.scoringGetComparison({target:e.target,groupId:review(e).groups[0].id}).responses.every(r=>r.answers.every(a=>a.header!=='Turret records')));
});
test('a partially replaced duplicate decision across sheets holds the entire group until retry',()=>{
 const e=setup(),other=new AdminSheet('回答 2',e.answer.rows);e.source.sheets.set(other.name,other);
 choose(e,[0]);
 const second=review(e).groups[0].responses[1].target.sheetId===other.sheetId?other:e.answer;
 second.beforeWrite=values=>{if(values.some(r=>r.some(v=>typeof v==='string'&&v.includes('"duplicate"'))))throw Error('write denied');};
 assert.throws(()=>choose(e,[1]),/write denied/);
 assert.ok(review(e).groups[0].responses.every(r=>r.state==='pending'&&!r.eligible));
 second.beforeWrite=null;choose(e,[1]);assert.equal(review(e).groups[0].responses[1].state,'adopted');
});
test('clearing a choice and receiving another answer invalidate the whole choice',()=>{
 const e=setup();duplicate(e);choose(e,[0]);choose(e,null);assert.equal(review(e).rows[2].state,'pending');
 choose(e,[0]);duplicate(e);assert.equal(review(e).rows[2].state,'pending');
});
test('malformed management cells cannot be overwritten or returned',()=>{
 const e=setup(),init=e.c.scoringGetInitData({target:e.target});e.answer.rows[0].push('管理');e.answer.rows[1].push('{broken');
 assert.equal(saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[3,'','','',''],comment:'講評'}]},init).ok,false);assert.equal(e.answer.rows[1][3],'');assert.throws(()=>review(e),/管理/);
});
test('preparing sheets migrates old journals with readback, keeps choices and removes only migrated tabs',()=>{
 const e=setup();duplicate(e);const g=review(e).groups[0];
 e.sheets.set('_scoring_saves',new AdminSheet('_scoring_saves',[['key','JSON'],[JSON.stringify([sourceId,e.answer.sheetId,2]),'{"state":"pending"}']]));
 e.sheets.set('_scoring_decisions',new AdminSheet('_scoring_decisions',[['key','JSON'],[g.id,JSON.stringify({fingerprint:g.fingerprint,accepted:[g.responses[1].key]})]]));
 e.c.initializeSheetsUnlocked_();assert.equal(e.sheets.has('System records'),true);
 assert.equal(e.sheets.has('_scoring_saves'),false);assert.equal(e.sheets.has('_scoring_decisions'),false);
 assert.equal(review(e).rows[2].saveFailed,true);assert.equal(review(e).rows[3].state,'adopted');
 assert.equal(save(e).ok,true);assert.equal(review(e).rows[3].state,'adopted');
});
test('migration readback failure retains legacy records and retries without losing newer column data',()=>{
 const e=setup(),key=JSON.stringify([sourceId,e.answer.sheetId,2]);
 e.sheets.set('_scoring_saves',new AdminSheet('_scoring_saves',[['key','JSON'],[key,'{"state":"pending"}']]));
 const range=e.answer.getRange.bind(e.answer);e.answer.getRange=(...args)=>{const r=range(...args),set=r.setValues;r.setValues=values=>values.some(row=>row.some(v=>typeof v==='string'&&v.includes('"save"')))?r:set(values);return r;};
 assert.throws(()=>e.c.initializeSheetsUnlocked_(),/確認|保存/);assert.equal(e.sheets.has('_scoring_saves'),true);
 e.answer.getRange=range;assert.equal(save(e).ok,true);e.c.initializeSheetsUnlocked_();assert.equal(data(e.answer).save.state,'complete');assert.equal(e.sheets.has('_scoring_saves'),false);
});
test('management is reserved for internal data in output columns and reply fields',()=>{
 const e=setup();save(e);
 e.c.scoringSetConfig({scoreCols:['G','','','',''],commentCol:''});assert.throws(()=>save(e),/管理|保存/);
 const cfg=e.c.getConfig_();cfg.fields.push({key:'internal',sourceHeader:'管理',type:'text'});assert.throws(()=>e.c.validateConfigDraft_(cfg),/管理/);
});
test('missing legacy targets and invalid records prevent deleting either journal',()=>{
 const e=setup();e.sheets.set('_scoring_saves',new AdminSheet('_scoring_saves',[['key','JSON'],[JSON.stringify(['missing',123,2]),'{"state":"pending"}']]));
 e.sheets.set('_scoring_decisions',new AdminSheet('_scoring_decisions',[['key','JSON']]));
 assert.throws(()=>e.c.initializeSheetsUnlocked_(),/移行先/);assert.equal(e.sheets.has('_scoring_saves'),true);assert.equal(e.sheets.has('_scoring_decisions'),true);
});
test('management layout resumes after a column move fails without misdirecting old drafts',()=>{
 const e=setup(),before=e.c.scoringGetInitData({target:e.target}),move=e.answer.moveColumns.bind(e.answer);let fail=true;
 e.answer.moveColumns=(...args)=>{if(fail){fail=false;throw Error('move failed');}return move(...args);};
 assert.throws(()=>save(e),/move failed/);
 assert.equal(saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[4,'','','',''],comment:'再保存',configRevision:before.configRevision}]}).ok,true);
 assert.equal(e.answer.rows[1][e.answer.rows[0].indexOf('点数')],4);assert.equal(e.answer.rows[1][e.answer.rows[0].indexOf('講評')],'再保存');
});
test('choices span separate registered workbooks and grading in one preserves the choice',()=>{
 const e=setup(),secondId='source_second_123456789012345',second=e.addBook(secondId),other=new AdminSheet('回答 2',e.answer.rows);second.sheets.set(other.name,other);
 e.configure({formSources:[{id:sourceId},{id:secondId}]});choose(e,[1]);save(e);
 assert.equal(review(e).groups[0].responses.filter(r=>r.state==='adopted').length,1);
 assert.equal(data(other).duplicate.choice,'adopted');assert.equal(e.sheets.has('_scoring_decisions'),false);
});

test('legacy duplicate fingerprints retain blank headers and repeated literal header names during column moves',()=>{
 const e=setup(),headers=['回答','','回答','回答 (2)','状態'],row=['a','blank','b','c',''];
 const expected=['a','blank','b','c',''];
 assert.deepEqual(Array.from(e.c.scoringFingerprintValues_(row,headers,new Set([4]),null)),expected);
 const moved=['回答','','回答','回答 (2)','管理','状態'];
 assert.deepEqual(Array.from(e.c.scoringFingerprintValues_(['a','blank','b','c','{}',''],moved,new Set([5]),{headers})),expected);
});

test('malformed header layout bindings cannot override grading configuration',()=>{
 const e=setup();save(e);const range=e.answer.getRange(1,e.answer.rows[0].indexOf('Turret records')+1),note=JSON.parse(range.getNote());
 note.bindings.startRow=999;range.setNote(JSON.stringify(note));
 assert.throws(()=>save(e),/メモ/);
});
