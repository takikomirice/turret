import assert from 'node:assert/strict';
import {execFileSync, spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {deflateRawSync, inflateRawSync} from 'node:zlib';
import {plain} from '../tests/helpers/admin-environment.mjs';

const root = new URL('../', import.meta.url);
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'});

export function sourceAt(ref) {
  const revision = ref === 'WORKTREE' ? null : git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim();
  const files = ['Code.gs', 'Administration.gs', 'Setting.html', 'Scoring.html'];
  if (revision ? git('ls-tree', '--name-only', revision, '--', 'Ja.gs').trim() : existsSync(new URL('Ja.gs', root))) files.push('Ja.gs');
  return Object.fromEntries(files.map(file => [
    file, revision ? git('show', revision + ':' + file) : readFileSync(new URL(file, root), 'utf8')
  ]));
}

const cellCount = () => ({calls: 0, cells: 0});

export function createMeter(env, answers) {
  const observedBooks = new WeakSet();
  const observedSheets = new WeakSet();
  let current, currentCalls;

  const wrap = (object, method, hook) => {
    if (typeof object[method] !== 'function') return;
    const original = object[method];
    object[method] = function (...args) {
      return hook(() => original.apply(this, args), args);
    };
  };

  function observeSheet(sheet) {
    if (!sheet || observedSheets.has(sheet)) return sheet;
    observedSheets.add(sheet);
    const kind = answers.has(sheet) ? 'answer' : 'management';
    const count = (type, cells, call) => {
      if (current) {
        current.sheets[kind][type].calls++;
        current.sheets[kind][type].cells += cells;
      }
      return call();
    };
    wrap(sheet, 'getRange', (call, [, , height = 1, width = 1]) => {
      const range = call();
      const size = height * width;
      for (const [type, methods] of Object.entries({
        values: ['getValues', 'getValue'],
        display: ['getDisplayValues', 'getDisplayValue'],
        formulas: ['getFormulas', 'getFormula'],
        writes: ['setValues'],
        metadataReads: ['getNotes', 'getNote', 'getDataValidations'],
        metadataWrites: ['setNotes', 'setNote', 'setDataValidations', 'setNumberFormat', 'setFontWeight', 'setBackground', 'setWrap']
      })) {
        // 代替環境では setValue / setFormulas / clearContent は setValues に委譲する。
        for (const method of methods) wrap(range, method, readOrWrite => count(type, size, readOrWrite));
      }
      return range;
    });
    wrap(sheet, 'appendRow', (call, [row]) => count('writes', row.length, call));
    wrap(sheet, 'clear', call => count('writes', sheet.getLastRow() * sheet.getLastColumn(), call));
    wrap(sheet, 'deleteRow', call => count('writes', sheet.getLastColumn(), call));
    wrap(sheet, 'deleteRows', (call, [, rows]) => count('writes', rows * sheet.getLastColumn(), call));
    return sheet;
  }

  function observeBook(book) {
    if (!book || observedBooks.has(book)) return book;
    observedBooks.add(book);
    for (const method of ['getSheetByName', 'getSheetById', 'insertSheet']) {
      wrap(book, method, call => observeSheet(call()));
    }
    wrap(book, 'getSheets', call => call().map(observeSheet));
    return book;
  }

  for (const [method, counter] of [
    ['openById', 'bookOpens'], ['openByUrl', 'bookOpens'], ['getActiveSpreadsheet', 'activeBookGets']
  ]) {
    wrap(env.c.SpreadsheetApp, method, call => {
      if (current) current[counter]++;
      return observeBook(call());
    });
  }
  wrap(env.c.SpreadsheetApp, 'flush', call => {
    if (current) current.flushes++;
    return call();
  });
  wrap(env.c.ScriptApp, 'getProjectTriggers', call => {
    if (current) current.triggerListCalls++;
    return call();
  });
  observeBook(env.ss);
  answers.forEach(observeSheet);
  env.sheets.forEach(observeSheet);

  return {
    measure(action) {
      assert.equal(current, undefined, '計測区間の入れ子は未対応');
      const sheetMetrics = () => ({
        values: cellCount(), display: cellCount(), formulas: cellCount(), writes: cellCount(),
        metadataReads: cellCount(), metadataWrites: cellCount()
      });
      const metrics = current = {
        sheets: {answer: sheetMetrics(), management: sheetMetrics()},
        bookOpens: 0, activeBookGets: 0, flushes: 0, triggerListCalls: 0, rpcCalls: 0, requestBytes: 0, responseBytes: 0,
        classroomPosts: 0, notificationEmails: 0
      };
      const calls = [];
      currentCalls = calls;
      const postsBefore = env.posts?.length ?? 0, emailsBefore = env.emails?.length ?? 0;
      const start = performance.now();
      try {
        const result = action();
        const nodeMs = performance.now() - start;
        metrics.classroomPosts = (env.posts?.length ?? 0) - postsBefore;
        metrics.notificationEmails = (env.emails?.length ?? 0) - emailsBefore;
        return {result, nodeMs, metrics, calls};
      } finally {
        current = undefined;
        currentCalls = undefined;
      }
    },
    rpc(method, ...args) {
      const requestBytes = Buffer.byteLength(JSON.stringify(args));
      const start = performance.now();
      const response = env.c[method](...args);
      const nodeMs = performance.now() - start;
      const responseBytes = response === undefined ? 0 : Buffer.byteLength(JSON.stringify(response));
      if (current) {
        current.rpcCalls++;
        current.requestBytes += requestBytes;
        current.responseBytes += responseBytes;
        currentCalls.push({method, requestBytes, responseBytes, nodeMs});
      }
      return response;
    }
  };
}

function numericTree(value, reduce) {
  const first = value[0];
  if (typeof first === 'number') return reduce(value);
  return Object.fromEntries(Object.keys(first).map(key => [key, numericTree(value.map(item => item[key]), reduce)]));
}

function statistics(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const quantile = fraction => {
    const index = (sorted.length - 1) * fraction;
    const lower = Math.floor(index);
    return sorted[lower] + (index - lower) * (sorted[Math.ceil(index)] - sorted[lower]);
  };
  const q1 = quantile(0.25), q3 = quantile(0.75);
  return {median: quantile(0.5), q1, q3, iqr: q3 - q1};
}

function observable(trial) {
  const steps = Object.fromEntries(Object.entries(trial.steps).map(([name, {nodeMs, metrics}]) => [name, {nodeMs, metrics}]));
  if (trial.browserSteps) steps.browser = trial.browserSteps;
  return steps;
}

export async function runComparison({a, b, warmups, rounds}, run) {
  const pairs = [];
  const variants = b ? ['A', 'B'] : ['A'];
  for (let i = 0; i < warmups + rounds; i++) {
    const warmup = i < warmups;
    const index = warmup ? i : i - warmups;
    const order = index % 2 ? [...variants].reverse() : variants;
    const results = {};
    for (const label of order) results[label] = await run(label === 'A' ? a : b, {warmup, index, label});
    if (warmup) continue;
    const pair = {round: index + 1, order, ...results};
    if (b) pair.delta = numericTree([observable(results.A), observable(results.B)], ([left, right]) => right - left);
    pairs.push(pair);
  }
  const summary = Object.fromEntries(variants.map(label => [
    label, numericTree(pairs.map(pair => observable(pair[label])), statistics)
  ]));
  return {pairs, summary};
}

const gradeOperations = ['grade-preview', 'grade-corrections', 'grade-download'];
const operations = [...gradeOperations, 'scoring', 'administration', 'daily'];
const scenarios = ['normal', 'resubmission', 'same-day', 'date-correction'];
const scopes = ['all', 'class', 'lesson', 'class-lesson'];

function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

function blob(value, _mime, name) {
  const bytes = Buffer.from(value);
  return {getName: () => name, getBytes: () => bytes};
}

// Utilities.zip の代替。固定時刻、UTF-8 ファイル名、deflate の ZIP を作る。
function zip(files, name) {
  const parts = [], directory = [];
  let offset = 0, directorySize = 0;
  for (const file of files) {
    const filename = Buffer.from(file.getName()), bytes = file.getBytes(), data = deflateRawSync(bytes);
    const local = Buffer.alloc(30), central = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(33, 12); // DOS 日付で 1980-01-01。
    local.writeUInt32LE(crc32(bytes), 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(bytes.length, 22);
    local.writeUInt16LE(filename.length, 26);
    central.writeUInt32LE(0x02014b50);
    central.writeUInt16LE(20, 4);
    local.copy(central, 6, 4);
    central.writeUInt32LE(offset, 42);
    parts.push(local, filename, data);
    directory.push(central, filename);
    offset += local.length + filename.length + data.length;
    directorySize += central.length + filename.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directorySize, 12);
  end.writeUInt32LE(offset, 16);
  return blob(Buffer.concat([...parts, ...directory, end]), 'application/zip', name);
}

function downloadEntries(download) {
  const data = Buffer.from(download.base64, 'base64');
  if (download.mime === 'text/csv') return [[download.filename, data]];
  assert.equal(download.mime, 'application/zip');
  assert.equal(download.filename, '成績出力.zip');
  const entries = [];
  let offset = 0;
  while (data.readUInt32LE(offset) === 0x04034b50) {
    const size = data.readUInt32LE(offset + 18), nameLength = data.readUInt16LE(offset + 26);
    const start = offset + 30, body = start + nameLength + data.readUInt16LE(offset + 28);
    const compressed = data.subarray(body, body + size);
    const method = data.readUInt16LE(offset + 8);
    assert.ok(method === 0 || method === 8);
    const bytes = method === 8 ? inflateRawSync(compressed) : compressed;
    assert.equal(crc32(bytes), data.readUInt32LE(offset + 14), 'ZIP CRC');
    entries.push([data.toString('utf8', start, start + nameLength), bytes]);
    offset = body + size;
  }
  assert.equal(data.readUInt32LE(offset), 0x02014b50, 'ZIP 中央ディレクトリ');
  return entries;
}

function expectedCsv(rows) {
  return '\ufeff' + rows.map(row => row.map(value => {
    const cell = String(value ?? '');
    return /[",\r\n]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell;
  }).join(',')).join('\r\n') + '\r\n';
}

function checkDownload(download, classes) {
  assert.equal(download.mime, classes.length === 1 ? 'text/csv' : 'application/zip');
  assert.deepEqual(downloadEntries(download), classes.map(({name, rows}, index) => [
    (index + 1) + '-' + (String(name).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').slice(0, 80) || 'クラス') + '.csv',
    Buffer.from(expectedCsv(rows))
  ]));
}

function issueKey(issue) {
  return JSON.stringify([issue.type, issue.courseId ?? '', issue.date ?? '', issue.email ?? '',
    [...(issue.responseIds ?? issue.responses?.map(response => response.id) ?? (issue.response ? [issue.response.id] : []))].sort()]);
}

function checkPreview(preview, reference) {
  assert.deepEqual(plain(preview.classes), reference.classes, 'クラス・生徒・授業回別の成績');
  assert.deepEqual(Array.from(preview.issues, issueKey).sort(), reference.issues.map(issueKey).sort(), '要確認の回答 ID');
}

function correctedProfile(profile, preview, corrections) {
  const next = plain(profile);
  for (const correction of corrections) {
    if (correction.type === 'duplicate') {
      const ids = Object.keys(correction.assignments).sort();
      const issue = preview.issues.find(item => ['duplicate', 'assignment', 'adoption'].includes(item.type) && item.courseId === correction.courseId &&
        item.date === correction.date && item.email === correction.email &&
        JSON.stringify(Array.from(item.responses, row => row.id).sort()) === JSON.stringify(ids));
      assert.ok(issue, '採否を指定する重複が実プレビューにある');
      next.rules.duplicates.push({key: issue.key, fingerprint: issue.fingerprint, assignments: correction.assignments});
    } else {
      assert.equal(correction.type, 'date');
      const answer = preview.responses.find(row => row.id === correction.id);
      assert.ok(answer, '日付を補正する回答が実プレビューにある');
      next.rules.answers.push({id: answer.id, fingerprint: answer.fingerprint, to: correction.to, mode: correction.mode});
    }
  }
  return next;
}

function fixtureInput(env, profile, expected) {
  const config = JSON.parse(env.props.get('APP_CONFIG'));
  const emails = new Set(), dates = new Set(), byClass = {};
  let responses = 0;
  const courseBySheet = new Map();
  for (const {id, courseId} of config.formSources) {
    for (const sheet of env.books.get(id).getSheets()) {
      if (config.formSheetNamePrefix.some(prefix => sheet.getName().startsWith(prefix))) {
        courseBySheet.set(sheet, [id, courseId]);
      }
    }
  }
  const mapping = env.sheets.get('Response mapping')?.rows ?? [];
  const [headers = [], ...entries] = mapping;
  const sourceAt = headers.indexOf('Source spreadsheet ID'), sheetAt = headers.indexOf('Source sheet');
  const courseAt = Math.max(headers.indexOf('courseId'), headers.indexOf('Course ID'));
  for (const [sheet, [book, defaultCourse]] of courseBySheet) {
    const [header, ...rows] = sheet.rows;
    const entry = entries.find(row => row[sourceAt] === book && row[sheetAt] === sheet.name);
    const course = entry?.[courseAt] || defaultCourse;
    const email = header.indexOf(config.emailHeader), date = header.indexOf(profile.base.dateHeader);
    assert.ok(email >= 0 && date >= 0, '比較用のメール列と授業日列');
    const populated = rows.filter(row => row.some(value => value !== '' && value != null));
    byClass[course] = (byClass[course] ?? 0) + populated.length;
    responses += populated.length;
    for (const row of populated) {
      if (row[email]) emails.add(row[email]);
      if (row[date]) dates.add(String(row[date]));
    }
  }
  const counts = {students: emails.size, dates: dates.size, responses, classResponses: byClass};
  for (const [key, value] of Object.entries(counts)) {
    assert.deepEqual(value, expected.counts[key], '固定入力の検算 ' + key);
  }
  return {config, sourceSheets: new Set(courseBySheet.keys()), counts: {...expected.counts, ...counts}};
}

function selectScope(profile, expected, scope) {
  const scoped = plain(profile);
  if (scope.includes('class')) scoped.base.classIds = [expected.initial.classes[0].id];
  if (scope.includes('lesson')) scoped.base.end = scoped.base.start;
  return scoped;
}

function expectedScope(reference, profile) {
  const {classIds, start, end, leading} = profile.base;
  const selectCourse = id => !classIds.length || classIds.includes(id);
  const inPeriod = date => !date || ((!start || date >= start) && (!end || date <= end));
  const classes = reference.classes.filter(course => selectCourse(course.id)).map(course => {
    const indexes = course.rows[0].flatMap((header, i) => {
      const date = /^\d{4}\/\d{2}\/\d{2}/.exec(header)?.[0].replaceAll('/', '-');
      return i < leading.length || inPeriod(date) ? [i] : [];
    });
    return {...course, rows: course.rows.map(row => indexes.map(i => row[i]))};
  });
  return {classes, issues: reference.issues.filter(issue => selectCourse(issue.courseId) && inPeriod(issue.date))};
}

function checkResponses(preview, responses, profile) {
  const classIds = profile.base.classIds;
  const selected = classIds.length ? responses.filter(row => classIds.includes(row.courseId)) : responses;
  assert.deepEqual(plain(preview.responses.map(({id, courseId, email, date, value, submitted}) =>
    ({id, courseId, email, date, value, submitted}))), selected.map(({id, courseId, email, rawDate, score, submitted}) =>
    ({id, courseId, email, date: rawDate, value: score, submitted})), '回答 ID・元の授業日・点数');
}

function checkReminder(mail, expected) {
  assert.equal(mail.length, expected.messages, '通知メール件数');
  if (!mail.length) return;
  assert.equal(mail[0].to, expected.to, '通知先');
  const totals = mail[0].body.split('【全体集計】\n')[1];
  for (const [label, value] of Object.entries({
    未採点: expected.ungraded, 未送信: expected.pending, エラー: expected.errors, 重複の確認待ち: expected.duplicateReview
  })) {
    assert.match(totals, new RegExp('・' + label + '　：' + value + '件'), label);
  }
}

function checkPrepared(env, recipients) {
  const [headers, ...rows] = env.sheets.get('Feedback posts').rows;
  const columns = ['Source sheet', 'Source row', 'Email address', 'Course ID', 'studentId', '返信本文'].map(name => headers.indexOf(name));
  assert.ok(columns.every(index => index >= 0));
  assert.deepEqual(rows.map(row => columns.map(index => String(row[index]))),
    recipients.map(({sourceSheet, sourceRow, email, courseId, studentId, body}) =>
      [sourceSheet, String(sourceRow), email, courseId, studentId, body]), '送信準備の宛先・元回答・本文');
}

function checkSent(env, recipients, statusHeader) {
  const [headers, ...rows] = env.sheets.get('Feedback posts').rows;
  assert.ok(rows.every(row => row[headers.indexOf('Posting status')] === 'Posted'), '送信シートに完了状態を保存');
  for (const {id, sourceSheet, sourceRow} of recipients) {
    const [bookId] = JSON.parse(id);
    const sheet = env.books.get(bookId).getSheetByName(sourceSheet);
    assert.equal(sheet.rows[sourceRow - 1][sheet.rows[0].indexOf(statusHeader)], 'Posted', '元回答に完了状態を保存');
  }
}

function savedCorrection(env, profile, preview, corrections) {
  return {revision: env.c.gradeReadStore_().revision, action: 'draft', preview: true,
    profile: correctedProfile(profile, preview, corrections)};
}

export function runTrial({createFixture, source, operation, scenario, scope = 'all', saveSizes = [1, 25, 100]}) {
  const {env, profile, expected} = createFixture(scenario, {source});
  const {config, sourceSheets, counts} = fixtureInput(env, profile, expected);
  const meter = createMeter(env, sourceSheets);
  const steps = {};
  const run = (name, action) => {
    const {result, ...measurements} = meter.measure(action);
    steps[name] = measurements;
    return result;
  };
  const rpc = meter.rpc;
  const scoped = selectScope(profile, expected, scope);
  const verify = (preview, reference, settings = scoped) => {
    checkPreview(preview, expectedScope(reference, settings));
    checkResponses(preview, expected.responses, settings);
  };

  switch (operation) {
    case 'grade-preview': {
      const initial = run('open', () => rpc('gradeGetConsole'));
      assert.ok(initial.data.headers.includes(profile.base.valueHeader));
      assert.deepEqual(Array.from(initial.data.classes, row => row.id), expected.initial.classes.map(row => row.id));
      verify(run('preview', () => rpc('gradePreview', scoped, true)), expected.initial);
      verify(run('recheck', () => rpc('gradePreview', scoped, true)), expected.initial);
      break;
    }
    case 'grade-corrections': {
      const initial = env.c.gradePreview(scoped, true);
      verify(initial, expected.initial);
      const payload = savedCorrection(env, scoped, initial, expected.corrections);
      assert.equal(expected.corrections.length, 25, '一括適用する補正件数');
      const saved = run('apply', () => rpc('gradeSave', payload));
      verify(saved.preview, expected.corrected);
      assert.equal(saved.revision, env.c.gradeReadStore_().revision);
      assert.deepEqual(plain(saved.value.draft.rules), payload.profile.rules, '25件の補正が保存された');
      break;
    }
    case 'grade-download': {
      const effective = expected.corrections.length
        ? correctedProfile(profile, env.c.gradePreview(profile, true), expected.corrections) : profile;
      const possible = scope.includes('class') ? [scoped] : [scoped, {
        ...scoped, base: {...scoped.base, classIds: [expected.initial.classes[0].id]}
      }];
      Object.assign(env.c.Utilities, {newBlob: blob, zip, base64Encode: bytes => Buffer.from(bytes).toString('base64')});
      for (const baseProfile of possible) {
        const selected = {...baseProfile, rules: effective.rules};
        const preview = env.c.gradePreview(selected, true);
        verify(preview, expected.corrected, selected);
        const classes = expectedScope(expected.corrected, selected).classes;
        const download = run(classes.length === 1 ? 'csv' : 'zip', () => rpc('gradeDownload', selected, preview.revision));
        checkDownload(download, classes);
      }
      break;
    }
    case 'scoring': {
      const target = env.target;
      const targets = run('targets', () => {
        rpc('scoringGetConfig');
        return rpc('scoringGetTargets');
      });
      assert.equal(targets.length, sourceSheets.size, '回答タブの数');
      const load = (name, selection) => {
        const data = run(name, () => rpc('scoringGetInitData', {target: selection, reviewMode: 'summary'}));
        const ids = expected.responses.filter(row => {
          const [book, sheetId] = JSON.parse(row.id);
          return book === selection.spreadsheetId && sheetId === selection.sheetId;
        });
        assert.equal(data.rows.length, ids.length, '採点一覧の回答行数');
        return data;
      };
      const loaded = load('open', target);
      const other = targets.find(row => row.sheetId !== target.sheetId || row.spreadsheetId !== target.spreadsheetId);
      if (other) load('switch', other);
      const answer = env.books.get(target.spreadsheetId).getSheets().find(sheet => sheet.sheetId === target.sheetId);
      env.c.scoringManagementColumn_(answer, true);
      let rowNumber = 2;
      for (const size of saveSizes) {
        assert.ok(rowNumber + size - 1 <= answer.getLastRow());
        const rows = Array.from({length: size}, () => ({
          rowNumber: rowNumber++, configRevision: loaded.configRevision, scores: [4, '', '', '', ''], comment: '架空の講評'
        }));
        const saved = run('save-' + size, () => rpc('scoringSaveRows', {target, rows, refreshDisplays: true}));
        assert.equal(saved.ok, true, JSON.stringify(saved.results));
        assert.equal(saved.displayRefresh.rows.length, size);
        for (const row of rows) {
          const index = row.rowNumber - 1;
          assert.equal(String(answer.rows[index][answer.rows[0].indexOf(config.scoreSourceHeader)]), '4', '保存した点数');
          assert.ok(answer.rows[index].includes('架空の講評'), '保存した講評');
        }
      }
      break;
    }
    case 'administration': {
      env.useActualAutomation();
      // 正解表と同じ長さの送信履歴を用意してから、管理画面の読取を測る。
      seedSendHistory(env, config, expected.delivery.recipients);
      const refresh = name => run(name, () => ({
        data: rpc('getAdminConsoleData'), automation: rpc('getAutomationState')
      }));
      const initial = refresh('open');
      const messageTemplate = '計測用：＜score＞';
      const updated = run('save', () => rpc('saveSetupSections', {template: {messageTemplate}}, initial.data.revision));
      assert.equal(updated.ok, true);
      const refreshed = refresh('refresh');
      assert.equal(refreshed.data.config.messageTemplate, messageTemplate);
      assert.equal(initial.data.counts.students, counts.students);
      assert.equal(initial.data.counts.sendRows, expected.delivery.recipients.length);
      assert.equal(initial.data.counts.pendingSend, Math.ceil(expected.delivery.recipients.length / 3));
      assert.equal(initial.data.counts.reviewSend, Math.floor(expected.delivery.recipients.length / 3));
      assert.deepEqual(plain(refreshed.data.counts), plain(initial.data.counts), '設定保存前後の管理件数');
      assert.equal(refreshed.data.recoveryRequired, false);
      assert.equal(refreshed.automation.enabled, false);
      assert.equal(refreshed.automation.triggers.length, 0);
      break;
    }
    case 'daily': {
      if (expected.corrections.length) {
        const before = env.c.gradePreview(profile, true);
        env.c.gradeSave(savedCorrection(env, profile, before, expected.corrections));
      }
      const {emails: mail, posts} = env;
      let mailOffset = mail.length;
      const checkMail = reference => {
        checkReminder(mail.slice(mailOffset), reference);
        mailOffset = mail.length;
      };
      const delivery = expected.delivery;
      run('reminder-initial', () => env.c.remindUngradedAndErrors());
      checkMail(delivery.initialReminder);
      run('prepare', () => env.c.prepareSendData());
      checkPrepared(env, delivery.recipients);
      run('reminder-prepared', () => env.c.remindUngradedAndErrors());
      checkMail(delivery.afterPrepareReminder);
      run('send', () => env.c.sendMessages());
      assert.deepEqual(plain(posts).map(({courseId, studentId, text}) => [courseId, studentId, text]),
        delivery.recipients.map(({courseId, studentId, name, body}) => [courseId, studentId, name + 'さんへ(個別メッセージ)\n\n' + body]),
        'Classroom への個別投稿');
      checkSent(env, delivery.recipients, config.formStatusHeader);
      run('send-retry', () => env.c.sendMessages());
      assert.equal(posts.length, delivery.posts, '再試行で二重投稿しない');
      run('reminder-sent', () => env.c.remindUngradedAndErrors());
      checkMail(delivery.afterSendReminder);
      break;
    }
    default: throw new Error('未知の操作 ' + operation);
  }
  return {input: counts, expectedMatched: true, steps};
}

function seedSendHistory(env, config, recipients) {
  const classes = new Map(env.sheets.get('Classes').rows.slice(1).map(([name, id]) => [id, name]));
  const headers = ['Source spreadsheet ID', 'Source sheet', 'Source row', 'No', 'Email address', 'Name', 'Class name', 'Course ID',
    'studentId', 'Posting status', ...config.fields.map(field => field.sourceHeader), config.replyBodyHeader];
  const rows = recipients.map(({id, sourceSheet, sourceRow, email, name, courseId, studentId, body}, index) => [
    JSON.parse(id)[0], sourceSheet, sourceRow, index + 1, email, name, classes.get(courseId), courseId,
    studentId, ['', 'Posted', 'Posting unconfirmed'][index % 3], ...config.fields.map(() => ''), body
  ]);
  env.ss.insertSheet('Feedback posts').rows = [headers, ...rows];
}

const returnHistoryCount = 60;

function seedReturnHistory(env) {
  const records = Array.from({length: returnHistoryCount}, (_, i) => {
    const id = 'benchmark-return-' + (i + 1);
    return ['announcement', id, JSON.stringify({schema: 1, kind: 'announcement', id, stage: 'posted',
      title: '架空の返却 ' + (i + 1), postId: id, postedAt: '2026-09-14T03:00:00Z',
      ownerSpreadsheetId: env.ss.getId(), ownerScriptId: env.c.ScriptApp.getScriptId()})];
  });
  env.c.managedSheet_(true).getRange(2, 1, records.length, 3).setValues(records);
}

// Chrome 内に google.script.run の通信境界だけを用意し、その版の HTML で操作する。
function browserBridge() {
  localStorage.clear();
  const state = window.__benchRpc = {pending: 0, calls: 0, requestBytes: 0, responseBytes: 0, completed: {}, trace: []};
  const start = performance.now(), encoder = new TextEncoder(), replies = new Map();
  window.__benchStart = start;
  window.__benchReply = (id, payload) => {
    const [entry, success, failure] = replies.get(id);
    const {method} = entry;
    replies.delete(id);
    state.pending--;
    state.completed[method] = (state.completed[method] ?? 0) + 1;
    entry.completedMs = performance.now() - start;
    entry.responseBytes = payload.value === undefined ? 0 : encoder.encode(JSON.stringify(payload.value)).length;
    state.responseBytes += entry.responseBytes;
    if (payload.error) {
      entry.error = payload.error;
      state.error = method + ': ' + payload.error;
      failure?.({message: payload.error});
    } else {
      success?.(payload.value);
    }
  };
  const runner = (success, failure) => new Proxy({}, {get(_object, method) {
    if (method === 'withSuccessHandler') return handler => runner(handler, failure);
    if (method === 'withFailureHandler') return handler => runner(success, handler);
    return (...args) => {
      const startMs = performance.now() - start;
      const id = ++state.calls;
      state.pending++;
      const requestBytes = encoder.encode(JSON.stringify(args)).length;
      state.requestBytes += requestBytes;
      const entry = {id, method, startMs, requestBytes};
      state.trace.push(entry);
      replies.set(id, [entry, success, failure]);
      window.__benchSend(JSON.stringify({id, method, args}));
    };
  }});
  window.google = {script: {get run() { return runner(); }, host: {close() {}}}};
}

const browserRpcs = new Set([
  'getWebConsoleBootstrap', 'getAdminConsoleData', 'getAdminConsoleSnapshot', 'getAutomationState', 'getFormConsoleData',
  'saveSetupSection', 'saveSetupSections', 'previewMessageTemplate', 'previewAdminMessage', 'runAdminAction',
  'gradeGetConsole', 'gradePreview', 'gradeSave', 'gradeDownload', 'gradeResponseDetails',
  'scoringGetBootstrap', 'scoringGetConfig', 'scoringGetTargets', 'scoringGetSetup', 'scoringGetInitData',
  'scoringGetRuleTemplates', 'scoringGetRules', 'scoringSaveRows'
]);

export async function startBrowser(executable, {rpcDelayMs = 0, targetListDelayMs = 0} = {}) {
  const profile = mkdtempSync(join(realpathSync(tmpdir()), 'turret-benchmark-'));
  const child = spawn(executable, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-networking', '--no-default-browser-check',
    '--remote-debugging-pipe', '--user-data-dir=' + profile, 'about:blank'
  ], {cwd: profile, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'], windowsHide: true});
  const pending = new Map();
  let nextId = 0, trial = 0, backend, sessionId, onLoad, stderr = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr = (stderr + chunk).slice(-2500); });
  const failPending = error => {
    for (const finish of pending.values()) finish({error});
    pending.clear();
  };
  child.on('error', failPending);
  child.on('exit', () => failPending(new Error('Chrome が終了しました。\n' + stderr.trim())));
  child.stdio[3].on('error', failPending);
  function close() {
    child.stdio[3].destroy();
    child.stdio[4].destroy();
    child.kill();
    assert.equal(realpathSync(profile), profile, '削除対象はこの試行で作成した一時プロファイル');
    rmSync(profile, {recursive: true, force: true, maxRetries: 8, retryDelay: 150});
  }
  try {
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++nextId;
      const timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error('Chrome の応答待ちがタイムアウト: ' + method));
      }, 30000);
      pending.set(id, message => {
        clearTimeout(timeout);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
      });
      child.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + '\0');
    });
    const handle = message => {
      if (message.id) {
        pending.get(message.id)?.(message);
        pending.delete(message.id);
      } else if (message.method === 'Page.loadEventFired') {
        onLoad?.();
      } else if (message.method === 'Runtime.bindingCalled' && message.params.name === '__benchSend') {
        const {id, method, args} = JSON.parse(message.params.payload);
        let payload;
        try {
          assert.ok(browserRpcs.has(method), '計測で扱う RPC: ' + method);
          const value = backend.c[method](...args);
          payload = {value};
        } catch (error) {
          payload = {error: String(error.message ?? error)};
        }
        const reply = () => call('Runtime.evaluate', {contextId: message.params.executionContextId,
          expression: 'window.__benchReply(' + id + ',' + JSON.stringify(payload) + ')'}).catch(() => {});
        // 採点対象一覧が遅い場合に、講評ルールの取得に影響するかを比べる。
        const delay = rpcDelayMs + (method === 'scoringGetTargets' || method === 'scoringGetSetup' ? targetListDelayMs : 0);
        if (delay) setTimeout(reply, delay);
        else reply();
      }
    };
    let buffer = '';
    child.stdio[4].setEncoding('utf8').on('data', chunk => {
      buffer += chunk;
      let index;
      while ((index = buffer.indexOf('\0')) >= 0) {
        const message = buffer.slice(0, index);
        buffer = buffer.slice(index + 1);
        if (message) handle(JSON.parse(message));
      }
    });
    const {product: version} = await call('Browser.getVersion');
    const {targetInfos} = await call('Target.getTargets');
    const {targetId} = targetInfos.find(target => target.type === 'page') ?? await call('Target.createTarget', {url: 'about:blank'});
    ({sessionId} = await call('Target.attachToTarget', {targetId, flatten: true}));
    await call('Page.enable');
    await call('Page.setDownloadBehavior', {behavior: 'allow', downloadPath: join(profile, 'downloads')});
    await call('Runtime.enable');
    await call('Runtime.addBinding', {name: '__benchSend'});
    await call('Page.addScriptToEvaluateOnNewDocument', {source: '(' + browserBridge.toString() + ')();'});
    const htmlPath = join(profile, 'trial.html');
    return {
      version, close,
      async run(html, env, input) {
        backend = env;
        writeFileSync(htmlPath, html);
        // 初回の対象一覧と回答表示は、ページの load 通知より前に使えることがある。
        const {identifier} = await call('Page.addScriptToEvaluateOnNewDocument', {source: `
          window.addEventListener('DOMContentLoaded', () => {
            window.__benchResult = (${browserSequence})(${JSON.stringify(input)});
            window.__benchResult.catch(() => {});
          }, {once: true});`});
        const loaded = new Promise(resolve => {
          onLoad = () => {
            clearTimeout(timeout);
            onLoad = undefined;
            resolve(true);
          };
          const timeout = setTimeout(() => {
            onLoad = undefined;
            resolve(false);
          }, 15000);
        });
        try {
          const url = pathToFileURL(htmlPath).href + '?run=' + (++trial);
          const navigation = await call('Page.navigate', {url});
          assert.ok(!navigation.errorText, navigation.errorText);
          assert.ok(await loaded, '計測画面を読み込めませんでした。');
          const result = await call('Runtime.evaluate', {returnByValue: true, awaitPromise: true,
            expression: 'window.__benchResult'});
          if (result.exceptionDetails) throw Error(result.result.description ?? result.exceptionDetails.text);
          return result.result.value;
        } finally {
          await call('Page.removeScriptToEvaluateOnNewDocument', {identifier});
        }
      }
    };
  } catch (error) {
    close();
    throw error;
  }
}

export async function browserSequence({operation, profile, corrections, config, saveSizes, feedback, initialScoringRow = 2}) {
  const meters = {};
  const rpc = window.__benchRpc;
  const find = selector => document.querySelector(selector);
  const enabled = element => element && !element.disabled;
  const click = selector => {
    const element = find(selector);
    if (!element || element.disabled) throw Error('操作できません: ' + selector);
    element.click();
  };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (ready, settled = true, name = '') => {
    const deadline = performance.now() + 10000;
    while (!ready() || (settled && rpc.pending)) {
      if (rpc.error) throw Error(rpc.error);
      if (performance.now() >= deadline) throw Error('操作完了待ち ' + name + ': ' + JSON.stringify(rpc));
      await frame();
    }
    if (rpc.error) throw Error(rpc.error);
  };
  const counters = ['calls', 'requestBytes', 'responseBytes'];
  const measure = async (name, action, ready, settled = true) => {
    const before = action ? counters.map(key => rpc[key]) : [0, 0, 0];
    const start = action ? performance.now() : window.__benchStart;
    action?.();
    await wait(ready, settled, name);
    if (settled) {
      await frame();
      await frame();
    }
    const end = performance.now();
    meters[name] = {browserMs: end - start, startMs: start - window.__benchStart, endMs: end - window.__benchStart,
      calls: rpc.calls - before[0],
      requestBytes: rpc.requestBytes - before[1], responseBytes: rpc.responseBytes - before[2]};
  };
  if (operation === 'scoring') {
    const select = find('#sheetSelect');
    const shots = () => rpc.completed.scoringGetInitData ?? 0;
    const row = () => Number(find('#rowIndex').textContent) || 0;
    const answerReady = () => row() >= 2 && enabled(find('.score-input'));
    const targets = measure('target-list', null, () => enabled(select) && !!select.value && select.options.length > 0, false);
    const firstAnswer = measure('first-answer', null, () => answerReady() && row() === initialScoringRow, false);
    const open = measure('open', null, () => shots() > 0 && answerReady());
    const feedbackReady = async () => {
      if (!feedback) return;
      await firstAnswer;
      const input = find('#ruleOutInput1');
      const original = input.value;
      const button = '#reapplyRulesBtn';
      await measure('feedback-ready', null, () => {
        if (!enabled(input) || !enabled(find(button)) || !find('#rulesSummary .rule-output')) return false;
        input.value = '';
        click(button);
        if (input.value !== feedback) throw Error('再評価で計測用の講評が得られませんでした。');
        return true;
      }, false);
      input.value = original;
    };
    await Promise.all([targets, firstAnswer, open, feedbackReady()]);
    const target = select.value;
    const draftKey = 'turretScoringDraft:v1:' + config.bookId + ':' + target;
    const choose = index => {
      select.selectedIndex = index;
      select.dispatchEvent(new Event('change', {bubbles: true}));
    };
    if (select.options.length > 1) {
      const prior = shots();
      await measure('switch', () => choose(1), () => shots() > prior && answerReady(), false);
      // 再評価で生じた最初のタブの一時下書きを、保存件数の計測へ持ち込まない。
      if (feedback) window.localStorage.removeItem(draftKey);
      choose(0);
      await wait(() => shots() > prior + 1 && answerReady());
    }
    const initialRow = row();
    if (initialScoringRow > 2) {
      click('#btnPrev');
      await wait(() => answerReady() && row() === initialRow - 1, false, '末行の前へ');
    }
    const beforeNext = row();
    await measure('next', () => click('#btnNext'), () => answerReady() && row() === beforeNext + 1, false);
    const beforeReload = shots();
    await measure('reload', () => click('#applyStartBtn'), () => shots() > beforeReload && answerReady() && row() === initialRow, false);
    if (feedback) window.localStorage.removeItem(draftKey);
    let rowNumber = 2;
    for (const size of saveSizes) {
      const draft = {};
      for (let i = 0; i < size; i++) draft[rowNumber++] = {scores: [4, '', '', '', ''], comment: '架空の講評', ruleOutputs: [], revision: 'benchmark'};
      window.localStorage.setItem(draftKey, JSON.stringify(draft));
      await measure('save-' + size, () => click('#btnFlush'), () => !window.localStorage.getItem(draftKey) && !find('#btnFlush').disabled);
    }
  } else {
    const ready = () => !!state.data && !state.busy;
    if (operation === 'administration') {
      await measure('open', null, ready);
      const history = '#formReturnDetails';
      const closed = () => ready() && enabled(find('[data-step="publish"]')) &&
        find(history + ' > summary') && !find(history).open;
      await measure('maintenance-closed', () => click('[data-panel="maintenance"]'), closed, false);
      await measure('history-expand', () => click(history + ' > summary'), () => ready() && find(history)?.open &&
        enabled(find(history + ' [data-form-command="next-page"]')), false);
      click('[data-panel="setup"]');
      click('[data-step="template"]');
      find('#messageTemplate').value = '計測用：＜score＞';
      await measure('save-refresh', () => click('[data-save="template"]'), () => ready() &&
        enabled(find('#messageTemplate')) && state.data.config.messageTemplate === '計測用：＜score＞');
      click('[data-panel="manual"]');
      const manualReady = () => ready() && state.panel === 'manual' && enabled(find('[data-action="prepare"]'));
      await wait(manualReady);
      await measure('action-refresh', () => click('[data-action="prepare"]'), () =>
        manualReady() && (rpc.completed.runAdminAction ?? 0) === 1);
    } else {
      await wait(ready);
      const next = '[data-grade-action="next"]';
      await measure('open', () => click('[data-panel="grades"]'), () => gradeUI.loaded && ready() &&
        enabled(find('#gradeStart')) && enabled(find(next)), false);
      gradeUI.profile = profile;
      gradeUI.step = operation === 'grade-preview' ? 3 : 4;
      render();
      const analyze = () => click('[data-grade-action="analyze"]');
      const previewReady = () => !!gradeUI.result && ready() && enabled(find('#gradeCourse')) &&
        enabled(find('[data-grade-action="analyze"]'));
      await measure('preview', operation === 'grade-preview' ? () => click(next) : analyze, previewReady, false);
      const choose = value => {
        const select = find('#gradeCourse');
        select.value = value;
        select.dispatchEvent(new Event('change', {bubbles: true}));
      };
      if (operation === 'grade-preview') {
        const prior = gradeUI.result;
        await measure('recheck', analyze, () => gradeUI.result !== prior && previewReady(), false);
        const other = [...find('#gradeCourse').options].find(option => option.value !== gradeUI.course);
        if (other) {
          const switched = () => {
            if (!previewReady() || gradeUI.course !== other.value) return false;
            if (gradeUI.step !== 6) return true;
            const row = gradeUI.result.classes.find(course => course.id === other.value)?.rows[1];
            return row?.every((cell, index) =>
              find('.grade-preview tbody tr:first-child td:nth-child(' + (index + 1) + ')')?.textContent === String(cell));
          };
          await measure('class-switch', () => choose(other.value), switched, false);
        }
      } else if (operation === 'grade-download') {
        gradeUI.step = 6;
        render();
        await measure('download', () => click('[data-grade-action="download"]'), () => !!find('#gradeDownloadLink a') && ready());
      } else {
        const duplicate = corrections[0].type === 'duplicate';
        gradeUI.step = duplicate ? 5 : 4;
        for (const correction of corrections) {
          const action = duplicate ? 'duplicate-rule' : 'answer-rule';
          const item = duplicate ? gradeUI.result.issues.find(issue => issue.email === correction.email && issue.date === correction.date)
            : gradeUI.result.responses.find(response => response.id === correction.id);
          if (!item) throw Error('補正の対象がありません。');
          const draft = duplicate ? {assignments: Object.fromEntries(Object.entries(correction.assignments).map(([id, slot]) => [id, String(slot)]))}
            : {date: correction.to, mode: correction.mode};
          gradeUI.corrections.set(gradeCorrectionKey(action, item), {...draft, selected: true});
        }
        render();
        const original = gradeUI.course;
        const other = [...find('#gradeCourse').options].find(option => option.value !== original);
        if (other) {
          await measure('switch-away', () => choose(other.value), () => gradeUI.course === other.value);
          await measure('switch-back', () => choose(original), () => gradeUI.course === original);
        }
        const prior = gradeUI.result;
        await measure('apply', () => click('#gradeApplyCorrections'), () => gradeUI.result !== prior && ready());
        if (gradeUI.result.issues.length || gradeUI.corrections.size) throw Error('補正結果が一致しません。');
      }
    }
  }
  await wait(() => true);
  const calls = rpc.trace;
  const counts = {};
  for (const {method} of calls) counts[method] = (counts[method] ?? 0) + 1;
  return {steps: meters, rpc: {calls, counts}};
}

export async function runBrowserTrial({browser, createFixture, source, operation, scenario, scope = 'all', saveSizes = [1, 25, 100],
  templateRules = 0, templateTextLength = 40, startFromLast = false}) {
  const {env, profile, expected} = createFixture(scenario, {source});
  const scoped = selectScope(profile, expected, scope);
  const config = JSON.parse(env.props.get('APP_CONFIG'));
  config.bookId = env.ss.getId();
  const input = {};
  let feedback = '';
  let initialScoringRow = 2;
  if (operation === 'administration') {
    env.useActualAutomation();
    seedSendHistory(env, config, expected.delivery.recipients);
    seedReturnHistory(env);
    input.returnHistoryCount = returnHistoryCount;
  }
  if (operation === 'scoring') {
    env.c.scoringManagementColumn_(env.answer, true);
    const name = templateRules ? '計測用テンプレート' : '';
    if (name) {
      const sample = '計測用講評';
      feedback = sample.repeat(Math.ceil(templateTextLength / sample.length)).slice(0, templateTextLength);
      const rules = Array.from({length: templateRules}, (_, i) => ({
        conditions: [i + 1 === templateRules ? '' : String(1000 + i), '', '', '', ''], outputs: [feedback, '', '']
      }));
      env.c.scoringSaveTemplateTable({revision: env.c.scoringGetTemplateTable().revision, templates: [{name, rules}]});
    }
    env.c.scoringSetConfig({...env.c.scoringGetConfig(), ruleTemplateId: name, startRow: 2, startFromLastRow: startFromLast});
    initialScoringRow = startFromLast ? env.answer.getLastRow() : 2;
    Object.assign(input, {startRow: 2, startFromLast, initialScoringRow, templateRules, templateTextLength: feedback.length});
  }
  if (gradeOperations.includes(operation)) {
    input.classes = scoped.base.classIds.length || expected.initial.classes.length;
    input.corrections = expected.corrections.length;
  }
  if (operation === 'grade-download') {
    if (expected.corrections.length) {
      scoped.rules = correctedProfile(profile, env.c.gradePreview(profile, true), expected.corrections).rules;
    }
    Object.assign(env.c.Utilities, {newBlob: blob, zip, base64Encode: bytes => Buffer.from(bytes).toString('base64')});
  }
  const result = await browser.run(source[operation === 'scoring' ? 'Scoring.html' : 'Setting.html'], env,
    {operation, profile: scoped, corrections: expected.corrections, config, saveSizes, feedback, initialScoringRow});
  return {...result, input};
}

const help = `使用方法: node benchmarks/turret-performance.mjs [オプション]
  --a <ref|WORKTREE>  A のソース (既定 WORKTREE)
  --b <ref|WORKTREE>  B のソース (省略時は A のみ)
  --operation <名前>  ${operations.join(', ')} (複数指定可、既定は全操作)
  --scenario <条件>   ${scenarios.join(', ')}
                    (既定: grade-corrections は resubmission、その他は normal)
  --scope <範囲>      ${scopes.join(', ')} (既定 all、成績プレビュー・ダウンロード)
  --warmups <回数>    ウォームアップの各版の回数 (A/B は既定 2、A のみは 0)
  --rounds <回数>     記録する組数 (A/B は既定 10、A のみは 1)
  --browser <path>   Chrome/Chromium の実行ファイル (指定時は実際の HTML も計測)
  --rpc-delay-ms 100  Chrome への各 RPC の応答に固定 100 ms を追加 (既定 0)
  --target-list-delay-ms <ms>  採点対象一覧の RPC にだけ待ち時間を追加 (既定 0)
  --template-rules <件数>       Chrome の採点テンプレのルール数 (0〜500、既定 0 は未選択)
  --template-text-length <文字数> ルールごとの講評の長さ (1〜10000、既定 40)
  --start-from-last  Chrome の採点画面で末行から開始 (既定は開始行 2)
  --help             この表示

例: node benchmarks/turret-performance.mjs --a 2b759b3 --b WORKTREE --operation grade-preview
結果は JSON。delta は B - A。ブラウザーの startMs / endMs / completedMs はページ初期化からの経過。通信先はローカル代替環境。`;

function parseOptions(args) {
  const {values} = parseArgs({args, options: {
    a: {type: 'string', default: 'WORKTREE'}, b: {type: 'string'},
    operation: {type: 'string', multiple: true}, scenario: {type: 'string'},
    scope: {type: 'string', default: 'all'}, warmups: {type: 'string'}, rounds: {type: 'string'},
    help: {type: 'boolean'}, browser: {type: 'string'}, 'rpc-delay-ms': {type: 'string'}, 'target-list-delay-ms': {type: 'string'},
    'template-rules': {type: 'string'}, 'template-text-length': {type: 'string'}, 'start-from-last': {type: 'boolean'}
  }});
  const requested = values.operation ?? operations;
  const number = (name, fallback, minimum) => {
    if (values[name] === undefined) return fallback;
    const count = Number(values[name]);
    if (!/^\d+$/.test(values[name]) || !Number.isSafeInteger(count) || count < minimum) {
      throw new Error('--' + name + ' は ' + minimum + ' 以上の整数を指定してください。');
    }
    return count;
  };
  if (requested.some(operation => !operations.includes(operation))) throw new Error('未知の --operation');
  if (values.scenario && !scenarios.includes(values.scenario)) throw new Error('未知の --scenario');
  if (!scopes.includes(values.scope)) throw new Error('未知の --scope');
  if (values.scenario === 'normal' && requested.includes('grade-corrections')) {
    throw new Error('grade-corrections 用の補正がある --scenario を指定してください。');
  }
  const rpcDelayMs = number('rpc-delay-ms', 0, 0);
  const targetListDelayMs = number('target-list-delay-ms', 0, 0);
  const templateRules = number('template-rules', 0, 0);
  const templateTextLength = number('template-text-length', 40, 1);
  if (![0, 100].includes(rpcDelayMs)) throw new Error('--rpc-delay-ms は 0 または 100 を指定してください。');
  if (targetListDelayMs > 5000) throw new Error('--target-list-delay-ms は 5000 以下を指定してください。');
  if (templateRules > 500) throw new Error('--template-rules は 500 以下を指定してください。');
  if (templateTextLength > 10000) throw new Error('--template-text-length は 10000 以下を指定してください。');
  if (!values.browser && (rpcDelayMs || targetListDelayMs || templateRules || values['start-from-last'] || values['template-text-length'])) {
    throw new Error('ブラウザー用の計測条件には --browser が必要です。');
  }
  return {...values, requested: [...new Set(requested)], warmups: number('warmups', values.b ? 2 : 0, 0),
    rounds: number('rounds', values.b ? 10 : 1, 1), rpcDelayMs, targetListDelayMs, templateRules, templateTextLength,
    startFromLast: values['start-from-last'] ?? false};
}

async function main(args) {
  const options = parseOptions(args);
  if (options.help) {
    console.log(help);
    return;
  }
  const {createPerformanceFixture: createFixture} = await import('../tests/helpers/turret-performance-fixtures.mjs');
  const entries = [['A', options.a]];
  if (options.b) entries.push(['B', options.b]);
  const versions = Object.fromEntries(entries.map(([label, ref]) => {
    const revision = git('rev-parse', '--verify', '--end-of-options', (ref === 'WORKTREE' ? 'HEAD' : ref) + '^{commit}').trim();
    const source = sourceAt(ref === 'WORKTREE' ? ref : revision);
    const sha256 = createHash('sha256').update(JSON.stringify(source)).digest('hex');
    return [label, {ref, revision, source, sha256}];
  }));
  const report = {
    node: process.version, platform: process.platform, arch: process.arch, browser: null,
    versions: Object.fromEntries(Object.entries(versions).map(([label, {source, ...version}]) => [label, version])),
    warmups: options.warmups, rounds: options.rounds,
    measurement: {spreadsheet: '代替サービスの API 呼び出しと対象セル', transfer: 'RPC の JSON を UTF-8 で計測',
      browser: 'クリック・変更または画面初期化から、対象の操作ができるまで',
      rpcDelayMs: options.rpcDelayMs, targetListDelayMs: options.targetListDelayMs},
    operations: {}
  };
  const browser = options.browser ? await startBrowser(options.browser, options) : null;
  report.browser = browser?.version ?? null;
  try {
    for (const operation of options.requested) {
      const scope = ['grade-preview', 'grade-download'].includes(operation) ? options.scope : 'all';
      const scenario = options.scenario ?? (operation === 'grade-corrections' ? 'resubmission' : 'normal');
      const result = await runComparison(options, async (_ref, {label, index, warmup}) => {
        try {
          const trial = {createFixture, source: versions[label].source, operation, scenario, scope};
          const result = runTrial(trial);
          if (browser && operation !== 'daily') {
            const {steps, rpc, input} = await runBrowserTrial({...options, ...trial, browser});
            result.browserSteps = steps;
            result.browserRpc = rpc;
            result.browserInput = input;
          }
          return result;
        } catch (error) {
          throw new Error(operation + ' / ' + scenario + ' / ' + scope + ' / ' + label + ' / ' +
            (warmup ? 'warmup ' : 'round ') + (index + 1), {cause: error});
        }
      });
      report.operations[operation] = {scope, scenario, ...result};
    }
  } finally {
    browser?.close();
  }
  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.slice(2));
}
