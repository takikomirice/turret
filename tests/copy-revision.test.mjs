import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {editor,readyPage} from './helpers/grading-pages.cjs';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';

const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
function screen(language='en'){
 const {c}=scoringEnvironment();
 const display={language,text:(key,args)=>c.text_(language,key,args)};
 const run=vm.createContext({console,structuredClone,turretDisplay:display});
 vm.runInContext(script,run);
 return {c,display,run};
}

test('採点保存・名簿・回答先・復旧の案内は実際の操作先と副作用を明示する',()=>{
 const {display:{text:t},run}=screen();
 assert.match(t('scoring.saveHint'),/drafts.*(does not|nothing is|won’t).*post.*Classroom/i);
 assert.match(t('scoring.roster'),/Settings → Classes and students.*Get or refresh students/);
 assert.match(t('scoring.targetWarning'),/Settings → Prepare forms/);
 assert.match(t('notification.action.unknown'),/no post.*“Resend this post only\.”.*Decide later.*won’t resend automatically/);
 assert.match(t('setting.formMissing'),/couldn’t find the form.*previous run has ended.*no form.*“Recreate this form only\.”/);
 assert.match(t('setting.settings.includesDisplayedColumnsScoresComments'),/actual scores/);
 assert.match(t('setting.settings.includesConditionsCommentsOutputVisibility'),/nothing is imported/);
 for(const stage of ['creating','publish_review','schedule_review','delete_review'])assert.match(run.managedStage(stage),/unconfirmed/);
 assert.equal(t('setting.individualOperations.closeForm'),'Stop accepting responses');
 assert.equal(t('setting.individualOperations.openForm'),'Start accepting responses');
 assert.equal(t('setting.managedActionSummary.closed'),'Closed');
});

test('出力と投稿の件数・行・授業回を英語の語順で示す',()=>{
 const {display:{text:t},run}=screen();
 assert.equal(t('setting.export.reviewExport',{format:'CSV'}),'Review CSV export →');
 assert.equal(t('setting.export.download',{format:'CSV'}),'Download CSV');
 assert.equal(t('setting.export.useForThisSession',{n:2}),'Use for session 2');
 assert.equal(t('setting.export.sessionCount',{count:1}),'Sessions: 1');
 assert.equal(t('setting.export.classHeading'),'Class');
 assert.equal(t('setting.sync.postCounts',{now:2,scheduled:1}),'Post now: 2 · Schedule: 1');
 assert.match(t('setting.sync.updateCount',{count:1}),/1 existing post or schedule$/);
 assert.match(t('setting.sync.updateCount',{count:2}),/2 existing posts or schedules$/);
 assert.equal(run.returnSource({sourceSheet:'Sheet A',sourceRow:12}),'Sheet A / Row 12');
 assert.match(t('setting.export.runPreExportCheck'),/^Check grades$/);
 assert.doesNotMatch(t('notification.repeats',{className:'A',ungraded:1,sets:2}),/ungraded responses/);
});

for(const embedded of [false,true])test('テンプレートの貼付エラー・選択位置・読み上げ名 '+(embedded?'埋込':'単独'),()=>{
 const {display}=screen(),{h,e}=editor(display,embedded);
 e.get('newTemplate').onclick();
 assert.throws(()=>h.parseTable('\n\nabc'),/Line 3: expected 8 columns.*found 1/);
 assert.throws(()=>h.parseTable('\n\n"x'),/Line 3.*missing closing quote/);
 assert.throws(()=>h.parseTable('\n"abc"x'),/Line 2.*after a closing quote/);
 assert.throws(()=>h.parseTable('\nabc"x'),/Line 2.*invalid quotes/);
 assert.match(e.get('gridPosition').textContent,/Row 1, Slot 1/);
 const row=e.get('rules').children[0].children;
 assert.equal(row[9].children[0].attributes['aria-label'],'Show conditions for Output 1 in rule 1');
 assert.equal(row[12].children[0].attributes['aria-label'],'Use rule 1');
 assert.equal(row[13].children[0].attributes['aria-label'],'Move rule 1 up');
 assert.equal(row[13].children[1].attributes['aria-label'],'Move rule 1 down');
 assert.equal(h.parseTable('Score 1,Score 2,Score 3,Score 4,Score 5,Output 1,Output 2,Output 3\n1,,,,,Good,,').length,1);
});

test('同名の追加取込は全件停止し、位置だけを案内する。既存データ・先生の原文を守る',()=>{
 const {c,run}=screen();
 const item=name=>({name,scorePolicy:Array.from({length:5},()=>({mode:'any'})),rules:[{conditions:['>=2','','','',''],outputs:['Original','',''],enabled:true,outputVisible:[true,true,true]}]});
 const name='Private@example.invalid';
 c.scoringSaveTemplateTable({revision:c.scoringGetTemplateTable().revision,templates:[item(name)]});
 const before=c.scoringGetTemplateTable();
 const incoming=[item('New'),item(name)];
 for(const operation of [()=>c.configurationIncomingTemplates_({kind:'templates',templates:incoming},before),
   ()=>c.scoringImportTemplatePack({meta:{type:'turret-grading-template-pack',version:2},templates:incoming})]){
   assert.throws(operation,err=>{
     assert.match(err.message,/^\[TURRET:DUPLICATE_TEMPLATE\] 2 /);
     const shown=run.adminFailure(err,'inspectConfigurationFile').message;
     assert.match(shown,/Template 2.*already exists.*Nothing was imported/i);
     assert.doesNotMatch(shown,/Private|@/);
     return true;
   });
   assert.deepEqual(c.scoringGetTemplateTable(),before);
 }
 assert.equal(c.configurationIncomingTemplates_({kind:'bundle',templates:incoming},before),incoming);
});

test('新規英語テンプレートはSlot、従来のScore見出しは5枠完全一致だけを読み書きできる',()=>{
 const {c}=scoringEnvironment({config:null});
 c.withAppLock_(()=>c.initializeSheetsUnlocked_('en'));
 const schema=c.sheetSchema_('en'),ss=c.getAppSpreadsheet_(),tab=ss.getSheetByName(schema.names.templates);
 assert.equal(tab.rows[0][1],'Slot 1');
 for(let i=1;i<=5;i++)tab.rows[0][i]='Score '+i;
 tab.rows.push(['Existing','1','','','','','Original','','','1','1','1','1']);
 assert.equal(c.sheetLanguage_(ss),'en');
 c.withAppLock_(()=>c.initializeSheetsUnlocked_());
 assert.equal(tab.rows[0][1],'Score 1');
 const before=c.scoringGetTemplateTable();
 assert.equal(before.templates[0].rules[0].outputs[0],'Original');
 c.scoringSaveTemplateTable({revision:before.revision,templates:before.templates});
 assert.equal(tab.rows[0][1],'Score 1');
 tab.rows[0][3]='Slot 3';
 assert.throws(()=>c.scoringGetTemplateTable());
});

for(const lang of ['ja','en'])test(lang+' 履歴の投稿時刻はJST。再開時は状態と受付停止操作を区別し、重複回答は授業回を選ぶ',()=>{
 const {run,display}=screen(lang),en=lang==='en';
 vm.runInContext("state.forms={records:[{id:'a',kind:'announcement',title:'Original',postedAt:'2026-12-23T15:05:00Z',stage:'published'},{id:'b',kind:'form',stage:'registered',settingsUpdate:{}},{id:'c',kind:'form',stage:'registered',formUpdate:{}}]}",run);
 const history=run.renderFormRecords('returns');
 assert.match(history,en?/12\/24\/2026.*12:05:00 AM JST/:/2026\/12\/24.*0:05:00 JST/);
 const forms=run.renderFormRecords('prepare');
 assert.equal(forms.split(en?'Stop accepting responses':'回答受付を停止').length-1,2);
 const html=run.renderGradeCorrection('duplicate-rule',{type:'duplicate',slots:2,responses:[{id:'r1',source:'S',email:'s@example.invalid'}]},1);
 assert.match(html,en?/Use for session 2/:/2回目の授業に使う/);
 const page=readyPage(display);
 const row=page.h.buildRulesSummaryRows_([{visible:true,message:'Original',_rowNumber:1,_tableConditions:[{op:'>=',value:3}]}])[0];
 assert.equal(row.when,en?'Slot 1: >=3':'①:>=3');
});

test('英語の管理画面では説明文と件数、ZIPの説明と文字コードを区切る',()=>{
 const {run}=screen();
 vm.runInContext(`
   gradeUI.profile={base:{leading:[],valueHeader:'Score'}};
   state.data={health:{items:[]}};
   state.forms={overview:{tabs:[{className:'10A',label:'10A',reasons:[{code:'unknown',count:1}]}]}};
 `,run);
 assert.match(run.renderReturnOverview(),/Decide later\. \(1\)/);
 const classes=['10A','10B'].map(name=>({name,rows:[['ID'],['1']]}));
 assert.match(run.gradeOutput({classes,issues:[]}),/ZIP\. UTF-8/);
});

for(const lang of ['ja','en'])test(lang+' 採点のテンプレート名がIDと同じときだけ重複を省く',()=>{
 const {h,calls}=readyPage(screen(lang).display);
 h.state.config.ruleTemplateId='Lab';
 for(const name of ['Lab','Biology']){
   h.loadRuleTemplates_('test');
   calls.at(-1).success({ok:true,headers:['templateId','name','enabled'],templates:[{templateId:'Lab',name,enabled:true}]});
   const title=h.els.rulesPanelTitle.textContent;
   assert.equal(title.match(/Lab/g)?.length,1);
   if(name!=='Lab')assert.match(title,/Lab \/ Biology/);
 }
});

test('管理画面と採点パックでファイル内の重複も全体を停止し、例外原文を再利用しない',()=>{
 const {c,run}=screen();
 const record={name:'Personal <name>',scorePolicy:Array.from({length:5},()=>({mode:'any'})),rules:[]};
 const pack={meta:{type:'turret-grading-template-pack',version:2},templates:[record,{...record,name:' Personal <name> '}]};
 const before=c.scoringGetTemplateTable().revision;
 for(const operation of [()=>c.inspectConfigurationFile('templates',JSON.stringify(pack),'en'),()=>c.scoringImportTemplatePack(pack)]){
   assert.throws(operation,error=>{
     const shown=run.adminFailure(error,'inspectConfigurationFile').message;
     assert.match(shown,/Template 2.*Nothing was imported/);
     assert.doesNotMatch(error.message+shown,/Personal|<name>/);
     return true;
   });
 }
 assert.equal(c.scoringGetTemplateTable().revision,before);
 assert.doesNotMatch(run.adminFailure(Error('[TURRET:DUPLICATE_TEMPLATE] abc Someone@example.invalid')).message,/Someone|@|abc/);
});
