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
 * - 旧設定シートは明示移行まで読み取り専用とする。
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

/** 旧ブックの識別・照合に使う固定値。表示文の変更やパックの有無で変えない。 */
function buildSheetSchema_(language) {
  const ja=language==='ja';
  const numbered=(n,pattern)=>Array.from({length:n},(_,i)=>pattern.replace('{index}',i+1));
  const names=ja?{
    classes:'クラス一覧',students:STUDENT_SHEET_NAME,mapping:'対応表',templates:'採点テンプレ',
    send:SEND_SHEET_NAME,errors:'エラー',system:'システム管理',evaluation:'評価データ'
  }:{
    classes:'Classes',students:'Students',mapping:'Response mapping',templates:'Grading templates',
    send:'Feedback posts',errors:'Errors',system:'System records',evaluation:'Grade data'
  };
  const source=ja?['元SS_ID','元シート名','元行番号']:['Source spreadsheet ID','Source sheet','Source row'];
  const headers=ja?{
    classes:['クラス名','コースID','同期対象(1)'],
    students:[...STUDENT_SHEET_HEADERS],
    mapping:[...MAPPING_SHEET_HEADERS],
    templates:['テンプレート名',...numbered(5,'枠{index}'),...numbered(3,'出力{index}'),...numbered(3,'出力{index}を表示'),'使用する'],
    send:[...source,'No','メールアドレス','名前','クラス名','コースID','studentId','送信状態'],
    errors:['タイムスタンプ','シート名','行番号','メールアドレス','送信状態','エラー種別','エラーメッセージ'],
    system:['種別','ID','内容(JSON)'],
    evaluation:[...source,'メールアドレス','名前','処理状態']
  }:{
    classes:['Class name','Course ID','Sync (1)'],
    students:['No','Email address','Student number (optional)','Name','Class name','Course ID','studentId','Exclude (1)'],
    mapping:['Source spreadsheet ID','Source spreadsheet','Source sheet','Class name','courseId','Notes'],
    templates:['Template name',...numbered(5,'Slot {index}'),...numbered(3,'Output {index}'),...numbered(3,'Show output {index}'),'Enabled'],
    send:[...source,'No','Email address','Name','Class name','Course ID','studentId','Posting status'],
    errors:['Timestamp','Sheet name','Row number','Email address','Posting status','Error type','Error message'],
    system:['Type','ID','Content (JSON)'],
    evaluation:[...source,'Email address','Name','Processing status']
  };
  const status=ja?{
    empty:'',notPosted:'未',posted:'済',unconfirmed:'送信確認待ち',error:'エラー',
    waiting:'送信待ち',review:'要確認',prepared:'準備〇',failed:'準備×'
  }:{
    empty:'',notPosted:'Not posted',posted:'Posted',unconfirmed:'Posting unconfirmed',error:'Error',
    waiting:'Ready to post',review:'Needs review',prepared:'Prepared',failed:'Preparation failed'
  };
  // 旧版の標準メモと先生の独自メモを区別するため、当時の差し込み表記もそのまま残す。
  const templateNotes=ja?[
    '同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。',
    ...numbered(5,'枠{index}の条件。空欄は条件なし。数値の一致、>、>=、<、<= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。'),
    ...numbered(3,'出力{index}の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{枠1}〜{枠5}、{合計}が使えます。'),
    ...numbered(3,'出力{index}を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。'),
    'この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。'
  ]:[
    'Rows with the same name form one template. Rename or duplicate it in the editor to keep score restrictions.',
    ...numbered(5,'Condition for slot {index}. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.'),
    ...numbered(3,'Text for output {index}. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {slot1} through {slot5} and {sum} to insert scores.'),
    ...numbered(3,'Show output {index} in the list of grading conditions. Leave blank or enter 1 to show it. Enter 0 to hide it. Hidden outputs are still generated and saved.'),
    'Leave blank or enter 1 to use this row. Enter 0 to skip it.'
  ];
  Object.values(headers).forEach(Object.freeze);
  return Object.freeze({language,names:Object.freeze(names),headers:Object.freeze(headers),status:Object.freeze(status),
    templateNotes:Object.freeze(templateNotes),replyBody:ja?'返信本文':'Feedback message',management:ja?SCORING_MANAGEMENT_HEADER:'Turret records'});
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
  definitions.set('フォーム管理',{schema,key:'legacySystem'});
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
  throw Object.assign(new Error(text_(adminLanguage_(),'sheet.conflict',{names:names.join(' / ')})),{sheetConflict:true});
}

/** 読取専用。初期化は書込ロック内でもう一度調べ、別ブックの推定値を持ち込まない。 */
function inspectSheetLanguage_(ss) {
  const property='TURRET_SHEET_LANG_'+ss.getId();
  const props=PropertiesService.getScriptProperties(),saved=props.getProperty(property);
  const initializing=props.getProperty('TURRET_INITIALIZING_'+ss.getId())==='1';
  const sheets=ss.getSheets(),candidates=[],languages=new Set();
  let conflict=saved!==null&&saved!=='ja'&&saved!=='en';
  if(saved)languages.add(saved);
  const kinds=new Set(),forms=[];
  let registered;
  for(const sheet of sheets) {
    const name=sheet.getName(),definition=SHEET_DEFINITIONS_.get(name);
    if(!definition)continue;
    const {schema,key}=definition;
    candidates.push(name);
    // もう一方の言語の予約名は、実フォームとの紐付けがあれば回答タブとして扱う。
    if(sheet.getFormUrl?.()||(registered=registered||registeredResponseIds_(ss)).has(String(sheet.getSheetId?.()))){
      forms.push(schema.language);
      continue;
    }
    // 見出し作成前に中断したタブを、保存済みの同一言語の場合だけ再開する。
    if(!sheet.getLastRow()&&(saved===schema.language||initializing&&schema.language==='en')&&schema.names[key])continue;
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

// 共有する希望言語を返す。パックがない場合も英語に置き換えない。
// 新規配付は availableLanguages_() に含まれる場合だけ許可し、準備済みの文は再生成しない。
function bookContentLanguage_(ss,initial) {
  const props=PropertiesService.getScriptProperties(),id=ss.getId();
  return props.getProperty('TURRET_CONTENT_LANG_'+id) || props.getProperty('TURRET_SHEET_LANG_'+id)
    || initial || sheetLanguage_(ss) || 'en';
}

function distributionLanguage_(ss=getAppSpreadsheet_()) {
  const language=bookContentLanguage_(ss,'en');
  if(!availableLanguages_().includes(language))throw recoveryError_('CONTENT_PACK');
  return language;
}

function saveBookContentLanguage_(ss,language) {
  const props=PropertiesService.getScriptProperties(),key='TURRET_CONTENT_LANG_'+ss.getId();
  if(props.getProperty(key)===language)return;
  props.setProperty(key,language);
  if(props.getProperty(key)!==language)throw recoveryError_('CONFIG_CHECK');
}

// 固定見出しの列番号だけを指定する。取り込み項目や先生の本文列は対象外。
function standardSheetNotes_(language) {
  const templates={1:text_(language,'sheet.templateNote'),13:text_(language,'sheet.enabledNote')};
  for(const [start,count,id] of [[2,5,'sheet.slotNote'],[7,3,'sheet.outputNote'],[10,3,'sheet.visibleNote']]){
    for(let i=0;i<count;i++)templates[start+i]=text_(language,id,{index:i+1});
  }
  return {
    classes:{1:text_(language,'sheet.classesNote'),2:text_(language,'sheet.courseNote'),3:text_(language,'sheet.syncNote')},
    students:{1:text_(language,'sheet.studentsNote'),3:text_(language,'sheet.numberNote'),8:text_(language,'sheet.excludeNote')},
    mapping:{1:text_(language,'sheet.mappingNote'),4:text_(language,'sheet.assignmentNote'),5:text_(language,'sheet.mappedCourseNote'),6:text_(language,'sheet.memoNote')},
    templates,
    send:{1:text_(language,'sheet.postsNote'),10:text_(language,'sheet.statusNote')},
    errors:{1:text_(language,'sheet.errorsNote')},
    system:{1:text_(language,'sheet.systemNote')},
    evaluation:{1:text_(language,'sheet.gradesNote'),6:text_(language,'sheet.processingNote')}
  };
}

// 登録済みの回答IDは呼出元で照合する。書込前に対象の見出しをすべて確認し、変更のある連続範囲だけを書く。
function applySheetNotes_(ss,language,templatesOnly=false) {
  const languages=availableLanguages_();
  if(!languages.includes(language))throw recoveryError_('CONTENT_PACK');
  const standards=languages.map(standardSheetNotes_),target=standards[languages.indexOf(language)];
  const schema=sheetSchema_('en'),sheets=[];
  for(const key of templatesOnly?['templates']:Object.keys(target)){
    const sheet=ss.getSheetByName(schema.names[key]);
    if(!sheet)continue;
    if(!sheetHeaderMatches_(sheet,{schema,key}))sheetLanguageConflict_([sheet.getName()]);
    sheets.push([key,sheet]);
  }
  let updated=0,preserved=0;
  for(const [key,sheet] of sheets){
    const notes=sheet.getRange(1,1,1,schema.headers[key].length).getNotes()[0],changes=[];
    for(const [i,note] of notes.entries()){
      const column=i+1,next=target[key][column];
      if(!next||note===next)continue;
      if(note&&!standards.some(standard=>standard[key][column]===note)&&
         !(key==='templates'&&Object.values(SHEET_SCHEMAS_).some(schema=>schema.templateNotes[i]===note))){
        preserved++;
        continue;
      }
      const last=changes[changes.length-1];
      if(last&&last.start+last.values.length===column)last.values.push(next);
      else changes.push({start:column,values:[next]});
      updated++;
    }
    for(const {start,values} of changes)sheet.getRange(1,start,1,values.length).setNotes([values]);
  }
  return {updated,preserved};
}

// フォームとの接続が外れても、運用先とスクリプトが一致する登録IDは回答として保護する。
function registeredResponseIds_(ss) {
  const records=ss.getSheetByName(sheetSchema_('en').names.system);
  if(typeof getManagedRecords_!=='function'||!records||records.getFormUrl?.()||records.getLastRow()<2)return new Set();
  const managed=getManagedRecords_(ss,{kinds:['form']},sheetSchema_('en'));
  return managedResponseTabs_({operation:ss,managed});
}

/** 既定は全体照合。回答だけを扱う場合は現行の管理名を対象外とし、単独の管理操作ではそのタブだけを照合する。 */
function operationSchema_(ss=getAppSpreadsheet_(),scope) {
  const id=ss.getId?.();
  if(id&&!operationBook_)migrationRevision_(id);
  if(id&&operationBook_?.schemaId===id&&(!operationBook_.schemaScope||operationBook_.schemaScope===scope))return operationBook_.schema;
  const schema=sheetSchema_('en');
  if(scope&&scope!=='answers'&&!Object.prototype.hasOwnProperty.call(schema.names,scope))throw new Error('INVALID_SHEET_SCOPE');
  const saved=id&&PropertiesService.getScriptProperties().getProperty('TURRET_SHEET_LANG_'+id);
  if(saved!=null&&saved!=='en')sheetLanguageConflict_([saved]);
  let registered;
  for(const sheet of ss.getSheets?.()||[]){
    const name=sheet.getName(),definition=SHEET_DEFINITIONS_.get(name);
    if(!definition)continue;
    if(definition.schema===schema){
      if((!scope||definition.key===scope)&&sheet.getFormUrl?.())sheetLanguageConflict_([name]);
    }else if(!sheet.getFormUrl?.()&&!(registered=registered||registeredResponseIds_(ss)).has(String(sheet.getSheetId?.()))){
      sheetLanguageConflict_([name]);
    }
  }
  if(id&&operationBook_)Object.assign(operationBook_,{schemaId:id,schema,schemaScope:scope});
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
    dateHeader:['授業日','Class date','授業の日付を入力してください','授業の日付を入力してください。','Enter the class date']
  };
  const result={},used=new Set();
  for(const [key,binding] of Object.entries(bindings)){
    const specified=String(binding||'').trim(),names=specified?[specified]:aliases[key]||[];
    const matches=[];
    headers.forEach((h,i)=>{if(names.includes(String(h).trim()))matches.push(i);});
    if(!matches.length&&!specified&&optional.includes(key)){result[key]=-1;continue;}
    if(matches.length!==1||used.has(matches[0]))throw new Error(text_(adminLanguage_(),'sheet.bindingConflict',{names:names.join(' / ')||key}));
    result[key]=matches[0];
    used.add(matches[0]);
  }
  return result;
}

// 英語版の固定列名を内部キーに使う。旧見出しの読取は明示した構造の同じ位置に対応させる。
function sheetHeaderMap_(key,headers,schema=sheetSchema_('en')) {
  const map=Object.create(null),keys=sheetSchema_('en').headers[key],fixed=schema.headers[key];
  headers.forEach((value,i)=>{
    const name=String(value).trim(),index=fixed.indexOf(name);
    if(index<0)return;
    const label=keys[index];
    if(label in map)throw new Error(text_(adminLanguage_(),'sheet.bindingConflict',{names:name}));
    map[label]=i;
  });
  return map;
}

// 任意列は先生が付けた原文のまま別に引く。固定列と同じ内部キーでも混同しない。
function deliveryHeaderMap_(kind,headers,schema){
  const map=sheetHeaderMap_(kind,headers,schema);
  map.fields=createHeaderMap_(headers);
  map.schema=schema;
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

function initializeSheetSchema_(ss,state=inspectSheetLanguage_(ss)) {
  if(state.language==='ja')sheetLanguageConflict_(['ja']);
  if(!state.language&&state.sheets.some(sheet=>sheet.getLastRow()>0||sheet.getFormUrl?.()))
    throw new Error('[TURRET:UNKNOWN_BOOK] '+text_(adminLanguage_(),'setting.unknownBook'));
  const schema=sheetSchema_('en');
  if(operationBook_)Object.assign(operationBook_,{schemaId:ss.getId(),schema,schemaScope:undefined});
  const props=PropertiesService.getScriptProperties(),config=getConfig_(ss);
  if(props.getProperty('APP_CONFIG_STORAGE')==='properties-v1'&&props.getProperty('APP_CONFIG_PARSE_ERROR')==='1')
    throw new Error(text_(adminLanguage_(),'sheet.recoverConfig'));
  // 既存の履歴は、任意の取り込み項目も含めて他のタブを作る前に照合する。
  const send=ss.getSheetByName(schema.names.send),headers=getConfiguredSendHeaders_(config,schema);
  if(send?.getLastRow()>1&&(send.getLastColumn()!==headers.length||!hasMatchingHeaders_(send,headers)))
    sheetLanguageConflict_([schema.names.send]);
  return schema;
}

// === 独立した採点画面で使用できる対象 ===
function internalSheetKind_(name,sheet,read,sourceId) {
  if(/^Turret archive \((config|input|display)\)$/.test(name)&&!sheet?.getFormUrl?.())return 'operation';
  if (['_templates', '_rules', '_scoring_decisions', '_scoring_saves'].includes(name)) return 'scoring';
  const definition=SHEET_DEFINITIONS_.get(name);
  if(!definition)return '';
  // 同名・同じシートIDの別ブックと混同しないよう、今回列挙したシート自体をキーにする。
  if(sheet&&read?.sheetKinds?.has(sheet))return read.sheetKinds.get(sheet);
  let kind=definition.key==='templates'?'scoring':'operation';
  // 運用先では現行の管理名を必ず除外する。旧予約名で残るのはフォームまたは登録済み回答だけ。
  if(sourceId&&read?.operation.getId?.()===sourceId)return definition.schema===read.schema?kind:'';
  if(sheet&&sheet.getLastRow()&&!sheetHeaderMatches_(sheet,definition))kind='';
  if(sheet&&read?.sheetKinds)read.sheetKinds.set(sheet,kind);
  return kind;
}
function scoringIsInternalSheet_(name,sheet,read,sourceId) { return !!internalSheetKind_(name,sheet,read,sourceId); }

/** キャッシュはこの実行中だけ使う。次のリクエストでは新しい回答と設定を読み取る。 */
function scoringReadContext_(books,managed,operation=getAppSpreadsheet_(),schema=operationSchema_(operation)) {
  return {operation,schema,app:getConfig_(operation),books:books || new Map(),sheetLists:new Map(),sheetKinds:new Map(),snapshots:new Map(),targets:null,
    managed:managed || (typeof getManagedRecords_==='function' ? getManagedRecords_(operation,null,schema) : [])};
}
// 採点専用。管理タブも更新する名前補完・返却・自動処理には使わない。
function scoringAnswerContext_(forSave=false) {
  const operation=getAppSpreadsheet_(),schema=operationSchema_(operation,'answers');
  const records=forSave&&typeof assertNoManagedFormUpdate_==='function'
    ? assertNoManagedFormUpdate_({kinds:['form','column-plan']},schema) : undefined;
  return scoringReadContext_(null,records,operation,schema);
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
    if(tabs.has(String(sheet.getSheetId())))return true;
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
      if(scoringIsInternalSheet_(name,sheet,read,id))return;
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
  if (!sheet || scoringIsInternalSheet_(sheet.getName(),sheet,read,found.spreadsheetId)) throw recoveryError_('SCORE_TARGET', '採点対象が変更されました。一覧を読み直してください。');
  return {target:found,book:book,sheet:sheet};
}

function scoringGetTargets() { assertWebOperator_(); return getScoringTargets_(null,scoringAnswerContext_()); }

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
// 採点設定だけを保存する場合も、バックアップを作る前に運用先を確認する。
function withScoringConfigLock_(operation) {
  assertWebOperator_();
  return withAppLock_(()=>{operationSchema_();return operation();});
}
function scoringSetConfig(config) {
  return withScoringConfigLock_(function() {
    scoringValidateConfigInput_(config);
    const copy=Object.assign({},config,{sheetName:''});
    return scoringLegacyApiSetConfig_(copy);
  });
}

function scoringGetInitData(params) {
  assertWebOperator_();
  const read=scoringAnswerContext_(),context=resolveScoringTarget_(params && (params.target || params.sheetName),read);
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
    const read=scoringAnswerContext_(true);
    const context=resolveScoringTarget_(payload.target || payload.sheetName,read,{forSave:true}), sheet=context.sheet;
    const config=scoringLegacyApiGetConfig_();
    const templateId=String(config.ruleTemplateId||payload.templateId||'').trim();
    const template=templateId&&scoringReadTemplateTable_(false,read.schema,read.operation).templates.find(t=>t.name===templateId);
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
          if(revision.includes(':')&&!row.configRevision.startsWith(revision.split(':')[0]+':'))throw recoveryError_('MIGRATION_RELOAD');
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

function scoringGetTargetSpreadsheetEditUrl(params) { assertWebOperator_(); return resolveScoringTarget_(params && (params.target || params.sheetName),scoringAnswerContext_()).target.url; }
function scoringGetRulesEditUrl() { assertWebOperator_(); return scoringGetTemplateTable().url; }
function scoringGetRuleTemplates() { assertWebOperator_(); return withAppLock_(scoringTableTemplateList_); }
function scoringGetRules(params) { assertWebOperator_(); return withAppLock_(function(){return scoringTableRules_(params);}); }
function scoringExportConfig() { assertWebOperator_(); return scoringLegacyApiExportConfig_(); }
function scoringExportTemplatePack() { assertWebOperator_(); return withAppLock_(scoringBuildTemplatePack_); }
// 管理画面の一括出力は既にロック済みなので、内部の共通生成処理を使う。
function scoringBuildTemplatePack_() { return {meta:{type:'turret-grading-template-pack',version:2},templates:scoringReadTemplateTable_().templates}; }
function scoringSetSlotLabels(labels) { return withScoringConfigLock_(()=>scoringLegacyApiSetSlotLabels_(labels)); }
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
  return withScoringConfigLock_(function(){
    const copy=JSON.parse(JSON.stringify(payload));
    (copy.config || copy).sheetName='';
    scoringValidateConfigInput_(copy.config || copy);
    return scoringLegacyApiImportConfig_(copy);
  });
}
function scoringRestoreLatestConfigBackup() { return withScoringConfigLock_(scoringLegacyApiRestoreLatestConfigBackup_); }

// ルールは13列の表、入力制限は運用ブックとテンプレート名ごとの内部設定に保存する。
function scoringTemplateHeaders_(schema=sheetSchema_('en')) {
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
  schema=schema||operationSchema_(ss,'templates');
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
  const initializing=!!schema;
  schema=schema||operationSchema_(ss,'templates');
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
    if(!initializing){
      const language=bookContentLanguage_(ss,schema.language);
      if(availableLanguages_().includes(language))applySheetNotes_(ss,language,true);
    }
  }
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
  const name=operationSchema_(ss,'templates').names.templates,snapshot=snapshotSheetContents_(ss,name),sheet=ss.getSheetByName(name);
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
  const rows=[header?.[0]?header.slice(0,13):scoringTemplateHeaders_(operationSchema_(ss,'templates'))];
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
function scoringWriteRevision_(cfg) {return migrationRevision_()+scoringDigest_([cfg.headerRow,cfg.startRow,cfg.scoreCols,cfg.commentCol,(cfg.ruleOutputSlots || []).map(function(s){return s.col;})]);}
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
      throw new Error(text_(adminLanguage_(),'sheet.bindingConflict',{names:label}));
  }
  [cfg.nameHeader,cfg.commentHeader].concat(cfg.displayHeaders || [],cfg.scoreHeaders || [],(cfg.ruleOutputSlots || []).map(function(s){return s.header;})).filter(Boolean).forEach(function(header){
    if(!scoringLegacyResolveColIndexByHeaderLabel_(header,meta.map))throw recoveryError_('SCORE_HEADER', "設定したヘッダがありません。列設定を確認してください。");
  });
  scoringLegacyApplyHeaderResolutionToConfig_(cfg,meta);
  scoringLegacyAssertUniqueScoreCols_(cfg.scoreCols);
  const columns=(cfg.scoreCols || []).concat([cfg.commentCol],(cfg.ruleOutputSlots || []).map(function(s){return s.col;})).filter(Boolean);
  if(!writing)return;
  const bound=scoringResponseColumns_(operationSchema_(undefined,'answers'),headers,app||getConfig_());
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
    const status=resolveColumns_(operationSchema_(undefined,'answers'),headers,{formStatusHeader:binding});
    statusHeader=headers[status.formStatusHeader];
    if(isManagementHeader_(statusHeader))throw new Error(text_(adminLanguage_(),'sheet.bindingConflict',{names:statusHeader}));
  }
  if(!column && create) {
    column=width+1;
    if(sheet.getMaxColumns()<column)sheet.insertColumnsAfter(sheet.getMaxColumns(),column-sheet.getMaxColumns());
    sheet.getRange(1,column).setValue(operationSchema_(undefined,'answers').management);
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
  const index=resolveColumns_(sheetSchema_('en'),headers,{dateHeader:''},['dateHeader']).dateHeader;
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
    studentValues.slice(1).forEach(function(row){const email=String(row[h['Email address']] || '').trim().toLowerCase(),course=String(row[h['Course ID']] || '').trim();if(!email || !course)return;const bucket=coursesByEmail.get(email)||new Set();bucket.add(course);coursesByEmail.set(email,bucket);});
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
  assertWebOperator_();const read=scoringAnswerContext_(),context=resolveScoringTarget_(params && params.target,read),summary=!!(params && params.reviewMode==='summary');
  return scoringReviewForTarget_(scoringBuildReviewIndex_(null,{read:read,summary:summary,focusTarget:context.target}),context.target,summary);
}
function scoringGetComparison(params) {
  assertWebOperator_();const read=scoringAnswerContext_(),context=resolveScoringTarget_(params && params.target,read);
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
    const read=scoringAnswerContext_(),context=resolveScoringTarget_(payload && payload.target,read),index=scoringBuildReviewIndex_(null,{read,summary:true,focusTarget:context.target}),group=index.groups.get(payload.groupId);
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

// 移行中の通常処理を止め、完了後は旧画面の版を失効させる。ロック取得前の結果は使い回さない。
function migrationRevision_(id) {
  if(operationBook_?.migrationRevision!=null&&!id)return operationBook_.migrationRevision;
  const props=PropertiesService.getScriptProperties();
  id=id||SpreadsheetApp.getActiveSpreadsheet()?.getId?.()||props.getProperty('TURRET_WEB_TARGET');
  const raw=id&&props.getProperty('TURRET_MIGRATION_'+id);
  if(!raw)return '';
  const state=JSON.parse(raw);
  if(state.phase!=='complete'||!state.digest)throw recoveryError_('MIGRATION_ACTIVE');
  return state.digest+':';
}

function withAppLock_(operation, waitMilliseconds, onBusy) {
  return withBookLock_(()=>{
    operationBook_.migrationRevision=migrationRevision_();
    return operation();
  },waitMilliseconds,onBusy);
}

/** 更新入口で共通ロックを使用する。対話ダイアログは呼び出し元で解放後に表示する。 */
function withBookLock_(operation, waitMilliseconds, onBusy) {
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
    const locale=Session.getActiveUserLocale?.();
    if(locale)return locale.toLowerCase().split(/[-_]/)[0];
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
  const language=effectiveLanguage_(book?.failureLanguage||savedDisplayLanguage_()||failureLocale_());
  if(book)book.failureLanguage=language;
  const key='common.recovery.'+code;
  const message=language==='ja'&&japanese?japanese:text_(language,key);
  const editUrl=/^https:\/\/docs\.google\.com\/(?:forms|spreadsheets)\/d\/[\w-]+\/edit$/.test(link||'')?link:'';
  const prefix='[TURRET:'+code+'] '+(editUrl?editUrl+'\n':'');
  return Object.assign(new Error(prefix+message),{code,editUrl,turretRecovery:true});
}

function adminLanguage_(language){
  return effectiveLanguage_(language||savedDisplayLanguage_()||'ja');
}
function savedDisplayLanguage_(){
  try{
    const raw=PropertiesService.getUserProperties().getProperty('TURRET_DISPLAY_V1');
    const prefs=displayPreferences_(JSON.parse(raw));
    return prefs?effectiveLanguage_(prefs.language):null;
  }catch(error){return null;}
}

function sheetMenuLanguage_(){
  const saved=savedDisplayLanguage_();
  if(saved)return saved;
  try{return effectiveLanguage_((Session.getActiveUserLocale?.()||'').toLowerCase().split(/[-_]/)[0]);}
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
  const language=sheetMenuLanguage_(),notes={};
  manualOperation_('INIT_CHECK',()=>initializeSheetsUnlocked_(language,undefined,notes));
  safeAlert_(sheetReadyMessage_(language,notes));
}

function sheetReadyMessage_(language,notes) {
  const message=text_(language,'sheet.ready');
  if(notes.missing)return message+' '+text_(language,'setting.contentPackMissing',{language:notes.missing});
  return notes.preserved?message+' '+text_(language,'setting.notesResult',notes):message;
}

function initializeSheetsUnlocked_(displayLanguage,expectedId,notes={}) {
  const ss=getAppSpreadsheet_();
  if(expectedId!==undefined&&ss.getId()!==expectedId)sheetLanguageConflict_([expectedId,ss.getId()]);
  const state=inspectSheetLanguage_(ss),schema=initializeSheetSchema_(ss,state);
  const language=bookContentLanguage_(ss,state.language||effectiveLanguage_(displayLanguage||sheetMenuLanguage_()));
  // 見出し作成前の中断を、先生が用意した同名の空タブと区別する。
  const props=PropertiesService.getScriptProperties(),pending='TURRET_INITIALIZING_'+ss.getId();
  props.setProperty(pending,'1');
  if(props.getProperty(pending)!=='1')throw recoveryError_('CONFIG_CHECK');
  saveBookContentLanguage_(ss,language);
  const {names,headers}=schema;
  ensureSheet_(names.classes,headers.classes,ss);
  ensureSheet_(names.students,headers.students,ss);
  migrateConfigStorageUnlocked_(schema,ss);
  scoringEnsureTemplateTable_(false,schema,ss);
  ensureSheet_(names.mapping,headers.mapping,ss);
  // 初期設定前も固定列で作成できる。既存の送信データは消さない。
  ensureSendSheet_(getConfig_(ss),schema,ss);
  ensureSheet_(names.errors,headers.errors,ss);
  managedSheet_(true,ss,schema);
  scoringMigrateLegacyRecords_(ss);
  if(availableLanguages_().includes(language))Object.assign(notes,applySheetNotes_(ss,language));
  else notes.missing=language;
  props.deleteProperty(pending);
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
  if(migrationRevision_()&&typeof expectedRevision!=='string')throw recoveryError_('MIGRATION_RELOAD');
  const existing = getConfig_();
  // 旧クライアントのリセット確認値では、現在は削除を許可しない。
  return applyConfigDraft_(Object.assign({}, existing, payload),
    typeof expectedRevision === 'string' ? expectedRevision : getConfigRevision_(existing));
}

function getConfigRevision_(config) {
  // 旧設定の移行時に上書きされた値も含め、有効な設定から再現可能で欠落のない識別値を作る。
  return migrationRevision_()+JSON.stringify(normalizeAppConfig_(config));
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
  ['Email address','Course ID'].forEach(function(key){if(h[key]==null)throw recoveryError_('ROSTER_HEADERS', "生徒一覧に必要な列がありません。");});
  return values.slice(1).filter(function(row){return row.some(function(v){return String(v).trim();});}).map(function(row){
    const email=String(row[h['Email address']]||'').trim().toLowerCase(),courseId=String(row[h['Course ID']]||'').trim();
    if(!email || !courseId)throw recoveryError_('ROSTER_KEY', '生徒一覧のメールアドレス・コースIDが空欄です。');
    const key=makeStudentLookupKey_(courseId,email),flag=String(row[h['Exclude (1)']]||'').trim();
    if(seen.has(key))throw recoveryError_('ROSTER_DUP', "同じ生徒・クラスの行が重複しています。出席番号が一致する場合も重複行を整理してください。");
    if(flag && flag!=='1')throw recoveryError_('ROSTER_EXCLUDE');
    seen.add(key);
    return {key:key,email:email,courseId:courseId,name:String(row[h['Name']]||'').trim(),className:String(row[h['Class name']]||'').trim(),
      studentId:String(row[h.studentId]||'').trim(),number:String(row[h['Student number (optional)']]||'').trim(),no:String(row[h.No]||''),excluded:flag==='1',row:row};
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
  if(key==='classes')return rosterCompareText_(a[h['Class name']],b[h['Class name']])||rosterCompareText_(a[h['Course ID']],b[h['Course ID']]);
  const an=String(a[h['Student number (optional)']]||'').trim(),bn=String(b[h['Student number (optional)']]||'').trim();
  return rosterCompareText_(a[h['Class name']],b[h['Class name']])||rosterCompareText_(a[h['Course ID']],b[h['Course ID']])||
    Number(String(a[h['Exclude (1)']]||'').trim()==='1')-Number(String(b[h['Exclude (1)']]||'').trim()==='1')||
    Number(!an)-Number(!bn)||rosterCompareText_(an,bn)||rosterCompareText_(a[h['Name']],b[h['Name']])||
    rosterCompareText_(String(a[h['Email address']]||'').toLowerCase(),String(b[h['Email address']]||'').toLowerCase());
}

/** 手編集したセルの数式・書式を値へ変換せず、行全体をSheetsのsortで移動する。Noは保持する。 */
function sortRosterSheet_(name) {
  const ss=getAppSpreadsheet_(),key=SHEET_DEFINITIONS_.get(name)?.key,schema=operationSchema_(ss,key);
  if(name!==schema.names.classes&&name!==schema.names.students)throw new Error('整列対象が不正です。');
  const sheet=ss.getSheetByName(schema.names[key]);
  if(!sheet)throw name===schema.names.students?recoveryError_('ROSTER_FETCH'):recoveryError_('CLASS_FETCH');
  recoverRosterSortColumn_(sheet);
  if(name===schema.names.students){studentRosterLayout_(sheet);readStudentRosterRecords_(sheet);ensureStudentSheetForSync_();}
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
    const key = makeResponseKey_(row[headerMap['Source spreadsheet ID']], row[headerMap['Source sheet']], row[headerMap['Source row']]);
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
  return sheetSchema_('en').status[code];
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
    const key = makeResponseKey_(row[headers['Source spreadsheet ID']], row[headers['Source sheet']], row[headers['Source row']]);
    if (!key) return;
    // 元回答が重複する送信行からは、回答タブへ状態を転記しない。
    records.set(key, records.has(key) ? null : {
      sendRow:index+2,
      email: String(row[headers['Email address']] || '').trim().toLowerCase(),
      courseId: String(row[headers['Course ID']] || '').trim(),
      formStatus: headers['Posting status'] == null ? 'review' : formStatusForSendStatus_(headers.schema,row[headers['Posting status']])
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
  const kind=internalSheetKind_(name,sheet,read,sourceId);
  if (kind==='scoring'||kind==='operation'&&sheet?.getLastRow()) return true;
  const ss=operation || getAppSpreadsheet_();
  if(typeof ss.getId!=='function'||sourceId!==ss.getId())return false;
  return kind==='operation';
}

function buildDefaultConfig_(schema=sheetSchema_('en')) {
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
  // 旧送信列の別名は、返却本文の自動見出しにだけ引き継ぐ。
  const label = field?.messageLabel?.trim() || field?.sendHeader?.trim() ||
    (field?.sendHeader !== undefined && normalized.evalHeader);
  if (label && label !== normalized.sourceHeader) normalized.messageLabel = label;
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
  if (reply && sendHeaders.has(reply)) throw new Error(text_(adminLanguage_(),'sheet.bindingConflict',{names:reply}));
  if (reply) sendHeaders.add(reply);
  (config.fields || []).forEach(function(field) {
    if (!field || typeof field !== 'object' || Array.isArray(field)) throw recoveryError_('FIELD_REQUIRED', '項目の形式が不正です。');
    ['key', 'sourceHeader', 'evalHeader', 'sendHeader', 'messageLabel', 'type'].forEach(function(key) {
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
    if (sendHeaders.has(sendHeader)) throw new Error(text_(adminLanguage_(),'sheet.bindingConflict',{names:sendHeader}));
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

/** 通常運用は内部設定のみ。旧タブの取り込み・削除は明示移行に限定する。 */
function migrateConfigStorageUnlocked_(schema,ss=getAppSpreadsheet_()) {
  const props=PropertiesService.getScriptProperties();
  const current=props.getProperty('APP_CONFIG_STORAGE')==='properties-v1';
  if(!current&&!schema)inspectSheetLanguage_(ss);
  schema=schema||operationSchema_(ss);
  if(!current){
    const config=getConfig_(ss);
    validateConfigDraft_(config,schema);
    saveConfig_(config);
  }
}

/**
 * Config シートから CONFIG_JSON を読み込む。
 * @returns {Object|null} パース済みオブジェクト、または null
 */
function readConfigSheet_(ss = getAppSpreadsheet_()) {
  const sheet = ss.getSheetByName(CONFIG_SHEET_NAME);
  if (!sheet || sheet.getLastRow() === 0 || sheet.getFormUrl?.() || registeredResponseIds_(ss).has(String(sheet.getSheetId?.()))) return null;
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
  if (!sheet || sheet.getLastRow() < 2 || sheet.getFormUrl?.() || registeredResponseIds_(ss).has(String(sheet.getSheetId?.()))) return {};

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
    catch (error) { /* 旧設定かバックアップの読取を試す。 */ }
  }
  if (json || internal) {
    // 通常操作では旧ブックの解析エラーを記録する前にも移行状態を確認する。
    if (operationBook_) operationSchema_(operation);
    props.setProperty('APP_CONFIG_PARSE_ERROR', '1');
  }
  if (internal) {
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

function getConfiguredEvalHeaders_(config,schema=sheetSchema_('en')) {
  const headers = schema.headers.evaluation.slice();
  config.fields.forEach(function(field) {
    headers.push(getFieldEvalHeader_(field));
  });
  return uniqueHeaders_(headers);
}

function getConfiguredSendHeaders_(config,schema=sheetSchema_('en')) {
  const headers = schema.headers.send.slice();
  config.fields.forEach(function(field) {
    headers.push(String(field.sourceHeader || '').trim());
  });
  headers.push(config.replyBodyHeader);
  const seen=new Set();
  for(const label of headers){
    if(seen.has(label))throw new Error(text_(adminLanguage_(),'sheet.bindingConflict',{names:label}));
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
    // 取り込み項目が増減しても、固定列の説明や独自メモは残す。
    sheet.clearContents();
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
  const headers=sheetSchema_('en').headers.students;
  if(sheet.getLastColumn()===headers.length&&hasMatchingHeaders_(sheet,headers))return 'current';
  throw recoveryError_('ROSTER_HEADERS', '「生徒一覧」の構成が一致しません。既存データを退避してから見出しを確認してください。');
}

function ensureStudentSheetForSync_(ss=getAppSpreadsheet_()) {
  const schema=operationSchema_(ss,'students');
  let sheet = ss.getSheetByName(schema.names.students);
  if (!sheet) {
    sheet = ss.insertSheet(schema.names.students);
  }

  const layout = studentRosterLayout_(sheet);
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

function buildTemplateLabelMap_(config, language) {
  const labels = {
    student_name: text_(language,'sheet.name'),
    class_name: text_(language,'sheet.className'),
    course_id: text_(language,'sheet.courseId'),
    row_no: text_(language,'setting.grades.no')
  };

  (config && config.fields || []).forEach(function(field) {
    if (!field || !field.key) return;
    labels[field.key] = String(field.messageLabel || field.sourceHeader || field.key).trim();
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

function convertFriendlyTemplateToSections_(template, config, language='en') {
  const labels = buildTemplateLabelMap_(config, language);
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
        const content = label ? (label + (language==='ja'?'：{{':': {{') + key + '}}') : ('{{' + key + '}}');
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

function renderTemplateWithSections_(template, context, config, language) {
  let result = normalizeMultiline_(template || '');
  if (result.indexOf('{{') >= 0) {
    result = replaceFriendlyPlaceholdersOnly_(result);
  } else {
    result = convertFriendlyTemplateToSections_(result, config, language);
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
      // 送信行の確定後は、直後の中断から復旧した場合も準備再試行の印だけを外す。
      if(status==='review')lines.push(marker+(typeof retry==='string'?' '+retry:''));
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
    throw recoveryError_('CLASS_SELECT');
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
  if (['Source spreadsheet ID','Source sheet','Class name','courseId','Notes'].some(header=>!(header in headerMap))) {
    if(strict)throw recoveryError_('MAP_HEADERS');
    return map;
  }

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const sourceId = String(row[headerMap['Source spreadsheet ID']] || '').trim();
    const sheetName = String(row[headerMap['Source sheet']] || '').trim();
    if (!sourceId || !sheetName) continue;

    const key = makeMappingLookupKey_(sourceId, sheetName);
    if (strict && map.has(key)) throw recoveryError_('MAP_DUP', "対応表の割り当てが重複しています。対象タブを1行に整理してください。");
    map.set(key, {
      className: String(row[headerMap['Class name']] || '').trim(),
      courseId: String(row[headerMap['courseId']] || '').trim(),
      note: String(row[headerMap['Notes']] || '').trim()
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

function appendRows_(sheet, rows, statusColumn) {
  if (!rows || rows.length === 0) return;
  let startRow = sheet.getLastRow() + 1;
  while(true){
    const max=sheet.getMaxRows(),last=startRow+rows.length-1;
    if(last>max)sheet.insertRowsAfter(max,last-max);
    if(!statusColumn)break;
    // 値を消しても確認メモは残る。別の回答を重ねず、証拠を残したまま下へ追記する。
    const notes=sheet.getRange(startRow,statusColumn,rows.length,1).getNotes?.()||[];
    let skip=0;
    notes.forEach(([note],i)=>{if(returnEvidence_(note))skip=i+1;});
    if(!skip)break;
    startRow+=skip;
  }
  // 回答・氏名・返信本文はデータとして転記し、先頭の「=」を数式にしない。
  sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows.map(function(row) { return row.map(scoringSheetLiteral_); }));
}

function classroomdata() {
  return manualOperation_('CLASS_RESPONSE',classroomdataUnlocked_);
}

function classroomdataUnlocked_() {
  const ss = getAppSpreadsheet_(),schema=operationSchema_(ss,'classes');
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
  const ss = getAppSpreadsheet_(),schema=operationSchema_(ss,'students');
  const classSheet = ss.getSheetByName(schema.names.classes);
  if (!classSheet || classSheet.getLastRow() < 2) return text_(language,'setting.emptyClasses');
  if (!hasMatchingHeaders_(classSheet, schema.headers.classes)) throw recoveryError_('CLASS_HEADERS', 'クラス一覧の構成が一致しません。');
  const selected = classSheet.getRange(2, 1, classSheet.getLastRow() - 1, 3).getValues().filter(function(row) {
    return String(row[1] || '').trim() && String(row[2] || '').trim() === '1';
  });
  if (!selected.length) return text_(language,'setting.noSync');
  const studentSheet = ss.getSheetByName(schema.names.students);
  studentRosterLayout_(studentSheet);
  const stored = new Map();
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
  replaceRosterRows_(schema.names.students, schema.headers.students, rows);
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
  const headers=(values[0]||[]).map(value=>String(value).trim());
  const pending=hasPendingLegacyRows_(values,schema);
  const duplicate=headers.find((header,i)=>headers.indexOf(header)!==i);
  if(pending&&(duplicate!==undefined||headers.includes(''))){
    const error=recoveryError_('LEGACY_EVAL', '旧評価データの列名が重複または空欄です。移行前に列を確認してください。');
    if(duplicate)error.message+=' '+duplicate;
    throw error;
  }
  const headerMap=deliveryHeaderMap_('evaluation',headers,schema);
  if (pending) {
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
    if (!row.some(function(value) { return String(value).trim(); }) || String(row[lh['Processing status']] || '').trim()) return;
    const item = { sourceId: String(row[lh['Source spreadsheet ID']] || '').trim(), sourceSheet: String(row[lh['Source sheet']] || '').trim(),
      sourceRow: Number(row[lh['Source row']] || 0), email: String(row[lh['Email address']] || '').trim(),
      name: String(row[lh['Name']] || '').trim(), legacyRow: index + 2, fields: {} };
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
          if(!['unknown','failed'].includes(sourceStatus)||status==='posted')change(status,sourceStatus==='review'&&status==='waiting');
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

// 送信行を手で削除しても、未解決の試行や別の履歴が残る回答を再準備しない。
function canReplaceGreeting_(record,legacyRow,errors,schema){
  if(record?.firstAttempt!==''||record.legacyRow!==legacyRow)return false;
  if(!errors.length)return true;
  const rejection=record.rejectedAttempt;
  if(!rejection||errors.length!==1)return false;
  const [,,row,,status,type]=errors[0];
  return Number(row)===rejection.row&&type===rejection.type&&
    readStatus_(schema,status,'send')===(type==='RETRYABLE'?'notPosted':'error');
}

function prepareSendDataUnlocked_() {
  const language=distributionLanguage_();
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
  ['Email address', 'Name', 'Class name', 'Course ID', 'studentId'].forEach(function(header) {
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
  const greetings=managed?greetingIndex_(managed):new Map(),preparations=new Map();
  const announcements=new Set((managed||[]).filter(r=>r.kind==='announcement').map(r=>r.sourceKey));
  let sendHistory;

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
    // 送信行がなく、元回答が空欄か準備失敗で、未試行か初回の拒否を確認できた宛名だけを再準備する。
    // 旧記録・確認待ちを保留しても、別の生徒の再試行印や準備には影響させない。
    if(greetings.has(responseKey)||announcements.has(responseKey)){
      const old=greetings.get(responseKey);
      if(!sendHistory){sendHistory=new Map();previousSendErrors_(sendHistory);}
      const errors=sendHistory.get(email.toLowerCase())||[];
      if(announcements.has(responseKey)||!canReplaceGreeting_(old?.record,item.legacyRow,errors,schema)){
        fail('RETURN_MATCH',text_(schema.language,'setting.blocked'),false);continue;
      }
    }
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

    const replyBody = renderTemplateWithSections_(config.messageTemplate, context, config, language);
    if (!replyBody) { fail('CONFIG',text_(schema.language,'sheet.failure.blank'),'body');continue; }

    const sendRow = new Array(sendHeaders.length).fill('');
    sendRow[sendHeaderMap['Source spreadsheet ID']] = srcSsId;
    sendRow[sendHeaderMap['Source sheet']] = srcSheetName;
    sendRow[sendHeaderMap['Source row']] = srcRow;
    sendRow[sendHeaderMap['No']] = rowNo;
    sendRow[sendHeaderMap['Email address']] = email;
    sendRow[sendHeaderMap['Name']] = student.name || sourceName;
    sendRow[sendHeaderMap['Class name']] = student.className;
    sendRow[sendHeaderMap['Course ID']] = student.courseId;
    sendRow[sendHeaderMap['studentId']] = student.studentId;
    sendRow[sendHeaderMap['Posting status']] = '';
    sendRow[sendHeaderMap.fields[config.replyBodyHeader]] = replyBody;

    config.fields.forEach(function(field) {
      const sendHeader = String(field.sourceHeader || '').trim();
      if (sendHeader && sendHeaderMap.fields[sendHeader] != null) {
        sendRow[sendHeaderMap.fields[sendHeader]] = context[field.key];
      }
    });

    sendRows.push(sendRow);
    if(item.legacyRow||greetings.has(responseKey))preparations.set(responseKey,{index:greetings.get(responseKey)?.index,legacyRow:item.legacyRow});
    existingResponses.add(responseKey);
    stateUpdates.push({ legacyRow: item.legacyRow, retry:!!item.retryCell, state: 'prepared', srcState: 'waiting', expectedEmail: email, srcSsId: srcSsId, srcSheetName: srcSheetName, srcRow: srcRow });
  }

  if (sendRows.length) {
    savePreparedGreetings_(sendSheet,sendRows,sendHeaderMap,config,language,managed,preparations);
    SpreadsheetApp.flush();
  }

  stateUpdates.forEach(function(update) {
    if (update.legacyRow) input.legacy.sheet.getRange(update.legacyRow, input.legacy.headerMap['Processing status'] + 1).setValue(writeStatus_(schema,update.state,'evaluation'));
  });
  writePreparationStatuses_(config,formStatusCache,stateUpdates);
}

// 新規の準備とそのプレビューにだけ使う。準備後の宛名は管理記録から読み取る。
function individualGreeting_(language,name){
  return text_(language,'sheet.greeting',{name});
}

// 送信行には本文だけを残す。準備後は宛名も本文も翻訳や差し込みをやり直さない。
function individualPostText_(greeting,body){
  return greeting+'\n\n'+body;
}

function postAnnouncementIndividual_(courseId, studentId, text, budget, canRetry) {
  const data = {
    courseId: String(courseId),
    text,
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
    return language==='ja'?summary:deliverySummary_(budget,language);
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
  if(expected.prepared){
    const {index,record}=expected.prepared;
    const cells=read.operation.getSheetByName(read.schema.names.system).getRange(index,1,1,3).getDisplayValues()[0];
    if(!same(cells,[record.kind,record.id,JSON.stringify(record)]))return changed('GREETING_CHANGED',true);
  }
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
function returnContent_(row,h,config,greeting){
  const values=['Source spreadsheet ID','Source sheet','Source row','Email address','Name','Course ID','studentId'].map(k=>row[h[k]]);
  values.push(row[(h.fields||h)[config.replyBodyHeader]]);
  // 既存の投稿試行メモは従来の形式を保ち、新規の宛名記録だけに確定した宛名を含める。
  if(greeting!==undefined)values.push(greeting);
  return scoringDigest_(values);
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
// 旧版は送信エラーにだけ投稿IDが残る場合がある。送信時は行ごとの最新記録、再準備時は宛先ごとの未解決履歴も照合する。
function previousSendErrors_(history){
  const ss=getAppSpreadsheet_(),schema=operationSchema_(ss),sheet=ss.getSheetByName(schema.names.errors),errors=new Map();
  const last=sheet?.getLastRow();
  if(!last||last<2)return errors;
  const [n,signature]=(PropertiesService.getScriptProperties().getProperty(sendBoundaryKey_(ss))||'').split(':');
  const row=Number(n);
  const start=Number.isSafeInteger(row)&&row>=2&&row<=last&&signature===sendBoundary_(sheet,row)?row+1:2;
  if(start<=last)sheet.getRange(start,1,last-start+1,6).getDisplayValues().forEach(row=>{
    if(![SEND_SHEET_NAME,sheetSchema_('en').names.send].includes(row[1]))return;
    errors.set(Number(row[2]),row);
    if(history&&readStatus_(schema,row[4],'send')!=='posted'){
      const email=row[3].trim().toLowerCase();
      if(!history.has(email))history.set(email,[]);
      history.get(email).push(row);
    }
  });
  return errors;
}
function returnIssues_(sheet,values,managed,config,records,schema=operationSchema_(),prepared){
  const issues=new Map(),posts=new Map(),owners=new Map(),conflicts=new Set();
  if(values.length<2)return issues;
  const h=deliveryHeaderMap_('send',values[0],schema);
  if(h['Posting status']==null)throw recoveryError_('RETURN_HEADER', '送信シートに「送信状態」列が必要です。');
  records=records||indexSendRowsByResponse_(values,h);
  prepared=prepared||preparedPosts_(managed,values,h,config);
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
  const column=h['Posting status'];
  const notes=values.some((row,i)=>i&&readStatus_(schema,row[column],'send')!=='posted') ?
    sheet.getRange(2,column+1,values.length-1,1).getNotes() : [];
  let old;
  for(let i=1;i<values.length;i++){
    const row=values[i],index=i+1,get=k=>String(row[h[k]]||'').trim();
    if(!row.some(v=>String(v).trim()))continue;
    const key=makeResponseKey_(get('Source spreadsheet ID'),get('Source sheet'),get('Source row'));
    const status=readStatus_(schema,row[column],'send'),post=posts.get(key),courseId=get('Course ID'),email=get('Email address');
    let conflict=conflicts.has(key)||!!(post&&String(post.courseId)!==courseId);
    if(!conflict&&status==='posted')continue;
    const postText=prepared.get(index)?.text;
    if(!postText)conflict=true;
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
      if(!conflict&&status!=='unconfirmed'&&!prepared.get(index)?.record.firstAttempt&&!['SEND_RECORD_ERROR','SEND_RESULT_UNKNOWN'].includes(reason))continue;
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
    const revision=scoringDigest_([index,values[0],row,note,id,kind,postText]);
    const sourceSheet=get('Source sheet'),sourceRow=get('Source row');
    issues.set(index,{row:index,key,revision,kind,trial:note,postId:id,reason,courseId,email,studentId:get('studentId'),
      name:get('Name'),className:get('Class name')||get('Source sheet'),sourceSheet,sourceRow,source:sourceSheet+' ／ '+text_('ja','setting.rowSuffix',{row:sourceRow}),
      identity:note?.identity||post?.identity,at:note?.at||'',body,postText:postText||''});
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
  return {overview,issues,countsByCause};
}
function returnDashboard_(config,managed,ss,grids){
  const {overview,issues}=returnSnapshot_(config,managed,ss,grids);
  const items=Array.from(issues.values(),({key,studentId,identity,trial,...item})=>item);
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
    else if(language!=='ja'){
      if(budget.remaining)result.message=deliverySummary_(budget,language);
      else if(request.action==='check')result.message=text_(language,'setting.repairSummary',{fixed:budget.completed||0,review:budget.reviewCount||0});
      else if(request.action==='sent'&&result.status==='success')result.message=text_(language,'setting.marked');
      else result.message=text_(language,result.status==='success'?'setting.postedOne':'setting.checkAgain');
    }
    return result;
  });
}
function notificationLanguage_(){
  return savedDisplayLanguage_()||'en';
}

function notificationTime_(language){
  // メールの基準時刻は実行環境のタイムゾーンに依存させない。
  const time=new Date(Date.now()+9*3600000).toISOString().slice(0,16).replace('T',' ');
  return text_(language,'notification.asOf',{time});
}

function alertReturnOwner_(code){
  try{
    const properties=PropertiesService.getUserProperties(),key='TURRET_RETURN_ALERT_'+code;
    const now=Date.now();
    if(now-Number(properties.getProperty(key)||0)<86400000)return;
    const to=Session.getEffectiveUser().getEmail();
    if(!to)return;
    const language=notificationLanguage_();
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
  if(typeof p.text!=='string')return {status:'pending'};
  if(typeof issue.postText!=='string'||normalizeMultiline_(p.text)!==normalizeMultiline_(issue.postText))return {status:'mismatch'};
  return {status:'matched',post:p};
}

function deliverySummary_(budget,language){
  return text_(language,'setting.deliverySummary',{posted:budget.sentCount||0,errors:budget.errorCount||0,review:budget.reviewCount||0,remaining:budget.remaining||0});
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
  const prepared=preparedPosts_(postRegistry?.records,values,headerMap,config);
  const issues=postRegistry?returnIssues_(sendSheet,values,postRegistry.records,config,records,schema,prepared):new Map();
  const target=single&&issues.get(request.row);
  if(single&&(!target||target.revision!==request.revision||
    !(target.kind==='unknown'||['record','verify'].includes(target.kind)&&request.action==='sent'))){
    throw recoveryError_('RETURN_RESELECT', '確認対象が変更されました。情報を更新してください。');
  }
  if(scheduled&&Array.from(issues.values()).some(x=>x.kind==='conflict')){
    alertReturnOwner_('CONFLICT');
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
    if(single||issue?.kind==='verify'||!issue&&request?.action!=='check'&&['empty','notPosted'].includes(readStatus_(schema,row[headerMap['Posting status']],'send')))todo.add(i);
  });
  const fingerprint=()=>scoringDigest_([...todo].sort((a,b)=>a-b).map(i=>{
    const row=values[i],id=row[headerMap['Source spreadsheet ID']],name=row[headerMap['Source sheet']],n=Number(row[headerMap['Source row']]);
    const review=scoringGuard?.bySource.get(makeResponseKey_(id,name,n));
    const tab=review?formStatusCache.read.snapshots.get(review.target.key):formStatusCache.targets.get(JSON.stringify([id,name,config.formStatusHeader]));
    return [row,prepared.get(i+1)?.text,issues.get(i+1)?.revision,tab?.sheet.getSheetId?.(),tab?.values[n-1]];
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
    const status = readStatus_(schema,row[headerMap['Posting status']],'send');
    if (row.every(function(value) { return String(value == null ? '' : value).trim() === ''; })) continue;
    if(!single&&!['empty','notPosted','unconfirmed'].includes(status)&&issue?.kind!=='verify')continue;

    const srcSsId = String(row[headerMap['Source spreadsheet ID']] || '').trim();
    const srcSheetName = String(row[headerMap['Source sheet']] || '').trim();
    const srcRow = Number(row[headerMap['Source row']] || 0);
    const email = String(row[headerMap['Email address']] || '').trim();
    const name = String(row[headerMap['Name']] || '').trim();
    const courseId = String(row[headerMap['Course ID']] || '').trim();
    const studentId = String(row[headerMap['studentId']] || '').trim();
    const body = String(row[headerMap.fields[config.replyBodyHeader]] || '').trim();
    const responseKey = makeResponseKey_(srcSsId, srcSheetName, srcRow);
    const statusCell = sendSheet.getRange(r + 1, headerMap['Posting status'] + 1);

    if(Date.now()>=budget.deadline)break;
    todo.delete(r);
    const review=scoringGuard && scoringGuard.bySource.get(responseKey);
    const mapping=mappings.get(makeMappingLookupKey_(srcSsId,srcSheetName));
    const expected={cache:formStatusCache,config,sendSheet,headers,row,index:r+1,column:headerMap['Posting status'],
      id:srcSsId,name:srcSheetName,number:srcRow,email,courseId,review,withEvidence:!!postRegistry,
      identity:issue?.identity,trial:issue?.trial||null,prepared:prepared.get(r+1)};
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
        if(scheduled)alertReturnOwner_('MISMATCH');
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
    if (!email) missingFields.push(headers[headerMap['Email address']]);
    if (!name) missingFields.push(headers[headerMap['Name']]);
    if (!courseId) missingFields.push(headers[headerMap['Course ID']]);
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

    if(!expected.prepared){reviewCount++;continue;}
    // 送信行を失っても初回試行や手動で確認した投稿を忘れないよう、回答キーにも残す。
    const prior=expected.prepared.record;
    const saveAttempt=record=>{
      try{
        expected.prepared.record=saveManagedRecord_(record,postRegistry);
        return true;
      }catch(error){return false;}
    };
    const rememberAttempt=attempt=>!postRegistry||prior.firstAttempt||saveAttempt({...prior,firstAttempt:attempt});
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
        if(!matches('send')||!rememberAttempt('sent'))throw recoveryError_('RETURN_REPAIR');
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
      const rows=[labels],column=sheetHeaderMap_('students',labels)['Email address']+1;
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
    if(!rememberAttempt(attempt)){reviewCount++;continue;}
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
      if(postRegistry&&!prior.firstAttempt&&!saveAttempt({...prior})){reviewCount++;continue;}
      if(postRegistry)returnNote_(statusCell,previousTrial,undefined,schema.language);
      statusCell.setValue(row[expected.column]);
      SpreadsheetApp.flush();
      todo.add(r);
      break;
    }
    let announcement;
    try {
      announcement = postAnnouncementIndividual_(courseId,studentId,expected.prepared.text,budget,()=>matches('attempt')&&recipientMatches());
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
        // 明確な拒否でも、以前の試行や結果不明の記録があれば再準備・自動再送を許さない。
        if(postRegistry){
          const first=!single&&!previousTrial&&prior.firstAttempt===''&&!prior.rejectedAttempt;
          if(first&&saveAttempt({...prior,rejectedAttempt:{attempt,row:r+1,type:errType}})){
            returnNote_(statusCell,null);
          }else{
            newStatus=schema.status.unconfirmed;
            // 前回の証拠を保ち、同じ確認画面からの再実行も止める。
            if(previousTrial)returnNote_(statusCell,{...previousTrial,rejectedAttempt:attempt},undefined,schema.language);
          }
        }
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
        budget.rateLimited=newStatus===schema.status.notPosted;
        budget.reason='Classroomの利用制限が続いています。時間をおいて再実行してください。';
        if(budget.rateLimited)todo.add(r);
        else reviewCount++;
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
  const message=reminderMessage_(snapshot,runs,record.activeSchedule.reminderDetails!==false);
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
function reminderMessage_(snapshot,runs,details=true,language=notificationLanguage_()) {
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
        if(['verify','record','unknown'].includes(issue?.kind))return count(issue.kind);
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
      tab.reasons=Array.from(reasons,([code,count])=>({code,action:text_(adminLanguage_(),actionPrefix+code),count}));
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
  const column=deliveryHeaderMap_('send',values[0],operationSchema_())['Posting status']+1;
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

// 英語を基準とし、重複IDを静的に検出できるよう配列で保持する。単複は by の順に判定する。
const MESSAGE_ROWS_ = [
  ["sheet.mappingCreated","Created by Turret"],
  ["sheet.classFallback","Class"],
  ["sheet.pasted","Pasted. Moved down one row."],
  ["setting.configApplied","Settings applied. Reload your settings on each page. Automation was not started."],
  ["setting.templateApplied","Settings applied. Reload your settings on each page."],
  ["setting.responseRepair","Response status restored"],
  ["sheet.clearConfirm","Confirm"],
  ["sheet.clearBlocked","Feedback is unresolved in rows {rows}. In Manage, check the posts and records before clearing."],
  ["sheet.evaluationMissing","Grade data sheet not found."],
  ["sheet.evaluationEmpty","Grade data has no data rows to clear."],
  ["sheet.evaluationCleared","Grade data cleared."],
  ["sheet.evaluationConfirm","Delete all data rows from Grade data? Original responses and Feedback posts are kept. This cannot be undone."],
  ["sheet.sendMissing","Feedback posts sheet not found."],
  ["sheet.sendEmpty","Feedback posts has no data rows to clear."],
  ["sheet.sendCleared","Feedback posts cleared."],
  ["sheet.sendConfirm","Delete all feedback rows, including unposted feedback? Unposted rows are not recreated automatically. Finish posting first. History is kept. Unresolved posts prevent clearing. This cannot be undone."],
  ["sheet.errorsMissing","Errors sheet not found."],
  ["sheet.errorsCleared","Errors sheet deleted."],
  ["sheet.errorsConfirm","Delete the Errors sheet? This does not resolve the underlying issues. This cannot be undone."],
  ["notification.legacy","In Manage, review ungraded responses, waiting posts and items that need attention."],
  ["sheet.failure.empty","No email address. Check the original response or legacy grade."],
  ["sheet.failure.mapping","This email address is in multiple classes. Assign the source sheet to a class in the Response mapping sheet."],
  ["sheet.failure.mismatch","Check the course ID in Response mapping against Students: "],
  ["sheet.failure.missing","Email address not found in Students."],
  ["sheet.failure.excluded","The student is excluded from this class. No other class was used."],
  ["sheet.failure.id","No student ID. Refresh Students."],
  ["sheet.failure.blank","The feedback template produced an empty message."],
  ["sheet.failure.required","Missing values required for posting: "],
  ["sheet.failure.origin","valid source spreadsheet ID, sheet name and row number (2 or higher)"],
  ["sheet.failure.duplicate","Multiple rows refer to the same response. Check the Classroom post and each row."],
  ["sheet.failure.source","Check the posting status of the response and the destination class."],
  ["sheet.failure.roster","The student was removed or excluded, or the student ID changed. Check the recipient."],
  ["sheet.failure.changed","Check for duplicate or changed roster entries."],
  ["sheet.failure.duplicateHeader","Duplicate headers: "],
  ["sheet.failure.missingHeader","Missing headers: "],
  ["sheet.failure.record","Classroom post created. Post ID: {id}. Check whether the posting status was saved."],
  ["sheet.failure.retry","Classroom rate limit reached. Wait before reviewing unposted feedback."],
  ["sheet.failure.denied","Classroom rejected the post. Check permissions and the recipient."],
  ["sheet.failure.unknown","Posting unconfirmed. Check Classroom, then open Manage → Check post."],
  ["sheet.failure.update","Could not update the response status. Check the original response and recipient."],
  ["sheet.failure.response","Update response"],
  ["setting.newReflection","{class_label} Lesson reflection"],
  ["setting.newResponses","Form responses"],
  ["setting.newEmail","Email Address"],
  ["setting.newName","Name"],
  ["setting.newStatus","Posting status"],
  ["notification.alertSubject","[Turret] Check student feedback"],
  ["notification.CONFLICT","Post IDs or records conflict. Turret stopped posting the affected rows. Do not resend."],
  ["notification.MISMATCH","The post ID, publication state, recipient or message did not match. Check the post in Classroom. Do not resend."],
  ["notification.failed","The same automated task failed repeatedly."],
  ["notification.ownerNext","In Manage, review the automation history and feedback records."],
  ["notification.asOf","Checked at {time} JST"],
  ["notification.totals","[Turret] {title}"],
  ["notification.attention","Check Turret"],
  ["notification.fallbackClass","Class"],
  ["notification.separator",", "],
  ["notification.grade","Grade these responses in Grading."],
  ["notification.waitingAuto","Wait for the next scheduled run. No action is needed."],
  ["notification.verifyAuto","Wait for the next automatic check. No action is needed."],
  ["notification.automation","Check Settings → Automation."],
  ["notification.limited","Wait until the rate limit clears."],
  ["notification.previous","Last stopped run. Remaining: {count}. Rate limited: 1. Not attempted: {untouched}."],
  ["notification.conflict","Conflicting feedback records"],
  ["notification.action.conflict","Do not resend. Review feedback records in Manage."],
  ["notification.verify","Post IDs awaiting verification"],
  ["notification.action.verify","In Manage, select Recheck post IDs. This does not resend feedback."],
  ["notification.record","Post records needing correction"],
  ["notification.action.record","Do not resend. Check Classroom, then open Manage → Check post. Choose “Mark as posted” only if the recipient and message match. Otherwise choose “Decide later.”"],
  ["notification.unknown","Posting unconfirmed"],
  ["notification.action.unknown","Check Classroom, then open Manage → Check post. If the post exists, choose “Mark as posted” to update the record without sending. If you’ve confirmed there is no post, choose “Resend this post only.” If unsure, choose “Decide later” and return to Manage → Check post. Turret won’t resend automatically."],
  ["notification.error","Posting errors"],
  ["notification.action.error","Check permissions and recipients. Fix the cause and confirm the post is absent before retrying."],
  ["notification.save","Partially saved grades"],
  ["notification.action.save","In Grading, check scores and comments. Re-enter missing changes if there’s no draft, then select Save all."],
  ["notification.duplicate","Repeat submissions"],
  ["notification.action.duplicate","In Grading, choose one response per class session. Feedback stays on hold until you decide."],
  ["notification.date","Missing class dates"],
  ["notification.action.date","Check class dates in the response sheet. Correct only typos."],
  ["notification.mapping","Missing class mappings"],
  ["notification.action.mapping","Check the class assigned to each response sheet."],
  ["notification.roster","Recipient issues"],
  ["notification.action.roster","Check the roster and class."],
  ["notification.body","Missing feedback"],
  ["notification.action.body","Check the message in Settings."],
  ["notification.header","Missing columns"],
  ["notification.action.header","Check the column headers on the response tab."],
  ["notification.other","Needs review"],
  ["notification.action.other","The cause is unclear. Open Manage to investigate."],
  ["notification.publication","Scheduled materials to check"],
  ["notification.action.publication","Check the connection and next check time under Settings → Post materials."],
  ["notification.orphan","Missing original responses"],
  ["notification.action.orphan","Check feedback records in Manage."],
  ["notification.failures","Automation issues"],
  ["notification.action.failures","In Manage, check the latest runs and why they stopped."],
  ["notification.ungraded",{"by":["count"],"forms":{"one":"{count} ungraded response","other":"{count} ungraded responses"}}],
  ["notification.waiting",{"by":["count"],"forms":{"one":"{count} post waiting","other":"{count} posts waiting"}}],
  ["notification.review",{"by":["count"],"forms":{"one":"{count} item to check","other":"{count} items to check"}}],
  ["notification.sets",{"by":["count"],"forms":{"one":"{count} set of repeat submissions","other":"{count} sets of repeat submissions"}}],
  ["notification.count","{label}: {count}"],
  ["sheet.menu.admin","Settings"],
  ["sheet.menu.grading","Grading"],
  ["sheet.menu.templatesLink","Grading templates"],
  ["sheet.menu.active","Open the Turret menu in the spreadsheet you want to connect."],
  ["sheet.menu.opening","Opening {screen} in a new tab. If it doesn’t open, use the link below."],
  ["sheet.menu.open","Open {screen}"],
  ["sheet.menu.url","Web app URL"],
  ["sheet.menu.copy","Copy URL"],
  ["sheet.menu.copied","Copied"],
  ["sheet.menu.manual","Press Ctrl+C or ⌘C to copy the selected URL."],
  ["sheet.menu.blocked","Use the link below to open {screen}."],
  ["sheet.menu.connected","This spreadsheet is connected. Open the deployed web app once to register its URL here."],
  ["sheet.menu.deploy","In Apps Script, choose Deploy → Manage deployments and open the web app URL. To deploy for the first time, choose New deployment → Web app."],
  ["sheet.menu.access","Execute as: Me / Who has access: Only myself"],
  ["sheet.menu.owner","Open this page with the account that deployed Turret."],
  ["sheet.menu.gradeFailed","Couldn’t check grades"],
  ["sheet.menu.gradeUnknown","Check your settings and permissions in Grade export, then select Refresh."],
  ["sheet.menu.count","Class dates to check: {count}. Review highlighted dates."],
  ["sheet.menu.none","No class dates need review."],
  ["common.menuLanguage","Reopen the spreadsheet to update the menu language."],
  ["sheet.menu.refresh","In Grade export → Check grades, select Refresh before trying again."],
  ["sheet.menu.selectColumns","Set the classes and columns in Grade export first."],
  ["sheet.menu.responses","Open a response sheet included in Grade export."],
  ["sheet.menu.excluded","This sheet isn’t included in Grade export."],
  ["sheet.menu.mappings","Check the response columns and class mappings."],
  ["sheet.menu.repeat","Select a repeat submission. For multiple sessions, assign responses in Check grades."],
  ["sheet.menu.extraRow","Select a response outside the schedule."],
  ["sheet.menu.action","Check the selected action."],
  ["sheet.menu.selectRow","Select one response row."],
  ["sheet.greeting","To {name} (private message)"],
  ["sheet.feedbackTitle","Feedback for {name}"],
  ["scoring.copy.daysLate",{"by":["count"],"forms":{"one":"{count} day late","other":"{count} days late"}}],
  ["scoring.copy.daysEarly",{"by":["count"],"forms":{"one":"{count} day early","other":"{count} days early"}}],
  ["scoring.copy.seconds",{"by":["count"],"forms":{"one":"{count} second.","other":"{count} seconds."}}],
  ["templates.copy.rowsHeadersSkipped",{"by":["count"],"forms":{"one":"{count} row. Header rows skipped: {headers}. Review the data and select Append rows.","other":"{count} rows. Header rows skipped: {headers}. Review the data and select Append rows."}}],
  ["templates.copy.rowsAppendedUnsaved",{"by":["count"],"forms":{"one":"{count} row appended. Unsaved.","other":"{count} rows appended. Unsaved."}}],
  ["setting.export.changesApplied",{"by":["count"],"forms":{"one":"{count} change applied.","other":"{count} changes applied."}}],
  ["setting.export.eventsWillReplaceTheBaseSchedule",{"by":["count"],"forms":{"one":"{count} event will replace the base schedule. Saved corrections and scheduling decisions will remain.","other":"{count} events will replace the base schedule. Saved corrections and scheduling decisions will remain."}}],
  ["scoring.deprecated","Some settings are out of date. Review and save your settings."],
  ["templates.sourceRow","(Row {n})"],
  ["setting.grades.number","Student number"],
  ["setting.grades.name","Name"],
  ["setting.grades.email","Email address"],
  ["setting.grades.no","No"],
  ["sheet.gradeArchive","grades"],
  ["scoring.newerEdits","Newer edits were not included in this save."],
  ["scoring.write","Write failed."],
  ["setting.grades.importName","Imported "],
  ["setting.grades.importAll","Add a new grade export preset and load it as your working draft."],
  ["setting.grades.importLayout","Replace export columns, order and class mappings. Saved corrections stay in place."],
  ["setting.grades.importRules","Merge class dates and corrections. Choose which decisions to keep for conflicts."],
  ["setting.grades.importWarning","No roster, responses or grades are included. Check classes and columns before exporting."],
  ["setting.grades.importDone","Grade export settings loaded. Check mappings in Grade export."],
  ["setting.grades.icsFailure","Check the ICS format and expand recurring classes into individual events."],
  ["setting.grades.saveFailure","Couldn’t save settings. Copy your edits, reload saved settings and check your entries."],
  ["setting.grades.downloadFailure","Couldn’t export. Select Refresh in Check grades and verify your selections and saved grades."],
  ["setting.grades.readFailure","Check classes, column names and access permissions, then reload Grade export."],
  ["setting.grades.studentUnit"," student"],
  ["setting.grades.classUnit","class"],
  ["setting.grades.oneRow","row"],
  ["setting.grades.manyRows","rows"],
  ["scoring.permission","Check your access to the spreadsheet."],
  ["scoring.missingHeader","A selected header is missing. Check column settings."],
  ["scoring.config","Couldn’t read grading settings. Check and restore the settings JSON."],
  ["scoring.roster","No roster. Go to Settings → Classes and students, then select Get or refresh students."],
  ["scoring.rules","Couldn’t open the rules sheet. Check the spreadsheet connection."],
  ["scoring.list","Couldn’t get the list. Select Reload."],
  ["scoring.read","Temporary loading error. Select Load to retry."],
  ["scoring.check","Couldn’t verify the result. Copy your edits, check the connection and sheet, then retry."],
  ["scoring.oneCharacter"," character)"],
  ["common.firstSlot","slot1"],
  ["common.lastSlot","slot5"],
  ["common.totalToken","sum"],
  ["setting.grades.source","Row {row}"],
  ["setting.grades.saveTitle","Review grading"],
  ["setting.grades.noDate","Unknown date"],
  ["setting.grades.classMissing","Class not found • {id}"],
  ["setting.grades.duplicateEmail","Duplicate roster email • {email}"],
  ["setting.grades.absent","Response not in Students. Check the roster for {email}."],
  ["setting.grades.field","Values in “{header}” vary by response. Choose one to export."],
  ["setting.grades.markFailed","Couldn’t update the highlights."],
  ["setting.grades.calendar","Choose the matching ICS event again or select Skip ICS."],
  ["setting.grades.stale","The response changed after the last correction. Review the correction."],
  ["setting.grades.unknown","Class date unknown."],
  ["setting.grades.future","The class date is after the submission date."],
  ["setting.grades.extra","This date is missing from the ICS calendar. Choose how to handle it."],
  ["setting.grades.duplicate","Choose which responses to use and their class sessions."],
  ["setting.grades.multiple","There were multiple sessions that day. Choose the session for this response."],
  ["setting.grades.adoption","Review the previous decision and choose whether to use this response."],
  ["setting.grades.empty","No matching class in Students. Refresh the roster."],
  ["setting.grades.mapping"," — set the class mapping under Settings → Prepare forms."],
  ["setting.grades.roster"," — class missing from Students."],
  ["setting.grades.columns"," — selected columns are missing or have duplicate headers."],
  ["setting.grades.recheck","Language changed. Select Refresh and check the column headers in Export preview."],
  ["templates.requestFailed","Template operation failed. Back up your edits, check the sheet and input restrictions, then retry."],
  ["templates.syntax","Check the number and comparison operator."],
  ["templates.impossible","No allowed score matches."],
  ["templates.noOutput","No output text."],
  ["templates.overlap","Overlapping outputs. The earlier row wins."],
  ["templates.unreachable","Earlier rules always take precedence. This output is never used."],
  ["templates.limit","Only the first 200 overlaps are shown."],
  ["templates.unrestricted","Unrestricted scores allow only a partial check. Gaps and combined overlaps may remain."],
  ["templates.large","Too many combinations to check all gaps and unreachable outputs. Reduce scores or rules."],
  ["templates.gap","Some scores match no rule."],
  ["scoring.scoreColumn","Slot {n}"],
  ["scoring.lockColumn","Lock entry for {column}"],
  ["scoring.syncDraft","Saved to the sheet. Couldn’t update the draft. Keep this window open and check your work."],
  ["scoring.rowNumber","Row {n} "],
  ["scoring.partial","Changes may be partially saved. Select Load and check scores and comments. If there is no draft, re-enter your changes. Select Save all."],
  ["scoring.gradeConflict","Grades changed on the sheet. Your draft is still in this browser. Select Load and compare scores and comments."],
  ["scoring.unverified","Couldn’t verify this response. Copy your draft, then select Load and check the student and response."],
  ["scoring.invalid","Check columns, the template and scores."],
  ["scoring.saveUnknown","Save unconfirmed. Select Load to compare the sheet with your draft."],
  ["scoring.targetWarning","This response sheet doesn’t match the feedback settings. Check it under Settings → Prepare forms before posting."],
  ["scoring.posted","Posted to Classroom"],
  ["scoring.notPosted","Not posted"],
  ["scoring.waiting","Waiting to post"],
  ["scoring.prepared","Prepared"],
  ["scoring.review","Review required"],
  ["scoring.failed","Posting failed"],
  ["scoring.outputNumber","Output {n}"],
  ["scoring.comments","Comments and suggestions"],
  ["scoring.alreadyPosted"," (already posted)"],
  ["scoring.hold","Feedback is on hold until you choose responses again."],
  ["scoring.automatic"," Daily automation posts eligible feedback."],
  ["scoring.manual"," Automation is off. Prepare and post feedback in Manage."],
  ["scoring.checkAutomation"," Check automation in Manage."],
  ["scoring.startLast","Start at last row"],
  ["scoring.lock","Lock entry"],
  ["templates.copy.aIInstructionsCopied","AI instructions copied."],
  ["templates.copy.cSVWithHeadersCopied","CSV with headers copied."],
  ["templates.copy.enterUpTo500Rules","Enter up to 500 rules."],
  ["templates.copy.reviewTheImportBeforeAppending","Review the import before appending."],
  ["templates.copy.previewReady","Preview ready."],
  ["templates.copy.blank","(blank)"],
  ["templates.copy.output","Output "],
  ["templates.copy.noIssuesFound",". No issues found."],
  ["templates.copy.fixErrorsBeforeSavingWarningsDo",". Fix errors before saving. Warnings do not block saving."],
  ["templates.copy.total"," total"],
  ["templates.copy.partialCheck","Partial check"],
  ["templates.copy.checkComplete","Check complete"],
  ["templates.copy.blank2","Blank"],
  ["templates.copy.slot","Slot "],
  ["templates.copy.example"," Example • "],
  ["templates.copy.detail",")"],
  ["templates.copy.sheetRow"," (sheet row "],
  ["templates.copy.checking","Checking…"],
  ["templates.copy.savedToTheSheet","Saved to the sheet."],
  ["templates.copy.saving","Saving…"],
  ["templates.copy.discardUnsavedChangesAndReloadFrom","Discard unsaved changes and reload from the sheet?"],
  ["templates.copy.limitTemplatesTo500Rules","Limit templates to 500 rules."],
  ["templates.copy.deleteThisTemplateTheChangeTakes","Delete this template? The change takes effect when you save to the sheet."],
  ["templates.copy.copy"," copy"],
  ["templates.copy.newTemplate","New template"],
  ["templates.copy.selectAndCopyTheDisplayedText","Select and copy the displayed text."],
  ["templates.copy.couldntCopySelectAndCopyThe","Couldn’t copy. Select and copy the displayed text."],
  ["templates.copy.useTheRubricAboveAndSpecify","Use the rubric above and specify clear ranges for each output. For unrestricted slots, consider boundaries, negative values, decimals and blanks. Respect priority where ranges overlap."],
  ["templates.copy.restrictionsAreAlreadySetInThe","Restrictions are already set in the editor. Keep them out of the eight-column CSV. Unused slots are set in Grading. Full coverage cannot be guaranteed for unrestricted scores."],
  ["templates.copy.specifyForEachSlot","Specify for each slot."],
  ["templates.copy.anyFiniteNumberIncludingZeroNegatives","Any finite number, including zero, negatives and decimals"],
  ["templates.copy.allowedScores","Allowed scores — "],
  ["templates.copy.usePlainTextWithoutTabsInsert","Use plain text without tabs. Insert scores with {firstSlot} through {lastSlot} and {totalToken} for the sum of entered scores. Invalid scores trigger an error and keep existing comments. Unmatched outputs are blank."],
  ["templates.copy.aMissingScoreFailsNumericConditions","A missing score fails numeric conditions but satisfies blank conditions. Do not combine slots with addition or OR. Use separate rows."],
  ["templates.copy.readRowsFromTheTopFor","Read rows from the top. For each output, take the first nonblank matching text. A blank output skips to the next row. Zero is a value. A row with no conditions always matches. Leave unmatched outputs blank. Put any fallback text in a final row without conditions."],
  ["templates.copy.aConditionIsBlankAnyScore","A condition is blank (any score), a number (exact match), >1, >=2, <3 or <=2. Treat =< and => as <= and >=. All conditions on a row must match."],
  ["templates.copy.includeAllEightColumnsInEvery","\nInclude all eight columns in every row, even blank cells. Double-quote cells containing commas, line breaks or quotes. Double any quotes inside a quoted cell."],
  ["templates.copy.tableFormatReturnOnlyEightColumn","Table format\nReturn only eight-column CSV. Omit explanations and code fences. Start with the following headers.\n"],
  ["templates.copy.slotsAndOutputsSlot1Criterion","Slots and outputs\nSlot 1 criterion [   ]\nSlot 2 criterion [   ]\nSlot 3 criterion [   ]\nSlot 4 criterion [   ]\nSlot 5 criterion [   ]\nOutput 1 content [   ]\nOutput 2 content [   ]\nOutput 3 content [   ]\nUnused slots and outputs [   ]\nExceptions for specific combinations [   ]"],
  ["templates.copy.requestFillInTheBlanksAnd","Request\nFill in the blanks and remove unused lines.\nGrading and feedback goal [   ]\nLearners, grade and proficiency [   ]\nAssignment and submissions [   ]\nContext and constraints [   ]\nRubric, score meanings and priorities [   ]\nWho will read the feedback [   ]\nTone, length and sensitivities [   ]"],
  ["templates.copy.createRulesForAGradingTemplate","Create rules for a grading template."],
  ["templates.copy.couldntDecodeTheFileSwitchBetween","Couldn’t decode the file. Switch between UTF-8 and Shift_JIS."],
  ["templates.copy.chooseACSVFileUpTo","Choose a CSV file up to 5 MB."],
  ["templates.copy.enterDataBelowTheHeaders","Enter data below the headers."],
  ["templates.copy.couldntIdentifyTheDelimiterQuoteText","Couldn’t identify the delimiter. Quote text in the CSV."],
  ["templates.copy.spreadsheetTabSeparated","Spreadsheet (tab-separated)"],
  ["templates.copy.missingClosingQuote","Line {line}: missing closing quote."],
  ["templates.copy.unexpectedCharactersAfterAClosingQuote","Line {line}: unexpected characters after a closing quote."],
  ["templates.copy.hasInvalidQuotesQuoteTheWhole","Line {line}: invalid quotes. Quote the whole cell and double any quotes inside it."],
  ["templates.copy.containsHeadersPlaceThemAtThe","Line {line} contains headers. Place them at the top only."],
  ["templates.copy.selectNewToCreateATemplate","Select New to create a template."],
  ["templates.copy.loadedFromTheSheet","Loaded from the sheet."],
  ["templates.copy.delete","Delete"],
  ["templates.copy.rule","Rule "],
  ["templates.copy.down","Down"],
  ["templates.copy.up","Up"],
  ["templates.copy.noOutput","No output"],
  ["templates.copy.noCondition","No condition"],
  ["templates.copy.testScoreForSlot","Test score for slot "],
  ["templates.copy.allowedValues"," allowed values"],
  ["templates.copy.example123","Example 1,2,3"],
  ["templates.copy.fromList","From list"],
  ["templates.copy.anyNumber","Any number"],
  ["templates.copy.allowedScores2"," allowed scores"],
  ["templates.copy.slot2"," Slot "],
  ["templates.copy.removeDuplicateScores","Remove duplicate scores."],
  ["templates.copy.enterFiniteNumbers","Enter finite numbers."],
  ["templates.copy.specify1To20Scores","Specify 1 to 20 scores."],
  ["templates.copy.cellsPastedUnsaved"," cells pasted. Unsaved."],
  ["templates.copy.detail3"," × "],
  ["templates.copy.thePastedCellsExceed8Columns","The pasted cells exceed 8 columns."],
  ["templates.copy.useANumber123","Use a number, >1, >=2, <3 or <=2."],
  ["templates.copy.limitEachOutputTo10000","Limit each output to 10,000 characters."],
  ["templates.copy.copyARectangleWithTheSame","Copy a rectangle with the same number of columns in each row."],
  ["templates.copy.pasteUpTo8Columns","Paste up to 8 columns."],
  ["templates.copy.missingClosingQuoteInPastedText","Missing closing quote in pasted text."],
  ["templates.copy.unexpectedCharactersAfterAClosingQuote2","Unexpected characters after a closing quote."],
  ["templates.copy.pasteUpTo5MB","Paste up to 5 MB."],
  ["templates.copy.selected"," selected)"],
  ["templates.copy.unsavedChanges","Unsaved changes."],
  ["templates.copy.output3","Output 3"],
  ["templates.copy.output2","Output 2"],
  ["templates.copy.output1","Output 1"],
  ["templates.copy.slot5","Slot 5"],
  ["templates.copy.slot4","Slot 4"],
  ["templates.copy.slot3","Slot 3"],
  ["templates.copy.slot22","Slot 2"],
  ["templates.copy.slot1","Slot 1"],
  ["templates.copy.allCurrentEdits","All current edits"],
  ["templates.copy.showBackupJSON","Show backup JSON"],
  ["templates.copy.backUpAllCurrentEdits","Back up all current edits"],
  ["templates.copy.aRowWithNoConditionsAlways","A row with no conditions always matches. Each output uses the first matching nonblank text, or stays blank. When scores are unrestricted, checks can identify issues such as overlaps but cannot guarantee full coverage."],
  ["templates.copy.templateNameSlots15Outputs","Grading templates has 13 columns. They are Template name, Slot 1–5, Output 1–3, Show output 1–3 and Enabled. For flags, 1 or blank means yes and 0 means no. Hidden outputs are still generated and saved. Set score restrictions here. They are included in template JSON, outside the sheet columns."],
  ["templates.copy.13SheetColumns","13 sheet columns"],
  ["templates.copy.copyTheInstructionsCompleteTheBlanks","Copy the instructions, complete the blanks under Request and Slots and outputs, then send the prompt to your AI tool."],
  ["templates.copy.instructionsForAI","Instructions for AI"],
  ["templates.copy.copyInstructions","Copy instructions"],
  ["templates.copy.try","Try"],
  ["templates.copy.previewTheCurrentTemplateWithSample","Preview the current template with sample scores. This does not save to the sheet or post to students."],
  ["templates.copy.tryScores","Try scores"],
  ["templates.copy.aboutTestingOutput","About testing output"],
  ["templates.copy.tryScores2","Try scores"],
  ["templates.copy.appendRows","Append rows"],
  ["templates.copy.reviewImport","Review import"],
  ["templates.copy.cSVWithSlots15And","CSV with slots 1–5 and outputs 1–3"],
  ["templates.copy.shiftJISExcel","Shift_JIS (Excel)"],
  ["templates.copy.encoding","Encoding"],
  ["templates.copy.cSVFile","CSV file"],
  ["templates.copy.pasteEightColumnsBelowTheHeader","Paste eight columns below the header guide. You can also replace it with a CSV including headers or paste from a spreadsheet. Headers are skipped. Review, append and save to the sheet."],
  ["templates.copy.importCSV","Import CSV"],
  ["templates.copy.aboutCSVImport","About CSV import"],
  ["templates.copy.pasteOrLoadCSV","Paste or load CSV"],
  ["templates.copy.checkRules","Check rules"],
  ["templates.copy.importCSV2","Import CSV"],
  ["templates.copy.copyTable","Copy table"],
  ["templates.copy.addRow","Add row"],
  ["templates.copy.rowActions","Row actions"],
  ["templates.copy.onlyCheckedRulesAreEvaluated","Only checked rules are evaluated."],
  ["templates.copy.enableRules","Enable rules"],
  ["templates.copy.aboutEnablingRules","About enabling rules"],
  ["templates.copy.use","Use"],
  ["templates.copy.show3","Show 3"],
  ["templates.copy.show2","Show 2"],
  ["templates.copy.chooseWhichConditionsAppearInGrading","Choose which conditions appear in Grading. Hidden outputs are still generated and saved."],
  ["templates.copy.showInRules","Show in rules"],
  ["templates.copy.aboutShowingOutputs","About showing outputs"],
  ["templates.copy.show1","Show 1"],
  ["templates.copy.aBlankOutputSkipsToThe","A blank output skips to the next matching row. If nothing matches, the output stays blank. Insert scores using {firstSlot} through {lastSlot} and {totalToken}."],
  ["templates.copy.outputText","Output text"],
  ["templates.copy.aboutOutputText","About output text"],
  ["templates.copy.enterANumber123","Enter a number, >1, >=2, <3 or <=2. Blank means no condition. All conditions in a row must match. A missing score differs from zero."],
  ["templates.copy.slotConditions","Slot conditions"],
  ["templates.copy.aboutConditions","About conditions"],
  ["templates.copy.forEachOutputUseTheFirst","For each output, use the first matching nonblank text from the top. Move rows up or down to change priority."],
  ["templates.copy.rulePriority","Rule priority"],
  ["templates.copy.aboutRulePriority","About rule priority"],
  ["templates.copy.order","Order"],
  ["templates.copy.gradingConditionsAndOutputs","Grading conditions and outputs"],
  ["templates.copy.useArrowsOrTabToMove","Use arrows or Tab to move. Type to replace a cell. Enter, F2 or double-click to edit, including line breaks. Esc cancels. Tab commits and moves. Shift + arrows selects a range to copy, paste or clear with Delete. Ctrl/⌘ + Z undoes, Ctrl/⌘ + Shift + Z redoes."],
  ["templates.copy.editTheTable","Edit the table"],
  ["templates.copy.aboutEditingTheTable","About editing the table"],
  ["templates.copy.clearSelection","Clear selection"],
  ["templates.copy.redo","Redo"],
  ["templates.copy.undo","Undo"],
  ["templates.copy.byDefaultAnyNumberIsAllowed","By default, any number is allowed, including zero, negative numbers and decimals. Choose From list to restrict scores, for example to 1,2,3. Set unused slots in Grading. These restrictions are included in template JSON."],
  ["templates.copy.allowedScores3","Allowed scores"],
  ["templates.copy.aboutAllowedScores","About allowed scores"],
  ["templates.copy.name","Name"],
  ["templates.copy.createOrDuplicateATemplateEdit","Create or duplicate a template, edit it and select Save to sheet. Switching templates keeps edits. Reloading discards unsaved changes."],
  ["templates.copy.editTemplates","Edit templates"],
  ["templates.copy.aboutEditingTemplates","About editing templates"],
  ["templates.copy.instructionsAndAIPrompt","Instructions and AI prompt"],
  ["scoring.copy.missingFromThisSheet"," (missing from this sheet)"],
  ["scoring.copy.turnOffRepeatChecks","Turn off repeat checks"],
  ["scoring.copy.detectTheTemplatesClassDateColumn","Detect the template’s class date column"],
  ["scoring.copy.decisionSavedThisDidNotPost","Decision saved. This did not post feedback."],
  ["scoring.copy.savingDecision","Saving decision…"],
  ["scoring.copy.chooseWhichResponsesToUse","Choose which responses to use."],
  ["scoring.copy.alreadyPosted"," (already posted)"],
  ["scoring.copy.thisResponseChangedReloadGrading","This response changed. Reload Grading."],
  ["scoring.copy.loadingResponses","Loading responses…"],
  ["scoring.copy.feedback"," · Feedback • "],
  ["scoring.copy.classDate"," / Class date • "],
  ["scoring.copy.notRecorded","Not recorded"],
  ["scoring.copy.submitted","Submitted"],
  ["scoring.copy.submissions"," submissions"],
  ["scoring.copy.compare","Compare "],
  ["scoring.copy.partiallySavedCheckScoresAndComments","Partially saved. Check scores and comments. If there is no draft, re-enter changes. Select Save all."],
  ["scoring.copy.postingStatus","Posting status • "],
  ["scoring.copy.onTime","Same day"],
  ["scoring.copy.submitted2"," / Submitted • "],
  ["scoring.copy.unknown","Unknown"],
  ["scoring.copy.classDate2","Class date • "],
  ["scoring.copy.over99Days","Over 99 days"],
  ["scoring.copy.beforeClass","Before class"],
  ["scoring.copy.unknownSubmissionDate","Unknown submission date"],
  ["scoring.copy.unknownDate","Unknown date"],
  ["scoring.copy.partiallySavedCheckScoresAndComments2","Partially saved. Check scores and comments. Re-enter any missing changes and select Save all. / "],
  ["scoring.copy.checkClassMappingFeedbackOnHold","Check class mapping. Feedback on hold."],
  ["scoring.copy.checkTheClassDateFeedbackOn","Check the class date. Feedback on hold."],
  ["scoring.copy.repeatSubmissionsExcludedFromFeedback","Repeat submissions. Excluded from feedback"],
  ["scoring.copy.repeatSubmissionsSelected","Repeat submissions. Selected"],
  ["scoring.copy.repeatSubmissionsFeedbackOnHoldUntil","Repeat submissions. Feedback on hold until you choose."],
  ["scoring.copy.noRepeatsForThisDate","No repeats for this date"],
  ["scoring.copy.noClassDateColumnRepeatCheck","No class date column. Repeat check off."],
  ["scoring.copy.repeatCheckUnavailable","Repeat check unavailable"],
  ["scoring.copy.couldntLoadTheSheetList","Couldn’t load the sheet list. "],
  ["scoring.copy.starting","Starting…"],
  ["scoring.copy.noResponseSheetsFound","No response sheets found."],
  ["scoring.copy.couldntLoadSettings","Couldn’t load settings. "],
  ["scoring.copy.connectTheTurretSpreadsheetInManage","To connect, open your Turret spreadsheet and select Turret → Open settings."],
  ["scoring.copy.starting2","Starting…"],
  ["scoring.copy.couldntRestore","Couldn’t restore. "],
  ["scoring.copy.restored","Restored"],
  ["scoring.copy.restoring","Restoring…"],
  ["scoring.copy.restoreTheMostRecentSettingsBackup","Restore the most recent settings backup?"],
  ["scoring.copy.couldntReadTheFile","Couldn’t read the file."],
  ["scoring.copy.importComplete","Import complete"],
  ["scoring.copy.importing","Importing…"],
  ["scoring.copy.couldntKeepUnsavedGradesSaveGrades","Couldn’t keep unsaved grades. Save grades first."],
  ["scoring.copy.importCanceled","Import canceled."],
  ["scoring.copy.applyTheseSettings","\n\nApply these settings?"],
  ["scoring.copy.checkTheFollowing","\n\nCheck the following\n"],
  ["scoring.copy.checkingSettings","Checking settings…"],
  ["scoring.copy.chooseAJSONFileUpTo","Choose a JSON file up to 1 MiB."],
  ["scoring.copy.couldntImport","Couldn’t import. "],
  ["scoring.copy.couldntPrepareTheRulesSheet","Couldn’t prepare the rules sheet. "],
  ["scoring.copy.templateHeadersAreReady","Template headers are ready."],
  ["scoring.copy.preparingTheTemplateSheet","Preparing the template sheet…"],
  ["scoring.copy.couldntExportTheTemplatePack","Couldn’t export the template pack. "],
  ["scoring.copy.exportingTemplatePack","Exporting template pack…"],
  ["scoring.copy.jSONExportedUseTheLinkIf","JSON exported. Use the link if the download didn’t start. "],
  ["scoring.copy.couldntExport","Couldn’t export. "],
  ["scoring.copy.exporting","Exporting…"],
  ["scoring.copy.loadSettingsFirst","Load settings first."],
  ["scoring.copy.couldntSave","Couldn’t save. "],
  ["scoring.copy.saved","Saved"],
  ["scoring.copy.headerRowSavedCheckColumnsAfter","Header row saved. Check columns after loading."],
  ["scoring.copy.saving","Saving…"],
  ["scoring.copy.someEnabledCommentsHaveNoColumn","Some enabled comments have no column. Only assigned columns will be used."],
  ["scoring.copy.couldntSaveDuplicateScoreColumns","Couldn’t save. Duplicate score columns — "],
  ["scoring.copy.duplicateScoreColumns","Duplicate score columns — "],
  ["scoring.copy.selectAnotherColumn","”. Select another column."],
  ["scoring.copy.missingColumn","Missing column “"],
  ["scoring.copy.missing"," (missing)"],
  ["scoring.copy.loadAResponseSheetToChange","Load a response sheet to change the columns."],
  ["scoring.copy.correctTheHeaderRowOrChoose","Correct the header row or choose columns from the current headers."],
  ["scoring.copy.noData","No data"],
  ["scoring.copy.loading","Loading…"],
  ["scoring.copy.couldntLoad","Couldn’t load. "],
  ["scoring.copy.couldntSetUpAutomaticNames","Couldn’t set up automatic names. "],
  ["scoring.copy.student","Student —"],
  ["scoring.copy.student2","Student "],
  ["scoring.copy.displaySettingsChangedSelectLoadTo",". Column settings changed. Select Load to reload."],
  ["scoring.copy.total"," total"],
  ["scoring.copy.automaticNamesSetUpUnmatched","Automatic names set up. Unmatched — "],
  ["scoring.copy.settingUpAutomaticNames","Setting up automatic names…"],
  ["scoring.copy.characters"," characters)"],
  ["scoring.copy.connectionFailed","Connection failed"],
  ["scoring.copy.couldntVerifyTheSave","Couldn’t verify the save."],
  ["scoring.copy.anotherOperationIsInProgressTry","Another operation is in progress. Try Save all again."],
  ["scoring.copy.busyRetryingIn","Busy. Retrying in "],
  ["scoring.copy.couldntUpdateTheDisplaySelectLoad"," Couldn’t update the display. Select Load to refresh."],
  ["scoring.copy.total2"," total)"],
  ["scoring.copy.savedToSheet","Saved to sheet ("],
  ["scoring.copy.draftsForFailedRowsAreIntact",". Drafts for failed rows are intact."],
  ["scoring.copy.saved2",". Saved — "],
  ["scoring.copy.failed","Failed — "],
  ["scoring.copy.savingToTheSheet","Saving to the sheet…"],
  ["scoring.copy.savedToTheSheet","Saved to the sheet"],
  ["scoring.copy.couldntLoadDrafts","Couldn’t load drafts."],
  ["scoring.copy.draftSavedInThisBrowserNot","Draft saved in this browser. Not yet saved to the sheet."],
  ["scoring.copy.yourDraftIsIntact"," Your draft is intact."],
  ["scoring.copy.waitForRulesBeforeSavingSelect","Wait for rules before saving. Select Recalculate to retry or enter comments manually."],
  ["scoring.copy.couldntReadDraftsKeepThisWindow","Couldn’t read drafts. Keep this window open and check browser storage."],
  ["scoring.copy.couldntSaveInThisBrowserKeep","Couldn’t save in this browser. Keep this window open and retry."],
  ["scoring.copy.anotherWindowChangedThisDraftCopy","Another window changed this draft. Copy your input before reloading."],
  ["scoring.copy.couldntReadDrafts","Couldn’t read drafts"],
  ["scoring.copy.chooseAResponseSheet","Choose a response sheet."],
  ["scoring.copy.thisBrowserHasADraftCompare","This browser has a draft. Compare the response with your input."],
  ["scoring.copy.draft"," Draft — "],
  ["scoring.copy.compareTheResponseAndTheDraft","Compare the response and the draft. Grades when loaded — "],
  ["scoring.copy.yourCommentsAreIntact"," Your comments are intact."],
  ["scoring.copy.waitingForRulesYourInputIs","Waiting for rules. Your input is intact."],
  ["scoring.copy.waitingForRulesYourCommentsAre","Waiting for rules. Your comments are intact. Select Recalculate if loading fails."],
  ["scoring.copy.reloadTheTemplateConditions","Reload the template conditions."],
  ["scoring.copy.requiresAScoreAllowedByThe"," requires a score allowed by the template."],
  ["scoring.copy.slot","Slot "],
  ["scoring.copy.requiresANumber"," requires a number."],
  ["scoring.copy.unused","Unused"],
  ["scoring.copy.couldntLoadRulesSelectRecalculateTo","Couldn’t load rules. Select Recalculate to retry. Your input is intact."],
  ["scoring.copy.loadFailed","Load failed"],
  ["scoring.copy.noRules","No rules"],
  ["scoring.copy.noVisibleRules","No visible rules"],
  ["scoring.copy.rulesUnavailableOrNotSet","Rules unavailable or not set"],
  ["scoring.copy.loadingRules","Loading rules…"],
  ["scoring.copy.noCondition","No condition"],
  ["scoring.copy.currentRules","Current rules ("],
  ["scoring.copy.currentRulesNone","Current rules (none)"],
  ["scoring.copy.theTemplateWasDeletedOrDisabled","The template was deleted or disabled. Your comments are intact. Choose another template in Settings."],
  ["scoring.copy.none","None"],
  ["scoring.copy.couldntLoad2","Couldn’t load. "],
  ["scoring.copy.error","Error"],
  ["scoring.copy.unsavedChanges","Unsaved changes"],
  ["scoring.copy.requiresAScoreFromTheList"," requires a score from the list."],
  ["scoring.copy.couldntGetTheLink","Couldn’t get the link. "],
  ["scoring.copy.couldntGetTheLink2","Couldn’t get the link."],
  ["scoring.copy.gettingLink","Getting link…"],
  ["scoring.copy.couldntSaveTheStartOption","Couldn’t save the start option."],
  ["scoring.copy.couldntSaveLocks","Couldn’t save locks."],
  ["scoring.copy.couldntSaveTheStartRow","Couldn’t save the start row."],
  ["scoring.copy.saveDraftsOnOtherSheetsBefore","Save drafts on other sheets before changing the start row."],
  ["scoring.copy.saveUsingTheCurrentSettingsBefore",". Save using the current settings before switching? Cancel to stay here."],
  ["scoring.copy.draftsPending","Drafts pending — "],
  ["scoring.copy.couldntReadDraftsChangesAreOn","Couldn’t read drafts. Changes are on hold."],
  ["scoring.copy.waitForTheCurrentOperationTo","Wait for the current operation to finish, then try again."],
  ["scoring.copy.unsavedDraftsRemainSelectTheSheet","Unsaved drafts remain. Select the sheet again."],
  ["scoring.copy.turretGrading","Turret Grading"],
  ["scoring.displayHint","Changes apply immediately to Manage, Grading and Templates."],
  ["scoring.copy.couldntSaveTheLabel","Couldn’t save the label. "],
  ["scoring.copy.discardThisDraftFirstCopyAny","Discard the draft for row {row}? First copy any changes you need and check the response and grades on the sheet."],
  ["scoring.copy.status","Status • "],
  ["scoring.copy.putDecisionOnHold","Put decision on hold"],
  ["scoring.copy.useSelectedResponses","Use selected responses"],
  ["scoring.copy.chooseOneResponsePerClassSession","Choose one response per class session that day"],
  ["scoring.copy.gradeTheOtherResponse","Grade the other response"],
  ["scoring.copy.responseOnTheRight","Response on the right"],
  ["scoring.copy.theseResponsesAndGradesAreSaved","These responses and grades are saved on the sheet. Existing posts remain. Selecting another response allows an additional post."],
  ["scoring.copy.compareResponsesForTheSameClass","Compare responses for the same class date"],
  ["scoring.copy.importTemplatePack","Import template pack"],
  ["scoring.copy.exportTemplatePack","Export template pack"],
  ["scoring.copy.exportOrImportTemplatePacks","Export or import template packs"],
  ["scoring.copy.restorePreImportSettings","Restore pre-import settings"],
  ["scoring.copy.import","Import"],
  ["scoring.copy.export","Export"],
  ["scoring.copy.exportSavedSettingsToJSONSave","Export saved settings to JSON. Save your edits first. Templates are exported separately in template packs."],
  ["scoring.copy.exportOrImportGradingSettings","Export or import grading settings"],
  ["scoring.copy.saveSettings","Save settings"],
  ["scoring.copy.openRulesSpreadsheet","Open rules spreadsheet"],
  ["scoring.copy.prepareTemplateSheet","Prepare template sheet"],
  ["scoring.copy.editRules","Edit rules"],
  ["scoring.copy.reload","Reload"],
  ["scoring.copy.reloadTemplates","Reload templates"],
  ["scoring.copy.chooseATemplateForAutomaticComments","Choose a template for automatic comments"],
  ["scoring.copy.selectASavedTemplateToGenerate","Select a saved template to generate comments from scores, then save the settings."],
  ["scoring.copy.gradingTemplate","Grading template"],
  ["scoring.copy.aboutGradingTemplates","About grading templates"],
  ["scoring.copy.turretWarnsYouWhenSavingIf","Turret warns you when saving if a destination column is missing. Other columns still work."],
  ["scoring.copy.onlyCheckedCommentsAppearAndCan","Only checked comments appear and can be edited in Grading."],
  ["scoring.copy.allowEditing","Allow editing"],
  ["scoring.copy.aboutOutputColumns","About output columns"],
  ["scoring.copy.slot3","Slot 3"],
  ["scoring.copy.slot2","Slot 2"],
  ["scoring.copy.slot1","Slot 1"],
  ["scoring.copy.onlyAssignedSlotsAreUsedLeave","Only assigned slots are used. Leave unused slots blank."],
  ["scoring.copy.chooseDestinationHeadersForOutputs1","Choose destination headers for outputs 1–3. Turret follows them if columns move."],
  ["scoring.copy.commentColumnsUpTo3","Comment columns (up to 3)"],
  ["scoring.copy.aboutCommentColumns","About comment columns"],
  ["scoring.copy.commentColumns","Comment columns"],
  ["scoring.copy.useADifferentColumnForEach","Use a different column for each score."],
  ["scoring.copy.chooseAHeaderForEachSlot","Choose a header for each slot. Turret follows it if the column moves. Leave unused slots blank."],
  ["scoring.copy.scoreColumns","Score columns"],
  ["scoring.copy.aboutScoreColumns","About score columns"],
  ["scoring.copy.scoreColumns2","Score columns"],
  ["scoring.copy.leaveUnusedSlotsBlank","Leave unused slots blank."],
  ["scoring.copy.chooseTheHeadersToShowIn","Choose the headers to show in Grading. Turret follows them if columns move."],
  ["scoring.copy.displayedColumns","Displayed columns"],
  ["scoring.copy.aboutDisplayedColumns","About displayed columns"],
  ["scoring.copy.columnsToDisplay","Columns to display"],
  ["scoring.copy.leaveBlankToHideNames","Leave blank to hide names."],
  ["scoring.copy.chooseAHeaderTurretFollowsIt","Choose a header. Turret follows it if the column moves."],
  ["scoring.copy.studentNameColumn","Student name column"],
  ["scoring.copy.aboutStudentNames","About student names"],
  ["scoring.copy.thisIsIndependentOfTheFirst","(separate from the first row to grade)."],
  ["scoring.copy.row1","row 1"],
  ["scoring.copy.ifBlankTurretUses","If blank, Turret uses"],
  ["scoring.copy.example","Example"],
  ["scoring.copy.thisRowSuppliesTheColumnNames","This row supplies the column names shown above the responses."],
  ["scoring.copy.headerRow","Header row"],
  ["scoring.copy.aboutTheHeaderRow","About the header row"],
  ["scoring.copy.compareResponsesFromTheSameStudent","Compare responses from the same student, class and date. Feedback stays on hold for unknown dates or unresolved repeats. Choose which responses to use in the comparison."],
  ["scoring.copy.repeatSubmissions","Repeat submissions"],
  ["scoring.copy.aboutRepeatSubmissions","About repeat submissions"],
  ["scoring.copy.classDateColumnForRepeatSubmissions","Class date column for repeat submissions"],
  ["scoring.copy.screenTitleThisBrowserOnly","Screen title (this browser only)"],
  ["scoring.copy.chooseGradingColumnsAndCommentRules","Choose grading columns and comment rules."],
  ["scoring.copy.closeSettings","Close settings"],
  ["scoring.copy.responseSheetsComeFromManageDisplay","Add response sheets under Settings → Prepare forms. The display and input columns you choose here apply to all classes. Choose what students receive under Settings → Set up columns and Settings → Message."],
  ["scoring.copy.gradingSettings","Grading settings"],
  ["scoring.copy.aboutGradingSettings","About grading settings"],
  ["scoring.copy.turretKeepsDraftsInThisBrowser","Turret keeps drafts in this browser and saves to the sheet after about 60 seconds without edits. Save all writes to the sheet. Posting to Classroom is separate. A blank score keeps the saved value. Clearing a comment deletes it. Use Lock entry to prevent edits."],
  ["scoring.copy.savingGrades","Saving grades"],
  ["scoring.copy.aboutSavingGrades","About saving grades"],
  ["scoring.copy.discardThisRowsDraftAndReload","Discard this row’s draft and reload"],
  ["scoring.copy.recalculateThisComment","Recalculate this comment"],
  ["scoring.copy.recalculateToGenerateAnEditableComment","Recalculate to generate an editable comment"],
  ["scoring.copy.commentsAndSuggestions","Comments and suggestions"],
  ["scoring.copy.commentsAndSuggestionsUpTo3","Comments and suggestions (up to 3)"],
  ["scoring.copy.currentRules2","Current rules"],
  ["scoring.copy.lockTheScoreAbove","Lock the score field above"],
  ["scoring.copy.lockScoreEntry","Lock score entry for five slots"],
  ["scoring.copy.aBlankScoreKeepsTheValue","A blank score keeps the value on the sheet"],
  ["scoring.copy.slot5Label","Slot 5 label"],
  ["scoring.copy.slot5","Slot 5"],
  ["scoring.copy.slot4Label","Slot 4 label"],
  ["scoring.copy.slot4","Slot 4"],
  ["scoring.copy.slot3Label","Slot 3 label"],
  ["scoring.copy.slot32","Slot 3"],
  ["scoring.copy.slot2Label","Slot 2 label"],
  ["scoring.copy.slot22","Slot 2"],
  ["scoring.copy.slot1Label","Slot 1 label"],
  ["scoring.copy.slot12","Slot 1"],
  ["scoring.copy.criteriaAndScores","Criteria and scores"],
  ["scoring.copy.gradingArea","Grading area"],
  ["scoring.copy.responsesScrollable","Responses (scrollable)"],
  ["scoring.copy.openSettings","Open settings"],
  ["scoring.copy.loadTheSelectedSheetAndStart","Load the selected sheet and start row"],
  ["scoring.copy.chooseARegisteredResponseSheetEnter","Choose a registered response sheet, enter the start row and select Load. Select Start at last row to begin at the end."],
  ["scoring.copy.sheetAndStartRow","Sheet and start row"],
  ["scoring.copy.aboutSheetAndStartRow","About sheet and start row"],
  ["scoring.copy.startGradingAtTheLastRow","Start grading at the last row"],
  ["scoring.copy.startAtLastRow","Start at last row"],
  ["scoring.copy.startRow","Start row"],
  ["scoring.copy.firstRowToGrade","First row to grade"],
  ["scoring.copy.sheet","Sheet"],
  ["scoring.copy.chooseAResponseSheet2","Choose a response sheet"],
  ["scoring.copy.openResponseSpreadsheet","Open response spreadsheet"],
  ["scoring.copy.actions","Actions"],
  ["scoring.copy.header","/ Header"],
  ["scoring.copy.row2","Row"],
  ["scoring.copy.studentResponse","Student response"],
  ["scoring.copy.saveAll"," — Save all"],
  ["scoring.copy.returnFromALabelToIts"," — Return from a label to its score"],
  ["scoring.copy.inCommentsGoToTheNext"," — In comments, go to the next field or back to scores after the last one"],
  ["scoring.copy.goToRules"," — Go to rules"],
  ["scoring.copy.openGradingSpreadsheet"," — Open grading spreadsheet"],
  ["scoring.copy.recalculateAllScoresAndComments"," — Recalculate all scores and comments"],
  ["scoring.copy.editLabelOrReturnToScore"," — Edit label or return to score"],
  ["scoring.copy.replaceASingleDigitScoreOr"," — Replace a single-digit score or type normally in other fields. Leaving a score blank keeps its saved value."],
  ["scoring.copy.nextScoreThenComments"," — Next score, then comments"],
  ["scoring.copy.switchResponseSheets"," — Switch response sheets"],
  ["scoring.copy.moveBetweenScoresThenToComments"," — Move between scores, then to comments"],
  ["scoring.copy.previousOrNextStudent"," — Previous or next student"],
  ["scoring.copy.keyboardShortcuts","Keyboard shortcuts"],
  ["scoring.copy.useThisWhenConnectingAnExisting","Use this when connecting an existing form or restoring a deleted name formula. Turret looks up each student by class and email, even when the spreadsheet is closed. It leaves conflicting names and custom formulas unchanged and lists those rows. Responses, grades and comments are preserved. Check Students for unmatched addresses."],
  ["scoring.copy.aboutAutomaticNames","About automatic names"],
  ["setting.export.loadClassDates","Load class dates"],
  ["setting.export.chooseAnICSFileUpTo","Choose an ICS file up to 2 MB."],
  ["setting.export.chooseTheValueToExport","Choose the value to export."],
  ["setting.export.chooseAClassDateAnd1","Choose a class date and 1–20 sessions."],
  ["setting.export.save","Save {filename}"],
  ["setting.export.download","Download {format}"],
  ["setting.export.theGradesWillBeSavedTo","\nThe grades will be saved to this PC."],
  ["setting.export.students"," students"],
  ["setting.export.confirmExport","Confirm {format} export"],
  ["setting.export.gradeExportSettingsJSONCreated","Grade export settings JSON created."],
  ["setting.export.delete","Delete"],
  ["setting.export.theWorkingDraftAndOriginalResponses","The working draft and original responses will remain."],
  ["setting.export.deletePreset","Delete preset"],
  ["setting.export.chooseAPreset","Choose a preset."],
  ["setting.export.presetSaved","Preset saved."],
  ["setting.export.draftSaved","Draft saved."],
  ["setting.export.assignAResponseToEachOf","Assign a response to each of the two sessions."],
  ["setting.export.chooseTheClassDateAndGrade","Choose the class date and grade columns."],
  ["setting.export.chooseAClass","Choose a class."],
  ["setting.export.discardUnsavedInput","Discard unsaved input."],
  ["setting.export.reloadSavedSettings","Reload saved settings"],
  ["setting.export.draftSaved2","Draft saved"],
  ["setting.export.chooseACorrectedDate"," — choose a corrected date."],
  ["setting.export.unknownDate","Unknown date"],
  ["setting.export.assignAtMostOneResponseTo"," — assign at most one response to each session."],
  ["setting.export.chooseAnActionForEachResponse"," — choose an action for each response."],
  ["setting.export.checkComplete","Check complete."],
  ["setting.export.applyYourPendingEditsFirst","Apply your pending edits first."],
  ["setting.export.useImportedDecision","Use imported decision"],
  ["setting.export.keepCurrentDecision","Keep current decision"],
  ["setting.export.chooseWhichToKeep","Choose which to keep"],
  ["setting.export.imported","Imported • "],
  ["setting.export.current","Current • "],
  ["setting.export.reviewExport","Review {format} export →"],
  ["setting.export.checkedNoErrors","✓ Checked, no errors"],
  ["setting.export.reviewThePreExportCheck","Review your selections in Check grades before exporting."],
  ["setting.export.uTF8WithBOM","UTF-8 with BOM"],
  ["setting.export.cSVFilesWillBeCombinedInto"," CSV files will be combined into one ZIP."],
  ["setting.export.eachClassSessionHasItsOwn","Each class session has its own column."],
  ["setting.export.exportFiles","Export files"],
  ["setting.export.setSessionsForThisDate","Set sessions for this date"],
  ["setting.export.sessions","Sessions"],
  ["setting.export.classDate","Class date"],
  ["setting.export.setTheNumberOfSessionsFor","Set the number of sessions for this class"],
  ["setting.export.correctIndividualDatesIncludingTyposThat","Correct individual dates, including typos that look like valid dates"],
  ["setting.export.nothingToReviewInThisStep","Nothing to review in this step."],
  ["setting.export.applyChangesForThisClass","Apply changes for this class"],
  ["setting.export.individualAndBulkChanges","Individual and bulk changes"],
  ["setting.export.classToReview","Class to review"],
  ["setting.export.total","{count}"],
  ["setting.export.savedDecisions","Saved decisions"],
  ["setting.export.markedAsScheduled","Marked as scheduled"],
  ["setting.export.markedAsExtra","Marked as unscheduled"],
  ["setting.export.detail"," — "],
  ["setting.export.dateCorrected"," — date corrected"],
  ["setting.export.keepAsExtra"," — keep as unscheduled"],
  ["setting.export.responseSelected"," — response selected"],
  ["setting.export.splitSessions","Split sessions"],
  ["setting.export.undo","Undo"],
  ["setting.export.exportPreview","Export preview"],
  ["setting.export.sheet","Sheet"],
  ["setting.export.action","Action"],
  ["setting.export.grade","Grade"],
  ["setting.export.response","Response"],
  ["setting.export.submitted","Submitted"],
  ["setting.export.student","Student"],
  ["setting.export.classes","classes"],
  ["setting.export.reason","Reason"],
  ["setting.export.more"," more"],
  ["setting.export.schedule","Schedule"],
  ["setting.export.responsesToReview","Responses to review"],
  ["setting.export.correctOnlyDateTyposAndSelect","Correct only date typos and select Refresh. Choose Keep as unscheduled for unscheduled classes. For repeat submissions, choose one response per session."],
  ["setting.export.applyPendingEditsUnderIndividualAnd","Apply pending edits under Individual and bulk changes."],
  ["setting.export.splitSessions2","Split sessions ▾"],
  ["setting.export.close","Close ▴"],
  ["setting.export.showDetails","Show details"],
  ["setting.export.blank","Blank"],
  ["setting.export.reviewIndividually","Review individually"],
  ["setting.export.useThisResponse","Use this response"],
  ["setting.export.assignSession","Assign session"],
  ["setting.export.keepAsExtra2","Keep as unscheduled"],
  ["setting.export.correctOnSheet","Correct on sheet"],
  ["setting.export.reviewSelection","Review selection"],
  ["setting.export.sessionNeeded","Session needed"],
  ["setting.export.reviewCorrection","Review correction"],
  ["setting.export.useThisValue","Use this value"],
  ["setting.export.chooseAValue","Choose a value"],
  ["setting.export.repeatSubmission","Repeat submission"],
  ["setting.export.afterSubmissionDate","After submission date"],
  ["setting.export.unscheduled","Unscheduled"],
  ["setting.export.selectRefreshInThePreExport","Select Refresh in Check grades."],
  ["setting.export.confirmSessions","Confirm sessions"],
  ["setting.export.assignASessionEvenForStudents","Assign a session even for students with just one submission."],
  ["setting.export.classSession","Class session"],
  ["setting.export.exclude","Exclude"],
  ["setting.export.session2","Session 2"],
  ["setting.export.session1","Session 1"],
  ["setting.export.chooseASession","Choose a session"],
  ["setting.export.responseSheet","Response sheet ↗"],
  ["setting.export.skipICS","Skip ICS"],
  ["setting.export.iCSFile","ICS file"],
  ["setting.export.useIndividualEventsInJapanTime","Use individual events in Japan time or UTC. Expand recurring events before exporting."],
  ["setting.export.matchingEventTitle","Matching event title"],
  ["setting.export.matchICSEventsToClasses","Match ICS events to classes"],
  ["setting.export.iCSIsOptionalSavedEvents","ICS is optional. Saved events — "],
  ["setting.export.runPreExportCheck","Check grades"],
  ["setting.export.blankCellsRepresentMissingValuesThe","Cells are blank if there’s no response or the selected grade column is empty. The check highlights class dates on response sheets."],
  ["setting.export.exampleWithFictionalData"," / Example with fictional data"],
  ["setting.export.sampleExport","Sample export"],
  ["setting.export.review","Review"],
  ["setting.export.sampleResponse","Sample response"],
  ["setting.export.samRivera","Sam Rivera"],
  ["setting.export.alexLee","Alex Lee"],
  ["setting.export.addColumn","+ Add column"],
  ["setting.export.leadingColumns","Leading columns"],
  ["setting.export.rosterOrder","Roster order"],
  ["setting.export.studentNumberBlanksLast","Student number (blanks last)"],
  ["setting.export.nameAscendingNumericOrder","Name (ascending, numeric order)"],
  ["setting.export.studentOrder","Student order"],
  ["setting.export.gradeColumn","Grade column"],
  ["setting.export.responseSheetColumns","Response sheet columns"],
  ["setting.export.classDateColumn","Class date column"],
  ["setting.export.columnsAndOrder","Columns and order"],
  ["setting.export.leaveDatesBlankForNoLimit","Leave dates blank for no limit. Unknown dates are always checked."],
  ["setting.export.blankForNoLimit","(blank for no limit)"],
  ["setting.export.endDate","End date"],
  ["setting.export.startDate","Start date"],
  ["setting.export.useAllDates","Use all dates"],
  ["setting.export.dateRange","Date range"],
  ["setting.export.responseSheets","Response sheets"],
  ["setting.export.students2","Students"],
  ["setting.export.responsesAllDates","Responses (all dates)"],
  ["setting.export.selectAll","Select all"],
  ["setting.export.clearSelection","Clear selection"],
  ["setting.export.selected"," selected"],
  ["setting.export.importJSON","Import JSON"],
  ["setting.export.gradeExportSettingsJSON","Grade export settings (JSON)"],
  ["setting.export.draftPending","Draft pending"],
  ["setting.export.saveDraft","Save draft"],
  ["setting.export.includeClassesAndDatesInThe","Include classes and dates in the preset"],
  ["setting.export.saveAs","Save as"],
  ["setting.export.presetName","Preset name"],
  ["setting.export.load","Load"],
  ["setting.export.chooseAPreset2","Choose a preset"],
  ["setting.export.chooseClassesAndAClassDate","Choose classes and a class date range. Changes are automatically saved as a draft."],
  ["setting.export.exportSteps","Export steps"],
  ["setting.export.backToCheck","Back to check"],
  ["setting.export.classSchedule","Class schedule "],
  ["setting.export.exportPreview2","Export preview"],
  ["setting.export.preExportCheck","Check grades"],
  ["setting.export.load2","Load"],
  ["setting.export.loadExportSettingsAndSavedPresets","Load export settings and saved presets."],
  ["setting.export.loadingSettingsAndRoster","Loading settings and roster…"],
  ["setting.export.noLimit","No limit"],
  ["setting.export.allDates","All dates"],
  ["setting.export.loadingResponse","Loading response…"],
  ["setting.export.includeInBulkUpdate","Include in bulk update"],
  ["setting.export.action2"," action"],
  ["setting.export.response2","Response "],
  ["setting.export.assignSessionsInDisplayOrder","Assign sessions in display order"],
  ["setting.export.useForThisSession","Use for session {n}"],
  ["setting.export.excludeThisResponse","Exclude this response"],
  ["setting.export.chooseAnAction","Choose an action"],
  ["setting.export.dateForExport","Date for export"],
  ["setting.export.dateHandling","Date handling"],
  ["setting.export.keepAsExtraOnTheRight","Keep as unscheduled on the right"],
  ["setting.export.treatAsScheduledOrCorrectThe","Treat as scheduled or correct the date"],
  ["setting.export.chooseADateOptional","Choose a date (optional)"],
  ["setting.export.nearbyClassDates","Nearby class dates"],
  ["setting.export.grade2"," / Grade "],
  ["setting.export.unknown","Unknown"],
  ["setting.export.submitted2"," / Submitted "],
  ["setting.export.couldntSaveTheDraftYourInput","Couldn’t save the draft. Your input is still on screen. "],
  ["setting.export.response3","Response • "],
  ["setting.export.studentsNo","Students • No."],
  ["setting.export.studentsEmail","Students • Email"],
  ["setting.export.studentsName","Students • Name"],
  ["setting.export.studentsNumber","Students • Number"],
  ["setting.export.missingField","Missing field • "],
  ["sheet.logNeeded","Some errors are the only record of a posting attempt. Resolve those posts in Manage before clearing the log."],
  ["sheet.ready","The Turret sheets are ready (Classes, Students, Response mapping, Grading templates, Feedback posts, Errors and System records)."],
  ["sheet.classesNote","Classes lists your Classroom courses. Choose which ones to sync in Sync (1)."],
  ["sheet.courseNote","Classroom uses this ID to identify the course. Do not edit it."],
  ["sheet.syncNote","Enter 1 for each class you want to sync."],
  ["sheet.studentsNote","This roster links students to their classes. Refresh it after changing the classes to sync. No is reassigned on refresh."],
  ["sheet.numberNote","Optional student number, such as 12. Leave it blank if unknown."],
  ["sheet.excludeNote","Enter 1 to exclude a student from posting, name lookup and grade exports. The exclusion survives roster refreshes. Leave blank to include the student."],
  ["sheet.mappingNote","Match each response tab to its class. Source spreadsheet ID and Source sheet together identify a tab. Keep only one row for each pair."],
  ["sheet.assignmentNote","Select the class that should receive feedback for this tab. If names repeat, check the course ID."],
  ["sheet.mappedCourseNote","The formula fills in the course ID. Change Class name to select a different class. Do not overwrite the formula."],
  ["sheet.memoNote","Optional notes for teachers, such as the term. These notes do not determine the recipient."],
  ["sheet.postsNote","Review each recipient and message before posting individual feedback. Editing a recipient or message here puts the post on hold. Keep the source information intact."],
  ["sheet.statusNote","Do not edit Posting status by hand, except to reset an Error row to Not posted as described in the guide. For Posting unconfirmed, check Classroom and compare the post with Turret’s records. Do not reset the status."],
  ["sheet.errorsNote","Error history. Check Error message, then use Sheet name and Row number to locate the affected row. Clearing this log does not fix the error."],
  ["sheet.systemNote","Internal Turret records for forms, grading and posts. Do not edit or delete these records."],
  ["sheet.gradesNote","Legacy grade data used to prepare feedback. Check the source response and Feedback posts before processing a row again."],
  ["sheet.processingNote","Check Errors for preparation failures. Check for an existing Feedback posts row and Classroom post before changing this status."],
  ["setting.migration.title","Spreadsheet migration"],
  ["setting.migration.preview","Check migration"],
  ["setting.migration.apply","Back up and migrate"],
  ["setting.migration.resume","Resume migration"],
  ["setting.migration.restore","Restore the original spreadsheet"],
  ["setting.migration.check","Save and verify a copy of the old code and manifest yourself. Stop automation and triggers for every account. Keep drafts and pause edits until migration finishes."],
  ["setting.migration.backup","Turret saves a copy of the spreadsheet and a settings file in My Drive. The copy has a different ID. Keep using the original spreadsheet. The copy does not restore triggers or form connections."],
  ["setting.migration.changes","Turret will rename management sheets and update fixed headers, known statuses, name lookup formulas and settings. The language for sheet notes and distribution stays the same. No messages will be sent."],
  ["setting.migration.confirm","I verified the old code backup and stopped all triggers. Migrate this spreadsheet."],
  ["setting.migration.current","This spreadsheet does not need migration."],
  ["setting.migration.complete","Migration complete. Reload the page before editing. Automation remains off."],
  ["setting.migration.unavailable","Migration is complete. Turret can’t restore this spreadsheet in its current state. You don’t need to migrate again."],
  ["setting.migration.restoreCheck","Revert the migration changes in the original spreadsheet. After restoration finishes, restore the saved code and redeploy the old version before reloading. Check form connections and triggers manually."],
  ["setting.migration.restored","Spreadsheet restored. Restore the old code, redeploy and reload. Check form connections and triggers manually."],
  ["setting.migration.files","Backup IDs (spreadsheet / settings)"],
  ["setting.contentLanguage","Language for sheet notes and distribution"],
  ["setting.currentLanguage","Current language"],
  ["setting.changeLanguageTo","Change to"],
  ["setting.updateNotes","Update sheet notes"],
  ["setting.contentImpact","This setting is shared by everyone using this spreadsheet. It updates standard header notes and sets the language for new forms and new feedback. Custom notes, existing forms and prepared feedback stay unchanged."],
  ["setting.contentPackMissing","The language pack for {language} is unavailable. Restore it or confirm a switch to an available language before preparing new feedback."],
  ["common.recovery.CONTENT_PACK","This language pack is unavailable. Reload the settings, then restore the pack or confirm a new language for sheet notes and distribution."],
  ["setting.notesResult","Sheet notes updated. Cells changed: {updated}. Custom or unrecognized notes kept: {preserved}."],
  ["setting.sheetLanguageLabel","Sheet language"],
  ["setting.prepareSheets","Set up sheets"],
  ["setting.createBook","Create spreadsheet"],
  ["setting.operationName","Spreadsheet name"],
  ["setting.operationExample","Example: Chemistry midterm"],
  ["setting.createIntro","Create a spreadsheet for this Turret setup."],
  ["setting.existingBook","If you already use Turret, open that spreadsheet and select Turret → Open settings first."],
  ["setting.separateProject","Each standalone Apps Script project manages one spreadsheet. For the next term, set up another project with five files for English or six files with a language pack. Import your settings JSON there."],
  ["sheet.menu.title","Turret"],
  ["sheet.menu.settings","Open settings"],
  ["sheet.menu.scoring","Open grading"],
  ["sheet.menu.templates","Create grading templates"],
  ["sheet.menu.recheck","Recheck this sheet"],
  ["sheet.menu.adopt","Use selected response"],
  ["sheet.menu.extra","Keep selected date as unscheduled"],
  ["sheet.gradeNumber","Student number"],
  ["sheet.gradeExtra"," (Unscheduled)"],
  ["sheet.gradeSlot"," (Session {slot})"],
  ["sheet.materialRetry","Couldn’t check the scheduled material. Turret will retry in {minutes} minutes."],
  ["sheet.classes","Classes"],
  ["sheet.mapping","Response mapping"],
  ["sheet.errors","Errors"],
  ["sheet.system","System records"],
  ["sheet.evaluation","Grade data"],
  ["sheet.templates","Grading templates"],
  ["sheet.oldSystem","Form records"],
  ["sheet.className","Class name"],
  ["sheet.courseId","Course ID"],
  ["sheet.sync","Sync (1)"],
  ["sheet.number","Student number (optional)"],
  ["sheet.name","Name"],
  ["sheet.exclude","Exclude (1)"],
  ["sheet.sourceId","Source spreadsheet ID"],
  ["sheet.sourceBook","Source spreadsheet"],
  ["sheet.sourceName","Source sheet"],
  ["sheet.sourceRow","Source row"],
  ["sheet.note","Notes"],
  ["sheet.time","Timestamp"],
  ["sheet.tab","Sheet name"],
  ["sheet.row","Row number"],
  ["sheet.errorType","Error type"],
  ["sheet.errorMessage","Error message"],
  ["sheet.kind","Type"],
  ["sheet.content","Content (JSON)"],
  ["sheet.process","Processing status"],
  ["sheet.body","Feedback message"],
  ["sheet.management","Turret records"],
  ["sheet.review","Needs review"],
  ["sheet.waiting","Ready to post"],
  ["sheet.prepared","Prepared"],
  ["sheet.failed","Preparation failed"],
  ["sheet.error","Error"],
  ["sheet.templateName","Template name"],
  ["sheet.slot","Slot {index}"],
  ["sheet.output","Output {index}"],
  ["sheet.visible","Show output {index}"],
  ["sheet.enabled","Enabled"],
  ["sheet.templateNote","Rows with the same name form one template. Rename or duplicate it in the editor to keep score restrictions."],
  ["sheet.slotNote","Condition for slot {index}. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor."],
  ["sheet.outputNote","Text for output {index}. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {firstSlot} through {lastSlot} and {totalToken} to insert scores."],
  ["sheet.visibleNote","Show output {index} in the list of grading conditions. Leave blank or enter 1 to show it. Enter 0 to hide it. Hidden outputs are still generated and saved."],
  ["sheet.enabledNote","Leave blank or enter 1 to use this row. Enter 0 to skip it."],
  ["sheet.conflict","Check the sheet language and headers for {names}. No changes were made."],
  ["sheet.languageSave","Couldn’t confirm the sheet language was saved. Check the spreadsheet settings."],
  ["sheet.recoverConfig","Restore the saved settings before setting up the sheets."],
  ["setting.unknownBook","No Turret sheets were found. Leave the original responses in place. To start fresh, set up the sheets in a blank spreadsheet. Turret won’t automatically connect to your existing responses."],
  ["sheet.bindingConflict","A column is missing or ambiguous. Check the column settings and headers for {names}."],
  ["sheet.dateQuestion","Enter the class date"],
  ["setting.fixedColumns","Turret creates and manages {management} / {status}. The message column is {body}. These column names are fixed."],
  ["sheet.formTemplate","Turret template"],
  ["sheet.formDescription","Reflect on what you learned in class."],
  ["sheet.replyExample","Grade: {score}"],
  ["sheet.dateHelp","Enter the date of the class you are reflecting on, even if you are responding on a different day."],
  ["sheet.importColumns","Check the destination columns. Update the column settings for any headings that differ. Check {names}."],
  ["setting.next","Next: {step}"],
  ["setting.back","Back"],
  ["setting.backToPrevious","Back to previous screen"],
  ["setting.backToCheck","Back to checks"],
  ["setting.gradeNext1","Columns and order →"],
  ["setting.gradeNext2","Check grades →"],
  ["setting.gradeNext3","Preview export →"],
  ["setting.maintenance","Maintenance"],
  ["setting.automationSettings","Automation settings"],
  ["scoring.saveHint","Save all drafts to the sheet. Nothing is posted to Classroom."],
  ["scoring.namesHint","Set up or repair automatic names at first use or if names are missing"],
  ["common.language","Language"],
  ["common.japanese","Japanese"],
  ["common.english","English"],
  ["common.theme","Appearance"],
  ["common.unsaved","Display settings haven’t been saved."],
  ["common.loadFailed","Couldn’t load display settings."],
  ["common.retry","Try again"],
  ["common.close","Close"],
  ["common.navigation","Navigation"],
  ["common.adminLink","Turret settings"],
  ["common.gradingLink","Grading"],
  ["common.workbook","Turret spreadsheet"],
  ["setting.title","Turret – Settings and management"],
  ["setting.nav","Main menu"],
  ["setting.profile","Save and export settings"],
  ["setting.refresh","Refresh status"],
  ["setting.guide","Setup guide"],
  ["setting.steps","Setup steps"],
  ["setting.note","You can save your progress. Daily action isn’t required."],
  ["setting.welcome","Get started"],
  ["setting.exportSteps","Grade export steps"],
  ["setting.grade1","Classes and dates"],
  ["setting.grade2","Columns and order"],
  ["setting.grade3","Check grades"],
  ["setting.grade4","Preview export"],
  ["setting.presets","Presets and settings"],
  ["scoring.title","Turret Grading"],
  ["scoring.names","Show names automatically"],
  ["scoring.keys","Keyboard shortcuts"],
  ["scoring.templates","Grading templates"],
  ["scoring.editTemplates","Edit grading templates"],
  ["templates.new","New"],
  ["templates.duplicate","Duplicate"],
  ["templates.help","Instructions and AI prompt"],
  ["templates.save","Save to sheet"],
  ["templates.reload","Reload from sheet"],
  ["templates.sheet","Open spreadsheet"],
  ["templates.select","Template to edit"],
  ["templates.heading","Grading templates"],
  ["templates.helpButton","Help"],
  ["templates.rename","Rename template"],
  ["templates.applyName","Apply name"],
  ["templates.cancelName","Cancel rename"],
  ["templates.more","More actions"],
  ["templates.duplicateRule","Duplicate rule {n}"],
  ["templates.deleteRule","Delete rule {n}"],
  ["setting.step.prepare","Prepare sheets"],
  ["setting.hint.prepare","Create sheets or reuse JSON"],
  ["setting.step.classes","Classes and students"],
  ["setting.hint.classes","Choose classes and get rosters"],
  ["setting.step.forms","Prepare forms"],
  ["setting.hint.forms","Template and class forms"],
  ["setting.step.fields","Set up columns"],
  ["setting.hint.fields","Add, order and convert"],
  ["setting.step.sources","Responses and reminders"],
  ["setting.hint.sources","Connections and email"],
  ["setting.step.template","Message"],
  ["setting.hint.template","Text and placeholders"],
  ["setting.hint.publish","Posting and form access"],
  ["setting.hint.automation","Start and stop times in JST"],
  ["common.error","Unable to display this message."],
  ["templates.title","Create grading templates"],
  ["guide.intro","Grade Google Forms responses, send individual grades and feedback in Google Classroom, and export class grades as CSV files."],
  ["guide.deploy","When you deploy the web app, set “Execute as” to “Me” and “Who has access” to “Only myself.”"],
  ["setting.sheetLanguage","Choose a language for your new sheets. You can’t change it after the sheets are created. You can change the display language at any time without renaming sheets or column headers."],
  ["common.display","Display settings"],
  ["common.system","Use system setting"],
  ["common.light","Light"],
  ["common.dark","Dark"],
  ["setting.verified","Before you create the class forms, open the form template in Google Forms. Under Settings → Responses, set “Collect email addresses” to “Verified.”"],
  ["setting.requiredGrade","Choose a column you always fill in when grading. A score of 0 counts as graded."],
  ["scoring.duplicates","This student submitted several responses for the same class date. Compare them and choose which to use. You can choose more than one if the class met more than once that day. Feedback stays on hold until you decide. Other responses stay in the sheet."],
  ["setting.partialSave","Grading changes for a response in this export were only partially saved. In Grading, check the scores and comment for that row. If there’s no draft, re-enter your changes. Select Save all, then go back to Grade export and select Refresh."],
  ["setting.dates","Check highlighted dates in the response sheet. Correct only mistakes. Unscheduled classes and repeat submissions are highlighted too. In the Turret spreadsheet, choose Turret → Recheck this sheet. Skip that step for a separate file. In Grade export, select Refresh. Once all issues are resolved, preview the export."],
  ["setting.checkPost","Turret couldn’t confirm whether this was posted. Check Classroom. Turret won’t resend it automatically. If you can’t check now, select Decide later. Return to Manage → Check post when you’re ready."],
  ["setting.markPosted","Mark as posted"],
  ["setting.markPostedHint","Choose this only if you found the post in Classroom. Nothing will be sent to the student."],
  ["setting.resend","Resend this post only"],
  ["setting.resendHint","Continue only if you’ve confirmed the post isn’t in Classroom."],
  ["setting.rateLimit",{"by":["remaining","pending"],"forms":{"one_one":"Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.","one_other":"Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.","other_one":"Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.","other_other":"Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run."}}],
  ["setting.reminderSetup","Saving an email address alone won’t start reminders. In Settings → Automation, select Send email reminders. Check the address and schedule. Choose Start automation if it’s off or Update automation if it’s on. Automation also prepares and posts student feedback daily. Reminders can’t run on their own."],
  ["notification.repeats",{"by":["ungraded","sets"],"forms":{"one_one":"{className} has {ungraded} ungraded response and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded response.","one_other":"{className} has {ungraded} ungraded response and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded response.","other_one":"{className} has {ungraded} ungraded responses and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.","other_other":"{className} has {ungraded} ungraded responses and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses."}}],
  ["setting.jst","Enter all posting and form times in Japan Standard Time (JST). They’re also shown in JST."],
  ["scoring.draftConflict","This row wasn’t saved because the response changed. Your draft is still in this browser. Select Load to reload the sheet and compare your draft with the latest response."],
  ["setting.blankGrades","Cells are blank if there’s no response or the selected grade column is empty. A score of 0 is exported as 0."],
  ["common.settings","Settings"],
  ["common.manage","Manage"],
  ["common.gradeExport","Grade export"],
  ["common.grading","Grading"],
  ["common.templates","Grading templates"],
  ["scoring.useResponse","Use this response"],
  ["scoring.selected","Selected"],
  ["setting.postMaterials","Post materials"],
  ["setting.feedbackStatus","Feedback status"],
  ["common.postingUnconfirmed","Posting unconfirmed"],
  ["sheet.students","Students"],
  ["sheet.feedbackPosts","Feedback posts"],
  ["sheet.postingStatus","Posting status"],
  ["sheet.email","Email address"],
  ["sheet.classDate","Class date"],
  ["sheet.notPosted","Not posted"],
  ["sheet.posted","Posted"],
  ["common.menu","Turret"],
  ["common.automation","Automation"],
  ["common.load","Load"],
  ["common.saveAll","Save all"],
  ["common.refresh","Refresh"],
  ["setting.progressFor.notChecked","Not checked"],
  ["setting.visibleProgress.resumeColumnSetup","Resume column setup."],
  ["setting.visibleProgress.openThisStepToTry","Open this step to try loading again."],
  ["setting.updateTemplatePreview.theMessageIsEmpty","The message is empty."],
  ["setting.updateTemplatePreview.couldnTRefreshThePreview","Couldn’t refresh the preview."],
  ["setting.updateTemplatePreview.updatingThePreview","Updating the preview…"],
  ["setting.updateTemplatePreview.thePreviewUpdatesAsYou","The preview updates as you type."],
  ["setting.updateTemplatePreview.updatingPreview","Updating preview…"],
  ["setting.runTemplatePreview.couldnTUpdatePreview","Couldn’t update preview. "],
  ["setting.runTemplatePreview.selectRefreshPreviewToTry"," Select Refresh preview to try again."],
  ["setting.offerSettingsDownload.saveSettingsAsJSON","Save settings as JSON"],
  ["setting.task.yourInputIsStillHere","Your input is still here. Check it and try again."],
  ["setting.helpButton.help"," — help"],
  ["setting.sheetButton.openSheet","Open sheet"],
  ["setting.sheetButton.createTheSheetFirst","Create the sheet first"],
  ["setting.saveFooter.saveThisStep","Save this step"],
  ["setting.saveFooter.saveSettings","Save settings"],
  ["setting.saveFooter.youCanSaveUnfinishedSettings","You can save unfinished settings."],
  ["setting.saveFooter.undoChanges","Undo changes"],
  ["setting.headerOptions.chooseAColumn","Choose a column"],
  ["setting.headerOptions.createNew","+ Create new…"],
  ["setting.pageStatus.unsaved","Unsaved"],
  ["setting.pageStatus.complete","Complete"],
  ["setting.pageStatus.incomplete","Incomplete"],
  ["setting.pageStatus.needsReview","Needs review"],
  ["setting.pageStatus.next","Next: "],
  ["setting.pageStatus.restoreYourSettings","Restore your settings"],
  ["setting.pageStatus.theLastSaveCouldnT","The last save couldn’t be fully restored. Check the stored settings and your JSON backup."],
  ["setting.pageStatus.toStopAutomationGoTo","To stop automation, go to Settings → Automation."],
  ["setting.step.reuseSettingsJSON","Reuse settings (JSON)"],
  ["setting.step.classes2","Classes"],
  ["setting.step.selected","Selected"],
  ["setting.step.students","Students"],
  ["setting.step.getClasses","1  Get classes"],
  ["setting.step.classesAreSortedByThe","Classes are sorted by the numbers in their names."],
  ["setting.step.getOrRefresh","Get or refresh"],
  ["setting.step.selectClasses","2  Select classes"],
  ["setting.step.enterInTheSyncColumn","In Classes, enter 1 under Sync (1) for each class to sync."],
  ["setting.step.openClasses","Open classes"],
  ["setting.step.getStudentsForSelectedClasses","3  Get students for selected classes"],
  ["setting.step.getOrRefreshStudents","Get or refresh students"],
  ["setting.step.studentsAreSortedByClass","Students are sorted by class and student number, then by name for missing numbers. In Students, enter 1 under Exclude (1) for students who have left. They stay excluded from posting, name lookup and grade exports even after a refresh. If you delete a row, the student will reappear if still enrolled in Classroom."],
  ["setting.step.checkStudents","Check students"],
  ["setting.step.refreshSelection","Refresh selection"],
  ["setting.step.sortRowsOnTheSheets","Sort rows on the sheets. After editing, choose Refresh selection. Importing students renumbers the rows."],
  ["setting.step.responseConnections","Response connections"],
  ["setting.step.checkUngradedResponsesPendingPosts","Check ungraded responses, feedback ready to post and issues in Manage. Turret emails the automation owner about inconsistent records or repeated failures."],
  ["setting.mapping.responseSheetsAndClasses","Response sheets and classes"],
  ["setting.mapping.matchEachResponseSheetTo","Match each response sheet to a class. Creating a form adds a row. Choosing a class fills in its course ID."],
  ["setting.mapping.openMappings","Open Response mapping"],
  ["setting.mapping.refreshMappings","Refresh mappings"],
  ["setting.mapping.refreshAfterAddingClassesOr","Refresh after adding classes or to restore automatic lookups. Assignments and notes are kept."],
  ["setting.mapping.prepareFormsAndConnectResponses","Prepare forms and connect responses first."],
  ["setting.mapping.checkOrChangeClasses","Check or change classes"],
  ["setting.sheetHelp.moveThisWindowToEdit","After editing the sheet, choose Refresh status. To reopen, select Turret → Open settings in the spreadsheet."],
  ["setting.columnMessages.someClassesStillNeedColumn","Some classes still need column updates."],
  ["setting.columnMessages.resumeColumnSetup","Resume column setup"],
  ["setting.columnMessages.toCreateOnSaveMissing","To create on save (missing columns only)"],
  ["setting.fields.studentEmailColumn","Student email column"],
  ["setting.fields.matchesRespondentsToTheRoster","Matches respondents to the roster."],
  ["setting.fields.studentNameColumn","Student name column"],
  ["setting.fields.showsStudentNamesInImported","Shows student names in imported responses."],
  ["setting.fields.columnThatMarksWorkAs","Column that marks work as graded"],
  ["setting.fields.aNonemptyValueIncludesThe","Turret includes only responses with a value in this column. It adds this field automatically if needed."],
  ["setting.fields.addField","Add field"],
  ["setting.fields.columnRoles","Column roles"],
  ["setting.fields.allClassesUseTheSame","All classes use the same columns. Previously saved names are still available."],
  ["setting.fields.getColumnNamesFromResponses","Get column names from responses"],
  ["setting.fields.loadingColumnNames","Loading column names…"],
  ["setting.fields.createdAutomaticallyFixedNamesMessage"," (created automatically, fixed names). Message column: "],
  ["setting.fields.fixed"," (fixed)"],
  ["setting.fields.fieldsToIncludeInFeedback","Fields to include in feedback"],
  ["setting.fields.inTheBottomRowChoose","In the bottom row, choose a column or select Create new and type its name. Use letters, digits and underscores for placeholders. Existing answers, grades and validation rules are kept. × removes the field from feedback only. It keeps the column and answers."],
  ["setting.fields.addAFieldInThe","Add a field in the bottom row. Drag the left edge to reorder added columns for all classes on save. Form questions stay in their original order."],
  ["setting.fields.feedbackFieldRules","Feedback field rules"],
  ["setting.fields.responseColumn","Response column"],
  ["setting.fields.placeholder","Placeholder"],
  ["setting.fields.format","Format"],
  ["setting.gradeExample.originalGrade","Original grade"],
  ["setting.scaleSummary.more","/ more: "],
  ["setting.scaleSummary.noConversionsYet","No conversions yet"],
  ["setting.gradeRows.originalValue","Original value"],
  ["setting.gradeRows.displayAs","Display as"],
  ["setting.gradeRows.delete","Delete"],
  ["setting.gradeScale.sharedConversionsForLinkedFields","Shared conversions for linked fields: "],
  ["setting.gradeScale.sharedConversions","Shared conversions"],
  ["setting.gradeScale.unmatchedValuesStayUnchangedNumbers","Unmatched values stay unchanged. Numbers such as 5, 05 and +5.0 are equivalent."],
  ["setting.gradeScale.addConversion","+ Add conversion"],
  ["setting.fieldScale.gradeConversion","Grade conversion: "],
  ["setting.fieldScale.shared"," (shared)"],
  ["setting.fieldScale.useSharedConversions","Use shared conversions"],
  ["setting.fieldScale.customizeThisField","Customize this field"],
  ["setting.fieldScale.conversionsByField","Conversions by field"],
  ["setting.fieldScale.thisFieldUsesTheShared","This field uses the shared table below. Choose Customize this field to edit it separately."],
  ["setting.fieldCard.newColumnName","New column name"],
  ["setting.fieldCard.toCreate","To create"],
  ["setting.fieldCard.textAsEntered","Text (as entered)"],
  ["setting.fieldCard.date","Date"],
  ["setting.fieldCard.gradeConvertToALevel","Grade (convert to a level)"],
  ["setting.fieldCard.field","Field "],
  ["setting.fieldCard.move"," — move"],
  ["setting.fieldCard.dragOrUseTheUp","Drag or use the up and down arrows"],
  ["setting.fieldCard.eGFeedback","e.g. feedback"],
  ["setting.fieldCard.removeFromFeedback"," — remove from feedback"],
  ["setting.tokenItems.studentName","Student name"],
  ["setting.tokenItems.studentsName","Students · Name"],
  ["setting.tokenItems.hanaYamada","Hana Yamada"],
  ["setting.tokenItems.className","Class name"],
  ["setting.tokenItems.studentsClass","Students · Class"],
  ["setting.tokenItems.classA","Class 1A"],
  ["setting.tokenItems.classroomCourseID","Classroom course ID"],
  ["setting.tokenItems.studentsCourseID","Students · Course ID"],
  ["setting.tokenItems.postNumber","Post number"],
  ["setting.tokenItems.feedbackPostsNo","Feedback posts · No."],
  ["setting.tokenItems.feedbackField","Feedback field"],
  ["setting.tokenItems.responseSheet","Response sheet · "],
  ["setting.tokenItems.sampleValue","Sample value"],
  ["setting.template.messageToStudents","Message to students"],
  ["setting.template.insertPlaceholdersSuchAsStudent","Insert placeholders such as {student_name}. Lines for empty fields are omitted."],
  ["setting.template.typeYourMessageHere","Type your message here"],
  ["setting.template.thePreviewUpdatesAsYou","The preview updates as you type."],
  ["setting.template.refreshPreview","Refresh preview"],
  ["setting.template.insertAPlaceholder","Insert a placeholder"],
  ["setting.template.selectAPlaceholderToInsert","Select a placeholder to insert it at the cursor."],
  ["setting.template.placeholder","Placeholder: {"],
  ["setting.template.source","Source: "],
  ["setting.template.example","Example:"],
  ["setting.template.messagePreview","Message preview"],
  ["setting.template.sampleDataOnlyNothingWill","Sample data only. Nothing will be sent."],
  ["setting.recipients.emailReminderRecipientsOptional","Email reminder recipients (optional)"],
  ["setting.recipients.recipients","Recipients"],
  ["setting.recipients.addRecipient","Add recipient"],
  ["setting.automation.dailySchedule","Daily schedule"],
  ["setting.automation.japanStandardTimeJSTEach","Japan Standard Time (JST). Each task runs within the selected hour, not at an exact minute."],
  ["setting.automation.checkAutomation","Check automation"],
  ["setting.automation.automationOn","Automation on"],
  ["setting.automation.off","Off"],
  ["setting.automation.prepareFeedback","1. Prepare feedback"],
  ["setting.automation.postToStudents","2. Post to students"],
  ["setting.automation.emailReminders","3. Email reminders"],
  ["setting.automation.sendEmailReminders","Send email reminders"],
  ["setting.automation.includeErrorTypesAndSolutions","Include error types and solutions"],
  ["setting.automation.none","None"],
  ["setting.automation.currentReminders","Current reminders"],
  ["setting.automation.jstWithinTheHour",":00 JST (within the hour)"],
  ["setting.automation.updateAutomation","Update automation"],
  ["setting.automation.startAutomation","Start automation"],
  ["setting.automation.stopAutomation","Stop automation"],
  ["setting.automation.resetScheduleInputs","Reset schedule inputs"],
  ["setting.automation.legacyTriggers","Legacy triggers: "],
  ["setting.automation.reviewThemWhenStartingOr",". Review them when starting or stopping automation."],
  ["setting.automation.triggerManagement","Trigger management"],
  ["setting.automation.youCanManageOnlyThis","You can manage only this account’s triggers. Other accounts’ triggers are hidden. Assign one person to manage automation."],
  ["setting.automation.automationNotes","Automation notes ("],
  ["setting.automation.suffix",")"],
  ["setting.automation.recentActivity","Recent activity"],
  ["setting.lastRuns.prepareFeedback","Prepare feedback"],
  ["setting.lastRuns.post","Post"],
  ["setting.lastRuns.reminders","Reminders"],
  ["setting.lastRuns.complete","Complete"],
  ["setting.lastRuns.failed","Failed"],
  ["setting.lastRuns.posted","Posted"],
  ["setting.lastRuns.nothingToDo","Nothing to do"],
  ["setting.lastRuns.postingResultUnknown","Posting result unknown"],
  ["setting.lastRuns.awaitingVerification","Awaiting verification"],
  ["setting.lastRuns.didnTRun","Didn’t run"],
  ["setting.lastRuns.waitingToResume","Waiting to resume"],
  ["setting.lastRuns.duration","· Duration: "],
  ["setting.lastRuns.s"," s"],
  ["setting.lastRuns.noActivityYet","No activity yet."],
  ["setting.diagnostics.noIssuesFoundInThe","No issues found in the data checked"],
  ["setting.diagnostics.reviewNeeded","Review needed"],
  ["setting.diagnostics.issuesFound","Issues found"],
  ["setting.diagnostics.results","Results"],
  ["setting.diagnostics.sources","Sources"],
  ["setting.diagnostics.sheets","Sheets"],
  ["setting.diagnostics.candidates","Candidates"],
  ["setting.diagnostics.messagesChecked","Messages checked"],
  ["setting.diagnostics.excluded","Excluded"],
  ["setting.diagnostics.checked","Checked"],
  ["setting.diagnostics.issues","Issues"],
  ["setting.diagnostics.review","Review"],
  ["setting.diagnostics.next","Next: "],
  ["setting.diagnostics.theCheckReachedItsLimit","The check reached its limit. These are partial results. Some data hasn’t been checked."],
  ["setting.diagnostics.sampleRecipientsAndMessages","Sample recipients and messages"],
  ["setting.diagnostics.actualDataUpToExamples","Actual data, up to 10 examples"],
  ["setting.diagnostics.nameMissing","Name missing"],
  ["setting.diagnostics.classMissing","Class missing"],
  ["setting.diagnostics.recipient","Recipient"],
  ["setting.diagnostics.notSet","Not set"],
  ["setting.diagnostics.courseID","Course ID"],
  ["setting.diagnostics.row","Row {row}"],
  ["setting.diagnostics.readyToPost","Ready to post"],
  ["setting.diagnostics.savedMessageFromTheFeedback","Saved message from the Feedback posts sheet."],
  ["setting.diagnostics.previewGeneratedFromYourCurrent","Preview generated from your current settings."],
  ["setting.diagnostics.emptyMessage","(Empty message)"],
  ["setting.diagnostics.noMessagesToShowCheck","No messages to show. Check the results above."],
  ["setting.diagnostics.preflightCheck","Preflight check"],
  ["setting.diagnostics.readsActualDataWithoutChanging","Reads actual data without changing it."],
  ["setting.diagnostics.thisChecksCurrentDataOnly","This checks current data only. It can’t guarantee Classroom posting permission or future success. Run it again after changing settings or data."],
  ["setting.diagnostics.checkSavedSettings","Check saved settings"],
  ["setting.diagnostics.showResults","Show results"],
  ["setting.health.systemStatus","System status"],
  ["setting.health.causeAndNextSteps","Cause and next steps"],
  ["setting.health.checkSheet","Check sheet"],
  ["setting.health.settingsFeedbackRecordsAndRecent","Settings, feedback records and recent runs look good."],
  ["setting.health.refreshAndCheckErrorsAnd","Refresh and check errors and recent activity."],
  ["setting.health.errorHistory","Error history"],
  ["setting.health.suffix"," ·"],
  ["setting.health.viewHistory","View history"],
  ["setting.runDiagnostics.settingsChangedDuringTheCheck","Settings changed during the check. Refresh and run it again."],
  ["setting.runDiagnostics.checkCompleteReviewTheScope","Check complete. Review the scope and messages."],
  ["setting.runDiagnostics.checkCompleteReviewTheSuggested","Check complete. Review the suggested next steps."],
  ["setting.maintenanceSheetLinks.openSpreadsheet","Open spreadsheet"],
  ["setting.maintenanceSheetLinks.noSpreadsheetConnected","No spreadsheet connected"],
  ["setting.returnOverview.automationOff","Automation off"],
  ["setting.returnOverview.automationStatusUnknown","Automation status unknown"],
  ["setting.returnOverview.checkingFeedbackStatus","Checking feedback status…"],
  ["setting.returnOverview.selectRefreshForTheLatest","Select Refresh for the latest feedback status."],
  ["setting.returnOverview.checkWhetherFeedbackWasPosted","Check whether feedback was posted"],
  ["setting.returnOverview.reviewNeeded","Review needed"],
  ["setting.returnOverview.runningNormally","Running normally"],
  ["setting.returnOverview.thesePostsWonTBe","These posts won’t be retried automatically."],
  ["setting.returnOverview.checkTheClassBreakdownFor","Check the class breakdown for details."],
  ["setting.returnOverview.checkAutomationSettings","Check automation settings."],
  ["setting.returnOverview.checkRunResultsInMaintenance","Check run results in Maintenance."],
  ["setting.returnOverview.noActionNeeded","No action needed."],
  ["setting.returnOverview.daily","Daily "],
  ["setting.returnOverview.runHistory","Run history"],
  ["setting.returnOverview.preparation","Preparation"],
  ["setting.returnOverview.individualFeedback","Individual feedback"],
  ["setting.returnOverview.postingResultUnknown","Posting result unknown"],
  ["setting.returnOverview.waitingToVerifyPostID","Waiting to verify post ID"],
  ["setting.returnOverview.postedCheckRecords","Posted. Check records"],
  ["setting.returnOverview.postingFailed","Posting failed"],
  ["setting.returnOverview.conflictingRecords","Conflicting records"],
  ["setting.returnOverview.checkRecipientAndOriginalResponse","Check recipient and original response"],
  ["setting.returnOverview.checkPost","Check post →"],
  ["setting.returnOverview.openFeedbackSheet","Open Feedback posts sheet"],
  ["setting.returnOverview.viewBreakdown","View breakdown"],
  ["setting.returnOverview.issuesWithoutASourceResponse","Issues without a source response: "],
  ["setting.returnOverview.checkThePostingRecords",". Check the posting records."],
  ["setting.returnOverview.postingRecordsToReview","Posting records to review"],
  ["setting.returnOverview.feedbackPosts","Feedback posts"],
  ["setting.returnOverview.rows","Row {row}"],
  ["setting.returnOverview.noRecoveryHistoryYet","No recovery history yet."],
  ["setting.returnOverview.feedbackByClass","Feedback by class"],
  ["setting.returnOverview.classAndResponseTab","Class and response tab"],
  ["setting.returnOverview.ungraded","Ungraded"],
  ["setting.returnOverview.returned","Posted"],
  ["setting.returnOverview.total","Total"],
  ["setting.returnOverview.manualAndAutomaticRepairs","Manual and automatic repairs"],
  ["setting.maintenance.recheckPostIDs","Recheck post IDs"],
  ["setting.maintenance.errorHistory","Error history"],
  ["setting.maintenance.formAvailabilityAndMaterials","Form availability and materials"],
  ["setting.maintenance.recheckingRepairsRecordsOnlyNothing","Rechecking repairs records only. Nothing is posted to Classroom."],
  ["setting.maintenance.bulkActionsAndMigration","Bulk actions and migration"],
  ["setting.maintenance.clearData","Clear data"],
  ["setting.maintenance.legacyGradesSource","Legacy grades (source)"],
  ["setting.maintenance.migrateBeforeClearing",". Migrate before clearing."],
  ["setting.maintenance.clear","Clear"],
  ["setting.maintenance.awaitingReview"," · Awaiting review: "],
  ["setting.maintenance.errorLog","Error log"],
  ["setting.recoveryAction.automationHistory","Automation history"],
  ["setting.recoveryAction.noResponsesNeedReview","No responses need review."],
  ["setting.recoveryAction.checkPost","Check post"],
  ["setting.recoveryAction.aPostIDExistsIf","A post ID exists. If you decide later, the next scheduled run will check it again."],
  ["setting.recoveryAction.plannedMessage","Planned message"],
  ["setting.recoveryAction.checkClassroom","Check Classroom ↗"],
  ["setting.recoveryAction.decideLater","Decide later"],
  ["setting.recoveryAction.recheckAllPostIDs","Recheck all post IDs"],
  ["setting.recoveryAction.checkClassroomHome","Check Classroom home ↗"],
  ["setting.recoveryAction.resendThisPostOnly","Resend this post only?"],
  ["setting.recoveryAction.markAsPosted","Mark as posted?"],
  ["setting.recoveryAction.couldnTConfirmTheRecovery","Couldn’t confirm the recovery result. Refresh and check before continuing. "],
  ["setting.recoveryAction.couldnTReloadSelectRefresh","Couldn’t reload. Select Refresh."],
  ["setting.settings.everythingForMigration","Everything (for migration)"],
  ["setting.settings.oneFileWithManagementSettings","One file with management settings, grading settings and grading templates. Importing replaces all three."],
  ["setting.settings.managementSettings","Management settings"],
  ["setting.settings.includesFeedbackFieldsMessageGraded","Includes feedback fields, message, graded indicator and preferred schedule. Importing replaces management settings."],
  ["setting.settings.gradingSettings","Grading settings"],
  ["setting.settings.includesDisplayedColumnsScoresComments","Saves which columns to use for display, scores and comments, plus your template choice. Does not include actual scores, comments or templates. Importing replaces grading settings."],
  ["setting.settings.gradingTemplatePack","Grading template pack"],
  ["setting.settings.includesConditionsCommentsOutputVisibility","Includes conditions, comments, output visibility and input limits. Importing adds templates. If any name already exists, nothing is imported."],
  ["setting.settings.currentSettings","Current settings"],
  ["setting.settings.saveFormsFieldsAndMessage","Save forms, fields and message together"],
  ["setting.settings.saveChanges","Save changes"],
  ["setting.settings.scheduleChangesArePendingSaving","Schedule changes are pending. Saving here won’t change automation."],
  ["setting.settings.confirmScheduleInAutomation","Confirm schedule in Automation"],
  ["setting.settings.onlySavedSettingsAreExported","Only saved settings are exported. Save your changes in management, grading and template editing first. Confirm schedules in Automation."],
  ["setting.settings.importAndExportJSON","Import and export JSON"],
  ["setting.settings.excludesRostersPostsActiveAutomation","Excludes rosters, posts, active automation, responses, grades and scheduled form closing times."],
  ["setting.settings.moveRostersResponsesGradesAnd","Move rosters, responses, grades and posting history in the spreadsheet."],
  ["setting.settings.export","Export"],
  ["setting.settings.exportType","Export type"],
  ["setting.settings.includeTheFormTemplateURL","Include the form template URL"],
  ["setting.settings.includeReminderEmailAddresses","Include reminder email addresses"],
  ["setting.settings.exportJSON","Export JSON"],
  ["setting.settings.import","Import"],
  ["setting.settings.jsonFile","JSON file"],
  ["setting.settings.turretDetectsTheFileType","Turret detects the file type. Review before applying."],
  ["setting.settings.detected","Detected:"],
  ["setting.settings.applyReviewedSettings","Apply reviewed settings"],
  ["setting.settings.cancelImport","Cancel import"],
  ["setting.legacyMigration.migrateLegacyGrades","Migrate legacy grades"],
  ["setting.legacyMigration.prepareFeedbackUsesPreviouslyImported","Prepare feedback uses previously imported values first. The old sheet stays available for review."],
  ["setting.legacyMigration.notMigrated","Not migrated: "],
  ["setting.legacyMigration.checkLegacyGrades","Check legacy grades"],
  ["setting.bulkReturn.feedbackRecords","Feedback records"],
  ["setting.bulkReturn.prepareFeedback","1  Prepare feedback"],
  ["setting.bulkReturn.gradedResponsesSaveMessagesAnd","Graded responses → Save messages and recipients to the Feedback posts sheet"],
  ["setting.bulkReturn.prepare","Prepare"],
  ["setting.bulkReturn.postToStudents","2  Post to students"],
  ["setting.bulkReturn.savedUnpostedMessagesClassroom","Saved, unposted messages → Classroom"],
  ["setting.bulkReturn.reviewPosts","Review posts"],
  ["setting.bulkReturn.changingGradesOrTemplatesAfter","Changing grades or templates after preparation won’t update saved messages."],
  ["setting.updateDirtyStatus.unsaved","Unsaved: "],
  ["setting.updateDirtyStatus.inputIsKeptWhenSwitching"," (input is kept when switching screens or refreshing)"],
  ["setting.updateDirtyStatus.showingSavedSettings","Showing saved settings"],
  ["setting.requireSaved.saveTheseStepsFirstOr","Save these steps first or choose Undo changes: "],
  ["setting.requireSaved.yourInputIsStillHere","Your input is still here."],
  ["setting.refresh.couldnTLoadSettingsSelect","Couldn’t load settings. Select Refresh status to try again. You can still stop automation."],
  ["setting.saveWithColumns.couldnTCheckResponseColumns","Couldn’t check response columns. Load the names again."],
  ["setting.saveWithColumns.resumeColumnSetupFirst","Resume column setup first."],
  ["setting.saveWithColumns.enterANewColumnName","Enter a new column name."],
  ["setting.saveWithColumns.reviewColumnsToAdd","Review columns to add"],
  ["setting.saveWithColumns.across","Across "],
  ["setting.saveWithColumns.theseColumnsWillBeAdded","These columns will be added to new response tabs."],
  ["setting.saveWithColumns.existingResponsesAndGradesAre","Existing responses and grades are kept."],
  ["setting.saveWithColumns.save","Save"],
  ["setting.saveWithColumns.settingsSaved","Settings saved."],
  ["setting.saveWithColumns.yourScheduleEditsAreStill","Your schedule edits are still here."],
  ["setting.saveAllSettings.confirmTheScheduleInAutomation","Confirm the schedule in Automation. Your edits are still here."],
  ["setting.saveAllSettings.noChangesToSave","No changes to save."],
  ["setting.saveAllSettings.settingsChangedElsewhereCheckEach","Settings changed elsewhere. Check each step and resolve conflicts before saving. Your input is still here."],
  ["setting.confirmAction.continue","Continue"],
  ["setting.actionSummary.recipientsStudentsListedOnThe","Recipients: students listed on the Feedback posts sheet (Classroom)"],
  ["setting.actionSummary.notPosted","Not posted: "],
  ["setting.actionSummary.awaitingConfirmation","Posting unconfirmed: "],
  ["setting.actionSummary.noAutomaticRetry"," (no automatic retry)"],
  ["setting.actionSummary.youCanTUndoPosts","You can’t undo posts. Check the saved messages and recipients on the Feedback posts sheet first."],
  ["setting.actionSummary.legacyGrades","Legacy grades: "],
  ["setting.actionSummary.thisPermanentlyRemovesDataRows","This permanently removes data rows. Original responses and the Feedback posts sheet are kept."],
  ["setting.actionSummary.notPosted2","Not posted: "],
  ["setting.actionSummary.errorLog","Error log: "],
  ["setting.actionSummary.thisPermanentlyClearsTheLog","This permanently clears the log. It won’t fix the underlying issues."],
  ["setting.runAction.postToStudents","Post to students"],
  ["setting.runAction.clearLegacyGrades","Clear legacy grades"],
  ["setting.runAction.clearFeedbackRows","Clear feedback rows"],
  ["setting.runAction.clearErrorLog","Clear error log"],
  ["setting.runAction.done","Done."],
  ["setting.configureSchedule.saveRecipientsInResponsesAnd","Save recipients in Responses and reminders first."],
  ["setting.configureSchedule.schedulePreparationFirstThenPosting","Schedule preparation first, then posting, then reminders."],
  ["setting.configureSchedule.thisStopsManagedAutomationCreated","This stops managed automation created by this account."],
  ["setting.configureSchedule.legacyTriggers","Legacy triggers: "],
  ["setting.configureSchedule.willAlsoBeRemoved"," will also be removed."],
  ["setting.configureSchedule.otherTriggersAndAccountsAre","Other triggers and accounts are unaffected."],
  ["setting.configureSchedule.dailyJST","Daily (JST)"],
  ["setting.configureSchedule.prepareFeedback","Prepare feedback: "],
  ["setting.configureSchedule.postToStudents","Post to students: "],
  ["setting.configureSchedule.emailReminders","Email reminders: "],
  ["setting.configureSchedule.emailRemindersOff","Email reminders: off"],
  ["setting.configureSchedule.willBeRemovedWhenSwitching"," will be removed when switching."],
  ["setting.configureSchedule.onceStartedFeedbackIsPosted","Once started, feedback is posted to students automatically."],
  ["setting.configureSchedule.stopAutomation","Stop automation"],
  ["setting.configureSchedule.updateAutomation","Update automation"],
  ["setting.configureSchedule.startAutomation","Start automation"],
  ["setting.configureSchedule.stop","Stop"],
  ["setting.configureSchedule.automationSaved","Automation saved."],
  ["setting.configureSchedule.managedAutomationStoppedLegacyTriggers","Managed automation stopped. Legacy triggers remain. Check the notes under Automation."],
  ["setting.configureSchedule.automationStopped","Automation stopped."],
  ["setting.configureSchedule.couldnTReloadAfterStopping","Couldn’t reload after stopping. Select Refresh status."],
  ["setting.profileSummary.review","Review: "],
  ["setting.inspectFile.chooseAJSONFileUp","Choose a JSON file up to "],
  ["setting.inspectFile.inSize"," in size."],
  ["setting.inspectFile.reviewTheImportedSettingsNothing","Review the imported settings. Nothing has been applied yet."],
  ["setting.applyProfile.applyImportedSettings","Apply imported settings"],
  ["setting.applyProfile.apply","Apply"],
  ["setting.applyProfile.settingsApplied","Settings applied."],
  ["setting.applyProfile.settingsAppliedSelectRefreshTo","Settings applied, but the screen couldn’t be refreshed. Select Refresh status to reload."],
  ["setting.command.youHaveUnsavedChanges","You have unsaved changes"],
  ["setting.command.closingThisWindowWillDiscard","Closing this window will discard unsaved input."],
  ["setting.command.toSaveYourChangesCancel","To save your changes, cancel and save each step."],
  ["setting.command.closeWithoutSaving","Close without saving"],
  ["setting.command.closeThisBrowserTab","Close this browser tab."],
  ["setting.command.refreshedYourInputIsStill","Refreshed. Your input is still here. You’ll see any conflicts when you save."],
  ["setting.command.loadedTheLatestData","Loaded the latest data."],
  ["setting.command.columnNamesComeFromSaved","Column names come from saved sources. Save response sources first."],
  ["setting.command.columnNamesLoaded"," column names loaded."],
  ["setting.command.columnsUpdatedForAllClasses","Columns updated for all classes."],
  ["setting.command.settingsExportedUseTheLink","Settings exported. Use the link if the download didn’t start."],
  ["setting.handleClick.undoChangesForThisStep","Undo changes for this step"],
  ["setting.handleClick.discardChangesTo","Discard changes to “"],
  ["setting.handleClick.andRestoreTheLastLoaded","” and restore the last loaded settings."],
  ["setting.handleClick.changesToThisStepDiscarded","Changes to this step discarded."],
  ["setting.handleClick.sheetOpened","Sheet opened."],
  ["setting.handleClick.selectRefreshAfterEditingYour","Select Refresh status after editing. Your input is kept."],
  ["setting.formSettingsEditor.shortLabel"," — short label"],
  ["setting.formSettingsEditor.editSettings","Edit settings: "],
  ["setting.formSettingsEditor.loadedSavedSettingsOnlyChanged","Loaded saved settings. Only changed fields will be applied to the selected forms. Other class settings are kept."],
  ["setting.formSettingsEditor.formTitleClassLabelIs","Form title ({class_label} is the short label)"],
  ["setting.formSettingsEditor.allowedDomainsOmit","Allowed domains (omit @)"],
  ["setting.formSettingsEditor.additionalEmailAddresses","Additional email addresses"],
  ["setting.formSettingsEditor.editShortClassLabels","Edit short class labels"],
  ["setting.formSettingsEditor.updatesFormAndMaterialTitles","Updates form and material titles. Response tab names stay unchanged to keep feedback history."],
  ["setting.formSettingsEditor.templateFolderAndResponseColumns","Template, folder and response columns"],
  ["setting.formSettingsEditor.template","Template: "],
  ["setting.formSettingsEditor.folder","Folder: "],
  ["setting.formSettingsEditor.emailColumn","Email column: "],
  ["setting.formSettingsEditor.nameColumn","/ Name column: "],
  ["setting.formSettingsEditor.theseApplyWhenCreatingForms","These apply when creating forms. Edit the template and choose Update from template for questions. Use Set up columns for grades and comments."],
  ["setting.formSettingsEditor.formsToUpdate","Forms to update"],
  ["setting.formSettingsEditor.saveTitlesAndTextUnder","Save titles and text under Post materials. Publication, schedules, answers and grades are kept. Changing access temporarily pauses responses, then restores the previous state."],
  ["setting.formSettingsEditor.reviewAndSaveChanges","Review and save changes"],
  ["setting.formSettingsEditor.cancelEdits","Cancel edits"],
  ["setting.templateFormInput.editTemplate","Edit template"],
  ["setting.templateFormInput.loadSavedSettings","Load saved settings"],
  ["setting.templateFormInput.formTemplateURL","Form template URL"],
  ["setting.templateFormInput.createsATemplateInThe","Creates a template in the spreadsheet folder with a required class date and fills in its URL. Add other questions and set email collection to Verified in Google Forms."],
  ["setting.templateFormInput.createAFormTemplate","Create a form template"],
  ["setting.templateFormInput.iSetSettingsResponsesCollect","I set Settings → Responses → Collect email addresses to Verified in the template"],
  ["setting.templateFormInput.checkEmailCollection","Check email collection"],
  ["setting.templateFormInput.turretChecksOnlyWhetherCollection","Turret checks only whether collection is on. Check the collection method yourself in Google Forms."],
  ["setting.materialSettingsChanges.enterANewTopicName","Enter a new topic name."],
  ["setting.materialSettingsChanges.useUpToCharactersFor","Use up to 100 characters for a topic."],
  ["setting.materialTopicSummary.keepExistingTopic","Keep existing topic"],
  ["setting.materialTopicSummary.topic","Topic: "],
  ["setting.materialTopicSummary.noneRemoveAssignedTopic"," (none, remove assigned topic)"],
  ["setting.refreshMaterialTopics.couldnTLoadTopics","Couldn’t load topics. "],
  ["setting.missingMaterialTopicsSummary.classesMissingThisTopic","Classes missing this topic: "],
  ["setting.missingMaterialTopicsSummary.turretWillCreateTheSame","Turret will create the same topic for these classes."],
  ["setting.remoteMaterialDifferencesSummary.textDifferencesInClassroom","Text differences in Classroom: "],
  ["setting.batchMaterialSaveStatus.saved","Saved"],
  ["setting.requireMaterialSettings.selectTheseClassesAndChoose","Select these classes and choose Save settings first: "],
  ["setting.updateMaterialSettingsControls.thisSavesOnlyTheTitle",". This saves only the title, text and topic."],
  ["setting.updateMaterialSettingsControls.unsavedSaveBeforePosting","Unsaved. Save before posting."],
  ["setting.scheduleInputToIso.enterADateAndTime","Enter a date and time in JST."],
  ["setting.scheduleInputToIso.invalidDateOrTime","Invalid date or time."],
  ["setting.scheduleDisplay.jst"," (JST)"],
  ["setting.parseDateInputText.useYYYYMMDDOr","Use YYYY/MM/DD or YYYY/MM/DD HH:mm."],
  ["setting.parseDateInputText.invalidDateOrTime","Invalid date or time."],
  ["setting.dateInputControl.yyyyMMDD","YYYY/MM/DD"],
  ["setting.dateInputControl.yyyyMMDDHHMm","YYYY/MM/DD HH:mm"],
  ["setting.dateInputControl.chooseFromCalendar"," — choose from calendar"],
  ["setting.validatePublishingDates.enterAFutureDateAnd","Enter a future date and time."],
  ["setting.validatePublishingDates.responseClosingMustBeAfter",". Response closing must be after scheduled publication."],
  ["setting.savePublishingDates.datesSavedInIndividualClass","Dates saved in individual class settings."],
  ["setting.individualOperations.resumeSettingsUpdate","Resume settings update"],
  ["setting.individualOperations.closeForm","Stop accepting responses"],
  ["setting.individualOperations.resumeUpdate","Resume update"],
  ["setting.individualOperations.repostMaterial","Repost material"],
  ["setting.individualOperations.openForm","Start accepting responses"],
  ["setting.individualOperations.updateFromTemplate","Update from template"],
  ["setting.individualOperations.cancelScheduledPost","Cancel scheduled post"],
  ["setting.individualOperations.applyPostingTime","Apply posting time"],
  ["setting.individualOperations.applyClosingTime","Apply closing time"],
  ["setting.individualOperations.cancelScheduledClosing","Cancel scheduled closing"],
  ["setting.individualOperations.verifyPost","Verify post"],
  ["setting.individualOperations.checkPostingStatus","Check posting status"],
  ["setting.individualOperations.deletePost","Delete post"],
  ["setting.individualOperations.loadSavedPostText","Load saved post text"],
  ["setting.managedActionLabel.scheduleMaterial","Schedule material"],
  ["setting.managedActionLabel.changeScheduledTime","Change scheduled time"],
  ["setting.managedActionLabel.setClosingTime","Set closing time"],
  ["setting.managedActionSummary.publication","Publication: "],
  ["setting.managedActionSummary.responsesClose","Responses close: "],
  ["setting.managedActionSummary.currentForm","Current form: "],
  ["setting.managedActionSummary.acceptingResponses","Accepting responses"],
  ["setting.managedActionSummary.closed","Closed"],
  ["setting.managedActionSummary.responsesOpen","Responses open: "],
  ["setting.managedActionSummary.theFormOpensAfterPublication","The form opens after publication in Classroom is confirmed."],
  ["setting.managedActionSummary.theTimerChecksAboutEvery","The timer checks about every five minutes. Closing may be delayed."],
  ["setting.managedActionSummary.keepsTheMaterialAsA","Keeps the material as a draft. Form availability and scheduled closing are unchanged."],
  ["setting.managedActionSummary.cancelsClosingOnlyPublicationStays","Cancels closing only. Publication stays scheduled. The form won’t reopen automatically."],
  ["setting.managedActionSummary.postID","Post ID: "],
  ["setting.managedActionSummary.postedAt","Posted at: "],
  ["setting.managedActionSummary.unavailable","Unavailable"],
  ["setting.managedActionSummary.permanentlyDeletesThePostOnly","Permanently deletes the post only. Responses, grades and posting records are kept."],
  ["setting.managedStage.waitingForSetup","Waiting for setup"],
  ["setting.managedStage.checkingCreation","Creation unconfirmed"],
  ["setting.managedStage.formCreated","Form created"],
  ["setting.managedStage.connectingResponses","Connecting responses"],
  ["setting.managedStage.preparingColumns","Preparing columns"],
  ["setting.managedStage.readyToShare","Ready to share"],
  ["setting.managedStage.checkingPost","Posting unconfirmed"],
  ["setting.managedStage.checkingScheduleChange","Schedule change unconfirmed"],
  ["setting.managedStage.scheduled","Scheduled"],
  ["setting.managedStage.draftMaterial","Draft material"],
  ["setting.managedStage.posted","Posted"],
  ["setting.managedStage.checkingDeletion","Deletion unconfirmed"],
  ["setting.managedStage.postDeleted","Post deleted"],
  ["setting.page.title","Title"],
  ["setting.page.postText","Post text"],
  ["setting.page.topic","Topic"],
  ["setting.page.publicationTime","Publication time"],
  ["setting.page.open","Open"],
  ["setting.page.close","Close"],
  ["setting.job.checkStatus"," — check status."],
  ["setting.publicationPanel.postNowOrScheduleMaterials","Post now or schedule materials in Classroom Classwork. Use {class_label} in the title. Opening at publication waits for confirmation. The timer checks about every five minutes and may run late."],
  ["setting.publicationPanel.createClassFormsInPrepare","Create class forms in Prepare forms."],
  ["setting.publicationPanel.repairTimer","Repair timer"],
  ["setting.publicationPanel.reloadTopics","Reload topics"],
  ["setting.publicationPanel.updateAllForms","Update all forms"],
  ["setting.publicationPanel.refreshStatus","Refresh status"],
  ["setting.mountPublicationBoard.selectMultipleClassesToEdit","Select multiple classes to edit them together at the top. Highlighted edits are unsaved."],
  ["setting.mountPublicationBoard.selectUnposted","Select unposted"],
  ["setting.mountPublicationBoard.clearSelection","Clear selection"],
  ["setting.mountPublicationBoard.saveSettings","Save settings"],
  ["setting.mountPublicationBoard.postToClasses","Post to classes"],
  ["setting.mountPublicationBoard.postsByClass","Posts by class"],
  ["setting.mountPublicationBoard.classPostsAndFormAvailability","Class posts and form availability"],
  ["setting.mountPublicationBoard.selectAllClasses","Select all classes"],
  ["setting.mountPublicationBoard.content","Content"],
  ["setting.mountPublicationBoard.classroomPost","Classroom post"],
  ["setting.mountPublicationBoard.responses","Responses"],
  ["setting.mountPublicationBoard.status","Status"],
  ["setting.mountPublicationBoard.cancel","Cancel"],
  ["setting.mountPublicationBoard.deleted","Deleted"],
  ["setting.mountPublicationBoard.scheduleCanceled","Schedule canceled"],
  ["setting.mountPublicationBoard.notPosted","Not posted"],
  ["setting.mountPublicationBoard.target","Target"],
  ["setting.mountPublicationBoard.postNow","Post now"],
  ["setting.mountPublicationBoard.atPublication","At publication"],
  ["setting.mountPublicationBoard.noClosingTime","No closing time"],
  ["setting.mountPublicationBoard.notSpecified","Not specified"],
  ["setting.mountPublicationBoard.blank","(blank)"],
  ["setting.badges.notYetOpen","Not yet open"],
  ["setting.badges.savedDataChangedReviewUnsaved","Saved data changed. Review unsaved edits."],
  ["setting.badges.form","Form"],
  ["setting.content.selectedRows","Selected rows"],
  ["setting.content.textEdited","Text edited"],
  ["setting.content.deleteText","Delete text"],
  ["setting.content.editText","Edit text"],
  ["setting.content.addText","Add text"],
  ["setting.content.title"," — title"],
  ["setting.content.suffix"," — "],
  ["setting.cell.edit"," — edit"],
  ["setting.dates.open","Open"],
  ["setting.dates.close","Close"],
  ["setting.pageStatus.alreadyPublishedTimeCanT","Already published. Time can’t be changed."],
  ["setting.pageStatus.select"," — select"],
  ["setting.pageStatus.actions"," — actions"],
  ["setting.mountPublicationBoard.restored"," restored."],
  ["setting.bulkCell.published","Published"],
  ["setting.bulkCell.noChange","No change"],
  ["setting.bulkCell.bulkEdit","Bulk edit"],
  ["setting.sync.willBeRestored"," will be restored."],
  ["setting.sync.youCanUndoApplyTo","You can undo Apply to selected rows before saving."],
  ["setting.sync.bulkInputsResetBecauseFewer","Bulk inputs reset because fewer than two classes are selected."],
  ["setting.sync.applyToSelectedRows","Apply to selected rows"],
  ["setting.sync.saveChangesToSelectedClasses","Save changes to selected classes without creating posts."],
  ["setting.sync.saveSelectedChangesAndPost","Save selected changes and post or schedule for classes with no posts yet."],
  ["setting.sync.bulkEditsPending","Bulk edits pending"],
  ["setting.sync.chooseApplyToSelectedRows","Choose Apply to selected rows"],
  ["setting.sync.postingAlsoSavesSettings","Posting also saves settings"],
  ["setting.sync.settingsChanges","Settings changes"],
  ["setting.sync.noNewPosts","No new posts"],
  ["setting.sync.existingMaterialsWonTBe","Existing materials won’t be reposted"],
  ["setting.sync.selectClasses","Select classes"],
  ["setting.mountPublicationBoard.addedToSelection"," added to selection."],
  ["setting.calendar.unpublished","Unpublished: "],
  ["setting.calendar.previousMonth","Previous month"],
  ["setting.calendar.nextMonth","Next month"],
  ["setting.calendar.today","Today"],
  ["setting.calendar.time","Time"],
  ["setting.calendar.done","Done"],
  ["setting.calendar.chooseDate","Choose date"],
  ["setting.calendar.enterTime","Enter time"],
  ["setting.calendar.chooseADate","Choose a date."],
  ["setting.calendar.selectAFutureDateAnd","Select a future date and time."],
  ["setting.calendar.chooseATimeAfterPublication"," — choose a time after publication and opening."],
  ["setting.writing.applyToSelectedRowsReplaces","Apply to selected rows replaces the text for selected classes."],
  ["setting.writing.changesTheTextOnlyTitles","Changes the text only. Titles and publication times stay unchanged."],
  ["setting.writing.postText","Post text"],
  ["setting.writing.typeAMessageToStudents","Type a message to students"],
  ["setting.writing.textVariesByClass","Text varies by class"],
  ["setting.writing.applyToList","Apply to list"],
  ["setting.writing.enterSharedText","Enter shared text."],
  ["setting.topicMenu.createTopic","+ Create topic"],
  ["setting.topicMenu.createTopic2","Create topic"],
  ["setting.topicMenu.topicName","Topic name"],
  ["setting.topicMenu.eGGeneExpression","e.g. Gene expression"],
  ["setting.topicMenu.createdOnSaveOrPost","Created on save or post confirmation. Classes with a matching topic will reuse it."],
  ["setting.topicMenu.enterToCharacters","Enter 1 to 100 characters."],
  ["setting.individual.undoUnsavedChanges","Undo unsaved changes"],
  ["setting.individual.saveSettingsOrUndoUnsaved","Save settings or undo unsaved changes first."],
  ["setting.individual.savedDataChanged","Saved data changed"],
  ["setting.individual.responsesAndGrades","Responses and grades"],
  ["setting.individual.openPost","Open post"],
  ["setting.mountPublicationBoard.appliedToListNothingSaved","Applied to list. Nothing saved or posted yet."],
  ["setting.mountPublicationBoard.noChanges","No changes."],
  ["setting.submit.theSelectionNoLongerMatches","The selection no longer matches."],
  ["setting.submit.couldnTVerifyTheSelected","Couldn’t verify the selected classes."],
  ["setting.submit.schedulePost","Schedule post"],
  ["setting.submit.updateScheduledMaterial","Update scheduled material"],
  ["setting.submit.updatePublishedSettings","Update published settings"],
  ["setting.submit.newTopicForThisClass","New topic for this class: "],
  ["setting.submit.checkThatTheSelectedForms","Check that the selected forms collect Verified email addresses."],
  ["setting.submit.reviewSettingsAndPosts","Review settings and posts"],
  ["setting.submit.reviewSettings","Review settings"],
  ["setting.submit.saveAndPostOrSchedule","Save and post or schedule"],
  ["setting.submit.working","Working"],
  ["setting.forms.loadingUpdates","Loading updates…"],
  ["setting.forms.showingPreviousData","Showing previous data."],
  ["setting.forms.couldnTGetUpdates","Couldn’t get updates."],
  ["setting.forms.retry","Retry"],
  ["setting.forms.loadingForms","Loading forms…"],
  ["setting.forms.destinationFolderURL","Destination folder URL"],
  ["setting.forms.formTitleClassLabelUses","Form title ({class_label} uses the short label below)"],
  ["setting.forms.schoolDomainsOmitEG","School domains (omit @, e.g. school.example)"],
  ["setting.forms.otherAllowedEmailAddressesE","Other allowed email addresses (e.g. test accounts)"],
  ["setting.forms.existingEmailColumn","Existing email column"],
  ["setting.forms.columnForStudentNames","Column for student names"],
  ["setting.forms.namesTrackingAnd","Names, tracking and "],
  ["setting.forms.columnsAreCreatedAutomaticallyTracking"," columns are created automatically. Tracking and posting status names are fixed. Grades and comments use the same columns across classes."],
  ["setting.forms.setUpColumns","Set up columns"],
  ["setting.forms.createFormsFromATemplate","Create forms from a template"],
  ["setting.forms.responseTabsAndTrackingColumns","Response tabs and tracking columns"],
  ["setting.forms.classLabels","Class labels"],
  ["setting.forms.chooseTheClassesFirst","Choose the classes first."],
  ["setting.forms.selectClasses","Select classes"],
  ["setting.forms.reviewCreation","Review creation"],
  ["setting.formRecords.continueSetup","Continue setup"],
  ["setting.formRecords.checkCreationResult","Check creation result"],
  ["setting.formRecords.recreateThisFormOnly","Recreate this form only"],
  ["setting.formRecords.post","Post"],
  ["setting.formRecords.editSettings","Edit settings"],
  ["setting.formRecords.publicationScheduledFor","Publication scheduled for: "],
  ["setting.formRecords.closed","Closed"],
  ["setting.formRecords.closingFailedAwaitingRetry","Closing failed, awaiting retry"],
  ["setting.formRecords.awaitingConfirmation","Awaiting confirmation"],
  ["setting.formRecords.settingsUpdateIncomplete","Settings update incomplete"],
  ["setting.formRecords.updateIncomplete","Update incomplete"],
  ["setting.formRecords.atLastCheck","At last check: "],
  ["setting.formRecords.open","open"],
  ["setting.formRecords.closed2","closed"],
  ["setting.formRecords.preparedForms","Prepared forms"],
  ["setting.formRecords.individualFeedbackHistory","Individual feedback history"],
  ["setting.formRecords.actions","Actions"],
  ["setting.formRecords.previous","Previous 50"],
  ["setting.formRecords.feedback","Feedback"],
  ["setting.formRecords.next","Next 50"],
  ["setting.formRecords.noFormsCreatedYet","No forms created yet."],
  ["setting.operationCopy.copyForNextTerm","Copy for next term"],
  ["setting.operationCopy.copiesRostersAndExportsSettings","Copies rosters and exports settings as JSON. Import the file in the copy, deploy the web app and set up automation."],
  ["setting.operationCopy.newSpreadsheetName","New spreadsheet name"],
  ["setting.operationCopy.reviewCopy","Review copy"],
  ["setting.returnHistory.manageIndividualPosts","Manage individual posts"],
  ["setting.returnHistory.individualFeedbackPosts","Individual feedback posts"],
  ["setting.returnHistory.deletingKeepsResponsesGradesAnd","Deleting keeps responses, grades and sent status. Nothing is resent."],
  ["setting.registerAllPublishingSettings.closeResponsesAfterScheduledPublication","Close responses after scheduled publication."],
  ["setting.registerAllPublishingSettings.noEligibleForms","No eligible forms."],
  ["setting.registerAllPublishingSettings.target","Target: "],
  ["setting.registerAllPublishingSettings.materialPublication","Material publication: "],
  ["setting.registerAllPublishingSettings.responsesClose","Responses close: "],
  ["setting.registerAllPublishingSettings.savesTextTopicsAndEntered","Saves text, topics and entered times per class. This won’t post, open forms or activate closing timers. Completed saves are kept if a later one fails."],
  ["setting.registerAllPublishingSettings.classesChangedSelectRefresh","Classes changed. Select Refresh status."],
  ["setting.registerAllPublishingSettings.bulkSaveComplete","Bulk save complete."],
  ["setting.formCommand.reloadSavedTimes","Reload saved times"],
  ["setting.formCommand.restoreSavedTimesForThis","Restore saved times for this class."],
  ["setting.formCommand.reload","Reload"],
  ["setting.formCommand.noEligibleFormsForScheduling","No eligible forms for scheduling."],
  ["setting.formCommand.enterTimesToApplyBlank","Enter times to apply. Blank fields stay unchanged."],
  ["setting.formCommand.saveTimes","Save times"],
  ["setting.formCommand.closeResponses","Close responses: "],
  ["setting.formCommand.savesTimesPerClassWithout","Saves times per class without posting, opening forms or activating closing timers."],
  ["setting.formCommand.save","Save"],
  ["setting.formCommand.statusChangedCheckAgain","Status changed. Check again."],
  ["setting.formCommand.selectAnAvailableAction","Select an available action."],
  ["setting.formCommand.noEditablePosts","No editable posts."],
  ["setting.formCommand.enterATitle","Enter a title."],
  ["setting.formCommand.chooseResumeSettingsUpdateFor","Choose Resume settings update for these classes first: "],
  ["setting.formCommand.bulkSave","Bulk save"],
  ["setting.formCommand.alreadySavedForAllClasses","Already saved for all classes."],
  ["setting.formCommand.noPostText","(No post text)"],
  ["setting.formCommand.savesTitlesTextAndTopics","Saves titles, text and topics for each class. Replaces individual text and updates posted and scheduled materials."],
  ["setting.formCommand.bulkClassroomSettings","Bulk Classroom settings"],
  ["setting.formCommand.applyToClasses","Apply to classes"],
  ["setting.formCommand.statusChangedCheckAgainBefore","Status changed. Check again before applying."],
  ["setting.formCommand.remainingSavesStopped"," Remaining saves stopped."],
  ["setting.formCommand.applied","Applied"],
  ["setting.formCommand.reloadPostSettings","Reload post settings"],
  ["setting.formCommand.replaceUnsavedTitlesAndText","Replace unsaved titles and text with saved values."],
  ["setting.formCommand.load","Load"],
  ["setting.formCommand.savesTheTitleTextAnd","Saves the title, text and topic. Updates posted and scheduled materials too."],
  ["setting.formCommand.savePostSettings","Save post settings"],
  ["setting.formCommand.postSettingsSaved","Post settings saved."],
  ["setting.formCommand.loadSavedSettingsForNew","Load saved settings for new forms"],
  ["setting.formCommand.replaceTheCurrentInputsWith","Replace the current inputs with the latest saved settings. Existing forms stay unchanged."],
  ["setting.formCommand.replaceEdits","Replace edits"],
  ["setting.formCommand.discardUnsavedEditsAndLoad","Discard unsaved edits and load the selected form’s settings."],
  ["setting.formCommand.cancelSettingsEdits","Cancel settings edits"],
  ["setting.formCommand.discardUnsavedFormSettings","Discard unsaved form settings."],
  ["setting.formCommand.discard","Discard"],
  ["setting.formCommand.selectFormsToUpdate","Select forms to update."],
  ["setting.formCommand.settingsAreUnchanged","Settings are unchanged."],
  ["setting.formCommand.noChange","No change"],
  ["setting.formCommand.appliesOnlyChangedFieldsKeeps","Applies only changed fields. Keeps tab names, responses, grades, post IDs and schedules. Responses pause during access changes."],
  ["setting.formCommand.saveFormSettings","Save form settings"],
  ["setting.formCommand.settingsUpdated","Settings updated"],
  ["setting.formCommand.chooseResumeSettingsUpdateFor2","Choose Resume settings update for incomplete changes. Reopen editing if there’s a conflict."],
  ["setting.formCommand.resumeEarlierSettingsUpdate","Resume earlier settings update"],
  ["setting.formCommand.keepTheCurrentClassroomTopic","Keep the current Classroom topic and resume other changes. To change the topic, choose it under Post materials after this finishes, then save."],
  ["setting.formCommand.resume","Resume"],
  ["setting.formCommand.settingsUpdateComplete","Settings update complete."],
  ["setting.formCommand.columnSetupComplete","Column setup complete."],
  ["setting.formCommand.repairPublicationAndClosingTimer","Repair publication and closing timer"],
  ["setting.formCommand.restoresChecksForScheduledPublication","Restores checks for scheduled publication and closing times."],
  ["setting.formCommand.repair","Repair"],
  ["setting.formCommand.saveClassScheduleEditsBefore","Save class schedule edits before posting."],
  ["setting.formCommand.noApplicableForms","No applicable forms."],
  ["setting.formCommand.bulkPosting","Bulk posting"],
  ["setting.formCommand.excluded","Excluded: "],
  ["setting.formCommand.confirmAndContinue","Confirm and continue"],
  ["setting.formCommand.remainingPostsStoppedCheckEach"," Remaining posts stopped. Check each class’s posting status."],
  ["setting.formCommand.couldnTRefreshStatus","Couldn’t refresh status. "],
  ["setting.formCommand.confirmedComplete","Confirmed complete"],
  ["setting.formCommand.noQuestionsAddedRemovedOr","No questions added, removed or changed"],
  ["setting.formCommand.updatedColumns","Updated columns: "],
  ["setting.formCommand.keptAtTheRight","Kept at the right: "],
  ["setting.formCommand.none","None"],
  ["setting.formCommand.removedBecauseEmpty","Removed because empty: "],
  ["setting.formCommand.originalColumnNamesKeptFor","Original column names kept for renamed questions: "],
  ["setting.formCommand.responsesPauseDuringUpdatesAnd","Responses pause during updates and return to their previous state unless closing time has passed. Deleting questions affects answers in Forms. Existing sheet data, theme, access and class titles are kept."],
  ["setting.formCommand.applyTemplateChanges","Apply template changes"],
  ["setting.formCommand.update","Update"],
  ["setting.formCommand.updatingFormAndResponseColumns"," — updating form and response columns…"],
  ["setting.formCommand.updated","Updated"],
  ["setting.formCommand.formsAndResponseColumnsUpdated","Forms and response columns updated."],
  ["setting.formCommand.createTemplate","Create template"],
  ["setting.formCommand.replaceTheEnteredURLWith","Replace the entered URL with the new template URL. Existing forms stay unchanged."],
  ["setting.formCommand.createAndReplace","Create and replace"],
  ["setting.formCommand.templateCreatedWithALesson","Template created with a class date. URL filled in. Choose Edit template to add questions and set email collection to Verified."],
  ["setting.formCommand.createWorkspace","Create workspace"],
  ["setting.formCommand.createsANewSpreadsheet","Creates a new spreadsheet."],
  ["setting.formCommand.create","Create"],
  ["setting.formCommand.spreadsheetCreated","Spreadsheet created."],
  ["setting.formCommand.copiesRostersAndExportsSettings","Copies rosters and exports settings. Import the JSON file in the copy. Responses, feedback ready to post and old form connections aren’t copied. The original stays unchanged."],
  ["setting.formCommand.copy","Copy"],
  ["setting.formCommand.reviewCopy","Review copy"],
  ["setting.formCommand.copyCompleteSaveTheJSON","Copy complete. Save the JSON file, then import it in the new spreadsheet’s Turret settings."],
  ["setting.formCommand.openNewWorkspace","Open new workspace"],
  ["setting.formCommand.allSelectedClassesAreReady","All selected classes are ready. Existing forms were skipped."],
  ["setting.formCommand.createNew","Create new"],
  ["setting.formCommand.resumeSetup","Resume setup"],
  ["setting.formCommand.checkAndResume","Check and resume"],
  ["setting.formCommand.recreate","Recreate"],
  ["setting.formCommand.skipReady","Skip (ready)"],
  ["setting.formCommand.readyFormsStayUnchangedIncomplete","Ready forms stay unchanged. Incomplete forms resume with saved settings."],
  ["setting.formCommand.nameTrackingAnd","{name}, Turret records and "],
  ["setting.formCommand.columnsAreCreatedAutomatically"," columns are created automatically."],
  ["setting.formCommand.checkGradeAndCommentColumns","Check grade and comment columns in Set up columns."],
  ["setting.formCommand.preparesUnpublishedFormsAndResponse","Prepares unpublished forms and response tabs. Posting materials is a separate action."],
  ["setting.formCommand.recreate2","Recreate: "],
  ["setting.formCommand.checkThatThePreviousCreation","Check that the previous creation process has ended and no matching form exists in the Drive folder. Turret checks again and reuses any form it finds."],
  ["setting.formCommand.prepareForms","Prepare forms"],
  ["setting.formCommand.preparing"," — preparing…"],
  ["setting.formCommand.couldnTFindAnExisting","Couldn’t find an existing form. Review the creation details."],
  ["setting.formCommand.setupIsIncompleteChooseContinue","Setup is incomplete. Choose Continue setup."],
  ["setting.formCommand.preparedUnfinishedFormsAndResponse","Prepared unfinished forms and response tabs. Ready forms were skipped. Continue to Set up columns."],
  ["setting.formCommand.checkThatNoMatchingForm","Check that no matching form exists in the Drive folder and the previous process has ended. Wait and check again in case the form appears."],
  ["setting.formCommand.turretWillCheckAgainAnd","Turret will check again and reuse any matching form. Only if none exists will it recreate this form from saved settings. Other classes stay unchanged."],
  ["setting.formCommand.confirmMissingAndRecreate","Confirm missing and recreate"],
  ["setting.formCommand.formAndResponseTabReady","Form and response tab ready."],
  ["setting.formCommand.resultsUpdated","Results updated."],
  ["setting.formCommand.saveIndividualSchedulesFirst","Save individual schedules first."],
  ["setting.formCommand.confirm","Confirm: "],
  ["setting.formCommand.complete"," complete."],
  ["setting.confirmScope","I checked the targets and what will change"],
  ["setting.loading","Loading settings and sheets…"],
  ["setting.checking","Checking saved settings"],
  ["setting.switchLanguage","Switch to Japanese"],
  ["setting.about","About Turret and license"],
  ["setting.reuseIntro","Enter a name, create the spreadsheet, then select your settings JSON file."],
  ["setting.license","MIT License"],
  ["setting.footer","Classroom automation"],
  ["setting.weekdays","Sun Mon Tue Wed Thu Fri Sat"],
  ["setting.getStudents","Classes and students (Get or refresh students)"],
  ["setting.linkClasses","Prepare forms (check class mappings)"],
  ["setting.required","Before starting, complete these settings. "],
  ["setting.checkSettings","Check settings recovery and run the preflight check."],
  ["setting.clearRows","Clear data rows in the Feedback posts sheet."],
  ["setting.rows","Rows"],
  ["setting.clearUnsent","Unposted rows will be deleted too. Post them first. Deleted rows are not automatically recreated. You can’t undo this."],
  ["setting.keepPosts","Responses, grades, Classroom posts, post ID history and error history are kept. Clearing stops if any feedback is unresolved. Check posts and records in Manage."],
  ["setting.stale","Data changed after review. Select Refresh status and check the targets and content again."],
  ["setting.unresolved","You cannot clear unresolved feedback. Check posts and records in Manage."],
  ["setting.permissions","Check the account and its permissions."],
  ["setting.invalid","Check your input and selection."],
  ["setting.limit","Usage limit reached. Wait and check posting status before trying again."],
  ["setting.failure","Couldn’t confirm the result. Select Refresh status and check what happened. Don’t retry a post until you know whether it was posted."],
  ["setting.conflict","Don’t resend. Check the records in Manage."],
  ["setting.verify","In Manage → Maintenance, recheck post IDs."],
  ["setting.unknown","In Manage, choose Check post. If unsure, choose Decide later."],
  ["setting.postError","Check Classroom permissions and recipient."],
  ["setting.saveAgain","Save the row again in Grading."],
  ["setting.duplicate","Choose the response in Grading."],
  ["setting.date","Check dates on the response sheet."],
  ["setting.mapping","Check response and class mappings."],
  ["setting.roster","Check the roster and class."],
  ["setting.body","Check the message settings."],
  ["setting.header","Check the response tab headers."],
  ["setting.other","Cause unknown. Check Manage."],
  ["setting.runAttention","Check run history and error history."],
  ["setting.readFailed","Load failed. Select Refresh status to try again."],
  ["setting.saveFailed","Save failed. Check your settings."],
  ["setting.sheetsReady","Sheets ready."],
  ["setting.sheetsFirst","Start by preparing the sheets."],
  ["setting.rosterReady","Students imported: "],
  ["setting.rosterFirst","Get and check students for the selected classes."],
  ["setting.connected","Responses connected."],
  ["setting.connect","Use Prepare forms to connect responses."],
  ["setting.mapped","Mappings: "],
  ["setting.mapFirst","Get students, then check the class for each form in the mappings sheet."],
  ["setting.previewReady","Message saved. Check the preview."],
  ["setting.unknownToken","Check the placeholders."],
  ["setting.write","Write the message to students."],
  ["setting.running","Check the active schedule below."],
  ["setting.start","Choose times and review before starting."],
  ["setting.checkForms","Check incomplete forms, updates and class mappings."],
  ["setting.readyForms","Responses connected."],
  ["setting.newForms","Prepare class forms from a template."],
  ["setting.resetStatus","Only for a confirmed failure, fix the cause, check recipient and text, and confirm there is no Classroom post. Then reset that row. Sheet / column / value"],
  ["setting.restore","Settings recovery needed"],
  ["setting.compare","Couldn’t read saved settings."],
  ["setting.stopFirst","Stop automation and compare settings with the backup."],
  ["setting.reviewPosts","Check posts"],
  ["setting.noRetry","Automatic retries are blocked."],
  ["setting.reviewAction","In Manage, select Check post. Mark existing posts as posted. Resend only after confirming there’s no post."],
  ["setting.postingFailed","Posting failed"],
  ["setting.postingCause","Check recipients and permissions."],
  ["setting.legacyError","Legacy migration failed"],
  ["setting.checkLegacy","Check students, mappings and messages."],
  ["setting.repairLegacy","Run the preflight check. Match existing posts before resuming migration."],
  ["setting.writeback","Response status updates"],
  ["setting.past","Includes resolved issues."],
  ["setting.repairWrite","Check tab names, status columns and permissions, then prepare feedback to sync matched rows."],
  ["setting.pastErrors","Error history"],
  ["setting.old","Historical count, including resolved errors."],
  ["setting.compareRows","Check dates and rows. Clearing the log doesn’t fix issues."],
  ["setting.checkReminders","Check reminders"],
  ["setting.confirmReminder","Check recipients, times and recent activity in Automation."],
  ["setting.lastRun","Review recent runs"],
  ["setting.runIssue","A recent run needs attention."],
  ["setting.checkLogs","Compare Automation with Apps Script executions and error history."],
  ["setting.runMissing","Run history unavailable"],
  ["setting.checkApps","Check Apps Script executions."],
  ["setting.reminderNotice","Check recipients, the reminder trigger and run history. If delivery is uncertain, check sent mail. Don’t resend today."],
  ["setting.initialFormState","New forms start unpublished."],
  ["setting.repair","Automatic repair"],
  ["setting.record","Marked as posted"],
  ["setting.resent","Resent"],
  ["setting.recoveryWarning","Settings could not be loaded safely. Empty inputs may be missing saved data. Compare with your JSON backup before saving."],
  ["setting.overviewFailed","Check settings, response columns and access, then select Refresh."],
  ["setting.publicationWarning","Check the material status in Post materials."],
  ["setting.blocked","Don’t resend or edit the status. Compare the original response, roster, recipient, Classroom post and posting record."],
  ["setting.automationImpact","Reminders can’t run alone. Automation prepares and posts feedback to students every day."],
  ["setting.restoreAlert","Stop automation and check internal settings and the JSON backup."],
  ["setting.rowSuffix","Row {row}"],
  ["setting.diagnose.columns"," columns"],
  ["setting.diagnose.missingColumns","Missing columns: "],
  ["setting.diagnose.checkYourColumnSettingsOr","Check your column settings or the sheet headers."],
  ["setting.diagnose.duplicateColumns","Duplicate columns: "],
  ["setting.diagnose.resolveDuplicateColumnNames","Resolve duplicate column names."],
  ["setting.diagnose.columnOrder"," column order"],
  ["setting.diagnose.theColumnOrderOrCount","The column order or count differs from saved settings."],
  ["setting.diagnose.backUpDataFirstThen","Back up data first, then compare settings and headers."],
  ["setting.diagnose.savedSettings","Saved settings"],
  ["setting.diagnose.aSettingsReadFailed","A settings read failed."],
  ["setting.diagnose.compareSettingsAndBackupBefore","Compare settings and backup before saving."],
  ["setting.diagnose.setup","Setup"],
  ["setting.diagnose.saveEachSetupStep","Save each setup step."],
  ["setting.diagnose.messagePlaceholders","Message placeholders"],
  ["setting.diagnose.choosePlaceholdersFromTheSuggestions","Choose placeholders from the suggestions."],
  ["setting.diagnose.students","Students"],
  ["setting.diagnose.noMatchingStudents","No matching students."],
  ["setting.diagnose.selectClassesAndImportStudents","Select classes and import students."],
  ["setting.diagnose.classMappings","Response mapping"],
  ["setting.diagnose.aSourceSheetHasMultiple","A source sheet has multiple assignments."],
  ["setting.diagnose.keepOneMappingPerSheet","Keep one mapping per sheet."],
  ["setting.diagnose.legacyGrades","Legacy grades"],
  ["setting.diagnose.legacyGradeColumns","Legacy grade columns"],
  ["setting.diagnose.checkMappedFieldsAndFinish","Check mapped fields and finish migration before changing them."],
  ["setting.diagnose.feedbackPosts","Feedback posts"],
  ["setting.diagnose.feedbackColumns","Feedback columns"],
  ["setting.diagnose.noDataRowsPreparingFeedback","No data rows. Preparing feedback updates the headers for the current settings."],
  ["setting.diagnose.formConnectionAndFeedbackRequirements","Form connection and feedback requirements"],
  ["setting.diagnose.checkResponseTabsTrackingColumns","Check response tabs, tracking columns, mappings and access."],
  ["setting.diagnose.row","Row {row}"],
  ["setting.diagnose.checkStudentsMappingsAndThe","Check students, mappings and the affected row."],
  ["setting.diagnose.invalidSourceResponse","Invalid source response."],
  ["setting.diagnose.couldnTVerifyTheSource","Couldn’t verify the source response."],
  ["setting.diagnose.checkTheResponseAndSaved","Check the response and saved grades in Grading."],
  ["setting.diagnose.alreadyReturnedOrTheSaved","Already posted or the saved recipient no longer matches the source."],
  ["setting.diagnose.compareTheFeedbackSheetAnd","Compare the Feedback posts sheet and existing posts."],
  ["setting.diagnose.theStudentOrClassCannot","The student or class cannot be identified uniquely."],
  ["setting.diagnose.theRecipientDoesnTMatch","The recipient doesn’t match the roster."],
  ["setting.diagnose.thisStudentIsExcludedFrom","This student is excluded from the class roster."],
  ["setting.diagnose.checkTheStudentIDAnd","Check the student ID and course ID."],
  ["setting.diagnose.theNameOrGeneratedMessage","The name or generated message is empty."],
  ["setting.diagnose.checkTheMessagePlaceholdersAnd","Check the message, placeholders and student name."],
  ["setting.diagnose.checkThePostingResult","Check the posting result."],
  ["setting.diagnose.compareClassroomPostsWithThe","Compare Classroom posts with the intended recipients."],
  ["setting.diagnose.readyToPost","Ready to post"],
  ["setting.diagnose.multipleFeedbackRowsReferTo","Multiple feedback rows refer to the same response."],
  ["setting.diagnose.checkWhetherFeedbackWasPosted","Check whether feedback was posted and resolve duplicate rows."],
  ["setting.diagnose.theSavedRecipientIsIncomplete","The saved recipient is incomplete."],
  ["setting.diagnose.checkCourseAndStudentIDs","Check course and student IDs on the Feedback posts sheet."],
  ["setting.diagnose.awaitingLegacyMigration","Awaiting legacy migration"],
  ["setting.diagnose.formResponseSheets","Form response sheets"],
  ["setting.diagnose.noSheetsMatchTheConfigured","No sheets match the configured prefix."],
  ["setting.diagnose.checkTheSheetNamePrefix","Check the sheet name prefix."],
  ["setting.diagnose.connectionAndColumns"," connection and columns"],
  ["setting.diagnose.accessibleWithAllRequiredColumns","Accessible with all required columns."],
  ["setting.diagnose.couldnTVerifyThePosting","Couldn’t verify the posting record."],
  ["setting.diagnose.compareWithClassroomPostingHistory","Compare with Classroom posting history."],
  ["setting.diagnose.awaitingPreparation","Awaiting preparation"],
  ["setting.diagnose.formAccess","Form access"],
  ["setting.diagnose.checkSourceURLAccessAnd","Check source URL, access and column settings."],
  ["setting.diagnose.gradeConversion","Grade conversion / "],
  ["setting.diagnose.unmatchedOriginalValuesWillAppear"," unmatched. Original values will appear in feedback."],
  ["setting.diagnose.keepTheOriginalValuesOr","Keep the original values or add them to the conversion table."],
  ["setting.diagnose.preflightLimit","Preflight limit"],
  ["setting.diagnose.checkedUpToCandidatesAnd","Checked up to 500 candidates and 5,000 data rows. Some rows are unchecked."],
  ["setting.diagnose.organizeOlderDataAndCheck","Organize older data and check smaller batches."],
  ["setting.diagnose.currentCandidates","Current candidates"],
  ["setting.diagnose.noOutstandingGradedResponsesOr","No graded responses awaiting preparation or feedback ready to post found."],
  ["setting.diagnose.checkResponsesTheGradedIndicator","Check responses, the graded indicator and processing status."],
  ["setting.import.responseSpreadsheetURL","Response spreadsheet URL"],
  ["setting.import.formTemplateURL","Form template URL"],
  ["setting.import.reminderRecipients","Reminder recipients"],
  ["setting.import.replaceManagementSettingsFields","Replace management settings. Fields: "],
  ["setting.import.messageLength",". Message length: "],
  ["setting.import.characters"," characters. "],
  ["setting.import.willAlsoBeReplaced"," will also be replaced."],
  ["setting.import.formURLsAndReminderRecipients","Form URLs and reminder recipients are kept."],
  ["setting.import.stopAutomationBeforeApplyingImporting","Stop automation before applying. Importing won’t start it."],
  ["setting.import.replaceGradingSettingsTemplate","Replace grading settings. Template: "],
  ["setting.import.none","none"],
  ["setting.import.saveGradingEditsFirstReopen","Save grading edits first. Reopen Grading after import and check columns."],
  ["setting.import.thisTemplateIsnTAvailable","This template isn’t available here. Import the template pack too."],
  ["setting.import.gradingTemplates","Grading templates: "],
  ["setting.import.break",". "],
  ["setting.import.replaceAllExistingTemplates","Replace all existing templates."],
  ["setting.import.addTemplatesDuplicateNamesAre","Add templates. Duplicate names are not allowed."],
  ["setting.import.saveTemplateEditsBeforeImporting","Save template edits before importing. Reload from the sheet afterwards."],
  ["setting.timer.couldnTStartThePublication","Couldn’t start the publication timer. Choose Repair timer."],
  ["setting.timer.theTimerStartsWhenYou","The timer starts when you schedule a post or closing time."],
  ["setting.timer.useTheAccountAndSpreadsheet","Use the account and spreadsheet that set the closing timer."],
  ["setting.timer.checkingPublicationAndFormTimes","Checking publication and form times about every five minutes. Execution may be delayed."],
  ["setting.timer.timerMissingChooseRepairTimer","Timer missing. Choose Repair timer."],
  ["setting.warning.confirmRecipientsAgainUnderSettings","Confirm recipients again under Settings → Automation. Choose Update automation."],
  ["setting.warning.reminderTriggerMissingChooseUpdate","Reminder trigger missing. Choose Update automation."],
  ["setting.warning.reminderHistoryUnavailableRetriesAre","Reminder history unavailable. Retries are blocked. Check run history and sent mail."],
  ["setting.warning.reminderDeliveryUncertainNoMore","Reminder delivery uncertain. No more attempts today."],
  ["setting.warning.reminderFailed","Reminder failed."],
  ["setting.warning.theLastReminderDidnT","The last reminder didn’t run."],
  ["setting.warning.timesAreInJSTTasks","Times are in JST. Tasks run within the selected hour."],
  ["setting.warning.otherAccountsTriggersAreHidden","Other accounts’ triggers are hidden. Assign one owner and have other owners stop their old triggers."],
  ["setting.warning.onlyTheOwnerCanStart","Only the owner can start, update or stop this automation."],
  ["setting.warning.theSavedAndActiveSchedules","The saved and active schedules differ. Choose Update automation."],
  ["setting.warning.inactiveTriggersRemainChooseUpdate","Inactive triggers remain. Choose Update automation or Stop automation to retry removal."],
  ["setting.warning.triggerMissingChooseUpdateAutomation","Trigger missing. Choose Update automation to restore it."],
  ["setting.warning.recentActivityUnavailable","Recent activity unavailable."],
  ["setting.warning.legacy","Legacy triggers: {count}. Confirm replacement when switching."],
  ["setting.exportKind1","Grade export · All"],
  ["setting.exportKind2","Exports settings, class dates and corrections. Import creates a new preset."],
  ["setting.exportKind3","Grade export · Layout and mapping"],
  ["setting.exportKind4","Exports columns, order and class mappings."],
  ["setting.exportKind5","Grade export · Correction rules"],
  ["setting.exportKind6","Exports class dates, corrections and response decisions. Review conflicts before merging."],
  ["setting.restoreGuide","Stop automation under Settings → Automation. Compare settings and backup, then follow the recovery steps in docs/setup.md."],
  ["setting.configInvalid","Check form connections, columns, message and placeholders."],
  ["setting.legacyInvalid","Legacy grade columns are missing or duplicated."],
  ["setting.unavailable","Couldn’t load response status."],
  ["setting.sourceUnavailable","Couldn’t read the response spreadsheet."],
  ["setting.unmappedField","No field matches the placeholder “{field}”."],
  ["setting.formNotice","Check Settings → Responses → Collect email addresses in each form. It must be set to Verified. Turret can’t detect this method."],
  ["setting.staleConfig","Settings changed. Refresh and check again."],
  ["setting.staleRows","The selected data changed. Refresh and check the count and content."],
  ["setting.classesUpdated","Classes updated. Enter 1 under Sync (1) for each class to include."],
  ["setting.classesSorted","Classes sorted."],
  ["setting.studentsSorted","Students sorted. Enter 1 under Exclude (1) to keep students excluded after a refresh."],
  ["setting.prepared","Preparation complete. Check the Feedback posts sheet and errors. No feedback was posted."],
  ["setting.dataCleared","Cleared the data rows in “{name}”."],
  ["setting.mappingUpdated","Mappings updated: {count}. Existing assignments and notes are kept."],
  ["setting.emptyClasses","No classes. Existing students are kept."],
  ["setting.noSync","No classes selected. In Classes, enter 1 under Sync (1) for each class to include. The existing roster is unchanged."],
  ["setting.rosterUpdated","Roster updated. Included: {included}. Excluded: {excluded}."],
  ["setting.deliverySummary","Posted: {posted}. Errors: {errors}. Review: {review}. Remaining: {remaining}. Check the records in Manage."],
  ["setting.repairSummary","Records repaired: {fixed}. On hold: {review}. Nothing posted."],
  ["setting.marked","Marked as posted. Nothing was resent."],
  ["setting.postedOne","Resent this post only."],
  ["setting.checkAgain","Check Classroom and the posting record before continuing."],
  ["setting.timerFailed","Couldn’t check timer status."],
  ["setting.intakeFailed","Check form availability and timer status."],
  ["setting.formMissing","Turret couldn’t find the form it created. Wait a moment and check again. If the previous run has ended and there is no form in the destination folder, choose “Recreate this form only.”"],
  ["setting.formStopped","Form setup incomplete. Refresh status and check the form and response tab."],
  ["setting.checkHeaders","Some column names could not be loaded. Check response connections, tab names and permissions."],
  ["setting.verifyCopy","Check the copy. Review new responses, rosters and remaining tabs before retrying."],
  ["setting.formName","Form name"],
  ["setting.materialName","Material title"],
  ["setting.materialText","Material text"],
  ["setting.topicLabel","Topic"],
  ["setting.shortLabel","Class label"],
  ["setting.domains","Allowed domains"],
  ["setting.emails","Allowed email addresses"],
  ["setting.remoteTitle","Classroom title"],
  ["setting.remoteBody","Classroom text"],
  ["setting.empty","(blank)"],
  ["setting.checkColumns","Compare column settings with the actual headers. Check for missing or duplicate columns."],
  ["setting.ownerCheck","Check triggers and automation status using the account that set up automation."],
  ["setting.reviewBlocked","Don’t resend. Check recipients, posts and records in Manage."],
  ["setting.importFailed","Check the file type and contents, then refresh status."],
  ["setting.checkWindow","Check publication and form availability times in JST."],
  ["setting.opened","Opened “{label}”. Select Refresh status after editing."],
  ["setting.example.studentName","Student name"],
  ["setting.example.studentLookup","Student name from the roster"],
  ["setting.example.exampleName","Alex Sample"],
  ["setting.example.className","Class name"],
  ["setting.example.destination","Destination class"],
  ["setting.example.sampleClass","Sample class"],
  ["setting.example.course","Classroom course ID"],
  ["setting.example.id","Course ID from the class list"],
  ["setting.example.number","Post number"],
  ["setting.example.sourceNumber","Feedback row number"],
  ["setting.example.missingConversion","(No conversion)"],
  ["setting.example.column","Form column “{column}”"],
  ["setting.example.value","Sample answer for “{column}”"],
  ["setting.formUpdate.added","Add: "],
  ["setting.formUpdate.changed","Change: "],
  ["setting.formUpdate.removed","Remove: "],
  ["setting.formUpdate.intro","Description or section"],
  ["setting.formUpdate.description","Change the form description"],
  ["setting.formUpdate.skip","Validation, question images, option images and shuffling are not synced. Existing settings stay in place. Configure new questions in each form as needed."],
  ["setting.formUpdate.doNotEdit","Don’t edit the template, class forms or response sheets during the update."],
  ["setting.historyMissing"," Check error history in Manage → Maintenance."],
  ["setting.runErrors"," New errors: {count}. Check Manage → Maintenance."],
  ["setting.runCounts","Complete: {done}. On hold: {held}. Remaining: {left}."],
  ["setting.columnsPurpose","Choose columns for feedback messages here. Choose which columns to display and edit in Grading."],
  ["setting.savedData","Settings saved. Existing data kept."],
  ["setting.jsonSaved","Settings applied. Review each screen. Automation hasn’t been started."],
  ["setting.repairTimer","Timer unavailable. Use the owner account and choose Repair timer."],
  ["setting.intakeConnection","Connection failed. Check form access and availability."],
  ["setting.folderCheck","Check the destination folder."],
  ["setting.waitingForTab","Waiting for the response tab. Choose Continue setup to check again."],
  ["setting.classCount",{"by":["count"],"forms":{"one":"{count} class","other":"{count} classes"}}],
  ["setting.rowCount",{"by":["count"],"forms":{"one":"{count} row","other":"{count} rows"}}],
  ["setting.selectedClasses",{"by":["count"],"forms":{"one":"{count} class selected","other":"{count} classes selected"}}],
  ["setting.truncated","(Preview truncated)"],
  ["setting.missingColumn"," missing this column. Choose the question again, or select Create new for an added column."],
  ["setting.migrationRemaining"," · Still to migrate: "],
  ["setting.postRemaining"," · Not posted: "],
  ["setting.reviewRecord","Check the recipient and text in Classroom. Only correct the record if the post exists. Choose Decide later to close. Resume in Manage → Check post."],
  ["setting.addMissing",", only missing columns will be added. "],
  ["setting.recheckBeforePosting","The unposted count is an estimate. Turret checks again before posting and skips changed recipients and conflicting records."],
  ["templates.copy.columnCount","Line {line}: expected 8 columns (slots 1–5 and outputs 1–3), found {count}."],
  ["templates.copy.moveRuleUp","Move rule {n} up"],
  ["templates.copy.moveRuleDown","Move rule {n} down"],
  ["templates.copy.useRule","Use rule {n}"],
  ["templates.copy.showRuleConditions","Show conditions for Output {k} in rule {n}"],
  ["templates.copy.position","Row {row}, {column}"],
  ["scoring.copy.lockSlot1","Lock entry for Slot 1"],
  ["scoring.copy.lockSlot2","Lock entry for Slot 2"],
  ["scoring.copy.lockSlot3","Lock entry for Slot 3"],
  ["scoring.copy.lockSlot4","Lock entry for Slot 4"],
  ["scoring.copy.lockSlot5","Lock entry for Slot 5"],
  ["setting.export.sessionCount","Sessions: {count}"],
  ["setting.export.classHeading","Class"],
  ["setting.export.classesHeading","Classes"],
  ["setting.sync.postCounts","Post now: {now} · Schedule: {scheduled}"],
  ["setting.sync.updateCount",{"by":["count"],"forms":{"one":"Also updating {count} existing post or schedule","other":"Also updating {count} existing posts or schedules"}}],
  ["common.duplicateTemplate","Template {index} has a name that already exists in Turret or elsewhere in the file. Nothing was imported. Rename it, then import the file again."],
  ["setting.mountPublicationBoard.undoLastEdit","Undo last bulk edit"],
  ["common.recovery.ACCESS_PUBLISH","This form’s publishing mode isn’t supported. Check its publishing settings in Google Forms."],
  ["common.recovery.ACCESS_REVIEW","Turret couldn’t verify who can respond. Compare the intended audience with the response permissions in Google Forms."],
  ["common.recovery.ACCESS_ROSTER","Some students may lack access. Compare the roster with the allowed audience."],
  ["common.recovery.ACTION_CONFIRM","Confirmation pending. Check the target and confirm the action."],
  ["common.recovery.ACTION_SELECT","Action unavailable. Refresh and select an available action."],
  ["common.recovery.MIGRATION_ACTIVE","Spreadsheet migration is incomplete. In Manage, check the migration and resume or restore the spreadsheet."],
  ["common.recovery.MIGRATION_RELOAD","This page predates migration. Keep a copy of your draft, reload, and check the grade columns."],
  ["common.recovery.MIGRATION_CHANGED","The spreadsheet, settings or backup could not be verified. Check the original and backup before running the migration check again."],
  ["common.recovery.MIGRATION_STOP","Stop automation and scheduled tasks. Check the Apps Script triggers for every account that manages Turret and remove any that remain before migration."],
  ["common.recovery.MIGRATION_PROTECTED","A sheet or range is protected. Check the protection settings with the spreadsheet owner."],
  ["common.recovery.MIGRATION_LAYOUT","Check for duplicate sheet names, mixed languages and unexpected headers. Keep response sheets connected."],
  ["common.recovery.MIGRATION_SOURCE","Check the response links, class mapping and recipients. Automatic migration only supports responses in this spreadsheet."],
  ["common.recovery.MIGRATION_PENDING","Check unfinished updates, schedules, grading and unconfirmed posts in the old version. Send or clear prepared but unsent feedback in the old version. If you cannot verify the greeting, message or posting result, keep the post on hold. Do not resend it."],
  ["common.recovery.MIGRATION_STATUS","A status is unknown. Check the response, grade and posting records in the old version."],
  ["common.recovery.MIGRATION_FORMULA","Check formulas that reference sheets to be renamed, including indirect references. Turret will leave custom formulas intact."],
  ["common.recovery.MIGRATION_BACKUP","Could not verify the backup. Check the spreadsheet copy and settings file in My Drive."],
  ["common.recovery.APP_BUSY","Another operation is running. Wait, then check the latest status."],
  ["common.recovery.APP_FILES","Some parts of the page are missing. In Apps Script, update Scoring.html and Setting.html to the same release."],
  ["common.recovery.AUTOMATION_READ","Turret couldn’t read the automation settings. Check the account that manages automation and its existing triggers."],
  ["common.recovery.AUTOMATION_READY","Automation is not ready. Check setup progress and preflight results."],
  ["common.recovery.AUTOMATION_SAVE","Turret couldn’t confirm that automation settings were saved. Select Refresh status to check the settings and whether automation is running."],
  ["common.recovery.COPY_SAVE","The copy was initialized, but its completion record is unconfirmed. Do not copy again. Check the copy and its record."],
  ["common.recovery.BOOK_COPY","Before copying again, check the copy in Drive. Verify its ID, roster, new responses and remaining tabs. Leave the original unchanged."],
  ["common.recovery.BOOK_CREATE","Creation unverified. Check Drive for the spreadsheet before creating another."],
  ["common.recovery.BOOK_NAME","Invalid spreadsheet name. Use 1–100 characters."],
  ["common.recovery.BOOK_SEPARATE","Use a separate Apps Script project. Add the five English files and, if needed, one language pack. Import your settings JSON there."],
  ["common.recovery.CLEAR_CHECK","Turret couldn’t confirm what was cleared. Check the sheet before trying to clear it again."],
  ["common.recovery.CLASS_FETCH","The list hasn’t been loaded. Select Get or refresh under Settings → Classes and students."],
  ["common.recovery.CLASS_HEADERS","Class list structure changed. Check the original headers."],
  ["common.recovery.CLASS_KEYS","Turret can’t identify the class. Check for blanks and duplicates, and use course IDs for classes with the same name."],
  ["common.recovery.CLASS_RESPONSE","Invalid class list. Keep existing records and check class names and IDs in Classroom."],
  ["common.recovery.CLASS_SELECT","No class selected. In the Classes sheet, enter 1 in the Sync (1) column for each class to use."],
  ["common.recovery.CLOSE_VERIFY","Closing failed. Check the form and stop accepting responses manually if needed."],
  ["common.recovery.COLUMN_CHOICES","Invalid choices. Use up to 30 text options of 150 characters each."],
  ["common.recovery.COLUMN_EXTRA","Invalid extra columns. Use up to 50 columns with names of 1–150 characters."],
  ["common.recovery.COLUMN_MANUAL","No response tabs created by Turret were found. For sheets you linked manually, add columns in the spreadsheet."],
  ["common.recovery.COLUMN_NAME","Invalid or duplicate header. Check question names and existing headers for gaps or conflicts."],
  ["common.recovery.COLUMN_REFRESH","Response columns changed. Reload available headers."],
  ["common.recovery.COLUMN_REQUIRED","Check the question, email, name and status columns against the current settings."],
  ["common.recovery.COLUMN_RESERVED","Reserved column. Avoid system fields and keep extra columns separate from questions."],
  ["common.recovery.COLUMN_RESUME","Column setup incomplete. Resume column setup and verify the result."],
  ["common.recovery.CONFIG_CHECK","Save unverified. Reload recovery status and compare the affected settings before retrying."],
  ["common.recovery.CONFIG_MIGRATION","Migration is unverified. Keep the old sheet and compare both versions."],
  ["common.recovery.CONFIG_READ","Saved settings are unreadable. Keep the old settings and restore from a settings file or internal backup."],
  ["common.recovery.CONFIG_RESTORE","Recovery is incomplete. Stop automation and compare stored settings with the backup."],
  ["common.recovery.CONFIG_SIZE","Settings too large. Reduce response sources or feedback fields to fit within 8,000 UTF-8 bytes."],
  ["common.recovery.CONFIG_STEP","Fields do not match this step. Reopen the correct step and save only its fields."],
  ["common.recovery.CONNECT","No Turret spreadsheet is connected. In the existing spreadsheet, choose Turret → Open settings. Create a new spreadsheet only if you don’t have one."],
  ["common.recovery.EMAIL_COLLECTION","Email collection is off. Manually select Verified in the relevant form and check the setting."],
  ["common.recovery.EXPORT_SIZE","Export too large. Export sections separately or reduce the content."],
  ["common.recovery.FIELD_FIXED","Fixed column names have changed. Keep the original headers for Posting status and Feedback message."],
  ["common.recovery.FIELD_KEY","Invalid field key. Use a unique, nonreserved key starting with a letter or underscore, followed by letters, digits or underscores."],
  ["common.recovery.FIELD_REQUIRED","Check the required column names, field types and response headers."],
  ["common.recovery.FIELD_SCORE","The column that marks work as graded is missing. In Set up columns, add it under Fields to include in feedback."],
  ["common.recovery.FOLDER_ACCESS","Folder unavailable. Check its location and access in Drive."],
  ["common.recovery.FORM_BATCH","Invalid selection size. Select 1–100 items."],
  ["common.recovery.FORM_CHUNK","The update is incomplete. Resume it, then check that the form accepts responses as intended."],
  ["common.recovery.FORM_DEST","Invalid destination. Check the form and folder URLs or IDs."],
  ["common.recovery.FORM_EXTERNAL","The form doesn’t match the update you reviewed. Check for edits made outside Turret, then check the questions, response columns and whether the form accepts responses."],
  ["common.recovery.FORM_FIELDS","Invalid form details. Check required fields and length limits."],
  ["common.recovery.FORM_FIND","Turret couldn’t confirm that the form was created. Do not recreate it. Check the form ID in Drive against its creation record."],
  ["common.recovery.FORM_GATE","Finish form setup and any pending updates, then check the post before continuing."],
  ["common.recovery.FORM_PATTERN","Include the class label placeholder in the form name."],
  ["common.recovery.FORM_PLAN","Turret can’t verify the update. Compare the questions in the template and the class form. Check whether the form is accepting responses."],
  ["common.recovery.FORM_RECORD","Creation record not found. Refresh creation history and reselect the form."],
  ["common.recovery.FORM_RESUME","Form update pending. Resume and complete it before proceeding."],
  ["common.recovery.GRADE_ADJUST","Invalid adjustment. Check the original response, class, date and assigned session."],
  ["common.recovery.GRADE_CLASS","Invalid class or column selection. Check the selected classes, student order and leading columns."],
  ["common.recovery.GRADE_CONFLICT","Adjustment rules conflict. Choose which rules to keep."],
  ["common.recovery.GRADE_DATES","Invalid class dates. Check the date column, date range, number of sessions and each class date."],
  ["common.recovery.GRADE_DUP","Invalid duplicate decision. Reselect the response to use."],
  ["common.recovery.GRADE_PRESET","Invalid preset name. Use 1–100 characters."],
  ["common.recovery.GRADE_RESTORE","Grade export settings are incomplete. Stop exporting and compare the System records sheet with your backup. Once the records are readable, import your grade export settings JSON if needed."],
  ["common.recovery.GRADE_ROSTER","This class isn’t in the roster. Select Get or refresh students before adjusting its grades."],
  ["common.recovery.GRADE_SPACE","Storage full. Export unused presets to JSON before deleting them."],
  ["common.recovery.GRADE_SPLIT","Grade settings too large. Split presets by period."],
  ["common.recovery.GRADE_STALE","Grade settings changed. Copy your edits and compare them with reloaded records."],
  ["common.recovery.GRADE_VERIFY","Grade save unverified. Reload and check what was saved."],
  ["common.recovery.ICS_EVENT","Invalid event. Check the class title and start time, then export the ICS again."],
  ["common.recovery.ICS_ID","Different events share an ID. Give each a unique ID and export again."],
  ["common.recovery.ICS_ZONE","Unsupported time zone. Export in JST or UTC."],
  ["common.recovery.IMPORT_FILE","Turret couldn’t read the file. Select an exported JSON file and check its type and contents."],
  ["common.recovery.IMPORT_SIZE","Choose a settings JSON file no larger than 128 KiB."],
  ["common.recovery.IMPORT_STALE","File or settings changed. Reload and review again before applying."],
  ["common.recovery.IMPORT_STOP","Automation active. Confirm it has stopped before applying settings."],
  ["common.recovery.IMPORT_TEMPLATE","Selected template missing. Use a bundle containing that template."],
  ["common.recovery.IMPORT_VERSION","Incompatible bundle. Select a version 1 configuration bundle."],
  ["common.recovery.LEGACY_EVAL","Columns in the old Grade data sheet can’t be migrated. Back up the sheet and check for missing, blank or duplicate headers."],
  ["common.recovery.LEGACY_SOURCE","A legacy row has an invalid source. Match it to the original response before posting feedback."],
  ["common.recovery.MAP_CLASS","Mapped and registered classes differ. Verify both before importing."],
  ["common.recovery.MAP_DUP","A response tab is mapped twice. Keep one row per tab."],
  ["common.recovery.MAP_HEADERS","The headers in Response mapping have changed. Go to Settings → Prepare forms and select Open Response mapping to check them."],
  ["common.recovery.MAP_RESTORE","Response mapping was not fully restored. Stop preparing and posting feedback until you verify the class for each response tab."],
  ["common.recovery.META_COLUMNS","Turret can’t identify the Turret records and Posting status columns. Back up your data and check for duplicate headers. Each needs its own column."],
  ["common.recovery.META_SAVE","Turret couldn’t confirm that the tracking column (Turret records) was saved. Keep your drafts and check scores, comments and that column."],
  ["common.recovery.VERIFY_EMAIL","Manually select Verified for email collection in the form, then check the confirmation box."],
  ["common.recovery.OWNER","Use the account that manages automation."],
  ["common.recovery.SETTINGS_CHECK","Turret couldn’t confirm that the settings were saved. Select Refresh status and check the saved times, other settings and whether the form accepts responses."],
  ["common.recovery.META_DATA","Turret can’t read the Turret records column. Stop grading and posting feedback. Back up the existing data and check the records."],
  ["common.recovery.META_NOTE","Migration details couldn’t be confirmed. Compare the note on the Turret records header with the original records."],
  ["common.recovery.NAME_COLUMNS","Name lookup columns invalid. Assign separate, unique email and name columns."],
  ["common.recovery.NAME_CONTENT","Existing names or formulas found. Update the roster and back up custom formulas first."],
  ["common.recovery.NAME_FORMULA","Name lookup failed. Check formulas and table settings in the name column."],
  ["common.recovery.NAME_MANAGED","Show names automatically is unavailable for this tab. Select a response tab for a form created by Turret."],
  ["common.recovery.NAME_RESTORE","Name recovery unverified. Compare names and formulas with the originals before retrying."],
  ["common.recovery.NOTIFY_ADDRESS","Invalid notification recipient. Check the email address."],
  ["common.recovery.NOTIFY_OPT","Invalid notification choice. Reselect whether to use email."],
  ["common.recovery.OLD_CHOICES","Your earlier choices of which responses to use can’t be migrated. Keep the old sheet and check the records and matching responses."],
  ["common.recovery.OLD_SCORES","Earlier grading records can’t be migrated. Keep the old sheet and check each record against its original response."],
  ["common.recovery.OPEN_VERIFY","Opening failed. Check whether the form accepts responses and review its opening conditions."],
  ["common.recovery.OWNER_SCOPE","This record belongs to a different spreadsheet. Leave the original untouched and open the correct spreadsheet."],
  ["common.recovery.PAST_CLOSE","Closing time passed. Change or cancel it before opening."],
  ["common.recovery.POST_CANCEL","Published dates cannot change. Cancel pending schedules individually."],
  ["common.recovery.POST_CHECK","Posting is unconfirmed. Do not post again. Select Refresh status, then check the post or schedule and its ID in Classroom. Turret won’t repost automatically."],
  ["common.recovery.POST_DELETE","Post still present. Verify the target before retrying deletion."],
  ["common.recovery.POST_EDIT","Invalid changes. For post settings, edit the title, body or topic."],
  ["common.recovery.POST_GONE","Post or schedule missing. Refresh status and select the target again."],
  ["common.recovery.POST_SAVE","Title and body unsaved. Save settings before posting or scheduling."],
  ["common.recovery.POST_TARGETS","Invalid targets. Remove duplicates. Preview up to 10 classes or apply up to 3 at a time."],
  ["common.recovery.POST_TITLE","The title is invalid after the class label is added. Preview the class label and post title."],
  ["common.recovery.PREP_WAIT","The response columns aren’t ready yet. Wait a moment, then select Continue setup."],
  ["common.recovery.PREVIEW_STALE","Details changed. Refresh and review changes again."],
  ["common.recovery.QUESTION_BRANCH","Branch destination missing. Check the target section in Forms."],
  ["common.recovery.QUESTION_IMAGE","Image changed. Restore the original template image before resuming."],
  ["common.recovery.QUESTION_LINK","Questions can’t be matched. Check question IDs and duplicates in the template and class form."],
  ["common.recovery.QUESTION_MANUAL","Automatic update unsupported. Edit the affected item or image in each form."],
  ["common.recovery.QUESTION_TYPE","Question type changed. Add it as a new question in the template."],
  ["common.recovery.QUIZ_MODE","Quiz settings can’t be updated automatically. Keep the grading history and check the settings in each form."],
  ["common.recovery.RECORD_READ","Turret couldn’t verify the System records sheet. Keep the existing tabs and check the headers, record IDs and any duplicates."],
  ["common.recovery.RECORD_SIZE","The Turret record is too large. Shorten the descriptions or select fewer items."],
  ["common.recovery.REPLY_BODY","No message template. Enter the message text under Settings → Message."],
  ["common.recovery.RESPONDERS","Invalid audience. Enter a school domain or individual emails."],
  ["common.recovery.RETURN_HEADER","The existing columns don’t match the settings. Back up the data and check the Posting status column and all required headers before posting feedback."],
  ["common.recovery.RETURN_HISTORY","This column has posting history. Keep its original name and data. Don’t delete it."],
  ["common.recovery.RETURN_MATCH","Source mismatch. Do not resend. Verify the class, recipient and original response."],
  ["common.recovery.RETURN_REPAIR","Turret couldn’t confirm the correction. Do not resend. Check the post, original response and corresponding row in Feedback posts. Correct only the record."],
  ["common.recovery.RETURN_RESELECT","The selected feedback is missing or has changed. In Manage, select Refresh status. Check the record and the post before selecting again."],
  ["common.recovery.ROSTER_DUP","A student is listed more than once in the same class. Keep one row, even if the student numbers match."],
  ["common.recovery.ROSTER_EXCLUDE","In Students, leave Exclude (1) blank or enter 1."],
  ["common.recovery.ROSTER_FETCH","No roster found. Check the selected classes, then select Get or refresh students."],
  ["common.recovery.ROSTER_HEADERS","Roster columns do not match. Back up the data and check for missing or duplicate headers."],
  ["common.recovery.ROSTER_KEY","Recipient unknown. Fill in missing emails and course IDs in the roster."],
  ["common.recovery.ROSTER_RESPONSE","The student list is invalid. Keep the current roster. Check Classroom for blanks and duplicates, then select Get or refresh students."],
  ["common.recovery.ROSTER_RESTORE","The roster was not fully restored. Do not post feedback. Compare student numbers and exclusions with the original roster."],
  ["common.recovery.RULE_CONFLICT","Table changed. Copy edits including input limits before reloading."],
  ["common.recovery.RULE_COUNT","Use up to 100 templates, 500 rules per template and 2,000 rules in total."],
  ["common.recovery.RULE_FLAG","For visibility and enabled flags, enter 1 or 0, or leave the cell blank."],
  ["common.recovery.RULE_LENGTH","Text too long. Limit conditions to 100 characters and outputs to 10,000."],
  ["common.recovery.RULE_NAME","Template name invalid or duplicated. Use a unique name of up to 100 characters."],
  ["common.recovery.RULE_PACK","Invalid pack. Keep the original and use a v2 array with five input limits and three output visibility settings."],
  ["common.recovery.RULE_POLICY","Check the input limits for all five slots. Each score list must contain 1 to 20 distinct numbers."],
  ["common.recovery.RULE_RENAME","Template with limits missing. Restore its sheet name and use the editor to rename or delete it."],
  ["common.recovery.RULE_RESTORE","Template changes or recovery are unconfirmed. Stop automation. Once the operation finishes, compare the table and input limits with your backup."],
  ["common.recovery.RULE_ITEM_SIZE","Shorten the template name or simplify its input rules. Each template name and its rules must fit within 8,000 UTF-8 bytes."],
  ["common.recovery.RULE_SPACE","Storage full. Back up templates and settings, then reduce the total to 450,000 bytes."],
  ["common.recovery.RULE_SYNTAX","Invalid condition. Use a number or a comparison such as >=2."],
  ["common.recovery.RULE_TABLE","Back up the template sheet and settings JSON. Rename the old sheet and create a new 13-column table. Use version 2 for template packs."],
  ["common.recovery.SCALE","Conversion table missing or invalid. Fill in both sides and keep source values unique."],
  ["common.recovery.SCORE_BACKUP","The internal backup is missing or damaged. Use a valid grading settings JSON file."],
  ["common.recovery.SCORE_COMPARE","Responses changed. Reload the comparison and review which responses to use."],
  ["common.recovery.SCORE_DRAFT","Column settings changed. Keep your drafts and compare the target columns with your original settings."],
  ["common.recovery.SCORE_FILE","Invalid grading settings file. Compare its fields, types and required keys with a current export."],
  ["common.recovery.SCORE_HEADER","Column not found. Check response headers and column range."],
  ["common.recovery.SCORE_LETTER","Invalid column letter. Use A or AA, for example."],
  ["common.recovery.SCORE_OVERLAP","Score or feedback columns overlap. Assign distinct columns."],
  ["common.recovery.SCORE_POINTS","Invalid score. Enter a valid number or choose an allowed score for this slot."],
  ["common.recovery.SCORE_PROTECTED","Identity and posting status columns are protected. Choose a different grading column."],
  ["common.recovery.SCORE_RESTORE","Turret couldn’t read the saved grading settings. Keep a copy of your drafts. Under Export or import grading settings, choose Restore pre-import settings or import a valid grading settings JSON file."],
  ["setting.fields.prepareFirst","Go to Prepare sheets and select Set up sheets."],
  ["setting.postMaterial","Post material"],
  ["common.recovery.SCORE_SAVE","Turret couldn’t confirm that your grading settings were saved. Keep a copy of your drafts. Reopen the page and check the settings before saving again."],
  ["common.recovery.SCORE_START","Enter a whole number of 1 or more for the header row and start row."],
  ["common.recovery.CONFIG_INPUT","The settings are in the wrong format. Check your entries. If you’re importing a file, compare it with an exported JSON file."],
  ["common.recovery.TRIGGER_REMOVED","The old triggers were removed. Their schedules can’t be restored. Select Refresh status to check the new settings and whether automation is running."],
  ["common.recovery.SCORE_ROW","The selected row can’t be graded. Keep your draft and check the row against the original response."],
  ["common.recovery.SCORE_SIZE","Grading settings are too large. Reduce them to 8,000 UTF-8 bytes or less."],
  ["common.recovery.SCORE_TARGET","The response sheet is not selected or has changed. Keep your drafts, refresh the list and select it again."],
  ["common.recovery.SCORE_TEMPLATE","The template has changed or was deleted. Select a template again and choose Save settings."],
  ["common.recovery.SETTINGS_EXTERNAL","External edit detected. Restore the original or confirmed value before resuming."],
  ["common.recovery.SETTINGS_RESUME","The settings update is incomplete. Select Resume settings update to finish it."],
  ["common.recovery.SHEET_MISSING","Sheet not found. Complete the corresponding step in Settings first."],
  ["common.recovery.SORT_CLEAN","A temporary sorting column remains. In Settings → Classes and students, select Get or refresh for classes or Get or refresh students for the roster. Check the last column."],
  ["common.recovery.SOURCE_CONNECT","Check the response spreadsheet URL or ID and connect the correct spreadsheet."],
  ["common.recovery.SOURCE_PREFIX","No matching tab. Check the spreadsheet and tab name prefix."],
  ["common.recovery.SUBMIT_CREATE","Response trigger unverified. Identify and remove only leftover unregistered triggers in Apps Script before retrying."],
  ["common.recovery.SUBMIT_SCOPE","This response trigger belongs to another Turret spreadsheet. Open the correct spreadsheet and leave the trigger unchanged."],
  ["common.recovery.TAB_ID","Response destination missing or changed. Verify the linked spreadsheet and tab ID."],
  ["common.recovery.TAB_NAME","Tab names or records conflict. Match each response tab to one creation record."],
  ["common.recovery.TEMPLATE_DATE","The template questions changed. In Google Forms, check the “Enter the class date” question."],
  ["common.recovery.TEMPLATE_FIND","Creation unconfirmed. Look for the template in My Drive before creating another. If it’s there, enter its edit URL."],
  ["common.recovery.TEMPLATE_INIT","Template created. Retry setup from this screen."],
  ["common.recovery.TEMPLATE_LINK","Template created but not recorded. Enter its edit URL."],
  ["common.recovery.TEMPLATE_MOVE","Template location unverified. Check folder access and retry from this screen."],
  ["common.recovery.TEMPLATE_SESSION","Template session invalid. Reopen the screen and check creation history."],
  ["common.recovery.TEMPLATE_URL","The template link is missing or invalid. Enter its edit URL under Settings → Prepare forms."],
  ["common.recovery.TIMER_CREATE","Timer creation unverified. Check for unregistered triggers in Apps Script before repair."],
  ["common.recovery.TIMER_RECORD","Timer record unreadable. Check form availability and installed triggers."],
  ["common.recovery.TIMER_SCOPE","This timer belongs to another Turret spreadsheet. Check the spreadsheet and script."],
  ["common.recovery.TIME_FORMAT","Invalid date or time. Include a time zone."],
  ["common.recovery.TIME_FUTURE","Time has passed. Choose a future date and time."],
  ["common.recovery.TIME_HOURS","Use whole hours from 0 through 23 for automation."],
  ["common.recovery.TIME_ORDER","Closing is too early. Set it after publication and opening."],
  ["common.recovery.TIME_OVERLAP","Choose separate hours for preparation, posting and reminders, in that order."],
  ["common.recovery.TOPIC_CONFIRM","Topic creation pending. Review missing topics and confirm creation."],
  ["common.recovery.TOPIC_DUP","Duplicate topics. Check names and IDs in Classroom and resolve duplicates."],
  ["common.recovery.TOPIC_FIND","Topic creation is unconfirmed. Do not create it again. Check Classroom for the topic, then select Resume settings update."],
  ["common.recovery.TOPIC_NAME","Reload topics and check your selection. Use up to 100 characters for a new name."],
  ["common.recovery.TRIGGER_CONSENT","Replacement not confirmed. Review the old triggers and confirm the switch."],
  ["common.recovery.TRIGGER_PARTIAL","Some old triggers could not be removed. The new automation hasn’t started. Deleted schedules can’t be restored. Check the remaining triggers before switching."],
  ["common.recovery.TRIGGER_START","New automation is inactive. Refresh and check remaining triggers."],
  ["common.recovery.UPDATE_GATE","Pending update. Resume and finish the affected form, columns or settings."],
  ["setting.warning.legacyStop","Some legacy triggers may still run. Check Apps Script and stop the remaining legacy triggers."],
  ["setting.unknownHistory","Previous recovery action"],
  ["setting.placeholderConfig","Settings unavailable. These placeholders do not show your saved settings."],
  ["setting.runNoPrep","Feedback wasn’t prepared today."],
  ["setting.runNoProgress","Posting stopped because no progress was made."],
  ["setting.runLimit","The daily limit for resuming posts was reached."],
  ["setting.runTicket","Turret couldn’t schedule the next attempt."],
  ["setting.runChanged","Posting stopped because a pending response, posting status or message changed. Check the remaining rows in Feedback posts."],
  ["setting.savedReload","Automation settings saved, but the screen couldn’t be refreshed. Select Refresh status to check whether automation is running."],
  ["common.recovery.INIT_CHECK","Setup is unconfirmed. Keep the existing tabs and check their English names and headers, saved settings and the language for sheet notes and distribution."],
  ["common.recovery.PREPARE_CHECK","Preparation is unconfirmed. Compare the original responses with Feedback posts before posting."],
  ["common.recovery.RETURN_CHECK","Posting is unconfirmed. Do not resend. Check Classroom posts, recipients and posting records."],
  ["common.recovery.ROSTER_CHECK","Roster update unconfirmed. Check the selected classes and roster before posting."],
  ["common.recovery.MAP_CHECK","Response mapping update is unconfirmed. Check the class for each response tab before posting."],
  ["common.recovery.DAILY_CHECK","Turret couldn’t confirm the automation results. Do not run it again. Check the run history, posts and recipients."]
];
const MESSAGE_INDEX_ = new Map(MESSAGE_ROWS_);
const SHEET_SCHEMAS_ = Object.freeze({ja:buildSheetSchema_('ja'),en:buildSheetSchema_('en')});
const STATUS_CODES_=new Map(Object.values(SHEET_SCHEMAS_).flatMap(schema=>
  Object.entries(schema.status).map(([code,value])=>[value,code])));
const SHEET_DEFINITIONS_ = sheetDefinitions_();

function validLanguageCode_(language) {
  return typeof language==='string'&&/^[a-z]{2,3}$/.test(language);
}

// 差し込み名の重複と未対応の波括弧も照合する。英語の全単複形は配布前に同じ変数であることを検査する。
function messageVariables_(text) {
  return (text.match(/\{[A-Za-z_]\w*\}|[{}]/g)||[]).sort().join(',');
}

// 任意ファイルの定義順に依存しない。欠落・検査失敗も実行内で一度だけ判定する。
let languagePackCache_;
function languagePack_() {
  if(languagePackCache_!==undefined)return languagePackCache_;
  languagePackCache_=null;
  if(typeof turretLanguagePack_!=='function')return null;
  try {
    const {language,label,messages}=turretLanguagePack_();
    if(!validLanguageCode_(language)||language==='en'||typeof label!=='string'||!label.trim())return null;
    if(!messages||typeof messages!=='object'||Array.isArray(messages))return null;
    const proto=Object.getPrototypeOf(messages);
    if(proto&&Object.getPrototypeOf(proto)!==null)return null;
    const entries=Object.entries(messages);
    if(!entries.length)return null;
    const checked=Object.create(null);
    for(const [key,value] of entries) {
      const en=MESSAGE_INDEX_.get(key);
      if(!en||typeof value!=='string'||!value.trim())return null;
      const original=typeof en==='string'?en:Object.values(en.forms)[0];
      if(messageVariables_(original)!==messageVariables_(value))return null;
      checked[key]=value;
    }
    languagePackCache_={language,label,messages:checked};
  } catch(error) { /* パックの読込失敗時も英語本体を利用できる。 */ }
  return languagePackCache_;
}

function availableLanguages_() {
  const pack=languagePack_();
  return pack?['en',pack.language]:['en'];
}

function effectiveLanguage_(requested) {
  return requested&&requested!=='en'&&languagePack_()?.language===requested?requested:'en';
}

function messages_(lang, section, includeCommon=true) {
  const result = Object.create(null);
  const translations=effectiveLanguage_(lang)==='en'?null:languagePack_().messages;
  for (const [key,en] of MESSAGE_INDEX_) {
    if ((includeCommon && key.startsWith('common.')) || key.startsWith(section + '.')) {
      result[key] = translations?.[key] || en;
    }
  }
  return result;
}

/** プレーンテキストを返す。HTMLや属性に入れる場合は表示側でエスケープする。 */
function text_(lang, key, args = {}) {
  if(['templates.copy.usePlainTextWithoutTabsInsert','templates.copy.aBlankOutputSkipsToThe','sheet.outputNote'].includes(key)){
    args={...args,firstSlot:'{'+text_(lang,'common.firstSlot')+'}',lastSlot:'{'+text_(lang,'common.lastSlot')+'}',totalToken:'{'+text_(lang,'common.totalToken')+'}'};
  }
  const translations=effectiveLanguage_(lang)==='en'?null:languagePack_().messages;
  const fallback = translations?.['common.error'] || MESSAGE_INDEX_.get('common.error') || 'Unable to display this message.';
  let message = translations?.[key] || MESSAGE_INDEX_.get(key);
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
