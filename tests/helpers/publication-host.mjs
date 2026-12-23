import vm from 'node:vm';

// GASの画面組み立てと保存処理を、ブラウザの描画に依存せず検証する。
export function mountBoard(c){
 const elements=new Map();
 const node=id=>{
  if(!elements.has(id))elements.set(id,{rows:[],style:{},dataset:{},value:'',textContent:'',hidden:false,addEventListener(){},querySelectorAll:()=>[],classList:{add(){},remove(){}}});
  return elements.get(id);
 };
 const root={querySelectorAll:()=>[],querySelector:node,getElementById:node,addEventListener(){}};
 c.AbortController=AbortController;
 c.clearTimeout=()=>{};c.setTimeout=()=>0;
 c.ResizeObserver=class{observe(){}disconnect(){}};
 c.window={addEventListener(){}};
 c.document={...c.document,addEventListener(){}};
 c.mountPublicationBoard({attachShadow:()=>root,closest:node});
 return {root,node,model:vm.runInContext('state.publication',c)};
}
