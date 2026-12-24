const fs=require('node:fs'),vm=require('node:vm');
function page(display){
 const html=fs.readFileSync('Scoring.html','utf8'),visible=html.split('<template id="ruleBuilderTemplate">')[0],elements=new Map(),events={},calls=[],storage=new Map();
 const element=()=>({value:'',textContent:'',innerHTML:'',style:{},dataset:{},children:[],classList:{values:new Set(),add(v){this.values.add(v);},remove(v){this.values.delete(v);},contains(v){return this.values.has(v);}},addEventListener(name,handler){const previous=this['on'+name];this['on'+name]=function(...args){if(previous)previous.apply(this,args);handler.apply(this,args);};},attributes:{},setAttribute(k,v){this.attributes[k]=String(v);},getAttribute(k){return this.attributes[k]||'';},appendChild(e){this.children.push(e);return e;},replaceChildren(...children){this.children=children;},get options(){return this.children;},querySelectorAll(){return [];},querySelector(){return null;},focus(){},select(){},click(){this.clicked=true;},remove(){},showModal(){this.open=true;},close(){this.open=false;}});
 for(const match of visible.matchAll(/\bid="([^"]+)"/g))elements.set(match[1],element());
 const groups={'.score-input':Array.from({length:5},element)};
 const document={body:element(),readyState:'loading',getElementById:id=>elements.get(id)||null,createElement:element,createDocumentFragment:element,createTextNode:text=>({textContent:text}),querySelectorAll:s=>groups[s]||[],addEventListener:(name,fn)=>{events[name]=fn;}};
 const window={turretDisplay:display,__SCORING_TOOL_ENABLE_TEST_HOOKS__:true,addEventListener(name,fn){events["window:"+name]=fn;}};
 const c=vm.createContext({document,window,console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout:()=>1,clearTimeout(){},google:{script:{get run(){const run={withSuccessHandler(fn){this.success=fn;return this;},withFailureHandler(fn){this.failure=fn;return this;}};return new Proxy(run,{get:(o,k)=>k in o?o[k]:(...args)=>calls.push({method:k,payload:args[0],args,success:o.success,failure:o.failure})});}}}});
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('window.__scoringToolTestHooks = {','window.__scoringToolTestHooks = {state,els,flushPendingEdits,loadRuleTemplates_,resolveRuleOutputSlots_,loadInitData,saveConfig,markDirty,reviewLabel_,comparisonCard_,handleScoresChanged,finishPendingFeedback_,saveCurrentRow,loadPendingEditFromLocalStorage,loadCurrentTemplateRules,renderRulesSummary,updateRulesSummaryHighlight_,renderCurrentRow,openComparison_,adoptComparison_,');
 vm.runInContext(script,c);return {events,calls,elements,window,storage,document,c,h:window.__scoringToolTestHooks};
}
function readyPage(display){
 const p=page(display);p.events.DOMContentLoaded();
 Object.assign(p.h.state,{config:{headerRow:1,startRow:2,scoreCols:['D','','','',''],colChecks:[false,true,false,false,false],displayCols:['G'],ruleOutputSlots:[]},colChecks:[false,true,false,false,false],operationId:'operation',currentSheet:'["book",1]',sheetNames:['["book",1]'],configRevision:'revision-1'});
 p.response=()=>({sheetName:p.h.state.currentSheet,config:JSON.parse(JSON.stringify(p.h.state.config)),configRevision:p.h.state.configRevision,rows:[{rowNumber:2,name:'生徒',displays:['回答'],scores:['','','','',''],comment:''}],headers:[],allHeaders:[{col:'D',header:'点数',label:'点数'},{col:'E',header:'新点数',label:'新点数'}],review:{rows:{},groups:[]}});
 p.load=()=>{p.h.loadInitData();p.calls.at(-1).success(p.response());};p.load();return p;
}
function editor(display,embedded){
 const elements=new Map(),calls=[],events={};
 function element(tag='div'){return {tagName:tag.toUpperCase(),value:'',children:[],style:{},dataset:{},attributes:{},selectionStart:0,selectionEnd:0,addEventListener(k,f){this['on'+k]=f;},setAttribute(k,v){this.attributes[k]=String(v);},getAttribute(k){return this.attributes[k];},removeAttribute(k){delete this.attributes[k];},replaceChildren(){this.children=[];},appendChild(e){e.parentNode=this;this.children.push(e);},get options(){return this.children;},focus(){document.activeElement=this;},select(){this.selectionStart=0;this.selectionEnd=this.value.length;},setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b;},showModal(){this.open=true;},close(){this.open=false;}};}
 const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},createElement:element,addEventListener(k,f){events['document:'+k]=f;}};
 const window={turretDisplay:display,__TEMPLATE_EDITOR_TEST__:true,confirm:()=>true,addEventListener(k,f){events[k]=f;}};
 const c=vm.createContext({document,window,parent:embedded?{turretDisplay:display,postMessage(){}}:window,navigator:{},console,TextDecoder,google:{script:{get run(){const chain={withSuccessHandler(f){this.success=f;return this;},withFailureHandler(f){this.failure=f;return this;}};return new Proxy(chain,{get:(o,k)=>k in o?o[k]:p=>calls.push({method:k,payload:p,success:o.success,failure:o.failure})});}}}});
 const html=fs.readFileSync('Scoring.html','utf8').match(/<template id="ruleBuilderTemplate">([\s\S]*?)<\/template>/)[1];for(const m of html.matchAll(/id="([^"]+)"/g))document.getElementById(m[1]);vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],c);
 calls[0].success({revision:'v1',templates:[],url:'https://docs.google.com/test'});
 return {h:window.templateEditor,e:elements,calls,events};
}
module.exports={page,readyPage,editor};
