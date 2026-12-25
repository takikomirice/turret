import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {legacyLanguageFixture} from './helpers/legacy-language.mjs';
import {migrationBook, snapshotBook} from './helpers/migration-books.mjs';

for (const language of ['ja', 'en']) test(language + ' 旧7タブと回答・投稿の参照先を固定する', () => {
  const e = migrationBook(language), old = legacyLanguageFixture(language);
  const {ss, answer, queue, props} = e;
  assert.equal(props.get('TURRET_SHEET_LANG_' + ss.getId()), language);
  assert.deepEqual(ss.getSheets().filter(s => s !== answer).map(s => s.getName()), old.tabs);
  for (const [key, name] of Object.entries(old.names)) {
    if (key === 'evaluation') continue;
    const expected = key === 'send' ? [...old.headers.send, '点数', old.replyBody] : old.headers[key];
    assert.deepEqual(ss.getSheetByName(name).rows[0], expected);
  }
  assert.deepEqual(e.tab('templates').notes[0], old.templateNotes);
  assert.equal(e.tab('system').isSheetHidden(), true);
  assert.equal(answer.getName(), '回答 1');
  assert.deepEqual(e.tab('mapping').rows[1].slice(0, 3), [ss.getId(), ss.getName(), '回答 1']);
  assert.deepEqual(queue.rows[1].slice(0, 3), [ss.getId(), '回答 1', 2]);
  assert.deepEqual(queue.rows[1].slice(9), [old.status.posted, 0, '評価：0']);
  const [form, post] = e.tab('system').rows.slice(1).map(row => JSON.parse(row[2]));
  assert.equal(form.responseSheetId, answer.getSheetId());
  assert.ok(answer.getFormUrl().includes(form.formId));
  assert.equal(post.sourceKey, JSON.stringify([ss.getId(), '回答 1', 2]));
  assert.equal(post.postId, 'post-old');
  assert.deepEqual(e.posts, []);
});

test('保存言語のない日本語ブックに物理言語を補わない', () => {
  const e = migrationBook('noLanguage');
  assert.equal(e.props.has('TURRET_SHEET_LANG_' + e.ss.getId()), false);
  assert.ok(e.sheets.has('生徒一覧'));
});

test('旧設定だけの3タブはプロパティ保存前で編集値と元設定を区別できる', () => {
  const e = migrationBook('legacySettings');
  assert.deepEqual([...e.sheets.keys()], ['Config', '設定シート', '設定(編集不可)']);
  assert.equal(e.props.has('APP_CONFIG'), false);
  assert.equal(e.props.has('APP_CONFIG_STORAGE'), false);
  assert.deepEqual(JSON.parse(e.sheets.get('Config').rows[0][0]).reminderTo, ['teacher@example.invalid']);
  assert.deepEqual(e.sheets.get('設定シート').rows[1].slice(0, 2), ['REMINDER_TO', 'new@example.invalid']);
});

test('旧評価の任意列・既知状態を保持して元回答を特定できる', () => {
  const e = migrationBook('legacyEvaluation');
  assert.deepEqual(e.tab('evaluation').rows, [
    ['元SS_ID', '元シート名', '元行番号', 'メールアドレス', '名前', '処理状態', '点数'],
    [e.ss.getId(), '回答 1', 2, 'student@example.invalid', '生徒甲', '準備〇', 0]
  ]);
});

test('英語への改名先に同名のフォーム回答があり、異なるIDで両方残る', () => {
  const e = migrationBook('collision');
  assert.equal(e.ss.getSheetByName('Classes'), e.answer);
  assert.ok(e.answer.getFormUrl());
  assert.notEqual(e.answer.getSheetId(), e.tab('classes').getSheetId());
  const before = snapshotBook(e);
  assert.throws(() => e.tab('classes').setName('Classes'), /Classes/);
  assert.deepEqual(snapshotBook(e), before);
});

test('未知状態と投稿結果の保留を別々に再現する', () => {
  const unknown = migrationBook('unknownStatus'), pending = migrationBook('pending');
  assert.equal(unknown.queue.rows[2][9], '独自の状態');
  assert.equal(pending.queue.rows[2][9], '送信確認待ち');
  assert.equal(pending.answer.rows[2].at(-1), '要確認');
  const note = pending.queue.getRange(3, 10).getNote();
  assert.match(note, /^Turret返却確認 /);
  assert.equal(JSON.parse(note.slice('Turret返却確認 '.length)).reason, 'SEND_RESULT_UNKNOWN');
  assert.equal(pending.posts.length, 0);
  assert.throws(() => migrationBook('typo'), /typo/);
});

test('投稿結果不明の証拠が元回答と宛先・本文に一致し、改変扱いにならない', () => {
  const {answer, queue} = migrationBook('pending');
  const evidence = JSON.parse(queue.getRange(3, 10).getNote().slice('Turret返却確認 '.length));
  const digest = values => createHash('sha256').update(JSON.stringify(values)).digest('hex');
  const delivery = queue.rows[2];
  assert.equal(evidence.fingerprint, digest([0, 1, 2, 4, 5, 7, 8, 11].map(i => delivery[i])));
  const response = [...answer.rows[2]];
  response[6] = null;
  assert.equal(evidence.identity, digest([answer.getSheetId(), answer.rows[0], response]));
});

test('管理列の配置メモと名前補完式を先生の数式・独自メモと区別できる', () => {
  const e = migrationBook('ja'), {answer} = e;
  const column = answer.rows[0].indexOf('管理') + 1;
  const layout = JSON.parse(answer.getRange(1, column).getNote());
  assert.equal(layout.type, 'turret-management-layout');
  assert.deepEqual(layout.bindings.scoreHeaders, ['点数']);
  assert.match(answer.rows[1][1], /^=ARRAYFORMULA\(LET\(turret_names_version,1,.*'生徒一覧'!D2:D/);
  assert.match(answer.rows[1][1], /'生徒一覧'!F2:F.*"course-a".*'生徒一覧'!H2:H/);
  assert.equal(answer.rows[1][3], '=C2+1');
  assert.equal(e.tab('classes').getRange(1, 2).getNote(), '手入力のメモ');
  assert.equal(e.tab('students').getRange(2, 3).getNumberFormat(), '000');
});

test('比較結果は各時点で独立し、1セルだけの変更も区別する', () => {
  const e = migrationBook('ja');
  const before = snapshotBook(e);
  assert.deepEqual(snapshotBook(e), before);
  e.answer.getRange(2, 3).setValue(1);
  const after = snapshotBook(e);
  assert.notDeepEqual(after, before);
  after.sheets.find(s => s.id === e.answer.getSheetId()).values[1][2] = 0;
  assert.deepEqual(after, before);
  assert.equal(e.answer.rows[1][2], 1);
});

test('ID・接続・表示・数式・書式・メモ・両プロパティ・投稿履歴を個別に比較する', () => {
  const e = migrationBook('ja'), cell = e.answer.getRange(2, 4);
  for (const change of [
    () => e.answer.sheetId++, () => { e.answer.getFormUrl = () => null; },
    () => e.tab('system').showSheet(), () => cell.setFormulas([['=C2+2']]),
    () => cell.setNumberFormat('0.00'), () => cell.setBackground('#abcdef'),
    () => cell.setNote('追記'), () => e.props.set('key', 'value'), () => e.userProps.set('key', 'value'),
    () => e.c.Classroom.Courses.Announcements.create({text:'架空投稿', individualStudentsOptions:{studentIds:['id']}}, 'course-a'),
    () => { e.posts[0][2] = '別の本文'; }
  ]) {
    const before = snapshotBook(e);
    change();
    assert.notDeepEqual(snapshotBook(e), before, String(change));
  }
  const answer = snapshotBook(e).sheets.find(s => s.id === e.answer.getSheetId());
  assert.equal(answer.formulas[1][3], '=C2+2');
});

test('改名後の途中停止と再開前の外部編集を同じブックで再現する', () => {
  const e = migrationBook('ja'), classes = e.tab('classes'), id = classes.getSheetId();
  const events = [];
  e.beforeWrite = event => {
    events.push(event.method);
    if (event.sheet === classes && event.row === 1) throw Error('中断');
  };
  classes.setName('Classes');
  assert.throws(() => classes.getRange(1, 1).setValue('Class name'), /中断/);
  assert.deepEqual(events, ['setName', 'setValues']);
  assert.equal(e.ss.getSheetByName('Classes').getSheetId(), id);
  assert.equal(classes.rows[0][0], 'クラス名');
  const stopped = snapshotBook(e);
  e.beforeWrite = null;
  classes.getRange(1, 1).setValue('外部編集');
  e.answer.appendRow(['new@example.invalid']);
  assert.notDeepEqual(snapshotBook(e), stopped);
  assert.equal(classes.rows[0][0], '外部編集');
  assert.equal(e.answer.getLastRow(), 3);
});

test('設定退避・タブ削除・管理メモ・書式にも書込前の例外を注入できる', () => {
  const e = migrationBook('ja'), before = snapshotBook(e);
  const api = e.c.PropertiesService.getScriptProperties(), cell = e.answer.getRange(1, 1);
  e.beforeWrite = ({method, key}) => { throw Error(method + ':' + key); };
  assert.throws(() => api.setProperty('progress', '1'), /setProperty:progress/);
  assert.throws(() => api.deleteProperty('APP_CONFIG'), /deleteProperty:APP_CONFIG/);
  assert.throws(() => e.ss.deleteSheet(e.answer), /deleteSheet/);
  assert.throws(() => e.ss.insertSheet('追加'), /insertSheet/);
  assert.throws(() => cell.setNote('上書き'), /setNote/);
  assert.throws(() => cell.setNumberFormat('@'), /setNumberFormat/);
  assert.deepEqual(snapshotBook(e), before);
});
