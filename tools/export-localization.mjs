import {readFileSync, writeFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';

const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const path = 'docs/localization/messages.jsonl';

// 検品は公開索引と翻訳データだけで行い、GASも翻訳ファイルも実行しない。
function checkPack(batch, ...files) {
  if (!batch || !files.length) throw Error('Use --check-pack source.jsonl messages.json [more.json ...]');
  const lines = file => read(file).trim().split('\n').map(JSON.parse);
  const catalog = new Map(lines(path).map(row => [row.id, row]));
  const expected = new Map();
  const tokens = text => (text.match(/\{[A-Za-z_]\w*\}|[{}]/g) || []).sort();
  for (const {id, en, translatable} of lines(batch)) {
    const row = catalog.get(id);
    if (!row || row.translatable !== translatable || !isDeepStrictEqual(row.en, en))
      throw Error('Check source against this release: ' + id);
    if (!translatable) continue;
    if (expected.has(id)) throw Error('Duplicate source ID: ' + id);
    expected.set(id, tokens(typeof en === 'string' ? en : Object.values(en.forms)[0]));
  }
  if (!expected.size) throw Error('No translatable rows');
  const seen = new Set();
  for (const file of files) {
    const raw = read(file);
    let messages;
    try { messages = JSON.parse(raw); } catch { throw Error('Invalid JSON: ' + file); }
    if (!messages || typeof messages !== 'object' || Array.isArray(messages)) throw Error('Expected a JSON object: ' + file);
    // JSON.parse 後のキーだけでは重複が消える。check-copy と同様に、値の引用符を飛ばし生のキーを復号する。
    for (const [, key, colon] of raw.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?/g)) {
      if (!colon) continue;
      const id = JSON.parse(key);
      if (seen.has(id)) throw Error('Duplicate ID: ' + id);
      seen.add(id);
      if (!expected.has(id)) throw Error('Unexpected ID: ' + id);
      const text = messages[id];
      if (typeof text !== 'string' || !text.trim()) throw Error('Expected a nonempty string: ' + id);
      if (!isDeepStrictEqual(tokens(text), expected.get(id))) throw Error('Placeholder mismatch: ' + id);
    }
  }
  for (const id of expected.keys()) if (!seen.has(id)) throw Error('Missing ID: ' + id);
  console.log('Checked ' + seen.size + ' messages');
}

if (process.argv[2] === '--check-pack') {
  try { checkPack(...process.argv.slice(3)); }
  catch (error) { console.error(error.message); process.exit(1); }
  process.exit(0);
}

const {readRows, checkRows} = await import('./check-copy.mjs');
const code = read('Code.gs');
const rows = readRows(code,read('Ja.gs'));
checkRows(rows);
const uses = new Map(rows.map(([id]) => [id, new Set()]));

// 辞書の定義行は参照先に含めない。動的に組み立てるキーは検索の手掛かりを別途付ける。
for (const file of ['Code.gs', 'Administration.gs', 'Setting.html', 'Scoring.html']) {
  const src = file === 'Code.gs' ? code.replace(/^const MESSAGE_ROWS_ = \[\n[\s\S]*?\n\];/m, s => s.replace(/[^\n]/g, '')) : read(file);
  src.split('\n').forEach((line, i) => {
    for (const [, key] of line.matchAll(/['"]([\w.]+)['"]/g)) {
      const id = uses.has(key) ? key : 'common.recovery.' + key;
      uses.get(id)?.add(file + ':' + (i + 1));
    }
  });
}

const hints = {
  common: 'Setting.html → turret-display / Code.gs → text_',
  setting: 'Setting.html → ui, data-copy, adminFailure',
  scoring: 'Scoring.html → ui, data-copy',
  templates: 'Scoring.html → template editor, Code.gs → scoringTemplateText_',
  guide: 'README.md, README.ja.md, docs/en/setup.md, docs/setup.md',
  notification: 'Code.gs → reminderMessage_',
  sheet: 'Code.gs → buildSheetSchema_, sheetMenuLanguage_',
  'sheet.menu': 'Code.gs → onOpen / Administration.gs → connectWebScreen_',
  'common.recovery': 'Code.gs → recoveryError_ / Setting.html → adminFailure'
};
// 監査用の対訳は全件残す。動的な参照やCSV・返却文にも使うラベルがあるため、参照数や英語の文字列では判定しない。
const excluded = new Set([
  // 固定タブ、列、状態、内部記録
  'sheet.classes','sheet.students','sheet.mapping','sheet.templates','sheet.feedbackPosts',
  'sheet.errors','sheet.system','sheet.evaluation','sheet.oldSystem','sheet.mappingCreated',
  'sheet.sync','sheet.number','sheet.exclude','sheet.sourceId','sheet.sourceBook','sheet.sourceName',
  'sheet.sourceRow','sheet.note','sheet.time','sheet.tab','sheet.row','sheet.errorType','sheet.errorMessage',
  'sheet.kind','sheet.content','sheet.process','sheet.body','sheet.management','sheet.postingStatus',
  'sheet.review','sheet.waiting','sheet.prepared','sheet.failed','sheet.error','sheet.notPosted','sheet.posted',
  'sheet.templateName','sheet.slot','sheet.output','sheet.visible','sheet.enabled','setting.newStatus',
  // 点数の差し込み記法、廃止した選択肢、ガイド専用の原稿
  'common.firstSlot','common.lastSlot','common.totalToken','common.japanese','common.english',
  'setting.switchLanguage','setting.sheetLanguage','setting.sheetLanguageLabel','sheet.languageSave',
  'guide.intro','guide.deploy'
]);
const output = rows.map(([id, ja, en]) => {
  const scope = id.split('.')[0];
  const variables = [...new Set([...ja.matchAll(/\{([A-Za-z_]\w*)\}/g)].map(m => m[1]))].sort();
  const hint = hints[id.split('.').slice(0, 2).join('.')] || hints[scope];
  return JSON.stringify({id, scope, translatable: !excluded.has(id), ja, en, variables, hint, references: [...uses.get(id)]});
}).join('\n') + '\n';

if (process.argv.includes('--check')) {
  if (read(path) !== output) throw Error('対訳の出力が古くなっています。node tools/export-localization.mjs で更新してください。');
} else {
  writeFileSync(path, output);
}
console.log(path, rows.length);
