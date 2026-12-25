import {readFileSync, writeFileSync} from 'node:fs';
import {readRows, checkRows} from './check-copy.mjs';

const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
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
const output = rows.map(([id, ja, en]) => {
  const scope = id.split('.')[0];
  const variables = [...new Set([...ja.matchAll(/\{([A-Za-z_]\w*)\}/g)].map(m => m[1]))].sort();
  const hint = hints[id.split('.').slice(0, 2).join('.')] || hints[scope];
  return JSON.stringify({id, scope, ja, en, variables, hint, references: [...uses.get(id)]});
}).join('\n') + '\n';

const path = 'docs/localization/messages.jsonl';
if (process.argv.includes('--check')) {
  if (read(path) !== output) throw Error('対訳の出力が古くなっています。node tools/export-localization.mjs で更新してください。');
} else {
  writeFileSync(path, output);
}
console.log(path, rows.length);
