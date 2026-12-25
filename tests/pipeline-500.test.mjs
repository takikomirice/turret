import {assertRecovery} from './helpers/assert-recovery.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harness, sheet, plain, completeConfig } from './backend-harness.mjs';

function pipeline(count = 500, { uncachedStatusUpdates = false } = {}) {
  const h = harness(), c = h.context, config = plain(completeConfig(c));
  config.fields[0].type = 'score_grade';
  config.gradeScale = [{ from: '5', to: '優' }, { from: '4', to: '良' }];
  config.messageTemplate = '＜student_name＞：＜grade＞';
  h.properties.set('APP_CONFIG', JSON.stringify(config));
  const students = [['No', 'Email address', 'Name', 'Class name', 'Course ID', 'studentId']];
  const source = sheet([['Email', 'Name', 'Status', 'Grade']]);
  source.getName = () => 'Responses 1';
  for (let i = 1; i <= count; i++) {
    students.push([i, `student${i}@example.com`, `生徒${i}`, 'Class A', 'course-a', `student-${i}`]);
    source.rows.push([`student${i}@example.com`, `生徒${i}`, '', i % 2 ? 5 : 4]);
  }
  h.sheets.set('Students', sheet(students));
  const calls = { opens: 0, headers: 0, flushes: 0, posts: [], checkpoints: 0 }, missing = { sheet: false };
  const sourceRange = source.getRange.bind(source);
  source.getRange = (r, col, height = 1, width = 1) => {
    const range = sourceRange(r, col, height, width);
    if (r === 1 && height === 1) {
      const read = range.getDisplayValues;
      range.getDisplayValues = () => { calls.headers++; return read(); };
    }
    return range;
  };
  c.SpreadsheetApp.openById = id => {
    assert.equal(id, config.formSources[0].id); calls.opens++;
    return { getSheets: () => missing.sheet ? [] : [source], getSheetByName: () => missing.sheet ? null : source };
  };
  c.SpreadsheetApp.flush = () => { calls.flushes++; };
  c.Utilities = { sleep() {} };
  c.Classroom.Courses.Announcements = { create: (data, course) => {
    const index = Number(data.individualStudentsOptions.studentIds[0].split('-')[1]);
    const send = h.sheets.get('Feedback posts'), statusColumn = send.rows[0].indexOf('Posting status');
    assert.equal(send.rows[index][statusColumn], 'Posting unconfirmed');
    assert.ok(calls.flushes > calls.lastPostFlush);
    calls.lastPostFlush = calls.flushes;
    calls.checkpoints++;
    calls.posts.push({ data: plain(data), course });
    return { id: 'post-' + index };
  } };
  calls.lastPostFlush = 0;
  if (uncachedStatusUpdates) {
    c.writePreparationStatuses_ = (config,cache,updates) => {
      for (const u of updates) c.updateFormStatus_(config,u.srcSsId,u.srcSheetName,u.srcRow,u.srcState);
    };
    const update = c.updateFormStatus_;
    // Exercise the backward-compatible uncached call path as the I/O baseline.
    c.updateFormStatus_ = (config, id, name, row, status) => update(config, id, name, row, status);
  }
  return { ...h, c, source, config, calls, missing };
}

test('500 rows retain recipients, configured content and every send checkpoint with one source open per phase', t => {
  const e = pipeline();
  e.c.prepareSendData();
  const afterPrepare = { opens: e.calls.opens, headers: e.calls.headers };
  e.c.sendMessages();
  assert.equal(e.calls.posts.length, 500);
  assert.equal(e.calls.checkpoints, 500);
  e.calls.posts.forEach(({ data, course }, i) => {
    assert.equal(course, 'course-a');
    assert.deepEqual(data.individualStudentsOptions.studentIds, ['student-' + (i + 1)]);
    assert.ok(data.text.endsWith(`生徒${i + 1}：${i % 2 ? '良' : '優'}`));
  });
  const send = e.sheets.get('Feedback posts'), statusColumn = send.rows[0].indexOf('Posting status');
  assert.ok(send.rows.slice(1).every(row => row[statusColumn] === 'Posted'));
  assert.ok(e.source.rows.slice(1).every(row => row[2] === 'Posted'));
  assert.equal(e.calls.flushes, 1003, '1000 send flushes, 1 batch commit, 2 lock-finally flushes remain');
  assert.deepEqual(afterPrepare, { opens: 1, headers: 1 });
  assert.equal(e.calls.opens, 2);
  assert.equal(e.calls.headers, 2);
  const baseline = pipeline(500, { uncachedStatusUpdates: true });
  baseline.c.prepareSendData(); baseline.c.sendMessages();
  assert.equal(baseline.calls.opens, 1002);
  assert.equal(baseline.calls.headers, 1002);
  assert.deepEqual(e.calls.posts, baseline.calls.posts, 'cache changes I/O counts without changing content or recipients');
  assert.equal(e.calls.checkpoints, baseline.calls.checkpoints);
  assert.equal(e.calls.flushes, baseline.calls.flushes);
  t.diagnostic('500 rows, one source: cached opens=2/header-only reads=2 (including default lesson-date detection); uncached opens=1002/header-only reads=1002; both posts=500/checkpoints=500/flushes=1003. No elapsed-time claim.');
  e.c.sendMessages();
  assert.equal(e.calls.posts.length, 500, 'completed rows are not resent');
});

test('optional attendance numbers preserve recipients and content throughout preparation and return', () => {
  const legacy = pipeline(5), current = pipeline(5), roster = current.sheets.get('Students');
  roster.rows.forEach((row, index) => row.splice(2, 0, index ? (index === 3 ? '' : String(index).padStart(2, '0')) : '出席番号（任意）'));
  const before = plain(roster.rows);
  for (const e of [legacy, current]) { e.c.prepareSendData(); e.c.sendMessages(); }
  assert.equal(current.calls.posts.length, 5);
  assert.deepEqual(current.calls.posts, legacy.calls.posts);
  assert.deepEqual(roster.rows, before);
  current.c.sendMessages();
  assert.equal(current.calls.posts.length, 5);
});

test('missing email during preparation creates an actionable error record', () => {
  const e = pipeline(1);
  const evaluation = sheet([plain(e.c.getConfiguredEvalHeaders_(e.config)),[e.config.formSources[0].id,'Responses 1',2,'','生徒1','','優']]);
  e.sheets.set('Grade data',evaluation);
  e.c.evalToSendSheet();
  assert.equal(evaluation.rows[1][evaluation.rows[0].indexOf('Processing status')], 'Preparation failed');
  assert.ok(e.sheets.get('Errors').rows.some(row => row[5] === 'CONFIG' && /email/.test(row[6])));
  assert.equal(e.calls.posts.length, 0);
});

for (const failure of ['missing sheet', 'missing status column']) {
  test(failure + ' blocks posting until the source is verified', () => {
    const e = pipeline(1);
    e.c.importFromFormsToEval(); e.c.evalToSendSheet();
    if (failure === 'missing sheet') e.missing.sheet = true;
    else e.source.rows[0][2] = 'Renamed';
    e.c.sendMessages(); e.c.sendMessages();
    const send = e.sheets.get('Feedback posts');
    assert.equal(send.rows[1][send.rows[0].indexOf('Posting status')], 'Posting unconfirmed');
    assert.equal(e.calls.posts.length, 0);
    assert.ok(e.sheets.get('Errors').rows.some(row=>row[5]==='SOURCE_CHANGED'));
    e.missing.sheet = false;
    e.source.rows[0][2] = 'Status';
    assert.equal(e.source.rows[1][2], 'Ready to post');
    send.rows[1][send.rows[0].indexOf('Posting status')]='未';
    e.c.prepareSendData();
    e.c.sendMessages();
    assert.equal(e.source.rows[1][2], 'Posted');
    assert.equal(e.calls.posts.length, 1);
  });
}

test('next run resumes prepared rows while preserving an uncertain post for review', () => {
  const e = pipeline(2);
  e.c.prepareSendData();
  const announcements = e.c.Classroom.Courses.Announcements, create = announcements.create;
  announcements.create = (data, course) => {
    create(data, course);
    throw Error('response lost after posting');
  };
  // An interrupted run can exit with the first checkpoint written and the next row untouched.
  const send = e.sheets.get('Feedback posts'), status = send.rows[0].indexOf('Posting status');
  send.rows[2][status] = '保留';
  e.c.sendMessages();
  assert.equal(e.source.rows[1][2], 'Needs review');
  send.rows[2][status] = '';
  announcements.create = create;
  e.c.prepareSendData();
  e.c.sendMessages();
  assert.deepEqual(send.rows.slice(1).map(row => row[status]), ['Posting unconfirmed', 'Posted']);
  assert.deepEqual(e.source.rows.slice(1).map(row => row[2]), ['Needs review', 'Posted']);
  assert.equal(e.calls.posts.length, 2);
});

test('a rejected post is marked for retry and completes on the next run', () => {
  const e = pipeline(1);
  e.c.prepareSendData();
  const announcements = e.c.Classroom.Courses.Announcements, create = announcements.create;
  announcements.create = () => { throw Error('HTTP 429: RESOURCE_EXHAUSTED'); };
  e.c.sendMessages();
  assert.equal(e.source.rows[1][2], 'Ready to post');
  assert.equal(e.calls.posts.length, 0);
  announcements.create = create;
  e.c.prepareSendData();
  e.c.sendMessages();
  assert.equal(e.source.rows[1][2], 'Posted');
  assert.equal(e.calls.posts.length, 1);
});

test('the next preparation repairs the source after interruption at the send checkpoint', () => {
  const e = pipeline(2);
  e.c.prepareSendData();
  const flush = e.c.SpreadsheetApp.flush;
  const checkpoint = e.calls.flushes + 1;
  e.c.SpreadsheetApp.flush = () => {
    flush();
    if (e.calls.flushes === checkpoint) throw Error('stopped at send checkpoint');
  };
  assertRecovery(e.c,() => e.c.sendMessages(),/stopped at send checkpoint/,'RETURN_CHECK');
  assert.equal(e.calls.posts.length, 0);
  assert.deepEqual(e.source.rows.slice(1).map(row => row[2]), ['Ready to post', 'Ready to post']);
  e.c.SpreadsheetApp.flush = flush;
  e.c.prepareSendData();
  e.c.sendMessages();
  assert.deepEqual(e.source.rows.slice(1).map(row => row[2]), ['Needs review', 'Posted']);
  assert.equal(e.calls.posts.length, 1);
  assert.deepEqual(e.calls.posts[0].data.individualStudentsOptions.studentIds, ['student-2']);
});

test('separate send invocations reread source headers instead of reusing a stale cache', () => {
  const e = pipeline(2);
  e.c.importFromFormsToEval(); e.c.evalToSendSheet();
  const send = e.sheets.get('Feedback posts'), statusColumn = send.rows[0].indexOf('Posting status');
  send.rows[2][statusColumn] = '保留';
  e.c.sendMessages();
  send.rows[2][statusColumn] = '';
  e.source.rows[0][2] = 'Renamed';
  e.c.sendMessages();
  assert.equal(e.calls.posts.length, 1);
  assert.ok(e.sheets.get('Errors').rows.some(row => row[5] === 'SOURCE_CHANGED'));
});

test('500件の投稿に必要な名簿・元回答・送信表の読取量を計測する',t=>{
 const e=pipeline();e.c.prepareSendData();
 const reads={fullRoster:0,rosterCells:0,sourceCells:0,sendCells:0};
 for(const [key,s] of [['rosterCells',e.sheets.get('Students')],['sourceCells',e.source],['sendCells',e.sheets.get('Feedback posts')]]){
  const range=s.getRange.bind(s);
  s.getRange=(r,c,h=1,w=1)=>{
   const x=range(r,c,h,w);
   for(const method of ['getValues','getDisplayValues']){
    const read=x[method];x[method]=()=>{reads[key]+=h*w;if(key==='rosterCells'&&h>=500&&w>=6)reads.fullRoster++;return read();};
   }
   return x;
  };
 }
 e.c.sendMessages();assert.equal(e.calls.posts.length,500);t.diagnostic(JSON.stringify(reads));assert.ok(reads.fullRoster<500);assert.ok(reads.rosterCells<500000);
});
