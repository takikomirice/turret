import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';

const read=file=>readFileSync(file,'utf8');
const version=JSON.parse(read('package.json')).version;
const guides=['setup','forms','scoring','returns','grade-export'];
const names=['grading','forms','management','automation','grades','grading-dark'];

for(const lang of ['en','ja']){
 const en=lang==='en',root=en?'README.md':'README.ja.md';
 const folder=en?'docs/en/':'docs/';
 const docs=[root,...guides.map(n=>folder+n+'.md')];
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
