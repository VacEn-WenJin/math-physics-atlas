'use strict';
const fieldsEN=['Mathematics','Mechanics & fields','Quantum physics','Condensed matter & statistics','Particle physics','Cosmology & gravity','Astrophysics'];
const termsCN=Object.keys(TRANSLATIONS).filter(x=>x.length>=2&&x.length<=20&&!['其中','关于','时候','方向','一个','系统','给定','条件','相同','这个','不是','可以','使用','需要','结果','表示','导读','如何','速度','因为','过程','运动','方法','数学','基本','关系','直接','物理','方程','函数','粒子','有限','模型','理论','确定','观测','数据','取值','图像','常数'].includes(x)).sort((a,b)=>b.length-a.length);
const termPattern=new RegExp(termsCN.map(x=>x.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('|'),'g');
function gloss(el,seen=new Set()){
 if(!el||EN)return;
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),todo=[];let t;
 while((t=walker.nextNode()))if(/[\u3400-\u9fff]/.test(t.textContent)&&!t.parentElement.closest('svg,.katex,.english,button,a,code,.source,.overline,.meta,.unit,.lab,h1,.spectrum,.skipgloss'))todo.push(t);
 for(let text of todo){let s=text.nodeValue,f=document.createDocumentFragment(),at=0;
  for(let m of s.matchAll(termPattern)){let k=m[0],e=TRANSLATIONS[k];if(!e||seen.has(k)||s.slice(m.index+k.length).match(/^[（(][A-Za-z]/)||e.length>86)continue;
   seen.add(k);f.append(document.createTextNode(s.slice(at,m.index+k.length)));
   let a=document.createElement('span');a.className='english';a.textContent='（'+e+'）';a.lang='en';f.append(a);at=m.index+k.length
  }if(at){f.append(document.createTextNode(s.slice(at)));text.replaceWith(f)}
 }
}
function setWarp(on){warpOn=on;$('#warp').checked=on;stage.classList.toggle('warp',on);$('#custom .tool').classList.toggle('active',on)}
$('#morph').addEventListener('input',e=>{if(local)globalFit();setMorph(+e.target.value);storeMap()});
$('#warp').onchange=e=>{if(local)globalFit();setWarp(e.target.checked)};
const divider=$('#divider');
function widthTo(w){if(mobile())return;const v=clamp(w,Math.min(385,innerWidth*.45),innerWidth-365);document.documentElement.style.setProperty('--side',v+'px');try{localStorage.setItem('atlas.reader.ratio',v/innerWidth)}catch(e){}}
divider.onpointerdown=e=>{divider.setPointerCapture(e.pointerId);document.body.style.userSelect='none'};
divider.onpointermove=e=>{if(divider.hasPointerCapture(e.pointerId))widthTo(innerWidth-e.clientX)};
divider.onlostpointercapture=()=>document.body.style.userSelect='';
divider.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))widthTo($('#panel').clientWidth+(e.key==='ArrowLeft'?30:-30))};
divider.ondblclick=()=>widthTo(innerWidth*.44);
function restoreWidth(){try{let r=+localStorage.getItem('atlas.reader.ratio');if(r>0)widthTo(innerWidth*r)}catch(e){}}
restoreWidth();window.addEventListener('resize',restoreWidth);
for(let n of DATA){
 n.cn={name:n.name,text:n.text,g:n.g,q:n.q,papers:n.papers};
 n.terms.push(norm(n.en.name),norm(n.en.g));
}
for(let d of DOMAINS)d.cn=d.name;
for(let s of Object.values(SECTIONS))s.cn={name:s.name,body:s.body};
for(let s of Object.values(BOOK))s.cn=s.title;
function signal(n){
 let label=say('知识脉络','Connections'),ready=missing(n.id),done=n.pre.filter(known).length;
 return '<div id="at-links">'+block(say('前置知识','Prerequisites'),'<p class="note">'+(n.pre.length?(ready.length?say('包括间接前置，尚有 '+ready.length+' 项待掌握。',ready.length+' open items including earlier prerequisites.'):say('所有前置均掌握。','All prerequisites mastered.')):say('可直接从这里开始。','No prerequisites.'))+'</p>'+links(n.pre),'<span class="pill">'+done+' / '+n.pre.length+'</span>')+
 (n.next.length?block(say('后续知识','What to learn next'),links(n.next)): '')+(n.rel.length?block(say('双向关联','Related subjects'),links(n.rel)):'')+
 block(say('内容与关系相近','Nearest by similarity'),'<p class="note">'+say('综合内容和关系计算，仅作探索，不计入学习路径。','Content and link similarity only. These are not required steps.')+'</p>'+links(n.similar))+
 '<div class="actions" style="margin-top:14px">'+button('near',icon('layers',16)+say('局部关系','Local view'),'','action')+button('goal',icon('target',16)+(profile.goal===active?say('取消目标','Clear goal'):say('设为目标','Set goal')),active,'action aim')+'</div></div>'
}
function caseStudies(n){
 let ix=n.labs||[],seen=new Set(),parts=[];
 for(let i of ix){if(seen.has(i))continue;seen.add(i);let l=LABS[i],t=EN?l.en:l;
 parts.push('<section class="study"><span class="unit">'+say('专题精读','Worked study')+'</span><h2>'+t.title+'</h2><h4>'+say('背景与问题','Background & question')+'</h4><p>'+t.hist+'</p><h4>'+say('数学推导','Derivation')+'</h4><p>'+t.derive+'</p><h4>'+say('科学计算','Numerical example')+'</h4><p>'+t.calc+'</p><a class="source" target="_blank" rel="noopener" href="'+esc(l.url)+'">'+esc(t.cite)+icon('open',13)+'</a></section>')}
 return parts.join('')
}
function studyText(n){
 let ids=n.refs,first=ids[0],astro=first.startsWith('r'),h=SECTIONS[first];
 const extra=ids.slice(1).filter(k=>+k.split('.')[0]>50&&+k.split('.')[0]<54&&!k.startsWith('r'));
 let linked=extra.map(k=>'<section class="sectionHead"><span class="unit">'+say('历史与实验','History & experiments')+' · '+k+'</span><h2>'+SECTIONS[k].name+'</h2>'+SECTIONS[k].body+'</section>').join('');
 return '<div id="at-study" class="prose">'+
 '<p class="topicIntro">'+n.text+'</p>'+(figAt.has(n.id)?'<div id="at-figure"></div>':'')+(n.id==='zred'?spectrum():'')+
 '<div id="at-case">'+historyLink(n)+caseStudies(n)+'</div><section id="at-source" class="sectionHead"><span class="unit">'+(astro?say('星系与恒星 · 问答 ','Stars & galaxies · ')+first.slice(1):say('关联讲义 · ','Lecture · ')+first)+'</span><h2>'+h.name+'</h2>'+h.body+'</section>'+linked+
 '<div id="at-test" class="sectionHead"><span class="unit">'+say('自测与复算','Check your understanding')+'</span><div class="qbox">'+n.q[0]+'<details><summary>'+say('查看解答','Reveal solution')+'</summary><p>'+n.q[1]+'</p></details></div></div></div>'
}
function panel(preserve=false){
 directoryOpen=false;
 let d=$('#detail'),old=d.scrollTop,answerOpen=$('.qbox details')?.open,n=get(active),fav=profile.stars.includes(active),k=state(active);
 d.style.setProperty('--sel',n.color);
 const across=n.shared.slice(0,3),left=missing(n.id).length;
 let crossHtml=across.length?'<div class="across"><span>'+say('交叉方向','Also linked to')+'</span>'+across.map(id=>button('cross',dot(DOMAINS[id].color)+DOMAINS[id].name,String(id),'area')).join('')+'</div>':'';
 let mark='<div class="segment" role="group" aria-label="'+say('我的掌握程度','Learning state')+'">'+names.map((t,i)=>button('status',icon(signs[i],15)+t,'',i===k?'active':'','data-value="'+i+'" aria-pressed="'+(i===k)+'"')).join('')+'</div>';
 let jump=(id,t)=>button('jump',t,id);
 d.innerHTML=goalbox()+'<div class="row"><div class="bread">'+button('domain',dot(n.color)+n.dn.name,String(n.d))+'<span class="muted">/</span>'+button('browseGroup',n.g,n.id)+'</div><div class="end row">'+icb('star',fav?'saved':'save',fav?say('取消收藏','Remove bookmark'):say('收藏知识点','Bookmark'),active,'flag '+(fav?'on':''))+icb('closepanel','side',say('收起详情','Hide reading pane'))+'</div></div>'+
 '<h1 class="name">'+esc(n.name)+(!EN?'<small lang="en">（'+esc(n.en.name)+'）</small>':'')+'</h1>'+crossHtml+mark+
 '<div class="pathbar"><span class="'+(!left?'ready':'')+'">'+(left?say('还需补足 '+left+' 项前置',left+' prerequisites remaining'):n.pre.length?say('前置已齐','Prerequisites complete'):say('可直接开始','Ready to start'))+'</span>'+button('jump',say('查看关系','Connections')+icon('right',13),'links')+'</div>'+
 '<div class="sticky">'+jump('study',say('导读','Overview'))+(figAt.has(n.id)?jump('figure',say('图解','Figure')):'')+(n.labs?.length?jump('case',say('推导与计算','Derivation')):'')+jump('source',say('讲义','Lecture'))+jump('test',say('自测','Quiz'))+button('path',icon('path',15)+say('学习路径','Study path'),active,'navpath')+'</div>'+
 studyText(n)+signal(n)+block(say('精读原节与参考资料','Full sections & references'),refList(n))+'<p class="note" style="margin-top:18px">'+say('中文术语在本页首次出现时附英文。英文为辅助译文，涉及符号定义请对照同一节点的中文原文。','Machine-assisted translation with a curated glossary. Check the Chinese source at this node for notation and wording.')+'</p>';
 if(!EN)gloss($('#at-study'),new Set([n.name]));
 if(preserve&&answerOpen)$('.qbox details').open=true;showNodeDiagram(n);updateRed();addCalculator(n);mountLabs(n.refs[0],$('#at-source'));d.scrollTop=preserve?old:0;refresh();uiEN(d)
}
function englishLab(box,id,knob){
 const m={'09':['Pluck point and harmonics','The plucked shape and the first nine harmonic amplitudes. Move the pluck point along a string of unit length.','Fraction from the left end'],'16':['Equilibrium branches','Zero external field, unit quartic coefficient. The markers show the minima of the free energy.','Quadratic coefficient r'],'35':['Probe count and precision','At fixed total budget, the gain over noiseless independent probes is √N ηᴺ. Compare integer group sizes.','Single-probe coherence η'],'36':['Changing the neutrino baseline','Two-flavour vacuum model with mass-squared splitting 0.0025 eV² and amplitude 0.8. The vertical line marks the first maximum.','Baseline L (km)']}[id];
 let v=+knob.value,out='',f=box.querySelector('.drawing');box.querySelector('strong').textContent=m[0];box.querySelector('.tip').textContent=m[1];box.querySelector('label').firstChild.textContent=m[2];f.querySelector('svg').setAttribute('aria-label',m[0]);for(let t of f.querySelectorAll('text'))t.textContent=({'拨弦处':'Pluck point','谐波振幅  |Aₙ| / h':'Harmonics |Aₙ| / h','序参量 m':'Order parameter m','增益':'Gain','每组粒子数 N':'Probes per group N','概率':'Probability'})[t.textContent]||t.textContent;
 if(id==='09'){let zeros=[];for(let n=1;n<=9;n++)if(n*v%30===0)zeros.push(n);out=zeros.length?'Missing harmonics: '+zeros.join(', ')+'. The string was plucked at a node of those modes.':'All nine harmonics are excited.'}
 if(id==='16')out=(v<0?'Two minima at ±'+Math.sqrt(-v).toFixed(3):v===0?'One minimum at zero with zero curvature':'One minimum at zero')+'. Minimum free energy difference = '+(v<0?-v*v/4:0).toFixed(3)+'.';
 if(id==='35'){let n=Array.from({length:32},(_,i)=>i+1),f=x=>Math.sqrt(x)*v**x;n.sort((a,b)=>f(b)-f(a));out='Best group size from 1 to 32: '+n[0]+'. Gain = '+f(n[0]).toFixed(2)+' relative to the orange baseline.'}
 if(id==='36')out='First peak from the high-energy side: '+(2*1.267*.0025*v/Math.PI).toFixed(3)+' GeV. Scaling both energy and baseline by the same factor preserves the phase.';
 box.querySelector('output').textContent=out
}
function switchLang(en,initial=false){
 let d=$('#detail'),ratio=d.scrollTop/Math.max(1,d.scrollHeight-d.clientHeight),current=$$('.sticky~[id],#at-figure,#at-case,#at-source,#at-test,#at-links').filter(k=>k.offsetTop<=d.scrollTop+68).at(-1),diff=current?d.scrollTop-current.offsetTop:0;
 EN=en;document.documentElement.lang=EN?'en':'zh-CN';document.title=say('数理星图 · 数学与现代物理','Math & Physics Atlas');
 if(!initial)try{localStorage.setItem('atlas.language',en?'en':'zh')}catch(e){}
 for(let n of DATA)Object.assign(n,EN?n.en:n.cn);
 for(let s of Object.values(SECTIONS))Object.assign(s,EN?s.en:s.cn);
 for(let s of Object.values(BOOK))s.title=EN?s.en:s.cn;
 for(let t of groups)t.label=EN?t.nn[0].en.g:t.cn;
 for(let t of DOMAINS)t.name=EN?fieldsEN[t.i]:t.cn;
 names.splice(0,3,...(EN?['Not started','Studying','Mastered']:['未学习','学习中','已掌握']));
 $$('#langs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===(EN?'en':'zh'))));
 $('#brand span').textContent=say('数理星图','Math Atlas');$('#search').placeholder=mobile()?say('搜索知识点','Search'):say('搜索中英文知识点或公式','Search concepts in either language');
 $('#allMode').textContent=say('全图','Map');$('#nearMode').textContent=say('局部关系','Local');$('#custom .tool span').textContent=say('布局','Layout');
 $('#galleryBtn span').textContent=say('图解','Figures');$('#galleryBtn').setAttribute('aria-label',say('图解目录','Figure gallery'));$('#top [data-act=library] span').textContent=say('资料库','Library');$('#top [data-act=records] span').textContent=say('学习记录','Progress');
 $('#arrange h3').textContent=say('调整知识云','Map layout');let opts=$$('#arrange .row span');opts[0].textContent=say('内容相似','Similarity');opts[1].textContent=say('前置关系','Prerequisites');opts[2].textContent=say('作用半径','Radius');
 $('#arrange label').lastChild.textContent=say('拖动节点与邻域','Move neighbourhoods');$('#warpNote').textContent=say('开启后拖动圆点调整形状，拖动空白处仍可平移。','Drag a node to reshape the cloud. Drag empty space to pan.');
 $('[data-act=unwarp]').textContent=say('撤销拖动','Undo move');$('[data-act=resetLayout]').textContent=say('还原布局','Restore');
 $$('.lines span').forEach((u,i)=>u.lastChild.textContent=(EN?['Prerequisite','Related','Mastered']:['前置','关联','已掌握'])[i]);
 $('#showpanel').lastChild.textContent=say(' 打开详情',' Reader');
 setMorph(morph);closePop();
 if(directoryOpen&&focusD>=0)directory(focusD);else panel();
 if(!initial){let c=current&&document.getElementById(current.id);d.scrollTop=c?Math.max(0,c.offsetTop+diff):ratio*(d.scrollHeight-d.clientHeight)}
 refresh();uiEN(d);uiEN($('#mapcounts'));invalid()
}
const uiDict={
 '静止谱':'Rest','观测谱':'Observed','固定波长轴 380–780 nm，黑线表示同组吸收线。':'Fixed range 380–780 nm. The dark marks trace the same absorption lines.',
 '全部领域':'All fields','最近浏览与推荐入口':'Recent and suggested','试试“声视界”“CMB”或“量子场论”':'Try “sound horizon”, “CMB” or “QFT”.',
 '学习路径':'Study path','建议先学':'Suggested first step','从这里开始':'Start here','设为目标':'Set goal','取消目标':'Clear goal','未学习':'Not started','学习中':'Studying','已掌握':'Mastered','资料库':'Library','阅读':'Read','星系与恒星':'Stars & galaxies','精读':'Lesson','天文问答':'Astronomy','返回目标':'Back to goal','前置知识':'Prerequisites','后续知识':'Next topics','双向关联':'Related topics','上一处':'Back','上一节':'Previous','下一节':'Next','回到图谱':'Back to map','标记掌握':'Mark as mastered','已掌握 · 撤销':'Mastered · undo','已收藏':'Bookmarks','最近浏览':'Recent','前置已齐':'Ready','学习记录':'Learning progress','导出':'Export','导入':'Import','合并记录':'Merge','恢复此备份':'Restore backup','取消':'Cancel','导入学习记录':'Import progress','已导入记录。':'Progress imported.','领域浏览':'Browse fields','当前节点待掌握':'Current item pending','路径已完成':'Study path complete','这条路径已全部掌握。':'All items on this path are mastered.',
 '按依赖顺序排列，共同前置只出现一次。点击圆圈标记掌握，点击名称阅读。双向关联不影响完成度。':'Shared prerequisites appear once in dependency order. Tick a circle to mark mastery or select a name to read. Related topics do not count towards completion.',
 '以下为当前节点在该领域的直接联系。选中名称可跳转，勾选只改变该节点的掌握状态。':'These are the direct connections in this field. Select a title to read or tick a circle to mark mastery.',
 '进度保存在此浏览器。换设备、改文件位置或清理数据前请先导出。':'Saved in this browser. Export before switching devices, moving the file or clearing data.',
 '这里还没有记录。可以从前置已齐的知识点开始。':'Nothing here yet. Start with the Ready list.',
 '颜色由细分方向和相邻知识点共同决定。选择一个方向可以放大，点名称进入学习。':'Colour follows the topic and its neighbours. Open a topic to frame its nodes, then select a title to read.',
 '知识点可跳到相关推导、实验和例题。拓展节点的联读章节提供所需基础，概念说明与自测在节点中。':'Open a lecture for more derivations, experiments and exercises. The individual nodes provide explanations and self-checks.',
 '星系与恒星 · 104 组问答与图解':'Stars and galaxies · 104 study questions',
 '资料源包括《数学与现代物理》合编本、《星系与恒星》、宇宙学、连续介质、微分几何与测度论课程笔记。原稿校读见第 49 章，更多资料见第 54 章。':'Sources include the combined textbook, astronomy notes and coursework on cosmology, continua, differential geometry and measure theory. See chapters 49 and 54 for corrections and reading.',
 '合并会保留两份记录中较高的掌握状态，并合并收藏。恢复则使用文件中的记录覆盖当前进度。':'Merge keeps the higher mastery state and combines bookmarks. Restore replaces progress with the backup.'
};
function uiEN(el){if(!EN||!el)return;
 let tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),t;
 while(t=tree.nextNode()){
 let v=t.nodeValue,a=v.trim();if(!/[\u3400-\u9fff]/.test(a)||t.parentElement.closest('.katex,.reader figure,.prose figure,.english,svg'))continue;
 let b=uiDict[a]||a.replace('学习路径 · ','Study path · ').replace('星系与恒星 · ','Stars & galaxies · ').replace('已掌握 ','Mastered ').replace(' · 包含目标',' · including goal').replace('匹配 ','Found ').replace(' 个知识点',' topics').replace(' 个方向',' groups').replace(' 个主题',' themes').replace('个主题',' themes').replace('个知识点',' concepts').replace('条关系',' links').replace(' 条关系',' links').replace('目标 · ','Goal · ').replace('继续 · ','Next · ').replace('返回目标','Back to goal').replace('查看路径','View path').replace(/第 (\d+) 章/g,'Chapter $1').replace('文件包含 ','Backup contains ').replace(' 个学习状态和 ',' tracked items and ').replace(' 个收藏。',' bookmarks.');
 if(b!==a)t.nodeValue=v.replace(a,b)
 }}
const uiWatch=new MutationObserver(list=>{if(!EN)return;for(let m of list)for(let el of m.addedNodes)if(el.nodeType===1)uiEN(el);else if(el.parentElement&&el.nodeType===3)uiEN(el.parentElement)});
for(let s of ['#detail','#hits','#domains','#modal','#mapcounts','#toast'])uiWatch.observe($(s),{childList:true,subtree:true});
let enFirst=false;try{enFirst=localStorage.getItem('atlas.language')==='en'}catch(e){}
switchLang(enFirst,true);resize();if(volatile)notify(say('本地进度暂不可用，可使用学习记录中的导入和导出。','Local storage unavailable. Export progress for safekeeping.'));
