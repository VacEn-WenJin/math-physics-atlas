'use strict';
const drawingValues=new Map(),pickedFig=new Map();
let galleryArea=-1,galleryFilter='',galleryScroll=0,visibleFigs=[],expandedFig=null;
function chartFor(id){
 const a=figAt.get(id)||[];
 return a.find(f=>f.id===pickedFig.get(id))||a.find(f=>f.ids[0]===id)||a[0]
}
function loadDiagram(id,holder,big=false){
 const f=figByID.get(id);if(!f||!holder)return;
 const l=Number(EN),options=figAt.get(active)||[],[lo,hi,step,init]=f.range,val=drawingValues.get(id)??init;
 const alt=EN?'':'<small lang="en">（'+esc(f.title[1])+'）</small>';
 let chooseList=!big&&options.length>1?'<div class="df-tabs">'+options.map((p,i)=>button('swapFig',String(i+1),p.id,p.id===id?'active':'','aria-label="'+esc(p.title[l])+'" title="'+esc(p.title[l])+'" aria-pressed="'+(p.id===id)+'"')).join('')+'</div>':'';
 holder.className='df-card skipgloss'+(big?' df-enlarged':'');
 holder.dataset.chart=id;
 holder.innerHTML='<div class="df-top"><span>'+say('交互图解','Interactive figure')+' · '+String(f.index+1).padStart(2,'0')+'</span>'+chooseList+'<div class="end row">'+button('resetFig',icon('left',15)+say('复位','Reset'),id,'df-btn')+(big?'':icb('largeFig','fit',say('放大图解','Enlarge figure'),id))+'</div></div><div class="df-title">'+esc(f.title[l])+alt+'</div><div class="df-viewport"><div class="df-plot"></div></div><label class="df-field"><span>'+esc(f.control[l])+'</span><b></b><input type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+val+'"></label><div class="df-answer" role="status"></div>';
 const slider=holder.querySelector('input'),box=holder.querySelector('.df-plot'),label=holder.querySelector('.df-field b'),ans=holder.querySelector('.df-answer');
 function render(){const v=+slider.value,output=chartSVG(f,v,l);
  label.textContent=String(+v.toFixed(7));box.innerHTML=output.svg;ans.textContent=output.reading;slider.setAttribute('aria-valuetext',f.control[l]+' '+label.textContent)}
 slider.oninput=()=>{drawingValues.set(id,+slider.value);render();
  if(big&&$('#at-figure')?.dataset.chart===id)loadDiagram(id,$('#at-figure'))};
 render();
 if(!big){box.setAttribute('aria-label',say('放大图解','Enlarge figure'));box.title=say('点按放大','Click to enlarge');box.onclick=()=>showLargeFig(id)}
}
function showNodeDiagram(n){
 const f=chartFor(n.id),el=$('#at-figure');
 if(f&&el)loadDiagram(f.id,el);
}
function showGallery(reset=false){
 if(reset){galleryArea=-1;galleryFilter='';galleryScroll=0}
 goModal(say('图解目录','Figure gallery')+' · '+figBank.length,'<div class="df-catalogue"><input class="df-search" type="search" autocomplete="off" placeholder="'+say('按图名或关联概念搜索','Search by diagram or concept')+'" aria-label="'+say('搜索图解','Search figures')+'"><div class="tabs" id="df-groups"></div><div id="df-grid"></div></div>','gallery');
 const inp=$('.df-search');
 inp.value=galleryFilter;
 function update(){
  const key=norm(galleryFilter),l=Number(EN);
  $('#df-groups').innerHTML=[{i:-1,name:say('全部','All')},...DOMAINS].map(d=>button('dfGroup',d.name,String(d.i),d.i===galleryArea?'active':'')).join('');
  visibleFigs=figBank.filter(f=>(galleryArea<0||f.ids.some(k=>get(k).d===galleryArea))&&(!key||norm(f.title.join(' ')).includes(key)||f.ids.some(k=>{const n=get(k);return [n.en.name,n.cn.name,n.alias,n.g].some(t=>norm(t).includes(key))})));
  $('#df-grid').innerHTML=visibleFigs.map(f=>button('largeFig','<span class="df-thumb">'+chartSVG(f,drawingValues.get(f.id)??f.range[3],l).svg+'</span><span class="df-caption">'+dot(get(f.ids[0]).color)+esc(f.title[l])+'</span>',f.id,'df-preview')).join('')||'<p class="empty">'+say('没有匹配的图解。','No matching figures.')+'</p>';
 }
 $('#df-groups').onclick=e=>{let b=e.target.closest('button');if(!b)return;galleryArea=+b.dataset.id;update()};
 inp.oninput=()=>{galleryFilter=inp.value;update()};update();$('#modalBody').scrollTop=galleryScroll;
}
function showLargeFig(id,step=false){
 if(kind==='gallery')galleryScroll=$('#modalBody').scrollTop;
 else if(!step){galleryScroll=0;galleryFilter='';galleryArea=-1;visibleFigs=figBank}
 let f=figByID.get(id);if(!f)return;
 expandedFig=id;let i=visibleFigs.indexOf(f);
 const key=say('放大细节','Zoom detail'),body='<div class="df-nav">'+button('backGallery',icon('layers',16)+say('图解目录','All figures'))+button('zoomArt',icon('plus',15)+key,'','df-zoom','aria-pressed="false"')+'<span class="end">'+(i+1)+' / '+visibleFigs.length+'</span>'+icb('prevFig','left',say('上一幅','Previous'))+icb('nextFig','arrow',say('下一幅','Next'))+'</div><div id="df-big"></div><div class="df-related"><h3>'+say('进入相关知识点','Explore these concepts')+'</h3><div class="tabs">'+f.ids.map(k=>button('figNode',esc(get(k).name),k)).join('')+'</div></div>';
 goModal(say('交互图解','Interactive figure'),body,'chart');loadDiagram(id,$('#df-big'),true)
}
function cycleFig(delta){let i=visibleFigs.findIndex(x=>x.id===expandedFig);showLargeFig(visibleFigs[(i+visibleFigs.length+delta)%visibleFigs.length].id,true)}
function chartClick(btn){
 let {act,id}=btn.dataset;
 switch(act){
 case'gallery':showGallery(true);break;
 case'backGallery':showGallery();break;
 case'largeFig':showLargeFig(id);break;
 case'nextFig':cycleFig(1);break;
 case'prevFig':cycleFig(-1);break;
 case'figNode':pickedFig.set(id,expandedFig);choose(id);break;
 case'zoomArt':{let z=$('#df-big').classList.toggle('df-zoomed');btn.setAttribute('aria-pressed',z);btn.innerHTML=(z?icon('minus',15):icon('plus',15))+(z?say('适应窗口','Fit'):say('放大细节','Zoom detail'));break}
 case'swapFig':pickedFig.set(active,id);loadDiagram(id,$('#at-figure'));break;
 case'resetFig':{drawingValues.delete(id);let root=btn.closest('.df-card');loadDiagram(id,root,!!root.closest('#df-big'));if(root.id==='df-big'&&$('#at-figure')?.dataset.chart===id)loadDiagram(id,$('#at-figure'));break}
 }
}
document.addEventListener('keydown',e=>{
 if(kind!=='chart'||e.target.matches('input')||!['ArrowRight','ArrowLeft'].includes(e.key))return;
 e.preventDefault();cycleFig(e.key==='ArrowRight'?1:-1)
});
