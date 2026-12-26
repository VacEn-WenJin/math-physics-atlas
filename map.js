'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),by=new Map(DATA.map(x=>[x.id,x])),get=id=>by.get(id),clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mobile=()=>matchMedia('(max-width:850px)').matches;
const DOMAINS=[
['数学','#a990ff',209,215,184,179,'mcalc','meigen','mfourier','mgroup','mprob'],
['经典力学与场','#66c4ff',591,136,167,113,'cconfig','cham','clor','cmax'],
['量子物理','#52e0c1',566,427,153,134,'psch','pent','posc','pspin'],
['凝聚态与统计','#ffb658',197,650,172,166,'sband','sbcs','slandau','sphonon'],
['粒子物理','#f586a6',602,755,165,111,'psm','phiggs','pqed','pnu'],
['宇宙学与引力','#7ddcfb',966,180,170,135,'zred','zcmb','zfried','zsch'],
['天体物理','#b4d876',967,616,186,204,'r63','r31','alim','r42','r52']
].map(([name,color,x,y,rx,ry,...pick],i)=>({i,name,color,x,y,rx,ry,pick,all:DATA.filter(n=>n.d===i)}));
let EDGES=[],groups=[];
for(let x of DATA){x.next=[];x.dn=DOMAINS[x.d];x.color=x.dn.color}
for(let x of DATA){for(let p of x.pre){get(p).next.push(x.id);EDGES.push({a:get(p),b:x,dir:1})}for(let p of x.rel)if(p<x.id)EDGES.push({a:get(p),b:x,dir:0})}
for(let x of DATA){x.degree=x.pre.length+x.next.length+x.rel.length;x.hub=x.dn.pick.includes(x.id)}
const hues=[293,238,174,70,355,210,127];
const band={
'微积分':263,'实分析':273,'变分与渐近':250,'复变函数':307,'傅里叶分析':274,'常微分方程':250,'偏微分方程':236,'数值分析':270,'最优化':281,'数据反演':296,'线性代数':311,'矩阵谱论':304,'算子谱论':284,'泛函分析':281,'群与表示':325,'测度构造':318,'勒贝格积分':309,'概率基础':330,'概率极限':337,'统计推断':342,'随机过程':350,'曲线几何':244,'曲面几何':254,'流形几何':247,'微分形式':264,'拓扑与规范':292,'初等数论':316,'图论与离散结构':303,'组合数学':319,
'广义坐标':229,'作用量与变分':251,'对称与守恒':272,'轨道力学':211,'耦合振动':220,'哈密顿力学':246,'辛几何':266,'可积系统':259,'波与连续场':215,'响应与格林函数':242,'电磁场':210,'狭义相对论':225,'连续介质':196,
'波与量子':186,'算符与表象':208,'量子动力学':189,'对易与演化':165,'角动量与原子':155,'微扰与跃迁':164,'量子测量':188,'量子信息':196,'量子光学':149,'谐振子':173,
'热力学':81,'统计系综':58,'输运与流体':99,'相变与临界':47,'多体量子':89,'能带与拓扑':49,'超导':37,'晶格与声子':69,'电子输运':62,'关联与拓扑':25,
'相对论量子力学':326,'自由量子场':339,'散射与电动力学':348,'标准模型':358,'有效理论':344,'中微子':12,'核物理':23,'天体粒子':39,
'时空几何':234,'广义相对论':226,'宇宙测距':204,'时空膨胀':216,'热宇宙':184,'微波背景':192,'宇宙结构':174,'早期宇宙粒子':251,
'恒星结构':119,'致密天体':165,'恒星测光':137,'恒星演化':111,'银河系':135,'星系结构':144,'星系动力学':160,'星系测距':155,'星系环境':149,'活动星系核':170,'恒星输运':98,'核反应':70,'恒星晚期':91};
function lch(h,l=.81,c=.137){
 let a=c*Math.cos(h*pi/180),b=c*Math.sin(h*pi/180);
 let u=(l+.3963377774*a+.2158037573*b)**3,v=(l-.1055613458*a-.0638541728*b)**3,w=(l-.0894841775*a-1.291485548*b)**3;
 return '#'+[4.0767416621*u-3.3077115913*v+.2309699292*w,-1.2684380046*u+2.6097574011*v-.3413193965*w,-.0041960863*u-.7034186147*v+1.707614701*w].map(t=>Math.round(255*clamp(t<=.0031308?12.92*t:1.055*t**(1/2.4)-.055,0,1)).toString(16).padStart(2,'0')).join('')
}
function assignColors(){
 for(let n of DATA)n.h=band[n.g]??hues[n.d];
 for(let n of DATA){
  let influences=new Map(),total=0,move=0,dx=0,dy=0;
  for(let [ids,weight] of [[n.pre,1.15],[n.rel,1.35],[n.next,.7]])for(let id of ids){let q=get(id),outer=n.d!==q.d,delta=(q.h-n.h+540)%360-180;
   let w=weight*(outer?1.52:n.g===q.g?.32:.7);total+=w;move+=w*delta;
   if(outer){influences.set(q.d,(influences.get(q.d)||0)+w);let x=q.dn.x-n.dn.x,y=q.dn.y-n.dn.y,len=Math.hypot(x,y);dx+=w*x/len;dy+=w*y/len}
  }
  let alt=[...influences.keys()].sort((a,b)=>influences.get(b)-influences.get(a));n.shared=alt;
  n.dx=dx/(2+total);n.dy=dy/(2+total);n.shade=(360+n.h+.48*move/(total+1.55))%360;
  n.color=lch(n.shade,.798+.026*Math.sin(n.h/23+n.degree*.8),.142);
 }
}
const font='"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif',pi=Math.PI;
assignColors();
function distribute(){
 let seed=1397;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let d of DOMAINS){
 let n=d.all,gg=[...new Set(n.map(x=>x.g))].map((label,k)=>{let nn=n.filter(x=>x.g===label);return {label,nn,d,r:Math.sqrt(nn.length/n.length)*.92}});groups.push(...gg);
 for(let [k,g] of gg.entries()){let theta=k*2.399+.31*d.i,r=.22+.55*Math.sqrt(k/gg.length);g.x=r*Math.cos(theta);g.y=r*Math.sin(theta);for(let a of g.nn)a.grp=g}
 let edges=EDGES.filter(e=>e.a.d===d.i||e.b.d===d.i);
 for(let iter=0;iter<100;iter++){
 for(let e of edges){let u=e.a.d===d.i?e.a:e.b,v=e.a===u?e.b:e.a,g=u.grp;if(v.d!==d.i){g.x+=(v.dn.x-d.x)*.000004;g.y+=(v.dn.y-d.y)*.000005}
 else if(v.grp!==g){let h=v.grp,dx=(h.x-g.x)*.003,dy=(h.y-g.y)*.003;g.x+=dx;g.y+=dy;h.x-=dx;h.y-=dy}}
 for(let i=0;i<gg.length;i++){let a=gg[i];for(let j=0;j<i;j++){let b=gg[j],x=a.x-b.x,y=a.y-b.y,l=Math.hypot(x,y)||.01,t=(a.r+b.r)*.87;
 if(l<t){let u=(t/l-1)*.3;a.x+=u*x;a.y+=u*y;b.x-=u*x;b.y-=u*y}}
 let s=Math.hypot(a.x,a.y),r=1-a.r*.87;if(s>r){a.x*=r/s;a.y*=r/s}}
 }
 for(let gr of gg){gr.x=d.x+gr.x*d.rx;gr.y=d.y+gr.y*d.ry;for(let [j,a] of gr.nn.entries()){
 let angle=j*2.399+rand(),r=Math.sqrt((j+.45)/gr.nn.length)*gr.r;a.x=gr.x+(Math.cos(angle)*r+a.dx*.49)*d.rx;a.y=gr.y+(Math.sin(angle)*r+a.dy*.49)*d.ry;a.rad=(a.hub?6:Math.min(5.25,1.7+.5*a.degree))*(.9+.2*rand());a.gx=a.x;a.gy=a.y}}
 for(let step=0;step<90;step++){
 for(let a of n){a.x+=(a.gx-a.x)*.062;a.y+=(a.gy-a.y)*.062}
 for(let e of edges){let a=e.a,b=e.b;if(a.d!==b.d)continue;let f=a.grp===b.grp?.021:.003,dx=(b.x-a.x)*f,dy=(b.y-a.y)*f;a.x+=dx;b.x-=dx;a.y+=dy;b.y-=dy}
 for(let i=0;i<n.length;i++){let a=n[i];for(let j=0;j<i;j++){let b=n[j],dx=a.x-b.x,dy=a.y-b.y,l=Math.hypot(dx,dy)||.001,m=(a.rad+b.rad)*1.7+Math.min(22,Math.sqrt(d.rx*d.ry/n.length)*.95);
 if(l<m){let f=(m/l-1)*.34;a.x+=dx*f;b.x-=dx*f;a.y+=dy*f;b.y-=dy*f}}
 let dx=(a.x-d.x)/d.rx,dy=(a.y-d.y)/d.ry,L=Math.hypot(dx,dy);if(L>1.08){a.x=d.x+d.rx*dx*1.08/L;a.y=d.y+d.ry*dy*1.08/L}
 }}
 }
 for(let [i,e] of EDGES.entries()){e.bend=(rand()-.5)*.31;e.cross=e.a.d!==e.b.d;e.key=i;e.opacity=.55+rand()*.45}
}
distribute();
const canvas=$('#map'),ctx=canvas.getContext('2d'),stage=$('#stage'),tip=$('#tip');let W=0,H=0,SX=1,SY=1,cy=0,view={x:600,y:450,k:1},focusD=-1,local=false,focusHover='',domainHover=-1;
let hits=[],labels=[],points=[],pending=0,moving=false,localTable={},localCenters=null;
const world=(x,y)=>[W/2+(x-view.x)*SX*view.k,cy+(y-view.y)*SY*view.k];
function invalid(){if(!pending)pending=requestAnimationFrame(draw)}
function resize(){W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;let f=Math.min(2.4,devicePixelRatio||1);canvas.width=Math.round(W*f);canvas.height=Math.round(H*f);ctx.setTransform(f,0,0,f,0,0);SX=Math.max(80,W-32)/1200;SY=Math.max(75,H-133)/900;cy=H/2+3;localCenters=null;invalid()}
function globalFit(d=-1){local=false;focusD=d;focusHover='';domainHover=-1;hideTip();if(d<0)view={x:600,y:450,k:1};else{let z=DOMAINS[d];view={x:z.x,y:z.y,k:clamp(Math.min(1200/(2*z.rx+100),900/(2*z.ry+90)),1.7,3.2)}}if(d!==-1){showPanel();directory(d)}else if(directoryOpen){panel()}controls();invalid()}
function focusPoint(id,deep=false){focusHover='';domainHover=-1;hideTip();localCenters=null;
 let n=get(id);if(!local){if(focusD>=0&&n.d!==focusD)focusD=-1;
 if(deep){focusD=-1;view={x:n.x,y:n.y,k:Math.max(2.5,view.k)}}else{let [x,y]=world(n.x,n.y);if(x<66||x>W-70||y<85||y>H-84){view.x=n.x;view.y=n.y}}
 }else view={x:600,y:450,k:1};
 controls();invalid()}
function controls(){
 const b=$('#domainsBtn');b.innerHTML=focusD<0?icon('layers',16)+'全部领域'+icon('down',14):dot(DOMAINS[focusD].color)+DOMAINS[focusD].name+icon('down',14);
 $('#allMode').classList.toggle('active',!local);$('#nearMode').classList.toggle('active',local);$('#undo').disabled=!trail.length;
 $('#where').innerHTML=local?'只看一跳关系　'+get(active).name:focusD>=0?DOMAINS[focusD].all.length+' 个节点　<button data-act="fit">显示全部</button>':'';
}
function localView(){if(directoryOpen)panel();$('main').classList.remove('big');local=true;focusD=-1;focusPoint(active)}
function zoom(mult,x=W/2,y=cy){let k0=view.k,k=clamp(k0*mult,local?.45:.65,15);
view.x+=(x-W/2)/SX*(1/k0-1/k);view.y+=(y-cy)/SY*(1/k0-1/k);view.k=k;limitView();hideTip();invalid()}
function limitView(){view.x=clamp(view.x,-180,1380);view.y=clamp(view.y,-100,1000)}
function resetCoords(){focusHover='';domainHover=-1;hideTip();invalid()}
let hoverLock=null;
function hideTip(){tip.hidden=true;hoverLock=null}
function placeLocal(){let x=get(active),r=[...new Set([...x.pre,...x.next,...x.rel])],out={[active]:[600,450]};
 let sides=[x.pre.slice(),x.next.slice()];for(let id of x.rel){if(!sides[0].includes(id)&&!sides[1].includes(id))sides[sides[0].length<=sides[1].length?0:1].push(id)}
 if(W<600){for(let i=0;i<2;i++){let a=sides[i];a.forEach((id,j)=>out[id]=[i?960:240,450+(j-(a.length-1)/2)*Math.max(760/Math.max(a.length-1,1),42/SY)])}}
 else for(let i=0;i<2;i++){let a=sides[i];a.forEach((id,j)=>{let t=a.length===1?0:j/(a.length-1)*2-1;out[id]=[600+(i?1:-1)*(386-96*t*t),450+t*Math.max(365,(a.length-1)*21/SY)]})}
 localTable=out;localCenters=active}
function disk(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fillStyle=c;ctx.fill()}
function ring(x,y,r,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.stroke()}
function haze(x,y,r,c,a){ctx.globalAlpha=a;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
function box(x,y,w,h,r,c){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function arrow(x,y,t,len){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-len*Math.cos(t-.44),y-len*Math.sin(t-.44));ctx.lineTo(x-len*Math.cos(t+.44),y-len*Math.sin(t+.44));ctx.closePath();ctx.fill()}
function edge(e,emphasis){
 let a=e.a,b=e.b;if(!a.show||!b.show)return;
 let x=a.sx,y=a.sy,u=b.sx,v=b.sy,dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
 if(len<4||Math.max(x,u)<-130||Math.max(y,v)<-130||Math.min(x,u)>W+130||Math.min(y,v)>H+130)return;
 let fg=emphasis,c=fg?(e.dir?'#83ecd6':'#b5bfd7'):a.color;if(e.cross&&!fg){c=ctx.createLinearGradient(x,y,u,v);c.addColorStop(0,a.color);c.addColorStop(1,b.color)}
 let bend=local?.05:e.bend,tx=(x+u)/2-dy*bend,ty=(y+v)/2+dx*bend;
 ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=fg?(e.dir?1.65:1.15):e.cross?.68:.87;
 ctx.globalAlpha=fg?(e.dir?.94:.83):((e.cross?.09:a.grp===b.grp?.37:.2)*e.opacity*(focusHover?.45:1)*(focusD!==-1&&e.a.d!==focusD&&e.b.d!==focusD?.17:1));
 if(!e.dir&&(fg||view.k>=2.1))ctx.setLineDash(fg?[5,5]:[3,5]);
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(tx,ty,u,v);ctx.stroke();ctx.setLineDash([]);
 if((fg||view.k>2.2)&&len>28){
 let l=fg?(local?10:8):5,f=Math.atan2(v-ty,u-tx),t=b.sr+(b.id===active?12:3);arrow(u-t*Math.cos(f),v-t*Math.sin(f),f,l);
 if(!e.dir){let f2=Math.atan2(y-ty,x-tx),t=a.sr+(a.id===active?12:3);arrow(x-t*Math.cos(f2),y-t*Math.sin(f2),f2,l)}
 }
 ctx.globalAlpha=1
}
function draw(){
 pending=0;if(!W||!H)return;
 ctx.clearRect(0,0,W,H);hits=[];labels=[];points=[];
 const z=view.k,small=W<610,tiny=W<460,k=clamp(Math.sqrt(Math.min(W/940,H/730)),.59,1.15);
 if(local&&localCenters!==active)placeLocal();
 const live=local?active:focusHover||active,sel=get(live),adj=new Set([live,...sel.pre,...sel.rel,...sel.next]);
 ctx.fillStyle='#829fc828';const step=27;for(let x=((-view.x*SX*z)%step+step)%step;x<W;x+=step)for(let y=((-view.y*SY*z)%step+step)%step;y<H;y+=step)ctx.fillRect(x,y,1,1);
 for(let d of DOMAINS){let [x,y]=world(d.x,d.y);if(!local&&z<5)haze(x,y,Math.max(SX*d.rx,SY*d.ry)*z*1.62,d.color,focusD>=0&&focusD!==d.i?.012:.073)}
 for(let n of DATA){n.show=!local||!!localTable[n.id];if(!n.show)continue;let [x,y]=world(...(local?localTable[n.id]:[n.x,n.y]));n.sx=x;n.sy=y;n.sr=(local?7.3:(n.rad*k*clamp(z**.53,.6,2.45)))+(n.id===live?3:0);if(x>=-15&&x<=W+15&&y>=-15&&y<=H+15)points.push(n)}
 for(let e of EDGES)if(e.a.id!==live&&e.b.id!==live&&!local)edge(e,false);
 for(let e of EDGES)if(e.a.id===live||e.b.id===live)edge(e,true);
 const color=n=>n.id===active||adj.has(n.id)||((focusD===-1||focusD===n.d)&&(!focusHover||n.d===sel.d));
 for(let n of points){
 let {sx:x,sy:y,sr:r}=n,c=n.color,lit=color(n),chosen=n.id===active||n.id===live,marked=state(n.id);if(chosen||n.hub&&lit)haze(x,y,r*3.5,c,chosen?.34:.19);
 ctx.globalAlpha=lit?1:.38;
 if(chosen||adj.has(n.id)){disk(x,y,r+2,'#0b1626');ring(x,y,r+2,c,1.3)}
 if(chosen){ring(x,y,r+6.5,c,1.2);ring(x,y,r+10,c+'45',1)}
 disk(x,y,r,c);if(n.hub||chosen)disk(x,y,Math.max(1,r*.46),'#fff');
 if(marked===2){disk(x,y,Math.max(5,r),'#087861');ring(x,y,Math.max(5,r),'#84f7cb',1.1);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-2.8,y);ctx.lineTo(x-.5,y+2.2);ctx.lineTo(x+3,y-2.4);ctx.stroke()}
 else if(marked===1)ring(x,y,r+2.2,'#ffc45d',1.8);
 if(profile.stars.includes(n.id))disk(x+r,y-r,2.6,'#ffd174');
 ctx.globalAlpha=1
 }
 ctx.textBaseline='middle';ctx.textAlign='center';
 const collides=(x,y,w,h)=>x<3||x+w>W-3||y<3||y+h>H-3||labels.some(l=>x<l.x+l.w+4&&x+w+4>l.x&&y<l.y+l.h+3&&y+h+3>l.y);
 const reserve=(x,y,w,h)=>labels.push({x,y,w,h});
 reserve(0,0,Math.min(W-20,small?290:340),small?54:65);reserve(W-68,0,68,60);reserve(W-185,H-58,185,60);reserve(0,H-61,small?136:223,62);
 function name(n,main=false,force=false){
 const sz=main?(small?12:14):(small?11:clamp(11.5+z*.5,12,15));ctx.font=(main?'600 ':'400 ')+sz+'px '+font;
 let name=n.name,max=local?Math.min(W*.37,200):tiny?100:185;
 if(ctx.measureText(name).width>max){let p=name;while(p.length>2&&ctx.measureText(p+'…').width>max)p=p.slice(0,-1);name=p+'…'}
 let w=ctx.measureText(name).width+(main?22:10),h=sz+(main?13:8),r=n.sr+(main?11:4),x=n.sx,y=n.sy;
 let poses=[[x-w/2,y+r],[x-w/2,y-r-h],[x+r,y-h/2],[x-r-w,y-h/2],[x+r,y+r],[x-r-w,y-r-h]];
 if(local&&!main)poses=[poses[0],poses[1],poses[2],poses[3]];
 if(!main&&!local)poses=[poses[2],poses[3],poses[0],poses[1],poses[4],poses[5]];
 if(local&&!main&&x<W/2)poses=[poses[0],poses[1],poses[2],poses[3]];
 for(let [u,v] of poses){if(force||main)u=clamp(u,5,W-w-5);if(collides(u,v,w,h))continue;
 if(!local&&!main&&points.some(t=>t!==n&&(t.id===active||t.id===live||z>=1.65||t.hub)&&t.sx+t.sr+2>u&&t.sx-t.sr-2<u+w&&t.sy+t.sr+2>v&&t.sy-t.sr-2<v+h))continue;
 reserve(u,v,w,h);if(main||local||z>=1.65){box(u,v,w,h,main?7:5,main?'#132939':'#101a2be9');if(main){ctx.strokeStyle=n.color;ctx.lineWidth=1;ctx.stroke()}}else{ctx.lineWidth=4;ctx.strokeStyle='#0c1423';ctx.lineJoin='round';ctx.strokeText(name,u+w/2,v+h/2)}
 ctx.fillStyle=main?n.color:local||n.hub||adj.has(n.id)?'#eef5ff':'#c6d3e6';ctx.fillText(name,u+w/2,v+h/2+.4);hits.push({x:u,y:v,w,h,id:n.id});return true}
 }
 if(points.includes(sel))name(sel,true,true);
 if(!local&&z<1.68){
 for(let d of DOMAINS){
 let [x,y]=world(d.x,d.y);let fs=small?(tiny?12:14):clamp(16*k+1,14,19);ctx.font='600 '+fs+'px '+font;let w=ctx.measureText(d.name).width+(small?14:24),h=fs+12;
 let opt=[[-.05,-.1],[0,-.46],[-.07,.23],[.12,-.64],[0,.58],[.15,-.17],[.15,.64]];
 for(let [dx,dy] of opt){let u=clamp(x+dx*d.rx*SX*z-w/2,4,W-4-w),v=y+dy*d.ry*SY*z-h/2;if(collides(u,v,w,h))continue;if(x<-55||x>W+55)continue;
 reserve(u,v,w,h);box(u,v,w,h,8,domainHover===d.i?'#233149':'#0c1423ed');ctx.strokeStyle=d.color+'44';ctx.lineWidth=.8;ctx.stroke();ctx.fillStyle=d.color;ctx.fillText(d.name,u+w/2,v+h/2+.6);hits.push({x:u,y:v,w,h,d:d.i});break}
 }}
 let priority=n=>n.degree+(n.hub?44:0)+(adj.has(n.id)&&(z>=1.4||focusHover)?65:0)+(state(n.id)>0?6:0);
 let seen=Array(7).fill(0);
 points.sort((a,b)=>priority(b)-priority(a));
 for(let n of points){if(n===sel||n.sx<0||n.sx>W||n.sy<0||n.sy>H)continue;
 if(!local&&focusD>=0&&n.d!==focusD&&!adj.has(n.id))continue;
 if(!local&&!focusHover&&z<1.62&&seen[n.d]>=(tiny?0:small?1:W<900?2:3))continue;
 if(!local&&z<2.6&&!n.hub&&!adj.has(n.id)&&n.degree<(z<1.62?12:5))continue;
 if(!local&&tiny&&z<1.6&&!focusHover)continue;
 if(name(n,false,local))seen[n.d]++}
 $('#scale').textContent=Math.round(z*100)+'%';
}
function locate(x,y){
 let h=hits.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(h)return h;
 let best=1e3,res;for(let n of points){let d=Math.hypot(x-n.sx,y-n.sy);if(d<Math.max(n.sr+4,mobile()?13:7)&&d<best){best=d;res={id:n.id}}}return res
}
function coords(e){let b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
function hover(x,y){
 let h=locate(x,y);if(hoverLock&&x>=hoverLock.x&&x<=hoverLock.x+hoverLock.w&&y>=hoverLock.y&&y<=hoverLock.y+hoverLock.h)h=hoverLock;else hoverLock=h?.w?h:null;canvas.style.cursor=h?'pointer':'grab';let id=h?.id||'',d=h?.d??-1;
 if(focusHover!==id||domainHover!==d){focusHover=id;domainHover=d;invalid()}
 if(!h){hideTip();return}
 let n=get(id),group=DOMAINS[d];tip.style.setProperty('--c',n?n.color:group.color);tip.innerHTML=n?'<b>'+esc(n.name)+'</b><span>'+n.g+' · '+['未学习','学习中','已掌握'][state(id)]+'<br>'+n.pre.length+' 项前置 · '+n.next.length+' 项后续 · '+n.rel.length+' 项关联</span>':'<b>'+group.name+'</b><span>点击放大 · '+group.all.length+' 个知识点</span>';tip.hidden=false;tip.style.left=clamp(x+16,8,W-tip.offsetWidth-8)+'px';tip.style.top=(y+tip.offsetHeight+22<H?y+14:Math.max(4,y-tip.offsetHeight-18))+'px'
}
let touches=new Map(),start=null,dragged=false;
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;let pt=coords(e),locked=hoverLock;touches.set(e.pointerId,pt);canvas.setPointerCapture(e.pointerId);if(touches.size===1){start={x:pt[0],y:pt[1],pick:locked||locate(...pt)};dragged=false}else dragged=true;hideTip()});
canvas.onpointermove=e=>{
 let [x,y]=coords(e),old=touches.get(e.pointerId);
 if(!old){if(e.pointerType==='mouse')hover(x,y);return}
 let other=[...touches.entries()].find(([id])=>id!==e.pointerId)?.[1];
 if(other){zoom(Math.hypot(x-other[0],y-other[1])/Math.max(3,Math.hypot(old[0]-other[0],old[1]-other[1])),(x+other[0])/2,(y+other[1])/2);dragged=true}
 if(start&&Math.hypot(x-start.x,y-start.y)>4)dragged=true;
 if(dragged){canvas.style.cursor='grabbing';view.x-=(x-old[0])/SX/view.k/(other?2:1);view.y-=(y-old[1])/SY/view.k/(other?2:1);limitView();resetCoords();touches.set(e.pointerId,[x,y])}
};
canvas.onpointerup=e=>{if(!touches.has(e.pointerId))return;touches.delete(e.pointerId);if(!touches.size&&start&&!dragged){let h=start.pick;if(h?.id)choose(h.id);else if(h?.d!==undefined)globalFit(h.d);else if(mobile()&&$('main').classList.contains('big'))$('main').classList.remove('big')}if(!touches.size){start=null;canvas.style.cursor='grab'}};
canvas.onpointercancel=e=>{touches.delete(e.pointerId);dragged=true};
canvas.onpointerleave=()=>{if(!touches.size)resetCoords()};
canvas.ondblclick=e=>{if(!locate(...coords(e)))zoom(1.7,...coords(e))};
canvas.addEventListener('wheel',e=>{e.preventDefault();resetCoords();zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===1?.047:.0017),-.55,.55)),...coords(e))},{passive:false});
canvas.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')zoom(1.3);else if(e.key==='-')zoom(.77);else if(e.key==='0')globalFit();else if(e.key.startsWith('Arrow')){view.x+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*48/SX/view.k;view.y+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*48/SY/view.k;limitView();invalid()}else return;e.preventDefault()});
