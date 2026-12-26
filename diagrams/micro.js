(function () {
  'use strict';
  const {PI, sin, cos, atan, acos, atan2, sqrt, exp, log, log10, abs, hypot, max, min, sinh} = Math;
  const n=(x,d=2)=>(abs(x)<.5*10**(-d)?0:x).toFixed(d);
  const pct=x=>n(100*x,1)+'%';
  const rad=a=>a*PI/180;
  const points=(fn,a,b,count=180)=>Array.from({length:count+1},(_,i)=>fn(a+(b-a)*i/count));
  const sq=x=>x*x;
  const gaussian=(x,s)=>exp(-.5*sq(x/s))/(sqrt(2*PI)*s);
  function key(g,x,color,label) {
    g.line(x,20,x+19,20,color,3);
    g.text(x+26,26,label,g.ink,'start',16);
  }
  function axes(g,x0,x1,y0,y1,xTicks,yTicks,label,opt={}) {
    const {line,text,grid,muted,ink,poly,circle,bg}=g;
    const {l=59,r=571,u=51,b=239}=opt;
    const X=x=>l+(r-l)*(x-x0)/(x1-x0),Y=y=>b-(b-u)*(y-y0)/(y1-y0);
    for(const y of yTicks){
      line(l,Y(y),r,Y(y),y===0?muted:grid,y===0?1.4:1);
      text(l-9,Y(y)+5,String(y),muted,'end',16);
    }
    for(const x of xTicks){
      line(X(x),u,X(x),b,x===0?muted:grid,1);
      text(X(x),b+22,String(x),muted,'middle',16);
    }
    line(l,u,l,b,muted,1.2);
    if(y0!==0)line(l,b,r,b,muted,1.1);
    text((l+r)/2,b+50,label,ink,'middle',17);
    return {X,Y,l,r,b,u,
      graph(fn,c,w=3,dash='',left=x0,right=x1){
        poly(points(x=>[X(x),Y(fn(x))],left,right,300),c,w,'none',dash);
      },
      mark(x,y,c){circle(X(x),Y(y),5.3,c,bg,1.6)},
      vline(x,c){line(X(x),u,X(x),b,c,1.6,'5 5')}
    };
  }
  function bar(g,x,y,w,p,label,color) {
    g.text(x,y-11,label,g.ink,'start',16);
    g.text(x+w,y-11,pct(p),color,'end',16);
    g.rect(x,y,w,11,g.grid,'none',5);
    if(p>1e-8)g.rect(x,y,w*min(1,p),11,color,'none',5);
  }
  function angle(g,x,y,r,a,b,c,w=2){
    g.poly(points(u=>[x+r*sin(u),y-r*cos(u)],a,b,80),c,w);
  }
  addFig({id:'micro-planck',nodes:'pblack,fpmode,fprayleigh,fpwien,r1',title:['黑体谱峰随温度移动','Temperature and the blackbody peak'],control:['温度 T（K）','Temperature T (K)'],range:[3000,10000,100,5800],draw(v,g){
    const {t,teal,gold,muted,text}=g, peak=2.897772e6/v;
    const f=(l,T)=>{const x=1.438777e7/(l*T);return (x/4.965114)**5*Math.expm1(4.965114)/Math.expm1(x)};
    key(g,52,teal,t('当前波长谱','Current spectrum'));
    key(g,304,gold,t('参考 4500 K','Reference 4500 K'));
    const a=axes(g,100,1800,0,1.08,[200,500,800,1100,1400,1700],[0,.5,1],t('波长 λ（nm）','Wavelength λ (nm)'));
    a.graph(x=>f(x,4500),gold,2.2,'7 5');a.graph(x=>f(x,v),teal);
    a.vline(peak,teal);a.mark(peak,1,teal);
    text(560,83,n(peak,0)+' nm',teal,'end',20);
    text(560,110,t('各自峰高归一','Unit peak heights'),muted,'end',16);
    return ['峰值波长约为 '+n(peak,0)+' nm。两条曲线各自除以峰高，总辐射通量之比仍为 '+n((v/4500)**4)+'。','The peak lies at '+n(peak,0)+' nm. Each curve is normalized to its own peak. The total flux ratio is '+n((v/4500)**4)+'.'];
  }});
  addFig({id:'micro-slits',nodes:'pamp,fpdouble,fpvisibility,pdeco,ppacket,pmetro,fpfisher',title:['双缝的相位与明暗条纹','Phase and double-slit fringes'],control:['第二条路径的相位差（°）','Phase shift in path 2 (°)'],range:[0,360,5,65],draw(v,g){
    const {line,text,rect,circle,arrow,poly,t,ink,grid,teal,gold,pink,muted}=g,d=rad(v);
    const I=y=>sq(cos((y*2*PI/64+d)/2));
    text(138,27,t('两路等幅叠加','Equal path amplitudes'),ink);
    text(421,27,t('相对强度与屏上条纹','Intensity and fringes'),ink);
    circle(138,152,84,'none',grid);line(35,152,241,152,grid);line(138,53,138,251,grid);
    arrow(138,152,180,152,gold,2.8);
    const x=180+42*cos(d),y=152-42*sin(d);
    arrow(180,152,x,y,teal,2.8);
    if(hypot(x-138,y-152)>9)arrow(138,152,x,y,pink,2.5);
    circle(x,y,4,pink);text(138,283,'Δφ = '+v+'°',ink,'middle',17);
    for(let i=-108;i<=108;i+=2){
      const z=I(i);rect(497,150+i,49,2.25,'color-mix(in srgb, '+teal+' '+n(4+96*z,2)+'%, '+g.bg+')');
    }
    line(298,42,298,258,muted,1);
    line(298,150,559,150,pink,1.8,'4 5');
    poly(points(yv=>[298+173*I(yv),150+yv],-108,108,300),teal,2.5);
    circle(298+173*I(0),150,5,pink);
    text(298,284,'0',muted);text(471,284,'1',muted);text(522,284,t('屏','Screen'),muted);
    return ['参考点的归一强度为 '+n(I(0),3)+'。两路振幅长度均为 ½，合振幅的模平方决定亮度。','The normalized intensity at the reference point is '+n(I(0),3)+'. Each amplitude has length ½. The squared magnitude of their sum gives the intensity.'];
  }});
  addFig({id:'micro-packet',nodes:'ppacket,pspread,pcov,punc,fpehren,psch,ppicture',title:['高斯波包先聚焦再展宽','A Gaussian packet focuses and spreads'],control:['时间 t（无量纲）','Time t (dimensionless)'],range:[0,3,.05,.7],draw(v,g){
    const {t,teal,blue,gold}=g,s=hypot(v-1,.5),x0=1.5*(v-1);
    key(g,48,teal,t('当前位置密度','Current density'));key(g,277,blue,t('初态','Initial'));key(g,424,gold,t('中心','Center'));
    const a=axes(g,-6,8,0,.84,[-6,-4,-2,0,2,4,6,8],[0,.2,.4,.6,.8],t('位置 x，取 m = ℏ = 1','Position x, m = ℏ = 1'));
    a.graph(x=>gaussian(x+1.5,hypot(1,.5)),blue,2,'6 4');
    a.graph(x=>gaussian(x-x0,s),teal);a.vline(x0,gold);a.mark(x0,gaussian(0,s),gold);
    return ['中心 x = '+n(x0)+'，标准差 σ = '+n(s)+'。初始位置与动量负相关，t = 1 时波包最窄，之后自由展宽。','The center is x = '+n(x0)+' and σ = '+n(s)+'. Negative initial position–momentum covariance produces a focus at t = 1, followed by free spreading.'];
  }});
  addFig({id:'micro-spin',nodes:'panalyzer,fpfilter,pspin,fprot,pmeasure,pherm,pinner,poperator,ppovm',title:['旋转自旋分析器','Rotating a spin analyzer'],control:['分析轴与 +z 的夹角（°）','Analyzer angle from +z (°)'],range:[0,180,2,60],draw(v,g){
    const {t,circle,line,arrow,text,ink,grid,muted,teal,gold,pink}=g,d=rad(v),p=sq(cos(d/2)),x=139,y=151;
    text(139,26,t('初态沿 +z','Prepared along +z'),ink);
    circle(x,y,100,'none',grid,1.5);line(x-100,y,x+100,y,grid);line(x,y-100,x,y+100,grid);
    arrow(x,y,x,y-90,gold,3);angle(g,x,y,39,0,d,muted);
    arrow(x,y,x+97*sin(d),y-97*cos(d),teal,3.1);
    circle(x,y,3,ink);
    text(x,283,'θ = '+v+'°',ink,'middle',18);
    bar(g,287,86,281,p,t('正结果','Spin up'),teal);
    bar(g,287,155,281,1-p,t('负结果','Spin down'),pink);
    bar(g,287,226,281,p*(1-p),t('先选正，再选 −z','Up, then −z'),gold);
    return ['沿分析轴向上的概率为 cos²(θ/2) = '+n(p,3)+'。继续只保留 −z，最终通过率为 '+pct(p*(1-p))+'。','Spin up along the analyzer has probability cos²(θ/2) = '+n(p,3)+'. Filtering again for −z gives an overall transmission of '+pct(p*(1-p))+'.'];
  }});
  addFig({id:'micro-box',nodes:'pbox,fpboxjump,pdomain,philbert,psch,pcurrent,cstring',title:['硬墙之间的驻波和节点','Standing waves and nodes between hard walls'],control:['量子数 n','Quantum number n'],range:[1,8,1,3],draw(v,g){
    const {line,text,poly,t,teal,gold,ink,muted,grid,circle}=g;
    key(g,48,teal,t('波函数','Wave function'));key(g,329,gold,t('位置概率密度','Probability density'));
    const X=x=>48+504*x,F=x=>sin(v*PI*x);
    [0,1].forEach(x=>line(X(x),48,X(x),259,ink,3));
    line(48,104,552,104,grid);line(48,251,552,251,muted);
    poly(points(x=>[X(x),104-50*F(x)],0,1,460),teal,2.8);
    poly(points(x=>[X(x),251-77*sq(F(x))],0,1,460),gold,2.6);
    for(let i=1;i<v;i++){let x=X(i/v);line(x,51,x,251,muted,1,'3 5');circle(x,104,4,ink)}
    text(48,282,'0',muted);text(552,282,'L',muted);text(300,282,'Eₙ / E₁ = '+v*v,ink,'middle',18);
    return ['阱内有 '+(v-1)+' 个节点。能量为基态的 '+v*v+' 倍。上下图各按峰值缩放，波函数变号时密度仍非负。','There are '+(v-1)+' interior nodes. Eₙ/E₁ = '+v*v+'. The curves are scaled separately. The density stays nonnegative as the wave function changes sign.'];
  }});
  addFig({id:'micro-well',nodes:'pwell,pshallow,fproot,fptail,fpdelta,pdomain',title:['有限深方阱的束缚尾部','The bound-state tail of a finite well'],control:['无量纲阱深参数 z₀','Well parameter z₀'],range:[.35,4,.05,1.2],draw(v,g){
    const {t,muted,ink,gold,teal,blue,poly,line,text}=g;
    let l=0,r=min(v,PI/2);for(let i=0;i<50;i++){let m=(l+r)/2;if(m-v*cos(m)<0)l=m;else r=m}
    const z=(l+r)/2,q=v*sin(z),e=-sq(q/v);
    const X=x=>300+65*x,Y=y=>74-111*y;
    key(g,36,blue,t('方阱','Well'));key(g,176,gold,t('基态能量','Ground energy'));key(g,405,teal,t('波函数','Wave function'));
    poly([[-4,0],[-1,0],[-1,-1],[1,-1],[1,0],[4,0]].map(([x,y])=>[X(x),Y(y)]),blue,2.8);
    line(40,Y(e),560,Y(e),gold,2.2,'6 5');
    poly(points(x=>[X(x),Y(e)-35*(abs(x)<=1?cos(z*x):cos(z)*exp(-q*(abs(x)-1)))],-4,4,360),teal,3);
    text(226,214,'−a',muted);text(374,214,'a',muted);text(300,214,'0',muted);
    text(300,251,'E / V₀ = '+n(e,3)+'      κa = '+n(q,3),ink,'middle',18);
    text(300,282,t('波函数相对能量线绘制','Wave function offset from the energy level'),muted);
    return ['偶态满足 z = z₀ cos z，根为 '+n(z,4)+'。阱外振幅降至边界值的 1/e 需走 '+n(1/q)+' 倍半阱宽。','The even ground state solves z = z₀ cos z at z = '+n(z,4)+'. Outside the well the amplitude falls by 1/e over '+n(1/q)+' half-widths.'];
  }});
  addFig({id:'micro-barrier',nodes:'ptunnel,pstep,fpstm,palpha,pfusion,fptail',title:['势垒加宽，透射率怎样下降','Transmission through a widening barrier'],control:['势垒宽度 κL','Barrier width κL'],range:[0,5,.05,1.2],draw(v,g){
    const {line,text,rect,arrow,teal,gold,pink,ink,muted,grid,t}=g,T=1/(1+sq(sinh(v))),w=33*v;
    text(149,28,t('等质量，E = V₀ / 2','Equal masses, E = V₀ / 2'),ink);
    text(441,28,t('透射概率 T','Transmission T'),ink);
    if(w>0)rect(96,70,w,147,grid,gold,1);
    line(20,217,282,217,muted);line(20,143,282,143,ink,1.5,'5 5');
    arrow(21,126,89,126,teal,3);if(v>0)arrow(89,170,21,170,pink,1.5+4*(1-T));
    arrow(101+w,126,291,126,teal,1.5+4*T);
    text(26,108,t('入射','In'),teal,'start');text(26,201,t('反射','Back'),pink,'start');
    text(148,280,'R = '+pct(1-T),pink,'middle',18);
    const a=axes(g,0,5,0,1,[0,1,2,3,4,5],[0,.5,1],'κL',{l:340,r:574});
    a.graph(x=>1/(1+sq(sinh(x))),teal);a.vline(v,gold);a.mark(v,T,gold);
    return ['此矩形势垒的精确结果 T = 1/cosh²(κL) = '+n(T,5)+'。左右势能相同，反射与透射概率之和为一。','For this rectangular barrier, T = 1/cosh²(κL) = '+n(T,5)+'. The potentials on the two sides are equal, and reflected plus transmitted probabilities sum to one.'];
  }});
  addFig({id:'micro-oscillator',nodes:'posc,pzero,pvar,punc,fpquad,fpvirial,pcomm',title:['压缩波包的能量代价','Energy cost of squeezing a wave packet'],control:['宽度与基态宽度之比 s','Width relative to the ground state s'],range:[.4,2.5,.025,1],draw(v,g){
    const {ink,teal,gold,violet,t,text}=g,K=x=>.25/(x*x),U=x=>.25*x*x,E=x=>K(x)+U(x);
    key(g,42,teal,t('动能','Kinetic'));key(g,223,gold,t('势能','Potential'));key(g,397,violet,t('总能量 / ℏω','Total / ℏω'));
    const a=axes(g,.4,2.5,0,1.7,[.5,1,1.5,2,2.5],[0,.5,1,1.5],t('高斯宽度比 s','Gaussian width ratio s'));
    a.graph(K,teal,2.5);a.graph(U,gold,2.5);a.graph(E,violet,3.5);
    a.vline(v,ink);a.mark(v,K(v),teal);a.mark(v,U(v),gold);a.mark(v,E(v),violet);
    return ['取中心静止的最小不确定度高斯态。动能 '+n(K(v),3)+' 与势能 '+n(U(v),3)+' 相加得 '+n(E(v),3)+' ℏω，s = 1 时能量最低。','For a centered minimum-uncertainty Gaussian at rest, kinetic '+n(K(v),3)+' plus potential '+n(U(v),3)+' gives '+n(E(v),3)+' ℏω. The minimum is at s = 1.'];
  }});
  addFig({id:'micro-hydrogen',nodes:'phydrogen,pspherical,fpradial,pspectrum,pinner',title:['氢原子 1s 的球壳概率','Radial probability for hydrogen 1s'],control:['半径 r / a₀','Radius r / a₀'],range:[0,6,.05,1.35],draw(v,g){
    const {ink,teal,gold,muted,t,text,circle,arrow,poly,grid}=g;
    const f=x=>4*x*x*exp(-2*x),P=1-exp(-2*v)*(1+2*v+2*v*v);
    text(125,27,t('等厚球壳','Equal shell thickness'),ink);
    text(413,27,t('径向概率密度','Radial probability density'),ink);
    for(let r=104;r>=2;r-=2)circle(124,150,r,'color-mix(in srgb, '+teal+' '+n(88*exp(-2*r/17),3)+'%, '+g.bg+')');
    for(let k=2;k<=6;k+=2)circle(124,150,17*k,'none',grid,1);
    circle(124,150,v*17,'none',gold,2.5);
    circle(124,150,3,ink);
    text(124,282,t('圈内概率 ','Enclosed ')+pct(P),gold,'middle',16);
    const a=axes(g,0,6,0,.6,[0,1,2,3,4,5,6],[0,.3,.6],'r / a₀',{l:284,r:574});
    if(v>0)poly([[a.l,a.b],...points(x=>[a.X(x),a.Y(f(x))],0,v),[a.X(v),a.b]],'none',0,'color-mix(in srgb, '+teal+' 30%, transparent)');
    a.graph(f,teal);a.vline(v,gold);a.mark(v,f(v),gold);
    return ['左图亮度随单位体积概率密度衰减。右图计入球壳体积，峰在 a₀。当前半径以内的总概率为 '+pct(P)+'。','Left, brightness follows the probability per unit volume. Right, including the shell volume gives a peak at a₀. The enclosed probability is '+pct(P)+'.'];
  }});
  addFig({id:'micro-gap',nodes:'pavoid,ppert,fpsecond,fpmixing,pmsw,meigen',title:['两个能级的避免交叉','Avoided crossing of two levels'],control:['耦合 g（meV）','Coupling g (meV)'],range:[0,2,.05,.8],draw(v,g){
    const {teal,pink,gold,muted,ink,t,text,line}=g;
    key(g,43,teal,t('上能级','Upper'));key(g,196,pink,t('下能级','Lower'));key(g,365,muted,t('无耦合','Uncoupled'));
    const a=axes(g,-6,6,-4,4,[-6,-4,-2,0,2,4,6],[-4,-2,0,2,4],t('裸能级差 δ（meV）','Bare energy difference δ (meV)'));
    for(let s of [-1,1]){
      a.graph(x=>s*x/2,muted,1.6,'5 6');
      a.graph(x=>s*hypot(x/2,v),s>0?teal:pink);
    }
    const mid=a.X(0);
    line(mid,a.Y(-v),mid,a.Y(v),gold,3);
    a.mark(0,v,gold);a.mark(0,-v,gold);
    text(451,151,'ΔE = '+n(2*v,2)+' meV',gold,'middle',17);
    return ['取对角元 ±δ/2，两条曲线的能量为 ±√[(δ/2)² + g²]，最小间隙是 '+n(2*v,2)+' meV。','For diagonal entries ±δ/2 the energies are ±√[(δ/2)² + g²]. The minimum gap is '+n(2*v,2)+' meV.'];
  }});
  addFig({id:'micro-rabi',nodes:'prabi,fprabiwidth,ptimepert,fpsinc,fplarmor,ppicture',title:['拉比振荡与失谐','Rabi oscillations and detuning'],control:['失谐 Δ / Ω','Detuning Δ / Ω'],range:[0,3,.05,.6],draw(v,g){
    const {teal,gold,violet,muted,t,line}=g;
    const w=hypot(1,v),P=x=>sq(sin(x*PI*w/2)/w),maxP=1/sq(w);
    key(g,48,teal,t('激发概率','Excited population'));key(g,265,gold,t('共振参考','Resonance'));key(g,455,violet,t('上限','Ceiling'));
    const a=axes(g,0,4,0,1.04,[0,1,2,3,4],[0,.25,.5,.75,1],t('脉冲面积 Ωt / π','Pulse area Ωt / π'));
    a.graph(x=>sq(sin(x*PI/2)),gold,1.8,'7 4');
    line(a.l,a.Y(maxP),a.r,a.Y(maxP),violet,1.8,'4 4');a.graph(P,teal);a.mark(1/w,maxP,violet);
    return ['初态取基态，忽略耗散。首次峰值为 '+pct(maxP)+'，出现在 Ωt / π = '+n(1/w,3)+'。失谐越强，周期越短，峰越低。','Starting in the ground state without dissipation, the first peak is '+pct(maxP)+' at Ωt / π = '+n(1/w,3)+'. Detuning shortens the period and lowers the peak.'];
  }});
  addFig({id:'micro-schmidt',nodes:'pent,ptensor,ptrace,prho,pdeco,fplocal,fpentropy,fpnosignal,fppurity,pchannel',title:['纠缠怎样改变单边统计','How entanglement changes local statistics'],control:['联合态中 00 的权重 p','Weight p of 00 in the joint state'],range:[0,1,.01,.3],draw(v,g){
    const {t,text,muted,grid,ink,teal,violet,gold,rect}=g;
    const entropy=p=>p<=0||p>=1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p),purity=p=>p*p+(1-p)**2;
    text(128,26,t('子系统 A 的密度矩阵','Reduced state of A'),ink);
    text(80,66,'0',muted);text(171,66,'1',muted);text(25,114,'0',muted);text(25,196,'1',muted);
    for(let i=0;i<4;i++){
      let p=[v,0,0,1-v][i],x=40+i%2*91,y=73+Math.floor(i/2)*82;
      rect(x,y,82,74,'color-mix(in srgb, '+teal+' '+n(40*p,2)+'%, '+g.bg+')',grid,5);
      text(x+41,y+44,n(p),ink,'middle',19);
    }
    text(128,268,t('全态纯度为 1','Joint purity = 1'),muted);
    key(g,276,violet,t('熵（比特）','Entropy (bits)'));key(g,470,gold,t('纯度','Purity'));
    const a=axes(g,0,1,0,1,[0,.25,.5,.75,1],[0,.5,1],t('权重 p','Weight p'),{l:290,r:574,u:55,b:226});
    a.graph(entropy,violet);a.graph(purity,gold);a.vline(v,muted);a.mark(v,entropy(v),violet);a.mark(v,purity(v),gold);
    return ['联合纯态只含 00 与 11 两项。乙的标签正交，偏迹后甲的局域熵为 '+n(entropy(v),3)+' 比特，纯度为 '+n(purity(v),3)+'。','The joint pure state contains only 00 and 11. Tracing out the orthogonal labels of B gives A an entropy of '+n(entropy(v),3)+' bits and purity '+n(purity(v),3)+'.'];
  }});
  addFig({id:'micro-bell',nodes:'pbell,fpbellaxes,paddspin,fpsinglet,pent,pmeasure',title:['两组自旋测量怎样越过 CHSH 界','Spin settings and the CHSH bound'],control:['乙的两轴夹角 θ（°）','Angle θ between Bob’s axes (°)'],range:[0,180,2,90],draw(v,g){
    const {t,line,text,arrow,circle,grid,muted,teal,pink,gold,ink}=g;
    const S=d=>2*(cos(rad(d)/2)+sin(rad(d)/2)),d=rad(v)/2;
    key(g,25,teal,t('乙的设置','Bob’s axes'));key(g,158,pink,t('甲的设置','Alice’s axes'));
    circle(139,158,95,'none',grid,1.3);
    arrow(139,158,139,68,pink,2.4);arrow(139,158,49,158,pink,2.4);
    for(let s of [-1,1])arrow(139,158,139+s*77*sin(d),158-77*cos(d),teal,3.6);
    angle(g,139,158,42,-d,d,gold,2.5);
    circle(139,158,3,ink);text(139,282,'θ = '+v+'°',ink,'middle',17);
    const a=axes(g,0,180,1.8,3,[0,45,90,135,180],[2,2.5,3],'θ (°)',{l:311,r:570,b:230,u:60});
    text(438,27,t('单重态的 |S|','Singlet |S|'),ink);
    line(a.l,a.Y(2),a.r,a.Y(2),pink,2,'5 4');
    a.graph(S,teal);a.mark(v,S(v),gold);
    return ['甲沿乙两轴的和与差方向测量。|S| = '+n(S(v),3)+'，虚线为局域界 2。正交设置在 90° 达到最大值 2√2。','Alice measures along the sum and difference of Bob’s axes. |S| = '+n(S(v),3)+'. The dashed local bound is 2. The maximum 2√2 occurs at 90°.'];
  }});
  addFig({id:'micro-collider',nodes:'pthreshold,fpfixed,cfour,pmandel,pphase,fponmass,pnuc',title:['固定靶和对撞的可用能量','Fixed target versus collider energy'],control:['每个入射质子的总能量（GeV）','Total energy per beam proton (GeV)'],range:[1,50,.5,10],draw(v,g){
    const {t,line,text,circle,arrow,teal,gold,pink,grid,ink,muted}=g,m=.93827,a=sqrt(2*m*(m+v)),b=2*v;
    const row=(y,desc,head,c,e)=>{
      text(21,y-42,desc,ink,'start',17);
      line(26,y,190,y,grid);
      circle(45,y,12,c);arrow(66,y,111,y,c,3);
      circle(170,y,12,c);if(head)arrow(149,y,116,y,c,3);
      else {line(162,y+16,178,y+16,muted);line(170,y+16,170,y+12,muted)}
      text(245,y-38,'√s = '+n(e)+' GeV',c,'start',18);
      g.rect(245,y-8,322,16,grid,'none',3);g.rect(245,y-8,322*e/b,16,c,'none',3);
    };
    row(84,t('质子撞静止质子','Proton on fixed proton'),false,gold,a);
    row(201,t('质子迎头对撞','Head-on protons'),true,teal,b);
    text(297,267,t('同一比例尺，含静能，质子质量 0.93827 GeV/c²','Same scale, including rest energy. Proton mass 0.93827 GeV/c²'),muted);
    return ['单束粒子能量相同，对撞的质心总能量是固定靶的 '+n(b/a)+' 倍。固定靶的初态总动量不为零。','At the same energy per beam particle, the collider has '+n(b/a)+' times the fixed-target center-of-mass energy. The fixed-target system has nonzero total momentum.'];
  }});
  addFig({id:'micro-massshell',nodes:'pkg,pdirac,pcompscale,fpkgsign,fpgamma,cfour,pmodes,pantip',title:['相对论色散与低速近似','Relativistic dispersion and its low-speed limit'],control:['动量 p / (mc)','Momentum p / (mc)'],range:[-2.7,2.7,.05,1.5],draw(v,g){
    const {t,teal,blue,gold,muted,ink,text}=g,e=hypot(1,v),slow=1+v*v/2;
    key(g,36,teal,t('正频支','Positive branch'));key(g,222,blue,t('负频支','Negative branch'));key(g,406,gold,t('低速近似','Low-speed limit'));
    const a=axes(g,-2.8,2.8,-3.2,4.85,[-2,-1,0,1,2],[-3,-1,0,1,3,4],t('横轴 p/(mc)    纵轴 E/(mc²)','Horizontal p/(mc)    Vertical E/(mc²)'));
    a.graph(x=>hypot(1,x),teal);a.graph(x=>-hypot(1,x),blue);
    a.graph(x=>1+x*x/2,gold,2.3,'6 5');
    a.vline(v,muted);a.mark(v,-e,blue);a.mark(v,slow,gold);a.mark(v,e,teal);
    return ['正频支 E/(mc²) = '+n(e,3)+'，低速展开高估 '+pct(slow/e-1)+'。负频支在量子场中与反粒子的产生相联系。','Positive branch E/(mc²) = '+n(e,3)+'. The low-speed expansion overshoots by '+pct(slow/e-1)+'. The negative-frequency branch enters antiparticle creation in field theory.'];
  }});
  addFig({id:'micro-yukawa',nodes:'pcause,fpyukawa,pprop,peft,ppower,pfield',title:['交换粒子的质量和力程','Exchange mass and interaction range'],control:['逆力程 κ（fm⁻¹）','Inverse range κ (fm⁻¹)'],range:[0,3,.05,.85],draw(v,g){
    const {t,teal,gold,pink,ink,muted,line,text}=g;
    key(g,41,teal,t('势的比值','Potential ratio'));key(g,240,gold,t('力的比值','Force ratio'));key(g,414,pink,t('距离 1 fm','At 1 fm'));
    const a=axes(g,0,5,0,1.04,[0,1,2,3,4,5],[0,.25,.5,.75,1],t('距离 r（fm）','Separation r (fm)')),f=x=>exp(-v*x),h=x=>(1+v*x)*f(x);
    a.graph(h,gold,3.2);a.graph(f,teal,2.6,'7 4');a.vline(1,pink);
    a.mark(1,h(1),gold);a.mark(1,f(1),teal);
    const range=v===0?t('无穷','unbounded'):n(1/v)+' fm';
    return ['与同耦合的无质量交换相比，1 fm 处的势和力分别保留 '+pct(f(1))+' 与 '+pct(h(1))+'。力程为 '+range+'。','At 1 fm, potential and force retain '+pct(f(1))+' and '+pct(h(1))+' of the massless-exchange values at equal coupling. Range: '+(v===0?'unbounded':range)+'.'];
  }});
  addFig({id:'micro-scattering',nodes:'pcross,ptraces,fpaccept,fplumi,pdetector,pqed,pdyson,pmandel,pphase',title:['缪子对的角分布与探测盲区','Muon-pair angular distribution and blind spots'],control:['接受角限制 |cos θ| ≤ a','Acceptance cut |cos θ| ≤ a'],range:[0,1,.01,.8],draw(v,g){
    const {t,line,text,poly,circle,ink,teal,gold,muted,grid,bg}=g;
    const X=139,Y=157,r=106,q=acos(v),fraction=(3*v+v**3)/4;
    text(X,25,t('散射平面与入射轴','Scattering plane'),ink);
    circle(X,Y,r,'none',grid,1.3);
    for(let s of [-1,1])poly([[X,Y],...points(a=>[X+s*r*cos(a),Y+s*r*sin(a)],q,PI-q),[X,Y]],teal,1.5,'color-mix(in srgb, '+teal+' 20%, transparent)');
    g.arrow(16,Y,261,Y,gold,2.4);
    text(X,292,t('青色为覆盖区域','Teal = accepted'),teal);
    text(439,25,t('相对微分截面','Relative differential cross section'),ink);
    const a=axes(g,-1,1,0,2.15,[-1,-.5,0,.5,1],[0,1,2],'cos θ',{l:309,r:572,u:59});
    const f=x=>1+x*x;
    if(v>0)poly([[a.X(-v),a.b],...points(x=>[a.X(x),a.Y(f(x))],-v,v),[a.X(v),a.b]],'none',0,'color-mix(in srgb, '+teal+' 31%, transparent)');
    a.graph(f,muted,2);if(v>0)a.graph(f,teal,3,'',-v,v);
    for(let s of [-1,1])line(a.X(s*v),a.Y(f(v)),a.X(s*v),a.b,teal,1.6,'4 3');
    return ['高能单光子交换给出 1 + cos²θ。当前切选保留 '+pct(fraction)+' 的事件，若按各向同性估计则为 '+pct(v)+'。','High-energy single-photon exchange gives 1 + cos²θ. This cut accepts '+pct(fraction)+' of events. An isotropic estimate gives '+pct(v)+'.'];
  }});
  addFig({id:'micro-weak',nodes:'fpmixew,phiggs,psm,pgauge,fpcharge,meigen',title:['弱混合角如何选出光子','How the weak mixing angle selects the photon'],control:['弱混合角 θᴡ（°）','Weak mixing angle θᴡ (°)'],range:[0,90,1,29],draw(v,g){
    const {t,text,circle,line,arrow,muted,teal,gold,grid,ink}=g,x=146,y=157,r=96,d=rad(v),s=sin(d),c=cos(d);
    text(x,22,t('中性规范场空间','Neutral gauge fields'),ink);
    circle(x,y,r,'none',grid,1.5);line(34,y,257,y,muted,1.5);line(x,47,x,265,muted,1.5);
    text(273,y+5,'W³',muted);text(x,46,'B',muted);
    angle(g,x,y,34,0,d,teal,2.5);
    arrow(x,y,x+r*s,y-r*c,teal,3.2);arrow(x,y,x+r*c,y+r*s,gold,3.2);
    text(x,290,t('两方向正交','Orthogonal directions'),muted);
    key(g,313,teal,t('光子 A','Photon A'));key(g,458,gold,t('Z 玻色子','Z boson'));
    text(438,77,'A = sin θᴡ W³ + cos θᴡ B',teal,'middle',17);
    text(438,113,'Z = cos θᴡ W³ − sin θᴡ B',gold,'middle',17);
    bar(g,307,170,260,s*s,'sin² θᴡ',teal);
    bar(g,307,235,260,c*c,'cos² θᴡ',gold);
    return ['光子在 W³ 方向的分量为 '+n(s,3)+'。树级质量比 mᴡ/mᴢ = cos θᴡ = '+n(c,3)+'，光子方向始终是质量矩阵的零模。','The W³ component of the photon is '+n(s,3)+'. At tree level mᴡ/mᴢ = cos θᴡ = '+n(c,3)+'. The photon remains a zero mode of the mass matrix.'];
  }});
  addFig({id:'micro-eft',nodes:'peft,fpeftseries,ppower,pheavy,pprop,masym',title:['低能展开要保留几阶','How many low-energy terms are enough?'],control:['动量比 x = q² / M²','Momentum ratio x = q² / M²'],range:[.02,.9,.01,.45],draw(v,g){
    const {t,teal,gold,pink,muted,text,line,rect}=g,err=k=>100*(2*v**(k+1)-v**(2*k+2)),wanted=Math.ceil(log(1-sqrt(.99))/log(v))-1;
    key(g,38,teal,t('截面误差 ≤ 1%','Error ≤ 1%'));key(g,231,gold,t('截面误差 > 1%','Error > 1%'));key(g,436,pink,t('目标线','Target'));
    const a=axes(g,-.5,10.5,0,100,[0,1,2,3,4,5,6,7,8,9,10],[0,25,50,75,100],t('保留到 x 的第 n 次幂，纵轴为相对误差（%）','Highest power n retained, relative error (%)'));
    for(let k=0;k<=10;k++){let e=err(k);rect(a.X(k)-14,a.Y(e),28,a.b-a.Y(e),e<=1?teal:gold,'none',2)}
    line(a.l,a.Y(1),a.r,a.Y(1),pink,1.6,'4 4');
    return ['振幅取 1/(1−x)。若截面仅由该振幅产生，保留到第 '+wanted+' 次幂才使误差不超过 1%。图中列出 0 至 10 阶。','For a single amplitude 1/(1−x), a cross-section error of at most 1% requires powers through n = '+wanted+'. Orders 0 to 10 are shown.'];
  }});
  addFig({id:'micro-neutrino',nodes:'pnu,pnuscale,fpnuavg,fpnupeak,pnumass,pdetector',title:['中微子振荡的首个存活谷','The first neutrino survival minimum'],control:['基线 L（km）','Baseline L (km)'],range:[100,1000,5,295],draw(v,g){
    const {t,teal,gold,muted,line,ink}=g,k=1.267*.0025*v,peak=2*k/PI;
    key(g,41,teal,t('原味存活率','Survival'));key(g,222,gold,t('首个谷','First minimum'));key(g,421,muted,t('快振荡平均','Average'));
    const a=axes(g,.15,2.5,0,1.03,[.5,1,1.5,2,2.5],[0,.2,.4,.6,.8,1],t('能量 E（GeV）','Energy E (GeV)'));
    line(a.l,a.Y(.6),a.r,a.Y(.6),muted,1.5,'6 6');
    const f=x=>1-.8*sq(sin(k/x));
    g.poly(points(x=>[a.X(x),a.Y(f(x))],.15,2.5,900),teal,2.8);
    a.vline(peak,gold);a.mark(peak,.2,gold);
    return ['真空两味模型取 |Δm²| = 0.0025 eV²，sin²(2θ) = 0.80。从高能侧数首个谷在 '+n(peak,3)+' GeV，谷底为 0.20。','Two-flavor vacuum model with |Δm²| = 0.0025 eV² and sin²(2θ) = 0.80. The first dip from high energy is at '+n(peak,3)+' GeV, with survival 0.20.'];
  }});
  addFig({id:'micro-lifetime',nodes:'pdecay,presonance,fparclength,pprop,pcross',title:['共振线宽与平均寿命','Resonance width and mean lifetime'],control:['内禀全宽 Γ（MeV）','Intrinsic FWHM Γ (MeV)'],range:[.2,5,.05,1.5],draw(v,g){
    const {t,teal,gold,muted,line,text,pink}=g,tau=.658212/v;
    key(g,48,teal,t('归一共振谱','Peak-normalized spectrum'));
    key(g,340,gold,t('存活概率','Survival probability'));
    const a=axes(g,-4,4,0,1,[-4,-2,0,2,4],[0,.5,1],'E − E₀ (MeV)',{l:42,r:275,u:55,b:228});
    const b=axes(g,0,4,0,1,[0,1,2,3,4],[0,.5,1],t('时间（10⁻²¹ s）','Time (10⁻²¹ s)'),{l:342,r:571,u:55,b:228});
    a.graph(x=>1/(1+sq(2*x/v)),teal);
    line(a.X(-v/2),a.Y(.5),a.X(v/2),a.Y(.5),pink,3.2);
    for(let s of [-1,1])a.mark(s*v/2,.5,pink);
    b.graph(x=>exp(-x/tau),gold);
    line(b.l,b.Y(exp(-1)),b.X(tau),b.Y(exp(-1)),pink,1.6,'4 3');
    line(b.X(tau),b.b,b.X(tau),b.Y(exp(-1)),pink,1.6,'4 3');
    b.mark(tau,exp(-1),pink);
    return ['粉色线段标出半高全宽。孤立窄共振满足 τ = ℏ/Γ = '+n(tau,3)+' × 10⁻²¹ s，恰为存活概率降至 1/e 的时刻。','Pink marks the full width at half maximum. An isolated narrow resonance has τ = ℏ/Γ = '+n(tau,3)+' × 10⁻²¹ s, the time at which survival falls to 1/e.'];
  }});
})();
