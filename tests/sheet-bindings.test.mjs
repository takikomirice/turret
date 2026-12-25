import test from 'node:test';
import assert from 'node:assert/strict';
import {scoringEnvironment,AdminSheet,sourceId,saveLoaded,gradedPayload} from './helpers/scoring-environment.mjs';
import {plain,validConfig} from './helpers/admin-environment.mjs';
import {NativeForm} from './helpers/native-forms.mjs';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const grade={nameCol:'B',displayCols:['G'],scoreCols:['D','','','',''],commentCol:'E',ruleOutputSlots:[],startRow:2,headerRow:1};
const edited={rowNumber:2,scores:[0,'','','',''],comment:'teacher'};
const email='student@example.invalid';
const label='A "class" O\'Brien';
function setup(lang='ja',display='ja'){
  const e=scoringEnvironment({config:null,withJa:lang==='ja'}),c=e.c;
  e.userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:display,theme:'dark'}));
  c.withAppLock_(()=>c.initializeSheetsUnlocked_(lang));
  const schema=c.sheetSchema_('en'),tab=key=>e.sheets.get(schema.names[key]);
  const config={...validConfig(),emailHeader:'Email Address',studentNameHeader:"Student's name",formStatusHeader:'Posting status',
    scoreSourceHeader:'Score',fields:[{key:'score',sourceHeader:'Score',type:'text'}],replyBodyHeader:schema.replyBody,formSheetNamePrefix:['Classes']};
  c.saveConfig_(c.normalizeAppConfig_(config));
  c.withAppLock_(()=>c.initializeSheetsUnlocked_());
  e.source.sheets.clear();
  e.answer.name='Classes';
  e.answer.rows=[['Email Address',"Student's name",'Posting status','Score','Feedback','Class date','回答'],[email,'原文','','','','2026-09-29','本文']];
  e.source.sheets.set(e.answer.name,e.answer);
  tab('classes').rows.push([label,'100','1']);
  e.props.set('TURRET_ROSTER_SELECTION',JSON.stringify(['100']));
  tab('students').rows.push([1,email,'7','原文',label,'100','id','']);
  return {...e,schema,tab};
}

test('一覧・採点・重複確認・採否・保存では運用先の管理7タブのフォーム接続を問い合わせない',()=>{
  const {c,sheets,answer,target}=setup(),checks=[];
  c.scoringSetConfig(grade);
  for(const sheet of sheets.values())sheet.getFormUrl=()=>{checks.push(sheet.name);return null;};
  assert.equal(c.scoringGetTargets().length,1);
  const init=c.scoringGetInitData({target,reviewMode:'summary'});
  assert.equal(saveLoaded(c,{target,rows:[edited]},init).ok,true);
  answer.rows.push([...answer.rows[1]]);
  const group=c.scoringGetReview({target}).groups[0];
  c.scoringGetComparison({target,groupId:group.id});
  c.scoringChooseResponses({target,groupId:group.id,fingerprint:group.fingerprint,accepted:[group.responses[0].key]});
  assert.deepEqual(checks,[]);
});

test('無関係なフォーム接続は採点を妨げず、運用先の同名タブへの採点と整列は拒否する',()=>{
  const {c,ss,tab,target}=setup(),classes=tab('classes'),config=c.getConfig_();
  ss.getId=()=> 'operation_12345678901234567890';
  c.saveConfig_({...config,formSources:[...config.formSources,{id:ss.getId()}]});
  c.scoringSetConfig(grade);
  const before=plain(classes.rows);
  classes.getFormUrl=()=> 'form';
  assert.deepEqual(plain(c.scoringGetTargets().map(t=>t.spreadsheetId)),[target.spreadsheetId]);
  const init=c.scoringGetInitData({target});
  assert.equal(saveLoaded(c,{target,rows:[edited]},init).ok,true);
  assert.throws(()=>saveLoaded(c,{target:{spreadsheetId:ss.getId(),sheetId:classes.getSheetId()},rows:[edited]},init),/SCORE_TARGET/);
  assert.throws(()=>c.withAppLock_(()=>c.sortRosterSheet_('Classes')),/Classes/);
  assert.throws(()=>c.withAppLock_(()=>c.initializeSheetsUnlocked_()),/Classes/);
  assert.deepEqual(classes.rows,before);
});

test('名簿整列では書込先だけを照合し、同じロック内の次の全体検査も省略しない',()=>{
  const {c,tab,sheets}=setup(),checks=[];
  for(const sheet of sheets.values())sheet.getFormUrl=()=>{checks.push(sheet.name);return sheet===tab('errors')?'form':null;};
  c.withAppLock_(()=>{
    c.sortRosterSheet_('Classes');
    c.sortRosterSheet_('Students');
    assert.deepEqual(checks,['Classes','Students']);
    assert.throws(()=>c.operationSchema_(),/Errors/);
  });
});

test('クラス・生徒の同期とテンプレート保存は各書込先のフォーム接続を再確認する',()=>{
  const {c,tab,sheets}=setup(),checks=[];
  const {revision}=c.scoringGetTemplateTable();
  const operations=[
    ['classes',()=>c.withAppLock_(()=>c.classroomdataUnlocked_())],
    ['students',()=>c.withAppLock_(()=>c.studentdataMultiUnlocked_())],
    ['templates',()=>c.scoringSaveTemplateTable({revision,templates:[]})]
  ];
  for(const [key,run] of operations){
    const target=tab(key),before=plain(target.rows);
    for(const sheet of sheets.values())sheet.getFormUrl=()=>{checks.push(sheet.name);return sheet===target?'form':null;};
    assert.throws(run,error=>error.sheetConflict&&error.message.includes(target.name));
    assert.deepEqual(checks.splice(0),[target.name]);
    assert.deepEqual(target.rows,before);
  }
});

test('採点でも旧名の回答の接続解除と旧ブックへの切替を保存前に検出する',()=>{
  const {c,ss,props,target,answer}=setup();
  c.scoringSetConfig(grade);
  const legacy=ss.insertSheet('クラス一覧');
  legacy.getFormUrl=()=> 'form';
  const init=c.scoringGetInitData({target}),before=plain(answer.rows);
  const save=()=>saveLoaded(c,{target,rows:[edited]},init);
  legacy.getFormUrl=()=>null;
  assert.throws(save,/クラス一覧/);
  legacy.getFormUrl=()=> 'form';
  props.set('TURRET_SHEET_LANG_'+ss.getId(),'ja');
  assert.throws(save,/ja/);
  assert.deepEqual(answer.rows,before);
});

test('明示列を優先し、未指定の標準列だけを日英で一意に解決する',()=>{
  const {c,schema}=setup();
  const labels=['メールアドレス','Email Address',"Teacher's \"name\"",'送信状態','Timestamp'];
  assert.deepEqual(plain(c.resolveColumns_(schema,labels,{emailHeader:'Email Address',studentNameHeader:labels[2],formStatusHeader:'',timestampHeader:''})),
    {emailHeader:1,studentNameHeader:2,formStatusHeader:3,timestampHeader:4});
  assert.throws(()=>c.resolveColumns_(schema,labels,{emailHeader:''}),/メールアドレス.*Email Address|Email Address.*メールアドレス/);
  assert.throws(()=>c.resolveColumns_(schema,labels,{emailHeader:'Missing'}),/Missing/);
  assert.throws(()=>c.resolveColumns_(schema,['Email Address','Email Address'],{emailHeader:'Email Address'}),/Email Address/);
  assert.throws(()=>c.resolveColumns_(schema,['A'],{emailHeader:'A',studentNameHeader:'A'}),/A/);
});

for(const lang of ['en','ja'])for(const ui of ['ja','en']){
  test(lang+'構成・'+ui+'画面の名簿・対応表・氏名式・管理記録でタブや原文を保持する',()=>{
    const e=setup(lang,ui),{c,tab,schema}=e,before=[...e.sheets.keys()];
    assert.equal(c.getStudentSheet_(),tab('students'));
    assert.equal(c.readStudentRosterRecords_(tab('students'))[0].number,'7');
    assert.equal(c.managedRoster_('100')[0].email,email);
    c.updateMappingSheet_([[sourceId,'File',"O\'Brien",label,'100','memo'],['another','File',"O\'Brien",label,'100','memo']]);
    assert.equal(c.readMappingEntries_(true).size,2);
    assert.equal(tab('mapping').rows[1][2],"O\'Brien");
    assert.match(tab('mapping').rows[1][4],/A ""class"" O'Brien/);
    const answer=new AdminSheet("O'Brien",e.answer.rows);
    e.sheets.set(answer.name,answer);
    const record=c.saveManagedRecord_({kind:'form',id:'managed',courseId:'100',responseSheetId:answer.sheetId,input:{emailHeader:'Email Address',nameHeader:"Student's name",statusHeader:'Posting status'}});
    c.refreshManagedNames(record.id,record.revision);
    assert.ok(answer.rows[1][1].includes("'"+schema.names.students+"'!B2:B"));
    assert.equal(answer.rows[1][0],email);
    assert.equal(c.loadManagedRecord_('managed').nameFormulaVersion,1);
    assert.equal(tab('system').rows.length,2);
    assert.deepEqual([...e.sheets.keys()],[...before,answer.name]);
    assert.ok(c.openAdminSheet('students').url.endsWith('#gid='+tab('students').sheetId));
    assert.equal(c.getAdminConsoleData().progress.find(s=>s.id==='students').state,'complete');
  });
  test(lang+'構成・'+ui+'画面で英語フォームを採点し記録・得点・回答キーを再読込する',()=>{
    const e=setup(lang,ui),{c,schema,answer}=e;
    c.scoringSetConfig(grade);
    const init=c.scoringGetInitData({target:e.target});
    const result=saveLoaded(c,{target:e.target,rows:[edited]},init);
    assert.equal(result.ok,true);
    const cell=h=>answer.rows[1][answer.rows[0].indexOf(h)];
    assert.deepEqual(answer.rows[0].slice(-2),[schema.management,'Posting status']);
    assert.equal(cell('Score'),0);
    assert.equal(cell('Email Address'),email);
    assert.equal(cell('回答'),'本文');
    assert.equal(JSON.parse(cell(schema.management)).save.state,'complete');
    const index=c.scoringBuildReviewIndex_();
    const item=index.responses.get(c.scoringResponseKey_(e.target,2));
    assert.equal(item.email,email);
    assert.equal(item.date,'2026-09-29');
    assert.equal(item.courseId,'100');
    assert.ok(c.scoringManagementLayout_(answer,answer.rows[0]));
    assert.equal(c.scoringGetInitData({target:e.target}).rows[0].scores[0],0);
  });
}

test('英語の物理タブを保持したままクラス・名簿を同期し、除外者と出席番号を保つ',()=>{
  const e=setup(),{c,tab}=e;
  c.Classroom={Courses:{list:()=>({courses:[{id:'100',name:label}]})}};
  c.getStudentListMax=()=>[{email,studentId:'id',name:'改名'}];
  tab('students').rows.push([2,'x@example.invalid','3','除外',label,'100','x','1']);
  c.classroomdataUnlocked_();c.studentdataMultiUnlocked_();
  assert.equal(tab('classes').rows[1][2],'1');
  assert.deepEqual(plain(tab('students').rows[1].slice(1,4)),[email,'7','改名']);
  assert.equal(tab('students').rows[2][7],'1');
  assert.equal(e.sheets.size,7);
});

test('英語の採点テンプレート更新と競合時も元のタブと入力制限を維持する',()=>{
  const {c,tab,sheets}=setup();
  const before=c.scoringGetTemplateTable(),template={name:"O'Brien",rules:[],scorePolicy:[1,2,3,4,5].map(()=>({mode:'list',values:[0,1]}))};
  const saved=c.scoringSaveTemplateTable({revision:before.revision,templates:[template]});
  assert.equal(tab('templates').rows[1][0],template.name);
  assert.equal(tab('templates').rows[0][0],'Template name');
  assert.equal(saved.templates[0].scorePolicy[0].mode,'list');
  assert.throws(()=>c.scoringSaveTemplateTable({revision:before.revision,templates:[]}),/変更/);
  assert.equal(sheets.size,7);
});

test('設定済みメールが欠落・重複した時は管理列を作らず、異なる生徒に保存しない',()=>{
  for(const replacement of ['メールアドレス','Email Address']){
    const {c,answer,target}=setup();
    c.scoringSetConfig(grade);
    const payload=gradedPayload(c,{target,rows:[edited]});
    if(replacement==='メールアドレス')answer.rows[0][0]=replacement;
    else answer.rows[0].push(replacement);
    const before=plain(answer.rows);
    assert.throws(()=>c.scoringSaveRows(payload),/Email Address/);
    assert.deepEqual(answer.rows,before);
  }
});

test('予約された管理列を重複させず任意列を維持し、Googleの列と記録を保護する',()=>{
  const {c,answer}=setup();
  const record={input:{emailHeader:'Email Address',nameHeader:"Student's name",statusHeader:'Posting status'},baseHeaders:['回答']};
  const validate=header=>c.validateResponseColumns_(record,[{header}],answer.rows[0]);
  for(const h of ['管理','Turret records','Timestamp','タイムスタンプ','回答','Email Address'])assert.throws(()=>validate(h),/列/);
  assert.doesNotThrow(()=>validate("Teacher's comment"));
  answer.rows[0].push('管理','Turret records');
  assert.throws(()=>c.scoringManagementLayout_(answer,answer.rows[0]),/管理|列/);
});

test('氏名式ではタブ名の引用符と条件の二重引用符をエスケープする',()=>{
  const {c,schema}=setup();
  const custom={...schema,names:{...schema.names,students:"Kid's sheet"}};
  const formula=c.managedNameFormula_({courseId:'ID"2'},26,c.createHeaderMap_(schema.headers.students),custom);
  assert.match(formula,/'Kid''s sheet'!B2:B/);
  assert.match(formula,/="ID""2"/);
  assert.match(formula,/INDEX\(AA:AA/);
});

test('異言語の列設定を適用前に案内し、旧JSONも受理する',()=>{
  const src=setup('en'),dest=setup('ja');
  const profile=JSON.parse(src.c.exportSettingsProfile(false).json);
  assert.equal(profile.sheetLanguage,'en');
  profile.sheetLanguage='ja';
  assert.ok(dest.c.inspectConfigurationFile('settings',JSON.stringify(profile)).warnings.some(w=>w.includes('Email Address')&&w.includes('Posting status')));
  delete profile.sheetLanguage;
  assert.equal(dest.c.parseSettingsProfile_(JSON.stringify(profile)).config.emailHeader,'Email Address');
  assert.throws(()=>dest.c.parseSettingsProfile_(JSON.stringify({...profile,sheetLanguage:'fr'})),/言語|設定/);
});

test('英語のひな形作成を日付項目設定の中断から再開し、重複させない',()=>{
  const {c,tab,ss}=setup(),form=new NativeForm('template-english');
  c.saveBookContentLanguage_(ss,'en');
  const folder={getId:()=> 'parent'};
  c.DriveApp={getFolderById:()=>folder,getFileById:()=>({getParents:()=>({hasNext:()=>true,next:()=>folder}),moveTo:()=>{}})};
  let count=0;
  c.FormApp={create:(title,published)=>{count++;assert.equal(published,false);return form;},openById:()=>form};
  form.onChange=action=>{if(action==='required')throw Error('interrupted');};
  assert.throws(()=>c.createTemplateForm('english-1234567890'),/再試行/);
  form.onChange=null;
  c.createTemplateForm('english-1234567890');
  assert.equal(count,1);
  assert.equal(form.items.length,1);
  assert.equal(form.items[0].getTitle(),'Enter the class date');
  assert.doesNotMatch(form.items[0].getHelpText(),/[ぁ-ん一-龯]/);
  assert.equal(tab('system').rows.length,2);
});

test('英語の運用先で旧日本語予約名に一致する実フォームを登録し直しても列・対応表を重複させない',()=>{
  const {c,tab,ss,sheets}=setup('ja','en');
  for(const s of sheets.values())s.getFormUrl=()=>null;
  const sheet=ss.insertSheet('クラス一覧');
  sheet.getFormUrl=()=> 'form';
  sheet.rows=[['Timestamp','Email Address','質問']];
  const form={getId:()=> 'form',getPublishedUrl:()=> 'form',getEditUrl:()=> 'form',getDestinationId:()=>ss.getId(),
    supportsAdvancedResponderPermissions:()=>true,setPublished:value=>assert.equal(value,false)};
  c.FormApp={openById:()=>form,openByUrl:()=>form};
  c.ensureManagedResponseTrigger_=()=>{};
  let record=c.saveManagedRecord_({kind:'form',id:'local-name',stage:'linked',formId:'form',sheetName:'クラス一覧',className:label,courseId:'100',
    input:{prefix:'クラス一覧',emailHeader:'Email Address',nameHeader:"Student's name",statusHeader:'Posting status',additionalColumns:[{header:'Score',choices:[]}]}});
  const install=c.installManagedNameFormula_;
  c.installManagedNameFormula_=()=>{throw Error('interrupted');};
  assert.throws(()=>c.prepareFormTarget(record.id,record.revision),/interrupted/);
  c.installManagedNameFormula_=install;
  record=c.loadManagedRecord_(record.id);
  assert.equal(c.prepareFormTarget(record.id,record.revision).stage,'registered');
  assert.deepEqual(sheet.rows[0],['Timestamp','Email Address','質問',"Student's name",'Score','Turret records','Posting status']);
  assert.match(sheet.rows[1][3],/'Students'!B2:B/);
  assert.equal(tab('mapping').rows.length,2);
  assert.equal(c.sheetLanguage_(ss),'en');
  assert.equal(c.scoringGetTargets().filter(t=>t.sheetName==='クラス一覧').length,1);
  assert.equal(sheets.size,8);
});

test('未指定の標準列は実際の採点・採否でも英語フォームから解決する',()=>{
  const {c,target,answer}=setup();
  c.saveConfig_({...c.getConfig_(),emailHeader:'',studentNameHeader:'',formStatusHeader:''});
  answer.rows[0][1]='Name';
  c.scoringSetConfig(grade);
  const result=saveLoaded(c,{target,rows:[edited]});
  assert.equal(result.ok,true);
  assert.equal(c.scoringBuildReviewIndex_().responses.get(c.scoringResponseKey_(target,2)).email,email);
  assert.deepEqual(answer.rows[0].slice(-2),['Turret records','Posting status']);
});

test('未判定の回答専用ブックを開いても通常のフォーム準備では管理タブを新設しない',()=>{
  const {c,ss,sheets}=scoringEnvironment({config:null});
  ss.insertSheet('Form responses 1').rows=[['Timestamp','Email Address'],['today',email]];
  c.getFormConsoleData();
  assert.deepEqual([...sheets.keys()],['Form responses 1']);
  assert.throws(()=>c.withAppLock_(()=>c.initializeSheetsUnlocked_()),/\[TURRET:UNKNOWN_BOOK\].*空の.*自動.*接続されません/);
  assert.equal(sheets.size,1);
});

test('保存された言語と実際の管理タブが違う時は業務保存で別言語のタブを新設しない',()=>{
  const {c,ss,props,sheets}=setup();
  props.set('TURRET_SHEET_LANG_'+ss.getId(),'ja');
  assert.throws(()=>c.withAppLock_(()=>c.saveManagedRecord_({id:'x',kind:'form'})),/言語|構成/);
  assert.equal(sheets.size,7);
});

test('PCの設定では管理列を候補から外し、物理ブックの見出しを案内する',()=>{
  const {c}=setup();
  const app=vm.createContext({console,structuredClone});
  const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInContext(script.replace(/boot\(\);\s*$/,''),app);
  app.data=plain(c.getAdminConsoleData());
  app.forms=plain(c.getFormConsoleData());
  vm.runInContext("state.forms=forms;state.data=data;state.headers=['Turret records','管理','Posting status','Question']",app);
  const choices=vm.runInContext("headerOptions('')",app);
  assert.doesNotMatch(choices,/Turret records|管理|Posting status/);
  assert.match(choices,/Question/);
  assert.match(vm.runInContext('renderFields()',app),/Turret records \/ Posting status/);
  assert.equal(vm.runInContext('defaultFormDraft().statusHeader',app),'Posting status');
});

test('英語のクラスを資料の設定から取得し、成績の列候補に管理情報を混ぜない',()=>{
  const {c,answer,tab}=setup();
  c.managedMaterialTopics_=course=>[course];
  assert.equal(c.getManagedMaterialTopics().courseId,'100');
  tab('mapping').rows.push([sourceId,'File','Classes',label,'100','']);
  answer.rows[0].push('Turret records');
  answer.rows[1].push('{"v":1}');
  const preview=c.gradeReadData_({},false);
  assert.equal(preview.classes[0].students[0].number,'7');
  assert.ok(!preview.headers.includes('Turret records'));
});

test('業務処理の共通作成関数は英語の既存履歴を再利用する',()=>{
  const {c,tab,sheets}=setup();
  assert.equal(c.ensureSendSheet_(c.getConfig_()),tab('send'));
  assert.equal(c.ensureErrorSheet_(),tab('errors'));
  assert.equal(sheets.size,7);
});

test('採点の出力列に管理フォームの質問を指定しても元回答を書き換えない',()=>{
  const {c,ss,sheets,answer}=setup();
  const local=new AdminSheet('Answer',answer.rows);
  sheets.set(local.name,local);
  c.saveManagedRecord_({kind:'form',id:'form-x',responseSheetId:local.sheetId,baseHeaders:['Email Address','回答'],courseId:'100',sheetName:'Answer'});
  const target={spreadsheetId:ss.getId(),sheetId:local.sheetId};
  c.scoringSetConfig({...grade,scoreCols:['G','','','',''],displayCols:['D']});
  const before=plain(local.rows);
  assert.throws(()=>saveLoaded(c,{target,rows:[edited]}),/列|質問/);
  assert.deepEqual(local.rows,before);
});

test('英語ブックの100行の採点で言語を取り直さない',()=>{
  const {c,ss,answer,target}=setup();
  for(let i=1;i<100;i++)answer.rows.push(['a'+i+'@example.invalid','Name','','','','2026-09-29','text'+i]);
  c.scoringSetConfig(grade);
  const payload=gradedPayload(c,{target,rows:answer.rows.slice(1).map((_,i)=>({...edited,rowNumber:i+2}))});
  let reads=0;
  const props=c.PropertiesService.getScriptProperties();
  c.PropertiesService.getScriptProperties=()=>({...props,getProperty(key){
    if(key==='TURRET_SHEET_LANG_'+ss.getId())reads++;
    return props.getProperty(key);
  }});
  assert.equal(c.scoringSaveRows(payload).ok,true);
  assert.equal(reads,1);
});

test('ロック外の採点読込も回答・管理・対応表で同じ判定を引き継ぐ',()=>{
  const {c,ss,target}=setup();
  c.scoringSetConfig(grade);
  const props=c.PropertiesService.getScriptProperties();
  let reads=0;
  c.PropertiesService.getScriptProperties=()=>({...props,getProperty(key){
    if(key==='TURRET_SHEET_LANG_'+ss.getId())reads++;
    return props.getProperty(key);
  }});
  c.scoringGetInitData({target});
  assert.equal(reads,1);
});

test('英語ブックでも既存の日本語の管理列・メモ・状態を上書きしない',()=>{
  const {c,answer,target}=setup();
  c.scoringSetConfig(grade);
  answer.rows[0].splice(2,1);
  answer.rows[1].splice(2,1);
  answer.rows[0].push('管理','Posting status');
  answer.rows[1].push('{"v":1}','Posted');
  answer.notes[1]=[];
  answer.notes[1][7]='trial:123';
  c.scoringSetConfig({...grade,scoreCols:['C','','','',''],commentCol:'D',displayCols:['F']});
  assert.equal(saveLoaded(c,{target,rows:[edited]}).ok,true);
  assert.equal(answer.notes[1][7],'trial:123');
  assert.deepEqual(answer.rows[0].slice(-2),['管理','Posting status']);
  assert.equal(answer.rows[1][7],'Posted');
  assert.ok(!answer.rows[0].includes('Turret records'));
});

test('明示された採点出力が同名になれば先頭列へ書かずに停止する',()=>{
  const {c,answer,target}=setup();
  c.scoringSetConfig({...grade,scoreHeaders:['Score','','','','']});
  answer.rows[0].push('Score');
  const before=plain(answer.rows);
  assert.throws(()=>saveLoaded(c,{target,rows:[edited]}),/列|Score/);
  assert.deepEqual(answer.rows,before);
});

test('複製先で名簿が変わっていたら回答や履歴の削除前に停止する',()=>{
  const {c,sheets,addBook}=setup(),copy=addBook('copy');
  c.DriveApp={getFolderById:()=>({getName:()=> 'folder'})};
  c.Drive={Files:{copy:()=>{
    for(const [name,s] of sheets){
      const tab=new AdminSheet(name,s.rows);
      tab.getParent=()=>copy.book;
      copy.sheets.set(name,tab);
    }
    copy.sheets.get('Students').rows[1][1]='changed@example.invalid';
    return {id:'copy'};
  }}};
  copy.book.deleteSheet=s=>copy.sheets.delete(s.name);
  const p=c.previewNextOperation('Next','folder_12345678901234567890');
  assert.throws(()=>c.createNextOperation(p.name,p.folderId,p.fingerprint),/名簿/);
  assert.equal(copy.sheets.size,sheets.size);
});

test('英語ブックを複製しても旧設定と同名のフォームを自動移行で削除しない',()=>{
  const {c,props,ss,sheets}=setup();
  props.delete('APP_CONFIG_SHEETS_RETIRED');
  const answer=ss.insertSheet('設定シート');
  answer.rows=[['Timestamp','Email Address'],['today',email]];
  answer.getFormUrl=()=> 'form';
  assert.equal(c.getAdminConsoleData().recoveryRequired,false);
  assert.equal(sheets.get('設定シート'),answer);
  assert.equal(c.getConfig_().emailHeader,'Email Address');
});

test('英語の別期間コピーで名簿のみを残し、通知先・接続先・表示設定を引き継がない',()=>{
  const {c,ss,sheets}=setup(),copied=new Map();
  c.DriveApp={getFolderById:()=>({getName:()=> 'folder'})};
  c.Drive={Files:{copy:()=>{for(const [name,s] of sheets)copied.set(name,new AdminSheet(name,s.rows));return {id:'copy'};}}};
  c.SpreadsheetApp.openById=id=>{
    for(const s of copied.values())s.getParent=()=>({getId:()=>id});
    return {getId:()=>id,getSheets:()=>[...copied.values()],getSheetByName:n=>copied.get(n),deleteSheet:s=>copied.delete(s.name),insertSheet:n=>{const s=new AdminSheet(n);copied.set(n,s);return s;}};
  };
  const preview=c.previewNextOperation('Next','folder_12345678901234567890');
  const copy=()=>c.createNextOperation(preview.name,preview.folderId,preview.fingerprint);
  const saved=copy();
  assert.deepEqual([...copied.keys()].sort(),['Classes','Students']);
  assert.equal(c.sheetLanguage_(c.SpreadsheetApp.openById('copy')),'en');
  assert.equal(copy().copyId,saved.copyId);
  const p=JSON.parse(saved.settingsProfile.json);
  assert.equal(p.sheetLanguage,'en');assert.equal(p.schedule.reminderEnabled,false);
  assert.deepEqual(p.config.formSources,[]);assert.deepEqual(p.config.reminderTo,[]);
  assert.doesNotMatch(saved.settingsProfile.json,/TURRET_DISPLAY|theme|teacher@example/);
  assert.equal(c.sheetLanguage_(ss),'en');
});

for(const withJa of [false,true]){
  test('日本語パック '+withJa+' で日本語設問とNameが併存しても設定列を優先し、空欄・0・授業日を区別する',()=>{
    const e=setup(withJa?'ja':'en'),{c,answer,target}=e;
    c.saveConfig_({...c.getConfig_(),emailHeader:'メールアドレス',studentNameHeader:'名前',formStatusHeader:'送信状態'});
    answer.rows=[['メールアドレス','名前','送信状態','点数','講評','授業日','Name','Email Address'],
      [email,'原文','','','','2026-09-29','残す','別の回答']];
    c.scoringSetConfig(grade);
    const initial=c.scoringGetInitData({target});
    assert.equal(initial.rows[0].scores[0],'');
    assert.equal(saveLoaded(c,{target,rows:[edited]},initial).ok,true);
    const item=c.scoringBuildReviewIndex_().responses.get(c.scoringResponseKey_(target,2));
    assert.equal(item.email,email);
    assert.equal(item.date,'2026-09-29');
    assert.equal(c.scoringGetInitData({target}).rows[0].scores[0],0);
    assert.equal(answer.rows[1][answer.rows[0].indexOf('Name')],'残す');
    assert.equal(answer.rows[0].at(-2),'Turret records');
  });
  test('日本語パック '+withJa+' で固定列と衝突した取り込み項目を名前付きで拒否し保存しない',()=>{
    const {c,props}=setup(withJa?'ja':'en');
    const cfg=plain(c.getConfig_()),before=[...props];
    cfg.fields.push({key:'extra',sourceHeader:'Name',type:'text'});
    assert.throws(()=>c.applyConfigDraft_(cfg,c.getConfigRevision_(c.getConfig_())),/Name/);
    assert.deepEqual([...props],before);
  });
}

test('採点一覧・読込・保存は運用先の候補外タブの見出しを取り直さない',()=>{
  const {c,tab,target}=setup();
  c.scoringSetConfig(grade);
  for(const key of ['classes','errors']){
    tab(key).getRange=()=>assert.fail('不要な見出しの読込 '+key);
  }
  assert.equal(c.scoringGetTargets().length,1);
  const init=c.scoringGetInitData({target,reviewMode:'summary'});
  assert.equal(saveLoaded(c,{target,rows:[edited]},init).ok,true);
});

test('旧予約名の回答タブは接続解除後も登録IDで保護し、旧見出しだけで管理用と誤認しない',()=>{
  const {c,ss}=setup();
  const sheet=ss.insertSheet('クラス一覧');
  sheet.rows=[['クラス名','コースID','同期対象(1)'],['授業','100','1']];
  sheet.getFormUrl=()=> 'form';
  c.saveManagedRecord_({id:'r',kind:'form',responseSheetId:sheet.getSheetId(),sheetName:sheet.getName()});
  const before=plain(sheet.rows);
  sheet.getFormUrl=()=>null;
  assert.equal(c.sheetLanguage_(ss),'en');
  const target=c.scoringGetTargets().find(t=>t.sheetId===sheet.getSheetId());
  assert.ok(target);
  assert.equal(c.resolveScoringTarget_(target).sheet,sheet);
  c.withAppLock_(()=>c.initializeSheetsUnlocked_());
  assert.deepEqual(sheet.rows,before);
});

test('両言語の既知状態はパックなしで読んでも英語だけを書き戻し、未確認を未投稿に変えない',()=>{
  const {c}=scoringEnvironment({withJa:false}),legacy=c.sheetSchema_('ja');
  assert.equal(c.readStatus_(legacy,'送信確認待ち','send'),'unconfirmed');
  assert.equal(c.writeStatus_(legacy,'unconfirmed','send'),'Posting unconfirmed');
  assert.equal(c.readStatus_(legacy,'独自','send'),'unknown');
  assert.throws(()=>c.writeStatus_(legacy,'unknown','send'));
});

for(const withJa of [false,true])test('パック '+withJa+' の未保存の成績設定は日本語フォームの実際の授業日列を使う',()=>{
  const {c,answer}=setup(withJa?'ja':'en','en');
  answer.rows[0][5]='授業日';
  const view=c.gradeGetConsole();
  assert.equal(view.store.value.draft.base.dateHeader,'授業日');
  assert.equal(view.store.revision,'');
});

test('投稿状態列は同名が2本なら後の未投稿を採用せず、管理概要と返却を止める',()=>{
  const {c,tab}=setup(),posts=tab('send');
  posts.rows[0].push('Posting status');
  posts.rows.push(['id','回答',2,1,email,'S','A','100','student','Posting unconfirmed',0,'本文','Not posted']);
  const before=plain(posts.rows);
  assert.throws(()=>c.getAdminConsoleData(),/Posting status/);
  assert.throws(()=>c.sendMessagesUnlocked_());
  assert.deepEqual(posts.rows,before);
});

test('英語の名簿が旧日本語見出しと混在した場合は読み替えて宛先を決めない',()=>{
  const {c,tab}=setup(),roster=tab('students');
  roster.rows[0][1]='メールアドレス';
  assert.throws(()=>c.readStudentRosterRecords_(roster),/ROSTER_HEADERS/);
});

test('現行の予約名と見出しに一致しても、登録IDが回答なら初期化を停止する',()=>{
  const {c,tab,props}=setup(),sheet=tab('classes');
  c.saveManagedRecord_({id:'response',kind:'form',responseSheetId:sheet.getSheetId(),sheetName:sheet.getName()});
  const rows=plain(sheet.rows),before=[...props];
  assert.throws(()=>c.withAppLock_(()=>c.initializeSheetsUnlocked_()),/Classes/);
  assert.deepEqual(sheet.rows,rows);
  assert.deepEqual([...props],before);
});

test('回答の接頭辞に一致した運用先の管理タブも通常採点で見出しを読み戻さない',()=>{
  const {c,ss,tab,target}=setup(),config=c.getConfig_();
  ss.getId=()=> 'operation_12345678901234567890';
  c.saveConfig_({...config,formSources:[...config.formSources,{id:ss.getId()}]});
  c.scoringSetConfig(grade);
  tab('classes').getRange=()=>assert.fail('不要な管理見出しの読込');
  assert.deepEqual(plain(c.scoringGetTargets().map(t=>t.spreadsheetId)),[target.spreadsheetId]);
  assert.equal(c.scoringGetInitData({target}).rows.length,1);
});

for(const name of ['設定シート','Config'])test('旧設定と同名の回答を設定として取り込まない '+name,()=>{
  const {c,ss,props}=setup();
  const answer=ss.insertSheet(name);
  answer.getFormUrl=()=> 'form';
  answer.rows=[['KEY','VALUE'],['REMINDER_TO','student@example.invalid']];
  props.delete('APP_CONFIG_STORAGE');
  props.delete('APP_CONFIG');
  answer.getRange=answer.getDataRange=()=>assert.fail('回答からの設定読取');
  assert.equal(c.getAdminConsoleData().recoveryRequired,false);
  assert.deepEqual(plain(c.getConfig_().reminderTo),[]);
});

for(const withJa of [false,true])test('日本語パック '+withJa+' で旧日本語の採点記録を原文のまま読める',()=>{
  const {c,ss}=scoringEnvironment({withJa});
  const log=ss.insertSheet('_scoring_saves');
  log.rows=[['識別子','内容(JSON)'],['prior','{"state":"pending"}']];
  const before=plain(log.rows);
  assert.equal(c.scoringReadRecords_(log.name).records.get('prior').data.state,'pending');
  assert.deepEqual(log.rows,before);
});
