import {assertRecovery} from './helpers/assert-recovery.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harness, sheet, plain, completeConfig } from './backend-harness.mjs';
import { scoringEnvironment, AdminSheet, sourceId } from './helpers/scoring-environment.mjs';

function setup() {
  const e = harness(), c = e.context, config = plain(completeConfig(c));
  config.fields[0].type = 'score_grade';
  config.gradeScale = [{ from: '5', to: '優' }, { from: '4', to: '良' }];
  config.messageTemplate = '＜student_name＞：＜grade＞';
  e.properties.set('APP_CONFIG', JSON.stringify(config));
  e.sheets.set('Students', sheet([['No','Email address','Student number (optional)','Name','Class name','Course ID','studentId','Exclude (1)'],[1,'student@example.test','','生徒','テスト','course','student','']]));
  const source = sheet([['Email','Name','Status','Grade'],['student@example.test','生徒','',5]]);
  source.getName = () => 'Responses 1';
  c.SpreadsheetApp.openById = () => ({ getSheets: () => [source], getSheetByName: () => source });
  const legacy = (state = '', grade = '保存済みの優') => {
    const s = sheet([plain(c.getConfiguredEvalHeaders_(config)),[config.formSources[0].id,'Responses 1',2,'student@example.test','生徒',state,grade]]);
    e.sheets.set('Grade data', s); return s;
  };
  const send = () => e.sheets.get('Feedback posts');
  const value = (header, row = 1) => send().rows[row][send().rows[0].indexOf(header)];
  return { ...e, c, config, source, legacy, send, value };
}

test('direct preparation converts answers into a fixed send body without creating evaluation data', () => {
  const e = setup(); e.c.prepareSendData();
  assert.equal(e.sheets.has('Grade data'), false);
  assert.equal(e.value('Reply'), '生徒：優');
  assert.equal(e.value('studentId'), 'student');
  assert.equal(e.source.rows[1][2], 'Ready to post');
  e.source.rows[1][3] = 4;
  e.config.messageTemplate = '変更：＜grade＞';
  e.properties.set('APP_CONFIG', JSON.stringify(e.config));
  e.c.prepareSendData();
  assert.equal(e.send().rows.length, 2);
  assert.equal(e.value('Reply'), '生徒：優');
});

for (const withLessonDate of [true, false]) {
  test(`preparation reads each recipient sheet once per run (lesson date: ${withLessonDate})`, () => {
    const e = scoringEnvironment();
    e.answer.rows[1][3] = 3;
    if (!withLessonDate) e.answer.rows[0][5] = '自由記述';
    const roster = new AdminSheet('Students', [
      ['No','Email address','Student number (optional)','Name','Class name','Course ID','studentId','Exclude (1)'],
      [1, 'student@example.com', '', '生徒', '授業A', 'course-a', 'student-a', ''],
      [2, 'STUDENT@example.com', '', '生徒', '授業B', 'course-b', 'student-b', '']
    ]);
    const mapping = new AdminSheet('Response mapping', [
      ['Source spreadsheet ID', 'Source spreadsheet', 'Source sheet', 'Class name', 'courseId', 'Notes'],
      [sourceId, e.source.book.getName(), e.answer.name, '授業B', 'course-b', '']
    ]);
    const displayReads = { Students: 0, 'Response mapping': 0 };
    for (const sheet of [roster, mapping]) {
      e.sheets.set(sheet.name, sheet);
      const getRange = sheet.getRange.bind(sheet);
      sheet.getRange = (...args) => {
        const range = getRange(...args), read = range.getDisplayValues;
        range.getDisplayValues = () => { displayReads[sheet.name]++; return read(); };
        return range;
      };
    }

    e.c.prepareSendData();
    const [headers, ...rows] = e.sheets.get('Feedback posts').rows;
    const columns = ['Source row', 'Course ID', 'studentId'].map(header => headers.indexOf(header));
    assert.deepEqual(rows.map(row => columns.map(column => row[column])), [[2, 'course-b', 'student-b']]);
    assert.deepEqual(displayReads, { Students: 1, 'Response mapping': 1 });

    mapping.rows[1][4] = 'course-a';
    roster.rows[1][6] = 'student-a-updated';
    e.answer.rows.push(['student@example.com', '生徒', '', 4, '', '2026-09-30', '回答2']);
    e.c.prepareSendData();
    assert.deepEqual(e.sheets.get('Feedback posts').rows.slice(1).map(row => columns.map(column => row[column])), [
      [2, 'course-b', 'student-b'], [3, 'course-a', 'student-a-updated']
    ]);
    assert.deepEqual(displayReads, { Students: 2, 'Response mapping': 2 });
  });
}

for (const sourceState of ['', '反映〇']) test('legacy pending values take priority over source: ' + sourceState, () => {
  const e = setup(), old = e.legacy(); e.source.rows[1][2] = sourceState;
  e.c.prepareSendData(); e.c.prepareSendData();
  assert.equal(e.send().rows.length, 2);
  assert.equal(e.value('Reply'), '生徒：保存済みの優');
  assert.equal(old.rows[1][5], 'Prepared');
  assert.equal(old.rows[1][6], '保存済みの優');
});

for (const state of ['準備〇','準備×']) test('legacy ' + state + ' is not regenerated from a blank source status', () => {
  const e = setup(); e.legacy(state); e.c.prepareSendData();
  assert.equal(e.send().rows.length, 1);
});

test('failed source-state write and retry keep exactly one send row', () => {
  const e = setup(), range = e.source.getRange.bind(e.source);
  e.source.getRange = (...args) => { const r = range(...args); if (args[0] > 1) r.setValue = () => { throw Error('source denied'); }; return r; };
  e.c.prepareSendData(); e.c.prepareSendData();
  assert.equal(e.send().rows.length, 2);
  assert.equal(e.source.rows[1][2], '');
});

test('lost append response is recovered using the committed send key', () => {
  const e = setup(); const send = e.c.ensureSendSheet_(e.config), range = send.getRange.bind(send);
  send.getRange = (...args) => { const r = range(...args), write = r.setValues; if (args[0] > 1) r.setValues = values => { write(values); throw Error('lost append response'); }; return r; };
  assertRecovery(e.c,() => e.c.prepareSendData(),/lost append response/,'PREPARE_CHECK');
  send.getRange = range; e.c.prepareSendData();
  assert.equal(send.rows.length, 2);
  assert.equal(e.source.rows[1][2], 'Ready to post');
});

test('failed batch flush never advances source or legacy state', () => {
  const e = setup(), old = e.legacy();
  e.c.SpreadsheetApp.flush = () => { throw Error('flush failed'); };
  assertRecovery(e.c,() => e.c.prepareSendData(),/flush failed/,'PREPARE_CHECK');
  assert.equal(e.source.rows[1][2], ''); assert.equal(old.rows[1][5], '');
});

for (const [status, expected] of [['済','Posted'],['送信確認待ち','Needs review'],['エラー','Needs review'],['未','Ready to post']]) test('preparation reflects ' + status + ' without regenerating the send row', () => {
  const e = setup(); e.c.prepareSendData();
  e.send().rows[1][e.send().rows[0].indexOf('Posting status')] = status;
  e.legacy(); e.source.rows[1][2] = '準備〇';
  e.c.prepareSendData();
  assert.equal(e.send().rows.length, 2); assert.equal(e.value('Posting status'), status);
  assert.equal(e.value('Reply'), '生徒：優'); assert.equal(e.source.rows[1][2], expected);
});

for (const conflict of ['宛先の不一致','送信行の重複','送信行なし','元回答が送信済み']) test('preparation protects the source with ' + conflict, () => {
  const e = setup(); e.c.prepareSendData();
  const send = e.send(), header = send.rows[0], row = send.rows[1];
  row[header.indexOf('Posting status')] = '済';
  let expected = 'Needs review';
  if (conflict === '宛先の不一致') row[header.indexOf('Email address')] = 'other@example.test';
  if (conflict === '送信行の重複') send.rows.push([...row]);
  if (conflict === '送信行なし') send.rows.pop();
  if (conflict === '元回答が送信済み') {
    row[header.indexOf('Posting status')] = '未';
    e.source.rows[1][2] = expected = '済';
  }
  const before = plain(send.rows);
  e.c.prepareSendData();
  assert.equal(e.source.rows[1][2], expected);
  assert.deepEqual(send.rows, before);
});

test('preparation restores a sent state even when a grading header is missing', () => {
  const e = setup(); e.c.prepareSendData();
  e.send().rows[1][e.send().rows[0].indexOf('Posting status')] = '済';
  e.source.rows[0][3] = '変更した見出し';
  e.c.prepareSendData();
  assert.equal(e.source.rows[1][2], 'Posted');
  assert.equal(e.send().rows.length, 2);
});

for (const migrated of [false,true]) test('return guard blocks ' + (migrated ? 'migration' : 'direct preparation'), () => {
  const e = setup(); if (migrated) e.legacy();
  e.c.scoringBuildReturnGuard_ = () => ({ bySource: new Map() });
  e.c.prepareSendData();
  assert.equal(e.send().rows.length, 1);
});

test('compatibility entrypoints also create send rows without evaluation data', () => {
  for (const name of ['importFromFormsToEval','evalToSendSheet']) {
    const e = setup(); e.c[name](); assert.equal(e.sheets.has('Grade data'), false); assert.equal(e.send().rows.length, 2);
  }
});

test('completed legacy history does not block a new field layout', () => {
  const e = setup(), old = e.legacy('準備〇'), before = plain(old.rows);
  const config = plain(e.config); config.fields.push({key:'comment',sourceHeader:'Comment',type:'text'});
  assert.doesNotThrow(() => e.c.validateConfigSheetLayouts_(e.c.normalizeAppConfig_(config)));
  assert.deepEqual(old.rows, before);
});

test('pending legacy values retain their column-layout protection', () => {
  const e = setup(); e.legacy();
  const config = plain(e.config); config.fields[0].evalHeader = 'Changed';
  assert.throws(() => e.c.validateConfigSheetLayouts_(e.c.normalizeAppConfig_(config)), /列|構成/);
});

test('送信先の別名は使わず、同じ回答を複数の項目に重複登録しない',()=>{
  const e=setup();
  e.config.fields.push({key:'raw',sourceHeader:'Grade',sendHeader:'元点数',type:'text'});
  e.properties.set('APP_CONFIG',JSON.stringify(e.config));
  assert.throws(()=>e.c.validateConfigDraft_(e.config),/重複/);
  assert.throws(()=>e.c.prepareSendData(),/保存済み設定/);
});

test('v7.1.0の別名つき設定でも新しい送信列名は回答の見出しと一致する',()=>{
  const e=setup();
  e.config.fields[0].sendHeader='別名';
  e.properties.set('APP_CONFIG',JSON.stringify(e.config));
  e.c.prepareSendData();
  assert.ok(e.send().rows[0].includes(e.config.fields[0].sourceHeader));
  assert.ok(!e.send().rows[0].includes('別名'));
  assert.equal(e.c.getConfig_().fields[0].sendHeader,undefined);
});

test('ambiguous legacy headers cannot select a different recipient', () => {
  const e = setup(), old = e.legacy();
  old.rows[0].push('Email address');old.rows[1].push('other@example.test');
  e.sheets.get('Students').rows.push([2,'other@example.test','','別の生徒','テスト','course','other','']);
  assert.throws(() => e.c.prepareSendData(), /旧評価データ.*重複/);
  assert.equal(e.send().rows.length,1);assert.equal(old.rows[1][5],'');
});

test('pending migration rejects ambiguous field mappings even when send headers differ', () => {
  const e = setup();e.legacy();
  e.config.fields.push({key:'raw',sourceHeader:'元点数',evalHeader:'Grade',type:'text'});
  assert.throws(() => e.c.validateConfigSheetLayouts_(e.config), /旧評価データ.*重複/);
  e.properties.set('APP_CONFIG',JSON.stringify(e.config));
  assert.throws(() => e.c.prepareSendData(), /重複/);
});

test('extra duplicate recipient column on a populated send sheet is rejected before preparing or sending',()=>{
  const e=setup();e.c.prepareSendData();const send=e.send();
  send.rows[0].push('studentId');send.rows[1].push('wrong-student');
  const before=plain(send.rows);
  assert.throws(()=>e.c.prepareSendData(),/送信シート.*構成/);
  e.c.Classroom={Courses:{Announcements:{create(){assert.fail('must reject before posting');}}}};
  assert.throws(()=>e.c.sendMessages(),/送信シート.*構成/);
  assert.deepEqual(send.rows,before);
});

test('extra headers on an empty send sheet are removed when preparing its schema',()=>{
  const e=setup(),send=e.c.ensureSendSheet_(e.config);send.rows[0].push('余分な列');
  e.c.ensureSendSheet_(e.config);
  assert.deepEqual(send.rows[0],plain(e.c.getConfiguredSendHeaders_(e.config)));
});
