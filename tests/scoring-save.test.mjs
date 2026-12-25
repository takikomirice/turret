import {saveLoaded} from './helpers/scoring-environment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {scoringEnvironment,AdminSheet} from './helpers/scoring-environment.mjs';
const config={nameCol:'B',displayCols:['G'],scoreCols:['D','','','',''],commentCol:'E',ruleOutputSlots:[],startRow:2,headerRow:1};
function setup(){const e=scoringEnvironment();e.c.scoringSetConfig(config);return e;}
const cell=(e,row,header)=>e.answer.rows[row-1][e.answer.rows[0].indexOf(header)];
const states=e=>e.answer.rows.slice(1).map((_,i)=>JSON.parse(cell(e,i+2,'Turret records')).save.state);
const prepare=e=>e.c.scoringManagementColumn_(e.answer,true);

test('saving returns freshly read display columns in configured order, including retained scores and cleared feedback',()=>{
 const e=setup();e.c.scoringSetConfig({...config,displayCols:['E','','D','G','D']});
 e.answer.rows[1][3]=4;
 const result=saveLoaded(e.c,{target:e.target,refreshDisplays:true,rows:[{rowNumber:2,scores:['','','','',''],comment:''}]});
 assert.equal(result.ok,true);
 assert.deepEqual(JSON.parse(JSON.stringify(result.displayRefresh)),{columns:['D','C','F','C'],previousColumns:['E','D','G','D'],rows:[{rowNumber:2,displays:['',4,'回答内容',4]}]});
});

test('display refresh reads calculated cells after saving, batches consecutive rows and excludes failed rows',()=>{
 const e=setup();e.c.scoringSetConfig({...config,displayCols:['D','G']});
 e.answer.rows.push([...e.answer.rows[1].slice(0,6),'回答2'],[...e.answer.rows[1].slice(0,6),'回答3']);prepare(e);
 const getRange=e.answer.getRange.bind(e.answer),reads=[];
 e.answer.getRange=(row,col,height=1,width=1)=>{const range=getRange(row,col,height,width),read=range.getValues;
  range.getValues=()=>{const values=read();if(row>1&&col===3&&width===4){reads.push([row,height]);assert.equal(JSON.parse(cell(e,2,'Turret records')).save.state,'complete');assert.equal(JSON.parse(cell(e,3,'Turret records')).save.state,'complete');values.forEach((r,i)=>{r[3]=cell(e,row+i,'点数')===0?'採点済み':'未採点';});}return values;};return range;};
 const result=saveLoaded(e.c,{target:e.target,refreshDisplays:true,rows:[2,3,4].map(rowNumber=>({rowNumber,scores:rowNumber===4?[]:[0,'','','',''],comment:'保存'}))});
 assert.equal(result.ok,false);assert.deepEqual(reads,[[2,2]]);
 assert.deepEqual(JSON.parse(JSON.stringify(result.displayRefresh.rows)),[{rowNumber:2,displays:[0,'採点済み']},{rowNumber:3,displays:[0,'採点済み']}]);
});

test('display read failure does not turn confirmed saves into failures or keep them pending',()=>{
 const e=setup(),getRange=e.answer.getRange.bind(e.answer);
 e.answer.getRange=(row,col,...rest)=>{const range=getRange(row,col,...rest);if(row>1&&col===6)range.getValues=()=>{throw Error('read failed');};return range;};
 const result=saveLoaded(e.c,{target:e.target,refreshDisplays:true,rows:[{rowNumber:2,scores:[0,'','','',''],comment:'保存'}]});
 assert.equal(result.ok,true);assert.deepEqual(states(e),['complete']);assert.match(result.displayRefresh.error,/read failed/);
 assert.equal(result.displayRefresh.rows,undefined);
});

test('display refresh handles empty display columns and failed saves without reading answer ranges',()=>{
 const e=setup();e.c.scoringSetConfig({...config,displayCols:[]});
 let result=saveLoaded(e.c,{target:e.target,refreshDisplays:true,rows:[{rowNumber:2,scores:[0,'','','',''],comment:'保存'}]});
 assert.deepEqual(JSON.parse(JSON.stringify(result.displayRefresh)),{columns:[],rows:[{rowNumber:2,displays:[]}]});
 result=saveLoaded(e.c,{target:e.target,refreshDisplays:true,rows:[{rowNumber:2,scores:[],comment:'不正'}]});
 assert.equal(result.ok,false);assert.deepEqual(Array.from(result.displayRefresh.rows),[]);
 result=saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[0,'','','',''],comment:'旧クライアント'}]});
 assert.equal(result.ok,true);assert.equal(result.displayRefresh,undefined);
});

test('a pending-state failure prevents answer writes and completion failure never reports success',()=>{
 for(const failedState of ['pending','complete']) {
  const e=setup();prepare(e);
  e.answer.beforeWrite=values=>{if(values.some(row=>row.some(v=>typeof v==='string' && v.startsWith('{') && JSON.parse(v).save?.state===failedState)))throw Error('management write failed');};
  const result=saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[0,'','','',''],comment:'saved'}]});
  assert.equal(result.ok,false);assert.equal(result.results[0].ok,false);
  if(failedState==='pending')assert.equal(cell(e,2,'点数'),'');
  else {assert.equal(cell(e,2,'点数'),0);assert.deepEqual(states(e),['pending']);}
 }
});
test('every row is durably pending before any batch answer write and complete only after the answer checkpoint',()=>{
 const e=setup();e.answer.rows.push([...e.answer.rows[1].slice(0,6),'回答2']);prepare(e);let writes=0,answerCheckpoint=false,pendingCheckpoint=false;
 e.c.SpreadsheetApp.flush=()=>{if(!writes){assert.deepEqual(states(e),['pending','pending']);pendingCheckpoint=true;}else answerCheckpoint=true;};
 e.answer.beforeWrite=values=>{if(values.some(row=>row.includes('saved'))){assert.equal(pendingCheckpoint,true);assert.deepEqual(states(e),['pending','pending']);writes++;}};
 const result=saveLoaded(e.c,{target:e.target,rows:[2,3].map(rowNumber=>({rowNumber,scores:[0,'','','',''],comment:'saved'}))});
 assert.equal(result.ok,true);assert.equal(answerCheckpoint,true);assert.deepEqual(states(e),['complete','complete']);
});
test('an answer checkpoint failure keeps every affected row pending until retry',()=>{
 const e=setup();e.answer.rows.push([...e.answer.rows[1].slice(0,6),'回答2']);prepare(e);let checkpoint=0;
 e.c.SpreadsheetApp.flush=()=>{if(++checkpoint===2)throw Error('checkpoint failed');};
 const payload={target:e.target,rows:[2,3].map(rowNumber=>({rowNumber,scores:[3,'','','',''],comment:'saved'}))};
 const result=saveLoaded(e.c,payload);assert.equal(result.ok,false);assert.equal(result.results.every(r=>!r.ok),true);
 assert.deepEqual(states(e),['pending','pending']);
 e.c.SpreadsheetApp.flush=()=>{};assert.equal(saveLoaded(e.c,payload).ok,true);
});

test('batch writes preserve holes, untouched formulas, zero, and the order of repeated row edits',()=>{
 const e=setup();e.answer.rows.push([...e.answer.rows[1].slice(0,6),'回答2'],[...e.answer.rows[1].slice(0,6),'回答3']);
 e.answer.rows[1][3]='=1+2';e.answer.rows[2][3]='=2+2';e.answer.rows[3][3]=5;
 const result=saveLoaded(e.c,{target:e.target,rows:[
  {rowNumber:4,scores:[0,'','','',''],comment:'first'},
  {rowNumber:2,scores:['','','','',''],comment:'kept'},
  {rowNumber:4,scores:['','','','',''],comment:'last'}
 ]});
 assert.equal(result.ok,true);assert.deepEqual(Array.from(result.results,r=>r.rowNumber),[4,2,4]);
 assert.equal(cell(e,2,'点数'),'=1+2');assert.equal(cell(e,3,'点数'),'=2+2');assert.equal(cell(e,4,'点数'),0);assert.equal(cell(e,4,'講評'),'last');
});

test('a failed later column segment leaves only its row pending and never writes intervening answer columns',()=>{
 const e=setup();e.answer.rows.push([...e.answer.rows[1].slice(0,6),'回答2']);
 e.answer.rows[2][0]='other@example.invalid';
 e.c.scoringSetConfig({...config,commentCol:'G'});
 e.answer.beforeWrite=values=>{if(values.some(row=>row.includes('fail')))throw Error('write failed');};
 const result=saveLoaded(e.c,{target:e.target,rows:[
  {rowNumber:2,scores:[0,'','','',''],comment:'ok'},
  {rowNumber:3,scores:[1,'','','',''],comment:'fail'}
 ]});
 assert.deepEqual(Array.from(result.results,r=>r.ok),[true,false]);
 assert.equal(cell(e,2,'授業の日付を入力してください'),'2026-09-29');assert.equal(cell(e,3,'授業の日付を入力してください'),'2026-09-29');
 assert.deepEqual(states(e),['complete','pending']);
});

test('read and save use an authorized ID target, preserve zero and do not send',()=>{
 const e=setup();const data=e.c.scoringGetInitData({target:e.target});
 assert.equal(data.rows[0].displays[0],'回答内容');
 const result=saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[0,'','','',''],comment:'講評'}]});
 assert.equal(result.ok,true);assert.equal(cell(e,2,'点数'),0);assert.equal(cell(e,2,'講評'),'講評');assert.equal(cell(e,2,'状態'),'');
 assert.equal(e.sheets.has('Feedback posts'),false);assert.equal(e.isLocked(),false);
});

test('blank scores preserve existing values while empty feedback clears it',()=>{
 const e=setup();e.answer.rows[1][3]=3;e.answer.rows[1][4]='以前';
 saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:['','','','',''],comment:''}]});
 assert.equal(cell(e,2,'点数'),3);assert.equal(cell(e,2,'講評'),'');
});

test('save refuses headers, fractional rows, out of bounds and unregistered targets',()=>{
 const e=setup();
 for(const rowNumber of [1,2.5,3]){const r=saveLoaded(e.c,{target:e.target,rows:[{rowNumber,scores:[3,'','','',''],comment:'bad'}]});assert.equal(r.ok,false);}
 assert.equal(cell(e,2,'点数'),'');assert.equal(e.answer.rows.length,2);
 for(const api of ['scoringGetInitData','scoringSaveRows'])assert.throws(()=>e.c[api]({target:{spreadsheetId:'other',sheetId:e.answer.sheetId},rows:[]}),/対象|登録/);
});

test('partial save failures report individual rows and release the common lock',()=>{
 const e=setup();e.answer.rows.push(['other@example.com','別','','','','2026-09-29','別の回答']);
 e.answer.beforeWrite=values=>{if(values.some(row=>row.includes('失敗')))throw Error('sheet unavailable');};
 const r=saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[3,'','','',''],comment:'成功'},{rowNumber:3,scores:[2,'','','',''],comment:'失敗'}]});
 assert.deepEqual(Array.from(r.results,x=>x.ok),[true,false]);assert.equal(r.ok,false);assert.equal(e.isLocked(),false);
});

test('saving while locked or as another viewer never reports success',()=>{
 const e=setup(),payload={target:e.target,rows:[{rowNumber:2,scores:[3,'','','',''],comment:'講評'}]};
 e.c.withAppLock_(()=>assert.equal(saveLoaded(e.c,payload).errorCode,'BUSY'));
 e.c.Session.getActiveUser=()=>({getEmail:()=> 'other@example.com'});assert.throws(()=>saveLoaded(e.c,payload),/本人/);
 assert.equal(e.answer.rows[1][3],'');
});

test('feedback beginning with an equals sign is saved as text rather than a sheet formula',()=>{
 const e=setup();saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[3,'','','',''],comment:'=1+1'}]});
 assert.equal(e.answer.getRange(2,e.answer.rows[0].indexOf('講評')+1).getFormulas()[0][0],'');
});

test('legacy scoring journals remain read-only until explicit migration',()=>{
 const e=setup(),journal=new AdminSheet('_scoring_saves',[['key','JSON'],['prior','{"state":"complete"}']]);e.sheets.set(journal.name,journal);
 assert.equal(saveLoaded(e.c,{target:e.target,rows:[{rowNumber:2,scores:[0,'','','',''],comment:'new'}]}).ok,true);
 assert.deepEqual(journal.rows[0],['key','JSON']);assert.deepEqual(states(e),['complete']);assert.equal(e.c.scoringReadRecords_('_scoring_saves').records.get('prior').data.state,'complete');
});

test('採点の保存は更新中の検査とタブ解決で同じ管理記録を使う',()=>{
 const e=setup(),init=e.c.scoringGetInitData({target:e.target}),read=e.c.getManagedRecords_;let reads=0;
 e.c.getManagedRecords_=(...args)=>{reads++;return read(...args);};
 const payload={target:e.target,rows:[{rowNumber:2,scores:[0,'','','',''],comment:'保存'}]};
 assert.equal(saveLoaded(e.c,payload,init).ok,true);
 assert.equal(reads,1);
 e.c.getManagedRecords_=()=>[{kind:'form',formUpdate:{}}];
 assert.throws(()=>saveLoaded(e.c,payload,init),/更新が途中/);
});

function loadedRows(e){
 const init=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});
 return init.rows.map(({rowNumber,answerRevision,gradeRevision})=>({rowNumber,answerRevision,gradeRevision,configRevision:init.configRevision}));
}
test('2画面で古い3点だけを拒否し、他行と応答消失後の再要求を保護する',()=>{
 const e=setup();e.answer.rows.push(['other@example.com','B','','','','2026-09-29','別']);
 const [a,b]=loadedRows(e),save=rows=>e.c.scoringSaveRows({target:e.target,rows});
 const grade=(row,n)=>({...row,scores:[n,'','','',''],comment:'講評'});
 assert.equal(save([grade(a,4)]).ok,true);
 const res=save([grade(a,3),grade(b,2)]);
 assert.deepEqual(Array.from(res.results,r=>r.ok),[false,true]);
 assert.deepEqual([cell(e,2,'点数'),cell(e,3,'点数')],[4,2]);
 let writes=0;e.answer.beforeWrite=()=>writes++;
 const replay=save([grade(a,4)]);assert.equal(replay.ok,true);assert.equal(writes,0);
 assert.ok(replay.results[0].gradeRevision);assert.ok(replay.results[0].answerRevision);
});
test('行の入替、同時刻の別回答、版のない旧下書き、判別不能な同内容は書き込まない',()=>{
 for(const change of ['move','content','legacy','identical']){
  const e=setup();e.answer.rows[0].push('Timestamp');e.answer.rows[1].push('2026-09-29 09:00');
  if(change==='identical')e.answer.rows.push([...e.answer.rows[1]]);
  const [row]=loadedRows(e);
  if(change==='legacy'){delete row.answerRevision;delete row.gradeRevision;}
  if(change==='move')e.answer.rows[1][0]='other@example.com';
  if(change==='content')e.answer.rows[1][6]='別の提出内容';
  let writes=0;e.answer.beforeWrite=()=>writes++;
  const result=e.c.scoringSaveRows({target:e.target,rows:[{...row,scores:[4,'','','',''],comment:'講評'}]});
  assert.equal(result.ok,false,change);assert.equal(writes,0);assert.ok(result.results[0].errorCode);
 }
});
test('保存途中の同じ入力は再保存でき、途中の他者編集は保護する',()=>{
 for(const conflict of [true,false]){
  const e=setup();prepare(e);const [row]=loadedRows(e),payload={target:e.target,rows:[{...row,scores:[4,'','','',''],comment:'講評'}]};
  e.answer.beforeWrite=values=>{if(JSON.stringify(values).includes('complete'))throw Error('中断');};
  assert.equal(e.c.scoringSaveRows(payload).ok,false);e.answer.beforeWrite=null;
  if(conflict)e.answer.rows[1][2]=2;
  assert.equal(e.c.scoringSaveRows(payload).ok,!conflict);
  assert.equal(cell(e,2,'点数'),conflict?2:4);
 }
});

test('読込後に区別できない同一回答が挿入されても保存しない',()=>{
 const e=setup(),[row]=loadedRows(e);
 e.answer.rows.splice(1,0,[...e.answer.rows[1]]);
 const result=e.c.scoringSaveRows({target:e.target,rows:[{...row,scores:[2,'','','',''],comment:'保持'}]});
 assert.equal(result.ok,false);assert.equal(cell(e,2,'点数'),'');assert.equal(cell(e,3,'点数'),'');
});

for(const label of [42,new Date('2026-10-01T00:00:00Z')])test('数値・日付見出しがあっても元回答の版を一致させる '+label,()=>{
 const e=setup();e.answer.rows[0].push(label);e.answer.rows[1].push('識別用');
 const [row]=loadedRows(e);
 const save=()=>e.c.scoringSaveRows({target:e.target,rows:[{...row,scores:[4,'','','',''],comment:'初回'}]});
 assert.equal(save().ok,true);
 e.answer.rows[1][e.answer.rows[0].indexOf(label)]='別回答';assert.equal(save().ok,false);
});
for(const score of ['4.0','04','0.50'])test('得点の数値読戻し後の応答消失、直後の再編集と途中保存 '+score,()=>{
 for(const interrupt of [false,true]){
  const e=setup();prepare(e);const [row]=loadedRows(e);
  const save=(revision,comment='04')=>e.c.scoringSaveRows({target:e.target,rows:[{...row,gradeRevision:revision,scores:[score,'','','',''],comment}]});
  if(interrupt)e.answer.beforeWrite=values=>{if(JSON.stringify(values).includes('complete'))throw Error('中断');};
  assert.equal(save(row.gradeRevision).ok,!interrupt);
  e.answer.rows[1][e.answer.rows[0].indexOf('点数')]=Number(score);
  let writes=0;e.answer.beforeWrite=()=>writes++;
  const repeated=save(row.gradeRevision);assert.equal(repeated.ok,true);if(!interrupt)assert.equal(writes,0);
  const next=save(repeated.results[0].gradeRevision,'4.0');assert.equal(next.ok,true);
  e.answer.rows[1][e.answer.rows[0].indexOf('講評')]='4';
  assert.equal(save(next.results[0].gradeRevision,'変更').ok,false);
 }
});
