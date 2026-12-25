import {scoringEnvironment, AdminSheet, sourceId} from './scoring-environment.mjs';

const dates = ['2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04', '2026-09-07',
  '2026-09-08', '2026-09-09', '2026-09-10', '2026-09-11', '2026-09-14'];
const classCount = 10, studentsPerClass = 30, correctionCount = 25;
const sameDay = '2026-09-15', incorrectDate = '2026-08-31';
const dateHeader = '授業の日付を入力してください', reminderTo = 'teacher@example.invalid';
const answerHeaders = ['メール', '名前', '状態', '点数', '講評', dateHeader, '回答', 'タイムスタンプ', '参考1', '参考2'];
const text = '今日の振り返りをもとに考えた内容を説明します。'.repeat(20).slice(0, 400);
const pad = (value, width = 2) => String(value).padStart(width, '0');

export function createPerformanceFixture(scenario = 'normal', {source} = {}) {
  if (!['normal', 'resubmission', 'same-day', 'date-correction'].includes(scenario)) {
    throw new RangeError(`未対応の負荷データ条件: ${scenario}`);
  }
  const env = scoringEnvironment({source});
  env.configure({reminderTo: [reminderTo], fields: [
    {key: 'score', sourceHeader: '点数', evalHeader: '点数', sendHeader: '点数', type: 'text'}
  ]});
  env.c.scoringSetConfig({nameCol: 'B', displayCols: ['G'], scoreCols: ['D', '', '', '', ''], commentCol: 'E'});
  env.source.sheets.clear();
  env.posts = [];
  env.emails = [];
  env.c.Classroom = {Courses: {Announcements: {create: (data, courseId) => {
    env.posts.push({courseId, studentId: data.individualStudentsOptions.studentIds[0], text: data.text});
    return {id: `post-${env.posts.length}`};
  }}}};
  env.c.GmailApp = {sendEmail: (to, subject, body) => env.emails.push({to, subject, body})};

  const profile = {
    base: {classIds: [], start: dates[0], end: scenario === 'same-day' ? sameDay : dates.at(-1),
      dateHeader, valueHeader: '点数', leading: ['roster:number', 'roster:name'], sort: 'roster', mapping: {}},
    calendar: [], rules: {dates: [], answers: [], duplicates: [], fields: [], lessons: []}
  };
  const roster = [['No', 'Email address', 'Student number (optional)', 'Name', 'Class name', 'Course ID', 'studentId', 'Exclude (1)']];
  const mapping = [['Source spreadsheet ID', 'Source spreadsheet', 'Source sheet', 'Class name', 'courseId', 'Notes']];
  const classList = [['Class name', 'Course ID', 'Sync (1)']];
  const expected = {
    counts: {students: classCount * studentsPerClass, lessons: dates.length, dates: 0, responses: 0, classResponses: {}},
    initial: {classes: [], issues: []}, corrected: {classes: [], issues: []},
    corrections: [], responses: [], delivery: {recipients: []}
  };
  const duplicateGroups=new Set();
  let ungraded = 0;

  for (let classNumber = 1; classNumber <= classCount; classNumber++) {
    const courseId = `course-${classNumber}`, className = `クラス${pad(classNumber)}`;
    const sheet = new AdminSheet(`回答 ${classNumber}`, [answerHeaders]);
    // 別の fixture を同じプロセスで作っても、回答IDを安定させる。
    sheet.sheetId = 100 + classNumber;
    env.source.sheets.set(sheet.name, sheet);
    if (classNumber === 1) {
      env.answer = sheet;
      env.target = {spreadsheetId: sourceId, sheetId: sheet.sheetId};
    }
    classList.push([className, courseId, 1]);
    mapping.push([sourceId, env.source.book.getName(), sheet.name, className, courseId, '']);

    const students = Array.from({length: studentsPerClass}, (_, index) => {
      const number = index + 1, no = (classNumber - 1) * studentsPerClass + number;
      const studentId = `student-${pad(no, 3)}`;
      const email = `${studentId}@example.invalid`, name = `架空の生徒${pad(no, 3)}`;
      roster.push([no, email, number, name, className, courseId, studentId, '']);
      return {number, no, studentId, email, name, answers: []};
    });
    const split = classNumber === 1 && scenario === 'same-day';
    if (split) profile.rules.lessons.push({courseId, date: sameDay, count: 2});

    function addAnswer(student, {date, rawDate = date, slot = 1, score, submitted, needsChoice = false}) {
      const sourceRow = sheet.rows.length + 1;
      const id = JSON.stringify([sourceId, sheet.sheetId, sourceRow]);
      sheet.rows.push([student.email, student.name, '', score === '' ? '' : Number(score), '', rawDate, text, submitted, '', '']);
      const response = {id, courseId, email: student.email, rawDate, date, slot, score, submitted, adopted: slot > 0};
      expected.responses.push(response);
      student.answers.push({...response, initialSlot: needsChoice ? 0 : 1});
      // 成績出力の補正は返却判断を変えない。採点側の重複は元の日付で確認待ちになる。
      if (needsChoice) duplicateGroups.add(JSON.stringify([courseId,student.email,date]));
      else if (score === '') ungraded++;
      else expected.delivery.recipients.push({id, sourceSheet: sheet.name, sourceRow, email: student.email,
        courseId, studentId: student.studentId, name: student.name, body: `評価：${score}`});
      return response;
    }

    for (const [lessonIndex, lessonDate] of dates.entries()) {
      for (const student of students) {
        const selected = classNumber === 1 && student.number <= correctionCount;
        const original = selected && scenario === 'resubmission' && lessonIndex === 0;
        const correction = selected && scenario === 'date-correction' && lessonIndex === 0;
        const doubleLesson = selected && split && lessonIndex >= 8;
        // 同日実施の25人以外の5人は、元の2日程で同じ授業を受ける。
        const date = doubleLesson ? sameDay : lessonDate;
        // 最後の生徒の最終回答は未採点。0点の回答は別に残す。
        const score = student.no === classCount * studentsPerClass && lessonIndex === dates.length - 1
          ? '' : String((student.no + lessonIndex + 1) % 6);
        const {id} = addAnswer(student, {date, rawDate: correction ? incorrectDate : date,
          slot: original ? 0 : doubleLesson ? lessonIndex - 7 : 1, score,
          submitted: `${date} ${doubleLesson && lessonIndex === 9 ? '14' : '11'}:${pad(student.number)}:00`,
          needsChoice: original || doubleLesson});
        if (correction) expected.corrections.push({type: 'date', id, from: incorrectDate, to: date, mode: 'planned'});
      }
    }

    if (classNumber === 1 && scenario === 'resubmission') {
      for (const student of students.slice(0, correctionCount)) {
        const replacement = addAnswer(student, {date: dates[0], score: String((student.no + 3) % 6),
          submitted: `${dates[0]} 16:${pad(student.number)}:00`, needsChoice: true});
        addAssignment(expected, student.answers[0], replacement);
      }
    }
    if (split) {
      for (const student of students.slice(0, correctionCount)) addAssignment(expected, student.answers[8], student.answers[9]);
    }

    const columns = dates.map(date => ({date, slot: 1, label: date.replaceAll('-', '/')}));
    if (split) {
      for (const slot of [1, 2]) columns.push({date: sameDay, slot, label: `2026/09/15（${slot}回目）`});
    }
    for (const [key, dateField, slotField] of [['initial', 'rawDate', 'initialSlot'], ['corrected', 'date', 'slot']]) {
      const rows = [['出席番号', '名前', ...columns.map(column => column.label)]];
      for (const {number, name, answers} of students) {
        rows.push([String(number), name, ...columns.map(({date, slot}) =>
          answers.find(answer => answer[dateField] === date && answer[slotField] === slot)?.score ?? '')]);
      }
      expected[key].classes.push({id: courseId, name: className, rows});
    }
    expected.counts.classResponses[courseId] = sheet.rows.length - 1;
  }

  for (const [name, rows] of [['Students', roster], ['Response mapping', mapping], ['Classes', classList]]) {
    env.sheets.set(name, new AdminSheet(name, rows));
  }
  expected.counts.responses = expected.responses.length;
  expected.counts.dates = new Set(expected.responses.map(response => response.rawDate)).size;
  const {delivery} = expected;
  delivery.posts = delivery.recipients.length;
  delivery.initialReminder = {to: reminderTo, messages: 1, ungraded, pending: 0, errors: 0, duplicateReview:duplicateGroups.size};
  delivery.afterPrepareReminder = {...delivery.initialReminder, pending: delivery.posts};
  delivery.afterSendReminder = {...delivery.initialReminder};
  return {env, profile, expected};
}

function addAssignment(expected, first, second) {
  const {courseId, email, date} = first;
  expected.initial.issues.push({type: 'duplicate', courseId, date, email, responseIds: [first.id, second.id]});
  expected.corrections.push({type: 'duplicate', courseId, email, date, assignments: {[first.id]: first.slot, [second.id]: second.slot}});
}
