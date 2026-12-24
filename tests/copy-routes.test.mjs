import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkRoutes,inspectCopy,readRows} from '../tools/check-copy.mjs';
const read=f=>readFileSync(f,'utf8');
const source=Object.fromEntries(['Code.gs','Administration.gs','Setting.html','Scoring.html'].map(f=>[f,read(f)]));
const report=read('docs/reports/i18n-copy.md');
const inspect=code=>inspectCopy({...source,'Code.gs':code},report,readRows(code),true);
test('行ずれだけを許容し、利用箇所、用途、個数、原文と削除済み記録の違いを拒否する',()=>{
 const s=source['Code.gs'],match=s.match(/^const .+?= '生徒一覧';/m)?.[0];
 assert.ok(match);
 assert.equal(inspect('\n'+s).untranslated,0);
 for(const change of ['',match+match,match.replace('生徒一覧','別のタブ'),"alert('生徒一覧');",'\nfunction different(){'+match+'}']){
  assert.throws(()=>inspect(s.replace(match,change)),/未登録|使用箇所|古い/);
 }
});

test('根拠なし、二重登録、未登録の復旧先や同じ定数の別用途での再使用は停止する',()=>{
 const [header,first]=read('tools/copy-routes.tsv').split('\n');
 for(const invalid of [first.replace(/\t[^\t]+$/,'\t'),first+'\n'+first]){
   assert.throws(()=>checkRoutes([],header+'\n'+invalid),/重複・区分・根拠/);
 }
 const s=source['Code.gs'];
 assert.throws(()=>inspect(s.replace("recoveryError_('RULE_SPACE'","recoveryError_('GARBAGE'")),/未登録の復旧コード/);
 assert.throws(()=>inspect(s+'\nfunction show(){label.textContent=STUDENT_SHEET_NAME;}\n'),/使用箇所/);
});
