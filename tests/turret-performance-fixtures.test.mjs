import assert from 'node:assert/strict';
import {test} from 'node:test';
import {plain, sourceId} from './helpers/admin-environment.mjs';
import {createPerformanceFixture} from './helpers/turret-performance-fixtures.mjs';

function checkPreview(preview, expected) {
  assert.deepEqual(plain(preview.classes), expected.classes);
  assert.deepEqual(plain(preview.issues.map(issue => ({
    type: issue.type, courseId: issue.courseId, date: issue.date, email: issue.email,
    responseIds: issue.responses.map(response => response.id)
  }))), expected.issues);
}

function applyCorrections(env, profile, preview, corrections) {
  const corrected = structuredClone(profile);
  const issues = new Map(preview.issues.map(issue => [issue.email, issue]));
  const responses = new Map(preview.responses.map(response => [response.id, response]));
  for (const correction of corrections) {
    if (correction.type === 'duplicate') {
      const {key, fingerprint} = issues.get(correction.email);
      corrected.rules.duplicates.push({key, fingerprint, assignments: correction.assignments});
    } else {
      const {id, to, mode} = correction;
      corrected.rules.answers.push({id, to, mode, fingerprint: responses.get(id).fingerprint});
    }
  }
  return env.c.gradeSave({revision: '', action: 'draft', profile: corrected, preview: true}).preview;
}

for (const [scenario, rowCount, dateCount, issueCount] of [
  ['normal', 3000, 10, 0], ['resubmission', 3025, 10, 25],
  ['same-day', 3000, 11, 25], ['date-correction', 3000, 11, 0]
]) {
  test(`${scenario} has fixed inputs and reconciles all grades before and after correction`, () => {
    const {env, profile, expected} = createPerformanceFixture(scenario);
    const sheets = [...env.source.sheets.values()];
    assert.equal(sheets.length, 10);
    assert.equal(expected.counts.students, 300);
    assert.equal(expected.counts.lessons, 10);
    assert.equal(expected.counts.responses, rowCount);
    const emails = new Set(), ids = new Set(), rawDates = new Set();
    for (const [index, sheet] of sheets.entries()) {
      const rows = sheet.rows.slice(1), distinctEmails = new Set();
      assert.equal(rows.length, index === 0 && scenario === 'resubmission' ? 325 : 300);
      assert.equal(rows.length, expected.counts.classResponses[`course-${index + 1}`]);
      for (const [offset, row] of rows.entries()) {
        assert.equal(row.length, 10);
        assert.equal([...row[6]].length, 400);
        emails.add(row[0]); distinctEmails.add(row[0]); rawDates.add(row[5]);
        ids.add(JSON.stringify([sourceId, sheet.sheetId, offset + 2]));
      }
      assert.equal(distinctEmails.size, 30);
    }
    assert.equal(emails.size, 300);
    assert.equal(ids.size, rowCount);
    assert.equal(rawDates.size, dateCount);
    assert.equal(expected.counts.dates, dateCount);

    const initial = env.c.gradePreview(profile, true);
    assert.equal(initial.issues.length, issueCount);
    assert.deepEqual(plain(initial.responses.map(({id, courseId, email, date, value, submitted}) => ({
      id, courseId, email, date, value, submitted
    }))), expected.responses.map(response => ({
      id: response.id, courseId: response.courseId, email: response.email,
      date: response.rawDate, value: response.score, submitted: response.submitted
    })));
    checkPreview(initial, expected.initial);
    assert.equal(expected.corrections.length, scenario === 'normal' ? 0 : 25);
    const corrected = scenario === 'normal' ? initial : applyCorrections(env, profile, initial, expected.corrections);
    assert.equal(corrected.issues.length, 0);
    checkPreview(corrected, expected.corrected);

    const firstClass = corrected.classes[0].rows;
    const id = row => JSON.stringify([sourceId, 101, row]);
    if (scenario === 'resubmission') {
      assert.equal(firstClass[1][2], '4');
      assert.deepEqual(expected.corrections[0].assignments, {[id(2)]: 0, [id(302)]: 1});
      assert.deepEqual(expected.corrections[24].assignments, {[id(26)]: 0, [id(326)]: 1});
    }
    if (scenario === 'same-day') {
      assert.deepEqual(plain(firstClass[1].slice(-2)), ['4', '5']);
      assert.deepEqual(plain(firstClass[30].slice(-2)), ['', '']);
      assert.deepEqual(expected.corrections[0].assignments, {[id(242)]: 1, [id(272)]: 2});
      assert.deepEqual(expected.corrections[24].assignments, {[id(266)]: 1, [id(296)]: 2});
    }
    if (scenario === 'date-correction') {
      assert.equal(initial.classes[0].rows[1][2], '');
      assert.equal(firstClass[1][2], '2');
      assert.deepEqual(expected.corrections.map(({id: responseId, from, to}) => [responseId, from, to]),
        Array.from({length: 25}, (_, index) => [id(index + 2), '2026-08-31', '2026-09-01']));
    }
  });
}

test('fixtures regenerate the same response IDs and can preview one class and one lesson', () => {
  const first = createPerformanceFixture(), second = createPerformanceFixture();
  assert.deepEqual(first.expected, second.expected);
  assert.notEqual(first.env.answer, second.env.answer);
  const {env, profile, expected} = first;
  profile.base.classIds = ['course-2'];
  profile.base.end = profile.base.start;
  const preview = env.c.gradePreview(profile, true);
  assert.deepEqual(plain(preview.classes), [{...expected.initial.classes[1],
    rows: expected.initial.classes[1].rows.map(row => row.slice(0, 3))}]);
});

test('opening grades and previewing 300 students each read the roster display values once', () => {
  const {env, profile} = createPerformanceFixture();
  const roster = env.sheets.get('生徒一覧'), getDataRange = roster.getDataRange.bind(roster);
  const reads = [];
  roster.getDataRange = () => {
    const range = getDataRange(), getDisplayValues = range.getDisplayValues;
    range.getDisplayValues = () => {
      const values = getDisplayValues();
      reads.push(values.length * values[0].length);
      return values;
    };
    return range;
  };

  env.c.gradeGetConsole();
  const openReads = reads.splice(0);
  env.c.gradePreview(profile, true);
  assert.deepEqual({open: openReads, preview: reads}, {open: [2408], preview: [2408]});
});

test('daily preparation and reminder preserve recipients, zero scores and pending duplicates', () => {
  const postCounts = {normal: 2999, resubmission: 2974, 'same-day': 2949, 'date-correction': 2999};
  for (const [scenario, postCount] of Object.entries(postCounts)) {
    const {env, profile, expected} = createPerformanceFixture(scenario);
    const duplicates = scenario === 'resubmission' || scenario === 'same-day';
    assert.equal(expected.delivery.posts, postCount);
    assert.equal(expected.delivery.initialReminder.duplicateReview, duplicates ? 50 : 0);
    if (expected.corrections.length) {
      applyCorrections(env, profile, env.c.gradePreview(profile, true), expected.corrections);
    }
    env.c.remindUngradedAndErrors();
    checkReminder(env.emails, expected.delivery.initialReminder);

    env.c.prepareSendData();
    const rows = env.sheets.get('送信シート').rows;
    const [headers] = rows;
    const fields = ['元シート名', '元行番号', 'メールアドレス', '名前', 'コースID', 'studentId', '返信本文'];
    const indexes = fields.map(field => headers.indexOf(field));
    assert.deepEqual(rows.slice(1).map(row => indexes.map(index => String(row[index]))),
      expected.delivery.recipients.map(({sourceSheet, sourceRow, email, name, courseId, studentId, body}) =>
        [sourceSheet, String(sourceRow), email, name, courseId, studentId, body]));
    env.c.remindUngradedAndErrors();
    checkReminder(env.emails.slice(1), expected.delivery.afterPrepareReminder);
    env.c.prepareSendData();
    assert.equal(env.sheets.get('送信シート').rows.length, expected.delivery.recipients.length + 1);
  }
});

function checkReminder(emails, expected) {
  assert.equal(emails.length, expected.messages);
  const [message] = emails;
  assert.equal(message.to, expected.to);
  const totals = message.body.split('【全体集計】\n')[1];
  for (const [label, count] of [['未採点', expected.ungraded], ['送信待ち', expected.pending],
    ['要確認', expected.errors + expected.duplicateReview], ['重複の確認待ち', expected.duplicateReview]]) {
    assert.ok(totals.includes(`・${label}　：${count}件`), label);
  }
}
