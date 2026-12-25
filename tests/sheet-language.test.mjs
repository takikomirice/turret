import test from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment,AdminSheet,plain} from './helpers/admin-environment.mjs';
import {setup} from './helpers/delivery-environment.mjs';
import {legacyLanguageFixture} from './helpers/legacy-language.mjs';
import {scoringEnvironment,sourceId} from './helpers/scoring-environment.mjs';

const key=id=>'TURRET_SHEET_LANG_'+id;
const classes=['クラス名','コースID','同期対象(1)'];
const old=['No','メールアドレス','名前','クラス名','コースID','studentId'];
const names=['Classes','Students','Response mapping','Grading templates','Feedback posts','Errors','System records'];
function book(id='local',config=null) {
  const e=adminEnvironment({config});
  e.ss.getId=()=>id;
  e.put=(name,rows)=>{const sheet=new AdminSheet(name,rows);e.sheets.set(name,sheet);return sheet;};
  e.init=language=>e.c.withAppLock_(()=>e.c.initializeSheetsUnlocked_(language));
  return e;
}
function guard(e) {
  const writes=[];
  for(const name of ['insertSheet','deleteSheet']) e.ss[name]=()=>{writes.push(name);throw Error('unexpected write');};
  for(const sheet of e.sheets.values()) {
    for(const method of ['setName','clear','clearContents','insertColumnBefore','deleteColumn','setFrozenRows','appendRow'])
      sheet[method]=()=>{writes.push(method);throw Error('unexpected mutation');};
    const range=sheet.getRange.bind(sheet);
    sheet.getRange=(...args)=>{
      const r=range(...args);
      for(const method of ['setValue','setValues','setNotes','setNote','createFilter','clearContent'])
        r[method]=()=>{writes.push(method);throw Error('unexpected overwrite');};
      return r;
    };
  }
  const before=[...e.props];
  return ()=>{assert.deepEqual(writes,[]);assert.deepEqual([...e.props],before);};
}

for(const language of ['ja','en'])test(language+' 旧版の固定語彙と準備した7タブが移行用の基準に一致する',()=>{
  const {c,schema,ss,answer}=setup(language,null);
  const {tabs,...expected}=legacyLanguageFixture(language);
  assert.deepEqual(plain(schema),expected);
  assert.deepEqual(ss.getSheets().filter(s=>s!==answer).map(s=>s.getName()).sort(),tabs.toSorted());
  for(const [key,name] of Object.entries(expected.names)){
    if(key==='evaluation')continue;
    const sheet=ss.getSheetByName(name);
    const headers=expected.headers[key];
    assert.deepEqual(sheet.rows[0],key==='send'?[...headers,expected.replyBody]:headers,name);
    if(key==='templates')assert.deepEqual(sheet.notes[0],expected.templateNotes);
  }
  // 旧版では管理記録も初期表示。手動で非表示にした状態は再準備で維持する。
  const system=ss.getSheetByName(expected.names.system);
  assert.equal(system.isSheetHidden(),false);
  system.hideSheet();
  c.withAppLock_(()=>c.initializeSheetsUnlocked_(language));
  assert.equal(ss.getSheetByName(expected.names.system).isSheetHidden(),true);
});

test('旧名簿・旧設定の日本語判定は読み取りのみ。列移行でも既存の式と宛先を維持する',()=>{
  const e=book();
  const roster=e.put('生徒一覧',[old,[3,'name@example.invalid','=B2','学級','a','user']]);
  assert.equal(typeof e.c.sheetLanguage_,'function');
  assert.equal(e.c.sheetLanguage_(e.ss),'ja');
  assert.deepEqual(roster.rows[0],old);
  const input=e.put('設定シート',[['KEY','VALUE','NOTE'],['REMINDER_TO','teacher@example.invalid','']]);
  e.userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:'en',theme:'dark'}));
  e.init();
  assert.equal(e.props.get(key('local')),'ja');
  assert.equal(e.sheets.has(input.name),false);
  assert.deepEqual(plain(e.c.getConfig_().reminderTo),['teacher@example.invalid']);
  assert.equal(roster.rows[1][3],'=B2');
  assert.equal(roster.rows[1][1],'name@example.invalid');
  const ids=[...e.sheets.values()].map(s=>s.sheetId);
  e.init();
  assert.deepEqual([...e.sheets.values()].map(s=>s.sheetId),ids);
});

test('旧設定だけ、旧評価だけ、旧管理だけの各ブックも日本語として識別する',()=>{
  for(const [name,headers] of [
    ['設定シート',['KEY','VALUE']],['設定(編集不可)',['KEY','VALUE','NOTE']],
    ['Config',[JSON.stringify({fields:[],messageTemplate:'sample'})]],
    ['評価データ',['元SS_ID','元シート名','元行番号','メールアドレス','名前','処理状態','点数']],
    ['フォーム管理',['種別','ID','内容(JSON)']]
  ]) {
    const e=book();
    e.put(name,[headers]);
    const check=guard(e);
    assert.equal(e.c.sheetLanguage_(e.ss),'ja',name);
    check();
  }
});

test('旧設定の自動表示は注意書きと空行に続く3行目の見出しを識別する',()=>{
  const e=book();
  e.put('設定(編集不可)',[['【注意】このシートは自動生成です。直接編集しても反映されません。'],[],
    ['KEY','VALUE','NOTE'],['EMAIL_HEADER','メール','フォーム側のメール列名']]);
  const check=guard(e);
  assert.equal(e.c.sheetLanguage_(e.ss),'ja');
  assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);
  assert.ok(e.sheets.has('設定(編集不可)'));
  check();
});

test('設定シートに独自キーや数式があれば自動移行を止める',()=>{
  for(const row of [['OTHER','保存'],['REMINDER_TO','=A2']]){
    const e=book();
    e.put('設定シート',[['KEY','VALUE'],row]);
    const check=guard(e);
    assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);
    check();
  }
});

test('旧設定のみの自動移行でもクラス一覧を作る前に言語を確定する',()=>{
  const e=book();
  e.put('設定シート',[['KEY','VALUE'],['REMINDER_TO','teacher@example.invalid']]);
  const insert=e.ss.insertSheet;
  e.ss.insertSheet=name=>{
    assert.equal(e.props.get(key('local')),'ja');
    assert.ok(e.isLocked());
    return insert(name);
  };
  assert.equal(e.c.getAdminConsoleData().recoveryRequired,false);
  assert.ok(e.sheets.has('クラス一覧'));
});

test('先に管理画面を開いても英語初期化で未設定の本文列だけ英語になる',()=>{
  const e=book();
  e.c.getAdminConsoleData();
  e.init('en');
  assert.equal(e.sheets.get('Feedback posts').rows[0].at(-1),'Feedback message');
  const custom=book('custom',{...e.c.getConfig_(),replyBodyHeader:'個別指定'});
  custom.init('en');
  assert.equal(custom.sheets.get('Feedback posts').rows[0].at(-1),'個別指定');
});

test('既存の回答と大量の名簿が混在しても判定は管理見出しだけを一括取得する',()=>{
  const e=book();
  const answer=e.put('回答 1',[['タイムスタンプ','メール'],['=TODAY()','a@example.invalid']]);
  const roster=e.put('生徒一覧',[old,...Array.from({length:500},(_,i)=>[i,'a@example.invalid','生徒','教室','course','user'])]);
  const data=plain(answer.rows),range=roster.getRange.bind(roster);
  let reads=0;
  roster.getRange=(...args)=>{assert.deepEqual(args,[1,1,1,old.length]);reads++;return range(...args);};
  answer.getRange=()=>assert.fail('回答の読取り');
  assert.equal(e.c.sheetLanguage_(e.ss),'ja');
  assert.equal(reads,1);
  roster.getRange=range;
  e.init();
  assert.deepEqual(answer.rows,data);
});

test('送信履歴と設定の列が合わなければ、他のタブを作る前に停止する',()=>{
  const e=book();
  const headers=e.c.getConfiguredSendHeaders_(e.c.getConfig_());
  headers[headers.length-1]='変更された列';
  const sheet=e.put('送信シート',[headers,['id','回答 1',42]]);
  sheet.notes[1]=['trial:123'];
  const check=guard(e);
  assert.throws(()=>e.init(),/送信シート.*構成/);
  check();
});

test('作成した対象と接続先が違う場合はどちらにも書き込まない',()=>{
  const a=book('a'),b=book('b');
  const checkA=guard(a),checkB=guard(b);
  assert.throws(()=>a.c.withAppLock_(()=>a.c.initializeSheetsUnlocked_('en',b.ss.getId())),/確認|接続|対象/);
  checkA();
  checkB();
});

test('空のブックに英語を固定し2回目も同じタブ・状態・履歴を維持する',()=>{
  const e=book();
  e.put('Sheet1',[]);
  assert.equal(e.c.sheetLanguage_(e.ss),null);
  e.init('en');
  assert.equal(e.props.get(key('local')),'en');
  assert.deepEqual([...e.sheets.keys()].sort(),['Sheet1',...names].sort());
  const schema=e.c.sheetSchema_('en');
  assert.deepEqual(plain(schema.headers.classes),['Class name','Course ID','Sync (1)']);
  assert.equal(schema.status.posted,'Posted');
  assert.equal(schema.status.unconfirmed,'Posting unconfirmed');
  assert.equal(schema.status.notPosted,'Not posted');
  assert.equal(schema.headers.evaluation.length,6);
  assert.equal(schema.headers.students[7],'Exclude (1)');
  assert.equal(schema.headers.students[6],'studentId');
  assert.equal(schema.headers.mapping[4],'courseId');
  assert.equal(schema.headers.templates.length,13);
  assert.ok(e.sheets.get('Grading templates').notes[0].every(note=>/[A-Za-z]/.test(note)));
  for(const name of names) assert.doesNotMatch(e.sheets.get(name).rows[0].join(' '),/[ぁ-んァ-ン一-龯]/);
  const posts=e.sheets.get('Feedback posts');
  assert.equal(posts.rows[0].at(-1),'Feedback message');
  posts.rows.push(posts.rows[0].map(h=>h==='Posting status'?'Posted':'original'));
  posts.notes[1]=['trial:123'];
  e.sheets.get('System records').rows.push(['announcement','a','{"id":"a","postId":"p"}']);
  e.userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:'ja',theme:'light'}));
  const snapshot=()=>plain([...e.sheets.values()].map(s=>[s.sheetId,s.name,s.rows,s.notes]));
  const before=snapshot();
  e.init();
  assert.deepEqual(snapshot(),before);
  assert.equal(e.c.sheetLanguage_(e.ss),'en');
  assert.throws(()=>e.init('ja'),/言語|language/i);
  assert.deepEqual(snapshot(),before);
});

test('複製と別ブックの言語を混同せず、保存値がないコピーは見出しを照合する',()=>{
  const a=book('first'),b=book('second');
  a.init('en');
  const copy=book('copy');
  for(const s of a.sheets.values())copy.put(s.name,s.rows);
  b.put('クラス一覧',[classes]);
  assert.equal(a.c.sheetLanguage_(copy.ss),'en');
  assert.equal(a.c.sheetLanguage_(b.ss),'ja');
  assert.equal(a.c.sheetLanguage_(a.ss),'en');
  assert.equal(a.props.has(key('copy')),false);
  copy.c.getAdminConsoleData();
  copy.init();
  assert.equal(copy.props.get(key('copy')),'en');
  assert.deepEqual([...copy.sheets.keys()].sort(),[...names].sort());
});

test('英語で再開しても内部設定のバックアップや復旧フラグを書き換えない',()=>{
  const e=book();
  e.init('en');
  const saved=JSON.stringify({...e.c.getConfig_(),replyBodyHeader:'保存した列'});
  e.props.set('APP_CONFIG_BACKUP',saved);
  e.props.delete('APP_CONFIG');
  assert.throws(()=>e.init(),/設定|復旧/);
  assert.equal(e.props.has('APP_CONFIG'),false);
  assert.equal(e.props.get('APP_CONFIG_BACKUP'),saved);
  assert.equal(e.props.get('APP_CONFIG_PARSE_ERROR'),'1');
  assert.equal(e.sheets.get('Feedback posts').rows[0].at(-1),'Feedback message');
});

for(const failAt of [0,1,4,7])test('最初のタブ作成前にロック内で固定し、中断後も復旧する '+failAt,()=>{
  const e=book(),insert=e.ss.insertSheet;
  let count=0;
  e.ss.insertSheet=name=>{
    assert.ok(e.isLocked());
    assert.equal(e.props.get(key('local')),'en');
    if(failAt===0)throw Error('interrupted');
    const sheet=insert(name);
    if(++count===failAt)throw Error('interrupted');
    return sheet;
  };
  assert.throws(()=>e.init('en'),/interrupted/);
  assert.equal(e.isLocked(),false);
  e.ss.insertSheet=insert;
  assert.throws(()=>e.init('ja'),/言語|language/i);
  e.init();
  assert.deepEqual([...e.sheets.keys()].sort(),[...names].sort());
  for(const sheet of e.sheets.values())assert.ok(sheet.getLastRow()>0,sheet.name);
});

for(const [label,setup] of [
  ['両言語',e=>{e.put('クラス一覧',[classes]);e.put('Classes',[['Class name','Course ID','Sync (1)']]);}],
  ['保存値の矛盾',e=>{e.put('クラス一覧',[classes]);e.props.set(key('local'),'en');}],
  ['保存値の破損',e=>e.props.set(key('local'),'fr')],
  ['同名の一般タブ',e=>e.put('送信シート',[['授業日','回答'],['=TODAY()','原文']])],
  ['英語の同名タブ',e=>e.put('Students',[['Timestamp','Email address','Answer']])],
  ['不明な空欄見出し',e=>e.put('対応表',[[],['残す']])],
  ['旧管理と新管理',e=>{for(const name of ['フォーム管理','システム管理'])e.put(name,[['種別','ID','内容(JSON)']]);}],
  ['旧設定名の一般タブ',e=>e.put('Config',[['Timestamp','Email address']])],
  ['管理名と同じフォームの回答',e=>{e.put('クラス一覧',[classes]).getFormUrl=()=> 'test';}],
  ['管理タブと一般タブの衝突',e=>{e.put('クラス一覧',[classes]);e.put('生徒一覧',[['回答']]);}],
])test(label+' は作成・削除・上書き前に停止する',()=>{
  const e=book();
  setup(e);
  const check=guard(e);
  assert.throws(()=>e.init(),/確認|構成|言語|language|headers/i);
  check();
});

test('シート作成時に保存を確認できない場合はタブを作らない',()=>{
  const e=book(),api=e.c.PropertiesService.getScriptProperties();
  e.c.PropertiesService.getScriptProperties=()=>({...api,setProperty:()=>{}});
  assert.throws(()=>e.init('en'),/保存|確認|save/i);
  assert.equal(e.sheets.size,0);
});

test('一般の回答のみなら管理言語は未確定。回答を残し新規言語の選択を拒否する',()=>{
  const e=book();
  e.put('回答 1',[['タイムスタンプ','回答'],['昨日','内容']]);
  const check=guard(e);
  assert.equal(e.c.sheetLanguage_(e.ss),null);
  assert.throws(()=>e.init('en'),/言語|確認|language/i);
  check();
});

test('管理画面を開いても旧設定と同名の一般タブは自動削除しない',()=>{
  for(const name of ['設定シート','設定(編集不可)','Config']) {
    const e=book();
    const general=e.put(name,[['Timestamp','Email address'],['date','learner@example.invalid']]);
    const check=guard(e);
    assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);
    assert.equal(e.sheets.get(name),general);
    check();
  }
});

test('外部フォームは管理名と同じでも回答候補に残し、内部記録は決して候補にしない',()=>{
  const e=scoringEnvironment();
  const names=['生徒一覧','Classes','Students','採点テンプレ','Grading templates','_rules'];
  for(const name of names) {
    const sheet=new AdminSheet(name,e.answer.rows);
    sheet.getFormUrl=()=> 'test';
    e.source.sheets.set(name,sheet);
  }
  e.configure({formSheetNamePrefix:names});
  const read=e.c.scoringReadContext_();
  for(const name of names)assert.equal(e.c.isReturnSheet_(read,sourceId,e.source.sheets.get(name),names),name!=='_rules',name);
  const targets=e.c.getScoringTargets_(null,read);
  assert.deepEqual(plain(targets.map(t=>t.sheetName)),names.slice(0,-1));
  for(const target of targets)assert.equal(e.c.resolveScoringTarget_(target,read).sheet.getName(),target.sheetName);
});

test('同名の外部回答は同じ調査中だけ見出し判定を共有し、別のブックへ持ち込まない',()=>{
  const e=scoringEnvironment(),otherId='other_12345678901234567890';
  const local=new AdminSheet('Classes',[['Class name','Course ID','Sync (1)']]);
  const answer=new AdminSheet('Classes',e.answer.rows);
  const range=answer.getRange.bind(answer);
  let reads=0;
  answer.getRange=(...args)=>{reads++;return range(...args);};
  e.source.sheets.set('Classes',answer);
  e.addBook(otherId).sheets.set('Classes',local);
  e.configure({formSources:[{id:sourceId},{id:otherId}],formSheetNamePrefix:['Classes']});
  const read=e.c.scoringReadContext_();
  assert.equal(e.c.isReturnSheet_(read,otherId,local,['Classes']),false);
  const targets=e.c.getScoringTargets_(null,read);
  assert.deepEqual(plain(targets.map(t=>t.spreadsheetId)),[sourceId]);
  for(let i=0;i<50;i++)assert.equal(e.c.resolveScoringTarget_(targets[0],read).sheet,answer);
  assert.equal(reads,1);
  answer.rows=[local.rows[0]];
  assert.equal(e.c.getScoringTargets_().length,0);
});

test('独立GASの新規作成も同じ初期化経路を使う。既存の公開入口は日本語を維持する',()=>{
  for(const lang of ['en','ja']){
    const e=book();
    e.c.Session.getActiveUser=e.c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.invalid'});
    e.c.SpreadsheetApp.getActiveSpreadsheet=()=>null;
    e.c.SpreadsheetApp.create=()=>e.ss;e.c.SpreadsheetApp.openById=()=>e.ss;
    e.ss.setSpreadsheetTimeZone=value=>assert.equal(value,'Asia/Tokyo');
    const result=lang==='en'?e.c.createWebOperation_('demo','en'):e.c.createWebOperation('demo');
    assert.equal(result.connected,true);
    assert.equal(e.props.get(key('local')),lang);
    assert.ok(e.sheets.has(lang==='en'?'Classes':'クラス一覧'));
  }
});
