'use strict';
const figBank=[],figByID=new Map(),figAt=new Map();
function addFig(spec){
 const {id,nodes,title,control,range,draw}=spec;
 if(!/^[a-z]+-[a-z0-9-]+$/.test(id)||figByID.has(id)||!nodes||title.length!==2||control.length!==2||typeof draw!=='function'||range.length!==4)throw Error('Malformed figure: '+id);
 let [lo,hi,step,def]=range;
 if(!range.every(Number.isFinite)||lo>=hi||def<lo||def>hi||step<=0)throw Error('Range: '+id);
 spec.ids=[...new Set(nodes.split(',').map(s=>s.trim()).filter(Boolean))];
 if(!spec.ids.length)throw Error('No concept: '+id);
 spec.index=figBank.length;
 for(let key of spec.ids){if(!figAt.has(key))figAt.set(key,[]);figAt.get(key).push(spec)}
 figBank.push(spec);figByID.set(id,spec)
}
function chartSVG(spec,value,lang){
 const s=[],t=(a,b)=>lang?b:a,clean=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 function n(x){x=Number(x);if(!Number.isFinite(x))throw Error('Invalid coordinate '+spec.id);return Math.round(x*1000)/1000}
 const colors={bg:'#0b1423',ink:'#e3edfc',muted:'#a5b8d0',grid:'#2a3b53',teal:'#60e6c5',blue:'#76b8ff',gold:'#ffcb75',pink:'#ff87a8',violet:'#bc9ffc'};
 const stroke=(c,w,d)=>' stroke="'+c+'" stroke-width="'+n(w)+'"'+(d?' stroke-dasharray="'+d+'"':'');
 const g={...colors,t,
 line(x,y,a,b,c=colors.grid,w=2,d=''){s.push('<path d="M'+n(x)+' '+n(y)+'L'+n(a)+' '+n(b)+'" fill="none"'+stroke(c,w,d)+'/>')},
 arrow(x,y,a,b,c=colors.ink,w=2){
  let dx=a-x,dy=b-y,l=Math.hypot(dx,dy);if(l<.01)return;
  let h=Math.min(l*.68,6+1.4*w),X=dx*h/l,Y=dy*h/l;
  g.line(x,y,a-.72*X,b-.72*Y,c,w);
  g.poly([[a,b],[a-X-Y*.46,b-Y+X*.46],[a-X+Y*.46,b-Y-X*.46]],'none',0,c)
 },
 rect(x,y,w,h,f,c='none',r=0){s.push('<rect x="'+n(Math.min(x,x+w))+'" y="'+n(Math.min(y,y+h))+'" rx="'+n(r)+'" width="'+n(Math.abs(w))+'" height="'+n(Math.abs(h))+'" fill="'+f+'" stroke="'+c+'"/>')},
 circle(x,y,r,f,c='none',w=2){s.push('<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" fill="'+f+'"'+stroke(c,w)+'/>')},
 poly(pts,c,w=2,f='none',dash=''){if(!pts.length)return;let type=f==='none'?'polyline':'polygon';s.push('<'+type+' points="'+pts.map(([x,y])=>n(x)+','+n(y)).join(' ')+'" fill="'+f+'"'+stroke(c,w,dash)+'/>')},
 text(x,y,str,c=colors.ink,a='middle',sz=16){s.push('<text x="'+n(x)+'" y="'+n(y)+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+n(sz)+'" stroke="'+colors.bg+'" stroke-width="3.3" paint-order="stroke">'+clean(str)+'</text>')},
 path(d,c,w=2,f='none',dash=''){s.push('<path d="'+d+'" fill="'+f+'"'+stroke(c,w,dash)+'/>')}
 };
 const pair=spec.draw(value,g);
 if(!Array.isArray(pair)||!pair[0]||!pair[1])throw Error('Reading missing '+spec.id);
 const alt=spec.title[lang]+' · '+pair[lang];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 310" role="img" aria-label="'+clean(alt)+'" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Segoe UI,Microsoft YaHei,sans-serif" font-weight="500"><title>'+clean(spec.title[lang])+'</title>'+s.join('')+'</svg>';
 if(/NaN|Infinity|undefined/.test(svg))throw Error('Invalid drawing '+spec.id+' at '+value);
 return {svg,reading:pair[lang]}
}
