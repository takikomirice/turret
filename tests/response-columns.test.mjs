import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {adminEnvironment, plain} from './helpers/admin-environment.mjs';

function env(){
 const e=adminEnvironment(),{c,ss}=e;
 c.ScriptApp.getScriptId=()=> 'script-one';
 ss.getName=()=> 'test';
 c.FormApp={openById:id=>({getDestinationId:()=>ss.getId(),getId:()=>id}),openByUrl:()=>({getId:()=> 'form-one'})};
 const sheet=ss.insertSheet('回答 1-1');sheet.getFormUrl=()=> 'form-one';
 sheet.rows=[['メール','質問','名前','管理','状態'],['kid@example.test','回答','生徒','{"v":1}','済']];
 sheet.appliedRules=[];sheet.validationClears=[];
 const range=sheet.getRange.bind(sheet);
 sheet.getRange=(...args)=>Object.assign(range(...args),{setDataValidation(rule){sheet.appliedRules.push({column:args[1],rule});return this;},clearDataValidations(){sheet.validationClears.push(args[1]);return this;}});
 c.SpreadsheetApp.newDataValidation=()=>({requireValueInList(values){this.values=plain(values);return this;},setAllowInvalid(){return this;},build(){return this.values;}});
 const record=c.saveManagedRecord_({id:'r1',kind:'form',stage:'registered',formId:'form-one',responseSheetId:sheet.getSheetId(),sheetName:sheet.name,label:'1-1',input:{emailHeader:'メール',nameHeader:'名前',statusHeader:'状態',additionalColumns:[]},baseHeaders:['メール','質問'],baseColumnCount:2});
 const raw={recordIds:[record.id],additionalColumns:[{header:'点数',choices:['1','2','3']},{header:'コメント',choices:[]}]};
 const preview=()=>c.previewResponseColumns(raw,c.getConfigRevision_(c.getConfig_()));
 const apply=()=>{const p=preview();return c.applyResponseColumns(raw,p.configRevision,p.fingerprint);};
 return {...e,sheet,record,raw,preview,apply};
}

test('second step appends evaluation columns, registers fields and preserves answers and system values',()=>{
 const e=env(),before=JSON.stringify(e.sheet.rows);const p=e.preview();
 assert.equal(JSON.stringify(e.sheet.rows),before);
 assert.deepEqual(plain(p.targets[0].added),['点数','コメント']);
 const old=plain(e.c.getConfig_().fields[0]);const result=e.apply();
 assert.equal(result.completed,1);assert.equal(result.errors.length,0);
 assert.deepEqual(e.sheet.rows[0],['メール','質問','名前','点数','コメント','管理','状態']);
 assert.deepEqual(e.sheet.rows[1],['kid@example.test','回答','生徒','','','{"v":1}','済']);
 assert.deepEqual(plain(e.c.getConfig_().fields[0]),old);
 assert.equal(e.c.getConfig_().scoreSourceHeader,'点数');
 assert.deepEqual(plain(e.c.getConfig_().fields.map(f=>f.sourceHeader)),['点数','コメント']);
 assert.deepEqual(e.sheet.appliedRules[0],{column:4,rule:['1','2','3']});
 assert.equal(e.isLocked(),false);
});

test('name-only setup creates free-input columns and preserves existing validation and recorded choices',()=>{
 const e=env();e.apply();const validations=e.sheet.appliedRules.length;e.sheet.validationClears=[];
 e.raw.columnNamesOnly=true;e.raw.additionalColumns=[{header:'点数'},{header:'観点'}];
 const p=e.preview();assert.equal(p.columnNamesOnly,true);assert.equal(e.apply().completed,1);
 assert.equal(e.sheet.appliedRules.length,validations);
 assert.deepEqual(e.sheet.validationClears,[e.sheet.rows[0].indexOf('観点')+1]);
 const stored=e.c.loadManagedRecord_('r1').input.additionalColumns;
 assert.deepEqual(plain(stored.find(c=>c.header==='点数').choices),['1','2','3']);
 assert.deepEqual(plain(stored.find(c=>c.header==='観点').choices),[]);
});

test('name-only mode is validated and included in confirmation fingerprints',()=>{
 const e=env();e.raw.additionalColumns=[{header:'観点'}];const p=e.preview();
 e.raw.columnNamesOnly=true;assert.throws(()=>e.c.applyResponseColumns(e.raw,p.configRevision,p.fingerprint),/変更|再確認/);
 e.raw.additionalColumns=[{header:'観点',choices:['1']}];assert.throws(e.preview,/選択肢/);
 e.raw.columnNamesOnly='true';assert.throws(e.preview,/形式|真偽値/);
});

test('name-only setup resumes after new headers were written and preserves preexisting rules',()=>{
 const e=env();e.apply();e.sheet.validationClears=[];
 e.raw.columnNamesOnly=true;e.raw.additionalColumns=[{header:'点数'},{header:'観点'}];
 const getRange=e.sheet.getRange;e.sheet.getRange=(...args)=>{const r=getRange(...args);if(args[0]===2)r.clearDataValidations=()=>{throw Error('validation write failed');};return r;};
 const result=e.apply();assert.equal(result.completed,0);assert.match(result.errors[0].message,/validation write failed/);
 const pending=e.c.loadManagedRecord_('r1');assert.equal(pending.columnSetup.columnNamesOnly,true);
 e.sheet.getRange=getRange;e.c.resumeResponseColumns(pending.id,pending.revision);
 assert.deepEqual(e.sheet.validationClears,[e.sheet.rows[0].indexOf('観点')+1]);
 assert.deepEqual(plain(e.c.loadManagedRecord_('r1').input.additionalColumns.find(c=>c.header==='点数').choices),['1','2','3']);
});

test('ordinary field saves reject body-header renames and retain existing aliases',()=>{
 const e=env(),revision=e.c.getConfigRevision_(e.c.getConfig_());
 assert.throws(()=>e.c.saveSetupSection('fields',{replyBodyHeader:'別本文'},revision),/本文|変更/);
 const config=e.c.getConfig_();config.replyBodyHeader='旧本文';e.props.set('APP_CONFIG',JSON.stringify(config));
 e.c.saveSetupSection('fields',{replyBodyHeader:'旧本文'},e.c.getConfigRevision_(e.c.getConfig_()));
 assert.equal(e.c.getConfig_().replyBodyHeader,'旧本文');
});

test('reapplication reuses existing columns and does not erase grades or add duplicates',()=>{
 const e=env();e.apply();e.sheet.rows[1][3]='3';e.sheet.rows[1][4]='よい';
 const p=e.preview();assert.deepEqual(plain(p.targets[0].added),[]);
 e.apply();assert.equal(e.sheet.rows[1][3],'3');assert.equal(e.sheet.rows[1][4],'よい');assert.equal(e.sheet.rows[0].length,7);
 e.raw.additionalColumns=[{header:'観点',choices:[]}];e.apply();
 assert.deepEqual(e.sheet.rows[0],['メール','質問','名前','点数','コメント','観点','管理','状態']);
 assert.deepEqual(plain(e.c.loadManagedRecord_('r1').input.additionalColumns.map(c=>c.header)),['点数','コメント','観点']);
});

test('older prepared response tabs receive a missing management column automatically',()=>{
 const e=env();e.sheet.rows.forEach(row=>row.splice(3,1));
 const result=e.apply();assert.equal(result.completed,1);
 assert.deepEqual(e.sheet.rows[0],['メール','質問','名前','点数','コメント','Turret records','状態']);
 assert.equal(e.sheet.rows[1][6],'済');assert.equal(e.sheet.rows[1][1],'回答');
});

test('column setup stays within native bounds without creating automatic table headers',()=>{
 for(const missingManagement of [false,true]){
  const e=env();if(missingManagement)e.sheet.rows.forEach(row=>row.splice(3,1));
  e.sheet.maxColumns=e.sheet.getLastColumn();e.raw.columnNamesOnly=true;
  e.raw.additionalColumns=[{header:'観点'}];
  const lastColumn=e.sheet.getLastColumn.bind(e.sheet),getRange=e.sheet.getRange;let pendingWidth;
  e.sheet.getLastColumn=()=>pendingWidth===undefined?lastColumn():pendingWidth;
  e.sheet.getRange=(...args)=>{const r=getRange(...args),write=r.setValues;r.setValues=values=>{if(args.length>2&&args[0]===1&&args[1]>lastColumn())pendingWidth=lastColumn();return write(values);};return r;};
  e.c.SpreadsheetApp.flush=()=>{pendingWidth=undefined;};
  const move=e.sheet.moveColumns.bind(e.sheet);e.sheet.moveColumns=(range,to)=>{if(to>e.sheet.getMaxColumns())throw Error('Those columns are out of bounds.');return move(range,to);};
  const result=e.apply();assert.deepEqual(plain(result.errors),[]);assert.equal(result.completed,1);
  assert.deepEqual(e.sheet.rows[0].slice(-3),['観点',missingManagement?'Turret records':'管理','状態']);
  assert.equal(e.sheet.getMaxColumns(),e.sheet.rows[0].length);
 }
});

test('column setup rejects system and question collisions before writing',()=>{
 for(const header of ['管理','状態','名前','メール','質問','タイムスタンプ','Timestamp']){
  const e=env();e.raw.additionalColumns=[{header,choices:[]}];const before=JSON.stringify(e.sheet.rows);
  assert.throws(e.preview,/列|質問/);assert.equal(JSON.stringify(e.sheet.rows),before);
 }
 for(const columns of [[],null,[{header:'同じ'},{header:'同じ'}],[{header:'評価',choices:{}}]]){
  const e=env();e.raw.additionalColumns=columns;assert.throws(e.preview,/列|選択肢/);
 }
});

test('stale sheet headers or settings stop application before mutation',()=>{
 for(const change of ['headers','config','record']){
  const e=env(),p=e.preview();
  if(change==='headers')e.sheet.rows[0][1]='変わった質問';
  if(change==='config')e.props.set('APP_CONFIG',JSON.stringify({...plain(e.c.getConfig_()),replyBodyHeader:'別本文'}));
  if(change==='record')e.c.saveManagedRecord_(e.c.loadManagedRecord_('r1'));
  const before=JSON.stringify(e.sheet.rows);
  assert.throws(()=>e.c.applyResponseColumns(e.raw,p.configRevision,p.fingerprint),/更新|変更/);
  assert.equal(JSON.stringify(e.sheet.rows),before);
 }
});

test('failed configuration save leaves resumable state and preserves grades on retry',()=>{
 const e=env(),save=e.c.applyConfigDraft_;e.c.applyConfigDraft_=()=>{throw Error('storage failed');};
 const result=e.apply();assert.equal(result.completed,0);assert.match(result.errors[0].message,/storage failed/);
 const r=e.c.loadManagedRecord_('r1');assert.ok(r.columnSetup);
 assert.throws(()=>e.c.assertNoManagedFormUpdate_(),/列/);
 e.sheet.rows[1][3]='2';e.c.applyConfigDraft_=save;
 e.c.resumeResponseColumns(r.id,r.revision);
 assert.equal(e.sheet.rows[1][3],'2');assert.equal(e.sheet.rows[0].length,7);
 assert.equal(e.c.loadManagedRecord_('r1').columnSetup,undefined);
 assert.doesNotThrow(()=>e.c.assertNoManagedFormUpdate_());assert.equal(e.isLocked(),false);
});

test('partial header write resumes without losing cells or duplicating columns',()=>{
 const e=env(),getRange=e.sheet.getRange.bind(e.sheet);let failed=false;
 e.sheet.getRange=(...args)=>{const r=getRange(...args),write=r.setValues;r.setValues=values=>{if(args[0]===1&&args[1]===6&&!failed){failed=true;write([values[0].slice(0,1)]);throw Error('connection lost');}return write(values);};return r;};
 const result=e.apply();assert.equal(result.completed,0);
 const pending=e.c.loadManagedRecord_('r1');e.c.resumeResponseColumns(pending.id,pending.revision);
 assert.deepEqual(e.sheet.rows[0],['メール','質問','名前','点数','コメント','管理','状態']);
 assert.deepEqual(e.sheet.rows[1],['kid@example.test','回答','生徒','','','{"v":1}','済']);
});

test('unprepared, updating, copied or internal records cannot be targeted',()=>{
 for(const change of ['pending','update','copied','internal','missing']){
  const e=env(),r=e.c.loadManagedRecord_('r1');
  if(change==='pending')r.stage='linked';
  if(change==='update')r.formUpdate={};
  if(change==='copied')r.ownerScriptId='other';
  if(change==='internal')r.kind='batch';
  if(change==='missing')r.responseSheetId=-1;
  if(change==='copied'){e.c.ScriptApp.getScriptId=()=> 'other-script';}else e.c.saveManagedRecord_(r);
  assert.throws(e.preview);assert.equal(e.sheet.rows[0].length,5);
 }
});

test('normal settings save cannot rename the system status column and legacy names remain usable',()=>{
 const e=env(),revision=e.c.getConfigRevision_(e.c.getConfig_());
 assert.throws(()=>e.c.saveSetupSection('fields',{formStatusHeader:'新状態'},revision),/送信状態|システム/);
 e.c.saveSetupSection('fields',{formStatusHeader:'状態',scoreSourceHeader:'別評価'},revision);
 assert.equal(e.c.getConfig_().formStatusHeader,'状態');
});

test('batch column setup reports partial success and resumes only the failed target',()=>{
 const e=env(),second=e.ss.insertSheet('回答 1-2');second.rows=[['メール','質問','名前','管理','状態']];second.getFormUrl=()=> 'form-two';
 e.c.FormApp.openByUrl=id=>({getId:()=>id});e.sheet.getFormUrl=()=> 'form-one';
 e.c.saveManagedRecord_({...plain(e.record),id:'r2',formId:'form-two',responseSheetId:second.getSheetId(),sheetName:second.name,label:'1-2'});
 e.raw.recordIds=['r1','r2'];e.raw.additionalColumns=[{header:'コメント',choices:[]}];
 let saves=0;const save=e.c.applyConfigDraft_;e.c.applyConfigDraft_=(...args)=>{if(++saves===2)throw Error('second failed');return save(...args);};
 const result=e.apply();assert.equal(result.completed,1);assert.equal(result.errors[0].id,'r2');
 assert.equal(e.c.loadManagedRecord_('r1').columnSetup,undefined);assert.ok(e.c.loadManagedRecord_('r2').columnSetup);
 e.c.applyConfigDraft_=save;const pending=e.c.loadManagedRecord_('r2');e.c.resumeResponseColumns(pending.id,pending.revision);
 assert.deepEqual(second.rows[0],['メール','質問','名前','コメント','管理','状態']);assert.equal(e.sheet.rows[0].length,6);
});

test('all targets are validated before writing and missing system headers fail safely',()=>{
 const e=env();e.raw.recordIds.push('missing');assert.throws(e.apply);assert.equal(e.sheet.rows[0].length,5);
 e.raw.recordIds=['r1'];e.sheet.rows[0][4]='別状態';assert.throws(e.preview,/列/);assert.equal(e.sheet.rows[0].length,5);
});

test('after interrupted setup external header changes are not silently accepted on resume',()=>{
 const e=env();e.c.applyConfigDraft_=()=>{throw Error('storage failed');};e.apply();
 e.sheet.rows[0][1]='質問の変更';const before=JSON.stringify(e.sheet.rows),r=e.c.loadManagedRecord_('r1');
 assert.throws(()=>e.c.resumeResponseColumns(r.id,r.revision),/変更/);assert.equal(JSON.stringify(e.sheet.rows),before);assert.equal(e.isLocked(),false);
});

function ui(){
 const c=vm.createContext({console,structuredClone});
 const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 vm.runInContext(script.replace(/boot\(\);\s*$/,''),c);
 vm.runInContext("state.forms={classes:[],defaults:{statusHeader:'状態'},records:[{id:'r1',kind:'form',stage:'registered',responseSheetId:1,label:'1-1',sheetName:'回答 1-1'}]};state.data={config:{fields:[],formStatusHeader:'状態',gradeScale:[]}}",c);
 return c;
}

test('form creation and evaluation setup have separate controls and system column names are fixed',()=>{
 const c=ui();const form=vm.runInContext('renderForms()',c);
 assert.doesNotMatch(form,/data-extra-header|data-form-command="add-column"|id="form-statusHeader"/);
 assert.match(form,/管理/);assert.match(form,/状態/);
 assert.match(form,/data-step="fields"/);
 const fields=vm.runInContext('renderFields()',c);
 assert.doesNotMatch(fields,/<(?:input|select)[^>]*id="formStatusHeader"/);
 assert.match(fields,/状態/);
});

test('creation request discards evaluation draft so step one cannot add evaluation columns',async()=>{
 const c=ui();
 vm.runInContext("state.formDraft=defaultFormDraft();state.formDraft.additionalColumns=[{header:'評価',choices:[]}];const calls=[];readCurrent=()=>{};requireSaved=()=>true;task=async f=>f();confirmAction=async()=>false;rpc=async(method,...args)=>{calls.push({method,args});if(method==='getFormConsoleData')return state.forms;return {input:{additionalColumns:[]},targets:[{courseId:'100',className:'1組',title:'1組 振り返り',sheetName:'回答 1組',action:'create'}],configRevision:'r',fingerprint:'p'};}",c);
 await vm.runInContext("formCommand('preview')",c);
 assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(calls.find(c=>c.method==='previewFormSetup').args[0].additionalColumns)",c)),[]);
});


function fieldsSave(e, names, create=[], options={}){
 const c=e.c,config=c.getConfig_();
 const fields=names.map((name,i)=>config.fields.find(f=>f.sourceHeader===name)||{key:'x'+i,sourceHeader:name,type:'text'});
 const payload={fields:{fields,scoreSourceHeader:'点数'}};
 return c.saveSetupSections(payload,c.getConfigRevision_(config),{...options,create,revision:options.revision||c.fetchHeadersFromSources(true).columns.revision});
}
function secondTab(e){
 const sheet=e.ss.insertSheet('回答 1-2');sheet.rows=[['メール','質問','名前','管理','状態']];sheet.getFormUrl=()=> 'form-two';
 e.c.FormApp.openByUrl=id=>({getId:()=>id});
 e.c.saveManagedRecord_({...plain(e.record),id:'r2',formId:'form-two',responseSheetId:sheet.getSheetId(),sheetName:sheet.name,label:'1-2'});
 return sheet;
}
test('列設定の保存で全クラスに作成し、並べ替えても回答・採点値・メモ・設定を保持する',()=>{
 const e=env(),other=secondTab(e);
 const before=JSON.stringify(e.sheet.rows);
 const info=e.c.fetchHeadersFromSources(true);
 assert.equal(info.columns.count,2);assert.equal(JSON.stringify(e.sheet.rows),before);
 const names=['点数','質問','講評'];
 fieldsSave(e,names,['点数','講評']);
 for(const s of [e.sheet,other])assert.deepEqual(s.rows[0],['メール','質問','名前','点数','講評','管理','状態']);
 e.sheet.rows[1][3]=0;e.sheet.rows[1][4]='=A2';e.sheet.getRange(2,5).setNote('残す');e.sheet.getRange(2,5).setDataValidations([['規則']]);
 const saved=fieldsSave(e,['講評','点数','質問']);
 assert.deepEqual(plain(saved.config.fields.map(f=>f.sourceHeader)),['講評','点数','質問']);
 assert.deepEqual(e.sheet.rows[1],['kid@example.test','回答','生徒','=A2',0,'{"v":1}','済']);
 assert.equal(e.sheet.getRange(2,4).getNote(),'残す');assert.equal(e.sheet.getRange(2,4).getDataValidations()[0][0],'規則');
 assert.deepEqual(other.rows[0],e.sheet.rows[0]);
 assert.deepEqual(plain(e.c.loadManagedRecord_('r1').input.additionalColumns.map(c=>c.header)),['講評','点数']);
 fieldsSave(e,['点数','質問']);
 assert.ok(e.sheet.rows[0].includes('講評'));
 assert.equal(e.sheet.rows[1][e.sheet.rows[0].indexOf('講評')],'=A2');
});
test('古いプレビュー、質問の欠落と重複、予約列、未登録の列で全クラス変更前に止まる',()=>{
 const e=env(),other=secondTab(e),before=JSON.stringify(e.sheet.rows);
 const revision=e.c.fetchHeadersFromSources(true).columns.revision;
 for(const bad of ['名前','質問','管理','状態','メール','タイムスタンプ','=1+1']){
  assert.throws(()=>fieldsSave(e,['点数',bad],['点数',bad]));
 }
 assert.throws(()=>fieldsSave(e,['点数','点数'],['点数']));
 assert.throws(()=>fieldsSave(e,['点数','見つからない質問'],['点数']),/見つからない質問/);
 other.rows[0][1]='別の質問';
 assert.throws(()=>fieldsSave(e,['点数'],['点数'],{revision}),/変更|再取得/);
 assert.throws(()=>fieldsSave(e,['点数','質問'],['点数']),/質問/);
 assert.equal(JSON.stringify(e.sheet.rows),before);
 assert.doesNotThrow(()=>e.c.assertNoManagedFormUpdate_());
});
test('2クラス目で中断後に再開し、重複追加なしで設定を確定する',()=>{
 const e=env(),other=secondTab(e);
 other.beforeWrite=()=>{throw Error('中断')};
 assert.throws(()=>fieldsSave(e,['点数','講評'],['点数','講評']),/中断/);
 assert.throws(()=>e.c.assertNoManagedFormUpdate_(),/途中/);
 assert.equal(e.c.getConfig_().fields.length,1);
 const pending=e.c.fetchHeadersFromSources(true).columns.pending;
 assert.ok(pending);
 other.beforeWrite=null;
 const result=e.c.resumeCommonColumns(pending);
 assert.equal(result.config.fields.length,2);
 assert.deepEqual(other.rows[0],e.sheet.rows[0]);
 assert.equal(other.rows[0].filter(h=>h==='講評').length,1);
 assert.doesNotThrow(()=>e.c.assertNoManagedFormUpdate_());
});
test('設定保存失敗でも元の判定列を維持し、ブラウザを閉じても再開できる',()=>{
 const e=env(),save=e.c.saveConfig_;
 e.c.saveConfig_=()=>{throw Error('書き込み失敗')};
 assert.throws(()=>fieldsSave(e,['点数','講評'],['点数','講評']),/失敗/);
 e.c.saveConfig_=save;
 const pending=e.c.fetchHeadersFromSources(true).columns.pending;
 assert.throws(()=>e.c.resumeCommonColumns('stale'),/変更|更新/);
 e.c.resumeCommonColumns(pending);
 assert.equal(e.c.getConfig_().fields.length,2);
});

test('送信履歴の本文と状態を列名で保持し、旧列の削除は変更前に拒否する',()=>{
 const e=env(),c=e.c,send=c.ensureSendSheet_(c.getConfig_());
 send.rows.push(send.rows[0].map(h=>({'点数':0,'返信本文':'送った本文','Posting status':'済'}[h]??'')));
 fieldsSave(e,['講評','点数'],['講評','点数']);
 assert.equal(c.ensureSendSheet_(c.getConfig_()),send);
 for(const [h,value] of [['Posting status','済'],['返信本文','送った本文'],['点数',0],['講評','']])assert.equal(send.rows[1][send.rows[0].indexOf(h)],value);
 const before=plain(send.rows);
 assert.throws(()=>fieldsSave(e,['点数']),/送信履歴/);
 assert.deepEqual(send.rows,before);
 assert.doesNotThrow(()=>c.assertNoManagedFormUpdate_());
});

test('採点設定が列記号だけでも入れ替え後に点数と講評の保存先が逆にならない',()=>{
 const e=env(),c=e.c;
 fieldsSave(e,['点数','講評'],['点数','講評']);
 e.props.set('TURRET_SCORING_CONFIG',JSON.stringify({nameCol:'C',displayCols:['B'],scoreCols:['D'],commentCol:'E'}));
 fieldsSave(e,['講評','点数']);
 const cfg=c.scoringLegacyApiGetConfig_();c.scoringValidateResolvedConfig_(cfg,e.sheet,true);
 assert.equal(cfg.scoreCols[0],'E');assert.equal(cfg.commentCol,'D');
 assert.equal(cfg.displayCols[0],'B');
});

test('新規作成に指定していない質問を勝手に作らず、JSONの得点・講評の出力先だけを候補にする',()=>{
 const e=env(),c=e.c;
 e.props.set('TURRET_SCORING_CONFIG',JSON.stringify({displayHeaders:['旧質問'],scoreHeaders:['点数'],commentHeader:'講評',ruleOutputSlots:[{header:'講評'}]}));
 const result=c.fetchHeadersFromSources(true);
 assert.deepEqual(plain(result.columns.outputs),['点数','講評']);
 assert.throws(()=>fieldsSave(e,['点数'],['点数','登録なし']),/登録|候補/);
 assert.doesNotThrow(()=>c.assertNoManagedFormUpdate_());
});

test('保存失敗を管理画面で案内し、再開前に他の設定で上書きしない',()=>{
 const e=env(),c=e.c,save=c.saveConfig_;
 c.saveConfig_=()=>{throw Error('書き込み失敗')};
 assert.throws(()=>fieldsSave(e,['点数'],['点数']),/失敗/);c.saveConfig_=save;
 const consoleData=c.getAdminConsoleData();
 assert.equal(consoleData.progress.find(s=>s.id==='fields').state,'attention');
 assert.throws(()=>c.saveSetupSection('template',{messageTemplate:'別の本文'},consoleData.revision),/途中/);
 c.resumeCommonColumns(c.fetchHeadersFromSources(true).columns.pending);
 assert.equal(c.getConfig_().fields.length,1);
});
