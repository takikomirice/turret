import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {adminEnvironment} from './helpers/admin-environment.mjs';
import {AdminSheet, scoringEnvironment} from './helpers/scoring-environment.mjs';
import {browserSequence, createMeter, runComparison, runTrial, sourceAt} from '../benchmarks/turret-performance.mjs';

test('回答を採点できても、ルールの到着と講評の計算まで講評を完了扱いにしない', async () => {
  let now = 0;
  const rpc = {pending: 1, calls: 1, requestBytes: 0, responseBytes: 0, completed: {}, trace: []};
  const output = {value: ''};
  const row = {textContent: '-'};
  const score = {disabled: true};
  const select = {value: '', options: []};
  const selectors = {
    '#sheetSelect': select, '#rowIndex': row, '.score-input': score, '#ruleOutInput1': output,
    '#reapplyRulesBtn': {click() {output.value = rpc.completed.scoringGetRules ? '計測用講評' : ''; }},
    '#btnNext': {click() {row.textContent = '3';}},
    '#applyStartBtn': {click() {row.textContent = '2'; rpc.completed.scoringGetInitData++;}}
  };
  const {steps} = await runInNewContext(`(${browserSequence})({operation: 'scoring',
    config: {}, saveSizes: [], feedback: '計測用講評'})`, {
    window: {__benchStart: 0, __benchRpc: rpc, localStorage: {removeItem() {}}},
    document: {querySelector: selector => selectors[selector]},
    performance: {now: () => now},
    requestAnimationFrame(callback) {
      setImmediate(() => {
        now += 10;
        if (now >= 10) Object.assign(select, {value: 'sample', options: [{}]});
        if (now === 20) {
          row.textContent = '2'; score.disabled = false;
          rpc.completed.scoringGetInitData = 1;
        }
        if (now === 100) {
          rpc.completed.scoringGetRules = 1; rpc.pending = 0;
          selectors['#rulesSummary .rule-output'] = {};
        }
        callback();
      });
    }
  });
  assert.ok(steps['target-list'].browserMs < steps['first-answer'].browserMs);
  assert.ok(steps['first-answer'].browserMs < 100);
  assert.ok(steps['feedback-ready'].browserMs >= 100);
  assert.equal(steps.next.calls, 0);
});

test('指定した版の GAS を代替環境の両ファイルに読み込む', () => {
  const source = sourceAt('HEAD');
  source['Code.gs'] += '\nfunction versionProbe() { return "基準"; }';
  source['Administration.gs'] += '\nfunction adminVersionProbe() { return versionProbe(); }';
  assert.equal(adminEnvironment({source}).c.adminVersionProbe(), '基準');
});

test('ベンチは作業ツリーと指定版でそれぞれの日本語辞書を使用できる',()=>{
  const current=sourceAt('WORKTREE');
  assert.ok(current['Ja.gs']);
  assert.equal(adminEnvironment({source:current}).c.text_('ja','common.grading'),'採点');
  assert.equal(adminEnvironment({source:sourceAt('HEAD')}).c.text_('ja','common.grading'),'採点');
});

test('ZIP と単一クラス CSV を回答を再集計する実入口で検算する', () => {
  function createFixture() {
    const env = scoringEnvironment();
    const book = env.target.spreadsheetId;
    const date = '2026-09-29';
    const course = [
      {id: 'a', name: 'クラス A', email: 'a@example.invalid', score: 0, sheet: env.answer},
      {id: 'b', name: 'クラス B', email: 'b@example.invalid', score: 2, sheet: new AdminSheet('回答 2')}
    ];
    const roster = [['No', 'Email address', 'Name', 'Class name', 'Course ID', 'studentId']];
    const mapping = [['Source spreadsheet ID', 'Source sheet', 'Class name', 'courseId', 'Notes']];
    for (const {id, name, email, score, sheet} of course) {
      sheet.rows = [[...env.answer.rows[0].slice(0, 7)], [email, '架空,生徒', '', score, '', date, '日本語']];
      roster.push([roster.length, email, '架空,生徒', name, id, 'student-' + id]);
      mapping.push([book, sheet.name, name, id, '']);
      env.source.sheets.set(sheet.name, sheet);
    }
    env.sheets.set('Students', new AdminSheet('Students', roster));
    env.sheets.set('Response mapping', new AdminSheet('Response mapping', mapping));
    const profile = {base: {classIds: [], start: date, end: date, dateHeader: '授業の日付を入力してください',
      valueHeader: '点数', leading: ['roster:name'], sort: 'roster', mapping: {}},
    calendar: [], rules: {answers: [], dates: [], duplicates: [], fields: [], lessons: []}};
    const grades = {issues: [], classes: course.map(({id, name, score}) =>
      ({id, name, rows: [['名前', '2026/09/29'], ['架空,生徒', String(score)]]}))};
    const responses = course.map(({id, sheet, email, score}) => ({
      id: JSON.stringify([book, sheet.sheetId, 2]), email, courseId: id, rawDate: date, score: String(score), submitted: ''
    }));
    return {env, profile, expected: {counts: {students: 2, dates: 1, responses: 2, classResponses: {a: 1, b: 1}},
      initial: grades, corrected: grades, corrections: [], responses}};
  }
  const trial = runTrial({createFixture, operation: 'grade-download', scenario: 'normal'});
  assert.equal(trial.steps.zip.metrics.sheets.answer.values.cells, 28);
  assert.equal(trial.steps.csv.metrics.sheets.answer.values.cells, 14);
  assert.equal(trial.steps.csv.metrics.rpcCalls, 1);
  assert.equal(trial.expectedMatched, true);
});

test('読取の種類と対象、書込み、ブック取得、RPC の UTF-8 転送量を区別する', () => {
  const env = adminEnvironment();
  const answer = env.ss.insertSheet('回答 1');
  answer.rows = [['名前', '点数'], ['架空', 0]];
  env.c.SpreadsheetApp.openById = () => env.ss;
  const meter = createMeter(env, new Set([answer]));
  env.c.measurementProbe = input => {
    const ss = env.c.SpreadsheetApp.openById(env.ss.getId());
    const range = ss.getSheetByName(answer.name).getDataRange();
    range.getValues();
    range.getDisplayValues();
    range.setValues([['名前', '点数'], ['架空', 1]]);
    ss.insertSheet('履歴').appendRow([1, 2, 3]);
    env.c.SpreadsheetApp.flush();
    return input;
  };
  const {result, metrics} = meter.measure(() => meter.rpc('measurementProbe', '日本語'));
  assert.equal(result, '日本語');
  assert.deepEqual(metrics.sheets.answer.values, {calls: 1, cells: 4});
  assert.deepEqual(metrics.sheets.answer.display, {calls: 1, cells: 4});
  assert.deepEqual(metrics.sheets.answer.writes, {calls: 1, cells: 4});
  assert.deepEqual(metrics.sheets.management.writes, {calls: 1, cells: 3});
  assert.equal(metrics.bookOpens, 1);
  assert.equal(metrics.flushes, 1);
  assert.equal(metrics.rpcCalls, 1);
  assert.equal(metrics.responseBytes, 11);
});

test('ウォームアップ後は A/B の順序を交替し、組ごとの差を残す', async () => {
  const calls = [];
  const report = await runComparison({a: 'A', b: 'B', warmups: 2, rounds: 2}, async (source, context) => {
    calls.push([source, context.warmup]);
    return {steps: {example: {nodeMs: source === 'A' ? 4 : 2, metrics: {rpcCalls: 1}}}};
  });
  assert.deepEqual(calls, [
    ['A', true], ['B', true], ['B', true], ['A', true],
    ['A', false], ['B', false], ['B', false], ['A', false]
  ]);
  assert.deepEqual(report.pairs.map(pair => pair.order), [['A', 'B'], ['B', 'A']]);
  assert.deepEqual(report.pairs.map(pair => pair.delta.example.nodeMs), [-2, -2]);
  assert.deepEqual(report.summary.A.example.nodeMs, {median: 4, q1: 4, q3: 4, iqr: 0});
});
