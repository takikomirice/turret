const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadClientHooks() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'Scoring.html'), 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(match, 'Index.html の script が見つかりません');

  const windowObj = {
    __SCORING_TOOL_ENABLE_TEST_HOOKS__: true,
    setTimeout,
    clearTimeout,
    confirm: () => false,
    open: () => null
  };
  const documentObj = {
    readyState: 'loading',
    addEventListener: () => {},
    getElementById: () => null,
    querySelectorAll: () => []
  };
  const sandbox = {
    console,
    window: windowObj,
    document: documentObj,
    setTimeout,
    clearTimeout
  };
  vm.createContext(sandbox);
  vm.runInContext(match[1], sandbox, { filename: 'Index.html<script>' });

  assert.ok(windowObj.__scoringToolTestHooks, 'クライアント評価器のテストフックが見つかりません');
  return windowObj.__scoringToolTestHooks;
}

// v7.1.0 のサーバーが返す表形式を使い、画面での判定とプレビューを照合する。
async function templateRules() {
  const {scoringEnvironment}=await import('./helpers/scoring-environment.mjs');
  const {c}=scoringEnvironment();
  const rule=(conditions,outputs)=>({conditions,outputs,enabled:true,outputVisible:[true,false,true]});
  const template={name:'判定',scorePolicy:Array.from({length:5},()=>({mode:'any'})),rules:[
    rule(['>=3','<4','0','>-2','<=5'],['良好 {枠1}','','=1+2']),
    rule(['','','','',''],['予備','{枠2} / {枠3} / {合計}','{枠4} / {枠5}'])
  ]};
  // Sheets は文字列を示す先頭のアポストロフィを読み戻し時に除く。
  c.scoringEnsureTemplateTable_().beforeWrite=rows=>{
    for(const row of rows)for(let i=0;i<row.length;i++)if(String(row[i]).startsWith("'="))row[i]=row[i].slice(1);
  };
  c.scoringSaveTemplateTable({revision:c.scoringGetTemplateTable().revision,templates:[template]});
  const result=c.scoringGetRules({templateId:template.name});
  const client=loadClientHooks();
  return {evaluate:scores=>client.evaluateRulesLocallyMulti_(result.rules,scores,[1,2,3].map(i=>({target:'出力'+i}))),
    preview:scores=>Array.from(c.scoringPreviewTemplate({template,scores}).outputs)};
}

for(const scores of [[3,3,0,-1,5],[3,3,'',-1,5],[3,4,0,-1,5],[3,3,0,-2,5],[3,3,0,-1,6],[2,3,0,-1,5],['.5','1e-7','','','']]) {
  test('5枠の比較・空欄・0・合計がサーバーと一致 '+JSON.stringify(scores),async()=>{
    const {evaluate,preview}=await templateRules();
    assert.deepEqual(Array.from(evaluate(scores).outputs),preview(scores));
  });
}
test('出力ごとの先勝ちと非表示の講評、等号で始まる本文を保持する',async()=>{
  const {evaluate}=await templateRules();
  const result=evaluate([3,3,0,-1,5]);
  assert.deepEqual(Array.from(result.outputs),['良好 3','3 / 0 / 10','=1+2']);
  assert.deepEqual({...result.matchedRowsByTarget},{出力1:2,出力2:3,出力3:2});
});
test('不正な点数を条件なしとして処理しない',async()=>{
  const {evaluate}=await templateRules();
  assert.match(evaluate(['3a']).error,/数値/);
});
