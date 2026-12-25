import {createHash} from 'node:crypto';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const files=['Code.gs','Administration.gs','Setting.html','Scoring.html'];
const path='docs/reports/i18n-copy.md';
const spec='docs/superpowers/specs/2026-12-24-turret-i18n.md';
const read=name=>readFileSync(name,'utf8').replace(/\r\n/g,'\n');
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,16);
const variables=text=>[...text.matchAll(/\{([A-Za-z_]\w*)\}/g)].map(m=>m[1]).sort().join(', ');
const catalog=/^const MESSAGE_ROWS_ = (\[\r?\n[\s\S]*?\r?\n\]);/m;

// GASを実行せず、英語のID順で2つの原文を照合する。実行時の英語代替は使わない。
export function readRows(code,jaSource) {
  const match=code.match(catalog);
  if(!match) throw Error('Code.gs の辞書が見つかりません');
  const pack=jaSource?.match(/^function turretLanguagePack_\(\)\s*\{\s*return (\{[\s\S]*?\});\s*\}/m);
  if(!pack) throw Error('Ja.gs の辞書が見つかりません');
  const {language,label,messages}=JSON.parse(pack[1]);
  if(language!=='ja'||label!=='日本語'||!messages||typeof messages!=='object'||Array.isArray(messages))
    throw Error('Ja.gs の言語・表示名・辞書が不正です');
  // JSON.parse が上書きする重複も検出する。値の中の引用符やエスケープしたIDを区別する。
  const names=new Set();
  for(const [,raw,colon] of pack[1].matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?/g)){
    if(!colon)continue;
    const name=JSON.parse(raw);
    if(names.has(name))throw Error('Ja.gs の辞書ID重複 '+name);
    names.add(name);
  }
  const keys=new Set();
  const rows=JSON.parse(match[1]).map(row=>{
    const [id,en]=row;
    if(!Array.isArray(row)||row.length!==2)throw Error('英語の辞書行が不正 '+id);
    if(keys.has(id))throw Error('英語の辞書ID重複 '+id);
    if(!Object.hasOwn(messages,id))throw Error('日本語欠落 '+id);
    keys.add(id);
    return [id,messages[id],en];
  });
  for(const id of Object.keys(messages))if(!keys.has(id))throw Error('英語欠落 '+id);
  return rows;
}

export function checkRows(rows) {
  const keys=new Set();
  // 実行時と同じく変数の個数と対応しない波括弧も比較する。既定の入力例には単独の「{」がある。
  const tokens=text=>(text.match(/\{[A-Za-z_]\w*\}|[{}]/g)||[]).sort().join(',');
  for(const [key,ja,en] of rows) {
    if(!/^(common|setting|scoring|templates|guide|notification|sheet)\.[\w.]+$/.test(key)) throw Error('辞書ID不正 '+key);
    if(keys.has(key)) throw Error('辞書ID重複 '+key);
    keys.add(key);
    if(typeof ja!=='string'||!ja.trim()) throw Error('日本語欠落 '+key);
    if(!en) throw Error('英語欠落 '+key);
    const forms=typeof en==='string'?{'':en}:en.forms;
    const by=typeof en==='string'?[]:en.by;
    if(!forms||typeof forms!=='object'||Array.isArray(forms)||!Array.isArray(by)||(typeof en!=='string'&&!by.length)||
      new Set(by).size!==by.length||by.some(v=>typeof v!=='string'||!ja.includes('{'+v+'}')))
      throw Error('単複の変数不正 '+key);
    const names=by.reduce(list=>list.flatMap(name=>['one','other'].map(n=>name?name+'_'+n:n)),['']);
    if(names.length!==Object.keys(forms).length) throw Error('単複の組み合わせ不正 '+key);
    for(const name of names) {
      const text=forms[name];
      if(typeof text!=='string'||!text.trim()) throw Error('英語・単複欠落 '+key+' '+name);
      // 英語の全文形を検査する。利用者データが差し込まれる前の固定文だけが対象。
      if(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\u3099-\u309c\u30fb-\u30fc\uff01-\uffef]/u.test(text))
        throw Error('英語に日本語または和文記号が混在 '+key+' '+name);
      if(tokens(text)!==tokens(ja)) throw Error('日英の変数不一致 '+key+' '+name);
      // 件数ごとに、他の件数を固定したまま両方の形が区別できることを確認する。
      const parts=name.split('_');
      for(const [i,field] of by.entries()) {
        const one=parts[i]==='one',other=parts.with(i,one?'other':'one').join('_');
        const word={ungraded:'ungraded response',sets:'additional set',remaining:'post',pending:'wasn’t attempted'}[field];
        const expected=one?word:field==='pending'?'weren’t attempted':word+'s';
        if(text===forms[other] || word && !new RegExp('\\{'+field+'\\} '+expected+'\\b').test(text))
          throw Error('単複不一致 '+key+' '+name+' '+field);
      }
    }
  }
  if(!keys.has('common.error')) throw Error('共通エラー欠落');
}

// 審査対象を明示する。辞書の登録順や日本語の部分一致では判定しない。
const approvedKeys=[
  'guide.intro',
  'guide.deploy',
  'setting.sheetLanguage',
  'common.display common.system common.light common.dark',
  'setting.verified',
  'setting.requiredGrade',
  'scoring.duplicates',
  'setting.partialSave',
  'setting.dates',
  'setting.checkPost',
  'setting.markPosted setting.markPostedHint',
  'setting.resend setting.resendHint',
  'setting.rateLimit',
  'setting.reminderSetup',
  'notification.repeats',
  'setting.jst',
  'scoring.draftConflict',
  'setting.blankGrades',
  'common.settings common.manage common.gradeExport',
  'common.grading common.templates scoring.useResponse scoring.selected',
  'setting.postMaterials setting.feedbackStatus common.postingUnconfirmed',
  'sheet.students sheet.feedbackPosts sheet.postingStatus',
  'sheet.email sheet.classDate sheet.notPosted sheet.posted',
  'common.menu common.automation common.load common.saveAll common.refresh'
];

function approvedCopy() {
  const approvals=new Map();
  const lines=read(spec).split('\n').filter(line=>/^\| [^|]+ \| [^|]+ \| [^|]+ \|$/.test(line)&&!line.includes('| 日本語 |'));
  // 原稿と実装を同時に編集しても、前の監査結果を引き継がない。
  if(lines.length!==approvedKeys.length||hash(lines)!=='726162dc118ddac5') throw Error('監査済みの原稿が変更されています');
  lines.forEach((line,i)=>{
    const [context,ja,en]=line.slice(2,-2).split(' | ');
    const scene=context.match(/^(\d\d) /)?.[1];
    const version=['02','13','15'].includes(scene)?'第3稿':'第2稿';
    const keys=approvedKeys[i].split(' '),jp=ja.split(/ [／/] /),us=en.split(' / ');
    if(keys.length!==jp.length||keys.length!==us.length) throw Error('監査原稿の分割不一致 '+context);
    keys.forEach((key,j)=>{
      let a=jp[j],b=us[j],form='',by=[];
      if(scene==='13') {
        a=a.replace('4件','{remaining}件').replace('1件','{limited}件').replace('3件','{pending}件');
        b=b.replace('4 posts','{remaining} posts').replace('1 hit','{limited} hit').replace('3 weren’t','{pending} weren’t');
        form='other_other';
        by=['remaining','pending'];
      }
      if(scene==='15') {
        a=a.replace('1年A組','{className}').replace('7件','{ungraded}件').replace('1組','{sets}組');
        b=b.replace('1年A組','{className}').replace('7 ungraded','{ungraded} ungraded').replace('1 additional','{sets} additional');
        form='other_one';
        by=['ungraded','sets'];
      }
      approvals.set(key,{context,version,scene,ja:a,en:b,by,form});
    });
  });
  return approvals;
}

// 文字列、テンプレート式、コメント、正規表現を区別する簡易走査。
// 式の中も再帰して読み、複雑な式は本文を転載せず {value} として残す。
function literals(js,emit) {
  let i=0;
  function scan(depth) {
    while(i<js.length) {
      const start=i,ch=js[i++];
      if(ch==='/'&&js[i]==='/') {
        i=js.indexOf('\n',i);
        if(i<0) i=js.length;
      } else if(ch==='/'&&js[i]==='*') {
        const end=js.indexOf('*/',i+1);
        i=end<0?js.length:end+2;
      } else if(ch==='/'&&/(?:[=():,!&|?;[]|return)\s*$/.test(js.slice(Math.max(0,start-20),start))) {
        const match=js.slice(i).match(/^(?:\\.|[^\r\n/\\[]|\[(?:\\.|[^\]\\\r\n])*])*\/[a-z]*/);
        if(match) i+=match[0].length;
      } else if(ch==='{'&&depth) depth++;
      else if(ch==='}'&&depth&&!--depth) return;
      else if(ch==="'"||ch==='"'||ch==='\x60') {
        let text='';
        const shifts=[];
        while(i<js.length) {
          const c=js[i++];
          if(c===ch) break;
          if(c==='\\') text+=c+js[i++];
          else if(ch==='\x60'&&c==='$'&&js[i]==='{') {
            const from=++i;
            scan(1);
            const expr=js.slice(from,i-1).trim();
            const name=expr.match(/^(?:(?:Number|esc)\()?([\w.]+)\)?$/)?.[1].split('.').at(-1);
            text+='{'+(name||'value')+'}';
            shifts.push({offset:text.length,delta:i-start-1-text.length});
          } else text+=c;
        }
        emit(text,start,i,offset=>offset+(shifts.findLast(s=>s.offset<=offset)?.delta||0));
      }
    }
  }
  scan(0);
}

const japanese=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const attributes=/\b(title|aria-label|aria-description|placeholder|alt|data-help-title|data-help-body)\s*=\s*(["'])(.*?)(?:\2|$)/gis;
const tags=/<\/?[a-z][\w-]*(?:\s+(?:[^<>"']|"[^"]*"|'[^']*')*)?\/?>/gi;
const visibleEnglish=/^(?:[A-Z][a-z]+(?:[ .!?][A-Za-z]+)*[.!?]?|[A-Za-z]+ [A-Za-z ]+)$/;

export function extractCopy(source,keys) {
  const entries=new Map();
  // 単独で実行する画面にも残す日本語の既定文は、登録済みIDと原文の両方を照合する。
  const defaults=keys?new Map(readRows(source['Code.gs'],source['Ja.gs']).map(([id,ja])=>[id,ja])):null;
  for(const file of files) {
    const raw=source[file].replace(/\r\n/g,'\n');
    const code=file==='Code.gs'?raw.replace(catalog,s=>s.replace(/[^\n]/g,' ')):raw;
    const starts=[0,...Array.from(code.matchAll(/\n/g),m=>m.index+1)];
    function lineAt(pos) {
      let lo=0,hi=starts.length;
      while(lo+1<hi) {
        const mid=(lo+hi)>>1;
        if(starts[mid]<=pos) lo=mid;
        else hi=mid;
      }
      return lo+1;
    }
    const contexts=[...code.matchAll(/^[ \t]*(?:async\s+)?function\s+(\w+)\s*\(/gm)];
    const lines=code.split('\n');
    function record(text,kind,pos,context='',args='') {
      text=text.trim();
      if(!japanese.test(text)&&!(kind!=='文字列'&&visibleEnglish.test(text))) return;
      if(file==='Scoring.html'&&kind==='画面'&&['Enter','Esc'].includes(text)) return;
      const vars=[variables(text),args].filter(Boolean).join(', ');
      const id=hash([file,kind,text,vars]);
      if(!entries.has(id)) entries.set(id,{id,file,kind,text,vars,context,lines:[],uses:[]});
      const entry=entries.get(id),line=lineAt(pos);
      entry.lines.push(line);
      // 位置の移動は許す。同一行でも別の呼出し・表示先に変われば再照合する。
      const fn=context?contexts.findLast(m=>m.index<pos)?.[1]||context:file.endsWith('.gs')?'global':'markup';

      const body=lines[line-1].trim(),signature=[body,pos-starts[line-1]];
      // 上位の定数を別の画面や返り値で直接使い始めた場合も再確認する。
      const name=lines[line-1].match(/^const ([A-Z][A-Z0-9_]+)\s*=/)?.[1];
      if(name){
        const ref=new RegExp('\\b'+name+'\\b');
        for(const file of files)signature.push(source[file].split('\n').filter(line=>ref.test(line)).map(line=>line.trim()));
      }
      entry.uses.push([fn,hash(signature)]);
    }
    function markup(html,base,kind,context='',args='',locate=n=>n) {
      // 明示したキーと原文が一致する葉・属性だけを空白化する。隣の本文と行番号は残す。
      if(keys&&kind==='画面'&&file==='Scoring.html'){
        html=html.replace(/<[^<>]+>|[^<]+/g,(part,pos)=>{
          if(!part.startsWith('<')){
            const key=html.slice(0,pos).match(/<[^<>]*\bdata-copy="([\w.]+)"[^<>]*>$/)?.[1];
            return key&&defaults.get(key)===part.trim()?part.replace(/[^\n]/g,' '):part;
          }
          for(const [,key] of part.matchAll(/\bdata-copy(?:-[\w-]+)?="([\w.]+)"/g)){
            if(!keys.has(key))throw Error('未登録の辞書ID '+key+' '+file+':'+lineAt(base+pos));
          }
          return part.replace(attributes,(attr,name,quote,value)=>{
            const suffix=name.replace('aria-label','aria').replace('data-help-','help-');
            const key=part.match(new RegExp('\\bdata-copy-'+suffix+'="([\\w.]+)"'))?.[1];
            return key&&defaults.get(key)===value?attr.replace(/[^\n]/g,' '):attr;
          });
        });
      }
      for(const m of html.matchAll(attributes)) record(m[3],m[1],base+locate(m.index),context,args);
      // HTML の断片はタグを字数分の空白にして改行位置を維持する。
      const masked=html.replace(/<!--[\s\S]*?-->|<style\b[^>]*>[\s\S]*?<\/style>/gi,s=>s.replace(/[^\n]/g,' '))
        .replace(attributes,s=>' '.repeat(s.length)).replace(tags,s=>'\0'+' '.repeat(s.length-1));
      for(const m of masked.matchAll(/[^\0\n]+/g)) {
        const text=m[0].trim().replace(/^[^<>"ぁ-んァ-ヶ一-龯]*"[^>]*>/,'')
          .replace(/^["']?\s*>/,'').replace(/<\/?[\w-]+(?:\s+[^>]*)?$/,'').replace(/"(\s+[\w-]+="[^"]*")*\s*>?.*$/,'');
        record(text,kind,base+locate(m.index+Math.max(0,m[0].indexOf(text))),context,args);
      }
    }
    function script(js,base) {
      const functions=[...js.matchAll(file.endsWith('.gs')?/^function\s+(\w+)\s*\(/gm:/^\s*function\s+(\w+)\s*\(/gm)];
      let index=0,context='';
      literals(js,(text,start,end,locate)=>{
        if(!japanese.test(text)&&!/[A-Za-z]/.test(text)) return;
        while(index<functions.length && functions[index].index<start) context=functions[index++][1];
        const before=js.slice(Math.max(0,start-110),start);
        if(keys&&(file==='Setting.html'||file==='Scoring.html')){
          if(/\bui\(\s*$/.test(before)&&!keys.has(text))
            throw Error('未登録の辞書ID '+text+' '+file+':'+lineAt(base+start));
          const fallback=before.match(/\bui\(\s*["']([\w.]+)["'],\s*$/);
          if(fallback&&js[start]==='"'){
            if(defaults.get(fallback[1])!==JSON.parse(js.slice(start,end)))
              throw Error('日本語の既定文が辞書と不一致 '+fallback[1]+' '+file+':'+lineAt(base+start));
            return;
          }
        }
        if(keys&&/\brecoveryError_\(\s*$/.test(before)&&!keys.has('common.recovery.'+text))
          throw Error('未登録の復旧コード '+text+' '+file+':'+lineAt(base+start));
        if(keys && /\btext_\(\s*[^,()]+,\s*$/.test(before) && !keys.has(text))
          throw Error('未登録の辞書ID '+text+' '+file+':'+lineAt(base+start));
        if(/(?:Logger\.log|console\.\w+)\(\s*$/.test(before)) return;
        const prev=before.match(/([\w.]+)\s*\+\s*$/)?.[1];
        const next=js.slice(end,end+80).match(/^\s*\+\s*([\w.]+)/)?.[1];
        const args=[prev,next].filter(Boolean).map(x=>x.split('.').at(-1)).join(', ');
        let kind='文字列';
        if(/(?:Error|alert|throw)\s*\(?\s*$|\brecoveryError_\('[A-Z_]+',\s*$/.test(before)) kind='エラー';
        else if(/setNotes?\s*\(\s*$/.test(before)||/HeaderNotes/.test(context)) kind='シートメモ';
        else if(/remind|alertReturn|remainingDelivery|notif/i.test(context)||/sendEmail\s*\([^)]*$/.test(before)) kind='通知';
        else if(/\.addItem\(\s*$|\.createMenu\(\s*$/.test(before)) kind='メニュー';
        else if(/help\w*\([^()]*$/i.test(before)) kind='ヘルプ';
        else if(/\.title\s*=\s*$/.test(before)) kind='title';
        else if(/(?:textContent|innerText|placeholder)\s*=\s*$|(?:button|label|message|title|status)\s*[:(]\s*$/i.test(before)) kind='画面';
        else if(file.endsWith('.gs')&&/Header|SheetName/.test(context)) kind='シート';
        if(text.includes('.textContent=')||/";\}+(?:<\/script>)?$/.test(text)) {
          for(const part of text.split('"')) record(part,'動的HTML',base+start,context,args);
        } else if(/<\/?[A-Za-z]|^\s*["']?>|(?:title|placeholder|aria-label|data-[\w-]+)=["']|[^"]"$/.test(text))
          markup(text,base+start+1,'動的HTML',context,args,locate);
        else record(text,kind,base+start,context,args);
      });
    }
    if(file.endsWith('.gs')) script(code,0);
    else {
      let cursor=0;
      for(const block of code.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
        markup(code.slice(cursor,block.index),cursor,'画面');
        script(block[1],block.index+block[0].indexOf('>')+1);
        cursor=block.index+block[0].length;
      }
      markup(code.slice(cursor),cursor,'画面');
    }
  }
  return [...entries.values()];
}

const cell=value=>String(value||'—').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/\|/g,'&#124;').replace(/\n/g,'<br>');
const row=values=>'|'+values.map(cell).join('|')+'|';
const header=['ID','出典','利用場面','原文','変数','日本語修正','英語案','監査版','Neon','Opus','採否'];
const table=[row(header),row(header.map(()=>'---'))];
const registry='## 追加の監査記録';
const emptyRegistry=registry+'\n\n|ID|照合値|版|Neon|Opus|採否|\n|---|---|---|---|---|---|\n';

// 訳の承認とは独立した出典検査。書き出し時にも記録を自動で追加・更新しない。
export function copyLocation(entry) {
  const counts=new Map();
  for(const [fn] of entry.uses)counts.set(fn,(counts.get(fn)||0)+1);
  const places=[...counts].map(([fn,count])=>fn+(count>1?'×'+count:'')).join(', ');
  return [entry.id,entry.file,entry.kind,places,String(entry.uses.length),hash(entry.uses)];
}

export function checkRoutes(entries,record=read('tools/copy-routes.tsv')){
  const routes=new Map();
  for(const line of record.trimEnd().split('\n').slice(1)){
    const cells=line.split('\t'),[id,,,,,,kind,reason]=cells;
    if(cells.length!==8||routes.has(id)||!['内部','互換','日本語','訳済'].includes(kind)||!reason?.trim())
      throw Error('出典の重複・区分・根拠を確認 '+id);
    routes.set(id,cells);
  }
  const unknown=entries.find(e=>!routes.has(e.id));
  if(unknown)throw Error('未登録の文言 '+unknown.file+':'+unknown.lines[0]+' '+unknown.text);
  const verified=new Set();
  for(const entry of entries){
    const record=routes.get(entry.id);
    if(copyLocation(entry).some((v,i)=>v!==record[i]))
      throw Error('使用箇所が変更されました '+entry.id+' '+entry.file+':'+entry.lines);
    verified.add(entry.id);
    routes.delete(entry.id);
  }
  if(routes.size)throw Error('古い出典記録 '+[...routes.keys()]);
  return verified;
}

export function inspectCopy(source,previous='',rows=readRows(source['Code.gs'],source['Ja.gs']),write=false) {
  checkRows(rows);
  previous=previous.replace(/\r\n/g,'\n');
  const approvals=approvedCopy(),catalogLines=[],approved=new Set();
  const keys=new Set(rows.map(([id])=>id));
  for(const id of approvals.keys()) if(!keys.has(id)) throw Error('監査対象IDの欠落 '+id);
  const records=previous.includes(registry)?previous.slice(previous.indexOf(registry)):emptyRegistry;
  const reviews=new Map();
  for(const line of records.trimEnd().split('\n').slice(4)) {
    const [id,stamp,...decision]=line.slice(1,-1).split('|');
    if(!id||reviews.has(id)||decision.length!==4||decision.some(s=>!s.trim())) throw Error('追加監査の書式または重複 '+line);
    reviews.set(id,{stamp,decision});
  }
  let unreviewed=0;
  for(const [key,ja,en] of rows) {
    const ref=approvals.get(key),by=en.by||[];
    for(const [form,text] of Object.entries(en.forms||{'':en})) {
      const id=key+(form?'#'+form:'');
      const stamp=hash([id,by,ja,text]);
      const original=ref && ref.form===form && ref.ja===ja && ref.en===text && String(ref.by)===String(by);
      if(original) approved.add(key);
      const later=reviews.get(id);
      if(later&&later.stamp!==stamp) throw Error('監査版が古いため再判定が必要 '+id);
      reviews.delete(id);
      const decision=later?.decision||(original?[ref.version,'承認','承認','採用']:['','未','未','未監査']);
      if(decision.slice(1).join('/')!=='承認/承認/採用') unreviewed++;
      catalogLines.push(row([id,'Code.gs '+stamp,ref?.context||key,ref?.ja||ja,variables(ja),ja,text,...decision]));
    }
  }
  if(reviews.size) throw Error('削除済みIDの監査記録 '+[...reviews.keys()]);
  const approvedTerms=[...approved].filter(k=>!approvals.get(k).scene).length;
  const approvedScenes=approvedKeys.slice(0,18).filter(group=>group.split(' ').every(k=>approved.has(k))).length;
  const entries=extractCopy(source,keys);
  const verified=checkRoutes(entries);
  const untranslated=entries.filter(e=>!verified.has(e.id)).length;
  const verifiedLocations=entries.reduce((sum,e)=>sum+(verified.has(e.id)?e.lines.length:0),0);
  const summary='原稿一致 '+approvedScenes+'/18場面・用語 '+approvedTerms+'/22、辞書 '+rows.length+'キー・'+catalogLines.length+
    '対訳、出典照合済み '+verified.size+'件・'+verifiedLocations+'箇所、未翻訳候補 '+untranslated+'件、辞書の未監査 '+unreviewed+'件';
  const out=['# Turret 日英の文言台帳','',summary,'',
    '## 読み方','',
    '- Code.gs の英語と Ja.gs の日本語をIDで照合する。出典の照合値は両言語の原文・変数・単複形を含む。',
    '- [原稿と用語表](../superpowers/specs/2026-12-24-turret-i18n.md)と[採否](2026-12-24-turret-copy-review.md)に対応する。判定は原稿の静的読解に限る。画面での利用と実機検証は別途確認する。',
    '- 04・11・12 と用語はラベル単位に分割。13 と 15 は例示のクラス名と数値だけを変数に置き換え、原稿と一致する単複だけに元の判定を適用する。# 以降は英語の件数順（13 は残件・未着手、15 は未採点・重複組）。',
    '- 通常検査は node tools/check-copy.mjs。更新は --write。末尾の追加監査記録に ID と照合値・版・両者の判定・採否を記入して再生成する。--strict は未翻訳・未監査も拒否する。',
    '- [固定文の出典と判断根拠](../../tools/copy-routes.tsv) はID、ファイル、種類、直前の関数または画面、件数、使用箇所の照合値を照合する。行番号の移動は許し、同じ原文でも用途・個数に差があれば再確認する。訳の承認とは別に扱う。',
    '- 日本語を含む固定文字列と、画面本文・表示属性・代表的な出力先の英語を簡易走査する。HTML断片と連結は分割され、隣接する識別子は変数候補、複雑な式は value となる。正規表現、エスケープ、複数行、間接参照、英語だけの値、記号には漏れや誤検出がある。内部判定との兼用・語順・単複の自然さは移行時に確認する。',
    '',
    '## 対象外と理由','',
    '- 利用者の氏名・クラス名・回答・質問・講評・返却本文や外部の列名は本人の原文を保つ。実データは読み込まない。',
    '- ID・内部キー・関数名・数式・署名・差し込み識別子は互換性を保つ。表示と兼用の日本語定数は判別できるまで候補に残す。',
    '- 採点の Enter・Esc はキーボード上のキー名を保つ。',
    '- 過去ログ・既存シートの値は履歴を保存する。実行ログ専用の直接出力、開発用注釈とスタイルは画面文言の対象外。',
    '- MIT ライセンスと著作権表示は英語原文を維持する。辞書自体は二重計上を避けて別表にする。',
    '','## 登録済み対訳','',...table,...catalogLines];
  out.push('', '## 出典照合済みの固定文', '', '下表の行番号はこの版での位置。出典表の根拠欄に残る旧行番号は監査時（43462b8）の参考位置。関数・使用箇所の照合値と出現数をIDで確認する。','','|ID|出典|原文|','|---|---|---|');
  for(const e of entries)out.push(row([e.id,e.file+':'+e.lines.join(','),e.text]));
  const report=[...out,'',records].join('\n');
  if(!write&&previous!==report) throw Error('辞書・監査版・出典が台帳と一致しません。差分を確認し --write で更新してください。');
  return {report,summary,approvedScenes,approvedTerms,untranslated,unreviewed,verifiedLocations};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const write=process.argv.includes('--write');
    const source=Object.fromEntries([...files,'Ja.gs'].map(file=>[file,read(file)]));
    const result=inspectCopy(source,existsSync(path)?read(path):'',undefined,write);
    if(process.argv.includes('--strict')&&(result.untranslated||result.unreviewed)) throw Error(result.summary);
    if(write) writeFileSync(path,result.report);
    console.log(result.summary);
  } catch(error) {
    console.error(error.message);
    process.exitCode=1;
  }
}
