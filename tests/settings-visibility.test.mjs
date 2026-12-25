import test from 'node:test';
import assert from 'node:assert/strict';
import {adminEnvironment,AdminSheet,plain} from './helpers/admin-environment.mjs';
function legacy(e) {
 e.sheets.set('Config',new AdminSheet('Config',[[e.props.get('APP_CONFIG')]]));
 e.sheets.set('設定シート',new AdminSheet('設定シート',[['KEY','VALUE'],['REMINDER_TO','new@example.test'],['FORM_SS','']]));
 e.sheets.set('設定(編集不可)',new AdminSheet('設定(編集不可)',[['古い表示']]));
}
test('旧3タブは表示時に退役させず、明示的な空欄も読取時に保持する',()=>{
 const e=adminEnvironment();legacy(e);const before=[...e.props];
 assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);
 for(const key of ['Config','設定シート','設定(編集不可)'])assert.equal(e.sheets.has(key),true);
 assert.deepEqual(plain(e.c.getConfig_().reminderTo),['new@example.test']);assert.deepEqual(plain(e.c.getConfig_().formSources),[]);
 assert.deepEqual([...e.props],before);
});
test('new settings and initialization never generate settings tabs',()=>{
 const e=adminEnvironment({config:null});e.c.initializeSheetsUnlocked_();e.c.saveConfig_(e.c.getConfig_());
 assert.deepEqual([...e.sheets.keys()].sort(),['Classes','Students','Grading templates','Response mapping','Feedback posts','Errors','System records'].sort());
});
test('旧設定を何度開いても自動保存・削除を試行しない',()=>{
 const e=adminEnvironment();legacy(e);let writes=0;
 e.c.saveConfig_=e.ss.deleteSheet=()=>{writes++;throw Error('denied');};
 for(let i=0;i<2;i++)assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);
 assert.equal(writes,0);assert.equal(e.sheets.size,3);
});
test('一部の旧タブだけが残ったブックでも保存済み内部設定を上書きしない',()=>{
 const e=adminEnvironment();e.c.getAdminConsoleData();const before=[...e.props];
 e.sheets.set('設定シート',new AdminSheet('設定シート',[['KEY','VALUE'],['REMINDER_TO','stale@example.test']]));
 assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);
 assert.deepEqual(plain(e.c.getConfig_().reminderTo),['teacher@example.invalid']);
 assert.equal(e.sheets.has('設定シート'),true);assert.deepEqual([...e.props],before);
});
test('corrupt primary and legacy fallback never delete configuration or silently default',()=>{
 const e=adminEnvironment();legacy(e);e.props.set('APP_CONFIG','broken');e.sheets.get('Config').rows[0][0]='broken';
 assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);assert.equal(e.sheets.has('Config'),true);assert.throws(()=>e.c.getConfig_(),/設定/);
});
test('migration reads legacy fallback when primary is corrupt',()=>{
 const e=adminEnvironment();legacy(e);e.props.set('APP_CONFIG','broken');
 assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);assert.equal(e.sheets.has('Config'),true);assert.equal(e.c.getConfig_().messageTemplate,'評価：＜score＞');
});
test('migrated reads need no spreadsheet I/O and backup recovery is visible',()=>{
 const e=adminEnvironment();e.c.getAdminConsoleData();e.c.SpreadsheetApp.getActiveSpreadsheet=()=>{throw Error('unexpected sheet access');};
 assert.equal(e.c.getConfig_().messageTemplate,'評価：＜score＞');e.props.set('APP_CONFIG','broken');
 assert.equal(e.c.loadConfig_().messageTemplate,'評価：＜score＞');assert.equal(e.props.get('APP_CONFIG_PARSE_ERROR'),'1');
});

test('初回表示だけでは旧設定を隠さず新しいタブを追加しない',()=>{
 const e=adminEnvironment();legacy(e);e.c.getAdminConsoleData();
 assert.equal(e.sheets.size,3);assert.ok([...e.sheets.values()].every(sheet=>!sheet.isSheetHidden()));
});
test('内部設定の保存確認に失敗したら元のプロパティを維持して再試行できる',()=>{
 const e=adminEnvironment();const original=e.props.get('APP_CONFIG'),api=e.c.PropertiesService.getScriptProperties();let fail=true;
 e.c.PropertiesService.getScriptProperties=()=>({...api,setProperty(key,value){if(key==='APP_CONFIG_BACKUP'&&fail){fail=false;return;}api.setProperty(key,value);}});
 assert.equal(e.c.getAdminConsoleData().recoveryRequired,true);assert.equal(e.props.get('APP_CONFIG'),original);
 assert.equal(fail,false);assert.equal(e.props.has('APP_CONFIG_STORAGE'),false);
 assert.equal(e.c.getAdminConsoleData().recoveryRequired,false);
 assert.equal(e.props.get('APP_CONFIG_BACKUP'),e.props.get('APP_CONFIG'));
});
test('stale console revision cannot overwrite settings saved in another console',()=>{
 const e=adminEnvironment();e.c.getAdminConsoleData();const revision=e.c.getConfigRevision_(e.c.getConfig_());
 e.c.saveSetupSection('template',{messageTemplate:'first'},revision);
 assert.throws(()=>e.c.saveSetupSection('template',{messageTemplate:'stale'},revision),/変更/);
 assert.equal(e.c.getConfig_().messageTemplate,'first');
});


test('prepare sheets creates template, mapping and error headers and preserves their populated rows on repeat',()=>{
 const e=adminEnvironment();e.c.initializeSheetsUnlocked_();
 assert.deepEqual(e.sheets.get('Grading templates').rows[0].slice(0,9),['Template name','Slot 1','Slot 2','Slot 3','Slot 4','Slot 5','Output 1','Output 2','Output 3']);
 assert.deepEqual(e.sheets.get('Response mapping').rows[0],['Source spreadsheet ID','Source spreadsheet','Source sheet','Class name','courseId','Notes']);
 assert.equal(e.sheets.get('Errors').rows[0][5],'Error type');
 const before={};for(const name of ['Classes','Students','Grading templates','Response mapping','Errors']){e.sheets.get(name).rows.push(['既存データ']);before[name]=plain(e.sheets.get(name).rows);}
 e.c.runAdminAction('initialize',null,e.c.getConfigRevision_(e.c.getConfig_()));
 for(const name of Object.keys(before))assert.deepEqual(plain(e.sheets.get(name).rows),before[name]);assert.equal(e.isLocked(),false);
});
