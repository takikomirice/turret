import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {adminEnvironment} from './helpers/admin-environment.mjs';

const read=file=>readFileSync(file,'utf8');
const version=JSON.parse(read('package.json')).version;
const guides=['setup','forms','scoring','returns','grade-export'];
const names=['grading','forms','management','automation','grades','grading-dark'];

for(const lang of ['en','ja']){
 const en=lang==='en',root=en?'README.md':'README.ja.md';
 const folder=en?'docs/en/':'docs/';
 const docs=[root,...guides.map(n=>folder+n+'.md')];
 test(lang+' 手動配置のリンクから英語5ファイルと日本語追加の6ファイルを読み込める',()=>{
  const setup=read(docs[1]);
  const files=[...setup.matchAll(/\[([\w]+\.(?:gs|html|json))\]\(([^)]+)\)/g)];
  assert.deepEqual(files.map(m=>m[1]),['Code.gs','Administration.gs','Setting.html','Scoring.html','appsscript.json','Ja.gs']);
  for(const count of [5,6]){
   const source=Object.fromEntries(files.slice(0,count).map(([,name,path])=>[name,read(join(folder,path))]));
   const {c}=adminEnvironment({source});
   assert.deepEqual(Array.from(c.availableLanguages_()),count===5?['en']:['en','ja']);
  }
  assert.match(read(root),/Ja\.gs/);
  assert.match(setup,en?/add or remove .*Ja\.gs.*redeploy/i:/Ja\.gs.*追加・削除.*再デプロイ/);
 });
 test(lang+' 表示と共有言語の切替、固定タブ、旧版の退避と復元を案内する',()=>{
  const setup=read(docs[1]);
  const {c}=adminEnvironment();
  for(const id of ['setting.contentLanguage','setting.updateNotes'])assert.ok(setup.includes(c.text_(lang,id)),id);
  for(const name of ['Classes','Students','Response mapping','Grading templates','Feedback posts','Errors','System records','Sync (1)','Exclude (1)'])assert.ok(setup.includes(name),name);
  assert.match(setup,en?/display language/i:/表示言語/);
  assert.match(setup,en?/back up.*script properties/i:/スクリプトプロパティ.*退避/);
  assert.match(setup,en?/restore.*original spreadsheet/i:/元のブック.*復元/);
  assert.match(read(docs[2]),en?/manually.*Verified/:/確認済み.*手動/);
 });
 test(lang+' 旧版の手動退避、移行の停止条件、再開と復元を画面上の名前で案内する',()=>{
  const setup=read(docs[1]);
  const {c}=adminEnvironment();
  for(const key of ['title','preview','apply','files','resume','restore']){
   const label=c.text_(lang,'setting.migration.'+key);
   assert.ok(setup.includes(label),label);
  }
  assert.match(setup,en?/manually.*appsscript\.json/i:/appsscript\.json.*手動/);
  assert.match(setup,en?/My Drive.*settings file/i:/マイドライブ.*設定ファイル/);
  assert.match(setup,en?/external response/i:/外部.*回答/);
  assert.match(setup,en?/protected ranges/i:/保護範囲/);
 });
 test(lang+' 成績出力ガイドは旧管理タブを明示移行でのみ改名する手順を案内する',()=>{
  const guide=read(docs.at(-1));
  assert.match(guide,/System records/);
  assert.match(guide,en?/only when .*migration/i:/フォーム管理.*移行.*ときだけ/);
  assert.doesNotMatch(guide,/When setting up sheets or saving, it renames|保存・初期化時に履歴ごと改名/);
 });
 test(lang+' READMEから対応する手順書ともう一方の言語へ進める',()=>{
  const intro=read(root);
  assert.ok(intro.includes(en?'(README.ja.md)':'(README.md)'));
  assert.match(intro,/\(LICENSE\)/);
  for(const file of docs.slice(1))assert.ok(intro.includes('('+file),file);
  for(const file of docs){
   const text=read(file);
   if(en)assert.doesNotMatch(text,/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff01-\uff60]/u);
   for(const [,v] of text.matchAll(/\bv(\d+\.\d+\.\d+)\b/g))assert.equal(v,version,file);
   for(const [,url] of text.matchAll(/\]\(([^)\s]+)\)/g)){
    if(/^[a-z]+:/i.test(url))continue;
    const [path,anchor]=url.split('#');
    const target=path?join(dirname(file),path).replaceAll('\\','/'):file;
    assert.ok(existsSync(target),file+' → '+url);
    if(!en&&target.startsWith('docs/en/'))assert.equal(target,file.replace(/^docs\//,'docs/en/'),url);
    if(!anchor)continue;
    const body=read(target);
    const ids=[...body.matchAll(/^#{1,6} (.+)$/gm)].map(([,h])=>h.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu,'').replaceAll(' ','-'));
    assert.ok(ids.includes(decodeURIComponent(anchor))||body.includes('id="'+anchor+'"'),file+' → '+url);
   }
  }
 });
 test(lang+' PC画面6枚に説明があり、画像が読める',()=>{
  const images=[...read(root).matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
  assert.deepEqual(images.map(m=>m[2]).sort(),names.map(n=>'docs/images/'+lang+'/'+n+'.png').sort());
  for(const [,alt,file] of images){
   assert.ok(alt.trim().length>5,file);
   const png=readFileSync(file);
   assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
   assert.ok(png.readUInt32BE(16)>=1100 && png.readUInt32BE(20)>=700,file);
  }
 });
}
