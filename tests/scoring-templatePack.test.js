const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadCodeGs() {
  const code = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
  const sandbox = { console };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: 'Code.gs' });
  return sandbox;
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

test('サンプルテンプレパックJSONは検証を通過する', () => {
  const gas = loadCodeGs();
  const sample = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'samples', 'template-pack-bio-basic.json'), 'utf8'));
  const normalized = gas.scoringNormalizeTemplates_(sample.templates);
  assert.equal(sample.meta.type, 'turret-grading-template-pack');
  assert.equal(sample.meta.version, 2);
  assert.equal(normalized[0].scorePolicy[0].mode, 'list');
  assert.equal(normalized[0].scorePolicy[3].mode, 'any');
  assert.deepEqual(plain(normalized[0].rules[0].outputVisible), [true, true, true]);
  assert.equal(normalized[0].name, '生物基礎・記述');
  assert.equal(normalized[0].rules.length, 2);
  assert.equal(gas.scoringValidateTemplateTable_({templates:normalized}).ok,true);
});

test('v7.1.0のテンプレートは公開入口から保存して再出力できる',async()=>{
  const {scoringEnvironment}=await import('./helpers/scoring-environment.mjs');
  const {c,sheets}=scoringEnvironment();
  const pack=JSON.parse(fs.readFileSync(path.join(__dirname,'..','samples','template-pack-bio-basic.json'),'utf8'));
  const result=c.scoringImportTemplatePack(pack);
  assert.equal(result.imported.rules,2);
  const saved=plain(c.scoringExportTemplatePack());
  assert.equal(saved.meta.version,2);
  assert.deepEqual(saved.templates[0].scorePolicy,pack.templates[0].scorePolicy);
  assert.equal(sheets.has('_rules'),false);
  assert.equal(sheets.has('_templates'),false);
  const copy=scoringEnvironment();
  copy.c.scoringImportTemplatePack(saved);
  assert.deepEqual(plain(copy.c.scoringExportTemplatePack()),saved);
});
