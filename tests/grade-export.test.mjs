import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment,plain} from './helpers/admin-environment.mjs';
import {scoringEnvironment,AdminSheet,sourceId} from './helpers/scoring-environment.mjs';
const dataset=()=>({classes:[{id:'a',name:'A',students:[{email:'a@x',name:'02 B',number:'2'},{email:'b@x',name:'01 A',number:'1'},{email:'c@x',name:'03 C',number:''}]},{id:'b',name:'B',students:[{email:'d@x',name:'D',number:'1'}]}],responses:[{id:'r1',courseId:'a',email:'a@x',date:'2026-09-24',submitted:'2026-09-24',fingerprint:'f1',fields:{評価:'0'}},{id:'r2',courseId:'b',email:'d@x',date:'2026-09-25',fingerprint:'f2',fields:{評価:'A'}}],headers:['評価'],issues:[]});
function setup(){const {c}=adminEnvironment();return {c,base:{classIds:[],start:'',end:'',dateHeader:'授業日',valueHeader:'評価',leading:['roster:number','roster:name'],sort:'name',mapping:{}},rules:{dates:[],answers:[],duplicates:[],fields:[]}};}
test('export keeps the whole roster and separates class calendars and zero from missing',()=>{const {c,base,rules}=setup();const out=plain(c.gradeBuild_(dataset(),{base,rules,calendar:[]}));assert.equal(out.issues.length,0);assert.deepEqual(out.classes[0].rows,[['出席番号','名前','2026/09/24'],['1','01 A',''],['2','02 B','0'],['','03 C','']]);assert.equal(out.classes[1].rows[0][2],'2026/09/25');});
test('ICS unmatched dates require a decision; planned and extra decisions place columns correctly',()=>{const {c,base,rules}=setup();base.classIds=['a'];base.mapping.a='授業A';const calendar=[{id:'e1',title:'授業A',date:'2026-09-28',time:'09:00'}];let out=c.gradeBuild_(dataset(),{base,rules,calendar});assert.equal(out.issues[0].type,'date');rules.dates=[{courseId:'a',from:'2026-09-24',mode:'extra',to:'2026-09-24'}];out=c.gradeBuild_(dataset(),{base,rules,calendar});assert.deepEqual(plain(out.classes[0].rows[0]),['出席番号','名前','2026/09/28','2026/09/24（予定外）']);rules.dates[0].mode='planned';out=c.gradeBuild_(dataset(),{base,rules,calendar});assert.deepEqual(plain(out.classes[0].rows[0]),['出席番号','名前','2026/09/24','2026/09/28']);});
test('date correction happens before duplicate detection; explicit slots preserve two lessons',()=>{const {c,base,rules}=setup(),d=dataset();base.classIds=['a'];d.responses.push({...d.responses[0],id:'r3',date:'2026-09-25',fingerprint:'f3',fields:{評価:'B'}});rules.dates=[{courseId:'a',from:'2026-09-25',to:'2026-09-24',mode:'planned'}];let out=c.gradeBuild_(d,{base,rules,calendar:[]});const issue=out.issues.find(i=>i.type==='duplicate');assert.ok(issue);rules.duplicates=[{key:issue.key,fingerprint:issue.fingerprint,assignments:{r1:1,r3:2}}];out=c.gradeBuild_(d,{base,rules,calendar:[]});assert.equal(out.issues.length,0);assert.deepEqual(plain(out.classes[0].rows[2]),['2','02 B','0','B']);d.responses.push({...d.responses[0],id:'r4',fingerprint:'f4'});assert.ok(c.gradeBuild_(d,{base,rules,calendar:[]}).issues.some(i=>i.type==='duplicate'));});
test('grade export inherits exactly the reviewed single-slot group, with explicit grade choices taking precedence',()=>{
 const {c,base,rules}=setup(),data=dataset(),profile={base,rules,calendar:[]};
 data.responses.push({...data.responses[0],id:'r3',fingerprint:'f3',fields:{評価:'B'}});
 const initial=c.gradeBuild_(data,profile),issue=initial.issues.find(item=>item.type==='duplicate');
 data.scoringAdoptions=[{courseId:'a',email:'a@x',date:'2026-09-24',ids:['r1','r3'],adoptedId:'r3'}];
 const adopted=c.gradeBuild_(data,profile);
 assert.equal(adopted.issues.length,0);assert.equal(adopted.classes[0].rows[2][2],'B');
 rules.lessons=[{courseId:'a',date:'2026-09-24',count:2}];
 assert.equal(c.gradeBuild_(data,profile).issues[0].type,'duplicate');
 rules.lessons=[];
 rules.dates=[{courseId:'a',from:'2026-09-24',to:'2026-09-25',mode:'planned'}];
 assert.equal(c.gradeBuild_(data,profile).issues[0].type,'duplicate');
 rules.dates=[];
 rules.duplicates=[{key:issue.key,fingerprint:issue.fingerprint,assignments:{r1:1,r3:0}}];
 assert.equal(c.gradeBuild_(data,profile).classes[0].rows[2][2],'0');
 data.responses.push({...data.responses[0],id:'r4',fingerprint:'f4'});
 rules.duplicates=[];
 assert.equal(c.gradeBuild_(data,profile).issues[0].type,'duplicate');
});
test('a saved scoring choice drives preview and later changes invalidate the grade download',()=>{
 const e=scoringEnvironment(),c=e.c;
 e.sheets.set('Students',new AdminSheet('Students',[
  ['Email address','Name','Course ID'],['student@example.com','生徒','course-a']
 ]));
 e.sheets.set('Response mapping',new AdminSheet('Response mapping',[
  ['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,e.answer.name,'授業A','course-a','']
 ]));
 c.scoringSetConfig({nameCol:'B',displayCols:['G'],scoreCols:['D','','','',''],commentCol:'E'});
 e.answer.rows[1][3]=4;
 e.answer.rows.push([...e.answer.rows[1]]);e.answer.rows[2][3]=5;e.answer.rows[2][6]='修正版';
 const selection=c.scoringGetReview({target:e.target}).groups[0];
 const profile=plain(c.gradeDefault_());profile.base.valueHeader='点数';
 assert.equal(c.gradePreview(profile,true).issues[0].type,'duplicate');
 c.scoringChooseResponses({target:e.target,groupId:selection.id,fingerprint:selection.fingerprint,accepted:[selection.responses[1].key]});
 const preview=c.gradePreview(profile,true);
 assert.deepEqual(plain(preview.issues),[]);assert.equal(preview.classes[0].rows[1][2],'5');
 c.scoringChooseResponses({target:e.target,groupId:selection.id,fingerprint:selection.fingerprint,accepted:[selection.responses[0].key]});
 assert.throws(()=>c.gradeDownload(profile,preview.revision),/プレビュー後/);
 assert.equal(c.gradePreview(profile,true).classes[0].rows[1][2],'4');
 e.answer.rows[2][6]='回答の変更';
 assert.equal(c.gradePreview(profile,true).issues[0].type,'duplicate');
});
test('missing dates and unknown roster members cannot silently disappear',()=>{const {c,base,rules}=setup(),d=dataset();d.responses[0].date='';assert.ok(c.gradeBuild_(d,{base,rules,calendar:[]}).issues.some(i=>i.type==='date'));d.responses[0].email='unknown@x';assert.ok(c.gradeBuild_(d,{base,rules,calendar:[]}).issues.some(i=>i.type==='roster'));});
test('ICS unfolds titles, reads floating school time, rejects unsupported recurrence',()=>{const {c}=setup();const s='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:a\r\nSUMMARY:生物\r\n 基礎(1)\r\nDTSTART:20260924T094000\r\nEND:VEVENT\r\nEND:VCALENDAR';assert.deepEqual(plain(c.gradeParseIcs_(s)),[{id:'a',title:'生物基礎(1)',date:'2026-09-24',time:'09:40'}]);assert.throws(()=>c.gradeParseIcs_(s.replace('END:VEVENT','RRULE:FREQ=WEEKLY\r\nEND:VEVENT')),/繰り返し|対応/);});
test('CSV contains BOM, quotes multiline fields and preserves zero',()=>{const {c}=setup();assert.equal(c.gradeCsv_([['名前','評価'],['山田,"太郎"','A\nB'],['0','']]),'\ufeff名前,評価\r\n"山田,""太郎""","A\nB"\r\n0,\r\n');});
test('grade settings reject invalid dates, columns and malicious shapes',()=>{const {c,base,rules}=setup();assert.throws(()=>c.gradeValidate_({base:{...base,start:'2026-02-30'},rules,calendar:[]}),/日付/);assert.throws(()=>c.gradeValidate_({base:{...base,leading:['bad']},rules,calendar:[]}),/列/);assert.throws(()=>c.gradeValidate_(JSON.parse('{"__proto__":{}}')),/形式|項目/);});
test('split storage keeps committed version when the next write fails',()=>{const h=adminEnvironment(),c=h.c;c.ScriptApp.getScriptId=()=> 'script';c.gradeWriteStore_({draft:c.gradeDefault_(),presets:[]},'');const old=c.gradeReadStore_();const s=h.ss.getSheetByName('System records');let count=0;s.beforeWrite=()=>{if(++count===2)throw Error('disk fail');};assert.throws(()=>c.gradeWriteStore_({draft:c.gradeDefault_(),presets:[{id:'x',name:'new',profile:c.gradeDefault_()}]},old.revision),/disk fail/);assert.equal(c.gradeReadStore_().revision,old.revision);assert.equal(c.gradeReadStore_().value.presets.length,0);});
test('storage refuses stale save revisions',()=>{const h=adminEnvironment(),c=h.c;c.ScriptApp.getScriptId=()=> 'script';c.gradeWriteStore_({draft:c.gradeDefault_(),presets:[]},'');assert.throws(()=>c.gradeWriteStore_({draft:c.gradeDefault_(),presets:[]},''),/変更|競合/);});
test('preview revision is independent of RPC object property ordering',()=>{
 const {c,base,rules}=setup();c.assertWebOperator_=()=>{};c.gradeReadData_=()=>dataset();const p={base,rules,calendar:[]};const reverse=x=>Array.isArray(x)?x.map(reverse):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).reverse().map(k=>[k,reverse(x[k])])):x;
 assert.equal(c.gradePreview(p).revision,c.gradePreview(reverse(p)).revision);
});

test('preview and ZIP reuse a book timezone and equivalent date cells only inside each read',()=>{
 const e=scoringEnvironment(),c=e.c;
 c.turretLanguagePack_=()=>({language:'fr',label:'Français',messages:{'sheet.gradeArchive':'Notes'}});
 const second=new AdminSheet('回答 2',[e.answer.rows[0],['second@example.com','別クラス','','4','','','']]);
 e.source.sheets.set(second.name,second);
 e.sheets.set('Students',new AdminSheet('Students',[
  ['Email address','Name','Course ID'],['student@example.com','生徒','course-a'],['second@example.com','別クラス','course-b']
 ]));
 e.sheets.set('Response mapping',new AdminSheet('Response mapping',[
  ['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,e.answer.name,'授業A','course-a',''],[sourceId,second.name,'授業B','course-b','']
 ]));
 const time=new Date('2026-09-28T22:00:00Z');e.answer.rows[1][5]=new Date(time);second.rows[1][5]=new Date(time);
 let zone='Asia/Tokyo',timezones=0,formatted=0;
 e.source.book.getSpreadsheetTimeZone=()=>{timezones++;return zone;};
 c.Utilities.formatDate=(date,usedZone)=>{formatted++;return new Intl.DateTimeFormat('en-CA',{timeZone:usedZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(date);};
 c.Utilities.newBlob=(text,mime,name)=>({getName:()=>name,getBytes:()=>Buffer.from(text)});
 c.Utilities.zip=(files,name)=>({getName:()=>name,getBytes:()=>Buffer.concat(files.map(file=>file.getBytes()))});
 c.Utilities.base64Encode=bytes=>Buffer.from(bytes).toString('base64');
 const profile=plain(c.gradeDefault_());profile.base.valueHeader='点数';profile.base.dateHeader=e.answer.rows[0][5];
 const preview=c.gradePreview(profile,true);
 assert.equal(timezones,1);assert.equal(formatted,1);
 assert.deepEqual(plain(preview.responses.map(response=>response.date)),['2026-09-29','2026-09-29']);
 assert.equal(c.gradeDownload(profile,preview.revision).mime,'application/zip');
 assert.equal(timezones,2);assert.equal(formatted,2);
 const en=c.gradePreview(profile,true,undefined,'en');
 assert.equal(c.gradeDownload(profile,en.revision,undefined,'en').filename,'grades.zip');
 assert.equal(timezones,4);assert.equal(formatted,4);
 const fr=c.gradePreview(profile,true,undefined,'fr');
 assert.equal(c.gradeDownload(profile,fr.revision,undefined,'fr').filename,'Notes.zip');
 zone='UTC';
 assert.throws(()=>c.gradeDownload(profile,preview.revision),/プレビュー後/);
 assert.equal(timezones,7);assert.equal(formatted,7);
});

test('compact preview omits long answer fields and keeps the same download revision and grades',()=>{
 const {c,base,rules}=setup();const data=dataset();data.responses[0].fields.回答='長い本文'.repeat(1000);
 data.responses.push({...data.responses[0],id:'repeat'});
 c.assertWebOperator_=()=>{};c.gradeReadData_=()=>data;
 const profile={base,rules,calendar:[]},full=c.gradePreview(profile),review=c.gradePreview(profile,true);
 assert.equal(review.revision,full.revision);
 assert.deepEqual(plain(review.classes),plain(full.classes));
 assert.equal(review.responses[0].value,'0');
 assert.equal(review.responses[0].fields,undefined);
 assert.equal(review.issues[0].responses[0].fields,undefined);
 assert.ok(JSON.stringify(review).length<JSON.stringify(full).length/4);
});

test('opening with a saved class filter still loads headers for a later class switch',()=>{
 const e=scoringEnvironment(),base=plain(e.c.gradeDefault_().base);
 e.sheets.set('Response mapping',new AdminSheet('Response mapping',[['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,'回答 1','授業A','course-a','']]));
 base.classIds=['course-b'];
 assert.ok(e.c.gradeReadData_(base,false).headers.includes('点数'));
 assert.deepEqual(plain(e.c.gradeReadData_(base,true).responses),[]);
});

test('opening the console only reads answer headers and response details validate the current row',()=>{
 const e=scoringEnvironment();
 e.answer.rows[1][3]=0;e.answer.rows[1][6]='回答の本文';
 e.sheets.set('Students',new AdminSheet('Students',[['No','Email address','Name','Class name','Course ID','studentId'],[1,'student@example.com','生徒','授業A','course-a','student-a']]));
 e.sheets.set('Response mapping',new AdminSheet('Response mapping',[['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,'回答 1','授業A','course-a','']]));
 const reads=[],getRange=e.answer.getRange.bind(e.answer);
 e.answer.getRange=(row,col,height,width)=>{
  const range=getRange(row,col,height,width);
  for(const mode of ['getValues','getDisplayValues']){
   const read=range[mode];range[mode]=()=>{reads.push([mode,row,height]);return read();};
  }
  return range;
 };
 const initial=e.c.gradeGetConsole();
 assert.ok(initial.data.headers.includes('点数'));assert.deepEqual(reads,[['getValues',1,1]]);
 const p=plain(initial.store.value.draft);p.base.valueHeader='点数';
 const [response]=e.c.gradePreview(p,true).responses;
 assert.equal(response.value,'0');reads.length=0;
 assert.equal(e.c.gradeResponseDetails(response.id,response.fingerprint)['回答'],'回答の本文');
 assert.deepEqual(reads,[['getValues',1,1],['getValues',2,1],['getDisplayValues',2,1]]);
 e.answer.rows[1][6]='変更後';
 assert.throws(()=>e.c.gradeResponseDetails(response.id,response.fingerprint),/回答が変更/);
});

test('第三言語の成績プレビューで重複回答を区切る記号は英語本体に揃える',()=>{
 const {c,base,rules}=setup(),data=dataset();
 c.turretLanguagePack_=()=>({language:'fr',label:'Français',messages:{'sheet.name':'Nom'}});
 Object.assign(data.responses[0].fields,{回答:'one',感想:'two'});
 data.responses.push({...data.responses[0],id:'r3',fingerprint:'f3'});
 c.gradeReadData_=()=>data;
 const result=c.gradePreparePreview_({base,rules,calendar:[]},true,null,null,'fr');
 assert.equal(result.language,'fr');assert.equal(result.responses[0].excerpt,'one / two');
});

test('任意パックと英語本体のプレビュー・CSVは固定ラベルだけを訳し、列順・先頭ゼロ・日本語・0点を保つ',()=>{
 const {c,answer,sheets}=scoringEnvironment({withJa:false});
 c.turretLanguagePack_=()=>({language:'fr',label:'Français',messages:{
  'sheet.name':'Nom','sheet.gradeNumber':'Numéro','sheet.email':'Courriel','setting.grades.no':'Nº'
 }});
 sheets.set('Students',new AdminSheet('Students',[
  ['No','Email address','Student number (optional)','Name','Course ID'],[1,'student@example.com','001','生徒','course-a']
 ]));
 sheets.set('Response mapping',new AdminSheet('Response mapping',[
  ['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,answer.name,'授業A','course-a','']
 ]));
 answer.rows[1][3]=0;
 c.Utilities.newBlob=(text,mime,name)=>({getName:()=>name,getBytes:()=>Buffer.from(text)});
 c.Utilities.base64Encode=bytes=>Buffer.from(bytes).toString('base64');
 const profile=c.gradeGetConsole().store.value.draft;
 Object.assign(profile.base,{valueHeader:'点数',leading:['roster:no','roster:number','roster:name','roster:email','field:回答']});
 for(const [requested,language,labels] of [['fr','fr',['Nº','Numéro','Nom','Courriel']],['ja','en',['No','Student number','Name','Email address']]]){
  assert.equal(c.gradeReadData_(profile.base,false,null,null,undefined,requested).language,language);
  const preview=c.gradePreview(profile,true,undefined,requested);
  const rows=[[...labels,'回答','2026/09/29'],['1','001','生徒','student@example.com','回答内容','0']];
  assert.equal(preview.language,language);assert.deepEqual(plain(preview.classes[0].rows),rows);
  const file=c.gradeDownload(profile,preview.revision,undefined,requested);
  assert.equal(Buffer.from(file.base64,'base64').toString('utf8'),'\ufeff'+rows.map(row=>row.join(',')).join('\r\n')+'\r\n');
  if(language==='fr')assert.throws(()=>c.gradeDownload(profile,preview.revision,undefined,'en'),/プレビュー/);
 }
});

test('grade preview preserves displayed attendance numbers and skips blank and excluded roster rows', () => {
  const e = scoringEnvironment();
  const roster = new AdminSheet('Students', [
    ['Email address', 'Name', 'Course ID', 'Student number (optional)', 'Exclude (1)'],
    ['student@example.com', '生徒', 'course-a', 1, ''],
    [],
    ['excluded@example.com', '除外された生徒', 'course-a', 2, 1],
    ['missing@example.com', '未提出の生徒', 'course-a', '', '']
  ]);
  const getDataRange = roster.getDataRange.bind(roster);
  roster.getDataRange = () => {
    const range = getDataRange(), getDisplayValues = range.getDisplayValues;
    range.getDisplayValues = () => {
      const values = getDisplayValues();
      values[1][3] = '001';
      return values;
    };
    return range;
  };
  e.sheets.set('Students', roster);
  e.sheets.set('Response mapping', new AdminSheet('Response mapping', [
    ['Source spreadsheet ID', 'Source sheet', 'Class name', 'courseId', 'Notes'],
    [sourceId, '回答 1', '授業A', 'course-a', '']
  ]));
  e.answer.rows[1][3] = 0;
  e.answer.rows.push(['excluded@example.com', '除外された生徒', '', 5, '', '2026-09-30', '']);

  const profile = plain(e.c.gradeGetConsole().store.value.draft);
  Object.assign(profile.base, {valueHeader: '点数', sort: 'roster'});
  const preview = e.c.gradePreview(profile, true);
  assert.deepEqual(plain(preview.issues), []);
  assert.deepEqual(plain(preview.classes[0].rows), [
    ['出席番号', '名前', '2026/09/29'],
    ['001', '生徒', '0'],
    ['', '未提出の生徒', '']
  ]);
});

test('grade console skips a header-only roster and checks populated roster headers in grade order', () => {
  const e = scoringEnvironment();
  const roster = new AdminSheet('Students', [['No']]);
  e.sheets.set('Students', roster);
  assert.deepEqual(plain(e.c.gradeGetConsole().data.classes), []);
  roster.rows.push([1]);
  assert.throws(() => e.c.gradeGetConsole(), /必要な列がありません: Email address$/);
  roster.getRange(1, 1).setValue('Email address');
  assert.throws(() => e.c.gradeGetConsole(), /必要な列がありません: Name$/);
  roster.getRange(1, 2).setValue('Name');
  assert.throws(() => e.c.gradeGetConsole(), /必要な列がありません: Course ID$/);
});

test('download rejects an obsolete preview before aggregation, including display-only edits', () => {
  const e = scoringEnvironment(), c = e.c;
  const roster = new AdminSheet('Students', [
    ['Email address', 'Name', 'Course ID'],
    ['student@example.com', '生徒', 'course-a']
  ]);
  e.sheets.set(roster.name, roster);
  e.sheets.set('Response mapping', new AdminSheet('Response mapping', [
    ['Source spreadsheet ID', 'Source sheet', 'Class name', 'courseId', 'Notes'],
    [sourceId, e.answer.name, '授業A', 'course-a', '']
  ]));
  const profile = c.gradeDefault_();
  profile.base.valueHeader = '点数';
  e.answer.rows[1][3] = 0;
  const revision = c.gradePreview(profile, true).revision;
  const build = c.gradeBuild_;
  let builds = 0;
  c.gradeBuild_ = (...args) => { builds++; return build(...args); };
  const reject = expected => assert.throws(() => c.gradeDownload(profile, expected), /プレビュー後/);
  reject(undefined);
  for (const [row, col, replacement] of [
    [e.answer.rows[1], 6, '同じ回答行の新しい本文'],
    [e.answer.rows[1], 3, 1],
    [roster.rows[1], 1, '変更後の名前']
  ]) {
    const old = row[col];
    row[col] = replacement;
    reject(revision);
    row[col] = old;
  }
  const getRange = e.answer.getRange.bind(e.answer);
  e.answer.getRange = (...args) => {
    const range = getRange(...args), display = range.getDisplayValues;
    range.getDisplayValues = () => {
      const values = display();
      values[1][3] = '0.0';
      return values;
    };
    return range;
  };
  reject(revision);
  assert.equal(builds, 0);
});

test('retrying a committed batch after a lost reply returns the preview without another write',()=>{
 const e=scoringEnvironment();
 e.c.gradeReadData_=()=>{assert.equal(e.isLocked(),false);return dataset();};
 const {base,rules}=setup();const profile={base,rules,calendar:[]};
 const payload={action:'draft',revision:'',profile,preview:true};
 const first=e.c.gradeSave(payload);
 const system=e.ss.getSheetByName('System records');system.beforeWrite=()=>{throw Error('unexpected write');};
 const retry=e.c.gradeSave(payload);
 assert.equal(retry.revision,first.revision);assert.equal(retry.preview.revision,first.preview.revision);
 assert.throws(()=>e.c.gradeSave({...payload,profile:{...profile,base:{...base,sort:'number'}}}),/設定が変更/);
});

test('applying a class correction reports new conflicts and reads only that class until full preview',()=>{
 const e=scoringEnvironment(),c=e.c;
 const other=new AdminSheet('回答 2',[e.answer.rows[0],['other@example.com','別クラス','','3','','2026-09-29','']]);
 e.source.sheets.set(other.name,other);
 e.sheets.set('Students',new AdminSheet('Students',[
  ['Email address','Name','Course ID'],['student@example.com','生徒','course-a'],['other@example.com','別クラス','course-b']
 ]));
 e.sheets.set('Response mapping',new AdminSheet('Response mapping',[
  ['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'],[sourceId,e.answer.name,'授業A','course-a',''],[sourceId,other.name,'授業B','course-b','']
 ]));
 e.answer.rows.push([...e.answer.rows[1]]);e.answer.rows[2][5]='2026-09-30';
 const profile=plain(c.gradeDefault_());profile.base.valueHeader='点数';
 const initial=c.gradePreview(profile,true);
 assert.equal(initial.issues.length,0);
 const otherRange=other.getRange.bind(other);let otherReads=0;
 other.getRange=(...args)=>{otherReads++;return otherRange(...args);};
 profile.rules.dates.push({courseId:'course-a',from:'2026-09-30',to:'2026-09-29',mode:'planned'});
 const {preview,revision}=c.gradeSave({action:'draft',profile,revision:'',preview:true,previewCourseId:'course-a'});
 assert.equal(otherReads,0);
 assert.equal(preview.partialCourseId,'course-a');assert.equal(preview.revision,undefined);
 assert.deepEqual(plain(preview.classes.map(entry=>entry.id)),['course-a']);
 assert.deepEqual(plain(preview.issues.map(issue=>[issue.type,issue.courseId])),[['duplicate','course-a']]);
 assert.deepEqual(plain(c.gradeReadStore_().value.draft.base.classIds),[]);
 assert.throws(()=>c.gradeSave({action:'draft',profile,revision,preview:true,previewCourseId:'missing'}),/クラス/);
 other.rows[1][0]='new@example.com';
 const full=c.gradePreview(profile,true);
 assert.ok(otherReads>0);assert.equal(full.partialCourseId,undefined);assert.ok(full.revision);
 assert.ok(full.issues.some(issue=>issue.type==='roster' && issue.courseId==='course-b'));
 assert.throws(()=>c.gradeDownload(profile,preview.revision),/プレビュー後/);
});

test('保存途中の判定は対象期間・名簿と採用確定後の出力セルだけに適用',()=>{
 const {c,base,rules}=setup(),data=dataset(),profile={base,rules,calendar:[]},row=data.responses[0];
 const issues=()=>c.gradeBuild_(data,profile).issues;
 const pending=()=>issues().filter(i=>i.type==='savePending').length;
 row.savePending=true;assert.equal(pending(),1);
 row.savePending=false;row.fields.評価='';assert.equal(pending(),0);
 row.fields.評価='4';row.savePending=true;
 data.responses.push({...row,id:'r3',fingerprint:'f3',savePending:false});
 assert.equal(pending(),0);const dup=issues()[0];rules.duplicates=[{key:dup.key,fingerprint:dup.fingerprint,assignments:{r1:0,r3:1}}];assert.equal(pending(),0);
 data.responses.pop();rules.duplicates=[];base.start='2026-09-25';assert.equal(pending(),0);
 base.start='';base.classIds=['b'];assert.equal(pending(),0);
 base.classIds=[];data.excludedStudents=[{email:row.email,courseId:row.courseId}];assert.equal(pending(),0);
});

test('先頭列に期間外と不採用の班番号が混ざらず、別の採用値なら選択する',()=>{
 const {c,base,rules}=setup(),data=dataset();base.classIds=['a'];base.start='2026-09-24';base.leading=['field:班'];
 const row=data.responses[0];row.fields.班='2';
 const add=(id,date,班)=>data.responses.push({...row,id,date,fingerprint:id,fields:{評価:'4',班}});
 add('old','2026-09-20','1');add('new',row.date,'3');
 const build=()=>c.gradeBuild_(data,{base,rules,calendar:[]}),issue=build().issues.find(i=>i.type==='duplicate');
 rules.duplicates=[{key:issue.key,fingerprint:issue.fingerprint,assignments:{r1:0,new:1}}];
 assert.equal(build().classes[0].rows[2][0],'3');
 add('later','2026-09-25','4');assert.deepEqual(plain(build().issues.find(i=>i.type==='field').values),['3','4']);
});
