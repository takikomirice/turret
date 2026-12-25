import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {editor,readyPage} from './helpers/grading-pages.cjs';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';

const [grading,templates]=readFileSync('Scoring.html','utf8').split('<template id="ruleBuilderTemplate">');
test('表示設定は歯車の先頭だけに置き、テンプレートは単独でも埋込でも継承する',()=>{
 assert.equal(grading.match(/data-display-controls/g)?.length,1);
 assert.ok(grading.indexOf('id="settingsDesc"')<grading.indexOf('data-display-controls'));
 assert.ok(grading.indexOf('data-display-controls')<grading.indexOf('id="screenTitleInput"'));
 assert.doesNotMatch(templates,/data-display-controls/);
 assert.doesNotMatch(grading+templates,/data-license/);
 assert.match(templates,/data-display-title="templates.title"/);
 const top=templates.match(/<nav[\s\S]*?<\/nav>/)[0];
 assert.ok(top.includes('id="help"')&&top.includes('id="save"'));
 assert.ok(templates.indexOf('id="templateSelect"')>templates.indexOf('</nav>'));
 assert.ok(templates.indexOf('id="templateMenu"')<templates.indexOf('id="reload"'));
 assert.match(templates,/<dialog id="helpDialog"[\s\S]*?data-copy="templates.copy.createOrDuplicateATemplateEdit"[\s\S]*?id="aiText"/);
});
test('未保存の改名はIME確定・取消を分け、保存要求にだけ反映する',()=>{
 const {e,calls,h}=editor();
 e.get('newTemplate').onclick();
 const original=h.getData().templates[0].name;
 const name=e.get('templateName'),rename=e.get('renameTemplate');
 rename.onclick();
 name.value='入力中';
 name.onkeydown({key:'Enter',isComposing:true});
 assert.equal(name.hidden,false);
 assert.equal(h.getData().templates[0].name,original);
 name.onkeydown({key:'Escape',preventDefault(){}});
 assert.equal(name.hidden,true);
 assert.equal(name.value,original);
 rename.onclick();name.value='Sample <draft>';
 name.onkeydown({key:'Enter',preventDefault(){}});
 assert.equal(e.get('templateSelect').options[0].textContent,'Sample <draft>');
 assert.equal(calls.length,1);
 rename.onclick();name.value='Save this';
 e.get('save').onclick();
 assert.equal(calls.at(-1).method,'scoringSaveTemplateTable');
 assert.equal(calls.at(-1).payload.templates[0].name,'Save this');
 assert.ok(e.get('save').disabled);
 calls.at(-1).failure(Error('private'));
 assert.equal(e.get('save').disabled,false);assert.ok(h.isDirty());
});
test('行ごとの4操作は線画と行番号つきのラベルを持ち、複製・移動・削除・元に戻すが動く',()=>{
 const {c}=scoringEnvironment(),{e,h}=editor({language:'en',text:(k,a)=>c.text_('en',k,a)},true);
 assert.equal(e.get('renameTemplate').disabled,true);
 assert.equal(e.get('deleteTemplate').disabled,true);
 e.get('newTemplate').onclick();
 const actions=i=>e.get('rules').children[i].children.at(-1).children;
 assert.equal(actions(0).length,4);
 for(const b of actions(0)){
  assert.match(b.innerHTML,/<svg/);assert.match(b.title,/1/);assert.equal(b.title,b.attributes['aria-label']);
 }
 assert.ok(actions(0)[0].disabled&&actions(0)[1].disabled);
 h.pasteCells('1');actions(0)[2].onclick();assert.equal(e.get('rules').children.length,2);
 h.pasteCells('2');actions(1)[0].onclick();
 assert.equal(h.getData().templates[0].rules[0].conditions[0],'2');
 actions(1)[3].onclick();assert.equal(e.get('rules').children.length,1);
 e.get('undo').onclick();assert.equal(e.get('rules').children.length,2);
 e.get('redo').onclick();assert.equal(e.get('rules').children.length,1);
});
test('編集画面を開き直すときは元のHTMLを読み直さない',()=>{
 const p=readyPage(),frame=p.elements.get('ruleBuilderFrame'),dialog=p.elements.get('ruleBuilderDialog');
 let reads=0;
 p.elements.set('ruleBuilderTemplate',{get innerHTML(){reads++;return 'google.script.run';}});
 p.elements.get('openRuleBuilder').onclick();
 assert.equal(frame.srcdoc,'parent.google.script.run');
 dialog.close();
 p.elements.get('openRuleBuilder').onclick();
 assert.ok(dialog.open);
 assert.equal(reads,1);
});
test('閉じる要求は埋込エディタからだけ受け付ける',()=>{
 const p=readyPage(),frame=p.elements.get('ruleBuilderFrame'),dialog=p.elements.get('ruleBuilderDialog');
 let closed=0;dialog.close=()=>closed++;frame.contentWindow={};
 const dismiss=source=>p.events['window:message']({source,data:{type:'template-editor-close'}});
 dismiss({});assert.equal(closed,0);
 dismiss(frame.contentWindow);assert.equal(closed,1);
});
