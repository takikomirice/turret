import {adminEnvironment} from './admin-environment.mjs';
import {legacyLanguageFixture} from './legacy-language.mjs';

// 旧版の架空ブック。準備・設定保存・採点・投稿の現行処理を通さずに作る。
const sourceId = 'source_12345678901234567890';
const updatedAt = '2026-09-29T00:00:00.000Z';

export function migrationBook(kind, options = {}) {
  if (!['ja', 'en', 'noLanguage', 'legacySettings', 'legacyEvaluation', 'collision', 'unknownStatus', 'pending'].includes(kind)) {
    throw Error('不明なブック種別 ' + kind);
  }
  const schema = legacyLanguageFixture(kind === 'en' ? 'en' : 'ja');
  const {names, headers, status, language} = schema;
  const config = JSON.stringify({
    reminderTo:['teacher@example.invalid'], formSheetNamePrefix:['回答'],
    emailHeader:'メール', studentNameHeader:'名前', formStatusHeader:'状態',
    scoreSourceHeader:'点数', replyBodyHeader:schema.replyBody,
    formSources:[{id:sourceId, url:`https://docs.google.com/spreadsheets/d/${sourceId}/edit`, courseId:''}],
    fields:[{key:'score', sourceHeader:'点数', evalHeader:'点数', sendHeader:'点数', type:'score_grade'}],
    messageTemplate:'評価：＜score＞'
  });
  const e = adminEnvironment({...options, config:null});
  const {ss, c, props} = e;
  ss.getId = () => sourceId;
  c.SpreadsheetApp.openById = id => {
    if (id !== sourceId) throw Error('外部参照 ' + id);
    return ss;
  };
  c.Session.getActiveUser = c.Session.getEffectiveUser = () => ({getEmail:() => 'owner@example.invalid'});
  c.ScriptApp.getScriptId = () => 'local';
  e.posts = [];
  e.mail = [];
  c.Classroom = {Courses:{Announcements:{create(data, course) {
    e.posts.push([course, data.individualStudentsOptions.studentIds[0], data.text]);
    return {id:'post-' + e.posts.length};
  }}}};
  c.GmailApp = {sendEmail:(...args) => e.mail.push(args)};
  instrumentBook(e);
  if (kind === 'legacySettings') {
    ss.insertSheet('Config').rows = [[config]];
    ss.insertSheet('設定シート').rows = [['KEY', 'VALUE', 'NOTE'], ['REMINDER_TO', 'new@example.invalid', '']];
    ss.insertSheet('設定(編集不可)').rows = [['KEY', 'VALUE'], ['EMAIL_HEADER', 'メール']];
    return e;
  }

  props.set('APP_CONFIG', config);
  props.set('APP_CONFIG_BACKUP', config);
  props.set('APP_CONFIG_STORAGE', 'properties-v1');
  if (kind !== 'noLanguage') props.set('TURRET_SHEET_LANG_' + sourceId, language);
  // 改名後も同じタブを追えるように参照を保持する。
  const tabs = new Map(schema.tabs.map(name => [name, ss.insertSheet(name)]));
  const tab = e.tab = key => tabs.get(names[key]);
  for (const [key, name] of Object.entries(names)) {
    if (tabs.has(name)) tab(key).rows = [[...headers[key]]];
  }
  const answerName = kind === 'collision' ? legacyLanguageFixture('en').names.classes : '回答 1';
  const answer = e.answer = ss.insertSheet(answerName);
  answer.getFormUrl = () => 'https://docs.google.com/forms/d/form-old/edit';
  tab('classes').appendRow(['A', 'course-a', 1]);
  tab('classes').getRange(1, 2).setNote('手入力のメモ');
  tab('mapping').appendRow([sourceId, ss.getName(), answerName, 'A', 'course-a', '']);
  tab('templates').notes = [schema.templateNotes];
  tab('templates').appendRow(['基礎', '>=0', '', '', '', '', '合計 {合計}', '', '', 1, 1, 1, 1]);
  const queue = e.queue = tab('send');
  queue.rows[0].push('点数', schema.replyBody);
  answer.rows = [['メール', '名前', '点数', '先生の計算', '授業の日付を入力してください', schema.management, '状態']];
  answer.getRange(1, 6).setNote(JSON.stringify({
    type:'turret-management-layout', v:1, headers:answer.rows[0].filter(h => h !== schema.management),
    configKey:'legacy-config', bindings:{nameHeader:'名前', scoreHeaders:['点数']}, writeRevision:'legacy-write'
  }));
  // 旧名簿の列を参照する配列式と、先生が入力した計算式を併存させる。
  const roster = `'${names.students}'!`;
  const formula = String.raw`=ARRAYFORMULA(LET(turret_names_version,1,emails,LOWER(REGEXREPLACE(TO_TEXT(INDEX(A:A,ROW()):INDEX(A:A,MAX(ROW(),IFERROR(LOOKUP(2,1/(A:A<>""),ROW(A:A)),2)))),"^[\s　]+|[\s　]+$","")),`
    + String.raw`roster,IFNA(UNIQUE(FILTER({LOWER(REGEXREPLACE(TO_TEXT(${roster}B2:B),"^[\s　]+|[\s　]+$","")),REGEXREPLACE(TO_TEXT(${roster}D2:D),"^[\s　]+|[\s　]+$","")},`
    + String.raw`TO_TEXT(${roster}F2:F)="course-a",REGEXREPLACE(TO_TEXT(${roster}H2:H),"^[\s　]+|[\s　]+$","")<>"1",LEN(REGEXREPLACE(TO_TEXT(${roster}B2:B),"^[\s　]+|[\s　]+$",""))>0)),{"",""}),`
    + 'firstnames,XLOOKUP(emails,INDEX(roster,0,1),INDEX(roster,0,2),"",0,1),lastnames,XLOOKUP(emails,INDEX(roster,0,1),INDEX(roster,0,2),"",0,-1),'
    + 'IF(emails="","",IF(EXACT(firstnames,lastnames),firstnames,""))))';
  function addResponse(no, email, name, score, sendStatus, responseStatus) {
    const row = no + 1, studentId = 'student-' + no;
    tab('students').appendRow([no, email, no, name, 'A', 'course-a', studentId, '']);
    tab('students').getRange(row, 3).setNumberFormat('000');
    answer.appendRow([email, no === 1 ? formula : '', score, '=C' + row + '+1', '2026-09-29', '', responseStatus]);
    queue.appendRow([sourceId, answerName, row, no, email, name, 'A', 'course-a', studentId, sendStatus, score, '評価：' + score]);
  }
  addResponse(1, 'student@example.invalid', '生徒甲', 0, status.posted, status.posted);
  if (kind === 'pending' || kind === 'unknownStatus') {
    addResponse(2, 'other@example.invalid', '生徒乙', 4, kind === 'pending' ? status.unconfirmed : '独自の状態', status.review);
    if (kind === 'pending') queue.getRange(3, 10).setNote('Turret返却確認 ' + JSON.stringify({
      reason:'SEND_RESULT_UNKNOWN', postId:'', at:updatedAt, attempt:'attempt-old',
      // 架空の3行目の宛先・本文と元回答をそれぞれ照合する旧版の固定値。
      fingerprint:'e60306abde953fca45776f8a8bb73b01b0b68df351e5a1e69867a3dc37029f1f',
      identity:'a57761a4c7c4202c8db177756819affb53ae0a2919b4f7eb68c4270c82c37923'
    }));
  }
  if (kind === 'legacyEvaluation') {
    const evaluation = ss.insertSheet(names.evaluation);
    tabs.set(names.evaluation, evaluation);
    evaluation.rows = [[...headers.evaluation, '点数'], [sourceId, answerName, 2, 'student@example.invalid', '生徒甲', status.prepared, 0]];
  }
  const system = tab('system').hideSheet();
  const owner = {schema:1, ownerSpreadsheetId:sourceId, ownerScriptId:'local', courseId:'course-a', updatedAt};
  for (const record of [
    {kind:'form', id:'form:old', formId:'form-old', stage:'registered', sheetName:answerName,
      responseSheetId:answer.getSheetId(), nameFormulaVersion:1, input:{emailHeader:'メール', nameHeader:'名前', statusHeader:'状態'}},
    {kind:'announcement', id:'announcement:course-a:post-old', postId:'post-old', stage:'published',
      postedAt:updatedAt, sourceKey:JSON.stringify([sourceId, answerName, 2])}
  ]) {
    system.appendRow([record.kind, record.id, JSON.stringify({...owner, ...record, revision:'rev-' + record.kind})]);
  }
  return e;
}

// e.beforeWrite で対象の書込直前に例外を投げる。解除後は同じシートに直接編集・回答追加できる。
function instrumentBook(e) {
  const {ss, c, sheets} = e;
  function watch(target, methods, context) {
    for (const method of methods) {
      const write = target[method].bind(target);
      target[method] = (...args) => {
        e.beforeWrite?.({method, ...context(args[0])});
        return write(...args);
      };
    }
  }
  for (const service of ['getScriptProperties', 'getUserProperties']) {
    const api = c.PropertiesService[service]();
    watch(api, ['setProperty', 'deleteProperty'], key => ({service, key}));
    c.PropertiesService[service] = () => api;
  }
  let nextId = 1;
  const insert = ss.insertSheet;
  ss.insertSheet = name => {
    if (sheets.has(name)) throw Error('同名タブ ' + name);
    const sheet = insert(name);
    sheet.sheetId = nextId++;
    sheet.getParent = () => ss;
    sheet.getFormUrl = () => null;
    sheet.formats = {};
    const rename = sheet.setName;
    sheet.setName = next => {
      if (sheets.has(next) && sheets.get(next) !== sheet) throw Error('同名タブ ' + next);
      return rename(next);
    };
    watch(sheet, ['setName', 'appendRow', 'hideSheet', 'showSheet', 'clear', 'deleteRow', 'deleteRows'], () => ({sheet}));
    const range = sheet.getRange.bind(sheet);
    sheet.getRange = (row, column, height = 1, width = 1) => {
      const r = range(row, column, height, width);
      const methods = ['setValues', 'setNote', 'setNotes', 'setDataValidations'];
      for (const key of ['NumberFormat', 'Background', 'FontWeight', 'Wrap']) {
        r['set' + key] = value => {
          for (let i = row; i < row + height; i++) for (let j = column; j < column + width; j++) {
            (sheet.formats[i + ',' + j] ??= {})[key] = value;
          }
          return r;
        };
        methods.push('set' + key);
      }
      r.getNumberFormat = () => sheet.formats[row + ',' + column]?.NumberFormat ?? 'General';
      // AdminSheet の setValue・setFormulas・clearContent は setValues に集約される。
      watch(r, methods, () => ({sheet, row, column}));
      return r;
    };
    return sheet;
  };
  // AdminSheet は改名時に Map へ再挿入するが、実際のタブ順は変わらない。
  ss.getSheets = () => [...sheets.values()].sort((a, b) => a.sheetId - b.sheetId);
  watch(ss, ['insertSheet'], name => ({name}));
  watch(ss, ['deleteSheet'], sheet => ({sheet}));
}

export function snapshotBook({ss, props, userProps, posts, mail}) {
  return structuredClone({
    id:ss.getId(), name:ss.getName(), props:Object.fromEntries(props), userProps:Object.fromEntries(userProps), posts, mail,
    sheets:ss.getSheets().map(s => ({
      id:s.getSheetId(), name:s.getName(), hidden:s.isSheetHidden(), formUrl:s.getFormUrl(),
      values:s.rows, formulas:s.getDataRange().getFormulas(), formats:s.formats, notes:s.notes, validations:s.validations
    }))
  });
}
