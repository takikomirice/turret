import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';

export const plain = value => JSON.parse(JSON.stringify(value));
export const sourceId = 'source_12345678901234567890';
let nextSheetId = 1;
export const validConfig = () => ({
  reminderTo: ['teacher@example.invalid'], formSheetNamePrefix: ['回答'],
  emailHeader: 'メール', studentNameHeader: '名前', formStatusHeader: '状態', scoreSourceHeader: '点数', replyBodyHeader: '返信本文',
  formSources: [{ id: sourceId, url: `https://docs.google.com/spreadsheets/d/${sourceId}/edit`, courseId: '' }],
  fields: [{ key: 'score', sourceHeader: '点数', evalHeader: '点数', sendHeader: '点数', type: 'score_grade' }],
  messageTemplate: '評価：＜score＞'
});

export class AdminSheet {
  constructor(name, rows = []) { this.name = name; this.rows = rows.map(row => [...row]); this.notes=[]; this.validations=[]; this.maxColumns = 26; this.sheetId = nextSheetId++; }
  getSheetId() { return this.sheetId; }
  getName() { return this.name; }
  getLastRow() { let n = this.rows.length; while(n && this.rows[n - 1].every(v => v === '' || v == null)) n--; return n; }
  getLastColumn() { return Math.max(0, ...this.rows.map(row => row.length)); }
  getMaxColumns() { return this.maxColumns; }
  getMaxRows() { return 1000; }
  getFilter() { return this.filter || null; }
  getDataRange() { return this.getRange(1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn())); }
  getRange(row, col, height = 1, width = 1) {
    const read = () => Array.from({length:height}, (_,y) => Array.from({length:width},(_,x)=>this.rows[row+y-1]?.[col+x-1] ?? ''));
    const range = {
      getValues: read, getDisplayValues: () => read().map(r=>r.map(v=>{
        // 対応表のIF/IFS式だけを評価し、Sheetsが返す計算済み表示値を再現する。
        if(typeof v==='string' && /^=IF\(D\d+="","",IFS\(/.test(v)){
          const n=Number(v.match(/^=IF\(D(\d+)/)[1]),selected=String(this.rows[n-1]?.[3] || '');
          const clauses=[...v.matchAll(/D\d+="((?:[^"]|"")*)","((?:[^"]|"")*)"/g)];
          return clauses.find(m=>m[1].replaceAll('""','"')===selected)?.[2].replaceAll('""','"') || '';
        }
        return String(v);
      })), getValue: () => read()[0][0],
      getFormulas: () => read().map(r=>r.map(v=>typeof v==='string' && v.startsWith('=') ? v : '')),
      getColumn:()=>col, getNumColumns:()=>width,
      getNote:()=>this.notes[row-1]?.[col-1] || '',
      setNote:value=>{this.notes[row-1]??=[];this.notes[row-1][col-1]=value;return range;},
      getNotes: () => Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>this.notes[row+y-1]?.[col+x-1] || '')), setNotes: values => { values.forEach((r,y)=>r.forEach((value,x)=>{this.notes[row+y-1]??=[];this.notes[row+y-1][col+x-1]=value;}));return range; },
      setValue: value => range.setValues([[value]]),
      setValues: values => { this.beforeWrite?.(values); values.forEach((r,y)=>r.forEach((value,x)=>{this.rows[row+y-1] ??=[]; this.rows[row+y-1][col+x-1]=value;})); return range; },
      clearContent: () => range.setValues(Array.from({length:height},()=>Array(width).fill(''))),
      setNumberFormat: () => range, setFontWeight: () => range, setBackground: () => range, setWrap: () => range,
      setFormulas: values => range.setValues(values),
      getDataValidations: () => Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>this.validations[row+y-1]?.[col+x-1] || null)),
      setDataValidations: values => { values.forEach((r,y)=>r.forEach((v,x)=>{this.validations[row+y-1]??=[];this.validations[row+y-1][col+x-1]=v;}));return range; },
      setDataValidation: rule => range.setDataValidations(Array.from({length:height},()=>Array(width).fill(rule))),
      clearDataValidations: () => range.setDataValidation(null),
      createFilter: () => { if(this.filter)throw Error('filter exists');return this.filter={row,column:col,rows:height,columns:width}; }
    }; return range;
  }
  appendRow(row) { this.rows.push([...row]); return this; }
  clear() { this.rows=[]; return this; }
  clearContents() { return this.clear(); }
  deleteRow(row) { this.rows.splice(row-1,1); return this; }
  deleteRows(row,count) { this.rows.splice(row-1,count); return this; }
  deleteColumns(start,count) { this.maxColumns-=count; return this; }
  insertColumnsAfter(start,count) { this.maxColumns+=count; return this; }
  insertColumnBefore(col) { this.rows.forEach(r=>r.splice(col-1,0,''));this.maxColumns++;return this; }
  deleteColumn(col) { this.rows.forEach(r=>r.splice(col-1,1));this.maxColumns--;return this; }
  moveColumns(range,to) {const from=range.getColumn()-1,count=range.getNumColumns(),width=this.getLastColumn();for(const rows of [this.rows,this.notes,this.validations])for(const row of rows){if(!row)continue;while(row.length<width)row.push('');const values=row.splice(from,count);row.splice(to-1-(from<to-1?count:0),0,...values);}return this;}
  setFrozenRows() { return this; }
  setColumnWidths() { return this; }
  insertRowsAfter(start,count) { return this; }
  autoResizeColumns() { return this; }
  hideSheet() { this.hidden=true; return this; }
  showSheet() { this.hidden=false; return this; }
  isSheetHidden() { return !!this.hidden; }
}

export function adminEnvironment({config = validConfig(), includeAdmin = true, actualAutomation = false, source, withJa = true} = {}) {
  const props = new Map(), userProps = new Map(), sheets = new Map();
  if (config) props.set('APP_CONFIG', JSON.stringify(config));
  const propertyApi = map => ({ getProperty:key=>map.get(key)??null, setProperty:(key,value)=>{map.set(key,String(value));}, deleteProperty:key=>map.delete(key), getProperties:()=>Object.fromEntries(map) });
  let locked = false, activeSheet = null, uuid = 0;
  const triggers = [];
  const ss = { getName:()=> 'Test workbook', getSheetByName:name=>sheets.get(name)||null, getSheets:()=>[...sheets.values()],
    insertSheet:name=>{const sheet=new AdminSheet(name);sheets.set(name,sheet);return sheet;},
    deleteSheet:sheet=>sheets.delete(sheet.name), setActiveSheet:sheet=>{activeSheet=sheet.name;}, getId:()=> 'test-admin-sheet', getSpreadsheetTimeZone:()=> 'Asia/Tokyo' };
  const insert=ss.insertSheet;ss.insertSheet=name=>{const s=insert(name);s.setName=next=>{sheets.delete(s.name);s.name=next;sheets.set(next,s);return s;};return s;};
  const c=vm.createContext({console,Logger:{log(){}},Date,PropertiesService:{getScriptProperties:()=>propertyApi(props),getUserProperties:()=>propertyApi(userProps)},
    SpreadsheetApp:{getActiveSpreadsheet:()=>ss,flush(){},getUi:()=>({alert(){throw Error('unexpected native alert');}}),newDataValidation:()=>{let values,allowInvalid=true;return {requireValueInList(v){values=[...v];return this;},setAllowInvalid(v){allowInvalid=v;return this;},build(){return {values,allowInvalid};}};}},
    LockService:{getUserLock:()=>({tryLock:()=>true,releaseLock(){}}),getScriptLock:()=>({tryLock:()=>{if(locked)return false;locked=true;return true;},releaseLock:()=>{locked=false;}})},
    Session:{getScriptTimeZone:()=> 'Asia/Tokyo',getActiveUserLocale:()=> 'ja-JP'},
    Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(algorithm,value)=>Array.from(createHash('sha256').update(value).digest()),getUuid:()=> 'test-uuid-'+(++uuid),sleep(){} },
    ScriptApp:{AuthMode:{FULL:'FULL'},requireScopes(){},EventType:{CLOCK:'CLOCK'},getProjectTriggers:()=>triggers,deleteTrigger:trigger=>{const index=triggers.indexOf(trigger);if(index>=0)triggers.splice(index,1);},newTrigger(){throw Error('unexpected real trigger creation boundary');}}
  });
  // 指定版の検証には作業ツリーのファイルを混ぜず、渡された順に読み込む。
  const files=source?Object.keys(source):['Code.gs','Administration.gs','Ja.gs'].filter(existsSync);
  for(const filename of files){
    if(!filename.endsWith('.gs')||(!includeAdmin&&filename==='Administration.gs')||(!withJa&&filename==='Ja.gs'))continue;
    vm.runInContext(source?source[filename]:readFileSync(filename,'utf8'),c,{filename});
  }
  const schedule={importHour:5,deliveryHour:8,reminderHour:16,reminderEnabled:true,reminderDetails:true};
  const realAutomation = {};
  if(!actualAutomation) {
  for (const key of ['getAutomationSchedule_', 'getAutomationSummary_', 'getAutomationStateUnlocked_', 'saveAutomationScheduleDraft_']) {
    realAutomation[key] = c[key];
  }
  c.getAutomationSchedule_=()=>({...schedule});
  c.getAutomationSummary_=()=>({schedule:{...schedule},enabled:false,managedByCurrentUser:true,hasManagedOwner:false});
  c.getAutomationStateUnlocked_=()=>({schedule:{...schedule},enabled:false,legacyCount:0,triggers:[],warnings:[],revision:'automation-test'});
  c.saveAutomationScheduleDraft_=value=>Object.assign(schedule,plain(value));
  }
  return {c,props,userProps,sheets,ss,schedule,triggers,activeSheet:()=>activeSheet,isLocked:()=>locked,
    useActualAutomation:()=>Object.assign(c,realAutomation)};
}
