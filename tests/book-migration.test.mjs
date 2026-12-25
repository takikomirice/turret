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
  e.setFormats=setFormats;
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

for(const tab of ['answer','classes'])test('中断中の既存データの変更を検出したタブを示す '+tab,()=>{
  const e=book();
  pause(e);
  const sheet=tab==='answer'?e.answer:e.tab(tab);
  sheet.rows[1][tab==='answer'?4:0]='編集';
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.equal(p.reason,'MIGRATION_CHANGED');
  assert.equal(p.location?.sheet,sheet.name);
  assert.deepEqual(snapshotBook(e),before);
});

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

function otherSurvey(e){
  const sheet=e.ss.insertSheet('保護者アンケート');
  sheet.rows=[['Timestamp','ご意見'],['2026-09-01','a']];
  e.setFormats(sheet);
  sheet.getProtections=()=>[];
  sheet.getFormUrl=()=> 'https://docs.google.com/forms/d/form-other/edit';
  const open=e.c.FormApp.openByUrl;
  e.c.FormApp.openByUrl=url=>url===sheet.getFormUrl()?{getId:()=> 'form-other',getDestinationId:()=>e.ss.getId()}:open(url);
  return sheet;
}

for(const other of [true,false])for(const when of ['中断から復元','再開後に復元','完了後に追記して復元']){
  test((other?'未登録フォーム':'メール空欄')+'の新着を残す '+when,()=>{
    const e=book(),sheet=other?otherSurvey(e):e.answer;
    const row=other?['2026-12-25','b']:['','','','','2026-12-25','',''];
    const original=structuredClone(sheet.rows);
    if(when==='完了後に追記して復元')e.apply();
    else pause(e);
    sheet.appendRow(row);
    if(when==='再開後に復元')assert.equal(e.apply().phase,'complete');
    assert.equal(e.restore().phase,'restored');
    assert.deepEqual(sheet.rows,[...original,row]);
    assert.equal(e.copies,1);
  });
}

for(const [label,edit] of [
  ['接続の変更',(_e,s)=>{s.getFormUrl=()=>null;}],
  ['既存回答の編集',(_e,s)=>{s.rows[1][1]='編集';}],
  ['通常タブへの追記',e=>e.tab('classes').appendRow(['B','course-b',2])],
  ['管理列の追記',e=>e.answer.appendRow(['','','','','','記録',''])],
  ['送信状態の追記',e=>e.answer.appendRow(['','','','','','','済'])],
  ['送信状態の数値の追記',e=>e.answer.appendRow(['','','','','','',0])]
])test(label+'は新着回答として扱わない',()=>{
  const e=book(),survey=otherSurvey(e);
  pause(e);
  edit(e,survey);
  const before=snapshotBook(e);
  assert.equal(e.preview().phase,'blocked');
  assert.throws(()=>e.apply());
  assert.throws(()=>e.restore());
  assert.deepEqual(snapshotBook(e),before);
});

for(const [response,send] of [['反映〇',null],['送信エラー','エラー'],['送信エラー',null],['準備〇',''],['準備〇',null],['準備〇','済']]){
  test('v7.1.0 回答の'+response+'は移行を保留する 送信行='+send,()=>{
    const e=book();
    e.answer.rows[1][6]=response;
    if(send!=='済')e.tab('system').rows.pop();
    if(send===null)e.queue.rows.pop();
    else e.queue.rows[1][9]=send;
    const before=snapshotBook(e),p=e.preview();
    assert.equal(p.phase,'blocked');
    assert.equal(p.reason,'MIGRATION_PENDING');
    assert.deepEqual(p.location,{sheet:e.answer.name,row:2});
    assert.throws(()=>e.apply(p));
    assert.equal(e.copies,0);
    assert.deepEqual(snapshotBook(e),before);
  });
}

test('v7.1.0 投稿後は回答と送信行の済、評価データの準備〇、投稿履歴を引き継ぐ',()=>{
  const e=book('legacyEvaluation'),before=snapshotBook(e);
  const statuses=()=>[e.answer.rows[1][6],e.queue.rows[1][9],e.tab('evaluation').rows[1][5]];
  assert.deepEqual(statuses(),['済','済','準備〇']);
  assert.equal(e.apply().phase,'complete');
  assert.deepEqual(statuses(),['Posted','Posted','Prepared']);
  assert.equal(e.c.getManagedRecords_()[1].postId,'post-old');
  assert.equal(e.restore().phase,'restored');
  assert.deepEqual(snapshotBook(e),before);
});

for(const [label,reason,key,row,change] of [
  ['旧版の未送信','MIGRATION_PENDING','send',3,e=>{
    e.answer.appendRow(['s3@example.invalid','生徒丙',5,'','2026-10-01','','送信待ち']);
    e.queue.appendRow([e.ss.getId(),'回答 1',3,3,'s3@example.invalid','生徒丙','A','course-a','student-3','未',5,'評価：5']);
  }],
  ['投稿エラー','MIGRATION_PENDING','send',2,e=>{e.queue.rows[1][9]='エラー';}],
  ['削除した回答タブの登録','TAB_ID','system',4,e=>{
    const sheet=e.tab('system'),r={...JSON.parse(sheet.rows[1][2]),id:'form:past',formId:'form-past',sheetName:'回答 0',responseSheetId:9999};
    sheet.appendRow([r.kind,r.id,JSON.stringify(r)]);
  }],
  ['投稿済みの過去行','MIGRATION_SOURCE','send',2,e=>{e.queue.rows[1][1]='回答 0';}],
  ['過去の対応表','MIGRATION_SOURCE','mapping',2,e=>{e.tab('mapping').rows[1][2]='回答 0';}],
  ['過去の宛名記録','MIGRATION_SOURCE','system',4,e=>{
    const sourceKey=JSON.stringify([e.ss.getId(),'回答 0',2]);
    e.tab('system').appendRow(e.c.managedRecordRow_({kind:'greeting',id:'greeting:'+sourceKey,sourceKey},e.ss.getId()));
  }],
  ['過去の投稿記録','MIGRATION_SOURCE','system',3,e=>{
    const row=e.tab('system').rows[2];
    row[2]=JSON.stringify({...JSON.parse(row[2]),sourceKey:JSON.stringify([e.ss.getId(),'回答 0',2])});
  }]
])test(label+'は移行せず該当タブと行番号だけを案内する',()=>{
  const e=book();
  change(e);
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.equal(p.reason,reason);
  assert.deepEqual(p.location,{sheet:e.tab(key).name,row});
  assert.doesNotMatch(JSON.stringify(p),/@example|生徒甲|生徒丙/);
  assert.throws(()=>e.apply(p));
  assert.deepEqual(snapshotBook(e),before);
  assert.equal(e.copies,0);
});

for(const [label,change] of [
  ['採点後',e=>{e.answer.rows[1][2]=3;}],
  ['自動実行の再開後',e=>e.triggers.push({getHandlerFunction:()=> 'managedAutomationImport_'})],
  ['別ブックへの接続後',e=>e.props.set('TURRET_WEB_TARGET','different')],
  ['退避内容が不一致の時',e=>{e.archive+='!';}]
])test(label+'は移行済みとして扱い復元は許可しない',()=>{
  const e=book(),done=e.apply();
  change(e);
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'complete');
  assert.equal(p.canRestore,false);
  assert.equal(p.reason,undefined);
  assert.equal(p.archiveId,done.archiveId);
  assert.throws(()=>e.restore(done));
  assert.deepEqual(snapshotBook(e),before);
});

test('完了後にメニューから同一の接続先を保存しても復元できる',()=>{
  const e=book(),{c}=e;
  e.apply();
  c.HtmlService={createHtmlOutput:()=>({setWidth(){return this;},setHeight(){return this;}})};
  c.SpreadsheetApp.getUi=()=>({showModelessDialog(){},alert(){}});
  c.connectWebConsole();
  for(const key of ['TURRET_WEB_TARGET','TURRET_BOUND_TEMPLATE'])assert.equal(e.props.get(key),e.ss.getId());
  assert.equal(e.restore().phase,'restored');
});

for(const [label,action] of [
  ['予約タイマー修復',c=>c.repairFormScheduleTimer()],
  ['採点設定の保存',c=>c.scoringSetConfig({})],
  ['採点ラベルの保存',c=>c.scoringSetSlotLabels([])],
  ['採点設定の取込',c=>c.scoringImportConfig(c.scoringGetConfig())],
  ['採点設定の復元',c=>c.scoringRestoreLatestConfigBackup()]
])test('未移行の旧ブックでは'+label+'を書込前に止める',()=>{
  const config=book('en').c.scoringSetConfig({startRow:3,scoreCols:['D','','','','']});
  for(const kind of ['ja','noLanguage']){
    const e=book(kind),{c}=e;
    e.props.set('TURRET_SCORING_CONFIG',JSON.stringify(config));
    e.props.set('TURRET_SCORING_CONFIG_BACKUP',JSON.stringify({...config,startRow:4}));
    const before=snapshotBook(e);
    let attempts=0;
    c.ScriptApp.newTrigger=()=>{attempts++;throw Error('作成');};
    assert.throws(()=>action(c),err=>err.sheetConflict===true);
    assert.equal(attempts,0);
    assert.deepEqual(snapshotBook(e),before);
  }
});

for(const busy of [false,true])for(const kind of ['import','delivery','reminder'])test('未移行の旧ブックで日次処理は書き込まずに失敗する '+kind+' 競合='+busy,()=>{
  for(const version of ['ja','noLanguage']){
    const e=book(version),{c}=e;
    c.Utilities.formatDate=()=> '2026-12-25';
    e.userProps.set('APP_AUTOMATION_OWNER','owner');
    e.props.set('APP_AUTOMATION_STATE',JSON.stringify({...c.readAutomationRecord_(),owner:'owner',enabled:true,active:[{kind,id:'1'}]}));
    if(busy)c.LockService.getScriptLock=()=>({tryLock:()=>false});
    let attempts=0;
    e.beforeWrite=c.ScriptApp.newTrigger=c.ScriptApp.deleteTrigger=()=>{attempts++;throw Error('書込');};
    const before=snapshotBook(e);
    c.runManagedAutomation_(kind,{triggerUid:'wrong'});
    assert.throws(()=>c.runManagedAutomation_(kind,{triggerUid:'1'}),{code:'DAILY_CHECK'});
    assert.equal(attempts,0);
    assert.deepEqual(snapshotBook(e),before);
  }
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

for(const lang of ['ja','en'])test(lang+' 導入手順に実際の操作名と元回答を確認できない場合の対応を記載する',()=>{
  const {c}=book('ja',true);
  const doc=readFileSync(lang==='ja'?'docs/setup.md':'docs/en/setup.md','utf8');
  for(const key of ['title','files','restore'])assert.ok(doc.includes(c.text_(lang,'setting.migration.'+key)),key);
  assert.match(doc,lang==='ja'?/タブ名と行番号.*元回答/:/tab name and row number.*original response/i);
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
  e.queue.rows[1][1]='回答 0';
  await client.migrationAction('preview');
  const blocked=client.migrationPanel();
  assert.ok(blocked.includes(e.queue.name));
  assert.ok(blocked.includes(e.c.text_(lang,'setting.rowSuffix',{row:2})));
  assert.doesNotMatch(blocked,/data-migration="apply"/);
  run("state.migration.location={sheet:'Changed tab'}");
  const changed=client.migrationPanel();
  assert.match(changed,/Changed tab/);assert.doesNotMatch(changed,/Changed tab \/|undefined/);
  e.queue.rows[1][1]='回答 1';
  e.apply();
  e.triggers.push({});
  await client.migrationAction('preview');
  const done=client.migrationPanel();
  assert.match(done,lang==='ja'?/移行済み/:/migration (is )?complete/i);
  assert.doesNotMatch(done,/role="alert"|data-migration="(apply|restore)"|停止|automation remains off/i);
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
  const preview=e.preview();
  assert.equal(preview.phase,'blocked');
  assert.equal(preview.reason,'CONFIG_READ');
  assert.equal(preview.location,undefined);
  assert.deepEqual(snapshotBook(e),before);
});

test('未移行なら旧設定の解析に失敗しても、通常操作で解析フラグを書き込まない',()=>{
  for(const kind of ['ja','noLanguage']){
    const e=book(kind);
    e.props.set('APP_CONFIG','broken');
    const before=snapshotBook(e);
    assert.throws(()=>e.c.getSettingsDialogData(),err=>err.sheetConflict===true);
    assert.deepEqual(snapshotBook(e),before);
  }
});

test('中断中の管理画面の読込で公開URLを書き換えない',()=>{
  const e=book(),{c}=e;
  pause(e);
  const before=snapshotBook(e);
  c.ScriptApp.getService=()=>({getUrl:()=> 'https://script.google.com/macros/s/current/exec'});
  const html={getContent:()=>'<script></script>',setContent(){return this;},setTitle(){return this;},addMetaTag(){return this;}};
  c.HtmlService={createHtmlOutputFromFile:()=>html};
  assert.equal(c.doGet(),html);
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
  ['採点列の重複',e=>e.props.set('TURRET_SCORING_CONFIG',JSON.stringify({scoreCols:['C','C']}))],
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

for(const multiple of [false,true])test('対象ごとに異なる採点見出しは移行後の採点保存で照合する 複数フォーム='+multiple,()=>{
  const e=book(),{c}=e,tab=multiple?otherSurvey(e):e.answer;
  if(multiple){
    tab.setName('回答 2');
    tab.rows=[['メール','名前','別の設問','状態'],['s2@example.invalid','生徒乙','回答','']];
    const form={...JSON.parse(e.tab('system').rows[1][2]),id:'form:other',formId:'form-other',
      sheetName:tab.name,responseSheetId:tab.getSheetId(),nameFormulaVersion:0};
    e.tab('system').appendRow([form.kind,form.id,JSON.stringify(form)]);
  }
  const saved=JSON.stringify({displayHeaders:['先生の計算'],scoreHeaders:[multiple?'点数':'削除済みの設問']});
  e.props.set('TURRET_SCORING_CONFIG',saved);
  const before=snapshotBook(e),note=e.answer.getRange(1,6).getNote();
  const p=e.preview();
  assert.equal(p.phase,'ready',p.reason);
  assert.equal(e.apply(p).phase,'complete');
  assert.equal(e.props.get('TURRET_SCORING_CONFIG'),saved);
  assert.equal(e.answer.getRange(1,6).getNote(),note);
  const target={spreadsheetId:e.ss.getId(),sheetId:tab.getSheetId()},after=snapshotBook(e);
  assert.throws(()=>c.scoringSaveRows({target,rows:[{rowNumber:2,scores:[5,'','','','']}]}),/SCORE_HEADER/);
  assert.deepEqual(snapshotBook(e),after);
  e.restore();
  assert.deepEqual(snapshotBook(e),before);
});

for(const [label,change,reason] of [
  ['必須のメール列がない',e=>{e.answer.rows[0][0]='別の列';},'MIGRATION_LAYOUT'],
  ['状態列が重複する',e=>{e.answer.rows[0][3]='状態';},'MIGRATION_LAYOUT'],
  ['管理列が重複する',e=>{e.answer.rows[0][3]='管理';},'META_COLUMNS'],
  ['管理列メモが破損した',e=>e.answer.getRange(1,6).setNote('broken'),'META_NOTE'],
  ['管理列メモがない',e=>e.answer.getRange(1,6).setNote(''),'META_NOTE']
])test('非共通の採点設定でも'+label+'場合は回答タブを明示して停止する',()=>{
  const e=book();
  e.props.set('TURRET_SCORING_CONFIG',JSON.stringify({displayHeaders:['別フォーム専用']}));
  change(e);
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.equal(p.reason,reason);
  assert.deepEqual(p.location,{sheet:e.answer.name,row:1});
  assert.deepEqual(snapshotBook(e),before);
});

for(const count of [6,7])test('旧生徒一覧'+count+'列では見出し位置を案内し、行を自動で補わない',()=>{
  const e=book(),tab=e.tab('students');
  for(const row of tab.rows){
    row.pop();
    if(count===6)row.splice(2,1);
  }
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.equal(p.reason,'MIGRATION_LAYOUT');
  assert.deepEqual(p.location,{sheet:tab.name,row:1});
  assert.throws(()=>e.apply(p));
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
  for(const key of ['APP_CONFIG','APP_CONFIG_BACKUP'])assert.equal('sendHeader' in JSON.parse(e.props.get(key)).fields[0],false);
  assert.equal(e.c.getManagedRecords_()[1].postId,'post-old');
  e.restore();
  assert.deepEqual(snapshotBook(e),before);
});

// v7.1.0 の保存値と見出しを現行の列生成処理から独立させる。
function aliasBook(){
  const e=book('legacyEvaluation'),config=JSON.parse(e.props.get('APP_CONFIG'));
  config.fields[0].sendHeader='返却の点数';
  config.fields[0].evalHeader='保存した点数';
  config.replyBodyHeader='先生の返信';
  config.messageTemplate='返却の点数：＜score＞ / 保存した点数：{score}';
  e.props.set('APP_CONFIG',JSON.stringify(config));
  e.queue.rows[0].splice(10,2,'返却の点数','先生の返信');
  e.queue.rows[1][11]='返却の点数：0 / 保存した点数：0';
  e.queue.getRange(2,11).setNote('返却の点数');
  e.tab('evaluation').rows[0][6]='保存した点数';
  return e;
}

for(const resume of [true,false])test('v7.1.0 の送信別名を変換した直後に中断し、'+(resume?'再開して':'途中から')+'復元する',()=>{
  const e=aliasBook(),before=snapshotBook(e),p=e.preview(),legacy=JSON.parse(e.props.get('APP_CONFIG'));
  assert.equal(p.phase,'ready',p.reason);
  assert.deepEqual(snapshotBook(e),before);
  e.beforeWrite=({sheet,row})=>{if(sheet===e.queue&&row===2)throw Error('送信行の処理前に中断');};
  assert.throws(()=>e.apply(p));
  e.beforeWrite=null;
  assert.equal(e.preview().phase,'applying');
  assert.deepEqual(e.queue.rows[0].slice(10),['点数','先生の返信']);
  if(resume){
    assert.equal(e.apply().phase,'complete');
    const config=e.c.getConfig_();
    assert.equal(config.messageTemplate,legacy.messageTemplate);
    assert.equal(config.fields[0].key,'score');
    assert.equal(config.fields[0].sendHeader,undefined);
    assert.equal(config.fields[0].evalHeader,'保存した点数');
    assert.deepEqual(e.queue.rows[0],plain(e.c.getConfiguredSendHeaders_(config)));
    assert.deepEqual(e.tab('evaluation').rows[0],plain(e.c.getConfiguredEvalHeaders_(config)));
    assert.deepEqual(e.queue.rows[1].slice(9),['Posted',0,'返却の点数：0 / 保存した点数：0']);
    assert.equal(e.queue.getRange(2,11).getNote(),'返却の点数');
    assert.deepEqual(e.tab('evaluation').rows[1].slice(5),['Prepared',0]);
    assert.equal(e.c.getManagedRecords_()[1].postId,'post-old');
    assert.ok(e.c.readLegacyEvaluation_(config).keys.has(JSON.stringify([e.ss.getId(),'回答 1',2])));
    assert.equal(e.preview().phase,'complete');
  }
  assert.equal(e.restore().phase,'restored');
  assert.deepEqual(snapshotBook(e),before);
  assert.equal(e.copies,1);
});

for(const explicit of [true,false])test('v7.1.0 既定の送信・評価列を照合する fields保存あり='+explicit,()=>{
  const e=book('legacyEvaluation'),config=JSON.parse(e.props.get('APP_CONFIG'));
  const source=['授業の日付を入力してください。','改行除去','評価','評価理由','改善点'];
  const aliases=['授業日付','提出内容','評価','評価理由','改善点'];
  if(explicit)config.fields=['lesson_date','submission','score','reason','advice'].map((key,i)=>({
    key,sourceHeader:source[i],sendHeader:aliases[i],evalHeader:aliases[i],type:['date','text','score_grade','text','text'][i]
  }));
  else delete config.fields;
  config.scoreSourceHeader='評価';
  config.messageTemplate='＜lesson_date＞ ＜submission＞ ＜score＞ ＜reason＞ ＜advice＞';
  e.props.set('APP_CONFIG',JSON.stringify(config));
  const values=['2026-09-29','提出内容',0,'理由','改善点'];
  for(const [sheet,at] of [[e.queue,10],[e.tab('evaluation'),6]]){
    sheet.rows[0].splice(at,1,...aliases);
    sheet.rows[1].splice(at,1,...values);
  }
  const before=snapshotBook(e);
  assert.equal(e.apply().phase,'complete');
  assert.deepEqual(e.queue.rows[0].slice(10),[...source,'Feedback message']);
  assert.deepEqual(e.tab('evaluation').rows[0].slice(6),aliases);
  assert.deepEqual(e.queue.rows[1].slice(10,-1),values);
  assert.deepEqual(e.tab('evaluation').rows[1].slice(6),values);
  assert.equal(e.c.getConfig_().messageTemplate,config.messageTemplate);
  assert.equal(e.c.buildTemplateLabelMap_(e.c.getConfig_(),'ja').submission,'提出内容');
  e.restore();
  assert.deepEqual(snapshotBook(e),before);
});

test('別名で避けていた英語の固定列との衝突は送信シートの見出しを案内する',()=>{
  const e=aliasBook(),config=JSON.parse(e.props.get('APP_CONFIG'));
  config.fields[0].sourceHeader='Name';
  config.scoreSourceHeader='Name';
  e.answer.rows[0][2]='Name';
  e.props.set('APP_CONFIG',JSON.stringify(config));
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.equal(p.reason,'RETURN_HEADER');
  assert.deepEqual(p.location,{sheet:e.queue.name,row:1});
  assert.throws(()=>e.apply(p));
  assert.deepEqual(snapshotBook(e),before);
});

for(const [label,change] of [
  ['別名指定を無視した送信列',e=>{e.queue.rows[0][10]='点数';}],
  ['送信列が未知',e=>{e.queue.rows[0][10]='未知';}],
  ['未処理の評価列が未知',e=>{const rows=e.tab('evaluation').rows;rows[0][6]='未知';rows[1][5]='';}],
  ['送信別名が旧固定列と重複',(e,c)=>{c.fields[0].sendHeader='名前';e.queue.rows[0].splice(10,1);e.queue.rows[1].splice(10,1);}],
  ['評価別名が旧固定列と重複',(e,c)=>{c.fields[0].evalHeader='名前';e.tab('evaluation').rows.forEach(row=>row.pop());}],
  ['評価別名が新固定列と衝突',(e,c)=>{c.fields[0].evalHeader=e.tab('evaluation').rows[0][6]='Processing status';}],
  ['新送信列が新固定列と衝突',(e,c)=>{c.fields[0].sourceHeader='Posting status';}],
  ['新送信列が数式になる',(e,c)=>{c.fields[0].sourceHeader='=1+2';}],
  ['旧送信別名が重複',(e,c)=>{c.fields.push({key:'other',sourceHeader:'別の項目',sendHeader:'返却の点数'});e.tab('evaluation').rows[0].push('別の項目');}],
  ['旧評価別名が重複',(e,c)=>{c.fields.push({key:'other',sourceHeader:'別の項目',evalHeader:'保存した点数'});e.queue.rows[0].splice(11,0,'別の項目');}]
])test('v7.1.0 の'+label+'なら退避前に停止する',()=>{
  const e=aliasBook(),config=JSON.parse(e.props.get('APP_CONFIG'));
  change(e,config);
  e.props.set('APP_CONFIG',JSON.stringify(config));
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.throws(()=>e.apply(p));
  assert.equal(e.copies,0);
  assert.deepEqual(snapshotBook(e),before);
});

// v7.1.0 で準備後に設定を変更。既存の見出しは旧版が次に送信を準備するまで残る。
function historicalBook(emptyGrades=false,emptySend=false){
  const e=book('legacyEvaluation',true),grades=e.tab('evaluation');
  grades.rows[0].splice(6,1,'旧評価','当時のコメント','計算欄');
  if(emptyGrades)grades.rows.length=1;
  else grades.rows[1].splice(6,1,0,'原文と＜score＞','=G2+1');
  grades.getRange(1,8).setNote('引継ぎ用');
  grades.getRange(1,7).setNumberFormat('@');
  if(emptySend){
    e.queue.rows.length=1;
    e.queue.rows[0].splice(10,2,'当時の点数','補足','当時の返信');
    e.queue.getRange(1,11).setNote('独自の説明');
    e.queue.getRange(1,12).setNumberFormat('@');
  }
  return e;
}

function addHistoricalGrade(e,status){
  e.answer.appendRow(['s2@example.invalid','生徒乙',3,'','2026-12-25','','']);
  e.tab('evaluation').appendRow([e.ss.getId(),e.answer.name,3,'s2@example.invalid','生徒乙',status,3,'旧コメント','=G3+1']);
}

for(const emptyGrades of [true,false])for(const emptySend of [true,false]){
  test('設定変更後の独自列を保持して中断・再開・復元する 評価クリア='+emptyGrades+' 送信クリア='+emptySend,()=>{
    const e=historicalBook(emptyGrades,emptySend),grades=e.tab('evaluation');
    if(!emptyGrades)addHistoricalGrade(e,'準備〇');
    const before=snapshotBook(e);
    const p=e.preview();
    assert.equal(p.phase,'ready',p.reason);
    assert.deepEqual(snapshotBook(e),before);
    const stop=({key})=>{if(key==='APP_CONFIG_BACKUP')throw Error('設定更新前に中断');};
    e.beforeWrite=stop;
    assert.throws(()=>e.apply(p));
    e.beforeWrite=null;
    assert.equal(e.preview().phase,'applying');
    assert.equal(e.apply().phase,'complete');
    assert.deepEqual(grades.rows[0].slice(6),['旧評価','当時のコメント','計算欄']);
    assert.equal(grades.getRange(1,8).getNote(),'引継ぎ用');
    assert.equal(grades.getRange(1,7).getNumberFormat(),'@');
    if(!emptyGrades)assert.deepEqual(grades.rows.slice(1).map(row=>row.slice(5)),[
      ['Prepared',0,'原文と＜score＞','=G2+1'],['Prepared',3,'旧コメント','=G3+1']
    ]);
    if(emptySend){
      assert.deepEqual(e.queue.rows[0].slice(10),['当時の点数','補足','当時の返信']);
      assert.equal(e.queue.getRange(1,11).getNote(),'独自の説明');
      assert.equal(e.queue.getRange(1,12).getNumberFormat(),'@');
    }
    assert.equal(e.preview().phase,'complete');
    e.beforeWrite=stop;
    assert.throws(()=>e.restore());
    e.beforeWrite=null;
    assert.equal(e.preview().phase,'restoring');
    assert.equal(e.restore().phase,'restored');
    assert.deepEqual(snapshotBook(e),before);
    assert.equal(e.copies,1);
  });
}

test('独自列を残したまま移行が中断した場合、そのまま復元できる',()=>{
  const e=historicalBook(false,true),before=snapshotBook(e);
  e.beforeWrite=({key})=>{if(key==='APP_CONFIG')throw Error('設定保存の途中で中断');};
  assert.throws(()=>e.apply());
  e.beforeWrite=null;
  assert.equal(e.preview().phase,'applying');
  assert.equal(e.restore().phase,'restored');
  assert.deepEqual(snapshotBook(e),before);
});

for(const width of [10,12,13])test('送信シートの旧見出し'+width+'列は再準備時に更新し、処理済みの回答を再生成しない',()=>{
  const e=historicalBook(false,true),{c,queue}=e,grades=e.tab('evaluation');
  queue.rows[0].length=width;
  // 投稿記録や回答の状態がなくても、評価データの元回答キーを引き継ぐ。
  e.tab('system').rows.pop();
  e.answer.rows[1][6]='';
  const config=JSON.parse(e.props.get('APP_CONFIG'));
  config.fields[0].type='text';
  e.props.set('APP_CONFIG',JSON.stringify(config));
  assert.equal(e.apply().phase,'complete');
  assert.equal(queue.getLastColumn(),width);
  const history=structuredClone(grades.rows),id=e.ss.getId();
  assert.ok(c.readLegacyEvaluation_(c.getConfig_()).keys.has(JSON.stringify([id,e.answer.name,2])));
  e.tab('students').appendRow([2,'s2@example.invalid',2,'生徒乙','A','course-a','student-2','']);
  e.answer.appendRow(['s2@example.invalid','生徒乙',5,'','2026-12-25','','']);
  c.prepareSendData();
  c.prepareSendData();
  assert.deepEqual(queue.rows[0],plain(c.getConfiguredSendHeaders_(c.getConfig_())));
  assert.equal(queue.rows.length,2);
  assert.deepEqual(queue.rows[1].slice(0,3),[id,e.answer.name,3]);
  assert.equal(queue.rows[1][11],'評価：5');
  assert.equal(queue.getRange(1,11).getNote(),'独自の説明');
  assert.equal(queue.getRange(1,12).getNumberFormat(),'@');
  assert.deepEqual(grades.rows,history);
  assert.deepEqual(e.posts,[]);
});

for(const [label,change] of [
  ['未処理が混在',e=>addHistoricalGrade(e,'')],
  ['準備失敗が混在',e=>addHistoricalGrade(e,'準備×')],
  ['状態が未知',e=>addHistoricalGrade(e,'独自状態')],
  ['元ブックIDが異なる',e=>{e.tab('evaluation').rows[1][0]='other';}],
  ['元回答の宛先が違う',e=>{e.tab('evaluation').rows[1][3]='other@example.invalid';}],
  ['元回答が重複',e=>e.tab('evaluation').appendRow(e.tab('evaluation').rows[1])],
  ['評価列が新固定列と衝突',e=>{e.tab('evaluation').rows[0][6]=' Processing status ';}],
  ['評価列が重複',e=>{e.tab('evaluation').rows[0][6]='当時のコメント';}],
  ['評価の固定列が不一致',e=>{e.tab('evaluation').rows[0][0]='別ID';}],
  ['送信の固定列が不一致',e=>{e.queue.rows[0][3]='別番号';}],
  ['送信列が旧固定列と衝突',e=>{e.queue.rows[0][10]='名前';}],
  ['送信列が新固定列と衝突',e=>{e.queue.rows[0][10]='Name';}],
  ['送信列が重複',e=>{e.queue.rows[0][10]='補足';}],
  ['送信行の値が残る',e=>e.queue.appendRow(['','','','','','','','','','','','未整理'])],
  ['送信行の式が残る',e=>e.queue.appendRow(['=""'])],
  ['送信列が数式になる',e=>{const config=JSON.parse(e.props.get('APP_CONFIG'));config.fields[0].sourceHeader='=1+2';e.props.set('APP_CONFIG',JSON.stringify(config));}]
])test('旧見出しの移行を退避前に停止する（'+label+'）',()=>{
  const e=historicalBook(false,true);
  change(e);
  const before=snapshotBook(e),p=e.preview();
  assert.equal(p.phase,'blocked');
  assert.throws(()=>e.apply(p));
  assert.equal(e.copies,0);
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
test('回答列名を送信列に使い、返却本文の自動見出しには旧版の別名を残す',()=>{
  const e=book('ja',true),config=JSON.parse(e.props.get('APP_CONFIG'));
  config.fields.push({key:'comment',sourceHeader:'講評（内部用）',sendHeader:'先生より',evalHeader:'旧評価',type:'text'});
  config.messageTemplate='＜comment＞\n＜score＞';
  e.props.set('APP_CONFIG',JSON.stringify(config));
  e.queue.rows[0].splice(11,0,'先生より');
  e.queue.rows[1].splice(11,0,'よい');
  const before=snapshotBook(e);
  assert.equal(e.apply().phase,'complete');
  const current=e.c.getConfig_();
  assert.equal(e.queue.rows[0][11],'講評（内部用）');
  assert.equal(e.c.renderTemplateWithSections_(current.messageTemplate,{comment:'よい',score:'4'},current,'ja'),'先生より：よい\n4');
  assert.equal(current.fields[1].sendHeader,undefined);
  e.restore();
  assert.deepEqual(snapshotBook(e),before);
});

for(const stage of ['published','deleted'])test('同じコースに再返却した履歴を両方保持し、投稿を繰り返さない '+stage,()=>{
  const e=book('ja',true),system=e.tab('system'),prior=JSON.parse(system.rows[2][2]);
  system.rows[2][2]=JSON.stringify({...prior,stage});
  const id='announcement:course-a:post-new';
  system.appendRow(['announcement',id,JSON.stringify({...prior,id,postId:'post-new'})]);
  const before=snapshotBook(e);
  assert.equal(e.apply().phase,'complete');
  assert.deepEqual(plain(e.c.getManagedRecords_().slice(1).map(r=>[r.postId,r.stage])),[['post-old',stage],['post-new','published']]);
  e.restore();
  assert.deepEqual(snapshotBook(e),before);
  e.apply();
  e.c.prepareSendData();
  e.c.sendMessages();
  assert.deepEqual(e.posts,[]);
});

for(const [name,change] of [['異なるコース',{courseId:'course-b',postId:'post-new'}],['同じ投稿ID',{postId:'post-old'}]])test('再返却を照合できなければ移行しない '+name,()=>{
  const e=book(),system=e.tab('system'),prior=JSON.parse(system.rows[2][2]),id='announcement:other';
  system.appendRow(['announcement',id,JSON.stringify({...prior,id,...change})]);
  const before=snapshotBook(e);
  assert.equal(e.preview().phase,'blocked');
  assert.deepEqual(snapshotBook(e),before);
});

test('対応表でクラスが未選択でも割当を増やさず移行し、復元できる',()=>{
  const e=book(),row=e.tab('mapping').rows[1];
  row[3]=row[4]='';
  const before=snapshotBook(e);
  assert.equal(e.apply().phase,'complete');
  assert.deepEqual(plain(e.tab('mapping').rows[1].slice(3,5)),['','']);
  e.restore();
  assert.deepEqual(snapshotBook(e),before);
});

test('対応表でクラス名だけ設定されコースIDがなければ移行しない',()=>{
  const e=book();
  e.tab('mapping').rows[1][4]='';
  assert.equal(e.preview().reason,'MIGRATION_SOURCE');
});

test('回答列を重複指定した旧設定では送信シート1行目を案内する',()=>{
  const e=book(),config=JSON.parse(e.props.get('APP_CONFIG'));
  config.fields.push({...config.fields[0],key:'second',sendHeader:'別名'});
  e.props.set('APP_CONFIG',JSON.stringify(config));
  const p=e.preview();
  assert.equal(p.reason,'RETURN_HEADER');
  assert.deepEqual(p.location,{sheet:e.queue.name,row:1});
});
test('v7.1.0 の別名移行後に新着だけを返却し、準備と送信の再実行でも旧投稿を繰り返さない',()=>{
  const e=book('ja',true),config=JSON.parse(e.props.get('APP_CONFIG'));
  config.fields[0].sendHeader='評価';
  config.fields[0].type='text';
  config.messageTemplate='得点：＜score＞';
  e.props.set('APP_CONFIG',JSON.stringify(config));
  e.queue.rows[0][10]='評価';
  const old=plain(e.queue.rows[1]);
  assert.equal(e.apply().phase,'complete');
  e.answer.appendRow(['student@example.invalid','生徒甲',4,'=C3+1','2026-09-30','','']);
  e.c.prepareSendData();
  e.c.prepareSendData();
  assert.equal(e.queue.rows.length,3);
  assert.deepEqual(plain(e.queue.rows[2].slice(10)),['4','得点：4']);
  assert.deepEqual(e.posts,[]);
  e.c.sendMessages();
  e.c.sendMessages();
  assert.deepEqual(e.posts,[['course-a','student-1','生徒甲さんへ(個別メッセージ)\n\n得点：4']]);
  old[9]='Posted';
  assert.deepEqual(plain(e.queue.rows[1]),old);
  assert.equal(e.queue.rows[2][9],'Posted');
  assert.equal(e.c.getManagedRecords_().filter(r=>r.postId==='post-old').length,1);
});
