import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scoringEnvironment,AdminSheet,sourceId} from './helpers/scoring-environment.mjs';
import {plain} from './helpers/admin-environment.mjs';

function setup(){
 const e=scoringEnvironment(),{c,answer}=e;
 const b=new AdminSheet('回答 2',[answer.rows[0].slice(),['b@example.com','B','','4','','','別クラス']]);
 e.source.sheets.set(b.name,b);
 e.sheets.set('Response mapping',new AdminSheet('Response mapping',[['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,answer.name,'A','a',''],[sourceId,b.name,'B','b','']]));
 e.sheets.set('Students',new AdminSheet('Students',[['Email address','Name','Class name','Course ID'],['student@example.com','生徒','A','a'],['b@example.com','B','B','b'],['other@example.com','もう一人','A','a']]));
 const teacher={getBooleanCondition:()=>null};
 for(const sheet of [answer,b]){
  const range=sheet.getRange.bind(sheet);
  sheet.getRange=(...coords)=>Object.assign(range(...coords),{coords});
  sheet.formats=[teacher];
  sheet.getConditionalFormatRules=()=>sheet.formats;
  sheet.setConditionalFormatRules=rules=>{sheet.formats=rules;};
 }
 c.SpreadsheetApp.newConditionalFormatRule=()=>({
  whenFormulaSatisfied(formula){this.formula=formula;return this;},setBackground(color){this.color=color;return this;},
  setRanges(ranges){this.ranges=ranges;return this;},build(){return this;},getBooleanCondition(){return {getCriteriaValues:()=>[this.formula]};}
 });
 const profile=plain(c.gradeDefault_());profile.base.valueHeader='点数';
 answer.rows[0].push('タイムスタンプ');
 answer.rows[1][5]='';answer.rows[1][7]='2026/09/20 15:00';
 answer.rows.push(['other@example.com','もう一人','','3','','2026-09-22','色の確認','2026/09/21 10:30']);
 const saved=c.gradeSave({action:'draft',profile,revision:''});
 const run=()=>c.gradePreview(profile,true,saved.revision);
 const active=(row=2)=>({spreadsheetId:sourceId,sheetId:answer.sheetId,row});
 return {e,c,answer,b,profile,saved,teacher,run,active};
}
test('date check marks only lesson cells and preserves other rules and sheet values',()=>{
 const {answer,b,run,teacher}=setup(),before=plain(answer.rows),result=run();
 assert.deepEqual(plain(result.issues.map(i=>i.reason)).sort(),['blank','blank','future']);
 assert.deepEqual(plain(answer.formats.slice(0,-1).map(r=>r.color)).sort(),['#efe5ff','#ffe3e4']);
 assert.deepEqual(plain(answer.formats.slice(0,-1).flatMap(r=>r.ranges.map(range=>range.coords))).sort(),[[2,6,1,1],[3,6,1,1]]);
 assert.equal(answer.formats.at(-1),teacher);assert.equal(b.formats.length,2);
 assert.deepEqual(plain(answer.rows),before);
 const response=result.issues.find(i=>i.reason==='future').responses[0];
 assert.equal(response.excerpt,'色の確認');assert.equal(response.value,'3');
 assert.equal(result.issues.filter(i=>i.courseId==='a').length,2);
 run();assert.equal(answer.formats.length,3);
});
test('sheet recheck clears only this tab, including the last solved mark',()=>{
 const {c,answer,b,active,run,teacher}=setup();run();
 answer.rows[1][5]='2026-09-19';answer.rows[2][5]='2026-09-21';
 assert.equal(c.gradeCheckSheet_(active(),'check').count,0);
 assert.equal(answer.formats.length,1);assert.equal(answer.formats[0],teacher);assert.equal(b.formats.length,2);
 assert.throws(()=>c.gradeCheckSheet_({...active(),sheetId:99999},'check'),/回答シート/);
});
test('sheet decision persists by fingerprint and refresh synchronizes grade settings',()=>{
 const {c,answer,active,run,profile}=setup();
 answer.rows[1][5]='2026-09-19';answer.rows[2][5]='2026-09-19';answer.rows.push([...answer.rows[1]]);answer.rows[3][3]='5';
 profile.base.classIds=['a'];
 const saved=c.gradeSave({action:'draft',profile,revision:c.gradeReadStore_().revision});
 const check=()=>c.gradePreview(profile,true,saved.revision);
 const result=check();assert.equal(result.issues[0].type,'duplicate');
 assert.equal(result.splitGroups.length,2);
 assert.equal(c.gradeCheckSheet_(active(4),'adopt').count,0);
 const fresh=check();assert.equal(fresh.issues.length,0);
 assert.equal(fresh.updatedStore.value.draft.rules.duplicates.length,1);
 assert.ok(fresh.classes[0].rows.some(row=>row.includes('5')));
 answer.rows[3][6]='提出後の変更';assert.equal(check().issues[0].type,'duplicate');
 assert.throws(()=>c.gradeCheckSheet_(active(3),'extra'),/予定外/);
});
test('future dates block export, outside-calendar answers can be kept individually',()=>{
 const {c,answer,active,profile,saved}=setup();
 profile.base.classIds=['a'];profile.base.mapping.a='生物';
 profile.calendar=[{id:'x',title:'生物',date:'2026-09-22',time:''}];answer.rows[1][5]='2026-09-18';
 const store=c.gradeSave({action:'draft',profile,revision:saved.revision});
 const result=c.gradePreview(profile,true,store.revision);
 assert.deepEqual(plain(result.issues.map(i=>i.reason)).sort(),['future','off']);
 assert.throws(()=>c.gradeDownload(profile,result.revision),/未解決/);
 assert.equal(c.gradeCheckSheet_(active(),'extra').count,1);
 assert.equal(c.gradeReadStore_().value.draft.rules.answers.length,1);
});

test('a class-wide date decision never approves another student’s future date',()=>{
 const {c,answer,profile}=setup();
 profile.base.classIds=['a'];
 answer.rows[1][5]='2026-09-22';answer.rows[1][7]='2026/09/23';
 profile.rules.dates=[{courseId:'a',from:'2026-09-22',to:'2026-09-22',mode:'planned'}];
 const result=c.gradePreview(profile,true);
 assert.deepEqual(plain(result.issues.map(i=>i.reason)),['future']);
 assert.equal(result.issues[0].responses[0].email,'other@example.com');
});
test('a later sheet decision invalidates the download even if source rows were not changed',()=>{
 const {c,answer,profile,active,saved}=setup();
 profile.base.classIds=['a'];answer.rows[1][5]='2026-09-17';answer.rows[2][5]='2026-09-21';
 const store=c.gradeSave({action:'draft',profile,revision:saved.revision});
 const clean=c.gradePreview(profile,true,store.revision);
 profile.base.mapping.a='生物';profile.calendar=[{id:'x',title:'生物',date:'2026-09-21',time:''}];
 c.gradeSave({action:'draft',profile,revision:store.revision});
 c.gradePreview(profile,true,c.gradeReadStore_().revision);
 c.gradeCheckSheet_(active(),'extra');
 assert.throws(()=>c.gradeDownload(store.value.draft,clean.revision,store.revision),/情報更新/);
});

test('a sheet menu user who did not run the dashboard check cannot change the saved draft',()=>{
 const {c,e,run,active}=setup();run();
 const before=c.gradeReadStore_().revision;
 e.userProps.clear();
 assert.throws(()=>c.gradeCheckSheet_(active(),'check'),/情報更新/);
 assert.equal(c.gradeReadStore_().revision,before);
});

test('採用後の保存途中は旧4点のCSVを止め、日付と別に案内して再保存後に解除',()=>{
 const {c,answer,profile,saved,active,e}=setup();
 profile.base.classIds=['a'];answer.rows[1][5]='2026-09-19';answer.rows[1][3]=4;answer.rows[2][5]='2026-09-21';
 answer.rows[0].push('管理');
 const store=c.gradeSave({action:'draft',profile,revision:saved.revision});
 const check=()=>c.gradePreview(profile,true,store.revision);
 const original=check();assert.equal(original.issues.length,0);
 answer.rows[1][8]=JSON.stringify({v:1,save:{state:'pending'}});
 assert.throws(()=>c.gradeDownload(profile,original.revision),/再保存|未解決|変更/);
 const issue=check().issues[0];assert.equal(issue.type,'savePending');assert.match(issue.message,/回答 1.*2行.*採点画面で再保存/);
 const sheet=c.gradeCheckSheet_(active(),'check');assert.equal(sheet.count,0);assert.match(sheet.warnings.join(),/再保存/);
 answer.rows[1][8]='';const key=JSON.stringify([sourceId,answer.sheetId,2]);
 e.sheets.set('_scoring_saves',new AdminSheet('_scoring_saves',[['key','JSON'],[key,'{"state":"pending"}']]));
 assert.equal(check().issues[0].type,'savePending');
 answer.rows[1][8]=JSON.stringify({v:1,save:{state:'complete'}});assert.equal(check().revision,original.revision);
 answer.rows[1][3]=2;assert.equal(check().classes[0].rows.find(row=>row.includes('生徒'))?.at(-2),'2');
});

test('重複の採否後は関係する両タブだけ色を消し、先生の書式を保つ',()=>{
 const {e,c,answer,b,active,run,teacher}=setup();
 answer.rows[1][5]='2026-09-19';answer.rows[2][5]='2026-09-21';
 const other=new AdminSheet('回答 3',answer.rows.slice(0,2));e.source.sheets.set(other.name,other);
 e.sheets.get('Response mapping').rows.push([sourceId,other.name,'A','a','']);
 other.formats=[teacher];other.getConditionalFormatRules=()=>other.formats;other.setConditionalFormatRules=rules=>{other.formats=rules;};
 run();assert.deepEqual([answer.formats.length,other.formats.length],[2,2]);
 const unrelated=b.formats;b.setConditionalFormatRules=()=>assert.fail('対象外');
 c.gradeCheckSheet_(active(),'adopt');
 assert.deepEqual([answer.formats.length,other.formats.length],[1,1]);assert.equal(other.formats[0],teacher);assert.equal(b.formats,unrelated);
});

test('シート再チェックは管理記録・対応表を1回ずつ読み直す',t=>{
 const {c,run,active}=setup();run();const counts={};
 for(const fn of ['getManagedRecords_','readMappingEntries_']){
  const original=c[fn];counts[fn]=0;c[fn]=(...args)=>{counts[fn]++;return original(...args);};
 }
 c.gradeCheckSheet_(active(),'check');t.diagnostic(JSON.stringify(counts));assert.deepEqual(Object.values(counts),[1,1]);
});

test('採用を保存する直前の管理版変更は拒否する',()=>{
 const {c,answer,run,active}=setup();
 answer.rows[1][5]='2026-09-20';answer.rows.push([...answer.rows[1]]);run();
 const sheet=c.managedSheet_(false),write=c.gradeWriteStore_;
 c.gradeWriteStore_=(...args)=>{
  const head=sheet.rows.find(row=>row[0]==='grade-head');
  head[2]=JSON.stringify({...JSON.parse(head[2]),revision:'new'});
  return write(...args);
 };
 assert.throws(()=>c.gradeCheckSheet_(active(),'adopt'),/変更|移動/);
});
