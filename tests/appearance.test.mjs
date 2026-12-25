import test from 'node:test';
import assert from 'node:assert/strict';
import {client,owner} from './helpers/display-client.mjs';

const turn=()=>new Promise(resolve=>setImmediate(resolve));
const scheme=p=>p.doc.documentElement.dataset.scheme;
function system(dark=false){
  const listeners=new Set();
  const media={
    matches:dark,
    addEventListener(name,fn){assert.equal(name,'change');listeners.add(fn);},
    removeEventListener(name,fn){assert.equal(name,'change');listeners.delete(fn);}
  };
  return {listeners,matchMedia(query){assert.equal(query,'(prefers-color-scheme: dark)');return media;},
    set(value){media.matches=value;listeners.forEach(fn=>fn(media));}};
}

test('システムの明暗だけを追従し、採点と埋込の監視を共有する。復帰時は一度だけ再登録する',async()=>{
  const os=system(),p=client('en-US','Scoring',null,os);
  p.calls.shift().ok({language:'en',theme:'system'});
  await turn();
  const editor=client('ja','Scoring',p,os);
  let paints=0;
  p.context.turretDisplay.onPaint=()=>paints++;
  for(const dark of [false,true,false]){
    os.set(dark);
    assert.equal(os.listeners.size,1);
    for(const view of [p,editor])assert.equal(scheme(view),dark?'dark':'light');
  }
  assert.equal(paints,0);
  assert.equal(p.calls.length+editor.calls.length,0);
  p.events.focus();
  p.events.pagehide();
  assert.equal(os.listeners.size,0);
  // 退避中に古い読込が返っても、復帰するまでは監視を再開しない。
  p.calls.shift().ok({language:'en',theme:'system'});
  await turn();
  assert.equal(os.listeners.size,0);
  os.set(true);
  p.events.pageshow();p.events.pageshow();
  assert.equal(os.listeners.size,1);
  assert.equal(scheme(editor),'dark');
  editor.choose('theme','light');
  assert.equal(os.listeners.size,0);
  assert.equal(scheme(p),'light');
  assert.equal(paints,0);
  assert.equal(p.calls.shift().method,'saveDisplayPreferences');
  p.choose('theme','system');
  assert.equal(scheme(editor),'dark');
  assert.equal(os.listeners.size,1);
});

test('初回の本文描画前から保存済みの明暗・言語・タイトルを優先し、読込失敗でも表示する',async()=>{
  for(const page of ['Setting','Scoring','Templates'])for(const theme of ['light','dark']){
    const os=system(theme==='light');
    const p=client('ja',page,null,{...os,preferences:{language:'en',theme},beforeReady(doc){
      assert.equal(doc.documentElement.lang,'en');
      assert.ok('localizing' in doc.documentElement.dataset);
      assert.equal(doc.documentElement.dataset.scheme,theme);
      assert.ok(doc.title);
      assert.doesNotMatch(doc.title,/[ぁ-鿿]/);
    }});
    assert.equal(os.listeners.size,0);
    assert.ok(!('localizing' in p.doc.documentElement.dataset));
    p.calls.shift().fail(Error('offline'));
    await turn();
    assert.equal(scheme(p),theme);
    assert.equal(p.doc.title,p.heading.textContent);
    assert.ok(p.status.textContent);
  }
});

test('希望を取得できないブラウザはライトで開始し、固定のダークに切り替えられる',()=>{
  for(const matchMedia of [undefined,()=>{throw Error('unavailable');}]){
    const p=client('ja','Templates',null,{matchMedia});
    assert.equal(p.doc.documentElement.dataset.theme,'system');
    assert.equal(scheme(p),'light');
    p.choose('theme','dark');
    assert.equal(scheme(p),'dark');
  }
});

test('モーダル・表・編集中のセルに共通配色を配信し、ローカルCSSに色の直書きを残さない',()=>{
  const {c}=owner();
  for(const page of ['Setting','Scoring','Templates']){
    const html=c.createAppHtmlOutput_(page).getContent();
    const theme=html.match(/<style id="app-theme">([\s\S]*?)<\/style>/)[1];
    assert.match(theme,/color-scheme:\s*light/);
    assert.match(theme,/data-scheme=.dark.[^{]*\{[^}]*color-scheme:\s*dark/);
    assert.match(theme,/dialog,\.modal-content\)[^{]*\{[^}]*background:var\(--white\)/);
    assert.match(html,/th\s*\{[^}]*background:var\(--field-bg\)/);
    if(page!=='Setting')assert.match(html,/\.grid-cell\.is-editing\{[^}]*background:var\(--input-bg\)/);
    for(const style of html.replaceAll(theme,'').matchAll(/<style[^>]*>([\s\S]*?)<\/style>|style="([^"]*)"/g)){
      assert.doesNotMatch(style[1]||style[2]||'',/:\s*(?:#[0-9a-f]{3,8}\b|white\b|black\b|rgba?\()/i);
    }
  }
});
