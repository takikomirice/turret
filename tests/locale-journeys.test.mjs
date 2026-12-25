import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {adminEnvironment, plain, sourceId, validConfig} from './helpers/admin-environment.mjs';
import {client} from './helpers/display-client.mjs';
import {NativeForm} from './helpers/native-forms.mjs';
import {saveLoaded} from './helpers/scoring-environment.mjs';

const email='student@example.invalid', course='100', student='student-1';
const templateId='template_12345678901234567890';
const settings=readFileSync(new URL('../Setting.html',import.meta.url),'utf8')
  .match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
const fields={
  ja:{score:'点数',comment:'講評',answer:'回答内容',date:'授業の日付を入力してください',
    rule:'自由記述',text:'評価：＜score＞',title:'振り返り',name:'生徒A',expected:'To 生徒A (private message)\n\n評価：0'},
  en:{score:'Score',comment:'Feedback',answer:'Response',date:'Enter the class date',
    rule:'Reflection',text:'Feedback: {score}',title:'Reflection',name:'Avery',expected:'To Avery (private message)\n\nFeedback: 0'}
};

function book(language,existing=false,id=sourceId){
  const e=adminEnvironment({config:existing?validConfig():null});
  const {c,ss,sheets}=e;
  ss.getId=()=>id;
  ss.getName=()=>language==='ja'?'運用':'Classes 2026';
  c.SpreadsheetApp.openById=key=>{assert.equal(key,id);return ss;};
  c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.invalid'});
  c.ScriptApp.getScriptId=()=> 'project-'+id;
  if(existing){
    // 日本語の設問・生徒名を持つ準備済みの英語名簿。
    const roster=ss.insertSheet('Students');
    roster.rows=[['No','Email address','Student number (optional)','Name','Class name','Course ID','studentId','Exclude (1)'],[1,email,'',fields.ja.name,'A',course,student,'']];
  }
  const schema=c.sheetSchema_('en');
  const tab=key=>sheets.get(schema.names[key]);
  return {...e,tab,schema,f:fields[language]};
}

async function display(c,language,theme){
  c.saveDisplayPreferences({language,theme});
  const prefs=plain(c.getDisplayPreferences());
  assert.deepEqual(prefs,{language,theme});
  let admin;
  for(const page of ['Setting','Scoring']){
    const view=client(language==='en'?'ja-JP':'en-US',page,null,{preferences:prefs});
    view.calls.shift().ok(prefs);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(view.doc.documentElement.lang,language);
    assert.equal(view.doc.documentElement.dataset.scheme,theme);
    assert.equal(view.heading.textContent,view.doc.title);
    assert.match(view.doc.title,language==='en'?/Settings|Grading/:/設定|採点/);
    if(page==='Setting'){
      admin=vm.createContext({turretDisplay:view.context.turretDisplay,structuredClone});
      vm.runInContext(settings,admin);
    }
  }
  return admin;
}

function action(c,method,ui,options){
  const data=c.getAdminConsoleData();
  return c.runAdminAction(method,options??{confirmed:true,revision:data.actionRevisions[method]},data.revision,ui);
}

function initialize(e,ui,existing=false){
  const {c,ss,schema,tab}=e;
  const lang=schema.language;
  assert.equal('canChooseSheetLanguage' in c.getAdminConsoleData(),false);
  const result=action(c,'initialize',ui,{spreadsheetId:ss.getId()});
  assert.equal(result.message,c.text_(ui,'sheet.ready'));
  assert.equal(result.data.sheetLanguage,lang);
  assert.equal('canChooseSheetLanguage' in result.data,false);
  assert.deepEqual(plain(tab('students').rows[0]),plain(schema.headers.students));
  if(existing){
    assert.equal(tab('students').rows[1][3],fields.ja.name);
    assert.equal(result.data.config.messageTemplate,fields.ja.text);
  }
}

// Google側の複製・回答タブ作成・権限・投稿だけをメモリ内で代替する。
function services({c,ss,triggers,f},emailHeader){
  const forms=new Map(), permissions=[], materials=[], posts=[], checks=[];
  function makeForm(id){
    const form=new NativeForm(id);
    form.addDateItem().setTitle(f.date).setIncludesYear(true);
    form.addTextItem().setTitle(f.answer);
    Object.assign(form,{
      getPublishedUrl:()=> 'https://docs.google.com/forms/d/'+id+'/viewform',
      getEditUrl:()=> 'https://docs.google.com/forms/d/'+id+'/edit',
      supportsAdvancedResponderPermissions:()=>true,
      setTitle(title){this.title=title;},getTitle(){return this.title||id;},
      setPublished(value){this.published=value;this.accepting=value;},isPublished(){return !!this.published;},
      getDestinationId(){return this.destination;},
      setDestination(type,key){
        assert.equal(key,ss.getId());
        this.destination=key;
        const sheet=ss.insertSheet('Form Responses 1');
        sheet.getFormUrl=()=>this.getPublishedUrl();
        sheet.rows=[[c.text_(c.sheetLanguage_(ss),'sheet.time'),emailHeader,f.date,f.answer]];
      }
    });
    forms.set(id,form);
    return form;
  }
  makeForm(templateId);
  c.FormApp={DestinationType:{SPREADSHEET:'SPREADSHEET'},openById:id=>forms.get(id),
    openByUrl:url=>[...forms.values()].find(form=>form.getPublishedUrl()===url)};
  c.DriveApp={getFolderById:()=>({getName:()=> 'Folder'}),getFileById:()=>({getLastUpdated:()=>new Date('2026-09-20')})};
  c.Drive={Files:{copy:(_,id)=>{assert.equal(id,templateId);return makeForm('form-'+forms.size);}},
    Permissions:{list:()=>({permissions}),create:p=>permissions.push({...p,id:'permission'})}};
  c.ScriptApp.newTrigger=handler=>({
    forSpreadsheet(){return this;},onFormSubmit(){return this;},
    create(){
      const t={getUniqueId:()=> 'form-trigger',getHandlerFunction:()=>handler,getEventType:()=> 'ON_FORM_SUBMIT'};
      triggers.push(t);return t;
    }
  });
  c.Classroom={Courses:{
    CourseWorkMaterials:{create(body,courseId){
      materials.push({body:plain(body),courseId});
      return {...body,id:'material-1'};
    }},
    Announcements:{
      create(body,courseId){posts.push({body:plain(body),courseId});return {id:'post-'+posts.length};},
      get(courseId,id){checks.push([courseId,id]);return {...posts[0].body,courseId,id,state:'PUBLISHED'};}
    }
  }};
  return {forms,materials,posts,checks};
}

function publish(e,existing,admin){
  const {c,tab,f,ss}=e;
  tab('classes').appendRow(['A',course,'1']);
  if(!existing)tab('students').appendRow([1,email,'',f.name,'A',course,student,'']);
  admin.forms=plain(c.getFormConsoleData());
  const draft=vm.runInContext('state.forms=forms;defaultFormDraft()',admin);
  assert.equal(draft.verifiedEmailConfirmed,false);
  if(!existing&&admin.english())assert.doesNotMatch(JSON.stringify(draft),/[ぁ-ヿ一-龠]/);
  const mock=services(e,draft.emailHeader);
  const raw={...draft,templateId,folderId:'folder_12345678901234567890',verifiedEmailConfirmed:true,
    deferMaterialSettings:true,domains:'example.invalid',additionalColumns:[f.score,f.comment].map(header=>({header,choices:[]}))};
  const preview=c.previewFormSetup(raw,admin.forms.configRevision);
  const [pending]=c.beginFormSetup(raw,preview.configRevision,preview.fingerprint);
  const ready=c.prepareFormTarget(pending.id,pending.revision);
  assert.equal(ready.stage,'registered');
  const board=admin.publicationModel([plain(ready)]);
  board.edit(board.rows[0],{title:f.title+' {class_label}',body:f.answer});
  const job=plain(board.job(board.rows[0],true));
  const [plan]=c.previewPublicationEdits([job]).results;
  assert.ok(!plan.error,plan.error);
  assert.equal(plan.verify,true);
  const [result]=c.runPublicationEdits([{...job,plan}],true).results;
  assert.ok(!result.error,result.error);
  assert.equal(result.record.stage,'published');
  assert.equal(mock.materials.length,1);
  assert.equal(mock.materials[0].courseId,course);
  assert.equal(mock.materials[0].body.title,f.title+' A');
  assert.equal(mock.materials[0].body.materials[0].link.url,ready.formUrl);
  assert.equal(mock.forms.get(ready.formId).isAcceptingResponses(),true);
  const answer=ss.getSheetByName(ready.sheetName);
  assert.equal(answer.getSheetId(),ready.responseSheetId);
  assert.equal(tab('mapping').getDataRange().getDisplayValues()[1][4],course);
  c.saveSetupSections({fields:{scoreSourceHeader:f.score,fields:[{key:'score',type:'text',sourceHeader:f.score}]},
    template:{messageTemplate:f.text}},c.getAdminConsoleData().revision);
  return {answer,...mock};
}

function saveTemplate(c,f){
  const rule={conditions:['0','','','',''],outputs:[f.comment,'',''],enabled:true,outputVisible:[true,false,false]};
  c.scoringSaveTemplateTable({revision:c.scoringGetTemplateTable().revision,templates:[{name:f.rule,rules:[rule]}]});
}

function assess({c,f,schema},answer,existing){
  if(!existing)saveTemplate(c,f);
  assert.equal(c.scoringGetTemplateTable().templates[0].name,f.rule);
  const [target]=c.scoringGetTargets();
  assert.equal(target.sheetId,answer.getSheetId());
  assert.equal(target.returnEnabled,true);
  const headers=answer.rows[0];
  assert.deepEqual(plain(headers.slice(2)),[f.date,f.answer,c.getConfig_().studentNameHeader,f.score,f.comment,schema.management,c.getConfig_().formStatusHeader]);
  // 架空シートはARRAYFORMULAを計算しないので、生徒名は計算結果を与える。
  assert.match(answer.rows[1][4],/^=ARRAYFORMULA/);
  for(const i of [1,2]){
    answer.rows[i]=['2026-09-29 10:0'+i,email,'2026-09-29',f.answer+i,f.name,'','','',''];
  }
  c.scoringSetConfig({nameCol:'E',displayCols:['D'],scoreCols:['F','','','',''],commentCol:'G',ruleTemplateId:f.rule});
  const init=c.scoringGetInitData({target,reviewMode:'summary'});
  assert.equal(init.rows.length,2);
  const rows=[0,5].map((score,i)=>({rowNumber:i+2,scores:[score,'','','',''],comment:f.comment+i}));
  const saved=saveLoaded(c,{target,rows},init);
  assert.equal(saved.ok,true,JSON.stringify(saved));
  assert.deepEqual(answer.rows.slice(1,3).map(row=>row.slice(5,7).map(String)),[['0',f.comment+'0'],['5',f.comment+'1']]);
  const [group]=c.scoringGetReview({target}).groups;
  assert.equal(group.responses.length,2);
  assert.ok(group.responses.every(r=>r.state==='pending'&&!r.eligible));
  assert.equal(c.getFormConsoleData({overview:true}).overview.duplicates,1);
  // 後から届いた5点ではなく先の0点を採用し、返却とCSVが同じ選択を使うことを確かめる。
  const accepted=group.responses.find(r=>r.rowNumber===2).key;
  c.scoringChooseResponses({target,groupId:group.id,fingerprint:group.fingerprint,accepted:[accepted]});
  const review=c.scoringGetReview({target});
  assert.equal(review.rows[2].state,'adopted');
  assert.equal(review.rows[3].state,'excluded');
  assert.equal(review.rows[3].eligible,false);
  return target;
}

function returnAndRepair(e,fixture,target,ui){
  const {c,schema,tab,f}=e,{posts,checks,answer}=fixture;
  const queue=tab('send'),status=schema.status;
  const prepare=action(c,'prepare',ui);
  assert.equal(prepare.message,c.text_(ui,'setting.prepared'));
  assert.equal(queue.getLastRow(),2);
  assert.equal(answer.rows[1][8],status.waiting);
  assert.notEqual(answer.rows[2][8],status.waiting);
  // ClassroomがIDを返した直後、送信タブでの結果確定だけを中断する。
  let failed=false;
  queue.beforeWrite=values=>{
    if(!failed&&values[0][0]===status.posted){failed=true;throw Error('simulated write interruption');}
  };
  action(c,'send',ui);
  queue.beforeWrite=null;
  assert.equal(failed,true);
  assert.equal(posts.length,1);
  assert.equal(posts[0].courseId,course);
  assert.equal(posts[0].body.assigneeMode,'INDIVIDUAL_STUDENTS');
  assert.deepEqual(posts[0].body.individualStudentsOptions.studentIds,[student]);
  assert.equal(posts[0].body.text,ui==='ja'&&f===fields.en?'Averyさんへ(個別メッセージ)\n\nFeedback: 0':f.expected);
  assert.equal(queue.rows[1][9],status.unconfirmed);
  assert.match(queue.getRange(2,10).getNote(),/post-1/);
  action(c,'send',ui);
  assert.deepEqual(checks,[[course,'post-1']]);
  assert.deepEqual(plain(c.getManagedRecords_().filter(r=>r.kind==='announcement').map(r=>r.postId)),['post-1']);
  assert.equal(queue.rows[1][9],status.posted);
  assert.equal(answer.rows[1][8],status.posted);
  assert.notEqual(answer.rows[2][8],status.posted);
  assert.equal(c.scoringGetReview({target}).rows[2].returnCode,'posted');
  action(c,'prepare',ui);
  action(c,'send',ui);
  assert.equal(posts.length,1);
  assert.equal(checks.length,1);
}

function grades({c,f},ui){
  const profile=c.gradeGetConsole().store.value.draft;
  assert.equal(profile.base.dateHeader,f.date);
  profile.base.valueHeader=f.score;
  const preview=c.gradePreview(profile,true,undefined,ui);
  assert.deepEqual(plain(preview.issues),[]);
  const rows=plain(preview.classes[0].rows);
  assert.equal(rows[0][1],ui==='en'?'Name':'名前');
  assert.equal(rows[0][2],'2026/09/29');
  assert.deepEqual(rows.slice(1),[['',f.name,'0']]);
  c.Utilities.newBlob=(data,type,name)=>({getName:()=>name,getBytes:()=>Buffer.from(data)});
  c.Utilities.base64Encode=bytes=>Buffer.from(bytes).toString('base64');
  const csv=c.gradeDownload(profile,preview.revision,undefined,ui);
  assert.equal(Buffer.from(csv.base64,'base64').toString('utf8'),'\ufeff'+rows.map(row=>row.join(',')).join('\r\n')+'\r\n');
}

function transfer({c,f,schema},ui,theme){
  const file=c.exportConfigurationFile('bundle',false),bundle=JSON.parse(file.json);
  assert.equal(bundle.management.includesConnections,false);
  assert.equal(bundle.management.config.formSources,undefined);
  assert.ok(!file.json.includes(email));
  const next=book(schema.language,false,'next_123456789012345678901');
  next.c.saveDisplayPreferences({language:ui,theme});
  initialize(next,ui);
  const review=next.c.inspectConfigurationFile('auto',file.json,ui);
  assert.equal(review.kind,'bundle');
  next.c.applyConfigurationFile(review.kind,file.json,review.revision,{},ui);
  assert.equal(next.c.getConfig_().messageTemplate,f.text);
  assert.deepEqual(plain(next.c.getConfig_().formSources),[]);
  assert.equal(next.c.scoringGetConfig().ruleTemplateId,f.rule);
  assert.deepEqual(plain(next.c.scoringGetTemplateTable().templates),plain(c.scoringGetTemplateTable().templates));
  assert.equal(next.tab('send').getLastRow(),1);
  assert.equal(next.triggers.length,0);
}

for(const ui of ['ja','en'])for(const lang of ['ja','en'])for(const theme of ['light','dark']){
  const existing=lang==='ja';
  test(ui+' UI / '+(existing?'既存日本語フォーム':'新規英語フォーム')+' / '+theme,async()=>{
    const e=book(lang,existing);
    if(existing)saveTemplate(e.c,e.f);
    assert.equal(e.props.has('TURRET_SHEET_LANG_'+sourceId),false);
    const admin=await display(e.c,ui,theme);
    assert.equal(admin.english(),ui==='en');
    initialize(e,ui,existing);
    const fixture=publish(e,existing,admin);
    const target=assess(e,fixture.answer,existing);
    returnAndRepair(e,fixture,target,ui);
    grades(e,ui);
    transfer(e,ui,theme);
    assert.equal(fixture.posts.length,1);
    assert.deepEqual(plain(e.c.getDisplayPreferences()),{language:ui,theme});
    assert.equal(e.c.sheetLanguage_(e.ss),'en');
  });
}

for(const lang of ['ja','en']){
  test((lang==='ja'?'日本語データの':'英語データの')+'ブックを別セッション・逆の表示言語と明暗で開く',async()=>{
    const first=book(lang);
    await display(first.c,lang,'light');
    initialize(first,lang);
    saveTemplate(first.c,first.f);
    first.tab('students').appendRow([1,email,'07',first.f.name,'A',course,student,'']);
    first.c.saveSetupSections({template:{messageTemplate:first.f.text}},first.c.getAdminConsoleData().revision);
    const snapshot=e=>plain(e.ss.getSheets().map(s=>[s.getSheetId(),s.getName(),s.rows,s.notes]));
    const before=snapshot(first);
    // 新しいGAS実行環境へ永続化済みのタブとプロパティだけを渡す。
    const reopened=book(lang);
    for(const key of ['sheets','props','userProps']){
      for(const [id,value] of first[key])reopened[key].set(id,value);
    }
    const {c,ss}=reopened;
    assert.deepEqual(plain(c.getDisplayPreferences()),{language:lang,theme:'light'});
    await display(c,lang==='ja'?'en':'ja','dark');
    const state=c.getAdminConsoleSnapshot();
    assert.equal(state.admin.status,'fulfilled');
    assert.equal(state.admin.value.sheetLanguage,'en');
    assert.equal('canChooseSheetLanguage' in state.admin.value,false);
    assert.equal(state.admin.value.config.messageTemplate,first.f.text);
    assert.equal(c.sheetLanguage_(ss),'en');
    assert.equal(c.scoringGetTemplateTable().templates[0].name,first.f.rule);
    assert.deepEqual(snapshot(reopened),before);
  });
}
