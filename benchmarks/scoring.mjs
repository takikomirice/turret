import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {scoringWorkload} from '../tests/helpers/scoring-workload.mjs';
import {AdminSheet,gradedPayload} from '../tests/helpers/scoring-environment.mjs';

for(const count of [500,5000]) {
  const e=scoringWorkload(count),start=performance.now();
  const result=e.c.scoringGetInitData({target:e.target,reviewMode:'summary'});
  const load={...e.metrics,bytes:Buffer.byteLength(JSON.stringify(result)),rows:result.rows.length,nodeMs:Math.round(performance.now()-start)};
  e.resetMetrics();const index=e.c.scoringBuildReturnGuard_();
  const guard={...e.metrics,eligible:[...index.responses.values()].filter(r=>r.eligible).length};
  console.log(JSON.stringify({answers:count,sheets:5,load,guard}));
  // 現行の直接送信準備には、回答とクラスを照合する名簿が必要。
  const students=[['No','Email address','Student number (optional)','Name','Class name','Course ID','studentId','Exclude (1)']];
  [...e.source.sheets.values()].forEach((sheet,s)=>{
    [...new Set(sheet.rows.slice(1).map(row=>row[0]))].forEach((email,i)=>students.push([students.length,email,String(i+1),'架空の生徒','クラス'+s,'course-'+s,'student-'+s+'-'+i,'']));
  });
  e.sheets.set('Students',new AdminSheet('Students',students));
  e.resetMetrics();e.c.prepareSendDataUnlocked_();
  const prepared=e.sheets.get('Feedback posts').getLastRow()-1;
  assert.equal(prepared,count);
  assert.equal(e.sheets.has('Grade data'),false);
  console.log(JSON.stringify({answers:count,prepare:{...e.metrics,prepared}}));
}

const saved=scoringWorkload(500,5);
const payload=gradedPayload(saved.c,{target:saved.target,rows:Array.from({length:100},(_,i)=>({rowNumber:i+2,scores:[3,'','','',''],comment:'架空の講評'}))});
let flushes=0,answerWrites=0;
saved.c.SpreadsheetApp.flush=()=>{flushes++;};
const getRange=saved.answer.getRange.bind(saved.answer);
saved.answer.getRange=(...args)=>{const range=getRange(...args),write=range.setValues;range.setValues=values=>{answerWrites++;return write(values);};return range;};
const result=saved.c.scoringSaveRows(payload);
assert.equal(result.ok,true);
console.log(JSON.stringify({save:{rows:100,ok:result.ok,flushes,answerWrites}}));

// 列の準備が済んだ運用中のタブで、少数行の保存が全行の読み戻しを繰り返さないことを測る。
for(const rows of [1,40,100]) {
 const e=scoringWorkload(1000,1);e.c.scoringManagementColumn_(e.answer,true);
 const payload=gradedPayload(e.c,{target:e.target,rows:Array.from({length:rows},(_,i)=>({rowNumber:i+2,scores:[4,'','','',''],comment:'架空の講評'}))});
 e.resetMetrics();let flushes=0;
 e.c.SpreadsheetApp.flush=()=>flushes++;
 const result=e.c.scoringSaveRows(payload);
 assert.equal(result.ok,true);
 console.log(JSON.stringify({savePrepared:{totalAnswers:1000,rows,flushes,...e.metrics}}));
}
