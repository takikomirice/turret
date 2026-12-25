import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {adminEnvironment} from './helpers/admin-environment.mjs';
export const plain = value => JSON.parse(JSON.stringify(value));
export function sheet(initial = []) {
 const rows = initial.map(row => row.slice());
 let filter=null;
 return {rows,getFilter(){return filter;},getMaxRows(){return 1000;}, getLastRow(){let n=rows.length;while(n&&rows[n-1].every(v=>v===''||v==null))n--;return n;},getLastColumn(){return Math.max(0,...rows.map(r=>r.length));},
 getRange(r,c,h=1,w=1){const read=()=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>rows[r+y-1]?.[c+x-1]??''));const write=v=>v.forEach((a,y)=>{while(rows.length<r+y)rows.push([]);a.forEach((v,x)=>rows[r+y-1][c+x-1]=v);});return {createFilter(){if(filter)throw Error('filter exists');return filter={row:r,column:c,rows:h,columns:w};},getValues:read,getDisplayValues:()=>read().map(a=>a.map(String)),getValue:()=>read()[0][0],setValue(v){write([[v]]);return this;},setValues(v){write(v);return this;},clearContent(){write(Array.from({length:h},()=>Array(w).fill('')));return this;}};},
 getDataRange(){return this.getRange(1,1,Math.max(1,this.getLastRow()),Math.max(1,this.getLastColumn()));},clear(){rows.length=0;return this;},clearContents(){rows.length=0;return this;},appendRow(r){rows.splice(this.getLastRow(),0,r.slice());return this;},deleteRow(r){rows.splice(r-1,1);return this;},setFrozenRows(){return this;},autoResizeColumns(){return this;}};
}
// Code.gs 単体の送信試験でも、宛名の保存と読取は実際の管理記録を使う。
export function attachGreetingStore(context,sheets){
 let store;
 context.savePreparedGreetings_=(sheet,rows,h,config,language)=>{
  if(!store){
   store=adminEnvironment().c;
   store.ScriptApp.getScriptId=()=> 'test-backend';
   sheets.set('System records',store.managedSheet_(true));
  }
  store.savePreparedGreetings_(sheet,rows,h,config,language,store.getManagedRecords_());
 };
 context.preparedPosts_=(_,values,h,config)=>store?store.preparedPosts_(store.getManagedRecords_(),values,h,config):new Map();
}
export function harness(){
 const sheets=new Map(), properties=new Map(); const props={getProperty:k=>properties.get(k)??null,setProperty(k,v){properties.set(k,String(v));},deleteProperty(k){properties.delete(k);}};
 const ss={getId:()=> 'test-backend',getSheets:()=>Array.from(sheets,([name,s])=>{s.getName=()=>name;return s;}),
   getSheetByName:k=>sheets.get(k)||null,insertSheet(k){const s=sheet();sheets.set(k,s);return s;},deleteSheet(s){for(const[k,v]of sheets)if(v===s)sheets.delete(k);}};
 const context=vm.createContext({Logger:{log(){}},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},SpreadsheetApp:{getActiveSpreadsheet:()=>ss,flush(){}},PropertiesService:{getScriptProperties:()=>props},Session:{getActiveUser:()=> 'teacher@example.com'},Classroom:{Courses:{list(){return {};},Students:{list(){return {};}}}}});
 for(const filename of ['Code.gs','Ja.gs'])vm.runInContext(readFileSync(new URL('../'+filename,import.meta.url),'utf8'),context,{filename});
 attachGreetingStore(context,sheets);
 return {context,sheets,properties,props,ss};
}
export function completeConfig(c){return c.normalizeAppConfig_({formSources:['abcdefghijklmnopqrstuv'],formSheetNamePrefix:['Responses'],emailHeader:'Email',studentNameHeader:'Name',formStatusHeader:'Status',scoreSourceHeader:'Grade',replyBodyHeader:'Reply',fields:[{key:'grade',sourceHeader:'Grade',type:'text'}],messageTemplate:'＜grade＞',reminderTo:[]});}
