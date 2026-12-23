import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function client(){
 const storage=new Map(),calls=[],timers=new Map(),delays=[];let timer=0;
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k),get length(){return storage.size;},key:i=>[...storage.keys()][i]};
 const window={__SCORING_TOOL_ENABLE_TEST_HOOKS__:true};
 const c=vm.createContext({window,document:{readyState:'loading',addEventListener(){}},console,localStorage,setTimeout:(fn,delay)=>{delays.push(delay);timers.set(++timer,fn);return timer;},clearTimeout:id=>timers.delete(id),google:{script:{get run(){const run={withSuccessHandler(fn){this.success=fn;return this;},withFailureHandler(fn){this.failure=fn;return this;}};return new Proxy(run,{get:(o,k)=>k in o?o[k]:(payload)=>{calls.push({method:k,payload,success:o.success,failure:o.failure});}});}}}});
 let script=fs.readFileSync('Scoring.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 script=script.replace('window.__scoringToolTestHooks = {',`setStatus=function(message){window.lastStatus=message;};loadInitData=function(){window.reloadCount=(window.reloadCount||0)+1;};
 window.__scoringToolTestHooks = {state,els,saveCurrentRow,flushPendingEdits,getDraftKey,getSpreadsheetId,savePendingEditToLocalStorage,loadPendingEditFromLocalStorage,markDirty,moveRow,`);
 vm.runInContext(script,c);const h=window.__scoringToolTestHooks;
 h.state.config={scoreCols:['D','','','',''],colChecks:[false,false,false,false,false],sheetName:''};
 h.state.operationId='operation';h.state.currentSheet='["book-a",1]';h.state.targets={[h.state.currentSheet]:{spreadsheetId:'book-a',sheetId:1}};
 h.state.rows=[{rowNumber:2,scores:[1,'','','',''],comment:'old'}];h.state.currentIndex=0;h.state.dirty=true;
 h.els.scoreInputs=Array.from({length:5},(_,i)=>({value:i?'':'3',disabled:i>0}));h.els.ruleOutInputs=[{value:'new'},{value:''},{value:''}];
 return {h,window,storage,calls,timers,delays};
}

test('flush includes the last edited row and pending feedback calculation',()=>{
 const e=client();e.h.state.pendingRuleCalculation=()=>{e.h.els.ruleOutInputs[0].value='latest feedback';};
 e.h.flushPendingEdits(false);
 assert.equal(e.calls.length,1);assert.equal(e.calls[0].method,'scoringSaveRows');
 assert.equal(e.calls[0].payload.rows[0].scores[0],'3');assert.equal(e.calls[0].payload.rows[0].comment,'latest feedback');
});

test('a save response cannot clear newer edits or drafts for a different target',()=>{
 const e=client();e.h.flushPendingEdits(false);
 e.h.els.scoreInputs[0].value='4';e.h.saveCurrentRow();
 e.h.state.currentSheet='["book-b",1]';e.h.state.targets[e.h.state.currentSheet]={spreadsheetId:'book-b',sheetId:1};
 e.h.savePendingEditToLocalStorage(e.h.state.currentSheet,2,[5,'','','',''],'book B',[]);
 e.calls[0].success({ok:true,results:[{rowNumber:2,ok:true}]});
 assert.equal(e.storage.size,2);assert.equal(e.h.loadPendingEditFromLocalStorage('["book-a",1]',2).scores[0],'4');
 assert.equal(e.h.loadPendingEditFromLocalStorage('["book-b",1]',2).comment,'book B');assert.equal(e.window.reloadCount||0,0);
});

test('failed save retains drafts and successful rows are removed individually',()=>{
 const e=client();e.h.savePendingEditToLocalStorage(e.h.state.currentSheet,3,[2,'','','',''],'other',[]);
 e.h.flushPendingEdits(false);e.calls[0].success({ok:false,results:[{rowNumber:2,ok:true},{rowNumber:3,ok:false,error:'failed'}]});
 assert.equal(e.h.loadPendingEditFromLocalStorage(e.h.state.currentSheet,2),null);
 assert.ok(e.h.loadPendingEditFromLocalStorage(e.h.state.currentSheet,3));assert.match(e.window.lastStatus,/失敗/);
});

test('the first edit schedules saving even before a local draft exists',()=>{
 const e=client();e.h.markDirty();assert.ok(e.timers.size>0);
});

test('local persistence failure prevents sending an older draft as the latest edit',()=>{
 const e=client();e.h.saveCurrentRow();e.h.els.scoreInputs[0].value='4';e.h.markDirty();
 e.storage.set=()=>{throw Error('quota exceeded');};e.h.flushPendingEdits(false);assert.equal(e.calls.length,0);
});

test('saving a class batches up to 100 rows and preserves failed and newer drafts between batches',()=>{
 const e=client();e.h.state.dirty=false;
 for(let row=2;row<=102;row++)e.h.savePendingEditToLocalStorage(e.h.state.currentSheet,row,[3,'','','',''],'講評',[]);
 e.h.flushPendingEdits(false);assert.equal(e.calls.length,1);assert.equal(e.calls[0].payload.rows.length,100);
 e.h.savePendingEditToLocalStorage(e.h.state.currentSheet,2,[4,'','','',''],'追記',[]);
 e.calls[0].success({results:e.calls[0].payload.rows.map(row=>({rowNumber:row.rowNumber,ok:row.rowNumber!==3}))});
 assert.equal(e.calls.length,2);assert.deepEqual(Array.from(e.calls[1].payload.rows,r=>r.rowNumber),[102]);
 e.calls[1].failure(Error('通信失敗'));
 assert.equal(e.h.state.saving,false);assert.equal(e.h.loadPendingEditFromLocalStorage(e.h.state.currentSheet,2).comment,'追記');
 assert.ok(e.h.loadPendingEditFromLocalStorage(e.h.state.currentSheet,3));assert.ok(e.h.loadPendingEditFromLocalStorage(e.h.state.currentSheet,102));
 assert.equal(e.h.loadPendingEditFromLocalStorage(e.h.state.currentSheet,4),null);assert.match(e.window.lastStatus,/失敗 2件/);
});

test('保存中の追加入力は新しい採点版を引き継ぎ、旧下書きには版を自動補完しない',()=>{
 const {h,calls,storage}=client(),key=h.state.currentSheet;
 Object.assign(h.state.rows[0],{answerRevision:'a',gradeRevision:'g'});
 h.flushPendingEdits(false);assert.equal(calls[0].payload.rows[0].gradeRevision,'g');
 h.els.scoreInputs[0].value='4';h.saveCurrentRow();
 calls[0].success({results:[{rowNumber:2,ok:true,answerRevision:'a',gradeRevision:'g2'}]});
 const draft=h.loadPendingEditFromLocalStorage(key,2);assert.equal(draft.scores[0],'4');assert.equal(draft.gradeRevision,'g2');
 storage.set(h.getDraftKey('',key),JSON.stringify({2:{scores:['1'],revision:'old'}}));
 h.saveCurrentRow();assert.equal(h.loadPendingEditFromLocalStorage(key,2).answerRevision,undefined);
});

test('自動保存だけロック競合を1秒・3秒後に再試行し、失敗理由と下書きを残す',()=>{
 const e=client();e.h.flushPendingEdits(true);
 for(let i=0;i<3;i++){
  e.calls[i].success({ok:false,errorCode:'BUSY',results:[]});
  if(i<2){const [id,fn]=[...e.timers][0]||[];assert.ok(fn);e.timers.delete(id);fn();}
 }
 assert.deepEqual(e.delays.filter(ms=>ms<60000),[1000,3000]);assert.equal(e.calls.length,3);
 assert.equal(e.storage.size,1);assert.match(e.window.lastStatus,/処理中|競合/);
 e.h.flushPendingEdits(false);e.calls[3].success({results:[{rowNumber:2,ok:false,error:'列設定'}]});
 assert.match(e.window.lastStatus,/2行.*列設定/);assert.equal(e.timers.size,0);
});
test('再試行予約は追加入力で失効し、通信失敗は自動再試行しない',()=>{
 const e=client();e.h.flushPendingEdits(true);e.calls[0].success({errorCode:'BUSY'});
 const retry=[...e.timers.values()][0];assert.ok(retry);
 e.h.markDirty();retry();assert.equal(e.calls.length,1);
 e.h.flushPendingEdits(true);e.calls[1].failure(Error('通信失敗'));assert.equal(e.timers.size,0);
});

test('自動保存でも制限違反だけを保留し、同じ下書きの正常行は送る',()=>{
 const e=client();e.h.state.currentRulesResult={scorePolicy:[{mode:'list',values:[1,2,3]}]};
 e.h.els.scoreInputs[0].value='9';e.h.savePendingEditToLocalStorage(e.h.state.currentSheet,3,[2,'','','',''],'ok',[]);
 e.h.flushPendingEdits(true);assert.deepEqual(Array.from(e.calls[0].payload.rows,r=>r.rowNumber),[3]);
 e.calls[0].success({results:[{rowNumber:3,ok:true}]});assert.match(e.window.lastStatus,/2行.*枠1/);
 assert.equal(e.h.loadPendingEditFromLocalStorage(e.h.state.currentSheet,2).scores[0],'9');
});

test('別画面が同じ行に作った新しい回答の版や入力を古い画面は流用しない',()=>{
 const {h,storage,calls}=client(),key=h.getDraftKey('',h.state.currentSheet);
 Object.assign(h.state.rows[0],{answerRevision:'old',gradeRevision:'old-score'});
 storage.set(key,JSON.stringify({2:{revision:'other',answerRevision:'new',gradeRevision:'new-score',scores:['5']}}));
 h.flushPendingEdits(false);
 assert.equal(calls.length,0);assert.equal(JSON.parse(storage.get(key))[2].scores[0],'5');assert.equal(h.state.dirty,true);
});
