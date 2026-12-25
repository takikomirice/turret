import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {AdminSheet, plain} from './helpers/admin-environment.mjs';
import {migrationBook, snapshotBook} from './helpers/migration-books.mjs';
import {legacyLanguageFixture} from './helpers/legacy-language.mjs';

// Drive、接続フォーム、保護範囲だけをローカルで代替。複製はIDと接続情報を引き継がない。
function book(kind='ja',withJa=false){
  const e=migrationBook(kind,{withJa,actualAutomation:true}),{ss,c}=e;
  const id=ss.getId(),files=new Map();
  ss.getOwner=()=>({getEmail:()=> 'owner@example.invalid'});
  c.FormApp={openByUrl:()=>({getId:()=> 'form-old',getDestinationId:()=>id})};
  c.SpreadsheetApp.ProtectionType={RANGE:'range',SHEET:'sheet'};
  for(const s of ss.getSheets())s.getProtections=()=>[];
  const data=AdminSheet.prototype.getDataRange;
  function setFormats(s){
    s.getDataRange=()=>{
      const range=data.call(s);
      range.getNumberFormats=()=>range.getValues().map((row,r)=>row.map((_,c)=>s.formats?.[(r+1)+','+(c+1)]?.NumberFormat||'General'));
      return range;
    };
  }
  ss.getSheets().forEach(setFormats);
  c.DriveApp={
    getRootFolder:()=>({}),
    getFileById(key){
      if(key!==id)return files.get(key);
      return {makeCopy(){
        assert.ok(e.isLocked());
        const tabs=ss.getSheets().map(s=>{
          const copy=new AdminSheet(s.name,s.rows);
          copy.notes=structuredClone(s.notes);
          copy.hidden=s.hidden;
          copy.formats=structuredClone(s.formats);
          setFormats(copy);
          return copy;
        });
        e.changeCopy?.(tabs);
        const copyId='copy-'+(++e.copies);
        files.set(copyId,{getId:()=>copyId,getSheets:()=>tabs});
        return files.get(copyId);
      }};
    },
    createFile(name,body){
      assert.ok(e.isLocked());
      e.archive=body;
      const key='archive-'+e.copies;
      files.set(key,{getId:()=>key,getBlob:()=>({getDataAsString:()=>e.archive})});
      return files.get(key);
    }
  };
  c.SpreadsheetApp.openById=key=>key===id?ss:files.get(key);
  e.copies=0;
  e.preview=()=>{
    assert.equal(typeof c.previewBookMigration,'function','移行を事前診断できる');
    return plain(c.previewBookMigration());
  };
  e.apply=(p=e.preview(),confirmed=true)=>c.applyBookMigration(p.spreadsheetId,p.revision,confirmed);
  e.restore=(p=e.preview())=>c.restoreBookMigration(p.spreadsheetId,p.revision);
  return e;
}

for(const kind of ['ja','noLanguage','legacyEvaluation'])test(kind+' タブIDと回答・投稿・数式・メモを保ったまま一度だけ変換する',()=>{
  const e=book(kind,kind==='ja'),{ss,c,answer,props}=e,id=ss.getId(),before=snapshotBook(e);
  const p=e.preview();
  assert.equal(p.phase,'ready');
  assert.equal(p.spreadsheetId,id);
  assert.ok(p.revision);
  assert.ok(p.changes.some(item=>item.to==='Classes'));
  assert.deepEqual(snapshotBook(e),before);
  const result=e.apply(p);
  assert.equal(result.phase,'complete');
  assert.equal(result.backupId,'copy-1');
  assert.equal(props.get('TURRET_SHEET_LANG_'+id),'en');
  assert.equal(c.bookContentLanguage_(ss),'ja');
  assert.equal(c.getConfig_().replyBodyHeader,'Feedback message');
  const old=legacyLanguageFixture('ja'),en=legacyLanguageFixture('en');
  const expected=structuredClone(before);
  for(const sheet of expected.sheets){
    const key=Object.keys(old.names).find(k=>old.names[k]===sheet.name);
    if(!key)continue;
    sheet.name=en.names[key];
    sheet.values[0].splice(0,en.headers[key].length,...en.headers[key]);
    if(key==='send'){sheet.values[0][11]='Feedback message';sheet.values[1][9]='Posted';}
    if(key==='evaluation')sheet.values[1][5]='Prepared';
  }
  const response=expected.sheets.find(s=>s.name==='回答 1');
  response.values[0][5]='Turret records';
  response.values[1][6]='Posted';
  response.formulas[1][1]=response.values[1][1]=response.values[1][1].replaceAll("'生徒一覧'!","'Students'!");
  const after=snapshotBook(e);
  assert.deepEqual(after.sheets,expected.sheets);
  assert.deepEqual([after.posts,after.mail,after.userProps],[[],[],{}]);
  assert.equal(c.readSendRecords_(ss).get(JSON.stringify([id,'回答 1',2])).formStatus,'posted');
  assert.equal(c.scoringResponseKey_({spreadsheetId:id,sheetId:answer.sheetId},2),JSON.stringify([id,answer.sheetId,2]));
  assert.equal(c.getAdminConsoleData().recoveryRequired,false);
  e.beforeWrite=()=>assert.fail('再実行で書き込んだ');
  assert.equal(e.preview().phase,'complete');
  assert.throws(()=>e.apply(p));
  assert.deepEqual(snapshotBook(e),after);
  assert.equal(e.copies,1);
});

test('英語の物理構成は退避も変更も不要',()=>{
  const e=book('en'),before=snapshotBook(e);
  assert.equal(e.preview().phase,'current');
  assert.throws(()=>e.apply());
  assert.deepEqual(snapshotBook(e),before);
  assert.equal(e.copies,0);
});

test('旧設定3タブの編集値を検証して取り込み、復元でID・プロパティを元に戻す',()=>{
  const e=book('legacySettings'),before=snapshotBook(e);
  assert.equal(e.c.getAdminConsoleSnapshot().admin.value.recoveryRequired,true);
  assert.equal(e.preview().phase,'ready');
  assert.deepEqual(snapshotBook(e),before);
  assert.equal(e.apply().phase,'complete');
  assert.equal(e.props.get('APP_CONFIG_STORAGE'),'properties-v1');
  assert.deepEqual(plain(e.c.getConfig_().reminderTo),['new@example.invalid']);
  assert.deepEqual(e.ss.getSheets().map(s=>s.sheetId),[1,2,3]);
  assert.equal(e.c.operationSchema_().language,'en');
  assert.equal(e.restore().phase,'restored');
  assert.deepEqual(snapshotBook(e),before);
});

function changeRecord(e,patch){
  const row=e.tab('system').rows[1];
  row[2]=JSON.stringify({...JSON.parse(row[2]),...patch});
}
for(const [reason,kind,edit] of [
  ['同名の回答','collision'],['未知状態','unknownStatus'],['投稿未確認','pending'],
  ['英語タブ混在','ja',e=>e.tab('errors').setName('Errors')],
  ['旧設定の無効な値','legacySettings',e=>e.sheets.get('設定シート').rows[1][1]='invalid'],
  ['保護範囲','ja',e=>e.answer.getProtections=()=>[{}]],
  ['参照を判定できない式','ja',e=>e.answer.rows[1][3]='=INDIRECT("生徒一覧!B2")'],
  ['接続先の変更','ja',e=>e.c.FormApp.openByUrl=()=>({getId:()=> 'other'})],
  ['別の運用の複製','ja',e=>changeRecord(e,{ownerSpreadsheetId:'other'})],
  ['未完了の列更新','ja',e=>changeRecord(e,{columnSetup:{}})],
  ['予約中','ja',e=>changeRecord(e,{stage:'scheduled'})],
  ['回答IDの不一致','ja',e=>changeRecord(e,{responseSheetId:999})],
  ['対応表の不一致','ja',e=>e.tab('mapping').rows[1][2]='別名'],
  ['宛先の不一致','ja',e=>e.queue.rows[1][4]='other@example.invalid'],
  ['外部回答','ja',e=>e.props.set('APP_CONFIG',JSON.stringify({...JSON.parse(e.props.get('APP_CONFIG')),formSources:[{id:'other_12345678901234567890'}]}))],
  ['処理中の採点','ja',e=>e.answer.rows[1][5]='{"v":1,"save":{"state":"pending"}}'],
  ['日次の再開待ち','ja',e=>e.props.set('TURRET_DAILY_delivery','{}')],
  ['未確認のトリガー','ja',e=>e.triggers.push({getHandlerFunction:()=> 'managedAutomationImport_',getEventType:()=> 'CLOCK'})]
])test(reason+' を検出したら診断と実行で一切変更しない',()=>{
  const e=book(kind);
  edit?.(e);
  const before=snapshotBook(e);
  e.beforeWrite=()=>assert.fail('書き込んだ');
  const p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.ok(p.reason);
  assert.throws(()=>e.apply(p));
  assert.deepEqual(snapshotBook(e),before);
  assert.equal(e.copies,0);
});

test('旧コードの手動退避確認、対象、版、管理者、ロック、自動処理停止を実行時に再確認する',()=>{
  const e=book(),p=e.preview(),before=snapshotBook(e);
  assert.throws(()=>e.apply(p,false));
  assert.throws(()=>e.apply({...p,spreadsheetId:'elsewhere'}));
  assert.throws(()=>e.apply({...p,revision:'old'}));
  assert.throws(()=>e.c.withAppLock_(()=>e.apply(p)));
  e.triggers.push({getHandlerFunction:()=> 'managedFormScheduleTick_',getEventType:()=> 'CLOCK'});
  assert.throws(()=>e.apply(p));
  e.triggers.length=0;
  e.answer.rows[1][2]=1;
  assert.throws(()=>e.apply(p));
  e.answer.rows[1][2]=0;
  e.c.Session.getActiveUser=e.c.Session.getEffectiveUser=()=>({getEmail:()=> 'other@example.invalid'});
  assert.throws(()=>e.apply(p));
  assert.throws(()=>e.preview());
  assert.equal(e.copies,0);
  assert.deepEqual(snapshotBook(e),before);
});

for(const kind of ['book','properties'])test(kind+' の読戻し失敗時は元ブックに触れない',()=>{
  const e=book(),before=snapshotBook(e),p=e.preview();
  if(kind==='book')e.changeCopy=tabs=>tabs.at(-1).rows[1][2]=1;
  else Object.defineProperty(e,'archive',{get:()=> 'broken',set(){}});
  assert.throws(()=>e.apply(p));
  assert.equal(e.copies,1);
  assert.deepEqual(snapshotBook(e),before);
});

function pause(e){
  const p=e.preview();
  e.beforeWrite=({method,sheet})=>{if(method==='setName'&&sheet===e.tab('students'))throw Error('中断');};
  assert.throws(()=>e.apply(p));
  e.beforeWrite=null;
  assert.equal(e.tab('classes').name,'Classes');
  assert.equal(e.preview().phase,'applying');
}

test('中断中は通常操作・予約・日次・自動処理・送信を停止し、本人にだけ退避IDを返す',()=>{
  const e=book(),{c}=e;
  pause(e);
  const before=snapshotBook(e);
  for(const fn of [()=>c.runAdminAction('initialize'),()=>c.sendMessages(),()=>c.prepareSendData(),()=>c.scoringSaveRows({rows:[]}),
    ()=>c.repairFormScheduleTimer(),()=>c.managedFormScheduleTickWork_({triggerUid:'1'}),()=>c.saveSetupSections({})]){
    assert.throws(fn,/MIGRAT/);
  }
  c.Utilities.formatDate=()=> '2026-12-25';
  c.managedAutomationDelivery_({triggerUid:'1'});
  assert.equal(c.getAdminConsoleSnapshot().migrationOnly,true);
  assert.equal(e.preview().backupId,'copy-1');
  c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=> 'other@example.invalid'});
  assert.throws(()=>e.preview());
  assert.deepEqual(snapshotBook(e),before);
});

test('再開・復元は既存の1セルの編集、タブID変更、退避破損を上書きしない',()=>{
  for(const edit of [e=>e.answer.rows[1][2]=99,e=>e.tab('classes').rows[0][1]='編集',e=>e.tab('send').sheetId++,e=>e.archive+='!']){
    const e=book();
    pause(e);
    const p=e.preview();
    edit(e);
    const before=snapshotBook(e);
    assert.equal(e.preview().phase,'blocked');
    assert.throws(()=>e.apply(p));
    assert.throws(()=>e.restore(p));
    assert.deepEqual(snapshotBook(e),before);
  }
});

for(const complete of [false,true])test('途中で届いた回答を保持し元のIDで復元する 完了='+complete,()=>{
  const e=book(),before=snapshotBook(e);
  pause(e);
  const row=['new@example.invalid','','','','','',''];
  e.answer.appendRow(row);
  if(complete)assert.equal(e.apply().phase,'complete');
  assert.equal(e.restore().phase,'restored');
  before.sheets.at(-1).values.push(row);
  before.sheets.at(-1).formulas.push(row.map(()=>''));
  assert.deepEqual(snapshotBook(e),before);
  assert.equal(e.copies,1);
});

for(const direction of ['apply','restore'])test(direction+' の各書込直前に停止しても、読戻し後に残りだけ再開する',()=>{
  function run(stop){
    const e=book(),before=snapshotBook(e);
    if(direction==='restore')e.apply();
    const p=e.preview();
    let n=0;
    e.beforeWrite=()=>{if(++n===stop)throw Error('中断');};
    if(stop){
      assert.throws(()=>e[direction](p));
      e.beforeWrite=null;
      const current=e.preview();
      assert.ok(['applying','restoring','ready','complete'].includes(current.phase),JSON.stringify(current));
      e[direction](current);
    }else e[direction](p);
    const after=snapshotBook(e);
    if(direction==='restore')assert.deepEqual(after,before);
    assert.deepEqual(after.posts,[]);
    assert.equal(after.sheets.length,8);
    return {n,after};
  }
  const {n,after}=run(0);
  assert.ok(n>15);
  for(let i=1;i<=n;i++)assert.deepEqual(run(i).after.sheets,after.sheets,'書込 '+i);
});

test('Sheetsが改名時に名前補完式の参照を自動更新し、引用符を外しても再開・復元できる',()=>{
  const e=book(),s=e.tab('students'),rename=s.setName,before=snapshotBook(e);
  s.setName=next=>{
    rename(next);
    e.answer.rows[1][1]=e.answer.rows[1][1].replaceAll(/'生徒一覧'!|Students!/g,next==='Students'?'Students!':"'生徒一覧'!");
  };
  e.beforeWrite=({sheet,row,column,method})=>{
    if(sheet===e.answer&&row===2&&column===2)assert.fail('自動更新済みの式を書き直した');
    if(sheet===e.tab('mapping')&&method==='setName')throw Error('停止');
  };
  assert.throws(()=>e.apply());
  assert.match(e.answer.rows[1][1],/Students!/);
  e.beforeWrite=({sheet,row,column})=>assert.ok(sheet!==e.answer||row!==2||column!==2);
  assert.equal(e.apply().phase,'complete');
  assert.equal(e.restore().phase,'restored');
  assert.deepEqual(snapshotBook(e),before);
});

test('確定宛名と本文が一致する返却だけを未投稿のまま引き継ぎ、パックなしで新規配付を停止',()=>{
  const e=book('pending'),{c,queue,answer}=e,record=e.tab('system');
  queue.rows[2][9]='未';
  answer.rows[2][6]='送信待ち';
  queue.getRange(3,10).setNote('');
  assert.equal(e.preview().phase,'blocked');
  const sourceKey=JSON.stringify([e.ss.getId(),answer.name,3]),greeting='生徒乙さんへ';
  const fingerprint=c.scoringDigest_([...([0,1,2,4,5,7,8,11].map(i=>String(queue.rows[2][i]))),greeting]);
  record.appendRow(c.managedRecordRow_({kind:'greeting',id:'greeting:'+sourceKey,sourceKey,greeting,fingerprint},e.ss.getId()));
  queue.rows[2][11]='別の本文';
  assert.equal(e.preview().phase,'blocked');
  queue.rows[2][11]='評価：4';
  assert.equal(e.apply().phase,'complete');
  const values=queue.getDataRange().getDisplayValues();
  const h=c.deliveryHeaderMap_('send',values[0],c.operationSchema_());
  const prepared=c.preparedPosts_(c.getManagedRecords_(),values,h,c.getConfig_());
  assert.equal(prepared.get(3).text,c.individualPostText_(greeting,'評価：4'));
  assert.equal(queue.rows[2][9],'Not posted');
  assert.throws(()=>c.distributionLanguage_(e.ss),/CONTENT_PACK/);
  assert.deepEqual(e.posts,[]);
});

test('移行後は旧画面の設定・採点の版を失効し管理メモを残す',()=>{
  const e=book(),{c}=e;
  const config=c.getConfig_(),revision=c.getConfigRevision_(config),grades=c.scoringWriteRevision_(c.scoringLegacyApiGetConfig_());
  const note=e.answer.getRange(1,6).getNote();
  e.apply();
  assert.notEqual(c.getConfigRevision_(config),revision);
  assert.notEqual(c.scoringWriteRevision_(c.scoringLegacyApiGetConfig_()),grades);
  assert.throws(()=>c.saveSetupSections({sources:{reminderTo:[]}},revision));
  assert.equal(e.answer.getRange(1,6).getNote(),note);
});

test('移行前の未送信分とトリガー、復元後に旧版コードを戻す順序を案内する',()=>{
  const {c}=book('ja',true);
  assert.match(c.text_('ja','common.recovery.MIGRATION_PENDING'),/準備済み.*未送信.*旧版/);
  assert.match(c.text_('en','common.recovery.MIGRATION_PENDING'),/prepared.*feedback.*old version/i);
  assert.match(c.text_('en','common.recovery.MIGRATION_STOP'),/every account/i);
  assert.match(c.text_('ja','setting.migration.restoreCheck'),/復元が完了.*コード/);
  assert.match(c.text_('en','setting.migration.restoreCheck'),/After restoration finishes.*code/);
});

test('英語の移行と復旧は管理タブと説明・配付言語の実際の表示名を案内する',()=>{
  const {c}=book('ja',false),text=id=>c.text_('en',id);
  assert.ok(text('common.recovery.MIGRATION_ACTIVE').includes(text('common.manage')));
  for(const key of ['setting.migration.changes','common.recovery.INIT_CHECK'])
    assert.ok(text(key).toLowerCase().includes(text('setting.contentLanguage').toLowerCase()),key);
  const labels=[...['title','restore','backup','confirm','current','restoreCheck','restored','files'].map(k=>'setting.migration.'+k),
    ...['ACTIVE','CHANGED','PROTECTED','SOURCE','BACKUP'].map(k=>'common.recovery.MIGRATION_'+k)];
  for(const key of labels){
    assert.match(text(key),/spreadsheet/i,key);
    assert.doesNotMatch(text(key),/\bbook\b|\bAdministration\b/i,key);
  }
});

for(const lang of ['ja','en'])test(lang+' 管理の事前診断→確認取消→移行→復元で対象と退避先を表示する',async()=>{
  const e=book('ja',lang==='ja'),calls=[],client=vm.createContext({structuredClone,console,
    turretDisplay:{language:lang,text:(key,args)=>e.c.text_(lang,key,args)}});
  const script=readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,'');
  const run=code=>vm.runInContext(code,client);
  run(script);
  Object.assign(client,{render(){},readCurrent(){},requireSaved:()=>true,refresh:async()=>{},status(){},
    confirmAction:async()=>false,rpc:async(name,...args)=>{calls.push(name);return plain(e.c[name](...args));}});
  run('state.data={}');
  assert.equal(typeof client.migrationAction,'function','管理で診断を実行できる');
  await client.migrationAction('preview');
  const preview=client.migrationPanel();
  assert.match(preview,/Classes/);
  assert.match(preview,/source_123/);
  assert.match(preview,lang==='ja'?/旧版/:/old code/i);
  await client.migrationAction('apply');
  assert.deepEqual(calls,['previewBookMigration']);
  client.confirmAction=async()=>true;
  await client.migrationAction('apply');
  assert.match(client.migrationPanel(),/copy-1/);
  await client.migrationAction('restore');
  assert.match(client.migrationPanel(),lang==='ja'?/再読込/:/reload/i);
  assert.equal(e.tab('classes').name,'クラス一覧');
});

test('コピー元の管理記録がある別IDのブックでは自動実行を登録しない',()=>{
  const e=book('en'),{c}=e;
  e.props.set('TURRET_ROSTER_SELECTION','["course-a"]');
  e.ss.getId=()=> 'copy_12345678901234567890';
  let attempts=0;
  c.ScriptApp.newTrigger=()=>{attempts++;throw Error('作成');};
  const before=snapshotBook(e);
  assert.throws(()=>c.configureAutomation(e.schedule,'0',false,c.getConfigRevision_(c.getConfig_())),/OWNER_SCOPE/);
  assert.equal(attempts,0);
  assert.deepEqual(snapshotBook(e),before);
});

test('移行完了後に旧画面から版なしの設定保存や古い採点下書きを受け付けない',()=>{
  const e=book(),{c}=e;
  e.props.set('TURRET_SCORING_CONFIG',JSON.stringify({scoreHeaders:['点数','','','','']}));
  const old=c.scoringWriteRevision_(c.scoringLegacyApiGetConfig_());
  e.apply();
  const before=snapshotBook(e);
  assert.throws(()=>c.saveSettingsFromDialog({reminderTo:['other@example.invalid']}),/MIGRATION_RELOAD/);
  const result=c.scoringSaveRows({target:{spreadsheetId:e.ss.getId(),sheetId:e.answer.sheetId},rows:[{rowNumber:2,configRevision:old}]});
  assert.equal(result.results[0].recoveryCode,'MIGRATION_RELOAD');
  assert.deepEqual(snapshotBook(e),before);
});

test('管理画面を開いても旧版の壊れた設定に解析フラグを書き込まない',()=>{
  const e=book();
  e.props.set('APP_CONFIG','broken');
  const before=snapshotBook(e);
  e.c.getAdminConsoleSnapshot({overview:true,watchPublications:true});
  assert.equal(e.preview().phase,'blocked');
  assert.deepEqual(snapshotBook(e),before);
});

test('中断中は既存の管理URLを再表示でき、運用先を書き換えない',()=>{
  const e=book(),{c}=e,url='https://script.google.com/macros/s/old/exec';
  e.props.set('TURRET_WEB_TARGET',e.ss.getId());
  e.props.set('TURRET_WEB_ENTRY',JSON.stringify({url,scriptId:'local'}));
  pause(e);
  const before=snapshotBook(e);
  let content;
  c.HtmlService={createHtmlOutput:html=>({html,setWidth(){return this;},setHeight(){return this;}})};
  c.SpreadsheetApp.getUi=()=>({showModelessDialog:output=>{content=output.html;}});
  c.connectWebConsole();
  assert.ok(content.includes(url));
  assert.deepEqual(snapshotBook(e),before);
});

for(const [label,change] of [
  ['投稿のコースが異なる',e=>{const row=e.tab('system').rows[2];row[2]=JSON.stringify({...JSON.parse(row[2]),courseId:'other'});}],
  ['採点見出しが不明',e=>e.props.set('TURRET_SCORING_CONFIG',JSON.stringify({scoreHeaders:['別の設問']}))],
  ['送信待ちに対応する送信行がない',e=>e.answer.appendRow(['new@example.invalid','','','','','','送信待ち'])],
  ['対応表と登録クラスが違う',e=>{e.queue.rows.length=1;e.tab('mapping').rows[1][4]='course-b';}],
  ['名前補完式が別のクラスを参照する',e=>e.answer.rows[1][1]=e.answer.rows[1][1].replace('course-a','course-b')],
  ['管理タブと登録済み回答のIDが重複する',e=>changeRecord(e,{responseSheetId:e.tab('classes').sheetId})]
])test(label+' 場合は実行前に保留する',()=>{
  const e=book();change(e);
  const before=snapshotBook(e);
  assert.equal(e.preview().phase,'blocked');
  assert.deepEqual(snapshotBook(e),before);
});

test('旧フォーム管理タブと手入力の返信列を判別し、任意列は改名しない',()=>{
  const e=book();
  e.tab('system').setName('フォーム管理');
  e.queue.rows[0][11]='先生の返信';
  const config=JSON.parse(e.props.get('APP_CONFIG'));
  e.props.set('APP_CONFIG',JSON.stringify({...config,replyBodyHeader:'先生の返信'}));
  const before=snapshotBook(e);
  assert.equal(e.apply().phase,'complete');
  assert.equal(e.queue.rows[0][11],'先生の返信');
  assert.equal(e.c.getManagedRecords_()[1].postId,'post-old');
  e.restore();
  assert.deepEqual(snapshotBook(e),before);
});

test('改名後に名簿式の計算結果が壊れた場合は完了せず元ブックへ復元できる',()=>{
  const e=book(),before=snapshotBook(e),range=e.answer.getRange;
  e.answer.getRange=(...args)=>{
    const r=range(...args);
    const read=r.getDisplayValues;
    r.getDisplayValues=()=>read().map(row=>row.map(v=>v.startsWith('=ARRAYFORMULA')&&e.sheets.has('Students')?'#REF!':v));
    return r;
  };
  assert.throws(()=>e.apply(),/NAME_FORMULA/);
  assert.equal(e.preview().phase,'applying');
  assert.equal(e.props.get('TURRET_SHEET_LANG_'+e.ss.getId()),'ja');
  assert.equal(e.restore().phase,'restored');
  assert.deepEqual(snapshotBook(e),before);
});

test('移行中に管理画面を開き直しても表示設定を書き込まない',()=>{
  const e=book();
  pause(e);
  const before=snapshotBook(e);
  assert.throws(()=>e.c.saveDisplayPreferences({language:'en',theme:'dark'}),/MIGRATION_ACTIVE/);
  assert.deepEqual(snapshotBook(e),before);
});

test('残った管理記録を解析できないブックで自動実行を有効にしない',()=>{
  const e=book('en'),{c}=e;
  e.props.set('TURRET_ROSTER_SELECTION','["course-a"]');
  e.tab('system').rows[1][2]='broken';
  const before=snapshotBook(e);
  assert.throws(()=>c.configureAutomation(e.schedule,'0',false,c.getConfigRevision_(c.getConfig_())),/RECORD_READ/);
  assert.deepEqual(snapshotBook(e),before);
});

test('改名によって送信行の表示上の本文が変わる場合は完了しない',()=>{
  const e=book(),before=snapshotBook(e),range=e.queue.getRange;
  e.queue.getRange=(...args)=>{
    const r=range(...args),read=r.getDisplayValues;
    r.getDisplayValues=()=>read().map(row=>row.map(v=>v==='評価：0'&&e.sheets.has('Feedback posts')?'評価：99':v));
    return r;
  };
  assert.throws(()=>e.apply(),/MIGRATION/);
  assert.equal(e.preview().phase,'applying');
  assert.equal(e.restore().phase,'restored');
  assert.deepEqual(snapshotBook(e),before);
});
