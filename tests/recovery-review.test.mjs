import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {adminEnvironment,validConfig} from './helpers/admin-environment.mjs';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';
import {schedulingEnvironment} from './helpers/scheduling-environment.mjs';

const html=readFileSync('Setting.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
function display(language,server){
 const nodes={},node=id=>nodes[id]??={classList:{remove(){},add(k){this[k]=true;}}};
 const c=vm.createContext({structuredClone,document:{getElementById:node,querySelectorAll:()=>[]},
   turretDisplay:{language,paint(){},text:(key,args)=>server.text_(language,key,args)}});
 const run=s=>vm.runInContext(s,c);
 run(script);
 return {c,node,run};
}

for(const lang of ['ja','en']){
 const en=lang==='en';
 test(lang+' 手動クリアの不明な失敗では原文を伏せ、対象シートの確認を案内する',()=>{
  const {c}=scoringEnvironment();
  c.saveDisplayPreferences({language:lang,theme:'light'});
  c.getAppSpreadsheet_=()=>{throw Error('private');};
  for(const fn of [c.clearEvaluationData,c.clearSendSheet,c.clearErrorLog])assert.throws(fn,e=>{
   assert.equal(e.code,'CLEAR_CHECK');
   assert.doesNotMatch(e.message,/private/);
   assert.match(e.message,en?/check the sheet/i:/シートを確認/);return true;
  });
 });
 test(lang+' 日時の書き込み後に読み出せなくても、未保存と断定したり原文を返したりしない',()=>{
  const {c,record,calls}=schedulingEnvironment();
  c.SpreadsheetApp.flush=()=>{throw Error('private');};
  assert.throws(()=>c.saveManagedPublishingSettings([record],{opensAt:'2026-10-01T02:00:00.000Z'}),
   e=>e.code==='SETTINGS_CHECK'&&!e.message.includes('private'));
  assert.deepEqual(calls,[]);
 });
 test(lang+' 設定の保存・復元とバックアップの構成不備を分け、採点行は変えない',()=>{
  const {c,props,answer}=scoringEnvironment(),before=structuredClone(answer.rows);
  c.saveDisplayPreferences({language:lang,theme:'light'});
  const config=c.scoringSetConfig({startRow:3,scoreCols:['D','','','','']});
  c.scoringImportConfig({config:{...config,startRow:4}});
  assert.equal(c.scoringGetConfig().startRow,4);
  assert.equal(c.scoringRestoreLatestConfigBackup().startRow,3);
  props.set('TURRET_SCORING_CONFIG_BACKUP','{"invalid":true}');
  assert.throws(()=>c.scoringRestoreLatestConfigBackup(),e=>e.code==='SCORE_BACKUP');
  assert.equal(c.scoringGetConfig().startRow,3);
  const set=props.set.bind(props);
  props.set=(k,v)=>{set(k,v);if(k==='TURRET_SCORING_CONFIG')throw Error('private');};
  assert.throws(()=>c.scoringSetConfig({...config,startRow:5}),e=>e.code==='SCORE_SAVE'&&!e.message.includes('private'));
  assert.equal(c.scoringGetConfig().startRow,5);
  assert.deepEqual(answer.rows,before);
 });
 test(lang+' 採点画面では配信した復旧先をRPCの接頭辞からも選ぶ',()=>{
  const {c}=scoringEnvironment();
  const fn=readFileSync('Scoring.html','utf8').match(/function scoringError_\(error,saving=false\)\{[\s\S]*?\n      \}/)[0];
  const scoringError=vm.runInNewContext('('+fn+')',{window:{turretDisplay:{text:key=>c.text_(lang,key)}}});
  for(const code of ['SCORE_RESTORE','SCORE_HEADER','SCORE_SAVE','SCORE_START','SCORE_ROW','SCORE_BACKUP']){
   const message=scoringError(new Error('Exception: [TURRET:'+code+'] private'));
   assert.equal(message,c.text_(lang,'common.recovery.'+code));
   assert.notEqual(message,c.text_(lang,'common.error'));
  }
  for(const count of [0,1,2])assert.equal(display(lang,c).c.gradeCount(count),String(count)+(en?'':'件'));
 });
 test(lang+' 資料の日時の保存結果と自動実行の保存結果を混同しない',()=>{
  const {c,record,calls}=schedulingEnvironment();
  const ui=display(lang,c).c;
  const sheet=c.managedSheet_(true),range=sheet.getRange.bind(sheet);
  let written=false;
  sheet.getRange=(...args)=>{
   const r=range(...args),set=r.setValues.bind(r);
   r.setValues=v=>{written=true;return set(v);};
   if(written)r.getDisplayValues=()=>[['form','f1','stale']];
   return r;
  };
  assert.throws(()=>c.saveManagedPublishingSettings([record],{opensAt:'2026-10-01T02:00:00.000Z'}),e=>{
   assert.equal(e.code,'SETTINGS_CHECK');
   const m=ui.adminFailure(Error('Exception: '+e.message),'saveManagedPublishingSettings').message;
   assert.match(m,en?/couldn’t confirm.*sav/i:/保存結果.*不明|保存.*確認できません/);
   assert.match(m,en?/time/i:/日時/);
   assert.doesNotMatch(m,/automation|自動実行/i);
   return true;
  });
  assert.equal(written,true);assert.deepEqual(calls,[]);
  c.PropertiesService.getScriptProperties=()=>({setProperty(){throw Error('private');},getProperty(){throw Error('private');}});
  assert.throws(()=>c.writeAutomationRecord_({}),e=>e.code==='AUTOMATION_SAVE'&&e.commitUncertain&&!/private/.test(e.message));
 });
 test(lang+' 行番号の設定と採点対象行、設定の読込失敗と復元を区別する',()=>{
  const {c,props,target}=scoringEnvironment();
  const message=code=>c.text_(lang,'common.recovery.'+code);
  const original=props.get('TURRET_SCORING_CONFIG');
  for(const field of ['headerRow','startRow']){
   assert.throws(()=>c.scoringSetConfig({[field]:1.5}),e=>{
    assert.equal(e.code,'SCORE_START');
    assert.match(message(e.code),en?/header row.*start row/i:/ヘッダ行.*開始行/);return true;
   });
  }
  assert.equal(props.get('TURRET_SCORING_CONFIG'),original);
  const invalid=c.scoringSaveRows({target,rows:[{rowNumber:1}]}).results[0];
  assert.equal(invalid.ok,false);assert.equal(invalid.errorCode,'INVALID');assert.equal(invalid.recoveryCode,'SCORE_ROW');
  props.set('TURRET_SCORING_CONFIG','{');
  assert.throws(()=>c.scoringGetConfig(),e=>e.code==='SCORE_RESTORE');
  assert.match(message('SCORE_RESTORE'),en?/couldn’t read.*grading settings/i:/保存済みの採点設定を読み取れません/);
  assert.match(message('SCORE_RESTORE'),en?/Restore pre-import settings/:/インポート前に復元/);
  props.delete('TURRET_SCORING_CONFIG_BACKUP');
  assert.throws(()=>c.scoringRestoreLatestConfigBackup(),e=>e.code==='SCORE_BACKUP');
  assert.equal(props.get('TURRET_SCORING_CONFIG'),'{');
 });
 test(lang+' 未接続時の幅、列設定の案内と1クラスの投稿',()=>{
  const {c:server}=adminEnvironment(),{c,node,run}=display(lang,server);
  c.renderWebWelcome();assert.equal(node('rail').hidden,false);
  assert.equal(node('workspace').classList['setup-layout'],true);
  assert.equal((node('stepNav').innerHTML.match(/data-step=/g)||[]).length,8);
  assert.equal((node('stepNav').innerHTML.match(/ disabled/g)||[]).length,7);
  assert.match(node('content').innerHTML,/data-copy="setting.step.prepare"/);
  assert.match(node('content').innerHTML,/data-form-command="reuse-operation"/);
  run('state.data={spreadsheetName:"A & B"}');
  const linked=c.renderStep('prepare');
  assert.doesNotMatch(linked,/id="sheetLanguage"/);
  assert.match(linked,/A &amp; B/);
  assert.match(linked,/data-action="initialize"/);
  assert.doesNotMatch(node('content').innerHTML,/sheetLanguage/);
  run('state.data={managementHeader:"Turret records",config:'+JSON.stringify(validConfig())+'}');
  const fields=c.renderFields();
  assert.doesNotMatch(fields,/id="sheetLanguage"/);
  assert.match(fields,/Turret records/);
  assert.doesNotMatch(fields,/choose the sheet language|シートの言語を選/i);
  assert.equal(c.individualOperations({stage:'registered'}).find(o=>o.value==='publish').label,en?'Post material':'資料を投稿');
  assert.equal(c.managedActionLabel('publish'),en?'Post material':'資料を投稿');
  assert.equal(server.text_(lang,'setting.postMaterials'),en?'Post materials':'資料を投稿');
 });
 test(lang+' 投稿ID不明では照合を促し、自動で再投稿しない',()=>{
  const e=schedulingEnvironment(),{c,service}=e;
  let count=0;
  service.create=()=>{count++;return {};};
  assert.throws(()=>e.run('publish'),err=>err.code==='POST_CHECK');
  assert.equal(e.read().stage,'publish_review');
  const msg=c.text_(lang,'common.recovery.POST_CHECK');
  assert.match(msg,en?/do not (?:repost|post again)/i:/再投稿せず/);
  assert.match(msg,en?/not automatically|won’t (?:automatically|repost)/i:/自動.*再投稿しません/);
  assert.throws(()=>e.run('publish'));assert.equal(count,1);
 });
 test(lang+' 手動実行も実在する操作を案内する',()=>{
  const {c}=scoringEnvironment();c.saveDisplayPreferences({language:lang,theme:'light'});
  const sort=c.text_(lang,'common.recovery.SORT_CLEAN');
  const sheet={getLastColumn:()=>4,getMaxColumns:()=>4,getRange:()=>({getValue:()=>'_TURRET_ROSTER_SORT_'})};
  sheet.deleteColumns=()=>{throw Error('private');};
  assert.throws(()=>c.recoverRosterSortColumn_(sheet),e=>e.code==='SORT_CLEAN'&&e.message.endsWith(sort));
  let deleted=0;
  sheet.deleteColumns=(start,count)=>{assert.equal(start,4);deleted+=count;};
  c.recoverRosterSortColumn_(sheet);
  sheet.getRange=()=>({getValue:()=>'Original column'});
  c.recoverRosterSortColumn_(sheet);
  assert.equal(deleted,1);
  assert.match(sort,en?/Classes and students/:/クラスと生徒/);
  assert.doesNotMatch(sort,/in Manage|管理で一覧/);
  assert.match(c.text_(lang,'common.recovery.DAILY_CHECK'),en?/do not run/i:/再実行せず/);
  assert.match(c.text_(lang,'common.recovery.FIELD_SCORE'),en?/Fields to include in feedback/:/各列のメッセージへの取り込みルール/);
 });
 test(lang+' 同じ型の誤りでも保存済み記録と入力を区別し、成績の管理記録を先に照合する',()=>{
  const {c}=scoringEnvironment();c.saveDisplayPreferences({language:lang,theme:'light'});
  const bad={emailHeader:[]};
  assert.throws(()=>c.validateConfigDraft_(bad,null),e=>e.code==='CONFIG_INPUT');
  assert.throws(()=>c.parseStoredConfig_(JSON.stringify(bad)),e=>e.code==='CONFIG_READ');
  assert.throws(()=>c.gradeReadStore_([{id:'grade:head',kind:'invalid'}]),e=>{
   assert.equal(e.code,'GRADE_RESTORE');
   assert.match(e.message,en?/Stop exporting.*backup.*JSON/:/出力を止め.*バックアップ.*JSON/);
   return true;
  });
 });
}
