import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {editor,readyPage} from './helpers/grading-pages.cjs';
import {scoringEnvironment} from './helpers/scoring-environment.mjs';
import {plain} from './helpers/admin-environment.mjs';

function display(language='ja'){
 const {c}=scoringEnvironment();
 return {language,text(key,args){return c.text_(this.language,key,args);},switch(lang){this.language=lang;this.onPaint?.();}};
}
test('採点の入力中と保存中に切替。フォーカスと0点、行ずれの下書きを保持する',()=>{
 const d=display(),p=readyPage(d),{state,els,markDirty,flushPendingEdits,loadPendingEditFromLocalStorage}=p.h;
 const input=els.scoreInputs[0],count=p.calls.length;
 input.value='0';p.document.activeElement=input;markDirty();
 d.switch('en');assert.equal(p.calls.length,count);assert.equal(p.document.activeElement,input);
 assert.equal(input.value,'0');assert.equal(els.scoreInputs[0],input);
 flushPendingEdits(false);const save=p.calls.at(-1);assert.equal(save.method,'scoringSaveRows');
 assert.equal(save.payload.rows[0].scores[0],'0');
 d.switch('ja');d.switch('en');assert.equal(p.calls.length,count+1);
 save.success({results:[{rowNumber:2,ok:false,errorCode:'ANSWER_CHANGED',error:'変更'}]});
 assert.equal(loadPendingEditFromLocalStorage(state.currentSheet,2).scores[0],'0');
 assert.match(els.statusText.textContent,/Row 2.*response changed.*draft.*Load/is);
 d.switch('ja');assert.match(els.statusText.textContent,/回答が変わった.*下書き.*適用/);
});
test('比較は返却コードを優先し、講評と選択を保持して保留を説明する',()=>{
 const d=display(),p=readyPage(d),h=p.h;
 h.openComparison_('group','a');
 p.calls.at(-1).success({id:'group',accepted:['b'],responses:['a','b','c'].map((key,i)=>({key,rowNumber:i+2,target:{sheetName:'原文'},name:'名前',returnCode:'posted',returnState:'旧表示',state:'adopted',answers:[{header:'質問',value:'回答<0>'}]}))});
 const el=p.elements.get('compareResponse');el.value='c';el.onchange();
 const selection=p.elements.get('adoptionChoices').children[1].children[0];
 d.switch('en');assert.equal(h.state.comparison.other,'c');assert.equal(selection.checked,true);
 const html=p.elements.get('comparisonRight').innerHTML;
 assert.match(html,/原文 Row 4/);assert.match(html,/Posted/);assert.doesNotMatch(html,/旧表示/);assert.match(html,/回答&lt;0&gt;/);
 h.adoptComparison_(null);p.calls.at(-1).success({review:{rows:{},groups:[]},automationEnabled:true});
 assert.match(h.els.statusText.textContent,/hold|won’t be posted/i);assert.doesNotMatch(h.els.statusText.textContent,/daily/);
});
for(const embedded of [false,true])test('テンプレートの編集と選択範囲、差込、日英CSVとエラー '+(embedded?'埋込':'単独'),()=>{
 const d=display(),p=editor(d,embedded);p.e.get('newTemplate').onclick();
 const t=p.h.getData().templates[0],cell=p.e.get('rules').children[0].children[6].children[0];
 const original='評価{合計}、{枠1}';cell.onfocus();cell.value=original;cell.oninput({target:cell});cell.focus();cell.setSelectionRange(1,4);
 const before=p.h.tableText({rules:[{conditions:['','','','',''],outputs:[original,'','']}]}),n=p.calls.length;d.switch('en');
 assert.equal(p.calls.length,n);assert.equal(cell.value,original);assert.equal(cell.selectionEnd,4);
 assert.equal(p.e.get('rules').children[0].children[6].children[0],cell);
 assert.match(cell.attributes['aria-label'],/Output 1/);
 assert.match(p.h.aiText(),/CSV/);assert.match(p.h.aiText(),/\{slot1\}.*\{sum\}/);
 cell.onblur();assert.equal(t.rules[0].outputs[0],original);assert.match(p.h.tableText(t),/^Slot 1,/);assert.throws(()=>p.h.parseTable('1,2'),/8 columns/);
 assert.equal(p.h.parseTable(before)[0].outputs[0],original);
 const en=p.h.tableText(t);d.switch('ja');assert.equal(p.h.parseTable(en)[0].outputs[0],original);
});
function fixture(){
 const {c}=scoringEnvironment(),profile=plain(c.gradeDefault_()),base=profile.base;
 Object.assign(base,{valueHeader:'得点',leading:['roster:name','field:組']});
 const data={language:'ja',issues:[],headers:['得点','組'],classes:[{id:'a',name:'原文',students:[{name:'氏名',email:'a@x'},{name:'二',email:'b@x'}]}],responses:[{id:'a1',courseId:'a',email:'a@x',date:'2026-09-24',fingerprint:'f',source:'回答 2',fields:{得点:'0',組:'壱'}}]};
 c.gradeReadData_=()=>data;
 return {c,profile,data};
}
test('日英CSVは授業回、選択列、0点、空欄を保ち、保存途中は下書きなしの手順も示す',()=>{
 const {c,profile,data}=fixture();
 data.responses.push({...data.responses[0],id:'a2',fingerprint:'f2',fields:{得点:'4',組:'壱'}});
 const issue=c.gradePreview(profile,true,undefined,'en').issues[0];
 profile.rules.duplicates=[{key:issue.key,fingerprint:issue.fingerprint,assignments:{a1:1,a2:2}}];
 const en=c.gradePreview(profile,true,undefined,'en');
 assert.deepEqual(plain(en.classes[0].rows.slice(1)),[['氏名','壱','0','4'],['二','','','']]);
 assert.deepEqual(plain(en.classes[0].rows[0].slice(0,2)),['Name','組']);assert.match(en.classes[0].rows[0][3],/2/);
 assert.throws(()=>c.gradeDownload(profile,en.revision,undefined,'ja'),/プレビュー/);
 data.responses[0].savePending=true;
 assert.match(c.gradePreview(profile,true,undefined,'en').issues[0].message,/partially saved.*no draft.*Save all.*Refresh/);
});
test('出力プレビューで言語を変更したら元の版をダウンロードしない',async()=>{
 const d=display(),{profile}=fixture(),calls=[];
 const ctx=vm.createContext({console,structuredClone,clearTimeout(){},turretDisplay:d,document:{getElementById(){return null;},querySelectorAll(){return [];}}});
 vm.runInContext(readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),ctx);
 const g=vm.runInContext('gradeUI',ctx);
 Object.assign(g,{loaded:true,step:4,profile,store:{revision:'store'},result:{language:'ja',revision:'old',issues:[],classes:[{name:'A',rows:[['名前'],['原文']]}]}});
 ctx.render=()=>{};ctx.status=()=>{};ctx.confirmAction=async()=>true;
 ctx.rpc=async(method)=>{calls.push(method);assert.notEqual(method,"gradeDownload");return {revision:'new',language:'en',issues:[],classes:g.result.classes};};
 d.switch('en');await ctx.gradeAction('download',{});
 assert.ok(!calls.includes('gradeDownload'));assert.notEqual(g.result?.revision,'old');
});

test('日英差込を同じルールで試算・採点。未知のトークンと原文を保持する',()=>{
 const {c}=scoringEnvironment(),p=readyPage(display('en'));
 const message='講評{slot1} / {slot2} / {枠1} / {slot5} / {合計} / {sum} / {slot6}';
 const scores=[0,'',3,4,-1],expected='講評0 /  / 0 / -1 / 6 / 6 / {slot6}';
 assert.equal(c.scoringTemplateText_(message,scores),expected);
 const rule={target:'出力1',message,_tableConditions:Array(5).fill({op:'any'})};
 assert.equal(p.h.evaluateRulesLocallyMulti_([rule],scores,[{target:'出力1'}]).outputs[0],expected);
 assert.equal(rule.message,message);
 assert.match(c.text_('en','sheet.outputNote',{index:1}),/\{slot1\}.*\{sum\}/);
});

test('採点画面で未知の例外原文を伏せ、保存途中と競合を行別に案内する',()=>{
 const d=display('en'),p=readyPage(d),{h}=p;
 h.loadInitData();p.calls.at(-1).failure(Error('private@example.invalid'));
 assert.doesNotMatch(h.els.statusText.textContent,/private|[ぁ-ん一-龯]/);
 p.load();h.els.scoreInputs[0].value='0';h.markDirty();h.flushPendingEdits(false);
 p.calls.at(-1).success({results:[{rowNumber:2,errorCode:'PARTIAL_SAVE',error:'private@example.invalid'}]});
 assert.match(h.els.statusText.textContent,/Row 2.*partially saved.*Save all/);
 assert.doesNotMatch(h.els.statusText.textContent,/private/);
});
test('英語で日付・重複の確認と同日2回のCSV。プレビュー後の回答変更は拒否',()=>{
 const {c,profile,data}=fixture();
 data.responses.push({...data.responses[0],id:'a2',fingerprint:'f2',fields:{得点:'2',組:'壱'}});
 const issue=c.gradePreview(profile,true,undefined,'en').issues[0];
 assert.match(issue.message,/sessions/);
 profile.rules.duplicates.push({key:issue.key,fingerprint:issue.fingerprint,assignments:{a1:1,a2:2}});
 const result=c.gradePreview(profile,true,undefined,'en');
 c.Utilities.newBlob=(data,type,name)=>({getName:()=>name,getBytes:()=>data});
 c.Utilities.base64Encode=data=>Buffer.from(data).toString('base64');
 const file=c.gradeDownload(profile,result.revision,undefined,'en');
 assert.equal(file.mime,'text/csv');assert.match(Buffer.from(file.base64,'base64').toString('utf8'),/Name,組,.*[\r\n]+氏名,壱,0,2/);
 data.responses[1].fields.得点='3';
 assert.throws(()=>c.gradeDownload(profile,result.revision,undefined,'en'),/変更/);
});

test('確認画面を切り替えても採用ID・授業回と編集中の選択を表示する',()=>{
 const {profile,data,c}=fixture(),d=display('ja');
 data.responses.push({...data.responses[0],id:'a2',fingerprint:'f2'});
 const preview=plain(c.gradePreview(profile,true,undefined,'ja'));
 const ctx=vm.createContext({console,structuredClone,turretDisplay:d});
 vm.runInContext(readFileSync('Setting.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/boot\(\);\s*$/,''),ctx);
 const g=vm.runInContext('gradeUI',ctx);
 Object.assign(g,{loaded:true,step:3,data,profile,course:'a',result:preview});
 const key=ctx.gradeCorrectionKey('duplicate-rule',preview.issues[0]);
 g.corrections.set(key,{selected:true,assignments:{a1:'2',a2:'1'}});
 d.switch('en');
 const html=ctx.renderGradeReview();
 assert.match(html,/gradeAssignment0_0[^>]*>.*value="2" selected/);
 assert.match(html,/gradeAssignment0_1[^>]*>.*value="1" selected/);
 assert.match(html,/Choose which responses/);
 assert.doesNotMatch(html,/重複した回答/);
 assert.deepEqual(g.corrections.get(key).assignments,{a1:'2',a2:'1'});
});
test('編集途中の検査と試算を再実行せずに翻訳し、ルール本文を変えない',()=>{
 const d=display(),p=editor(d,false);p.e.get('newTemplate').onclick();
 p.e.get('validate').onclick();
 p.calls.at(-1).success({complete:true,ok:true,issues:[{code:'overlap',rule:2,otherRule:1,output:1,message:'重複します',template:'原文'}]});
 p.e.get('preview').onclick();p.calls.at(-1).success({outputs:['原文','0','']});
 const n=p.calls.length;d.switch('en');
 assert.match(p.e.get('issues').children[0].textContent,/原文.*Overlapping/);
 assert.match(p.e.get('previewResult').textContent,/Output 1.*原文.*Output 2.*0/s);
 assert.equal(p.calls.length,n);
});

test('まとめて保存は成功行も表示し、採点中の追加入力を保存済みと誤認させない',()=>{
 const d=display('en'),p=readyPage(d),{h}=p;
 h.els.scoreInputs[0].value='1';h.markDirty();h.flushPendingEdits(false);
 const request=p.calls.at(-1);
 h.els.scoreInputs[0].value='2';h.markDirty();
 request.success({results:[{rowNumber:2,ok:true}]});
 assert.match(h.els.statusText.textContent,/Row 2.*newer edits/i);
 assert.equal(h.els.scoreInputs[0].value,'2');
 d.switch('ja');assert.match(h.els.statusText.textContent,/2行.*追加入力/);
});
test('CSV取り込みエラーも入力・通信を変更せずに再表示する',()=>{
 const d=display(),p=editor(d,true);p.e.get('newTemplate').onclick();
 p.e.get('pasteText').value='3,原文';p.e.get('previewPaste').onclick();const count=p.calls.length;
 d.switch('en');assert.match(p.e.get('status').textContent,/8 columns/);
 assert.equal(p.e.get('pasteText').value,'3,原文');assert.equal(p.calls.length,count);
});

test('新規英語ブックでテンプレートを保存し英語の枠1〜5と合計だけで講評を生成する',()=>{
 const {c}=scoringEnvironment({config:null});
 c.withAppLock_(()=>c.initializeSheetsUnlocked_('en'));
 assert.equal(c.text_('en','common.japanese'),'Japanese');
 for(const key of ['visibleNote','enabledNote']){
  const note=c.text_('en','sheet.'+key,{index:1});
  assert.doesNotMatch(note,/[ぁ-んァ-ヶ一-龯]/);assert.match(note,/blank/i);assert.match(note,/1/);assert.match(note,/0/);
 }
 assert.equal(c.scoringTemplateFlag_('はい'),true);assert.equal(c.scoringTemplateFlag_('いいえ'),false);
 const p=editor(display('en'),false);p.e.get('newTemplate').onclick();
 const template=plain(p.h.getData().templates[0]);template.name='Science';
 const body='{slot1} {slot2} {slot3} {slot4} {slot5} total {sum}';
 template.rules=p.h.parseTable('Slot 1,Slot 2,Slot 3,Slot 4,Slot 5,Output 1,Output 2,Output 3\n>=0,,,,,'+body+',,');
 const saved=c.scoringSaveTemplateTable({revision:c.scoringGetTemplateTable().revision,templates:[template]});
 assert.equal(saved.templates[0].rules[0].outputs[0],body);
 const scores=[0,1,2,3,4],expected='0 1 2 3 4 total 10';
 assert.equal(c.scoringPreviewTemplate({template:saved.templates[0],scores}).outputs[0],expected);
 const rules=c.scoringGetRules({templateId:'Science'}).rules,h=readyPage(display('en')).h;
 assert.equal(h.evaluateRulesLocallyMulti_(rules,scores,h.resolveRuleOutputSlots_({},rules)).outputs[0],expected);
 assert.doesNotMatch(p.h.aiText(template),/[ぁ-んァ-ヶ一-龯]/);
});

test('採点日時は日数によって単複を切り替え、日付を変えない',()=>{
 const p=readyPage(display('en'));
 for(const [daysLate,label] of [[1,'1 day late'],[-1,'1 day early'],[2,'2 days late']]){
  p.h.loadInitData();const r=p.response();
  r.review.rows[2]={state:'single',returnCode:'posted',timing:{lessonDate:'2026-09-29',daysLate}};
  p.calls.at(-1).success(r);
  const date=p.elements.get('duplicateStatus').children[0];
  assert.match(date.title,/2026-09-29/);assert.ok(date.title.includes(label),date.title);
 }
});
