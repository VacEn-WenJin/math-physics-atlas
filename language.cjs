'use strict';
// Preserve math and safely reinsert each anchor. Raw prose only is sent to the dictionary.
const zh=/[\u3400-\u9fff]/;
function prose(source,translate){
 if(!source||!zh.test(source))return source;
 const atoms=[];
 function stash(value){atoms.push(value);return '\uE000'+(atoms.length-1)+'\uE001'}
 const start=/<(?:span class="mi"|span class="katex"|div class="disp"|img |a [^>]*href=|strong>|code>|em>)/g;
 let stripped='',last=0,t;
 while((t=start.exec(source))){
 let at=t.index;let tag=t[0].match(/^<(\w+)/)[1];
 let end;if(tag==='img'){end=source.indexOf('>',at)+1}
 else {
 let openClose=new RegExp('</?'+tag+'(?:\\s[^>]*)?>','g');openClose.lastIndex=at;
 let depth=0,r;while((r=openClose.exec(source))){depth+=r[0][1]==='/'?-1:1;if(depth===0)break}
 end=r?openClose.lastIndex:0
 }
 if(!end)continue;
 let piece=source.slice(at,end);
 if(['a','strong','code','em'].includes(tag))piece=piece.replace(/^(<[^>]+>)([\s\S]*)(<\/\w+>)$/,(_,op,b,ed)=>op+prose(b,translate)+ed);
 stripped+=source.slice(last,at)+(tag==='div'?'<block>'+stash(piece)+'</block>':stash(piece));
 start.lastIndex=last=end;
 }
 stripped+=source.slice(last);
 const text=stripped.split(/(<[^>]+>)/g).map(p=>{
 if(p.startsWith('<')||!zh.test(p))return p;
 let list=[],k=p.trim().replace(/\uE000(\d+)\uE001/g,(_,id)=>{list.push(id);return '[F'+list.length+']'});
 let v=translate(k);
 return p.slice(0,p.indexOf(p.trim()))+v.replace(/\[F(\d+)\]/g,(_,i)=>'\uE000'+list[i-1]+'\uE001')+p.slice(p.indexOf(p.trim())+p.trim().length)
 }).join('');
 return text.replace(/<\/?block>/g,'').replace(/\uE000(\d+)\uE001/g,(_,i)=>atoms[i])
}
module.exports=function({data,labs,book,table,lines,fs,read,exists}){
 let en=exists('english.json')?JSON.parse(read('english.json')):{},terms={},names={},needed=new Set(),all=new Set(),ids=new Set(data.map(n=>n.id));
 for(let f of fs.readdirSync('nodes').filter(f=>/^terms-.*\.txt$/.test(f)).sort()){
 for(let row of lines(f.slice(0,-4))){let [id,title,more]=row.split('|');
 if(!ids.has(id))throw Error('term id '+id);names[id]=title;
 for(let pair of (more||'').split(/[,，]/)){let [k,v]=pair.split('=');if(k&&v&&k.trim().length>1&&zh.test(k)&&!zh.test(v))terms[k.trim()]=v.trim()}
 }}
 for(let n of data)if(names[n.id])terms[n.name]??=names[n.id];
 Object.assign(terms,{'宇宙学红移':'cosmological redshift','蓝移':'blueshift','星系本动':'galaxy peculiar motion','波长':'wavelength','光谱线':'spectral line','哈勃图':'Hubble diagram','哈勃常数':'Hubble constant','哈勃参数':'Hubble parameter','声视界':'sound horizon','尺度因子':'scale factor','光度距离':'luminosity distance','角直径距离':'angular diameter distance','共动距离':'comoving distance','真空能':'vacuum energy','星系团':'galaxy cluster','偏导数':'partial derivative','简正模':'normal mode','势能':'potential energy','简并压':'degeneracy pressure','双向关联':'bidirectional link'});
 let heading=Object.fromEntries(lines('headings').map(row=>row.split('|')));
 const groupEn={'多体量子':'Quantum many-body physics','天体粒子':'Astroparticle physics','早期宇宙粒子':'Particles in the early Universe','宇宙结构':'Cosmic structure','概率极限':'Probabilistic limits','统计系综':'Statistical ensembles','流形几何':'Geometry of manifolds','曲线几何':'Geometry of curves','测度构造':'Construction of measures','微分形式':'Differential forms','数值分析':'Numerical analysis','勒贝格积分':'Lebesgue integration','核反应':'Nuclear reactions','算符与表象':'Operators and representations','连续介质':'Continuum mechanics','简正模式':'Normal modes','分析力学':'Analytical mechanics','量子动力学':'Quantum dynamics','声视界':'Sound horizon','常微分方程':'Ordinary differential equations','偏微分方程':'Partial differential equations','随机过程':'Stochastic processes','透镜与引力':'Lensing and gravity'};
 for(let key of Object.keys(terms)){if(terms[key].length<2||terms[key].includes('[F'))delete terms[key]}

 function tr(k){
 if(!zh.test(k))return k;
 all.add(k);let val=heading[k]||terms[k]||en[k];
 if(!val){needed.add(k);return k}
 let a=k.match(/\[F\d+\]/g)||[],b=val.match(/\[F\d+\]/g)||[];
 if(a.sort().join()!==b.sort().join()||zh.test(val)){needed.add(k);return k}
 return val.replace(/</g,'&lt;').replace(/>/g,'&gt;')
 }
 const convert=s=>prose(s,tr);
 for(let n of data){if(!names[n.id])throw Error('No English title: '+n.id);n.en={name:names[n.id]||tr(n.name),g:groupEn[n.g]||tr(n.g),text:convert(n.text),q:n.q.map(convert),papers:(n.papers||[]).map(([t,u])=>[tr(t),u])}}
 for(let l of labs){if(l.en)continue;l.en={};for(let k of ['title','hist','derive','calc','cite'])l.en[k]=convert(l[k])}
 for(let s of Object.values(table)){s.en={name:tr(s.name),body:convert(s.body.replace(/<img class="astropic"[^>]+>/g,''))}}
 for(let s of Object.values(book))s.en=tr(s.title);
 console.log('Bilingual',all.size,needed.size,'missing,',Object.keys(names).length,'titles,',Object.keys(terms).length,'terms');
 if(process.argv.includes('--extract')){console.log([...needed]);return}
 if(needed.size&&!process.argv.includes('--draft'))throw Error('missing translation: '+[...needed].slice(0,3));
 return terms
}
