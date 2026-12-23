import {mountBoard} from './helpers/publication-host.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function model(){
 const c=vm.createContext({console,structuredClone});vm.runInContext(script.replace(/boot\(\);\s*$/,''),c);
 c.document={getElementById:()=>null,querySelectorAll:()=>[]};
 vm.runInContext(`state.panel='setup';state.step='publish';state.forms={classes:[],defaults:{},records:['a','b'].map(id=>({id,kind:'form',stage:'registered',label:id,revision:id+'1',materialSettingsSaved:true,input:{materialTitlePattern:'{class_label} 資料',description:'元の本文',policy:{domains:[],emails:[]}}}))};
 let calls=[],messages=[],batchSaveError=()=>'';task=async fn=>fn();requireSaved=()=>true;confirmAction=async()=>true;render=()=>{};reloadForms=async()=>{};status=m=>messages.push(m);
 const saveMaterial=(id,changes,common)=>{const r=state.forms.records.find(r=>r.id===id);return {...r,revision:r.id+'2',materialSettingsSaved:true,...(common?{materialSettingsBaseline:copy(changes)}:{}),input:{...r.input,...changes}};};
 rpc=async(method,...args)=>{calls.push([method,...args]);if(method==='previewManagedFormSettings')return {targets:args[0].targets.map(t=>({...t,fingerprint:t.id+'fp'}))};if(method==='runManagedFormSettings')return saveMaterial(args[0],args[1],args[4]);
 if(method==='runManagedMaterialSettingsBatch')return {results:args[0].map(({id})=>{const error=batchSaveError(id);return error?{id,error}:{id,record:saveMaterial(id,args[1],true)};})};
 if(method==='previewManagedFormAction')return {fingerprint:'fp',title:args[0]};const record={...state.forms.records.find(r=>r.id===args[0]),stage:'published'};return args[5]?{record}:record;};`,c);
 return c;
}
test('posting panel renders two-line rows with a separate body editor and live statuses',()=>{
 const c=model(),{root,node,model:b}=mountBoard(c);
 assert.equal(root.theme.id,'app-theme');
 const html=node('list').innerHTML;
 assert.match(root.innerHTML,/設定を保存/);assert.match(root.innerHTML,/クラスに投稿/);assert.match(root.innerHTML,/適用を取り消す/);
 assert.equal(node('batch').hidden,true);assert.equal(node('next').disabled,true);
 assert.match(html,/本文を編集/);assert.match(html,/未投稿/);assert.match(html,/受付前/);
 node('only').onclick();assert.equal(node('batch').hidden,false);assert.match(node('batch').innerHTML,/選択行に適用/);
 assert.equal(b.rows.filter(r=>r.pick).length,2);assert.equal(node('next').disabled,false);
});
test('only registered forms and drafts are selected for a new post',()=>{
 const c=model();
 for(const stage of ['registered','draft','deleted','scheduled','published']){
  vm.runInContext(`state.forms.records[0].stage='${stage}';`,c);
  const {node,model:b}=mountBoard(c);
  node('only').onclick();
  assert.equal(b.rows[0].pick,['registered','draft'].includes(stage));
  assert.equal(b.rows[1].pick,true);
 }
});
test('common text is previewed once and saved to all editable forms',async()=>{
 const c=model();vm.runInContext("state.batchMaterialDraft={materialTitlePattern:'{class_label} 共通',description:''};state.forms.records.push({...copy(state.forms.records[0]),id:'blocked',formUpdate:{}});",c);
 await vm.runInContext("formCommand('apply-batch-material-settings')",c);
 assert.equal(vm.runInContext("calls.filter(c=>c[0]==='previewManagedFormSettings').length",c),1);
 assert.equal(vm.runInContext("calls.find(c=>c[0]==='runManagedMaterialSettingsBatch')[1].length",c),2);
 assert.equal(vm.runInContext("state.forms.records.slice(0,2).every(r=>r.input.description===''&&materialSettingsReady(r))",c),true);
 assert.equal(vm.runInContext('state.forms.records[2].input.description',c),'元の本文');
});
test('partial common save retains failed inputs and retry skips successfully saved forms',async()=>{
 const c=model();vm.runInContext("state.batchMaterialDraft={materialTitlePattern:'共通',description:'新本文'};let fail=true;batchSaveError=id=>id==='b'&&fail?'保存失敗':'';",c);
 await vm.runInContext("formCommand('apply-batch-material-settings')",c);
 assert.equal(vm.runInContext('materialSettingsReady(state.forms.records[0])',c),true);
 assert.equal(vm.runInContext('materialSettingsReady(state.forms.records[1])',c),false);
 assert.equal(vm.runInContext('state.materialDrafts.b.description',c),'新本文');assert.match(vm.runInContext('messages.at(-1)',c),/保存失敗/);
 vm.runInContext('calls=[];fail=false;',c);await vm.runInContext("formCommand('apply-batch-material-settings')",c);
 assert.equal(vm.runInContext("calls.find(c=>c[0]==='runManagedMaterialSettingsBatch')[1].map(t=>t.id).join(',')",c),'b');
});
test('bulk post targets saved unposted forms and retry skips successes',async()=>{
 const c=model();vm.runInContext(`state.forms.records.push({...copy(state.forms.records[0]),id:'scheduled',stage:'scheduled'},{...copy(state.forms.records[0]),id:'deleted',stage:'deleted'},{...copy(state.forms.records[0]),id:'blocked',formUpdate:{}});
 rpc=async(method,targets)=>{calls.push([method,targets]);return {results:targets.map(({id})=>{
  if(method==='previewManagedFormPostingBatch')return {id,preview:{fingerprint:'fp',title:id}};
  if(id==='b')return {id,error:'投稿失敗'};
  return {id,record:{...state.forms.records.find(r=>r.id===id),stage:'published'}};
 })};};`,c);
 await vm.runInContext("formCommand('publish-all')",c);
 assert.equal(vm.runInContext("calls.find(c=>c[0]==='runManagedFormPostingBatch')[1].map(t=>t.id).join(',')",c),'a,b');
 assert.equal(vm.runInContext('state.forms.records[0].stage',c),'published');assert.match(vm.runInContext('messages.at(-1)',c),/投稿失敗/);
 vm.runInContext('calls=[];',c);await vm.runInContext("formCommand('publish-all')",c);
 assert.equal(vm.runInContext("calls.find(c=>c[0]==='runManagedFormPostingBatch')[1].map(t=>t.id).join(',')",c),'b');
});
test('individual execution validates available actions and unsaved text',async()=>{
 const c=model();c.document.getElementById=id=>id==='form-operation-a'?{value:'publish'}:null;
 vm.runInContext("materialSettingsDraft(state.forms.records[0]).description='編集中';",c);
 await vm.runInContext("formCommand('execute-operation','a')",c);assert.equal(vm.runInContext('calls.length',c),0);
 vm.runInContext("delete state.materialDrafts.a;state.forms.records[0].stage='scheduled';",c);
 await vm.runInContext("formCommand('execute-operation','a')",c);assert.equal(vm.runInContext('calls.length',c),0);
 vm.runInContext("state.forms.records[0].stage='registered';",c);
 await vm.runInContext("formCommand('execute-operation','a')",c);assert.equal(vm.runInContext("calls.some(c=>c[0]==='runManagedFormAction')",c),true);
});
test('typing in the bulk row leaves saved individual text alone until applied',()=>{
 const c=model();vm.runInContext("state.forms.records[0].input.description='個別の本文'",c);
 const {model:b,node}=mountBoard(c);node('only').onclick();
 b.batch.body='一括欄で編集中';
 const view=mountBoard(c);
 assert.equal(view.model.rows[0].body,'個別の本文');
 assert.notEqual(view.model.rows[1].body,b.batch.body);
 assert.equal(view.node('next').disabled,true);
});
test('selection, undo and edits survive redraw without applying drafts to other classes',()=>{
 const c=model(),{model:b}=mountBoard(c);b.rows[0].pick=true;
 b.apply(b.rows.slice(0,1),{title:'個別の資料'});
 const redrawn=mountBoard(c);assert.equal(redrawn.model.rows[0].pick,true);
 assert.match(redrawn.node('list').innerHTML,/個別の資料/);
 redrawn.node('undo').onclick();
 assert.equal(redrawn.model.rows[0].title,'{class_label} 資料');
 assert.equal(redrawn.model.rows[1].title,'{class_label} 資料');
});
test('reopening uses each saved class text without applying the common baseline',()=>{
 const c=model();vm.runInContext("state.forms.records[1].input.description='最新クラスの個別本文';",c);
 const {model:b}=mountBoard(c);
 assert.equal(b.rows[1].body,'最新クラスの個別本文');
 assert.equal(b.rows[0].body,'元の本文');
});
test('common text preview batches at most 100 classes per request',async()=>{
 const c=model();vm.runInContext("state.forms.records=Array.from({length:101},(_,i)=>({...copy(state.forms.records[0]),id:'class-'+i,revision:'r1'}));state.batchMaterialDraft={materialTitlePattern:'{class_label} 共通',description:'共通本文'};const normalRpc=rpc;rpc=async(method,...args)=>{if(method==='previewManagedFormSettings'&&args[0].targets.length>100)throw Error('100件上限');return normalRpc(method,...args);};",c);
 await vm.runInContext("formCommand('apply-batch-material-settings')",c);
 assert.equal(vm.runInContext("calls.filter(c=>c[0]==='previewManagedFormSettings').map(c=>c[1].targets.length).join(',')",c),'100,1');
 assert.deepEqual(Array.from(vm.runInContext("calls.filter(c=>c[0]==='runManagedMaterialSettingsBatch').map(c=>c[1].length)",c)),[...Array(10).fill(10),1]);
});
test('a newly prepared form does not replace the persisted common text during initial display',()=>{
 const c=model();vm.runInContext("state.forms.records[0].materialSettingsBaseline={materialTitlePattern:'{class_label} 共通資料',description:'登録済み共通本文'};state.forms.records[1].materialSettingsSaved=false;",c);
 assert.equal(vm.runInContext('batchMaterialSettingsDraft().description',c),'登録済み共通本文');
});
