import test from 'node:test';
import assert from 'node:assert/strict';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';
import {validConfig} from './helpers/admin-environment.mjs';
import {migrationBook,snapshotBook} from './helpers/migration-books.mjs';
import {legacyLanguageFixture} from './helpers/legacy-language.mjs';
import {owner} from './helpers/display-client.mjs';

const key=ss=>'TURRET_CONTENT_LANG_'+ss.getId();
const update=(e,language,data=e.c.getAdminConsoleData(),override={})=>
  e.c.runAdminAction('sheetNotes',{confirmed:true,spreadsheetId:data.spreadsheetId,
    previousLanguage:data.contentLanguage,language,...override},data.revision,'en');

test('独立GASの作成時に保存前の表示言語を引き継ぐ',()=>{
  const {c,ss,sheets,props}=scoringEnvironment({config:null});
  c.SpreadsheetApp.getActiveSpreadsheet=()=>null;
  c.SpreadsheetApp.create=()=>ss;
  ss.setSpreadsheetTimeZone=()=>{};
  c.createWebOperation('授業','en');
  assert.equal(props.get(key(ss)),'en');
  assert.match(sheets.get('Classes').notes[0][2],/sync/i);
});

for(const withJa of [true,false])test('準備時の表示言語を保存し、英語7タブだけに説明を付ける '+withJa,()=>{
  const {c,ss,sheets,props}=scoringEnvironment({config:null,withJa});
  const before=c.getAdminConsoleData();
  assert.equal(props.has(key(ss)),false);
  const {data}=c.runAdminAction('initialize',{spreadsheetId:ss.getId()},before.revision,'ja');
  const language=withJa?'ja':'en';
  assert.equal(props.get(key(ss)),language);
  assert.equal(data.contentLanguage,language);
  assert.equal(sheets.size,7);
  for(const name of legacyLanguageFixture('en').tabs)
    assert.match(sheets.get(name).getRange(1,1).getNote(),withJa?/[ぁ-ん]/:/[A-Za-z]/,name);
  const note=(name,n)=>sheets.get(name).getRange(1,n).getNote();
  assert.match(note('Classes',3),withJa?/同期するクラスの行に 1 を入力します。/:/1.*sync/i);
  assert.match(note('Students',8),withJa?/1.*除外/:/1.*exclude/i);
  assert.match(note('Response mapping',1),/Source sheet/);
  assert.match(note('Response mapping',4),withJa?/選/:/select/i);
  assert.match(note('Feedback posts',1),withJa?/直接.*保留/:/edit.*on hold/i);
  assert.match(note('Feedback posts',10),withJa?/手.*変更しない/:/do not edit/i);
  assert.match(note('Feedback posts',10),/Error.*Not posted/);
  assert.match(note('Feedback posts',10),/Posting unconfirmed/);
  assert.match(note('Errors',1),/Error message/);
  assert.match(note('System records',1),withJa?/編集しない/:/do not edit/i);
  assert.deepEqual(sheets.get('Grading templates').notes[0],legacyLanguageFixture(language).templateNotes);
  assert.ok(sheets.get('System records').isSheetHidden());
  c.saveDisplayPreferences({language:'en',theme:'dark'});
  assert.equal(c.bookContentLanguage_(ss),language);
});

test('第三言語の準備とメモは物理構造と独立し、不足分だけ英語にする',()=>{
  const {c,ss,sheets,props}=owner({pack:{language:'fr',label:'Français',messages:{'sheet.syncNote':'Saisissez 1 pour synchroniser.'}}});
  c.runAdminAction('initialize',{spreadsheetId:ss.getId()},c.getAdminConsoleData().revision,'fr');
  assert.equal(props.get(key(ss)),'fr');
  assert.equal(sheets.get('Classes').notes[0][2],'Saisissez 1 pour synchroniser.');
  assert.match(sheets.get('Students').notes[0][7],/exclude/i);
});

test('旧版の初期値はUIとパックの有無に依存せず、読むだけで保存しない',()=>{
  for(const kind of ['en','ja','noLanguage']){
    const {ss,c,props}=migrationBook(kind,{withJa:false});
    assert.equal(c.bookContentLanguage_(ss),kind==='en'?'en':'ja');
    assert.equal(props.has(key(ss)),false);
  }
  const e=migrationBook('en');
  e.c.initializeSheetsUnlocked_('ja');
  assert.equal(e.props.get(key(e.ss)),'en');
  assert.match(e.tab('classes').notes[0][2],/sync/i);
});

test('既存のGrade dataと標準メモだけを更新し、独自メモ・回答の配置・投稿証拠・データ行を保護する',()=>{
  const e=migrationBook('en'),{ss,c,tab,answer,queue}=e;
  const grade=ss.insertSheet('Grade data');
  grade.rows=[[...legacyLanguageFixture('en').headers.evaluation,'点数'],['ref','回答 1',2,'','','Prepared',0]];
  grade.getRange(1,7).setNote('任意列');
  queue.getRange(2,10).setNote('Turret返却確認 {"attempt":"keep"}');
  queue.getRange(1,11).setNote('任意列');
  tab('classes').getRange(1,3).setNote('Enter 1 for each class you want to sync.');
  tab('templates').getRange(1,5).setNote('  独自  ');
  const unchanged=()=>{
    const b=snapshotBook(e);
    delete b.props[key(ss)];
    for(const s of b.sheets)if(s.id!==answer.sheetId)s.notes=s.notes.slice(1);
    return b;
  };
  const before=unchanged();
  const result=update(e,'ja');
  assert.equal(result.data.contentLanguage,'ja');
  assert.match(result.message,/2/);
  assert.equal(tab('classes').notes[0][1],'手入力のメモ');
  assert.match(tab('classes').notes[0][2],/同期するクラス/);
  assert.equal(tab('templates').notes[0][4],'  独自  ');
  assert.match(grade.notes[0][0],/旧/);
  assert.match(grade.notes[0][5],/Feedback posts.*Classroom/);
  assert.equal(grade.notes[0][6],'任意列');
  assert.equal(queue.notes[0][10],'任意列');
  assert.deepEqual(unchanged(),before);
  const writes=[];
  e.beforeWrite=event=>writes.push(event.method);
  update(e,'ja',result.data);
  assert.deepEqual(writes,[]);
  assert.deepEqual(e.triggers,[]);
});

test('説明更新は固定見出しの1行だけを読み、他のシートやデータ行を読まない',()=>{
  const e=migrationBook('en');
  for(const sheet of e.sheets.values()){
    const get=sheet.getRange;
    sheet.getRange=(row,col,height=1,width=1)=>{
      assert.notEqual(sheet,e.answer);
      assert.equal(row,1);assert.equal(height,1);
      return get(row,col,height,width);
    };
  }
  const result=e.c.applySheetNotes_(e.ss,'ja');
  assert.equal(result.preserved,1);
  assert.ok(result.updated>13);
  assert.equal(e.c.applySheetNotes_(e.ss,'ja').updated,0);
});

test('フォームと同名のタブや固定見出しのないタブに説明を書かない',()=>{
  for(const broken of ['form','blank','wrong']){
    const e=migrationBook('en'),sheet=e.tab('errors');
    if(broken==='form')sheet.getFormUrl=()=> 'https://example.invalid/form';
    if(broken==='blank')sheet.rows=[];
    if(broken==='wrong')sheet.rows[0][2]='Original question';
    const before=snapshotBook(e);
    assert.throws(()=>e.c.applySheetNotes_(e.ss,'ja'));
    assert.deepEqual(snapshotBook(e),before);
  }
});

test('返却行がまだなく設定で見出しの幅が変わっても、独自メモは初期化で失われない',()=>{
  const e=scoringEnvironment({config:null});
  e.c.initializeSheetsUnlocked_('en');
  const queue=e.sheets.get('Feedback posts');
  queue.getRange(1,10).setNote('学期のメモ');
  queue.clear=()=>{queue.rows=[];queue.notes=[];return queue;};
  queue.clearContents=()=>{queue.rows=[];return queue;};
  e.props.set('APP_CONFIG',JSON.stringify({...validConfig(),replyBodyHeader:'本文'}));
  e.c.initializeSheetsUnlocked_('en');
  assert.equal(queue.notes[0][9],'学期のメモ');
  assert.equal(queue.rows[0].at(-1),'本文');
});

test('表示後にパックが外れた場合も配付言語と説明を変更せず画面が識別できる理由を返す',()=>{
  const e=migrationBook('en',{withJa:false}),before=snapshotBook(e);
  assert.throws(()=>update(e,'ja'),/\[TURRET:CONTENT_PACK\]/);
  assert.deepEqual(snapshotBook(e),before);
});

test('希望言語のパックを外しても英語に切り替えず、明示変更時も判別できないメモを残す',()=>{
  const e=migrationBook('en',{withJa:false});
  e.props.set(key(e.ss),'ja');
  e.tab('classes').getRange(1,3).setNote('同期するクラスの行に 1 を入力します。');
  const data=e.c.getAdminConsoleData();
  assert.equal(data.contentLanguage,'ja');
  assert.equal(e.c.bookContentLanguage_(e.ss),'ja');
  assert.throws(()=>update(e,'ja',data),/pack/i);
  assert.throws(()=>e.c.applySheetNotes_(e.ss,'ja'),/pack/i);
  assert.equal(e.tab('classes').notes[0][0],undefined);
  const result=update(e,'en',data);
  assert.equal(result.data.contentLanguage,'en');
  assert.equal(e.tab('classes').notes[0][2],'同期するクラスの行に 1 を入力します。');
  assert.match(result.message,/2/);
});

test('ロック内で本人・操作確認・対象・設定版・共有言語・見出しを再確認し、異常なら書き込まない',()=>{
  const e=migrationBook('en'),data=e.c.getAdminConsoleData();
  const writes=[];
  e.beforeWrite=event=>writes.push(event.method);
  let checked=false;
  e.c.Session.getActiveUser=()=>{checked=e.isLocked();return {getEmail:()=> 'other@example.invalid'};};
  assert.throws(()=>update(e,'ja',data));assert.equal(checked,true);
  e.c.Session.getActiveUser=e.c.Session.getEffectiveUser;
  for(const invalid of [{confirmed:false},{spreadsheetId:'other'},{previousLanguage:'ja'},{language:'xx'}])
    assert.throws(()=>update(e,'ja',data,invalid));
  assert.throws(()=>update(e,'ja',{...data,revision:'old'}),/STALE/);
  e.tab('errors').rows[0][0]='changed';
  assert.throws(()=>update(e,'ja',data),/Errors/);
  assert.equal(e.isLocked(),false);
  assert.deepEqual(writes,[]);
});
