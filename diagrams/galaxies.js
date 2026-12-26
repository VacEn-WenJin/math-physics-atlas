(function () {
  'use strict';
  const {PI,sin,cos,acos,atan2,sqrt,hypot,exp,log,log10,min,max,abs}=Math;
  const G=4.30091e-6; // kpc (km/s)^2 per solar mass
  const rad=a=>a*PI/180;
  const n=(x,k=2)=>(abs(x)<.5*10**(-k)?0:x).toFixed(k);
  const pc=x=>n(100*x,1)+'%';
  const mix=(c,p,b='transparent')=>'color-mix(in srgb, '+c+' '+n(p,2)+'%, '+b+')';
  function seq(a,b,f,N=160){
    return Array.from({length:N+1},(_,i)=>f(a+(b-a)*i/N));
  }
  function oval(g,x,y,rx,ry,c,w=1.6,fill='none',dash=''){
    g.poly(seq(0,2*PI,a=>[x+rx*cos(a),y+ry*sin(a)],90),c,w,fill,dash);
  }
  function tag(g,x,c,s){
    g.line(x,20,x+15,20,c,3.5);
    g.text(x+23,25,s,g.ink,'start');
  }
  function chart(g,xmin,xmax,ymin,ymax,xs,ys,label,left=55,right=570,top=52,bottom=238){
    const {line,circle,text,poly,muted,ink,grid,bg}=g;
    const X=u=>left+(right-left)*(u-xmin)/(xmax-xmin);
    const Y=v=>bottom-(bottom-top)*(v-ymin)/(ymax-ymin);
    for(const x of xs){
      line(X(x),top,X(x),bottom,grid,1);
      text(X(x),bottom+21,String(x),muted);
    }
    for(const y of ys){
      line(left,Y(y),right,Y(y),y===0?muted:grid,1);
      text(left-10,Y(y)+5,String(y),muted,'end');
    }
    line(left,top,left,bottom,muted,1.2);
    line(left,bottom,right,bottom,muted,1.2);
    text((left+right)/2,bottom+49,label,ink,'middle',17);
    return {X,Y,left,right,top,bottom,
      curve(f,c,w=2.8,dash='',a=xmin,b=xmax){poly(seq(a,b,x=>[X(x),Y(f(x))],250),c,w,'none',dash)},
      dot(x,y,c){circle(X(x),Y(y),5.3,c,bg,1.5)},
      v(x,c){line(X(x),top,X(x),bottom,c,1.6,'4 5')}};
  }
  function gauge(g,x,y,w,p,label,value,c){
    const {text,ink,grid,rect}=g;
    text(x,y-9,label,ink,'start',16);text(x+w,y-9,value,c,'end',16);
    rect(x,y,w,10,grid,'none',4);
    if(p>0)rect(x,y,max(.7,min(1,p)*w),10,c,'none',4);
  }
  function star(g,x,y,c,r=3){
    g.circle(x,y,r*2.3,mix(c,15));g.circle(x,y,r,c);
  }
  addFig({id:'galaxy-volume',nodes:'r9,r5,fx1_1,fx9_2,r1,r3',title:['同一流量限下的可见体积','Survey volume at a fixed flux limit'],control:['相对光度 L / L₀','Relative luminosity L / L₀'],range:[.25,9,.25,4],draw(v,g){
    const {t,teal,gold,circle,muted,ink,line,text}=g;
    const d=sqrt(v),r=35*d;
    text(133,25,t('可探测区域的截面','Slice through the survey'),ink);
    circle(133,149,r,mix(teal,12),teal,2);
    for(let i=1;i<=174;i++){
      const a=2.39996323*i,rr=106*sqrt(i/174);
      circle(133+rr*cos(a),149+rr*sin(a),rr<=r?2.4:1.4,rr<=r?teal:g.grid);
    }
    oval(g,133,149,35,35,gold,2.2,'none','5 4');
    line(133,149,133+r,149,ink,2);star(g,133,149,ink,3);
    text(133,284,t('虚线为参考距离','Dashed reference radius'),gold);
    text(427,25,t('与参考样本的比值','Ratios to the reference'),ink);
    gauge(g,278,80,292,v/9,t('光度','Luminosity'),n(v)+'×',gold);
    gauge(g,278,147,292,d/3,t('最远距离','Maximum distance'),n(d)+'×',teal);
    gauge(g,278,214,292,d**3/27,t('可见体积','Visible volume'),n(d**3)+'×',g.blue);
    text(428,269,t('各条按自身最大值缩放','Bars use separate scales'),muted);
    return ['在均匀欧氏空间，距离上限随 √L 增长。可见体积增至参考值的 '+n(d**3)+' 倍，每个源的体积倒数权重乘 '+n(1/d**3,3)+'。','For a uniform Euclidean sample the distance limit scales as √L. Accessible volume is '+n(d**3)+' times the reference, so each inverse-volume weight is multiplied by '+n(1/d**3,3)+'.'];
  }});
  addFig({id:'galaxy-parallax',nodes:'fx9_1,fx10_1,r9,r11,r21',title:['从半年视差到切向速度','Parallax and transverse speed'],control:['距离 d（pc）','Distance d (pc)'],range:[25,400,5,100],draw(v,g){
    const {t,text,line,muted,ink,gold,teal,blue,grid}=g,p=1000/v,u=4.74047*.020*v;
    const h=70+119*(v-25)/375,cy=246-h;
    text(139,24,t('半年观测基线','Six-month baseline'),ink);
    oval(g,139,246,107,22,grid);
    line(139,246,139,cy,muted,1.2,'5 4');
    for(let s of [-1,1]){
      line(139+s*107,246,139,cy,s<0?teal:blue,1.7);
      star(g,139+s*107,246,s<0?teal:blue,4);
    }
    line(32,246,246,246,muted,1.6);star(g,139,246,gold,5);star(g,139,cy,ink,5);
    text(139,289,t('2 AU，角度示意','2 AU, angles exaggerated'),muted);
    text(440,24,t('视差（mas）','Parallax (mas)'),ink);
    const a=chart(g,25,400,0,42,[100,200,300,400],[0,10,20,30,40],'d (pc)',315,565,53,232);
    a.curve(x=>1000/x,teal);a.v(v,gold);a.dot(v,p,gold);
    text(551,88,'p = '+n(p,2)+' mas',gold,'end',17);
    return ['半年最大位置差为 2p = '+n(2*p)+' mas。若自行固定为 20 mas/年，横向速度为 '+n(u)+' km/s。这里假定视差精度足够高。','Maximum six-month shift: 2p = '+n(2*p)+' mas. At a proper motion of 20 mas/yr the transverse speed is '+n(u)+' km/s. The parallax is assumed precise.'];
  }});
  addFig({id:'galaxy-candle',nodes:'r21,fx21_3,r3,r4,r23',title:['标准烛光的零点与距离偏差','Standard-candle calibration and distance bias'],control:['绝对星等偏差 ΔM（mag）','Absolute magnitude bias ΔM (mag)'],range:[-1,1,.025,-.1],draw(v,g){
    const {t,text,gold,teal,muted,ink,pink,line,circle}=g;
    const f=x=>10**(-.2*x),d=f(v),c=d>1?gold:teal;
    text(300,26,t('推断距离 / 真实距离，视星等和消光固定','Inferred / true distance at fixed apparent magnitude and extinction'),ink);
    const a=chart(g,-1,1,.55,1.65,[-1,-.5,0,.5,1],[.6,.8,1,1.2,1.4,1.6],t('标定值减真实绝对星等（mag）','Calibrated minus true absolute magnitude (mag)'));
    line(a.left,a.Y(1),a.right,a.Y(1),muted,1.8,'6 5');
    a.curve(f,gold,3,'',-1,0);a.curve(f,teal,3,'',0,1);a.v(v,pink);a.dot(v,d,pink);
    text(550,83,t('低估距离','Underestimate'),teal,'end',16);
    text(75,220,t('高估距离','Overestimate'),gold,'start',16);
    return ['距离模数给出 d估 / d真 = 10^(−ΔM/5) = '+n(d,3)+'。真实距离 50 kpc 的源会被估成 '+n(50*d)+' kpc。','The distance modulus gives d(est)/d(true) = 10^(−ΔM/5) = '+n(d,3)+'. A source at 50 kpc would be placed at '+n(50*d)+' kpc.'];
  }});
  addFig({id:'galaxy-tangent',nodes:'r12,fx12_2,r30,r13,fx13_3',title:['从太阳出发寻找银河切点','The Milky Way tangent-point method'],control:['银经 ℓ（°）','Galactic longitude ℓ (°)'],range:[8,80,1,30],draw(v,g){
    const {t,text,ink,muted,grid,teal,gold,pink,circle,line,poly}=g;
    const d=rad(v),s=sin(d),c=cos(d),R=110,x=155,y=154,S=[x+R,y],T=[x+R*s*s,y-R*s*c];
    const u=[-c,-s],w=[s,-c];
    circle(x,y,R,'none',grid,1.5);
    circle(x,y,R*s,mix(teal,6),teal,1.8);
    line(x,y,...S,muted,1.5,'4 4');
    line(...S,S[0]-2*R*c*c,S[1]-2*R*c*s,gold,2.5);
    line(x,y,...T,pink,2.5);
    poly([[T[0]-9*u[0],T[1]-9*u[1]],[T[0]-9*(u[0]+w[0]),T[1]-9*(u[1]+w[1])],[T[0]-9*w[0],T[1]-9*w[1]]],ink,1.3);
    star(g,x,y,ink,4);star(g,...T,pink,4);star(g,...S,gold,5);
    text(x,25,t('银河系俯视图','Galactic plane'),ink);
    text(x,290,t('太阳银心距 8 kpc','Sun–center distance 8 kpc'),muted);
    tag(g,305,gold,t('太阳与观测视线','Sun and line of sight'));
    line(305,58,320,58,pink,3.5);text(328,63,t('切点与银心距','Tangent point and radius'),ink,'start');
    text(310,105,'Rₜ = 8 sin ℓ',muted,'start');
    text(310,137,n(8*s)+' kpc',pink,'start',23);
    text(310,181,'dₜ = 8 cos ℓ',muted,'start');
    text(310,213,n(8*c)+' kpc',gold,'start',23);
    text(310,263,'vₗₒₛ = '+n(220*(1-s),1)+' km/s',teal,'start',17);
    return ['切点处轨道速度沿视线。假定银面上各处圆速度均为 220 km/s，扣除太阳的投影后，终端速度为 '+n(220*(1-s),1)+' km/s。','The tangent-point velocity lies along the sightline. For a flat 220 km/s rotation curve, subtracting the Sun’s projected motion gives a terminal velocity of '+n(220*(1-s),1)+' km/s.'];
  }});
  addFig({id:'galaxy-shear',nodes:'r13,fx13_3,r18,fx18_1,r12',title:['奥尔特剪切与本轮振荡','Oort shear and epicyclic motion'],control:['局部转速斜率（km/s/kpc）','Local rotation slope (km/s/kpc)'],range:[-14,20,.5,-3],draw(v,g){
    const {t,text,teal,gold,ink,muted,line}=g,O=27.5,A=(O-v)/2,B=-(O+v)/2,K=sqrt(-4*B*O);
    tag(g,40,teal,t('视向速度','Radial velocity'));tag(g,300,gold,t('切向速度','Transverse velocity'));
    const f=l=>A*sin(2*rad(l)),h=l=>A*cos(2*rad(l))+B;
    const a=chart(g,0,360,-30,24,[0,90,180,270,360],[-30,-15,0,15],t('银经 ℓ（°），距离 1 kpc，速度单位 km/s','Longitude ℓ (°) at 1 kpc, velocities in km/s'),66,560);
    a.curve(f,teal);a.curve(h,gold);a.dot(45,A,teal);
    return ['取 R₀ = 8 kpc，v₀ = 220 km/s。A = '+n(A)+'，B = '+n(B)+' km/s/kpc。本轮频率 κ = '+n(K)+' km/s/kpc。仅保留局部一阶项。','For R₀ = 8 kpc and v₀ = 220 km/s, A = '+n(A)+' and B = '+n(B)+' km/s/kpc. The epicyclic frequency κ = '+n(K)+' km/s/kpc in this local linear model.'];
  }});
  addFig({id:'galaxy-winding',nodes:'r33,fx33_1,r18,fx18_1,r24,fx24_2,r12',title:['差异旋转怎样缠紧物质臂','Winding a material arm by differential rotation'],control:['演化时间（Myr）','Elapsed time (Myr)'],range:[0,450,5,135],draw(v,g){
    const {text,t,ink,muted,line,circle,poly,teal,gold,pink,grid}=g;
    const x=148,y=152,s=11.4,theta=r=>220*.001022712*v/r;
    const at=(r,d=0)=>[x+s*r*cos(theta(r)+d),y-s*r*sin(theta(r)+d)];
    for(let r of [3,5,7,10])circle(x,y,s*r,'none',grid,1.3);
    line(34,y,262,y,muted,1.5,'4 5');
    for(let j=0;j<2;j++){
      const color=j?gold:teal;
      poly(seq(3,10,r=>at(r,j*PI),410),color,2.8);
      for(let r=3;r<=10;r+=.5)circle(...at(r,j*PI),2.8,color);
    }
    star(g,x,y,ink,4);text(x,24,t('俯视圆轨道','Face-on circular orbits'),ink);
    text(x,293,t('虚线为初始直径','Dashed initial diameter'),muted);
    text(426,32,t('相位（圈）','Phase (turns)'),ink);
    const a=chart(g,3,10,0,5.5,[3,5,7,10],[0,1,2,3,4,5],'R (kpc)',336,567,58,237);
    a.curve(r=>theta(r)/(2*PI),pink);a.dot(3,theta(3)/(2*PI),pink);
    const turns=(theta(3)-theta(10))/(2*PI);
    return ['圆速度为 220 km/s。3 kpc 处比 10 kpc 处多绕了 '+n(turns)+' 圈。图中追踪同一批物质，真实旋臂的图样速度可与物质不同。','At a constant circular speed of 220 km/s, the 3 kpc ring gains '+n(turns)+' turns on the 10 kpc ring. A spiral pattern can move differently from these material tracers.'];
  }});
  addFig({id:'galaxy-inclination',nodes:'fx31_1,r31,r35,r12,r30,r37,r38',title:['倾角会把动力学质量压低多少','How inclination biases a dynamical mass'],control:['盘倾角 i（°）','Disk inclination i (°)'],range:[0,85,1,30],draw(v,g){
    const {t,teal,pink,gold,muted,ink,text,line,poly,circle}=g;
    const d=rad(v),s=sin(d),c=cos(d),vlos=200*s,M=200*200*10/G;
    const x=146,y=149,r=118;
    text(x,22,t('盘的视向速度场','Line-of-sight velocity'),ink);
    for(let i=0;i<90;i++){
      let a=i*2*PI/90,z=(i+1)*2*PI/90,p=s*cos((a+z)/2);
      let color=mix(p>=0?pink:teal,abs(p)*83,g.bg);
      poly([[x,y],[x+r*cos(a),y-r*c*sin(a)],[x+r*cos(z),y-r*c*sin(z)]],color,.75,color);
    }
    for(let k of [.33,.66,1])oval(g,x,y,r*k,r*k*c,g.muted,1.05);
    line(x-r,y,x+r,y,ink,1.3,'5 4');circle(x,y,3,ink);
    text(x,289,t('薄盘轴比 ','Axis ratio ')+n(c),muted);
    text(437,26,t('半径 10 kpc，圆速度 200 km/s','10 kpc radius, 200 km/s rotation'),ink,'middle',16);
    gauge(g,305,87,260,s,t('视向幅度','Projected speed'),n(vlos,1)+' km/s',gold);
    gauge(g,305,157,260,s*s,t('未校正质量占比','Mass fraction'),pc(s*s),pink);
    text(435,197,'vₗₒₛ = v(circ) sin i',ink,'middle',18);
    line(314,226,333,226,teal,4);text(344,231,t('靠近','Approaching'),muted,'start');
    line(314,259,333,259,pink,4);text(344,264,t('远离','Receding'),muted,'start');
    return ['用球对称公式 M = Rv²/G 比较。真实速度对应 '+n(M/1e10)+' × 10¹⁰ M☉，直接用主轴视向幅度只得到 '+n(M*s*s/1e10)+' × 10¹⁰ M☉。','Using the spherical estimate M = Rv²/G, the true speed implies '+n(M/1e10)+' × 10¹⁰ M☉. The uncorrected major-axis velocity gives '+n(M*s*s/1e10)+' × 10¹⁰ M☉.'];
  }});
  addFig({id:'galaxy-shell',nodes:'r15,fx15_2,fx15_3,r31,r40',title:['加一层外壳，圆速度和逃逸速度怎样变','Circular and escape speeds inside a shell'],control:['外壳质量 / 中心质量','Shell mass / central mass'],range:[0,5,.1,2],draw(v,g){
    const {t,teal,pink,ink,muted,grid,text,line,arrow,gold}=g,vc=sqrt(G*1e11/10),ve=vc*sqrt(2+v);
    const x=132,y=149;
    text(x,22,t('薄球壳的截面','Section through a shell'),ink);
    if(v>0)g.circle(x,y,102,'none',pink,1+v*1.7);
    else oval(g,x,y,102,102,grid,1.6,'4 5');
    oval(g,x,y,51,51,teal,1.8);
    star(g,x,y,gold,5);star(g,x+51,y,ink,3);
    arrow(x+51,y,x+51,y-51,teal,2.6);
    text(x,279,t('轨道 10 kpc，外壳 20 kpc','Orbit 10 kpc, shell 20 kpc'),muted);
    text(432,24,t('速度（km/s）','Speed (km/s)'),ink);
    const a=chart(g,0,5,0,600,[0,1,2,3,4,5],[0,200,400,600],t('质量比','Mass ratio'),315,570,54,230);
    a.curve(r=>vc*sqrt(2+r),pink);a.curve(()=>vc,teal);a.v(v,muted);a.dot(v,vc,teal);a.dot(v,ve,pink);
    return ['中心点质量为 10¹¹ M☉。壳内引力不变，圆速度保持 '+n(vc,1)+' km/s。外壳改变势能，逃逸速度为 '+n(ve,1)+' km/s。','For a central point mass of 10¹¹ M☉, the force inside is unchanged. Circular speed stays at '+n(vc,1)+' km/s. The shell changes the potential, giving escape speed '+n(ve,1)+' km/s.'];
  }});
  addFig({id:'galaxy-dispersion',nodes:'fx16_1,r16,r19,r38,r40,r10,fx38_3',title:['从谱线速度中扣除测量误差','Removing measurement error from a velocity dispersion'],control:['单星速度误差 σₑ（km/s）','Velocity error σₑ (km/s)'],range:[0,9.5,.25,6],draw(v,g){
    const {t,text,ink,muted,teal,gold,blue}=g;
    const obs=10,intr=sqrt(obs*obs-v*v),fraction=intr*intr/100,Me=4*.3*intr*intr/G;
    tag(g,36,gold,t('观测','Observed'));tag(g,185,teal,t('内禀','Intrinsic'));
    const a=chart(g,-30,30,0,.14,[-20,-10,0,10,20],[0,.05,.1],t('相对系统速度（km/s）','Velocity offset (km/s)'),55,341,51,232);
    const f=(x,s)=>exp(-.5*(x/s)**2)/(sqrt(2*PI)*s);
    a.curve(x=>f(x,intr),teal,3.4);a.curve(x=>f(x,obs),gold,2,'6 4');
    text(473,26,t('方差相减','Variance subtraction'),ink);
    text(468,69,'σ² = 10² − σₑ²',muted,'middle',18);
    text(468,107,n(intr)+' km/s',teal,'middle',23);
    gauge(g,376,158,192,fraction,t('质量比','Mass ratio'),pc(fraction),blue);
    text(471,206,'Rₑ = 300 pc',muted);
    text(471,242,n(Me/1e6,2)+' × 10⁶ M☉',ink,'middle',18);
    return ['独立同方差误差下，内禀弥散为 '+n(intr)+' km/s。按 M½ ≈ 4Rₑσ²/G 估算，未扣误差的质量是校正后的 '+n(1/fraction)+' 倍。','Independent errors of equal variance give an intrinsic dispersion of '+n(intr)+' km/s. With M½ ≈ 4Rₑσ²/G, ignoring errors inflates the mass by a factor of '+n(1/fraction)+'.'];
  }});
  addFig({id:'galaxy-tides',nodes:'r22,fx22_2,r23,r41',title:['同一颗卫星在不同轨道上的潮汐半径','Tidal radius of a satellite on different orbits'],control:['近圆轨道半径 D（kpc）','Circular orbit radius D (kpc)'],range:[20,120,2,60],draw(v,g){
    const {t,text,line,circle,grid,teal,gold,muted,pink,ink}=g;
    const rt=v*Math.cbrt(1e9/(3*1e12)),x=133,y=149,D=v*.85;
    text(137,24,t('轨道示意','Orbit geometry'),ink);
    oval(g,x,y,D,D,grid,2,'5 5');
    line(x,y,x+D,y,muted,1.6);
    star(g,x,y,gold,8);star(g,x+D,y,teal,4);
    text(x,286,'D = '+v+' kpc',muted);
    text(432,24,t('卫星放大图','Satellite close-up'),ink);
    const cx=434,cy=147,R=rt*12.3;
    circle(cx,cy,R,mix(teal,9),teal,2.3);
    for(let i=0;i<138;i++){
      let angle=i*2.39996323,r=110*(i+.5)/138;
      circle(cx+r*cos(angle),cy+r*sin(angle),2.25,r>R?pink:teal);
    }
    text(cx,287,'rₜ ≈ '+n(rt)+' kpc',teal,'middle',18);
    return ['宿主 10¹² M☉，卫星 10⁹ M☉。点质量近似给出 rₜ ≈ '+n(rt)+' kpc。粉色示踪点在估计的潮汐边界外，未必立即逃逸。','For a 10¹² M☉ point host and a 10⁹ M☉ satellite, rₜ ≈ '+n(rt)+' kpc. Pink tracers lie outside this estimated tidal boundary. Escape can take time.'];
  }});
  addFig({id:'galaxy-aperture',nodes:'r28,r29,r32,r37,r5,fx5_2,fx29_2,fx37_1',title:['测光孔径之外还剩多少星光','Starlight outside the photometric aperture'],control:['孔径半径 R / h','Aperture radius R / h'],range:[.25,6,.05,3],draw(v,g){
    const {t,text,ink,muted,blue,gold,teal,grid,circle,line}=g;
    const f=x=>1-(1+x)*exp(-x),frac=f(v),dm=-2.5*log10(frac);
    text(137,25,t('正面指数盘','Face-on exponential disk'),ink);
    for(let j=112;j>=1;j-=1)circle(136,151,j,mix(blue,93*exp(-j/18.5),g.bg));
    for(let k=1;k<190;k++){
      let theta=k*2.39996323,r=110*sqrt(k/190);
      circle(136+r*cos(theta),151+r*sin(theta),1.4,mix(blue,65*exp(-r/55)));
    }
    circle(136,151,18.5*v,'none',gold,2);
    oval(g,136,151,18.5*1.678,18.5*1.678,teal,1.7,'4 4');
    text(136,286,t('虚线为半光半径','Dashed half-light radius'),teal);
    text(430,25,t('已收集的光度比例','Enclosed light fraction'),ink);
    const a=chart(g,0,6,0,1,[0,1,2,3,4,5,6],[0,.5,1],'R / h',303,574,56,234);
    a.curve(f,blue);a.v(1.678,teal);a.v(v,gold);a.dot(v,frac,gold);
    return ['面亮度 I = I₀ exp(−R/h)。当前孔径收到 '+pc(frac)+' 的总光，漏光让星等偏暗 '+n(dm,3)+' 等。','For I = I₀ exp(−R/h), the aperture collects '+pc(frac)+' of the light. Missing flux makes the measured magnitude '+n(dm,3)+' mag too faint.'];
  }});
  addFig({id:'galaxy-toomre',nodes:'r34,fx34_3,r33,r14',title:['薄气体盘里哪些扰动会增长','Which perturbations grow in a thin gas disk?'],control:['气体面密度（M☉/pc²）','Gas surface density (M☉/pc²)'],range:[10,40,.5,30],draw(v,g){
    const {t,text,teal,pink,gold,ink,line,rect,muted}=g;
    const c=8,k=39,j=PI*G*v*1e6,Q=k*c/j,xm=1/Q;
    const f=x=>1-2*x/Q+x*x;
    tag(g,36,teal,t('振荡','Oscillation'));tag(g,194,pink,t('增长','Growth'));tag(g,356,gold,'Q = '+n(Q,3));
    const a=chart(g,0,3,-2.2,7.6,[0,.5,1,1.5,2,2.5,3],[-2,0,2,4,6],t('横轴 cₛ k / κ       纵轴 ω² / κ²','Horizontal cₛ k / κ    ·    Vertical ω² / κ²'),56,575);
    const dx=sqrt(max(0,xm*xm-1)),x1=xm-dx,x2=min(3,xm+dx);
    rect(a.left,a.Y(0),a.right-a.left,a.bottom-a.Y(0),mix(pink,8));
    a.curve(f,teal);
    if(Q<1)a.curve(f,pink,3.4,'',x1,x2);
    a.v(xm,gold);a.dot(xm,f(xm),gold);line(a.left,a.Y(0),a.right,a.Y(0),muted,1.3,'4 4');
    let lambda=2*c*c/(G*v*1e6);
    return ['取 cₛ = 8 km/s，κ = 39 km/s/kpc。ω² 最小处波长 '+n(lambda)+' kpc。'+(Q<1?'红段的 ω² 为负，扰动增长。':'所有波数均稳定或处在临界点。'),'For cₛ = 8 km/s and κ = 39 km/s/kpc, ω² is smallest at wavelength '+n(lambda)+' kpc. '+(Q<1?'Pink marks negative ω² and growing modes.':'All modes are stable or marginal.')];
  }});
  addFig({id:'galaxy-ram',nodes:'r26,r42,r43,fx43_2,r14,r32',title:['团内气流会剥去多大一圈气体','Ram-pressure stripping in a galaxy cluster'],control:['相对速度（km/s）','Relative speed (km/s)'],range:[100,2200,25,1050],draw(v,g){
    const {t,text,grid,teal,gold,ink,muted,pink,line,circle,arrow,poly}=g;
    const ram=1e-27*(v*1e5)**2,P=1.83e-10,h=2,edge=max(0,min(12,h*log(P/ram))),x=140,y=156;
    text(139,25,t('迎风盘面','Face-on disk'),ink);
    circle(x,y,100,mix(pink,15),pink,1.5);
    for(let i=0;i<170;i++){
      let a=i*2.39996323,r=98*((i+.2)/170)**.7;
      circle(x+r*cos(a),y+r*sin(a),1.45,gold);
    }
    circle(x,y,100*edge/12,mix(teal,37),teal,2.1);
    text(x,287,t('青色为保留气体','Teal = retained gas'),teal);
    text(436,25,t('压强（10⁻¹¹ dyn/cm²）','Pressure (10⁻¹¹ dyn/cm²)'),ink);
    const a=chart(g,0,12,0,20,[0,3,6,9,12],[0,5,10,15,20],t('盘半径（kpc）','Disk radius (kpc)'),313,574,56,232);
    a.curve(r=>P/1e-11*exp(-r/h),teal);
    line(a.left,a.Y(ram/1e-11),a.right,a.Y(ram/1e-11),pink,2.5,'5 4');
    a.v(edge,muted);
    if(edge>0&&edge<12)a.dot(edge,ram/1e-11,gold);
    return ['外气密度取 10⁻²⁷ g/cm³，粉色动压为 '+n(ram/1e-11,3)+' × 10⁻¹¹ dyn/cm²。示例回复压按 2 kpc 标长衰减，12 kpc 盘内可保留至 '+n(edge)+' kpc。','At ambient density 10⁻²⁷ g/cm³, ram pressure (pink) is '+n(ram/1e-11,3)+' × 10⁻¹¹ dyn/cm². The restoring pressure falls on a 2 kpc scale. Gas remains out to '+n(edge)+' kpc in the 12 kpc disk.'];
  }});
  addFig({id:'galaxy-yield',nodes:'r25,fx25_1,r39,r24',title:['封闭盒中的气体消耗与富集','Gas consumption and enrichment in a closed box'],control:['气体质量占比（%）','Gas mass fraction (%)'],range:[5,100,1,25],draw(v,g){
    const {teal,gold,pink,grid,muted,ink,t,text,rect}=g,f=v/100,yield0=.01,Z=q=>100*yield0*log(100/q);
    text(121,26,t('总质量守恒','Fixed total mass'),ink);
    for(let j=0;j<100;j++){
      const x=35+17*(j%10),y=54+17*(9-Math.floor(j/10));
      rect(x,y,13,13,j<v?teal:gold,'none',2);
    }
    text(120,252,t('气体 ','Gas ')+v+'%',teal);text(120,279,t('长期锁定 ','Locked up ')+(100-v)+'%',gold);
    text(420,26,t('气相金属质量分数（%）','Metal mass fraction in gas (%)'),ink);
    const a=chart(g,5,100,0,3.1,[20,40,60,80,100],[0,1,2,3],t('气体占比（%）','Gas fraction (%)'),275,568,52,232);
    a.curve(Z,pink);a.v(v,muted);a.dot(v,Z(v),teal);
    return ['产额 y = 0.01，初始金属丰度为零。Z = y ln(1/f) = '+n(Z(v)/100,5)+'。这是气体中的金属质量分数，未单独追踪元素比值。','For yield y = 0.01 and initially metal-free gas, Z = y ln(1/f) = '+n(Z(v)/100,5)+'. This is the metal mass fraction of the gas. Individual abundance ratios are not tracked.'];
  }});
  addFig({id:'galaxy-echo',nodes:'r35,r52,fx52_1,r53,fx53_3',title:['活动星系核的光回声与黑洞质量','Light echoes and black hole mass in active galaxies'],control:['源系响应延迟（天）','Rest-frame lag (days)'],range:[2,50,1,10],draw(v,g){
    const {t,text,gold,teal,muted,pink,ink,line,arrow}=g;
    const R=v*86400*299792.458/3.085678e16,M=R*3000**2/G,Edd=1.26e38*M;
    tag(g,34,gold,t('连续谱','Continuum'));tag(g,214,teal,t('宽发射线','Broad line'));tag(g,419,pink,'τ = '+v+' d');
    const a=chart(g,0,80,0,1.05,[0,20,40,60,80],[0,.5,1],t('源系时间（天），纵轴为相对流量','Rest-frame days, relative flux'),52,569,52,174);
    const signal=(x,w)=>.12+.82*exp(-.5*((x-16)/w)**2);
    a.curve(x=>signal(x,3.1),gold);a.curve(x=>signal(x-v,4.45)*.84,teal);
    const X=a.X(16),Y=a.X(16+v);
    line(X,a.Y(.94),X,a.Y(.4),muted,1.4,'4 4');line(Y,a.Y(.94),Y,a.Y(.4),muted,1.4,'4 4');
    arrow(X,a.Y(.5),Y,a.Y(.5),pink,2.6);
    text(300,260,'R = '+n(R*1000,4)+' pc   ·   M = '+n(M/1e6,2)+' × 10⁶ M☉',ink,'middle',18);
    text(300,288,'L(Edd) = '+n(Edd/1e45,2)+' × 10⁴⁵ erg/s',teal,'middle',17);
    return ['示意光变的两峰相隔 '+v+' 天。令 R = cτ，线宽 3000 km/s、几何因子为 1，则 M = RΔv²/G。这里固定线宽，比较不同源。','The model light curves peak '+v+' days apart. With R = cτ, a line width of 3000 km/s and geometry factor 1, M = RΔv²/G. The comparison holds line width fixed across sources.'];
  }});
  addFig({id:'galaxy-jet',nodes:'r54,r55,fx55_1,r52',title:['喷流亮斑为何看起来超光速','Why a jet knot can appear superluminal'],control:['喷流与视线的夹角（°）','Viewing angle (°)'],range:[1,90,1,25],draw(v,g){
    const {t,text,line,arrow,poly,teal,gold,pink,ink,muted,grid,circle}=g,b=.95,d=rad(v),f=x=>b*sin(rad(x))/(1-b*cos(rad(x)));
    const ox=37,oy=231,L=180,px=ox+L*b*cos(d),py=oy-L*b*sin(d),dt=1-b*cos(d);
    text(142,25,t('源系间隔 1 年','Source interval 1 yr'),ink);
    arrow(ox,oy,271,oy,muted,1.7);text(174,261,t('朝向观测者','Toward observer'),muted);
    arrow(ox,oy,px,py,teal,3);star(g,ox,oy,ink);star(g,px,py,teal);
    line(px,py,px,oy,pink,2.5,'4 4');line(px,py,264,py,gold,1.8,'5 5');
    text(143,291,'Δt = '+n(dt,3)+' yr',gold);
    text(442,25,t('视横向速度 / c','Apparent speed / c'),ink);
    const a=chart(g,0,90,0,3.4,[0,30,60,90],[0,1,2,3],t('视角（°）','Viewing angle (°)'),312,570,53,236);
    line(a.left,a.Y(1),a.right,a.Y(1),gold,1.8,'5 5');a.curve(f,teal);a.v(v,muted);a.dot(v,f(v),pink);
    return ['真实速度为 0.95c。投影距离 '+n(b*sin(d),3)+' 光年，光程差使信号相隔 '+n(dt,3)+' 年到达，视横向速度为 '+n(f(v),2)+'c。','True speed is 0.95c. A projected displacement of '+n(b*sin(d),3)+' light-years and an arrival interval of '+n(dt,3)+' years imply an apparent speed of '+n(f(v),2)+'c.'];
  }});
})();
