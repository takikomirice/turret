/*
MIT License

Copyright (c) 2026 takikomirice

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

/******************************************************
 * Google Classroom 評価自動送信 GAS
 *
 * - 管理画面で設定し、ScriptPropertiesへ保存する。
 * - 旧設定シートは初回管理画面表示時に内部保存へ移行して削除する。
 * - 別期間・別プロジェクトへの設定引き継ぎはJSONを使う。
 ******************************************************/

// package.json の製品版と合わせる。設定ファイルの形式番号とは独立。
const TURRET_VERSION_ = '7.1.0';

const SETTINGS_SHEET_NAME = '設定(編集不可)';
const INPUT_SETTINGS_SHEET_NAME = '設定シート';
const CONFIG_SHEET_NAME = 'Config';
const SEND_SHEET_NAME = '送信シート';
const STUDENT_SHEET_NAME = '生徒一覧';

const LEGACY_STUDENT_SHEET_HEADERS = ['No', 'メールアドレス', '名前', 'クラス名', 'コースID', 'studentId'];
const NUMBERED_STUDENT_SHEET_HEADERS = ['No', 'メールアドレス', '出席番号（任意）', '名前', 'クラス名', 'コースID', 'studentId'];
const STUDENT_SHEET_HEADERS = NUMBERED_STUDENT_SHEET_HEADERS.concat(['除外(1)']);
const ROSTER_SORT_HEADER = '_TURRET_ROSTER_SORT_';
const MAPPING_SHEET_HEADERS = ['元SS_ID', '元スプシ名', '元シート名', 'クラス名', 'courseId', 'メモ'];
const SCORING_MANAGEMENT_HEADER = '管理';

/** 固定語彙は言語別に共有する。どの言語を使うかは対象ブックごとに決める。 */
function buildSheetSchema_(language) {
  function label(name,index){
    const key='sheet.'+name;
    return text_(language,key,{index});
  }
  const list=(...keys)=>keys.map(key=>label(key));
  const numbered=(key,n)=>Array.from({length:n},(_,i)=>label(key,i+1));
  const names={
    classes:label('classes'), students:label('students'), mapping:label('mapping'),
    templates:label('templates'), send:label('feedbackPosts'), errors:label('errors'),
    system:label('system'), evaluation:label('evaluation')
  };
  const source=list('sourceId','sourceName','sourceRow');
  const headers={
    classes:list('className','courseId','sync'),
    students:['No',...list('email','number','name','className','courseId'),'studentId',label('exclude')],
    mapping:[...list('sourceId','sourceBook','sourceName','className'),'courseId',label('note')],
    templates:[label('templateName'),...numbered('slot',5),...numbered('output',3),...numbered('visible',3),label('enabled')],
    send:[...source,'No',...list('email','name','className','courseId'),'studentId',label('postingStatus')],
    errors:list('time','tab','row','email','postingStatus','errorType','errorMessage'),
    system:[label('kind'),'ID',label('content')],
    evaluation:[...source,...list('email','name','process')]
  };
  const status={
    empty:'',notPosted:label('notPosted'),posted:label('posted'),unconfirmed:text_(language,'common.postingUnconfirmed'),
    error:label('error'),waiting:label('waiting'),review:label('review'),prepared:label('prepared'),failed:label('failed')
  };
  const templateNotes=[label('templateNote'),...numbered('slotNote',5),...numbered('outputNote',3),...numbered('visibleNote',3),label('enabledNote')];
  Object.values(headers).forEach(Object.freeze);
  return Object.freeze({language,names:Object.freeze(names),headers:Object.freeze(headers),status:Object.freeze(status),
    templateNotes:Object.freeze(templateNotes),replyBody:label('body'),management:label('management')});
}

function sheetSchema_(language) {
  if(language!=='ja'&&language!=='en')throw new Error('INVALID_SHEET_LANGUAGE');
  return SHEET_SCHEMAS_[language];
}

function sheetDefinitions_() {
  const definitions=new Map();
  for(const schema of Object.values(SHEET_SCHEMAS_)) {
    for(const [key,name] of Object.entries(schema.names)) definitions.set(name,{schema,key});
  }
  const schema=sheetSchema_('ja');
  definitions.set(text_('ja','sheet.oldSystem'),{schema,key:'legacySystem'});
  definitions.set(CONFIG_SHEET_NAME,{schema,key:'config'});
  definitions.set(INPUT_SETTINGS_SHEET_NAME,{schema,key:'input'});
  definitions.set(SETTINGS_SHEET_NAME,{schema,key:'display'});
  return definitions;
}

// 従来の英語版で作った5枠を一組として受け付ける。他の列や混在した見出しは許容しない。
function templateHeadersMatch_(schema,row) {
  const expected=schema.headers.templates;
  const matches=legacy=>expected.every((label,i)=>row[i]===(legacy&&i>=1&&i<=5?'Score '+i:label));
  return matches(false)||schema.language==='en'&&matches(true);
}

function sheetHeaderMatches_(sheet,definition,isForm=sheet.getFormUrl?.()) {
  const {schema,key}=definition;
  if(isForm)return false;
  const width=sheet.getLastColumn();
  if(!width||!sheet.getLastRow())return false;
  const settings=key==='input'||key==='display';
  if(settings&&(width<2||width>3))return false;
  const range=sheet.getRange(1,1,settings?sheet.getLastRow():1,width);
  if(range.getFormulas?.().some(row=>row.some(Boolean)))return false;
  const rows=range.getDisplayValues(),row=rows[0];
  if(key==='config') {
    if(width!==1||sheet.getLastRow()!==1)return false;
    try {
      const config=parseStoredConfig_(row[0]);
      return !!config&&Array.isArray(config.fields)&&typeof config.messageTemplate==='string';
    }catch(error){return false;}
  }
  if(settings) {
    // 自動生成された旧表示シートには、注意書きと空行に続いて見出しがある版もある。
    const header=key==='display'&&row[0]&&!row.slice(1).some(Boolean)&&rows[1]?.every(v=>!v)?rows[2]:row;
    if(header?.[0]!=='KEY'||header[1]!=='VALUE'||!(width===2||width===3&&header[2]==='NOTE'))return false;
    return key==='display'||rows.slice(1).every(r=>!r.some(Boolean)||['REMINDER_TO','FORM_SHEET_PREFIX','FORM_SS'].includes(r[0]));
  }
  const matches=expected=>expected.every((value,i)=>value===row[i]);
  if(key==='students'&&schema.language==='ja'&&[LEGACY_STUDENT_SHEET_HEADERS,NUMBERED_STUDENT_SHEET_HEADERS]
    .some(headers=>width===headers.length&&matches(headers)))return true;
  const expected=schema.headers[key==='legacySystem'?'system':key];
  if(key==='templates')return width===expected.length&&templateHeadersMatch_(schema,row);
  return matches(expected)&&(width===expected.length||key==='send'||key==='evaluation');
}

function sheetLanguageConflict_(names) {
  throw new Error(text_('ja','sheet.conflict',{names:names.join(' / ')}));
}

/** 読取専用。初期化は書込ロック内でもう一度調べ、別ブックの推定値を持ち込まない。 */
function inspectSheetLanguage_(ss) {
  const property='TURRET_SHEET_LANG_'+ss.getId();
  const saved=PropertiesService.getScriptProperties().getProperty(property);
  const sheets=ss.getSheets(),candidates=[],languages=new Set();
  let conflict=saved!==null&&saved!=='ja'&&saved!=='en';
  if(saved)languages.add(saved);
  const kinds=new Set(),forms=[];
  for(const sheet of sheets) {
    const name=sheet.getName(),definition=SHEET_DEFINITIONS_.get(name);
    if(!definition)continue;
    const {schema,key}=definition;
    candidates.push(name);
    // もう一方の言語の予約名は、実フォームとの紐付けがあれば回答タブとして扱う。
    if(sheet.getFormUrl?.()){
      // 旧設定は自動移行の削除対象に含まれるため、言語にかかわらず停止する。
      if(!schema.names[key])conflict=true;
      forms.push(schema.language);
      continue;
    }
    // 見出し作成前に中断したタブを、保存済みの同一言語の場合だけ再開する。
    if(!sheet.getLastRow()&&saved===schema.language&&schema.names[key])continue;
    // 旧3タブが一式あり、他の2タブで設定を検証できた場合の1セル表示用タブ。
    const oldDisplay=key==='display'&&sheet.getLastRow()===1&&sheet.getLastColumn()===1&&
      !!ss.getSheetByName(INPUT_SETTINGS_SHEET_NAME)&&!!ss.getSheetByName(CONFIG_SHEET_NAME)&&
      !sheet.getRange(1,1).getFormulas()[0][0];
    if(!oldDisplay&&!sheetHeaderMatches_(sheet,definition,false))conflict=true;
    languages.add(schema.language);
    kinds.add(key);
  }
  if(forms.some(lang=>!languages.size||languages.has(lang))||conflict||languages.size>1||kinds.has('legacySystem')&&ss.getSheetByName(sheetSchema_('ja').names.system))
    sheetLanguageConflict_(candidates.concat(saved?[saved]:[]));
  return {property,saved,language:saved||languages.values().next().value||null,sheets};
}

function sheetLanguage_(ss) {
  return inspectSheetLanguage_(ss).language;
}

/** ロックの有効期間に限って運用先の語彙を共有する。別のブックや次の実行では調べ直す。 */
function operationSchema_(ss=getAppSpreadsheet_()) {
  const id=ss.getId?.();
  if(id&&operationBook_?.schemaId===id)return operationBook_.schema;
  let language=id&&PropertiesService.getScriptProperties().getProperty('TURRET_SHEET_LANG_'+id);
  // 言語保存前の旧日本語ブックには、旧版の部分的な名簿や送信履歴もある。
  if(id&&ss.getSheets) {
    const sheets=ss.getSheets();
    const opposite=language==='en'?'ja':'en';
    if(sheets.some(s=>SHEET_DEFINITIONS_.get(s.getName())?.schema.language===opposite&&!s.getFormUrl?.()))
      language=sheetLanguage_(ss);
  }
  const schema=sheetSchema_(language||'ja');
  if(id&&operationBook_)Object.assign(operationBook_,{schemaId:id,schema});
  return schema;
}

/** 明示された列には代替を探さない。未指定の標準列だけ日英両方の候補を許す。列番号は0始まり。 */
function resolveColumns_(schema,headers,bindings,optional=[]) {
  const other=sheetSchema_(schema.language==='ja'?'en':'ja');
  const aliases={
    emailHeader:[schema.headers.students[1],other.headers.students[1],'Email Address'],
    studentNameHeader:[schema.headers.students[3],other.headers.students[3]],
    formStatusHeader:[schema.headers.send[9],other.headers.send[9]],
    timestampHeader:[schema.headers.errors[0],other.headers.errors[0]],
    dateHeader:[text_('ja','sheet.classDate'),text_('en','sheet.classDate'),text_('ja','sheet.dateQuestion'),text_('en','sheet.dateQuestion')]
  };
  const result={},used=new Set();
  for(const [key,binding] of Object.entries(bindings)){
    const specified=String(binding||'').trim(),names=specified?[specified]:aliases[key]||[];
    const matches=[];
    headers.forEach((h,i)=>{if(names.includes(String(h).trim()))matches.push(i);});
    if(!matches.length&&!specified&&optional.includes(key)){result[key]=-1;continue;}
    if(matches.length!==1||used.has(matches[0]))throw new Error(text_('ja','sheet.bindingConflict',{names:names.join(' / ')||key}));
    result[key]=matches[0];
    used.add(matches[0]);
  }
  return result;
}

// 送信・旧評価では別言語の固定名が先生の列名にもなる。固定列は物理言語だけで引き、任意列は原文で引く。
function deliveryHeaderMap_(kind,headers,schema){
  const fields=createHeaderMap_(headers),map={fields,schema};
  const fixed=schema.headers[kind],keys=sheetSchema_('ja').headers[kind];
  fixed.forEach((label,i)=>{
    if(label in fields)map[keys[i]]=fields[label];
  });
  return map;
}

// 物理タブの固定見出しだけを既存の列キーに対応付ける。フォームの質問・任意列は対象外。
function sheetHeaderMap_(key,headers) {
  const map=Object.create(null),ja=sheetSchema_('ja').headers[key],en=sheetSchema_('en').headers[key];
  headers.forEach((value,i)=>{
    const name=String(value).trim(),index=en.indexOf(name),label=index<0?name:ja[index];
    if(!label||!ja.includes(label))return;
    if(label in map)throw new Error(text_('ja','sheet.bindingConflict',{names:label+' / '+name}));
    map[label]=i;
  });
  return map;
}

function isManagementHeader_(name) {
  return name===SCORING_MANAGEMENT_HEADER||name===sheetSchema_('en').management;
}

function scoringResponseColumns_(schema,headers,app) {
  return resolveColumns_(schema,headers,{
    emailHeader:app.emailHeader,studentNameHeader:app.studentNameHeader,formStatusHeader:app.formStatusHeader
  },['studentNameHeader']);
}

function managementIndex_(headers) {
  const index=headers.findIndex(isManagementHeader_);
  if(index>=0&&headers.slice(index+1).some(isManagementHeader_))throw recoveryError_('META_COLUMNS', '管理列が重複しています。');
  return index;
}

function initializeSheetSchema_(ss,requested) {
  const state=inspectSheetLanguage_(ss);
  if(requested!==undefined&&requested!=='ja'&&requested!=='en')sheetLanguageConflict_([String(requested)]);
  if(state.language&&requested&&requested!==state.language)sheetLanguageConflict_([state.language,requested]);
  if(!state.language&&state.sheets.some(sheet=>sheet.getLastRow()>0))
    throw new Error('[TURRET:UNKNOWN_BOOK] '+text_(adminLanguage_(),'setting.unknownBook'));
  const schema=sheetSchema_(state.language||requested||'ja');
  const props=PropertiesService.getScriptProperties();
  const savedConfig=props.getProperty('APP_CONFIG');
  // 旧表示だけが残っている場合、初期値で置き換えると元設定の手掛かりが消える。
  if(!savedConfig&&ss.getSheetByName(SETTINGS_SHEET_NAME)&&!ss.getSheetByName(CONFIG_SHEET_NAME))
    throw new Error(text_('ja','sheet.recoverConfig'));
  const send=ss.getSheetByName(schema.names.send);
  const config=getConfig_(ss);
  if(props.getProperty('APP_CONFIG_STORAGE')==='properties-v1'&&props.getProperty('APP_CONFIG_PARSE_ERROR')==='1')
    throw new Error(text_('ja','sheet.recoverConfig'));
  // 先に管理画面を開いて保存された初期値と未設定の場合だけ、新規英語ブックの本文列を補う。
  const useEnglishDefault=schema.language==='en'&&(!savedConfig||
    savedConfig===props.getProperty('APP_CONFIG_BACKUP')&&savedConfig===JSON.stringify(normalizeAppConfig_(buildDefaultConfig_())));
  if(useEnglishDefault)config.replyBodyHeader=schema.replyBody;
  // 設定依存の列も既存履歴や未設定の複製に合わせて検査し、他のタブを作る前に止める。
  const headers=getConfiguredSendHeaders_(config,schema);
  if(send?.getLastRow()&&(send.getLastRow()>1||!state.saved)) {
    if(send.getLastColumn()!==headers.length||!hasMatchingHeaders_(send,headers))sheetLanguageConflict_([schema.names.send]);
  }
  if(!state.saved) {
    props.setProperty(state.property,schema.language);
    if(props.getProperty(state.property)!==schema.language)throw new Error(text_('ja','sheet.languageSave'));
  }
  if(useEnglishDefault)saveConfig_(config);
  if(operationBook_)Object.assign(operationBook_,{schemaId:ss.getId(),schema});
  return schema;
}

// === 独立した採点画面で使用できる対象 ===
function internalSheetKind_(name,sheet,read) {
  if (['_templates', '_rules', '_scoring_decisions', '_scoring_saves'].includes(name)) return 'scoring';
  const definition=SHEET_DEFINITIONS_.get(name);
  if(!definition)return '';
  // 同名・同じシートIDの別ブックと混同しないよう、今回列挙したシート自体をキーにする。
  if(sheet&&read?.sheetKinds?.has(sheet))return read.sheetKinds.get(sheet);
  let kind=definition.key==='templates'?'scoring':'operation';
  if(sheet&&sheet.getLastRow()&&!sheetHeaderMatches_(sheet,definition))kind='';
  if(sheet&&read?.sheetKinds)read.sheetKinds.set(sheet,kind);
  return kind;
}
function scoringIsInternalSheet_(name,sheet,read) { return !!internalSheetKind_(name,sheet,read); }

/** キャッシュはこの実行中だけ使う。次のリクエストでは新しい回答と設定を読み取る。 */
function scoringReadContext_(books,managed) {
  const operation=getAppSpreadsheet_(),schema=operationSchema_(operation);
  return {operation,schema,app:getConfig_(operation),books:books || new Map(),sheetLists:new Map(),sheetKinds:new Map(),snapshots:new Map(),targets:null,
    managed:managed || (typeof getManagedRecords_==='function' ? getManagedRecords_(operation,null,schema) : [])};
}
function scoringBook_(read,id) {
  if(!read.books.has(id))read.books.set(id,read.operation.getId && id===read.operation.getId()?read.operation:SpreadsheetApp.openById(id));
  return read.books.get(id);
}
function scoringSheets_(read,id) {
  if(!read.sheetLists.has(id))read.sheetLists.set(id,scoringBook_(read,id).getSheets());
  return read.sheetLists.get(id);
}
function scoringSnapshot_(read,target) {
  if(!read.snapshots.has(target.key)) {
    const sheet=scoringSheets_(read,target.spreadsheetId).find(function(s){return String(s.getSheetId())===String(target.sheetId);});
    if(!sheet)throw recoveryError_('SCORE_TARGET', '回答シートが変更されました。読み直してください。');
    const lastRow=sheet.getLastRow(),lastCol=sheet.getLastColumn();
    if (read.boundedRead) {
      const data=read.boundedRead(sheet);
      read.snapshots.set(target.key,{sheet:sheet,lastRow:data.raw.length,lastCol:lastCol,values:data.raw,display:data.display});
      return read.snapshots.get(target.key);
    }
    read.snapshots.set(target.key,{sheet:sheet,lastRow:lastRow,lastCol:lastCol,values:lastRow && lastCol ? sheet.getRange(1,1,lastRow,lastCol).getValues() : [],display:null});
  }
  return read.snapshots.get(target.key);
}
function managedResponseTabs_(read) {
  if (read.responseTabs) return read.responseTabs;
  const tabs = new Map();
  read.managed.forEach(function(r) {
    if (r.kind !== 'form' || r.responseSheetId == null || r.ownerSpreadsheetId !== read.operation.getId() || r.ownerScriptId !== ScriptApp.getScriptId()) return;
    const id = String(r.responseSheetId);
    if (tabs.has(id)) throw recoveryError_('TAB_NAME', '回答タブの管理登録が重複しています。フォームの登録を確認してください。');
    tabs.set(id,r);
  });
  read.responseTabs = tabs;
  return tabs;
}

function isReturnSheet_(read,id,sheet,prefixes) {
  const name = sheet.getName();
  if (isManagedInternalSheet_(name,id,read.operation,sheet,read)) return false;
  if (read.operation.getId && id === read.operation.getId() && managedResponseTabs_(read).size) {
    const tabs=managedResponseTabs_(read);
    if (tabs.has(String(sheet.getSheetId()))) return true;
    for (const record of tabs.values()) {
      if (record.sheetName===name) throw recoveryError_('TAB_ID', "登録された回答タブとシートIDが違います。");
    }
    // 管理フォームと手動登録を併用する場合、未登録の複製タブを拾わない。
    if (!read.mappings) read.mappings = readMappingEntries_(true,read.operation,null,read.schema);
    if (!read.mappings.has(makeMappingLookupKey_(id,name))) return false;
  }
  return sheetMatchesPrefixes_(name,prefixes);
}

function getScoringTargets_(books,read,only) {
  read=read || scoringReadContext_(books);
  if(read.targets)return read.targets;
  const {app:config,operation} = read, records = managedResponseTabs_(read);
  const registeredNames = new Set(Array.from(records.values(),r=>r.sheetName)), targets = [];
  const sources = new Map((config.formSources || []).map(source=>[source.id,source]));
  if (records.size && !sources.has(operation.getId())) sources.set(operation.getId(), {id:operation.getId()});
  sources.forEach(function(source, id) {
    if (only && id !== only.spreadsheetId) return; // 保存時も登録元から絞り込む。
    const local = id === operation.getId();
    const book=scoringBook_(read,id),bookName=book.getName();
    scoringSheets_(read,id).forEach(function(sheet) {
      if (only && String(sheet.getSheetId()) !== String(only.sheetId)) return;
      const name = sheet.getName();
      const record = local && records.get(String(sheet.getSheetId()));
      // 登録名だけ一致するタブも残し、同名の差し替えを isReturnSheet_ で検出する。
      if (!record && !(local && registeredNames.has(name)) && !sheetMatchesPrefixes_(name,config.formSheetNamePrefix)) return;
      if (scoringIsInternalSheet_(name,sheet,read)) return;
      const returnEnabled = (config.formSources || []).some(function(s) { return s.id === id; }) && isReturnSheet_(read,id,sheet,config.formSheetNamePrefix);
      if (!returnEnabled && !record) return;
      targets.push({key:JSON.stringify([id, sheet.getSheetId()]), spreadsheetId:id, sheetId:sheet.getSheetId(),
        spreadsheetName:bookName, sheetName:name, label:bookName + ' / ' + name,
        courseId:String(record && record.courseId || source.courseId || ''), returnEnabled:returnEnabled,
        namesAvailable:!!record && !record.formUpdate && !record.settingsUpdate && !record.columnSetup,
        warning:returnEnabled ? '' : '返却対象の登録または接頭辞が一致していません。管理画面で確認してください。',
        url:'https://docs.google.com/spreadsheets/d/' + id + '/edit#gid=' + sheet.getSheetId()});
    });
  });
  if(!only)read.targets=targets;
  return targets;
}

function resolveScoringTarget_(target,read,{forSave=false}={}) {
  read=read || scoringReadContext_();
  if (typeof target === 'string') {
    try { const pair=JSON.parse(target); target={spreadsheetId:pair[0],sheetId:pair[1]}; } catch(error) { target=null; }
  }
  if (!target || !target.spreadsheetId || target.sheetId == null) throw recoveryError_('SCORE_TARGET', '採点対象の回答シートを選択してください。');
  const found=getScoringTargets_(null,read,forSave?target:null).find(function(t) {return t.spreadsheetId === target.spreadsheetId && String(t.sheetId) === String(target.sheetId);});
  if (!found) throw recoveryError_('SCORE_TARGET', '登録された採点対象ではありません。対象一覧を読み直してください。');
  const book=scoringBook_(read,found.spreadsheetId);
  const sheet=scoringSheets_(read,found.spreadsheetId).find(function(s) { return String(s.getSheetId()) === String(found.sheetId); });
  if (!sheet || scoringIsInternalSheet_(sheet.getName(),sheet,read)) throw recoveryError_('SCORE_TARGET', '採点対象が変更されました。一覧を読み直してください。');
  return {target:found,book:book,sheet:sheet};
}

function scoringGetTargets() { assertWebOperator_(); return getScoringTargets_(); }

/** 選択した回答タブを数式による名前の自動表示へ移行・修復し、名前だけを返す。 */
function scoringRefreshNames(target) {
  assertWebOperator_();
  return withAppLock_(function() {
    const read=scoringReadContext_(),context=resolveScoringTarget_(target,read);
    const record=read.managed.find(function(r) {
      return r.kind==='form' && r.ownerSpreadsheetId===context.target.spreadsheetId &&
        r.ownerSpreadsheetId===read.operation.getId() && r.ownerScriptId===ScriptApp.getScriptId() &&
        String(r.responseSheetId)===String(context.target.sheetId);
    });
    if(!record)throw recoveryError_('NAME_MANAGED', '名前補完はturretで管理しているフォームの回答シートで利用できます。');
    assertManagedOwner_(record);
    if(record.formUpdate || record.settingsUpdate || record.columnSetup)throw recoveryError_('UPDATE_GATE', 'フォーム・列・設定の更新を完了してから名前を補完してください。');
    const result=installManagedNameFormula_(record,context.sheet,read);
    if(record.nameFormulaVersion!==1){record.nameFormulaVersion=1;saveManagedRecord_(record);}
    const config=scoringLegacyApiGetConfig_(),headers=managedNameColumns_(record,context.sheet).headers;
    scoringLegacyApplyHeaderResolutionToConfig_(config,scoringLegacyBuildHeaderMeta_(headers));
    const column=scoringLegacyColA1ToIndex_(config.nameCol),length=Math.max(0,context.sheet.getLastRow()-1);
    result.configRevision=scoringWriteRevision_(config);
    result.nameColumn=config.nameCol;
    result.names=length&&column>0?context.sheet.getRange(2,column,length,1).getDisplayValues().map(function(row,i){return {rowNumber:i+2,name:row[0]};}):[];
    return result;
  });
}

function scoringGetConfig() { assertWebOperator_(); return scoringLegacyApiGetConfig_(); }
function scoringSetConfig(config) {
  assertWebOperator_();
  return withAppLock_(function() {
    scoringValidateConfigInput_(config);
    const copy=Object.assign({},config,{sheetName:''});
    return scoringLegacyApiSetConfig_(copy);
  });
}

function scoringGetInitData(params) {
  assertWebOperator_();
  const read=scoringReadContext_(),context=resolveScoringTarget_(params && (params.target || params.sheetName),read);
  const snapshot=scoringSnapshot_(read,context.target),config=scoringLegacyApiGetConfig_();
  const headerRow=config.headerRow || 1,headerValues=snapshot.values[headerRow-1] || [];
  try {
    scoringValidateResolvedConfig_(config,context.sheet,false,headerValues);
  } catch (error) {
    if (params.includeHeaderSettingsOnError !== true) throw error;
    // 設定の修正に使う見出しだけを返し、回答や採否、書込用の版情報は返さない。
    return {error:String(error.message || error),headerRow:headerRow,allHeaders:scoringLegacyBuildHeaderMeta_(headerValues).list};
  }
  const data=scoringLegacyApiGetInitData_(Object.assign({},params,{sheetName:context.target}),snapshot,config);
  data.target=context.target;
  data.sheetName=context.target.key;
  data.targetLabel=context.target.label;
  data.configRevision=scoringWriteRevision_(data.config);
  const versions=scoringRevisionReader_(context.target,config,read.app,headerValues,read.schema);
  const identities=new Map();
  for(const row of data.rows){
    const current=versions(snapshot.values[row.rowNumber-1]);
    row.answerRevision=current.answerRevision;
    row.gradeRevision=current.gradeRevision;
    // 同一人物・同時刻・同内容の提出は、行番号だけで区別しない。
    if(identities.has(row.answerRevision)){
      identities.get(row.answerRevision).answerRevision='';
      row.answerRevision='';
    }else identities.set(row.answerRevision,row);
  }
  const summary=!!(params && params.reviewMode==='summary');
  data.review=scoringReviewForTarget_(scoringBuildReviewIndex_(null,{read:read,summary:summary,focusTarget:context.target}),context.target,summary);
  return data;
}

// 管理列の初回移動や返却状態の変化は、回答・採点いずれの変更にも含めない。
// Sheets が数値として読み戻す得点だけ同じ表記にする。空欄・講評・回答には適用しない。
function scoringGradeValue_(plan,col,value){
  const text=String(value??'');
  return plan.scores.includes(col)&&text.trim()&&Number.isFinite(Number(text))?String(Number(text)):text;
}
function scoringRevisionReader_(target,config,app,headers,schema){
  const plan=scoringColumnPlan_(config);
  const columns=scoringResponseColumns_(schema,headers,app);
  const output=Array.from(new Set([...plan.scores,plan.comment,...plan.outputs].filter(Boolean)));
  const source=headers.map((name,i)=>({name,i})).filter(({name,i})=>
    !isManagementHeader_(name)&&i!==columns.formStatusHeader&&!output.includes(i+1));
  const email=columns.emailHeader,management=managementIndex_(headers);
  const identity=values=>source.map(({name,i})=>[name,values[i]]);
  function versions(values){
    const answer=identity(values);
    const known=email>=0&&String(values[email]||'').trim()&&source.some(({name,i})=>
      i!==email&&i!==columns.studentNameHeader&&String(values[i]??'').trim());
    const answerRevision=known?scoringDigest_([target.key,answer]):'';
    const grades=output.map(col=>scoringGradeValue_(plan,col,values[col-1]));
    const save=scoringReadGradeManagement_(values[management])?.save;
    const gradeRevision=scoringDigest_([grades,save?.state==='pending'?save.request||'pending':'']);
    return {answerRevision,gradeRevision,save,grades,output,plan};
  }
  versions.identity=identity;
  return versions;
}

function scoringCheckEdit_(entry,current){
  const {row,result,normalized}=entry;
  const reject=(code,error)=>Object.assign(result,{errorCode:code,error});
  if(!row.configRevision||!row.answerRevision||!row.gradeRevision)
    return reject('UNVERIFIED','元回答を特定できません。下書きと回答を確認してください。');
  if(row.answerRevision!==current.answerRevision)
    return reject('ANSWER_CHANGED','回答が変更されました。元回答と下書きを確認してください。');
  const next=current.grades.slice();
  const cells=scoringRowCells_(current.plan,normalized);
  for(const cell of cells)next[current.output.indexOf(cell.col)]=scoringGradeValue_(current.plan,cell.col,cell.value);
  const request=scoringDigest_([row.answerRevision,row.gradeRevision,normalized]);
  const saved=current.save;
  const gradeRevision=scoringDigest_([next,'']);
  if(saved?.state==='complete'&&saved.request===request&&current.gradeRevision===saved.gradeRevision&&gradeRevision===current.gradeRevision){
    Object.assign(result,{ok:true,answerRevision:row.answerRevision,gradeRevision});
    return;
  }
  const retry=saved?.state==='pending'&&saved.request===request&&saved.gradeRevision===gradeRevision&&
    current.grades.every((value,i)=>value===next[i]||scoringDigest_(value)===saved.before?.[i]);
  if(row.gradeRevision!==current.gradeRevision&&!retry)
    return reject('GRADE_CHANGED','採点が変更されました。最新の点数・講評と下書きを確認してください。');
  entry.save={request,gradeRevision,before:current.grades.map(value=>scoringDigest_(value))};
}

function scoringSaveRows(payload) {
  assertWebOperator_();
  if (!payload || !Array.isArray(payload.rows) || payload.rows.length > 100) throw new Error('保存する行は100件以内で指定してください。');
  return withAppLock_(function() {
    const records=typeof assertNoManagedFormUpdate_ === 'function' ? assertNoManagedFormUpdate_({kinds:['form','column-plan']}) : undefined;
    const read=scoringReadContext_(null,records);
    const context=resolveScoringTarget_(payload.target || payload.sheetName,read,{forSave:true}), sheet=context.sheet;
    const config=scoringLegacyApiGetConfig_();
    const templateId=String(config.ruleTemplateId||payload.templateId||'').trim();
    const template=templateId&&scoringReadTemplateTable_().templates.find(t=>t.name===templateId);
    if(templateId&&!template)throw recoveryError_('SCORE_TEMPLATE');
    const policy=scoringNormalizeScorePolicy_(template?template.scorePolicy:undefined,templateId);
    const headers=sheet.getRange(config.headerRow||1,1,1,sheet.getLastColumn()).getValues()[0];
    const record=context.target.spreadsheetId===read.operation.getId()&&managedResponseTabs_(read).get(String(sheet.getSheetId()));
    const questions=record?.baseHeaders||[];
    const layout=scoringValidateResolvedConfig_(config,sheet,true,headers,questions,read.app);
    // 管理ヘッダは常に1行目にある。採点見出しが1行目なら検証済みのメモを使う。
    let previousRevision=(config.headerRow || 1)===1?layout && layout.writeRevision:undefined;
    const displayColumnsBeforeSave=config.displayCols.filter(function(col){return col && col.trim();});
    const revision=scoringWriteRevision_(config),lastRow=sheet.getLastRow();
    const entries=payload.rows.map(function(row) {
      const result={rowNumber:row && row.rowNumber,ok:false};
      try {
        if(row && row.configRevision && row.configRevision!==revision) {
          if(previousRevision===undefined)previousRevision=scoringPreviousLayoutRevision_(sheet);
          if(row.configRevision!==previousRevision)throw recoveryError_('SCORE_DRAFT', '採点の列設定が変更されました。元の列設定に戻して保存するか、下書きの内容と保存先を確認してください。');
        }
        if (!row || !Number.isInteger(row.rowNumber) || row.rowNumber <= config.headerRow || row.rowNumber < config.startRow || row.rowNumber > lastRow) throw recoveryError_('SCORE_ROW', '保存する回答行が不正です。');
        const normalized=scoringLegacyNormalizeRowPayload_(row,config);
        if(row.templateId!==undefined&&row.templateId!==templateId)throw recoveryError_('SCORE_TEMPLATE');
        scoringValidateScores_(normalized.scores,policy,config.scoreCols);
        return {row,key:scoringResponseKey_(context.target,row.rowNumber),normalized:normalized,result:result};
      } catch(error) { result.errorCode="INVALID";result.recoveryCode=recoveryCode_(error);result.error=String(error.message || error);return {result:result}; }
    });
    const candidates=entries.filter(entry=>!entry.result.error);
    if(candidates.length){
      // 読込後に同じ提出が別の行に挿入された場合も、行番号だけで選ばない。
      const first=(config.headerRow||1)+1;
      const email=scoringResponseColumns_(read.schema,headers,read.app).emailHeader;
      const size=lastRow-first+1;
      let values;
      if(email>=0&&size>50){
        const addresses=sheet.getRange(first,email+1,size,1).getValues();
        const selected=new Set(candidates.map(e=>String(addresses[e.row.rowNumber-first][0]).trim().toLowerCase()));
        const matches=[];
        addresses.forEach(([value],i)=>{if(selected.has(String(value).trim().toLowerCase()))matches.push({index:i+first});});
        const blocks=managedRowBlocks_(matches);
        // ばらばらの小範囲を大量取得する場合は一括読込に戻す。
        if(blocks.length<=8&&matches.length+size/headers.length<size){
          values=[];
          for(const block of blocks){
            const rows=sheet.getRange(block.index,1,block.values.length,headers.length).getValues();
            rows.forEach((row,i)=>{values[block.index-first+i]=row;});
          }
        }
      }
      if(!values)values=sheet.getRange(first,1,size,headers.length).getValues();
      const versions=scoringRevisionReader_(context.target,config,read.app,headers,read.schema);
      const counts=new Map(),wanted=new Set();
      for(const entry of candidates){
        const row=values[entry.row.rowNumber-first];
        entry.identity=JSON.stringify(versions.identity(row));
        wanted.add(entry.identity);
      }
      for(const row of values){
        if(!row)continue;
        const identity=JSON.stringify(versions.identity(row));
        if(wanted.has(identity))counts.set(identity,(counts.get(identity)||0)+1);
      }
      for(const entry of candidates){
        const current=versions(values[entry.row.rowNumber-first]);
        if(counts.get(entry.identity)!==1)current.answerRevision='';
        scoringCheckEdit_(entry,current);
      }
    }
    const validEntries=candidates.filter(entry=>entry.save);
    let journal;
    if(validEntries.length) {
      journal=scoringManagementColumn_(sheet,true,read.app.formStatusHeader,validEntries.map(function(entry){return entry.result.rowNumber;}));
      scoringValidateResolvedConfig_(config,sheet,true,undefined,questions,read.app);
      const plan=scoringColumnPlan_(config);
      validEntries.forEach(function(entry){entry.cells=scoringRowCells_(plan,entry.normalized);});
    }
    // 同じ行を繰り返し編集しても、空欄の得点を含めて入力順を保つ。
    let batch=[],seen=new Set();
    entries.forEach(function(entry){
      if(!entry.save)return;
      if(seen.has(entry.key)){scoringSaveBatch_(sheet,batch,journal);batch=[];seen.clear();}
      batch.push(entry);seen.add(entry.key);
    });
    if(batch.length)scoringSaveBatch_(sheet,batch,journal);
    const results=entries.map(function(entry){return entry.result;});
    const response={ok:results.every(function(r){return r.ok;}),sheetName:context.target.key,results:results};
    if(payload.refreshDisplays) {
      // 表示の読み取りだけが失敗しても、確定済みの採点を保存失敗に戻さない。
      try {
        response.displayRefresh=scoringReadSavedDisplays_(sheet,config,results);
        // 初回の管理列整理による位置変更だけを、保存前の表示列と対応付ける。
        if(JSON.stringify(displayColumnsBeforeSave)!==JSON.stringify(response.displayRefresh.columns))response.displayRefresh.previousColumns=displayColumnsBeforeSave;
      }
      catch(error) {response.displayRefresh={error:String(error.message || error)};}
    }
    return response;
  },0,()=>({ok:false,errorCode:'BUSY',results:[]}));
}

/** 保存成功行の表示列を読み直す。隣接行はまとめ、空欄の得点や数式もシートの値を使う。 */
function scoringReadSavedDisplays_(sheet,config,results) {
  const columns=config.displayCols.filter(function(col){return col && col.trim();});
  const indices=columns.map(scoringLegacyColA1ToIndex_);
  const numbers=Array.from(new Set(results.filter(function(result){return result.ok;}).map(function(result){return result.rowNumber;}))).sort(function(a,b){return a-b;});
  const rows=[];
  if(!indices.length)return {columns:columns,rows:numbers.map(function(n){return {rowNumber:n,displays:[]};})};
  const first=Math.min.apply(null,indices),last=Math.max.apply(null,indices);
  for(let i=0;i<numbers.length;) {
    let end=i+1;
    while(end<numbers.length && numbers[end]===numbers[end-1]+1)end++;
    const values=sheet.getRange(numbers[i],first,end-i,last-first+1).getValues();
    values.forEach(function(row,offset){rows.push({rowNumber:numbers[i]+offset,displays:indices.map(function(col){return scoringLegacyToClientCellValue_(row[col-first]);})});});
    i=end;
  }
  return {columns:columns,rows:rows};
}

/** 保留中の記録は回答より先に永続化し、完了記録は回答の保存確認後に更新する。 */
function scoringSaveBatch_(sheet,entries,journal) {
  try {
    scoringWriteSaveRecords_(journal,entries,'pending');
    const blocks=[];
    entries.forEach(function(entry){
      let block;
      entry.cells.forEach(function(cell){
        if(!block || cell.col!==block.col+block.values.length){
          block={row:entry.result.rowNumber,col:cell.col,values:[],entry:entry};blocks.push(block);
        }
        block.values.push(scoringSheetLiteral_(cell.value));
      });
    });
    scoringWriteBlocks_(sheet,blocks,function(block,error){block.entry.result.error=String(error.message || error);});
    SpreadsheetApp.flush();
    const completed=entries.filter(function(entry){return !entry.result.error;});
    scoringWriteSaveRecords_(journal,completed,'complete');
    completed.forEach(function(entry){
      Object.assign(entry.result,{ok:true,answerRevision:entry.row.answerRevision,gradeRevision:entry.save.gradeRevision});
    });
  } catch(error) {
    entries.forEach(function(entry){if(!entry.result.error)entry.result.error=String(error.message || error);});
  }
  for(const {result} of entries)if(!result.ok)result.errorCode='PARTIAL_SAVE';
}

/** 書き込み列が同じ隣接行だけをまとめる。間のセルを既存値で埋めない。 */
function scoringWriteBlocks_(sheet,blocks,onError) {
  blocks.sort(function(a,b){return a.col-b.col || a.values.length-b.values.length || a.row-b.row;});
  for(let i=0;i<blocks.length;) {
    let end=i+1;
    while(end<blocks.length && blocks[end].col===blocks[i].col && blocks[end].values.length===blocks[i].values.length && blocks[end].row===blocks[end-1].row+1)end++;
    const group=blocks.slice(i,end);
    const write=function(rows){sheet.getRange(rows[0].row,rows[0].col,rows.length,rows[0].values.length).setValues(rows.map(function(row){return row.values;}));};
    try { write(group); }
    catch(error) {
      if(!onError)throw error;
      // セル単位の書き込みは再実行しても同じ結果になる。一括書き込み失敗時は行ごとに失敗を切り分ける。
      if(group.length===1)onError(group[0],error);
      else group.forEach(function(block){try{write([block]);}catch(rowError){onError(block,rowError);}});
    }
    i=end;
  }
}

function scoringWriteSaveRecords_(journal,entries,state) {
  if(!entries.length)return;
  scoringPatchManagement_(journal,entries.map(function(entry){
    const {request,gradeRevision,before}=entry.save;
    return {row:entry.result.rowNumber,patch:{save:{state,request,gradeRevision,before:state==='pending'?before:undefined}}};
  }));
}

function scoringGetTargetSpreadsheetEditUrl(params) { assertWebOperator_(); return resolveScoringTarget_(params && (params.target || params.sheetName)).target.url; }
function scoringGetRulesEditUrl() { assertWebOperator_(); return scoringGetTemplateTable().url; }
function scoringGetRuleTemplates() { assertWebOperator_(); return withAppLock_(scoringTableTemplateList_); }
function scoringGetRules(params) { assertWebOperator_(); return withAppLock_(function(){return scoringTableRules_(params);}); }
function scoringExportConfig() { assertWebOperator_(); return scoringLegacyApiExportConfig_(); }
function scoringExportTemplatePack() { assertWebOperator_(); return withAppLock_(scoringBuildTemplatePack_); }
// 管理画面の一括出力は既にロック済みなので、内部の共通生成処理を使う。
function scoringBuildTemplatePack_() { return {meta:{type:'turret-grading-template-pack',version:2},templates:scoringReadTemplateTable_().templates}; }
function scoringSetSlotLabels(labels) { assertWebOperator_(); return withAppLock_(function(){return scoringLegacyApiSetSlotLabels_(labels);}); }
function scoringEnsureRuleSheets() { assertWebOperator_(); return withAppLock_(function(){scoringEnsureTemplateTable_();return {ok:true};}); }
// 設定取込時は衝突したファイル内の順番だけを伝え、教員の入力や例外原文を画面に渡さない。
function checkTemplateNamesForImport_(incoming,existing=[]) {
  const names=new Set(existing.map(t=>t.name));
  incoming.forEach((t,i)=>{
    const name=String(t.name||'').trim();
    if(names.has(name))throw new Error('[TURRET:DUPLICATE_TEMPLATE] '+(i+1)+' '+text_('ja','common.duplicateTemplate',{index:i+1}));
    names.add(name);
  });
}
function scoringImportTemplatePack(payload) {
  assertWebOperator_();
  return withAppLock_(function(){
    scoringAssertTemplatePackV2_(payload);
    const current=scoringReadTemplateTable_(),incoming=scoringNormalizeTemplates_(payload.templates);
    checkTemplateNamesForImport_(incoming,current.templates);
    scoringWriteTemplateTable_(current.templates.concat(incoming),current.revision);
    return {ok:true,imported:{templates:incoming.length,rules:incoming.reduce(function(n,t){return n+t.rules.length;},0)}};
  });
}
function scoringImportConfig(payload) {
  assertWebOperator_();
  return withAppLock_(function(){
    const copy=JSON.parse(JSON.stringify(payload));
    (copy.config || copy).sheetName='';
    scoringValidateConfigInput_(copy.config || copy);
    return scoringLegacyApiImportConfig_(copy);
  });
}
function scoringRestoreLatestConfigBackup() { assertWebOperator_(); return withAppLock_(scoringLegacyApiRestoreLatestConfigBackup_); }

// ルールは13列の表、入力制限は運用ブックとテンプレート名ごとの内部設定に保存する。
function scoringTemplateHeaders_(schema=sheetSchema_('ja')) {
  return schema.headers.templates.slice();
}
function scoringTemplateOldFormatError_() {
  return recoveryError_('RULE_TABLE', '採点テンプレは旧形式、またはヘッダ構成が異なります。元のシートと設定JSONをバックアップした後、採点テンプレシートを別名で保管し、新しい13列の表を作り直してください。旧パックはバージョン2の形式で作り直してください。自動変換は行いません。');
}
function scoringAssertTemplatePackV2_(payload) {
  if(!payload || !payload.meta || payload.meta.type!=='turret-grading-template-pack' || payload.meta.version!==2)throw recoveryError_('RULE_PACK', '採点テンプレパックはバージョン2を指定してください。旧形式は取り込めません。元のJSONをバックアップし、入力制限と出力別表示を含むバージョン2で作り直してください。');
  if(!Array.isArray(payload.templates))throw recoveryError_('RULE_PACK', '採点テンプレートを配列で指定してください。');
  payload.templates.forEach(function(t){
    if(!t || !Array.isArray(t.scorePolicy))throw recoveryError_('RULE_PACK', 'バージョン2の各テンプレートには枠1〜5の入力制限を含めてください。');
    if(!Array.isArray(t.rules) || t.rules.some(function(r){return !r || !Array.isArray(r.outputVisible);}))throw recoveryError_('RULE_PACK', 'バージョン2の各ルールには出力1〜3の表示設定を含めてください。');
  });
  checkTemplateNamesForImport_(payload.templates);
}
function scoringParseCondition_(value) {
  const text=String(value==null?'':value).trim().replace(/^=</,'<=').replace(/^=>/,'>=');
  if(!text)return {op:'any'};
  const match=text.match(/^(>=|<=|>|<|=)?\s*(-?(?:\d+(?:\.\d*)?|\.\d+))$/);
  if(!match || !Number.isFinite(Number(match[2])))throw recoveryError_('RULE_SYNTAX', "条件は数値、>1、>=2、<3、<=2 の形式で入力してください。");
  return {op:match[1] || '=',value:Number(match[2])};
}
function scoringConditionMatches_(condition,value) {
  if(condition.op==='any')return true;
  if(value==null || String(value).trim()==='' || !Number.isFinite(Number(value)))return false;
  const n=Number(value),v=condition.value;
  return condition.op==='='?n===v:condition.op==='>'?n>v:condition.op==='>='?n>=v:condition.op==='<'?n<v:n<=v;
}
function scoringTemplateText_(text,scores) {
  return String(text).replace(/\{(枠[1-5]|合計|slot[1-5]|sum)\}/g,function(_,key){
    if((key==='合計'||key==='sum'))return String(scores.reduce(function(sum,v){return sum+(v!=null && String(v).trim()!=='' && Number.isFinite(Number(v))?Number(v):0);},0));
    const value=scores[Number(key.slice(-1))-1];return value==null?'':String(value);
  });
}
function scoringTemplateFlag_(value) {
  if(value==null || String(value).trim()==='')return true;
  if(value===true || /^(1|true|はい)$/i.test(String(value).trim()))return true;
  if(value===false || /^(0|false|いいえ)$/i.test(String(value).trim()))return false;
  throw recoveryError_('RULE_FLAG');
}
function scoringNormalizeScorePolicy_(policy,name) {
  if(policy===undefined)return Array.from({length:5},function(){return {mode:'any'};});
  if(!Array.isArray(policy) || policy.length!==5)throw recoveryError_('RULE_POLICY');
  return policy.map(function(p,i){
    if(!p || typeof p!=='object' || Array.isArray(p) || !['any','list'].includes(p.mode))throw recoveryError_('RULE_POLICY');
    if(p.mode==='any')return {mode:'any'};
    if(!Array.isArray(p.values) || !p.values.length || p.values.length>20)throw recoveryError_('RULE_POLICY');
    const values=p.values.map(function(v){if(typeof v!=='number' || !Number.isFinite(v))throw recoveryError_('RULE_POLICY');return v;});
    if(new Set(values).size!==values.length)throw recoveryError_('RULE_POLICY');
    return {mode:'list',values:values.sort(function(a,b){return a-b;})};
  });
}
function scoringNormalizeTemplates_(templates) {
  if(!Array.isArray(templates) || templates.length>100)throw recoveryError_('RULE_COUNT', 'テンプレートは100件以内で指定してください。');
  const names=new Set();let totalRules=0;
  return templates.map(function(t){
    if(!t || !String(t.name || '').trim())throw recoveryError_('RULE_NAME', 'テンプレート名が空欄です。');
    if(Object.prototype.hasOwnProperty.call(t,'domains'))throw scoringTemplateOldFormatError_();
    const name=String(t.name).trim();
    if(name.length>100 || names.has(name))throw recoveryError_('RULE_NAME', "テンプレート名が重複、または長すぎます。");
    names.add(name);
    const scorePolicy=scoringNormalizeScorePolicy_(t.scorePolicy,name);
    if(!Array.isArray(t.rules) || t.rules.length>500)throw recoveryError_('RULE_COUNT', "ルールは500行以内で指定してください。");
    totalRules+=t.rules.length;if(totalRules>2000)throw recoveryError_('RULE_COUNT', '表全体のルールは2000行以内で指定してください。');
    const rules=t.rules.map(function(r,i){
      if(!r || !Array.isArray(r.conditions) || r.conditions.length!==5 || !Array.isArray(r.outputs) || r.outputs.length!==3)throw recoveryError_('RULE_PACK');
      if(Object.prototype.hasOwnProperty.call(r,'visible'))throw scoringTemplateOldFormatError_();
      const conditions=r.conditions.map(function(v){const text=String(v==null?'':v).trim();if(text.length>100)throw recoveryError_('RULE_LENGTH', '条件は100文字以内で入力してください。');return text;});
      const outputs=r.outputs.map(function(v){const text=String(v==null?'':v);if(text.length>10000)throw recoveryError_('RULE_LENGTH', '出力は10000文字以内で入力してください。');return text;});
      const flags=r.outputVisible===undefined?[true,true,true]:r.outputVisible;
      if(!Array.isArray(flags) || flags.length!==3)throw recoveryError_('RULE_PACK');
      return {conditions:conditions,outputs:outputs,outputVisible:flags.map(scoringTemplateFlag_),enabled:scoringTemplateFlag_(r.enabled),sheetRow:Number.isInteger(r.sheetRow)&&r.sheetRow>=2?r.sheetRow:null};
    }).filter(function(r){return r.conditions.some(Boolean) || r.outputs.some(function(v){return v!=='';});});
    return {name:name,scorePolicy:scorePolicy,rules:rules};
  });
}
// 連結文字の衝突を避けるため、ブックIDと名前をそれぞれJSON化してハッシュにする。
function scoringTemplatePolicyPrefix_(ss=getAppSpreadsheet_()) {return 'TURRET_TEMPLATE_POLICY_V2_'+scoringDigest_(ss.getId())+'_';}
function scoringTemplatePolicyKey_(name,prefix=scoringTemplatePolicyPrefix_()) {return prefix+scoringDigest_(name);}
function scoringTemplateRecoveryKey_(ss=getAppSpreadsheet_()) {return 'TURRET_TEMPLATE_RECOVERY_V2_'+scoringDigest_(ss.getId());}
function scoringTemplatePolicySnapshot_(prefix=scoringTemplatePolicyPrefix_()) {
  const all=PropertiesService.getScriptProperties().getProperties(),values={};
  Object.keys(all).filter(function(k){return k.indexOf(prefix)===0;}).sort().forEach(function(k){values[k]=all[k];});
  return values;
}
function scoringReadTemplatePolicies_(raw,names,prefix=scoringTemplatePolicyPrefix_()) {
  const policies=new Map();
  Object.keys(raw).forEach(function(key){
    let record;try{record=JSON.parse(raw[key]);}catch(e){throw recoveryError_('RULE_POLICY', '採点テンプレの入力制限を読み取れません。設定JSONと内部設定を確認してください。');}
    if(!record || typeof record.name!=='string' || !Array.isArray(record.scorePolicy) || key!==scoringTemplatePolicyKey_(record.name,prefix))throw recoveryError_('RULE_POLICY', '採点テンプレの入力制限と名前が一致しません。設定JSONと内部設定を確認してください。');
    const policy=scoringNormalizeScorePolicy_(record.scorePolicy,record.name);
    if(!names.has(record.name) && policy.some(function(p){return p.mode==='list';}))throw recoveryError_('RULE_RENAME', "入力制限があるテンプレートがシートにありません。シートで改名・削除した場合は元の名前に戻し、編集画面で名前変更・削除してください。入力制限を別の名前へ自動で引き継ぐことはできません。");
    if(names.has(record.name))policies.set(record.name,policy);
  });
  return policies;
}
function scoringReadTemplateTable_(allowInProgress,schema,ss=getAppSpreadsheet_()) {
  schema=schema||operationSchema_(ss);
  const sheet=ss.getSheetByName(schema.names.templates),headers=schema.headers.templates;
  const recovery=PropertiesService.getScriptProperties().getProperty(scoringTemplateRecoveryKey_(ss));
  if(recovery && allowInProgress!==true)throw recoveryError_('RULE_RESTORE');
  const rawValues=sheet && sheet.getLastRow()?sheet.getRange(1,1,sheet.getLastRow(),Math.max(headers.length,sheet.getLastColumn())).getDisplayValues():[];
  if(rawValues.length && (!templateHeadersMatch_(schema,rawValues[0]) || rawValues.some(function(r){return r.slice(13).some(function(v){return String(v).trim()!=='';});})))throw scoringTemplateOldFormatError_();
  const values=rawValues.map(function(row){return row.slice(0,13);}),templates=[],byName=new Map();
  values.slice(1).forEach(function(row,index){
    if(!row.some(function(v){return String(v).trim()!=='';}))return;
    const name=String(row[0] || '').trim();if(!name)throw recoveryError_('RULE_NAME', '採点テンプレ '+(index+2)+'行: テンプレート名が空欄です。');
    if(!byName.has(name)){const t={name:name,rules:[]};byName.set(name,t);templates.push(t);}
    if(row.slice(1,9).some(function(v){return v!=='';}))byName.get(name).rules.push({conditions:row.slice(1,6),outputs:row.slice(6,9),outputVisible:row.slice(9,12),enabled:row[12],sheetRow:index+2});
  });
  const prefix=scoringTemplatePolicyPrefix_(ss),rawPolicies=scoringTemplatePolicySnapshot_(prefix);
  const policies=scoringReadTemplatePolicies_(rawPolicies,new Set(byName.keys()),prefix);
  templates.forEach(function(t){t.scorePolicy=policies.get(t.name);});
  return {templates:scoringNormalizeTemplates_(templates),revision:scoringDigest_([ss.getId(),values,rawPolicies]),url:'https://docs.google.com/spreadsheets/d/'+ss.getId()+'/edit'+(sheet?'#gid='+sheet.getSheetId():'')};
}
function scoringEnsureTemplateTable_(allowInProgress,schema,ss=getAppSpreadsheet_()) {
  schema=schema||operationSchema_(ss);
  // 既存の旧形式を変更しない。初期化にも読込みと同じ安全検査を適用する。
  scoringReadTemplateTable_(allowInProgress,schema,ss);
  let sheet=ss.getSheetByName(schema.names.templates);
  if(!sheet)sheet=ss.insertSheet(schema.names.templates);
  if(sheet.getMaxColumns()<13)sheet.insertColumnsAfter(sheet.getMaxColumns(),13-sheet.getMaxColumns());
  if(!sheet.getLastRow()){
    sheet.getRange(1,1,sheet.getMaxRows(),13).setNumberFormat('@');
    sheet.getRange(1,1,1,13).setValues([schema.headers.templates]).setFontWeight('bold').setBackground('#e7f0ea');sheet.setFrozenRows(1);
    sheet.setColumnWidths(1,1,180);sheet.setColumnWidths(2,5,80);sheet.setColumnWidths(7,3,240);sheet.setColumnWidths(10,4,125);
    sheet.getRange(1,1,sheet.getMaxRows(),13).setWrap(true);
  }
  const header=sheet.getRange(1,1,1,13);
  const notes=header.getNotes()[0];
  if(notes.some(note=>!note))header.setNotes([schema.templateNotes.map((note,i)=>notes[i]||note)]);
  return sheet;
}
function scoringGetTemplateTable() {assertWebOperator_();return withAppLock_(scoringReadTemplateTable_);}
function scoringTemplatePolicyValues_(templates) {
  const values={},props=PropertiesService.getScriptProperties(),all=props.getProperties(),prefix=scoringTemplatePolicyPrefix_();
  templates.forEach(function(t){
    const key=scoringTemplatePolicyKey_(t.name,prefix),value=JSON.stringify({name:t.name,scorePolicy:t.scorePolicy});
    if(utf8ByteLength_(value)>8000)throw recoveryError_('RULE_ITEM_SIZE');
    values[key]=value;
  });
  const bytes=Object.keys(all).filter(function(k){return k.indexOf(prefix)!==0;}).reduce(function(n,k){return n+utf8ByteLength_(k)+utf8ByteLength_(all[k]);},0)
    +Object.keys(values).reduce(function(n,k){return n+utf8ByteLength_(k)+utf8ByteLength_(values[k]);},0);
  // 改名時は新旧のキーが一時的に併存するため、その最大容量も確認する。
  const peak=Object.keys(all).reduce(function(n,k){return n+utf8ByteLength_(k)+utf8ByteLength_(all[k]);},0)
    +Object.keys(values).reduce(function(n,k){return n+(Object.prototype.hasOwnProperty.call(all,k)?Math.max(0,utf8ByteLength_(values[k])-utf8ByteLength_(all[k])):utf8ByteLength_(k)+utf8ByteLength_(values[k]));},0);
  if(Math.max(bytes,peak)>450000)throw recoveryError_('RULE_SPACE', '内部設定の容量が不足しています。不要なテンプレートや設定をバックアップして整理してください（450,000バイト以内）。');
  return values;
}
function scoringReplaceTemplatePolicies_(values) {
  const props=PropertiesService.getScriptProperties(),current=scoringTemplatePolicySnapshot_();
  Object.keys(values).forEach(function(k){if(current[k]!==values[k])props.setProperty(k,values[k]);});
  Object.keys(current).forEach(function(k){if(!Object.prototype.hasOwnProperty.call(values,k))props.deleteProperty(k);});
  const stored=scoringTemplatePolicySnapshot_(),ordered={};
  Object.keys(values).sort().forEach(function(k){ordered[k]=values[k];});
  if(scoringDigest_(stored)!==scoringDigest_(ordered))throw recoveryError_('RULE_RESTORE', '採点テンプレの入力制限の保存を確認できません。');
}
function scoringTemplateSnapshot_(ss) {
  const name=operationSchema_(ss).names.templates,snapshot=snapshotSheetContents_(ss,name),sheet=ss.getSheetByName(name);
  snapshot.formulas=sheet?sheet.getDataRange().getFormulas():[];snapshot.policies=scoringTemplatePolicySnapshot_();
  return snapshot;
}
function scoringClearTemplateWriteMarker_() {
  const props=PropertiesService.getScriptProperties(),key=scoringTemplateRecoveryKey_();
  props.deleteProperty(key);
  if(props.getProperty(key)!==null)throw recoveryError_('RULE_RESTORE', '採点テンプレの保存中マーカーを解除できません。');
}
function scoringRestoreTemplateSnapshot_(ss,snapshot,revision) {
  // 書込み前に失敗した場合は、変更されていない保存先へ復元を書き込まない。
  try{if(scoringReadTemplateTable_(true).revision===revision){scoringClearTemplateWriteMarker_();return;}}catch(readError){}
  const failures=[];
  try{
    let sheet=ss.getSheetByName(snapshot.name);
    if(!snapshot.exists){if(sheet)ss.deleteSheet(sheet);}
    else{
      if(!sheet)sheet=ss.insertSheet(snapshot.name);
      const height=Math.max(snapshot.values.length,sheet.getLastRow(),1),width=Math.max(snapshot.values[0]?snapshot.values[0].length:0,sheet.getLastColumn(),13);
      const rows=Array.from({length:height},function(_,r){return Array.from({length:width},function(_,c){
        if(snapshot.formulas[r] && snapshot.formulas[r][c])return snapshot.formulas[r][c];
        return snapshot.values[r] && snapshot.values[r][c]!=null?scoringSheetLiteral_(snapshot.values[r][c]):'';
      });});
      if(sheet.getMaxRows()<height)sheet.insertRowsAfter(sheet.getMaxRows(),height-sheet.getMaxRows());
      sheet.getRange(1,1,height,width).setValues(rows);
    }
  }catch(e){failures.push(String(e));}
  try{scoringReplaceTemplatePolicies_(snapshot.policies);}catch(e){failures.push(String(e));}
  if(failures.length)throw new Error(failures.join('\n'));
  if(scoringReadTemplateTable_(true).revision!==revision)throw recoveryError_('RULE_RESTORE', '採点テンプレートの復元値が一致しません。');
  scoringClearTemplateWriteMarker_();
}
function scoringTemplateComparable_(templates) {
  return templates.map(function(t){return {name:t.name,scorePolicy:t.scorePolicy,rules:t.rules.map(function(r){return {conditions:r.conditions,outputs:r.outputs,outputVisible:r.outputVisible,enabled:r.enabled};})};});
}
function scoringWriteTemplateTable_(templates,revision,onBeforeWrite) {
  const normalized=scoringNormalizeTemplates_(templates),validation=scoringValidateTemplateTable_({templates:normalized});
  const errors=validation.issues.filter(function(i){return i.severity==='error';});
  if(errors.length)throw new Error(errors.slice(0,5).map(function(i){return i.message;}).join('\n'));
  const current=scoringReadTemplateTable_();
  if(typeof revision!=='string' || revision!==current.revision)throw recoveryError_('RULE_CONFLICT', 'シートが変更されています。入力制限も含めて編集内容をコピーしてから再読込してください。');
  const policyValues=scoringTemplatePolicyValues_(normalized),ss=getAppSpreadsheet_(),snapshot=scoringTemplateSnapshot_(ss);
  // 読み込みで検証済みの既存見出しを保持し、新規作成時だけ現行の見出しを使う。
  const header=snapshot.values?.[0];
  const rows=[header?.[0]?header.slice(0,13):scoringTemplateHeaders_(operationSchema_(ss))];
  normalized.forEach(function(t){
    const rules=t.rules.length?t.rules:[{conditions:['','','','',''],outputs:['','',''],enabled:true,outputVisible:[true,true,true]}];
    rules.forEach(function(r){rows.push([t.name].concat(r.conditions,r.outputs,r.outputVisible.map(function(v){return v?'1':'0';}),[r.enabled?'1':'0']));});
  });
  // 競合検査を通り、実際の変更に入る時点を一括読み込み側へ通知する。
  if(scoringReadTemplateTable_().revision!==current.revision)throw recoveryError_('RULE_CONFLICT', 'シートが変更されています。編集内容をコピーしてから再読込してください。');
  let writeAttempted=false;
  try{
    // 両保存先の変更中は別リクエストの採点を止め、中断時にも安全側で停止する。
    const props=PropertiesService.getScriptProperties(),markerKey=scoringTemplateRecoveryKey_(),marker='RULE_RESTORE';
    props.setProperty(markerKey,marker);
    if(props.getProperty(markerKey)!==marker)throw recoveryError_('RULE_RESTORE', '採点テンプレの保存中マーカーを確認できません。');
    if(scoringReadTemplateTable_(true).revision!==current.revision)throw recoveryError_('RULE_CONFLICT', 'シートが変更されています。編集内容をコピーしてから再読込してください。');
    if(onBeforeWrite)onBeforeWrite();
    writeAttempted=true;
    const sheet=scoringEnsureTemplateTable_(true),oldRows=sheet.getLastRow();
    if(sheet.getMaxRows()<rows.length)sheet.insertRowsAfter(sheet.getMaxRows(),rows.length-sheet.getMaxRows());
    // 末尾の消去も一度の書込みに含める。書込み後に表と入力制限の両方を検証する。
    while(rows.length<oldRows)rows.push(Array(13).fill(''));
    sheet.getRange(1,1,rows.length,13).setNumberFormat('@').setValues(rows.map(function(row){return row.map(scoringSheetLiteral_);}));
    sheet.setFrozenRows(1);scoringReplaceTemplatePolicies_(policyValues);SpreadsheetApp.flush();
    const saved=scoringReadTemplateTable_(true);
    if(scoringDigest_(scoringTemplateComparable_(saved.templates))!==scoringDigest_(scoringTemplateComparable_(normalized)))throw recoveryError_('RULE_RESTORE', '採点テンプレの保存結果が一致しません。');
    scoringClearTemplateWriteMarker_();
    return saved;
  }catch(error){
    try{if(writeAttempted)scoringRestoreTemplateSnapshot_(ss,snapshot,current.revision);else scoringClearTemplateWriteMarker_();}
    catch(restoreError){
      const detail=String(error)+'\n'+String(restoreError);
      try{PropertiesService.getScriptProperties().setProperty(scoringTemplateRecoveryKey_(),detail.slice(0,1000));}catch(markerError){Logger.log(markerError);}
      throw recoveryError_('RULE_RESTORE', "採点テンプレの保存に失敗し、復旧も完了していません。シートと入力制限をバックアップから確認してください。");
    }
    throw error;
  }
}
function scoringSaveTemplateTable(payload) {
  assertWebOperator_();return withAppLock_(function(){return scoringWriteTemplateTable_(payload && payload.templates,payload && payload.revision);});
}
function scoringValidateTemplateTable(payload) {assertWebOperator_();return scoringValidateTemplateTable_(payload);}
// 各枠を有限集合または数値区間として扱い、全組合せを作らずに重複を調べる。
function scoringConditionDomain_(policy,condition) {
  if(policy.mode==='list')return {values:policy.values.filter(function(v){return scoringConditionMatches_(condition,v);})};
  const d={low:-Infinity,high:Infinity,lowClosed:false,highClosed:false,blank:condition.op==='any'};
  if(['=','>','>='].includes(condition.op)){d.low=condition.value;d.lowClosed=condition.op!=='>';}
  if(['=','<','<='].includes(condition.op)){d.high=condition.value;d.highClosed=condition.op!=='<';}
  return d;
}
function scoringDomainContains_(domain,value) {
  if(domain.values)return domain.values.indexOf(value)>=0;
  if(value===null)return domain.blank;
  return (value>domain.low || value===domain.low && domain.lowClosed) && (value<domain.high || value===domain.high && domain.highClosed);
}
function scoringDomainIntersection_(a,b) {
  if(a.values || b.values){const finite=a.values?a:b,other=a.values?b:a;return {values:finite.values.filter(function(v){return scoringDomainContains_(other,v);})};}
  const low=Math.max(a.low,b.low),high=Math.min(a.high,b.high);
  return {low:low,high:high,lowClosed:(a.low!==low || a.lowClosed) && (b.low!==low || b.lowClosed),highClosed:(a.high!==high || a.highClosed) && (b.high!==high || b.highClosed),blank:a.blank && b.blank};
}
function scoringDomainExample_(domain) {
  if(domain.values)return domain.values.length?domain.values[0]:undefined;
  if(domain.low>domain.high || domain.low===domain.high && !(domain.lowClosed && domain.highClosed))return domain.blank?null:undefined;
  if(Number.isFinite(domain.low) && domain.lowClosed)return domain.low;
  if(Number.isFinite(domain.high) && domain.highClosed)return domain.high;
  if(domain.low===-Infinity && domain.high===Infinity)return 0;
  if(domain.low===-Infinity){const candidate=domain.high-Math.max(1,Math.abs(domain.high)*Number.EPSILON);return Number.isFinite(candidate)&&scoringDomainContains_(domain,candidate)?candidate:undefined;}
  if(domain.high===Infinity){const candidate=domain.low+Math.max(1,Math.abs(domain.low)*Number.EPSILON);return Number.isFinite(candidate)&&scoringDomainContains_(domain,candidate)?candidate:undefined;}
  const candidate=domain.low/2+domain.high/2;return scoringDomainContains_(domain,candidate)?candidate:undefined;
}
function scoringDomainSubset_(a,b) {
  if(a.values)return a.values.every(function(v){return scoringDomainContains_(b,v);});
  if(b.values)return a.low===a.high && a.lowClosed && a.highClosed && !a.blank && scoringDomainContains_(b,a.low);
  return (!a.blank || b.blank) && (a.low>b.low || a.low===b.low && (!a.lowClosed || b.lowClosed)) && (a.high<b.high || a.high===b.high && (!a.highClosed || b.highClosed));
}
function scoringValidateTemplateTable_(payload) {
  const templates=scoringNormalizeTemplates_(payload && payload.templates),issues=[];let complete=true;
  templates.forEach(function(t){
    const active=[],usedOutputs=new Set(),finite=t.scorePolicy.every(function(p){return p.mode==='list';});
    function issue(code,severity,r,output,message,extra){issues.push(Object.assign({code:code,severity:severity,template:t.name,rule:r?r.index+1:null,sheetRow:r?r.rule.sheetRow:null,output:output,message:t.name+': '+message},extra || {}));}
    t.rules.forEach(function(rule,index){
      if(!rule.enabled)return;
      const r={rule:rule,index:index,sets:[],conditions:[]};let invalid=false;
      rule.conditions.forEach(function(cell,i){try{r.conditions.push(scoringParseCondition_(cell));}catch(e){invalid=true;issue('syntax','error',r,null,'ルール'+(index+1)+' 枠'+(i+1)+' '+e.message);}});
      rule.outputs.forEach(function(v,i){if(v!=='')usedOutputs.add(i);});
      if(invalid)return;
      r.sets=t.scorePolicy.map(function(policy,i){return scoringConditionDomain_(policy,r.conditions[i]);});
      if(r.sets.some(function(s){return scoringDomainExample_(s)===undefined;})){issue('impossible','warning',r,null,'ルール'+(index+1)+'は設定した点数では成立しません。');return;}
      if(!rule.outputs.some(function(v){return v!=='';}))issue('no-output','warning',r,null,'ルール'+(index+1)+'には出力がありません。');
      active.push(r);
    });
    let overlapCount=0;const shadowed=new Set();
    for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
      const a=active[i],b=active[j],examples=a.sets.map(function(s,k){return scoringDomainExample_(scoringDomainIntersection_(s,b.sets[k]));});
      if(examples.some(function(v){return v===undefined;}))continue;
      const covered=!finite && b.sets.every(function(s,k){return scoringDomainSubset_(s,a.sets[k]);});
      for(let o=0;o<3;o++)if(a.rule.outputs[o]!=='' && b.rule.outputs[o]!==''){
        if(overlapCount++<200)issue('overlap','warning',b,o+1,'ルール'+(a.index+1)+'と'+(b.index+1)+'の出力'+(o+1)+'が重複します。上の行を優先します。',{otherRule:a.index+1,otherSheetRow:a.rule.sheetRow,example:examples});
        if(covered && !shadowed.has(b.index+':'+o)){shadowed.add(b.index+':'+o);issue('unreachable','warning',b,o+1,'ルール'+(b.index+1)+'の出力'+(o+1)+'は上のルール'+(a.index+1)+'に覆われ、一度も使われません。');}
      }
    }
    if(overlapCount>200)issue('issue-limit','warning',null,null,'重複の表示は最初の200件です（全'+overlapCount+'件）。');
    if(!finite){complete=false;issue('non-exhaustive','warning',null,null,'任意の数値を使う枠があるため、書式・条件区間の重複・単一の上位行による被覆のみを確認しました。条件漏れや複数行による被覆の網羅性は保証しません。');return;}
    const domains=t.scorePolicy.map(function(p){return p.values;}),count=domains.reduce(function(n,d){return n*d.length;},1);
    if(count>50000 || count*Math.max(active.length,1)>5000000){complete=false;issue('analysis-limit','warning',null,null,'組合せが多いため、条件漏れと到達不能の全件検査を省略しました。点数の種類かルール数を減らしてください。');return;}
    const wins=new Set(),gaps={},scores=[];
    function visit(slot){
      if(slot<5){domains[slot].forEach(function(v){scores[slot]=v;visit(slot+1);});return;}
      const matched=[false,false,false];
      active.forEach(function(r){if(!r.sets.every(function(s,i){return scoringDomainContains_(s,scores[i]);}))return;
        for(let o=0;o<3;o++)if(!matched[o] && r.rule.outputs[o]!==''){matched[o]=true;wins.add(r.index+':'+o);}
      });
      usedOutputs.forEach(function(o){if(!matched[o] && !gaps[o])gaps[o]=scores.slice();});
    }
    visit(0);
    active.forEach(function(r){r.rule.outputs.forEach(function(v,o){if(v!=='' && !wins.has(r.index+':'+o))issue('unreachable','warning',r,o+1,'ルール'+(r.index+1)+'の出力'+(o+1)+'は上のルールに覆われ、一度も使われません。');});});
    Object.keys(gaps).forEach(function(o){issue('gap','warning',null,Number(o)+1,'出力'+(Number(o)+1)+'に当てはまるルールがない点数の組合せがあります。',{example:gaps[o]});});
  });
  return {ok:!issues.some(function(i){return i.severity==='error';}),complete:complete,issues:issues};
}
function scoringValidateScores_(scores,policy,columns){
  scores.forEach(function(v,i){
    if((columns&&!columns[i])||v==null||typeof v==='string'&&v.trim()==='')return;
    if(!['number','string'].includes(typeof v)||!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(String(v).trim())||!Number.isFinite(Number(v)))throw recoveryError_('SCORE_POINTS', '枠'+(i+1)+'には有限の数値を入力してください。');
    if(policy[i].mode==='list'&&!policy[i].values.includes(Number(v)))throw recoveryError_('SCORE_POINTS', '枠'+(i+1)+'は設定した点数から選んでください。');
  });
}
function scoringPreviewTemplate(payload) {
  assertWebOperator_();const t=scoringNormalizeTemplates_([payload.template])[0],scores=payload.scores===undefined?[]:payload.scores,outputs=['','',''],matched=[false,false,false];
  if(!Array.isArray(scores) || scores.length>5)throw new Error('枠1〜5の点数は5要素以内の配列で指定してください。');
  const validation=scoringValidateTemplateTable_({templates:[t]});if(!validation.ok)throw new Error(validation.issues.filter(function(i){return i.severity==='error';})[0].message);
  scoringValidateScores_(scores,t.scorePolicy);
  const numericScores=scores.map(function(v){return v==null || typeof v==='string' && v.trim()===''?null:Number(v);});
  t.rules.forEach(function(r){if(!r.enabled || !r.conditions.every(function(c,i){return scoringConditionMatches_(scoringParseCondition_(c),numericScores[i]);}))return;
    r.outputs.forEach(function(v,i){if(!matched[i] && v!==''){outputs[i]=scoringTemplateText_(v,numericScores);matched[i]=true;}});
  });
  return {outputs:outputs};
}
function scoringTableTemplateList_() {
  return {ok:true,headers:['templateId','name','enabled'],templates:scoringReadTemplateTable_().templates.map(function(t){return {templateId:t.name,name:t.name,enabled:1};})};
}
function scoringTableRules_(params) {
  const name=String(params && params.templateId || ''),t=scoringReadTemplateTable_().templates.find(function(t){return t.name===name;});
  if(!t)throw recoveryError_('SCORE_TEMPLATE');
  const check=scoringValidateTemplateTable_({templates:[t]});if(!check.ok)throw new Error(check.issues.filter(function(i){return i.severity==='error';})[0].message);
  const rules=[];
  t.rules.forEach(function(r,index){if(!r.enabled)return;const conditions=r.conditions.map(scoringParseCondition_);
    r.outputs.forEach(function(message,o){if(message==='')return;rules.push({target:'出力'+(o+1),whenExpr:conditions.map(function(c,i){return c.op==='any'?'':'score'+(i+1)+(c.op==='='?'==':c.op)+c.value;}).filter(Boolean).join(' && '),
      whenLabel:r.conditions.map(function(c,i){return c?'枠'+(i+1)+' '+c:'';}).filter(Boolean).join('・') || '条件なし',message:message,enabled:1,visible:r.outputVisible[o]?1:0,outputVisible:r.outputVisible,priority:index+1,_rowNumber:r.sheetRow,_tableConditions:conditions,_scorePolicy:t.scorePolicy});});
  });
  return {ok:true,templateId:name,tableFormat:true,scorePolicy:t.scorePolicy,rules:rules,headers:['target','whenExpr','whenLabel','message','enabled','visible','priority'],skipped:0};
}

function scoringValidateConfigInput_(cfg) {
  if(!cfg || typeof cfg!=='object' || Array.isArray(cfg))throw recoveryError_('CONFIG_INPUT');
  ['headerRow','startRow'].forEach(function(key){if(cfg[key]!=null && (!Number.isInteger(cfg[key]) || cfg[key]<1))throw recoveryError_('SCORE_START');});
  if(cfg.lessonDateHeader!=null && typeof cfg.lessonDateHeader!=='string')throw recoveryError_('SCORE_HEADER', '授業日の列はヘッダ名で指定してください。');
  const cols=[cfg.nameCol,cfg.commentCol].concat(Array.isArray(cfg.scoreCols)?cfg.scoreCols:[],Array.isArray(cfg.displayCols)?cfg.displayCols:[],(Array.isArray(cfg.ruleOutputSlots)?cfg.ruleOutputSlots:[]).map(function(s){return s.col;}));
  cols.forEach(function(col){if(col!=null && !scoringLegacyIsValidColA1OrEmpty_(col))throw recoveryError_('SCORE_LETTER', '列は A、AA のような列記号で指定してください。');});
}
function scoringWriteRevision_(cfg) {return scoringDigest_([cfg.headerRow,cfg.startRow,cfg.scoreCols,cfg.commentCol,(cfg.ruleOutputSlots || []).map(function(s){return s.col;})]);}
function scoringSheetLiteral_(value) {return typeof value==='string' && value.charAt(0)==='=' ? "'"+value : value;}
function scoringValidateResolvedConfig_(cfg,sheet,writing,headerValues,questions=[],app) {
  const width=sheet.getLastColumn(),headers=headerValues || (width ? sheet.getRange(cfg.headerRow || 1,1,1,width).getDisplayValues()[0] : []);
  const layout=scoringApplyLayoutBindings_(cfg,scoringManagementLayout_(sheet,headers));
  const meta=scoringLegacyBuildHeaderMeta_(headers);
  // 同名の出力列が複数なら、明示した連番がない限り先頭の列には書かない。
  const outputs=[cfg.commentHeader,...(cfg.scoreHeaders||[]),...(cfg.ruleOutputSlots||[]).map(s=>s.header)];
  for(const label of outputs.filter(Boolean)){
    const parsed=scoringLegacyParseHeaderLabel_(label);
    if(meta.map[label]?.length>1||parsed&&label!==parsed.base&&meta.map[label]&&meta.map[parsed.base]?.length>=parsed.nth)
      throw new Error(text_('ja','sheet.bindingConflict',{names:label}));
  }
  [cfg.nameHeader,cfg.commentHeader].concat(cfg.displayHeaders || [],cfg.scoreHeaders || [],(cfg.ruleOutputSlots || []).map(function(s){return s.header;})).filter(Boolean).forEach(function(header){
    if(!scoringLegacyResolveColIndexByHeaderLabel_(header,meta.map))throw recoveryError_('SCORE_HEADER', "設定したヘッダがありません。列設定を確認してください。");
  });
  scoringLegacyApplyHeaderResolutionToConfig_(cfg,meta);
  scoringLegacyAssertUniqueScoreCols_(cfg.scoreCols);
  const columns=(cfg.scoreCols || []).concat([cfg.commentCol],(cfg.ruleOutputSlots || []).map(function(s){return s.col;})).filter(Boolean);
  if(!writing)return;
  const bound=scoringResponseColumns_(operationSchema_(),headers,app||getConfig_());
  const protectedHeaders=[...questions,...Object.values(bound).map(i=>headers[i]),SCORING_MANAGEMENT_HEADER,sheetSchema_('en').management,scoringDateHeader_(cfg,headers),'タイムスタンプ','Timestamp'].filter(Boolean);
  const dateIndex=scoringLegacyResolveColIndexByHeaderLabel_(scoringDateHeader_(cfg,headers),meta.map);
  const scoreCols=new Set(cfg.scoreCols.filter(Boolean)),outputCols=new Set();
  columns.forEach(function(col){
    const index=scoringLegacyColA1ToIndex_(col);
    if(index>sheet.getMaxColumns())throw recoveryError_('SCORE_HEADER', "採点列がシートの範囲外です。");
    if(index===dateIndex || protectedHeaders.indexOf(headers[index-1])>=0)throw recoveryError_('SCORE_PROTECTED', "回答の識別・送信状態の列へ採点値は保存できません。");
  });
  (cfg.ruleOutputSlots || []).forEach(function(slot){if(!slot.col)return;if(scoreCols.has(slot.col) || outputCols.has(slot.col))throw recoveryError_('SCORE_OVERLAP', '講評の出力列が重複しています。');outputCols.add(slot.col);});
  if(cfg.commentCol && scoreCols.has(cfg.commentCol))throw recoveryError_('SCORE_OVERLAP', '講評列と採点列が重複しています。');
  return layout;
}

/** 旧内部シートは読み取りと移行にだけ使い、新しい記録は回答の管理列へ保存する。 */
function scoringReadRecords_(name,operation=getAppSpreadsheet_()) {
  const sheet=operation.getSheetByName(name), records=new Map();
  if (!sheet) return {sheet:null,records:records};
  const values=sheet.getDataRange().getDisplayValues();
  if (![JSON.stringify(['key','JSON']),JSON.stringify(['識別子','内容(JSON)'])].includes(JSON.stringify(values[0]))) throw recoveryError_('META_DATA');
  values.slice(1).forEach(function(row,i) {
    if (!row[0] || records.has(row[0])) throw recoveryError_('META_DATA');
    let data;try{data=JSON.parse(row[1]);}catch(error){throw recoveryError_('META_DATA');}
    if (!data || typeof data!=='object') throw recoveryError_('META_DATA');
    records.set(row[0],{row:i+2,data:data});
  });
  return {sheet:sheet,records:records,legacyHeaders:values[0][0]==='key'};
}
/** 管理セルはシステム専用。壊れた記録を空欄扱いにして返却しない。 */
function scoringParseManagement_(raw) {
  if(raw==='' || raw==null)return {v:1};
  let data;try{data=JSON.parse(String(raw));}catch(error){throw recoveryError_('META_DATA', '管理列のJSONを読み取れません。既存データを確認してください。');}
  if(!data || data.v!==1 || Array.isArray(data) || Object.keys(data).some(function(k){return !['v','save','duplicate'].includes(k);}) ||
    ('save' in data && (!data.save || typeof data.save!=='object' || Array.isArray(data.save) || !['pending','complete'].includes(data.save.state))) ||
    ('duplicate' in data && (!data.duplicate || typeof data.duplicate!=='object' || Array.isArray(data.duplicate) || typeof data.duplicate.group!=='string' || !data.duplicate.group || typeof data.duplicate.fingerprint!=='string' || !data.duplicate.fingerprint ||
      typeof data.duplicate.revision!=='string' || !data.duplicate.revision || !['adopted','excluded','pending'].includes(data.duplicate.choice)))) {
    throw recoveryError_('META_DATA', '管理列の記録形式が不正です。既存データを確認してください。');
  }
  return data;
}

function scoringManagementColumn_(sheet,create,statusHeader,rows) {
  const width=sheet.getLastColumn();
  let headers=width?sheet.getRange(1,1,1,width).getDisplayValues()[0]:[];
  let column=managementIndex_(headers)+1;
  if(create){
    const binding=statusHeader||getConfig_().formStatusHeader;
    const status=resolveColumns_(operationSchema_(),headers,{formStatusHeader:binding});
    statusHeader=headers[status.formStatusHeader];
    if(isManagementHeader_(statusHeader))throw new Error(text_('ja','sheet.bindingConflict',{names:statusHeader}));
  }
  if(!column && create) {
    column=width+1;
    if(sheet.getMaxColumns()<column)sheet.insertColumnsAfter(sheet.getMaxColumns(),column-sheet.getMaxColumns());
    sheet.getRange(1,column).setValue(operationSchema_().management);
    headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
  }
  if(column && create)column=scoringArrangeManagement_(sheet,column,statusHeader,headers);
  // 採点保存は対象行を含む範囲を一度に読み、全行を確認する移行処理では開始行を2にする。
  if(rows && !rows.length)return {sheet:sheet,column:column,values:[],firstRow:2};
  const firstRow=rows?Math.min.apply(null,rows):2;
  const lastRow=rows?Math.max.apply(null,rows):column && sheet.getLastRow();
  const values=column && lastRow>=firstRow?sheet.getRange(firstRow,column,lastRow-firstRow+1,1).getValues():[];
  return {sheet:sheet,column:column,values:values,firstRow:firstRow};
}

/** 列移動前の採点列名と照合順を管理ヘッダのメモに残す。追加のシートは使わない。 */
function scoringManagementLayout_(sheet,headers) {
  const index=managementIndex_(headers);if(index<0)return null;
  const note=sheet.getRange(1,index+1).getNote();if(!note)return null;
  let data;try{data=JSON.parse(note);}catch(error){throw recoveryError_('META_NOTE', '管理列ヘッダのメモを確認してください。');}
  if(!data || data.type!=='turret-management-layout' || data.v!==1 || !Array.isArray(data.headers) || data.headers.some(function(h){return typeof h!=='string';}) ||
    !data.bindings || typeof data.bindings!=='object' || Array.isArray(data.bindings) || Object.keys(data.bindings).some(function(k){return !['nameHeader','displayHeaders','scoreHeaders','commentHeader','ruleOutputSlots'].includes(k);}) ||
    typeof data.configKey!=='string' || !data.configKey || typeof data.writeRevision!=='string' || !data.writeRevision)throw recoveryError_('META_NOTE', '管理列ヘッダのメモの形式が不正です。');
  return data;
}
function scoringLayoutConfigKey_(cfg) {
  return scoringDigest_([cfg.headerRow,cfg.startRow,cfg.nameCol,cfg.nameHeader,cfg.displayCols,cfg.displayHeaders,cfg.scoreCols,cfg.scoreHeaders,cfg.commentCol,cfg.commentHeader,cfg.ruleOutputSlots]);
}
function scoringApplyLayoutBindings_(cfg,layout) {
  if(!layout || layout.configKey!==scoringLayoutConfigKey_(cfg))return null;
  Object.assign(cfg,JSON.parse(JSON.stringify(layout.bindings)));
  return layout;
}
function scoringPreviousLayoutRevision_(sheet) {
  const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0],layout=scoringManagementLayout_(sheet,headers);
  return layout && layout.configKey===scoringLayoutConfigKey_(scoringLegacyApiGetConfig_())?layout.writeRevision:null;
}
function scoringRememberLayout_(sheet,column,headers) {
  const layout=scoringManagementLayout_(sheet,headers);
  if(!layout || layout.configKey!==scoringLayoutConfigKey_(scoringLegacyApiGetConfig_())) {
    const cfg=scoringLegacyApiGetConfig_(),key=scoringLayoutConfigKey_(cfg);
    scoringLegacyApplyHeaderResolutionToConfig_(cfg,scoringLegacyBuildHeaderMeta_(headers));
    const bindings={};['nameHeader','displayHeaders','scoreHeaders','commentHeader','ruleOutputSlots'].forEach(function(k){bindings[k]=cfg[k];});
    const note=JSON.stringify({type:'turret-management-layout',v:1,headers:layout ? layout.headers : headers.filter(function(h){return !isManagementHeader_(h);}),configKey:key,bindings:bindings,writeRevision:scoringWriteRevision_(cfg)});
    sheet.getRange(1,column).setNote(note);SpreadsheetApp.flush();
    if(sheet.getRange(1,column).getNote()!==note)throw recoveryError_('META_NOTE', '管理列の移行前情報を保存確認できません。');
  }
}
function scoringArrangeManagement_(sheet,column,statusHeader,headers) {
  const status=statusHeader || getConfig_().formStatusHeader,statusIndex=headers.indexOf(status);
  if(!status || isManagementHeader_(status) || statusIndex<0 || headers.filter(function(h){return h===status;}).length!==1)throw recoveryError_('META_COLUMNS', '送信状態列を一意に確認できません。管理列は送信状態と分けてください。');
  if(isManagementHeader_(headers[headers.length-2]) && headers[headers.length-1]===status)return column;
  scoringRememberLayout_(sheet,column,headers);
  const width=headers.length;
  // 後続列を左へまとめて移し、フォーム回答のテーブルでも範囲外へ移動しない。
  if(column!==width)sheet.moveColumns(sheet.getRange(1,column+1,sheet.getMaxRows(),width-column),column);
  headers=sheet.getRange(1,1,1,width).getDisplayValues()[0];
  const statusColumn=headers.indexOf(status)+1;
  if(statusColumn!==width)sheet.moveColumns(sheet.getRange(1,statusColumn+1,sheet.getMaxRows(),width-statusColumn),statusColumn);
  SpreadsheetApp.flush();
  headers=sheet.getRange(1,1,1,width).getDisplayValues()[0];
  if(!isManagementHeader_(headers[width-2]) || headers[width-1]!==status)throw recoveryError_('META_COLUMNS');
  return width-1;
}
function scoringFingerprintValues_(row,headers,ignored,layout) {
  // 空見出しと「回答 (2)」などの実際の見出しも区別し、移行前と同じ全列を照合する。
  function keys(values) {
    const counts=new Map();
    return values.map(function(h){const n=(counts.get(h)||0)+1;counts.set(h,n);return isManagementHeader_(h)?null:JSON.stringify([h,n]);});
  }
  const current=keys(headers),positions=new Map();
  current.forEach(function(key,i){if(key!==null)positions.set(key,i);});
  const order=layout?keys(layout.headers).filter(function(key){return key!==null;}):[];
  current.forEach(function(key){if(key!==null && !order.includes(key))order.push(key);});
  return order.map(function(key){
    const index=positions.get(key);
    return index===undefined?null:ignored.has(index)?'':row[index];
  });
}

/** 同じセルの採用判断と保存状態をそれぞれ保持して更新する。呼び出し元で共通ロックを取る。 */
function scoringPatchManagement_(column,patches) {
  if(!patches.length)return;
  const blocks=patches.map(function(item){
    const data=scoringParseManagement_((column.values[item.row-column.firstRow] || [''])[0]);
    const json=JSON.stringify(Object.assign(data,item.patch));
    scoringParseManagement_(json);
    return {row:item.row,col:column.column,values:[json]};
  });
  scoringWriteBlocks_(column.sheet,blocks);
  SpreadsheetApp.flush();
  // 書き込みの読み戻しが済むまで、旧シート削除や採点保存の完了を宣言しない。
  let first=blocks[0].row,last=first;
  blocks.forEach(function(block){first=Math.min(first,block.row);last=Math.max(last,block.row);});
  const values=column.sheet.getRange(first,column.column,last-first+1,1).getValues();
  blocks.forEach(function(block){if(!values[block.row-first] || values[block.row-first][0]!==block.values[0])throw recoveryError_('META_SAVE', '管理列の保存を確認できません。再実行してください。');});
  // 今回更新した範囲だけを読み戻す。同じリクエスト内の後続保存もこの確認済み状態を使う。
  values.forEach(function(row,i){column.values[first-column.firstRow+i]=row;});
}

function scoringWriteDecision_(group,accepted,read,revision) {
  const byTarget=new Map();
  group.responses.forEach(function(item){
    if(!byTarget.has(item.target.key))byTarget.set(item.target.key,[]);
    byTarget.get(item.target.key).push({row:item.rowNumber,patch:{duplicate:{group:group.id,fingerprint:group.fingerprint,
      revision:revision,choice:accepted===null?'pending':accepted.includes(item.key)?'adopted':'excluded'}}});
  });
  byTarget.forEach(function(patches,key){scoringPatchManagement_(scoringManagementColumn_(read.snapshots.get(key).sheet,true),patches);});
}

/** 旧記録は全件の移行先と読み戻しを確認してから削除する。移行途中は旧記録も読み続ける。 */
function scoringMigrateLegacyRecords_(ss=getAppSpreadsheet_()) {
  const saves=scoringReadRecords_('_scoring_saves',ss),decisions=scoringReadRecords_('_scoring_decisions',ss);
  if(!saves.sheet && !decisions.sheet)return;
  const read=scoringReadContext_(),index=scoringBuildReviewIndex_(null,{read:read,summary:true}),byTarget=new Map();
  saves.records.forEach(function(record,key){
    let tuple;try{tuple=JSON.parse(key);}catch(error){throw recoveryError_('OLD_SCORES', '旧採点保存記録の回答を特定できません。旧シートを保持します。');}
    const target=index.targets.find(function(t){return t.spreadsheetId===tuple[0] && Number(t.sheetId)===tuple[1];});
    const snapshot=target && scoringSnapshot_(read,target),row=tuple[2];
    if(!snapshot || !Number.isInteger(row) || row<2 || row>snapshot.lastRow || !['pending','complete'].includes(record.data.state))throw recoveryError_('OLD_SCORES', '旧採点保存記録の移行先を確認できません。旧シートを保持します。');
    if(!byTarget.has(target.key))byTarget.set(target.key,[]);
    byTarget.get(target.key).push({row:row,patch:{save:record.data}});
  });
  decisions.records.forEach(function(record,id){
    if(!index.groups.has(id))throw recoveryError_('OLD_CHOICES', '旧重複判断の移行先を確認できません。旧シートを保持します。');
  });
  byTarget.forEach(function(patches,key){
    const column=scoringManagementColumn_(read.snapshots.get(key).sheet,true);
    // 新方式で再保存済みの状態を、古い未完了記録へ戻さない。
    patches=patches.filter(function(p){return !scoringParseManagement_((column.values[p.row-2] || [''])[0]).save;});
    if(patches.length)scoringPatchManagement_(column,patches);
  });
  const migratedColumns=new Map();
  decisions.records.forEach(function(record,id){
    const group=index.groups.get(id),decision=record.data,revision='legacy:'+scoringDigest_(decision);
    if(!Array.isArray(decision.accepted) && decision.accepted!==null)throw recoveryError_('OLD_CHOICES', '旧重複判断の形式を確認してください。');
    // 部分移行だけなら同じ世代で再開。新しい判断が始まっていれば古い判断は上書きしない。
    const columns=group.responses.map(function(item){
      if(!migratedColumns.has(item.target.key))migratedColumns.set(item.target.key,scoringManagementColumn_(read.snapshots.get(item.target.key).sheet,false));
      return scoringParseManagement_((migratedColumns.get(item.target.key).values[item.rowNumber-2] || [''])[0]).duplicate;
    });
    if(columns.some(function(d){return d && d.revision!==revision;}))return;
    scoringWriteDecision_(Object.assign({},group,{fingerprint:decision.fingerprint}),decision.accepted,read,revision);
  });
  // 削除の一部が失敗しても、管理列の新しい状態を優先して再開できる。
  if(saves.sheet)ss.deleteSheet(saves.sheet);
  if(decisions.sheet)ss.deleteSheet(decisions.sheet);
}
function scoringResponseKey_(target,row) {return JSON.stringify([target.spreadsheetId,Number(target.sheetId),Number(row)]);}
function scoringDigest_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(value),Utilities.Charset.UTF_8).map(function(b){return ('0'+((b+256)%256).toString(16)).slice(-2);}).join('');
}
function scoringLessonDate_(value,timezone) {
  if (Object.prototype.toString.call(value)==='[object Date]') {
    if (!isFinite(value.getTime())) return '';
    return Utilities.formatDate(value,timezone,'yyyy-MM-dd');
  }
  const match=String(value == null ? '' : value).trim().match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/);
  if (!match) return '';
  const y=Number(match[1]),m=Number(match[2]),d=Number(match[3]),date=new Date(Date.UTC(y,m-1,d));
  if (date.getUTCFullYear()!==y || date.getUTCMonth()!==m-1 || date.getUTCDate()!==d) return '';
  return match[1]+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2);
}
function scoringDateHeader_(cfg,headers) {
  if (cfg.lessonDateHeader === '') return '';
  if (cfg.lessonDateHeader) return cfg.lessonDateHeader;
  const index=resolveColumns_(sheetSchema_('ja'),headers,{dateHeader:''},['dateHeader']).dateHeader;
  return index<0?'':headers[index];
}
/** 表示用の日付差。回答シートの取得済み値だけを使い、返却可否には影響させない。 */
function scoringSubmissionTiming_(lessonDate,value,timezone) {
  let submittedAt='',submittedDate='';
  if(Object.prototype.toString.call(value)==='[object Date]') {
    if(isFinite(value.getTime()))submittedAt=Utilities.formatDate(value,timezone,'yyyy-MM-dd HH:mm:ss');
  } else {
    // 文字列の日付は曖昧なDate.parseに渡さず、年月日と時刻を検査する。
    const match=String(value == null ? '' : value).trim().match(/^(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if(match && scoringLessonDate_(match[1],timezone) && (!match[2] || (Number(match[2])<24 && Number(match[3])<60 && Number(match[4] || 0)<60))) {
      submittedAt=scoringLessonDate_(match[1],timezone)+(match[2] ? ' '+('0'+match[2]).slice(-2)+':'+match[3]+':'+(match[4] || '00') : '');
    }
  }
  if(submittedAt)submittedDate=submittedAt.slice(0,10);
  // UTC上の暦日に揃え、時刻や夏時間による端数を生じさせない。
  const daysLate=lessonDate && submittedDate ? Math.round((Date.parse(submittedDate+'T00:00:00Z')-Date.parse(lessonDate+'T00:00:00Z'))/86400000) : null;
  return {lessonDate:lessonDate,submittedAt:submittedAt,daysLate:daysLate};
}

/** 成績集計では読めない採否を引き継がず、集計側で確認できるようにする。 */
function scoringReadGradeManagement_(raw) {
  try{return scoringParseManagement_(raw);}catch(error){return null;}
}

function scoringGradeAdoptions_(read,{mappings,studentValues,responses}) {
  const byGroup=new Map();
  responses.forEach(function(response){
    if(!response.courseId || !response.email || !response.date)return;
    const key=JSON.stringify([response.email,response.courseId,response.date]),rows=byGroup.get(key) || [];
    rows.push(response);byGroup.set(key,rows);
  });
  if(!Array.from(byGroup.values()).some(function(rows){return rows.length>1;}))return [];
  let decisions;
  try{decisions=scoringReadRecords_('_scoring_decisions',read.operation);}catch(error){decisions={records:new Map()};}
  const gradeGroups=new Map(),managementColumns=new Map();
  function hasAdoptedCell(response){
    const [spreadsheetId,sheetId,rowNumber]=JSON.parse(response.id);
    const key=JSON.stringify([spreadsheetId,sheetId]),snapshot=read.snapshots.get(key);
    if(!snapshot)return false;
    if(!managementColumns.has(key))managementColumns.set(key,managementIndex_(snapshot.values[0] || []));
    const row=snapshot.values[rowNumber-1],column=managementColumns.get(key);
    if(!row || column<0 || !row[column])return false;
    const data=scoringReadGradeManagement_(row[column]);
    return data && data.duplicate && data.duplicate.choice==='adopted';
  }
  // 読み込み済みの回答に採用候補がある組だけ、未対応のタブも含めて採点時と同じ範囲で照合する。
  byGroup.forEach(function(rows,key){
    if(rows.length<2)return;
    const first=rows[0],saved=decisions.records.size && decisions.records.get(scoringDigest_([first.email,first.courseId,first.date]));
    const accepted=saved && saved.data.accepted;
    const legacy=Array.isArray(accepted) && accepted.length===1 && rows.some(function(row){return row.id===accepted[0];});
    if(legacy || rows.some(hasAdoptedCell))gradeGroups.set(key,first.courseId);
  });
  if(!gradeGroups.size)return [];
  let cfg;
  try{cfg=scoringLegacyApiGetConfig_();scoringValidateConfigInput_(cfg);}catch(error){return [];}
  if(cfg.lessonDateHeader==='')return [];
  const index=scoringBuildReviewIndex_(null,{read:read,cfg:cfg,summary:true,mappings:mappings,studentValues:studentValues,decisions:decisions,gradeGroups:gradeGroups});
  const adoptions=[];
  index.groups.forEach(function(group){
    if(!group.accepted || group.accepted.length!==1)return;
    const ids=group.responses.map(function(response){return response.key;}).sort(),adoptedId=group.accepted[0];
    if(ids.includes(adoptedId))adoptions.push({courseId:group.courseId,email:group.email,date:group.date,ids:ids,adoptedId:adoptedId});
  });
  return adoptions;
}

function scoringReviewIgnoredColumns_(snapshot,headers,cfg,statusColumn) {

  snapshot.managementLayout=scoringManagementLayout_(snapshot.sheet,headers);
  const resolved=JSON.parse(JSON.stringify(cfg));
  resolved.ruleOutputSlots=scoringLegacyNormalizeRuleOutputSlots_(resolved.ruleOutputSlots);
  scoringApplyLayoutBindings_(resolved,snapshot.managementLayout);
  scoringLegacyApplyHeaderResolutionToConfig_(resolved,scoringLegacyBuildHeaderMeta_(snapshot.values[(cfg.headerRow || 1)-1] || []));
  const outputCols=(resolved.scoreCols || []).concat([resolved.commentCol],(resolved.ruleOutputSlots || []).map(function(s){return s.col;})).filter(Boolean).map(function(col){return scoringLegacyColA1ToIndex_(col)-1;});
  return new Set(outputCols.concat([statusColumn]));
}

function scoringBuildReviewIndex_(books,options) {
  options=options || {};
  const read=options.read || scoringReadContext_(books),summary=!!options.summary;
  const app=read.app,cfg=options.cfg || scoringLegacyApiGetConfig_(),operation=read.operation;
  const targets=getScoringTargets_(null,read),groups=new Map(),responses=new Map(),bySource=new Map(),enabledTargets=new Set(),ignoredByTarget=new Map();
  const gradeGroups=options.gradeGroups,gradeCourses=gradeGroups && new Set(gradeGroups.values()),invalidGradeGroups=new Set();
  const decisions=options.decisions || scoringReadRecords_('_scoring_decisions',operation),saves=gradeGroups ? null : scoringReadRecords_('_scoring_saves',operation);
  const mappings=options.mappings || read.mappings || readMappingEntries_(true,operation,null,read.schema),coursesByEmail=new Map();
  const targetCourse=function(target){
    const mapping=mappings.get(makeMappingLookupKey_(target.spreadsheetId,target.sheetName));
    if (mapping && mapping.courseId && target.namesAvailable && target.courseId && target.courseId!==mapping.courseId)
      throw recoveryError_('MAP_CLASS', "対応表と登録済みフォームのクラスが一致しません。");
    return String(mapping && mapping.courseId || target.courseId || '');
  };
  const focusCourse=options.focusTarget ? targetCourse(options.focusTarget) : '';
  let studentValues=options.studentValues;
  if (studentValues===undefined) {
    const students=operation.getSheetByName(read.schema.names.students);
    studentValues=students && students.getLastRow()>1 ? students.getDataRange().getDisplayValues() : [];
  }
  if (studentValues.length>1) {
    const h=sheetHeaderMap_('students',studentValues[0]);
    studentValues.slice(1).forEach(function(row){const email=String(row[h['メールアドレス']] || '').trim().toLowerCase(),course=String(row[h['コースID']] || '').trim();if(!email || !course)return;const bucket=coursesByEmail.get(email)||new Set();bucket.add(course);coursesByEmail.set(email,bucket);});
  }
  const records=gradeGroups ? new Map() : options.sendRecords || readSendRecords_(operation,read.schema);
  const posted=postedResponses_(read.managed);
  targets.forEach(function(target){
    if (read.boundedRead && !target.returnEnabled) return;
    // 重複の組はクラス別。別クラスだと確定するタブだけを省き、不明なタブは名簿照合のため残す。
    const tabCourse=targetCourse(target);
    if(tabCourse && ((focusCourse && tabCourse!==focusCourse) || (gradeCourses && !gradeCourses.has(tabCourse))))return;
    const snapshot=scoringSnapshot_(read,target),sheet=snapshot.sheet,book=scoringBook_(read,target.spreadsheetId);
    const values=snapshot.values,headers=(values[0] || []).map(h=>String(h).trim()),timezone=snapshot.timezone || book.getSpreadsheetTimeZone();
    snapshot.timezone=timezone;
    const display=summary ? null : (snapshot.display || (snapshot.display=sheet.getDataRange().getDisplayValues()));
    if(values.length<2)return;
    const dateHeader=scoringDateHeader_(cfg,headers),dateColumn=(scoringLegacyResolveColIndexByHeaderLabel_(dateHeader,scoringLegacyBuildHeaderMeta_(headers).map) || 0)-1;
    // 返却処理は既存の列別診断を表示する。列が不正なタブは採用候補を作らず、投稿を許可しない。
    if(options.returnGuard&&[app.emailHeader,app.studentNameHeader,app.formStatusHeader].some(
      name=>name&&headers.filter(h=>h===name).length!==1))return;
    const {emailHeader:emailColumn,formStatusHeader:statusColumn,studentNameHeader:nameColumn}=scoringResponseColumns_(read.schema,headers,app);
    const timeColumn=headers.indexOf('タイムスタンプ'),englishTimeColumn=headers.indexOf('Timestamp');
    if (dateHeader) enabledTargets.add(target.key);
    const managementColumn=managementIndex_(headers);
    if(!gradeGroups)ignoredByTarget.set(target.key,scoringReviewIgnoredColumns_(snapshot,headers,cfg,statusColumn));
    for(let i=1;i<values.length;i++) {
      const row=values[i],email=String(row[emailColumn] || '').trim().toLowerCase();if(!email)continue;
      const candidates=coursesByEmail.get(email),course=tabCourse || (candidates && candidates.size===1 ? Array.from(candidates)[0] : '');
      const date=dateHeader ? scoringLessonDate_(row[dateColumn],timezone) : '';
      const tuple=date && course ? JSON.stringify([email,course,date]) : '';
      if(gradeGroups && !gradeGroups.has(tuple))continue;
      if(gradeGroups && !ignoredByTarget.has(target.key)) {
        try{ignoredByTarget.set(target.key,scoringReviewIgnoredColumns_(snapshot,headers,cfg,statusColumn));}
        catch(error){ignoredByTarget.set(target.key,null);}
      }
      const ignored=ignoredByTarget.get(target.key);
      const management=gradeGroups ? scoringReadGradeManagement_(row[managementColumn]) : scoringParseManagement_(row[managementColumn]);
      if(!ignored || !management){invalidGradeGroups.add(tuple);continue;}
      const key=scoringResponseKey_(target,i+1),sourceKey=makeResponseKey_(target.spreadsheetId,target.sheetName,i+1);
      const state=returnStatus_(records.get(sourceKey),email,readStatus_(read.schema,row[statusColumn],'response'),posted.has(sourceKey),course);
      const item={key:key,sourceKey:sourceKey,target:target,rowNumber:i+1,email:email,courseId:course,date:date,
        name:String(row[nameColumn] || ''),submittedAt:display ? display[i][timeColumn] || display[i][englishTimeColumn] || '' : '',
        returned:state==='posted',baseReturnCode:state,
        state:!dateHeader ? 'disabled' : !date ? 'invalid-date' : !course ? 'invalid-class' : 'single',eligible:true};
      if(!summary) {
        item.answers=headers.map(function(header,col){return {header:header,value:display[i][col] || ''};}).filter(function(a){return !isManagementHeader_(a.header);});
        item.contentFingerprint=scoringDigest_([key,scoringFingerprintValues_(row,headers,ignored,snapshot.managementLayout)]);
      }
      const save=management.save || (saves && (saves.records.get(key) || {}).data);item.saveFailed=!!(save && save.state!=='complete');
      item.managementDecision=management.duplicate;
      if(!target.returnEnabled || item.saveFailed || item.state==='invalid-date' || item.state==='invalid-class')item.eligible=false;
      responses.set(key,item);bySource.set(sourceKey,item);
      if(tuple){let group=groups.get(tuple);if(!group){group={email:email,courseId:course,date:date,responses:[]};groups.set(tuple,group);}group.responses.push(item);}
    }
  });
  Array.from(groups.entries()).forEach(function(entry){
    const tuple=entry[0],group=entry[1];groups.delete(tuple);
    if(group.responses.length<2 || invalidGradeGroups.has(tuple))return;
    const id=scoringDigest_([group.email,group.courseId,group.date]);group.id=id;groups.set(id,group);
    group.responses.sort(function(a,b){return a.key.localeCompare(b.key);});
    if(summary)group.responses.forEach(function(item){
      const row=read.snapshots.get(item.target.key).values[item.rowNumber-1],ignored=ignoredByTarget.get(item.target.key);
      const snapshot=read.snapshots.get(item.target.key);
      item.contentFingerprint=scoringDigest_([item.key,scoringFingerprintValues_(row,snapshot.values[0],ignored,snapshot.managementLayout)]);
    });
    group.fingerprint=scoringDigest_(group.responses.map(function(r){return [r.key,r.contentFingerprint];}));
    const saved=decisions.records.get(id);let decision=saved && saved.data;
    const entries=group.responses.map(function(r){return r.managementDecision;}),first=entries.find(Boolean);
    if(first) {
      const consistent=entries.every(function(d){return d && d.group===id && d.fingerprint===group.fingerprint && d.revision===first.revision && d.choice!=='pending';});
      const accepted=group.responses.filter(function(r){return r.managementDecision && r.managementDecision.choice==='adopted';}).map(function(r){return r.key;});
      decision=consistent && accepted.length ? {fingerprint:group.fingerprint,accepted:accepted} : null;
    }
    const valid=decision && decision.fingerprint===group.fingerprint && Array.isArray(decision.accepted);
    group.accepted=valid ? decision.accepted : null;
    group.responses.forEach(function(item){item.groupId=id;item.duplicateCount=group.responses.length;item.state=!valid ? 'pending' : decision.accepted.indexOf(item.key)>=0 ? 'adopted' : 'excluded';item.eligible=item.target.returnEnabled && !item.saveFailed && item.state==='adopted';});
  });
  responses.forEach(function(item) {
    applyReviewedStatus_(item,read.schema);
  });
  return {records:records,posted:posted,targets:targets,responses:responses,bySource:bySource,groups:groups,enabledTargets:enabledTargets,read:read,mappings:mappings};
}
function scoringReviewForTarget_(index,target,summary) {
  const snapshot=scoringSnapshot_(index.read,target),headers=(snapshot.values[0] || []).map(String);
  const timeColumn=headers.indexOf('タイムスタンプ'),englishTimeColumn=headers.indexOf('Timestamp');
  const rows={};index.responses.forEach(function(item){if(item.target.key!==target.key)return;
    const values=snapshot.values[item.rowNumber-1] || [],timing=scoringSubmissionTiming_(item.date,values[timeColumn] || values[englishTimeColumn],snapshot.timezone);
    rows[item.rowNumber]=Object.assign({},summary ? {
    key:item.key,rowNumber:item.rowNumber,state:item.state,groupId:item.groupId || '',duplicateCount:item.duplicateCount || 0,
    returned:item.returned,returnCode:item.returnCode,returnState:item.returnState,saveFailed:item.saveFailed,eligible:item.eligible
  } : item,{timing:timing});});
  if(summary)return {enabled:index.enabledTargets.has(target.key),rows:rows,groups:[],detailsDeferred:true};
  return {enabled:index.enabledTargets.has(target.key),rows:rows,groups:Array.from(index.groups.values()).filter(function(group){return group.responses.some(function(r){return r.target.key===target.key;});})};
}
function scoringGetReview(params) {
  assertWebOperator_();const read=scoringReadContext_(),context=resolveScoringTarget_(params && params.target,read),summary=!!(params && params.reviewMode==='summary');
  return scoringReviewForTarget_(scoringBuildReviewIndex_(null,{read:read,summary:summary,focusTarget:context.target}),context.target,summary);
}
function scoringGetComparison(params) {
  assertWebOperator_();const read=scoringReadContext_(),context=resolveScoringTarget_(params && params.target,read);
  const index=scoringBuildReviewIndex_(null,{read,summary:true,focusTarget:context.target}),group=index.groups.get(params.groupId);
  if(!group || !group.responses.some(function(r){return r.target.key===context.target.key;}))throw recoveryError_('SCORE_COMPARE', '重複回答が変更されました。採点画面を読み直してください。');
  const spans=new Map();
  group.responses.forEach(function(item){
    const span=spans.get(item.target.key) || {first:item.rowNumber,last:item.rowNumber};
    span.first=Math.min(span.first,item.rowNumber);span.last=Math.max(span.last,item.rowNumber);spans.set(item.target.key,span);
  });
  spans.forEach(function(span,key){const snapshot=read.snapshots.get(key);span.display=snapshot.sheet.getRange(span.first,1,span.last-span.first+1,snapshot.lastCol).getDisplayValues();});
  group.responses.forEach(function(item){
    const snapshot=read.snapshots.get(item.target.key),headers=(snapshot.values[0] || []).map(String),span=spans.get(item.target.key);
    const display=span.display[item.rowNumber-span.first];
    item.answers=headers.map(function(header,col){return {header:header,value:display[col] || ''};}).filter(function(a){return !isManagementHeader_(a.header);});
    item.submittedAt=display[headers.indexOf('タイムスタンプ')] || display[headers.indexOf('Timestamp')] || '';
  });
  return group;
}
function scoringChooseResponses(payload) {
  assertWebOperator_();
  return withAppLock_(function(){
    const read=scoringReadContext_(),context=resolveScoringTarget_(payload && payload.target,read),index=scoringBuildReviewIndex_(null,{read,summary:true,focusTarget:context.target}),group=index.groups.get(payload.groupId);
    if(!group || !group.responses.some(function(r){return r.target.key===context.target.key;}) || group.fingerprint!==payload.fingerprint)throw recoveryError_('SCORE_COMPARE', '回答が更新されました。比較画面を読み直してください。');
    if(payload.accepted!==null && (!Array.isArray(payload.accepted) || !payload.accepted.length || new Set(payload.accepted).size!==payload.accepted.length || payload.accepted.some(function(key){return !group.responses.some(function(r){return r.key===key;});})))throw new Error('採用する回答を選択してください。');
    scoringWriteDecision_(group,payload.accepted,read,Utilities.getUuid());
    if(payload.reviewMode==='summary') {
      group.responses.forEach(function(item){item.state=payload.accepted===null?'pending':payload.accepted.indexOf(item.key)>=0?'adopted':'excluded';item.eligible=item.target.returnEnabled && !item.saveFailed && item.state==='adopted';applyReviewedStatus_(item,read.schema);});
      let automationEnabled=null;
      // 採否の確定後に自動実行の状態を取得できなくても、採否の保存結果は返す。
      try {automationEnabled=readAutomationRecord_().enabled;}catch(error){}
      return {ok:true,automationEnabled,review:scoringReviewForTarget_(index,context.target,true)};
    }
    return {ok:true};
  });
}
function scoringBuildReturnGuard_(cache, studentValues) {
  const books=cache ? cache.spreadsheets : new Map();
  const read=cache && cache.read || scoringReadContext_(books,cache && cache.managed);
  if(cache)cache.read=read;
  if(!PropertiesService.getScriptProperties().getProperty('TURRET_SCORING_CONFIG')) {
    const app=read.app;let hasDefaultDate=false,hasManagement=false;
    (app.formSources || []).forEach(function(source){
      scoringSheets_(read,source.id).forEach(function(sheet){
        if(!isReturnSheet_(read,source.id,sheet,app.formSheetNamePrefix) || !sheet.getLastColumn())return;
        const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0].map(h=>String(h).trim());
        if(cache)cache.targets.set(JSON.stringify([source.id,sheet.getName(),app.formStatusHeader]),{sheet:sheet,statusColumn:headers.indexOf(app.formStatusHeader)+1,emailColumn:headers.indexOf(app.emailHeader)+1});
        if(scoringDateHeader_({},headers))hasDefaultDate=true;
        if(managementIndex_(headers)>=0 || (read.operation.getId && source.id===read.operation.getId() && managedResponseTabs_(read).size))hasManagement=true;
      });
    });
    // 日付のない既存運用は従来通り。標準授業日は設定保存前から画面と同じ判定を行う。
    if(!hasDefaultDate && !hasManagement && !read.operation.getSheetByName('_scoring_saves'))return null;
  }
  return scoringBuildReviewIndex_(books,{read:read,returnGuard:true,summary:true,studentValues:studentValues,mappings:read.mappings,sendRecords:read.sendRecords});
}
function scoringMayReturn_(index,sourceKey) {
  if(!index)return true;
  const item=index.bySource.get(sourceKey);
  return !!(item && item.eligible);
}

function scoringPasteToRuleCell(text) {
  assertWebOperator_();
  return withAppLock_(function(){
    const ss=SpreadsheetApp.getActiveSpreadsheet();
    if(!ss)throw new Error('運用スプレッドシートの式作成サイドバーから実行してください。');
    const sheet=ss.getActiveSheet(),cell=sheet && sheet.getActiveCell();
    if(!cell || sheet.getName()!=='_rules' || cell.getRow()<2)throw new Error('_rules の条件式または本文のセルを選択してください。');
    const header=String(sheet.getRange(1,cell.getColumn()).getValue()).trim().toLowerCase();
    if(['whenexpr','when','expr','condition','if','message','text','output','result','comment'].indexOf(header)<0)throw new Error('条件式または本文の列を選択してください。');
    const value=String(text || '');cell.setValue(value.charAt(0)==='=' ? "'"+value : value);
    sheet.setActiveRange(sheet.getRange(cell.getRow()+1,cell.getColumn()));
    return {ok:true,message:text_(savedDisplayLanguage_()||operationSchema_(ss).language,'sheet.pasted')};
  });
}

/** コンテナに紐付くコピーは自身を使う。Web・単独トリガーでは明示された対象を使う。 */
let operationBook_;
function getAppSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const id = PropertiesService.getScriptProperties().getProperty('TURRET_WEB_TARGET');
  if (!id) throw recoveryError_('CONNECT');
  if(!operationBook_)return SpreadsheetApp.openById(id);
  if(operationBook_.id!==id)operationBook_={id,book:SpreadsheetApp.openById(id)};
  return operationBook_.book;
}

/** 更新入口で共通ロックを使用する。対話ダイアログは呼び出し元で解放後に表示する。 */
function withAppLock_(operation, waitMilliseconds, onBusy) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(waitMilliseconds || 0)) {
    if(onBusy)return onBusy();
    throw recoveryError_('APP_BUSY', '別の処理を実行中です。終了してからもう一度実行してください。');
  }
  operationBook_={};
  try {
    return operation();
  } finally {
    operationBook_=null;
    try {
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
  }
}

// 旧画面には固定の診断、新画面には復旧コードを返す。RPCで追加プロパティが消えてもコードを保持する。
// URLは作成済みのフォーム・複製先の編集リンクに限定し、外部例外や入力値は渡さない。
function failureLocale_(){
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet();
    const props=PropertiesService.getScriptProperties();
    const id=ss?.getId()||props.getProperty('TURRET_WEB_TARGET');
    const language=id&&props.getProperty('TURRET_SHEET_LANG_'+id);
    if(language==='ja'||language==='en')return language;
    const locale=Session.getActiveUserLocale?.();
    if(locale&&!/^ja(?:[-_]|$)/i.test(locale))return 'en';
  }catch(error){/* 言語の取得失敗で元のエラーを置き換えない。 */}
  return 'ja';
}

// Web以外の実行では例外がそのまま表示・通知される。未知の原因や外部サービスの原文は公開しない。
function operationFailure_(error, fallback) {
  return recoveryCode_(error)?error:recoveryError_(fallback);
}

// 確認ダイアログの前にロックしない。停止理由は保持し、サービス例外の原文は返さない。
function manualClear_(work) {
  try { return work(); }
  catch (error) {
    if (error?.turretClearBlocked) throw error;
    throw operationFailure_(error,'CLEAR_CHECK');
  }
}

function manualOperation_(fallback, work) {
  try{return withAppLock_(work);}
  catch(error){throw operationFailure_(error,fallback);}
}

function recoveryMessage_(error,fallback='READ') {
  const code=recoveryCode_(error);
  if(code)return error.message;
  if(MESSAGE_INDEX_.has('common.recovery.'+fallback))return recoveryError_(fallback).message;
  return '[TURRET:'+fallback+'] '+text_(adminLanguage_(),fallback==='READ'?'setting.readFailed':'setting.failure');
}

function recoveryCode_(error) {
  const code=error?.code;
  return error?.turretRecovery===true&&typeof code==='string'&&MESSAGE_INDEX_.has('common.recovery.'+code)?code:'';
}
function recoveryError_(code, japanese, link) {
  const book=operationBook_;
  const language=book?.failureLanguage||savedDisplayLanguage_()||book?.schema?.language||failureLocale_();
  if(book)book.failureLanguage=language;
  const key='common.recovery.'+code;
  const message=language==='ja'&&japanese?japanese:text_(language,key);
  const editUrl=/^https:\/\/docs\.google\.com\/(?:forms|spreadsheets)\/d\/[\w-]+\/edit$/.test(link||'')?link:'';
  const prefix='[TURRET:'+code+'] '+(editUrl?editUrl+'\n':'');
  return Object.assign(new Error(prefix+message),{code,editUrl,turretRecovery:true});
}

function adminLanguage_(language){
  return language==='en'||language==='ja'?language:savedDisplayLanguage_()||'ja';
}
function savedDisplayLanguage_(){
  try{
    const raw=PropertiesService.getUserProperties().getProperty('TURRET_DISPLAY_V1');
    return displayPreferences_(JSON.parse(raw))?.language;
  }catch(error){return null;}
}

function sheetMenuLanguage_(){
  const saved=savedDisplayLanguage_();
  if(saved)return saved;
  try{
    const ss=SpreadsheetApp.getActiveSpreadsheet();
    if(ss&&sheetLanguage_(ss)==='ja')return 'ja';
  }catch(error){/* 初回の簡易トリガーでシートが読めない場合はロケールで決める。 */}
  try{return /^ja(?:[-_]|$)/i.test(Session.getActiveUserLocale?.()||'')?'ja':'en';}
  catch(error){return 'en';}
}

function onOpen() {
  const ui = SpreadsheetApp.getUi(),language=sheetMenuLanguage_();
  ui.createMenu(text_(language,'sheet.menu.title'))
    .addItem(text_(language,'sheet.menu.settings'), 'connectWebConsole')
    .addItem(text_(language,'sheet.menu.scoring'), 'connectScoringConsole')
    .addItem(text_(language,'sheet.menu.templates'), 'openScoringRuleEditor')
    .addItem(text_(language,'sheet.menu.recheck'), 'gradeRecheckSheet')
    .addItem(text_(language,'sheet.menu.adopt'), 'gradeAdoptRow')
    .addItem(text_(language,'sheet.menu.extra'), 'gradeKeepExtraRow')
    .addToUi();
}

function initializeSheets() {
  const schema=manualOperation_('INIT_CHECK',initializeSheetsUnlocked_);
  safeAlert_(text_(savedDisplayLanguage_()||schema.language,'sheet.ready'));
}

function initializeSheetsUnlocked_(requested,expectedId) {
  const ss=getAppSpreadsheet_();
  if(expectedId!==undefined&&ss.getId()!==expectedId)sheetLanguageConflict_([expectedId,ss.getId()]);
  const schema=initializeSheetSchema_(ss,requested);
  const {names,headers}=schema;
  ensureSheet_(names.classes,headers.classes,ss);
  if(schema.language==='ja')ensureStudentSheetForSync_(ss);
  else ensureSheet_(names.students,headers.students,ss);
  migrateConfigStorageUnlocked_(schema,ss);
  scoringEnsureTemplateTable_(false,schema,ss);
  ensureSheet_(names.mapping,headers.mapping,ss);
  // 初期設定前も固定列で作成できる。既存の送信データは消さない。
  ensureSendSheet_(getConfig_(ss),schema,ss);
  ensureSheet_(names.errors,headers.errors,ss);
  managedSheet_(true,ss,schema);
  scoringMigrateLegacyRecords_(ss);
  return schema;
}

function openSettingsDialog() {
  return connectWebConsole();
}

function getSettingsDialogData() {
  // 設定読み込みと保存を排他する。
  return withAppLock_(getSettingsDialogDataUnlocked_);
}

function getSettingsDialogDataUnlocked_() {
  const config = getConfig_();
  const parseError = PropertiesService.getScriptProperties()
    .getProperty('APP_CONFIG_PARSE_ERROR') === '1';

  return {
    config: config,
    revision: getConfigRevision_(config),
    configParseError: parseError,
    availableFieldTypes: [
      { value: 'text', label: 'text' },
      { value: 'date', label: 'date' },
      { value: 'score_grade', label: 'score_grade' }
    ],
    templateGuide: [
      '差し込みは {score} です。例: 評価：{score}',
      '固定トークンも同じ書き方です。例: {student_name}, {class_name}, {course_id}, {row_no}',
      '値だけの行は、値が空なら自動で非表示になります。',
      '括弧や見出しを付けた行も、対応する値が空ならその行は自動で消えます。'
    ].join('\n')
  };
}

function saveSettingsFromDialog(payload, expectedRevision) {
  return withAppLock_(function() {
    return saveSettingsFromDialogUnlocked_(payload, expectedRevision);
  });
}

function saveSettingsFromDialogUnlocked_(payload, expectedRevision) {
  const existing = getConfig_();
  // 旧クライアントのリセット確認値では、現在は削除を許可しない。
  return applyConfigDraft_(Object.assign({}, existing, payload),
    typeof expectedRevision === 'string' ? expectedRevision : getConfigRevision_(existing));
}

function getConfigRevision_(config) {
  // 旧設定の移行時に上書きされた値も含め、有効な設定から再現可能で欠落のない識別値を作る。
  return JSON.stringify(normalizeAppConfig_(config));
}

function saveSetupSection(section, payload, expectedRevision, columnRequest) {
  const sections = {};
  Object.defineProperty(sections, section, { value: payload, enumerable: true });
  return saveSetupSections(sections, expectedRevision, columnRequest);
}

/** 編集された初期設定項目をまとめて保存する。自動処理の設定は別に行う。 */
function saveSetupSections(payload, expectedRevision, columnRequest) {
  return withAppLock_(function() {
    const sections = {
      sources: ['formSources', 'reminderTo', 'reminderOptOutConfirmed', 'formSheetNamePrefix'],
      fields: ['emailHeader', 'studentNameHeader', 'formStatusHeader', 'scoreSourceHeader', 'replyBodyHeader', 'fields', 'gradeScale'],
      template: ['messageTemplate']
    };
    if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Object.keys(payload).length) {
      throw recoveryError_('CONFIG_STEP', '保存する設定項目の形式が不正です。');
    }
    const config = getConfig_();
    Object.keys(payload).forEach(function(section) {
      const values = payload[section];
      if (!Object.prototype.hasOwnProperty.call(sections, section) || !values || typeof values !== 'object' || Array.isArray(values)) {
        throw recoveryError_('CONFIG_STEP', "保存する設定項目の形式が不正です。");
      }
      Object.keys(values).forEach(function(key) {
        if (sections[section].indexOf(key) < 0) throw recoveryError_('CONFIG_STEP', "この手順では保存できない設定です。");
        if (key==='formStatusHeader' && values[key]!==config.formStatusHeader) throw recoveryError_('FIELD_FIXED', '送信状態はシステム専用列です。列名は変更できません。');
        if (key==='replyBodyHeader' && values[key] !== (config.replyBodyHeader || operationSchema_().replyBody)) throw recoveryError_('FIELD_FIXED', '送信シートの本文列名は固定です。変更できません。');
        config[key] = values[key];
      });
    });
    if (columnRequest && payload.fields) return saveCommonColumns_(config,expectedRevision,columnRequest);
    if (typeof assertNoPendingColumns_==='function')assertNoPendingColumns_();
    return applyConfigDraft_(config, expectedRevision);
  });
}

/** 呼び出し元は withAppLock_ を保持する。下書き保存では評価行や送信行を変更しない。 */
function applyConfigDraft_(rawConfig, expectedRevision) {
  const existing = getConfig_();
  if (typeof expectedRevision !== 'string' || expectedRevision !== getConfigRevision_(existing)) {
    throw new Error('画面を開いた後に設定が変更されました。再読込してから保存してください。');
  }
  validateConfigDraft_(rawConfig);
  const config = normalizeAppConfig_(rawConfig);
  validateConfigSheetLayouts_(config);
  // 保存に失敗して旧設定へ戻った場合、宛先の確認記録も元のままにする。
  saveConfig_(config);
  if(typeof invalidateReminderRecipients_==='function')invalidateReminderRecipients_(existing,config);
  return { ok: true, message: text_(adminLanguage_(),'setting.savedData'), config: config, revision: getConfigRevision_(config) };
}

/** 設定保存と管理フォーム準備で共用する、読み取り専用の事前確認。 */
function validateConfigSheetLayouts_(config, skipSend) {
  const ss = getAppSpreadsheet_(),schema=operationSchema_(ss);
  [[schema.names.evaluation, getConfiguredEvalHeaders_(config,schema)], [schema.names.send, getConfiguredSendHeaders_(config,schema)]].forEach(function(entry) {
    if(skipSend && entry[0]===schema.names.send)return;
    const sheet = ss.getSheetByName(entry[0]);
    if (entry[0] === schema.names.evaluation && sheet && sheet.getLastRow() > 1) {
      const values = sheet.getDataRange().getDisplayValues(), h = createHeaderMap_(values[0]);
      if (values.slice(1).every(function(row) { return !row.some(function(v) { return String(v).trim(); }) || readStatus_(schema,row[h[schema.headers.evaluation[5]]],'evaluation')==='prepared'; })) return;
      validateLegacyEvaluationFields_(config,schema);
    }
    if (sheet && sheet.getLastRow() > 1 && (sheet.getLastColumn() !== entry[1].length || !hasMatchingHeaders_(sheet, entry[1]))) {
      throw recoveryError_('RETURN_HEADER');
    }
  });
}

/**
 * 指定された URL リストとシート名接頭辞から利用可能なヘッダー候補を収集する。
 * @param {string[]} urlList - 未正規化の URL 文字列の配列
 * @param {string} prefix - 対象シート名の接頭辞
 * @returns {{ headers: string[], warnings: string[] }}
 */
function collectAvailableSourceHeaders_(urlList, prefix) {
  const headerSet = {};
  const headers = [];
  const warnings = [];
  let matchedSheets = 0;
  const normalizedPrefixes = Array.isArray(prefix)
    ? prefix.map(function(p) { return String(p || '').trim(); }).filter(Boolean)
    : (String(prefix || '').trim() ? [String(prefix || '').trim()] : []);

  if (!Array.isArray(urlList) || urlList.length === 0) {
    warnings.push('フォーム回答スプレッドシートが未設定です。');
    return { headers: headers, warnings: warnings };
  }
  if (normalizedPrefixes.length === 0) {
    warnings.push('対象シート名の接頭辞が未設定です。管理画面の「フォームを準備」で回答先を接続してください。');
    return { headers: headers, warnings: warnings };
  }

  let read;
  urlList.forEach(function(rawUrl) {
    let sourceId = '';
    try {
      const normalized = normalizeFormSource_(String(rawUrl || '').trim());
      if (!normalized) {
        warnings.push('URLの形式が不正です: ' + trunc_(rawUrl, 60));
        return;
      }
      sourceId = normalized.id;
    } catch (e) {
      warnings.push('URLの解析に失敗しました: ' + trunc_(rawUrl, 60));
      return;
    }

    try {
      if (!read) read=scoringReadContext_();
      const ss = scoringBook_(read,sourceId);
      const sheets = ss.getSheets().filter(function(sheet) {
        return isReturnSheet_(read,sourceId,sheet,normalizedPrefixes);
      });

      if (sheets.length === 0) {
        warnings.push(
          ss.getName() + ' に対象シートがありません。' +
          (normalizedPrefixes.length > 0
            ? ' 接頭辞「' + normalizedPrefixes.join('」「') + '」を確認してください。'
            : '')
        );
        return;
      }

      sheets.forEach(function(sheet) {
        const lastCol = sheet.getLastColumn();
        if (lastCol === 0) return;
        matchedSheets++;

        sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].forEach(function(header) {
          const key = String(header || '').trim();
          if (!key || headerSet[key]) return;
          headerSet[key] = true;
          headers.push(key);
        });
      });
    } catch (error) {
      warnings.push(sourceId + ' のヘッダー取得に失敗しました: ' + trunc_(error && error.message || error, 80));
    }
  });

  if (matchedSheets === 0 && warnings.length === 0) {
    warnings.push('対象シートからヘッダー候補を取得できませんでした。');
  }

  return { headers: headers, warnings: warnings };
}

/**
 * 設定ダイアログの「ヘッダー候補を更新」ボタンから呼ばれる。
 * 設定シートから formSources と formSheetNamePrefix を読み取り、ヘッダー候補を返す（保存は行わない）。
 * @returns {{ headers: string[], warnings: string[] }}
 */
function fetchHeadersFromSources(includeColumns) {
  return withAppLock_(function(){
    if(includeColumns===true)return commonColumnHeaders_();
    return fetchHeadersFromSourcesUnlocked_();
  });
}

function fetchHeadersFromSourcesUnlocked_() {
  const config = getConfig_();
  const urlList = (config.formSources || []).map(function(s) {
    return (s && s.url) ? s.url : String(s || '');
  });
  return collectAvailableSourceHeaders_(urlList, config.formSheetNamePrefix || '');
}

function scoreToGrade(v) {
  const n = Number(String(v == null ? '' : v).trim());
  switch (n) {
    case 5: return 'A';
    case 4: return 'B+';
    case 3: return 'B';
    case 2: return 'B-';
    case 1: return 'C';
    default: return '';
  }
}

function ensureSheet_(name, headers, ss = getAppSpreadsheet_()) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }

  const lastCol = Math.max(sheet.getLastColumn(), headers.length, 1);
  const firstRow = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
  const hasHeader = firstRow.some(function(v) {
    return String(v || '').trim() !== '';
  });

  if (!hasHeader) {
    if (sheet.getLastRow() > 1) throw recoveryError_('RETURN_HEADER', "見出しが空です。既存データを確認してください。");
    sheet.clear();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }

  const key=SHEET_DEFINITIONS_.get(name)?.key;
  if (key==='classes'||key==='students')ensureRosterFilter_(sheet,headers.length);
  return sheet;
}

/** 並べ替えはシートで行う。既存のフィルター条件は変更しない。 */
function ensureRosterFilter_(sheet,width) {
  if (!sheet.getFilter()) sheet.getRange(1,1,sheet.getMaxRows(),Math.max(width,sheet.getLastColumn())).createFilter();
}

function assertDeliverySheet_(sheet) {
  if(sheet?.getFormUrl?.())sheetLanguageConflict_([sheet.getName()]);
}

function ensureErrorSheet_() {
  const ss=getAppSpreadsheet_(),schema=operationSchema_(ss);
  assertDeliverySheet_(ss.getSheetByName(schema.names.errors));
  return ensureSheet_(schema.names.errors,schema.headers.errors,ss);
}

function safeAlert_(message) {
  try {
    SpreadsheetApp.getUi().alert(message);
  } catch (e) {
    Logger.log('[ALERT suppressed] ' + message);
  }
}

function trunc_(s, n) {
  const text = String(s == null ? '' : s).trim();
  return text.length > n ? text.slice(0, n) + '…' : text;
}

function pad2(n) {
  const num = Number(n);
  return (num < 10 ? '0' : '') + num;
}

function toYmdString(s) {
  const str = String(s == null ? '' : s).trim();
  if (!str) return '';

  let m = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (m) return m[1] + '/' + pad2(m[2]) + '/' + pad2(m[3]);

  m = str.match(/^\w+\s+([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})/);
  if (m) {
    const mon = {
      Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
      Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12
    }[m[1]];
    if (mon) return m[3] + '/' + pad2(mon) + '/' + pad2(m[2]);
  }

  return str;
}

function createHeaderMap_(headers) {
  const map = Object.create(null);
  headers.forEach(function(header, index) {
    const key = String(header || '').trim();
    if (key) map[key] = index;
  });
  return map;
}

function makeStudentLookupKey_(courseId, email) {
  return String(courseId || '').trim() + '\t' + String(email || '').trim().toLowerCase();
}

/** 名簿の物理行・Noに依存せず照合し、順序によって宛先が変わる重複を拒否する。 */
function readStudentRosterRecords_(sheet, values) {
  if(values===undefined)values=sheet && sheet.getLastRow()>0 ? sheet.getDataRange().getDisplayValues() : [];
  if(!values.length)return [];
  const h=sheetHeaderMap_('students',values[0]),seen=new Set();
  ['メールアドレス','コースID'].forEach(function(key){if(h[key]==null)throw recoveryError_('ROSTER_HEADERS', "生徒一覧に必要な列がありません。");});
  return values.slice(1).filter(function(row){return row.some(function(v){return String(v).trim();});}).map(function(row){
    const email=String(row[h['メールアドレス']]||'').trim().toLowerCase(),courseId=String(row[h['コースID']]||'').trim();
    if(!email || !courseId)throw recoveryError_('ROSTER_KEY', '生徒一覧のメールアドレス・コースIDが空欄です。');
    const key=makeStudentLookupKey_(courseId,email),flag=String(row[h['除外(1)']]||'').trim();
    if(seen.has(key))throw recoveryError_('ROSTER_DUP', "同じ生徒・クラスの行が重複しています。出席番号が一致する場合も重複行を整理してください。");
    if(flag && flag!=='1')throw recoveryError_('ROSTER_EXCLUDE', "生徒一覧の除外(1)は、空欄または1にしてください。");
    seen.add(key);
    return {key:key,email:email,courseId:courseId,name:String(row[h['名前']]||'').trim(),className:String(row[h['クラス名']]||'').trim(),
      studentId:String(row[h.studentId]||'').trim(),number:String(row[h['出席番号（任意）']]||'').trim(),no:String(row[h.No]||''),excluded:flag==='1',row:row};
  });
}

function rosterCompareText_(a,b) {return String(a||'').localeCompare(String(b||''),'ja',{numeric:true});}
/** 整列が途中終了した場合も、専用の末尾列だけを除去して次の実行へ収束させる。 */
function removeRosterSortColumn_(sheet,column) {
  try { sheet.deleteColumns(column,1); }
  catch (error) { throw recoveryError_('SORT_CLEAN'); }
}

function recoverRosterSortColumn_(sheet) {
  if(!sheet || typeof sheet.getMaxColumns!=='function')return;
  const last=sheet.getLastColumn();
  if(last===sheet.getMaxColumns() && sheet.getRange(1,last).getValue()===ROSTER_SORT_HEADER)removeRosterSortColumn_(sheet,last);
}
function rosterCompareRows_(name,headers,a,b,h) {
  const key=SHEET_DEFINITIONS_.get(name)?.key;
  h=h||sheetHeaderMap_(key,headers);
  if(key==='classes')return rosterCompareText_(a[h['クラス名']],b[h['クラス名']])||rosterCompareText_(a[h['コースID']],b[h['コースID']]);
  const an=String(a[h['出席番号（任意）']]||'').trim(),bn=String(b[h['出席番号（任意）']]||'').trim();
  return rosterCompareText_(a[h['クラス名']],b[h['クラス名']])||rosterCompareText_(a[h['コースID']],b[h['コースID']])||
    Number(String(a[h['除外(1)']]||'').trim()==='1')-Number(String(b[h['除外(1)']]||'').trim()==='1')||
    Number(!an)-Number(!bn)||rosterCompareText_(an,bn)||rosterCompareText_(a[h['名前']],b[h['名前']])||
    rosterCompareText_(String(a[h['メールアドレス']]||'').toLowerCase(),String(b[h['メールアドレス']]||'').toLowerCase());
}

/** 手編集したセルの数式・書式を値へ変換せず、行全体をSheetsのsortで移動する。Noは保持する。 */
function sortRosterSheet_(name) {
  if(name!=='クラス一覧' && name!==STUDENT_SHEET_NAME)throw new Error('整列対象が不正です。');
  const ss=getAppSpreadsheet_(),schema=operationSchema_(ss),key=SHEET_DEFINITIONS_.get(name).key;
  const sheet=ss.getSheetByName(schema.names[key]);
  if(!sheet)throw name===STUDENT_SHEET_NAME?recoveryError_('ROSTER_FETCH'):recoveryError_('CLASS_FETCH');
  recoverRosterSortColumn_(sheet);
  if(name===STUDENT_SHEET_NAME){studentRosterLayout_(sheet);readStudentRosterRecords_(sheet);ensureStudentSheetForSync_();}
  else if(!hasMatchingHeaders_(sheet,schema.headers.classes))throw recoveryError_('CLASS_HEADERS', 'クラス一覧の構成が一致しません。');
  const count=sheet.getLastRow()-1;if(count<2)return;
  const values=sheet.getDataRange().getDisplayValues(),headers=values[0];
  const order=values.slice(1).map(function(row,index){return {row:row,index:index};});
  const sortHeaders=sheetHeaderMap_(key,headers);
  order.sort(function(a,b){return rosterCompareRows_(name,headers,a.row,b.row,sortHeaders)||a.index-b.index;});
  const ranks=Array(count);order.forEach(function(item,index){ranks[item.index]=[index+1];});
  const column=sheet.getMaxColumns()+1;
  sheet.insertColumnsAfter(column-1,1);
  try {
    sheet.getRange(1,column).setValue(ROSTER_SORT_HEADER);
    sheet.getRange(2,column,count,1).setValues(ranks);
    sheet.getRange(2,1,count,column).sort({column:column,ascending:true});
    SpreadsheetApp.flush();
  } finally {
    removeRosterSortColumn_(sheet,column);
  }
}

function makeMappingLookupKey_(sourceId, sheetName) {
  return String(sourceId || '').trim() + '\t' + String(sheetName || '').trim();
}

/** 既存の元情報で照合する。元シートの物理的な並べ替えには対応しない。 */
function makeResponseKey_(sourceId, sheetName, rowNumber) {
  const id = String(sourceId || '').trim();
  const name = String(sheetName || '').trim();
  const row = Number(rowNumber);
  if (!id || !name || !Number.isInteger(row) || row < 2) return '';
  return JSON.stringify([id, name, row]);
}

function collectResponseKeys_(values, headerMap) {
  const keys = new Set();
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const key = makeResponseKey_(row[headerMap['元SS_ID']], row[headerMap['元シート名']], row[headerMap['元行番号']]);
    if (key) keys.add(key);
  }
  return keys;
}

// 同じブック内に旧表記が残っていても読めるようにする。書込は対象の列で許された状態だけ。
const STATUS_KINDS_={
  send:['empty','notPosted','posted','unconfirmed','error'],
  evaluation:['empty','prepared','failed'],
  response:['empty','notPosted','waiting','posted','review','failed','prepared']
};
function readStatus_(schema,value,kind){
  const raw=String(value??'').trim();
  const code=STATUS_CODES_.get(raw);
  return code&&Object.prototype.hasOwnProperty.call(schema.status,code)&&(!kind||STATUS_KINDS_[kind].includes(code))?code:'unknown';
}
function writeStatus_(schema,code,kind){
  if(!Object.prototype.hasOwnProperty.call(schema.status,code)||kind&&!STATUS_KINDS_[kind].includes(code))
    throw new Error('INVALID_STATUS');
  return schema.status[code];
}

/** 送信シートと回答タブで表記が異なる状態を対応づける。 */
function formStatusForSendStatus_(schema,status) {
  const code=readStatus_(schema,status,'send');
  if(code==='posted')return 'posted';
  return code==='empty'||code==='notPosted'?'waiting':'review';
}

function postedResponses_(records) {
  return new Set(records.filter(function(r) { return r.kind==='announcement' && r.postId; }).map(function(r) { return r.sourceKey; }));
}

function readSendRecords_(operation,schema=operationSchema_(operation)) {
  const sheet = operation.getSheetByName(schema.names.send);
  const values = sheet && sheet.getLastRow()>1 ? sheet.getDataRange().getDisplayValues() : [];
  return indexSendRowsByResponse_(values,deliveryHeaderMap_('send',values[0] || [],schema));
}

function indexSendRowsByResponse_(values, headers) {
  const records = new Map();
  values.slice(1).forEach(function(row,index) {
    const key = makeResponseKey_(row[headers['元SS_ID']], row[headers['元シート名']], row[headers['元行番号']]);
    if (!key) return;
    // 元回答が重複する送信行からは、回答タブへ状態を転記しない。
    records.set(key, records.has(key) ? null : {
      sendRow:index+2,
      email: String(row[headers['メールアドレス']] || '').trim().toLowerCase(),
      courseId: String(row[headers['コースID']] || '').trim(),
      formStatus: headers['送信状態'] == null ? 'review' : formStatusForSendStatus_(headers.schema,row[headers['送信状態']])
    });
  });
  return records;
}

// null は送信行が重複、undefined は未作成。照合できない行を自動で再作成しない。
function returnStatus_(record,email,source,posted,courseId) {
  if (source==='posted') return 'posted';
  if (record===null || (record && (!email || record.email!==email.trim().toLowerCase() || (courseId && courseId!==record.courseId)))) return 'review';
  if (posted) return record && record.formStatus!=='posted' ? 'review' : 'posted';
  if (record && ['unknown','failed'].includes(source)) return 'review';
  if (record) return record.formStatus;
  return source==='empty'?'empty':'review';
}

function reviewReason_(item) {
  if (!item) return '';
  if (item.saveFailed) return '採点の保存を完了してください';
  if (item.state==='pending') return '重複回答を採点画面で選んでください';
  if (item.state==='invalid-date') return '授業日を確認してください';
  if (item.state==='invalid-class') return '名簿とクラスの割り当てを確認してください';
  return '';
}

function applyReviewedStatus_(item,schema) {
  item.returnCode=item.returned?'posted':item.state==='excluded'?'empty':reviewReason_(item)?'review':item.baseReturnCode;
  item.returnState=writeStatus_(schema,item.returnCode,'response');
}

function buildCourseIdFormulaForRow_(rowNum, classRecords) {
  const clauses = classRecords.map(function(item) {
    const className = String(item.className || '').replace(/"/g, '""');
    const courseId = String(item.courseId || '').replace(/"/g, '""');
    return 'D' + rowNum + '="' + className + '","' + courseId + '"';
  });
  return '=IF(D' + rowNum + '="","",IFS(' + clauses.join(',') + ',TRUE,""))';
}

function normalizeMultiline_(value) {
  return String(value == null ? '' : value)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
}

/**
 * 文字列または配列を正規化して文字列配列を返す。
 * @param {*} value - 文字列、配列、またはその他
 * @param {string[]} [fallback=[]] - 結果が空の場合のデフォルト値
 * @returns {string[]}
 */
function normalizeStringArray_(value, fallback) {
  let arr;
  if (Array.isArray(value)) {
    arr = value.map(function(v) { return String(v || '').trim(); }).filter(Boolean);
  } else {
    const str = String(value != null ? value : '').trim();
    arr = str ? [str] : [];
  }
  return arr.length > 0 ? arr : (fallback || []);
}

/**
 * シート名がいずれかの接頭辞に前方一致するか判定する。
 * 接頭辞が空の場合は対象なしとする（意図せず全シートを取り込まない）。
 * @param {string} sheetName
 * @param {string[]} prefixes
 * @returns {boolean}
 */
function sheetMatchesPrefixes_(sheetName, prefixes) {
  const active = (prefixes || []).filter(function(p) { return !!p; });
  if (active.length === 0) return false;
  return active.some(function(p) { return sheetName.indexOf(p) === 0; });
}

function isManagedInternalSheet_(name, sourceId, operation, sheet, read) {
  const kind=internalSheetKind_(name,sheet,read);
  if (kind==='scoring'||kind==='operation'&&sheet?.getLastRow()) return true;
  const ss=operation || getAppSpreadsheet_();
  if(typeof ss.getId!=='function'||sourceId!==ss.getId())return false;
  return kind==='operation';
}

function buildDefaultConfig_(schema=sheetSchema_('ja')) {
  return {
    reminderTo: [], reminderOptOutConfirmed: false, formSheetNamePrefix: [], formSources: [], fields: [], gradeScale: [],
    emailHeader: '', studentNameHeader: '', formStatusHeader: '', scoreSourceHeader: '',
    replyBodyHeader: schema.replyBody, messageTemplate: ''
  };
}

/** 旧管理画面以前に保存された設定だけ、過去の既定値で欠落項目を補う。 */
function buildLegacyDefaultConfig_() {
  return {
    gradeScale: buildLegacyGradeScale_(),
    reminderTo: [],
    formSheetNamePrefix: ['フォームの回答'],
    emailHeader: 'メールアドレス',
    studentNameHeader: '名前',
    formStatusHeader: '送信状態',
    scoreSourceHeader: '評価',
    scoreFieldKey: 'score',
    replyBodyHeader: '返信本文',
    formSources: [],
    fields: [
      {
        key: 'lesson_date',
        sourceHeader: '授業の日付を入力してください。',
        evalHeader: '授業日付',
        type: 'date'
      },
      {
        key: 'submission',
        sourceHeader: '改行除去',
        evalHeader: '提出内容',
        type: 'text'
      },
      {
        key: 'score',
        sourceHeader: '評価',
        evalHeader: '評価',
        type: 'score_grade'
      },
      {
        key: 'reason',
        sourceHeader: '評価理由',
        evalHeader: '評価理由',
        type: 'text'
      },
      {
        key: 'advice',
        sourceHeader: '改善点',
        evalHeader: '改善点',
        type: 'text'
      }
    ],
    messageTemplate: normalizeMultiline_(
      '評価：＜score＞\n\n' +
      '【理由】\n＜reason＞\n\n' +
      '【改善】\n＜advice＞\n\n' +
      '【提出内容（抜粋）】\n授業日付：＜lesson_date＞\n＜submission＞'
    )
  };
}

function normalizeFormSource_(item) {
  let raw = '';
  let courseId = '';

  if (item && typeof item === 'object') {
    raw = String(item.url || item.id || item.value || item.raw || '').trim();
    courseId = String(item.courseId || '').trim();
  } else {
    raw = String(item || '').trim();
  }
  if (!raw) return null;

  const match = raw.match(/^(.+?)\s*\|\s*([A-Za-z0-9_-]+)\s*$/);
  if (match) {
    raw = match[1].trim();
    if (!courseId) courseId = match[2].trim();
  }

  const id = extractSpreadsheetId_(raw);
  return {
    url: /^https?:\/\//i.test(raw)
      ? raw
      : ('https://docs.google.com/spreadsheets/d/' + id + '/edit'),
    id: id,
    courseId: courseId
  };
}

function normalizeFieldConfig_(field, fallbackIndex) {
  const normalized = {
    key: String(field && field.key || '').trim(),
    sourceHeader: String(field && field.sourceHeader || '').trim(),
    evalHeader: String(field && field.evalHeader || '').trim(),
    type: String(field && field.type || 'text').trim() || 'text'
  };

  if (!normalized.key) {
    normalized.key = 'field_' + (fallbackIndex + 1);
  }
  // 項目がない場合だけ旧式の共通対応表を使う。明示された空配列は未設定のままにする。
  if (field && Object.prototype.hasOwnProperty.call(field, 'gradeScale')) {
    normalized.gradeScale = normalizeGradeScale_(field.gradeScale);
  }

  return normalized;
}

function normalizeGradeScale_(gradeScale) {
  return (Array.isArray(gradeScale) ? gradeScale : []).map(function(entry) {
    return { from: String(entry.from).trim(), to: String(entry.to).trim() };
  });
}

function getFieldGradeScale_(field, config) {
  if (field && Object.prototype.hasOwnProperty.call(field, 'gradeScale')) {
    return Array.isArray(field.gradeScale) ? field.gradeScale : [];
  }
  return config && Array.isArray(config.gradeScale) ? config.gradeScale : [];
}

function getFieldEvalHeader_(field) {
  return String(field && (field.evalHeader || field.sourceHeader) || '').trim();
}

function normalizeAppConfig_(rawConfig) {
  const defaults = buildDefaultConfig_();
  const config = rawConfig || {};
  const reminderTo = normalizeStringArray_(config.reminderTo != null ? config.reminderTo : defaults.reminderTo);
  const formSources = Array.isArray(config.formSources) ? config.formSources : [];
  const fields = Array.isArray(config.fields) ? config.fields : [];
  const normalizedFields = fields.map(function(field, index) { return normalizeFieldConfig_(field, index); });
  let scoreSourceHeader = String(config.scoreSourceHeader != null ? config.scoreSourceHeader : '').trim();

  if (config.scoreSourceHeader == null && config.scoreFieldKey != null) {
    const legacyField = getFieldByKey_({ fields: normalizedFields }, String(config.scoreFieldKey).trim());
    if (legacyField) scoreSourceHeader = legacyField.sourceHeader;
  }
  if (!scoreSourceHeader) {
    scoreSourceHeader = defaults.scoreSourceHeader;
  }

  return {
    reminderTo: reminderTo,
    reminderOptOutConfirmed: !reminderTo.length && config.reminderOptOutConfirmed === true,
    formSheetNamePrefix: normalizeStringArray_(config.formSheetNamePrefix != null ? config.formSheetNamePrefix : defaults.formSheetNamePrefix),
    emailHeader: String(config.emailHeader != null ? config.emailHeader : defaults.emailHeader).trim(),
    studentNameHeader: String(config.studentNameHeader != null ? config.studentNameHeader : defaults.studentNameHeader).trim(),
    formStatusHeader: String(config.formStatusHeader != null ? config.formStatusHeader : defaults.formStatusHeader).trim(),
    scoreSourceHeader: scoreSourceHeader,
    replyBodyHeader: String(config.replyBodyHeader != null ? config.replyBodyHeader : defaults.replyBodyHeader).trim(),
    messageTemplate: normalizeMultiline_(config.messageTemplate != null ? config.messageTemplate : defaults.messageTemplate),
    formSources: formSources.map(normalizeFormSource_).filter(function(item) { return !!item; }),
    fields: normalizedFields,
    gradeScale: normalizeGradeScale_(config.gradeScale)
  };
}

function validateAppConfig_(config,schema=operationSchema_()) {
  validateConfigDraft_(config,schema);
  // 通知先が未登録でも準備と返却は行える。
  if (config.formSources.length === 0) {
    throw recoveryError_('SOURCE_CONNECT', '回答先が未設定です。管理画面の「フォームを準備」で回答先を接続してください。');
  }
  if (config.formSheetNamePrefix.length === 0) {
    throw recoveryError_('SOURCE_CONNECT', '対象シート名の接頭辞が未設定です。「フォームを準備」で回答先を接続してください。');
  }
  if (schema.headers.send.indexOf(config.replyBodyHeader) >= 0) {
    throw recoveryError_('COLUMN_NAME', "返信本文の列名が送信シートの固定列名と重複しています。");
  }
  if (config.fields.length === 0) {
    throw recoveryError_('FIELD_REQUIRED', '取り込み項目を1件以上設定してください。');
  }
  if (!config.messageTemplate.trim()) {
    throw recoveryError_('REPLY_BODY');
  }
  config.fields.forEach(function(field) {
    if (field.type === 'score_grade' && !getFieldGradeScale_(field, config).length) {
      throw recoveryError_('SCALE', (config.fields.indexOf(field)+1)+'番目の項目に評価変換表を1件以上設定してください。');
    }
  });
  ['emailHeader', 'studentNameHeader', 'formStatusHeader', 'scoreSourceHeader', 'replyBodyHeader'].forEach(function(key) {
    if (!config[key]) throw recoveryError_('FIELD_REQUIRED', "必要な列名が未設定です。");
  });

  const allowedTypes = { text: true, date: true, score_grade: true };
  const fieldKeySet = {};
  const sendHeaderSet = createHeaderSet_(schema.headers.send.concat([config.replyBodyHeader]));
  let hasScoreField = false;

  config.fields.forEach(function(field) {
    const sendHeader = String(field.sourceHeader || '').trim();

    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(field.key)) {
      throw recoveryError_('FIELD_KEY', "項目キーは半角英数字とアンダースコアで入力してください。");
    }
    if (!field.sourceHeader) {
      throw recoveryError_('FIELD_REQUIRED', "フォーム側ヘッダを入力してください。");
    }
    if (fieldKeySet[field.key]) {
      throw recoveryError_('FIELD_KEY', "項目キーが重複しています。");
    }
    if (!allowedTypes[field.type]) {
      throw recoveryError_('FIELD_REQUIRED', "未対応の項目タイプです。");
    }
    fieldKeySet[field.key] = true;

    if (sendHeader) {
      if (sendHeaderSet[sendHeader]) {
        throw recoveryError_('COLUMN_NAME', "送信シートの列名が重複しています。");
      }
      sendHeaderSet[sendHeader] = true;
    }
  });

  hasScoreField = !!getFieldBySourceHeader_(config, config.scoreSourceHeader);
  if (!hasScoreField) {
    throw recoveryError_('FIELD_SCORE');
  }
}

/** 正規化前に入力を厳密に確認する。未完成の下書き項目は許容する。 */
function validateConfigDraft_(config,schema=operationSchema_()) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw recoveryError_('CONFIG_INPUT', '設定の形式が不正です。');
  if (config.reminderOptOutConfirmed !== undefined && typeof config.reminderOptOutConfirmed !== 'boolean') throw recoveryError_('NOTIFY_OPT', 'メール通知を利用しない確認は真偽値で指定してください。');
  ['emailHeader', 'studentNameHeader', 'formStatusHeader', 'scoreSourceHeader', 'scoreFieldKey', 'replyBodyHeader', 'messageTemplate'].forEach(function(key) {
    if (config[key] !== undefined && typeof config[key] !== 'string') throw recoveryError_('CONFIG_INPUT', "文字列で入力してください。");
  });
  ['emailHeader','studentNameHeader','formStatusHeader','scoreSourceHeader'].forEach(function(key){if(isManagementHeader_(String(config[key] || '').trim()))throw recoveryError_('COLUMN_RESERVED', '「管理」はシステム専用列です。列の用途には指定できません。');});
  ['reminderTo', 'formSheetNamePrefix', 'formSources', 'fields', 'gradeScale'].forEach(function(key) {
    if (config[key] !== undefined && !Array.isArray(config[key])) throw recoveryError_('CONFIG_INPUT', "配列で入力してください。");
  });
  if (config.gradeScale !== undefined) validateGradeScaleDraft_(config.gradeScale);
  (config.reminderTo || []).forEach(function(value) {
    if (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) throw recoveryError_('NOTIFY_ADDRESS', '通知先メールアドレスが不正です。');
  });
  (config.formSheetNamePrefix || []).forEach(function(value) {
    if (typeof value !== 'string' || !value.trim()) throw recoveryError_('SOURCE_PREFIX', '対象シート名の接頭辞が不正です。');
  });
  (config.formSources || []).forEach(function(value) {
    if (typeof value !== 'string') {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw recoveryError_('SOURCE_CONNECT', '参照元URLの形式が不正です。');
      ['url', 'id', 'value', 'raw', 'courseId'].forEach(function(key) {
        if (value[key] !== undefined && typeof value[key] !== 'string') throw recoveryError_('SOURCE_CONNECT', '参照元URLの形式が不正です。');
      });
    }
    if (!normalizeFormSource_(value)) throw recoveryError_('SOURCE_CONNECT', '参照元URLが空です。');
  });
  const keys = new Set(['student_name', 'class_name', 'course_id', 'row_no', 'prototype'].concat(Object.getOwnPropertyNames(Object.prototype)));
  const sendHeaders = new Set(schema?.headers.send);
  const reply = String(config.replyBodyHeader || '').trim();
  if (reply && sendHeaders.has(reply)) throw recoveryError_('COLUMN_NAME', "返信本文の列名が固定列名と重複しています。");
  if (reply) sendHeaders.add(reply);
  (config.fields || []).forEach(function(field) {
    if (!field || typeof field !== 'object' || Array.isArray(field)) throw recoveryError_('FIELD_REQUIRED', '項目の形式が不正です。');
    ['key', 'sourceHeader', 'evalHeader', 'sendHeader', 'type'].forEach(function(key) {
      if (field[key] !== undefined && typeof field[key] !== 'string') throw recoveryError_('FIELD_REQUIRED', "項目は文字列で入力してください。");
    });
    if (Object.prototype.hasOwnProperty.call(field, 'gradeScale')) validateGradeScaleDraft_(field.gradeScale);
    const key = String(field.key || '').trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) throw recoveryError_('FIELD_KEY', "項目キーが不正です。");
    if (keys.has(key)) throw recoveryError_('FIELD_KEY', "項目キーが重複または予約済みです。");
    keys.add(key);
    if (['text', 'date', 'score_grade'].indexOf(field.type || 'text') < 0) throw recoveryError_('FIELD_REQUIRED', "未対応の項目タイプです。");
    if (!String(field.sourceHeader || '').trim()) throw recoveryError_('FIELD_REQUIRED', "フォーム側ヘッダを入力してください。");
    if(isManagementHeader_(field.sourceHeader.trim()))throw recoveryError_('COLUMN_RESERVED', '「管理」はシステム専用列です。本文の項目には指定できません。');
    const sendHeader = String(field.sourceHeader || '').trim();
    if (sendHeaders.has(sendHeader)) throw recoveryError_('COLUMN_NAME', "項目の列名が重複しています。");
    sendHeaders.add(sendHeader);
  });
}

function createHeaderSet_(headers) {
  const set = Object.create(null);
  headers.forEach(function(header) {
    set[String(header || '').trim()] = true;
  });
  return set;
}

function extractSpreadsheetId_(value) {
  const text = String(value == null ? '' : value).trim();
  if (!text) {
    throw new Error('スプレッドシートURLまたはIDが空です。');
  }

  const match = text.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)(?:[/?#]|$)/);
  if (match) return match[1];

  if (/^[a-zA-Z0-9-_]{20,}$/.test(text)) {
    return text;
  }

  throw recoveryError_('SOURCE_CONNECT', "スプレッドシートURLまたはIDの形式が不正です。");
}

/** アプリ共通ロック中にだけ呼ぶ。旧タブを削除する前に保存と読み戻し確認を行う。 */
function migrateConfigStorageUnlocked_(schema,ss=getAppSpreadsheet_()) {
  const props = PropertiesService.getScriptProperties();
  // 他の2タブを判定に使う表示用タブから先に削除し、途中で失敗しても再開できるようにする。
  const names = [SETTINGS_SHEET_NAME, CONFIG_SHEET_NAME, INPUT_SETTINGS_SHEET_NAME];
  const obsolete = props.getProperty('APP_CONFIG_SHEETS_RETIRED')==='1'?[]:
    names.map(function(name) { return ss.getSheetByName(name); }).filter(Boolean);
  // 管理画面を初めて開いた際の自動移行でも、同名の一般タブを削除しない。
  if(obsolete.length&&!schema)initializeSheetSchema_(ss);
  if (props.getProperty('APP_CONFIG_STORAGE') !== 'properties-v1') {
    const config = getConfig_(ss);
    validateConfigDraft_(config);
    saveConfig_(config);
  }
  if (props.getProperty('APP_CONFIG_SHEETS_RETIRED') === '1') return;
  // 復旧または読み戻し確認が未完了なら、旧保存先を削除しない。
  const config = getConfig_(ss);
  validateConfigDraft_(config);
  if (props.getProperty('APP_CONFIG_PARSE_ERROR') === '1' ||
      props.getProperty('APP_CONFIG') !== props.getProperty('APP_CONFIG_BACKUP')) {
    throw recoveryError_('CONFIG_MIGRATION', '内部設定の保存確認ができないため、旧設定シートを保持しています。');
  }
  if (obsolete.length) {
    // スプレッドシートには表示可能なタブが最低1枚必要。無関係なデータはすべて残す。
    let visible = ss.getSheets().find(function(sheet) { return names.indexOf(sheet.getName()) < 0 && !sheet.isSheetHidden(); });
    if (!visible) {
      const {names,headers}=sheetSchema_('ja');
      visible = ss.getSheetByName(names.classes) || ensureSheet_(names.classes,headers.classes,ss);
      visible.showSheet();
    }
    obsolete.forEach(function(sheet) { ss.deleteSheet(sheet); });
    SpreadsheetApp.flush();
  }
  props.setProperty('APP_CONFIG_SHEETS_RETIRED', '1');
}

/**
 * Config シートから CONFIG_JSON を読み込む。
 * @returns {Object|null} パース済みオブジェクト、または null
 */
function readConfigSheet_(ss = getAppSpreadsheet_()) {
  const sheet = ss.getSheetByName(CONFIG_SHEET_NAME);
  if (!sheet || sheet.getLastRow() === 0) return null;
  const json = String(sheet.getRange(1, 1).getValue() || '').trim();
  if (!json) return null;
  try {
    return parseStoredConfig_(json);
  } catch (e) {
    throw recoveryError_('CONFIG_MIGRATION', "旧Configの設定を読み取れません。旧シートを保持して復旧してください。");
  }
}

/**
 * 設定シートから REMINDER_TO・FORM_SHEET_PREFIX・FORM_SS を読み込む。
 * 存在するキーの空欄は明示的な解除。キー自体がない旧シートのみ保存値にフォールバックする。
 * @returns {Object} 見つかった値だけを含む部分的な config オブジェクト
 */
function readSettingsInputSheet_(ss = getAppSpreadsheet_()) {
  const sheet = ss.getSheetByName(INPUT_SETTINGS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return {};

  const values = sheet.getDataRange().getDisplayValues();
  const result = {};
  const reminderTos = [];
  const prefixes = [];
  const formSources = [];
  const presentKeys = new Set();

  for (let i = 1; i < values.length; i++) {
    const key = String(values[i][0] || '').trim();
    const value = String(values[i][1] || '').trim();
    if (!key) continue;
    presentKeys.add(key);
    if (!value) continue;

    switch (key) {
      case 'REMINDER_TO':
        reminderTos.push(value);
        break;
      case 'FORM_SHEET_PREFIX':
        prefixes.push(value);
        break;
      case 'FORM_SS': {
        const normalized = normalizeFormSource_(value);
        if (normalized) formSources.push(normalized);
        break;
      }
    }
  }

  if (presentKeys.has('REMINDER_TO')) result.reminderTo = reminderTos;
  if (presentKeys.has('FORM_SHEET_PREFIX')) result.formSheetNamePrefix = prefixes;
  if (presentKeys.has('FORM_SS')) result.formSources = formSources;

  return result;
}

/** 内部保存が初めて成功するまでは、読み取り専用で旧形式に対応する。 */
function loadConfig_(operation) {
  const props = PropertiesService.getScriptProperties();
  const internal = props.getProperty('APP_CONFIG_STORAGE') === 'properties-v1';
  const overrides = internal ? {} : readSettingsInputSheet_(operation);
  const json = props.getProperty('APP_CONFIG');
  if (json) {
    try { return normalizeSavedConfig_(parseStoredConfig_(json), overrides); }
    catch (error) { props.setProperty('APP_CONFIG_PARSE_ERROR', '1'); }
  }
  if (internal) {
    props.setProperty('APP_CONFIG_PARSE_ERROR', '1');
    const backup = props.getProperty('APP_CONFIG_BACKUP');
    if (backup) return normalizeSavedConfig_(parseStoredConfig_(backup), {});
    throw recoveryError_('CONFIG_READ', '内部設定を読み取れません。設定JSONまたは内部バックアップから復旧してください。');
  }
  const legacy = readConfigSheet_(operation);
  if (legacy) return normalizeSavedConfig_(legacy, overrides);
  if (json) throw recoveryError_('CONFIG_READ', '保存済み設定を読み取れません。旧設定を保持して復旧してください。');
  return normalizeAppConfig_(Object.assign({}, buildDefaultConfig_(operationSchema_(operation)), overrides));
}

function parseStoredConfig_(json) {
  const value = JSON.parse(json);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw recoveryError_('CONFIG_READ', '設定の形式が不正です。旧設定を残してバックアップと照合してください。');
  // 旧JSONを読む時点ではブック言語が未確定。固定列との重複は対象ブックの初期化・保存・実行前に検証する。
  try { validateConfigDraft_(value,null); }
  catch (error) {
    if (recoveryCode_(error)==='CONFIG_INPUT') throw recoveryError_('CONFIG_READ');
    throw error;
  }
  return value;
}

function normalizeSavedConfig_(saved, overrides) {
  const merged = Object.assign({}, buildLegacyDefaultConfig_(), saved, overrides);
  if (saved.gradeScale === undefined && Array.isArray(saved.fields) && !saved.fields.some(function(field) { return field && field.type === 'score_grade'; })) merged.gradeScale = [];
  if (saved.scoreSourceHeader === undefined && saved.scoreFieldKey !== undefined) delete merged.scoreSourceHeader;
  return normalizeAppConfig_(merged);
}

/** 外部サービスを使わずに UTF-8 のバイト数を数える。 */
function utf8ByteLength_(text) {
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes++;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length &&
        text.charCodeAt(i + 1) >= 0xDC00 && text.charCodeAt(i + 1) <= 0xDFFF) {
      bytes += 4;
      i++;
    } else {
      // BMP 内の文字と、対応しないサロゲートを置換文字にした場合を扱う。
      bytes += 3;
    }
  }
  return bytes;
}

function validateGradeScaleDraft_(gradeScale) {
  if (!Array.isArray(gradeScale)) throw recoveryError_('SCALE', '評価変換表は配列で入力してください。');
  const gradeKeys = new Set();
  gradeScale.forEach(function(entry) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
        typeof entry.from !== 'string' || typeof entry.to !== 'string' || !entry.from.trim() || !entry.to.trim()) {
      throw recoveryError_('SCALE', '評価変換表の変換前・変換後は空でない文字列を入力してください。');
    }
    const key = normalizeGradeScaleKey_(entry.from);
    if (gradeKeys.has(key)) throw recoveryError_('SCALE', "評価変換表の変換前が重複しています。");
    gradeKeys.add(key);
  });
}

/** 内部設定の本体と復旧用コピー。呼び出し元はアプリ共通ロックを保持する。 */
function saveConfig_(config) {
  const json = JSON.stringify(config), byteLength = utf8ByteLength_(json);
  if (byteLength > 8000) throw recoveryError_('CONFIG_SIZE', '設定データが大きすぎます（' + byteLength + ' バイト）。フォーム回答スプレッドシートの件数や取り込み項目の数を減らしてください。');
  const props = PropertiesService.getScriptProperties();
  const keys = ['APP_CONFIG', 'APP_CONFIG_BACKUP', 'APP_CONFIG_STORAGE', 'APP_CONFIG_PARSE_ERROR', 'APP_CONFIG_SAVE_ERROR'];
  const previous = keys.map(function(key) { return [key, props.getProperty(key)]; });
  try {
    props.setProperty('APP_CONFIG_BACKUP', json);
    props.setProperty('APP_CONFIG', json);
    if (props.getProperty('APP_CONFIG') !== json || props.getProperty('APP_CONFIG_BACKUP') !== json) throw recoveryError_('CONFIG_CHECK', '内部設定の保存を確認できません。');
    props.setProperty('APP_CONFIG_STORAGE', 'properties-v1');
    if (props.getProperty('APP_CONFIG_STORAGE') !== 'properties-v1') throw recoveryError_('CONFIG_MIGRATION', '内部設定の移行を確認できません。');
    props.deleteProperty('APP_CONFIG_PARSE_ERROR');
    props.deleteProperty('APP_CONFIG_SAVE_ERROR');
  } catch (error) {
    const failures = [];
    previous.forEach(function(entry) {
      try {
        if (entry[1] === null) props.deleteProperty(entry[0]);
        else props.setProperty(entry[0], entry[1]);
        if (props.getProperty(entry[0]) !== entry[1]) throw recoveryError_('CONFIG_RESTORE', '復元値が一致しません');
      } catch (rollbackError) { failures.push(entry[0] + ': ' + rollbackError); }
    });
    if (failures.length) {
      try { props.setProperty('APP_CONFIG_SAVE_ERROR', failures.join('\n')); } catch (ignored) { Logger.log(ignored); }
      throw recoveryError_('CONFIG_RESTORE', "設定保存に失敗し、復旧も完了していません。自動実行を停止し、内部設定と設定JSONを確認してください。");
    }
    throw error;
  }
}

function snapshotSheetContents_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) return { name: name, exists: false };
  const range = sheet.getDataRange();
  const values = range.getValues();
  const formulas = typeof range.getFormulas === 'function' ? range.getFormulas() : [];
  formulas.forEach(function(row, r) { row.forEach(function(formula, c) { if (formula) values[r][c] = formula; }); });
  return { name: name, exists: true, values: values, formulas: formulas };
}

function restoreSheetContents_(ss, snapshot) {
  let sheet = ss.getSheetByName(snapshot.name);
  if (!snapshot.exists) {
    if (sheet) ss.deleteSheet(sheet);
    return;
  }
  if (!sheet) sheet = ss.insertSheet(snapshot.name);
  sheet.clearContents();
  // 復元時も文字列を数式に変えない。保存前から存在した数式だけをそのまま戻す。
  const rows = snapshot.values.map(function(row, r) { return row.map(function(value, c) {
    const formula = snapshot.formulas && snapshot.formulas[r] && snapshot.formulas[r][c];
    return formula || scoringSheetLiteral_(value);
  }); });
  if (rows.length && rows[0].length) sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
}

function getConfig_(operation) {
  const saveError = PropertiesService.getScriptProperties().getProperty('APP_CONFIG_SAVE_ERROR');
  if (saveError) throw recoveryError_('CONFIG_RESTORE');
  return loadConfig_(operation);
}

function getConfiguredEvalHeaders_(config,schema=sheetSchema_('ja')) {
  const headers = schema.headers.evaluation.slice();
  config.fields.forEach(function(field) {
    headers.push(getFieldEvalHeader_(field));
  });
  return uniqueHeaders_(headers);
}

function getConfiguredSendHeaders_(config,schema=sheetSchema_('ja')) {
  const headers = schema.headers.send.slice();
  config.fields.forEach(function(field) {
    headers.push(String(field.sourceHeader || '').trim());
  });
  headers.push(config.replyBodyHeader);
  const seen=new Set();
  for(const label of headers){
    if(seen.has(label))throw new Error(text_(schema.language,'sheet.bindingConflict',{names:label}));
    seen.add(label);
  }
  return headers;
}

function uniqueHeaders_(headers) {
  const seen = Object.create(null);
  const result = [];
  headers.forEach(function(header) {
    const key = String(header || '').trim();
    if (!key || seen[key]) return;
    seen[key] = true;
    result.push(key);
  });
  return result;
}

function hasMatchingHeaders_(sheet, expectedHeaders) {
  const lastCol = Math.max(sheet.getLastColumn(), expectedHeaders.length, 1);
  const current = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0]
    .slice(0, expectedHeaders.length)
    .map(function(value) { return String(value || '').trim(); });

  if (current.length < expectedHeaders.length) return false;
  for (let i = 0; i < expectedHeaders.length; i++) {
    if (current[i] !== expectedHeaders[i]) return false;
  }
  return true;
}

function ensureConfiguredSheet_(name, headers, ss=getAppSpreadsheet_()) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return sheet;
  }

  const hasContent = sheet.getLastRow() > 0 || sheet.getLastColumn() > 0;
  if (!hasContent) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return sheet;
  }

  if (sheet.getLastColumn() === headers.length && hasMatchingHeaders_(sheet, headers)) {
    return sheet;
  }

  if (sheet.getLastRow() <= 1) {
    sheet.clear();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return sheet;
  }

  throw recoveryError_('RETURN_HEADER', "送信シートなど既存シートの構成が設定と一致しません。先にデータを退避し、列を確認してください。");
}

function ensureSendSheet_(config,schema,ss=getAppSpreadsheet_()) {
  schema=schema||operationSchema_(ss);
  assertDeliverySheet_(ss.getSheetByName(schema.names.send));
  return ensureConfiguredSheet_(schema.names.send, getConfiguredSendHeaders_(config,schema),ss);
}

/** 列数も検査し、独自列のある名簿を同期で上書きしない。 */
function studentRosterLayout_(sheet) {
  if (!sheet || !sheet.getLastRow()) return 'empty';
  recoverRosterSortColumn_(sheet);
  const schema=sheet.getName?.()===sheetSchema_('en').names.students?sheetSchema_('en'):sheetSchema_('ja');
  if (sheet.getLastColumn() === schema.headers.students.length && hasMatchingHeaders_(sheet, schema.headers.students)) return 'current';
  if (sheet.getLastColumn() === NUMBERED_STUDENT_SHEET_HEADERS.length && hasMatchingHeaders_(sheet, NUMBERED_STUDENT_SHEET_HEADERS)) return 'numbered';
  if (sheet.getLastColumn() === LEGACY_STUDENT_SHEET_HEADERS.length && hasMatchingHeaders_(sheet, LEGACY_STUDENT_SHEET_HEADERS)) return 'legacy';
  throw recoveryError_('ROSTER_HEADERS', '「生徒一覧」の構成が一致しません。既存データを退避してから見出しを確認してください。');
}

/** 列挿入で既存の数式・書式を保持し、移行途中の失敗は追加した列だけを戻す。 */
function migrateStudentAttendanceColumn_(sheet) {
  if (studentRosterLayout_(sheet) !== 'legacy') return false;
  sheet.insertColumnBefore(3);
  try {
    sheet.getRange(1, 3).setValue(STUDENT_SHEET_HEADERS[2]);
    SpreadsheetApp.flush();
  } catch (error) {
    try { sheet.deleteColumn(3); SpreadsheetApp.flush(); }
    catch (rollbackError) { throw recoveryError_('ROSTER_RESTORE'); }
    throw error;
  }
  return true;
}

function ensureStudentSheetForSync_(ss=getAppSpreadsheet_()) {
  const schema=operationSchema_(ss);
  let sheet = ss.getSheetByName(schema.names.students);
  if (!sheet) {
    sheet = ss.insertSheet(schema.names.students);
  }

  const layout = studentRosterLayout_(sheet);
  if (layout === 'legacy') migrateStudentAttendanceColumn_(sheet);
  if (layout === 'legacy' || layout === 'numbered') {
    const oldMax=typeof sheet.getMaxColumns==='function' ? sheet.getMaxColumns() : 8;
    let added=false;
    try {
      if(oldMax<8){sheet.insertColumnsAfter(oldMax,8-oldMax);added=true;}
      sheet.getRange(1,8).setValue('除外(1)');SpreadsheetApp.flush();
    } catch(error) {
      const rollback=[];
      try {sheet.getRange(1,8).clearContent();}catch(e){rollback.push(String(e));}
      if(added)try{sheet.deleteColumns(oldMax+1,8-oldMax);}catch(e){rollback.push(String(e));}
      if(layout==='legacy')try{sheet.deleteColumn(3);}catch(e){rollback.push(String(e));}
      try{SpreadsheetApp.flush();}catch(e){rollback.push(String(e));}
      if(rollback.length)throw recoveryError_('ROSTER_RESTORE');
      throw error;
    }
  }
  if (layout === 'empty') {
    sheet.clear();
    sheet.getRange(1, 1, 1, schema.headers.students.length).setValues([schema.headers.students]);
  }

  sheet.setFrozenRows(1);
  ensureRosterFilter_(sheet,schema.headers.students.length);
  return sheet;
}

function getFieldByKey_(config, key) {
  for (let i = 0; i < config.fields.length; i++) {
    if (config.fields[i].key === key) return config.fields[i];
  }
  return null;
}

function getFieldBySourceHeader_(config, sourceHeader) {
  const target = String(sourceHeader || '').trim();
  for (let i = 0; i < config.fields.length; i++) {
    if (String(config.fields[i].sourceHeader || '').trim() === target) return config.fields[i];
  }
  return null;
}

function resolveScoreField_(config) {
  return getFieldBySourceHeader_(config, config.scoreSourceHeader)
    || getFieldByKey_(config, config.scoreFieldKey);
}

function buildLegacyGradeScale_() {
  return [{ from: '5', to: 'A' }, { from: '4', to: 'B+' }, { from: '3', to: 'B' },
    { from: '2', to: 'B-' }, { from: '1', to: 'C' }];
}

/** 10進数の文字列は Number の丸めを避けて数値として比較し、その他の文字列は大文字と小文字を区別する。 */
function normalizeGradeScaleKey_(value) {
  const text = String(value == null ? '' : value).trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return 'text:' + text;
  const negative = text.charAt(0) === '-';
  const parts = text.replace(/^[+-]/, '').split('.');
  const integer = (parts[0] || '0').replace(/^0+(?=\d)/, '');
  const fraction = (parts[1] || '').replace(/0+$/, '');
  return 'number:' + (negative && (integer !== '0' || fraction) ? '-' : '') + integer + (fraction ? '.' + fraction : '');
}

function processConfiguredFieldValue_(field, rawValue, displayValue, config) {
  if (field.type === 'date') {
    return toYmdString(displayValue || rawValue);
  }
  if (field.type === 'score_grade') {
    if (!config && !Object.prototype.hasOwnProperty.call(field, 'gradeScale')) return scoreToGrade(rawValue) || String(rawValue == null ? '' : rawValue).trim();
    const key = normalizeGradeScaleKey_(rawValue);
    const entry = getFieldGradeScale_(field, config).find(function(item) { return normalizeGradeScaleKey_(item.from) === key; });
    return entry ? String(entry.to).trim() : String(rawValue == null ? '' : rawValue).trim();
  }
  return String(rawValue == null ? '' : rawValue).trim();
}

function buildTemplateLabelMap_(config, schema) {
  const labels = {
    student_name: schema.headers.students[3],
    class_name: schema.headers.students[4],
    course_id: schema.headers.students[5],
    row_no: 'No'
  };

  (config && config.fields || []).forEach(function(field) {
    if (!field || !field.key) return;
    labels[field.key] = String(field.sourceHeader || field.key).trim();
  });

  return labels;
}

function friendlyPlaceholderPattern_() {
  // 旧形式の山括弧トークンと明示的な {{sections}} を、単独の波括弧と区別する。
  return /[＜<]\s*([A-Za-z_][A-Za-z0-9_]*)\s*[＞>]|(?<!\{)\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}(?!\})/g;
}

function friendlyPlaceholderOnlyPattern_() {
  return /^(?:[＜<]\s*[A-Za-z_][A-Za-z0-9_]*\s*[＞>]|\{\s*[A-Za-z_][A-Za-z0-9_]*\s*\})$/;
}

function replaceFriendlyPlaceholdersOnly_(text) {
  return normalizeMultiline_(text || '').replace(friendlyPlaceholderPattern_(), function(_, legacyKey, key) {
    return '{{' + (legacyKey || key) + '}}';
  });
}

function convertFriendlyTemplateToSections_(template, config, schema = sheetSchema_('ja')) {
  const labels = buildTemplateLabelMap_(config, schema);
  const normalized = normalizeMultiline_(template || '').trim();
  if (!normalized) return '';

  return normalized.split(/\n{2,}/).map(function(block) {
    const lines = block.split('\n');
    const lineInfos = lines.map(function(line) {
      const keys = [];
      line.replace(friendlyPlaceholderPattern_(), function(_, legacyKey, key) {
        keys.push(legacyKey || key);
        return _;
      });

      return {
        raw: line,
        keys: keys,
        replaced: replaceFriendlyPlaceholdersOnly_(line),
        placeholderOnly: keys.length === 1 && friendlyPlaceholderOnlyPattern_().test(line.trim())
      };
    });

    const uniqueKeys = {};
    const orderedKeys = [];
    lineInfos.forEach(function(info) {
      info.keys.forEach(function(key) {
        if (uniqueKeys[key]) return;
        uniqueKeys[key] = true;
        orderedKeys.push(key);
      });
    });

    let mainKey = '';
    lineInfos.forEach(function(info) {
      if (info.placeholderOnly) mainKey = info.keys[0];
    });
    if (!mainKey && orderedKeys.length === 1) {
      mainKey = orderedKeys[0];
    }

    const convertedLines = lineInfos.map(function(info) {
      if (info.keys.length === 0) return info.raw;

      if (info.placeholderOnly) {
        const key = info.keys[0];
        if (key === mainKey) {
          return '{{' + key + '}}';
        }
        const label = labels[key];
        const content = label ? (label + (schema.language==='en'?': {{':'：{{') + key + '}}') : ('{{' + key + '}}');
        return '{{#' + key + '}}' + content + '{{/' + key + '}}';
      }

      if (info.keys.length === 1) {
        const key = info.keys[0];
        if (key === mainKey) {
          return info.replaced;
        }
        return '{{#' + key + '}}' + info.replaced + '{{/' + key + '}}';
      }

      return info.replaced;
    });

    const joined = convertedLines.join('\n');
    if (!mainKey) return joined;
    return '{{#' + mainKey + '}}' + joined + '{{/' + mainKey + '}}';
  }).join('\n\n');
}

function renderTemplateWithSections_(template, context, config, schema) {
  let result = normalizeMultiline_(template || '');
  if (result.indexOf('{{') >= 0) {
    result = replaceFriendlyPlaceholdersOnly_(result);
  } else {
    result = convertFriendlyTemplateToSections_(result, config, schema);
  }
  const sectionPattern = /{{#([A-Za-z_][A-Za-z0-9_]*)}}([\s\S]*?){{\/\1}}/g;

  let guard = 0;
  while (guard < 20) {
    sectionPattern.lastIndex = 0;
    if (!sectionPattern.test(result)) break;
    sectionPattern.lastIndex = 0;
    result = result.replace(sectionPattern, function(_, key, inner) {
      const value = String(context[key] == null ? '' : context[key]).trim();
      return value ? inner : '';
    });
    guard++;
  }

  result = result.replace(/{{([A-Za-z_][A-Za-z0-9_]*)}}/g, function(_, key) {
    return String(context[key] == null ? '' : context[key]);
  });

  return result
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** このキャッシュはワーカーの1回の実行中だけ使い、実行間では保存しない。 */
function createFormStatusCache_() {
  return { spreadsheets: new Map(), targets: new Map() };
}

function updateFormStatus_(config, ssId, sheetName, rowIndex, status, invocationCache, expectedEmail, retry) {
  if (!ssId || !sheetName || !rowIndex) return;
  const schema=invocationCache?.read?.schema||operationSchema_(),stored=writeStatus_(schema,status,'response');
  try {
    const cache = invocationCache || createFormStatusCache_();
    if (!cache.spreadsheets.has(ssId)) scoringBook_(cache.read || scoringReadContext_(cache.spreadsheets),ssId);
    const key = JSON.stringify([ssId, sheetName, config.formStatusHeader]);
    if (!cache.targets.has(key)) {
      const sheet = cache.spreadsheets.get(ssId).getSheetByName(sheetName);
      const headers = sheet && sheet.getLastColumn() > 0
        ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].map(String) : [];
      cache.targets.set(key, { sheet: sheet, statusColumn: headers.indexOf(config.formStatusHeader) + 1,
        emailColumn: headers.indexOf(config.emailHeader) + 1 });
    }
    const target = cache.targets.get(key);
    if (!target.sheet) throw new Error('元回答シートが見つかりません: ' + sheetName);
    if (!target.statusColumn) throw new Error('元回答シートの状態列が見つかりません: ' + config.formStatusHeader);
    const cell = target.sheet.getRange(rowIndex, target.statusColumn);
    if (expectedEmail) {
      const email = target.emailColumn && target.sheet.getRange(rowIndex, target.emailColumn).getValue();
      if (String(email || '').trim().toLowerCase() !== expectedEmail.toLowerCase()) {
        throw new Error('元回答と送信シートのメールアドレスが一致しません。');
      }
      if (readStatus_(schema,cell.getValue(),'response')==='posted') return true;
    }
    if (retry && cell.getNote) {
      const responseKey=makeResponseKey_(ssId,sheetName,rowIndex),marker=preparationMarker_(responseKey,expectedEmail,schema.language);
      const lines=cell.getNote().split('\n').filter(line=>line&&preparationCause_(line,responseKey,expectedEmail)===null);
      if(status!=='empty')lines.push(marker+(typeof retry==='string'?' '+retry:''));
      cell.setNote(lines.join('\n'));
    }
    cell.setValue(stored);
    return true;
  } catch (e) {
    ensureErrorSheet_().appendRow([
      new Date(),
      sheetName || text_(schema.language,'sheet.failure.response'),
      rowIndex,
      '',
      stored,
      'FORM_UPDATE_ERROR',
      text_(schema.language,'sheet.failure.update')
    ]);
  }
}

function getStudentSheet_() {
  const ss = getAppSpreadsheet_();
  const sheet = ss.getSheetByName(operationSchema_(ss).names.students);
  if (!sheet) {
    throw recoveryError_('ROSTER_FETCH', "生徒一覧シートが見つかりません。");
  }
  return sheet;
}

function getSelectedClassRecords_(snapshot) {
  const schema=!snapshot&&operationSchema_();
  const classSheet = !snapshot&&getAppSpreadsheet_().getSheetByName(schema.names.classes);
  const lastRow = snapshot?snapshot.length:classSheet?.getLastRow()||0;
  if (lastRow < 2) {
    throw recoveryError_('CLASS_FETCH');
  }

  const values = snapshot?snapshot.slice(1):classSheet.getRange(2, 1, lastRow - 1, 3).getDisplayValues();
  const classes = values.map(function(row) {
    return {
      className: String(row[0] || '').trim(),
      courseId: String(row[1] || '').trim(),
      syncFlag: String(row[2] || '').trim()
    };
  }).filter(function(item) {
    return item.courseId && item.syncFlag === '1';
  });

  if (classes.length === 0) {
    throw recoveryError_('CLASS_SELECT', 'クラス一覧で「同期対象(1)」が選択されていません。先に対象クラスへ 1 を入れてください。');
  }

  return classes;
}

function collectFormTargetSheets_(config) {
  const prefixes = Array.isArray(config && config.formSheetNamePrefix) ? config.formSheetNamePrefix : [];
  const formSources = Array.isArray(config && config.formSources) ? config.formSources : [];
  if (formSources.length === 0) {
    throw recoveryError_('SOURCE_CONNECT', '管理画面の「フォームを準備」で回答先スプレッドシートを接続してください。');
  }

  const seen = {};
  const rows = [];

  const read = scoringReadContext_();
  formSources.forEach(function(source) {
    const sourceId = String(source && source.id || '').trim();
    if (!sourceId) return;
    const formSs = scoringBook_(read,sourceId);
    const spreadsheetName = formSs.getName();
    formSs.getSheets().forEach(function(sheet) {
      const sheetName = sheet.getName();
      if (!isReturnSheet_(read,sourceId,sheet,prefixes)) return;

      const key = makeMappingLookupKey_(sourceId, sheetName);
      if (seen[key]) return;
      seen[key] = true;
      rows.push({
        sourceId: sourceId,
        spreadsheetName: spreadsheetName,
        sheetName: sheetName
      });
    });
  });

  if (rows.length === 0) {
    throw recoveryError_('SOURCE_PREFIX', "FORM_SS に対象シートがありません。接頭辞を確認してください。");
  }

  return rows;
}

function getMappingSheet_(ss = getAppSpreadsheet_(),schema=operationSchema_(ss)) {
  return ss.getSheetByName(schema.names.mapping);
}

function readMappingEntries_(strict, operation, snapshot, schema) {
  const sheet = !snapshot&&getMappingSheet_(operation,schema);
  const map = new Map();
  if (snapshot?snapshot.length<2:!sheet||sheet.getLastRow()<2) return map;
  const values = snapshot||sheet.getDataRange().getDisplayValues();
  const headers = values[0].map(String);
  const headerMap = sheetHeaderMap_('mapping',headers);
  ['元SS_ID', '元シート名', 'クラス名', 'courseId', 'メモ'].forEach(function(header) {
    if (!(header in headerMap)) {
      if (!strict) return;
      throw recoveryError_('MAP_HEADERS');
    }
  });
  if (!('元SS_ID' in headerMap) || !('元シート名' in headerMap) || !('クラス名' in headerMap) || !('courseId' in headerMap) || !('メモ' in headerMap)) {
    return map;
  }

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const sourceId = String(row[headerMap['元SS_ID']] || '').trim();
    const sheetName = String(row[headerMap['元シート名']] || '').trim();
    if (!sourceId || !sheetName) continue;

    const key = makeMappingLookupKey_(sourceId, sheetName);
    if (strict && map.has(key)) throw recoveryError_('MAP_DUP', "対応表の割り当てが重複しています。対象タブを1行に整理してください。");
    map.set(key, {
      className: String(row[headerMap['クラス名']] || '').trim(),
      courseId: String(row[headerMap['courseId']] || '').trim(),
      note: String(row[headerMap['メモ']] || '').trim()
    });
  }

  return map;
}

function createMappingSheet() {
  const message = manualOperation_('MAP_CHECK',()=>createMappingSheetUnlocked_(savedDisplayLanguage_()||operationSchema_().language));
  safeAlert_(message);
}

function createMappingSheetUnlocked_(language='ja') {
  const targets = collectFormTargetSheets_(getConfig_());
  const count = updateMappingSheet_(targets.map(function(item) {
    return [item.sourceId, item.spreadsheetName, item.sheetName, '', '', ''];
  }));
  return text_(language,'setting.mappingUpdated',{count});
}

/** フォーム登録と手動更新で共用する。呼び出し元はアプリのロックを保持する。 */
function updateMappingSheet_(additions) {
  const ss = getAppSpreadsheet_(), schema=operationSchema_(ss),existing = ss.getSheetByName(schema.names.mapping);
  if (existing && existing.getLastRow() && !hasMatchingHeaders_(existing, schema.headers.mapping)) {
    throw recoveryError_('MAP_HEADERS');
  }
  const oldCount = existing ? Math.max(0, existing.getLastRow() - 1) : 0;
  const rows = oldCount ? existing.getRange(2, 1, oldCount, 6).getDisplayValues() : [];
  const keys = new Set();
  rows.forEach(function(row) {
    if (!row[0] || !row[2]) return;
    const key = makeMappingLookupKey_(row[0], row[2]);
    if (keys.has(key)) throw recoveryError_('MAP_DUP', '対応表が重複しています。同じ回答シートの行を1行に整理してください。');
    keys.add(key);
  });
  additions.forEach(function(row) {
    const key = makeMappingLookupKey_(row[0], row[2]);
    if (!keys.has(key)) { rows.push(row.slice()); keys.add(key); }
  });

  const classes = getSelectedClassRecords_().map(function(c) { return {className:c.className, courseId:c.courseId}; });
  const byId = new Map();
  classes.forEach(function(c) {
    if (!c.className || byId.has(c.courseId)) throw recoveryError_('CLASS_KEYS', 'クラス一覧の名前の空欄・コースIDの重複を確認してください。');
    byId.set(c.courseId,c);
  });
  // 同期対象から外したクラスも、既存の割り当てがある間は選択肢と式に残す。
  rows.forEach(function(row) {
    const name = String(row[3] || '').trim(), id = String(row[4] || '').trim();
    if (name && id && !byId.has(id)) {
      const c = {className:name,courseId:id}; classes.push(c); byId.set(id,c);
    }
  });
  const counts = new Map(), used = new Set(classes.map(function(c) { return c.className; }));
  classes.forEach(function(c) { counts.set(c.className,(counts.get(c.className)||0)+1); });
  const options = classes.map(function(c) {
    let label = c.className;
    if (counts.get(label) > 1) {
      do { label += '（ID: ' + c.courseId + '）'; } while (used.has(label));
    }
    used.add(label);
    return {className:label,courseId:c.courseId,name:c.className};
  });
  const assignments = rows.map(function(row, i) {
    const name = String(row[3] || '').trim(), id = String(row[4] || '').trim();
    if (!name) return ['', buildCourseIdFormulaForRow_(i+2,options)];
    const candidates = options.filter(function(c) { return c.className===name || c.name===name; });
    // 既存の送信先IDを優先する。改名後に別クラスが旧名を使っても送信先を変えない。
    const match = options.find(function(c) { return c.courseId===id; }) || (candidates.length===1 ? candidates[0] : null);
    if (!match) throw recoveryError_('CLASS_KEYS', '対応表の'+(i+2)+'行目のクラスを特定できません。同名クラスはコースIDを確認してください。');
    return [mappingLiteral_(match.className),buildCourseIdFormulaForRow_(i+2,options)];
  });
  const validation = SpreadsheetApp.newDataValidation().requireValueInList(options.map(function(c) {return c.className;}),true).setAllowInvalid(false).build();
  // 更新対象だけを保存し、途中失敗では数式と入力規則も元へ戻す。
  const oldRange = oldCount ? existing.getRange(2,4,oldCount,2) : null;
  const oldValues = oldRange ? oldRange.getValues() : [], oldFormulas = oldRange ? oldRange.getFormulas() : [];
  const oldRules = oldRange ? oldRange.getDataValidations() : [];
  const restoreValues = oldValues.map(function(row,i) {return row.map(function(v,j) {return oldFormulas[i][j] || mappingLiteral_(v);});});
  let sheet = existing;
  try {
    sheet = ensureSheet_(schema.names.mapping,schema.headers.mapping,ss);
    if (rows.length+1 > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(),rows.length+1-sheet.getMaxRows());
    if (rows.length > oldCount) sheet.getRange(oldCount+2,1,rows.length-oldCount,6).setValues(rows.slice(oldCount).map(function(row) {return row.map(mappingLiteral_);}));
    if (rows.length) {
      sheet.getRange(2,4,rows.length,1).setDataValidation(validation);
      sheet.getRange(2,4,rows.length,2).setValues(assignments);
    }
    sheet.setFrozenRows(1);
    SpreadsheetApp.flush();
  } catch (error) {
    try {
      if (!existing && sheet) ss.deleteSheet(sheet);
      else if (sheet) {
        if (rows.length>oldCount) sheet.getRange(oldCount+2,1,rows.length-oldCount,6).clearContent().clearDataValidations();
        if (oldRange) { oldRange.setDataValidations(oldRules); oldRange.setValues(restoreValues); }
        SpreadsheetApp.flush();
      }
    } catch (rollbackError) { throw recoveryError_('MAP_RESTORE'); }
    throw error;
  }
  return rows.length;
}

function mappingLiteral_(value) {
  return typeof value==='string' && /^[=+\-@]/.test(value) ? "'"+value : value;
}

function appendRows_(sheet, rows) {
  if (!rows || rows.length === 0) return;
  const startRow = sheet.getLastRow() + 1;
  // 回答・氏名・返信本文はデータとして転記し、先頭の「=」を数式にしない。
  sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows.map(function(row) { return row.map(scoringSheetLiteral_); }));
}

function classroomdata() {
  return manualOperation_('CLASS_RESPONSE',classroomdataUnlocked_);
}

function classroomdataUnlocked_() {
  const ss = getAppSpreadsheet_(),schema=operationSchema_(ss);
  const existing = ss.getSheetByName(schema.names.classes);
  recoverRosterSortColumn_(existing);
  const flags = new Map();
  if (existing && existing.getLastRow() > 0) {
    if (!hasMatchingHeaders_(existing, schema.headers.classes)) throw recoveryError_('CLASS_HEADERS', 'クラス一覧の構成が一致しません。見出しを確認してください。');
    existing.getDataRange().getValues().slice(1).forEach(function(row) { flags.set(String(row[1] || '').trim(), row[2]); });
  }
  const courses = [];
  let pageToken = '';
  do {
    const response = Classroom.Courses.list({ teacherId: Session.getActiveUser(), courseStates: 'ACTIVE', pageSize: 100, pageToken: pageToken });
    if (!response || typeof response !== 'object' || (response.courses != null && !Array.isArray(response.courses))) throw recoveryError_('CLASS_RESPONSE', 'クラス一覧の取得結果が不正です。');
    Array.prototype.push.apply(courses, response.courses || []);
    pageToken = response.nextPageToken || '';
  } while (pageToken);
  const courseKeys=new Set();
  courses.forEach(function(course){const id=String(course && course.id || '').trim(),name=String(course && course.name || '').trim();if(!id || !name || courseKeys.has(id))throw recoveryError_('CLASS_RESPONSE', '取得したクラス一覧に空欄または重複があります。既存一覧は保持しています。');courseKeys.add(id);});
  courses.sort(function(a,b){return rosterCompareText_(a.name,b.name)||rosterCompareText_(a.id,b.id);});
  replaceRosterRows_(schema.names.classes, schema.headers.classes, courses.map(function(course) {
    const id = String(course.id);
    return [course.name, id, flags.has(id) ? flags.get(id) : ''];
  }));
  return 'クラス一覧を更新しました（' + courses.length + '件）。同期対象は保持しています。';
}

function replaceRosterRows_(name, headers, rows) {
  const ss = getAppSpreadsheet_();
  const snapshot = snapshotSheetContents_(ss, name);
  let expandedSheet=null,oldMax=0;
  try {
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    oldMax=typeof sheet.getMaxColumns==='function' ? sheet.getMaxColumns() : headers.length;
    if(oldMax<headers.length){sheet.insertColumnsAfter(oldMax,headers.length-oldMax);expandedSheet=sheet;}
    sheet.clearContents();
    sheet.getRange(1, 1, rows.length + 1, headers.length).setValues([headers].concat(rows).map(function(row) { return row.map(scoringSheetLiteral_); }));
    sheet.setFrozenRows(1);
    SpreadsheetApp.flush();
    ensureRosterFilter_(sheet,headers.length);
  } catch (error) {
    try { restoreSheetContents_(ss, snapshot); if(expandedSheet)expandedSheet.deleteColumns(oldMax+1,headers.length-oldMax); SpreadsheetApp.flush(); }
    catch (rollbackError) { throw recoveryError_('ROSTER_RESTORE'); }
    throw error;
  }
}

function studentdataMulti() {
  const message = manualOperation_('ROSTER_CHECK',()=>studentdataMultiUnlocked_(savedDisplayLanguage_()||operationSchema_().language));
  safeAlert_(message);
}

function studentdataMultiUnlocked_(language='ja') {
  const ss = getAppSpreadsheet_(),schema=operationSchema_(ss);
  const classSheet = ss.getSheetByName(schema.names.classes);
  if (!classSheet || classSheet.getLastRow() < 2) return text_(language,'setting.emptyClasses');
  if (!hasMatchingHeaders_(classSheet, schema.headers.classes)) throw recoveryError_('CLASS_HEADERS', 'クラス一覧の構成が一致しません。');
  const selected = classSheet.getRange(2, 1, classSheet.getLastRow() - 1, 3).getValues().filter(function(row) {
    return String(row[1] || '').trim() && String(row[2] || '').trim() === '1';
  });
  if (!selected.length) return text_(language,'setting.noSync');
  const studentSheet = ss.getSheetByName(schema.names.students);
  const layout = studentRosterLayout_(studentSheet), stored = new Map();
  readStudentRosterRecords_(studentSheet).forEach(function(record){stored.set(record.key,record);});
  const rows = [];
  const courseIds = [];
  const fetchedKeys=new Set();
  selected.forEach(function(item) {
    const courseId = String(item[1]).trim();
    if (courseIds.indexOf(courseId) >= 0) return;
    courseIds.push(courseId);
    getStudentListMax(courseId).forEach(function(student) {
      const key = makeStudentLookupKey_(courseId, student.email);
      if(!student.email || !student.studentId || fetchedKeys.has(key))throw recoveryError_('ROSTER_RESPONSE', '取得した生徒一覧に空欄または重複があります。既存名簿は保持しています。');
      fetchedKeys.add(key);
      const previous=stored.get(key);
      rows.push([0, student.email, previous ? previous.number : '', student.name, item[0] || '', courseId, student.studentId,previous && previous.excluded ? '1' : '']);
    });
  });
  // Classroomから一度消えた除外者も記録を保持し、再登録時に除外が外れないようにする。
  stored.forEach(function(s){if(s.excluded && !fetchedKeys.has(s.key))rows.push([0,s.email,s.number,s.name,s.className,s.courseId,s.studentId,'1']);});
  const sortHeaders=sheetHeaderMap_('students',schema.headers.students);
  rows.sort(function(a,b){return rosterCompareRows_(schema.names.students,schema.headers.students,a,b,sortHeaders);});
  rows.forEach(function(row,index){row[0]=index+1;});
  // Classroomの全取得に成功するまでは、見出しも既存の名簿も変更しない。
  const migrated = layout === 'legacy' && migrateStudentAttendanceColumn_(studentSheet);
  try { replaceRosterRows_(schema.names.students, schema.headers.students, rows); }
  catch (error) {
    if (migrated) {
      try { studentSheet.deleteColumn(3); SpreadsheetApp.flush(); }
      catch (rollbackError) { throw recoveryError_('ROSTER_RESTORE'); }
    }
    throw error;
  }
  PropertiesService.getScriptProperties().setProperty('TURRET_ROSTER_SELECTION', JSON.stringify(courseIds.sort()));
  return text_(language,'setting.rosterUpdated',{included:rows.filter(r=>r[7]!=='1').length,excluded:rows.filter(r=>r[7]==='1').length});
}

function getStudentListMax(classId) {
  let pageToken = '';
  const all = [];

  do {
    const response = Classroom.Courses.Students.list(classId, { pageToken: pageToken });
    if (!response || typeof response !== 'object' || (response.students != null && !Array.isArray(response.students))) throw recoveryError_('ROSTER_RESPONSE', '生徒一覧の取得結果が不正です。');
    const list = response.students || [];
    for (let i = 0; i < list.length; i++) {
      const student = list[i];
      all.push({
        email: String(student.profile && student.profile.emailAddress || '').trim(),
        name: String(student.profile && student.profile.name && student.profile.name.fullName || '').trim(),
        studentId: String(student.profile && student.profile.id || '').trim()
      });
    }
    pageToken = response ? response.nextPageToken : '';
  } while (pageToken);

  return all;
}

/** 旧トリガー・手動実行からの入口も、送信データの準備へ統一する。 */
function importFromFormsToEval() { return prepareSendData(); }
function evalToSendSheet() { return prepareSendData(); }

function prepareSendData() { return manualOperation_('PREPARE_CHECK',prepareSendDataUnlocked_); }

/** 未移行データがある間だけ、旧保存列と項目の一対一の対応を保護する。 */
function validateLegacyEvaluationFields_(config,schema=operationSchema_()) {
  const headers = new Set(schema.headers.evaluation);
  config.fields.forEach(function(field) {
    const header = getFieldEvalHeader_(field);
    if (headers.has(header)) throw recoveryError_('LEGACY_EVAL', "旧評価データの項目列が重複しています。移行を完了するか、旧列の対応を確認してください。");
    headers.add(header);
  });
}

/** 旧評価データは移行元として読むだけで、新しいシート・回答行を作らない。 */
function hasPendingLegacyRows_(values,schema=operationSchema_()) {
  const column=(values[0] || []).indexOf(schema.headers.evaluation[5]);
  return values.slice(1).some(function(row) {
    return readStatus_(schema,row[column],'evaluation')!=='prepared' && row.some(function(value){return String(value).trim();});
  });
}

function readLegacyEvaluation_(config) {
  const ss=getAppSpreadsheet_(),schema=operationSchema_(ss);
  const sheet = ss.getSheetByName(schema.names.evaluation);
  assertDeliverySheet_(sheet);
  const values = sheet && sheet.getLastRow() > 1 ? sheet.getDataRange().getDisplayValues() : [];
  const headerMap = deliveryHeaderMap_('evaluation',values[0] || [],schema);
  const pending=hasPendingLegacyRows_(values,schema);
  if (pending) {
    const headers = values[0].map(function(value) { return String(value).trim(); });
    if (new Set(headers).size !== headers.length || headers.some(function(header) { return !header; })) {
      throw recoveryError_('LEGACY_EVAL', '旧評価データの列名が重複または空欄です。移行前に列を確認してください。');
    }
    const required = schema.headers.evaluation.slice();
    validateLegacyEvaluationFields_(config,schema);
    config.fields.forEach(function(field) { required.push(getFieldEvalHeader_(field)); });
    const missing = required.filter(function(header) { return !(header in headerMap.fields); });
    if (missing.length) throw recoveryError_('LEGACY_EVAL', "旧評価データの移行に必要な列がありません。旧設定・列を確認してください。");
  }
  // 移行後も元回答キーを保持し、処理済みの行を再生成しない。
  return { sheet: sheet, values: pending ? values : [], headerMap: headerMap, keys: collectResponseKeys_(values, headerMap) };
}

function preparationMarker_(key,email,language='ja') {
  if(language==='en')return 'turret:unprepared ' + JSON.stringify([key,email.toLowerCase()]);
  return 'turret:準備未完了 ' + JSON.stringify([key,email.toLowerCase()]);
}
// 旧版で保存した試行も回答キーと宛先の両方が一致する場合だけ読む。
function preparationCause_(line,key,email) {
  for(const language of ['ja','en']){
    const marker=preparationMarker_(key,email,language);
    if(line===marker)return '';
    if(line.startsWith(marker+' '))return line.slice(marker.length+1);
  }
  return null;
}

// 「要確認」のうち、送信行を作る前に止まった回答だけ再試行する。利用者のメモは残す。
function canPrepareResponse_(status,sheet,row,column,key,email,note) {
  if (status==='empty'||status==='failed') return true;
  if (status!=='review') return false;
  if(note===undefined)note=sheet.getRange(row,column).getNote?.()||'';
  return note.split('\n').some(line=>preparationCause_(line,key,email)!==null);
}

/** 旧取り込み値を優先し、新しい回答は変換結果をメモリ上だけに保持する。 */
function collectSendPreparationCandidates_(config, cache, guard, sendRecords) {
  const legacy = readLegacyEvaluation_(config), candidates = [], stateUpdates = [], lh = legacy.headerMap;
  legacy.values.slice(1).forEach(function(row, index) {
    if (!row.some(function(value) { return String(value).trim(); }) || String(row[lh['処理状態']] || '').trim()) return;
    const item = { sourceId: String(row[lh['元SS_ID']] || '').trim(), sourceSheet: String(row[lh['元シート名']] || '').trim(),
      sourceRow: Number(row[lh['元行番号']] || 0), email: String(row[lh['メールアドレス']] || '').trim(),
      name: String(row[lh['名前']] || '').trim(), legacyRow: index + 2, fields: {} };
    config.fields.forEach(function(field) { item.fields[field.key] = row[lh.fields[getFieldEvalHeader_(field)]]; });
    candidates.push(item);
  });
  const scoreField = resolveScoreField_(config), read = cache.read || scoringReadContext_(cache.spreadsheets), seen = new Set(legacy.keys);
  const posted = guard && guard.posted || postedResponses_(read.managed);
  if (!scoreField) throw new Error('scoreSourceHeader に対応する項目が見つかりません。');
  config.formSources.forEach(function(source) {
    scoringSheets_(read,source.id).forEach(function(sheet) {
      const name = sheet.getName();
      if (!isReturnSheet_(read,source.id,sheet,config.formSheetNamePrefix)) return;
      const snapshot = sheet.getSheetId && read.snapshots.get(JSON.stringify([source.id,sheet.getSheetId()]));
      const lastRow = snapshot ? snapshot.lastRow : sheet.getLastRow(), lastCol = snapshot ? snapshot.lastCol : sheet.getLastColumn();
      if (lastRow <= 1 || !lastCol) return;
      const values = snapshot ? snapshot.values : sheet.getRange(1,1,lastRow,lastCol).getValues();
      let display,notes;
      const headers = values[0].map(v=>String(v).trim()), h = createHeaderMap_(headers);
      const statusColumn = headers.indexOf(config.formStatusHeader);
      const emailColumn = headers.indexOf(config.emailHeader);
      cache.targets.set(JSON.stringify([source.id,name,config.formStatusHeader]),
        {sheet:sheet,statusColumn:statusColumn+1,emailColumn:emailColumn+1});
      const missing = [config.emailHeader,config.studentNameHeader,config.formStatusHeader].concat(config.fields.map(function(field){return field.sourceHeader;}))
        .filter(function(header){return !(header in h);});
      const duplicate=headers.filter((v,i)=>v&&headers.indexOf(v)!==i&&[config.emailHeader,config.studentNameHeader,config.formStatusHeader,...config.fields.map(f=>f.sourceHeader)].includes(v));
      if(duplicate.length){
        ensureErrorSheet_().appendRow([new Date(),name,'-','','','CONFIG',text_(read.schema.language,'sheet.failure.duplicateHeader')+duplicate.join(', ')]);
        return;
      }
      if (missing.length) ensureErrorSheet_().appendRow([new Date(),name,'-','','','CONFIG',text_(read.schema.language,'sheet.failure.missingHeader')+missing.join(', ')]);
      const mapping=read.mappings && read.mappings.get(makeMappingLookupKey_(source.id,name));
      const canRestore = statusColumn >= 0 && statusColumn === headers.lastIndexOf(config.formStatusHeader)
        && emailColumn >= 0 && emailColumn === headers.lastIndexOf(config.emailHeader);
      values.slice(1).forEach(function(row,index) {
        const sourceRow = index + 2, key = makeResponseKey_(source.id,name,sourceRow), score = row[h[scoreField.sourceHeader]];
        const email = String(row[h[config.emailHeader]] || '').trim();
        const sourceStatus = readStatus_(read.schema,row[h[config.formStatusHeader]],'response');
        if (!email || !canRestore) return;
        const review=guard && guard.bySource.get(key);
        const status=review ? review.returnCode : returnStatus_(sendRecords.get(key),email,sourceStatus,posted.has(key),mapping && mapping.courseId);
        const change=function(value,retry) {
          if (value!==sourceStatus && sourceStatus!=='posted') stateUpdates.push({srcSsId:source.id,srcSheetName:name,srcRow:sourceRow,
            srcState:value,expectedEmail:email,retry:retry,repairRow:value==='posted'&&sendRecords.get(key)?.sendRow});
        };
        if (sendRecords.has(key) || posted.has(key) || sourceStatus==='posted') {
          if(!['unknown','failed'].includes(sourceStatus)||status==='posted')change(status);
          return;
        }
        if (seen.has(key)) return;
        if(sourceStatus==='review'&&!notes)notes=sheet.getRange(2,statusColumn+1,lastRow-1,1).getNotes?.()||[];
        const retry=canPrepareResponse_(sourceStatus,sheet,sourceRow,statusColumn+1,key,email,notes?.[index]?.[0]);
        if (!retry || !scoringMayReturn_(guard,key)) {
          change(retry && review && review.state==='excluded' ? 'empty' : 'review',retry);
          return;
        }
        if (missing.length) return;
        if (String(score == null ? '' : score).trim() === '') {
          if (sourceStatus!=='empty' && retry) change('empty',true);
          return;
        }
        const item = {sourceId:source.id,sourceSheet:name,sourceRow:sourceRow,email:email,name:String(row[h[config.studentNameHeader]] || '').trim(),fields:{},
          retryCell:sourceStatus!=='empty' ? sheet.getRange(sourceRow,statusColumn+1) : null};
        if(!display)display=sheet.getRange(1,1,lastRow,lastCol).getDisplayValues();
        config.fields.forEach(function(field) { item.fields[field.key] = processConfiguredFieldValue_(field,row[h[field.sourceHeader]],display[index+1][h[field.sourceHeader]],config); });
        candidates.push(item); seen.add(key);
      });
    });
  });
  return {legacy:legacy,candidates:candidates,stateUpdates:stateUpdates,posted:posted};
}

// 通常の準備・復旧はタブ単位で照合し、連続する状態セルだけをまとめて更新する。
function writePreparationStatuses_(config,cache,updates) {
  const groups=new Map();
  const single=function(u) {
    if(!updateFormStatus_(config,u.srcSsId,u.srcSheetName,u.srcRow,u.srcState,cache,u.expectedEmail,u.retry))u.repairRow=null;
  };
  updates.forEach(function(u) {
    if (!u.srcSsId || !u.srcSheetName || !u.srcRow) return;
    const target=cache.targets.get(JSON.stringify([u.srcSsId,u.srcSheetName,config.formStatusHeader]));
    if (!target || !target.statusColumn || !target.emailColumn || u.retry || u.legacyRow) { single(u);return; }
    if (!groups.has(target)) groups.set(target,[]);
    groups.get(target).push(u);
  });
  groups.forEach(function(rows,target) {
    if (rows.length===1) { single(rows[0]);return; }
    rows.sort(function(a,b){return a.srcRow-b.srcRow;});
    const first=rows[0].srcRow,count=rows[rows.length-1].srcRow-first+1;
    let emails,states;
    try {
      emails=target.sheet.getRange(first,target.emailColumn,count,1).getValues();
      states=target.sheet.getRange(first,target.statusColumn,count,1).getValues();
    } catch(error) { rows.forEach(single);return; }
    const blocks=[];
    rows.forEach(function(u) {
      const index=u.srcRow-first;
      if (readStatus_(cache.read.schema,states[index][0],'response')==='posted') {u.repairRow=null;return;}
      if (String(emails[index][0]).trim().toLowerCase()!==u.expectedEmail.toLowerCase()) {single(u);return;}
      blocks.push({row:u.srcRow,col:target.statusColumn,values:[writeStatus_(cache.read.schema,u.srcState,'response')],update:u});
    });
    scoringWriteBlocks_(target.sheet,blocks,function(block){single(block.update);});
  });
  const repaired=updates.filter(u=>u.repairRow).map(u=>u.repairRow);
  if(repaired.length)logReturnFix_(repaired,'回答表示を修復','response');
}

function prepareSendDataUnlocked_() {
  const managed=typeof assertNoManagedFormUpdate_==='function' ? assertNoManagedFormUpdate_() : undefined;
  // 準備中の宛先選択と重複判定を同じ名簿・対応表に揃える。送信時は名簿を読み直す。
  const studentSheet = getStudentSheet_();
  const studentValues = studentSheet.getLastRow() > 0 ? studentSheet.getDataRange().getDisplayValues() : [];
  const rosterRecords = readStudentRosterRecords_(studentSheet, studentValues);
  const config = getConfig_();
  validateAppConfig_(config);
  const formStatusCache = createFormStatusCache_();
  formStatusCache.managed=managed;
  const scoringGuard=scoringBuildReturnGuard_(formStatusCache, studentValues);

  const sendSheet = ensureSendSheet_(config);
  const mappingEntries = scoringGuard && scoringGuard.mappings || readMappingEntries_(true);
  if (formStatusCache.read) formStatusCache.read.mappings=mappingEntries;

  if (studentValues.length <= 1) {
    throw recoveryError_('ROSTER_FETCH', '生徒一覧にデータがありません。');
  }

  const studentHeaders = studentValues[0].map(String);
  const studentHeaderMap = sheetHeaderMap_('students',studentHeaders);
  ['メールアドレス', '名前', 'クラス名', 'コースID', 'studentId'].forEach(function(header) {
    if (!(header in studentHeaderMap)) {
      throw recoveryError_('ROSTER_HEADERS', "生徒一覧のヘッダに必要な列がありません。");
    }
  });

  const studentMap = new Map();
  const studentsByEmail = new Map();
  for (const record of rosterRecords) {
    studentMap.set(record.key, record);
    const bucket = studentsByEmail.get(record.email) || [];
    bucket.push(record);
    studentsByEmail.set(record.email, bucket);
  }

  const sendHeaders = sendSheet.getRange(1, 1, 1, sendSheet.getLastColumn()).getDisplayValues()[0].map(String);
  const schema=formStatusCache.read?.schema||operationSchema_();
  const sendHeaderMap = deliveryHeaderMap_('send',sendHeaders,schema);
  const sendRecords = scoringGuard && scoringGuard.records || indexSendRowsByResponse_(sendSheet.getDataRange().getDisplayValues(), sendHeaderMap);
  const input = collectSendPreparationCandidates_(config, formStatusCache, scoringGuard, sendRecords);
  const existingResponses = new Set(sendRecords.keys());

  let nextNo = 1;
  if (sendSheet.getLastRow() > 1 && sendHeaderMap.No != null) {
    const lastNo = Number(sendSheet.getRange(sendSheet.getLastRow(), sendHeaderMap.No + 1).getValue() || 0);
    if (!isNaN(lastNo) && lastNo > 0) nextNo = lastNo + 1;
  }

  const sendRows = [];
  const stateUpdates = input.stateUpdates;
  const errorSheet = ensureErrorSheet_();

  for (const item of input.candidates) {
    const srcSsId = item.sourceId, srcSheetName = item.sourceSheet, srcRow = item.sourceRow;
    const email = item.email, sourceName = item.name;
    const responseKey = makeResponseKey_(srcSsId, srcSheetName, srcRow);
    if (!responseKey) {
      throw recoveryError_('LEGACY_SOURCE', '旧評価データの元回答情報が不正です。行 ' + item.legacyRow + ' の元SS_ID・元シート名・元行番号を確認してください。');
    }
    if (!scoringMayReturn_(scoringGuard,responseKey)) continue;
    if (existingResponses.has(responseKey) || input.posted.has(responseKey)) {
      // 既存の送信行は保持し、元フォームの最終状態（済など）を巻き戻さない。
      stateUpdates.push({ legacyRow: item.legacyRow, state: 'prepared' });
      continue;
    }

    const fail = function(type,reason,cause='roster') {
      if (!item.retryCell || readStatus_(schema,item.retryCell.getValue(),'response')!=='review')
        errorSheet.appendRow([new Date(),item.legacyRow ? schema.names.evaluation : srcSheetName,item.legacyRow || srcRow,email,'',type,reason]);
      stateUpdates.push({legacyRow:item.legacyRow,state:'failed',srcState:'review',srcSsId:srcSsId,srcSheetName:srcSheetName,srcRow:srcRow,expectedEmail:email,retry:!item.legacyRow&&cause});
    };
    if (!email) { fail('CONFIG',text_(schema.language,'sheet.failure.empty'));continue; }
    const mapping = mappingEntries.get(makeMappingLookupKey_(srcSsId,srcSheetName));
    const review=scoringGuard && scoringGuard.bySource.get(responseKey);
    const courseId = mapping && mapping.courseId || review && review.target.courseId;
    const candidates = studentsByEmail.get(email.toLowerCase()) || [];
    const student = courseId ? studentMap.get(makeStudentLookupKey_(courseId,email)) : candidates[0];
    if (!courseId && candidates.length>1) { fail('CONFIG',text_(schema.language,'sheet.failure.mapping'),'mapping');continue; }
    if (!student) {
      if (courseId) fail('CONFIG',text_(schema.language,'sheet.failure.mismatch')+srcSheetName+' / '+courseId);
      else fail('FATAL',text_(schema.language,'sheet.failure.missing'));
      continue;
    }
    if (student.excluded) { fail('ROSTER_EXCLUDED',text_(schema.language,'sheet.failure.excluded'));continue; }
    if (!student.studentId) { fail('FATAL',text_(schema.language,'sheet.failure.id'));continue; }

    const rowNo = nextNo++;
    const context = {
      student_name: student.name || sourceName,
      class_name: student.className,
      course_id: student.courseId,
      row_no: String(rowNo)
    };

    config.fields.forEach(function(field) {
      context[field.key] = String(item.fields[field.key] == null ? '' : item.fields[field.key]).trim();
    });

    const replyBody = renderTemplateWithSections_(config.messageTemplate, context, config, schema);
    if (!replyBody) { fail('CONFIG',text_(schema.language,'sheet.failure.blank'),'body');continue; }
    if (item.retryCell) {
      // 送信行を確定する前に再試行の印を外す。送信行消失を準備失敗と誤認しない。
      if (item.retryCell.getNote) {
        const note=item.retryCell.getNote();
        item.retryCell.setNote(note.split('\n').filter(function(line){return preparationCause_(line,responseKey,email)===null;}).join('\n'));
      }
      item.retryCell.setValue(schema.status.review);
    }

    const sendRow = new Array(sendHeaders.length).fill('');
    sendRow[sendHeaderMap['元SS_ID']] = srcSsId;
    sendRow[sendHeaderMap['元シート名']] = srcSheetName;
    sendRow[sendHeaderMap['元行番号']] = srcRow;
    sendRow[sendHeaderMap['No']] = rowNo;
    sendRow[sendHeaderMap['メールアドレス']] = email;
    sendRow[sendHeaderMap['名前']] = student.name || sourceName;
    sendRow[sendHeaderMap['クラス名']] = student.className;
    sendRow[sendHeaderMap['コースID']] = student.courseId;
    sendRow[sendHeaderMap['studentId']] = student.studentId;
    sendRow[sendHeaderMap['送信状態']] = '';
    sendRow[sendHeaderMap.fields[config.replyBodyHeader]] = replyBody;

    config.fields.forEach(function(field) {
      const sendHeader = String(field.sourceHeader || '').trim();
      if (sendHeader && sendHeaderMap.fields[sendHeader] != null) {
        sendRow[sendHeaderMap.fields[sendHeader]] = context[field.key];
      }
    });

    sendRows.push(sendRow);
    existingResponses.add(responseKey);
    stateUpdates.push({ legacyRow: item.legacyRow, state: 'prepared', srcState: 'waiting', expectedEmail: email, srcSsId: srcSsId, srcSheetName: srcSheetName, srcRow: srcRow });
  }

  appendRows_(sendSheet, sendRows);
  if (sendRows.length > 0) SpreadsheetApp.flush();

  stateUpdates.forEach(function(update) {
    if (update.legacyRow) input.legacy.sheet.getRange(update.legacyRow, input.legacy.headerMap['処理状態'] + 1).setValue(writeStatus_(schema,update.state,'evaluation'));
  });
  writePreparationStatuses_(config,formStatusCache,stateUpdates);
}

// 投稿の固定部分は運用ブックに従い、先生の本文や差し込み済みの氏名を再解釈しない。
function individualPostText_(language,name,body){
  return text_(language,'sheet.greeting',{name})+'\n\n'+body;
}

function postAnnouncementIndividual_(courseId, studentId, name, text, budget, canRetry, language='ja') {
  const data = {
    courseId: String(courseId),
    text: individualPostText_(language,name,text),
    assigneeMode: 'INDIVIDUAL_STUDENTS',
    individualStudentsOptions: { studentIds: [String(studentId)] },
    state: 'PUBLISHED'
  };

  const maxRetry = 3;
  for (let t = 0; t < maxRetry; t++) {
    try {
      return Classroom.Courses.Announcements.create(data, String(courseId));
    } catch (e) {
      // 明示的にレート制限で拒否された場合だけ再試行する。内部エラーやタイムアウトは、
      // Classroom が投稿を受け付けた後に起きた可能性がある。
      if (t < maxRetry - 1 && isClassroomRateLimitError_(e)) {
        const delay=500*(t+1);
        if(budget&&Date.now()+delay>=budget.deadline)throw e;
        Utilities.sleep(delay);
        if(canRetry&&(!canRetry()||Date.now()>=budget.deadline))throw e;
        continue;
      }
      throw e;
    }
  }
}

// 文中の受付番号などは採用せず、矛盾や通信断は結果不明として扱う。
function classroomRejection_(error) {
  const message=[String(error),error?.message,error?.status,error?.details?.message,error?.details?.status].join(' ');
  if(/timeout|timed out|deadline.exceeded|connection|response lost|internal error|unavailable/i.test(message))return '';
  const codes=new Set([error?.code,error?.details?.code,error?.response?.status].filter(v=>v!=null).map(Number));
  for(const match of message.matchAll(/\bHTTP(?:\/\d(?:\.\d)?)?\s*[: ]\s*(\d{3})\b/gi))codes.add(Number(match[1]));
  if(/\b(?:RESOURCE_EXHAUSTED|rateLimitExceeded|userRateLimitExceeded)\b/.test(message))codes.add(429);
  for(const [label,code] of Object.entries({INVALID_ARGUMENT:400,UNAUTHENTICATED:401,PERMISSION_DENIED:403,NOT_FOUND:404}))
    if(message.includes(label))codes.add(code);
  if(codes.size!==1)return '';
  return codes.has(429)?'limit':[400,401,403,404].some(code=>codes.has(code))?'rejected':'';
}
function isClassroomRateLimitError_(error) {return classroomRejection_(error)==='limit';}
function isClassroomRejectedError_(error) {return classroomRejection_(error)==='rejected';}

function sendMessages() {
  const message=manualOperation_('RETURN_CHECK',()=>{
    const budget={deadline:Date.now()+270000},summary=sendMessagesUnlocked_(null,false,budget);
    const language=savedDisplayLanguage_()||operationSchema_().language;
    if(budget.rateLimited&&budget.remaining>0)return text_(language,'setting.rateLimit',{remaining:budget.remaining,limited:1,pending:budget.remaining-1});
    return language==='en'?deliverySummary_(budget):summary;
  });
  safeAlert_(message);
}

// 診断では同一タブを一度だけ読み、旧形式も送信と同じ列を確認する。
function legacyReturnConflict_(cache,config,id,name,row,email){
  const target=cache.targets.get(JSON.stringify([id,name,config.formStatusHeader]));
  if(!target?.statusColumn||!target.emailColumn)return true;
  if(!target.values)target.values=cache.read.boundedRead(target.sheet).raw;
  const headers=target.values[0].map(v=>String(v).trim()),source=target.values[row-1];
  return !source||[config.emailHeader,config.formStatusHeader].some(h=>headers.indexOf(h)!==headers.lastIndexOf(h))||
    String(source[target.emailColumn-1]).trim().toLowerCase()!==email.toLowerCase()||!canDeliverStatus_(cache.read.schema,source[target.statusColumn-1]);
}

// 投稿前と確定前で同じ回答、同じ送信行、同じ割当を照合する。
function canDeliverStatus_(schema,value){
  return ['empty','waiting','notPosted','review','prepared'].includes(readStatus_(schema,value,'response'));
}
function readCurrentReturn_(expected,phase){
  const {cache,config,sendSheet,headers,row,index,column,id,name,number,email,courseId,review}=expected;
  const changed=(reason,sendChanged=false)=>({ok:false,reason,sendChanged});
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const current=row.slice();
  if(phase==='attempt')current[column]=cache.read.schema.status.unconfirmed;
  // 対応表の照会を先に済ませ、書き戻す元回答の行は最後に読む。
  const read=cache.read,lookup=makeMappingLookupKey_(id,name);
  const assigned=phase==='send'?undefined:readMappingEntries_(true,read.operation,null,read.schema).get(lookup)?.courseId;
  if(!same(headers,sendSheet.getRange(1,1,1,headers.length).getDisplayValues()[0])||
     !same(current,sendSheet.getRange(index,1,1,headers.length).getDisplayValues()[0]))return changed('送信行が変更されました。',true);
  const note=expected.withEvidence?sendSheet.getRange(index,column+1).getNote():'';
  if(expected.withEvidence&&!same(returnEvidence_(note),expected.trial))
    return changed('投稿の試行が変わりました。',true);
  if(phase==='send')return {ok:true,note};
  if(assigned!==read.mappings.get(lookup)?.courseId||assigned&&assigned!==courseId||review?.courseId&&review.courseId!==courseId)
    return changed('クラスの対応が変更されました。');
  const book=scoringBook_(read,id),sheet=book.getSheetByName(name);
  if(!sheet||sheet.getName()!==name||number>sheet.getLastRow())return changed('元回答タブ・行を確認してください。');
  const key=JSON.stringify([id,name,config.formStatusHeader]);
  const target=cache.targets.get(key);
  const snapshot=review?read.snapshots.get(review.target.key):target;
  if(!snapshot||snapshot.sheet.getSheetId?.()!==sheet.getSheetId?.())return changed('元回答タブが変更されました。');
  const width=sheet.getLastColumn();
  if(!width)return changed('元回答の見出しを確認してください。');
  const labels=sheet.getRange(1,1,1,width).getValues()[0].map(v=>String(v).trim());
  const source=sheet.getRange(number,1,1,width).getValues()[0];
  const status=labels.indexOf(config.formStatusHeader),address=labels.indexOf(config.emailHeader);
  if([status,address].some(i=>i<0||labels.lastIndexOf(labels[i])!==i)||
    !same(labels,snapshot.values[0].map(v=>String(v).trim()))||!same(source,snapshot.values[number-1])||
    String(source[address]).trim().toLowerCase()!==email.toLowerCase()||
    (phase!=='repair'&&!canDeliverStatus_(read.schema,source[status])))return changed('元回答または状態・メール列を確認してください。');
  cache.targets.set(key,{...target,sheet,statusColumn:status+1,emailColumn:address+1});
  // 以後も同じタブ・見出し・全列を初回の値と比較するので、同一行の識別子は一度だけ計算する。
  if(expected.withEvidence&&!expected.identityChecked){
    const identity=scoringDigest_([sheet.getSheetId?.(),labels,source.map((v,i)=>i===status?null:v)]);
    if(expected.identity&&expected.identity!==identity)return changed('元回答が投稿時から変わりました。');
    expected.identity=identity;
    expected.identityChecked=true;
  }
  return {ok:true,note,returned:readStatus_(read.schema,source[status],'response')==='posted'};
}

// 投稿結果が確定しない行だけに照合情報を残す。本文や生徒向けの投稿には識別子を付けない。
const RETURN_NOTE_PREFIX_={ja:'Turret返却確認 ',en:'Turret:feedback '};
function returnNotePrefix_(line){return Object.values(RETURN_NOTE_PREFIX_).find(prefix=>line.startsWith(prefix));}
function returnNote_(cell,data,existing=cell.getNote(),language='ja'){
  const lines=existing?existing.split('\n').filter(s=>!returnNotePrefix_(s)):[];
  if(data)lines.push(RETURN_NOTE_PREFIX_[language]+JSON.stringify(data));
  cell.setNote(lines.join('\n'));
}
function returnEvidence_(text){
  const line=text.split('\n').find(returnNotePrefix_);
  if(!line)return null;
  try{return JSON.parse(line.slice(returnNotePrefix_(line).length));}catch(error){return {invalid:true};}
}
function returnContent_(row,h,config){
  return scoringDigest_(['元SS_ID','元シート名','元行番号','メールアドレス','名前','コースID','studentId'].map(k=>row[h[k]]).concat(row[(h.fields||h)[config.replyBodyHeader]]));
}
function returnHistoryKey_(){return 'TURRET_RECOVERY_'+getAppSpreadsheet_().getId();}
function returnHistory_(){
  try{return JSON.parse(PropertiesService.getScriptProperties().getProperty(returnHistoryKey_())||'[]');}
  catch(error){return [];}
}
function logReturnFix_(row,action,code){
  try{
    const history=returnHistory_(),at=new Date().toISOString();
    for(const n of [row].flat().slice(-25))history.unshift({row:n,action,at,code});
    PropertiesService.getScriptProperties().setProperty(returnHistoryKey_(),JSON.stringify(history.slice(0,25)));
  }catch(error){Logger.log('返却の復旧履歴を保存できませんでした。');}
}

// 送信表をクリアした時点のエラー末尾を記録する。表の作り直しや境界の改変時は旧ログも照合する。
function sendBoundaryKey_(ss){return 'TURRET_SEND_CLEAR_'+ss.getId();}
function sendBoundary_(sheet,row){
  return scoringDigest_([sheet.getSheetId(),sheet.getRange(row,1,1,7).getValues()[0]]);
}
// 旧版は送信エラーにだけ投稿IDが残る場合がある。最新の同じ送信行・宛先の記録だけを参照する。
function previousSendErrors_(){
  const ss=getAppSpreadsheet_(),sheet=ss.getSheetByName(operationSchema_(ss).names.errors),errors=new Map();
  const last=sheet?.getLastRow();
  if(!last||last<2)return errors;
  const [n,signature]=(PropertiesService.getScriptProperties().getProperty(sendBoundaryKey_(ss))||'').split(':');
  const row=Number(n);
  const start=Number.isSafeInteger(row)&&row>=2&&row<=last&&signature===sendBoundary_(sheet,row)?row+1:2;
  if(start<=last)sheet.getRange(start,1,last-start+1,6).getDisplayValues().forEach(row=>{
    if([SEND_SHEET_NAME,sheetSchema_('en').names.send].includes(row[1]))errors.set(Number(row[2]),row);
  });
  return errors;
}
function returnIssues_(sheet,values,managed,config,records,schema=operationSchema_()){
  const issues=new Map(),posts=new Map(),owners=new Map(),conflicts=new Set();
  if(values.length<2)return issues;
  const h=deliveryHeaderMap_('send',values[0],schema);
  if(h['送信状態']==null)throw recoveryError_('RETURN_HEADER', '送信シートに「送信状態」列が必要です。');
  records=records||indexSendRowsByResponse_(values,h);
  for(const post of managed){
    if(post.kind!=='announcement'||!post.postId||!post.sourceKey)continue;
    const id=JSON.stringify([post.courseId,post.postId]),other=owners.get(id);
    if(posts.has(post.sourceKey)||other){
      conflicts.add(post.sourceKey);
      if(other)conflicts.add(other);
    }
    posts.set(post.sourceKey,post);owners.set(id,post.sourceKey);
  }
  // 手作業で状態だけ「未」に戻しても、結果不明の行や保存済みの投稿IDを見落とさない。
  const column=h['送信状態'];
  const notes=values.some((row,i)=>i&&readStatus_(schema,row[column],'send')!=='posted') ?
    sheet.getRange(2,column+1,values.length-1,1).getNotes() : [];
  let old;
  for(let i=1;i<values.length;i++){
    const row=values[i],index=i+1,get=k=>String(row[h[k]]||'').trim();
    const key=makeResponseKey_(get('元SS_ID'),get('元シート名'),get('元行番号'));
    const status=readStatus_(schema,row[column],'send'),post=posts.get(key),courseId=get('コースID'),email=get('メールアドレス');
    let conflict=conflicts.has(key)||!!(post&&String(post.courseId)!==courseId);
    if(!conflict&&status==='posted')continue;
    const note=returnEvidence_(notes[i-1]?.[0]||'');
    if(post&&note&&(post.attempt&&note.attempt!==post.attempt||post.identity&&note.identity!==post.identity))conflict=true;
    if(note&&(note.reason==='MISMATCH'||note.invalid||note.fingerprint!==returnContent_(row,h,config)))conflict=true;
    let id=post?.postId||note?.postId||'',reason=note?.reason||'';
    if(!note&&!post&&['empty','notPosted','unconfirmed'].includes(status)){
      if(!old)old=previousSendErrors_();
      const log=old.get(index);
      if(log&&log[3].trim().toLowerCase()===email.toLowerCase()&&readStatus_(schema,log[4],'send')==='unconfirmed'){
        reason=log[5];
        // 行番号とメールだけでは元回答や試行を特定できない。旧ログのIDを確定には使わない。
      }
      if(!conflict&&status!=='unconfirmed'&&!['SEND_RECORD_ERROR','SEND_RESULT_UNKNOWN'].includes(reason))continue;
    }
    if(id){
      const identity=JSON.stringify([courseId,id]),other=owners.get(identity);
      if(other&&other!==key){conflicts.add(other);conflict=true;}
      if(note?.postId&&post&&note.postId!==post.postId)conflict=true;
      owners.set(identity,key);
    }
    const body=String(row[h.fields[config.replyBodyHeader]]||'').trim();
    const invalid=!key||!courseId||!email||!get('studentId')||!body||!records.get(key);
    let kind=conflict?'conflict':invalid||status==='unknown'?'blocked':id?'verify':status==='error'?'error':
      reason==='SEND_RECORD_ERROR'?'record':reason&&reason!=='SEND_RESULT_UNKNOWN'?'blocked':'unknown';
    const revision=scoringDigest_([index,values[0],row,note,id,kind]);
    const sourceSheet=get('元シート名'),sourceRow=get('元行番号');
    issues.set(index,{row:index,key,revision,kind,trial:note,postId:id,reason,courseId,email,studentId:get('studentId'),
      name:get('名前'),className:get('クラス名')||get('元シート名'),sourceSheet,sourceRow,source:sourceSheet+' ／ '+text_('ja','setting.rowSuffix',{row:sourceRow}),
      identity:note?.identity||post?.identity,at:note?.at||'',body});
  }
  for(const item of issues.values())if(conflicts.has(item.key))item.kind='conflict';
  return issues;
}
function returnSnapshot_(config,managed,ss,grids){
  const schema=operationSchema_(ss),sheet=ss.getSheetByName(schema.names.send);
  const values=grids?.send||(sheet&&sheet.getLastRow()>1?sheet.getDataRange().getDisplayValues():[]);
  const records=values.length?indexSendRowsByResponse_(values,deliveryHeaderMap_('send',values[0],schema)):new Map();
  const issues=returnIssues_(sheet,values,managed,config,records,schema);
  const countsByCause=new Map();
  const overview=returnOverview_(config,managed,records,issues,countsByCause,grids);
  return {overview,issues,countsByCause,language:schema.language};
}
function returnDashboard_(config,managed,ss,grids){
  const {overview,issues,language}=returnSnapshot_(config,managed,ss,grids);
  const items=Array.from(issues.values(),({key,studentId,identity,trial,...item})=>({...item,postText:individualPostText_(language,item.name,item.body)}));
  return {overview,recovery:{items,history:returnHistory_()}};
}
// キュー全体を送る経路とは分離し、現在の行が画面を開いた時と一致したときだけ処理する。
function recoverReturn(request,displayLanguage){
  assertWebOperator_();
  if(!request||!['sent','resend','check'].includes(request.action)||
    (request.action!=='check'&&(!Number.isInteger(request.row)||request.row<2||!request.revision)))throw recoveryError_('RETURN_RESELECT', '確認対象を選び直してください。');
  return withAppLock_(()=>{
    const budget={deadline:Date.now()+270000};
    const result=sendMessagesUnlocked_(request,false,budget),language=adminLanguage_(displayLanguage);
    if(budget.rateLimited&&budget.remaining>0)result.message=text_(language,'setting.rateLimit',{remaining:budget.remaining,limited:1,pending:budget.remaining-1});
    else if(language==='en'){
      if(budget.remaining)result.message=deliverySummary_(budget);
      else if(request.action==='check')result.message=text_('en','setting.repairSummary',{fixed:budget.completed||0,review:budget.reviewCount||0});
      else if(request.action==='sent'&&result.status==='success')result.message=text_('en','setting.marked');
      else result.message=result.status==='success'?text_('en','setting.postedOne'):text_('en','setting.checkAgain');
    }
    return result;
  });
}
function notificationLanguage_(bookLanguage){
  const saved=savedDisplayLanguage_();
  if(saved)return saved;
  if(bookLanguage==='ja'||bookLanguage==='en')return bookLanguage;
  try{return operationSchema_().language;}catch(error){return 'ja';}
}

function notificationTime_(language){
  // メールの基準時刻は実行環境のタイムゾーンに依存させない。
  const time=new Date(Date.now()+9*3600000).toISOString().slice(0,16).replace('T',' ');
  return text_(language,'notification.asOf',{time});
}

function alertReturnOwner_(code,bookLanguage){
  try{
    const properties=PropertiesService.getUserProperties(),key='TURRET_RETURN_ALERT_'+code;
    const now=Date.now();
    if(now-Number(properties.getProperty(key)||0)<86400000)return;
    const to=Session.getEffectiveUser().getEmail();
    if(!to)return;
    const language=notificationLanguage_(bookLanguage);
    const messageKey=code==='CONFLICT'?'notification.CONFLICT':code==='MISMATCH'?'notification.MISMATCH':'notification.failed';
    const body=[text_(language,messageKey),text_(language,'notification.ownerNext'),notificationTime_(language)];
    GmailApp.sendEmail(to,text_(language,'notification.alertSubject'),body.join('\n'));
    properties.setProperty(key,String(now));
  }catch(error){Logger.log('運用者への障害通知に失敗しました。');}
}
function confirmedAnnouncement_(issue){
  let p;
  try{p=Classroom.Courses.Announcements.get(issue.courseId,issue.postId);}
  catch(error){return {status:'pending'};}
  const ids=p?.individualStudentsOptions?.studentIds;
  if(String(p?.courseId)!==issue.courseId||String(p?.id)!==issue.postId||p.state!=='PUBLISHED'||
    p.assigneeMode!=='INDIVIDUAL_STUDENTS'||ids?.length!==1||String(ids[0])!==issue.studentId)return {status:'mismatch'};
  return {status:'matched',post:p};
}

function deliverySummary_(budget){
  return text_('en','setting.deliverySummary',{posted:budget.sentCount||0,errors:budget.errorCount||0,review:budget.reviewCount||0,remaining:budget.remaining||0});
}
function remainingDeliveryText_({remaining,rateLimited}){
  return rateLimited?'再処理対象 '+remaining+'件（利用制限で未投稿 1件、未着手 '+(remaining-1)+'件）。':'未着手 '+remaining+'件。';
}

function sendMessagesUnlocked_(request, scheduled=false, budget={deadline:Date.now()+270000}) {
  Object.assign(budget,{completed:0,pending:0,remaining:0});
  const single=request&&request.action!=='check';
  const managed=typeof assertNoManagedFormUpdate_==='function' ? assertNoManagedFormUpdate_() : undefined;
  const config = getConfig_();
  validateAppConfig_(config);
  const formStatusCache = createFormStatusCache_();
  let scoringGuard;
  const sendSheet = ensureSendSheet_(config);
  const lastRow = sendSheet.getLastRow();
  const lastCol = sendSheet.getLastColumn();
  if (lastRow <= 1) {
    if(single)throw new Error('送信シートが変更されました。情報を更新してください。');
    if(request)return {status:'success',message:'照合する送信行はありません。'};
    return '送信シートにデータがありません。';
  }

  const values = sendSheet.getRange(1, 1, lastRow, lastCol).getDisplayValues();
  const headers = values[0].map(String);
  const schema=operationSchema_(),headerMap=deliveryHeaderMap_('send',headers,schema);
  const requiredHeaders=schema.headers.send.concat(config.replyBodyHeader);

  requiredHeaders.forEach(function(header) {
    if (!(header in headerMap.fields)) {
      throw recoveryError_('RETURN_HEADER', "送信シートのヘッダに必要な列がありません。");
    }
  });

  const errorSheet = ensureErrorSheet_();
  let sentCount = 0;
  let errorCount = 0;
  let reviewCount = 0;
  const postRegistry = typeof getManagedRecords_ === 'function' ? {records:managed || getManagedRecords_(),sheet:null,flushWithSendStatus:true} : null;
  const records = indexSendRowsByResponse_(values,headerMap);
  const issues=postRegistry?returnIssues_(sendSheet,values,postRegistry.records,config,records,schema):new Map();
  const target=single&&issues.get(request.row);
  if(single&&(!target||target.revision!==request.revision||
    !(target.kind==='unknown'||['record','verify'].includes(target.kind)&&request.action==='sent'))){
    throw recoveryError_('RETURN_RESELECT', '確認対象が変更されました。情報を更新してください。');
  }
  if(scheduled&&Array.from(issues.values()).some(x=>x.kind==='conflict')){
    alertReturnOwner_('CONFLICT',schema.language);
  }
  let repaired=0;
  const mappings = readMappingEntries_(true);
  formStatusCache.read = scoringReadContext_(formStatusCache.spreadsheets,postRegistry && postRegistry.records);
  formStatusCache.read.mappings = mappings;
  formStatusCache.read.sendRecords = records;
  if(postRegistry)postRegistry.operation=formStatusCache.read.operation;
  // 未着手分を行番号だけで再開しない。元回答と送信内容・試行の組が変われば保留する。
  const todo=new Set();
  values.forEach((row,i)=>{
    if(!i||single&&request.row!==i+1||!row.some(v=>String(v).trim()))return;
    const issue=issues.get(i+1);
    if(single||issue?.kind==='verify'||!issue&&request?.action!=='check'&&['empty','notPosted'].includes(readStatus_(schema,row[headerMap['送信状態']],'send')))todo.add(i);
  });
  const fingerprint=()=>scoringDigest_([...todo].sort((a,b)=>a-b).map(i=>{
    const row=values[i],id=row[headerMap['元SS_ID']],name=row[headerMap['元シート名']],n=Number(row[headerMap['元行番号']]);
    const review=scoringGuard?.bySource.get(makeResponseKey_(id,name,n));
    const tab=review?formStatusCache.read.snapshots.get(review.target.key):formStatusCache.targets.get(JSON.stringify([id,name,config.formStatusHeader]));
    return [row,issues.get(i+1)?.revision,tab?.sheet.getSheetId?.(),tab?.values[n-1]];
  }));
  let roster,rosterValues,initialRoster;
  if(todo.size){
    roster=getStudentSheet_();
    rosterValues=roster.getDataRange().getDisplayValues();
    initialRoster=new Map(readStudentRosterRecords_(roster,rosterValues).map(s=>[s.key,s]));
    scoringGuard=scoringBuildReturnGuard_(formStatusCache,rosterValues);
    if(!scoringGuard)for(const tab of formStatusCache.targets.values())tab.values=tab.sheet.getDataRange().getValues();
  }
  if(budget.expected&&budget.expected!==fingerprint()){
    budget.reasonCode='runChanged';budget.reason=text_('ja','setting.runChanged');
    budget.remaining=todo.size;
    return budget.reason;
  }

  for (let r = 1; r < values.length; r++) {
    if(single&&r+1!==request.row)continue;
    const issue=issues.get(r+1);
    if(!single&&issue&&issue.kind!=='verify'){
      if(issue.kind!=='error')reviewCount++;
      continue;
    }
    if(request?.action==='check'&&issue?.kind!=='verify')continue;
    const row = values[r];
    const status = readStatus_(schema,row[headerMap['送信状態']],'send');
    if (row.every(function(value) { return String(value == null ? '' : value).trim() === ''; })) continue;
    if(!single&&!['empty','notPosted','unconfirmed'].includes(status)&&issue?.kind!=='verify')continue;

    const srcSsId = String(row[headerMap['元SS_ID']] || '').trim();
    const srcSheetName = String(row[headerMap['元シート名']] || '').trim();
    const srcRow = Number(row[headerMap['元行番号']] || 0);
    const email = String(row[headerMap['メールアドレス']] || '').trim();
    const name = String(row[headerMap['名前']] || '').trim();
    const courseId = String(row[headerMap['コースID']] || '').trim();
    const studentId = String(row[headerMap['studentId']] || '').trim();
    const body = String(row[headerMap.fields[config.replyBodyHeader]] || '').trim();
    const responseKey = makeResponseKey_(srcSsId, srcSheetName, srcRow);
    const statusCell = sendSheet.getRange(r + 1, headerMap['送信状態'] + 1);

    if(Date.now()>=budget.deadline)break;
    todo.delete(r);
    const review=scoringGuard && scoringGuard.bySource.get(responseKey);
    const mapping=mappings.get(makeMappingLookupKey_(srcSsId,srcSheetName));
    const expected={cache:formStatusCache,config,sendSheet,headers,row,index:r+1,column:headerMap['送信状態'],
      id:srcSsId,name:srcSheetName,number:srcRow,email,courseId,review,withEvidence:!!postRegistry,
      identity:issue?.identity,trial:issue?.trial||null};
    const matches=phase=>readCurrentReturn_(expected,phase).ok;
    // 元回答・宛先・状態を一緒に再取得した直後に限り、同じセルの再読を省く。
    const finishSource=phase=>{
      const current=readCurrentReturn_(expected,phase);
      return current.ok&&(current.returned||updateFormStatus_(config,srcSsId,srcSheetName,srcRow,'posted',formStatusCache));
    };
    if(issue?.kind==='verify'){
      if(!matches('send')){reviewCount++;continue;}
      const {status:match,post}=confirmedAnnouncement_(issue);
      if(match==='mismatch'){
        const current=readCurrentReturn_(expected,'send');
        if(current.ok)returnNote_(statusCell,{...expected.trial,postId:issue.postId,
          reason:'MISMATCH',fingerprint:returnContent_(row,headerMap,config)},current.note,schema.language);
        if(scheduled)alertReturnOwner_('MISMATCH',schema.language);
        if(single)throw new Error('投稿先との矛盾があるため、記録を変更できません。');
        reviewCount++;continue;
      }
      // 一時障害時の手動確認は従来どおり記録の修正だけを許可する。
      if(!single&&match==='pending'){reviewCount++;continue;}
      if(!single){
      if(postRegistry&&!postRegistry.records.some(p=>p.kind==='announcement'&&p.sourceKey===responseKey)){
        recordManagedAnnouncement_(post,{courseId,name,language:schema.language,sourceKey:responseKey},postRegistry);
      }
      if(!finishSource('repair')){
        reviewCount++;continue;
      }
      if(!matches('send')){reviewCount++;continue;}
      statusCell.setValue(schema.status.posted);
      SpreadsheetApp.flush();
      logReturnFix_(r+1,'自動修復','repair');repaired++;continue;
      }
    }
    if(!single&&status==='unconfirmed'){reviewCount++;continue;}
    const missingFields = [];
    if (!responseKey) missingFields.push(text_(schema.language,'sheet.failure.origin'));
    if (!email) missingFields.push(headers[headerMap['メールアドレス']]);
    if (!name) missingFields.push(headers[headerMap['名前']]);
    if (!courseId) missingFields.push(headers[headerMap['コースID']]);
    if (!studentId) missingFields.push('studentId');
    if (!body) missingFields.push(config.replyBodyHeader);
    if (missingFields.length > 0) {
      if(!matches('send')){reviewCount++;continue;}
      statusCell.setValue(schema.status.error);
      errorSheet.appendRow([
        new Date(),
        schema.names.send,
        r + 1,
        email,
        schema.status.error,
        'CONFIG',
        text_(schema.language,'sheet.failure.required') + missingFields.join(', ')
      ]);
      if (responseKey) {
        updateFormStatus_(config, srcSsId, srcSheetName, srcRow, 'review', formStatusCache, email);
      }
      errorCount++;
      continue;
    }

    if (records.get(responseKey)===null) {
      if(!matches('send')){reviewCount++;continue;}
      statusCell.setValue(schema.status.unconfirmed);
      updateFormStatus_(config,srcSsId,srcSheetName,srcRow,'review',formStatusCache,email);
      errorSheet.appendRow([new Date(), schema.names.send, r + 1, email,
        schema.status.unconfirmed, 'DUPLICATE_SOURCE',
        text_(schema.language,'sheet.failure.duplicate')]);
      reviewCount++;
      continue;
    }

    if(single){
      const legacy=formStatusCache.targets.get(JSON.stringify([srcSsId,srcSheetName,config.formStatusHeader]));
      const resolved=mapping?.courseId||review?.courseId;
      if((resolved&&resolved!==courseId)||(scoringGuard ? !review||review.email!==email.toLowerCase() :
        !legacy?.emailColumn||!legacy.statusColumn)){
        throw recoveryError_('RETURN_MATCH', '元回答とクラスの対応を確認してください。');
      }
      if(request.action==='sent'){
        if(!finishSource('repair')){
          throw recoveryError_('RETURN_REPAIR');
        }
        if(!matches('send'))throw recoveryError_('RETURN_REPAIR');
        statusCell.setValue(schema.status.posted);
        SpreadsheetApp.flush();
        logReturnFix_(r+1,'記録修正','sent');
        return {status:'success',message:'送信済みに修正しました。再送はしていません。'};
      }
    }
    const before=readCurrentReturn_(expected,'before');
    if(before.sendChanged){reviewCount++;continue;}
    if (!before.ok ||
        (mapping && mapping.courseId && mapping.courseId!==courseId) ||
        (review && (review.returned || review.email!==email.toLowerCase() || (review.courseId && review.courseId!==courseId)))) {
      statusCell.setValue(schema.status.unconfirmed);
      errorSheet.appendRow([new Date(),schema.names.send,r+1,email,schema.status.unconfirmed,'SOURCE_CHANGED',text_(schema.language,'sheet.failure.source')]);
      reviewCount++;continue;
    }
    if (!scoringMayReturn_(scoringGuard,responseKey)) {
      if (review && review.state!=='excluded') updateFormStatus_(config,srcSsId,srcSheetName,srcRow,'review',formStatusCache,email);
      reviewCount++;continue;
    }

    // 別行の追加や除外変更を見逃さないよう、メール列全体と同じ宛先の各行を再取得する。
    const initial=initialRoster.get(makeStudentLookupKey_(courseId,email));
    function recipientMatches(){
      const width=roster.getLastColumn(),count=roster.getLastRow()-1;
      if(count<1)return false;
      const labels=roster.getRange(1,1,1,width).getDisplayValues()[0];
      if(JSON.stringify(labels)!==JSON.stringify(rosterValues[0]))return false;
      const rows=[labels],column=sheetHeaderMap_('students',labels)['メールアドレス']+1;
      roster.getRange(2,column,count,1).getDisplayValues().forEach(([address],i)=>{
        if(address.trim().toLowerCase()===email.toLowerCase())rows.push(roster.getRange(i+2,1,1,width).getDisplayValues()[0]);
      });
      const entries=readStudentRosterRecords_(roster,rows).filter(s=>s.courseId===courseId);
      const recipient=entries[0];
      return entries.length===1&&!recipient.excluded&&recipient.email===email.toLowerCase()&&recipient.studentId===studentId&&recipient.name===initial.name;
    }
    if(!initial||initial.excluded||initial.studentId!==studentId||initial.name&&initial.name!==name) {
      statusCell.setValue(schema.status.unconfirmed);
      errorSheet.appendRow([new Date(),schema.names.send,r+1,email,schema.status.unconfirmed,'ROSTER_RECIPIENT_CHANGED',text_(schema.language,'sheet.failure.roster')]);
      updateFormStatus_(config, srcSsId, srcSheetName, srcRow, 'review', formStatusCache, email);
      reviewCount++;
      continue;
    }

    if(Date.now()>=budget.deadline){todo.add(r);break;}
    const started=new Date().toISOString(),attempt=postRegistry&&Utilities.getUuid();
    const previousTrial=expected.trial;
    const mark=(reason,postId='',existing)=>{
      expected.trial={reason,postId,at:started,attempt,identity:expected.identity,fingerprint:returnContent_(row,headerMap,config)};
      returnNote_(statusCell,expected.trial,existing,schema.language);
    };
    if(postRegistry)mark('SEND_RESULT_UNKNOWN','',before.note);
    // 外部 API を呼ぶ前に処理位置を保存する。ここで停止した場合や結果が不明な場合、
    // 次の実行で再投稿してはならない。
    statusCell.setValue(schema.status.unconfirmed);
    SpreadsheetApp.flush();
    let allowed=false;
    try{allowed=recipientMatches();}catch(error){Logger.log('名簿を再確認できませんでした。');}
    if(!matches('attempt')){reviewCount++;continue;}
    if(!allowed){
      if(postRegistry)mark('ROSTER_RECIPIENT_CHANGED');
      errorSheet.appendRow([new Date(),schema.names.send,r+1,email,schema.status.unconfirmed,'ROSTER_RECIPIENT_CHANGED',text_(schema.language,'sheet.failure.changed')]);
      updateFormStatus_(config,srcSsId,srcSheetName,srcRow,'review',formStatusCache,email);
      reviewCount++;continue;
    }
    if(Date.now()>=budget.deadline){
      // 照合済みの試行だけを取り消す。単独再送なら元の結果不明を引き続き保護する。
      if(postRegistry)returnNote_(statusCell,previousTrial,undefined,schema.language);
      statusCell.setValue(row[expected.column]);
      SpreadsheetApp.flush();
      todo.add(r);
      break;
    }
    let announcement;
    try {
      announcement = postAnnouncementIndividual_(courseId, studentId, name, body,budget,()=>matches('attempt')&&recipientMatches(),schema.language);
      if(!announcement?.id)throw new Error('投稿IDが返されず、結果を確認できません。');
    } catch (e) {
      let errType = 'SEND_RESULT_UNKNOWN';
      let newStatus = schema.status.unconfirmed;
      if (isClassroomRateLimitError_(e)) {
        errType = 'RETRYABLE';
        newStatus = schema.status.notPosted;
      } else if (isClassroomRejectedError_(e)) {
        errType = 'FATAL';
        newStatus = schema.status.error;
      }
      if(!matches('attempt')){reviewCount++;continue;}
      if (errType!=='SEND_RESULT_UNKNOWN') {
        if(postRegistry)returnNote_(statusCell,null);
        statusCell.setValue(newStatus);
      }else if(postRegistry)mark(errType);
      errorSheet.appendRow([
        new Date(),
        schema.names.send,
        r + 1,
        email,
        newStatus,
        errType,
        text_(schema.language,errType==='RETRYABLE'?'sheet.failure.retry':errType==='FATAL'?'sheet.failure.denied':'sheet.failure.unknown')
      ]);
      updateFormStatus_(config, srcSsId, srcSheetName, srcRow, formStatusForSendStatus_(schema,newStatus), formStatusCache, email);
      if(errType==='RETRYABLE'){
        budget.rateLimited=true;
        budget.reason='Classroomの利用制限が続いています。時間をおいて再実行してください。';
        todo.add(r);
        break;
      }
      if(errType==='SEND_RESULT_UNKNOWN')reviewCount++;
      else errorCount++;
      continue;
    }

    // 投稿の成功と Sheets への書き込み失敗は別の結果として扱う。
    // 投稿済みの行を自動送信の対象状態へ戻さない。
    try {
      // 元回答に対応するIDを先に保持する。行移動があっても別の送信行を確定しない。
      if(postRegistry){
        recordManagedAnnouncement_(announcement,{courseId,name,language:schema.language,sourceKey:responseKey,identity:expected.identity,attempt},postRegistry);
        SpreadsheetApp.flush();
      }
      if(!matches('attempt')){reviewCount++;continue;}
      statusCell.setValue(schema.status.posted);
      SpreadsheetApp.flush();
    } catch (e) {
      // 書き込みの成否が分からないときは次の投稿で実際の記録を読み直す。
      if (postRegistry) postRegistry.failed=true;
      try{if(postRegistry&&matches('attempt'))mark('SEND_RECORD_ERROR',String(announcement?.id||''));}catch(noteError){Logger.log('送信記録の補足を保存できませんでした。');}
      errorSheet.appendRow([new Date(), schema.names.send, r + 1, email,
        schema.status.unconfirmed, 'SEND_RECORD_ERROR',
        text_(schema.language,'sheet.failure.record',{id:announcement?.id||'-'})]);
      if(matches('attempt'))updateFormStatus_(config, srcSsId, srcSheetName, srcRow, 'review', formStatusCache, email);
      reviewCount++;
      continue;
    }
    if(single)logReturnFix_(r+1,'再送完了','resend');
    sentCount++;
    expected.row=row.slice();expected.row[expected.column]=schema.status.posted;
    finishSource('before');
    Utilities.sleep(120);
  }

  Object.assign(budget,{sentCount,errorCount,reviewCount,completed:sentCount+repaired,pending:reviewCount+errorCount,remaining:todo.size});
  if(todo.size&&scheduled&&!budget.reason)budget.next=fingerprint();
  const remaining=todo.size?' '+remainingDeliveryText_(budget)+(budget.reason||''):'';
  if(request&&remaining)return {status:'pending',message:budget.reason?remaining:'時間の上限に達しました。'+remaining+'情報更新して続きを確認してください。'};
  if(request?.action==='check')return {status:reviewCount?'pending':'success',message:text_('ja','setting.repairSummary',{fixed:repaired,review:reviewCount})};
  if(single)return sentCount?{status:'success',message:'対象の1件を再送しました。'}:
    errorCount?{status:'error',message:'再送に失敗しました。権限・宛先とエラーを確認してください。'}:
      {status:'pending',message:'再送を保留しました。投稿と送信記録を確認してください。'};
  return '送信処理が終了しました。\n' +
    '送信成功：' + sentCount + '件\n' +
    'エラー　：' + errorCount + '件（エラーシート参照）\n' +
    '要確認　：' + reviewCount + '件（送信確認待ち・エラーシート参照）'+remaining;
}

// 旧トリガーが残っていても、過去の通知先には配信しない。
function remindUngradedAndErrors() {
  return text_(notificationLanguage_(),'notification.legacy');
}

function remindUngradedAndErrorsUnlocked_(config,record,rows){
  const ss=getAppSpreadsheet_(),props=PropertiesService.getScriptProperties();
  const key='TURRET_REMINDER_'+ss.getId(),date=Utilities.formatDate(new Date(),'Asia/Tokyo','yyyy-MM-dd');
  const previous=reminderAttempt_(key);
  if(previous?.invalid)return {status:'uncertain',count:0};
  if(previous?.date===date)return {status:previous.status,count:previous.count};
  const snapshot=returnSnapshot_(config,getManagedRecords_(),ss);
  snapshot.deliveryActive=record.active.some(t=>t.kind==='delivery'&&rows.some(row=>row.id===t.id&&row.kind===t.kind));
  const runs=automationRuns_();
  const message=reminderMessage_(snapshot,runs,record.activeSchedule.reminderDetails!==false,notificationLanguage_(snapshot.language));
  if(!message)return {status:'empty',count:0};
  // Gmailの応答を失った場合もその日の試行を繰り返さない。
  const attempt={date,status:'uncertain',count:1};
  props.setProperty(key,JSON.stringify(attempt));
  try{
    GmailApp.sendEmail(record.confirmedReminderTo,message.subject,message.body);
    props.setProperty(key,JSON.stringify({...attempt,status:'sent'}));
    return {status:'sent',count:1};
  }catch(error){return {status:'uncertain',count:1};}
}

// メールには固定文と件数だけを使う。送信行や記録の自由記述は流用しない。
function reminderMessage_(snapshot,runs,details=true,language=snapshot.language||'ja') {
  const {overview,countsByCause}=snapshot;
  const prefix='notification.',t=(key,args)=>text_(language,prefix+key,args);
  const delivery=runs.find(r=>r.kind==='delivery');
  const limited=delivery?.status==='stopped'&&delivery.rateLimited===true&&Number.isSafeInteger(delivery.remaining)&&delivery.remaining>0;
  const deliveryActive=snapshot.deliveryActive&&!['error','missed','blocked','stopped'].includes(delivery?.status);
  const totals=o=>['ungraded','waiting','review'].filter(key=>o[key]).map(key=>t(key,{count:o[key]})).join(t('separator'));
  const lines=[],title=totals(overview);
  function action(code,count,next='action.'+code){
    const label=code==='duplicate'?t('sets',{count}):code==='waiting'||code==='ungraded'?t(code,{count}):t('count',{label:t(code),count});
    lines.push(label+(details?' → '+t(next):''));
  }
  for(const tab of overview.tabs){
    if(!totals(tab))continue;
    const label=String(tab.className||'').trim();
    // URL、メール、改行などを含む名称は欄ごと伏せる。
    const className=/^[\p{L}\p{N} 　ー・（）()_-]{1,60}$/u.test(label)&&!/www/i.test(label)?label:t('fallbackClass');
    const causes=countsByCause.get(tab),sets=causes.get('duplicate');
    const combined=details&&tab.ungraded&&sets;
    lines.push(combined?t('repeats',{className,ungraded:tab.ungraded,sets}):className);
    if(!details)lines.push(totals(tab));
    else {
      if(tab.ungraded&&!combined)action('ungraded',tab.ungraded,'grade');
      if(tab.waiting)action('waiting',tab.waiting,deliveryActive?'waitingAuto':limited?'limited':'automation');
      for(const [code,count] of causes){
        if(combined&&code==='duplicate')lines.push(t('action.duplicate'));
        else action(code,count,code==='verify'&&deliveryActive?'verifyAuto':'action.'+code);
      }
    }
    lines.push('');
  }
  if(limited&&overview.waiting){
    lines.push(t('previous',{count:delivery.remaining,untouched:delivery.remaining-1}));
    if(details)lines.push(text_(language,'setting.rateLimit',{remaining:delivery.remaining,limited:1,pending:delivery.remaining-1}));
  }
  if(overview.publicationProblems)action('publication',overview.publicationProblems);
  if(overview.orphan)action('orphan',overview.orphan);
  const failures=['import','delivery'].filter(kind=>
    ['error','uncertain','missed','blocked','stopped'].includes(runs.find(r=>r.kind===kind)?.status));
  if(failures.length)action('failures',failures.length);
  if(!lines.length)return null;
  lines.push(notificationTime_(language));
  return {subject:t('totals',{title:title||t('attention')}),body:lines.join('\n').trim()};
}

function returnOverview_(config,managed,sendRecords,issues=new Map(),countsByCause=new Map(),grids) {
  const cache=createFormStatusCache_();
  cache.read=scoringReadContext_(cache.spreadsheets,managed);
  cache.read.sendRecords=sendRecords;
  cache.read.mappings=readMappingEntries_(true,cache.read.operation,grids?.mapping);
  const guard=scoringBuildReturnGuard_(cache,grids?.students),read=cache.read;
  const records=guard ? guard.records : sendRecords || readSendRecords_(read.operation,read.schema);
  const posted=guard ? guard.posted : postedResponses_(read.managed);
  const mappings=read.mappings;
  const result={ungraded:0,waiting:0,returned:0,review:0,duplicates:0,orphan:0,tabs:[]};
  const publicationProblems=managed.filter(r=>r.kind==='form'&&r.materialWarning);
  if(publicationProblems.length)result.publicationProblems=publicationProblems.length;
  const pendingGroups=new Set(),seen=new Set(),byKey=new Map();
  for(const issue of issues.values()){
    if(!issue.key){result.orphan++;continue;}
    byKey.set(issue.key,issue);
  }
  for(const [key,record] of records){
    if(!record)byKey.set(key,{kind:'conflict'});
    else if(record.formStatus==='review'&&!byKey.has(key))byKey.set(key,{kind:'blocked'});
  }
  const score=resolveScoreField_(config);
  if (!score) throw new Error('採点済み判定列を確認してください。');
  config.formSources.forEach(function(source) {
    const book=scoringBook_(read,source.id);
    scoringSheets_(read,source.id).forEach(function(sheet) {
      if (!isReturnSheet_(read,source.id,sheet,config.formSheetNamePrefix)) return;
      const name=sheet.getName(),mapping=mappings.get(makeMappingLookupKey_(source.id,name));
      const snapshot=sheet.getSheetId && read.snapshots.get(JSON.stringify([source.id,sheet.getSheetId()]));
      if (!snapshot && sheet.getLastRow()<=1) return;
      const values=snapshot ? snapshot.values : sheet.getRange(1,1,sheet.getLastRow(),sheet.getLastColumn()).getDisplayValues();
      if (values.length<=1) return;
      const h=createHeaderMap_(values[0]),reasons=new Map();
      let notes;
      const tab={label:book.getName()+' / '+name,className:mapping && mapping.className || name,ungraded:0,waiting:0,returned:0,review:0};
      countsByCause.set(tab,reasons);
      function count(code){
        tab.review++;
        reasons.set(code,(reasons.get(code)||0)+1);
      }
      const labels=values[0].map(v=>String(v).trim());
      const unavailable=col=>h[col]==null||labels.indexOf(col)!==labels.lastIndexOf(col);
      const unreadable=[config.emailHeader,config.formStatusHeader].some(unavailable);
      if(unreadable||[score.sourceHeader,config.studentNameHeader,...config.fields.map(f=>f.sourceHeader)].some(unavailable))count('header');
      values.slice(1).forEach(function(row,i) {
        const key=makeResponseKey_(source.id,name,i+2),review=guard && guard.bySource.get(key);
        if(seen.has(key))return;
        seen.add(key);
        const email=String(row[h[config.emailHeader]] || '').trim();
        if(unreadable||!email)return;
        const sourceStatus=readStatus_(read.schema,row[h[config.formStatusHeader]],'response');
        const record=records.get(key),issue=byKey.get(key);
        const status=review ? review.returnCode : returnStatus_(record,email,sourceStatus,posted.has(key),mapping && mapping.courseId);
        if(issue?.kind==='conflict'||record&&(record.email!==email.toLowerCase()||mapping?.courseId&&mapping.courseId!==record.courseId))return count('conflict');
        if(issue?.kind==='verify')return count('verify');
        if(issue&&['unknown','record'].includes(issue.kind))return count('unknown');
        if(review?.state==='excluded'&&!posted.has(key)&&(!issue||issue.kind==='error'||['SOURCE_CHANGED','ROSTER_RECIPIENT_CHANGED'].includes(issue.reason)))return;
        if(issue?.kind==='error')return count('error');
        if(issue&&sourceStatus==='posted'||sourceStatus==='posted'&&record?.formStatus==='waiting')return count('conflict');
        if(status==='posted')tab.returned++;
        else if(review?.saveFailed)count('save');
        else if(review?.state==='pending'){
          if(pendingGroups.has(review.groupId))return;
          pendingGroups.add(review.groupId);result.duplicates++;count('duplicate');
        }else if(review?.state==='invalid-date')count('date');
        else if(review?.state==='invalid-class')count('mapping');
        else if(status==='review'||issue){
          if(!notes)notes=sheet.getRange(2,h[config.formStatusHeader]+1,values.length-1,1).getNotes();
          const note=notes[i][0];
          const cause=note.split('\n').map(line=>preparationCause_(line,key,email)).find(value=>value!==null);
          count(['body','roster','mapping'].includes(cause)?cause:'other');
        }else if(status==='waiting')tab.waiting++;
        else if(!unavailable(score.sourceHeader)&&String(row[h[score.sourceHeader]]??'').trim()==='')tab.ungraded++;
      });
      const actionPrefix='notification.action.';
      tab.reasons=Array.from(reasons,([code,count])=>({code,action:text_(read.schema.language,actionPrefix+code),count}));
      result.tabs.push(tab);
      ['ungraded','waiting','returned','review'].forEach(function(field){result[field]+=tab[field];});
    });
  });
  for(const key of byKey.keys())if(!seen.has(key))result.orphan++;
  return result;
}

function clearEvaluationData() { return manualClear_(clearEvaluationData_); }

function clearEvaluationData_() {
  const ss = getAppSpreadsheet_();
  const schema=operationSchema_(ss),language=savedDisplayLanguage_()||schema.language;
  const sheet = ss.getSheetByName(schema.names.evaluation);
  if (!sheet) {
    safeAlert_(text_(language,'sheet.evaluationMissing'));
    return;
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow <= 1) {
    safeAlert_(text_(language,'sheet.evaluationEmpty'));
    return;
  }

  const ui = SpreadsheetApp.getUi();
  const result = ui.alert(
    text_(language,'sheet.clearConfirm'),
    text_(language,'sheet.evaluationConfirm'),
    ui.ButtonSet.OK_CANCEL
  );
  if (result !== ui.Button.OK) return;

  withAppLock_(function() {
    const current = ss.getSheetByName(operationSchema_(ss).names.evaluation);
    assertDeliverySheet_(current);
    if (current && current.getLastRow() > 1) {
      current.getRange(2, 1, current.getLastRow() - 1, current.getLastColumn()).clearContent();
    }
  });
  safeAlert_(text_(language,'sheet.evaluationCleared'));
}

function clearResolvedSendRows_(sheet,config,managed) {
  assertDeliverySheet_(sheet);
  if (!sheet || sheet.getLastRow()<2) return;
  const values=sheet.getDataRange().getDisplayValues();
  const issues=returnIssues_(sheet,values,managed,config);
  if(issues.size){
    const language=savedDisplayLanguage_()||operationSchema_().language;
    throw Object.assign(new Error(text_(language,'sheet.clearBlocked',{rows:[...issues.keys()].slice(0,5).join(language==='ja'?'、':', ')})),{code:'UNRESOLVED',turretClearBlocked:true});
  }
  const column=deliveryHeaderMap_('send',values[0],operationSchema_())['送信状態']+1;
  const notes=sheet.getRange(2,column,values.length-1,1).getNotes();
  notes.forEach(([note],i)=>{
    if(returnEvidence_(note))returnNote_(sheet.getRange(i+2,column),null);
  });
  const ss=getAppSpreadsheet_(),log=ss.getSheetByName(operationSchema_(ss).names.errors),last=log?.getLastRow();
  const boundary=last>1?last+':'+sendBoundary_(log,last):'';
  sheet.getRange(2,1,values.length-1,values[0].length).clearContent();
  if(boundary){
    SpreadsheetApp.flush();
    PropertiesService.getScriptProperties().setProperty(sendBoundaryKey_(ss),boundary);
  }
}

function clearSendSheet() { return manualClear_(clearSendSheet_); }

function clearSendSheet_() {
  const ss = getAppSpreadsheet_();
  const schema=operationSchema_(ss),language=savedDisplayLanguage_()||schema.language;
  const sheet = ss.getSheetByName(schema.names.send);
  if (!sheet) {
    safeAlert_(text_(language,'sheet.sendMissing'));
    return;
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow <= 1) {
    safeAlert_(text_(language,'sheet.sendEmpty'));
    return;
  }

  const ui = SpreadsheetApp.getUi();
  const result = ui.alert(
    text_(language,'sheet.clearConfirm'),
    text_(language,'sheet.sendConfirm'),
    ui.ButtonSet.OK_CANCEL
  );
  if (result !== ui.Button.OK) return;

  withAppLock_(function() {
    const current = ss.getSheetByName(operationSchema_(ss).names.send);
    clearResolvedSendRows_(current,getConfig_(),getManagedRecords_());
  });
  safeAlert_(text_(language,'sheet.sendCleared'));
}

// 旧版ではエラー行だけが結果不明の根拠になる場合がある。先に送信記録の解決を求める。
function assertErrorLogClearable_(ss,config){
  const schema=operationSchema_(ss),log=ss.getSheetByName(schema.names.errors);
  // 旧送信ログも種別は6列目。種別のない単純なログは投稿判定に使わない。
  if(!log||log.getLastRow()<2||log.getLastColumn()<6)return;
  const queue=ss.getSheetByName(schema.names.send);
  if(!queue||queue.getLastRow()<2)return;
  const issues=returnIssues_(queue,queue.getDataRange().getDisplayValues(),getManagedRecords_(ss),config,null,schema);
  if([...issues.values()].some(issue=>!issue.trial&&['SEND_RECORD_ERROR','SEND_RESULT_UNKNOWN'].includes(issue.reason)))
    throw Object.assign(new Error(text_(schema.language,'sheet.logNeeded')),{turretClearBlocked:true});
}

function clearErrorLog() { return manualClear_(clearErrorLog_); }

function clearErrorLog_() {
  const ss = getAppSpreadsheet_();
  const schema=operationSchema_(ss),language=savedDisplayLanguage_()||schema.language;
  const sheet = ss.getSheetByName(schema.names.errors);
  if (!sheet) {
    safeAlert_(text_(language,'sheet.errorsMissing'));
    return;
  }

  const ui = SpreadsheetApp.getUi();
  const result = ui.alert(
    text_(language,'sheet.clearConfirm'),
    text_(language,'sheet.errorsConfirm'),
    ui.ButtonSet.OK_CANCEL
  );
  if (result !== ui.Button.OK) return;

  withAppLock_(function() {
    const current = ss.getSheetByName(operationSchema_(ss).names.errors);
    assertDeliverySheet_(current);
    assertErrorLogClearable_(ss,getConfig_());
    if (current) ss.deleteSheet(current);
  });
  safeAlert_(text_(language,'sheet.errorsCleared'));
}

// === 採点処理。scoring_tool の main 94ef234 (MIT) を元に調整 ===
// 採点用デジタル型紙 GAS サーバーサイド

const SCORING_CONFIG_BACKUP_KEY = 'TURRET_SCORING_CONFIG_BACKUP';

/** 設定のデフォルト値 */
function scoringLegacyGetDefaultConfig_() {
  return {
    ruleTemplateId: '',
    sheetName: '', // 接続先はturretの登録を使用
    lessonDateHeader: null, // null: ひな形の授業日を検出、空文字: 無効
    startRow: 2,
    // 表示ヘッダ行（採点画面上段の見出しに使用）。未指定は 1 行目。
    headerRow: 1,
    nameCol: 'B',
    nameHeader: '',
    displayCols: ['A', 'B', 'C'],
    displayHeaders: ['', '', '', '', ''],
    charCountCols: [],
    scoreCols: ['', '', '', '', ''],
    scoreHeaders: ['', '', '', '', ''],
    // 旧互換用。v1.0.0候補の公開仕様では使用しない。
    mergeRules: {},
    // スコア入力ロック（列チェック）
    colChecks: [false, false, false, false, false],
    // 末行から開始
    startFromLastRow: false,
    // UI上部の項目名（スロット1〜5）。未設定なら空文字。
    // ※旧キー scoreLabels は互換性なし（scoringLegacyAssertNoDeprecatedKeys_で拒否）
    slotLabels: ['', '', '', '', ''],
    commentCol: '',
    commentHeader: '',
    /**
     * ルール出力先（講評/改善点など）のスロット（最大3）
     * - target: `_rules.target` のサブグループ名
     * - col: 書き込み先列（A1形式の列記号）
     * - enabled: true のとき読み取り/書き込み/編集対象とする（UI側の「編集有効化」に連動）
     *
     * 後方互換:
     * - 旧configは commentCol のみを保持している想定
     * - UI側で commentCol → slot1 へ移行・反映する
     */
    ruleOutputSlots: [],
    flushShortcut: 'Ctrl+S',
    commentTemplate: {
      type: 'byTotal',
      highThreshold: 24,
      midThreshold: 12
    }
  };
}

/**
 * ruleOutputSlots を正規化（最大3、型ブレ対策）
 * @param {*} slots
 * @return {Array<{target:string,col:string,enabled:boolean}>}
 */
function scoringLegacyNormalizeRuleOutputSlots_(slots) {
  var out = [];
  if (!Array.isArray(slots)) {
    return out;
  }
  for (var i = 0; i < slots.length && out.length < 3; i++) {
    var s = slots[i];
    if (!s || typeof s !== 'object') continue;
    var target = String(s.target == null ? '' : s.target).trim();
    var col = String(s.col == null ? '' : s.col).trim().toUpperCase();
    var header = String(s.header == null ? '' : s.header).trim();
    var enabled = !!s.enabled;
    // 空スロットは除外（enabledだけtrueでtarget/colが空などはUIで警告する想定だが、保存自体は許可）
    if (!target && !col && !enabled && !header) continue;
    out.push({ target: target, col: col, enabled: enabled, header: header });
  }
  return out;
}

/** HTML を返す */

/** ScriptProperties 取得 */
function scoringLegacyGetScriptProps_() {
  return PropertiesService.getScriptProperties();
}

/** 列記号 "AA" → 1始まり列番号 */
function scoringLegacyColA1ToIndex_(col) {
  col = String(col || '').toUpperCase().trim();
  if (!col) throw recoveryError_('SCORE_LETTER', '列記号が空です');
  var sum = 0;
  for (var i = 0; i < col.length; i++) {
    var c = col.charCodeAt(i);
    if (c < 65 || c > 90) throw recoveryError_('SCORE_LETTER', "不正な列記号。");
    sum = sum * 26 + (c - 64);
  }
  return sum;
}

/** 列番号 (1始まり) → 列記号 "AA" */
function scoringLegacyIndexToColA1_(index) {
  var n = Number(index);
  if (!isFinite(n) || n < 1) throw recoveryError_('SCORE_LETTER', "列番号が不正です。");
  var s = '';
  while (n > 0) {
    var mod = (n - 1) % 26;
    s = String.fromCharCode(65 + mod) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function scoringLegacyNormalizeStringArrayFixed_(arr, len) {
  var out = [];
  if (Array.isArray(arr)) {
    out = arr.map(function (v) { return v == null ? '' : String(v); });
  } else if (typeof arr === 'string') {
    out = [String(arr)];
  }
  if (len) {
    if (out.length > len) out = out.slice(0, len);
    while (out.length < len) out.push('');
  }
  return out;
}

function scoringLegacyNormalizeColArrayFixed_(arr, len) {
  var out = [];
  if (Array.isArray(arr)) {
    out = arr.map(function (v) { return v == null ? '' : String(v).trim().toUpperCase(); });
  } else if (typeof arr === 'string') {
    out = [String(arr).trim().toUpperCase()];
  }
  if (len) {
    if (out.length > len) out = out.slice(0, len);
    while (out.length < len) out.push('');
  }
  return out;
}

function scoringLegacyParseHeaderLabel_(label) {
  var s = String(label == null ? '' : label).trim();
  if (!s) return null;
  var m = s.match(/^(.*)\s*\((\d+)\)$/);
  if (m) {
    var base = String(m[1] || '').trim();
    var nth = Number(m[2] || 0);
    if (!base || !isFinite(nth) || nth < 1) return null;
    return { base: base, nth: nth };
  }
  return { base: s, nth: 1 };
}

function scoringLegacyBuildHeaderMeta_(headerValues) {
  var map = {};
  var labelByIndex = {};
  var list = [];
  var counts = {};
  var values = Array.isArray(headerValues) ? headerValues : [];
  for (var i = 0; i < values.length; i++) {
    var base = String(values[i] == null ? '' : values[i]).trim();
    if (!base) continue;
    counts[base] = (counts[base] || 0) + 1;
    var nth = counts[base];
    var label = base + (nth > 1 ? ' (' + nth + ')' : '');
    var colIndex = i + 1;
    if (!map[base]) map[base] = [];
    map[base].push(colIndex);
    labelByIndex[colIndex] = label;
    list.push({ col: scoringLegacyIndexToColA1_(colIndex), header: base, label: label });
  }
  return { map: map, labelByIndex: labelByIndex, list: list };
}

function scoringLegacyResolveColIndexByHeaderLabel_(label, headerMap) {
  if (!label || !headerMap) return null;
  var parsed = scoringLegacyParseHeaderLabel_(label);
  if (!parsed) return null;
  var list = headerMap[parsed.base];
  if (!list || !list.length) return null;
  var idx = parsed.nth || 1;
  if (idx < 1 || idx > list.length) return null;
  return list[idx - 1];
}

function scoringLegacyApplyHeaderResolutionToConfig_(cfg, headerMeta) {
  if (!cfg || !headerMeta) return;
  var headerMap = headerMeta.map || {};
  var labelByIndex = headerMeta.labelByIndex || {};

  cfg.displayCols = scoringLegacyNormalizeColArrayFixed_(cfg.displayCols, 5);
  cfg.displayHeaders = scoringLegacyNormalizeStringArrayFixed_(cfg.displayHeaders, 5);
  cfg.scoreCols = scoringLegacyNormalizeColArrayFixed_(cfg.scoreCols, 5);
  cfg.scoreHeaders = scoringLegacyNormalizeStringArrayFixed_(cfg.scoreHeaders, 5);

  cfg.nameHeader = String(cfg.nameHeader || '').trim();
  cfg.commentHeader = String(cfg.commentHeader || '').trim();

  function resolveCol_(label) {
    var idx = scoringLegacyResolveColIndexByHeaderLabel_(label, headerMap);
    return idx ? scoringLegacyIndexToColA1_(idx) : '';
  }

  if (cfg.nameHeader) {
    var nc = resolveCol_(cfg.nameHeader);
    if (nc) cfg.nameCol = nc;
  }
  for (var i = 0; i < cfg.displayHeaders.length; i++) {
    var dc = cfg.displayHeaders[i] ? resolveCol_(cfg.displayHeaders[i]) : '';
    if (dc) cfg.displayCols[i] = dc;
  }
  for (var s = 0; s < cfg.scoreHeaders.length; s++) {
    var sc = cfg.scoreHeaders[s] ? resolveCol_(cfg.scoreHeaders[s]) : '';
    if (sc) cfg.scoreCols[s] = sc;
  }
  if (cfg.commentHeader) {
    var cc = resolveCol_(cfg.commentHeader);
    if (cc) cfg.commentCol = cc;
  }

  if (Array.isArray(cfg.ruleOutputSlots)) {
    for (var r = 0; r < cfg.ruleOutputSlots.length; r++) {
      var slot = cfg.ruleOutputSlots[r];
      if (!slot || typeof slot !== 'object') continue;
      var header = String(slot.header || '').trim();
      if (!header) continue;
      var rc = resolveCol_(header);
      if (rc) slot.col = rc;
    }
  }

  function fillHeaderByCol_(col, current) {
    if (current) return current;
    if (!col) return current;
    try {
      var idx = scoringLegacyColA1ToIndex_(col);
      var label = labelByIndex[idx];
      if (label) return label;
    } catch (e) {}
    return current;
  }

  cfg.nameHeader = fillHeaderByCol_(cfg.nameCol, cfg.nameHeader);
  for (var i2 = 0; i2 < cfg.displayCols.length; i2++) {
    cfg.displayHeaders[i2] = fillHeaderByCol_(cfg.displayCols[i2], cfg.displayHeaders[i2]);
  }
  for (var s2 = 0; s2 < cfg.scoreCols.length; s2++) {
    cfg.scoreHeaders[s2] = fillHeaderByCol_(cfg.scoreCols[s2], cfg.scoreHeaders[s2]);
  }
  cfg.commentHeader = fillHeaderByCol_(cfg.commentCol, cfg.commentHeader);

  if (Array.isArray(cfg.ruleOutputSlots)) {
    for (var r2 = 0; r2 < cfg.ruleOutputSlots.length; r2++) {
      var slot2 = cfg.ruleOutputSlots[r2];
      if (!slot2 || typeof slot2 !== 'object') continue;
      slot2.header = fillHeaderByCol_(slot2.col, String(slot2.header || '').trim());
    }
  }
}

/**
 * HTML Service へ返すためのセル値正規化
 * - Date はそのままだと google.script.run の戻り値として不正になるため文字列化
 * - null/undefined は空文字
 */
function scoringLegacyToClientCellValue_(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) {
    var dt = Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
    return / 00:00:00$/.test(dt) ? dt.replace(/ 00:00:00$/, '') : dt;
  }
  return v;
}

/**
 * 採点列（scoreCols）の重複を禁止する。
 * 空欄は未使用枠として無視する。
 * @param {Array<string>} scoreCols
 */
function scoringLegacyAssertUniqueScoreCols_(scoreCols) {
  var seen = {};
  var dups = [];
  var cols = Array.isArray(scoreCols) ? scoreCols : [];
  for (var i = 0; i < cols.length; i++) {
    var c = String(cols[i] == null ? '' : cols[i]).trim().toUpperCase();
    if (!c) continue;
    if (seen[c]) {
      if (dups.indexOf(c) < 0) dups.push(c);
    } else {
      seen[c] = true;
    }
  }
  if (dups.length) {
    const labels=dups.filter(col=>/^[A-Z]{1,3}$/.test(col));
    throw recoveryError_('SCORE_OVERLAP', '採点値入力列が重複しています'+(labels.length?': '+labels.join(', '):'。'));
  }
}

/** シート取得（なければエラー） */
function scoringLegacyGetSheetByName_(target) { return resolveScoringTarget_(target).sheet; }

/** 旧設定キー検出（互換性なし） */
function scoringLegacyAssertNoDeprecatedKeys_(obj) {
  if (!obj || typeof obj !== 'object') return;
  var deprecatedKeys = ['ruleInputCols', 'ruleInputSlots', 'enableTotal', 'scoreLabels'];
  var foundDeprecated = [];
  for (var i = 0; i < deprecatedKeys.length; i++) {
    if (obj.hasOwnProperty(deprecatedKeys[i])) {
      foundDeprecated.push(deprecatedKeys[i]);
    }
  }
  if (foundDeprecated.length > 0) {
    throw recoveryError_('SCORE_FILE', '旧設定キーが検出されました。現在の採点設定JSONと項目を照合してください。');
  }
}

function scoringWriteConfig_(props, config) {
  try { props.setProperty('TURRET_SCORING_CONFIG', JSON.stringify(config)); }
  catch (error) { throw recoveryError_('SCORE_SAVE'); }
}

/** 設定取得（デフォルトとマージ） */
function scoringLegacyApiGetConfig_() {
  var props = scoringLegacyGetScriptProps_();
  var json = props.getProperty('TURRET_SCORING_CONFIG');
  var base = scoringLegacyGetDefaultConfig_();
  if (!json) return base;
  try {
    var saved = JSON.parse(json);
    // 浅いマージ（必要十分）
    for (var k in base) {
      if (saved.hasOwnProperty(k)) base[k] = saved[k];
    }
    // ruleTemplateId が存在しない場合は空文字として扱う（未選択状態）
    if (!saved.hasOwnProperty('ruleTemplateId')) {
      base.ruleTemplateId = '';
    }
    // commentTemplate も中身をマージ
    if (saved.commentTemplate) {
      base.commentTemplate = base.commentTemplate || {};
      var t = saved.commentTemplate;
      for (var kk in t) {
        if (t.hasOwnProperty(kk)) base.commentTemplate[kk] = t[kk];
      }
    }
    // 8個設定を5個にトリム（互換性のため）
    if (Array.isArray(base.scoreCols) && base.scoreCols.length === 8) {
      base.scoreCols = base.scoreCols.slice(0, 5);
    }

    // 旧キー検出でエラー（互換性なし）
    scoringLegacyAssertNoDeprecatedKeys_(saved);

    return base;
  } catch (e) {
    throw recoveryError_('SCORE_RESTORE');
  }
}

/** 設定保存 */
function scoringLegacyApiSetConfig_(config) {
  if (!config) throw new Error('config が空です');

  // 旧キー検出でエラー（互換性なし）
  scoringLegacyAssertNoDeprecatedKeys_(config);

  // 必要項目の正規化
  var out = scoringLegacyGetDefaultConfig_();
  var ruleTemplateIdRaw = String(config.ruleTemplateId == null ? '' : config.ruleTemplateId).trim();
  // ruleTemplateId が空文字の場合は保存しない（未選択状態）
  if (ruleTemplateIdRaw) {
    out.ruleTemplateId = ruleTemplateIdRaw;
  }
  // 空文字の場合は out.ruleTemplateId を設定しない（デフォルト値も使わない）
  out.sheetName = '';
  out.lessonDateHeader = config.lessonDateHeader == null ? null : String(config.lessonDateHeader).trim();
  out.startRow = Number(config.startRow) || 2;
  // headerRow: 未指定/不正は 1。開始行とは独立。
  out.headerRow = Number(config.headerRow);
  if (!isFinite(out.headerRow) || out.headerRow < 1) out.headerRow = 1;
  out.nameCol = (config.nameCol || '').toString().trim().toUpperCase();
  out.nameHeader = String(config.nameHeader || '').trim();

  // カンマ区切りの入力（半角, 全角， 日本語、）を配列へ正規化
  function splitList_(s) {
    var str = String(s == null ? '' : s);
    if (!str.trim()) return [];
    return str.split(/[,，、]/).map(function (x) { return String(x || '').trim(); }).filter(function (x) { return x; });
  }

  function parseColArray(val, expected) {
    var out = [];
    if (Array.isArray(val)) {
      val.forEach(function (v) {
        out = out.concat(splitList_(v));
      });
      return out;
    }
    if (typeof val === 'string') {
      return splitList_(val);
    }
    return [];
  }

  function parseStringArray(val) {
    var out = [];
    if (Array.isArray(val)) {
      out = val.map(function (v) { return v == null ? '' : String(v); });
      return out;
    }
    if (typeof val === 'string') {
      return splitList_(val);
    }
    return [];
  }

  function parseBoolArray(val, expected) {
    var out = [];
    if (Array.isArray(val)) {
      for (var i = 0; i < val.length; i++) {
        out.push(!!val[i]);
      }
    }
    if (expected) {
      while (out.length < expected) out.push(false);
      if (out.length > expected) out = out.slice(0, expected);
    }
    return out;
  }

  function normalizeMergeRules_(mr) {
    var outMr = {};
    if (!mr || typeof mr !== 'object') return outMr;
    for (var kk in mr) {
      if (!mr.hasOwnProperty(kk)) continue;
      var key = String(kk || '').trim().toUpperCase();
      if (!key) continue;
      var val = mr[kk];
      if (val == null) continue;
      var rule = String(val).trim();
      if (!rule) continue;
      outMr[key] = rule;
    }
    return outMr;
  }

  out.displayCols = parseColArray(config.displayCols, null).map(function (c) { return c.toUpperCase(); });
  out.displayHeaders = parseStringArray(config.displayHeaders);
  // charCountCols: DISPLAY_COLS と同じパーサーでOK（カンマ区切り、空は除外、大文字化）
  // A方式なので、displayColsに無い列を弾く（server側で防御）
  var charCountColsRaw = parseColArray(config.charCountCols, null).map(function (c) { return c.toUpperCase(); });
  out.charCountCols = charCountColsRaw.filter(function (c) { return c && out.displayCols.indexOf(c) >= 0; });
  out.scoreCols = (Array.isArray(config.scoreCols) ? config.scoreCols.map(function(c){return String(c || '').trim();}) : parseColArray(config.scoreCols,5)).map(function(c){return c.toUpperCase();});
  out.scoreHeaders = parseStringArray(config.scoreHeaders);
  out.colChecks = parseBoolArray(config.colChecks, 5);
  out.startFromLastRow = !!config.startFromLastRow;
  // UI上部の項目名（スロット1〜5）
  out.slotLabels = parseStringArray(config.slotLabels);
  out.commentCol = (config.commentCol || '').toString().trim().toUpperCase();
  out.commentHeader = String(config.commentHeader || '').trim();
  out.ruleOutputSlots = scoringLegacyNormalizeRuleOutputSlots_(config.ruleOutputSlots);
  out.flushShortcut = String(config.flushShortcut || out.flushShortcut || 'Ctrl+S').trim();

  // 旧互換用。v1.0.0候補の公開仕様では使用しない。
  out.mergeRules = normalizeMergeRules_(config.mergeRules);

  // displayCols / displayHeaders を5に正規化
  if (out.displayCols.length > 5) {
    out.displayCols = out.displayCols.slice(0, 5);
  }
  while (out.displayCols.length < 5) {
    out.displayCols.push('');
  }
  if (out.displayHeaders.length > 5) {
    out.displayHeaders = out.displayHeaders.slice(0, 5);
  }
  while (out.displayHeaders.length < 5) {
    out.displayHeaders.push('');
  }

  // 正規化：可変長（0..5）を受け入れ、5にパディング
  // 過剰は切り捨て（8個互換含む）
  if (out.scoreCols.length > 5) {
    out.scoreCols = out.scoreCols.slice(0, 5);
  }

  // 不足は空で補完
  while (out.scoreCols.length < 5) {
    out.scoreCols.push('');
  }
  // 統合ルールは廃止。採点列の重複は保存時エラー。
  scoringLegacyAssertUniqueScoreCols_(out.scoreCols);

  // scoreHeaders も 5 に正規化
  if (out.scoreHeaders.length > 5) {
    out.scoreHeaders = out.scoreHeaders.slice(0, 5);
  }
  while (out.scoreHeaders.length < 5) {
    out.scoreHeaders.push('');
  }

  // colChecks も 5 に正規化（不足はfalseで補完、過剰は切り捨て）
  if (out.colChecks.length > 5) {
    out.colChecks = out.colChecks.slice(0, 5);
  }
  while (out.colChecks.length < 5) {
    out.colChecks.push(false);
  }

  // slotLabels も 5 に正規化（不足は空で補完、過剰は切り捨て）
  if (out.slotLabels.length > 5) {
    out.slotLabels = out.slotLabels.slice(0, 5);
  }
  while (out.slotLabels.length < 5) {
    out.slotLabels.push('');
  }

  // commentTemplate（合計点3段階）の検証・デフォルト補完
  var def = scoringLegacyGetDefaultConfig_().commentTemplate;
  var tmpl = config.commentTemplate || {};
  out.commentTemplate = {
    type: tmpl.type || def.type,
    highThreshold: Number(tmpl.highThreshold || def.highThreshold),
    midThreshold: Number(tmpl.midThreshold || def.midThreshold)
  };

  var props = scoringLegacyGetScriptProps_();

  // 未選択も空文字で保持し、エクスポート・バックアップの形式を揃える。

  scoringWriteConfig_(props, out);
  return out;
}

/**
 * slotLabels（UI上部の項目名）だけを更新する
 * - 設定モーダルの未保存変更を巻き込まないための専用API
 * @param {Array<string>|string} slotLabels - 5枠分（配列推奨、文字列の場合はカンマ区切り）
 * @return {Object} 更新後のconfig
 */
function scoringLegacyApiSetSlotLabels_(slotLabels) {
  var props = scoringLegacyGetScriptProps_();
  var existingJson = props.getProperty('TURRET_SCORING_CONFIG');
  var existing = null;
  try {
    existing = existingJson ? JSON.parse(existingJson) : null;
  } catch (e) {
    existing = null;
  }
  if (!existing || typeof existing !== 'object') {
    existing = {};
  }
  // 旧キー検出でエラー（互換性なし）
  scoringLegacyAssertNoDeprecatedKeys_(existing);

  // slotLabels のみ更新（他のキーは一切触らない）
  if (Array.isArray(slotLabels)) {
    existing.slotLabels = slotLabels.map(function (v) { return v == null ? '' : String(v); });
  } else {
    existing.slotLabels = String(slotLabels == null ? '' : slotLabels).split(',').map(function (s) { return String(s).trim(); });
  }
  // 長さ5に正規化
  if (existing.slotLabels.length > 5) existing.slotLabels = existing.slotLabels.slice(0, 5);
  while (existing.slotLabels.length < 5) existing.slotLabels.push('');

  scoringWriteConfig_(props, existing);
  return scoringLegacyApiGetConfig_();
}

/**
 * 初期データ取得
 * @param {{sheetName:string,startRow:number}} params
 */
function scoringLegacyApiGetInitData_(params,snapshot,config) {
  var cfg = config || scoringLegacyApiGetConfig_();
  var sheetName = params && params.sheetName ? params.sheetName : (cfg.sheetName || '');
  var startRow = params && params.startRow ? Number(params.startRow) : cfg.startRow || 2;
  if (startRow < 1) startRow = 1;

  // 表示ヘッダ行（未指定/不正は 1）。開始行とは独立。
  var headerRow = Number(cfg && cfg.headerRow);
  if (!isFinite(headerRow) || headerRow < 1) headerRow = 1;
  // 応答内の config と整合させる（旧設定が headerRow を持たない場合の互換・表示用）
  cfg.headerRow = headerRow;

  var sheet = snapshot ? snapshot.sheet : scoringLegacyGetSheetByName_(sheetName);
  var lastRow = snapshot ? snapshot.lastRow : sheet.getLastRow();
  var lastCol = snapshot ? snapshot.lastCol : sheet.getLastColumn();
  var headerValuesAll = snapshot ? snapshot.values[headerRow-1] || [] : lastCol > 0 ? sheet.getRange(headerRow, 1, 1, lastCol).getValues()[0] : [];
  var headerMeta = scoringLegacyBuildHeaderMeta_(headerValuesAll);

  // ルール出力枠を正規化してから、ヘッダ名→列記号の解決を行う
  cfg.ruleOutputSlots = scoringLegacyNormalizeRuleOutputSlots_(cfg.ruleOutputSlots);
  scoringLegacyApplyHeaderResolutionToConfig_(cfg, headerMeta);

  if (lastRow < startRow) {
    return {
      sheetName: sheet.getName(),
      startRow: startRow,
      headerRow: headerRow,
      rows: [],
      config: cfg,
      headers: [],
      allHeaders: headerMeta && headerMeta.list ? headerMeta.list : []
    };
  }

  // 必要列のインデックス算出
  var indices = [];
  var colMap = { nameCol: null, display: [], score: [], commentCol: null, ruleOutputs: [] };

  if (cfg.nameCol) {
    var idxName = scoringLegacyColA1ToIndex_(cfg.nameCol);
    colMap.nameCol = idxName;
    indices.push(idxName);
  }
  cfg.displayCols.forEach(function (c) {
    if (c && c.trim()) {
      var idx = scoringLegacyColA1ToIndex_(c);
      colMap.display.push(idx);
      indices.push(idx);
    } else {
      // 未使用枠はnullとして記録（位置合わせ用）
      colMap.display.push(null);
    }
  });
  cfg.scoreCols.forEach(function (c) {
    if (c && c.trim()) {
      var idx = scoringLegacyColA1ToIndex_(c);
      colMap.score.push(idx);
      indices.push(idx);
    } else {
      // 未使用枠（空文字）はnullとして記録
      colMap.score.push(null);
    }
  });
  if (cfg.commentCol) {
    var idxCom = scoringLegacyColA1ToIndex_(cfg.commentCol);
    colMap.commentCol = idxCom;
    indices.push(idxCom);
  }

  // ルール出力スロット（最大3）。col 指定があるものを読み取る。
  // - enabled は「編集可否（UI表示）」であり、データの読み取り/書き込み可否とは切り離す
  // ※返却する row.ruleOutputs はスロット数（最大3）に合わせて配列化し、未使用は '' とする。
  var ruleSlots = scoringLegacyNormalizeRuleOutputSlots_(cfg.ruleOutputSlots);
  // cfgに正規化結果を反映（UI側の型ブレ対策）
  cfg.ruleOutputSlots = ruleSlots;
  for (var rs = 0; rs < 3; rs++) {
    if (ruleSlots[rs] && ruleSlots[rs].col) {
      var idxRule = scoringLegacyColA1ToIndex_(ruleSlots[rs].col);
      colMap.ruleOutputs.push(idxRule);
      indices.push(idxRule);
    } else {
      colMap.ruleOutputs.push(null);
    }
  }

  indices.sort(function (a, b) { return a - b; });

  // 空のindicesリストに対応（すべてのスコア列が未使用等）
  if (indices.length === 0) {
    return {
      sheetName: sheet.getName(),
      startRow: startRow,
      headerRow: headerRow,
      rows: [],
      config: cfg,
      headers: [],
      allHeaders: headerMeta && headerMeta.list ? headerMeta.list : []
    };
  }

  var minCol = indices[0];
  var maxCol = indices[indices.length - 1];
  var width = maxCol - minCol + 1;

  var headerValues = headerValuesAll.slice(minCol - 1, minCol - 1 + width);
  var dataValues = snapshot ? snapshot.values.slice(startRow-1).map(function(row){return row.slice(minCol-1,maxCol);}) : sheet.getRange(startRow, minCol, lastRow - startRow + 1, width).getValues();

  // 末尾の空行をトリム（すべて空の行を後ろから削る）
  var end = dataValues.length;
  outer: while (end > 0) {
    var row = dataValues[end - 1];
    for (var i = 0; i < row.length; i++) {
      if (row[i] !== '' && row[i] !== null) break outer;
    }
    end--;
  }
  dataValues = dataValues.slice(0, end);

  function pickCols(row, idxArray) {
    return idxArray.map(function (cIdx) {
      // nullは未使用枠として空文字を返す
      if (cIdx === null) return '';
      // 0 / false を空扱いにしない（null/undefinedのみ空）
      var v = row[cIdx - minCol];
      return scoringLegacyToClientCellValue_(v);
    });
  }

  var effectiveDisplayIdxs = [];
  var effectiveDisplayCols = [];
  for (var d = 0; d < colMap.display.length; d++) {
    if (colMap.display[d] != null) {
      effectiveDisplayIdxs.push(colMap.display[d]);
      effectiveDisplayCols.push(cfg.displayCols[d]);
    }
  }

  var rows = dataValues.map(function (row, i) {
    var rowNumber = startRow + i;
    var name = '';
    if (colMap.nameCol) {
      var vName = row[colMap.nameCol - minCol];
      name = scoringLegacyToClientCellValue_(vName);
    }
    var displays = pickCols(row, effectiveDisplayIdxs);
    var scores = pickCols(row, colMap.score);
    var comment = '';
    if (colMap.commentCol) {
      var vCom = row[colMap.commentCol - minCol];
      comment = scoringLegacyToClientCellValue_(vCom);
    }
    var ruleOutputs = pickCols(row, colMap.ruleOutputs);
    // 後方互換: commentCol 未指定だが ruleOutputs[0] がある場合は comment に反映
    if (!colMap.commentCol && ruleOutputs && ruleOutputs.length) {
      comment = ruleOutputs[0];
    }
    var rowData = {
      rowNumber: rowNumber,
      name: name,
      displays: displays,
      scores: scores,
      comment: comment,
      ruleOutputs: ruleOutputs
    };
    return rowData;
  });

  // 表示用ヘッダ（DISPLAY_COLS 分だけ）
  var headers = effectiveDisplayCols.map(function (c, idx) {
    var colIdx = effectiveDisplayIdxs[idx];
    var headerText = '';
    if (colIdx != null) {
      headerText = scoringLegacyToClientCellValue_(headerValues[colIdx - minCol]);
    }
    return { col: c, header: headerText };
  });

  return {
    sheetName: sheet.getName(),
    startRow: startRow,
    headerRow: headerRow,
    rows: rows,
    config: cfg,
    headers: headers,
    allHeaders: headerMeta && headerMeta.list ? headerMeta.list : []
  };
}

/**
 * 1行保存
 * @param {{sheetName:string,rowNumber:number,scores:*,comment:string}} payload
 */

/**
 * 複数行保存（連続行をまとめて送っても、行単位で安全に処理）
 * @param {{sheetName:string,rows:Array<{rowNumber:number,scores:*,comment?:string,ruleOutputs?:*}>}} payload
 */

/**
 * 1行分のpayloadを正規化
 * @param {{rowNumber:number,scores:*,comment?:string,ruleOutputs?:*}} payload
 * @param {*} cfg
 * @return {{rowNumber:number,scores:Array,comment:string,ruleOutputs:Array<string>}}
 */
function scoringLegacyNormalizeRowPayload_(payload, cfg) {
  if (!payload) throw new Error('row payload が空です');
  var rowNumber = Number(payload.rowNumber);
  if (!rowNumber || rowNumber < 1) {
    throw recoveryError_('SCORE_ROW', "rowNumber が不正です。");
  }

  var scores = payload.scores || [];
  if (!Array.isArray(scores) || scores.length !== cfg.scoreCols.length) {
    throw new Error('scores の配列長が SCORE_COLS と一致しません');
  }

  // 後方互換: payload.comment は従来通り受け入れる
  // 新仕様: payload.ruleOutputs（最大3）を受け取り、cfg.ruleOutputSlots に従って書き込む
  var ruleOutputs = Array.isArray(payload.ruleOutputs) ? payload.ruleOutputs : null;
  var comment = payload.comment != null ? String(payload.comment) : '';
  if (ruleOutputs && ruleOutputs.length) {
    // payload.comment が未指定でも slot1 を comment として扱う（既存UI互換）
    if (payload.comment == null) {
      comment = ruleOutputs[0] != null ? String(ruleOutputs[0]) : '';
    }
  }

  return {
    rowNumber: rowNumber,
    scores: scores,
    comment: comment,
    ruleOutputs: ruleOutputs
  };
}

/** 保存リクエストごとに、共通の列設定を一度だけ確定する。 */
function scoringColumnPlan_(cfg) {
  scoringLegacyAssertUniqueScoreCols_(cfg.scoreCols);
  return {
    scores:cfg.scoreCols.map(function(col){return col && col.trim() ? scoringLegacyColA1ToIndex_(col) : 0;}),
    comment:cfg.commentCol ? scoringLegacyColA1ToIndex_(cfg.commentCol) : 0,
    outputs:scoringLegacyNormalizeRuleOutputSlots_(cfg.ruleOutputSlots).map(function(slot){return slot.col ? scoringLegacyColA1ToIndex_(slot.col) : 0;})
  };
}

function scoringRowCells_(plan,row) {
  const cells=new Map();
  plan.scores.forEach(function(col,i){
    const value=row.scores[i];
    if(col && value!=='' && value!=null && String(value).trim()!=='')cells.set(col,value);
  });
  if(plan.comment)cells.set(plan.comment,row.comment);
  plan.outputs.forEach(function(col,i){
    if(!col)return;
    const value=row.ruleOutputs && i<row.ruleOutputs.length ? row.ruleOutputs[i] : i===0 ? row.comment : '';
    cells.set(col,value==null ? '' : String(value));
  });
  return Array.from(cells,function(pair){return {col:pair[0],value:pair[1]};}).sort(function(a,b){return a.col-b.col;});
}

function scoringLegacyApiExportConfig_() {
  var cfg = scoringLegacyApiGetConfig_();
  // 未保存時の表示列3件も、読み込み形式の5枠へ空欄で補う。保存先は変更しない。
  cfg.displayCols = cfg.displayCols.slice();
  while (cfg.displayCols.length < 5) cfg.displayCols.push('');
  return {
    meta: {
      version: 'v0.1.0',
      exportedAt: new Date().toISOString(),
      type: 'screen-config'
    },
    config: cfg
  };
}

function scoringLegacyIsPlainObject_(v) {
  return v && typeof v === 'object' && !Array.isArray(v);
}

function scoringLegacyIsValidColA1OrEmpty_(v) {
  var s = String(v == null ? '' : v).trim();
  return s === '' || /^[A-Za-z]+$/.test(s);
}

function scoringLegacyEnsureString_(v, key) {
  if (typeof v !== 'string') {
    throw recoveryError_('SCORE_FILE');
  }
}

function scoringLegacyEnsureBool_(v, key) {
  if (typeof v !== 'boolean') {
    throw recoveryError_('SCORE_FILE');
  }
}

function scoringLegacyEnsureNumberMin_(v, key, minValue) {
  if (typeof v !== 'number' || !isFinite(v) || v < minValue) {
    throw recoveryError_('SCORE_FILE');
  }
}

function scoringLegacyEnsureStringArray_(arr, key, len) {
  if (!Array.isArray(arr)) {
    throw recoveryError_('SCORE_FILE', "インポートデータが不正です:  は配列で指定してください");
  }
  if (typeof len === 'number' && arr.length !== len) {
    throw recoveryError_('SCORE_FILE', "インポートデータが不正です:  は長さ  で指定してください");
  }
  for (var i = 0; i < arr.length; i++) {
    if (typeof arr[i] !== 'string') {
      throw recoveryError_('SCORE_FILE', 'インポートデータが不正です。設定JSONの項目・形式を確認してください。');
    }
  }
}

function scoringLegacyEnsureColArray_(arr, key, len) {
  scoringLegacyEnsureStringArray_(arr, key, len);
  for (var i = 0; i < arr.length; i++) {
    if (!scoringLegacyIsValidColA1OrEmpty_(arr[i])) {
      throw recoveryError_('SCORE_FILE', 'インポートデータが不正です。設定JSONの項目・形式を確認してください。');
    }
  }
}

function scoringLegacyValidateMergeRulesStrict_(mergeRules) {
  if (!scoringLegacyIsPlainObject_(mergeRules)) {
    throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: mergeRules はオブジェクトで指定してください');
  }
  for (var col in mergeRules) {
    if (!mergeRules.hasOwnProperty(col)) continue;
    if (!scoringLegacyIsValidColA1OrEmpty_(col) || !String(col).trim()) {
      throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: mergeRules のキーは列記号で指定してください');
    }
    if (typeof mergeRules[col] !== 'string' || !String(mergeRules[col]).trim()) {
      throw recoveryError_('SCORE_FILE');
    }
  }
}

function scoringLegacyValidateRuleOutputSlotsStrict_(slots) {
  if (!Array.isArray(slots)) {
    throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: ruleOutputSlots は配列で指定してください');
  }
  if (slots.length > 3) {
    throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: ruleOutputSlots は最大3件です');
  }
  for (var i = 0; i < slots.length; i++) {
    var s = slots[i];
    if (!scoringLegacyIsPlainObject_(s)) {
      throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: ruleOutputSlots[' + i + '] はオブジェクトで指定してください');
    }
    var allowed = { target: true, col: true, enabled: true, header: true };
    for (var key in s) {
      if (s.hasOwnProperty(key) && !allowed[key]) {
        throw recoveryError_('SCORE_FILE');
      }
    }
    scoringLegacyEnsureString_(s.target, 'ruleOutputSlots[' + i + '].target');
    scoringLegacyEnsureString_(s.col, 'ruleOutputSlots[' + i + '].col');
    scoringLegacyEnsureString_(s.header, 'ruleOutputSlots[' + i + '].header');
    scoringLegacyEnsureBool_(s.enabled, 'ruleOutputSlots[' + i + '].enabled');
    if (!scoringLegacyIsValidColA1OrEmpty_(s.col)) {
      throw recoveryError_('SCORE_FILE', 'インポートデータが不正です。設定JSONの項目・形式を確認してください。');
    }
  }
}

function scoringLegacyValidateCommentTemplateStrict_(commentTemplate) {
  if (!scoringLegacyIsPlainObject_(commentTemplate)) {
    throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: commentTemplate はオブジェクトで指定してください');
  }
  var allowed = { type: true, highThreshold: true, midThreshold: true };
  for (var key in commentTemplate) {
    if (commentTemplate.hasOwnProperty(key) && !allowed[key]) {
      throw recoveryError_('SCORE_FILE');
    }
  }
  scoringLegacyEnsureString_(commentTemplate.type, 'commentTemplate.type');
  scoringLegacyEnsureNumberMin_(commentTemplate.highThreshold, 'commentTemplate.highThreshold', 0);
  scoringLegacyEnsureNumberMin_(commentTemplate.midThreshold, 'commentTemplate.midThreshold', 0);
}

function scoringLegacyValidateImportedConfigStrict_(cfg) {
  if (!scoringLegacyIsPlainObject_(cfg)) {
    throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: config はオブジェクトで指定してください');
  }
  scoringLegacyAssertNoDeprecatedKeys_(cfg);

  var defaults = scoringLegacyGetDefaultConfig_();
  var allowedKeys = {};
  for (var k in defaults) {
    if (defaults.hasOwnProperty(k)) allowedKeys[k] = true;
  }

  for (var key in cfg) {
    if (cfg.hasOwnProperty(key) && !allowedKeys[key]) {
      throw recoveryError_('SCORE_FILE');
    }
  }
  for (var req in allowedKeys) {
    if (req !== 'lessonDateHeader' && allowedKeys.hasOwnProperty(req) && !cfg.hasOwnProperty(req)) {
      throw recoveryError_('SCORE_FILE');
    }
  }

  scoringLegacyEnsureString_(cfg.ruleTemplateId, 'config.ruleTemplateId');
  scoringLegacyEnsureString_(cfg.sheetName, 'config.sheetName');
  scoringLegacyEnsureNumberMin_(cfg.startRow, 'config.startRow', 1);
  scoringLegacyEnsureNumberMin_(cfg.headerRow, 'config.headerRow', 1);
  scoringLegacyEnsureString_(cfg.nameCol, 'config.nameCol');
  scoringLegacyEnsureString_(cfg.nameHeader, 'config.nameHeader');
  scoringLegacyEnsureColArray_(cfg.displayCols, 'config.displayCols', 5);
  scoringLegacyEnsureStringArray_(cfg.displayHeaders, 'config.displayHeaders', 5);
  scoringLegacyEnsureColArray_(cfg.charCountCols, 'config.charCountCols');
  scoringLegacyEnsureColArray_(cfg.scoreCols, 'config.scoreCols', 5);
  scoringLegacyAssertUniqueScoreCols_(cfg.scoreCols);
  scoringLegacyEnsureStringArray_(cfg.scoreHeaders, 'config.scoreHeaders', 5);
  scoringLegacyValidateMergeRulesStrict_(cfg.mergeRules);
  if (!Array.isArray(cfg.colChecks) || cfg.colChecks.length !== 5) {
    throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: config.colChecks は長さ5の配列で指定してください');
  }
  for (var i = 0; i < cfg.colChecks.length; i++) {
    scoringLegacyEnsureBool_(cfg.colChecks[i], 'config.colChecks[' + i + ']');
  }
  scoringLegacyEnsureBool_(cfg.startFromLastRow, 'config.startFromLastRow');
  scoringLegacyEnsureStringArray_(cfg.slotLabels, 'config.slotLabels', 5);
  scoringLegacyEnsureString_(cfg.commentCol, 'config.commentCol');
  scoringLegacyEnsureString_(cfg.commentHeader, 'config.commentHeader');
  if (!scoringLegacyIsValidColA1OrEmpty_(cfg.nameCol)) {
    throw recoveryError_('SCORE_LETTER', 'インポートデータが不正です: config.nameCol は列記号（A, AA など）で指定してください');
  }
  if (!scoringLegacyIsValidColA1OrEmpty_(cfg.commentCol)) {
    throw recoveryError_('SCORE_LETTER', 'インポートデータが不正です: config.commentCol は列記号（A, AA など）で指定してください');
  }
  scoringLegacyValidateRuleOutputSlotsStrict_(cfg.ruleOutputSlots);
  scoringLegacyEnsureString_(cfg.flushShortcut, 'config.flushShortcut');
  scoringLegacyValidateCommentTemplateStrict_(cfg.commentTemplate);
}

function scoringLegacyBackupCurrentConfig_() {
  var props = scoringLegacyGetScriptProps_();
  var current = props.getProperty('TURRET_SCORING_CONFIG');
  if (current && String(current).trim()) {
    props.setProperty(SCORING_CONFIG_BACKUP_KEY, current);
  }
}

/**
 * 画面上設定をインポート（CONFIGを上書き）
 * @param {{meta?:Object, config:Object}} payload
 * @return {Object} 保存後の設定
 */
function scoringLegacyApiImportConfig_(payload) {
  var imported = scoringParseImportedConfig_(payload);
  scoringLegacyBackupCurrentConfig_();
  var props = scoringLegacyGetScriptProps_();
  scoringWriteConfig_(props, imported);
  return scoringLegacyApiGetConfig_();
}

/** 旧採点JSONの検証を、保存せずに実行する。 */
function scoringParseImportedConfig_(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('インポートデータが不正です');
  }

  var imported = null;
  if (payload.config && typeof payload.config === 'object') {
    if (payload.meta !== undefined && !scoringLegacyIsPlainObject_(payload.meta)) {
      throw recoveryError_('SCORE_FILE', 'インポートデータが不正です: meta はオブジェクトで指定してください');
    }
    for (var topKey in payload) {
      if (!payload.hasOwnProperty(topKey)) continue;
      if (topKey !== 'meta' && topKey !== 'config') {
        throw recoveryError_('SCORE_FILE');
      }
    }
    imported = payload.config;
  } else {
    // 互換: 旧形式やconfigラッパーなしのオブジェクト
    imported = payload;
  }
  if (!imported || typeof imported !== 'object') {
    throw new Error('config が見つかりません');
  }

  scoringLegacyValidateImportedConfigStrict_(imported);
  if (utf8ByteLength_(JSON.stringify(imported)) > 8000) throw recoveryError_('SCORE_SIZE', '採点設定はUTF-8で8,000バイト以内にしてください。');
  return imported;
}

/**
 * 直近バックアップから画面上設定を復元
 * @return {Object} 復元後の設定
 */
function scoringLegacyApiRestoreLatestConfigBackup_() {
  var props = scoringLegacyGetScriptProps_();
  var backup = props.getProperty(SCORING_CONFIG_BACKUP_KEY);
  var parsed;
  try {
    parsed = JSON.parse(backup);
    scoringLegacyValidateImportedConfigStrict_(parsed);
  } catch (error) {
    throw recoveryError_('SCORE_BACKUP');
  }
  scoringWriteConfig_(props, parsed);
  return scoringLegacyApiGetConfig_();
}

// 検査時に重複を検出できるよう、キー・日本語・英語の順で1項目ずつ登録する。
// 英語の単複は by の順に判定する。判定や保存には訳文を使わない。
const MESSAGE_ROWS_ = [
  ["sheet.mappingCreated","turret作成","Created by Turret"],
  ["sheet.classFallback","クラス","Class"],
  ["sheet.pasted","貼り付けました（1行下へ移動）。","Pasted. Moved down one row."],
  ["setting.configApplied","設定JSONを適用しました。自動実行は開始していません。各画面で設定を再読み込みしてください。","Settings applied. Reload your settings on each page. Automation was not started."],
  ["setting.templateApplied","設定JSONを適用しました。各画面で設定を再読み込みしてください。","Settings applied. Reload your settings on each page."],
  ["setting.responseRepair","回答表示を修復","Response status restored"],
  ["sheet.clearConfirm","確認","Confirm"],
  ["sheet.clearBlocked","送信シートの{rows}行目などに未解決の返却があります。管理画面で投稿と記録を確認し、解消してからクリアしてください。","Feedback is unresolved in rows {rows}. In Manage, check the posts and records before clearing."],
  ["sheet.evaluationMissing","「評価データ」シートが存在しません。","Grade data sheet not found."],
  ["sheet.evaluationEmpty","「評価データ」にはクリアする行がありません。","Grade data has no data rows to clear."],
  ["sheet.evaluationCleared","「評価データ」シートをクリアしました。","Grade data cleared."],
  ["sheet.evaluationConfirm","「評価データ」シートの 2 行目以降をすべて削除します。元のフォーム回答と送信シートは残ります。\nこの操作は取り消しできません。\n実行しますか？","Delete all data rows from Grade data? Original responses and Feedback posts are kept. This cannot be undone."],
  ["sheet.sendMissing","「送信シート」が存在しません。","Feedback posts sheet not found."],
  ["sheet.sendEmpty","「送信シート」にはクリアする行がありません。","Feedback posts has no data rows to clear."],
  ["sheet.sendCleared","「送信シート」をクリアしました。","Feedback posts cleared."],
  ["sheet.sendConfirm","送信シートの未送信分を含む全データ行を削除します。未送信分は自動で再作成されません。先に送信を済ませてください。履歴は残ります。未解決の返却がある場合は停止します。元に戻せません。","Delete all feedback rows, including unposted feedback? Unposted rows are not recreated automatically. Finish posting first. History is kept. Unresolved posts prevent clearing. This cannot be undone."],
  ["sheet.errorsMissing","「エラー」シートは存在しません。","Errors sheet not found."],
  ["sheet.errorsCleared","「エラー」シートを削除しました。","Errors sheet deleted."],
  ["sheet.errorsConfirm","「エラー」シートを削除します。原因そのものは解消されません。\nこの操作は取り消せません。\n実行しますか？","Delete the Errors sheet? This does not resolve the underlying issues. This cannot be undone."],
  ["notification.legacy","未採点・送信待ち・要確認は「管理」で確認してください。","In Manage, review ungraded responses, waiting posts and items that need attention."],
  ["sheet.failure.empty","メールアドレスが空のため本文を準備できません。元回答または旧評価データを確認してください。","No email address. Check the original response or legacy grade."],
  ["sheet.failure.mapping","同じメールアドレスが複数クラスに存在するため送信先クラスを特定できません。対応表シートで元シート名にクラスを割り当ててください","This email address is in multiple classes. Assign the source sheet to a class in the Response mapping sheet."],
  ["sheet.failure.mismatch","対応表のコースIDと生徒一覧が一致しません: ","Check the course ID in Response mapping against Students: "],
  ["sheet.failure.missing","生徒一覧にメールアドレスが存在しません","Email address not found in Students."],
  ["sheet.failure.excluded","このクラスの生徒は名簿で除外されています。別クラスへの振り替えは行いません。","The student is excluded from this class. No other class was used."],
  ["sheet.failure.id","生徒一覧に studentId がありません。生徒一覧取得をやり直してください","No student ID. Refresh Students."],
  ["sheet.failure.blank","返信テンプレートの結果が空になりました","The feedback template produced an empty message."],
  ["sheet.failure.required","送信に必要な値が不足しています: ","Missing values required for posting: "],
  ["sheet.failure.origin","有効な元SS_ID・元シート名・元行番号（2以上の整数）","valid source spreadsheet ID, sheet name and row number (2 or higher)"],
  ["sheet.failure.duplicate","同じ元回答の送信行が複数あります。Classroomの投稿と各行を確認してください。","Multiple rows refer to the same response. Check the Classroom post and each row."],
  ["sheet.failure.source","回答の返却状況と送信先クラスを照合してください。","Check the posting status of the response and the destination class."],
  ["sheet.failure.roster","生徒が名簿から削除・除外されたか、studentIdが変更されています。宛先を確認してください。","The student was removed or excluded, or the student ID changed. Check the recipient."],
  ["sheet.failure.changed","名簿の重複・変更を確認してください。","Check for duplicate or changed roster entries."],
  ["sheet.failure.duplicateHeader","重複ヘッダ: ","Duplicate headers: "],
  ["sheet.failure.missingHeader","不足ヘッダ: ","Missing headers: "],
  ["sheet.failure.record","Classroom投稿は成功。投稿ID: {id}。送信状態の保存を確認してください。","Classroom post created. Post ID: {id}. Check whether the posting status was saved."],
  ["sheet.failure.retry","Classroomの利用制限です。時間をおいて未送信分を確認してください。","Classroom rate limit reached. Wait before reviewing unposted feedback."],
  ["sheet.failure.denied","Classroomに投稿できません。権限と宛先を確認してください。","Classroom rejected the post. Check permissions and the recipient."],
  ["sheet.failure.unknown","投稿結果は不明です。Classroomで確認し、管理で投稿を確認してください。","Posting unconfirmed. Check Classroom, then open Manage → Check post."],
  ["sheet.failure.update","回答の送信状態を書き込めません。元回答と送信先を確認してください。","Could not update the response status. Check the original response and recipient."],
  ["sheet.failure.response","Form更新","Update response"],
  ["setting.newReflection","{class_label} 授業の振り返り","{class_label} Lesson reflection"],
  ["setting.newResponses","フォーム回答","Form responses"],
  ["setting.newEmail","メールアドレス","Email Address"],
  ["setting.newName","名前","Name"],
  ["setting.newStatus","送信状態","Posting status"],
  ["notification.alertSubject","【Turret】個別返却の確認が必要です","[Turret] Check student feedback"],
  ["notification.CONFLICT","投稿IDや送信記録に不整合があります。該当行の送信を停止しました。再送しないでください。","Post IDs or records conflict. Turret stopped posting the affected rows. Do not resend."],
  ["notification.MISMATCH","投稿IDと公開状態・宛先を照合できませんでした。再送せず、Classroomで投稿先を確認してください。","The post ID, publication state or recipient could not be verified. Check the recipient in Classroom. Do not resend."],
  ["notification.failed","同じ自動処理が連続して失敗しています。","The same automated task failed repeatedly."],
  ["notification.ownerNext","管理画面の「管理」で実行履歴と送信記録を確認してください。","In Manage, review the automation history and feedback records."],
  ["notification.asOf","確認時刻 {time}（日本時間）","Checked at {time} JST"],
  ["notification.totals","【Turret】{title}","[Turret] {title}"],
  ["notification.attention","運用の確認が必要です","Check Turret"],
  ["notification.fallbackClass","回答クラス","Class"],
  ["notification.separator","・",", "],
  ["notification.grade","採点画面で未採点の回答を採点してください。","Grade these responses in Grading."],
  ["notification.waitingAuto","次回の自動返却を待つ（操作不要）","Wait for the next scheduled run. No action is needed."],
  ["notification.verifyAuto","次回の自動照合を待つ（操作不要）","Wait for the next automatic check. No action is needed."],
  ["notification.automation","設定 → 自動実行で稼働状況を確認してください。","Check Settings → Automation."],
  ["notification.limited","利用制限が解除されるまで待ってください。","Wait until the rate limit clears."],
  ["notification.previous","前回の自動返却停止時　再処理対象 {count}件（利用制限で未投稿 1件、未着手 {untouched}件）。","Last stopped run. Remaining: {count}. Rate limited: 1. Not attempted: {untouched}."],
  ["notification.conflict","返却記録の矛盾","Conflicting feedback records"],
  ["notification.action.conflict","再送せず、管理で送信記録を確認してください。","Do not resend. Review feedback records in Manage."],
  ["notification.verify","投稿IDの照合待ち","Post IDs awaiting verification"],
  ["notification.action.verify","管理で「投稿IDを再照合」を選んでください。再送はしません。","In Manage, select Recheck post IDs. This does not resend feedback."],
  ["notification.unknown","投稿結果不明","Posting unconfirmed"],
  ["notification.action.unknown","Classroomで確認し、管理 → 投稿を確認を開きます。投稿があれば「投稿済みとして記録する」で記録だけを直します。投稿がないと確認した場合のみ「この1件だけ再送」を選びます。判断できなければ「保留にする」を選び、後で同じ場所から再開してください。自動では再送しません。","Check Classroom, then open Manage → Check post. If the post exists, choose “Mark as posted” to update the record without sending. If you’ve confirmed there is no post, choose “Resend this post only.” If unsure, choose “Decide later” and return to Manage → Check post. Turret won’t resend automatically."],
  ["notification.error","投稿エラー","Posting errors"],
  ["notification.action.error","権限と宛先を確認し、原因を解消してください。未投稿と確認するまでは再送しないでください。","Check permissions and recipients. Fix the cause and confirm the post is absent before retrying."],
  ["notification.save","保存途中","Partially saved grades"],
  ["notification.action.save","採点画面で点数と講評を確認し、下書きがなければ再入力して「まとめて保存」を押してください。","In Grading, check scores and comments. Re-enter missing changes if there’s no draft, then select Save all."],
  ["notification.duplicate","重複","Repeat submissions"],
  ["notification.action.duplicate","採点画面で授業回ごとに採用する回答を選んでください。決めるまで返却は保留です。","In Grading, choose one response per class session. Feedback stays on hold until you decide."],
  ["notification.date","授業日不明","Missing class dates"],
  ["notification.action.date","回答シートで授業日を確認し、誤記だけを直してください。","Check class dates in the response sheet. Correct only typos."],
  ["notification.mapping","対応先不明","Missing class mappings"],
  ["notification.action.mapping","回答先とクラスの割り当てを確認してください。","Check the class assigned to each response sheet."],
  ["notification.roster","宛先不備","Recipient issues"],
  ["notification.action.roster","名簿とクラスを確認してください。","Check the roster and class."],
  ["notification.body","返信本文なし","Missing feedback"],
  ["notification.action.body","メッセージ設定を確認してください。","Check the message in Settings."],
  ["notification.header","必要列不足","Missing columns"],
  ["notification.action.header","回答タブの見出しを確認してください。","Check the column headers on the response tab."],
  ["notification.other","要確認","Needs review"],
  ["notification.action.other","原因を特定できません。管理で確認してください。","The cause is unclear. Open Manage to investigate."],
  ["notification.publication","資料の予約確認","Scheduled materials to check"],
  ["notification.action.publication","管理画面の「設定 → 資料を投稿」で、再確認の予定と通信状況を確認してください。","Check the connection and next check time under Settings → Post materials."],
  ["notification.orphan","元回答のない問題","Missing original responses"],
  ["notification.action.orphan","管理で送信記録を確認してください。","Check feedback records in Manage."],
  ["notification.failures","自動実行の問題","Automation issues"],
  ["notification.action.failures","管理で直近の実行結果と停止理由を確認してください。","In Manage, check the latest runs and why they stopped."],
  ["notification.ungraded","未採点{count}件",{"by":["count"],"forms":{"one":"{count} ungraded response","other":"{count} ungraded responses"}}],
  ["notification.waiting","送信待ち{count}件",{"by":["count"],"forms":{"one":"{count} post waiting","other":"{count} posts waiting"}}],
  ["notification.review","要確認{count}件",{"by":["count"],"forms":{"one":"{count} item to check","other":"{count} items to check"}}],
  ["notification.sets","重複{count}件（同じ生徒・授業日の回答を1組として集計）",{"by":["count"],"forms":{"one":"{count} set of repeat submissions","other":"{count} sets of repeat submissions"}}],
  ["notification.count","{label}{count}件","{label}: {count}"],
  ["sheet.menu.admin","管理画面","Settings"],
  ["sheet.menu.grading","採点画面","Grading"],
  ["sheet.menu.templatesLink","採点テンプレ作成画面","Grading templates"],
  ["sheet.menu.active","接続するスプシのメニューから実行してください。","Open the Turret menu in the spreadsheet you want to connect."],
  ["sheet.menu.opening","{screen}を別のタブで開いています。開かない場合は下のリンクを押してください。","Opening {screen} in a new tab. If it doesn’t open, use the link below."],
  ["sheet.menu.open","{screen}を開く","Open {screen}"],
  ["sheet.menu.url","WebアプリのURL","Web app URL"],
  ["sheet.menu.copy","URLをコピー","Copy URL"],
  ["sheet.menu.copied","コピーしました","Copied"],
  ["sheet.menu.manual","選択したURLを Ctrl+C / ⌘C でコピーしてください","Press Ctrl+C or ⌘C to copy the selected URL."],
  ["sheet.menu.blocked","自動で開けませんでした。下のリンクから{screen}を開いてください。","Use the link below to open {screen}."],
  ["sheet.menu.connected","このスプシを接続しました。公開したWeb管理画面を一度開くと、ここに正しいURLが登録されます。","This spreadsheet is connected. Open the deployed web app once to register its URL here."],
  ["sheet.menu.deploy","Apps Scriptの「デプロイ → デプロイを管理」でWebアプリのURLを開いてください。未公開なら「新しいデプロイ → ウェブアプリ」で作成します。","In Apps Script, choose Deploy → Manage deployments and open the web app URL. To deploy for the first time, choose New deployment → Web app."],
  ["sheet.menu.access","次のユーザーとして実行：自分 ／ アクセスできるユーザー：自分のみ","Execute as: Me / Who has access: Only myself"],
  ["sheet.menu.owner","この管理画面はデプロイした管理者本人として開いてください。","Open this page with the account that deployed Turret."],
  ["sheet.menu.gradeFailed","成績出力の確認ができませんでした","Couldn’t check grades"],
  ["sheet.menu.gradeUnknown","成績出力で設定と権限を確認し、情報更新してください。","Check your settings and permissions in Grade export, then select Refresh."],
  ["sheet.menu.count","要確認 {count}件。色の付いた授業日を確認してください。","Class dates to check: {count}. Review highlighted dates."],
  ["sheet.menu.none","授業日の要確認 0件。","No class dates need review."],
  ["common.menuLanguage","シートのメニュー言語はスプレッドシートを開き直すと変わります。","Reopen the spreadsheet to update the menu language."],
  ["sheet.menu.refresh","成績出力の「出力前チェック」で情報更新してから再実行してください。","In Grade export → Check grades, select Refresh before trying again."],
  ["sheet.menu.selectColumns","先に成績出力の対象と列を設定してください。","Set the classes and columns in Grade export first."],
  ["sheet.menu.responses","成績出力の回答シートを開いてください。","Open a response sheet included in Grade export."],
  ["sheet.menu.excluded","この回答シートは成績出力の対象外です。","This sheet isn’t included in Grade export."],
  ["sheet.menu.mappings","回答シートの列とクラスの対応を確認してください。","Check the response columns and class mappings."],
  ["sheet.menu.repeat","同日重複の回答行を選択してください。複数回の授業は出力前チェックで割り当ててください。","Select a repeat submission. For multiple sessions, assign responses in Check grades."],
  ["sheet.menu.extraRow","授業予定外の回答行を選択してください。","Select a response outside the schedule."],
  ["sheet.menu.action","操作を確認してください。","Check the selected action."],
  ["sheet.menu.selectRow","回答を1行選択してください。","Select one response row."],
  ["sheet.greeting","{name}さんへ(個別メッセージ)","To {name} (private message)"],
  ["sheet.feedbackTitle","{name}さんへの返却","Feedback for {name}"],
  ["scoring.copy.daysLate","{count}日遅れ",{"by":["count"],"forms":{"one":"{count} day late","other":"{count} days late"}}],
  ["scoring.copy.daysEarly","{count}日前の提出",{"by":["count"],"forms":{"one":"{count} day early","other":"{count} days early"}}],
  ["scoring.copy.seconds","{count}秒後に再試行します。",{"by":["count"],"forms":{"one":"{count} second.","other":"{count} seconds."}}],
  ["templates.copy.rowsHeadersSkipped","{count}行（見出し{headers}行を除外）。確認後「末尾に追加」を押してください。",{"by":["count"],"forms":{"one":"{count} row. Header rows skipped: {headers}. Review the data and select Append rows.","other":"{count} rows. Header rows skipped: {headers}. Review the data and select Append rows."}}],
  ["templates.copy.rowsAppendedUnsaved","{count}行を追加しました（未保存）。",{"by":["count"],"forms":{"one":"{count} row appended. Unsaved.","other":"{count} rows appended. Unsaved."}}],
  ["setting.export.changesApplied","{count}件の修正を反映しました。",{"by":["count"],"forms":{"one":"{count} change applied.","other":"{count} changes applied."}}],
  ["setting.export.eventsWillReplaceTheBaseSchedule","{count}件の予定で基準日程を更新します。先生が保存した補正・予定内の判断は保持します。",{"by":["count"],"forms":{"one":"{count} event will replace the base schedule. Saved corrections and scheduling decisions will remain.","other":"{count} events will replace the base schedule. Saved corrections and scheduling decisions will remain."}}],
  ["scoring.deprecated","古い設定項目があります。設定を確認して保存してください。","Some settings are out of date. Review and save your settings."],
  ["templates.sourceRow","({n}行)","(Row {n})"],
  ["setting.grades.number","出席番号","Student number"],
  ["setting.grades.name","名前","Name"],
  ["setting.grades.email","メールアドレス","Email address"],
  ["scoring.newerEdits","保存中の追加入力は今回の保存に含まれていません。","Newer edits were not included in this save."],
  ["scoring.write","書き込みに失敗","Write failed."],
  ["setting.grades.importName","読み込み ","Imported "],
  ["setting.grades.importAll","成績出力の新しいプリセットとして追加し、作業下書きに読み込みます。","Add a new grade export preset and load it as your working draft."],
  ["setting.grades.importLayout","出力列・並び順・クラス対応を置き換えます。補正ルールは保持します。","Replace export columns, order and class mappings. Saved corrections stay in place."],
  ["setting.grades.importRules","授業日と補正ルールを追加・統合します。競合する対象は選択してください。","Merge class dates and corrections. Choose which decisions to keep for conflicts."],
  ["setting.grades.importWarning","名簿・回答・採点結果は含みません。クラス・列の対応を確認してから出力してください。","No roster, responses or grades are included. Check classes and columns before exporting."],
  ["setting.grades.importDone","成績出力設定を読み込みました。成績出力タブで対応を確認してください。","Grade export settings loaded. Check mappings in Grade export."],
  ["setting.grades.icsFailure","ICSファイルの形式と個別の授業予定を確認してください。","Check the ICS format and expand recurring classes into individual events."],
  ["setting.grades.saveFailure","設定を保存できませんでした。入力を控え、最新の設定を再読み込みしてから内容を確認してください。","Couldn’t save settings. Copy your edits, reload saved settings and check your entries."],
  ["setting.grades.downloadFailure","出力できませんでした。出力前チェックで「情報更新」を押し、採否と保存状況を確認してください。","Couldn’t export. Select Refresh in Check grades and verify your selections and saved grades."],
  ["setting.grades.readFailure","クラス、列名とアクセス権を確認し、成績出力で再読み込みしてください。","Check classes, column names and access permissions, then reload Grade export."],
  ["setting.grades.studentUnit","人"," student"],
  ["setting.grades.classUnit","クラス","class"],
  ["setting.grades.oneRow","行","row"],
  ["setting.grades.manyRows","行","rows"],
  ["scoring.permission","スプレッドシートへのアクセス権を確認してください。","Check your access to the spreadsheet."],
  ["scoring.missingHeader","設定したヘッダがありません。列設定を確認してください。","A selected header is missing. Check column settings."],
  ["scoring.config","保存済みの採点設定を読み取れません。設定JSONを確認・復元してください。","Couldn’t read grading settings. Check and restore the settings JSON."],
  ["scoring.roster","名簿がありません。管理画面の「設定 → クラスと生徒」で「生徒を取得・更新」を押してください。","No roster. Go to Settings → Classes and students, then select Get or refresh students."],
  ["scoring.rules","ルール用シートを開けません。接続先を確認してください。","Couldn’t open the rules sheet. Check the spreadsheet connection."],
  ["scoring.list","一覧を取得できません。再読み込みしてください。","Couldn’t get the list. Select Reload."],
  ["scoring.read","回答取得の一時エラーです。「適用」で再試行してください。","Temporary loading error. Select Load to retry."],
  ["scoring.check","結果を確認できません。入力を控え、接続とシートの状態を確認してから再試行してください。","Couldn’t verify the result. Copy your edits, check the connection and sheet, then retry."],
  ["scoring.oneCharacter","字)"," character)"],
  ["common.firstSlot","枠1","slot1"],
  ["common.lastSlot","枠5","slot5"],
  ["common.totalToken","合計","sum"],
  ["setting.grades.source","{row}行","Row {row}"],
  ["setting.grades.saveTitle","採点画面で再保存","Review grading"],
  ["setting.grades.noDate","日付不明","Unknown date"],
  ["setting.grades.classMissing","対象クラスが見つかりません: {id}","Class not found • {id}"],
  ["setting.grades.duplicateEmail","名簿に同じメールの生徒が重複しています: {email}","Duplicate roster email • {email}"],
  ["setting.grades.absent","生徒一覧にない回答です。名簿を確認してください: {email}","Response not in Students. Check the roster for {email}."],
  ["setting.grades.field","先頭列「{header}」の値が回答ごとに異なります。出力値を選んでください。","Values in “{header}” vary by response. Choose one to export."],
  ["setting.grades.markFailed","色付けを更新できませんでした。","Couldn’t update the highlights."],
  ["setting.grades.calendar","対応するICS授業がありません。対応を選び直すか「ICSを使わない」を選んでください。","Choose the matching ICS event again or select Skip ICS."],
  ["setting.grades.stale","以前の個別補正後に回答が変更されました。この回答の補正を再確認してください。","The response changed after the last correction. Review the correction."],
  ["setting.grades.unknown","授業日が不明です。","Class date unknown."],
  ["setting.grades.future","授業日が提出日より後です。","The class date is after the submission date."],
  ["setting.grades.extra","ICSにない授業日です。扱いを選んでください。","This date is missing from the ICS calendar. Choose how to handle it."],
  ["setting.grades.duplicate","重複した回答の採否と授業回を選んでください。","Choose which responses to use and their class sessions."],
  ["setting.grades.multiple","この日は複数の授業があるため、回答を使う授業回を選んでください。","There were multiple sessions that day. Choose the session for this response."],
  ["setting.grades.adoption","以前の採否を見直し、この回答を使うか確認してください。","Review the previous decision and choose whether to use this response."],
  ["setting.grades.empty","生徒一覧に対象クラスがありません。生徒一覧を取得してください。","No matching class in Students. Refresh the roster."],
  ["setting.grades.mapping"," のクラス対応を「設定 → フォームを準備」の対応表で指定してください。"," — set the class mapping under Settings → Prepare forms."],
  ["setting.grades.roster"," のクラスが生徒一覧にありません。"," — class missing from Students."],
  ["setting.grades.columns"," に選択した列がないか、列名が重複しています。"," — selected columns are missing or have duplicate headers."],
  ["setting.grades.recheck","言語が変わりました。「情報更新」を押し、出力プレビューで見出しを確認してください。","Language changed. Select Refresh and check the column headers in Export preview."],
  ["templates.requestFailed","テンプレートの操作に失敗しました。編集内容を退避し、シートの変更と入力条件を確認してから再試行してください。","Template operation failed. Back up your edits, check the sheet and input restrictions, then retry."],
  ["templates.syntax","数値と比較記号を確認してください。","Check the number and comparison operator."],
  ["templates.impossible","設定した点数では成立しません。","No allowed score matches."],
  ["templates.noOutput","出力がありません。","No output text."],
  ["templates.overlap","出力が重複します。上の行を優先します。","Overlapping outputs. The earlier row wins."],
  ["templates.unreachable","上のルールが優先され、この出力は使われません。","Earlier rules always take precedence. This output is never used."],
  ["templates.limit","重複は最初の200件のみ表示します。","Only the first 200 overlaps are shown."],
  ["templates.unrestricted","制限なしの枠があるため、すべての点数は検査できません。","Unrestricted scores allow only a partial check. Gaps and combined overlaps may remain."],
  ["templates.large","組合せが多いため、点数の種類かルール数を減らしてください。","Too many combinations to check all gaps and unreachable outputs. Reduce scores or rules."],
  ["templates.gap","どのルールにも一致しない点数があります。","Some scores match no rule."],
  ["scoring.scoreColumn","枠{n}","Slot {n}"],
  ["scoring.lockColumn","{column}の入力をロック","Lock entry for {column}"],
  ["scoring.syncDraft","シートには保存しました。下書きの更新に失敗しました。画面を閉じずに確認してください。","Saved to the sheet. Couldn’t update the draft. Keep this window open and check your work."],
  ["scoring.rowNumber","{n}行 ","Row {n} "],
  ["scoring.partial","保存が途中で止まった可能性があります。「適用」で点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。","Changes may be partially saved. Select Load and check scores and comments. If there is no draft, re-enter your changes. Select Save all."],
  ["scoring.gradeConflict","シートの採点が変わりました。下書きはこのブラウザに残っています。「適用」で読み直し、点数と講評を比較してください。","Grades changed on the sheet. Your draft is still in this browser. Select Load and compare scores and comments."],
  ["scoring.unverified","元回答を特定できません。下書きを控え、「適用」で生徒と回答を確認してください。","Couldn’t verify this response. Copy your draft, then select Load and check the student and response."],
  ["scoring.invalid","列設定、テンプレートと点数を確認してください。","Check columns, the template and scores."],
  ["scoring.saveUnknown","保存結果を確認できません。「適用」でシートの内容と下書きを確認してください。","Save unconfirmed. Select Load to compare the sheet with your draft."],
  ["scoring.targetWarning","返却対象と一致しません。投稿前に管理画面の「設定 → フォームを準備」で回答先を確認してください。","This response sheet doesn’t match the feedback settings. Check it under Settings → Prepare forms before posting."],
  ["scoring.posted","Classroomに投稿済み","Posted to Classroom"],
  ["scoring.notPosted","未投稿","Not posted"],
  ["scoring.waiting","返却待ち","Waiting to post"],
  ["scoring.prepared","準備済み","Prepared"],
  ["scoring.review","要確認","Review required"],
  ["scoring.failed","投稿失敗","Posting failed"],
  ["scoring.outputNumber","出力{n}","Output {n}"],
  ["scoring.comments","講評・改善点","Comments and suggestions"],
  ["scoring.alreadyPosted","（返却済み）"," (already posted)"],
  ["scoring.hold","保留に戻しました。回答を選び直すまで返却しません。","Feedback is on hold until you choose responses again."],
  ["scoring.automatic"," 自動実行で返却条件を満たす回答を投稿します。"," Daily automation posts eligible feedback."],
  ["scoring.manual"," 自動実行は停止中です。管理画面で準備と投稿を行ってください。"," Automation is off. Prepare and post feedback in Manage."],
  ["scoring.checkAutomation"," 管理画面で自動実行の状態を確認してください。"," Check automation in Manage."],
  ["scoring.startLast","末行から開始","Start at last row"],
  ["scoring.lock","入力をロック","Lock entry"],
  ["templates.copy.aIInstructionsCopied","AI向けの説明をコピーしました。","AI instructions copied."],
  ["templates.copy.cSVWithHeadersCopied","見出し付きCSVをコピーしました。","CSV with headers copied."],
  ["templates.copy.enterUpTo500Rules","ルールは500行以内で入力してください。","Enter up to 500 rules."],
  ["templates.copy.reviewTheImportBeforeAppending","取り込み内容を確認してから追加してください。","Review the import before appending."],
  ["templates.copy.previewReady","試算しました。","Preview ready."],
  ["templates.copy.blank","（空欄）","(blank)"],
  ["templates.copy.output","出力","Output "],
  ["templates.copy.noIssuesFound","。問題は見つかりませんでした。",". No issues found."],
  ["templates.copy.fixErrorsBeforeSavingWarningsDo","。エラーは保存前に修正してください。警告は保存できます。",". Fix errors before saving. Warnings do not block saving."],
  ["templates.copy.total","件"," total"],
  ["templates.copy.partialCheck","一部のみ検査","Partial check"],
  ["templates.copy.checkComplete","検査完了","Check complete"],
  ["templates.copy.blank2","未入力","Blank"],
  ["templates.copy.slot","枠","Slot "],
  ["templates.copy.example"," 例: "," Example • "],
  ["templates.copy.detail","行）",")"],
  ["templates.copy.sheetRow","（シート"," (sheet row "],
  ["templates.copy.checking","検査しています…","Checking…"],
  ["templates.copy.savedToTheSheet","シートに保存しました。","Saved to the sheet."],
  ["templates.copy.saving","保存しています…","Saving…"],
  ["templates.copy.discardUnsavedChangesAndReloadFrom","未保存の編集を破棄して、シートから読み直しますか？","Discard unsaved changes and reload from the sheet?"],
  ["templates.copy.limitTemplatesTo500Rules","ルールは500行以内です。","Limit templates to 500 rules."],
  ["templates.copy.deleteThisTemplateTheChangeTakes","このテンプレートを削除します。シートへの反映は保存時です。","Delete this template? The change takes effect when you save to the sheet."],
  ["templates.copy.copy"," のコピー"," copy"],
  ["templates.copy.newTemplate","新しいテンプレート","New template"],
  ["templates.copy.selectAndCopyTheDisplayedText","表示された内容を選択してコピーしてください。","Select and copy the displayed text."],
  ["templates.copy.couldntCopySelectAndCopyThe","コピーできませんでした。表示された内容を選択してコピーしてください。","Couldn’t copy. Select and copy the displayed text."],
  ["templates.copy.useTheRubricAboveAndSpecify","上記の依頼内容・採点基準に従い、必要な出力の条件範囲を明確にしてください。制限なしの枠は境界値・負数・小数・未入力も考慮してください。重複させる場合は優先順位に注意してください。","Use the rubric above and specify clear ranges for each output. For unrestricted slots, consider boundaries, negative values, decimals and blanks. Respect priority where ranges overlap."],
  ["templates.copy.restrictionsAreAlreadySetInThe","入力制限はこの画面で設定済みです。CSVには含めず8列を維持してください。未使用の枠は採点画面の列設定で指定します。制限なしの枠は有限一覧として網羅性を保証できません。","Restrictions are already set in the editor. Keep them out of the eight-column CSV. Unused slots are set in Grading. Full coverage cannot be guaranteed for unrestricted scores."],
  ["templates.copy.specifyForEachSlot","枠ごとに指定してください。","Specify for each slot."],
  ["templates.copy.anyFiniteNumberIncludingZeroNegatives","制限なし（0・負数・小数を含む任意の有限数値）","Any finite number, including zero, negatives and decimals"],
  ["templates.copy.allowedScores","点数の入力制限: ","Allowed scores — "],
  ["templates.copy.usePlainTextWithoutTabsInsert","出力は普通の文章です。{firstSlot}〜{lastSlot} と {totalToken} で点数を差し込めます。合計は入力済みの枠の和です。出力セル内のタブは使わないでください。入力制限に違反した点数や数値でない入力がある場合は、現在の講評を保持してエラーを知らせます。条件不一致で空欄になる場合とは異なります。","Use plain text without tabs. Insert scores with {firstSlot} through {lastSlot} and {totalToken} for the sum of entered scores. Invalid scores trigger an error and keep existing comments. Unmatched outputs are blank."],
  ["templates.copy.aMissingScoreFailsNumericConditions","点数が未入力の場合、数値条件には一致しません。条件なしの枠は未入力でも構いません。枠同士の加算やORは書けません。必要なら複数行に分けてください。","A missing score fails numeric conditions but satisfies blank conditions. Do not combine slots with addition or OR. Use separate rows."],
  ["templates.copy.readRowsFromTheTopFor","複数行は上から評価し、出力1〜3それぞれで最初に一致した空欄でない出力を採用します。出力空欄はその出力を指定せず、次の行に進みます。0は空欄ではありません。全条件が空欄の行は常に一致します。一致しない出力は空欄にします。共通の予備文言が必要な場合は、最後に全条件が空欄の行を置いてください。","Read rows from the top. For each output, take the first nonblank matching text. A blank output skips to the next row. Zero is a value. A row with no conditions always matches. Leave unmatched outputs blank. Put any fallback text in a final row without conditions."],
  ["templates.copy.aConditionIsBlankAnyScore","条件セルは空欄（条件なし）、数値（その値と一致）、>1、>=2、<3、<=2 のいずれかです。=< と => は <= と >= に読み替えます。同じ行の条件はすべて満たす必要があります。","A condition is blank (any score), a number (exact match), >1, >=2, <3 or <=2. Treat =< and => as <= and >=. All conditions on a row must match."],
  ["templates.copy.includeAllEightColumnsInEvery","\n空欄の列も省略せず、各行を必ず8列にしてください。カンマ・改行・引用符を含むセルは半角の二重引用符で囲み、文中の二重引用符は二重にしてください。","\nInclude all eight columns in every row, even blank cells. Double-quote cells containing commas, line breaks or quotes. Double any quotes inside a quoted cell."],
  ["templates.copy.tableFormatReturnOnlyEightColumn","【表の記述ルール】\nカンマ区切り8列のCSVだけを出力してください。説明文やコードブロックは不要です。最初の行は必ず次の見出しにしてください。\n","Table format\nReturn only eight-column CSV. Omit explanations and code fences. Start with the following headers.\n"],
  ["templates.copy.slotsAndOutputsSlot1Criterion","【枠と出力の指定】\n枠1で評価する内容：「　　　」\n枠2で評価する内容：「　　　」\n枠3で評価する内容：「　　　」\n枠4で評価する内容：「　　　」\n枠5で評価する内容：「　　　」\n出力1に入れる内容：「　　　」\n出力2に入れる内容：「　　　」\n出力3に入れる内容：「　　　」\n未使用の枠・出力：「　　　」\n点数の組合せに応じた個別条件・例外：「　　　」","Slots and outputs\nSlot 1 criterion [   ]\nSlot 2 criterion [   ]\nSlot 3 criterion [   ]\nSlot 4 criterion [   ]\nSlot 5 criterion [   ]\nOutput 1 content [   ]\nOutput 2 content [   ]\nOutput 3 content [   ]\nUnused slots and outputs [   ]\nExceptions for specific combinations [   ]"],
  ["templates.copy.requestFillInTheBlanksAnd","【依頼内容】\n以下の「　　　」に内容を記入して依頼します。不要な欄は削除してください。\n・採点・フィードバックの目的：「　　　」\n・評価対象者（学年・習熟度など）：「　　　」\n・評価する課題・提出物の内容：「　　　」\n・授業や課題の条件・前提：「　　　」\n・採点基準（各点数の意味・重視する点）：「　　　」\n・文言を読む相手：「　　　」\n・文言の口調・長さ・配慮事項：「　　　」","Request\nFill in the blanks and remove unused lines.\nGrading and feedback goal [   ]\nLearners, grade and proficiency [   ]\nAssignment and submissions [   ]\nContext and constraints [   ]\nRubric, score meanings and priorities [   ]\nWho will read the feedback [   ]\nTone, length and sensitivities [   ]"],
  ["templates.copy.createRulesForAGradingTemplate","採点テンプレのルールを作成してください。","Create rules for a grading template."],
  ["templates.copy.couldntDecodeTheFileSwitchBetween","文字コードを読み取れません。UTF-8 / Shift_JISを切り替えてください。","Couldn’t decode the file. Switch between UTF-8 and Shift_JIS."],
  ["templates.copy.chooseACSVFileUpTo","CSVファイルは5MB以内で指定してください。","Choose a CSV file up to 5 MB."],
  ["templates.copy.enterDataBelowTheHeaders","見出しの下にデータ行を入力してください。","Enter data below the headers."],
  ["templates.copy.couldntIdentifyTheDelimiterQuoteText","区切り文字を判別できません。CSVの文言を引用符で囲んでください。","Couldn’t identify the delimiter. Quote text in the CSV."],
  ["templates.copy.spreadsheetTabSeparated","スプシのコピー（タブ区切り）","Spreadsheet (tab-separated)"],
  ["templates.copy.missingClosingQuote","{line}行目: 引用符が閉じていません。","Line {line}: missing closing quote."],
  ["templates.copy.unexpectedCharactersAfterAClosingQuote","{line}行目: 引用符の後に余分な文字があります。","Line {line}: unexpected characters after a closing quote."],
  ["templates.copy.hasInvalidQuotesQuoteTheWhole","{line}行目の引用符が不正です。セル全体を引用符で囲み、文中の引用符は二重にしてください。","Line {line}: invalid quotes. Quote the whole cell and double any quotes inside it."],
  ["templates.copy.containsHeadersPlaceThemAtThe","{line}行目に見出しがあります。見出しは先頭だけに置いてください。","Line {line} contains headers. Place them at the top only."],
  ["templates.copy.selectNewToCreateATemplate","「新規」からテンプレートを作れます。","Select New to create a template."],
  ["templates.copy.loadedFromTheSheet","シートの内容を読み込みました。","Loaded from the sheet."],
  ["templates.copy.delete","削除","Delete"],
  ["templates.copy.rule","ルール","Rule "],
  ["templates.copy.down","下","Down"],
  ["templates.copy.up","上","Up"],
  ["templates.copy.noOutput","出力なし","No output"],
  ["templates.copy.noCondition","条件なし","No condition"],
  ["templates.copy.testScoreForSlot","試す点数 枠","Test score for slot "],
  ["templates.copy.allowedValues","で使える点数"," allowed values"],
  ["templates.copy.example123","例: 1,2,3","Example 1,2,3"],
  ["templates.copy.fromList","一覧から","From list"],
  ["templates.copy.anyNumber","制限なし","Any number"],
  ["templates.copy.allowedScores2","の入力制限"," allowed scores"],
  ["templates.copy.slot2"," 枠"," Slot "],
  ["templates.copy.removeDuplicateScores","同じ点数が重複しています。","Remove duplicate scores."],
  ["templates.copy.enterFiniteNumbers","点数は有限の数値で指定してください。","Enter finite numbers."],
  ["templates.copy.specify1To20Scores","点数を1〜20種類指定してください。","Specify 1 to 20 scores."],
  ["templates.copy.cellsPastedUnsaved","列を貼り付けました（未保存）。"," cells pasted. Unsaved."],
  ["templates.copy.detail3","行×"," × "],
  ["templates.copy.thePastedCellsExceed8Columns","貼り付けが8列の右端を超えます。","The pasted cells exceed 8 columns."],
  ["templates.copy.useANumber123","条件は数値、>1、>=2、<3、<=2 の形式で入力してください。","Use a number, >1, >=2, <3 or <=2."],
  ["templates.copy.limitEachOutputTo10000","出力は10000文字以内で入力してください。","Limit each output to 10,000 characters."],
  ["templates.copy.copyARectangleWithTheSame","貼り付けの列数が揃っていません。矩形でコピーしてください。","Copy a rectangle with the same number of columns in each row."],
  ["templates.copy.pasteUpTo8Columns","貼り付けは最大8列です。","Paste up to 8 columns."],
  ["templates.copy.missingClosingQuoteInPastedText","貼り付けの引用符が閉じていません。","Missing closing quote in pasted text."],
  ["templates.copy.unexpectedCharactersAfterAClosingQuote2","引用符の後に余分な文字があります。","Unexpected characters after a closing quote."],
  ["templates.copy.pasteUpTo5MB","貼り付けは5MB以内にしてください。","Paste up to 5 MB."],
  ["templates.copy.selected","列を選択）"," selected)"],
  ["templates.copy.unsavedChanges","未保存の変更があります。","Unsaved changes."],
  ["templates.copy.output3","出力3","Output 3"],
  ["templates.copy.output2","出力2","Output 2"],
  ["templates.copy.output1","出力1","Output 1"],
  ["templates.copy.slot5","枠5","Slot 5"],
  ["templates.copy.slot4","枠4","Slot 4"],
  ["templates.copy.slot3","枠3","Slot 3"],
  ["templates.copy.slot22","枠2","Slot 2"],
  ["templates.copy.slot1","枠1","Slot 1"],
  ["templates.copy.allCurrentEdits","編集中の全内容","All current edits"],
  ["templates.copy.showBackupJSON","退避用JSONを表示","Show backup JSON"],
  ["templates.copy.backUpAllCurrentEdits","編集中の全内容を退避","Back up all current edits"],
  ["templates.copy.aRowWithNoConditionsAlways","全条件が空欄の行は常に一致します。出力別に上から最初の空欄でない文言を使い、一致しない出力は空欄にします。制限なしの枠がある場合、検査は条件の重なりなどに限られ、すべての点数の網羅性は保証しません。","A row with no conditions always matches. Each output uses the first matching nonblank text, or stays blank. When scores are unrestricted, checks can identify issues such as overlaps but cannot guarantee full coverage."],
  ["templates.copy.templateNameSlots15Outputs","テンプレート名、枠1〜5、出力1〜3、出力1を表示、出力2を表示、出力3を表示、使用する、の13列です。表示と使用は 1 がはい、0 がいいえ、空欄ははい。表示を外しても文言の生成・保存は続けます。入力制限はシートの列には置かず、この画面で設定し、テンプレJSONに含めて持ち出せます。","Template name, slots 1–5, outputs 1–3, three display flags and an enabled flag. For flags, 1 or blank means yes and 0 means no. Hidden outputs are still generated and saved. Set score restrictions here. They are included in template JSON, outside the sheet columns."],
  ["templates.copy.13SheetColumns","シートの13列","13 sheet columns"],
  ["templates.copy.copyTheInstructionsCompleteTheBlanks","説明をコピーし、「依頼内容」「枠と出力の指定」の「　　　」を埋めてAIに渡してください。","Copy the instructions, complete the blanks under Request and Slots and outputs, then send the prompt to your AI tool."],
  ["templates.copy.instructionsForAI","AI向けの記述ルール","Instructions for AI"],
  ["templates.copy.copyInstructions","説明をコピー","Copy instructions"],
  ["templates.copy.try","試す","Try"],
  ["templates.copy.previewTheCurrentTemplateWithSample","現在編集中のテンプレートに点数を入れて出力を確認します。シートへの保存や生徒への送信は行いません。","Preview the current template with sample scores. This does not save to the sheet or post to students."],
  ["templates.copy.tryScores","文言の試算","Try scores"],
  ["templates.copy.aboutTestingOutput","文言の試算の説明","About testing output"],
  ["templates.copy.tryScores2","点数を入れて試す","Try scores"],
  ["templates.copy.appendRows","末尾に追加","Append rows"],
  ["templates.copy.reviewImport","取り込み内容を確認","Review import"],
  ["templates.copy.cSVWithSlots15And","枠1〜5・出力1〜3のCSV","CSV with slots 1–5 and outputs 1–3"],
  ["templates.copy.shiftJISExcel","Shift_JIS（Excelなど）","Shift_JIS (Excel)"],
  ["templates.copy.encoding","文字コード","Encoding"],
  ["templates.copy.cSVFile","CSVファイル","CSV file"],
  ["templates.copy.pasteEightColumnsBelowTheHeader","1行目は列名のガイドです。見出しは取り込みません。その下に8列のデータを貼り付けてください。見出し付きCSVへの置き換えや、スプシからのコピーにも対応します。 確認して末尾に追加した後、シートに保存してください。","Paste eight columns below the header guide. You can also replace it with a CSV including headers or paste from a spreadsheet. Headers are skipped. Review, append and save to the sheet."],
  ["templates.copy.importCSV","CSVの取り込み","Import CSV"],
  ["templates.copy.aboutCSVImport","CSVの取り込みの説明","About CSV import"],
  ["templates.copy.pasteOrLoadCSV","CSVの貼り付け・読み込み","Paste or load CSV"],
  ["templates.copy.checkRules","ルールを検査","Check rules"],
  ["templates.copy.importCSV2","CSVを取り込む","Import CSV"],
  ["templates.copy.copyTable","表をコピー","Copy table"],
  ["templates.copy.addRow","行を追加","Add row"],
  ["templates.copy.rowActions","行の操作","Row actions"],
  ["templates.copy.onlyCheckedRulesAreEvaluated","チェックした行を採点に使います。外すとその行を評価しません。","Only checked rules are evaluated."],
  ["templates.copy.enableRules","ルールを使用","Enable rules"],
  ["templates.copy.aboutEnablingRules","ルールを使用の説明","About enabling rules"],
  ["templates.copy.use","使用","Use"],
  ["templates.copy.show3","表示3","Show 3"],
  ["templates.copy.show2","表示2","Show 2"],
  ["templates.copy.chooseWhichConditionsAppearInGrading","出力1〜3それぞれの条件を採点画面に表示するか指定します。チェックを外しても文言の生成・保存は続けます。","Choose which conditions appear in Grading. Hidden outputs are still generated and saved."],
  ["templates.copy.showInRules","条件一覧への表示","Show in rules"],
  ["templates.copy.aboutShowingOutputs","出力別表示の説明","About showing outputs"],
  ["templates.copy.show1","表示1","Show 1"],
  ["templates.copy.aBlankOutputSkipsToThe","条件に一致したときの文言です。空欄なら次の行を調べます。一致する文言がなければ空欄にします。{firstSlot}〜{lastSlot} と {totalToken} で点数を差し込めます。","A blank output skips to the next matching row. If nothing matches, the output stays blank. Insert scores using {firstSlot} through {lastSlot} and {totalToken}."],
  ["templates.copy.outputText","出力の文言","Output text"],
  ["templates.copy.aboutOutputText","出力の文言の説明","About output text"],
  ["templates.copy.enterANumber123","数値、>1、>=2、<3、<=2 を指定できます。空欄は条件なし。同じ行の条件はすべて満たす必要があります。点数未入力と0は区別します。","Enter a number, >1, >=2, <3 or <=2. Blank means no condition. All conditions in a row must match. A missing score differs from zero."],
  ["templates.copy.slotConditions","枠の条件","Slot conditions"],
  ["templates.copy.aboutConditions","枠の条件の説明","About conditions"],
  ["templates.copy.forEachOutputUseTheFirst","上の行から評価し、出力1〜3それぞれで最初に一致する空欄でない文言を使います。行の「上」「下」で優先順位を変えられます。","For each output, use the first matching nonblank text from the top. Move rows up or down to change priority."],
  ["templates.copy.rulePriority","条件の優先順","Rule priority"],
  ["templates.copy.aboutRulePriority","条件の優先順の説明","About rule priority"],
  ["templates.copy.order","順番","Order"],
  ["templates.copy.gradingConditionsAndOutputs","採点ルールの条件と出力","Grading conditions and outputs"],
  ["templates.copy.useArrowsOrTabToMove","矢印・Tabで移動、文字入力で置き換えます。Enter・F2・ダブルクリックで編集し、編集中は改行も入力できます。Escは編集取消、Tabは確定して移動。Shift＋矢印で範囲選択し、コピー・貼り付け・Deleteで消去できます。元に戻すはCtrl／⌘＋Z、やり直しはCtrl／⌘＋Shift＋Zです。","Use arrows or Tab to move. Type to replace a cell. Enter, F2 or double-click to edit, including line breaks. Esc cancels. Tab commits and moves. Shift + arrows selects a range to copy, paste or clear with Delete. Ctrl/⌘ + Z undoes, Ctrl/⌘ + Shift + Z redoes."],
  ["templates.copy.editTheTable","表の操作","Edit the table"],
  ["templates.copy.aboutEditingTheTable","表の操作の説明","About editing the table"],
  ["templates.copy.clearSelection","選択範囲を消去","Clear selection"],
  ["templates.copy.redo","やり直し","Redo"],
  ["templates.copy.undo","元に戻す","Undo"],
  ["templates.copy.byDefaultAnyNumberIsAllowed","初期値は制限なしで、0・負数・小数を含む数値を入力できます。「一覧から」を選ぶと 1,2,3 のように指定した点数だけを使います。未使用の枠は採点画面の列設定で指定します。制限はこの画面で設定し、テンプレJSONにも含まれます。","By default, any number is allowed, including zero, negative numbers and decimals. Choose From list to restrict scores, for example to 1,2,3. Set unused slots in Grading. These restrictions are included in template JSON."],
  ["templates.copy.allowedScores3","点数の入力制限","Allowed scores"],
  ["templates.copy.aboutAllowedScores","入力制限の説明","About allowed scores"],
  ["templates.copy.name","名前","Name"],
  ["templates.copy.createOrDuplicateATemplateEdit","新規作成または複製して編集し、「シートに保存」で反映します。選択を変えても編集中の内容は保持します。再読込すると未保存の内容を破棄します。","Create or duplicate a template, edit it and select Save to sheet. Switching templates keeps edits. Reloading discards unsaved changes."],
  ["templates.copy.editTemplates","テンプレートの編集","Edit templates"],
  ["templates.copy.aboutEditingTemplates","テンプレートの編集の説明","About editing templates"],
  ["templates.copy.instructionsAndAIPrompt","書き方とAI向け説明","Instructions and AI prompt"],
  ["scoring.copy.missingFromThisSheet","（このシートに見つかりません）"," (missing from this sheet)"],
  ["scoring.copy.turnOffRepeatChecks","重複判定を使わない","Turn off repeat checks"],
  ["scoring.copy.detectTheTemplatesClassDateColumn","ひな形の「授業の日付を入力してください」を自動検出","Detect the template’s class date column"],
  ["scoring.copy.decisionSavedThisDidNotPost","採用判断を保存しました。まだ投稿していません。","Decision saved. This did not post feedback."],
  ["scoring.copy.savingDecision","採用判断を保存中…","Saving decision…"],
  ["scoring.copy.chooseWhichResponsesToUse","採用する回答を選択してください。","Choose which responses to use."],
  ["scoring.copy.alreadyPosted","（返却済み）"," (already posted)"],
  ["scoring.copy.thisResponseChangedReloadGrading","表示中の回答が変更されました。採点画面を読み直してください。","This response changed. Reload Grading."],
  ["scoring.copy.loadingResponses","比較する回答を取得中…","Loading responses…"],
  ["scoring.copy.feedback"," · 返却: "," · Feedback • "],
  ["scoring.copy.classDate"," / 授業日: "," / Class date • "],
  ["scoring.copy.notRecorded","記録なし","Not recorded"],
  ["scoring.copy.submitted","提出:","Submitted"],
  ["scoring.copy.submissions","件を比較"," submissions"],
  ["scoring.copy.compare","重複 ","Compare "],
  ["scoring.copy.partiallySavedCheckScoresAndComments","採点が保存途中です。点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。","Partially saved. Check scores and comments. If there is no draft, re-enter changes. Select Save all."],
  ["scoring.copy.postingStatus","返却状態: ","Posting status • "],
  ["scoring.copy.onTime","当日提出","Same day"],
  ["scoring.copy.submitted2"," / 提出日時: "," / Submitted • "],
  ["scoring.copy.unknown","不明","Unknown"],
  ["scoring.copy.classDate2","授業日: ","Class date • "],
  ["scoring.copy.over99Days","99日超","Over 99 days"],
  ["scoring.copy.beforeClass","授業日前","Before class"],
  ["scoring.copy.unknownSubmissionDate","提出日不明","Unknown submission date"],
  ["scoring.copy.unknownDate","日付不明","Unknown date"],
  ["scoring.copy.partiallySavedCheckScoresAndComments2","採点が保存途中です。点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。 / ","Partially saved. Check scores and comments. Re-enter any missing changes and select Save all. / "],
  ["scoring.copy.checkClassMappingFeedbackOnHold","クラスの対応を確認・返却保留","Check class mapping. Feedback on hold."],
  ["scoring.copy.checkTheClassDateFeedbackOn","授業日を確認・返却保留","Check the class date. Feedback on hold."],
  ["scoring.copy.repeatSubmissionsExcludedFromFeedback","重複あり・この回答は返却対象外","Repeat submissions. Excluded from feedback"],
  ["scoring.copy.repeatSubmissionsSelected","重複あり・この回答を採用","Repeat submissions. Selected"],
  ["scoring.copy.repeatSubmissionsFeedbackOnHoldUntil","重複あり・採用判断まで返却保留","Repeat submissions. Feedback on hold until you choose."],
  ["scoring.copy.noRepeatsForThisDate","同じ授業日の重複なし","No repeats for this date"],
  ["scoring.copy.noClassDateColumnRepeatCheck","授業日未設定・重複判定なし","No class date column. Repeat check off."],
  ["scoring.copy.repeatCheckUnavailable","重複判定の対象外","Repeat check unavailable"],
  ["scoring.copy.couldntLoadTheSheetList","シート一覧取得エラー: ","Couldn’t load the sheet list. "],
  ["scoring.copy.starting","状態: 初期化中...","Starting…"],
  ["scoring.copy.noResponseSheetsFound","対象の回答シートがありません","No response sheets found."],
  ["scoring.copy.couldntLoadSettings","設定取得エラー: ","Couldn’t load settings. "],
  ["scoring.copy.connectTheTurretSpreadsheetInManage","運用スプレッドシートの「操作画面 → 管理画面を開く」から接続してください。","To connect, open your Turret spreadsheet and select Turret → Open settings."],
  ["scoring.copy.starting2","初期化中...","Starting…"],
  ["scoring.copy.couldntRestore","復元エラー: ","Couldn’t restore. "],
  ["scoring.copy.restored","復元完了","Restored"],
  ["scoring.copy.restoring","復元中...","Restoring…"],
  ["scoring.copy.restoreTheMostRecentSettingsBackup","直近のバックアップ設定に復元します。続行しますか？","Restore the most recent settings backup?"],
  ["scoring.copy.couldntReadTheFile","ファイルを読み込めませんでした","Couldn’t read the file."],
  ["scoring.copy.importComplete","インポート完了","Import complete"],
  ["scoring.copy.importing","インポート中...","Importing…"],
  ["scoring.copy.couldntKeepUnsavedGradesSaveGrades","未保存の採点を保持できません。先に採点を保存してください。","Couldn’t keep unsaved grades. Save grades first."],
  ["scoring.copy.importCanceled","読み込みを取り消しました。","Import canceled."],
  ["scoring.copy.applyTheseSettings","\n\nこの内容を適用しますか？","\n\nApply these settings?"],
  ["scoring.copy.checkTheFollowing","\n\n確認事項：\n","\n\nCheck the following\n"],
  ["scoring.copy.checkingSettings","設定ファイルを確認中...","Checking settings…"],
  ["scoring.copy.chooseAJSONFileUpTo","設定ファイルは1MiB以下のJSONを選んでください。","Choose a JSON file up to 1 MiB."],
  ["scoring.copy.couldntImport","インポートエラー: ","Couldn’t import. "],
  ["scoring.copy.couldntPrepareTheRulesSheet","ルール用シートの準備エラー: ","Couldn’t prepare the rules sheet. "],
  ["scoring.copy.templateHeadersAreReady","採点テンプレの見出しを準備しました","Template headers are ready."],
  ["scoring.copy.preparingTheTemplateSheet","採点テンプレシートを準備中...","Preparing the template sheet…"],
  ["scoring.copy.couldntExportTheTemplatePack","テンプレパックのエクスポートエラー: ","Couldn’t export the template pack. "],
  ["scoring.copy.exportingTemplatePack","テンプレパックをエクスポート中...","Exporting template pack…"],
  ["scoring.copy.jSONExportedUseTheLinkIf","JSONを書き出しました。自動で保存されない場合はリンクから保存してください。 ","JSON exported. Use the link if the download didn’t start. "],
  ["scoring.copy.couldntExport","エクスポートエラー: ","Couldn’t export. "],
  ["scoring.copy.exporting","エクスポート中...","Exporting…"],
  ["scoring.copy.loadSettingsFirst","エラー: 設定が読み込まれていません","Load settings first."],
  ["scoring.copy.couldntSave","保存エラー: ","Couldn’t save. "],
  ["scoring.copy.saved","保存しました","Saved"],
  ["scoring.copy.headerRowSavedCheckColumnsAfter","ヘッダ行を保存しました。読み込み後に列設定を確認してください。","Header row saved. Check columns after loading."],
  ["scoring.copy.saving","保存中...","Saving…"],
  ["scoring.copy.someEnabledCommentsHaveNoColumn","⚠ 編集できる講評欄の一部に列が指定されていません（指定済みの枠だけ使います）。","Some enabled comments have no column. Only assigned columns will be used."],
  ["scoring.copy.couldntSaveDuplicateScoreColumns","保存エラー: 採点値入力列が重複しています: ","Couldn’t save. Duplicate score columns — "],
  ["scoring.copy.duplicateScoreColumns","採点値入力列が重複しています: ","Duplicate score columns — "],
  ["scoring.copy.selectAnotherColumn","」の列がありません。列を選び直してください。","”. Select another column."],
  ["scoring.copy.missingColumn","対象に「","Missing column “"],
  ["scoring.copy.missing","（見つかりません）"," (missing)"],
  ["scoring.copy.loadAResponseSheetToChange","列設定を変更するには、対象の回答を読み込んでください。","Load a response sheet to change the columns."],
  ["scoring.copy.correctTheHeaderRowOrChoose","ヘッダ行を修正するか、現在の見出しから列を選び直してください。","Correct the header row or choose columns from the current headers."],
  ["scoring.copy.noData","データなし","No data"],
  ["scoring.copy.loading","読み込み中...","Loading…"],
  ["scoring.copy.couldntLoad","読み込みエラー: ","Couldn’t load. "],
  ["scoring.copy.couldntSetUpAutomaticNames","名前の自動表示を設定できません: ","Couldn’t set up automatic names. "],
  ["scoring.copy.student","生徒名：-","Student —"],
  ["scoring.copy.student2","生徒名：","Student "],
  ["scoring.copy.displaySettingsChangedSelectLoadTo","。列の設定が変わりました。「適用」で読み直してください。",". Column settings changed. Select Load to reload."],
  ["scoring.copy.total","件"," total"],
  ["scoring.copy.automaticNamesSetUpUnmatched","自動表示を設定済み・未照合 ","Automatic names set up. Unmatched — "],
  ["scoring.copy.settingUpAutomaticNames","名前の自動表示を設定中…","Setting up automatic names…"],
  ["scoring.copy.characters","字)"," characters)"],
  ["scoring.copy.connectionFailed","通信失敗","Connection failed"],
  ["scoring.copy.couldntVerifyTheSave","保存結果を確認できません","Couldn’t verify the save."],
  ["scoring.copy.anotherOperationIsInProgressTry","別の処理中です。まとめて保存を再試行してください。","Another operation is in progress. Try Save all again."],
  ["scoring.copy.busyRetryingIn","別の処理中です。","Busy. Retrying in "],
  ["scoring.copy.couldntUpdateTheDisplaySelectLoad"," 表示データを更新できませんでした。「適用」で読み直してください。"," Couldn’t update the display. Select Load to refresh."],
  ["scoring.copy.total2","件）"," total)"],
  ["scoring.copy.savedToSheet","シートへ保存しました（","Saved to sheet ("],
  ["scoring.copy.draftsForFailedRowsAreIntact","件）。下書きを保持しています。",". Drafts for failed rows are intact."],
  ["scoring.copy.saved2","件（成功 ",". Saved — "],
  ["scoring.copy.failed","保存失敗 ","Failed — "],
  ["scoring.copy.savingToTheSheet","シートへ保存中…","Saving to the sheet…"],
  ["scoring.copy.savedToTheSheet","シートに保存済み","Saved to the sheet"],
  ["scoring.copy.couldntLoadDrafts","下書きの読み込みに失敗しました","Couldn’t load drafts."],
  ["scoring.copy.draftSavedInThisBrowserNot","このブラウザに下書き保存済み（シート未反映）","Draft saved in this browser. Not yet saved to the sheet."],
  ["scoring.copy.yourDraftIsIntact"," 下書きを保持しています。"," Your draft is intact."],
  ["scoring.copy.waitForRulesBeforeSavingSelect","ルールを取得してから保存します。再評価で再試行するか、講評を手入力してください。","Wait for rules before saving. Select Recalculate to retry or enter comments manually."],
  ["scoring.copy.couldntReadDraftsKeepThisWindow","下書きを読み取れません。画面を閉じずに確認してください。","Couldn’t read drafts. Keep this window open and check browser storage."],
  ["scoring.copy.couldntSaveInThisBrowserKeep","ブラウザへの保存に失敗しました。画面を閉じずに再試行してください。","Couldn’t save in this browser. Keep this window open and retry."],
  ["scoring.copy.anotherWindowChangedThisDraftCopy","別の画面で下書きが変更されました。入力を控えてから読み直してください。","Another window changed this draft. Copy your input before reloading."],
  ["scoring.copy.couldntReadDrafts","下書きを読み取れません","Couldn’t read drafts"],
  ["scoring.copy.chooseAResponseSheet","採点対象が未選択です","Choose a response sheet."],
  ["scoring.copy.thisBrowserHasADraftCompare","未反映の下書きです。元回答と現在の入力を確認してください。","This browser has a draft. Compare the response with your input."],
  ["scoring.copy.draft","　下書き　"," Draft — "],
  ["scoring.copy.compareTheResponseAndTheDraft","下書きと回答を確認してください。読込時の採点　","Compare the response and the draft. Grades when loaded — "],
  ["scoring.copy.yourCommentsAreIntact"," 講評は保持しています。"," Your comments are intact."],
  ["scoring.copy.waitingForRulesYourInputIs","ルール取得待ちです。入力内容は保持しています。","Waiting for rules. Your input is intact."],
  ["scoring.copy.waitingForRulesYourCommentsAre","ルール取得待ちです。講評は保持しています。取得失敗時は再評価で再試行できます。","Waiting for rules. Your comments are intact. Select Recalculate if loading fails."],
  ["scoring.copy.reloadTheTemplateConditions","採点テンプレの条件を読み直してください。","Reload the template conditions."],
  ["scoring.copy.requiresAScoreAllowedByThe","はテンプレートで設定した点数から入力してください。"," requires a score allowed by the template."],
  ["scoring.copy.slot","枠","Slot "],
  ["scoring.copy.requiresANumber","には数値を入力してください。"," requires a number."],
  ["scoring.copy.unused","（未使用）","Unused"],
  ["scoring.copy.couldntLoadRulesSelectRecalculateTo","ルールの取得に失敗しました。再評価で再試行できます。入力内容は保持しています。","Couldn’t load rules. Select Recalculate to retry. Your input is intact."],
  ["scoring.copy.loadFailed","取得失敗","Load failed"],
  ["scoring.copy.noRules","（ルール未設定）","No rules"],
  ["scoring.copy.noVisibleRules","（表示対象のルールがありません）","No visible rules"],
  ["scoring.copy.rulesUnavailableOrNotSet","（ルール取得失敗 / 未設定）","Rules unavailable or not set"],
  ["scoring.copy.loadingRules","ルールを読み込み中…","Loading rules…"],
  ["scoring.copy.noCondition","条件なし","No condition"],
  ["scoring.copy.currentRules","現在のテンプレ条件（","Current rules ("],
  ["scoring.copy.currentRulesNone","現在のテンプレ条件（未設定）","Current rules (none)"],
  ["scoring.copy.theTemplateWasDeletedOrDisabled","選択していたテンプレートが削除または無効化されました。講評は保持しています。設定でテンプレートを選び直してください。","The template was deleted or disabled. Your comments are intact. Choose another template in Settings."],
  ["scoring.copy.none","（未選択）","None"],
  ["scoring.copy.couldntLoad2","取得失敗: ","Couldn’t load. "],
  ["scoring.copy.error","エラー","Error"],
  ["scoring.copy.unsavedChanges","未保存","Unsaved changes"],
  ["scoring.copy.requiresAScoreFromTheList","は設定した点数から選んでください。"," requires a score from the list."],
  ["scoring.copy.couldntGetTheLink","URL取得エラー: ","Couldn’t get the link. "],
  ["scoring.copy.couldntGetTheLink2","URL取得に失敗しました","Couldn’t get the link."],
  ["scoring.copy.gettingLink","URL取得中...","Getting link…"],
  ["scoring.copy.couldntSaveTheStartOption","末行から開始の設定保存エラー:","Couldn’t save the start option."],
  ["scoring.copy.couldntSaveLocks","入力ロックの設定保存エラー:","Couldn’t save locks."],
  ["scoring.copy.couldntSaveTheStartRow","開始行を保存できません。","Couldn’t save the start row."],
  ["scoring.copy.saveDraftsOnOtherSheetsBefore","ほかのシートの下書きを保存してから開始行を変更してください。","Save drafts on other sheets before changing the start row."],
  ["scoring.copy.saveUsingTheCurrentSettingsBefore","件あります。現在の設定で保存してから変更しますか？ キャンセルすると今の画面に留まります。",". Save using the current settings before switching? Cancel to stay here."],
  ["scoring.copy.draftsPending","未反映の下書きが","Drafts pending — "],
  ["scoring.copy.couldntReadDraftsChangesAreOn","下書きを読み取れません。変更を保留しました。","Couldn’t read drafts. Changes are on hold."],
  ["scoring.copy.waitForTheCurrentOperationTo","処理中です。完了後にもう一度操作してください。","Wait for the current operation to finish, then try again."],
  ["scoring.copy.unsavedDraftsRemainSelectTheSheet","未反映の下書きがあります。シートを選び直してください。","Unsaved drafts remain. Select the sheet again."],
  ["scoring.copy.turretGrading","Turret 採点","Turret Grading"],
  ["scoring.displayHint","管理・採点・テンプレートに共通です。変更はすぐに反映されます。","Changes apply immediately to Manage, Grading and Templates."],
  ["scoring.copy.couldntSaveTheLabel","ラベル保存エラー: ","Couldn’t save the label. "],
  ["scoring.copy.discardThisDraftFirstCopyAny","{row}行目の下書きを破棄します。必要な入力を控え、シートの回答と採点を確認しましたか？","Discard the draft for row {row}? First copy any changes you need and check the response and grades on the sheet."],
  ["scoring.copy.status","状態: ","Status • "],
  ["scoring.copy.putDecisionOnHold","採用判断を保留に戻す","Put decision on hold"],
  ["scoring.copy.useSelectedResponses","選択した回答を採用","Use selected responses"],
  ["scoring.copy.chooseOneResponsePerClassSession","返却に採用する回答（同日に複数の授業があれば複数選択）","Choose one response per class session that day"],
  ["scoring.copy.gradeTheOtherResponse","比較先の採点に移動","Grade the other response"],
  ["scoring.copy.responseOnTheRight","右側に表示する回答","Response on the right"],
  ["scoring.copy.theseResponsesAndGradesAreSaved","シートに保存済みの回答・評価です。返却済みの投稿は残し、新しく採用した回答を追加で返却します。","These responses and grades are saved on the sheet. Existing posts remain. Selecting another response allows an additional post."],
  ["scoring.copy.compareResponsesForTheSameClass","同じ授業日の回答を比較","Compare responses for the same class date"],
  ["scoring.copy.importTemplatePack","テンプレパックをインポート","Import template pack"],
  ["scoring.copy.exportTemplatePack","テンプレパックをエクスポート","Export template pack"],
  ["scoring.copy.exportOrImportTemplatePacks","テンプレパックのエクスポート/インポート","Export or import template packs"],
  ["scoring.copy.restorePreImportSettings","インポート前に復元","Restore pre-import settings"],
  ["scoring.copy.import","インポート","Import"],
  ["scoring.copy.export","エクスポート","Export"],
  ["scoring.copy.exportSavedSettingsToJSONSave","保存済みの設定をJSONファイルに保存します。編集中の設定は先に「設定を保存」で保存してください。テンプレート本体は別のテンプレパックに含まれます。","Export saved settings to JSON. Save your edits first. Templates are exported separately in template packs."],
  ["scoring.copy.exportOrImportGradingSettings","採点設定のエクスポート/インポート","Export or import grading settings"],
  ["scoring.copy.saveSettings","設定を保存","Save settings"],
  ["scoring.copy.openRulesSpreadsheet","ルール（設定用スプシ）を開く","Open rules spreadsheet"],
  ["scoring.copy.prepareTemplateSheet","採点テンプレシートを準備","Prepare template sheet"],
  ["scoring.copy.editRules","ルール編集","Edit rules"],
  ["scoring.copy.reload","再読み込み","Reload"],
  ["scoring.copy.reloadTemplates","テンプレ一覧を再読み込み","Reload templates"],
  ["scoring.copy.chooseATemplateForAutomaticComments","自動講評に使うルールテンプレを選択","Choose a template for automatic comments"],
  ["scoring.copy.selectASavedTemplateToGenerate","保存済みのテンプレートから1件を選びます。点数の入力に応じて講評を作成します。選択後は設定を保存してください。","Select a saved template to generate comments from scores, then save the settings."],
  ["scoring.copy.gradingTemplate","ルールテンプレ","Grading template"],
  ["scoring.copy.aboutGradingTemplates","ルールテンプレの説明","About grading templates"],
  ["scoring.copy.turretWarnsYouWhenSavingIf","列の指定が不足している場合は、保存時に警告を表示します（動作自体は継続します）。","Turret warns you when saving if a destination column is missing. Other columns still work."],
  ["scoring.copy.onlyCheckedCommentsAppearAndCan","チェックした枠だけ、採点画面の「講評/改善点」を表示し、編集できるようにします。","Only checked comments appear and can be edited in Grading."],
  ["scoring.copy.allowEditing","編集有効化","Allow editing"],
  ["scoring.copy.aboutOutputColumns","ルール出力の保存列の説明","About output columns"],
  ["scoring.copy.slot3","（枠3）","Slot 3"],
  ["scoring.copy.slot2","（枠2）","Slot 2"],
  ["scoring.copy.slot1","（枠1）","Slot 1"],
  ["scoring.copy.onlyAssignedSlotsAreUsedLeave","指定した枠だけ使います。未使用の枠は空欄にできます。","Only assigned slots are used. Leave unused slots blank."],
  ["scoring.copy.chooseDestinationHeadersForOutputs1","出力1〜3の書き込み先をヘッダ名で指定します（列移動に追従）。","Choose destination headers for outputs 1–3. Turret follows them if columns move."],
  ["scoring.copy.commentColumnsUpTo3","講評/改善点入力列（最大3）","Comment columns (up to 3)"],
  ["scoring.copy.aboutCommentColumns","講評の保存列の説明","About comment columns"],
  ["scoring.copy.commentColumns","講評/改善点入力列","Comment columns"],
  ["scoring.copy.useADifferentColumnForEach","同じ列は複数の採点枠に指定できません。","Use a different column for each score."],
  ["scoring.copy.chooseAHeaderForEachSlot","各枠でヘッダ名をプルダウンから選択します（列移動に追従）。未使用の枠は空欄にできます。","Choose a header for each slot. Turret follows it if the column moves. Leave unused slots blank."],
  ["scoring.copy.scoreColumns","採点列の指定","Score columns"],
  ["scoring.copy.aboutScoreColumns","点数の保存列の説明","About score columns"],
  ["scoring.copy.scoreColumns2","採点値入力列","Score columns"],
  ["scoring.copy.leaveUnusedSlotsBlank","未使用の枠は空欄のままでOKです。","Leave unused slots blank."],
  ["scoring.copy.chooseTheHeadersToShowIn","採点画面に表示するヘッダ名をプルダウンから選択します（列移動に追従）。","Choose the headers to show in Grading. Turret follows them if columns move."],
  ["scoring.copy.displayedColumns","表示列の指定","Displayed columns"],
  ["scoring.copy.aboutDisplayedColumns","回答の表示列の説明","About displayed columns"],
  ["scoring.copy.columnsToDisplay","採点画面表示列","Columns to display"],
  ["scoring.copy.leaveBlankToHideNames","未指定の場合は表示されません。","Leave blank to hide names."],
  ["scoring.copy.chooseAHeaderTurretFollowsIt","ヘッダ名をプルダウンから選択します（列移動に追従）。","Choose a header. Turret follows it if the column moves."],
  ["scoring.copy.studentNameColumn","生徒名の列","Student name column"],
  ["scoring.copy.aboutStudentNames","生徒名の列の説明","About student names"],
  ["scoring.copy.thisIsIndependentOfTheFirst","を使用します。開始行（採点対象）とは独立です。","(separate from the first row to grade)."],
  ["scoring.copy.row1","1行目","row 1"],
  ["scoring.copy.ifBlankTurretUses","未入力の場合は","If blank, Turret uses"],
  ["scoring.copy.example","例:","Example"],
  ["scoring.copy.thisRowSuppliesTheColumnNames","採点画面上段の見出し（表示列の項目名）として使う行番号です。","This row supplies the column names shown above the responses."],
  ["scoring.copy.headerRow","ヘッダ行","Header row"],
  ["scoring.copy.aboutTheHeaderRow","ヘッダ行の説明","About the header row"],
  ["scoring.copy.compareResponsesFromTheSameStudent","同じ生徒・クラス・授業日の回答を比較します。授業日が不明な回答と未確認の重複は返却を保留します。比較画面で採用する回答を選んでください。","Compare responses from the same student, class and date. Feedback stays on hold for unknown dates or unresolved repeats. Choose which responses to use in the comparison."],
  ["scoring.copy.repeatSubmissions","重複回答の判定","Repeat submissions"],
  ["scoring.copy.aboutRepeatSubmissions","重複回答の判定の説明","About repeat submissions"],
  ["scoring.copy.classDateColumnForRepeatSubmissions","授業日の列（重複判定）","Class date column for repeat submissions"],
  ["scoring.copy.screenTitleThisBrowserOnly","画面タイトル（このブラウザのみ）","Screen title (this browser only)"],
  ["scoring.copy.chooseGradingColumnsAndCommentRules","採点対象・列設定・講評ルールなどを変更します。","Choose grading columns and comment rules."],
  ["scoring.copy.closeSettings","設定を閉じる","Close settings"],
  ["scoring.copy.responseSheetsComeFromManageDisplay","回答先は管理画面の「設定 → フォームを準備」で登録します。ここで指定する表示列と入力列は全クラス共通です。生徒に返す列は「設定 → 列の設定」、本文は「設定 → メッセージ」で選びます。","Add response sheets under Settings → Prepare forms. The display and input columns you choose here apply to all classes. Choose what students receive under Settings → Set up columns and Settings → Message."],
  ["scoring.copy.gradingSettings","採点設定の適用範囲","Grading settings"],
  ["scoring.copy.aboutGradingSettings","採点設定の適用範囲の説明","About grading settings"],
  ["scoring.copy.turretKeepsDraftsInThisBrowser","下書きはこのブラウザに残ります。約60秒入力が止まると下書きをシートに自動保存します。「まとめて保存」でもシートに反映できます。Classroomへの投稿は別の操作です。得点を空欄にすると既存値を保持し、講評を空欄にすると削除します。「入力をロック」で点数の編集を防ぎます。","Turret keeps drafts in this browser and saves to the sheet after about 60 seconds without edits. Save all writes to the sheet. Posting to Classroom is separate. A blank score keeps the saved value. Clearing a comment deletes it. Use Lock entry to prevent edits."],
  ["scoring.copy.savingGrades","採点入力の保存","Saving grades"],
  ["scoring.copy.aboutSavingGrades","採点入力の保存の説明","About saving grades"],
  ["scoring.copy.discardThisRowsDraftAndReload","この行の下書きを破棄して読み直す","Discard this row’s draft and reload"],
  ["scoring.copy.recalculateThisComment","この枠を再評価（ルール）","Recalculate this comment"],
  ["scoring.copy.recalculateToGenerateAnEditableComment","「再評価」ボタンで講評を生成します（必要なら編集）","Recalculate to generate an editable comment"],
  ["scoring.copy.commentsAndSuggestions","講評・改善点","Comments and suggestions"],
  ["scoring.copy.commentsAndSuggestionsUpTo3","講評・改善点（最大3枠）","Comments and suggestions (up to 3)"],
  ["scoring.copy.currentRules2","現在のテンプレ条件","Current rules"],
  ["scoring.copy.lockTheScoreAbove","上の得点入力をロック","Lock the score field above"],
  ["scoring.copy.lockScoreEntry","得点入力をロック（5列）","Lock score entry for five slots"],
  ["scoring.copy.aBlankScoreKeepsTheValue","空欄はシートの既存値を保持します","A blank score keeps the value on the sheet"],
  ["scoring.copy.slot5Label","枠5の項目名","Slot 5 label"],
  ["scoring.copy.slot5","枠5","Slot 5"],
  ["scoring.copy.slot4Label","枠4の項目名","Slot 4 label"],
  ["scoring.copy.slot4","枠4","Slot 4"],
  ["scoring.copy.slot3Label","枠3の項目名","Slot 3 label"],
  ["scoring.copy.slot32","枠3","Slot 3"],
  ["scoring.copy.slot2Label","枠2の項目名","Slot 2 label"],
  ["scoring.copy.slot22","枠2","Slot 2"],
  ["scoring.copy.slot1Label","枠1の項目名","Slot 1 label"],
  ["scoring.copy.slot12","枠1","Slot 1"],
  ["scoring.copy.criteriaAndScores","採点指標と得点入力","Criteria and scores"],
  ["scoring.copy.gradingArea","採点入力エリア","Grading area"],
  ["scoring.copy.responsesScrollable","回答表示（スクロール）","Responses (scrollable)"],
  ["scoring.copy.openSettings","設定を開く","Open settings"],
  ["scoring.copy.loadTheSelectedSheetAndStart","シート/開始行を適用して読み込み","Load the selected sheet and start row"],
  ["scoring.copy.chooseARegisteredResponseSheetEnter","登録した回答シートを選び、開始行を指定して「適用」を押します。チェックを入れると末行から開始します。","Choose a registered response sheet, enter the start row and select Load. Select Start at last row to begin at the end."],
  ["scoring.copy.sheetAndStartRow","採点対象と開始行","Sheet and start row"],
  ["scoring.copy.aboutSheetAndStartRow","採点対象と開始行の説明","About sheet and start row"],
  ["scoring.copy.startGradingAtTheLastRow","シート末行から採点","Start grading at the last row"],
  ["scoring.copy.startAtLastRow","末行から開始","Start at last row"],
  ["scoring.copy.startRow","開始行","Start row"],
  ["scoring.copy.firstRowToGrade","最初に採点する行番号","First row to grade"],
  ["scoring.copy.sheet","シート","Sheet"],
  ["scoring.copy.chooseAResponseSheet2","採点対象のシートを選択","Choose a response sheet"],
  ["scoring.copy.openResponseSpreadsheet","採点対象スプレッドシートを開く","Open response spreadsheet"],
  ["scoring.copy.actions","操作","Actions"],
  ["scoring.copy.header","/ ヘッダ:","/ Header"],
  ["scoring.copy.row2","行:","Row"],
  ["scoring.copy.studentResponse","生徒の提出内容","Student response"],
  ["scoring.copy.saveAll","：まとめて保存"," — Save all"],
  ["scoring.copy.returnFromALabelToIts","：ラベル編集中→スコアへ戻る"," — Return from a label to its score"],
  ["scoring.copy.inCommentsGoToTheNext","（講評/改善点）：下の枠へ（最後は採点へ戻る）"," — In comments, go to the next field or back to scores after the last one"],
  ["scoring.copy.goToRules","：ルールへ"," — Go to rules"],
  ["scoring.copy.openGradingSpreadsheet","：採点スプシへ"," — Open grading spreadsheet"],
  ["scoring.copy.recalculateAllScoresAndComments","：スコア枠/講評欄をすべて再評価"," — Recalculate all scores and comments"],
  ["scoring.copy.editLabelOrReturnToScore","：ラベル編集 ⇄ スコアへ戻る"," — Edit label or return to score"],
  ["scoring.copy.replaceASingleDigitScoreOr","：1桁専用の枠は押した数字に置換。ほかの枠は通常入力。得点の空欄は既存値を保持"," — Replace a single-digit score or type normally in other fields. Leaving a score blank keeps its saved value."],
  ["scoring.copy.nextScoreThenComments","：次のスコア（右端→講評）"," — Next score, then comments"],
  ["scoring.copy.switchResponseSheets","：採点対象シート移動"," — Switch response sheets"],
  ["scoring.copy.moveBetweenScoresThenToComments","：スコア枠移動（右端→講評）"," — Move between scores, then to comments"],
  ["scoring.copy.previousOrNextStudent","：生徒（前/次）"," — Previous or next student"],
  ["scoring.copy.keyboardShortcuts","ショートカットの説明","Keyboard shortcuts"],
  ["scoring.copy.useThisWhenConnectingAnExisting","既存フォームへの初回設定や、名前の数式を消したときの修復に使います。設定後は回答のクラスとメールアドレスで生徒一覧を参照し、スプシを閉じていても名前を自動表示します。通常は押す必要はありません。名簿と異なる既存名や独自数式がある場合は、変更せず該当行を案内します。回答・採点・コメントは保持します。未照合の場合は生徒一覧を確認してください。","Use this when connecting an existing form or restoring a deleted name formula. Turret looks up each student by class and email, even when the spreadsheet is closed. It leaves conflicting names and custom formulas unchanged and lists those rows. Responses, grades and comments are preserved. Check Students for unmatched addresses."],
  ["scoring.copy.aboutAutomaticNames","名前の自動表示の説明","About automatic names"],
  ["setting.export.loadClassDates","授業日一覧を読み込む","Load class dates"],
  ["setting.export.chooseAnICSFileUpTo","ICSは2MB以内で指定してください。","Choose an ICS file up to 2 MB."],
  ["setting.export.chooseTheValueToExport","出力する値を選んでください。","Choose the value to export."],
  ["setting.export.chooseAClassDateAnd1","授業日と1〜20の回数を指定してください。","Choose a class date and 1–20 sessions."],
  ["setting.export.save","{filename}を保存","Save {filename}"],
  ["setting.export.download","{format}をダウンロード","Download {format}"],
  ["setting.export.theGradesWillBeSavedTo","\n成績ファイルをこのPCに保存します。","\nThe grades will be saved to this PC."],
  ["setting.export.students","人"," students"],
  ["setting.export.confirmExport","{format}出力の確認","Confirm {format} export"],
  ["setting.export.gradeExportSettingsJSONCreated","成績出力設定のJSONを作成しました。","Grade export settings JSON created."],
  ["setting.export.delete","削除する","Delete"],
  ["setting.export.theWorkingDraftAndOriginalResponses","作業下書きと元回答は残します。","The working draft and original responses will remain."],
  ["setting.export.deletePreset","プリセットを削除","Delete preset"],
  ["setting.export.chooseAPreset","プリセットを選択してください。","Choose a preset."],
  ["setting.export.presetSaved","プリセットを保存しました。","Preset saved."],
  ["setting.export.draftSaved","作業下書きを保存しました。","Draft saved."],
  ["setting.export.assignAResponseToEachOf","1回目と2回目にそれぞれ回答を割り当ててください。","Assign a response to each of the two sessions."],
  ["setting.export.chooseTheClassDateAndGrade","授業日と成績の列を選んでください。","Choose the class date and grade columns."],
  ["setting.export.chooseAClass","クラスを選択してください。","Choose a class."],
  ["setting.export.discardUnsavedInput","未保存の入力を破棄します。","Discard unsaved input."],
  ["setting.export.reloadSavedSettings","保存済みを再読み込み","Reload saved settings"],
  ["setting.export.draftSaved2","下書き保存済み","Draft saved"],
  ["setting.export.chooseACorrectedDate"," の補正先の日付を指定してください。"," — choose a corrected date."],
  ["setting.export.unknownDate","日付不明","Unknown date"],
  ["setting.export.assignAtMostOneResponseTo"," の授業回を確認してください。同じ回には1件だけ割り当てられます。"," — assign at most one response to each session."],
  ["setting.export.chooseAnActionForEachResponse"," の各回答の扱いを選択してください。"," — choose an action for each response."],
  ["setting.export.checkComplete","確認が完了しました。","Check complete."],
  ["setting.export.applyYourPendingEditsFirst","未適用の入力があります。","Apply your pending edits first."],
  ["setting.export.useImportedDecision","読み込んだ判断を使う","Use imported decision"],
  ["setting.export.keepCurrentDecision","現在の判断を保持","Keep current decision"],
  ["setting.export.chooseWhichToKeep","どちらを使うか選択","Choose which to keep"],
  ["setting.export.imported","読み込み：","Imported • "],
  ["setting.export.current","現在：","Current • "],
  ["setting.export.reviewExport","{format}出力の確認へ →","Review {format} export →"],
  ["setting.export.checkedNoErrors","✓ 確認済み・エラー 0件","✓ Checked, no errors"],
  ["setting.export.reviewThePreExportCheck","出力前チェックで再確認してください。","Review your selections in Check grades before exporting."],
  ["setting.export.uTF8WithBOM","文字コード　UTF-8（BOM付き）","UTF-8 with BOM"],
  ["setting.export.cSVFilesWillBeCombinedInto","つのCSVをZIPにまとめます。"," CSV files will be combined into one ZIP."],
  ["setting.export.eachClassSessionHasItsOwn","授業が複数回ある日は回ごとに列を分けます。","Each class session has its own column."],
  ["setting.export.exportFiles","出力ファイル","Export files"],
  ["setting.export.setSessionsForThisDate","この日の授業回数を設定","Set sessions for this date"],
  ["setting.export.sessions","授業回数","Sessions"],
  ["setting.export.classDate","授業日","Class date"],
  ["setting.export.setTheNumberOfSessionsFor","クラス共通の授業回数を設定","Set the number of sessions for this class"],
  ["setting.export.correctIndividualDatesIncludingTyposThat","回答ごとに日付を手動修正（正しい日付に見える入力ミスも修正できます）","Correct individual dates, including typos that look like valid dates"],
  ["setting.export.nothingToReviewInThisStep","この手順で確認が必要なものはありません。","Nothing to review in this step."],
  ["setting.export.applyChangesForThisClass","このクラスの入力をまとめて適用","Apply changes for this class"],
  ["setting.export.individualAndBulkChanges","個別補正・一括操作","Individual and bulk changes"],
  ["setting.export.classToReview","確認するクラス","Class to review"],
  ["setting.export.total","{count}件","{count}"],
  ["setting.export.savedDecisions","対応済みの判断","Saved decisions"],
  ["setting.export.markedAsScheduled","予定内に設定","Marked as scheduled"],
  ["setting.export.markedAsExtra","予定外に設定","Marked as unscheduled"],
  ["setting.export.detail"," を"," — "],
  ["setting.export.dateCorrected","　日付を補正"," — date corrected"],
  ["setting.export.keepAsExtra","　予定外として残す"," — keep as unscheduled"],
  ["setting.export.responseSelected"," の回答を採用"," — response selected"],
  ["setting.export.splitSessions","授業回を分割","Split sessions"],
  ["setting.export.undo","取り消す","Undo"],
  ["setting.export.exportPreview","出力プレビューへ","Export preview"],
  ["setting.export.sheet","対象シート","Sheet"],
  ["setting.export.action","対応","Action"],
  ["setting.export.grade","評価","Grade"],
  ["setting.export.response","回答の内容","Response"],
  ["setting.export.submitted","提出日時","Submitted"],
  ["setting.export.student","生徒名","Student"],
  ["setting.export.classes","クラス","classes"],
  ["setting.export.reason","確認理由","Reason"],
  ["setting.export.more"," ほか"," more"],
  ["setting.export.schedule","授業予定","Schedule"],
  ["setting.export.responsesToReview","確認が必要な回答","Responses to review"],
  ["setting.export.correctOnlyDateTyposAndSelect","日付の誤記だけ直して「情報更新」を押してください。予定外の授業は「予定外に残す」を選び、重複は授業回に合わせて回答を採用します。","Correct only date typos and select Refresh. Choose Keep as unscheduled for unscheduled classes. For repeat submissions, choose one response per session."],
  ["setting.export.applyPendingEditsUnderIndividualAnd","未適用の入力があります。個別補正・一括操作で適用してください。","Apply pending edits under Individual and bulk changes."],
  ["setting.export.splitSessions2","授業回を分ける ▾","Split sessions ▾"],
  ["setting.export.close","閉じる ▴","Close ▴"],
  ["setting.export.showDetails","内容を表示","Show details"],
  ["setting.export.blank","空欄","Blank"],
  ["setting.export.reviewIndividually","個別補正で確認","Review individually"],
  ["setting.export.useThisResponse","この回答を採用","Use this response"],
  ["setting.export.assignSession","授業回を指定","Assign session"],
  ["setting.export.keepAsExtra2","予定外に残す","Keep as unscheduled"],
  ["setting.export.correctOnSheet","シートで修正","Correct on sheet"],
  ["setting.export.reviewSelection","採否の再確認","Review selection"],
  ["setting.export.sessionNeeded","授業回未定","Session needed"],
  ["setting.export.reviewCorrection","補正の再確認","Review correction"],
  ["setting.export.useThisValue","この値を使う","Use this value"],
  ["setting.export.chooseAValue","値を選択","Choose a value"],
  ["setting.export.repeatSubmission","同日重複","Repeat submission"],
  ["setting.export.afterSubmissionDate","提出日より後","After submission date"],
  ["setting.export.unscheduled","授業予定外","Unscheduled"],
  ["setting.export.selectRefreshInThePreExport","出力前チェックで情報更新してください。","Select Refresh in Check grades."],
  ["setting.export.confirmSessions","授業回を確定","Confirm sessions"],
  ["setting.export.assignASessionEvenForStudents","回答が1件の生徒も含めて、授業回を選択してください。","Assign a session even for students with just one submission."],
  ["setting.export.classSession","授業回","Class session"],
  ["setting.export.exclude","除外","Exclude"],
  ["setting.export.session2","② 2回目","Session 2"],
  ["setting.export.session1","① 1回目","Session 1"],
  ["setting.export.chooseASession","授業回を選択","Choose a session"],
  ["setting.export.responseSheet","回答シートへ ↗","Response sheet ↗"],
  ["setting.export.skipICS","ICSを使わない","Skip ICS"],
  ["setting.export.iCSFile","ICSファイル","ICS file"],
  ["setting.export.useIndividualEventsInJapanTime","個別予定の日本時間・UTCに対応。繰り返し指定は個別予定に展開して書き出してください。","Use individual events in Japan time or UTC. Expand recurring events before exporting."],
  ["setting.export.matchingEventTitle","対応する授業名","Matching event title"],
  ["setting.export.matchICSEventsToClasses","ICSとクラスの対応","Match ICS events to classes"],
  ["setting.export.iCSIsOptionalSavedEvents","ICSは任意です。読み込まなくても出力できます。現在の保存日程：","ICS is optional. Saved events — "],
  ["setting.export.runPreExportCheck","出力前チェックを実行","Check grades"],
  ["setting.export.blankCellsRepresentMissingValuesThe","未回答の場合と、選んだ評価列に値がない場合は空欄です。チェック時に回答シートの授業日セルを色付けします。","Cells are blank if there’s no response or the selected grade column is empty. The check highlights class dates on response sheets."],
  ["setting.export.exampleWithFictionalData","／ 表示例（架空データ）"," / Example with fictional data"],
  ["setting.export.sampleExport","出力イメージ","Sample export"],
  ["setting.export.review","要確認","Review"],
  ["setting.export.sampleResponse","回答例","Sample response"],
  ["setting.export.samRivera","佐伯 悠","Sam Rivera"],
  ["setting.export.alexLee","青木 葵","Alex Lee"],
  ["setting.export.addColumn","＋ 列を追加","+ Add column"],
  ["setting.export.leadingColumns","先頭に置く列","Leading columns"],
  ["setting.export.rosterOrder","生徒一覧の掲載順","Roster order"],
  ["setting.export.studentNumberBlanksLast","出席番号の昇順（空欄は末尾）","Student number (blanks last)"],
  ["setting.export.nameAscendingNumericOrder","名前の昇順（数字順に対応）","Name (ascending, numeric order)"],
  ["setting.export.studentOrder","生徒の並び順","Student order"],
  ["setting.export.gradeColumn","成績として出す列","Grade column"],
  ["setting.export.responseSheetColumns","回答シートから使う列","Response sheet columns"],
  ["setting.export.classDateColumn","授業日の列","Class date column"],
  ["setting.export.columnsAndOrder","列と並び順へ","Columns and order"],
  ["setting.export.leaveDatesBlankForNoLimit","空欄は制限なし。日付不明の回答は期間にかかわらずチェックします。","Leave dates blank for no limit. Unknown dates are always checked."],
  ["setting.export.blankForNoLimit","（空欄は制限なし）","(blank for no limit)"],
  ["setting.export.endDate","終了日","End date"],
  ["setting.export.startDate","開始日","Start date"],
  ["setting.export.useAllDates","全期間にする","Use all dates"],
  ["setting.export.dateRange","対象期間","Date range"],
  ["setting.export.responseSheets","回答シート","Response sheets"],
  ["setting.export.students2","対象生徒","Students"],
  ["setting.export.responsesAllDates","回答行数（全期間）","Responses (all dates)"],
  ["setting.export.selectAll","すべて選択","Select all"],
  ["setting.export.clearSelection","選択を解除","Clear selection"],
  ["setting.export.selected","選択中"," selected"],
  ["setting.export.importJSON","JSONを読み込む","Import JSON"],
  ["setting.export.gradeExportSettingsJSON","成績出力設定のJSON入出力","Grade export settings (JSON)"],
  ["setting.export.draftPending","下書き保存待ち","Draft pending"],
  ["setting.export.saveDraft","下書きを保存","Save draft"],
  ["setting.export.includeClassesAndDatesInThe","対象クラス・期間もプリセットに含める","Include classes and dates in the preset"],
  ["setting.export.saveAs","別名保存","Save as"],
  ["setting.export.presetName","プリセット名","Preset name"],
  ["setting.export.load","呼び出す","Load"],
  ["setting.export.chooseAPreset2","プリセットを選択","Choose a preset"],
  ["setting.export.chooseClassesAndAClassDate","出力するクラスと授業日の範囲を選びます。変更は下書きに自動保存されます。","Choose classes and a class date range. Changes are automatically saved as a draft."],
  ["setting.export.exportSteps","出力の手順","Export steps"],
  ["setting.export.backToCheck","出力前チェックへ戻る","Back to check"],
  ["setting.export.classSchedule","授業予定の設定 ","Class schedule "],
  ["setting.export.exportPreview2","出力プレビュー","Export preview"],
  ["setting.export.preExportCheck","出力前チェック","Check grades"],
  ["setting.export.load2","読み込み","Load"],
  ["setting.export.loadExportSettingsAndSavedPresets","出力条件と保存済みプリセットを読み込みます。","Load export settings and saved presets."],
  ["setting.export.loadingSettingsAndRoster","設定と名簿を読み込んでいます…","Loading settings and roster…"],
  ["setting.export.noLimit","指定なし","No limit"],
  ["setting.export.allDates","全期間","All dates"],
  ["setting.export.loadingResponse","回答を読み込んでいます…","Loading response…"],
  ["setting.export.includeInBulkUpdate","一括適用に含める","Include in bulk update"],
  ["setting.export.action2"," の扱い"," action"],
  ["setting.export.response2","回答 ","Response "],
  ["setting.export.assignSessionsInDisplayOrder","表示順に授業回を入れる","Assign sessions in display order"],
  ["setting.export.useForThisSession","{n}回目の授業に使う","Use for session {n}"],
  ["setting.export.excludeThisResponse","この回答を除外","Exclude this response"],
  ["setting.export.chooseAnAction","扱いを選択","Choose an action"],
  ["setting.export.dateForExport","出力に使う日付","Date for export"],
  ["setting.export.dateHandling","日付の扱い","Date handling"],
  ["setting.export.keepAsExtraOnTheRight","予定外として右端に残す","Keep as unscheduled on the right"],
  ["setting.export.treatAsScheduledOrCorrectThe","予定内にする／日付を補正","Treat as scheduled or correct the date"],
  ["setting.export.chooseADateOptional","候補から選ぶ（任意）","Choose a date (optional)"],
  ["setting.export.nearbyClassDates","近い授業日の候補","Nearby class dates"],
  ["setting.export.grade2"," / 評価 "," / Grade "],
  ["setting.export.unknown","不明","Unknown"],
  ["setting.export.submitted2"," / 提出 "," / Submitted "],
  ["setting.export.couldntSaveTheDraftYourInput","下書きの保存に失敗しました。入力は画面に残っています。","Couldn’t save the draft. Your input is still on screen. "],
  ["setting.export.response3","回答：","Response • "],
  ["setting.export.studentsNo","生徒一覧：No","Students • No."],
  ["setting.export.studentsEmail","生徒一覧：メールアドレス","Students • Email"],
  ["setting.export.studentsName","生徒一覧：名前","Students • Name"],
  ["setting.export.studentsNumber","生徒一覧：出席番号","Students • Number"],
  ["setting.export.missingField","見つからない項目：","Missing field • "],
  ["sheet.logNeeded", "投稿結果の確認に必要なエラー履歴が残っています。管理画面で送信記録を確認してからクリアしてください。", "Some errors are the only record of a posting attempt. Resolve those posts in Manage before clearing the log."],
  ["sheet.ready", "必要なシートを準備しました（クラス一覧・生徒一覧・採点テンプレ・対応表・送信シート・エラー・システム管理）。", "The Turret sheets are ready."],
  ["setting.sheetLanguageLabel", "シートの言語", "Sheet language"],
  ["setting.prepareSheets", "必要なシートを準備", "Set up sheets"],
  ["setting.createBook", "スプレッドシートを作成", "Create spreadsheet"],
  ["setting.operationName", "運用名", "Spreadsheet name"],
  ["setting.operationExample", "例：化学・1学期中間", "Example: Chemistry midterm"],
  ["setting.createIntro", "この管理画面用のスプレッドシートを作成します。", "Create a spreadsheet for this Turret setup."],
  ["setting.existingBook", "既存のturretスプシがある場合は、そのメニューの「管理画面を開く」を先に実行してください。", "If you already use Turret, open that spreadsheet and select Turret → Open settings first."],
  ["setting.separateProject", "独立GASから新規作成する場合は1プロジェクト1運用です。次期間は別GASへ5ファイルを配置し、設定JSONを再利用します。", "Each standalone Apps Script project manages one spreadsheet. For the next term, add the five files to another project and import your settings JSON."],
  ["sheet.menu.title","操作画面","Turret"],
  ["sheet.menu.settings","管理画面を開く","Open settings"],
  ["sheet.menu.scoring","採点画面を開く","Open grading"],
  ["sheet.menu.templates","採点テンプレ作成画面へ","Create grading templates"],
  ["sheet.menu.recheck","このシートを再チェック","Recheck this sheet"],
  ["sheet.menu.adopt","選択した回答を採用","Use selected response"],
  ["sheet.menu.extra","選択した授業日を予定外として残す","Keep selected date as unscheduled"],
  ["sheet.gradeNumber","出席番号","Student number"],
  ["sheet.gradeExtra","（予定外）"," (Unscheduled)"],
  ["sheet.gradeSlot","（{slot}回目）"," (Session {slot})"],
  ["sheet.materialRetry","資料の予約状態を確認できません。{minutes}分後に再確認します。","Couldn’t check the scheduled material. Turret will retry in {minutes} minutes."],
  ["sheet.classes", "クラス一覧", "Classes"],
  ["sheet.mapping", "対応表", "Response mapping"],
  ["sheet.errors", "エラー", "Errors"],
  ["sheet.system", "システム管理", "System records"],
  ["sheet.evaluation", "評価データ", "Grade data"],
  ["sheet.templates", "採点テンプレ", "Grading templates"],
  ["sheet.oldSystem", "フォーム管理", "Form records"],
  ["sheet.className", "クラス名", "Class name"],
  ["sheet.courseId", "コースID", "Course ID"],
  ["sheet.sync", "同期対象(1)", "Sync (1)"],
  ["sheet.number", "出席番号（任意）", "Student number (optional)"],
  ["sheet.name", "名前", "Name"],
  ["sheet.exclude", "除外(1)", "Exclude (1)"],
  ["sheet.sourceId", "元SS_ID", "Source spreadsheet ID"],
  ["sheet.sourceBook", "元スプシ名", "Source spreadsheet"],
  ["sheet.sourceName", "元シート名", "Source sheet"],
  ["sheet.sourceRow", "元行番号", "Source row"],
  ["sheet.note", "メモ", "Notes"],
  ["sheet.time", "タイムスタンプ", "Timestamp"],
  ["sheet.tab", "シート名", "Sheet name"],
  ["sheet.row", "行番号", "Row number"],
  ["sheet.errorType", "エラー種別", "Error type"],
  ["sheet.errorMessage", "エラーメッセージ", "Error message"],
  ["sheet.kind", "種別", "Type"],
  ["sheet.content", "内容(JSON)", "Content (JSON)"],
  ["sheet.process", "処理状態", "Processing status"],
  ["sheet.body", "返信本文", "Feedback message"],
  ["sheet.management", "管理", "Turret records"],
  ["sheet.review", "要確認", "Needs review"],
  ["sheet.waiting", "送信待ち", "Ready to post"],
  ["sheet.prepared", "準備〇", "Prepared"],
  ["sheet.failed", "準備×", "Preparation failed"],
  ["sheet.error", "エラー", "Error"],
  ["sheet.templateName", "テンプレート名", "Template name"],
  ["sheet.slot","枠{index}","Slot {index}"],
  ["sheet.output", "出力{index}", "Output {index}"],
  ["sheet.visible", "出力{index}を表示", "Show output {index}"],
  ["sheet.enabled", "使用する", "Enabled"],
  ["sheet.templateNote", "同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。", "Rows with the same name form one template. Rename or duplicate it in the editor to keep score restrictions."],
  ["sheet.slotNote","枠{index}の条件。空欄は条件なし。数値の一致、>、>=、<、<= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。","Condition for slot {index}. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor."],
  ["sheet.outputNote","出力{index}の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{firstSlot}〜{lastSlot}、{totalToken}が使えます。","Text for output {index}. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {firstSlot} through {lastSlot} and {totalToken} to insert scores."],
  ["sheet.visibleNote", "出力{index}を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。", "Show output {index} in the list of grading conditions. Leave blank or enter 1 to show it. Enter 0 to hide it. Hidden outputs are still generated and saved."],
  ["sheet.enabledNote", "この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。", "Leave blank or enter 1 to use this row. Enter 0 to skip it."],
  ["sheet.conflict", "候補：{names}。シートの言語または構成を確認してください。変更せずに停止しました。", "Check the sheet language and headers for {names}. No changes were made."],
  ["sheet.languageSave", "シート言語の保存を確認できません。ブックの設定を確認してください。", "Couldn’t confirm the sheet language was saved. Check the spreadsheet settings."],
  ["sheet.recoverConfig", "内部設定を復旧してからシートを準備してください。", "Restore the saved settings before setting up the sheets."],
  ["setting.unknownBook", "Turret の管理タブが見つかりません。元の回答はそのまま残してください。新しく始める場合は空のブックでシートの言語を選んでください。元の回答は自動では接続されません。", "No Turret sheets were found. Leave the original responses in place. For a new setup, choose the sheet language in a blank spreadsheet. Turret won’t automatically connect to your existing responses."],
  ["sheet.bindingConflict", "列が見つからないか重複しています。列の設定と見出しを確認してください。候補：{names}", "A column is missing or ambiguous. Check the column settings and headers for {names}."],
  ["sheet.dateQuestion", "授業の日付を入力してください", "Enter the class date"],
  ["setting.fixedColumns", "システム専用列：{management} / {status}（自動作成・列名変更不可）　本文の保存列：{body}（固定）", "Turret creates and manages {management} / {status}. The message column is {body}. These column names are fixed."],
  ["sheet.formTemplate", "turret ひな形", "Turret template"],
  ["sheet.dateHelp", "回答する日ではなく、振り返りの対象となる授業の日付を入力してください。", "Enter the date of the class you are reflecting on, even if you are responding on a different day."],
  ["sheet.importColumns", "読み込み先の列を確認し、異なる見出しは列の設定で指定し直してください。対象：{names}", "Check the destination columns. Update the column settings for any headings that differ. Check {names}."],
  ["setting.next", "次へ：{step}", "Next: {step}"],
  ["setting.back", "戻る", "Back"],
  ["setting.backToPrevious", "前の画面に戻る", "Back to previous screen"],
  ["setting.backToCheck", "出力前チェックへ戻る", "Back to checks"],
  ["setting.gradeNext1", "列と並び順へ →", "Columns and order →"],
  ["setting.gradeNext2", "出力前チェックを実行 →", "Check grades →"],
  ["setting.gradeNext3", "出力プレビューへ →", "Preview export →"],
  ["setting.maintenance", "メンテナンス", "Maintenance"],
  ["setting.automationSettings", "自動実行の設定", "Automation settings"],
  ["scoring.saveHint","下書きをシートに保存します。Classroomには投稿しません。","Save all drafts to the sheet. Nothing is posted to Classroom."],
  ["scoring.namesHint", "名前の自動表示を設定・修復（初回・異常時のみ）", "Set up or repair automatic names at first use or if names are missing"],
  ["common.language", "言語", "Language"],
  ["common.japanese", "日本語", "Japanese"],
  ["common.english", "English", "English"],
  ["common.theme", "外観", "Appearance"],
  ["common.unsaved", "表示設定は未保存です。", "Display settings haven’t been saved."],
  ["common.loadFailed", "表示設定を読み込めません。", "Couldn’t load display settings."],
  ["common.retry", "再試行", "Try again"],
  ["common.close", "閉じる", "Close"],
  ["common.navigation", "画面の移動", "Navigation"],
  ["common.adminLink","管理画面","Turret settings"],
  ["common.gradingLink", "採点画面", "Grading"],
  ["common.workbook", "運用スプレッドシート", "Turret spreadsheet"],
  ["setting.title", "自動送信の設定と管理", "Turret – Settings and management"],
  ["setting.nav", "管理メニュー", "Main menu"],
  ["setting.profile", "設定を保存・出力", "Save and export settings"],
  ["setting.refresh", "状態を更新", "Refresh status"],
  ["setting.guide", "セットアップガイド", "Setup guide"],
  ["setting.steps", "設定の手順", "Setup steps"],
  ["setting.note", "途中まででも保存できます。毎日の操作は必要ありません。", "You can save your progress. Daily action isn’t required."],
  ["setting.welcome", "運用をはじめる", "Get started"],
  ["setting.exportSteps", "出力の手順", "Grade export steps"],
  ["setting.grade1", "対象と期間", "Classes and dates"],
  ["setting.grade2", "列と並び順", "Columns and order"],
  ["setting.grade3", "出力前チェック", "Check grades"],
  ["setting.grade4", "出力プレビュー", "Preview export"],
  ["setting.presets", "プリセット・設定", "Presets and settings"],
  ["scoring.title","Turret 採点","Turret Grading"],
  ["scoring.names", "名前の自動表示", "Show names automatically"],
  ["scoring.keys", "キー操作", "Keyboard shortcuts"],
  ["scoring.templates", "採点テンプレ", "Grading templates"],
  ["scoring.editTemplates", "採点テンプレの編集", "Edit grading templates"],
  ["templates.new", "新規", "New"],
  ["templates.duplicate", "複製", "Duplicate"],
  ["templates.help", "書き方・AIへの依頼文", "Instructions and AI prompt"],
  ["templates.save", "シートに保存", "Save to sheet"],
  ["templates.reload", "シートから再読込", "Reload from sheet"],
  ["templates.sheet", "スプシを開く", "Open spreadsheet"],
  ["templates.select", "編集するテンプレート", "Template to edit"],
  ["templates.heading","採点テンプレート","Grading templates"],
  ["templates.helpButton","ヘルプ","Help"],
  ["templates.rename","名前を変更","Rename template"],
  ["templates.applyName","名前を確定","Apply name"],
  ["templates.cancelName","名前の変更をキャンセル","Cancel rename"],
  ["templates.more","その他の操作","More actions"],
  ["templates.duplicateRule","ルール{n}を複製","Duplicate rule {n}"],
  ["templates.deleteRule","ルール{n}を削除","Delete rule {n}"],
  ["setting.step.prepare", "シートを準備", "Prepare sheets"],
  ["setting.hint.prepare", "新規作成・JSONの再利用", "Create sheets or reuse JSON"],
  ["setting.step.classes", "クラスと生徒", "Classes and students"],
  ["setting.hint.classes", "対象の選択・名簿の取得", "Choose classes and get rosters"],
  ["setting.step.forms", "フォームを準備", "Prepare forms"],
  ["setting.hint.forms", "ひな形・クラス別作成", "Template and class forms"],
  ["setting.step.fields", "列の設定", "Set up columns"],
  ["setting.hint.fields", "追加・順序・変換", "Add, order and convert"],
  ["setting.step.sources", "回答先と通知先", "Responses and reminders"],
  ["setting.hint.sources", "接続状況と定期メール", "Connections and email"],
  ["setting.step.template", "メッセージ", "Message"],
  ["setting.hint.template", "本文と差し込み", "Text and placeholders"],
  ["setting.hint.publish", "配布・受付管理", "Posting and form access"],
  ["setting.hint.automation", "日本時間・開始と停止", "Start and stop times in JST"],
  ["common.error", "メッセージを表示できません。", "Unable to display this message."],
  ["templates.title", "採点テンプレ作成", "Create grading templates"],
  ["guide.intro", "Google フォームの回答を採点し、評価や講評を生徒ごとに Google Classroom で返却できます。クラス別の成績は CSV で出力できます。", "Grade Google Forms responses, send individual grades and feedback in Google Classroom, and export class grades as CSV files."],
  ["guide.deploy", "ウェブアプリのデプロイでは、「次のユーザーとして実行」を「自分」、「アクセスできるユーザー」を「自分のみ」に設定してください。", "When you deploy the web app, set “Execute as” to “Me” and “Who has access” to “Only myself.”"],
  ["setting.sheetLanguage", "新しく作るシートの言語を選んでください。作成後は変更できません。画面の言語はいつでも変更できます。既存のシート名や列名は変わりません。", "Choose a language for your new sheets. You can’t change it after the sheets are created. You can change the display language at any time without renaming sheets or column headers."],
  ["common.display", "表示設定", "Display settings"],
  ["common.system", "システムに従う", "Use system setting"],
  ["common.light", "ライト", "Light"],
  ["common.dark", "ダーク", "Dark"],
  ["setting.verified", "クラス別フォームを作る前に、ひな形を Google フォームで開き、「設定 → 回答」でメールアドレスの収集を「確認済み」にしてください。", "Before you create the class forms, open the form template in Google Forms. Under Settings → Responses, set “Collect email addresses” to “Verified.”"],
  ["setting.requiredGrade", "採点時に必ず入力する列を選んでください。0点も採点済みとして扱います。", "Choose a column you always fill in when grading. A score of 0 counts as graded."],
  ["scoring.duplicates", "同じ生徒が同じ授業日に複数回回答しています。比較して、採用する回答を選んでください。授業が複数回あった日は複数選べます。選ぶまで返却は保留され、選ばなかった回答もシートに残ります。", "This student submitted several responses for the same class date. Compare them and choose which to use. You can choose more than one if the class met more than once that day. Feedback stays on hold until you decide. Other responses stay in the sheet."],
  ["setting.partialSave", "採用した回答の採点が保存途中です。採点画面で該当行の点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押します。成績出力に戻り「情報更新」を押してください。", "Grading changes for a response in this export were only partially saved. In Grading, check the scores and comment for that row. If there’s no draft, re-enter your changes. Select Save all, then go back to Grade export and select Refresh."],
  ["setting.dates", "回答シートで色の付いた日付を確認し、誤記だけ直します。予定外の授業や重複にも色が付きます。運用ブック内なら「操作画面 → このシートを再チェック」を選びます。別ファイルならこの操作は不要です。成績出力で「情報更新」を押し、要確認がなくなったら出力プレビューに進みます。", "Check highlighted dates in the response sheet. Correct only mistakes. Unscheduled classes and repeat submissions are highlighted too. In the Turret spreadsheet, choose Turret → Recheck this sheet. Skip that step for a separate file. In Grade export, select Refresh. Once all issues are resolved, preview the export."],
  ["setting.checkPost", "Classroom に投稿されたか確認してください。自動では再送しません。今は確認できない場合は「保留にする」を選び、後で「管理 → 投稿を確認」から再開します。", "Turret couldn’t confirm whether this was posted. Check Classroom. Turret won’t resend it automatically. If you can’t check now, select Decide later. Return to Manage → Check post when you’re ready."],
  ["setting.markPosted", "投稿済みとして記録する", "Mark as posted"],
  ["setting.markPostedHint", "Classroom に投稿がある場合だけ選んでください。生徒には再送しません。", "Choose this only if you found the post in Classroom. Nothing will be sent to the student."],
  ["setting.resend", "この1件だけ再送", "Resend this post only"],
  ["setting.resendHint", "Classroom に投稿がないと確認した場合のみ実行してください。", "Continue only if you’ve confirmed the post isn’t in Classroom."],
  ["setting.rateLimit", "Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。", {
    "by": [
      "remaining",
      "pending"
    ],
    "forms": {
      "one_one": "Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.",
      "one_other": "Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.",
      "other_one": "Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.",
      "other_other": "Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run."
    }
  }],
  ["setting.reminderSetup", "宛先を保存しただけでは通知は始まりません。「設定 → 自動実行」で「定期メールを送る」を選び、宛先と時間帯を確認します。停止中なら「自動実行を開始」、稼働中なら「自動実行を更新」を押します。開始すると毎日、生徒への返却準備と送信も行います。定期メールだけの利用はできません。", "Saving an email address alone won’t start reminders. In Settings → Automation, select Send email reminders. Check the address and schedule. Choose Start automation if it’s off or Update automation if it’s on. Automation also prepares and posts student feedback daily. Reminders can’t run on their own."],
  ["notification.repeats","{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。",{"by":["ungraded","sets"],"forms":{"one_one":"{className} has {ungraded} ungraded response and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded response.","one_other":"{className} has {ungraded} ungraded response and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded response.","other_one":"{className} has {ungraded} ungraded responses and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.","other_other":"{className} has {ungraded} ungraded responses and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses."}}],
  ["setting.jst", "公開と受付の日時は、入力も表示も日本時間です。", "Enter all posting and form times in Japan Standard Time (JST). They’re also shown in JST."],
  ["scoring.draftConflict", "回答が変わったため、この行の採点は保存できませんでした。下書きはこのブラウザに残っています。「適用」で読み直し、最新の回答と見比べてください。", "This row wasn’t saved because the response changed. Your draft is still in this browser. Select Load to reload the sheet and compare your draft with the latest response."],
  ["setting.blankGrades", "未回答の場合と、選んだ評価列に値がない場合は空欄になります。0点は0で出力します。", "Cells are blank if there’s no response or the selected grade column is empty. A score of 0 is exported as 0."],
  ["common.settings", "設定", "Settings"],
  ["common.manage", "管理", "Manage"],
  ["common.gradeExport", "成績出力", "Grade export"],
  ["common.grading", "採点", "Grading"],
  ["common.templates", "採点テンプレート", "Grading templates"],
  ["scoring.useResponse", "この回答を採用", "Use this response"],
  ["scoring.selected", "採用済み", "Selected"],
  ["setting.postMaterials", "資料を投稿", "Post materials"],
  ["setting.feedbackStatus", "返却状況", "Feedback status"],
  ["common.postingUnconfirmed", "送信確認待ち", "Posting unconfirmed"],
  ["sheet.students", "生徒一覧", "Students"],
  ["sheet.feedbackPosts", "送信シート", "Feedback posts"],
  ["sheet.postingStatus", "送信状態", "Posting status"],
  ["sheet.email", "メールアドレス", "Email address"],
  ["sheet.classDate", "授業日", "Class date"],
  ["sheet.notPosted", "未", "Not posted"],
  ["sheet.posted", "済", "Posted"],
  ["common.menu", "操作画面", "Turret"],
  ["common.automation", "自動実行", "Automation"],
  ["common.load", "適用", "Load"],
  ["common.saveAll", "まとめて保存", "Save all"],
  ["common.refresh", "情報更新", "Refresh"],
  ["setting.progressFor.notChecked","未確認","Not checked"],
  ["setting.visibleProgress.resumeColumnSetup","列の設定を再開してください。","Resume column setup."],
  ["setting.visibleProgress.openThisStepToTry","最新情報を取得できません。手順を開いて再取得してください。","Open this step to try loading again."],
  ["setting.updateTemplatePreview.theMessageIsEmpty","本文は空です。","The message is empty."],
  ["setting.updateTemplatePreview.couldnTRefreshThePreview","プレビューを更新できませんでした。","Couldn’t refresh the preview."],
  ["setting.updateTemplatePreview.updatingThePreview","仕上がりを更新しています…","Updating the preview…"],
  ["setting.updateTemplatePreview.thePreviewUpdatesAsYou","入力に合わせて自動更新します。","The preview updates as you type."],
  ["setting.updateTemplatePreview.updatingPreview","プレビューを更新中…","Updating preview…"],
  ["setting.runTemplatePreview.couldnTUpdatePreview","プレビューを更新できませんでした：","Couldn’t update preview. "],
  ["setting.runTemplatePreview.selectRefreshPreviewToTry","。「プレビューを更新」で再試行できます。"," Select Refresh preview to try again."],
  ["setting.offerSettingsDownload.saveSettingsAsJSON","設定JSONを保存","Save settings as JSON"],
  ["setting.task.yourInputIsStillHere","入力中の内容は保持しています。内容を確認して再実行してください。","Your input is still here. Check it and try again."],
  ["setting.helpButton.help","の説明"," — help"],
  ["setting.sheetButton.openSheet","シートを開く","Open sheet"],
  ["setting.sheetButton.createTheSheetFirst","先に対象シートを作成してください","Create the sheet first"],
  ["setting.saveFooter.saveThisStep","この手順を保存","Save this step"],
  ["setting.saveFooter.saveSettings","設定の保存","Save settings"],
  ["setting.saveFooter.youCanSaveUnfinishedSettings","未完成でも保存できます。","You can save unfinished settings."],
  ["setting.saveFooter.undoChanges","入力を戻す","Undo changes"],
  ["setting.headerOptions.chooseAColumn","列を選択","Choose a column"],
  ["setting.headerOptions.createNew","＋ 新規作成…","+ Create new…"],
  ["setting.pageStatus.unsaved","未保存","Unsaved"],
  ["setting.pageStatus.complete","設定済み","Complete"],
  ["setting.pageStatus.incomplete","未完了","Incomplete"],
  ["setting.pageStatus.needsReview","要確認","Needs review"],
  ["setting.pageStatus.next","次へ：","Next: "],
  ["setting.pageStatus.restoreYourSettings","設定の復旧が必要です","Restore your settings"],
  ["setting.pageStatus.theLastSaveCouldnT","直前の保存を完全に復旧できませんでした。内部設定と設定JSONを確認してください。","The last save couldn’t be fully restored. Check the stored settings and your JSON backup."],
  ["setting.pageStatus.toStopAutomationGoTo","「設定 → 自動実行」から自動実行を停止できます。","To stop automation, go to Settings → Automation."],
  ["setting.step.reuseSettingsJSON","前の設定を再利用(JSON)","Reuse settings (JSON)"],
  ["setting.step.classes2","クラス","Classes"],
  ["setting.step.selected","選択中","Selected"],
  ["setting.step.students","生徒","Students"],
  ["setting.step.getClasses","1　クラス一覧を取得","1  Get classes"],
  ["setting.step.classesAreSortedByThe","取得時にクラス名の数字順で整列します。","Classes are sorted by the numbers in their names."],
  ["setting.step.getOrRefresh","取得・更新","Get or refresh"],
  ["setting.step.selectClasses","2　対象クラスを選択","2  Select classes"],
  ["setting.step.enterInTheSyncColumn","シートの「同期対象(1)」または「Sync (1)」に 1 を入力","Enter 1 in the sync column for each class."],
  ["setting.step.openClasses","クラス一覧を開く","Open classes"],
  ["setting.step.getStudentsForSelectedClasses","3　選んだクラスの生徒を取得","3  Get students for selected classes"],
  ["setting.step.getOrRefreshStudents","生徒を取得・更新","Get or refresh students"],
  ["setting.step.studentsAreSortedByClass","生徒はクラス別・出席番号順（空欄は名前順）で整列します。転退学者は生徒一覧の「除外(1)」に 1 を入力してください。再取得後も除外を保持し、送信・名前補完・成績出力の対象から外します。行を削除しただけの場合は、Classroomに登録が残っていると再取得で戻ります。","Students are sorted by class and student number, then by name for missing numbers. Enter 1 in the exclusion column for students who have left. They stay excluded from posting, name lookup and grade exports even after a refresh. If you delete a row, the student will reappear if still enrolled in Classroom."],
  ["setting.step.checkStudents","生徒一覧を確認","Check students"],
  ["setting.step.refreshSelection","選択状態を更新","Refresh selection"],
  ["setting.step.sortRowsOnTheSheets","並べ替えは各シート上で行ってください。手編集後は「選択状態を更新」で管理画面へ反映します。生徒の再取得時はNoを連番で振り直します。","Sort rows on the sheets. After editing, choose Refresh selection. Importing students renumbers the rows."],
  ["setting.step.responseConnections","回答先の接続","Response connections"],
  ["setting.step.checkUngradedResponsesPendingPosts","未採点・送信待ち・要確認は管理画面で確認します。返却記録の不整合や連続失敗は自動実行した本人にメールで通知します。","Check ungraded responses, feedback ready to post and issues in Manage. Turret emails the automation owner about inconsistent records or repeated failures."],
  ["setting.mapping.responseSheetsAndClasses","回答シートとクラスの対応表","Response sheets and classes"],
  ["setting.mapping.matchEachResponseSheetTo","回答の送信先クラスを指定します。フォーム作成時に自動登録され、クラス名を選ぶとcourseIdが自動反映されます。","Match each response sheet to a class. Creating a form adds a row. Choosing a class fills in its course ID."],
  ["setting.mapping.openMappings","対応表シートへ","Open Response mapping"],
  ["setting.mapping.refreshMappings","対応表を更新","Refresh mappings"],
  ["setting.mapping.refreshAfterAddingClassesOr","クラス追加後や既存行の自動反映を整えるときに更新してください。割り当てとメモは保持します。","Refresh after adding classes or to restore automatic lookups. Assignments and notes are kept."],
  ["setting.mapping.prepareFormsAndConnectResponses","先にフォームを準備して回答先を接続してください。","Prepare forms and connect responses first."],
  ["setting.mapping.checkOrChangeClasses","クラスの割り当てを確認・変更","Check or change classes"],
  ["setting.sheetHelp.moveThisWindowToEdit","シートを編集後、「状態を更新」を押します。閉じた場合は、スプレッドシートの「操作画面 → 管理画面を開く」から開き直してください。","After editing the sheet, choose Refresh status. To reopen, select Turret → Open settings in the spreadsheet."],
  ["setting.columnMessages.someClassesStillNeedColumn","全クラスへの反映が途中です。","Some classes still need column updates."],
  ["setting.columnMessages.resumeColumnSetup","列の設定を再開","Resume column setup"],
  ["setting.columnMessages.toCreateOnSaveMissing","作成予定（保存時に不足分のみ追加）","To create on save (missing columns only)"],
  ["setting.fields.studentEmailColumn","生徒メールの列","Student email column"],
  ["setting.fields.matchesRespondentsToTheRoster","回答者を名簿と照合します。","Matches respondents to the roster."],
  ["setting.fields.studentNameColumn","生徒名の列","Student name column"],
  ["setting.fields.showsStudentNamesInImported","取り込んだ回答の名前表示に使います。","Shows student names in imported responses."],
  ["setting.fields.columnThatMarksWorkAs","採点済みを判定する列","Column that marks work as graded"],
  ["setting.fields.aNonemptyValueIncludesThe","空でない回答を取り込みます。項目に未登録なら自動で追加します。","Turret includes only responses with a value in this column. It adds this field automatically if needed."],
  ["setting.fields.addField","取り込み項目を追加","Add field"],
  ["setting.fields.columnRoles","列の役割","Column roles"],
  ["setting.fields.allClassesUseTheSame","全クラスで共通の列を使います。保存済みの列名も候補に残します。","All classes use the same columns. Previously saved names are still available."],
  ["setting.fields.getColumnNamesFromResponses","回答シートから列名候補を取得","Get column names from responses"],
  ["setting.fields.loadingColumnNames","列名候補を取得しています…","Loading column names…"],
  ["setting.fields.createdAutomaticallyFixedNamesMessage","（自動作成・列名変更不可）　本文の保存列："," (created automatically, fixed names). Message column: "],
  ["setting.fields.fixed","（固定）"," (fixed)"],
  ["setting.fields.fieldsToIncludeInFeedback","各列のメッセージへの取り込みルール","Fields to include in feedback"],
  ["setting.fields.inTheBottomRowChoose","最下行で既存の列を選ぶか「新規作成」で列名を入力します。差し込み名は半角英数字とアンダースコアで指定します。同名の既存列と回答・採点値・入力規則は保持します。× は取り込みの解除だけで、作成済みの列と回答は残ります。","In the bottom row, choose a column or select Create new and type its name. Use letters, digits and underscores for placeholders. Existing answers, grades and validation rules are kept. × removes the field from feedback only. It keeps the column and answers."],
  ["setting.fields.addAFieldInThe","最下行で項目を追加できます。左端をドラッグして並べ替えると、保存時に全クラスの追加列がこの順に並びます。フォームの質問順は変わりません。","Add a field in the bottom row. Drag the left edge to reorder added columns for all classes on save. Form questions stay in their original order."],
  ["setting.fields.feedbackFieldRules","列の取り込みルール","Feedback field rules"],
  ["setting.fields.responseColumn","回答シートの列名","Response column"],
  ["setting.fields.placeholder","差し込み名","Placeholder"],
  ["setting.fields.format","値の扱い","Format"],
  ["setting.gradeExample.originalGrade","元の評価値","Original grade"],
  ["setting.scaleSummary.more","/ ほか","/ more: "],
  ["setting.scaleSummary.noConversionsYet","変換表は未設定です","No conversions yet"],
  ["setting.gradeRows.originalValue","元の値","Original value"],
  ["setting.gradeRows.displayAs","表示する値","Display as"],
  ["setting.gradeRows.delete","削除","Delete"],
  ["setting.gradeScale.sharedConversionsForLinkedFields","共通の変換表（継承する項目用）：","Shared conversions for linked fields: "],
  ["setting.gradeScale.sharedConversions","共通の変換表","Shared conversions"],
  ["setting.gradeScale.unmatchedValuesStayUnchangedNumbers","一致しない値はそのまま使用。数値の 5・05・+5.0 は同じ値です。","Unmatched values stay unchanged. Numbers such as 5, 05 and +5.0 are equivalent."],
  ["setting.gradeScale.addConversion","＋ 変換を追加","+ Add conversion"],
  ["setting.fieldScale.gradeConversion","評価の変換：","Grade conversion: "],
  ["setting.fieldScale.shared","（共通）"," (shared)"],
  ["setting.fieldScale.useSharedConversions","共通の変換表を使う","Use shared conversions"],
  ["setting.fieldScale.customizeThisField","この項目専用に変更","Customize this field"],
  ["setting.fieldScale.conversionsByField","項目別の評価変換","Conversions by field"],
  ["setting.fieldScale.thisFieldUsesTheShared","下の共通の変換表を使います。専用に変更すると、項目ごとに編集できます。","This field uses the shared table below. Choose Customize this field to edit it separately."],
  ["setting.fieldCard.newColumnName","新しい列名","New column name"],
  ["setting.fieldCard.toCreate","作成予定","To create"],
  ["setting.fieldCard.textAsEntered","文字（そのまま）","Text (as entered)"],
  ["setting.fieldCard.date","日付","Date"],
  ["setting.fieldCard.gradeConvertToALevel","評価（段階に変換）","Grade (convert to a level)"],
  ["setting.fieldCard.field","項目","Field "],
  ["setting.fieldCard.move","を移動"," — move"],
  ["setting.fieldCard.dragOrUseTheUp","ドラッグまたは上下キーで移動","Drag or use the up and down arrows"],
  ["setting.fieldCard.eGFeedback","例：feedback","e.g. feedback"],
  ["setting.fieldCard.removeFromFeedback","を取り込みから外す"," — remove from feedback"],
  ["setting.tokenItems.studentName","生徒の名前","Student name"],
  ["setting.tokenItems.studentsName","生徒一覧・名前","Students · Name"],
  ["setting.tokenItems.hanaYamada","山田 はな","Hana Yamada"],
  ["setting.tokenItems.className","クラス名","Class name"],
  ["setting.tokenItems.studentsClass","生徒一覧・クラス名","Students · Class"],
  ["setting.tokenItems.classA","1年A組","Class 1A"],
  ["setting.tokenItems.classroomCourseID","ClassroomのコースID","Classroom course ID"],
  ["setting.tokenItems.studentsCourseID","生徒一覧・コースID","Students · Course ID"],
  ["setting.tokenItems.postNumber","送信の通し番号","Post number"],
  ["setting.tokenItems.feedbackPostsNo","送信シート・No","Feedback posts · No."],
  ["setting.tokenItems.feedbackField","取り込み項目","Feedback field"],
  ["setting.tokenItems.responseSheet","回答シート・","Response sheet · "],
  ["setting.tokenItems.sampleValue","確認用の値","Sample value"],
  ["setting.template.messageToStudents","生徒に送る本文","Message to students"],
  ["setting.template.insertPlaceholdersSuchAsStudent","候補から {student_name} などを挿入できます。値が空の項目は対応する行が省略されます。","Insert placeholders such as {student_name}. Lines for empty fields are omitted."],
  ["setting.template.typeYourMessageHere","ここに本文を入力してください","Type your message here"],
  ["setting.template.thePreviewUpdatesAsYou","入力に合わせて仕上がりを自動更新します。","The preview updates as you type."],
  ["setting.template.refreshPreview","プレビューを更新","Refresh preview"],
  ["setting.template.insertAPlaceholder","差し込み候補","Insert a placeholder"],
  ["setting.template.selectAPlaceholderToInsert","候補を押すと、本文のカーソル位置に挿入します。","Select a placeholder to insert it at the cursor."],
  ["setting.template.placeholder","差し込み名：{","Placeholder: {"],
  ["setting.template.source","取得元：","Source: "],
  ["setting.template.example","例：","Example:"],
  ["setting.template.messagePreview","仕上がりの確認","Message preview"],
  ["setting.template.sampleDataOnlyNothingWill","架空のデータ・送信しません","Sample data only. Nothing will be sent."],
  ["setting.recipients.emailReminderRecipientsOptional","定期メールの通知先（任意）","Email reminder recipients (optional)"],
  ["setting.recipients.recipients","通知先","Recipients"],
  ["setting.recipients.addRecipient","宛先を追加","Add recipient"],
  ["setting.automation.dailySchedule","毎日の時間帯","Daily schedule"],
  ["setting.automation.japanStandardTimeJSTEach","日本時間。指定した1時間の間に実行（分単位の定刻指定ではありません）","Japan Standard Time (JST). Each task runs within the selected hour, not at an exact minute."],
  ["setting.automation.checkAutomation","稼働状況を確認","Check automation"],
  ["setting.automation.automationOn","自動実行中","Automation on"],
  ["setting.automation.off","停止中","Off"],
  ["setting.automation.prepareFeedback","① 送信データを準備","1. Prepare feedback"],
  ["setting.automation.postToStudents","② 生徒に送信","2. Post to students"],
  ["setting.automation.emailReminders","③ 定期メール","3. Email reminders"],
  ["setting.automation.sendEmailReminders","定期メールを送る","Send email reminders"],
  ["setting.automation.includeErrorTypesAndSolutions","エラーの種類と対処を載せる","Include error types and solutions"],
  ["setting.automation.none","未登録","None"],
  ["setting.automation.currentReminders","稼働中の通知","Current reminders"],
  ["setting.automation.jstWithinTheHour","時台",":00 JST (within the hour)"],
  ["setting.automation.updateAutomation","自動実行を更新","Update automation"],
  ["setting.automation.startAutomation","自動実行を開始","Start automation"],
  ["setting.automation.stopAutomation","自動実行を停止","Stop automation"],
  ["setting.automation.resetScheduleInputs","時間帯の入力を戻す","Reset schedule inputs"],
  ["setting.automation.legacyTriggers","以前の処理のトリガーが","Legacy triggers: "],
  ["setting.automation.reviewThemWhenStartingOr","件あります。開始・停止時に対象を確認します。",". Review them when starting or stopping automation."],
  ["setting.automation.triggerManagement","トリガーの管理","Trigger management"],
  ["setting.automation.youCanManageOnlyThis","このアカウントの管理対象トリガーだけを操作します。別の管理者のトリガーは表示できません。管理者を1人に決めて運用してください。","You can manage only this account’s triggers. Other accounts’ triggers are hidden. Assign one person to manage automation."],
  ["setting.automation.automationNotes","自動実行の補足（","Automation notes ("],
  ["setting.automation.suffix","件）",")"],
  ["setting.automation.recentActivity","直近の実行","Recent activity"],
  ["setting.lastRuns.prepareFeedback","送信データ準備","Prepare feedback"],
  ["setting.lastRuns.post","送信","Post"],
  ["setting.lastRuns.reminders","通知","Reminders"],
  ["setting.lastRuns.complete","完了","Complete"],
  ["setting.lastRuns.failed","失敗","Failed"],
  ["setting.lastRuns.posted","送信済み","Posted"],
  ["setting.lastRuns.nothingToDo","対象なし","Nothing to do"],
  ["setting.lastRuns.postingResultUnknown","送信結果不明","Posting result unknown"],
  ["setting.lastRuns.awaitingVerification","再確認待ち","Awaiting verification"],
  ["setting.lastRuns.didnTRun","未実行","Didn’t run"],
  ["setting.lastRuns.waitingToResume","継続待ち","Waiting to resume"],
  ["setting.lastRuns.duration","· 所要時間","· Duration: "],
  ["setting.lastRuns.s","秒"," s"],
  ["setting.lastRuns.noActivityYet","まだ実行記録はありません。","No activity yet."],
  ["setting.diagnostics.noIssuesFoundInThe","今回の確認範囲では問題なし","No issues found in the data checked"],
  ["setting.diagnostics.reviewNeeded","確認が必要","Review needed"],
  ["setting.diagnostics.issuesFound","問題があります","Issues found"],
  ["setting.diagnostics.results","確認結果","Results"],
  ["setting.diagnostics.sources","参照元","Sources"],
  ["setting.diagnostics.sheets","対象シート","Sheets"],
  ["setting.diagnostics.candidates","処理候補","Candidates"],
  ["setting.diagnostics.messagesChecked","本文確認","Messages checked"],
  ["setting.diagnostics.excluded","対象外","Excluded"],
  ["setting.diagnostics.checked","確認済み","Checked"],
  ["setting.diagnostics.issues","問題あり","Issues"],
  ["setting.diagnostics.review","確認","Review"],
  ["setting.diagnostics.next","次にすること：","Next: "],
  ["setting.diagnostics.theCheckReachedItsLimit","確認件数が上限に達しました。結果は一部のデータに限られます。未確認のデータが残っています。","The check reached its limit. These are partial results. Some data hasn’t been checked."],
  ["setting.diagnostics.sampleRecipientsAndMessages","宛先と本文の確認例","Sample recipients and messages"],
  ["setting.diagnostics.actualDataUpToExamples","実データ・最大10件","Actual data, up to 10 examples"],
  ["setting.diagnostics.nameMissing","名前未設定","Name missing"],
  ["setting.diagnostics.classMissing","クラス未設定","Class missing"],
  ["setting.diagnostics.recipient","宛先","Recipient"],
  ["setting.diagnostics.notSet","未設定","Not set"],
  ["setting.diagnostics.courseID","コースID","Course ID"],
  ["setting.diagnostics.row","{row}行目","Row {row}"],
  ["setting.diagnostics.readyToPost","送信待ち","Ready to post"],
  ["setting.diagnostics.savedMessageFromTheFeedback","送信シートに保存されている本文です。","Saved message from the Feedback posts sheet."],
  ["setting.diagnostics.previewGeneratedFromYourCurrent","現在の設定で確認用に生成した本文です。","Preview generated from your current settings."],
  ["setting.diagnostics.emptyMessage","（本文なし）","(Empty message)"],
  ["setting.diagnostics.noMessagesToShowCheck","表示できる本文はありません。上の確認結果をご覧ください。","No messages to show. Check the results above."],
  ["setting.diagnostics.preflightCheck","送信前の診断","Preflight check"],
  ["setting.diagnostics.readsActualDataWithoutChanging","実データを読み取り専用で確認します。","Reads actual data without changing it."],
  ["setting.diagnostics.thisChecksCurrentDataOnly","診断時点のデータを確認する機能です。Google Classroomへの投稿権限や、今後の送信成功を保証するものではありません。設定やデータを変更したら、再度診断してください。","This checks current data only. It can’t guarantee Classroom posting permission or future success. Run it again after changing settings or data."],
  ["setting.diagnostics.checkSavedSettings","保存済み設定で診断する","Check saved settings"],
  ["setting.diagnostics.showResults","診断結果を表示","Show results"],
  ["setting.health.systemStatus","運用の状態","System status"],
  ["setting.health.causeAndNextSteps","原因・次にすること","Cause and next steps"],
  ["setting.health.checkSheet","シートを確認","Check sheet"],
  ["setting.health.settingsFeedbackRecordsAndRecent","設定・送信シート・直近の実行に問題はありません。","Settings, feedback records and recent runs look good."],
  ["setting.health.refreshAndCheckErrorsAnd","状態を更新し、エラーと直近の実行を確認してください。","Refresh and check errors and recent activity."],
  ["setting.health.errorHistory","過去のエラー履歴","Error history"],
  ["setting.health.suffix","件 ·"," ·"],
  ["setting.health.viewHistory","履歴を確認","View history"],
  ["setting.runDiagnostics.settingsChangedDuringTheCheck","診断中に設定が変更されました。状態を更新して再診断してください。","Settings changed during the check. Refresh and run it again."],
  ["setting.runDiagnostics.checkCompleteReviewTheScope","診断が完了しました。確認範囲と本文をご確認ください。","Check complete. Review the scope and messages."],
  ["setting.runDiagnostics.checkCompleteReviewTheSuggested","診断が完了しました。確認結果の「次にすること」をご確認ください。","Check complete. Review the suggested next steps."],
  ["setting.maintenanceSheetLinks.openSpreadsheet","スプレッドシートを開く","Open spreadsheet"],
  ["setting.maintenanceSheetLinks.noSpreadsheetConnected","スプレッドシート未接続","No spreadsheet connected"],
  ["setting.returnOverview.automationOff","自動実行停止中","Automation off"],
  ["setting.returnOverview.automationStatusUnknown","自動実行の状態不明","Automation status unknown"],
  ["setting.returnOverview.checkingFeedbackStatus","返却状況を集計しています…","Checking feedback status…"],
  ["setting.returnOverview.selectRefreshForTheLatest","情報更新で最新の返却状況を確認してください。","Select Refresh for the latest feedback status."],
  ["setting.returnOverview.checkWhetherFeedbackWasPosted","投稿結果を確認してください","Check whether feedback was posted"],
  ["setting.returnOverview.reviewNeeded","確認が必要です","Review needed"],
  ["setting.returnOverview.runningNormally","正常に稼働しています","Running normally"],
  ["setting.returnOverview.thesePostsWonTBe","対象の送信行は自動で再送しません。","These posts won’t be retried automatically."],
  ["setting.returnOverview.checkTheClassBreakdownFor","クラスの内訳から原因を確認してください。","Check the class breakdown for details."],
  ["setting.returnOverview.checkAutomationSettings","自動実行の設定を確認してください。","Check automation settings."],
  ["setting.returnOverview.checkRunResultsInMaintenance","メンテナンスで実行結果を確認してください。","Check run results in Maintenance."],
  ["setting.returnOverview.noActionNeeded","手動で対応する問題はありません。","No action needed."],
  ["setting.returnOverview.daily","毎日","Daily "],
  ["setting.returnOverview.runHistory","実行履歴","Run history"],
  ["setting.returnOverview.preparation","送信準備","Preparation"],
  ["setting.returnOverview.individualFeedback","個別返却","Individual feedback"],
  ["setting.returnOverview.postingResultUnknown","投稿結果不明","Posting result unknown"],
  ["setting.returnOverview.waitingToVerifyPostID","投稿IDの照合待ち","Waiting to verify post ID"],
  ["setting.returnOverview.postedCheckRecords","投稿済み・記録を確認","Posted. Check records"],
  ["setting.returnOverview.postingFailed","送信エラー","Posting failed"],
  ["setting.returnOverview.conflictingRecords","記録の不整合","Conflicting records"],
  ["setting.returnOverview.checkRecipientAndOriginalResponse","送信先・元回答を確認","Check recipient and original response"],
  ["setting.returnOverview.checkPost","投稿を確認 →","Check post →"],
  ["setting.returnOverview.openFeedbackSheet","送信シートへ","Open Feedback posts sheet"],
  ["setting.returnOverview.viewBreakdown","内訳を見る","View breakdown"],
  ["setting.returnOverview.issuesWithoutASourceResponse","元回答のない問題","Issues without a source response: "],
  ["setting.returnOverview.checkThePostingRecords","件。送信記録を確認してください。",". Check the posting records."],
  ["setting.returnOverview.postingRecordsToReview","確認が必要な送信記録","Posting records to review"],
  ["setting.returnOverview.feedbackPosts","送信シート","Feedback posts"],
  ["setting.returnOverview.rows","{row}行","Row {row}"],
  ["setting.returnOverview.noRecoveryHistoryYet","まだ復旧履歴はありません。","No recovery history yet."],
  ["setting.returnOverview.feedbackByClass","クラス別の返却状況","Feedback by class"],
  ["setting.returnOverview.classAndResponseTab","クラス・回答タブ","Class and response tab"],
  ["setting.returnOverview.ungraded","未採点","Ungraded"],
  ["setting.returnOverview.returned","返却済み","Posted"],
  ["setting.returnOverview.total","合計","Total"],
  ["setting.returnOverview.manualAndAutomaticRepairs","対応・自動修復の履歴","Manual and automatic repairs"],
  ["setting.maintenance.recheckPostIDs","投稿IDを再照合","Recheck post IDs"],
  ["setting.maintenance.errorHistory","エラー履歴","Error history"],
  ["setting.maintenance.formAvailabilityAndMaterials","フォームの受付・資料投稿","Form availability and materials"],
  ["setting.maintenance.recheckingRepairsRecordsOnlyNothing","再照合は記録の修復だけを行います。Classroomへの投稿はありません。","Rechecking repairs records only. Nothing is posted to Classroom."],
  ["setting.maintenance.bulkActionsAndMigration","一括操作・旧データの移行","Bulk actions and migration"],
  ["setting.maintenance.clearData","データのクリア","Clear data"],
  ["setting.maintenance.legacyGradesSource","旧評価データ（移行元）","Legacy grades (source)"],
  ["setting.maintenance.migrateBeforeClearing","件。移行前にクリアしないでください。",". Migrate before clearing."],
  ["setting.maintenance.clear","クリア","Clear"],
  ["setting.maintenance.awaitingReview","件 · 確認待ち"," · Awaiting review: "],
  ["setting.maintenance.errorLog","エラーログ","Error log"],
  ["setting.recoveryAction.automationHistory","自動実行の履歴","Automation history"],
  ["setting.recoveryAction.noResponsesNeedReview","確認が必要な回答はありません。","No responses need review."],
  ["setting.recoveryAction.checkPost","投稿結果の確認","Check post"],
  ["setting.recoveryAction.aPostIDExistsIf","投稿IDがあります。保留にすると次回の定時送信で再照合します。","A post ID exists. If you decide later, the next scheduled run will check it again."],
  ["setting.recoveryAction.plannedMessage","送信予定だった内容","Planned message"],
  ["setting.recoveryAction.checkClassroom","Classroomで確認 ↗","Check Classroom ↗"],
  ["setting.recoveryAction.decideLater","保留にする","Decide later"],
  ["setting.recoveryAction.recheckAllPostIDs","全件の投稿IDを再照合","Recheck all post IDs"],
  ["setting.recoveryAction.checkClassroomHome","Classroomのホームで確認 ↗","Check Classroom home ↗"],
  ["setting.recoveryAction.resendThisPostOnly","この1件を再送しますか？","Resend this post only?"],
  ["setting.recoveryAction.markAsPosted","投稿済みとして記録しますか？","Mark as posted?"],
  ["setting.recoveryAction.couldnTConfirmTheRecovery","復旧結果を確認できませんでした。情報更新してから状態を確認してください。","Couldn’t confirm the recovery result. Refresh and check before continuing. "],
  ["setting.recoveryAction.couldnTReloadSelectRefresh","画面の更新に失敗しました。情報更新してください。","Couldn’t reload. Select Refresh."],
  ["setting.settings.everythingForMigration","全部まとめて（引っ越し用）","Everything (for migration)"],
  ["setting.settings.oneFileWithManagementSettings","管理設定・採点設定・採点テンプレパックを1ファイルにまとめます。読み込みでは3種類とも置き換えます。","One file with management settings, grading settings and grading templates. Importing replaces all three."],
  ["setting.settings.managementSettings","管理設定","Management settings"],
  ["setting.settings.includesFeedbackFieldsMessageGraded","取り込み項目・返信本文・採点済みの判定列・自動実行の希望時刻を保存します。読み込みでは管理設定を置き換えます。","Includes feedback fields, message, graded indicator and preferred schedule. Importing replaces management settings."],
  ["setting.settings.gradingSettings","採点設定","Grading settings"],
  ["setting.settings.includesDisplayedColumnsScoresComments","表示列・得点列・講評列とテンプレートの選択を保存します。点数や講評の中身、テンプレート本体は含みません。読み込みでは採点設定を置き換えます。","Saves which columns to use for display, scores and comments, plus your template choice. Does not include actual scores, comments or templates. Importing replaces grading settings."],
  ["setting.settings.gradingTemplatePack","採点テンプレパック","Grading template pack"],
  ["setting.settings.includesConditionsCommentsOutputVisibility","テンプレートの条件・講評文・出力ごとの表示・各枠の入力制限を保存します。読み込みでは追加します。同名のテンプレートが1つでもあると、全体を読み込みません。","Includes conditions, comments, output visibility and input limits. Importing adds templates. If any name already exists, nothing is imported."],
  ["setting.settings.currentSettings","編集中の設定","Current settings"],
  ["setting.settings.saveFormsFieldsAndMessage","フォーム・項目・本文をまとめて保存","Save forms, fields and message together"],
  ["setting.settings.saveChanges","変更を保存","Save changes"],
  ["setting.settings.scheduleChangesArePendingSaving","時間帯の入力は未確定です。ここで保存しても自動実行は変わりません。","Schedule changes are pending. Saving here won’t change automation."],
  ["setting.settings.confirmScheduleInAutomation","自動実行で時間帯を確定","Confirm schedule in Automation"],
  ["setting.settings.onlySavedSettingsAreExported","書き出しは保存済みの内容が対象です。管理・採点・テンプレ編集の各画面で変更を保存してください。時間帯は自動実行画面で確定します。","Only saved settings are exported. Save your changes in management, grading and template editing first. Confirm schedules in Automation."],
  ["setting.settings.importAndExportJSON","JSONの入出力","Import and export JSON"],
  ["setting.settings.excludesRostersPostsActiveAutomation","名簿・送信履歴・自動実行の有効状態に加え、回答・採点結果・フォーム受付終了予約も含みません。","Excludes rosters, posts, active automation, responses, grades and scheduled form closing times."],
  ["setting.settings.moveRostersResponsesGradesAnd","名簿・回答・採点結果・送信履歴の移行はスプレッドシート側で行ってください。","Move rosters, responses, grades and posting history in the spreadsheet."],
  ["setting.settings.export","出力","Export"],
  ["setting.settings.exportType","出力する種類","Export type"],
  ["setting.settings.includeTheFormTemplateURL","ひな形フォームのURLを含める","Include the form template URL"],
  ["setting.settings.includeReminderEmailAddresses","通知先メールを含める","Include reminder email addresses"],
  ["setting.settings.exportJSON","JSONを書き出す","Export JSON"],
  ["setting.settings.import","入力","Import"],
  ["setting.settings.jsonFile","読み込むJSONファイル","JSON file"],
  ["setting.settings.turretDetectsTheFileType","種類はファイルの内容から自動判定します。内容を確認してから適用してください。","Turret detects the file type. Review before applying."],
  ["setting.settings.detected","判定結果：","Detected:"],
  ["setting.settings.applyReviewedSettings","確認した設定を適用","Apply reviewed settings"],
  ["setting.settings.cancelImport","読み込みを取り消す","Cancel import"],
  ["setting.legacyMigration.migrateLegacyGrades","旧評価データの移行","Migrate legacy grades"],
  ["setting.legacyMigration.prepareFeedbackUsesPreviouslyImported","「送信データを準備」で、旧取り込み値を優先して引き継ぎます。旧シートは確認用に残ります。","Prepare feedback uses previously imported values first. The old sheet stays available for review."],
  ["setting.legacyMigration.notMigrated","未移行","Not migrated: "],
  ["setting.legacyMigration.checkLegacyGrades","旧評価データを確認","Check legacy grades"],
  ["setting.bulkReturn.feedbackRecords","送信データ","Feedback records"],
  ["setting.bulkReturn.prepareFeedback","1　送信データを準備","1  Prepare feedback"],
  ["setting.bulkReturn.gradedResponsesSaveMessagesAnd","採点済みの回答 → 返信本文と宛先を送信シートに保存","Graded responses → Save messages and recipients to the Feedback posts sheet"],
  ["setting.bulkReturn.prepare","準備する","Prepare"],
  ["setting.bulkReturn.postToStudents","2　生徒に送信","2  Post to students"],
  ["setting.bulkReturn.savedUnpostedMessagesClassroom","保存済みの未送信本文 → Classroom","Saved, unposted messages → Classroom"],
  ["setting.bulkReturn.reviewPosts","送信内容を確認","Review posts"],
  ["setting.bulkReturn.changingGradesOrTemplatesAfter","準備後の採点・テンプレート変更で、保存済みの本文は自動更新されません。","Changing grades or templates after preparation won’t update saved messages."],
  ["setting.updateDirtyStatus.unsaved","未保存：","Unsaved: "],
  ["setting.updateDirtyStatus.inputIsKeptWhenSwitching","（画面の切り替え・状態の更新でも入力を保持）"," (input is kept when switching screens or refreshing)"],
  ["setting.updateDirtyStatus.showingSavedSettings","保存済みの設定を表示しています","Showing saved settings"],
  ["setting.requireSaved.saveTheseStepsFirstOr","先に未保存の手順を保存するか「入力を戻す」を選んでください：","Save these steps first or choose Undo changes: "],
  ["setting.requireSaved.yourInputIsStillHere","入力内容は保持しています。","Your input is still here."],
  ["setting.refresh.couldnTLoadSettingsSelect","現在の設定を取得できませんでした。「状態を更新」で再試行してください。自動実行の停止はできます。","Couldn’t load settings. Select Refresh status to try again. You can still stop automation."],
  ["setting.saveWithColumns.couldnTCheckResponseColumns","回答列を確認できません。候補を再取得してください。","Couldn’t check response columns. Load the names again."],
  ["setting.saveWithColumns.resumeColumnSetupFirst","先に列の設定を再開してください。","Resume column setup first."],
  ["setting.saveWithColumns.enterANewColumnName","新しい列名を入力してください。","Enter a new column name."],
  ["setting.saveWithColumns.reviewColumnsToAdd","追加する列を確認","Review columns to add"],
  ["setting.saveWithColumns.across","全","Across "],
  ["setting.saveWithColumns.theseColumnsWillBeAdded","今後作成するフォームの回答タブに追加します。","These columns will be added to new response tabs."],
  ["setting.saveWithColumns.existingResponsesAndGradesAre","既存の回答と採点値は保持します。","Existing responses and grades are kept."],
  ["setting.saveWithColumns.save","保存する","Save"],
  ["setting.saveWithColumns.settingsSaved","設定を保存しました。","Settings saved."],
  ["setting.saveWithColumns.yourScheduleEditsAreStill","時間帯の入力は保持しています。","Your schedule edits are still here."],
  ["setting.saveAllSettings.confirmTheScheduleInAutomation","時間帯は「自動実行」で確定してください。入力は保持しています。","Confirm the schedule in Automation. Your edits are still here."],
  ["setting.saveAllSettings.noChangesToSave","保存する変更はありません。","No changes to save."],
  ["setting.saveAllSettings.settingsChangedElsewhereCheckEach","外部で設定が変更されています。各手順の入力を確認し、競合を解消してから保存してください。入力は保持しています。","Settings changed elsewhere. Check each step and resolve conflicts before saving. Your input is still here."],
  ["setting.confirmAction.continue","実行する","Continue"],
  ["setting.actionSummary.recipientsStudentsListedOnThe","送信先：送信シートの生徒（Classroom）","Recipients: students listed on the Feedback posts sheet (Classroom)"],
  ["setting.actionSummary.notPosted","未送信：","Not posted: "],
  ["setting.actionSummary.awaitingConfirmation","送信確認待ち：","Posting unconfirmed: "],
  ["setting.actionSummary.noAutomaticRetry","件（自動再送しません）"," (no automatic retry)"],
  ["setting.actionSummary.youCanTUndoPosts","送信後のメッセージは取り消せません。先に送信シートの本文と宛先をご確認ください。","You can’t undo posts. Check the saved messages and recipients on the Feedback posts sheet first."],
  ["setting.actionSummary.legacyGrades","対象：評価データ","Legacy grades: "],
  ["setting.actionSummary.thisPermanentlyRemovesDataRows","データ行を削除します。元のフォーム回答と送信シートは残ります。削除は元に戻せません。","This permanently removes data rows. Original responses and the Feedback posts sheet are kept."],
  ["setting.actionSummary.notPosted2","未送信","Not posted: "],
  ["setting.actionSummary.errorLog","対象：エラーシート","Error log: "],
  ["setting.actionSummary.thisPermanentlyClearsTheLog","エラーログを削除します。原因そのものは解消されません。削除は元に戻せません。","This permanently clears the log. It won’t fix the underlying issues."],
  ["setting.runAction.postToStudents","生徒への送信","Post to students"],
  ["setting.runAction.clearLegacyGrades","評価データの削除","Clear legacy grades"],
  ["setting.runAction.clearFeedbackRows","送信シートのクリア","Clear feedback rows"],
  ["setting.runAction.clearErrorLog","エラーログの削除","Clear error log"],
  ["setting.runAction.done","処理が完了しました。","Done."],
  ["setting.configureSchedule.saveRecipientsInResponsesAnd","回答先と通知先で通知先を登録してください。","Save recipients in Responses and reminders first."],
  ["setting.configureSchedule.schedulePreparationFirstThenPosting","準備、送信、通知の順に時間帯を設定してください。","Schedule preparation first, then posting, then reminders."],
  ["setting.configureSchedule.thisStopsManagedAutomationCreated","このアカウントが作成した管理対象の自動実行を停止します。","This stops managed automation created by this account."],
  ["setting.configureSchedule.legacyTriggers","以前の処理のトリガー","Legacy triggers: "],
  ["setting.configureSchedule.willAlsoBeRemoved","件も削除します。"," will also be removed."],
  ["setting.configureSchedule.otherTriggersAndAccountsAre","他の用途や別アカウントのトリガーは対象外です。","Other triggers and accounts are unaffected."],
  ["setting.configureSchedule.dailyJST","毎日・日本時間","Daily (JST)"],
  ["setting.configureSchedule.prepareFeedback","送信データの準備：","Prepare feedback: "],
  ["setting.configureSchedule.postToStudents","生徒への送信：","Post to students: "],
  ["setting.configureSchedule.emailReminders","定期メール：","Email reminders: "],
  ["setting.configureSchedule.emailRemindersOff","定期メール：オフ","Email reminders: off"],
  ["setting.configureSchedule.willBeRemovedWhenSwitching","件を削除して切り替えます。"," will be removed when switching."],
  ["setting.configureSchedule.onceStartedFeedbackIsPosted","開始後は生徒へ自動的に送信されます。","Once started, feedback is posted to students automatically."],
  ["setting.configureSchedule.stopAutomation","自動実行を停止する","Stop automation"],
  ["setting.configureSchedule.updateAutomation","自動実行の設定を更新する","Update automation"],
  ["setting.configureSchedule.startAutomation","自動実行を開始する","Start automation"],
  ["setting.configureSchedule.stop","停止する","Stop"],
  ["setting.configureSchedule.automationSaved","自動実行を設定しました。","Automation saved."],
  ["setting.configureSchedule.managedAutomationStoppedLegacyTriggers","管理対象の自動実行は停止しましたが、以前の処理のトリガーが残っています。自動実行画面の注意事項を確認してください。","Managed automation stopped. Legacy triggers remain. Check the notes under Automation."],
  ["setting.configureSchedule.automationStopped","自動実行を停止しました。","Automation stopped."],
  ["setting.configureSchedule.couldnTReloadAfterStopping","ただし、停止後の画面更新に失敗しました。「状態を更新」で再取得してください。","Couldn’t reload after stopping. Select Refresh status."],
  ["setting.profileSummary.review","確認事項：","Review: "],
  ["setting.inspectFile.chooseAJSONFileUp","設定ファイルは","Choose a JSON file up to "],
  ["setting.inspectFile.inSize","以下のJSONを選んでください。"," in size."],
  ["setting.inspectFile.reviewTheImportedSettingsNothing","読み込んだ設定の内容を確認してください。まだ適用していません。","Review the imported settings. Nothing has been applied yet."],
  ["setting.applyProfile.applyImportedSettings","読み込んだ設定を適用する","Apply imported settings"],
  ["setting.applyProfile.apply","適用する","Apply"],
  ["setting.applyProfile.settingsApplied","設定を適用しました。","Settings applied."],
  ["setting.applyProfile.settingsAppliedSelectRefreshTo","設定は適用しましたが、画面の更新に失敗しました。「状態を更新」で再取得してください。","Settings applied, but the screen couldn’t be refreshed. Select Refresh status to reload."],
  ["setting.command.youHaveUnsavedChanges","未保存の入力があります","You have unsaved changes"],
  ["setting.command.closingThisWindowWillDiscard","画面を閉じると、未保存の入力は失われます。","Closing this window will discard unsaved input."],
  ["setting.command.toSaveYourChangesCancel","保存する場合はキャンセルして、各手順の保存ボタンを押してください。","To save your changes, cancel and save each step."],
  ["setting.command.closeWithoutSaving","保存せず閉じる","Close without saving"],
  ["setting.command.closeThisBrowserTab","このブラウザーのタブを閉じてください。","Close this browser tab."],
  ["setting.command.refreshedYourInputIsStill","状態を更新しました。未保存の入力は保持しています。外部で設定が変わった場合、保存時に競合をお知らせします。","Refreshed. Your input is still here. You’ll see any conflicts when you save."],
  ["setting.command.loadedTheLatestData","最新の状態を読み込みました。","Loaded the latest data."],
  ["setting.command.columnNamesComeFromSaved","列名候補は保存済みの参照元から取得します。先に「回答先」を保存してください。","Column names come from saved sources. Save response sources first."],
  ["setting.command.columnNamesLoaded","件の列名候補を取得しました。"," column names loaded."],
  ["setting.command.columnsUpdatedForAllClasses","全クラスの列設定を完了しました。","Columns updated for all classes."],
  ["setting.command.settingsExportedUseTheLink","設定ファイルを書き出しました。自動で保存されない場合はリンクから保存してください。","Settings exported. Use the link if the download didn’t start."],
  ["setting.handleClick.undoChangesForThisStep","この手順の入力を戻す","Undo changes for this step"],
  ["setting.handleClick.discardChangesTo","未保存の「","Discard changes to “"],
  ["setting.handleClick.andRestoreTheLastLoaded","」の入力を破棄し、最後に読み込んだ設定に戻します。","” and restore the last loaded settings."],
  ["setting.handleClick.changesToThisStepDiscarded","この手順の入力を戻しました。","Changes to this step discarded."],
  ["setting.handleClick.sheetOpened","シートを開きました。","Sheet opened."],
  ["setting.handleClick.selectRefreshAfterEditingYour","シートを編集したら「状態を更新」を押してください。入力中の内容は保持しています。","Select Refresh status after editing. Your input is kept."],
  ["setting.formSettingsEditor.shortLabel","の短い表記"," — short label"],
  ["setting.formSettingsEditor.editSettings","設定を編集：","Edit settings: "],
  ["setting.formSettingsEditor.loadedSavedSettingsOnlyChanged","保存済み設定を読み込みました。変更した項目だけを、選択したフォームへ反映します。各クラスの変更していない設定は保持します。","Loaded saved settings. Only changed fields will be applied to the selected forms. Other class settings are kept."],
  ["setting.formSettingsEditor.formTitleClassLabelIs","フォーム名（{class_label} は短い表記）","Form title ({class_label} is the short label)"],
  ["setting.formSettingsEditor.allowedDomainsOmit","回答許可ドメイン（@なし）","Allowed domains (omit @)"],
  ["setting.formSettingsEditor.additionalEmailAddresses","個別に許可するメール","Additional email addresses"],
  ["setting.formSettingsEditor.editShortClassLabels","クラスの短い表記を編集","Edit short class labels"],
  ["setting.formSettingsEditor.updatesFormAndMaterialTitles","フォーム名と資料タイトルへ反映します。回答タブ名は返却履歴を保持するため変更しません。","Updates form and material titles. Response tab names stay unchanged to keep feedback history."],
  ["setting.formSettingsEditor.templateFolderAndResponseColumns","ひな形・保存先・回答列の設定","Template, folder and response columns"],
  ["setting.formSettingsEditor.template","ひな形：","Template: "],
  ["setting.formSettingsEditor.folder","保存先：","Folder: "],
  ["setting.formSettingsEditor.emailColumn","メール列：","Email column: "],
  ["setting.formSettingsEditor.nameColumn","／ 名前列：","/ Name column: "],
  ["setting.formSettingsEditor.theseApplyWhenCreatingForms","これらは作成時の設定です。設問はひな形を編集して「ひな形から更新」、評価・コメント列は専用の手順で追加できます。","These apply when creating forms. Edit the template and choose Update from template for questions. Use Set up columns for grades and comments."],
  ["setting.formSettingsEditor.formsToUpdate","変更を適用するフォーム","Forms to update"],
  ["setting.formSettingsEditor.saveTitlesAndTextUnder","投稿タイトルと投稿文は「資料を投稿」で保存してください。公開状態・予約日時・回答・採点結果は保持します。回答許可先を変更する場合は受付を一時停止し、完了後に元の状態へ戻します。","Save titles and text under Post materials. Publication, schedules, answers and grades are kept. Changing access temporarily pauses responses, then restores the previous state."],
  ["setting.formSettingsEditor.reviewAndSaveChanges","変更内容を確認して保存","Review and save changes"],
  ["setting.formSettingsEditor.cancelEdits","編集を取り消す","Cancel edits"],
  ["setting.templateFormInput.editTemplate","ひな形を編集","Edit template"],
  ["setting.templateFormInput.loadSavedSettings","保存済み設定を読み込む","Load saved settings"],
  ["setting.templateFormInput.formTemplateURL","ひな形フォームURL","Form template URL"],
  ["setting.templateFormInput.createsATemplateInThe","このスプレッドシートと同じフォルダに、必須の「授業の日付」を入れたひな形を作成し、URLを自動入力します。その他の設問を追加し、メール収集はフォーム側で必ず「確認済み」に設定してください。","Creates a template in the spreadsheet folder with a required class date and fills in its URL. Add other questions and set email collection to Verified in Google Forms."],
  ["setting.templateFormInput.createAFormTemplate","ひな形フォームを新規作成","Create a form template"],
  ["setting.templateFormInput.iSetSettingsResponsesCollect","ひな形の「設定 → 回答 → メールアドレスを収集する」を「確認済み」に設定した","I set Settings → Responses → Collect email addresses to Verified in the template"],
  ["setting.templateFormInput.checkEmailCollection","メール収集の確認","Check email collection"],
  ["setting.templateFormInput.turretChecksOnlyWhetherCollection","メール収集の有効・無効は自動確認します。収集方式は自動判定できないため、フォーム画面で確認してください。","Turret checks only whether collection is on. Check the collection method yourself in Google Forms."],
  ["setting.materialSettingsChanges.enterANewTopicName","新しいトピック名を入力してください。","Enter a new topic name."],
  ["setting.materialSettingsChanges.useUpToCharactersFor","トピック名は100文字以内で指定してください。","Use up to 100 characters for a topic."],
  ["setting.materialTopicSummary.keepExistingTopic","変更しない（既存のまま）","Keep existing topic"],
  ["setting.materialTopicSummary.topic","トピック：","Topic: "],
  ["setting.materialTopicSummary.noneRemoveAssignedTopic","（なし・登録済みのトピックを解除）"," (none, remove assigned topic)"],
  ["setting.refreshMaterialTopics.couldnTLoadTopics","トピックを取得できませんでした：","Couldn’t load topics. "],
  ["setting.missingMaterialTopicsSummary.classesMissingThisTopic","同名トピックがないクラス：","Classes missing this topic: "],
  ["setting.missingMaterialTopicsSummary.turretWillCreateTheSame","上記のクラスに同名トピックを作成して反映します。","Turret will create the same topic for these classes."],
  ["setting.remoteMaterialDifferencesSummary.textDifferencesInClassroom","Classroom側の文面の差分：","Text differences in Classroom: "],
  ["setting.batchMaterialSaveStatus.saved","保存済み","Saved"],
  ["setting.requireMaterialSettings.selectTheseClassesAndChoose","先に対象のクラスを選択して「設定を保存」を押してください：","Select these classes and choose Save settings first: "],
  ["setting.updateMaterialSettingsControls.thisSavesOnlyTheTitle","：このボタンは投稿タイトル・投稿文・トピックだけを保存します。",". This saves only the title, text and topic."],
  ["setting.updateMaterialSettingsControls.unsavedSaveBeforePosting","未保存：保存してから投稿してください。","Unsaved. Save before posting."],
  ["setting.scheduleInputToIso.enterADateAndTime","日本時間の日時を入力してください。","Enter a date and time in JST."],
  ["setting.scheduleInputToIso.invalidDateOrTime","日時が不正です。","Invalid date or time."],
  ["setting.scheduleDisplay.jst","（日本時間）"," (JST)"],
  ["setting.parseDateInputText.useYYYYMMDDOr","日付は年/月/日、日時は年/月/日 時:分で入力してください。","Use YYYY/MM/DD or YYYY/MM/DD HH:mm."],
  ["setting.parseDateInputText.invalidDateOrTime","日付・日時が不正です。","Invalid date or time."],
  ["setting.dateInputControl.yyyyMMDD","年/月/日","YYYY/MM/DD"],
  ["setting.dateInputControl.yyyyMMDDHHMm","年/月/日 時:分","YYYY/MM/DD HH:mm"],
  ["setting.dateInputControl.chooseFromCalendar","をカレンダーで選択"," — choose from calendar"],
  ["setting.validatePublishingDates.enterAFutureDateAnd","未来の日時を入力してください。","Enter a future date and time."],
  ["setting.validatePublishingDates.responseClosingMustBeAfter","：受付終了日時は資料の公開予定より後にしてください。",". Response closing must be after scheduled publication."],
  ["setting.savePublishingDates.datesSavedInIndividualClass","日時を各クラスの個別設定に保存しました。","Dates saved in individual class settings."],
  ["setting.individualOperations.resumeSettingsUpdate","設定の更新を再開","Resume settings update"],
  ["setting.individualOperations.closeForm","回答受付を停止","Stop accepting responses"],
  ["setting.individualOperations.resumeUpdate","更新を再開","Resume update"],
  ["setting.individualOperations.repostMaterial","資料を再投稿","Repost material"],
  ["setting.individualOperations.openForm","回答受付を開始","Start accepting responses"],
  ["setting.individualOperations.updateFromTemplate","ひな形から更新","Update from template"],
  ["setting.individualOperations.cancelScheduledPost","資料の予約を取消","Cancel scheduled post"],
  ["setting.individualOperations.applyPostingTime","資料の予約日時を反映","Apply posting time"],
  ["setting.individualOperations.applyClosingTime","受付終了日時を反映","Apply closing time"],
  ["setting.individualOperations.cancelScheduledClosing","受付終了予約を取消","Cancel scheduled closing"],
  ["setting.individualOperations.verifyPost","投稿結果を照合","Verify post"],
  ["setting.individualOperations.checkPostingStatus","投稿状態を確認","Check posting status"],
  ["setting.individualOperations.deletePost","投稿を削除","Delete post"],
  ["setting.individualOperations.loadSavedPostText","保存済みの投稿文面を読み込む","Load saved post text"],
  ["setting.managedActionLabel.scheduleMaterial","資料を予約","Schedule material"],
  ["setting.managedActionLabel.changeScheduledTime","予約日時を変更","Change scheduled time"],
  ["setting.managedActionLabel.setClosingTime","受付終了日時を設定","Set closing time"],
  ["setting.managedActionSummary.publication","資料公開：","Publication: "],
  ["setting.managedActionSummary.responsesClose","受付終了：","Responses close: "],
  ["setting.managedActionSummary.currentForm","現在のフォーム：","Current form: "],
  ["setting.managedActionSummary.acceptingResponses","受付中","Accepting responses"],
  ["setting.managedActionSummary.closed","受付停止","Closed"],
  ["setting.managedActionSummary.responsesOpen","回答受付開始：","Responses open: "],
  ["setting.managedActionSummary.theFormOpensAfterPublication","Classroomでの公開を確認してからフォームの受付を開始します。","The form opens after publication in Classroom is confirmed."],
  ["setting.managedActionSummary.theTimerChecksAboutEvery","約5分間隔で期限を確認し、受付を停止します。実行時刻は遅れる場合があります。","The timer checks about every five minutes. Closing may be delayed."],
  ["setting.managedActionSummary.keepsTheMaterialAsA","資料を下書きとして保持します。フォーム受付と受付終了予約は変更しません。","Keeps the material as a draft. Form availability and scheduled closing are unchanged."],
  ["setting.managedActionSummary.cancelsClosingOnlyPublicationStays","受付終了の予約だけを取り消します。資料の公開予定は変更せず、フォーム受付も自動再開しません。","Cancels closing only. Publication stays scheduled. The form won’t reopen automatically."],
  ["setting.managedActionSummary.postID","投稿ID：","Post ID: "],
  ["setting.managedActionSummary.postedAt","投稿日時：","Posted at: "],
  ["setting.managedActionSummary.unavailable","未取得","Unavailable"],
  ["setting.managedActionSummary.permanentlyDeletesThePostOnly","投稿だけを削除します。回答・採点・送信済み状態は保持されます。削除した投稿は元に戻せません。","Permanently deletes the post only. Responses, grades and posting records are kept."],
  ["setting.managedStage.waitingForSetup","準備待ち","Waiting for setup"],
  ["setting.managedStage.checkingCreation","作成結果が未確認","Creation unconfirmed"],
  ["setting.managedStage.formCreated","フォーム作成済み","Form created"],
  ["setting.managedStage.connectingResponses","回答先を設定中","Connecting responses"],
  ["setting.managedStage.preparingColumns","列を準備中","Preparing columns"],
  ["setting.managedStage.readyToShare","配布準備完了","Ready to share"],
  ["setting.managedStage.checkingPost","投稿結果が未確認","Posting unconfirmed"],
  ["setting.managedStage.checkingScheduleChange","予約変更の結果が未確認","Schedule change unconfirmed"],
  ["setting.managedStage.scheduled","予約済み","Scheduled"],
  ["setting.managedStage.draftMaterial","資料は下書き","Draft material"],
  ["setting.managedStage.posted","投稿済み","Posted"],
  ["setting.managedStage.checkingDeletion","削除結果が未確認","Deletion unconfirmed"],
  ["setting.managedStage.postDeleted","投稿を削除済み","Post deleted"],
  ["setting.page.title","タイトル","Title"],
  ["setting.page.postText","投稿文","Post text"],
  ["setting.page.topic","トピック","Topic"],
  ["setting.page.publicationTime","公開日時","Publication time"],
  ["setting.page.open","受付開始","Open"],
  ["setting.page.close","受付終了","Close"],
  ["setting.job.checkStatus","の状態を確認してください。"," — check status."],
  ["setting.publicationPanel.postNowOrScheduleMaterials","Classroomの「授業」に資料を即時投稿、または日時を指定して予約します。タイトルには {class_label} を使えます。受付開始の「公開と同時」は公開確認後に開始します。タイマーは約5分間隔で、実行が遅れることがあります。","Post now or schedule materials in Classroom Classwork. Use {class_label} in the title. Opening at publication waits for confirmation. The timer checks about every five minutes and may run late."],
  ["setting.publicationPanel.createClassFormsInPrepare","「フォームを準備」でクラス別のフォームを作成してください。","Create class forms in Prepare forms."],
  ["setting.publicationPanel.repairTimer","タイマーを修復","Repair timer"],
  ["setting.publicationPanel.reloadTopics","トピックを再取得","Reload topics"],
  ["setting.publicationPanel.updateAllForms","すべてのフォームを更新","Update all forms"],
  ["setting.publicationPanel.refreshStatus","状態を再取得","Refresh status"],
  ["setting.mountPublicationBoard.selectMultipleClassesToEdit","複数選択で表の先頭に共通の入力欄が開きます。色付きの編集箇所は未保存です。","Select multiple classes to edit them together at the top. Highlighted edits are unsaved."],
  ["setting.mountPublicationBoard.selectUnposted","未投稿だけ選択","Select unposted"],
  ["setting.mountPublicationBoard.clearSelection","選択解除","Clear selection"],
  ["setting.mountPublicationBoard.saveSettings","設定を保存","Save settings"],
  ["setting.mountPublicationBoard.postToClasses","クラスに投稿","Post to classes"],
  ["setting.mountPublicationBoard.postsByClass","クラス別の投稿一覧","Posts by class"],
  ["setting.mountPublicationBoard.classPostsAndFormAvailability","クラス別の投稿とフォーム受付","Class posts and form availability"],
  ["setting.mountPublicationBoard.selectAllClasses","全クラスを選択","Select all classes"],
  ["setting.mountPublicationBoard.content","投稿内容","Content"],
  ["setting.mountPublicationBoard.classroomPost","Classroom投稿","Classroom post"],
  ["setting.mountPublicationBoard.responses","フォーム受付","Responses"],
  ["setting.mountPublicationBoard.status","状態","Status"],
  ["setting.mountPublicationBoard.cancel","キャンセル","Cancel"],
  ["setting.mountPublicationBoard.deleted","削除済み","Deleted"],
  ["setting.mountPublicationBoard.scheduleCanceled","予約解除","Schedule canceled"],
  ["setting.mountPublicationBoard.notPosted","未投稿","Not posted"],
  ["setting.mountPublicationBoard.target","対象","Target"],
  ["setting.mountPublicationBoard.postNow","今すぐ投稿","Post now"],
  ["setting.mountPublicationBoard.atPublication","公開と同時","At publication"],
  ["setting.mountPublicationBoard.noClosingTime","終了なし","No closing time"],
  ["setting.mountPublicationBoard.notSpecified","指定なし","Not specified"],
  ["setting.mountPublicationBoard.blank","（空欄）","(blank)"],
  ["setting.badges.notYetOpen","受付前","Not yet open"],
  ["setting.badges.savedDataChangedReviewUnsaved","登録内容が変わりました。未保存の変更を確認してください。","Saved data changed. Review unsaved edits."],
  ["setting.badges.form","フォーム","Form"],
  ["setting.content.selectedRows","選択行","Selected rows"],
  ["setting.content.textEdited","本文を編集済み","Text edited"],
  ["setting.content.deleteText","本文を削除","Delete text"],
  ["setting.content.editText","本文を編集","Edit text"],
  ["setting.content.addText","本文を追加","Add text"],
  ["setting.content.title","のタイトル"," — title"],
  ["setting.content.suffix","の"," — "],
  ["setting.cell.edit","を編集"," — edit"],
  ["setting.dates.open","開始","Open"],
  ["setting.dates.close","終了","Close"],
  ["setting.pageStatus.alreadyPublishedTimeCanT","公開済みのため日時は変更できません","Already published. Time can’t be changed."],
  ["setting.pageStatus.select","を選択"," — select"],
  ["setting.pageStatus.actions","の個別操作"," — actions"],
  ["setting.mountPublicationBoard.restored","を適用前に戻しました。"," restored."],
  ["setting.bulkCell.published","公開済み","Published"],
  ["setting.bulkCell.noChange","変更しない","No change"],
  ["setting.bulkCell.bulkEdit","まとめて","Bulk edit"],
  ["setting.sync.willBeRestored","を適用前に戻します。"," will be restored."],
  ["setting.sync.youCanUndoApplyTo","「選択行に適用」で変更した内容を保存前に取り消せます。","You can undo Apply to selected rows before saving."],
  ["setting.sync.bulkInputsResetBecauseFewer","選択が2クラス未満になったため、まとめて変更する欄をリセットしました。","Bulk inputs reset because fewer than two classes are selected."],
  ["setting.sync.applyToSelectedRows","選択行に適用","Apply to selected rows"],
  ["setting.sync.saveChangesToSelectedClasses","選択したクラスの変更を保存します。新しい投稿は行いません。","Save changes to selected classes without creating posts."],
  ["setting.sync.saveSelectedChangesAndPost","選択したクラスの変更を保存し、未投稿のクラスに投稿・予約します。","Save selected changes and post or schedule for classes with no posts yet."],
  ["setting.sync.bulkEditsPending","まとめて変更を編集中","Bulk edits pending"],
  ["setting.sync.chooseApplyToSelectedRows","選択行に適用してください","Choose Apply to selected rows"],
  ["setting.sync.postingAlsoSavesSettings","投稿時に設定も保存します","Posting also saves settings"],
  ["setting.sync.settingsChanges","設定の変更","Settings changes"],
  ["setting.sync.noNewPosts","新規投稿なし","No new posts"],
  ["setting.sync.existingMaterialsWonTBe","既存の資料は再投稿しません","Existing materials won’t be reposted"],
  ["setting.sync.selectClasses","クラスを選択してください","Select classes"],
  ["setting.mountPublicationBoard.addedToSelection","を選択に追加しました。"," added to selection."],
  ["setting.calendar.unpublished","公開前の","Unpublished: "],
  ["setting.calendar.previousMonth","前の月","Previous month"],
  ["setting.calendar.nextMonth","次の月","Next month"],
  ["setting.calendar.today","今日","Today"],
  ["setting.calendar.time","時刻","Time"],
  ["setting.calendar.done","決定","Done"],
  ["setting.calendar.chooseDate","日付を選択","Choose date"],
  ["setting.calendar.enterTime","時刻を入力","Enter time"],
  ["setting.calendar.chooseADate","適用する日付を選んでください。","Choose a date."],
  ["setting.calendar.selectAFutureDateAnd","未来の日時を指定してください。","Select a future date and time."],
  ["setting.calendar.chooseATimeAfterPublication","の公開・受付開始より後を選んでください。"," — choose a time after publication and opening."],
  ["setting.writing.applyToSelectedRowsReplaces","「選択行に適用」を押すと、選択中のクラスの本文が置き換わります。","Apply to selected rows replaces the text for selected classes."],
  ["setting.writing.changesTheTextOnlyTitles","タイトルや公開日時はそのままに、本文だけを変更します。","Changes the text only. Titles and publication times stay unchanged."],
  ["setting.writing.postText","投稿本文","Post text"],
  ["setting.writing.typeAMessageToStudents","生徒に伝えたい内容を入力","Type a message to students"],
  ["setting.writing.textVariesByClass","各クラスの本文は異なります","Text varies by class"],
  ["setting.writing.applyToList","一覧に反映","Apply to list"],
  ["setting.writing.enterSharedText","共通の本文を入力してください。","Enter shared text."],
  ["setting.topicMenu.createTopic","＋ 新しいトピックを作成","+ Create topic"],
  ["setting.topicMenu.createTopic2","新しいトピックを作成","Create topic"],
  ["setting.topicMenu.topicName","トピック名","Topic name"],
  ["setting.topicMenu.eGGeneExpression","例　遺伝情報の発現","e.g. Gene expression"],
  ["setting.topicMenu.createdOnSaveOrPost","設定の保存または投稿の確定時に作成します。同名のトピックがあるクラスでは既存のものを使います。","Created on save or post confirmation. Classes with a matching topic will reuse it."],
  ["setting.topicMenu.enterToCharacters","1〜100文字のトピック名を入力してください。","Enter 1 to 100 characters."],
  ["setting.individual.undoUnsavedChanges","未保存の変更を戻す","Undo unsaved changes"],
  ["setting.individual.saveSettingsOrUndoUnsaved","先に設定を保存するか、未保存の変更を戻してください。","Save settings or undo unsaved changes first."],
  ["setting.individual.savedDataChanged","保存内容が更新されています","Saved data changed"],
  ["setting.individual.responsesAndGrades","回答・採点","Responses and grades"],
  ["setting.individual.openPost","投稿を開く","Open post"],
  ["setting.mountPublicationBoard.appliedToListNothingSaved","一覧に適用しました。保存・投稿はまだ行っていません。","Applied to list. Nothing saved or posted yet."],
  ["setting.mountPublicationBoard.noChanges","変更はありません。","No changes."],
  ["setting.submit.theSelectionNoLongerMatches","確認対象が一致しません。","The selection no longer matches."],
  ["setting.submit.couldnTVerifyTheSelected","対象クラスを確認できませんでした。","Couldn’t verify the selected classes."],
  ["setting.submit.schedulePost","予約投稿","Schedule post"],
  ["setting.submit.updateScheduledMaterial","予約済みの資料を更新","Update scheduled material"],
  ["setting.submit.updatePublishedSettings","公開中の設定を更新","Update published settings"],
  ["setting.submit.newTopicForThisClass","このクラスにトピックを新規作成：","New topic for this class: "],
  ["setting.submit.checkThatTheSelectedForms","対象フォームでメールアドレスの収集が「確認済み」に設定されていることを確認してください。","Check that the selected forms collect Verified email addresses."],
  ["setting.submit.reviewSettingsAndPosts","保存と投稿の確認","Review settings and posts"],
  ["setting.submit.reviewSettings","設定の保存内容を確認","Review settings"],
  ["setting.submit.saveAndPostOrSchedule","保存して投稿・予約","Save and post or schedule"],
  ["setting.submit.working","処理中","Working"],
  ["setting.forms.loadingUpdates","最新情報を取得中…","Loading updates…"],
  ["setting.forms.showingPreviousData","前回取得した内容を表示しています。","Showing previous data."],
  ["setting.forms.couldnTGetUpdates","最新情報を取得できませんでした。","Couldn’t get updates."],
  ["setting.forms.retry","再取得","Retry"],
  ["setting.forms.loadingForms","フォーム情報を取得しています…","Loading forms…"],
  ["setting.forms.destinationFolderURL","保存先フォルダURL","Destination folder URL"],
  ["setting.forms.formTitleClassLabelUses","フォーム名（{class_label} は下の短い表記）","Form title ({class_label} uses the short label below)"],
  ["setting.forms.schoolDomainsOmitEG","回答を許可する学校ドメイン（@なし・例：school.example）","School domains (omit @, e.g. school.example)"],
  ["setting.forms.otherAllowedEmailAddressesE","個別に許可するメール（個人テスト用など）","Other allowed email addresses (e.g. test accounts)"],
  ["setting.forms.existingEmailColumn","既存のメール列名","Existing email column"],
  ["setting.forms.columnForStudentNames","名前を補完する列","Column for student names"],
  ["setting.forms.namesTrackingAnd","名前補完・管理・","Names, tracking and "],
  ["setting.forms.columnsAreCreatedAutomaticallyTracking","の列は自動作成します。管理・送信状態の列名は変更できません。評価・コメント列は全クラス共通です。"," columns are created automatically. Tracking and posting status names are fixed. Grades and comments use the same columns across classes."],
  ["setting.forms.setUpColumns","列の設定へ","Set up columns"],
  ["setting.forms.createFormsFromATemplate","ひな形からフォームを作成","Create forms from a template"],
  ["setting.forms.responseTabsAndTrackingColumns","回答タブと管理用の列","Response tabs and tracking columns"],
  ["setting.forms.classLabels","クラスの表記","Class labels"],
  ["setting.forms.chooseTheClassesFirst","対象クラスを選択してください。","Choose the classes first."],
  ["setting.forms.selectClasses","クラスを選択する","Select classes"],
  ["setting.forms.reviewCreation","作成内容を確認","Review creation"],
  ["setting.formRecords.continueSetup","準備を続ける","Continue setup"],
  ["setting.formRecords.checkCreationResult","作成結果を照合","Check creation result"],
  ["setting.formRecords.recreateThisFormOnly","このフォームだけ再作成","Recreate this form only"],
  ["setting.formRecords.post","投稿","Post"],
  ["setting.formRecords.editSettings","設定を編集","Edit settings"],
  ["setting.formRecords.publicationScheduledFor","資料公開予定：","Publication scheduled for: "],
  ["setting.formRecords.closed","停止確認済み","Closed"],
  ["setting.formRecords.closingFailedAwaitingRetry","停止失敗・再試行待ち","Closing failed, awaiting retry"],
  ["setting.formRecords.awaitingConfirmation","確認待ち","Awaiting confirmation"],
  ["setting.formRecords.settingsUpdateIncomplete","設定の更新途中","Settings update incomplete"],
  ["setting.formRecords.updateIncomplete","更新途中","Update incomplete"],
  ["setting.formRecords.atLastCheck","最終確認時：回答受付","At last check: "],
  ["setting.formRecords.open","中","open"],
  ["setting.formRecords.closed2","停止","closed"],
  ["setting.formRecords.preparedForms","準備したフォーム","Prepared forms"],
  ["setting.formRecords.individualFeedbackHistory","個別返却の履歴","Individual feedback history"],
  ["setting.formRecords.actions","操作","Actions"],
  ["setting.formRecords.previous","前の50件","Previous 50"],
  ["setting.formRecords.feedback","返却","Feedback"],
  ["setting.formRecords.next","次の50件","Next 50"],
  ["setting.formRecords.noFormsCreatedYet","まだ作成履歴がありません。","No forms created yet."],
  ["setting.operationCopy.copyForNextTerm","次の期間用に複製","Copy for next term"],
  ["setting.operationCopy.copiesRostersAndExportsSettings","名簿を複製し、設定JSONを出力します。複製先でJSONを読み込み、Webデプロイと自動実行を設定してください。","Copies rosters and exports settings as JSON. Import the file in the copy, deploy the web app and set up automation."],
  ["setting.operationCopy.newSpreadsheetName","新しい運用名","New spreadsheet name"],
  ["setting.operationCopy.reviewCopy","複製内容を確認","Review copy"],
  ["setting.returnHistory.manageIndividualPosts","個別返却の投稿を管理","Manage individual posts"],
  ["setting.returnHistory.individualFeedbackPosts","個別返却の投稿管理","Individual feedback posts"],
  ["setting.returnHistory.deletingKeepsResponsesGradesAnd","削除しても回答・採点・送信済み状態は保持され、再送しません。","Deleting keeps responses, grades and sent status. Nothing is resent."],
  ["setting.registerAllPublishingSettings.closeResponsesAfterScheduledPublication","受付終了日時は資料の公開予定より後にしてください。","Close responses after scheduled publication."],
  ["setting.registerAllPublishingSettings.noEligibleForms","登録できる対象がありません。","No eligible forms."],
  ["setting.registerAllPublishingSettings.target","対象：","Target: "],
  ["setting.registerAllPublishingSettings.materialPublication","資料の公開日時：","Material publication: "],
  ["setting.registerAllPublishingSettings.responsesClose","フォームの受付終了日時：","Responses close: "],
  ["setting.registerAllPublishingSettings.savesTextTopicsAndEntered","文面・トピックと入力済みの日時を各クラスの個別設定へ保存します。日時の登録では投稿・受付開始・終了タイマーの有効化を行いません。途中で失敗した場合、成功済みの登録は保持されます。","Saves text, topics and entered times per class. This won’t post, open forms or activate closing timers. Completed saves are kept if a later one fails."],
  ["setting.registerAllPublishingSettings.classesChangedSelectRefresh","対象クラスが変わりました。状態を更新してください。","Classes changed. Select Refresh status."],
  ["setting.registerAllPublishingSettings.bulkSaveComplete","一括登録が完了しました。","Bulk save complete."],
  ["setting.formCommand.reloadSavedTimes","保存済みの日時を読み直す","Reload saved times"],
  ["setting.formCommand.restoreSavedTimesForThis","このクラスの入力中の日時を、保存済みの日時に戻します。","Restore saved times for this class."],
  ["setting.formCommand.reload","読み直す","Reload"],
  ["setting.formCommand.noEligibleFormsForScheduling","日時を登録できる対象がありません。","No eligible forms for scheduling."],
  ["setting.formCommand.enterTimesToApplyBlank","一括登録する日時を入力してください。空欄は変更しません。","Enter times to apply. Blank fields stay unchanged."],
  ["setting.formCommand.saveTimes","日時を保存","Save times"],
  ["setting.formCommand.closeResponses","受付終了日時：","Close responses: "],
  ["setting.formCommand.savesTimesPerClassWithout","各クラスの個別設定へ保存します。投稿・受付開始・終了タイマーの有効化は行いません。","Saves times per class without posting, opening forms or activating closing timers."],
  ["setting.formCommand.save","保存","Save"],
  ["setting.formCommand.statusChangedCheckAgain","対象の状態が更新されました。再確認してください。","Status changed. Check again."],
  ["setting.formCommand.selectAnAvailableAction","現在の状態で実行できる操作を選択してください。","Select an available action."],
  ["setting.formCommand.noEditablePosts","投稿設定を編集できる対象がありません。","No editable posts."],
  ["setting.formCommand.enterATitle","投稿タイトルを入力してください。","Enter a title."],
  ["setting.formCommand.chooseResumeSettingsUpdateFor","更新が途中のクラスで「設定の更新を再開」を完了してください：","Choose Resume settings update for these classes first: "],
  ["setting.formCommand.bulkSave","一括登録","Bulk save"],
  ["setting.formCommand.alreadySavedForAllClasses","すべてのクラスに登録済みです。","Already saved for all classes."],
  ["setting.formCommand.noPostText","（投稿文なし）","(No post text)"],
  ["setting.formCommand.savesTitlesTextAndTopics","各クラスの投稿タイトル・投稿文・トピックを保存します。個別の文面も置き換わり、投稿済み・予約済みの資料にも反映します。","Saves titles, text and topics for each class. Replaces individual text and updates posted and scheduled materials."],
  ["setting.formCommand.bulkClassroomSettings","クラスルーム投稿の一括登録","Bulk Classroom settings"],
  ["setting.formCommand.applyToClasses","各クラスに反映","Apply to classes"],
  ["setting.formCommand.statusChangedCheckAgainBefore","対象の状態が更新されました。内容を再確認して、もう一度反映してください。","Status changed. Check again before applying."],
  ["setting.formCommand.remainingSavesStopped","。残りの登録を停止しました。"," Remaining saves stopped."],
  ["setting.formCommand.applied","反映完了","Applied"],
  ["setting.formCommand.reloadPostSettings","投稿設定を読み直す","Reload post settings"],
  ["setting.formCommand.replaceUnsavedTitlesAndText","未保存の投稿タイトル・投稿文を、保存済みの内容に戻します。","Replace unsaved titles and text with saved values."],
  ["setting.formCommand.load","読み込む","Load"],
  ["setting.formCommand.savesTheTitleTextAnd","投稿タイトル・投稿文・トピックを保存します。投稿済み・予約済みの資料にも反映します。","Saves the title, text and topic. Updates posted and scheduled materials too."],
  ["setting.formCommand.savePostSettings","投稿設定を保存","Save post settings"],
  ["setting.formCommand.postSettingsSaved","投稿設定を保存しました。","Post settings saved."],
  ["setting.formCommand.loadSavedSettingsForNew","保存済み設定を新規作成欄へ読み込む","Load saved settings for new forms"],
  ["setting.formCommand.replaceTheCurrentInputsWith","入力中の新規作成設定を、直近の保存済み設定に置き換えます。既存フォームは変更しません。","Replace the current inputs with the latest saved settings. Existing forms stay unchanged."],
  ["setting.formCommand.replaceEdits","編集中の設定を置き換える","Replace edits"],
  ["setting.formCommand.discardUnsavedEditsAndLoad","保存していないフォーム設定の編集を取り消し、選択したフォームの設定を読み込みます。","Discard unsaved edits and load the selected form’s settings."],
  ["setting.formCommand.cancelSettingsEdits","設定の編集を取り消す","Cancel settings edits"],
  ["setting.formCommand.discardUnsavedFormSettings","保存していないフォーム設定の変更を取り消します。","Discard unsaved form settings."],
  ["setting.formCommand.discard","取り消す","Discard"],
  ["setting.formCommand.selectFormsToUpdate","適用するフォームを選択してください。","Select forms to update."],
  ["setting.formCommand.settingsAreUnchanged","設定は変更されていません。","Settings are unchanged."],
  ["setting.formCommand.noChange","変更なし","No change"],
  ["setting.formCommand.appliesOnlyChangedFieldsKeeps","選択したフォームの変更項目だけを反映します。回答タブ名・回答・採点・投稿ID・公開予約は保持します。回答許可先の変更中は受付を一時停止します。","Applies only changed fields. Keeps tab names, responses, grades, post IDs and schedules. Responses pause during access changes."],
  ["setting.formCommand.saveFormSettings","フォーム設定の変更を保存","Save form settings"],
  ["setting.formCommand.settingsUpdated","設定変更完了","Settings updated"],
  ["setting.formCommand.chooseResumeSettingsUpdateFor2","途中の設定は一覧の「設定の更新を再開」で続けられます。確認後の競合は編集を開き直してください。","Choose Resume settings update for incomplete changes. Reopen editing if there’s a conflict."],
  ["setting.formCommand.resumeEarlierSettingsUpdate","旧バージョンの設定更新を再開","Resume earlier settings update"],
  ["setting.formCommand.keepTheCurrentClassroomTopic","トピックは変更せず、現在のClassroomの設定を保持して他の変更を再開します。トピックを変更する場合は、再開の完了後に「資料を投稿」でトピックを選び直して保存してください。","Keep the current Classroom topic and resume other changes. To change the topic, choose it under Post materials after this finishes, then save."],
  ["setting.formCommand.resume","再開する","Resume"],
  ["setting.formCommand.settingsUpdateComplete","設定の更新が完了しました。","Settings update complete."],
  ["setting.formCommand.columnSetupComplete","列の設定を完了しました。","Column setup complete."],
  ["setting.formCommand.repairPublicationAndClosingTimer","予約確認・受付終了タイマーを修復","Repair publication and closing timer"],
  ["setting.formCommand.restoresChecksForScheduledPublication","予約投稿の公開状態と受付終了の確認を復旧します。","Restores checks for scheduled publication and closing times."],
  ["setting.formCommand.repair","修復する","Repair"],
  ["setting.formCommand.saveClassScheduleEditsBefore","個別設定の日時を保存してから投稿してください。","Save class schedule edits before posting."],
  ["setting.formCommand.noApplicableForms","操作対象のフォームがありません。","No applicable forms."],
  ["setting.formCommand.bulkPosting","一括投稿","Bulk posting"],
  ["setting.formCommand.excluded","対象外：","Excluded: "],
  ["setting.formCommand.confirmAndContinue","確認済み・実行する","Confirm and continue"],
  ["setting.formCommand.remainingPostsStoppedCheckEach","。残りの送信を停止しました。各クラスの投稿状態を確認してください。"," Remaining posts stopped. Check each class’s posting status."],
  ["setting.formCommand.couldnTRefreshStatus","状態の再取得に失敗しました。","Couldn’t refresh status. "],
  ["setting.formCommand.confirmedComplete","完了応答を確認","Confirmed complete"],
  ["setting.formCommand.noQuestionsAddedRemovedOr","質問の追加・削除・内容変更なし","No questions added, removed or changed"],
  ["setting.formCommand.updatedColumns","更新後の列：","Updated columns: "],
  ["setting.formCommand.keptAtTheRight","右端に保存：","Kept at the right: "],
  ["setting.formCommand.none","なし","None"],
  ["setting.formCommand.removedBecauseEmpty","空のため削除：","Removed because empty: "],
  ["setting.formCommand.originalColumnNamesKeptFor","質問文変更後も既存の回答列名を維持：","Original column names kept for renamed questions: "],
  ["setting.formCommand.responsesPauseDuringUpdatesAnd","回答受付を一時停止して更新し、完了後に元の受付状態へ戻します。ただし、受付終了日時を過ぎたフォームは停止したままにします。質問の削除はフォーム内の回答にも影響します。回答シートの既存データは保持します。テーマ・公開範囲・クラス別タイトルは変更しません。","Responses pause during updates and return to their previous state unless closing time has passed. Deleting questions affects answers in Forms. Existing sheet data, theme, access and class titles are kept."],
  ["setting.formCommand.applyTemplateChanges","ひな形の変更を反映","Apply template changes"],
  ["setting.formCommand.update","更新する","Update"],
  ["setting.formCommand.updatingFormAndResponseColumns","のフォームと回答列を更新しています…"," — updating form and response columns…"],
  ["setting.formCommand.updated","更新完了","Updated"],
  ["setting.formCommand.formsAndResponseColumnsUpdated","フォーム更新と回答列の整理が完了しました。","Forms and response columns updated."],
  ["setting.formCommand.createTemplate","ひな形を新規作成","Create template"],
  ["setting.formCommand.replaceTheEnteredURLWith","入力中のひな形URLを、新しく作成するフォームのURLに置き換えます。既存のフォームは残ります。","Replace the entered URL with the new template URL. Existing forms stay unchanged."],
  ["setting.formCommand.createAndReplace","作成して置き換える","Create and replace"],
  ["setting.formCommand.templateCreatedWithALesson","授業日の項目があるひな形を作成し、URLを入力しました。「ひな形を編集」でその他の設問を追加し、メール収集を必ず「確認済み」に設定してください。","Template created with a class date. URL filled in. Choose Edit template to add questions and set email collection to Verified."],
  ["setting.formCommand.createWorkspace","運用を作成する","Create workspace"],
  ["setting.formCommand.createsANewSpreadsheet","新しいスプレッドシートを作成します。","Creates a new spreadsheet."],
  ["setting.formCommand.create","作成する","Create"],
  ["setting.formCommand.spreadsheetCreated","運用スプレッドシートを作成しました。","Spreadsheet created."],
  ["setting.formCommand.copiesRostersAndExportsSettings","名簿を複製し、設定JSONを出力します。複製先でJSONを読み込んでください。回答・送信待ち・旧フォームへの接続は引き継ぎません。元の運用は保持します。","Copies rosters and exports settings. Import the JSON file in the copy. Responses, feedback ready to post and old form connections aren’t copied. The original stays unchanged."],
  ["setting.formCommand.copy","複製する","Copy"],
  ["setting.formCommand.reviewCopy","複製先を確認","Review copy"],
  ["setting.formCommand.copyCompleteSaveTheJSON","複製しました。設定JSONを保存し、新しい運用の管理画面で読み込んでください。","Copy complete. Save the JSON file, then import it in the new spreadsheet’s Turret settings."],
  ["setting.formCommand.openNewWorkspace","新しい運用を開く","Open new workspace"],
  ["setting.formCommand.allSelectedClassesAreReady","選択したクラスはすべて準備済みです。作成済みのフォームをスキップしました。","All selected classes are ready. Existing forms were skipped."],
  ["setting.formCommand.createNew","新規作成","Create new"],
  ["setting.formCommand.resumeSetup","準備を再開","Resume setup"],
  ["setting.formCommand.checkAndResume","照合して再開","Check and resume"],
  ["setting.formCommand.recreate","再作成","Recreate"],
  ["setting.formCommand.skipReady","スキップ（準備済み）","Skip (ready)"],
  ["setting.formCommand.readyFormsStayUnchangedIncomplete","準備済みのフォームは変更しません。途中のフォームは保存済みの設定で再開します。","Ready forms stay unchanged. Incomplete forms resume with saved settings."],
  ["setting.formCommand.nameTrackingAnd","名前・管理・","Name, tracking and "],
  ["setting.formCommand.columnsAreCreatedAutomatically","は自動作成します。"," columns are created automatically."],
  ["setting.formCommand.checkGradeAndCommentColumns","評価・コメント列は「列の設定」で確認できます。","Check grade and comment columns in Set up columns."],
  ["setting.formCommand.preparesUnpublishedFormsAndResponse","非公開のフォームと回答タブを準備します。資料投稿は別操作です。","Prepares unpublished forms and response tabs. Posting materials is a separate action."],
  ["setting.formCommand.recreate2","再作成の対象：","Recreate: "],
  ["setting.formCommand.checkThatThePreviousCreation","前回の作成処理が終了し、Driveの保存先フォルダにも対象のフォームがないことを確認してください。実行直前にも照合し、見つかったフォームは再作成せず利用します。","Check that the previous creation process has ended and no matching form exists in the Drive folder. Turret checks again and reuses any form it finds."],
  ["setting.formCommand.prepareForms","フォームを準備する","Prepare forms"],
  ["setting.formCommand.preparing","を準備しています…"," — preparing…"],
  ["setting.formCommand.couldnTFindAnExisting","作成済みフォームが見つかりません。作成内容を再確認してください。","Couldn’t find an existing form. Review the creation details."],
  ["setting.formCommand.setupIsIncompleteChooseContinue","準備が途中です。「準備を続ける」で再開してください。","Setup is incomplete. Choose Continue setup."],
  ["setting.formCommand.preparedUnfinishedFormsAndResponse","未完了のフォームと回答先を準備しました。準備済みのフォームはスキップしました。次の「列の設定」で必要な列を設定してください。","Prepared unfinished forms and response tabs. Ready forms were skipped. Continue to Set up columns."],
  ["setting.formCommand.checkThatNoMatchingForm","Driveの保存先フォルダに対象のフォームがないことと、前回の作成処理が終了していることを確認してください。少し待って再度照合すると、作成済みフォームが見つかる場合があります。","Check that no matching form exists in the Drive folder and the previous process has ended. Wait and check again in case the form appears."],
  ["setting.formCommand.turretWillCheckAgainAnd","再度照合し、見つかればそのフォームを使います。見つからない場合だけ、保存済みの設定でこの1件を再作成します。ほかのクラスのフォームは変更しません。","Turret will check again and reuse any matching form. Only if none exists will it recreate this form from saved settings. Other classes stay unchanged."],
  ["setting.formCommand.confirmMissingAndRecreate","存在しないことを確認して再作成","Confirm missing and recreate"],
  ["setting.formCommand.formAndResponseTabReady","フォームと回答先を準備しました。","Form and response tab ready."],
  ["setting.formCommand.resultsUpdated","処理結果を更新しました。","Results updated."],
  ["setting.formCommand.saveIndividualSchedulesFirst","個別設定の日時を保存してから実行してください。","Save individual schedules first."],
  ["setting.formCommand.confirm","確認済み・","Confirm: "],
  ["setting.formCommand.complete","しました。"," complete."],
  ["setting.confirmScope","対象と影響を確認しました","I checked the targets and what will change"],
  ["setting.loading","設定とシートの状態を読み込んでいます…","Loading settings and sheets…"],
  ["setting.checking","保存済みの設定を確認しています","Checking saved settings"],
  ["setting.switchLanguage","Switch to English","Switch to Japanese"],
  ["setting.about","Turret について・ライセンス","About Turret and license"],
  ["setting.reuseIntro","運用名と言語を指定して新しいファイルを作成した後、設定JSONを選択します。","Enter a name and choose a sheet language. Create the spreadsheet first, then select your settings JSON file."],
  ["setting.license","MIT License","MIT License"],
  ["setting.footer","Classroom 自動送信","Classroom automation"],
  ["setting.weekdays","日 月 火 水 木 金 土","Sun Mon Tue Wed Thu Fri Sat"],
  ["setting.getStudents","クラスと生徒（生徒を取得・更新）","Classes and students (Get or refresh students)"],
  ["setting.linkClasses","フォームを準備（クラスの割り当て）","Prepare forms (check class mappings)"],
  ["setting.required","開始するには、次の設定を完了してください。","Before starting, complete these settings. "],
  ["setting.checkSettings","設定の復旧と送信前の診断を確認してください。","Check settings recovery and run the preflight check."],
  ["setting.clearRows","送信シートのデータ行をクリアします。","Clear data rows in the Feedback posts sheet."],
  ["setting.rows","データ行数","Rows"],
  ["setting.clearUnsent","未送信の行も消えます。先に送信を済ませてください。消した行は自動で再作成されません。元に戻せません。","Unposted rows will be deleted too. Post them first. Deleted rows are not automatically recreated. You can’t undo this."],
  ["setting.keepPosts","回答、採点、Classroom の投稿、投稿IDの履歴、エラー履歴は残ります。未解決の返却がある場合はクリアできません。「管理」で投稿と記録を確認してください。","Responses, grades, Classroom posts, post ID history and error history are kept. Clearing stops if any feedback is unresolved. Check posts and records in Manage."],
  ["setting.stale","設定が変更されたか、データの競合があります。「状態を更新」で対象と内容を再確認してください。","Data changed after review. Select Refresh status and check the targets and content again."],
  ["setting.unresolved","未解決の返却があるためクリアできません。「管理」で投稿と記録を確認してください。","You cannot clear unresolved feedback. Check posts and records in Manage."],
  ["setting.permissions","操作するアカウントとアクセス権を確認してください。","Check the account and its permissions."],
  ["setting.invalid","入力内容と対象を確認してください。","Check your input and selection."],
  ["setting.limit","利用制限に達しました。しばらく待ち、投稿状態を確認してください。","Usage limit reached. Wait and check posting status before trying again."],
  ["setting.failure","処理結果を確認できません。「状態を更新」で結果を確認し、投稿の有無が分かるまで再送しないでください。","Couldn’t confirm the result. Select Refresh status and check what happened. Don’t retry a post until you know whether it was posted."],
  ["setting.conflict","再送せず管理で記録を確認","Don’t resend. Check the records in Manage."],
  ["setting.verify","管理で投稿IDを再照合","In Manage → Maintenance, recheck post IDs."],
  ["setting.unknown","管理で投稿を確認。不明なら保留にする","In Manage, choose Check post. If unsure, choose Decide later."],
  ["setting.postError","Classroomの権限と宛先を確認","Check Classroom permissions and recipient."],
  ["setting.saveAgain","採点画面で該当行を再保存","Save the row again in Grading."],
  ["setting.duplicate","採点画面で採用する回答を選択","Choose the response in Grading."],
  ["setting.date","回答シートで日付を確認","Check dates on the response sheet."],
  ["setting.mapping","回答先とクラスの割り当てを確認","Check response and class mappings."],
  ["setting.roster","名簿とクラスを確認","Check the roster and class."],
  ["setting.body","本文設定を確認","Check the message settings."],
  ["setting.header","回答タブの見出しを確認","Check the response tab headers."],
  ["setting.other","原因を特定できません。管理で確認","Cause unknown. Check Manage."],
  ["setting.runAttention","実行履歴とエラー履歴を確認してください。","Check run history and error history."],
  ["setting.readFailed","取得失敗。「状態を更新」で再試行してください。","Load failed. Select Refresh status to try again."],
  ["setting.saveFailed","保存失敗。設定を確認してください。","Save failed. Check your settings."],
  ["setting.sheetsReady","必要なシートを作成済み","Sheets ready."],
  ["setting.sheetsFirst","最初に管理用シートを準備します","Start by preparing the sheets."],
  ["setting.rosterReady","取得済みの生徒数","Students imported: "],
  ["setting.rosterFirst","対象クラスの生徒一覧を取得・確認してください","Get and check students for the selected classes."],
  ["setting.connected","回答先を登録済みです。","Responses connected."],
  ["setting.connect","「フォームを準備」で回答先を自動接続します","Use Prepare forms to connect responses."],
  ["setting.mapped","割り当て済み","Mappings: "],
  ["setting.mapFirst","生徒一覧を取得し、対応表で各フォームの送信先クラスを選んでください。","Get students, then check the class for each form in the mappings sheet."],
  ["setting.previewReady","本文を登録済み。プレビューで内容を確認できます","Message saved. Check the preview."],
  ["setting.unknownToken","差し込み名を確認してください。","Check the placeholders."],
  ["setting.write","送る文面を作成します","Write the message to students."],
  ["setting.running","自動実行画面で稼働状態を確認してください","Check the active schedule below."],
  ["setting.start","希望の時間帯を選び、確認して開始します","Choose times and review before starting."],
  ["setting.checkForms","準備・更新途中のフォームとクラスの割り当てを確認してください。","Check incomplete forms, updates and class mappings."],
  ["setting.readyForms","回答先を準備済み","Responses connected."],
  ["setting.newForms","ひな形からフォームを準備します。","Prepare class forms from a template."],
  ["setting.resetStatus","明確な失敗の場合だけ、原因を解消し、宛先と本文を照合し、Classroom に投稿がないことを確認してから該当行の状態を戻します。シート / 列 / 値","Only for a confirmed failure, fix the cause, check recipient and text, and confirm there is no Classroom post. Then reset that row. Sheet / column / value"],
  ["setting.restore","設定の復旧が必要","Settings recovery needed"],
  ["setting.compare","保存内容を読み取れません。","Couldn’t read saved settings."],
  ["setting.stopFirst","自動実行を停止し、バックアップと設定を照合してください。","Stop automation and compare settings with the backup."],
  ["setting.reviewPosts","投稿結果を確認する","Check posts"],
  ["setting.noRetry","自動再送を止めている行です。","Automatic retries are blocked."],
  ["setting.reviewAction","投稿済みなら記録のみ。未投稿と確認できる場合だけ再送します。","In Manage, select Check post. Mark existing posts as posted. Resend only after confirming there’s no post."],
  ["setting.postingFailed","送信できなかった行","Posting failed"],
  ["setting.postingCause","宛先や権限などの確認が必要です。","Check recipients and permissions."],
  ["setting.legacyError","旧評価データの移行で準備できなかった行","Legacy migration failed"],
  ["setting.checkLegacy","生徒・対応表・本文を確認してください。","Check students, mappings and messages."],
  ["setting.repairLegacy","送信行と照合してから移行を再開してください。","Run the preflight check. Match existing posts before resuming migration."],
  ["setting.writeback","元フォームへの書き戻しの記録","Response status updates"],
  ["setting.past","復旧済みの記録も残ります。","Includes resolved issues."],
  ["setting.repairWrite","元の回答タブと権限を確認してください。","Check tab names, status columns and permissions, then prepare feedback to sync matched rows."],
  ["setting.pastErrors","エラー履歴","Error history"],
  ["setting.old","現在の未解決件数とは異なります。","Historical count, including resolved errors."],
  ["setting.compareRows","日時と対象行を照合してください。","Check dates and rows. Clearing the log doesn’t fix issues."],
  ["setting.checkReminders","定期メールは要確認","Check reminders"],
  ["setting.confirmReminder","自動実行で宛先・時間帯と直近の結果を確認してください。","Check recipients, times and recent activity in Automation."],
  ["setting.lastRun","直近の自動実行を確認","Review recent runs"],
  ["setting.runIssue","直近の結果に問題があります。","A recent run needs attention."],
  ["setting.checkLogs","自動実行と Apps Script の実行履歴を確認してください。","Compare Automation with Apps Script executions and error history."],
  ["setting.runMissing","実行履歴を読み取れません","Run history unavailable"],
  ["setting.checkApps","Apps Script の実行履歴を確認してください。","Check Apps Script executions."],
  ["setting.reminderNotice","通知先と定期メールの履歴を確認してください。","Check recipients, the reminder trigger and run history. If delivery is uncertain, check sent mail. Don’t resend today."],
  ["setting.initialFormState","作成時は非公開で準備します。","New forms start unpublished."],
  ["setting.repair","自動修復","Automatic repair"],
  ["setting.record","記録修正","Marked as posted"],
  ["setting.resent","再送完了","Resent"],
  ["setting.recoveryWarning","設定を復旧してください。","Settings could not be loaded safely. Empty inputs may be missing saved data. Compare with your JSON backup before saving."],
  ["setting.overviewFailed","設定、回答列、アクセス権を確認し、情報更新してください。","Check settings, response columns and access, then select Refresh."],
  ["setting.publicationWarning","投稿の状態を確認してください。","Check the material status in Post materials."],
  ["setting.blocked","再送や状態の変更はせず、元回答、名簿、送信先、Classroom の投稿と送信記録を照合してください。","Don’t resend or edit the status. Compare the original response, roster, recipient, Classroom post and posting record."],
  ["setting.automationImpact","定期メールだけの利用はできません。毎日、生徒への返却準備と送信も行います。","Reminders can’t run alone. Automation prepares and posts feedback to students every day."],
  ["setting.restoreAlert","設定の復旧が必要です。自動実行を停止し、内部設定と設定JSONを確認してください。","Stop automation and check internal settings and the JSON backup."],
  ["setting.rowSuffix","{row}行","Row {row}"],
  ["setting.diagnose.columns","の列"," columns"],
  ["setting.diagnose.missingColumns","不足している列: ","Missing columns: "],
  ["setting.diagnose.checkYourColumnSettingsOr","列の設定、またはシートの見出しを確認してください。","Check your column settings or the sheet headers."],
  ["setting.diagnose.duplicateColumns","重複した列名: ","Duplicate columns: "],
  ["setting.diagnose.resolveDuplicateColumnNames","同じ名前の列を整理してください。","Resolve duplicate column names."],
  ["setting.diagnose.columnOrder","の列順"," column order"],
  ["setting.diagnose.theColumnOrderOrCount","保存された設定と列の順序・数が一致しません。","The column order or count differs from saved settings."],
  ["setting.diagnose.backUpDataFirstThen","データを退避し、設定とシートの見出しを照合してください。","Back up data first, then compare settings and headers."],
  ["setting.diagnose.savedSettings","保存済み設定の読み取り","Saved settings"],
  ["setting.diagnose.aSettingsReadFailed","設定の読み取りに失敗した記録があります。","A settings read failed."],
  ["setting.diagnose.compareSettingsAndBackupBefore","設定とバックアップを確認してから設定を保存してください。","Compare settings and backup before saving."],
  ["setting.diagnose.setup","設定の入力","Setup"],
  ["setting.diagnose.saveEachSetupStep","設定の各手順を保存してください。","Save each setup step."],
  ["setting.diagnose.messagePlaceholders","本文の差し込み","Message placeholders"],
  ["setting.diagnose.choosePlaceholdersFromTheSuggestions","本文の候補から差し込み名を選び直してください。","Choose placeholders from the suggestions."],
  ["setting.diagnose.students","生徒一覧","Students"],
  ["setting.diagnose.noMatchingStudents","照合できる生徒がいません。","No matching students."],
  ["setting.diagnose.selectClassesAndImportStudents","クラスを選択して生徒一覧を取得してください。","Select classes and import students."],
  ["setting.diagnose.classMappings","対応表","Response mapping"],
  ["setting.diagnose.aSourceSheetHasMultiple","同じ元シートの割り当てが重複しています。","A source sheet has multiple assignments."],
  ["setting.diagnose.keepOneMappingPerSheet","対応表を1シートにつき1行に整理してください。","Keep one mapping per sheet."],
  ["setting.diagnose.legacyGrades","旧評価データ","Legacy grades"],
  ["setting.diagnose.legacyGradeColumns","旧評価データの項目列","Legacy grade columns"],
  ["setting.diagnose.checkMappedFieldsAndFinish","旧項目の列対応を確認し、移行を完了してから項目を変更してください。","Check mapped fields and finish migration before changing them."],
  ["setting.diagnose.feedbackPosts","送信シート","Feedback posts"],
  ["setting.diagnose.feedbackColumns","送信シートの列","Feedback columns"],
  ["setting.diagnose.noDataRowsPreparingFeedback","データ行はありません。送信データを準備すると、現在の設定に合わせて見出しを更新します。","No data rows. Preparing feedback updates the headers for the current settings."],
  ["setting.diagnose.formConnectionAndFeedbackRequirements","フォームの接続・返却条件","Form connection and feedback requirements"],
  ["setting.diagnose.checkResponseTabsTrackingColumns","回答タブ・管理列・対応表とアクセス権を確認してください。","Check response tabs, tracking columns, mappings and access."],
  ["setting.diagnose.row","{row}行","Row {row}"],
  ["setting.diagnose.checkStudentsMappingsAndThe","生徒一覧・対応表と対象行を確認してください。","Check students, mappings and the affected row."],
  ["setting.diagnose.invalidSourceResponse","元回答の情報が不正です。","Invalid source response."],
  ["setting.diagnose.couldnTVerifyTheSource","元回答を確認できません。","Couldn’t verify the source response."],
  ["setting.diagnose.checkTheResponseAndSaved","採点画面で回答と保存状態を確認してください。","Check the response and saved grades in Grading."],
  ["setting.diagnose.alreadyReturnedOrTheSaved","返却済み、または保存済みの宛先と元回答が一致しません。","Already posted or the saved recipient no longer matches the source."],
  ["setting.diagnose.compareTheFeedbackSheetAnd","送信シートと投稿を照合してください。","Compare the Feedback posts sheet and existing posts."],
  ["setting.diagnose.theStudentOrClassCannot","送信先の生徒・クラスを一意に特定できません。","The student or class cannot be identified uniquely."],
  ["setting.diagnose.theRecipientDoesnTMatch","生徒一覧と宛先が一致しません。","The recipient doesn’t match the roster."],
  ["setting.diagnose.thisStudentIsExcludedFrom","このクラスの生徒は名簿で除外されています。","This student is excluded from the class roster."],
  ["setting.diagnose.checkTheStudentIDAnd","studentIdまたはコースIDを確認してください。","Check the student ID and course ID."],
  ["setting.diagnose.theNameOrGeneratedMessage","名前または生成される本文が空です。","The name or generated message is empty."],
  ["setting.diagnose.checkTheMessagePlaceholdersAnd","本文・差し込み項目と生徒名を確認してください。","Check the message, placeholders and student name."],
  ["setting.diagnose.checkThePostingResult","投稿結果の確認が必要です。","Check the posting result."],
  ["setting.diagnose.compareClassroomPostsWithThe","Classroomの投稿と送信先を照合してください。","Compare Classroom posts with the intended recipients."],
  ["setting.diagnose.readyToPost","送信待ち","Ready to post"],
  ["setting.diagnose.multipleFeedbackRowsReferTo","同じ元回答の送信行が重複しています。","Multiple feedback rows refer to the same response."],
  ["setting.diagnose.checkWhetherFeedbackWasPosted","投稿の有無を確認し、重複行を整理してください。","Check whether feedback was posted and resolve duplicate rows."],
  ["setting.diagnose.theSavedRecipientIsIncomplete","保存済みの宛先が不完全です。","The saved recipient is incomplete."],
  ["setting.diagnose.checkCourseAndStudentIDs","送信シートのコースIDとstudentIdを確認してください。","Check course and student IDs on the Feedback posts sheet."],
  ["setting.diagnose.awaitingLegacyMigration","旧評価データの移行待ち","Awaiting legacy migration"],
  ["setting.diagnose.formResponseSheets","フォームの対象シート","Form response sheets"],
  ["setting.diagnose.noSheetsMatchTheConfigured","設定した先頭文字に一致するシートがありません。","No sheets match the configured prefix."],
  ["setting.diagnose.checkTheSheetNamePrefix","対象シート名の先頭文字を確認してください。","Check the sheet name prefix."],
  ["setting.diagnose.connectionAndColumns","の接続と列"," connection and columns"],
  ["setting.diagnose.accessibleWithAllRequiredColumns","参照でき、必要な列が揃っています。","Accessible with all required columns."],
  ["setting.diagnose.couldnTVerifyThePosting","送信行を確認できません。","Couldn’t verify the posting record."],
  ["setting.diagnose.compareWithClassroomPostingHistory","Classroomの投稿履歴と照合してください。","Compare with Classroom posting history."],
  ["setting.diagnose.awaitingPreparation","送信データ準備待ち","Awaiting preparation"],
  ["setting.diagnose.formAccess","フォームの接続・読み取り","Form access"],
  ["setting.diagnose.checkSourceURLAccessAnd","参照元URL・アクセス権・列の設定を確認してください。","Check source URL, access and column settings."],
  ["setting.diagnose.gradeConversion","評価変換 / ","Grade conversion / "],
  ["setting.diagnose.unmatchedOriginalValuesWillAppear","件は変換表にないため、そのまま本文に使います。"," unmatched. Original values will appear in feedback."],
  ["setting.diagnose.keepTheOriginalValuesOr","元の値を使うか、評価変換表に追加するか確認してください。","Keep the original values or add them to the conversion table."],
  ["setting.diagnose.preflightLimit","診断範囲の上限","Preflight limit"],
  ["setting.diagnose.checkedUpToCandidatesAnd","対象候補500件・読取データ行5000行までを確認しました。未確認の行があります。","Checked up to 500 candidates and 5,000 data rows. Some rows are unchecked."],
  ["setting.diagnose.organizeOlderDataAndCheck","対象や過去データを整理し、分けて確認してください。","Organize older data and check smaller batches."],
  ["setting.diagnose.currentCandidates","今回の処理対象","Current candidates"],
  ["setting.diagnose.noOutstandingGradedResponsesOr","確認できる未処理の採点済み回答・送信待ち行がありません。","No graded responses awaiting preparation or feedback ready to post found."],
  ["setting.diagnose.checkResponsesTheGradedIndicator","回答・採点済み判定列・処理状態を確認してください。","Check responses, the graded indicator and processing status."],
  ["setting.import.responseSpreadsheetURL","フォーム回答スプレッドシートのURL","Response spreadsheet URL"],
  ["setting.import.formTemplateURL","ひな形フォームのURL","Form template URL"],
  ["setting.import.reminderRecipients","通知先メール","Reminder recipients"],
  ["setting.import.replaceManagementSettingsFields","管理設定を置き換えます。取り込み項目 ","Replace management settings. Fields: "],
  ["setting.import.messageLength","件／本文 ",". Message length: "],
  ["setting.import.characters","文字／"," characters. "],
  ["setting.import.willAlsoBeReplaced","も置き換えます。"," will also be replaced."],
  ["setting.import.formURLsAndReminderRecipients","フォームのURL・通知先メールは保持します。","Form URLs and reminder recipients are kept."],
  ["setting.import.stopAutomationBeforeApplyingImporting","自動実行を停止してから適用してください。適用しても自動実行は開始しません。","Stop automation before applying. Importing won’t start it."],
  ["setting.import.replaceGradingSettingsTemplate","採点設定を置き換えます。テンプレート：","Replace grading settings. Template: "],
  ["setting.import.none","未選択","none"],
  ["setting.import.saveGradingEditsFirstReopen","採点画面の未保存の設定を先に保存してください。適用後は採点画面を開き直し、列設定を確認してください。","Save grading edits first. Reopen Grading after import and check columns."],
  ["setting.import.thisTemplateIsnTAvailable","選択したテンプレートは読み込み先にありません。テンプレパックも読み込んでください。","This template isn’t available here. Import the template pack too."],
  ["setting.import.gradingTemplates","採点テンプレート ","Grading templates: "],
  ["setting.import.break","件を",". "],
  ["setting.import.replaceAllExistingTemplates","適用し、既存のテンプレートをすべて置き換えます。","Replace all existing templates."],
  ["setting.import.addTemplatesDuplicateNamesAre","追加します。同名のテンプレートは追加できません。","Add templates. Duplicate names are not allowed."],
  ["setting.import.saveTemplateEditsBeforeImporting","テンプレ編集画面の未保存の内容を先に保存してください。適用後はシートから再読込してください。","Save template edits before importing. Reload from the sheet afterwards."],
  ["setting.timer.couldnTStartThePublication","予約投稿の確認タイマーを起動できません。「タイマーを修復」を実行してください。","Couldn’t start the publication timer. Choose Repair timer."],
  ["setting.timer.theTimerStartsWhenYou","予約投稿または受付終了の実行時に専用タイマーを登録します。","The timer starts when you schedule a post or closing time."],
  ["setting.timer.useTheAccountAndSpreadsheet","受付終了タイマーを設定した管理者・運用で確認してください。","Use the account and spreadsheet that set the closing timer."],
  ["setting.timer.checkingPublicationAndFormTimes","予約投稿の公開状態と受付開始・終了を約5分間隔で確認します。実行時刻は遅れる場合があります。","Checking publication and form times about every five minutes. Execution may be delayed."],
  ["setting.timer.timerMissingChooseRepairTimer","予約確認・受付終了タイマーが見つかりません。「タイマーを修復」を実行してください。","Timer missing. Choose Repair timer."],
  ["setting.warning.confirmRecipientsAgainUnderSettings","通知先の再確認が必要です。「自動実行を更新」で反映してください。","Confirm recipients again under Settings → Automation. Choose Update automation."],
  ["setting.warning.reminderTriggerMissingChooseUpdate","通知トリガーが見つかりません。「自動実行を更新」で作り直してください。","Reminder trigger missing. Choose Update automation."],
  ["setting.warning.reminderHistoryUnavailableRetriesAre","通知の送信記録を確認できないため、再送を停止しています。実行履歴と送信済みメールを確認してください。","Reminder history unavailable. Retries are blocked. Check run history and sent mail."],
  ["setting.warning.reminderDeliveryUncertainNoMore","通知の送信結果不明です。同日中の再送を止めています。","Reminder delivery uncertain. No more attempts today."],
  ["setting.warning.reminderFailed","通知の実行に失敗しました。","Reminder failed."],
  ["setting.warning.theLastReminderDidnT","直近の通知が未実行です。","The last reminder didn’t run."],
  ["setting.warning.timesAreInJSTTasks","実行時刻はAsia/Tokyoの指定した時台です。分単位の定刻は保証されません。","Times are in JST. Tasks run within the selected hour."],
  ["setting.warning.otherAccountsTriggersAreHidden","他のアカウントが作成したトリガーは確認できません。管理者を一人に決め、他のアカウントの旧トリガーは各作成者が停止してください。","Other accounts’ triggers are hidden. Assign one owner and have other owners stop their old triggers."],
  ["setting.warning.onlyTheOwnerCanStart","別の管理者の自動実行設定です。自動実行を更新・停止はその管理者アカウントで行ってください。","Only the owner can start, update or stop this automation."],
  ["setting.warning.theSavedAndActiveSchedules","保存した時間帯と稼働中の時間帯が異なります。「自動実行を更新」で反映してください。","The saved and active schedules differ. Choose Update automation."],
  ["setting.warning.inactiveTriggersRemainChooseUpdate","無効な管理用トリガーが残っています。実行は抑止されています。自動実行を更新または停止で削除を再試行できます。","Inactive triggers remain. Choose Update automation or Stop automation to retry removal."],
  ["setting.warning.triggerMissingChooseUpdateAutomation","稼働予定のトリガーが見つかりません。「自動実行を更新」で作り直してください。","Trigger missing. Choose Update automation to restore it."],
  ["setting.warning.recentActivityUnavailable","最近の実行結果を読み取れませんでした。","Recent activity unavailable."],
  ["setting.warning.legacy","旧処理のトリガーが{count}件あります。切り替える場合は旧トリガーの置換を確認してください。","Legacy triggers: {count}. Confirm replacement when switching."],
  ["setting.exportKind1","【成績出力】すべて","Grade export · All"],
  ["setting.exportKind2","出力設定・授業日・補正ルールを保存します。読み込みでは新しいプリセットを追加します。","Exports settings, class dates and corrections. Import creates a new preset."],
  ["setting.exportKind3","【成績出力】並び順＋対応関係","Grade export · Layout and mapping"],
  ["setting.exportKind4","出力列・並び順・クラスと授業の対応を保存します。","Exports columns, order and class mappings."],
  ["setting.exportKind5","【成績出力】補正ルール","Grade export · Correction rules"],
  ["setting.exportKind6","基準となる授業日と補正・採否の判断を保存します。競合は確認して統合します。","Exports class dates, corrections and response decisions. Review conflicts before merging."],
  ["setting.restoreGuide","「設定 → 自動実行」で停止し、バックアップと設定を照合してください。docs/setup.md の設定復旧手順を参照してください。","Stop automation under Settings → Automation. Compare settings and backup, then follow the recovery steps in docs/setup.md."],
  ["setting.configInvalid","フォーム接続、列、メッセージと差し込み名を確認してください。","Check form connections, columns, message and placeholders."],
  ["setting.legacyInvalid","旧評価データの列が不足または重複しています。","Legacy grade columns are missing or duplicated."],
  ["setting.unavailable","回答の状態を取得できません。","Couldn’t load response status."],
  ["setting.sourceUnavailable","回答先の読み取りに失敗しました。","Couldn’t read the response spreadsheet."],
  ["setting.unmappedField","差し込み「{field}」に対応する項目がありません。","No field matches the placeholder “{field}”."],
  ["setting.formNotice","各フォームの「設定 → 回答 → メールアドレスを収集する」が「確認済み」になっていることを確認してください。収集方式の自動判定はできません。","Check Settings → Responses → Collect email addresses in each form. It must be set to Verified. Turret can’t detect this method."],
  ["setting.staleConfig","画面を開いた後に設定が変更されました。再読込して確認してください。","Settings changed. Refresh and check again."],
  ["setting.staleRows","確認対象のデータが変更されました。再読込して件数と内容を確認してください。","The selected data changed. Refresh and check the count and content."],
  ["setting.classesUpdated","クラス一覧を更新しました。シートで同期対象に1を入力してください。","Classes updated. Enter 1 in the sync column for each class to include."],
  ["setting.classesSorted","クラス一覧を整列しました。","Classes sorted."],
  ["setting.studentsSorted","生徒一覧を整列しました。転退学者は除外(1)に1を入力すると再取得後も除外します。","Students sorted. Enter 1 in the exclusion column to keep students excluded after refresh."],
  ["setting.prepared","送信データの準備が終了しました。まだ投稿していません。送信シートとエラーを確認してください。","Preparation complete. Check the Feedback posts sheet and errors. No feedback was posted."],
  ["setting.dataCleared","「{name}」のデータ行をクリアしました。","Cleared the data rows in “{name}”."],
  ["setting.mappingUpdated","対応表を更新しました（{count}件）。既存の割り当てとメモは保持しています。","Mappings updated: {count}. Existing assignments and notes are kept."],
  ["setting.emptyClasses","クラス一覧が空です。既存の生徒一覧は保持しています。","No classes. Existing students are kept."],
  ["setting.noSync","同期対象クラスがありません。クラス一覧の同期対象に1を入力してください。既存の生徒一覧は保持しています。","No classes selected. Enter 1 in the sync column. Existing students are kept."],
  ["setting.rosterUpdated","生徒一覧を更新しました（対象{included}名、除外{excluded}名）。","Roster updated. Included: {included}. Excluded: {excluded}."],
  ["setting.deliverySummary","投稿済み {posted}、エラー {errors}、要確認 {review}、残り {remaining}。管理で記録を確認してください。","Posted: {posted}. Errors: {errors}. Review: {review}. Remaining: {remaining}. Check the records in Manage."],
  ["setting.repairSummary","照合結果　修復 {fixed} 件、保留 {review} 件。投稿はしていません。","Records repaired: {fixed}. On hold: {review}. Nothing posted."],
  ["setting.marked","送信済みに修正しました。再送はしていません。","Marked as posted. Nothing was resent."],
  ["setting.postedOne","対象の1件を再送しました。","Resent this post only."],
  ["setting.checkAgain","再送結果を確認してください。","Check Classroom and the posting record before continuing."],
  ["setting.timerFailed","タイマーの状態を確認できません。","Couldn’t check timer status."],
  ["setting.intakeFailed","受付の状態を確認できません。フォームの受付とタイマーを確認してください。","Check form availability and timer status."],
  ["setting.formMissing","作成済みフォームが見つかりません。少し待って再度照合してください。前回の実行が終了し、保存先にもない場合だけ「このフォームだけ再作成」を選んでください。","Turret couldn’t find the form it created. Wait a moment and check again. If the previous run has ended and there is no form in the destination folder, choose “Recreate this form only.”"],
  ["setting.formStopped","フォームの処理が途中です。状態を再取得し、対象のフォームと回答タブを確認してください。","Form setup incomplete. Refresh status and check the form and response tab."],
  ["setting.checkHeaders","列名を取得できない回答先があります。接続、対象タブ、権限を確認してください。","Some column names could not be loaded. Check response connections, tab names and permissions."],
  ["setting.verifyCopy","複製先を確認してください。新しい回答、名簿、残ったタブを確認するまで再実行しないでください。","Check the copy. Review new responses, rosters and remaining tabs before retrying."],
  ["setting.formName","フォーム名","Form name"],
  ["setting.materialName","資料タイトル","Material title"],
  ["setting.materialText","資料の本文","Material text"],
  ["setting.topicLabel","トピック","Topic"],
  ["setting.shortLabel","クラスの表記","Class label"],
  ["setting.domains","回答許可ドメイン","Allowed domains"],
  ["setting.emails","回答許可メール","Allowed email addresses"],
  ["setting.remoteTitle","Classroom の資料タイトル","Classroom title"],
  ["setting.remoteBody","Classroom の資料本文","Classroom text"],
  ["setting.empty","（空欄）","(blank)"],
  ["setting.checkColumns","列の設定と実際の見出しを照合し、重複や不足がないか確認してください。","Compare column settings with the actual headers. Check for missing or duplicate columns."],
  ["setting.ownerCheck","自動実行を設定したアカウントでトリガーと稼働状況を確認してください。","Check triggers and automation status using the account that set up automation."],
  ["setting.reviewBlocked","再送せず、管理で宛先、投稿、記録を照合してください。","Don’t resend. Check recipients, posts and records in Manage."],
  ["setting.importFailed","設定ファイルの種類と内容を確認し、状態を更新してください。","Check the file type and contents, then refresh status."],
  ["setting.checkWindow","公開予定と受付時間を日本時間で確認してください。","Check publication and form availability times in JST."],
  ["setting.opened","「{label}」を開きました。シートを編集後、管理画面で再読込してください。","Opened “{label}”. Select Refresh status after editing."],
  ["setting.example.studentName","生徒の名前","Student name"],
  ["setting.example.studentLookup","生徒一覧の名前","Student name from the roster"],
  ["setting.example.exampleName","山田 太郎（例）","Alex Sample"],
  ["setting.example.className","クラス名","Class name"],
  ["setting.example.destination","送信先のクラス","Destination class"],
  ["setting.example.sampleClass","サンプル授業","Sample class"],
  ["setting.example.course","ClassroomのコースID","Classroom course ID"],
  ["setting.example.id","クラス一覧のコースID","Course ID from the class list"],
  ["setting.example.number","送信データの番号","Post number"],
  ["setting.example.sourceNumber","送信シートのNo","Feedback row number"],
  ["setting.example.missingConversion","（変換先未設定）","(No conversion)"],
  ["setting.example.column","フォームの「{column}」列","Form column “{column}”"],
  ["setting.example.value","「{column}」の回答例","Sample answer for “{column}”"],
  ["setting.formUpdate.added","追加: ","Add: "],
  ["setting.formUpdate.changed","変更: ","Change: "],
  ["setting.formUpdate.removed","削除: ","Remove: "],
  ["setting.formUpdate.intro","説明・セクション","Description or section"],
  ["setting.formUpdate.description","フォームの説明文を変更","Change the form description"],
  ["setting.formUpdate.skip","回答の検証ルール・質問内の画像・選択肢の画像・シャッフル設定は同期対象外です。既存の設定は保持します。追加した質問では必要に応じて各フォームで設定してください。","Validation, question images, option images and shuffling are not synced. Existing settings stay in place. Configure new questions in each form as needed."],
  ["setting.formUpdate.doNotEdit","更新中はひな形・配付先フォーム・回答シートを手動編集しないでください。","Don’t edit the template, class forms or response sheets during the update."],
  ["setting.historyMissing"," エラー記録を確認できませんでした。管理 → メンテナンスで確認してください。"," Check error history in Manage → Maintenance."],
  ["setting.runErrors"," 新しいエラー記録が{count}件あります。管理 → メンテナンスで確認してください。"," New errors: {count}. Check Manage → Maintenance."],
  ["setting.runCounts","完了 {done}、保留 {held}、残り {left}。","Complete: {done}. On hold: {held}. Remaining: {left}."],
  ["setting.columnsPurpose","ここでは返却するメッセージに使う列を選びます。採点画面で表示・入力する列は「採点画面」で設定します。","Choose columns for feedback messages here. Choose which columns to display and edit in Grading."],
  ["setting.savedData","設定を保存しました。既存データは保持しています。","Settings saved. Existing data kept."],
  ["setting.jsonSaved","設定を適用しました。各画面で確認してください。自動実行は開始していません。","Settings applied. Review each screen. Automation hasn’t been started."],
  ["setting.repairTimer","タイマーが正常に動いていません。設定したアカウントで「タイマーを修復」を押してください。","Timer unavailable. Use the owner account and choose Repair timer."],
  ["setting.intakeConnection","接続失敗。フォームの権限と受付状況を確認してください。","Connection failed. Check form access and availability."],
  ["setting.folderCheck","保存先フォルダを確認してください","Check the destination folder."],
  ["setting.waitingForTab","回答タブの生成待ちです。「準備を続ける」で再確認してください。","Waiting for the response tab. Choose Continue setup to check again."],
  ["setting.classCount","{count}クラス",{"by":["count"],"forms":{"one":"{count} class","other":"{count} classes"}}],
  ["setting.rowCount","{count} 行",{"by":["count"],"forms":{"one":"{count} row","other":"{count} rows"}}],
  ["setting.selectedClasses","{count}クラスを選択中",{"by":["count"],"forms":{"one":"{count} class selected","other":"{count} classes selected"}}],
  ["setting.truncated","（表示を省略）","(Preview truncated)"],
  ["setting.missingColumn","で不足しています。質問名を選び直すか、追加列なら「新規作成」を選んでください。"," missing this column. Choose the question again, or select Create new for an added column."],
  ["setting.migrationRemaining"," · 未移行"," · Still to migrate: "],
  ["setting.postRemaining"," · 未送信"," · Not posted: "],
  ["setting.reviewRecord","Classroom で宛先と本文を確認します。投稿がある場合だけ記録を修正します。今は「保留にする」で閉じ、後で「管理 → 投稿を確認」から再開できます。","Check the recipient and text in Classroom. Only correct the record if the post exists. Choose Decide later to close. Resume in Manage → Check post."],
  ["setting.addMissing","の不足分を追加します。",", only missing columns will be added. "],
  ["setting.recheckBeforePosting","未送信の件数は候補です。投稿直前に照合し、宛先の変更や記録の不整合がある行は送信しません。","The unposted count is an estimate. Turret checks again before posting and skips changed recipients and conflicting records."],
  ["templates.copy.columnCount","{line}行目は{count}列です。枠1〜5と出力1〜3の8列で入力してください。","Line {line}: expected 8 columns (slots 1–5 and outputs 1–3), found {count}."],
  ["templates.copy.moveRuleUp","ルール{n}を上へ","Move rule {n} up"],
  ["templates.copy.moveRuleDown","ルール{n}を下へ","Move rule {n} down"],
  ["templates.copy.useRule","ルール{n}を使用","Use rule {n}"],
  ["templates.copy.showRuleConditions","ルール{n}の出力{k}の条件を表示","Show conditions for Output {k} in rule {n}"],
  ["templates.copy.position","{row}行 {column}","Row {row}, {column}"],
  ["scoring.copy.lockSlot1","枠1の入力をロック","Lock entry for Slot 1"],
  ["scoring.copy.lockSlot2","枠2の入力をロック","Lock entry for Slot 2"],
  ["scoring.copy.lockSlot3","枠3の入力をロック","Lock entry for Slot 3"],
  ["scoring.copy.lockSlot4","枠4の入力をロック","Lock entry for Slot 4"],
  ["scoring.copy.lockSlot5","枠5の入力をロック","Lock entry for Slot 5"],
  ["setting.export.sessionCount","授業回数 {count}回","Sessions: {count}"],
  ["setting.export.classHeading","クラス","Class"],
  ["setting.export.classesHeading","クラス","Classes"],
  ["setting.sync.postCounts","今すぐ投稿 {now}件　予約 {scheduled}件","Post now: {now} · Schedule: {scheduled}"],
  ["setting.sync.updateCount","既存の投稿・予約も{count}件更新",{"by":["count"],"forms":{"one":"Also updating {count} existing post or schedule","other":"Also updating {count} existing posts or schedules"}}],
  ["common.duplicateTemplate","ファイル内の{index}番目のテンプレートが、登録済みのテンプレートまたはファイル内の別のテンプレートと同名です。何も読み込まれていません。名前を変更してから、もう一度読み込んでください。","Template {index} has a name that already exists in Turret or elsewhere in the file. Nothing was imported. Rename it, then import the file again."],
  ["setting.mountPublicationBoard.undoLastEdit","適用を取り消す","Undo last bulk edit"],
  ["common.recovery.ACCESS_PUBLISH","フォームの公開方式が対応していません。Google フォームでひな形とクラス用フォームの公開設定を確認してください。","This form’s publishing mode isn’t supported. Check its publishing settings in Google Forms."],
  ["common.recovery.ACCESS_REVIEW","回答者の権限を確認できません。フォームの回答を許可する範囲と実際の共有先を照合してください。","Turret couldn’t verify who can respond. Compare the intended audience with the response permissions in Google Forms."],
  ["common.recovery.ACCESS_ROSTER","生徒全員の権限を確認できません。名簿と回答許可の範囲を照合してください。","Some students may lack access. Compare the roster with the allowed audience."],
  ["common.recovery.ACTION_CONFIRM","操作が未確認です。対象と内容を確認して承認してください。","Confirmation pending. Check the target and confirm the action."],
  ["common.recovery.ACTION_SELECT","操作が無効です。状態を更新し、利用できる操作を選んでください。","Action unavailable. Refresh and select an available action."],
  ["common.recovery.APP_BUSY","別の処理が実行中です。終了を待ち、最新状態を確認してください。","Another operation is running. Wait, then check the latest status."],
  ["common.recovery.APP_FILES","画面の一部が見つかりません。Apps Script で Scoring.html と Setting.html を同じ版に更新してください。","Some parts of the page are missing. In Apps Script, update Scoring.html and Setting.html to the same release."],
  ["common.recovery.AUTOMATION_READ","自動実行の保存情報が読めません。自動実行の担当アカウントと既存のトリガーを確認してください。","Turret couldn’t read the automation settings. Check the account that manages automation and its existing triggers."],
  ["common.recovery.AUTOMATION_READY","開始条件が未完了です。設定の進捗と送信前の診断を確認してください。","Automation is not ready. Check setup progress and preflight results."],
  ["common.recovery.AUTOMATION_SAVE","自動実行の保存結果を確認できません。「状態を更新」で設定内容と稼働状況を確認してください。","Turret couldn’t confirm that automation settings were saved. Select Refresh status to check the settings and whether automation is running."],
  ["common.recovery.COPY_SAVE","複製先の初期化後、完了記録の保存を確認できません。再複製せず、複製先と記録を確認してください。","The copy was initialized, but its completion record is unconfirmed. Do not copy again. Check the copy and its record."],
  ["common.recovery.BOOK_COPY","複製先を確認できません。元のブックを変更せず、再実行する前にDriveで複製先のID、名簿、新回答と残ったタブを確認してください。","Before copying again, check the copy in Drive. Verify its ID, roster, new responses and remaining tabs. Leave the original unchanged."],
  ["common.recovery.BOOK_CREATE","作成結果が不明です。重複作成せずDriveで運用ブックを探してください。","Creation unverified. Check Drive for the spreadsheet before creating another."],
  ["common.recovery.BOOK_NAME","運用名が不正です。1〜100文字で入力してください。","Invalid spreadsheet name. Use 1–100 characters."],
  ["common.recovery.BOOK_SEPARATE","現在の運用とは分けてください。別のApps Scriptに5ファイルを配置し、設定JSONを再利用してください。","A separate deployment is needed. Put the five files in another Apps Script project and reuse the settings JSON."],
  ["common.recovery.CLEAR_CHECK","クリアの結果を確認できません。もう一度クリアする前に、対象のシートを確認してください。","Turret couldn’t confirm what was cleared. Check the sheet before trying to clear it again."],
  ["common.recovery.CLASS_FETCH","クラス一覧がありません。「設定 → クラスと生徒」で「取得・更新」を押してください。","The list hasn’t been loaded. Select Get or refresh under Settings → Classes and students."],
  ["common.recovery.CLASS_HEADERS","クラス一覧の構成が違います。元の見出しを確認してください。","Class list structure changed. Check the original headers."],
  ["common.recovery.CLASS_KEYS","クラスを特定できません。空欄・重複と同名クラスのコースIDを確認してください。","Turret can’t identify the class. Check for blanks and duplicates, and use course IDs for classes with the same name."],
  ["common.recovery.CLASS_RESPONSE","クラス取得結果が不正です。既存一覧を残し、Classroomのクラス名とIDを確認してください。","Invalid class list. Keep existing records and check class names and IDs in Classroom."],
  ["common.recovery.CLASS_SELECT","対象クラスが未選択です。クラス一覧の「同期対象(1)」に 1 を入力し、対象クラスを選んでください。","No class selected. In the Classes sheet, enter 1 in the Sync (1) column for each class to use."],
  ["common.recovery.CLOSE_VERIFY","受付停止に失敗しました。フォームで受付中か確認し、必要なら手動で停止してください。","Closing failed. Check the form and stop accepting responses manually if needed."],
  ["common.recovery.COLUMN_CHOICES","選択肢が不正です。文字列で30個以内、各150文字以内にしてください。","Invalid choices. Use up to 30 text options of 150 characters each."],
  ["common.recovery.COLUMN_EXTRA","追加列が不正です。50列以内、列名は1〜150文字にしてください。","Invalid extra columns. Use up to 50 columns with names of 1–150 characters."],
  ["common.recovery.COLUMN_MANUAL","Turretで作成した回答タブがありません。手動で接続した場合は、回答シートに列を追加してください。","No response tabs created by Turret were found. For sheets you linked manually, add columns in the spreadsheet."],
  ["common.recovery.COLUMN_NAME","見出しが無効か重複しています。質問名と既存列の空欄・重複を確認してください。","Invalid or duplicate header. Check question names and existing headers for gaps or conflicts."],
  ["common.recovery.COLUMN_REFRESH","回答列が変わりました。列名候補を再取得してください。","Response columns changed. Reload available headers."],
  ["common.recovery.COLUMN_REQUIRED","質問列、メール、名前、送信状態などの必須列を現在の設定と照合してください。","Check the question, email, name and status columns against the current settings."],
  ["common.recovery.COLUMN_RESERVED","予約列は使えません。システム列以外を選び、追加列には質問列も使わないでください。","Reserved column. Avoid system fields and keep extra columns separate from questions."],
  ["common.recovery.COLUMN_RESUME","列設定の完了が未確認です。列の設定から再開し、反映を確認してください。","Column setup incomplete. Resume column setup and verify the result."],
  ["common.recovery.CONFIG_CHECK","保存を確認できません。復旧状態と該当設定を再取得し、変更前後を照合してください。","Save unverified. Reload recovery status and compare the affected settings before retrying."],
  ["common.recovery.CONFIG_MIGRATION","設定移行を確認できません。旧シートを残し、新旧の保存内容を照合してください。","Migration is unverified. Keep the old sheet and compare both versions."],
  ["common.recovery.CONFIG_READ","保存設定を読めません。旧設定を残し、設定JSONか内部バックアップから復旧してください。","Saved settings are unreadable. Keep the old settings and restore from a settings file or internal backup."],
  ["common.recovery.CONFIG_RESTORE","設定の復旧が未完了です。自動実行を停止し、バックアップと内部設定を照合してください。","Recovery is incomplete. Stop automation and compare stored settings with the backup."],
  ["common.recovery.CONFIG_SIZE","設定が大きすぎます。回答先と「列の設定」の取り込み項目を減らし、UTF-8で8,000バイト以内にしてください。","Settings too large. Reduce response sources or feedback fields to fit within 8,000 UTF-8 bytes."],
  ["common.recovery.CONFIG_STEP","手順と保存項目が合いません。対象の手順を開き直し、該当項目だけを保存してください。","Fields do not match this step. Reopen the correct step and save only its fields."],
  ["common.recovery.CONNECT","運用スプレッドシートが未接続です。既存のスプレッドシートで「操作画面 → 管理画面を開く」を選んでください。まだない場合だけ新規作成してください。","No Turret spreadsheet is connected. In the existing spreadsheet, choose Turret → Open settings. Create a new spreadsheet only if you don’t have one."],
  ["common.recovery.EMAIL_COLLECTION","メール収集が無効です。該当フォームで「確認済み」を手動で選び、設定を確認してください。","Email collection is off. Manually select Verified in the relevant form and check the setting."],
  ["common.recovery.EXPORT_SIZE","一括出力には大きすぎます。個別に出力するか設定を整理してください。","Export too large. Export sections separately or reduce the content."],
  ["common.recovery.FIELD_FIXED","固定列名が変更されています。送信状態と返信本文の列には元の見出しを使ってください。","Fixed column names have changed. Keep the original headers for Posting status and Feedback message."],
  ["common.recovery.FIELD_KEY","項目キーが無効です。英字か下線で始まる一意の英数字・下線にし、予約語を避けてください。","Invalid field key. Use a unique, nonreserved key starting with a letter or underscore, followed by letters, digits or underscores."],
  ["common.recovery.FIELD_REQUIRED","必要な列名、取り込み項目の型とフォーム側ヘッダを確認してください。","Check the required column names, field types and response headers."],
  ["common.recovery.FIELD_SCORE","採点済みを判定する列が未登録です。「列の設定」の「各列のメッセージへの取り込みルール」に追加してください。","The column that marks work as graded is missing. In Set up columns, add it under Fields to include in feedback."],
  ["common.recovery.FOLDER_ACCESS","保存先が見つかりません。Driveの配置とフォルダ権限を確認してください。","Folder unavailable. Check its location and access in Drive."],
  ["common.recovery.FORM_BATCH","対象件数が範囲外です。1〜100件を選択してください。","Invalid selection size. Select 1–100 items."],
  ["common.recovery.FORM_CHUNK","更新は途中です。更新を再開し、完了後に回答受付の状態を確認してください。","The update is incomplete. Resume it, then check that the form accepts responses as intended."],
  ["common.recovery.FORM_DEST","作成先の指定が不正です。フォームとフォルダのURLかIDを確認してください。","Invalid destination. Check the form and folder URLs or IDs."],
  ["common.recovery.FORM_EXTERNAL","フォームが、確認した更新内容と違う状態です。Turret以外で編集していないか、質問と回答列、受付状態を確認してください。","The form doesn’t match the update you reviewed. Check for edits made outside Turret, then check the questions, response columns and whether the form accepts responses."],
  ["common.recovery.FORM_FIELDS","作成・編集の入力が不正です。必須欄と文字数を確認してください。","Invalid form details. Check required fields and length limits."],
  ["common.recovery.FORM_FIND","作成結果を確認できません。再作成せず、Driveでフォームを探し、作成結果を照合してください。","Turret couldn’t confirm that the form was created. Do not recreate it. Check the form ID in Drive against its creation record."],
  ["common.recovery.FORM_GATE","フォームの準備・更新を完了し、投稿結果を確認してから続けてください。","Finish form setup and any pending updates, then check the post before continuing."],
  ["common.recovery.FORM_PATTERN","フォーム名にクラスの差し込みを入れてください。","Include the class label placeholder in the form name."],
  ["common.recovery.FORM_PLAN","フォームの更新状況を確認できません。ひな形とこのクラスのフォームの質問を見比べ、回答受付の状態も確認してください。","Turret can’t verify the update. Compare the questions in the template and the class form. Check whether the form is accepting responses."],
  ["common.recovery.FORM_RECORD","フォームの作成記録を特定できません。最新の作成履歴から対象を選び直してください。","Creation record not found. Refresh creation history and reselect the form."],
  ["common.recovery.FORM_RESUME","フォーム更新が途中です。「更新を再開」で完了してから次に進んでください。","Form update pending. Resume and complete it before proceeding."],
  ["common.recovery.GRADE_ADJUST","補正の指定が正しくありません。元の回答、クラス、日付と授業回の割り当てを確認してください。","Invalid adjustment. Check the original response, class, date and assigned session."],
  ["common.recovery.GRADE_CLASS","クラスか列の指定が正しくありません。対象クラス、生徒の並び順と先頭に置く列を確認してください。","Invalid class or column selection. Check the selected classes, student order and leading columns."],
  ["common.recovery.GRADE_CONFLICT","補正ルールが競合しています。採用するルールを選択してください。","Adjustment rules conflict. Choose which rules to keep."],
  ["common.recovery.GRADE_DATES","授業日の指定が不正です。日付列・期間・授業回数と各日付を照合してください。","Invalid class dates. Check the date column, date range, number of sessions and each class date."],
  ["common.recovery.GRADE_DUP","重複回答の判断が不正です。採用する回答を選び直してください。","Invalid duplicate decision. Reselect the response to use."],
  ["common.recovery.GRADE_PRESET","プリセット名が不正です。1〜100文字で入力してください。","Invalid preset name. Use 1–100 characters."],
  ["common.recovery.GRADE_RESTORE","成績出力の設定が不完全です。出力を止め、システム管理シートをバックアップと照合してください。復旧後、必要に応じて成績出力設定のJSONを読み込んでください。","Grade export settings are incomplete. Stop exporting and compare the System records sheet with your backup. Once the records are readable, import your grade export settings JSON if needed."],
  ["common.recovery.GRADE_ROSTER","補正するクラスが生徒一覧にありません。対象クラスを確認し、「生徒を取得・更新」を押してください。","This class isn’t in the roster. Select Get or refresh students before adjusting its grades."],
  ["common.recovery.GRADE_SPACE","保存容量不足です。不要なプリセットをJSONに退避してから削除してください。","Storage full. Export unused presets to JSON before deleting them."],
  ["common.recovery.GRADE_SPLIT","成績設定が大きすぎます。期間別にプリセットを分けてください。","Grade settings too large. Split presets by period."],
  ["common.recovery.GRADE_STALE","成績設定が変わりました。入力を控え、最新の記録を再読込して照合してください。","Grade settings changed. Copy your edits and compare them with reloaded records."],
  ["common.recovery.GRADE_VERIFY","成績設定の保存が未確認です。再読込して保存内容を確認してください。","Grade save unverified. Reload and check what was saved."],
  ["common.recovery.ICS_EVENT","予定情報が不正です。授業名と開始日時を確認し、ICSを書き出し直してください。","Invalid event. Check the class title and start time, then export the ICS again."],
  ["common.recovery.ICS_ID","異なる予定が同一IDです。予定IDを一意にして再出力してください。","Different events share an ID. Give each a unique ID and export again."],
  ["common.recovery.ICS_ZONE","未対応の時間帯です。日本時間かUTCで書き出してください。","Unsupported time zone. Export in JST or UTC."],
  ["common.recovery.IMPORT_FILE","ファイルの形式が正しくありません。書き出したJSONを選び、種類と内容を確認してください。","Turret couldn’t read the file. Select an exported JSON file and check its type and contents."],
  ["common.recovery.IMPORT_SIZE","管理設定は128 KiB以内のJSONファイルを選んでください。","Choose a settings JSON file no larger than 128 KiB."],
  ["common.recovery.IMPORT_STALE","確認後にファイルか設定が変わりました。再読込し、再確認してから適用してください。","File or settings changed. Reload and review again before applying."],
  ["common.recovery.IMPORT_STOP","自動実行中です。停止を確認してから設定を適用してください。","Automation active. Confirm it has stopped before applying settings."],
  ["common.recovery.IMPORT_TEMPLATE","選択中のテンプレートが含まれていません。対応するテンプレートを含む一括設定を用意してください。","Selected template missing. Use a bundle containing that template."],
  ["common.recovery.IMPORT_VERSION","一括設定の版が合いません。対応するバージョン1の一括ファイルを選んでください。","Incompatible bundle. Select a version 1 configuration bundle."],
  ["common.recovery.LEGACY_EVAL","旧評価データの列を移行できません。元の表を控え、必須列の不足、空欄、重複を確認してください。","Columns in the old Grade data sheet can’t be migrated. Back up the sheet and check for missing, blank or duplicate headers."],
  ["common.recovery.LEGACY_SOURCE","旧評価行の元回答が不明です。送信前に行と回答元を照合してください。","A legacy row has an invalid source. Match it to the original response before posting feedback."],
  ["common.recovery.MAP_CLASS","対応表と登録フォームのクラスが違います。取込前に両者を照合してください。","Mapped and registered classes differ. Verify both before importing."],
  ["common.recovery.MAP_DUP","同じ回答タブへの割当が重複しています。1タブ1行に整理してください。","A response tab is mapped twice. Keep one row per tab."],
  ["common.recovery.MAP_HEADERS","対応表の見出しが違います。「設定 → フォームを準備」の「対応表シートへ」で確認してください。","The headers in Response mapping have changed. Go to Settings → Prepare forms and select Open Response mapping to check them."],
  ["common.recovery.MAP_RESTORE","対応表の復旧が未完了です。取り込みと送信を止め、回答タブとクラスの対応を照合してください。","Response mapping was not fully restored. Stop preparing and posting feedback until you verify the class for each response tab."],
  ["common.recovery.META_COLUMNS","管理列と送信状態列を特定できません。元のデータを退避し、見出しの重複を確認してください。それぞれ別の列が必要です。","Turret can’t identify the Turret records and Posting status columns. Back up your data and check for duplicate headers. Each needs its own column."],
  ["common.recovery.META_SAVE","管理列の保存結果が不明です。下書きを残し、点数・講評と管理列を照合してください。","Turret couldn’t confirm that the tracking column (Turret records) was saved. Keep your drafts and check scores, comments and that column."],
  ["common.recovery.VERIFY_EMAIL","該当フォームのメールアドレス収集で「確認済み」を手動で選び、確認後にチェックを入れてください。","Manually select Verified for email collection in the form, then check the confirmation box."],
  ["common.recovery.OWNER","自動実行の所有者と同じアカウントで操作してください。","Use the account that manages automation."],
  ["common.recovery.SETTINGS_CHECK","設定の保存結果を確認できません。「状態を更新」で保存した日時や設定内容と回答受付の状態を確認してください。","Turret couldn’t confirm that the settings were saved. Select Refresh status and check the saved times, other settings and whether the form accepts responses."],
  ["common.recovery.META_DATA","管理列の記録を読めません。採点と送信を止め、既存データを退避して管理列の内容を照合してください。","Turret can’t read the Turret records column. Stop grading and posting feedback. Back up the existing data and check the records."],
  ["common.recovery.META_NOTE","移行情報を確認できません。管理列の見出しセルにあるメモと移行前の情報を照合してください。","Migration details couldn’t be confirmed. Compare the note on the Turret records header with the original records."],
  ["common.recovery.NAME_COLUMNS","名前表示の列が不正です。メールと名前に別々の一意な列を指定してください。","Name lookup columns invalid. Assign separate, unique email and name columns."],
  ["common.recovery.NAME_CONTENT","既存の名前・数式があります。必要な名前は名簿へ反映し、数式を退避してください。","Existing names or formulas found. Update the roster and back up custom formulas first."],
  ["common.recovery.NAME_FORMULA","名前の表示を設定できません。名前列の数式とテーブル設定を確認してください。","Name lookup failed. Check formulas and table settings in the name column."],
  ["common.recovery.NAME_MANAGED","名前の自動表示の対象外です。Turretで作成したフォームの回答タブを選んでください。","Show names automatically is unavailable for this tab. Select a response tab for a form created by Turret."],
  ["common.recovery.NAME_RESTORE","名前列の復旧を確認できません。再実行前に元の名前・数式と比較してください。","Name recovery unverified. Compare names and formulas with the originals before retrying."],
  ["common.recovery.NOTIFY_ADDRESS","通知先が不正です。宛先メールを確認してください。","Invalid notification recipient. Check the email address."],
  ["common.recovery.NOTIFY_OPT","通知の選択が不正です。メール通知を使うか選び直してください。","Invalid notification choice. Reselect whether to use email."],
  ["common.recovery.OLD_CHOICES","どの回答を採用したかの旧記録を移せません。旧シートを残し、記録の形式と対応する回答を確認してください。","Your earlier choices of which responses to use can’t be migrated. Keep the old sheet and check the records and matching responses."],
  ["common.recovery.OLD_SCORES","以前の採点記録を移せません。旧シートを残し、各記録を元の回答と照合してください。","Earlier grading records can’t be migrated. Keep the old sheet and check each record against its original response."],
  ["common.recovery.OPEN_VERIFY","受付開始に失敗しました。フォームの受付状態と開始条件を確認してください。","Opening failed. Check whether the form accepts responses and review its opening conditions."],
  ["common.recovery.OWNER_SCOPE","別の運用スプレッドシートの記録です。複製元を変更せず、対象のスプレッドシートに戻ってください。","This record belongs to a different spreadsheet. Leave the original untouched and open the correct spreadsheet."],
  ["common.recovery.PAST_CLOSE","終了期限を過ぎています。受付開始前に終了予約を変更または取消してください。","Closing time passed. Change or cancel it before opening."],
  ["common.recovery.POST_CANCEL","公開後は日時を変えられません。予約の取消は個別操作で行ってください。","Published dates cannot change. Cancel pending schedules individually."],
  ["common.recovery.POST_CHECK","投稿結果が未確認です。再投稿せず、「状態を更新」でClassroomの投稿・予約と投稿IDを照合してください。自動では再投稿しません。","Posting is unconfirmed. Do not post again. Select Refresh status, then check the post or schedule and its ID in Classroom. Turret won’t repost automatically."],
  ["common.recovery.POST_DELETE","投稿が残っています。対象を照合し、削除する場合だけ再実行してください。","Post still present. Verify the target before retrying deletion."],
  ["common.recovery.POST_EDIT","変更項目が無効です。投稿設定ではタイトル・本文・トピックから変更項目を選んでください。","Invalid changes. For post settings, edit the title, body or topic."],
  ["common.recovery.POST_GONE","対象の投稿または予約がありません。状態を更新し、対象を選び直してください。","Post or schedule missing. Refresh status and select the target again."],
  ["common.recovery.POST_SAVE","タイトルと本文が未保存です。投稿・予約前に設定を保存してください。","Title and body unsaved. Save settings before posting or scheduling."],
  ["common.recovery.POST_TARGETS","対象クラスの件数か重複が不正です。重複を除き、確認は10件、実行は3件以内にしてください。","Invalid targets. Remove duplicates. Preview up to 10 classes or apply up to 3 at a time."],
  ["common.recovery.POST_TITLE","クラス名を入れた後のタイトルが正しくありません。クラス表示と投稿タイトルをプレビューで確認してください。","The title is invalid after the class label is added. Preview the class label and post title."],
  ["common.recovery.PREP_WAIT","回答列の反映待ちです。少し待って「準備を続ける」で確認してください。","The response columns aren’t ready yet. Wait a moment, then select Continue setup."],
  ["common.recovery.PREVIEW_STALE","確認後に内容が変わりました。最新状態を取得して変更内容を再確認してください。","Details changed. Refresh and review changes again."],
  ["common.recovery.QUESTION_BRANCH","分岐先がありません。フォームで対象セクションを確認してください。","Branch destination missing. Check the target section in Forms."],
  ["common.recovery.QUESTION_IMAGE","元画像が変わりました。ひな形の画像を元に戻してから再開してください。","Image changed. Restore the original template image before resuming."],
  ["common.recovery.QUESTION_LINK","質問を一意に対応付けられません。ひな形とクラス用フォームの質問IDと重複を確認してください。","Questions can’t be matched. Check question IDs and duplicates in the template and class form."],
  ["common.recovery.QUESTION_MANUAL","自動更新の対象外です。対象項目や画像を各フォームで編集してください。","Automatic update unsupported. Edit the affected item or image in each form."],
  ["common.recovery.QUESTION_TYPE","質問の種類が変わりました。ひな形で別の質問として追加してください。","Question type changed. Add it as a new question in the template."],
  ["common.recovery.QUIZ_MODE","テスト設定を自動更新できません。採点履歴を保護し、各フォームで設定を確認してください。","Quiz settings can’t be updated automatically. Keep the grading history and check the settings in each form."],
  ["common.recovery.RECORD_READ","システム管理の記録を確認できません。既存タブは削除せず、見出し・ID・重複を照合してください。","Turret couldn’t verify the System records sheet. Keep the existing tabs and check the headers, record IDs and any duplicates."],
  ["common.recovery.RECORD_SIZE","記録が大きすぎます。説明文を短くするか、対象を減らしてください。","The Turret record is too large. Shorten the descriptions or select fewer items."],
  ["common.recovery.REPLY_BODY","メッセージの本文がありません。「設定 → メッセージ」で本文を入力してください。","No message template. Enter the message text under Settings → Message."],
  ["common.recovery.RESPONDERS","回答者の指定が不正です。学校ドメインか個別メールを指定してください。","Invalid audience. Enter a school domain or individual emails."],
  ["common.recovery.RETURN_HEADER","既存の列構成と一致しません。既存データを退避し、送信状態と必須列の見出しを照合するまで返却しないでください。","The existing columns don’t match the settings. Back up the data and check the Posting status column and all required headers before posting feedback."],
  ["common.recovery.RETURN_HISTORY","送信履歴がある列です。削除や改名をやめ、既存の列名を維持してください。","This column has posting history. Keep its original name and data. Don’t delete it."],
  ["common.recovery.RETURN_MATCH","元回答との対応が不明です。再送せずクラス・宛先・元回答を照合してください。","Source mismatch. Do not resend. Verify the class, recipient and original response."],
  ["common.recovery.RETURN_REPAIR","投稿済みの記録を修正できたか確認できません。再送せず、投稿・元の回答・送信シートの行を照合し、記録だけを直してください。","Turret couldn’t confirm the correction. Do not resend. Check the post, original response and corresponding row in Feedback posts. Correct only the record."],
  ["common.recovery.RETURN_RESELECT","確認対象が見つからないか変更されました。「管理」で「状態を更新」を押し、最新の送信記録と投稿を確認して選び直してください。","The selected feedback is missing or has changed. In Manage, select Refresh status. Check the record and the post before selecting again."],
  ["common.recovery.ROSTER_DUP","同一生徒・クラスが重複しています。出席番号が同じでも1行に整理してください。","A student is listed more than once in the same class. Keep one row, even if the student numbers match."],
  ["common.recovery.ROSTER_EXCLUDE","名簿の除外指定が不正です。空欄か1にしてください。","Invalid roster exclusion. Leave it blank or enter 1."],
  ["common.recovery.ROSTER_FETCH","生徒一覧がありません。対象クラスを確認し、「クラスと生徒」で「生徒を取得・更新」を押してください。","No roster found. Check the selected classes, then select Get or refresh students."],
  ["common.recovery.ROSTER_HEADERS","名簿の列が不足または不一致です。既存データを退避し、列名と重複を確認してください。","Roster columns do not match. Back up the data and check for missing or duplicate headers."],
  ["common.recovery.ROSTER_KEY","宛先を特定できません。生徒一覧でメールとコースIDの空欄を補ってください。","Recipient unknown. Fill in missing emails and course IDs in the roster."],
  ["common.recovery.ROSTER_RESPONSE","取得した生徒一覧に問題があります。現名簿を残し、Classroomの空欄・重複を確認して「生徒を取得・更新」を押してください。","The student list is invalid. Keep the current roster. Check Classroom for blanks and duplicates, then select Get or refresh students."],
  ["common.recovery.ROSTER_RESTORE","名簿の復旧が未完了です。送信を止め、元の名簿と出席番号・除外列を照合してください。","The roster was not fully restored. Do not post feedback. Compare student numbers and exclusions with the original roster."],
  ["common.recovery.RULE_CONFLICT","表が変更されました。入力制限を含め編集内容を控えて再読込してください。","Table changed. Copy edits including input limits before reloading."],
  ["common.recovery.RULE_COUNT","テンプレートは100件、ルールは各500行、合計2,000行までです。","Use up to 100 templates, 500 rules per template and 2,000 rules in total."],
  ["common.recovery.RULE_FLAG","表示と使用の指定は1、0、空欄のどれかにしてください。","For visibility and enabled flags, enter 1 or 0, or leave the cell blank."],
  ["common.recovery.RULE_LENGTH","文字数超過です。条件は100文字、出力は10,000文字以内にしてください。","Text too long. Limit conditions to 100 characters and outputs to 10,000."],
  ["common.recovery.RULE_NAME","名前が不正か重複しています。100文字以内の一意の名前を付けてください。","Template name invalid or duplicated. Use a unique name of up to 100 characters."],
  ["common.recovery.RULE_PACK","パック形式が違います。原本を保管し、5枠の入力制限と3出力の表示設定を含むv2配列を用意してください。","Invalid pack. Keep the original and use a v2 array with five input limits and three output visibility settings."],
  ["common.recovery.RULE_POLICY","各テンプレートの5枠の入力制限を確認してください。点数の一覧には重複しない数値を1〜20件指定します。","Check the input limits for all five slots. Each score list must contain 1 to 20 distinct numbers."],
  ["common.recovery.RULE_RENAME","制限付きテンプレートがありません。表の名前を元に戻し、編集画面で改名・削除してください。","Template with limits missing. Restore its sheet name and use the editor to rename or delete it."],
  ["common.recovery.RULE_RESTORE","採点テンプレートの保存または復旧が未確認です。自動実行を停止し、処理の終了後に表と入力制限をバックアップと照合してください。","Template changes or recovery are unconfirmed. Stop automation. Once the operation finishes, compare the table and input limits with your backup."],
  ["common.recovery.RULE_ITEM_SIZE","テンプレート名と入力制限を合わせて1件8,000バイト以内にしてください。","Shorten the template name or simplify its input rules. Each template name and its rules must fit within 8,000 UTF-8 bytes."],
  ["common.recovery.RULE_SPACE","内部容量不足です。バックアップを取り、設定とテンプレートを合計450,000バイト以内に整理してください。","Storage full. Back up templates and settings, then reduce the total to 450,000 bytes."],
  ["common.recovery.RULE_SYNTAX","条件が不正です。数値か比較式（例 >=2）を確認してください。","Invalid condition. Use a number or a comparison such as >=2."],
  ["common.recovery.RULE_TABLE","表と設定JSONを退避し、旧表を別名で残して13列の表を作り直してください。旧パックはバージョン2の形式にしてください。","Back up the template sheet and settings JSON. Rename the old sheet and create a new 13-column table. Use version 2 for template packs."],
  ["common.recovery.SCALE","評価変換表が未設定か不正です。変換前後を埋め、変換元を一意にしてください。","Conversion table missing or invalid. Fill in both sides and keep source values unique."],
  ["common.recovery.SCORE_BACKUP","内部バックアップがないか破損しています。正常な採点設定のJSONを用意してください。","The internal backup is missing or damaged. Use a valid grading settings JSON file."],
  ["common.recovery.SCORE_COMPARE","比較対象が更新されました。回答を再読込し、採用する回答を確認してください。","Responses changed. Reload the comparison and review which responses to use."],
  ["common.recovery.SCORE_DRAFT","列設定が変わりました。下書きを残し、保存先の列と元の設定を照合してください。","Column settings changed. Keep your drafts and compare the target columns with your original settings."],
  ["common.recovery.SCORE_FILE","採点設定ファイルの構成が違います。現在の書き出し例と項目・型・必須キーを照合してください。","Invalid grading settings file. Compare its fields, types and required keys with a current export."],
  ["common.recovery.SCORE_HEADER","設定したヘッダがありません。回答タブの見出しと範囲を確認してください。","Column not found. Check response headers and column range."],
  ["common.recovery.SCORE_LETTER","列記号が不正です。A、AAなどの列記号を指定してください。","Invalid column letter. Use A or AA, for example."],
  ["common.recovery.SCORE_OVERLAP","採点・講評の列が重複しています。出力と入力を別の列にしてください。","Score or feedback columns overlap. Assign distinct columns."],
  ["common.recovery.SCORE_POINTS","点数が不正です。対象の枠に有効な数値を入れ、選択式なら候補から選んでください。","Invalid score. Enter a valid number or choose an allowed score for this slot."],
  ["common.recovery.SCORE_PROTECTED","回答者の識別や送信状態に使う列には採点値を保存できません。別の採点列を選んでください。","Identity and posting status columns are protected. Choose a different grading column."],
  ["common.recovery.SCORE_RESTORE","保存済みの採点設定を読み取れません。下書きを控え、「採点設定のエクスポート/インポート」で「インポート前に復元」を使うか、正常な採点設定のJSONを読み込んでください。","Turret couldn’t read the saved grading settings. Keep a copy of your drafts. Under Export or import grading settings, choose Restore pre-import settings or import a valid grading settings JSON file."],
  ["setting.fields.prepareFirst","先に「シートを準備」でシートの言語を選び、「必要なシートを準備」を押してください。","Go to Prepare sheets first. Choose the sheet language and select Set up sheets."],
  ["setting.postMaterial","資料を投稿","Post material"],
  ["common.recovery.SCORE_SAVE","採点設定の保存結果を確認できません。下書きを控え、再度保存する前に画面を開き直して設定を確認してください。","Turret couldn’t confirm that your grading settings were saved. Keep a copy of your drafts. Reopen the page and check the settings before saving again."],
  ["common.recovery.SCORE_START","ヘッダ行と開始行には、1以上の整数を入力してください。","Enter a whole number of 1 or more for the header row and start row."],
  ["common.recovery.CONFIG_INPUT","設定項目の形式が不正です。入力内容を確認し、ファイルを使う場合は書き出したJSONと照合してください。","The settings are in the wrong format. Check your entries. If you’re importing a file, compare it with an exported JSON file."],
  ["common.recovery.TRIGGER_REMOVED","旧トリガーは削除済みで、以前の時間帯を復元できません。「状態を更新」で新しい自動実行の設定と稼働状況を確認してください。","The old triggers were removed. Their schedules can’t be restored. Select Refresh status to check the new settings and whether automation is running."],
  ["common.recovery.SCORE_ROW","採点を保存する行が不正です。下書きを残し、元の回答と対象行を照合してください。","The selected row can’t be graded. Keep your draft and check the row against the original response."],
  ["common.recovery.SCORE_SIZE","採点設定が大きすぎます。UTF-8で8,000バイト以内にしてください。","Grading settings are too large. Reduce them to 8,000 UTF-8 bytes or less."],
  ["common.recovery.SCORE_TARGET","採点対象が未選択か変更されました。下書きを残し、対象一覧を更新して選び直してください。","The response sheet is not selected or has changed. Keep your drafts, refresh the list and select it again."],
  ["common.recovery.SCORE_TEMPLATE","テンプレートが変更または削除されました。選び直して「設定を保存」を押してください。","The template has changed or was deleted. Select a template again and choose Save settings."],
  ["common.recovery.SETTINGS_EXTERNAL","更新中に外部変更がありました。以前の値か確認済みの値に戻して再開してください。","External edit detected. Restore the original or confirmed value before resuming."],
  ["common.recovery.SETTINGS_RESUME","設定更新が途中です。「設定の更新を再開」で完了してください。","The settings update is incomplete. Select Resume settings update to finish it."],
  ["common.recovery.SHEET_MISSING","対象シートがありません。設定の該当手順でシートを作成してください。","Sheet not found. Complete the corresponding step in Settings first."],
  ["common.recovery.SORT_CLEAN","整列用の一時列が残りました。「設定 → クラスと生徒」で該当する一覧の取得を再実行し、シートの末尾を確認してください。","A temporary sorting column remains. In Settings → Classes and students, select Get or refresh for classes or Get or refresh students for the roster. Check the last column."],
  ["common.recovery.SOURCE_CONNECT","回答先のURLまたはIDを確認し、回答スプレッドシートを接続してください。","Check the response spreadsheet URL or ID and connect the correct spreadsheet."],
  ["common.recovery.SOURCE_PREFIX","対象タブを特定できません。接続先とタブ名の接頭辞を確認してください。","No matching tab. Check the spreadsheet and tab name prefix."],
  ["common.recovery.SUBMIT_CREATE","回答トリガーの作成が未確認です。Apps Scriptで未登録の残存分だけを確認・削除して再試行してください。","Response trigger unverified. Identify and remove only leftover unregistered triggers in Apps Script before retrying."],
  ["common.recovery.SUBMIT_SCOPE","別運用の回答トリガーです。運用先を確認し、対象外の登録を変更しないでください。","This response trigger belongs to another Turret spreadsheet. Open the correct spreadsheet and leave the trigger unchanged."],
  ["common.recovery.TAB_ID","回答先が見つからないか登録と異なります。フォームの回答先ブックとタブIDを照合してください。","Response destination missing or changed. Verify the linked spreadsheet and tab ID."],
  ["common.recovery.TAB_NAME","回答タブ名や登録が重複・不一致です。タブ名と作成記録を一対一で照合してください。","Tab names or records conflict. Match each response tab to one creation record."],
  ["common.recovery.TEMPLATE_DATE","ひな形の設問が変更されました。Google フォームで「授業の日付を入力してください」の設問を確認してください。","The template questions changed. In Google Forms, check the “Enter the class date” question."],
  ["common.recovery.TEMPLATE_FIND","ひな形の作成結果が不明です。作り直す前にマイドライブでひな形を探し、あれば編集URLを入力してください。","Creation unconfirmed. Look for the template in My Drive before creating another. If it’s there, enter its edit URL."],
  ["common.recovery.TEMPLATE_INIT","ひな形は作成済みです。同じ画面で初期設定を再試行してください。","Template created. Retry setup from this screen."],
  ["common.recovery.TEMPLATE_LINK","ひな形は作成済みです。履歴に残らなかったため編集URLを入力してください。","Template created but not recorded. Enter its edit URL."],
  ["common.recovery.TEMPLATE_MOVE","ひな形の配置が未確認です。フォルダ権限を確認し、同じ画面で再試行してください。","Template location unverified. Check folder access and retry from this screen."],
  ["common.recovery.TEMPLATE_SESSION","ひな形の作成情報が無効です。画面を開き直し、履歴を確認してください。","Template session invalid. Reopen the screen and check creation history."],
  ["common.recovery.TEMPLATE_URL","ひな形フォームの編集URLが未登録か不正です。「設定 → フォームを準備」で編集用URLを指定してください。","The template link is missing or invalid. Enter its edit URL under Settings → Prepare forms."],
  ["common.recovery.TIMER_CREATE","タイマーの作成が未確認です。修復前にApps Scriptで未登録のトリガーを確認してください。","Timer creation unverified. Check for unregistered triggers in Apps Script before repair."],
  ["common.recovery.TIMER_RECORD","受付タイマーの記録を読めません。フォームの受付と登録トリガーを確認してください。","Timer record unreadable. Check form availability and installed triggers."],
  ["common.recovery.TIMER_SCOPE","別運用の受付タイマーです。対象ブックとスクリプトを照合してください。","This timer belongs to another Turret spreadsheet. Check the spreadsheet and script."],
  ["common.recovery.TIME_FORMAT","日時の形式が不正です。タイムゾーンを含めて指定してください。","Invalid date or time. Include a time zone."],
  ["common.recovery.TIME_FUTURE","過去の日時です。未来の日時を指定してください。","Time has passed. Choose a future date and time."],
  ["common.recovery.TIME_HOURS","自動実行の時刻は0〜23の整数で指定してください。","Use whole hours from 0 through 23 for automation."],
  ["common.recovery.TIME_ORDER","終了が早すぎます。公開予定と受付開始の両方より後にしてください。","Closing is too early. Set it after publication and opening."],
  ["common.recovery.TIME_OVERLAP","準備、送信、通知の順に別々の時間帯を選んでください。","Choose separate hours for preparation, posting and reminders, in that order."],
  ["common.recovery.TOPIC_CONFIRM","トピックの作成が未承認です。不足分を確認して作成を承認してください。","Topic creation pending. Review missing topics and confirm creation."],
  ["common.recovery.TOPIC_DUP","トピックが重複しています。Classroomで名前とIDを一意にしてください。","Duplicate topics. Check names and IDs in Classroom and resolve duplicates."],
  ["common.recovery.TOPIC_FIND","トピックの作成結果が不明です。再作成せず、Classroomで同名のトピックを確認して「設定の更新を再開」を選んでください。","Topic creation is unconfirmed. Do not create it again. Check Classroom for the topic, then select Resume settings update."],
  ["common.recovery.TOPIC_NAME","トピック一覧を更新し、対象を選び直してください。新しい名前は100文字以内です。","Reload topics and check your selection. Use up to 100 characters for a new name."],
  ["common.recovery.TRIGGER_CONSENT","旧トリガーの置換が未確認です。対象を確認し、切替を承認してください。","Replacement not confirmed. Review the old triggers and confirm the switch."],
  ["common.recovery.TRIGGER_PARTIAL","以前のトリガーをすべて停止できず、新しい自動実行は開始していません。削除済みの時間帯は元に戻りません。残ったトリガーを確認してから切り替えてください。","Some old triggers could not be removed. The new automation hasn’t started. Deleted schedules can’t be restored. Check the remaining triggers before switching."],
  ["common.recovery.TRIGGER_START","新しい自動実行は無効です。状態を更新し、残存トリガーを確認してください。","New automation is inactive. Refresh and check remaining triggers."],
  ["common.recovery.UPDATE_GATE","更新が途中です。対象のフォーム・列・設定の更新を再開し完了してください。","Pending update. Resume and finish the affected form, columns or settings."],
  ["setting.warning.legacyStop","旧トリガーを一部停止できませんでした。旧処理が動く可能性があります。残った旧トリガーを停止してください。","Some legacy triggers may still run. Check Apps Script and stop the remaining legacy triggers."],
  ["setting.unknownHistory","過去の復旧操作","Previous recovery action"],
  ["setting.placeholderConfig","設定を読み取れません。表示中の仮の値は保存済みの設定ではありません。","Settings unavailable. These placeholders do not show your saved settings."],
  ["setting.runNoPrep","当日の準備が未実行です。","Feedback wasn’t prepared today."],
  ["setting.runNoProgress","進捗がないため停止しました。","Posting stopped because no progress was made."],
  ["setting.runLimit","同日の再開上限です。","The daily limit for resuming posts was reached."],
  ["setting.runTicket","再開予約に失敗しました。","Turret couldn’t schedule the next attempt."],
  ["setting.runChanged","未送信の回答・送信状態または本文が変わったため停止しました。残りの送信行を確認してください。","Posting stopped because a pending response, posting status or message changed. Check the remaining rows in Feedback posts."],
  ["setting.savedReload","自動実行を設定しました。画面を更新できません。「状態を更新」で稼働状況を確認してください。","Automation settings saved, but the screen couldn’t be refreshed. Select Refresh status to check whether automation is running."],
  ["common.recovery.INIT_CHECK","初期化の結果を確認できません。既存タブを残し、見出し・設定・シートの言語を照合してください。","Setup is unconfirmed. Keep the existing tabs and check their headers, saved settings and spreadsheet language."],
  ["common.recovery.PREPARE_CHECK","準備の結果を確認できません。送信前に元の回答と送信シートを照合してください。","Preparation is unconfirmed. Compare the original responses with Feedback posts before posting."],
  ["common.recovery.RETURN_CHECK","送信の結果を確認できません。再送せず、Classroomの投稿・宛先・送信記録を照合してください。","Posting is unconfirmed. Do not resend. Check Classroom posts, recipients and posting records."],
  ["common.recovery.ROSTER_CHECK","名簿の更新結果を確認できません。送信前に対象クラスと名簿を照合してください。","Roster update unconfirmed. Check the selected classes and roster before posting."],
  ["common.recovery.MAP_CHECK","対応表の更新結果を確認できません。送信前に各回答タブとクラスの対応を照合してください。","Response mapping update is unconfirmed. Check the class for each response tab before posting."],
  ["common.recovery.DAILY_CHECK","自動実行の結果を確認できません。再実行せず、処理履歴・投稿・送信先を照合してください。","Turret couldn’t confirm the automation results. Do not run it again. Check the run history, posts and recipients."]
];
const MESSAGE_INDEX_ = new Map(MESSAGE_ROWS_.map(row => [row[0], row]));
const SHEET_SCHEMAS_ = Object.freeze({ja:buildSheetSchema_('ja'),en:buildSheetSchema_('en')});
const STATUS_CODES_=new Map(Object.values(SHEET_SCHEMAS_).flatMap(schema=>
  Object.entries(schema.status).map(([code,value])=>[value,code])));
const SHEET_DEFINITIONS_ = sheetDefinitions_();

function messages_(lang, section, includeCommon=true) {
  const result = Object.create(null);
  for (const [key, ja, en] of MESSAGE_ROWS_) {
    if ((includeCommon && key.startsWith('common.')) || key.startsWith(section + '.')) {
      result[key] = (lang === 'ja' && ja) || en;
    }
  }
  return result;
}

/** プレーンテキストを返す。HTMLや属性に入れる場合は表示側でエスケープする。 */
function text_(lang, key, args = {}) {
  if(['templates.copy.usePlainTextWithoutTabsInsert','templates.copy.aBlankOutputSkipsToThe','sheet.outputNote'].includes(key)){
    args={...args,firstSlot:'{'+text_(lang,'common.firstSlot')+'}',lastSlot:'{'+text_(lang,'common.lastSlot')+'}',totalToken:'{'+text_(lang,'common.totalToken')+'}'};
  }
  const error = MESSAGE_INDEX_.get('common.error');
  const fallback = (lang === 'ja' && error?.[1]) || error?.[2] || 'Unable to display this message.';
  const row = MESSAGE_INDEX_.get(key);
  let message = (lang === 'ja' && row?.[1]) || row?.[2];
  if (!message || !args) return fallback;
  if (typeof message !== 'string') {
    const form = message.by.map(name => args[name] === 1 ? 'one' : 'other').join('_');
    message = message.forms[form];
    if (!message) return fallback;
  }
  let missing = false;
  const value = message.replace(/\{([A-Za-z_]\w*)\}/g, (_, name) => {
    if (!Object.prototype.hasOwnProperty.call(args, name) || args[name] == null) {
      missing = true;
      return '';
    }
    return String(args[name]);
  });
  return missing ? fallback : value;
}
