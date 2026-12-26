const glyphs={search:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5"/>',book:'<path d="M12 6C8 3 4 4 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-2 0-6-1-10 2zm0 0v15"/>',bars:'<path d="M4 20v-6m7 6V4m7 16V9" stroke-width="3"/>',help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.5 1-2 1.5-2 2.7m0 3h.02"/>',layers:'<path d="M2 7l10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/>',left:'<path d="M20 12H4m7 7-7-7 7-7"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M4 12h16M12 4v16"/>',fit:'<path d="M4 9V4h5m6 0h5v5M9 20H4v-5m16 0v5h-5"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',side:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/>',arrow:'<path d="M2 12h20m-5 5 5-5-5-5"/>',both:'<path d="m6 8-4 4 4 4m12-8 4 4-4 4M2 12h3m3 0h2m4 0h2m3 0h3"/>',done:'<circle cx="12" cy="12" r="9"/><path d="m7.8 12 3 3 5.6-6"/>',empty:'<circle cx="12" cy="12" r="8.5"/>',study:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 6a6 6 0 0 1 0 12z" />',save:'<path d="M6 3h12v18l-6-4-6 4z"/>',saved:'<path fill="currentColor" d="M6 3h12v18l-6-4-6 4z"/>',path:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M9 18h8a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h8"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',open:'<path d="M13 4h7v7m0-7L9 15m0-10H4v15h15v-6"/>',download:'<path d="M12 3v13m5-5-5 5-5-5M4 16v5h16v-5"/>',upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>'};
function icon(k,size=18){return '<i aria-hidden="true"><svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg></i>'}
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),dot=c=>'<b class="dot" style="--c:'+c+'"></b>';
const storekey='mathphy.atlas.progress.v1',names=['未学习','学习中','已掌握'],signs=['empty','study','done'],fresh=()=>({v:1,marks:{},stars:[],last:'zred',goal:null,recent:[]});
let profile=fresh(),volatile=false,trail=[],idx=0,sectionHistory=[],draft=null,kind='',listing='ongoing',currentPath=null,toastTimer;
function validate(p){
 if(!p||p.v!==1||!p.marks||Array.isArray(p.marks)||typeof p.marks!=='object'||!Array.isArray(p.stars)||!Array.isArray(p.recent)||p.stars.concat(p.recent).some(id=>!by.has(id))||!by.has(p.last)||(p.goal!=null&&!by.has(p.goal)))throw Error('资料格式或图谱版本不匹配');
 let clean=fresh();for(let [id,s] of Object.entries(p.marks)){if(!by.has(id)||![1,2].includes(s))throw Error('遇到无效的学习状态');clean.marks[id]=s}
 clean.last=p.last;clean.stars=[...new Set(p.stars)];clean.goal=p.goal||null;clean.recent=[...new Set(p.recent)].slice(0,60);return clean
}
try{let t=localStorage.getItem(storekey);if(t)profile=validate(JSON.parse(t))}catch(e){volatile=true}
function persist(){try{localStorage.setItem(storekey,JSON.stringify(profile));volatile=false}catch(e){volatile=true;notify('浏览器未允许本地保存，请在学习记录中导出进度。')}}
function notify(s){let x=$('#toast');clearTimeout(toastTimer);if($('#modal').open)$('#modal').append(x);else document.body.append(x);x.textContent=s;x.hidden=false;toastTimer=setTimeout(()=>x.hidden=true,3100)}
const state=id=>profile.marks[id]||0,known=id=>state(id)===2,need=id=>!known(id);
let directoryOpen=false;
let active=by.has(location.hash.slice(1))?location.hash.slice(1):profile.last;
function route(id){let s=new Set();function rec(v){if(s.has(v))return;for(let a of get(v).pre)rec(a);s.add(v)}rec(id);return [...s]}
const deps=id=>route(id).slice(0,-1),missing=id=>deps(id).filter(need);
function button(act,label,id='',cl='',attrs=''){return '<button data-act="'+act+'"'+(id?' data-id="'+id+'"':'')+' class="'+cl+'" '+attrs+'>'+label+'</button>'}
function icb(act,k,label,id='',cls=''){return button(act,icon(k),id,'iconbtn '+cls,'aria-label="'+esc(label)+'" title="'+esc(label)+'"')}
function nodeRow(id,num='',full=false){
 let n=get(id),k=state(id);return '<div class="link">'+(num!==''?'<span class="stepnum">'+String(num).padStart(2,'0')+'</span>':'')+
 button('mark',icon(signs[k],18),id,'mark s'+k,'aria-pressed="'+known(id)+'" aria-label="'+esc((k===2?'撤销掌握 ':'标记掌握 ')+n.name)+'" title="'+names[k]+' · '+(k===2?'撤销掌握':'标记掌握')+'"')+
 button('node',dot(n.color)+'<span>'+esc(n.name)+(full?'<small>'+n.dn.name+' · '+n.g+'　'+names[k]+'</small>':'')+'</span>'+icon('right',14),id,'go')+'</div>'
}
function block(title,html,end=''){return '<div class="block"><div class="row"><h3>'+title+'</h3><div class="end">'+end+'</div></div>'+html+'</div>'}
const links=ids=>'<div class="links">'+ids.map(id=>nodeRow(id)).join('')+'</div>',meter=(a,b)=>'<div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="'+b+'" aria-valuenow="'+a+'"><b style="width:'+(b?100*a/b:100)+'%"></b></div>';
function goalbox(){
 let id=profile.goal;if(!id)return '';let path=route(id),left=path.filter(need),next=left[0];return '<div class="goalbox"><div class="row" style="margin:0"><span class="note">目标 · '+esc(get(id).name)+'</span>'+icb('clearGoal','x','取消目标')+'</div>'+meter(path.length-left.length,path.length)+'<div class="row">'+button('path','查看路径 '+(path.length-left.length)+' / '+path.length,id)+(next&&next!==active?button('node','继续 · '+esc(get(next).name)+' ›',next):active!==id?button('node','返回目标 ›',id):'<span class="mini">'+(next?'当前节点待掌握':'路径已完成')+'</span>')+'</div></div>'
}
function spectrum(){return '<div class="spectrum"><div class="row"><strong>1 + z = λ<sub>观</sub> / λ<sub>发</sub></strong><span class="end readout" id="wval"></span></div><div class="spectra"><span>静止谱</span><div class="bar"><span id="emit"></span></div><span>观测谱</span><div class="bar"><span id="observe"></span></div></div><div class="row"><input type="range" aria-label="红移 z" id="redslider" min="0" max="0.4" value="'+red+'" step="0.01"><span class="mini" style="white-space:nowrap" id="aval"></span></div><div class="mini">固定波长轴 380–780 nm，黑线表示同组吸收线。</div></div>'}
let red=.25;
function updateRed(){if(!$('#redslider'))return;red=+$('#redslider').value;let bars=v=>[397,434,486,518].map(l=>'<em style="left:'+((l*(1+v)-380)/4)+'%"></em>').join('');$('#emit').innerHTML=bars(0);$('#observe').innerHTML=bars(red);$('#wval').textContent='z = '+red.toFixed(2);$('#aval').textContent='a 发 = '+(1/(1+red)).toFixed(3);$('#redslider').oninput=updateRed}
function refList(x){return x.refs.map(k=>'<div class="refs">'+button('read','<b>'+(k.startsWith('r')?'星系与恒星':k)+'</b>'+esc(SECTIONS[k].name)+icon('right',14),k)+'</div>').join('')+
 (x.papers||[]).map(([t,url])=>'<div class="refs"><a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(t)+icon('open',15)+'</a></div>').join('')}
function panel(preserve=false){
 directoryOpen=false;
 let d=$('#detail'),old=d.scrollTop,answerOpen=$('.qbox details')?.open,n=get(active),fav=profile.stars.includes(active),k=state(active),p=n.pre,done=p.filter(known).length,total=deps(active),left=total.filter(need);
 d.style.setProperty('--sel',n.color);
 let across=n.shared.slice(0,3);let related=across.length?'<div class="across"><span>跨领域</span>'+across.map(d=>button('cross',dot(DOMAINS[d].color)+DOMAINS[d].name,String(d),'area')).join('')+'</div>':'';
 let ready=left.length===0, pr=p.length?'<div class="note">'+(ready?'全部前置已掌握':done===p.length?'直接前置已掌握，更早的基础还有 '+left.length+' 项':'含间接前置，还需掌握 '+left.length+' 项')+'</div>'+links(p):'<p class="note">这里可以直接开始，没有指定前置知识。</p>';
 d.innerHTML=goalbox()+'<div class="row"><div class="bread">'+button('domain',dot(n.color)+n.dn.name,String(n.d))+'<span class="muted">/</span>'+button('browseGroup',n.g,n.id)+'</div><div class="end row">'+icb('star',fav?'saved':'save',fav?'取消收藏':'收藏知识点',active,'flag '+(fav?'on':''))+icb('closepanel','side','收起详情')+'</div></div><h1 class="name">'+esc(n.name)+'</h1>'+related+'<div class="segment" role="group" aria-label="我的掌握程度">'+names.map((t,i)=>button('status',icon(signs[i],16)+t,'',i===k?'active':'','data-value="'+i+'" aria-pressed="'+(i===k)+'"')).join('')+'</div><div class="desc">'+n.text+'</div>'+(active==='zred'?spectrum():'')+'<div class="actions">'+button('read',icon('book',16)+'展开精读',n.refs[0],'action primary')+button('path',icon('path',17)+'学习路径',active,'action')+'</div>'+
 block('前置知识',pr,'<span class="pill '+(ready?'good':'')+'">'+(p.length?done+' / '+p.length+' 直接前置':'起点')+'</span>')+
 (n.next.length?block('可以继续学',links(n.next),'<span class="note">'+n.next.length+' 项</span>'):'')+(n.rel.length?block('双向关联',links(n.rel),icon('both',19)):'')+
 block('用一道题自测','<div class="qbox">'+n.q[0]+'<details '+(preserve&&answerOpen?'open':'')+'><summary>查看解答</summary><p>'+n.q[1]+'</p></details></div>')+
 block('讲义与延伸阅读',refList(n))+'<div class="block"><div class="actions">'+button('near',icon('layers',16)+'查看一跳关系','','action')+button('goal',icon('target',16)+(profile.goal===active?'取消目标':'设为目标'),active,'action aim')+'</div></div>';
 updateRed();d.scrollTop=preserve?old:0;refresh()
}
function refresh(){let m=DATA.filter(n=>known(n.id)).length;$('#recordN').textContent=m+' / '+STATS.nodes;$('#mapcounts').innerHTML='<b>'+STATS.nodes+'</b> 个知识点　<b>'+STATS.topics+'</b> 个主题　<b>'+(STATS.pre+STATS.rel).toLocaleString('en-US')+'</b> 条关系';controls();invalid()}
function closePop(){$('#domains').hidden=true;$('#domainsBtn').setAttribute('aria-expanded','false');$('#hits').hidden=true}
function showPanel(){ $('#panel').hidden=false;$('#showpanel').hidden=true }
function goModal(title,body,type,keep=false){
 let m=$('#modal'),s=$('#modalBody'),old=s.scrollTop;kind=type;m.classList.toggle('reading',type==='read');$('#mtitle').textContent=title;s.innerHTML=body;if(!m.open)m.showModal();s.scrollTop=keep?old:0;closePop()
}
function dismiss(){if($('#modal').open)$('#modal').close();kind=''}
function choose(id,deep=false,remember=true){
 if(!by.has(id))return;const fromModal=$('#modal').open;
 if(remember&&active!==id){trail.push(active);if(trail.length>100)trail.shift()}
 active=id;profile.last=id;profile.recent=[id,...profile.recent.filter(t=>t!==id)].slice(0,60);persist();closePop();dismiss();$('#search').value='';$('#search').blur();
 if(mobile()&&fromModal)$('main').classList.add('big');if(mobile()&&deep)$('main').classList.remove('big');
 showPanel();panel();focusPoint(active,deep&&!local);try{history.replaceState(null,'','#'+id)}catch(e){}
}
function setMark(id,v){if(v)profile.marks[id]=v;else delete profile.marks[id];persist();if(directoryOpen&&focusD!==-1)directory(focusD,$('#detail details[open]')?.dataset.topic,true);else panel(true);if(kind.startsWith('cross'))cross(+kind.slice(5));else if(kind==='path')showPath(currentPath,true);else if(kind==='records')records(listing,true);else if(kind==='read')updateReaderState()}
function setGoal(id){profile.goal=id===profile.goal?null:id;persist();panel();if(kind==='path')showPath(currentPath,true);else if(kind==='records')records(listing,true)}
function showPath(id,keep=false){
 currentPath=id;let full=route(id),undone=full.filter(need),done=full.length-undone.length,a=undone[0],goal=profile.goal===id;
 let msg=a?'<div class="tipbox"><p class="note">建议先学</p><div class="row"><b>'+esc(get(a).name)+'</b>'+button('nextStudy','从这里开始 '+icon('arrow',16),a,'action primary end')+'</div></div>':'<div class="tipbox hot">这条路径已全部掌握。</div>';
 goModal('学习路径 · '+get(id).name,'<div class="row"><span class="note">已掌握 '+done+' / '+full.length+' · 包含目标</span>'+button('goal',icon('target',15)+(goal?'取消目标':'设为目标'),id,'action end'+(goal?' aim':''))+'</div>'+meter(done,full.length)+msg+'<p class="note">按依赖顺序排列，共同前置只出现一次。点击圆圈标记掌握，点击名称阅读。双向关联不影响完成度。</p><div class="links">'+full.map((t,i)=>nodeRow(t,i+1,true)).join('')+'</div>','path',keep)
}
let queryText='',hitsList=[];
function norm(s){return s.toLowerCase().normalize('NFKC').replace(/[\s_–-]/g,'')}
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/\s+/g,'');
for(let n of DATA)n.terms=[n.name,n.alias,n.g,n.dn.name,n.refs.join(' '),plain(n.text+' '+n.q[0])+' '+n.refs.map(x=>SECTIONS[x].name).join(' ')].map(norm);
function search(){
 let q=norm($('#search').value),s=$('#hits');$('#domains').hidden=true;
 let scores=[];if(q){for(let n of DATA){let score=0;n.terms.forEach((v,i)=>{let j=v.indexOf(q);if(j===-1)return;score=Math.max(score,(v===q?120:0)+[100,82,78,76,55,45][i]-(j===0?0:5))});if(score)scores.push({n,score})}scores.sort((a,b)=>b.score-a.score||b.n.degree-a.n.degree)}
 else scores=[...new Set([...profile.recent.slice(0,6),'zred','r48','cconfig','pfield','sband','mriesz','r63'])].map(id=>({n:get(id)}));
 hitsList=scores.map(a=>a.n.id);idx=0;queryText=q;s.innerHTML='<div class="summary">'+(q?'匹配 '+scores.length+' 个知识点':'最近浏览与推荐入口')+'</div>'+scores.map(({n},i)=>button('find',dot(n.color)+'<span>'+esc(n.name)+'<small class="note">'+n.dn.name+' · '+n.g+' · '+names[state(n.id)]+'</small></span>'+icon('right',14),n.id,'choice '+(!i?'hi':''))).join('')+(scores.length?'':'<div class="empty">试试“声视界”“CMB”或“量子场论”</div>');s.hidden=false;s.scrollTop=0
}
function directory(d,grp=null,keep=false){
 directoryOpen=true;const area=DOMAINS[d],host=$('#detail'),top=host.scrollTop;host.style.setProperty('--sel',area.color);
 let topics=groups.filter(g=>g.d.i===d).sort((a,b)=>a.nn[0].h-b.nn[0].h);
 host.innerHTML=goalbox()+'<div class="row"><span class="bread">'+dot(area.color)+'领域浏览</span><div class="end">'+icb('returnNode','left','返回知识点')+icb('closepanel','side','收起详情')+'</div></div><h1 class="name">'+area.name+'</h1><div class="note">'+topics.length+' 个方向 · '+area.all.length+' 个知识点 · 已掌握 '+area.all.filter(x=>known(x.id)).length+' 个</div><div class="rainbow"></div><p class="note">颜色由细分方向和相邻知识点共同决定。选择一个方向可以放大，点名称进入学习。</p><div class="indexList">'+topics.map(g=>{
 let n=g.nn[0],done=g.nn.filter(x=>known(x.id)).length;
 return '<details data-topic="'+esc(g.label)+'" '+(grp===g.label?'open':'')+'><summary>'+dot(lch(n.h))+'<span>'+g.label+'</span><small>'+done+' / '+g.nn.length+'</small>'+icon('down',14)+'</summary>'+links(g.nn.slice().sort((a,b)=>a.depth-b.depth).map(x=>x.id))+'</details>'}).join('')+'</div>';
 const openTopic=sec=>{let group=topics.find(g=>g.label===sec.dataset.topic),nn=group.nn;
 let xs=nn.map(x=>x.x),ys=nn.map(x=>x.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 view={x:(x0+x1)/2,y:(y0+y1)/2,k:clamp(Math.min(1020/(x1-x0+82),840/(y1-y0+75)),2.3,7)};resetCoords()};
 if(grp){let sec=host.querySelector('details[open]');openTopic(sec);host.scrollTop=sec.offsetTop-87}
 for(let s of host.querySelectorAll('.indexList details'))s.addEventListener('toggle',()=>{if(s.open&&s.isConnected){openTopic(s);host.querySelectorAll('details').forEach(q=>{if(q!==s)q.open=false});if(!keep)host.scrollTop=Math.max(0,s.offsetTop-78)}});
 if(keep)host.scrollTop=top;if(!grp&&!keep)host.scrollTop=0;refresh()
}
function cross(d){
 let n=get(active),list=[['前置知识',n.pre],['后续知识',n.next],['双向关联',n.rel]];
 goModal(n.name+' · '+DOMAINS[d].name,'<p class="note">以下为当前节点在该领域的直接联系。选中名称可跳转，勾选只改变该节点的掌握状态。</p>'+list.map(([t,ids])=>{let ss=ids.filter(id=>get(id).d===d);return ss.length?block(t,links(ss)):''}).join(''),'cross'+d)
}
function domains(){
 let x=$('#domains'),show=x.hidden;closePop();if(!show)return;
 x.innerHTML=button('domain',icon('layers',16)+'全部领域<small>'+DATA.length+'</small>','all','domain '+(focusD<0?'active':''))+DOMAINS.map(d=>button('domain',dot(d.color)+d.name+'<small>'+d.all.length+'</small>',String(d.i),'domain '+(focusD===d.i?'active':''))).join('');x.hidden=false;$('#domainsBtn').setAttribute('aria-expanded','true')
}
function records(tab='ongoing',keep=false){
 listing=tab;let prefs=[['ongoing','学习中',DATA.filter(t=>state(t.id)===1).map(t=>t.id)],['saved','已收藏',profile.stars],['ready','前置已齐',DATA.filter(t=>!state(t.id)&&!missing(t.id).length).map(t=>t.id)],['done','已掌握',DATA.filter(t=>known(t.id)).map(t=>t.id)],['recent','最近浏览',profile.recent]];
 let ids=prefs.find(t=>t[0]===tab)[2],total=prefs[3][2].length;
 let summary='<div class="row"><b>已掌握 '+total+' / '+DATA.length+'</b><div class="end row">'+button('export',icon('download',15)+'导出','','action')+button('import',icon('upload',15)+'导入','','action')+'</div></div>'+meter(total,DATA.length)+'<p class="note" style="margin:9px 0">'+(volatile?'浏览器未允许保存，请先导出。':'进度保存在此浏览器。换设备、改文件位置或清理数据前请先导出。')+'</p>';
 goModal('学习记录',goalbox()+summary+'<div class="tabs">'+prefs.map(([v,t,l])=>button('recordsTab',t+' '+l.length,v,v===tab?'active':'')).join('')+'</div><div class="modalList">'+(ids.length?ids.map(id=>nodeRow(id,'',true)).join(''):'<div class="empty">这里还没有记录。可以从前置已齐的知识点开始。</div>')+'</div>','records',keep)
}
function download(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(profile,null,2)],{type:'application/json'}));a.download='数理星图-学习进度-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('#importFile').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(f.size>300000)throw Error();draft=validate(JSON.parse(await f.text()));goModal('导入学习记录','<p>文件包含 '+Object.keys(draft.marks).length+' 个学习状态和 '+draft.stars.length+' 个收藏。</p><p class="note">合并会保留两份记录中较高的掌握状态，并合并收藏。恢复则使用文件中的记录覆盖当前进度。</p><div class="tabs">'+button('merge','合并记录','','active')+button('replace','恢复此备份')+button('records','取消')+'</div>','confirm')}
 catch(err){draft=null;notify('进度文件无效，未更改原有学习记录。')}
};
function recover(merge){
 if(!draft)return;
 if(merge){for(let [id,v] of Object.entries(draft.marks))profile.marks[id]=Math.max(state(id),v);profile.stars=[...new Set([...profile.stars,...draft.stars])];profile.recent=[...new Set([...profile.recent,...draft.recent])].slice(0,60);profile.goal=profile.goal||draft.goal}
 else profile=draft;
 draft=null;persist();choose(profile.last);records('done');notify('已导入记录。')
}
function library(){
 let items=Object.keys(BOOK).map(k=>'<details><summary>'+k+'　'+esc(BOOK[k].title)+'</summary>'+BOOK[k].ks.map(ref=>button('read',ref+'　'+esc(SECTIONS[ref].name),ref)).join('')+'</details>').join('');
 let sky=DATA.filter(n=>n.id.startsWith('r')).map(n=>button('read',n.id.slice(1)+'　'+n.alias,n.id)).join('');
 goModal('资料库','<p class="note">知识点可跳到相关推导、实验和例题。拓展节点的联读章节提供所需基础，概念说明与自测在节点中。</p><div class="booklist"><details><summary>星系与恒星 · 104 组问答与图解</summary>'+sky+'</details>'+items+'</div><p class="note">资料源包括《数学与现代物理》合编本、《星系与恒星》、宇宙学、连续介质、微分几何与测度论课程笔记。原稿校读见第 49 章，更多资料见第 54 章。</p>','library')
}
function updateReaderState(){let k=$('#readerMark');if(k){let v=known(active);k.innerHTML=icon(v?'done':'empty')+(v?'已掌握 · 撤销':'标记掌握')}}
function readSection(ref,record=true){
 let s=SECTIONS[ref];if(!s)return;if(kind!=='read')sectionHistory=[];if(record)sectionHistory.push(ref);
 let astro=ref.startsWith('r'),ch=+ref.split('.')[0],base=astro?'星系与恒星 · '+ref.slice(1):'第 '+ch+' 章 · '+BOOK[ch].title;
 let ids=DATA.filter(n=>n.refs.includes(ref)),n=get(active);
 let list=astro?DATA.filter(x=>x.id[0]==='r').map(x=>x.id):Object.keys(BOOK).flatMap(k=>BOOK[k].ks);
 let ix=list.indexOf(ref),before=list[ix-1],after=list[ix+1];
 let heading=(sectionHistory.length>1?button('readBack',icon('left',14)+'上一处'):'')+(n.refs.includes(ref)?button('mark','',active,'','id="readerMark"'):'')+button('library','资料库 '+icon('book',14));
 let bottom='<div class="rbot">'+(before?button('read',icon('left',15)+'上一节',before):'')+(after?button('read','下一节 '+icon('arrow',15),after):'')+'</div>';
 let wrap='<div class="rbot" style="margin:0 0 20px;border:0;padding:0">'+heading+'</div><div class="reader"><div class="overline">'+esc(base)+'</div><h2>'+esc(s.name)+'</h2>'+s.body+'</div>'+bottom;
 if(ids.length)wrap+='<h3>回到图谱</h3><div class="tabs">'+ids.map(x=>button('node',esc(x.name),x.id)).join('')+'</div>';
 
 goModal(astro?'天文问答':'精读　'+ref,wrap,'read');updateReaderState();if(typeof mountLabs==='function')mountLabs(ref)
}
function help(){
 goModal('怎么使用数理星图','<div class="tips"><strong>移动与缩放</strong><p>滚轮以光标为中心缩放，拖动可平移。触屏支持双指缩放。点击彩色领域名可以放大整个领域。全图显示代表性标签，放大后逐步显示更多。双击空白处可放大。</p><strong>颜色与方向</strong><p>每个细分方向在色轮上有基准位置。节点会向相连的其他知识点偏色，跨领域线条在两端颜色之间渐变。颜色用来帮助辨认邻近主题，不代表难度或学科权重。点击侧栏的跨领域标签可查具体联系。</p><strong>从问题出发</strong><p>点击圆点或知识点文字。实线箭头从前置指向后续，虚线双箭头表示双向关联。全图弱化远处的线，切换「局部关系」只看当前节点和相邻节点。圆点大小反映连接数和精选入口，不代表难度。</p><strong>补前置，再返回目标</strong><p>打开「学习路径」，按依赖顺序列出所有前置。点击「从这里开始」会保留原目标。勾选只改变当前节点，系统不会代你学完更早的知识。可以按自己的基础跳读。</p><strong>保存与备份</strong><p>圆圈表示未学习，半圆表示学习中，对勾表示已掌握。金色小点代表收藏。状态由你自评。浏览器本地保存与使用的文件位置和浏览器配置有关，请定期在「学习记录」导出备份。</p><strong>快捷键</strong><p>按 / 搜索。搜索框中可用上下键和回车。图上用方向键平移，+、− 缩放，0 回到全图。Esc 关闭弹窗。手机上点按或拖动详情顶部横条展开与收起。</p><div class="note">图谱有 '+STATS.nodes+' 个节点，'+STATS.pre+' 条有向前置，'+STATS.rel+' 对双向关联。选取的前置用于本图的学习路径，可以自行跳到任何节点。建议从分析力学或感兴趣的观测问题开始。</div></div><div class="tabs">'+button('find','从分析力学开始','cconfig','active')+button('find','从微波背景开始','zcmb')+'</div>','help')
}
function execute(btn){
 let {act,id,value}=btn.dataset;
 switch(act){
 case'home':case'fit':case'atlas':globalFit();break;
 case'near':localView();break;
 case'domains':domains();return;
 case'domain':globalFit(id==='all'?-1:+id);break;
 case'browseGroup':{let n=get(id);local=false;focusD=n.d;directory(n.d,n.g);break}
 case'cross':cross(+id);break;
 case'returnNode':panel();focusPoint(active);break;
 case'undo':if(trail.length)choose(trail.pop(),false,false);break;
 case'plus':zoom(1.35);break;case'minus':zoom(1/1.35);break;
 case'closepanel':$('main').classList.remove('big');$('#panel').hidden=true;$('#showpanel').hidden=false;$('main').classList.remove('big');break;
 case'showpanel':showPanel();break;
 case'sheet':$('main').classList.toggle('big');break;
 case'dismiss':dismiss();break;
 case'help':help();break;
 case'status':setMark(active,+value);break;
 case'mark':setMark(id,known(id)?0:2);break;
 case'star':profile.stars=profile.stars.includes(active)?profile.stars.filter(x=>x!==active):[active,...profile.stars];persist();panel(true);break;
 case'goal':setGoal(id);break;
 case'clearGoal':setGoal(profile.goal);break;
 case'path':showPath(id);break;
 case'nextStudy':profile.goal=currentPath;choose(id);break;
 case'node':choose(id);break;
 case'find':local=false;choose(id,true);break;
 case'library':library();break;
 case'read':readSection(id);break;
 case'readBack':sectionHistory.pop();readSection(sectionHistory.at(-1),false);break;
 case'records':records();break;
 case'recordsTab':records(id);break;
 case'export':download();break;
 case'import':$('#importFile').click();break;
 case'merge':recover(true);break;
 case'replace':recover(false);break;
 }
 closePop()
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(b){execute(b);return}
 if(e.target.matches('.astropic')){e.target.classList.toggle('enlarged');return}
 let a=e.target.closest('a.ref');if(a){e.preventDefault();let k=Number(a.hash.slice(2));readSection(k+'.1');return}
 if(!e.target.closest('.finder,.mapselect'))closePop();
 if(e.target===$('#modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}
});
$('#modal').addEventListener('close',()=>{if(!$('#modal').open)kind=''});
$('#search').oninput=search;$('#search').onfocus=search;$('#search').onclick=search;
document.addEventListener('keydown',e=>{
 if(e.isComposing||$('#modal').open)return;
 if(e.key==='Escape'){closePop();$('#search').blur();return}
 if(document.activeElement!==$('#search')){if(e.key==='/'){e.preventDefault();$('#search').focus()}return}
 if(!hitsList.length)return;
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();idx=(idx+(e.key==='ArrowUp'?-1:1)+hitsList.length)%hitsList.length;let x=$$('#hits button');x.forEach((v,i)=>v.classList.toggle('hi',i===idx));x[idx]?.scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'){e.preventDefault();local=false;choose(hitsList[idx],true)}
});
let fingerY;$('#handle').addEventListener('pointerdown',e=>{fingerY=e.clientY;e.target.setPointerCapture(e.pointerId)});$('#handle').addEventListener('pointerup',e=>{let delta=e.clientY-fingerY;if(Math.abs(delta)>20){$('main').classList.toggle('big',delta<0);let stop=e=>{e.stopImmediatePropagation();e.preventDefault()};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,true),350)}});
for(let i of $$('[data-icon]'))i.outerHTML=icon(i.dataset.icon);
new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);
window.addEventListener('storage',e=>{if(e.key!==storekey||!e.newValue)return;try{let p=validate(JSON.parse(e.newValue));profile=p;panel(true);if(kind==='path')showPath(currentPath,true);if(kind==='records')records(listing,true)}catch(e){}});
window.addEventListener('hashchange',()=>{let id=location.hash.slice(1);if(by.has(id))choose(id,true)});
panel();resize();if(volatile)notify('本地进度暂不可用，可使用学习记录中的导入和导出。');
function mountLabs(ref){
function insertLab(id,topic,intro,name,min,max,step,start,render,place='figure'){
if(!({'09':['9.4','9.5'],'16':['16.3'],'35':['35.4','35.5'],'36':['36.1','36.2']}[id]||[]).includes(ref))return;const anchor=$('.reader');const box=document.createElement('aside');box.className='lab';
box.innerHTML='<strong>'+topic+'</strong><p class="tip">'+intro+'</p><div class="drawing"></div><div class="controls"><label>'+name+'<span class="val"></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'"></label><output aria-live="polite"></output></div>';anchor.append(box);
const knob=box.querySelector('input');
function update(){let [val,g,desc]=render(+knob.value);box.querySelector('.val').textContent=val;box.querySelector('.drawing').innerHTML='<svg viewBox="0 0 600 236" fill="#16374d" role="img" aria-label="'+topic+'">'+g+'</svg>';box.querySelector('output').textContent=desc}
knob.oninput=update;update()}
const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>';
const stroke=(x,y,X,Y,c='#aec5c5',w=1.4)=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
const fn=(f,lo,hi,a,b,col)=>'<path fill="none" stroke="'+col+'" stroke-width="3" d="'+Array.from({length:401},(_,i)=>{let t=i/400;return (i?'L':'M')+(42+520*t).toFixed(2)+' '+(198-165*(f(lo+(hi-lo)*t)-a)/(b-a)).toFixed(2)}).join('')+'"/>';
const ocean='#08786e',rust='#aa542b',pi=Math.PI;
insertLab('09','动手算  ·  换一个拨弦位置','弦的总长归一到 1。左图是初始形状，右图是前九个谐波的位移振幅绝对值。试着拨在二分之一或三分之一处。','距左端的比例',1,29,1,15,k=>{
let u=k/30,x=26+214*u;let s=stroke(26,189,240,189)+stroke(26,189,x,49,ocean,3)+stroke(x,49,240,189,ocean,3)+txt(130,225,'拨弦处')+stroke(283,189,580,189)+txt(431,26,'谐波振幅  |Aₙ| / h');let zeros=[];
for(let n=1;n<=9;n++){let y=Math.abs(2*Math.sin(n*pi*u)/(pi*pi*n*n*u*(1-u))),x1=286+n*30;if(y<1e-8)zeros.push(n);s+=stroke(x1,189,x1,189-170*y,n===1?ocean:rust,15)+txt(x1,216,n)}
return [k+'/30 ≈ '+u.toFixed(3),s,zeros.length?'消失的谐波为第 '+zeros.join('、')+' 次。拨弦点落在这些模式的节点上。':'前九次谐波都被激发。接近节点的模式振幅仍然很小。']},'h2:last-of-type');
insertLab('16','动手算  ·  平衡点怎样分裂','取外场为零，四次项系数为 1。改变二次项系数，圆点表示稳定的最低点。','二次项系数 r',-1,1,.05,.5,r=>{
let f=x=>r*x*x/2+x**4/4,m=Math.sqrt(Math.max(0,-r)),s=stroke(42,132,562,132)+stroke(302,28,302,198)+fn(f,-1.14,1.14,-.4,1.15,ocean)+txt(302,225,'序参量 m')+txt(53,24,'f − f₀');s=s.replace('M42 132 L562 132','M42 155.42 L562 155.42');
for(let x of m?[m,-m]:[0])s+='<circle r="6" fill="'+rust+'" cx="'+(302+260*x/1.14)+'" cy="'+(198-165*(f(x)+.4)/1.55)+'"/>';
return [r.toFixed(2),s,(m?'两处最低点分别在 ±'+m.toFixed(3)+'，原点失稳。':r===0?'原点仍为极小值，二次曲率恰好为零。':'原点是唯一稳定极小值。')+' 最小自由能差为 '+f(m).toFixed(3)+'。']});
insertLab('35','动手算  ·  增加探针能改善精度吗','固定总探针预算。纵轴给出相对无噪独立探针的灵敏度增益 √N ηᴺ。每个候选组长都取整数，忽略预算取整。','单粒子相干因子 η',.8,1,.005,.95,q=>{
let best=0,n0=1,s=stroke(40,198,566,198)+stroke(40,198,40,23)+stroke(40,169,566,169,'#b26b46')+txt(21,174,'1')+txt(94,18,'增益')+txt(298,231,'每组粒子数 N');
for(let n=1;n<=32;n++){let g=Math.sqrt(n)*q**n;if(g>best){best=g;n0=n}let x=38+16*n;s+=stroke(x,198,x,198-29*g,ocean,8)+((n%8===0||n===1)?txt(x,217,n):'')}
return [q.toFixed(3),s,'在 1 到 32 个粒子的范围里，最优组长为 '+n0+'，增益 '+best.toFixed(2)+' 倍。橙线表示无噪独立探针的基准。']},'h2:last-of-type');
insertLab('36','动手算  ·  改变中微子的飞行距离','取两味真空近似，质量平方差绝对值为 0.0025 eV²，振幅因子为 0.80。横轴为束流能量，竖线标出第一峰。','基线长度 L（km）',100,1000,5,295,L=>{
let c=1.267*.0025*L,E=2*c/pi,x=42+520*(E-.15)/2.15,s=stroke(42,198,562,198)+stroke(42,198,42,33)+fn(y=>.8*Math.sin(c/y)**2,.15,2.3,0,1,ocean)+stroke(x,35,x,198,rust,2.5)+txt(69,23,'概率')+txt(548,230,'GeV')+txt(24,70,'0.8');for(let u of [.5,1,1.5,2])s+=txt(42+520*(u-.15)/2.15,222,u);
return [L+' km',s,'从高能侧数第一峰在 '+E.toFixed(3)+' GeV。若同时把能量和基线加倍，真空振荡相位保持不变。']});

}
