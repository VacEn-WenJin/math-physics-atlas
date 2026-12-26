'use strict';
// Deterministic, content-driven 2-D embedding. Never reads subject, theme or colour.
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/g,' ').toLowerCase();
const skip=new Set('一个 这种 如果 没有 可以 通过 当时 得到 表示 称为 意味 说明 只要 怎样 什么 为什么 不是 对应 需要 两个 其中 方向 变化 时的 可能 这里 用于 条件 给出 关系 单位 选择 同一 基本 比较 情况 系统 因此 知道 不同 之间 这个 结果 分别 部分 的是 确定 如何 过程 直接 一般 意义 一个 若把 仍然 所以'.split(' '));
function terms(x){
 let m=new Map();
 function put(t,w){if(!skip.has(t))m.set(t,(m.get(t)||0)+w)}
 function add(s,w){for(let a of plain(s).match(/[\u3400-\u9fff]+|[a-z]{3,}/g)||[]){
  if(/^[a-z]/.test(a))put(a,w);
  else for(let j=0;j<a.length-1;j++){put(a.slice(j,j+2),w);if(j+3<=a.length)put(a.slice(j,j+3),.7*w)}
 }}
 add(x.name,5);add(x.alias,2.5);add(x.text,1);add(x.q.join(' '),.36);return m
}
function similarity(data){
 let n=data.length,dict=data.map(terms),df=new Map(),idx=new Map(data.map((x,i)=>[x.id,i]));
 for(let d of dict)for(let k of d.keys())df.set(k,(df.get(k)||0)+1);
 let words=new Map(),M=new Float64Array(n*n);
 dict.forEach((d,i)=>{
 let sq=0;for(let [k,v] of d){let f=df.get(k);if(f<2||f>n*.13){d.delete(k);continue}
 let w=Math.log(1+v)*Math.log((n+1)/(1+f));d.set(k,w);sq+=w*w}
 for(let [k,v] of d){let l=words.get(k)||[],w=v/Math.sqrt(sq);for(let [j,q] of l)M[i*n+j]=M[j*n+i]=M[i*n+j]+w*q;
 l.push([i,w]);words.set(k,l)}
 });
 let P=new Float64Array(n*n),R=P.slice(),via=P.slice(),sec=new Map(),adj=data.map(()=>[]);
 function link(i,j,w){adj[i].push([j,w]);adj[j].push([i,w])}
 data.forEach((x,i)=>{for(let id of x.pre){let j=idx.get(id);P[i*n+j]=P[j*n+i]=1;link(i,j,1)}
 for(let id of x.rel){let j=idx.get(id);if(i>j){R[i*n+j]=R[j*n+i]=1;link(i,j,.85)}}
 for(let key of x.refs){if(!sec.has(key))sec.set(key,[]);sec.get(key).push(i)}
 });
 for(let a of adj)for(let [i,w] of a)for(let [j,t] of a)if(i!==j)via[i*n+j]+=w*t/(a.length+1.5);
 let ref=P.slice();for(let set of sec.values())for(let i of set)for(let j of set)if(i!==j)ref[i*n+j]=Math.max(ref[i*n+j],1/Math.sqrt(set.length));
 let T=new Float64Array(n*n),near=P.slice();
 for(let i=0;i<n;i++){
 let ranks=[];
 for(let j=0;j<n;j++){let k=i*n+j;if(i===j)continue;
 let common=data[i].pre.some(id=>data[j].pre.includes(id))?.16:0;
 let value=2.4*M[k]+.72*ref[k]+1.24*Math.min(.55,via[k])+common;
 T[k]=value;
 ranks.push([j,value+.63*R[k]+.54*P[k]])}
 ranks.sort((a,b)=>b[1]-a[1]);data[i].similar=ranks.slice(0,5).filter(t=>t[1]>.1).map(([j])=>data[j].id);
 for(let [j,s] of ranks.slice(0,7))if(s>.11)near[i*n+j]=near[j*n+i]=1;
 }
 let pairs=[];for(let i=0;i<n;i++)for(let j=0;j<i;j++){
 let k=i*n+j;if(P[k]||R[k]||near[k])pairs.push({i,j,p:P[k],r:R[k],v:T[k],m:M[k],w:0});
 }
 return pairs
}
function embed(data){
 let n=data.length,edges=similarity(data),seed=1948;
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 let X=Float64Array.from(data,()=>random()-.5),Y=Float64Array.from(data,()=>random()-.5),dx=X.slice(),dy=X.slice(),degree=new Float64Array(n);
 function weights(t){degree.fill(0);for(let e of edges){
 e.w=(.29+2.55*t)*e.p+(1.08-.78*t)*e.r+(1.86-1.37*t)*Math.min(1.55,e.v)**1.25+.018;
 degree[e.i]+=e.w;degree[e.j]+=e.w}}
 function normalize(u){let avg=u.reduce((a,b)=>a+b,0)/n,ss=0;for(let i=0;i<n;i++){u[i]-=avg;ss+=u[i]*u[i]}let f=Math.sqrt(n/ss);for(let i=0;i<n;i++)u[i]*=f}
 function mul(){
 dx.fill(0);dy.fill(0);for(let {i,j,w} of edges){dx[i]+=w*X[j];dy[i]+=w*Y[j];dx[j]+=w*X[i];dy[j]+=w*Y[i]}
 for(let i=0;i<n;i++){X[i]+=.72*(dx[i]/degree[i]-X[i]);Y[i]+=.72*(dy[i]/degree[i]-Y[i])}
 normalize(X);let uv=0;for(let i=0;i<n;i++)uv+=X[i]*Y[i];for(let i=0;i<n;i++)Y[i]-=uv*X[i]/n;normalize(Y)}
 weights(.35);for(let i=0;i<70;i++)mul();
 for(let i=0;i<n;i++){X[i]=240*X[i]+random()*4;Y[i]=215*Y[i]+random()*4}
 function solve(iter,temp,anchor){
 for(let s=0;s<iter;s++){dx.fill(0);dy.fill(0);
 const phase=s/iter,lr=temp*Math.pow(1-phase,1.55)+.15,spread=8+17*(1-phase);
 for(let i=0;i<n;i++){
 let x=X[i],y=Y[i];
 for(let j=0;j<i;j++){
 let u=x-X[j],v=y-Y[j],r=u*u+v*v+.1;
 let f=100/(r+17)+Math.max(0,(spread*spread-r)/(r+10))*.65;
 dx[i]+=f*u;dy[i]+=f*v;dx[j]-=f*u;dy[j]-=f*v}}
 for(let e of edges){
 let i=e.i,j=e.j,sx=X[i]-X[j],sy=Y[i]-Y[j],r=Math.sqrt(sx*sx+sy*sy)+1;
 let f=.089*e.w*(1-21/r)/Math.sqrt(1+r/75);
 dx[i]-=f*sx;dy[i]-=f*sy;dx[j]+=f*sx;dy[j]+=f*sy}
 for(let i=0;i<n;i++){
 let x=dx[i]-.13*X[i],y=dy[i]-.16*Y[i];
 if(anchor){x+=.09*(anchor[0][i]-X[i]);y+=.09*(anchor[1][i]-Y[i])}
 let f=Math.min(.64,lr/Math.sqrt(.01+x*x+y*y));X[i]+=f*x;Y[i]+=f*y}
 }}
 function fit(){
 let mx=X.reduce((a,b)=>a+b,0)/n,my=Y.reduce((a,b)=>a+b,0)/n;
 let rx=Math.max(...X.map(a=>Math.abs(a-mx))),ry=Math.max(...Y.map(a=>Math.abs(a-my)));
 let x=Array.from(X,a=>600+558*Math.tanh(1.28*(a-mx)/rx)/.857),y=Array.from(Y,b=>450+414*Math.tanh(1.28*(b-my)/ry)/.857);
 // A bounded collision pass keeps neighbours selectable, including the morphed states.
 for(let s=0;s<40;s++)for(let i=0;i<n;i++)for(let j=0;j<i;j++){
 let u=x[i]-x[j],v=y[i]-y[j],r=u*u+v*v;if(r>=420||r===0)continue;
 let f=(20.5/Math.sqrt(r)-1)*.45;x[i]+=f*u;x[j]-=f*u;y[i]+=f*v;y[j]-=f*v}
 return x.map((a,i)=>[Math.round(a*10)/10,Math.round(y[i]*10)/10])
 }
 solve(200,39);let base=[X.slice(),Y.slice()],frames=[];
 for(let t of [0,.25,.50,.75,1]){
 weights(t);if(!frames.length){X=base[0].slice();Y=base[1].slice()}
 solve(42,10,base);frames.push(fit())}
 let pos=frames[2],dist=(a,b)=>Math.hypot(pos[a][0]-pos[b][0],pos[a][1]-pos[b][1]);
 data.forEach((x,i)=>x.xy=frames.map(v=>v[i]));
 let avg=l=>Math.round(l.reduce((a,b)=>a+b,0)/l.length),idx=new Map(data.map((x,i)=>[x.id,i]));
 const metrics={direct:avg(edges.filter(e=>e.p||e.r).map(e=>dist(e.i,e.j))),near:avg(data.flatMap((x,i)=>x.similar.map(id=>dist(i,idx.get(id))))),pairs:avg(data.flatMap((a,i)=>data.slice(0,i).map((b,j)=>dist(i,j))))};
 if(metrics.near>=metrics.pairs||metrics.direct>=metrics.pairs)throw Error('Neighbour model failed');
 console.log('Map distances',metrics);
}
module.exports=embed;
