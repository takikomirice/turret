import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {readRows} from '../tools/check-copy.mjs';

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n');
const guide = 'docs/localization/README.md';

test('両方のREADMEから他言語ガイドと再生成可能な対訳へ進める',()=>{
  for(const root of ['README.md','README.ja.md']) assert.ok(read(root).includes('('+guide+')'));
  assert.match(read(guide),/\]\(messages\.jsonl\)/);
  for(const [,path] of read(guide).matchAll(/\]\(([^)]+)\)/g))assert.ok(existsSync(join(dirname(guide),path)),path);
  const check=spawnSync(process.execPath,['tools/export-localization.mjs','--check'],{encoding:'utf8'});
  assert.equal(check.status,0,check.stderr);
});

test('AI向け資料は辞書の全ID・原文・単複・変数を保持し、参照先は辞書定義の外にある',()=>{
  const code=read('Code.gs');
  const data=read('docs/localization/messages.jsonl').trimEnd().split('\n').map(line=>JSON.parse(line));
  assert.equal(new Set(data.map(r=>r.id)).size,data.length);
  assert.deepEqual(data.map(({id,ja,en})=>[id,ja,en]),readRows(code));
  const source=Object.fromEntries(['Setting.html','Scoring.html','Code.gs','Administration.gs'].map(f=>[f,read(f).split('\n')]));
  const start=source['Code.gs'].findIndex(l=>l.startsWith('const MESSAGE_ROWS_ = '));
  const end=source['Code.gs'].indexOf('];',start);
  for(const {id,scope,ja,hint,variables,references} of data){
    assert.equal(scope,id.split('.')[0]);
    assert.ok(hint,id);
    assert.deepEqual(variables,[...new Set([...ja.matchAll(/\{(\w+)\}/g)].map(m=>m[1]))].sort());
    for(const ref of references){
      const [file,line]=ref.split(':');
      assert.ok(file!=='Code.gs'||line-1<start||line-1>end,ref);
      assert.ok(source[file][line-1].includes(id.replace(/^common\.recovery\./,'')),ref);
    }
  }
  assert.ok(data.find(r=>r.id==='sheet.greeting').references.some(s=>s.startsWith('Code.gs:')));
});
