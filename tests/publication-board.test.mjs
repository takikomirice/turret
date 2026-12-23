import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {schedulingEnvironment} from './helpers/scheduling-environment.mjs';
import {mountBoard} from './helpers/publication-host.mjs';

function setup(){
 const e=schedulingEnvironment(),c=vm.createContext({console,structuredClone,Date:e.c.Date});
 vm.runInContext(readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),c);
 const record=e.c.saveManagedRecord_({...e.read(),materialSettingsSaved:false});
 const board=c.publicationModel([record,{...record,id:'other',label:'別クラス'}]);
 return {e,c,board,rows:board.rows};
}
test('undo restores each field across overlapping selections and protects individual edits',()=>{
 const {board,rows}=setup();
 board.apply(rows,{title:'一回目',body:'本文'});
 board.apply(rows,{title:'二回目'});
 board.undo();
 assert.equal(rows[0].title,'一回目');
 board.edit(rows[0],{title:'個別'});
 board.undo();
 assert.equal(rows[0].title,'個別');assert.equal(rows[1].title,'資料');
 assert.equal(rows[0].body,'回答してください');
});

test('only a changed topic sends topicChange; save and post never recreate a published item',()=>{
 const {e,c,board,rows}=setup();
 board.apply(rows,{title:'新タイトル',start:'2026-10-01T11:00'});
 const job=board.job(rows[0],true);
 assert.equal(job.changes.topicChange,undefined);
 assert.equal(job.dates.opensAt,'2026-10-01T02:00:00.000Z');
 const plan=e.c.previewPublicationEdits([job]).results[0];
 const result=e.c.runPublicationEdits([{...job,plan}],true).results[0];
 assert.ok(!result.error,result.error);assert.equal(e.posts.size,1);
 const next=c.publicationModel([result.record]);
 next.edit(next.rows[0],{topic:'追加'});
 const update=next.job(next.rows[0],true);
 assert.equal(update.post,false);assert.equal(update.changes.topicChange,true);
 assert.equal(update.changes.topicName,'追加');
 assert.equal(update.changes.materialTitlePattern,undefined);
});

test('bulk edit excludes published dates and undo cannot change committed rows',()=>{
 const {c,e}=setup(),r=e.read();
 const b=c.publicationModel([r,{...r,id:'later',stage:'scheduled'},{...r,id:'done',stage:'published'},{...r,id:'gone',stage:'deleted'}]);
 b.apply(b.rows,{pub:'2026-10-02T10:00',title:'変更'});
 assert.equal(b.rows[2].pub,'');
 assert.equal(b.job(b.rows[3],true).post,false);
 b.forget(b.rows[1]);b.undo();
 assert.equal(b.rows[0].title,'資料');assert.equal(b.rows[1].title,'変更');assert.equal(b.rows[2].title,'資料');
});

test('save and post buttons use confirmed edits and leave existing posts in place',async()=>{
 const {c,e}=setup();
 c.backend=(name,...args)=>e.c[name](...structuredClone(args));
 c.current=e.read;
 vm.runInContext(`state.forms={records:[current()]};
  task=async work=>work();requireSaved=()=>true;status=()=>{};
  rpc=backend;confirmAction=async()=>false;
  refreshFormsInBackground=async()=>{state.forms.records=[current()]};`,c);
 const view=mountBoard(c);
 view.model.edit(view.model.rows[0],{body:'共通本文',pub:'2026-10-01T10:00'});
 await view.node('next').onclick();
 assert.equal(e.posts.size,0);assert.equal(c.publicationDirty(),true);
 vm.runInContext('confirmAction=async()=>true',c);
 await view.node('save').onclick();
 assert.equal(e.read().input.description,'共通本文');assert.equal(e.posts.size,0);
 const saved=mountBoard(c);saved.node('only').onclick();
 await saved.node('next').onclick();
 assert.equal(e.read().stage,'scheduled');assert.equal(e.posts.size,1);
 const posted=mountBoard(c);posted.model.edit(posted.model.rows[0],{body:'修正済み'});
 await posted.node('save').onclick();
 assert.equal(e.posts.size,1);assert.equal(e.posts.get(e.read().materialId).description,'修正済み');
 assert.equal(c.publicationDirty(),false);
});

test('一括編集と予約の下書きを画面切替後に再開し、確認した要求だけを実行する',async()=>{
 const {c,e}=setup(),requests=[];
 c.current=e.read;
 c.backend=(name,...args)=>{requests.push([name,structuredClone(args)]);return e.c[name](...structuredClone(args));};
 vm.runInContext(`state.forms={records:[current()]};state.panel='setup';state.step='publish';
 task=async work=>work();requireSaved=()=>true;status=()=>{};rpc=backend;confirmAction=async()=>true;
 refreshFormsInBackground=async()=>{state.forms.records=[current()]};`,c);
 const {model}=mountBoard(c),r=model.rows[0];model.edit(r,{title:'個別の題名'});model.apply([r],{body:'一括の本文',pub:'2026-10-01T10:00'});
 const expected=structuredClone(model.job(r,true));
 c.document.querySelectorAll=()=>[];c.document.getElementById=()=>null;
 vm.runInContext("readCurrent();state.panel='maintenance';readCurrent();state.panel='setup';state.step='publish'",c);
 const again=mountBoard(c);assert.deepEqual(structuredClone(again.model.job(again.model.rows[0],true)),expected);
 await again.node('next').onclick();
 assert.deepEqual(requests.map(([method])=>method),['previewPublicationEdits','runPublicationEdits']);
 assert.deepEqual(requests[0][1][0][0],expected);
 const {plan,...submitted}=requests[1][1][0][0];assert.ok(plan);assert.deepEqual(submitted,expected);
 assert.equal(e.read().stage,'scheduled');assert.equal(e.read().input.description,'一括の本文');assert.equal(e.posts.size,1);
});

for(const [stage,caption] of [['draft','予約解除'],['deleted','削除済み']])test('外部で確定した予約状態を投稿ボードの通常表示にする '+stage,()=>{
 const {c,e}=setup();c.current={...e.read(),stage};
 vm.runInContext("state.forms={records:[current]};state.panel='setup';state.step='publish'",c);
 const html=mountBoard(c).node('list').innerHTML;
 assert.match(html,new RegExp(caption));assert.doesNotMatch(html,/要確認/);
});
