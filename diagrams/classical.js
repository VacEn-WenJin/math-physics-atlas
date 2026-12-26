(()=>{
const {PI,sin,cos,sqrt,atan2,abs,exp}=Math;
const sample=(f,n=180)=>Array.from({length:n+1},(_,i)=>f(i/n));
function fig(id,nodes,zh,en,control,range,draw){addFig({id:'motion-'+id,nodes,title:[zh,en],control,range,draw})}
function frame(g,xlab,ylab,y0=248){
 g.arrow(52,y0,570,y0,g.muted,1.4);g.arrow(52,262,52,34,g.muted,1.4);
 g.text(574,290,xlab,g.muted,'end');g.text(20,22,ylab,g.muted,'start')
}
function tag(g,x,y,c,txt){g.line(x,y-5,x+19,y-5,c,3);g.text(x+26,y,txt,c,'start')}
fig('plumb','cconfig,cchain,cwork,clam,fcvelocity,fcgenforce,fcrank','移动支点下的平衡角','Equilibrium in an accelerating frame',['向右加速度 a (m/s²)','Acceleration to the right (m/s²)'],[0,15,.1,5],(a,g)=>{
 const {line,circle,text,arrow,poly,ink,teal,gold,blue,muted,grid,t}=g;
 let b=Math.atan(a/9.81),x=204-167*sin(b),y=64+167*cos(b);
 line(35,50,330,50,muted,2);g.rect(179,40,50,23,blue,'none',4);
 arrow(236,29,236+6*a,29,teal,3);text(212,26,'a',teal);
 line(204,64,204,246,grid,2,'6 5');poly(sample(u=>[204-42*sin(u*b),64+42*cos(u*b)],30),gold,2);
 line(204,64,x,y,ink,3);circle(204,64,5,ink);circle(x,y,11,gold);text(x,y+35,'m',gold);
 const p=520,q=95;line(p-9*a,q,p-9*a,q+88,grid,1.5,'5 5');line(p,q+88,p-9*a,q+88,grid,1.5,'5 5');
 arrow(p,q,p-9*a,q,teal,3);arrow(p,q,p,q+88,blue,3);arrow(p,q,p-9*a,q+88,gold,3);
 circle(p,q,4,ink);text(524,78,'−a',teal);text(542,167,'g',blue);
 text(453,217,t('等效重力','Effective gravity'),gold);text(453,250,'θ = −'+(b*180/PI).toFixed(1)+'°',ink,'middle',21);
 text(172,295,t('车内参考系','Cart frame'),muted);
 return ['摆杆沿等效重力方向偏转。tan θ = −a/g。此时等效重力为 '+Math.hypot(9.81,a).toFixed(2)+' m/s²。','The rod aligns with effective gravity. Here tan θ = −a/g and the effective acceleration is '+Math.hypot(9.81,a).toFixed(2)+' m/s².']
});
fig('action','caction,cel,csecond,fcpath,fclemma,fcend,mvar,cprincipal','固定两端，改变中间路径','Vary a path with fixed endpoints',['扰动幅度 ε','Perturbation ε'],[-.75,.75,.01,.42],(v,g)=>{
 const {teal,muted,gold,grid,line,text,circle,poly,t}=g;
 line(46,238,332,238,grid);line(46,238,46,46,grid);text(35,44,'q',muted);text(339,244,'t',muted);
 const curve=a=>sample(r=>[53+265*r,212-139*r-112*a*sin(PI*r)]);
 for(let j=-3;j<=3;j++)poly(curve(j*.25),grid,1);
 poly(curve(0),teal,3);poly(curve(v),gold,3);circle(53,212,5,teal);circle(318,73,5,teal);
 text(180,23,'q(t) = t + ε sin(πt)',muted);
 line(369,239,574,239,grid);line(472,239,472,52,grid,1.5,'4 5');
 poly(sample(r=>[376+192*r,237-159*(2*r-1)**2]),teal,2.4);
 circle(472+128*v,237-159*(v/.75)**2,6,gold);text(470,38,'ΔS(ε)',teal);
 text(470,270,'ε',muted);tag(g,53,278,teal,t('驻值路径','Stationary'));tag(g,199,278,gold,t('试探路径','Trial'));
 let s=(v*v*PI*PI/4).toFixed(4);
 return ['取 m = T = 1。交叉项在固定端点下为零，作用量增量 ΔS = π²ε²/4 = '+s+'。左右改变 ε，驻值处斜率为零。','For m = T = 1 the cross term vanishes at fixed endpoints. The change in action is ΔS = π²ε²/4 = '+s+'. Its slope is zero at ε = 0.']
});
fig('orbit','corbit,ckepler,ceff,fcareal,fcvis,csym,cnoether,r27,fx27_3','相同时间扫过相同面积','Equal areas in equal times',['轨道偏心率 e','Eccentricity e'],[0,.85,.01,.6],(e,g)=>{
 const {teal,gold,blue,ink,muted,grid,text,poly,line,circle,t}=g;
 let A=135,B=A*sqrt(1-e*e),fx=204+A*e,fy=152;
 function at(m){let p=m;for(let j=0;j<15;j++)p-=(p-e*sin(p)-m)/(1-e*cos(p));return [204+A*cos(p),fy-B*sin(p)]}
 line(50,152,363,152,grid,1,'4 4');poly(sample(u=>at(u*2*PI)),muted,2);
 for(let [phase,col] of [[0,teal],[PI,gold]]){
 let arc=sample(u=>at(phase+(u-.5)*PI/4),65);
 poly([[fx,fy],...arc,[fx,fy]],col,1.2,col+'33');poly(arc,col,4);for(let p of [arc[0],arc.at(-1)])circle(...p,3,col)}
 circle(fx,fy,6,ink);text(fx,fy+26,'F',ink);
 tag(g,385,73,teal,t('近心点附近','Near periapsis'));tag(g,385,110,gold,t('远心点附近','Near apoapsis'));text(468,163,'Δt = T / 8',blue,'middle',20);
 text(468,216,'vₚ / vₐ = '+((1+e)/(1-e)).toFixed(2),ink,'middle',20);
 return ['以焦点 F 为顶点。两段轨道各耗时 1/8 周期，各扫过椭圆面积的 12.5%。偏心率越大，两段弧长相差越大。','Both sectors have focus F as their vertex. Each takes one eighth of a period and covers 12.5% of the ellipse. The arc lengths diverge as eccentricity increases.']
});
fig('barycentre','ctwo,fccom,fcboost,r64,fx64_2,r23,phydrogen','双星绕同一质心运动','Two bodies and one barycentre',['质量比 m₂/m₁','Mass ratio m₂/m₁'],[.2,5,.1,2],(m,g)=>{
 const {circle,teal,blue,gold,text,line,t,grid,muted}=g;
 let a=149*m/(1+m),b=149-a,phi=.5,x=cos(phi),y=sin(phi);
 for(let [r,c]of [[a,teal],[b,blue]])circle(193,153,r,'none',c+'91',1.8);
 line(193-a*x,153+a*y,193+b*x,153-b*y,muted,1.5,'5 4');
 circle(193-a*x,153+a*y,8,teal);circle(193+b*x,153-b*y,8*Math.cbrt(m),blue);circle(193,153,4,gold);text(193,138,'G',gold);
 tag(g,362,66,teal,'m₁ = 1');tag(g,362,101,blue,'m₂ = '+m.toFixed(1));
 text(460,151,'m₁r₁ = m₂r₂',gold,'middle',22);
 g.rect(360,184,197*a/149,12,teal);g.rect(360+197*a/149,184,197*b/149,12,blue);
 text(460,225,'r₁ / r₂ = '+m.toFixed(1),muted);
 let f=(m/(1+m)).toFixed(3);return ['固定双星间距。第一颗星到质心的距离是间距的 '+f+' 倍。质量较大的星绕行半径较小。','At fixed separation, the first star orbits at '+f+' times the separation. The heavier star traces the smaller circle.']
});
fig('legendre','cleg,cham,fclocal,fchdiff,cdeg,sfree,uconvex','切线斜率怎样替换自变量','The tangent construction for a Legendre transform',['斜率 p','Slope p'],[-1.8,1.8,.05,1.25],(p,g)=>{
 const {text,poly,line,circle,muted,teal,gold,grid,t}=g;
 let x=z=>160+65*z,y=z=>153-z*53,X=z=>450+65*z;
 for(let f of [x,X]){line(f(-2.15),153,f(2.15),153,grid,2);line(f(0),267,f(0),26,grid,2);poly(sample(u=>{let z=4*u-2;return [f(z),y(z*z/2)]}),teal,2.8)}
 let lo=Math.abs(p)<1e-4?-2:Math.max(-2,Math.min((-2.1+p*p/2)/p,(2.1+p*p/2)/p)),hi=Math.abs(p)<1e-4?2:Math.min(2,Math.max((-2.1+p*p/2)/p,(2.1+p*p/2)/p));
 line(x(lo),y(p*lo-p*p/2),x(hi),y(p*hi-p*p/2),gold,2.6);
 circle(x(p),y(p*p/2),5,gold);circle(x(0),y(-p*p/2),4,gold);circle(X(p),y(p*p/2),6,gold);line(X(p),153,X(p),y(p*p/2),gold,2,'4 4');
 text(160,298,'f(x) = x²/2',muted);text(450,298,'f*(p) = p²/2',muted);
 return ['切线在纵轴上的截距为 −f*(p)。读出切点 x = p 时，px − f(x) = '+(p*p/2).toFixed(3)+'。','The intercept of the tangent is −f*(p). At the point of contact x = p, the value of px − f(x) is '+(p*p/2).toFixed(3)+'.']
});
fig('phase','charm,cpb,csymp,clio,cham,cangle,fcphase,fcgenerator,fcgenfunc,fcmodal,chj,fcdjd,msymp','相平面中的能量交换','Energy exchange in phase space',['相位 θ (°)','Phase θ (°)'],[0,360,1,35],(d,g)=>{
 const {teal,gold,blue,grid,muted,ink,text,circle,line,arrow,rect,t}=g;
 let f=d*PI/180,x=170+116*cos(f),y=154+116*sin(f);
 arrow(26,154,311,154,muted,1.5);arrow(170,288,170,16,muted,1.5);text(324,159,'q',ink);text(154,22,'p',ink);circle(170,154,116,'none',teal,2);
 line(x,154,x,y,gold,1.5,'4 4');line(170,y,x,y,blue,1.5,'4 4');circle(x,y,7,teal);arrow(x,y,x-34*sin(f),y+34*cos(f),teal,2.5);
 for(let [i,a,c,s]of [[0,cos(f)**2,gold,t('势能','Potential')],[1,sin(f)**2,blue,t('动能','Kinetic')],[2,1,teal,t('总能量','Total')]]){
 let h=70+74*i;text(364,h,s,c,'start');text(563,h,(a*100).toFixed(1)+'%',ink,'end');rect(364,h+13,199,9,grid);rect(364,h+13,199*a,9,c)}
 return ['单位质量和单位角频率下，相点沿圆顺时针移动。位移最大时动能为零，穿过平衡点时势能为零。','With unit mass and angular frequency the state moves clockwise. Kinetic energy vanishes at maximum displacement. Potential energy vanishes at equilibrium.']
});
fig('liouville','clio,csymp,cpb,fcgenfunc,fcpbrule,mflow,msymp,dgrad,dstrain,dmotion','相空间的剪切与保面积','Shear without loss of area',['无量纲时间 t','Time t (scaled)'],[-1.8,1.8,.05,1],(u,g)=>{
 const {grid,line,teal,gold,muted,poly,text,t}=g;
 line(25,153,575,153,muted);line(300,55,300,263,muted);
 const m=(a,b)=>[300+85*(a+u*b),153-85*b];
 g.rect(215,68,170,170,'none',gold);
 let p=[m(-1,-1),m(1,-1),m(1,1),m(-1,1)];
 poly(p,teal,2,teal+'21');
 for(let i=-.75;i<=.75;i+=.25){line(...m(i,-1),...m(i,1),teal+'80',1);line(...m(-1,i),...m(1,i),teal+'80',1)}
 text(306,28,'q′ = q + tp       p′ = p',teal,'middle',20);text(577,174,'q',muted);text(281,56,'p',muted);text(300,291,t('雅可比行列式 = 1','Jacobian determinant = 1'),gold);
 return ['金色方框是初态。自由粒子的相流使不同动量层相对剪切，面积始终为 4，投影宽度变成 '+(2+2*abs(u)).toFixed(2)+'。','The gold square is the initial state. Free motion shears momentum layers. Its area stays at 4 while the projected width becomes '+(2+2*abs(u)).toFixed(2)+'.']
});
fig('beat','cbeat,cmode,chess,fcmodal,cdrive,ucommon,uirrat','两个频率怎样产生拍','Beats between two normal modes',['频差 Δf (Hz)','Frequency gap Δf (Hz)'],[.1,1,.05,.35],(v,g)=>{
 const {grid,teal,muted,gold,text,line,poly,t}=g;
 for(let j=0;j<2;j++){const y=96+134*j;line(50,y,560,y,grid);text(29,y+5,j?'x₂':'x₁',muted);
 let env=t=>j?sin(PI*v*t):cos(PI*v*t);
 for(let s of [1,-1])poly(sample(u=>[50+510*u,y+50*s*env(8*u)]),gold,1.5,'none','5 4');
 poly(sample(u=>[50+510*u,y-50*env(8*u)*(j?sin(32*PI*u):cos(32*PI*u))],850),teal,2)}
 text(300,23,t('虚线为包络','Dashed curves show envelopes'),muted);for(let j=0;j<5;j++)text(50+127.5*j,302,j*2+' s',muted);
 return ['按等权叠加两种模式，两个振子的包络交替达到峰值。同一个振子的相邻振幅峰相隔 '+(1/v).toFixed(2)+' s。','Equally weighted modes produce alternating envelope peaks. Successive amplitude maxima for one oscillator are '+(1/v).toFixed(2)+' s apart.']
});
fig('response','cimp,cresp,cdrive,fcimpulse,fcabs,mgreen,slang,mres,mdelta','敲击一次后振子如何响应','Impulse response of a damped oscillator',['阻尼比 ζ','Damping ratio ζ'],[.02,.95,.01,.18],(v,g)=>{
 let {line,text,grid,gold,teal,muted,poly,t}=g;
 const w=sqrt(1-v*v),X=z=>101+25*z,Y=z=>151-105*z;
 line(23,151,568,151,muted,1.3);line(101,30,101,268,grid);line(23,151,101,151,teal,3);
 poly(sample(u=>[X(18*u),Y(exp(-18*v*u)*sin(18*w*u)/w)],320),teal,3);
 poly(sample(u=>[X(18*u),Y(exp(-18*v*u))]),gold,1.6,'none','4 4');
 for(let j=0;j<5;j++)text(X(j*4),295,j*4,muted);text(574,295,'ω₀t',muted);text(70,26,'mω₀G',teal);tag(g,344,26,gold,'exp(−ζω₀t)');
 let first=Math.acos(v)/w;
 return ['冲量使速度跳变，位移连续。首峰位于 ω₀t = '+first.toFixed(2)+'。金色虚线只标出指数衰减因子。','The impulse changes velocity discontinuously while displacement stays continuous. The first peak is at ω₀t = '+first.toFixed(2)+'. Gold shows the exponential decay factor only.']
});
fig('pendulum','fcpend,csecond,cstab,cangle,charm,cconfig,mtaylor,fmrem,fcres','摆幅对周期的修正','Amplitude dependence of a pendulum period',['初始摆角 (°)','Release angle (°)'],[0,150,1,70],(a,g)=>{
 const {teal,muted,line,poly,text,gold,circle,grid}=g;
 const ratio=x=>{let p=1,q=cos(x*PI/360);for(let i=0;i<9;i++) [p,q]=[(p+q)/2,sqrt(p*q)];return 1/p};
 let p=a*PI/180;
 circle(156,146,106,'none',grid,1);line(156,146,156,252,muted,1,'4 4');line(156,146,156+106*sin(p),146+106*cos(p),teal,3);circle(156,146,4,muted);circle(156+106*sin(p),146+106*cos(p),9,teal);
 line(316,254,566,254,grid);line(316,254,316,44,grid);text(315,28,'T / T₀',muted);text(298,257,'1',muted);
 const X=x=>316+250*x/150,Y=r=>254-230*(r-1);
 poly(sample(u=>[X(150*u),Y(ratio(150*u))]),teal,3);poly(sample(u=>[X(150*u),Y(1+(150*u*PI/180)**2/16)]),gold,2,'none','5 4');
 circle(X(a),Y(ratio(a)),5,teal);text(159,291,'θ₀ = '+a+'°',muted);text(316,280,'0°',muted);text(556,280,'150°',muted);
 return ['完整椭圆积分给 T/T₀ = '+ratio(a).toFixed(4)+'。金色虚线为小角首项修正 1 + θ₀²/16，角度须转为弧度。','The complete elliptic integral gives T/T₀ = '+ratio(a).toFixed(4)+'. Gold is the leading correction 1 + θ₀²/16 with θ₀ in radians.']
});
fig('standing','cstring,cwave,cchainwave,fcenergyflux,pbox,mfourier,mcspec,udiv','两端固定的弦与节点','Nodes of a fixed string',['模态编号 n','Mode number n'],[1,8,1,3],(n,g)=>{
 const {line,teal,poly,gold,grid,muted,text,circle,t}=g;
 for(let j=0;j<=n;j++){let x=48+504*j/n;line(x,43,x,242,grid,1,'3 4');}
 line(48,141,552,141,muted,1.3);
 for(let s of [1,-1])poly(sample(u=>[48+504*u,141-91*s*sin(n*PI*u)],350),s>0?teal:teal+'60',s>0?3:2);
 for(let j=0;j<=n;j++)circle(48+504*j/n,141,5,gold);
 text(300,27,'uₙ(x) ∝ sin(nπx/L)',teal,'middle',19);text(48,268,'0',muted);text(552,268,'L',muted);text(300,291,t('金色点始终静止','Gold nodes remain at rest'),gold);
 return ['图中叠加最大位移的两个时刻。除去固定端，内部节点有 '+(n-1)+' 个，波长 λ = 2L/'+n+'。','The curves show opposite displacement extrema. There are '+(n-1)+' interior nodes. The wavelength is λ = 2L/'+n+'.']
});
fig('gauss','fcgauss,cflux,cpoisson,fx15_2,aeq,zjeans','均匀球内外的场强','Field inside and outside a uniform sphere',['半径比 r/R','Radius r/R'],[.05,2.3,.05,1.45],(r,g)=>{
 let {circle,teal,blue,grid,gold,muted,text,line,poly,t}=g;
 circle(145,151,54,blue+'33',blue);circle(145,151,54*r,'none',gold);circle(145,151,3,muted);line(145,151,145+54*r,151,gold);
 let calc=r=>r<=1?r:1/r**2;
 let X=a=>322+104*a,Y=a=>247-a*182;
 line(322,247,570,247,muted);line(322,247,322,39,muted);line(426,247,426,64,grid,1,'5 4');
 poly(sample(u=>[X(u*2.3),Y(calc(u*2.3))],230),teal,3);circle(X(r),Y(calc(r)),6,gold);
 text(448,27,'E(r) / E(R)',teal,'middle',18);text(426,271,'1',muted);text(557,271,'r/R',muted);text(145,301,t('金色为高斯面截线','Gold: Gaussian surface'),gold);
 return ['包围电荷占 '+(Math.min(1,r**3)*100).toFixed(1)+'%。场强相对表面为 '+calc(r).toFixed(3)+'。均匀实心球内随半径线性增大，球外按平方反比减小。','The enclosed charge is '+(Math.min(1,r**3)*100).toFixed(1)+'% of the total. The field is '+calc(r).toFixed(3)+' times its surface value. It is linear inside and inverse-square outside.']
});
fig('mirror','fcimage,cpoisson,mgreen,uelliptic,fcinterface','接地导体与镜像电荷','Image charge at a grounded plane',['电荷距平面 d','Distance from plane d'],[.45,2,.05,1],(d,g)=>{
 const {circle,teal,blue,pink,ink,gold,line,text,grid,poly,t}=g;
 const h=d*53;
 g.rect(23,154,262,134,'#172941');line(23,154,285,154,teal,3);circle(154,154-h,11,gold);circle(154,154+h,11,pink+'50',pink,1.5);text(179,159-h,'+q',gold,'start');text(179,159+h,'−q',pink,'start');
 for(let x of [40,79,228,264]){line(154,154-h,x,154,gold+'88',1.4);line(154,154+h,x,154,pink,1,'4 5')}
 text(154,21,t('点电荷与虚设像','Charge and image'),ink);text(310,159,'0',teal);
 line(352,57,558,57,grid);line(455,57,455,267,grid,1,'4 4');
 poly(sample(u=>[352+206*u,57+40*d/(d*d+((u-.5)*6)**2)**1.5]),blue,3);
 text(455,25,t('表面感应电荷密度','Induced surface density'),blue);text(455,286,'σ(ρ) ≤ 0',blue);
 return ['左侧直线是到同一平面点的等距连线。平面电势为零。吸引力相对 d = 1 时为 '+(1/d**2).toFixed(2)+' 倍。','The straight segments show equal distances, so the potential on the plane cancels. Attraction is '+(1/d**2).toFixed(2)+' times its value at d = 1.']
});
fig('capacitor','cmax,cem,fcdisplace,fcintensity,fcinduce,sflux','电容器中的场能与通量','Field energy in a charging capacitor',['充电量 Q/Q₀','Charge Q/Q₀'],[.1,1,.05,.65],(r,g)=>{
 let {teal,gold,blue,grid,ink,line,arrow,text,rect,t}=g;
 rect(77,81,268,10,gold);rect(77,224,268,10,blue);line(211,33,211,81,ink,3);line(211,234,211,280,ink,3);
 for(let i=0;i<6;i++){let x=97+45*i;text(x,74,'+',gold);text(x,254,'−',blue);arrow(x,102,x,102+105*r,teal,2.5)}
 arrow(20,156,70,156,gold,2.5);arrow(400,156,350,156,gold,2.5);
 text(111,291,t('忽略边缘效应','No fringing'),ink);
 for(let [j,c,q,a] of [[0,teal,r,'E/E₀'],[1,gold,r*r,'U/U₀']]){let x=438+j*77;rect(x,54,47,175,grid);rect(x,229-175*q,47,175*q,c);text(x+24,254,a,c);text(x+24,42,q.toFixed(2),c)}
 return ['板间距和面积固定时，电场随电荷线性增长，储能随电荷平方增长。黄色横箭头标出充电时侧面能流的方向。','For fixed plate spacing and area, E scales with charge and stored energy with its square. Horizontal arrows indicate inward energy flow while charging.']
});
fig('boost','clor,cfour,fcboostlor,fcrapid,fcproper,fcretard,zgeo,zflrw,fzconformal','光锥与同时线','Light cone and simultaneity',['速度 β = v/c','Speed β = v/c'],[-.9,.9,.05,.45],(v,g)=>{
 let {teal,gold,blue,muted,grid,line,text,poly,t}=g;
 let X=x=>235+126*x,Y=y=>156-126*y;
 poly([[109,30],[235,156],[361,30]],'none',0,blue+'16');poly([[109,282],[235,156],[361,282]],'none',0,blue+'16');
 for(let k of [-1,1])line(X(-1),Y(-k),X(1),Y(k),blue,1.6,'5 3');
 line(39,156,401,156,muted,1);line(235,24,235,290,muted,1);
 line(X(-v),Y(-1),X(v),Y(1),teal,3);line(X(-1),Y(-v),X(1),Y(v),gold,3);
 text(244,22,'ct',muted,'start');text(401,178,'x',muted);
 tag(g,420,67,blue,t('光线','Light rays'));tag(g,420,106,teal,'x′ = 0');tag(g,420,145,gold,'t′ = 0');text(491,218,'γ = '+(1/sqrt(1-v*v)).toFixed(3),teal,'middle',20);
 return ['取 c = 1。青线是运动系原点的世界线，金线连接该系同时发生的事件。两条光线仍是两个参考系共有的边界。','In units c = 1, teal follows the moving origin and gold joins events simultaneous in that frame. Both frames share the same light rays.']
});
fig('magnetic','cforce,ccanon,cft,fccyclo,fcfield,brigidity,bhillas,pmagnetic','带电粒子在磁场中转弯','Bending in a uniform magnetic field',['磁场 B/B₀','Field B/B₀'],[.6,2,.05,1.15],(b,g)=>{
 let {circle,teal,gold,blue,grid,muted,arrow,text,line,t}=g;
 for(let i=0;i<9;i++)for(let j=0;j<6;j++){let x=25+i*39,y=47+j*43;line(x-4,y-4,x+4,y+4,grid);line(x-4,y+4,x+4,y-4,grid)}
 let r=72/b;circle(180,151,r,'none',teal,3);circle(180,151,3,muted);let x=180+r;circle(x,151,7,gold);arrow(x,151,x,93,blue,3);arrow(x,151,x-42*b,151,gold,3);
 text(182,24,t('B 垂直向里，q > 0','B into the page, q > 0'),muted);tag(g,390,81,blue,t('瞬时速度','Velocity'));tag(g,390,124,gold,t('洛伦兹力','Lorentz force'));
 text(478,188,'r = p⊥ / (qB)',teal,'middle',19);text(478,225,'r/r₀ = '+(1/b).toFixed(2),teal);
 return ['固定垂直动量，磁场越强，回旋半径越小。磁力始终垂直于速度，不直接改变粒子能量。','At fixed transverse momentum a stronger field bends the trajectory more tightly. The force is perpendicular to velocity and does no work.']
});
fig('wavefront','cdop,cperiod,fcretard,r62,sdopp,fzpec','运动波源发出的波面','Wavefronts from a moving source',['波源速度 v/cₛ','Source speed v/cₛ'],[0,.85,.01,.52],(v,g)=>{
 let {teal,gold,grid,muted,ink,arrow,circle,text,t}=g;
 let X=260+95*v;for(let i=5;i>=1;i--){let x=X-v*i*23;circle(x,144,23*i,'none',teal,1.8);circle(x,144,2.8,muted)}
 circle(X,144,7,gold);if(v>.02)arrow(X,144,X+70*v,144,gold,3);
 text(100,285,t('后方','Behind'),ink);text(470,285,t('前方','Ahead'),ink);text(300,20,t('静止介质中的声波','Sound in a stationary medium'),muted);
 return ['等时间间隔发出的声波，前方间距为静止值的 '+(1-v).toFixed(2)+' 倍，后方为 '+(1+v).toFixed(2)+' 倍。此处有介质，光波应使用相对论公式。','For pulses emitted at equal intervals, spacing is '+(1-v).toFixed(2)+' times the rest value ahead and '+(1+v).toFixed(2)+' behind. This medium model does not give the relativistic light shift.']
});
})();
