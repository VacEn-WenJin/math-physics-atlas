(()=>{
const {sin,cos,PI,sqrt,exp,log10,log,abs}=Math;
const series=(f,n=180)=>Array.from({length:n+1},(_,i)=>f(i/n));
function fig(id,nodes,zh,en,control,range,draw){addFig({id:'cosmos-'+id,nodes,title:[zh,en],control,range,draw})}
function keys(g,...items){
 items.forEach(([stroke,cn,en],i)=>{let x=28+i*555/items.length;g.line(x,20,x+20,20,stroke,3);g.text(x+27,25,g.t(cn,en),stroke,'start')})
}
function chart(g,xTicks,yTicks,label){
 let x=u=>65+492*(u-xTicks[0])/(xTicks.at(-1)-xTicks[0]),y=v=>245-184*(v-yTicks[0])/(yTicks.at(-1)-yTicks[0]);
 for(let tick of xTicks){g.line(x(tick),61,x(tick),245,g.grid,1);g.text(x(tick),269,tick,g.muted)}
 for(let tick of yTicks){g.line(65,y(tick),557,y(tick),g.grid,1);g.text(52,y(tick)+6,tick,g.muted,'end')}
 g.text(312,298,label,g.ink);
 const plot=(fn,c,dash='')=>g.poly(series(a=>{let u=xTicks[0]+(xTicks.at(-1)-xTicks[0])*a;return [x(u),y(fn(u))]},255),c,2.8,'none',dash);
 return {x,y,plot};
}
fig('stretch','zred,zscale,fzspec,fztime,r6,zflrw,zage,zcool,fx56_1,fzpec','共动标记与波长一起伸展','Comoving markers and a stretching wavelength',['红移 z','Redshift z'],[0,3,.05,1],(v,g)=>{
 const {text,muted,line,teal,gold,poly,circle,grid,ink,t}=g;
 let a=1/(1+v),left=54;
 for(let [h,w,c,label]of [[95,a,teal,t('发射','Emission')],[230,1,gold,t('接收','Reception')]]){
 line(left,h,546,h,grid);text(left,h-51,label,c,'start',18);
 for(let j=0;j<=4;j++){let x=left+492*w*j/4;line(x,h-34,x,h+34,c+'66',1.3,'4 4');circle(x,h+34,3.5,c)}
 poly(series(q=>[left+492*w*q,h-27*sin(8*PI*q)],320),c,2.8);
 text(548,h-51,'λ / λₑ = '+(w/a).toFixed(2),ink,'end')}
 for(let i=0;i<=4;i++)line(left+123*a*i,129,left+123*i,196,muted+'99',1.3,'3 5');
 text(300,298,'aₑ = '+a.toFixed(3)+'       1 + z = '+(1+v).toFixed(2),ink);
 return ['相同四个波长跨越同一段共动坐标。以今日尺度因子为 1，发光时两标记间的物理距离为今天的 '+(a*100).toFixed(1)+'%。忽略本动与局部引力频移。','The same four wavelengths span a fixed comoving interval. With today’s scale factor set to 1, the physical separation at emission was '+(a*100).toFixed(1)+'% of its present value. Peculiar motions and local gravity are ignored.']
});
fig('hubble','zhub,r6,fx6_2,fzvirgo,r45,fx45_2,fzpec,mfit','哈勃流与本动速度','Expansion and peculiar velocity',['本动速度 (km/s)','Peculiar velocity (km/s)'],[-550,550,10,320],(u,g)=>{
 let {teal,gold,muted,blue,text,line,circle,t}=g;
 keys(g,[teal,'哈勃流 (km/s)','Hubble flow (km/s)'],[gold,'实测值 (km/s)','Observed (km/s)']);
 const {x,y,plot}=chart(g,[0,10,20,30,40],[0,700,1400,2100,2800],t('距离 (Mpc)','Distance (Mpc)'));plot(v=>70*v,teal);
 let v=1400+u;line(x(20),y(1400),x(20),y(v),gold,3);circle(x(20),y(1400),4,teal);circle(x(20),y(v),6,gold);
 line(x(20),y(v),x(v/70),y(v),gold,1.7,'5 3');line(x(v/70),y(v),x(v/70),y(0),gold,1.5,'4 4');text(548,51,'v = '+v+' km/s',muted,'end');
 return ['真实距离固定为 20 Mpc，H₀ = 70 km/s/Mpc。若把视向速度全部当作膨胀，距离会估为 '+(v/70).toFixed(2)+' Mpc，偏差 '+(u/14).toFixed(1)+'%。','True distance is 20 Mpc with H₀ = 70 km/s/Mpc. Assigning all radial velocity to expansion gives '+(v/70).toFixed(2)+' Mpc, a bias of '+(u/14).toFixed(1)+'%.']
});
fig('distance','zdist,fzda,fzdual,fzcom,fzdl,fztrans,fzsn,r46,r47,zage,fx47_3,zred','同一红移，三种距离','Three distances at the same redshift',['源红移 z','Source redshift z'],[.05,4,.05,1.4],(z,g)=>{
 const {gold,teal,blue,text,t,line,circle,muted}=g;
 keys(g,[blue,'共动 χ','Comoving χ'],[teal,'角直径 Dₐ','Angular Dₐ'],[gold,'光度 Dₗ','Luminosity Dₗ']);
 const {x,y}=chart(g,[0,1,2,3,4],[0,10,20,30,40],t('横轴：红移 z     纵轴：距离 (Gpc)','Redshift z on x, distance (Gpc) on y'));
 const c=299.792458/70,h=.005,E=a=>1/sqrt(.3*(1+a)**3+.7);let chi=[0];
 for(let i=1;i<=800;i++)chi.push(chi[i-1]+h*c*(E(i*h)+E((i-1)*h))/2);
 line(x(z),y(0),x(z),y(40),muted,1,'4 4');let nums=[];
 for(let [p,col]of [[0,blue],[-1,teal],[1,gold]]){
 let d=a=>chi[Math.round(a/h)]*(1+a)**p;g.poly(series(t=>[x(t*4),y(d(t*4))],200),col,2.6);
 circle(x(z),y(d(z)),5,col);nums.push(d(z).toFixed(3))}
 return ['平直模型 Ωₘ = 0.3、ΩΛ = 0.7、H₀ = 70 km/s/Mpc。χ、Dₐ 和 Dₗ 分别为 '+nums.join('、')+' Gpc。角直径距离在高红移处下降。','Flat model with Ωₘ = 0.3, ΩΛ = 0.7 and H₀ = 70 km/s/Mpc. The respective values of χ, Dₐ and Dₗ are '+nums.join(', ')+' Gpc. Angular diameter distance decreases at high redshift.']
});
fig('fluid','zfried,zcool,zomega,zde,fzfluid,fzeq,fzcrit,zscale,zfreeze,breheat,bgstar','膨胀时各组分怎样稀释','How the components dilute',['尺度因子的常用对数 log₁₀ a','Log scale factor log₁₀ a'],[-5,0,.05,-3.5],(v,g)=>{
 let {teal,gold,muted,text,blue,line,circle,t}=g;
 keys(g,[teal,'物质','Matter'],[gold,'辐射','Radiation'],[blue,'真空能','Vacuum energy']);
 const {x,y,plot}=chart(g,[-5,-4,-3,-2,-1,0],[-5,0,5,10,15,20],t('log₁₀ a     ·     纵轴为 log₁₀(ρ / ρc,₀)','log₁₀ a     ·     vertical scale log₁₀(ρ / ρc,₀)'));
 line(x(v),61,x(v),245,muted,1,'5 5');
 for(let [w,p,c]of [[.30,-3,teal],[.00009,-4,gold],[.69991,0,blue]]){let f=t=>log10(w)+p*t;plot(f,c);circle(x(v),y(f(v)),5,c)}
 let ratio=.0003*10**(-v);return ['以今天的临界密度归一化。当前所选时刻，辐射与物质的密度之比为 '+ratio.toPrecision(3)+'。斜率差一来自单个光子的红移。','Densities use today’s critical density as the reference. The selected radiation-to-matter ratio is '+ratio.toPrecision(3)+'. Photon redshift accounts for the extra power of a.']
});
fig('expansion','fzpowerlaw,fzq,zage,zhub,zfried,zde,zinflate,fzconformal,zhorizon','状态方程如何改变膨胀曲线','Expansion and the equation of state',['常数 w = p/ε','Constant w = p/ε'],[-.75,.5,.05,-.55],(w,g)=>{
 const {teal,gold,t,muted,line,text}=g;
 keys(g,[teal,'尺度因子 a(t)','Scale factor a(t)'],[gold,'匀速参考','Coasting reference']);
 const {plot}=chart(g,[0,.25,.5,.75,1],[0,.25,.5,.75,1],t('宇宙时间 t / t₀','Cosmic time t / t₀'));const p=2/(3+3*w);
 plot(t=>t,gold,'6 5');plot(t=>t**p,teal);
 text(555,50,'a ∝ tⁿ    n = '+p.toFixed(3),muted,'end');
 return ['平直宇宙中只保留一种成分，所有曲线在 t₀ 归一为 1。减速参数 q = (1 + 3w)/2 = '+((1+3*w)/2).toFixed(3)+'。q 为负表示加速。','Flat single-fluid universes are normalized to a(t₀) = 1. The deceleration parameter q = (1 + 3w)/2 is '+((1+3*w)/2).toFixed(3)+'. A negative value means acceleration.']
});
fig('acoustic','zcmb,zsound,fzrs,r48,fx48_3,zbao,fzbao,zpower,fx45_3','声视界的角投影','Projecting the sound horizon',['横向共动距离 (Gpc)','Transverse comoving distance (Gpc)'],[5,20,.1,13.9],(D,g)=>{
 const {teal,blue,gold,t,line,text,poly,circle,muted,grid}=g;
 let x=78+22*D,y=157;
 line(67,y,551,y,grid,1.5,'5 5');
 poly([[66,y],[x,100],[x,214]],'none',0,blue+'18');
 for(let z of [100,214]){line(66,y,x,z,blue,2.4);circle(x,z,5,gold)}
 line(x,100,x,214,gold,3);
 circle(66,y,7,teal);let a=Math.atan2(57,x-66);poly(series(u=>[66+79*cos(a*(2*u-1)),y+79*sin(a*(2*u-1))]),teal,3);
 text(25,33,t('张角已放大，示意几何关系','Opening angle exaggerated for clarity'),muted,'start');
 text(x,83,'rₛ = 144.4 Mpc',gold);text(65,200,t('观察者','Observer'),teal);text(300,258,'Dₘ = '+D.toFixed(1)+' Gpc',blue,'middle',19);
 let theta=.1444/D; text(300,295,'θ* ≈ rₛ / Dₘ = '+(theta*180/PI).toFixed(3)+'°',teal);
 return ['用同一把共动标尺。声学间隔 ℓₐ = π/θ* ≈ '+(PI/theta).toFixed(1)+'。真实首个声学峰还有相位偏移，不能直接取 ℓₐ。','Hold the comoving ruler fixed. The acoustic spacing ℓₐ = π/θ* is about '+(PI/theta).toFixed(1)+'. Phase shifts move the first observed peak away from this scale.']
});
fig('cosmicvariance','fzvariance,fzcl,zpower,zcmb,mexp,mclt','天空中有多少个独立模','How many modes fit on the sky?',['多极数 ℓ','Multipole ℓ'],[2,100,1,12],(l,g)=>{
 let {teal,gold,line,text,poly,circle,muted,grid,t}=g;
 text(155,28,t('赤道方向的余弦模','Cosine mode on the equator'),muted);text(436,28,t('相对标准差','Relative standard deviation'),muted);
 for(let j=0;j<2*l;j++){let a=j*PI/l,b=(j+1)*PI/l;
 const arc=r=>series(u=>[147+r*cos(a+u*(b-a)),157+r*sin(a+u*(b-a))],12);
 poly([...arc(108),...arc(72).reverse()],'none',0,j%2?gold:teal)}
 text(147,165,'ℓ = '+l,teal,'middle',20);
 let rel=n=>sqrt(2/(2*n+1)),X=n=>315+2.48*(n-2),Y=v=>238-292*v;
 line(315,50,315,238,muted,1.2);line(315,238,564,238,muted,1.2);poly(series(u=>[X(2+98*u),Y(rel(2+98*u))]),teal,3);circle(X(l),Y(rel(l)),6,gold);
 text(315,262,'2',muted);text(559,262,'100',muted);text(449,277,'ℓ',muted);text(420,77,(100*rel(l)).toFixed(1)+'%',gold,'middle',19);
 return ['左图用方位阶数 m = ℓ 示意正负分区。完整天空上，统计各向同性高斯温度场有 '+(2*l+1)+' 个实自由度，宇宙方差的相对标准差约 '+(100*rel(l)).toFixed(1)+'%。','The ring marks signs for azimuthal order m = ℓ. A full-sky isotropic Gaussian temperature field has '+(2*l+1)+' real degrees of freedom at this ℓ. Relative cosmic scatter is '+(100*rel(l)).toFixed(1)+'%.']
});
fig('jeans','zjeans,zgrow,r50,fx50_2,r87,fx87_2,r34,ssound','压力与自引力的分界','Pressure versus self-gravity',['波数比 k / kⱼ','Wavenumber k / kⱼ'],[0,2,.02,.7],(k,g)=>{
 let {line,circle,text,gold,teal,t,muted,grid,rect}=g;
 keys(g,[gold,'增长模','Growing solution'],[teal,'声波振荡','Sound oscillation']);
 let {x,y,plot}=chart(g,[0,.5,1,1.5,2],[-1,0,1,2,3],t('k / kⱼ      ·      纵轴 ω² / (4πGρ)','k / kⱼ      ·      vertical axis ω² / (4πGρ)'));
 rect(x(0),y(0),x(1)-x(0),y(-1)-y(0),gold+'15');rect(x(1),y(3),x(2)-x(1),y(0)-y(3),teal+'15');
 line(x(1),y(-1),x(1),y(3),muted,1.4,'4 4');plot(u=>u*u-1,muted);circle(x(k),y(k*k-1),6,k<1?gold:teal);
 let v=k*k-1;return ['静态均匀背景的线性近似中，归一化 ω² = '+v.toFixed(3)+'。负值对应指数增长与衰减两支，正值对应振荡。','For perturbations of a static uniform background the normalized ω² is '+v.toFixed(3)+'. Negative values allow growing and decaying branches. Positive values give oscillations.']
});
fig('helium','zbbn,r7,fx7_1,bnp,zfreeze,pbeta','中子如何限制原初氦丰度','How neutrons limit the primordial helium fraction',['中子数（重子总数 160）','Neutrons out of 160 baryons'],[8,40,2,20],(n,g)=>{
 const {teal,gold,muted,text,circle,rect,t,ink}=g;
 keys(g,[gold,'质子','Protons'],[teal,'中子','Neutrons']);
 for(let i=0;i<160;i++){let x=43+(i%20)*12,y=72+Math.floor(i/20)*24;circle(x,y,4.6,i<n?teal:gold)}
 g.arrow(298,149,328,149,muted,2);
 for(let i=0;i<n/2;i++){let x=367+(i%5)*44,y=72+Math.floor(i/5)*47;
 rect(x-15,y-15,30,30,muted+'24','none',8);
 for(let dx of [-6,6])for(let dy of [-6,6])circle(x+dx,y+dy,4.8,dx===dy?gold:teal)}
 text(158,277,t('初始重子','Initial baryons'),muted);text(453,277,t('仅画出氦核','Helium nuclei only'),muted);let y=(100*n/80).toFixed(1);
 return ['若全部中子进入氦四，得到 '+n/2+' 个氦核，剩余 '+(160-2*n)+' 个自由质子。忽略结合能与其他轻核，氦质量分数约为 '+y+'%。','Putting every neutron into helium-4 gives '+n/2+' helium nuclei and leaves '+(160-2*n)+' free protons. Neglecting binding energy and other light nuclei, helium contributes '+y+'% of the mass.']
});
fig('lens','r44,zlight,fx44_1,fzlens,fzsheet,zdark','点质量引力透镜的双像','Images of a point-mass lens',['源偏移 β / θₑ','Source offset β / θₑ'],[0,1.6,.02,.48],(b,g)=>{
 let {circle,line,text,muted,grid,teal,gold,pink,blue,t}=g;
 let p=(b+sqrt(b*b+4))/2,m=b-p,X=x=>207+105*x;
 circle(207,158,105,'none',grid,2);line(40,158,449,158,grid,1.4,'4 4');line(207,40,207,275,grid,1.4,'4 4');
 circle(207,158,9,blue);circle(X(b),158,6,gold);
 if(!b)circle(207,158,105,'none',teal,4);else{circle(X(p),158,7,teal);circle(X(m),158,6,pink)}
 for(let [j,c,l] of [[0,blue,t('透镜','Lens')],[1,gold,t('源位置','Source')],[2,teal,t('外像或光环','Outer / ring')],[3,pink,t('内像','Inner image')]]){circle(456,73+j*43,5,c);text(470,79+j*43,l,c,'start')}
 text(218,27,t('天空投影 · 以爱因斯坦角为单位','Sky plane in Einstein-angle units'),muted);
 text(230,296,'θ₊ = '+p.toFixed(2)+'      θ₋ = '+m.toFixed(2),teal);
 return b?['解透镜方程 β = θ − 1/θ，双像在透镜两边，相距 '+(p-m).toFixed(2)+' 个爱因斯坦角。圆点只表示位置。','Solving β = θ − 1/θ gives two images on opposite sides, separated by '+(p-m).toFixed(2)+' Einstein angles. Dot sizes do not encode magnification.']:['源、透镜和观察者共线。点质量透镜具有旋转对称性，两个解延伸成一个爱因斯坦环。','Exact alignment restores rotational symmetry, so the two signed roots describe a single Einstein ring.']
});
fig('shear','fx44_3,r44,fzlens,fzsheet,mtensor,dstrain','弱透镜的约化剪切','Reduced shear in weak lensing',['剪切 γ₁','Shear γ₁'],[0,.4,.01,.18],(a,g)=>{
 const {line,text,circle,poly,gold,muted,teal,grid,t}=g;
 for(let z of [155,442]){line(z-124,153,z+124,153,grid);line(z,40,z,266,grid)}
 circle(155,153,49,'none',gold,3);g.arrow(248,153,296,153,muted,2.5);
 poly(series(u=>[442+49*cos(2*PI*u)/(.85-a),153+49*sin(2*PI*u)/(.85+a)]),teal,3,teal+'14');
 text(155,28,t('圆形源','Circular source'),gold);text(442,28,t('透镜像','Lensed image'),teal);
 text(155,290,'κ = 0.15',muted);text(442,290,'g = '+(a/.85).toFixed(3),teal);
 return ['固定会聚 κ，取 γ₂ = 0。放大率为 '+(1/(.85**2-a*a)).toFixed(3)+'，像的短长轴比为 '+((.85-a)/(.85+a)).toFixed(3)+'。','At fixed convergence κ with γ₂ = 0, magnification is '+(1/(.85**2-a*a)).toFixed(3)+' and the minor-to-major axis ratio is '+((.85-a)/(.85+a)).toFixed(3)+'.']
});
fig('horizon','zsch,fzisco,zgravred,zhawk,zgeodesic,r109','视界、光子球与稳定轨道','Horizon, photon sphere and stable orbits',['圆轨道半径 r / rₛ','Orbital radius r / rₛ'],[1.55,5.25,.05,3.8],(r,g)=>{
 let {text,line,circle,gold,pink,teal,muted,blue,t}=g;
 let x=174,y=151;
 circle(x,y,25,'#03070f',pink,2);circle(x,y,37.5,'none',gold,2);circle(x,y,75,'none',blue,1.7);circle(x,y,r*25,'none',teal+'a6',1.6);circle(x+r*25*cos(.68),y-r*25*sin(.68),6,teal);
 for(let [j,c,cn,en] of [[0,pink,'视界','Horizon'],[1,gold,'光子球','Photon sphere'],[2,blue,'最内稳定圆轨道','ISCO'],[3,teal,'试验粒子','Test particle']]){line(332,55+j*48,349,55+j*48,c,3);text(362,60+j*48,t(cn,en),c,'start');text(574,60+j*48,[1,1.5,3,r][j].toFixed(2),c,'end')}
 text(454,265,t('单位为史瓦西半径','Radii in Schwarzschild units'),muted);text(170,302,t('赤道面 · 面积半径示意','Equatorial areal radii'),muted);
 let v=1/sqrt(2*(r-1));return [r>=3?'该圆轨道稳定或处在稳定边界。当地静止观察者测得的速率为 '+v.toFixed(3)+' c。':'存在类时圆轨道，但径向不稳定。当地静止观察者测得的速率为 '+v.toFixed(3)+' c。',(r>=3?'Stable or marginally stable. ':'This timelike circular orbit is unstable. ')+'A local static observer measures a speed of '+v.toFixed(3)+' c.']
});
fig('gw','zgw,fzchirp,bastnu,zein,zcurve','引力波的加偏振','Plus polarization of a gravitational wave',['波的相位 (°)','Wave phase (°)'],[0,360,1,32],(u,g)=>{
 let {line,circle,teal,blue,grid,muted,text,poly,t,gold}=g;
 let a=.245*cos(u*PI/180),x=171,y=151;
 circle(x,y,95,'none',grid,1.5);
 for(let i=0;i<20;i++){let q=i*PI/10,P=95*cos(q),Q=95*sin(q);line(x+P,y+Q,x+P*(1+a),y+Q*(1-a),muted,1);circle(x+P*(1+a),y+Q*(1-a),4.7,teal)}
 line(344,152,573,152,grid);line(344,73,344,230,grid);
 for(let s of [1,-1]){let c=s>0?gold:blue;poly(series(t=>[344+229*t,152-58*s*cos(2*PI*t)]),c,2);circle(344+229*u/360,152-58*s*a/.245,5,c)}
 text(461,56,'ΔLₓ / L',gold);text(461,256,'ΔLᵧ / L',blue);text(166,296,t('形变已夸大','Exaggerated strain'),muted);
 return ['自由试验质量在垂直传播方向的平面内成环。长波、线性近似下，两个正交方向的长度变化等大反向。相位转过 180° 后二者交换。','A ring of freely falling test masses lies transverse to propagation. In the long-wavelength linear limit the fractional length changes have opposite signs. After 180° they exchange roles.']
});
fig('som','fzsom,fzneighbor,r11,ugrad,umarkov','胜出单元如何带动近邻','How the winning unit affects its neighbours',['邻域宽度 σ（格）','Neighbourhood width σ (cells)'],[.35,3,.05,1.25],(s,g)=>{
 let {rect,text,teal,gold,muted,grid,t,line,poly}=g;
 const f=x=>exp(-x*x/(2*s*s));
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 let amp=f(Math.hypot(i,j)),x=147+i*26,y=149+j*26;
 rect(x-11,y-11,22,22,teal+Math.round(16+239*amp).toString(16).padStart(2,'0'),i===0&&j===0?gold:'none',3)
 }
 line(320,238,559,238,grid);line(320,50,320,238,grid);
 poly(series(u=>[320+239*u,238-182*f(4*u)]),teal,3);
 for(let i=0;i<=4;i++){g.circle(320+239*i/4,238-182*f(i),4,gold);text(320+239*i/4,265,i,muted)}
 text(147,295,t('中心为胜出单元','Winner at centre'),gold);text(441,295,t('网格距离 d','Grid distance d'),muted);text(447,28,'h(d) = exp(−d²/2σ²)',teal,'middle',18);
 return ['取学习率 0.3。相距两格的原型每步向输入移动差值的 '+(30*f(2)).toFixed(2)+'%。格子亮度表示更新权重，和恒星的物理亮度无关。','For a learning rate of 0.3, the prototype two cells away moves '+(30*f(2)).toFixed(2)+'% of its gap toward the input. Brightness encodes update weight, not stellar luminosity.']
});
fig('forest','r56,r57,fx56_1,r62,zred,fzspec','辨认不同红移的吸收体','Identify intervening absorbers',['第二个吸收体的红移','Redshift of second absorber'],[2.05,4.2,.01,3.3],(z,g)=>{
 let {teal,blue,gold,grid,muted,circle,text,line,poly,t}=g;
 const X=a=>50+500*(a-340)/320,m=121.6*(1+z),n=121.6*3.6;
 keys(g,[gold,'吸收体 A  ·  z = 2.6','Absorber A  ·  z = 2.6'],[blue,'吸收体 B','Absorber B']);
 line(50,234,550,234,grid);line(50,70,550,70,grid,1,'4 5');text(33,76,'1',muted);text(33,238,'0',muted);
 const p=(u,c,w,d)=>d*exp(-(((u-c)/w)**2)/2);
 poly(series(a=>{let u=340+a*320;return [X(u),234-164*exp(-p(u,n,3,1.45)-p(u,m,4,.8))]},620),teal,2.5);
 line(X(m),52,X(m),219,blue,1.3,'5 4');line(X(n),52,X(n),219,gold,1.3,'4 5');
 for(let a of [360,440,520,600,660])text(X(a),259,a,muted);
 text(300,293,t('观测波长 (nm)  ·  纵轴为透射率','Observed wavelength (nm)  ·  transmission'),muted);
 return ['两条模拟莱曼 α 吸收线采用同一静止波长 121.6 nm。第二条线在 '+m.toFixed(1)+' nm。重合时先相加光学深度，再求透射率。','Both model Lyman alpha lines have a rest wavelength of 121.6 nm. The second falls at '+m.toFixed(1)+' nm. Where the lines overlap, optical depths add before computing transmission.']
});
})();
