// リポジトリ直下で node tools/capture-readme.mjs を実行。Google には接続しない。
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {owner} from '../tests/helpers/display-client.mjs';
import {scoringEnvironment, AdminSheet} from '../tests/helpers/scoring-environment.mjs';
import {validConfig} from '../tests/helpers/admin-environment.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');

function classroom(language) {
  const en=language==='en';
  const names=en?['10A','10B']:['1年A組','1年B組'];
  const students=en?[
    ['Maya Chen','Leo Park','Chloe Wilson','Sam Harris','Ella Nguyen','Noah Diaz'],
    ['Amir Patel','Jade Kim','Luke Allen','Ava Singh','Oscar Hall','Zoe Davis']
  ]:[
    ['青木 みのり','石田 悠太','上野 杏','大野 陸','川村 楓','小林 晴'],
    ['浅野 葵','伊藤 奏','井上 隼人','岡田 芽衣','木村 翼','斎藤 花']
  ];
  const classes=names.map((name,i)=>({id:String(i+1),name,students:students[i].map((name,j)=>({
    name,number:String(j+1),email:'student'+i+j+'@example.invalid'
  }))}));
  const topic=en?'Photosynthesis':'光合成';
  const title=en?'Leaf disk lab':'葉の浮き沈みの実験';
  const questions=en?[
    'What happened to the leaf disks after 10 minutes?',
    'Why did the disks rise?',
    'How would you check that light caused the difference?'
  ]:[
    '10分後、葉の切片はどうなりましたか。',
    '切片が浮いたのはなぜですか。',
    '光の影響かどうかを確かめるには、どんな工夫をしますか。'
  ];
  const answers=en?[
    'In the light, 8 of 10 disks floated. In the dark, only 1 of 10 floated. All the disks were at the bottom when we started.',
    'The leaves made oxygen during photosynthesis. The gas collected in the air spaces inside each disk, so the disks became less dense and floated.',
    'I would repeat the test with disks from the same leaf and use the same volume of solution in both cups.'
  ]:[
    '最初はどちらの容器でも10枚すべてが沈んでいた。10分後、光を当てた方は8枚、暗くした方は1枚だけ浮いた。',
    '光合成で生じた酸素が葉の中のすき間にたまり、切片全体の密度が水より小さくなったため、浮いたと考えた。',
    '同じ葉から切り取った切片を使い、両方の容器に同じ量の溶液を入れて、もう一度比べる。'
  ];
  const rubric=en?['Observation','Evidence','Explanation','Controls','Next step']:['観察','根拠','説明','条件の統一','改善案'];
  const comments=en?[
    'You used counts from both cups to support your conclusion.',
    'Good link between oxygen buildup and the change in density.',
    'How could you keep the lamp from warming just one cup?'
  ]:[
    '両方の容器で浮いた枚数を示して、光の有無による違いを説明できました。',
    '酸素がたまることと、切片全体の密度の変化を結びつけています。',
    'ランプの熱で片方の水温だけが上がらないようにするには、どうしたらよいでしょう。'
  ];
  return {en,classes,topic,title,questions,answers,rubric,comments};
}

function fixture(language) {
  const {en,classes,topic,title,questions,answers,rubric,comments}=classroom(language);
  const {c,ss,source,answer}=scoringEnvironment({config:null,withJa:!en});
  c.HtmlService=owner().c.HtmlService;
  c.ScriptApp.getService=()=>({getUrl:()=>null});
  c.saveDisplayPreferences({language,theme:'light'});
  c.withAppLock_(()=>c.initializeSheetsUnlocked_(language));
  const schema=c.sheetSchema_('en');
  const [email,name,status,date,score]=en?['Email Address','Name','Posting status','Class date','Lab score']:['メールアドレス','名前','送信状態','授業日','実験の得点'];
  const outputs=en?['Strength','Reasoning','Question']:['よい点','考え方','次の問い'];
  const config=c.normalizeAppConfig_({...validConfig(),emailHeader:email,studentNameHeader:name,formStatusHeader:status,
    scoreSourceHeader:rubric[0],fields:[{key:'score',sourceHeader:rubric[0],type:'text'}],messageTemplate:'{score}',
    replyBodyHeader:schema.replyBody,formSheetNamePrefix:classes.map(group=>group.name)});
  c.saveConfig_(config);
  c.withAppLock_(()=>c.initializeSheetsUnlocked_());
  ss.getName=source.book.getName=()=>en?'Biology':'生物基礎';
  source.sheets.clear();
  const marks=[2,2,2,2,1];
  for (const [i,group] of classes.entries()) {
    const sheet=i?new AdminSheet(group.name):answer;
    sheet.name=group.name;
    sheet.rows=[[email,name,status,date,...questions,...rubric,...outputs,en?'Timestamp':'タイムスタンプ'],
      ...group.students.map((student,j)=>[student.email,student.name,j<2?schema.status.waiting:'','2026-10-14',...answers,...marks,...comments,'2026-10-14 10:05:00'])];
    source.sheets.set(sheet.name,sheet);
    ss.getSheetByName(schema.names.send).rows.push(...group.students.slice(0,2).map((s,j)=>
      [source.book.getId(),sheet.name,j+2,j+1,s.email,s.name,group.name,group.id,'demo'+i+j,schema.status.notPosted]));
    ss.getSheetByName(schema.names.students).rows.push(...group.students.map((s,j)=>[j+1,s.email,s.number,s.name,group.name,group.id,'demo'+i+j,'']));
  }
  const suggestions=en?['You supported your claim with data.','You explained why the disks floated.','What else might affect the results?']:
    ['数値を根拠に説明できました。','切片が浮いた理由を説明できました。','ほかに結果に影響するものはありますか。'];
  const rules=suggestions.map((msg,i)=>({enabled:true,conditions:[0,1,2,3,4].map(j=>j===[1,2,4][i]?String(marks[j]):''),
    outputs:comments.map((_,j)=>i===j?msg:'')}));
  c.scoringSaveTemplateTable({revision:c.scoringGetTemplateTable().revision,templates:[{name:title,rules}]});
  c.scoringSetConfig({nameHeader:name,lessonDateHeader:date,displayHeaders:questions,scoreHeaders:rubric,
    slotLabels:rubric,ruleTemplateId:title,ruleOutputSlots:outputs.map((header,i)=>({header,col:['M','N','O'][i],enabled:true}))});

  // 実画面が受け取る管理データと、2クラス分の成績出力用データ。
  const schedule={importHour:16,deliveryHour:17,reminderHour:18,reminderEnabled:true,reminderDetails:true};
  const automation={enabled:true,schedule,activeSchedule:schedule,revision:'sample',lastRuns:[],warnings:[]};
  const records=classes.map(({id,name},i)=>({
    id,kind:'form',courseId:id,className:name,label:name,stage:'scheduled',revision:'sample',
    input:{policy:{},materialTitlePattern:title,topicName:topic,description:en?'Compare the two cups.':'2つの容器を比べよう。'},
    scheduledTime:'2026-10-21T0'+i+':00:00Z',opensAt:'2026-10-21T0'+i+':10:00Z',closesAt:'2026-10-21T0'+(i+1)+':00:00Z'
  }));
  const tabs=classes.map(({name},i)=>({label:name,className:name,ungraded:i+1,waiting:2,returned:2,review:1-i,
    reasons:i?[]:[{code:'unknown',count:1}]}));
  const issue={kind:'unknown',className:classes[0].name,name:classes[0].students[2].name,at:'2026-10-14T08:17:00Z',
    sourceSheet:classes[0].name,sourceRow:4,source:classes[0].name+(en?' / 4':' 4行')};
  const forms={classes:records,records,overview:{tabs,ungraded:3,waiting:4,returned:4,review:1},recovery:{items:[issue],history:[]}};
  const progress=['prepare','classes','students','forms','publish','mapping','sources','fields','template','automation'].map(id=>({id,state:'complete'}));
  const admin={config,contentLanguage:language,ready:true,progress,counts:{selectedClasses:2,classes:2,students:12},sheets:[],revision:'sample',
    managementHeader:schema.management,statusHeader:status,initialPanel:'setup'};
  const profile=c.gradeDefault_(language);
  Object.assign(profile.base,{valueHeader:score,dateHeader:date,start:'2026-10-01',end:'2026-10-31',sort:'number'});
  const dates=['02','07','09','14','16'].map(d=>'2026-10-'+d);
  const results=[
    [[8,9,7,9,10],[7,7,9,8,8],[9,10,8,9,9],[6,7,7,8,8],[8,9,10,9,10],[7,8,6,7,9]],
    [[9,8,10,9,9],[7,7,6,8,7],[7,8,8,9,10],[8,10,9,10,9],[6,7,8,7,8],[9,9,8,8,10]]
  ];
  const responses=classes.flatMap((group,i)=>group.students.flatMap((s,j)=>dates.map((day,k)=>({
    courseId:group.id,id:s.email+day,date:day,email:s.email,fields:{[score]:results[i][j][k]}
  }))));
  const data={language,classes,responses,headers:[date,score]};
  const store={revision:'sample',value:{draft:profile,presets:[]}};
  const preview=()=>({...c.gradeBuild_(data,profile,[]),responses,language,revision:'sample',filenames:classes.map((g,i)=>c.gradeCsvName_(g,i,language))});
  const bootstrap={connected:true,spreadsheetId:ss.getId(),settingsUrl:'/Setting',scoringUrl:'/Scoring',url:'/Workbook'};
  const ok=value=>({status:'fulfilled',value});
  const rpc={
    getWebConsoleBootstrap:()=>bootstrap,
    scoringGetBootstrap:()=>({bootstrap,config:c.scoringGetConfig()}),
    getAdminConsoleSnapshot:()=>({admin:ok(admin),automation:ok(automation)}),
    getFormConsoleData:()=>forms,getManagedMaterialTopics:()=>({topics:[{name:topic}]}),
    gradeGetConsole:()=>({data,store}),gradePreview:preview,gradeSave:()=>({...store,preview:preview()})
  };
  for(const method of ['getDisplayPreferences','saveDisplayPreferences','scoringGetTargets','scoringGetInitData','scoringGetRuleTemplates','scoringGetRules']){
    rpc[method]=(...args)=>c[method](...args);
  }
  return {rpc,html:page=>c.doGet({parameter:{page}}).getContent()};
}

const browser=await chromium.launch({args:['--disable-logging','--log-file='+(process.platform==='win32'?'NUL':'/dev/null'),
  '--disable-gpu','--disable-partial-raster']});
try {
  for(const language of ['en','ja']){
    const {rpc,html}=fixture(language);
    const dir='docs/images/'+language;
    mkdirSync(dir,{recursive:true});
    const page=await browser.newPage({locale:language==='en'?'en-US':'ja-JP',timezoneId:'Asia/Tokyo',viewport:{width:1366,height:880},
      offline:true,serviceWorkers:'block'});
    await page.clock.setFixedTime(new Date('2026-10-16T07:00:00Z'));
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.setDefaultTimeout(5500);
    await page.exposeFunction('demoRpc',(method,args)=>{
      try {assert.ok(Object.hasOwn(rpc,method),method);return rpc[method](...args)??null;}
      catch(e){console.error(method,e.message);errors.push(method);throw e;}
    });
    await page.addInitScript(()=>{
      function run(ok,fail){
        return new Proxy({withSuccessHandler:f=>run(f,fail),withFailureHandler:f=>run(ok,f)},{
          get:(obj,k)=>obj[k]||((...args)=>window.demoRpc(k,args).then(ok,fail))
        });
      }
      window.google={script:{run:run()}};
    });
    const origin='http://turret.invalid/';
    await page.route('**/*',route=>{
      const url=route.request().url();
      if(url===origin+'Scoring'||url===origin+'Setting'){
        return route.fulfill({contentType:'text/html; charset=utf-8',body:html(url===origin+'Scoring'?'scoring':'setting')});
      }
      errors.push(url);return route.abort();
    });
    async function shot(name,width,height){
      await page.setViewportSize({width,height});
      await page.mouse.move(0,0);
      await page.evaluate(()=>document.fonts.ready);
      const visible=await page.evaluate(()=>{
        const board=document.querySelector('#publicationBoard')?.shadowRoot;
        const parts=[document.body.innerText];
        for(const root of [document,board].filter(Boolean)){
          for(const el of root.querySelectorAll('input, textarea, select, [title], [alt]')){
            if(!el.checkVisibility())continue;
            parts.push(el.title,el.alt);
            if(el.matches('textarea, input:not([type=checkbox],[type=radio])'))parts.push(el.value||el.placeholder);
            if(el.matches('select'))parts.push(el.selectedOptions[0]?.textContent);
          }
        }
        if(board)for(const el of board.children)if(el.checkVisibility())parts.push(el.innerText);
        for(const el of [document.documentElement,document.querySelector('#content')]){
          if(el&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1))throw Error('画面が収まりません '+el.tagName);
        }
        return parts.join('\n');
      });
      assert.ok(visible.length>250,name+' の表示が不足しています');
      if(language==='en')assert.doesNotMatch(visible,/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff01-\uff60]/u);
      await page.screenshot({path:dir+'/'+name+'.png',animations:'disabled',caret:'hide'});
      console.log(language,name,width,height);
    }
    try {
      async function changeTheme(theme){
        await page.click('#openSettingsBtn');
        await page.locator('#settingsPanel [data-display="theme"]').selectOption(theme);
        await page.waitForSelector('html[data-scheme='+theme+']');
        await page.click('#closeSettingsBtn');
      }
      await page.goto(origin+'Scoring');
      await page.locator('.score-input').first().waitFor();
      await page.waitForFunction(()=>document.body.innerText.includes('Maya')||document.body.innerText.includes('みのり'));
      await page.locator('#rulesPanelTitle').click();
      await shot('grading',1240,948);
      await changeTheme('dark');
      await page.waitForSelector('html[data-scheme=dark]');
      await page.locator('#rulesPanelTitle').click();
      await shot('grading-dark',1240,948);
      await changeTheme('light');
      await page.goto(origin+'Setting');
      await page.locator('#importHour').waitFor();
      await shot('automation',1280,760);
      await page.click('#stepNav [data-step=publish]');
      await page.locator('#publicationBoard #list tr').first().waitFor();
      await page.check('#publicationBoard #all');
      await shot('forms',1366,740);
      await page.click('[data-panel=maintenance]');
      await page.locator('.return-table').waitFor();
      // 管理タブのメンテナンス、共有言語、移行のカードは同じ左右端に揃える。
      const bounds=await page.evaluate(()=>['#returnTools','[data-action=sheetNotes]','[data-migration=preview]'].map(selector=>{
        const {left,right}=document.querySelector(selector).closest('.card').getBoundingClientRect();
        return [left,right];
      }));
      assert.deepEqual(bounds,[bounds[0],bounds[0],bounds[0]]);
      await shot('management',1280,1090);
      await page.click('[data-panel=grades]');
      for(let i=0;i<3;i++)await page.click('[data-grade-action=next]');
      await page.locator('.grade-files').waitFor();
      await shot('grades',1280,1000);
      assert.deepEqual(errors,[]);
    } finally {await page.close();}
  }
} finally { await browser.close(); }
