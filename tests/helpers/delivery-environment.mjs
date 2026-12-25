import assert from 'node:assert/strict';
import {adminEnvironment,sourceId,validConfig} from './admin-environment.mjs';

export function setup(lang,config=validConfig(),options={}){
 const env=adminEnvironment({...options,config}),{c,ss,sheets,userProps}=env;
 ss.getId=()=>sourceId;
 ss.getName=()=>'運用';
 c.SpreadsheetApp.openById=id=>{assert.equal(id,sourceId);return ss;};
 c.Session.getActiveUser=c.Session.getEffectiveUser=()=>({getEmail:()=> 'owner@example.invalid'});
 c.ScriptApp.getScriptId=()=> 'local';
 const posts=[],mail=[];
 c.Classroom={Courses:{Announcements:{create(data,course){posts.push([course,data.individualStudentsOptions.studentIds[0],data.text]);return {id:'post-'+posts.length};}}}};
 c.GmailApp={sendEmail:(...args)=>mail.push(args)};
 userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:lang,theme:'light'}));
 c.withAppLock_(()=>c.initializeSheetsUnlocked_());
 const schema=c.sheetSchema_('en'),tab=k=>sheets.get(schema.names[k]),email='student@example.invalid';
 tab('students').rows.push([1,email,'','S','A','course-a','id','']);
 tab('mapping').rows.push([sourceId,'運用','回答 1','A','course-a','']);
 const answer=ss.insertSheet('回答 1');
 answer.rows=[['メール','名前','状態','点数','授業の日付を入力してください',schema.management],[email,'S','',4,'2026-09-29','']];
 const toggle=()=>userProps.set('TURRET_DISPLAY_V1',JSON.stringify({language:lang==='en'?'ja':'en',theme:'light'}));
 const run=()=>{c.prepareSendData();c.sendMessages();};
 const overview=()=>c.getFormConsoleData({overview:true}).overview;
 return {...env,run,toggle,posts,mail,answer,tab,email,schema,status:schema.status,queue:tab('send'),overview};
}
