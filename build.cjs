'use strict';
const fs=require('node:fs'),path=require('node:path'),katex=require('katex');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replace(/\r/g,'').trim(), save=(f,s)=>fs.writeFileSync(f,s),exists=fs.existsSync;
const kd=path.dirname(require.resolve('katex'));
const style=read(path.join(kd,'katex.min.css')).replace(/@font-face\{[^}]+\}/g,m=>m.replace(/src:url\(fonts\/(.+?\.woff2)\)[^}]+/,(_,font)=>'src:url(data:font/woff2;base64,'+fs.readFileSync(path.join(kd,'fonts',font)).toString('base64')+') format("woff2")'));
const articles=JSON.parse(read('astronomy/notes.json'));
for(let a of Object.values(articles))a.body=a.body.replace(/__IMAGE_(\d+)__/g,(_,n)=>'data:image/png;base64,'+fs.readFileSync('astronomy/r'+n+'.png').toString('base64'));
async function build(){
let {book,table}=await require('./lessons.cjs')();
const arr=x=>x&&x!=='-'?x.split(/[,，]/).map(t=>t.trim()).filter(Boolean):[],lines=f=>read('nodes/'+f+'.txt').split(/\n+/).map(x=>x.trim()).filter(Boolean);
const names={1:'广义坐标',2:'作用量与变分',3:'对称与守恒',4:'轨道力学',5:'耦合振动',6:'哈密顿力学',7:'辛几何',8:'可积系统',9:'波与连续场',10:'响应与格林函数',11:'电磁场',12:'狭义相对论',13:'热力学',14:'统计系综',15:'输运与流体',16:'相变与临界',17:'波与量子',18:'算符与表象',19:'量子动力学',20:'对易与演化',21:'角动量与原子',22:'微扰与跃迁',23:'量子测量',24:'多体量子',25:'相对论量子力学',26:'自由量子场',27:'散射与电动力学',28:'标准模型',29:'有效理论',30:'时空几何',31:'广义相对论',33:'能带与拓扑',34:'超导',35:'量子信息',36:'中微子',39:'量子光学',40:'谐振子',41:'分析与极限',42:'线性代数',43:'微分方程',44:'概率与统计',45:'泛函与谱',46:'复分析',47:'群与表示',48:'几何与拓扑'};
let data=[],by=new Map();
function add(x){if(by.has(x.id))throw Error('duplicate '+x.id);by.set(x.id,x);data.push(x)}
let cnt=0;
const format=s=>s.replace(/\$([^$\n]+?)\$/g,(_,m)=>{cnt++;return katex.renderToString(m,{throwOnError:true,strict:'ignore',output:'html',macros:{'\\ket':'\\lvert #1\\rangle','\\bra':'\\langle #1\\rvert','\\Tr':'\\operatorname{Tr}'}})});
const cosGroups=['热宇宙','宇宙测距','宇宙结构','微波背景','时空膨胀','早期宇宙粒子'];
const detail=new Map(lines('math-detail').map(l=>l.split('|')));
for(let file of ['math','core','micro','solid','space','more','bridges','math-plus','fine-math','fine-micro','fine-solid','fine-core','fine-space']){
 if(!exists('nodes/'+file+'.txt'))throw Error('缺少节点数据 '+file);
 for(let l of lines(file)){let fields=l.split('|').map(t=>t.trim());if(fields.length!==9)throw Error(file+': '+l);let [id,grp,name,alias,pre,rel,loc,text,qa]=fields, refs=arr(loc).map(k=>k.replace(/^0/,'')),g=detail.get(id)||names[grp]||grp;
 let d=file==='more'?(grp==='连续介质'?1:0):file.startsWith('math')?0:file==='core'?(+grp===40?2:1):file==='solid'?(+grp===39?2:3):file==='space'?(['恒星结构','致密天体'].includes(g)?6:5):file==='bridges'?(grp==='早期宇宙粒子'?5:4):(+grp<25||+grp===35?2:4);
 if(file.startsWith('fine-'))d=file==='fine-math'?0:file==='fine-core'?1:file==='fine-solid'?(+grp===39?2:3):file==='fine-space'?(+grp===37||+grp===38?6:5):(+grp<25||+grp===35||+grp===39?2:4);
 if(['pnuc','palpha','pfusion','pshell','piso','pbeta','pdecay'].includes(id))g='核物理';
 if(!qa.includes('→'))throw Error('missing answer '+id);
 let qi=qa.indexOf('→'),q=[qa.slice(0,qi),qa.slice(qi+1)].map(format);
 add({id,d,g,name,alias,pre:arr(pre),rel:arr(rel),refs,text:format(text),q})
 }}
for(let [id,name,pre,rel,refs,msg,q,a] of [
['chybrid','量子传播核','posc,cprincipal','pstationary','40.4','固定两端的位置传播振幅由演化算符的矩阵元给出。对谐振子，二次势允许把相位精确写成经典作用量除以约化普朗克常数。只保留这项相位会漏掉归一化与会聚时的相位变化。','半周期后，一个局域波包会到哪里？','谐振子各能级的相位交替变号，演化等价于空间反演乘整体相位，位置分布成为镜像。'],
['ctherm','虚时间与热核','posc,spart','chybrid,sdiff','40.5,40.6,40.7','在能量本征基里把传播时间延拓为负虚数，振荡相位变成随能量衰减的玻尔兹曼因子。对角核积分给配分函数，再除以它才得到归一化热态。这条关系连接量子演化、扩散和统计力学。','降低温度时高能态与基态的权重比如何变化？','有固定正能隙时，比值按负的逆温度乘能隙的指数趋向零。']])add({id,d:2,g:'谐振子',name,alias:'propagator imaginary time',pre:arr(pre),rel:arr(rel),refs:arr(refs),text:msg,q:[q,a]});
for(let l of lines('stars')){let [,no,g,name,pr,rs]=l.match(/^(\d+)\s+(\S+)\s+(.+?)\s+(\S+)\s+(\S+)$/),id='r'+no,a=articles[id]; if(!a||!a.q)throw Error(id+' no quiz');let parse=x=>arr(x).map(s=>/^\d+$/.test(s)?'r'+s:s);
if(id==='r88')name='褐矮星与氢燃烧下限';add({id,d:cosGroups.includes(g)?5:6,g,name,alias:a.sub,pre:parse(pr),rel:parse(rs),refs:[id],text:a.lead,q:a.q})}
for(let [a,b] of [[8,63],[20,31],[36,29],[51,47],[72,85],[84,82],[94,93],[98,95],[102,99],[110,109]]){if(!articles['r'+a].body.startsWith('<img'))throw Error('Image '+a);articles['r'+b].body+=articles['r'+a].body}
for(let l of lines('sky-focus')){
 const [loc,name,pre,rel,qa]=l.split('|');let [src,i]=loc.split('.'),p=by.get('r'+src),k='fx'+src+'_'+i;
 let sec=[...articles[p.id].body.matchAll(/<section><h2>(.*?)<\/h2><p>(.*?)<\/p><\/section>/gs)][+i-1];
 if(!sec||!qa.includes('→')) throw Error('sky '+loc);
 add({id:k,name,g:p.g,d:p.d,alias:sec[1],text:sec[2],pre:arr(pre),rel:arr(rel),refs:[p.id],q:qa.split('→').map(format),skyPart:+i});
}
const labs=[];
for(let group of ['math','micro','solid','core','stars','space']){
 if(!exists('nodes/deep-'+group+'.txt'))throw Error('Missing deep-'+group);
 for(let l of lines('deep-'+group)){
 let f=l.split('|').map(t=>t.trim());if(f.length!==7||!/^https:\/\//.test(f[6]))throw Error(l);
 let [ids,title,hist,derive,calc,cite,url]=f;
 let index=labs.push({title:format(title),hist:format(hist),derive:format(derive),calc:format(calc),cite,url})-1;
 for(let id of arr(ids)){let n=by.get(id);if(!n)throw Error('Bad subject '+id);(n.labs??=[]).push(index)}
 }}
for(let group of ['math','micro','solid']){
 if(!exists('nodes/supplement-'+group+'.txt'))throw Error('Missing supplement-'+group);
 for(let l of lines('supplement-'+group)){
 let f=l.split('|').map(z=>z.trim());if(f.length!==11||!/^https:\/\//.test(f[6]))throw Error('Supplement fields '+l.slice(0,90));
 let [ids,title,hist,derive,calc,cite,url,...eng]=f;
 let index=labs.push({title:format(title),hist:format(hist),derive:format(derive),calc:format(calc),cite,url,en:{title:format(eng[0]),hist:format(eng[1]),derive:format(eng[2]),calc:format(eng[3]),cite}})-1;
 for(let id of arr(ids)){let n=by.get(id);if(!n)throw Error('Supplement id '+id);(n.labs??=[]).push(index)}
 }}
const relatedStudies={
 cconfig:'fcrank,fcvelocity,fcgenforce',caction:'fcpath,fclemma,fcend,fctotal',csym:'fcboost,fcpower,fcgenerator',ctwo:'fccom,fcareal,fcvis',chess:'fcmodal',cleg:'fclocal,fchdiff',cpb:'fcphase,fcpbrule',chj:'fcdjd',fmseq:'fcpend',cchainwave:'fcspeed',cimp:'fcimpulse,fcabs',cflux:'fcgauss,fcimage',cmax:'fcdisplace,fcintensity',clor:'fcboostlor,fcrapid,fcproper,fcinvar',ccanon:'fccyclo,fcfield'
};
for(let [src,children] of Object.entries(relatedStudies))for(let id of arr(children))if(by.has(id)&&!by.get(id).labs)by.get(id).labs=by.get(src).labs;
for(let n of data)if(n.skyPart&&!n.labs)n.labs=by.get(n.refs[0]).labs;
if(data.some(n=>!n.labs?.length))throw Error('Missing case study: '+data.filter(n=>!n.labs?.length).map(n=>n.id).join(' '));
const extra={
 pblack:'cwave|spart,cem,zcmb|51.1',pphoto:'|cem|51.2',pcompton:'cfour|cdop|51.2',pamp:'mcomplex|cstring',ppacket:'mfourier|cchainwave',pstationary:'caction|msaddle,chj',pinner:'minner|mriesz',poperator:'mlinear|cham|51.3',pherm:'mspectral|madjoint',philbert:'|mhilbert',pdomain:'|mdomain',ppovm:'|msmeasure',psch:'mpde|cham',pcurrent:'|sflux',pbox:'|cstring,mcspec',pcomm:'|cpb',punc:'|mcov',posc:'|cmode,cangle|40.3,40.5',pcoherent:'|sphoton',pangular:'|mlie',pspin:'|mspin',phydrogen:'|ctwo|52.2',ppert:'|masym',pvar:'|mvar',ptensor:'mtensor|',pent:'|msvd',pbell:'|mcond|51.5',pmetro:'|mlike',pnu:'|cbeat,r93',plikelihood:'mpoisson|mfit,mlike',pthreshold:'cfour|',pkg:'cfour|cwave',pfield:'|sfield,cstring|40.7',pantip:'|cfour|52.1',pprop:'|mgreen,cresp',pqed:'cmax|cft|52.2,52.3',pgauge:'|mgauge,cnoether',psm:'|mrep|52.4',phiggs:'|smeiss|52.5',pren:'|masym|52.3',prg:'|scorr',pnuc:'cfour|r81',pfusion:'|r80,r82',
 sfirst:'|cenergy',sfree:'cleg|cham',smicro:'mprob|clio',spart:'|posc|40.5',swalk:'mexp|mclt',sdiff:'|cimp,mpde',sflux:'cflux|pcurrent',slang:'|cresp|40.6',sfluid:'mpartial|cflux',ssound:'|cwave',scorr:'|mcorr,zpower',strans:'meigen|',sexch:'ptensor|pspin',sfield:'|pfield',sband:'meigen|cchainwave',sberry:'|mconn',schern:'|mstokes,mcohom',sgl:'|pgauge',smeiss:'cmax|phiggs',sfluxq:'|mflux',sphoton:'|pcoherent',sg2:'|mcond|51.4',sphonon:'cmode|posc',sdopp:'cdop|',shall:'|cforce',srecip:'|mfourier',sanyon:'|mtop',slattice:'|mgroup',
 chybrid:'|pprop',caction:'|pstationary|40.1',cham:'|chj|40.1,40.2',chj:'|posc|40.4',cangle:'|msymp|40.2',cwave:'|sphonon|40.7',zcurve:'|mcurv',zchris:'|mconn',zred:'|r6|53.2',r19:'||37.4',r31:'||37.3,37.5',r68:'||38.3',r108:'||38.4',r104:'||38.6',r16:'||53.3',r48:'||53.5',r3:'|zdist',r44:'|zcurve',r1:'|pspectrum',r34:'|scorr',zscale:'|r46',r45:'|mfft',r49:'|zpower',r105:'|pbeta'
};
for(let [id,v] of Object.entries(extra)){let x=by.get(id);if(!x)throw Error(id);let [p,r,k]=v.split('|');x.pre.push(...arr(p));x.rel.push(...arr(r));x.refs.push(...arr(k))}
const tags={zred:'红移 宇宙学红移 红移量 z redshift',zcmb:'CMB cosmic microwave background',sbec:'BEC 玻色凝聚',sband:'Bloch band',slandau:'Landau',clor:'狭义相对论 SR',zein:'广义相对论 GR Einstein',caction:'作用量 变分原理',phiggs:'Higgs',zfried:'Friedmann Friedman 弗里德曼',r48:'CMB acoustic peak 微波背景声学峰',zflrw:'FRW FLRW',psm:'standard model SM',pfield:'QFT 量子场论',pchannel:'量子信息',mlinear:'线性代数',philbert:'Hilbert',mcov:'covariance',r13:'Oort',r34:'Toomre Q',r63:'HRD HR diagram',r12:'Milky Way',r44:'lensing',r39:'stellar population',r82:'pp链',r99:'turnoff MSTO',r100:'isochrone',r114:'metallicity',r52:'AGN',r53:'Eddington',r56:'Lyman alpha',r30:'HI 21cm',r59:'Kelvin Helmholtz',r106:'r-process s-process',r21:'Cepheid',r25:'G dwarf',r26:'矮星系 dwarf galaxy'};
const papers=[
['zdist,zage,zred,r47,zscale,r46','Hogg · 宇宙学距离','https://arxiv.org/abs/astro-ph/9905116'],['zbao,zde,r48','DESI · 重子声学振荡','https://arxiv.org/abs/2503.14738'],['zinflate,zhorizon,zpower','Baumann · 暴胀讲义','https://arxiv.org/abs/0907.5424'],['zcmb,zomega,zfried,r48,zdark','Planck · 宇宙学参数','https://arxiv.org/abs/1807.06209'],['sanyon,sfqh,schern,slandaulev','Tong · 量子霍尔效应','https://arxiv.org/abs/1606.06687'],['pshell','MIT · 核壳层','https://ocw.mit.edu/courses/22-101-applied-nuclear-physics-fall-2006/c14838ad2152f564335c51984bcea0b7_lec10.pdf#page=11'],['palpha','MIT · 核衰变','https://ocw.mit.edu/courses/22-101-applied-nuclear-physics-fall-2006/bf7cafe977565aad8ebdabc3cca249f0_lec22.pdf#page=5'],['presonance','PDG · 共振','https://pdg.lbl.gov/2022/reviews/rpp2022-rev-resonances.pdf#page=9'],
...(exists('nodes/brefs.txt')?lines('brefs').map(l=>l.split('|')):[])];
for(let [ids,t,url] of papers){if(!/^https:\/\//.test(url))throw Error(url);for(let id of arr(ids))if(by.has(id))(by.get(id).papers??=[]).push([t,url])}
let pairs=new Set(),related=new Set(),err=[];
for(let x of data){x.alias+=' '+(tags[x.id]||'');x.pre=[...new Set(x.pre)];x.refs=[...new Set(x.refs)];for(let k of x.refs)if(!articles[k]&&!table[k])err.push('no section '+x.id+' '+k);for(let p of [...x.pre,...x.rel])if(!by.has(p)||p===x.id)err.push(x.id+'->'+p);for(let p of x.pre)pairs.add([x.id,p].sort().join(' '));for(let p of x.rel)related.add([x.id,p].sort().join(' '));x.rel=[]}
if(err.length)throw Error(err.join(' / '));
for(let a of related){if(pairs.has(a))continue;let [i,j]=a.split(' ');by.get(i).rel.push(j);by.get(j).rel.push(i)}
let visited=new Set();function depth(x,trail=[]){if(visited.has(x.id))return x.depth;if(trail.includes(x.id))throw Error('cycle '+[...trail,x.id].join(' -> '));x.depth=Math.max(0,...x.pre.map(p=>1+depth(by.get(p),trail.concat(x.id))));visited.add(x.id);return x.depth}
data.forEach(n=>depth(n));
const used=new Set(data.flatMap(x=>x.refs));
const stats={features:labs.length,nodes:data.length,pre:data.reduce((s,t)=>s+t.pre.length,0),rel:data.reduce((s,t)=>s+t.rel.length,0)/2,formula:cnt,astro:data.filter(x=>x.id[0]==='r').length,topics:new Set(data.map(x=>x.d+x.g)).size,sections:Object.keys(table).length,depth:Math.max(...data.map(x=>x.depth))};
console.log(stats);
for(let [k,v] of Object.entries(articles)){if(!used.has(k))delete articles[k];else table[k]={name:v.sub,body:v.body}}

const english=require('./language.cjs');
const prep=english({data,labs,book,table,lines,fs,read,exists});
if(process.argv.includes('--extract'))return;
for(const [k,v] of Object.entries(table))if(k[0]==='r')v.en.body+=require('./english-plots.cjs')(k);
if(process.argv.includes('--audit')) {
 const review={en:[],names:[],bad:[],all:[]};
 function inspect(id,a,b){
 const clear=t=>t.replace(/<img[^>]*>/g,'').replace(/<[^>]+>/g,'').trim();
 const v=clear(b),c=clear(a);
 if(/[\u3400-\u9fff]/.test(v))review.en.push([id,v.match(/.{0,15}[\u3400-\u9fff].{0,15}/)?.[0]]);
 if(/\[F\d+\]|EXPR\d|\$|\\[a-z]+/.test(v))review.bad.push([id,v.slice(0,100)]);
 review.all.push([id,c,v]);
 }
 for(let n of data){
  review.names.push([n.id,n.name,n.en.name,n.g,n.en.g]);
  inspect(n.id,n.text,n.en.text);inspect(n.id+'q',n.q[0],n.en.q[0]);inspect(n.id+'a',n.q[1],n.en.q[1])
 }
 labs.forEach((l,i)=>{for(let k of ['title','hist','derive','calc','cite'])inspect('lab'+i+'_'+k,l[k],l.en[k])});
 for(let [id,v] of Object.entries(table))inspect('sec'+id,v.body,v.en.body);
 fs.writeFileSync('../work/review.json',JSON.stringify(review));console.log('Audit',review.en.length,review.bad.length)
}
require('./layout.cjs')(data);
const embed=x=>JSON.stringify(x).replace(/</g,'\\u003c'), name='数理知识图谱';
// Every reader entry has both languages. Cross-check formula markers before publishing.
const noTranslation=[];
function verify(key,v){
 if(!v||/[\u3400-\u9fff]|\[F\d+\]|EXPR\d+|ZZTEX|\\[a-zA-Z]+\{/.test(v.replace(/<[^>]*>/g,'')))noTranslation.push(key)
}
for(let n of data){
 verify(n.id+' title',n.en.name);verify(n.id+' body',n.en.text);n.en.q.forEach(t=>verify(n.id+' quiz',t));
 if(n.q[0].includes('？')&&!n.en.q[0].includes('?'))throw Error('Question became a statement: '+n.id);
}
for(let [k,s] of Object.entries(table)){verify(k,s.en.body);verify(k+' title',s.en.name)}
for(let [i,l] of labs.entries())for(let k of ['title','hist','derive','calc','cite'])verify(i+' '+k,l.en[k]);
if(noTranslation.length&&!process.argv.includes('--draft'))throw Error(noTranslation.slice(0,20).join(' / '));
// Check both languages at the ends, default and several interior settings.
const figFiles=fs.readdirSync('diagrams').filter(k=>k.endsWith('.js')&&!['engine.js','view.js'].includes(k)).sort();
const figScripts=['engine.js',...figFiles].map(k=>read('diagrams/'+k)).join('\n;\n');
const {figBank,figAt,chartSVG}=require('node:vm').runInNewContext(figScripts+'\n;({figBank,figAt,chartSVG})');
for(const f of figBank){
 for(let key of f.ids)if(!by.has(key))throw Error('Unknown concept '+key+' in '+f.id);
 const [lo,hi,step,def]=f.range;
 for(let value of new Set([lo,def,hi,...[.2,.4,.6,.8].map(u=>lo+Math.floor((hi-lo)*u/step)*step)])){
  for(let lang of [0,1]){
   let result=chartSVG(f,value,lang);
   if(!result.reading||!result.svg.includes('viewBox')||/<script|<foreignObject|<image\b|\bonload=/i.test(result.svg))throw Error(f.id+' unsafe or empty figure');
   if(lang===1&&/[\u3400-\u9fff]/.test(result.svg+f.control[1]))throw Error(f.id+' missing English labels');
  }
 }
}
stats.figures=figBank.length;stats.illustrated=figAt.size;
console.log('Diagrams:',stats.figures,'directly attached to',stats.illustrated,'concepts');
let out=read('frame.html').replace('/*CSS*/',()=>style+'\n'+read('atlas.css')+'\n'+read('diagrams/view.css')).replace('/*DATA*/',()=>'const TRANSLATIONS='+embed(prep)+',LABS='+embed(labs)+',DATA='+embed(data)+',BOOK='+embed(book)+',SECTIONS='+embed(table)+',STATS='+embed(stats)+';\n').replace('/*CODE*/',()=>read('map.js')+'\n'+read('atlas.js')+'\n'+read('context.js')+'\n'+figScripts+'\n;\n'+read('diagrams/view.js')+'\n'+read('reader-v2.js'));

for(let x of data){
 if(!x.en.name||!x.en.text||!x.en.q[1]||!x.labs.length)throw Error('Missing bilingual content '+x.id);
 if(!x.refs.length||!x.text||!x.q[0]||!x.q[1]||!x.name||!x.g) throw Error('incomplete '+x.id);
 if(x.pre.some(id=>by.get(id).depth>=x.depth)) throw Error('prerequisite order '+x.id);
 if(x.rel.some(id=>!by.get(id).rel.includes(x.id))) throw Error('asymmetric '+x.id);
}
const seen=new Set(),queue=[data[0].id],undirected=new Map(data.map(x=>[x.id,[...x.pre,...x.rel]]));
for(let x of data)for(let p of x.pre)undirected.get(p).push(x.id);
while(queue.length){const id=queue.pop();if(seen.has(id))continue;seen.add(id);queue.push(...undirected.get(id))}
if(seen.size!==data.length)throw Error('disconnected graph');
if(out.includes('class="katex-error"')||out.includes('ZZTEX')||out.includes('__IMAGE_'))throw Error('render error');
out=out.replace('<head>','<head>\n<!--\nKaTeX\n'+read('KATEX-LICENSE.txt').replace(/--/g,'- -')+'\n-->\n');
if(process.argv.includes('--check')){
 if(!exists('index.html')||read('index.html')!==out.trim())throw Error('Rebuild index.html with npm run build.');
 console.log('OK: all nodes connected, prerequisites acyclic, symmetric links reciprocal, anchors and offline bundle verified.');
}else save('index.html',out)
}
build().catch(e=>{console.error(e);process.exitCode=1});
