(() => {
  'use strict';
  const {PI:pi,sin,cos,sqrt,exp,log,abs,min,max,tanh}=Math;
  const fmt=(x,p=2)=>(abs(x)<.5*10**(-p)?0:x).toFixed(p);
  const curve=(g,n,fn,color,w=2.7,dash='')=>g.poly(Array.from({length:n+1},(_,i)=>fn(i/n)),color,w,'none',dash);
  function chart(g,box,xlim,ylim,xs,ys,xname,yname){
    const [l,t,r,b]=box,{line,text,grid,ink,muted}=g;
    const X=u=>l+(u-xlim[0])*(r-l)/(xlim[1]-xlim[0]);
    const Y=v=>b-(v-ylim[0])*(b-t)/(ylim[1]-ylim[0]);
    for(const q of ys){line(l,Y(q),r,Y(q),grid,1);text(l-9,Y(q)+5,String(q),muted,'end')}
    for(const q of xs){const a=Array.isArray(q)?q:[q,q];line(X(a[0]),t,X(a[0]),b,grid,1);text(X(a[0]),b+21,String(a[1]),muted)}
    line(l,t,l,b,muted,1.4);line(l,b,r,b,muted,1.4);
    text((l+r)/2,b+47,xname,ink);text((l+r)/2,t-16,yname,ink);
    const plot=(fn,c,w=2.8,dash='')=>curve(g,180,u=>{const x=xlim[0]+(xlim[1]-xlim[0])*u;return [X(x),Y(fn(x))]},c,w,dash);
    return {X,Y,plot,point(x,y,c){g.circle(X(x),Y(y),5.5,c,g.bg,1.7)}};
  }
  const wide=[60,49,568,247],left=[50,49,302,247],right=[363,49,565,247];
  function key(g,x,y,label,c,dashed=false){g.line(x,y,x+22,y,c,3,dashed?'5 4':'');g.text(x+30,y+5,label,g.ink,'start')}
  function caption(g,x,y,label,c){g.text(x,y,label,c||g.ink,'middle',17)}

  addFig({id:'solid-piston',nodes:'sfirst,sentropy,sadiab,smaxwell,fsfactor,fsjfree,fscp,ssound',title:['压缩同一团气体','Compressing the same gas'],control:['末体积 / 初体积','Final / initial volume'],range:[.35,1,.01,.6],draw(v,g){
    const {t,teal,gold,ink,muted,line,rect,arrow,circle}=g;
    const {X,Y,plot,point}=chart(g,[49,50,336,245],[.32,1.05],[0,7],[.4,.6,.8,1],[0,2,4,6],'V / V₀','p / p₀');
    plot(x=>1/x,teal);plot(x=>x**(-5/3),gold,2.8,'7 4');
    line(X(v),Y(0),X(v),Y(v**(-5/3)),muted,1.5,'3 3');point(v,1/v,teal);point(v,v**(-5/3),gold);
    key(g,380,51,t('等温','Isothermal'),teal);key(g,380,82,t('可逆绝热','Reversible adiabatic'),gold,true);
    const y=237-112*v;line(411,111,411,241,ink);line(411,241,547,241,ink);line(547,241,547,111,ink);
    rect(413,y-9,132,9,muted);line(479,y-9,479,106,muted,5);
    for(let i=0;i<20;i++)circle(424+26*(i%5)+3*sin(i*4),y+(Math.floor(i/5)+.6)*(237-y)/4,3.2,gold);
    caption(g,478,275,'T / T₀ = '+fmt(v**(-2/3)),gold);
    return ['单原子理想气体压缩至 '+fmt(v*100,0)+'% 体积，等温压强为初值的 '+fmt(1/v)+' 倍，可逆绝热为 '+fmt(v**(-5/3))+' 倍。活塞下方显示绝热温度比。','At '+fmt(v*100,0)+'% of the initial volume, the pressure ratios of a monatomic ideal gas are '+fmt(1/v)+' isothermally and '+fmt(v**(-5/3))+' adiabatically. The piston shows the adiabatic temperature ratio.']
  }});
  addFig({id:'solid-schottky',nodes:'scanon,spart,stwo,fsschott,fslse,smicro,fsstir,stemp',title:['两能级布居与热容峰','Two-level populations and heat capacity'],control:['逆温度 βε','Inverse temperature βε'],range:[0.1,8,.05,2.4],draw(y,g){
    const {t,teal,gold,ink,muted,line,rect,text}=g,P=1/(1+exp(y)),C=x=>x*x*exp(-x)/(1+exp(-x))**2;
    const p=chart(g,[52,49,333,246],[0,8],[0,.5],[0,2,4,6,8],[0,.2,.4],'βε','C / kB');
    p.plot(C,teal);line(p.X(y),p.Y(0),p.X(y),p.Y(C(y)),gold,1.6,'4 4');p.point(y,C(y),gold);
    caption(g,463,34,t('两个能级的概率','Level probabilities'));
    for(let [Y,level,x,c] of [[103,'ε',P,gold],[216,'0',1-P,teal]]){
      text(382,Y+5,level,muted,'end');rect(397,Y-10,158,20,g.grid,'none',3);rect(397,Y-10,158*x,20,c,'none',3);text(476,Y+36,fmt(x*100,1)+'%',c);
    }
    return ['激发布居为 '+fmt(100*P,1)+'%，单元热容为 '+fmt(C(y),3)+' kB。峰值出现在 βε ≈ 2.40，继续降温会冻结激发。','The excited population is '+fmt(100*P,1)+'% and the heat capacity per unit is '+fmt(C(y),3)+' kB. The peak is near βε = 2.40. Further cooling freezes out excitations.']
  }});
  addFig({id:'solid-mode',nodes:'sexch,sfock,sgrand,schem,sfd,fsdim,fsgrandvar,fsmodevar,sfield,fsnumber',title:['一个模式能装下多少粒子','Occupancy of a single mode'],control:['权重比 z = exp[β(μ − ε)]','Weight ratio z = exp[β(μ − ε)]'],range:[.05,.9,.01,.64],draw(z,g){
    const {t,teal,gold,rect,text,muted}=g;const p=chart(g,[53,66,563,245],[-.5,6.5],[0,1],[0,1,2,3,4,5,[6,'≥6']],[0,.5,1],t('粒子数 n','Particle number n'),'P(n)');
    key(g,77,21,t('费米','Fermi'),teal);key(g,379,21,t('玻色','Bose'),gold);
    for(let n=0;n<=6;n++){
      let f=n<2?z**n/(1+z):0,b=n===6?z**6:(1-z)*z**n;
      if(f)rect(p.X(n)-18,p.Y(f),16,p.Y(0)-p.Y(f),teal);rect(p.X(n)+2,p.Y(b),16,p.Y(0)-p.Y(b),gold);
    }
    const f=z/(1+z),b=z/(1-z);
    return ['相同能量与化学势下，费米模式平均占据 '+fmt(f)+'，玻色模式 '+fmt(b)+'。最右栏合并所有至少六粒子的情况，概率为 '+fmt(100*z**6,1)+'%。','At the same energy and chemical potential, the mean occupations are '+fmt(f)+' for fermions and '+fmt(b)+' for bosons. The last bin collects six or more particles, with probability '+fmt(100*z**6,1)+'%.']
  }});
  addFig({id:'solid-bec',nodes:'sbec,sgauss,strap,fsbecdim,fstrapcount',title:['容器形状改变凝聚曲线','Condensation in a box and a trap'],control:['约化温度 T / Tc','Reduced temperature T / Tc'],range:[0,1.3,.01,.6],draw(v,g){
    const {t,teal,gold,muted,ink,rect,line,text}=g;
    let p=chart(g,[52,48,346,244],[0,1.3],[0,1],[0,.5,1],[0,.5,1],'T / Tc','N₀ / N');
    line(p.X(v),p.Y(0),p.X(v),p.Y(1),muted,1,'4 4');
    let vals=[];
    for(const [pow,c,label,x] of [[1.5,teal,t('盒子','Box'),419],[3,gold,t('谐振阱','Trap'),525]]){
      const fn=a=>max(0,1-a**pow);p.plot(fn,c,2.8,pow===3?'6 4':'');p.point(v,fn(v),c);vals.push(fmt(fn(v)*100,1)+'%');
      text(x,69,label,c);rect(x-26,91,52,139,g.grid,'none',3);
      if(fn(v)>0)rect(x-26,230-fn(v)*139,52,fn(v)*139,c);
      text(x,260,vals[vals.length-1],ink);
    }
    return ['三维理想气体在各自临界温度的相同比例下，盒中凝聚分数为 '+vals[0]+'，谐振阱中为 '+vals[1]+'。两者的低能态密度不同。','At the same fraction of their respective critical temperatures, the condensed fractions are '+vals[0]+' in a 3D box and '+vals[1]+' in a 3D harmonic trap. The low-energy densities of states differ.']
  }});
  addFig({id:'solid-landau',nodes:'sising,smf,slandau,sfree,sresp,scorr,fscurie,fskink,fsfourth,sgl',title:['自发磁化与自由能极小值','Spontaneous magnetization and free-energy minima'],control:['约化温度 T / Tc','Reduced temperature T / Tc'],range:[.5,1.5,.01,.8],draw(v,g){
    const {t,teal,gold,muted,pink,line}=g;const a=v-1,fn=m=>a*m*m/2+m**4/4,m=sqrt(max(0,-a));
    const p=chart(g,[56,51,328,245],[-1,1],[-.1,.52],[-1,0,1],[-.1,0,.2,.4],'m',t('自由能差','Free energy difference'));
    const b=chart(g,[384,51,561,245],[.5,1.5],[-.8,.8],[.5,1,1.5],[-.7,0,.7],'T / Tc',t('稳定分支','Stable branches'));
    line(p.X(-1),p.Y(0),p.X(1),p.Y(0),muted,1);p.plot(fn,teal);line(b.X(v),b.Y(-.8),b.X(v),b.Y(.8),muted,1.5,'4 3');
    for(let sign of [-1,1]){b.plot(x=>sign*sqrt(max(0,1-x)),teal);p.point(sign*m,fn(m),gold);b.point(v,sign*m,gold)}
    if(a<0)g.circle(p.X(0),p.Y(0),4,g.bg,pink,2);
    return ['零外场，取四次系数为 1。'+(a<0?'两个等深极小值在 m = ±'+fmt(m,3)+'，原点不稳定。':a===0?'两支刚好汇合，原点处二次曲率为零。':'自由能只在 m = 0 处最小。'),'Zero field, unit quartic coefficient. '+(a<0?'Two equal minima at m = ±'+fmt(m,3)+' surround an unstable origin.':a===0?'The two branches meet and the curvature at the origin vanishes.':'The only minimum is at m = 0.')]
  }});
  addFig({id:'solid-diffusion',nodes:'swalk,sdiff,sflux,slang,fsmsd,fsgk,fsshear,dvisc,dboundary',title:['粒子云展宽与均方位移','Spreading and mean squared displacement'],control:['扩散时间 t（秒）','Diffusion time t (s)'],range:[.25,5,.05,1.5],draw(v,g){
    const {t,teal,gold,muted,line,text}=g,D=.5,s=sqrt(2*D*v),f=x=>exp(-x*x/(2*s*s))/(s*sqrt(2*pi));
    const p=chart(g,[54,51,345,246],[-6,6],[0,.85],[-6,-3,0,3,6],[0,.4,.8],'x (μm)','P(x) (μm⁻¹)');
    p.plot(f,teal);for(let x of [-s,s]){line(p.X(x),246,p.X(x),p.Y(f(x)),gold,1.5,'4 3');p.point(x,f(x),gold)}
    const q=chart(g,[398,51,565,246],[0,5],[0,5],[0,2.5,5],[0,2,4],'t (s)',t('均方位移 (μm²)','MSD (μm²)'));
    q.plot(x=>2*D*x,teal);q.point(v,s*s,gold);
    return ['一维长时扩散取 D = 0.50 μm²/s。金色点在均值两侧各一个标准差，σ = '+fmt(s)+' μm，均方位移为 '+fmt(v)+' μm²。','For 1D diffusion with D = 0.50 μm²/s, the gold points lie one standard deviation from the mean. The width σ is '+fmt(s)+' μm and the MSD is '+fmt(v)+' μm².']
  }});
  addFig({id:'solid-pipe',nodes:'sfluid,fsre,fspoise,dvisc,dstress,dmotion,dtransport',title:['圆管半径与流量的四次方律','Pipe radius and the fourth-power law'],control:['圆管半径 R（毫米）','Pipe radius R (mm)'],range:[.25,1,.025,.65],draw(r,g){
    const {t,teal,gold,muted,ink,line,arrow,text}=g;
    const w=r*100,Q=pi*80*(r*1e-3)**4/(8*.001*.2)*1e9,U=.1*r*r;
    caption(g,158,30,t('轴向速度剖面','Axial velocity profile'));for(let dir of [-1,1])line(22,151+dir*w,302,151+dir*w,muted,3);
    curve(g,70,u=>[43+236*r*r*(1-(2*u-1)**2),151+w*(2*u-1)],gold);
    const N=max(1,Math.floor(w/17));for(let i=-N+1;i<N;i++)arrow(43,151+i*w/N,43+236*r*r*(1-(i/N)**2),151+i*w/N,teal,1.7);
    text(160,285,'u max = '+fmt(U*100,2)+' cm/s',gold);
    const p=chart(g,[365,51,564,245],[0,1],[0,160],[0,.5,1],[0,80,160],'R (mm)','Q (μL/s)');
    p.plot(x=>50*pi*x**4,teal);p.point(r,Q,gold);
    return ['压降 80 Pa、管长 0.20 m、黏度 1 mPa·s。中心流速为平均流速的两倍，此时体积流量为 '+fmt(Q)+' μL/s。','For an 80 Pa drop over 0.20 m and a viscosity of 1 mPa·s, the centerline speed is twice the mean. The volume flow rate is '+fmt(Q)+' μL/s.']
  }});
  addFig({id:'solid-diffraction',nodes:'slattice,srecip,sbragg,sbz,fsrecip,fsbcc',title:['体心格子的衍射消光','Extinctions in a body-centered lattice'],control:['固定 k = 1、l = 0，改变 h','Vary h with k = 1 and l = 0'],range:[0,6,1,2],draw(h,g){
    const {t,ink,muted,teal,gold,pink,text,circle,arrow,line,rect}=g,s=(h+1)%2?-1:1;
    caption(g,147,33,t('角点与体心','Corner and body center'));
    const vertices=[];for(let i=0;i<8;i++)vertices.push([47+121*(i&1)+65*((i>>2)&1),122+113*((i>>1)&1)-47*((i>>2)&1)]);
    for(let i=0;i<8;i++)for(let bit of [1,2,4])if(!(i&bit))line(...vertices[i],...vertices[i+bit],muted,1.6);
    for(let [x,y] of vertices)circle(x,y,6,teal);circle(140,155,10,gold);text(140,282,'('+h+' 1 0)',ink,'middle',19);
    caption(g,438,33,t('两个散射振幅','Scattering amplitudes'));
    arrow(420,75,510,75,teal,4);arrow(420,112,420+90*s,112,gold,4);line(420,54,420,125,muted,1);
    text(440,150,'Δφ = '+(h+1)+'π',ink);
    for(let j=0;j<=6;j++){let x=320+39*j,y=j%2?183:243;
      if(j===h)rect(x-16,171,32,103,g.bg,gold,5);
      line(x,242,x,y,j===h?gold:teal,10);circle(x,y,4,j%2?teal:pink);text(x,265,String(j),muted)}
    text(439,296,t('各 h 值的相对强度','Relative intensity vs h'),ink);
    return ['相同散射因子下，振幅相加为 '+(s===1?'2f，强度为 4|f|²。':'0，奇数指标和导致消光。'),'With identical scattering factors, the net amplitude is '+(s===1?'2f and the intensity is 4|f|².':'zero. An odd index sum produces extinction.')]
  }});
  addFig({id:'solid-phonon',nodes:'sphonon,sbranch,sdebye,sumklapp,fsoptic,fsdebyecut,ssound,srecip',title:['双原子链的两条振动支','Two branches of a diatomic chain'],control:['质量比 M / m','Mass ratio M / m'],range:[1,6,.1,2],draw(v,g){
    const {t,teal,gold,ink,muted,line,circle,arrow,text}=g;
    const a=1+1/v,w=(q,k)=>sqrt(max(0,a+k*sqrt(max(0,a*a-4*sin(q*pi/2)**2/v))));
    const p=chart(g,[51,48,322,247],[0,1],[0,2.1],[0,[.5,'π/2'],[1,'π']],[0,1,2],'ka','ω / √(K/m)');
    p.plot(x=>w(x,-1),teal);p.plot(x=>w(x,1),gold);p.point(1,w(1,1),gold);p.point(1,w(1,-1),teal);
    for(let [y,s,c] of [[112,1,gold],[239,-1,teal]]){
      text(456,y-57,s===1?t('光学支','Optical'):t('声学支','Acoustic'),c);
      line(364,y,548,y,muted);
      for(let i=0;i<4;i++){let x=369+57*i,big=i%2===1;circle(x,y,big?8*sqrt(v):8,big?g.blue:g.violet);let d=s>0&&big?-31/v:31;
        arrow(x-d/2,y-30,x+d/2,y-30,c,2.3)}
    }
    text(454,288,t('长波端位移方向','Long-wave displacements'),muted);
    const gap=w(1,1)-w(1,-1);
    return ['右图比较长波端的同向与反向运动。区界两支的无量纲频率差为 '+fmt(gap,3)+'。质量相等时区界闭隙。','The diagrams compare in-phase and out-of-phase motion at long wavelengths. The zone-edge gap is '+fmt(gap,3)+' in the plotted units and closes for equal masses.']
  }});
  addFig({id:'solid-band',nodes:'sband,smass,sdos,sfermi,sferheat,sboltz,fsfermidir,fsbandnum,fsbloch,fsvanhove',title:['费米点、群速度与态密度','Fermi points, group velocity and density of states'],control:['每格电子数 n','Electrons per site n'],range:[.05,1.95,.05,1],draw(v,g){
    const {t,teal,blue,gold,muted,text,line}=g,k=v/2,E=x=>-2*cos(pi*x),ef=E(k);
    const p=chart(g,[50,49,319,245],[-1,1],[-2.2,2.2],[[-1,'−π'],0,[1,'π']],[-2,0,2],'ka','E / t');
    p.plot(E,blue);
    curve(g,140,u=>{let x=(2*u-1)*k;return [p.X(x),p.Y(E(x))]},teal,5.6);
    const q=chart(g,[389,49,565,245],[0,1.2],[-2.2,2.2],[0,.5,1],[-2,0,2],'t D(E)',t('每自旋态密度','DOS per spin'));
    curve(g,150,u=>{let e=-1.98+3.96*u;return [q.X(1/(pi*sqrt(4-e*e))),q.Y(e)]},blue);
    line(51,p.Y(ef),320,p.Y(ef),gold,1.6,'4 4');line(389,q.Y(ef),565,q.Y(ef),gold,1.6,'4 4');
    for(let x of [-k,k])p.point(x,ef,gold);const dos=1/(pi*sqrt(4-ef**2));
    if(dos<=1.2)q.point(dos,ef,gold);else g.arrow(535,q.Y(ef),565,q.Y(ef),gold);
    return ['零温、双自旋。绿色为已占据波数，费米点 kFa = ±'+fmt(k,3)+'π。EF/t = '+fmt(ef)+'，每自旋 tD(EF) = '+fmt(dos,3)+'。带边的群速度趋于零。','At zero temperature with two spins, teal marks occupied states. kFa = ±'+fmt(k,3)+'π, EF/t = '+fmt(ef)+', and tD(EF) = '+fmt(dos,3)+' per spin. Group velocity vanishes at the band edges.']
  }});
  addFig({id:'solid-ssh',nodes:'sssh,sberry,fssshlen,fsberryloop,slattice',title:['绕数与端点上的电子','Winding and edge localization'],control:['胞内 / 胞间跃迁 v/w','Intracell / intercell hopping v/w'],range:[.1,1.9,.025,.55],draw(v,g){
    const {t,teal,ink,gold,muted,pink,circle,rect,line,text}=g;
    caption(g,138,37,t('复平面中的 q/w','q/w in the complex plane'));
    const x=83,y=148,r=61,cx=x+r*v;
    line(18,y,278,y,muted,1.4);line(x,60,x,236,muted,1.4);
    circle(cx,y,r,'none',teal,2.8);circle(x,y,5,gold);circle(cx,y,3,teal);g.arrow(cx+12,y-r,cx-12,y-r,teal);
    text(139,269,v===1?t('闭隙','Gap closes'):'ν = '+(v<1?1:0),gold,'middle',18);
    caption(g,437,37,t('左端零模概率','Left-edge zero mode'));
    for(let i=0;i<9;i++){
      let u=310+31*i,b=v<1?(1-v*v)*v**(2*i):0;
      if(b>0)rect(u-10,204-136*b,20,136*b,teal,'none',2);
      if(i<8)line(u+12,234,u+31,234,g.blue,3);
      line(u,234,u+12,234,gold,3*v);circle(u,234,4,teal);circle(u+12,234,4,gold)
    }
    line(295,204,578,204,muted,1.4);
    if(v>=1)text(437,142,t('无可归一的左端零模','No normalizable edge mode'),muted);
    text(437,269,t('前九个原胞','First nine cells'),muted);
    return [v<1?'绕原点一圈。半无限链第一格占 '+fmt(100*(1-v*v),1)+'%，前九格占 '+fmt(100*(1-v**18),1)+'%。':'给定的左端切法下，振幅不再衰减，半无限链没有可归一的左端零模。',v<1?'The loop winds once. The first cell contains '+fmt(100*(1-v*v),1)+'% of the probability and the first nine contain '+fmt(100*(1-v**18),1)+'%.':'For this termination the amplitudes no longer decay, so no normalizable left-edge zero mode exists on the semi-infinite chain.']
  }});
  addFig({id:'solid-chern',nodes:'sberry,schern,fsberryloop,fschernmesh,stopoin',title:['两带模型中的贝里曲率与陈数','Berry curvature and Chern number in a two-band model'],control:['质量参数 m','Mass parameter m'],range:[-3,3,.1,-1],draw(v,g){
    const {t,grid,teal,muted,ink,pink,gold,text,line,rect}=g;
    const gap=2*min(abs(v-2),abs(v),abs(v+2)),N=30;
    text(154,27,t('下能带曲率','Lower-band curvature'),ink);
    let sum=0;
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){
      const a=cos(2*pi*(i+.5)/N-pi),b=cos(2*pi*(j+.5)/N-pi);
      const d=2-a*a-b*b+(v+a+b)**2,F=(a+b+v*a*b)/(2*d**1.5);sum+=F*2*pi/(N*N);
      const x=50+i*7,y=45+j*7;rect(x,y,7.1,7.1,grid);let s=6.9*sqrt(min(1,abs(F)*1.8));if(s>.1)rect(x+(7-s)/2,y+(7-s)/2,s,s,F>0?teal:pink)
    }
    text(155,282,'kₓ: −π … π',muted);text(27,52,'π',muted);text(27,253,'−π',muted);text(26,153,'kᵧ',muted);
    key(g,297,57,t('正曲率','Positive'),teal);key(g,443,57,t('负曲率','Negative'),pink);
    caption(g,431,114,'d = (sin kₓ, sin kᵧ,',ink);caption(g,431,140,'m + cos kₓ + cos kᵧ)',ink);
    const C=abs(v)>2?0:(v<0?1:-1);
    text(431,201,gap<1e-8?t('带隙闭合','Gap closed'):'C = '+C,gold,'middle',25);
    text(431,246,t('最小带隙','Minimum gap')+' = '+fmt(gap),ink);
    return [gap<1e-8?'上下带相接，不能给单独的下能带指定陈数。':'取 H = d·σ、联络 i⟨u|∇u⟩。30 × 30 网格估算 C ≈ '+fmt(sum,3)+'。靠近闭隙处曲率尖锐，应加密网格并与右侧解析值比较。',gap<1e-8?'The bands touch, so the lower band alone has no well-defined Chern number.':'For H = d·σ and connection i⟨u|∇u⟩, the 30 × 30 grid gives C ≈ '+fmt(sum,3)+'. Refine the mesh near a gap closing and compare with the exact value on the right.']
  }});
  addFig({id:'solid-dimer',nodes:'shubbard,smott,ssuperex,sheis,fsdimer,fsdouble,fsperm,sham,sslater',title:['两格电子的虚跃迁与交换','Virtual hopping and exchange on two sites'],control:['局域排斥 U/t','On-site repulsion U/t'],range:[0,16,.25,4],draw(v,g){
    const {t,teal,ink,muted,gold,pink,circle,arrow,rect,text}=g;
    const J=x=>8/(sqrt(x*x+16)+x),D=(1-v/sqrt(v*v+16))/2,p=chart(g,[52,51,319,245],[0,16],[0,2.1],[0,4,8,12,16],[0,1,2],'U / t',t('单三重能隙 J/t','Singlet–triplet gap J/t'));
    p.plot(J,teal);curve(g,90,u=>[p.X(2+14*u),p.Y(4/(2+14*u))],gold,2,'5 3');p.point(v,J(v),teal);
    for(let [y,dual,c] of [[85,false,teal],[202,true,gold]]){
      for(let x of [405,519])circle(x,y,30,g.bg,muted,1.5);
      arrow(dual?395:405,y+15,dual?395:405,y-15,teal,3);
      arrow(dual?415:519,y-15,dual?415:519,y+15,pink,3);
      rect(367,y+39,190,7,g.grid);rect(367,y+39,190*(dual?D:1-D),7,c);
      text(462,y-38,(dual?t('双占','Double'):t('分居','Separate'))+' '+fmt(100*(dual?D:1-D),1)+'%',c)
    }
    return ['绿色实线给 J/t = '+fmt(J(v),3)+'。金色虚线是强排斥近似 4t/U。右侧图示单态中两种占据类型的总概率，任选一种排列作代表。','Teal gives J/t = '+fmt(J(v),3)+'. Gold dashes show the strong-repulsion estimate 4t/U. Each sketch represents one arrangement of an occupancy class. The bars give total singlet probabilities.']
  }});
  addFig({id:'solid-pairing',nodes:'sbcs,scoop,fscoherence,fsgap,sfermi,sfock,sgl',title:['超导能隙与粒子占据','Superconducting gap and occupation'],control:['Δ / E₀','Δ / E₀'],range:[0,1.5,.025,.55],draw(v,g){
    const {t,muted,teal,gold,blue,ink,line}=g;
    const p=chart(g,[45,50,292,244],[-3,3],[-3.5,3.5],[-3,0,3],[-3,0,3],'ξ / E₀',t('两支能量 E / E₀','Energy branches E / E₀'));
    const q=chart(g,[370,50,564,244],[-3,3],[0,1],[-3,0,3],[0,.5,1],'ξ / E₀',t('零温占据','Occupation at T = 0'));
    const f=x=>Math.hypot(x,v);
    for(let s of [-1,1]){p.plot(x=>s*x,muted,1.3,'4 4');p.plot(x=>s*f(x),s<0?blue:teal)}
    line(p.X(0),p.Y(-v),p.X(0),p.Y(v),gold,3);p.point(0,v,gold);p.point(0,-v,gold);
    if(v===0)g.poly([[q.X(-3),q.Y(1)],[q.X(0),q.Y(1)],[q.X(0),q.Y(0)],[q.X(3),q.Y(0)]],teal,3);
    else q.plot(x=>.5*(1-x/f(x)),teal);
    const n=.5*(1-1/f(1));q.point(1,n,gold);
    return ['右侧金点在 ξ = E₀，占据概率为 '+fmt(100*n,2)+'%。左侧两支在费米面相距 '+fmt(2*v)+' E₀，单准粒子最小激发能是其一半。','At ξ = E₀ the gold point shows '+fmt(100*n,2)+'% occupation. At the Fermi surface the two branches are '+fmt(2*v)+' E₀ apart. The minimum quasiparticle energy is half that separation.']
  }});
  addFig({id:'solid-penetration',nodes:'smeiss,sgl,fsglk,sfluxq',title:['磁场渗入超导体多深','How far a magnetic field penetrates'],control:['穿透深度 λ（纳米）','Penetration depth λ (nm)'],range:[20,150,2,70],draw(v,g){
    const {t,muted,teal,gold,blue,line,rect,text,arrow,ink}=g;
    const p=chart(g,[50,54,352,244],[0,300],[0,1],[0,100,200,300],[0,.5,1],'x (nm)','B(x) / B₀');
    p.plot(x=>exp(-x/v),teal);line(p.X(v),p.Y(0),p.X(v),p.Y(exp(-1)),gold,1.5,'5 3');p.point(v,exp(-1),gold);
    caption(g,474,38,t('表面与内部','Surface and bulk'));
    rect(429,64,146,179,g.grid);line(429,64,429,243,gold,2);
    for(let x=393;x<=565;x+=18){let b=exp(-max(0,(x-429)*2)/v);if(b>.045)arrow(x,153+70*b,x,153-70*b,x<429?blue:teal,2)}
    text(402,269,t('外部','Out'),muted);text(506,269,t('超导体','Bulk'),teal);
    return ['迈斯纳态半空间，磁场平行于表面。在深度 '+v+' nm 处只剩 36.8%；到 100 nm 时剩 '+fmt(100*exp(-100/v),1)+'%。','In the Meissner half-space the field runs parallel to the surface. At '+v+' nm it falls to 36.8% of its surface value. At 100 nm it is '+fmt(100*exp(-100/v),1)+'%.']
  }});
  addFig({id:'solid-squid',nodes:'sjose,sfluxq,fsjvolt,fssquid,sberry',title:['双结环与磁通干涉','Flux interference in a two-junction ring'],control:['外磁通 Φ / Φ₀','External flux Φ / Φ₀'],range:[0,2,.01,.36],draw(v,g){
    const {t,teal,muted,gold,blue,ink,pink,text,circle,line,arrow}=g;
    const amp=x=>sqrt(25+24*cos(2*pi*x)),a=2*pi*v;
    caption(g,140,37,t('两结相量相加','Adding two phasors'));
    const x=94,y=157,u=x+88,X=u+66*cos(a),Y=y-66*sin(a);
    circle(u,y,66,'none',g.grid,1.5);line(23,y,262,y,g.grid,1);
    arrow(x,y,u,y,teal,3.5);arrow(u,y,X,Y,blue,3.5);arrow(x,y,X,Y,gold,2);circle(x,y,3,ink);circle(X,Y,5,gold);
    key(g,38,263,'4 μA',teal);key(g,149,263,'3 μA',blue);
    const p=chart(g,[317,48,567,245],[0,2],[0,7.5],[0,.5,1,1.5,2],[0,1,4,7],'Φ / Φ₀',t('临界电流 (μA)','Critical current (μA)'));
    p.plot(amp,gold);p.point(v,amp(v),gold);
    return ['两结相差 '+fmt(360*v,1)+'°，总临界电流 '+fmt(amp(v),2)+' μA。忽略自感，半磁通量子处残余的 1 μA 来自两支路不对称。','The relative phase is '+fmt(360*v,1)+'° and the critical current is '+fmt(amp(v),2)+' μA. With negligible inductance, the 1 μA minimum at half a flux quantum comes from junction asymmetry.']
  }});
  addFig({id:'solid-drude',nodes:'sdrude,fsac,fsrho,sboltz,smfp,sheat',title:['交流电导的实部与虚部','Real and imaginary AC conductivity'],control:['角频率 × 弛豫时间 ωτ','Frequency parameter ωτ'],range:[0,5,.05,1],draw(v,g){
    const {t,teal,gold,blue,line,text,arrow,muted}=g;
    const R=x=>1/(1+x*x),I=x=>x*R(x),p=chart(g,[50,61,319,246],[0,5],[0,1],[0,1,2,3,4,5],[0,.5,1],'ωτ','σ / σ₀');
    p.plot(R,teal);p.plot(I,blue,2.6,'6 3');line(p.X(v),p.Y(0),p.X(v),p.Y(1),muted,1,'4 3');p.point(v,R(v),teal);p.point(v,I(v),blue);
    caption(g,466,44,t('复平面轨迹','Complex plane'));
    const x=366,y=209,k=191;
    line(x-8,y,x+k+9,y,muted,1.5);line(x,y+8,x,82,muted,1.5);text(363,74,'Im',blue);
    curve(g,100,u=>[x+k*(1+cos(pi*u))/2,y-k*sin(pi*u)/2],g.grid,3);
    const a=x+k*R(v),b=y-k*I(v);arrow(x,y,a,b,gold,2.7);g.circle(a,b,5,gold);text(560,230,'Re',teal);
    key(g,338,266,t('实部','Real'),teal);key(g,442,266,t('虚部','Imaginary'),blue,true);
    return ['采用 exp(−iωt) 约定，σ/σ₀ = '+fmt(R(v),3)+' + '+fmt(I(v),3)+'i。固定电场振幅时，平均吸收功率与实部成正比。','With exp(−iωt), σ/σ₀ = '+fmt(R(v),3)+' + '+fmt(I(v),3)+'i. At fixed electric field amplitude the absorbed power is proportional to the real part.']
  }});
  addFig({id:'solid-pn',nodes:'ssemi,spn,fsdeplet,schem,sflux',title:['反偏怎样拉宽耗尽层','Reverse bias widens a depletion region'],control:['反偏电压 Vᵣ（伏）','Reverse bias (V)'],range:[0,3,.05,.8],draw(v,g){
    const {t,teal,blue,gold,pink,text,line,rect,ink,muted,arrow}=g;
    const w=sqrt(1+v/.8),x0=309,d=78*w,a=x0-d,b=x0+d;
    text(146,30,t('p 区','p side'),pink);text(470,30,t('n 区','n side'),blue);
    rect(50,47,a-50,87,g.grid);rect(b,47,567-b,87,g.grid);rect(a,47,2*d,87,g.bg,muted,3);line(x0,47,x0,134,muted,1,'3 3');
    for(let x=0;x<Math.floor(d/22);x++)for(let y of [78,111]){
      text(x0-13-22*x,y,'−',pink,'middle',22);text(x0+13+22*x,y,'+',blue,'middle',22)}
    for(let x of [a,b])line(x,135,x,258,muted,1.2,'3 4');
    arrow(x0,154,a,154,gold);arrow(x0,154,b,154,gold);
    line(48,260,568,260,muted,1);
    g.poly([[48,260],[a,260],[309,260-39*w],[b,260],[568,260]],teal,3);
    text(309,288,t('电场大小 · 三角形面积为总势降','Field magnitude · area equals total voltage drop'),teal);
    return ['对称突变结，内建电势 0.80 V。总势降 '+fmt(.8+v)+' V；宽度为零偏的 '+fmt(w)+' 倍，单位面积电容为 '+fmt(100/w,1)+'%。','Symmetric abrupt junction, built-in potential 0.80 V. Total drop '+fmt(.8+v)+' V. Width is '+fmt(w)+' times its zero-bias value and capacitance per area is '+fmt(100/w,1)+'% of its zero-bias value.']
  }});
  addFig({id:'solid-hall',nodes:'shall,slandaulev,fsmaglen,fsfilling,schern,sfqh',title:['磁场、朗道能级和填充因子','Magnetic field, Landau levels and filling'],control:['磁感应强度 B（特斯拉）','Magnetic field B (T)'],range:[2,8,.05,4],draw(v,g){
    const {t,teal,gold,muted,blue,ink,text,rect,line}=g;
    const nu=8/v;
    caption(g,149,34,t('轨道容量与已占比例','Orbital capacity and filling'));
    for(let i=0;i<5;i++){
      let y=250-(i+.5)*v*5.2,b=27*v;
      if(i%2===0||v>=4)text(42,y+5,''+i,muted,'end');line(55,y,55+b,y,g.grid,7);
      const f=max(0,min(1,nu-i));if(f>.0001)line(55,y,55+b*f,y,f>.99999?teal:gold,6);
    }
    text(150,285,t('能级编号 n 从下向上','Level index n increases upward'),muted);
    const p=chart(g,[342,53,561,245],[2,8],[0,4],[2,4,6,8],[0,1,2,3,4],'B (T)',t('填充因子 ν','Filling factor ν'));
    p.plot(x=>8/x,blue);p.point(v,nu,gold);
    return ['固定面密度使 n₂D h/e = 8 T，忽略自旋，ν = '+fmt(nu,3)+'。磁长度 '+fmt(25.66/sqrt(v))+' nm。磁场越大，每级轨道越多，能级间距也越大。','Fixed density with n₂D h/e = 8 T and no spin. Filling ν = '+fmt(nu,3)+', magnetic length '+fmt(25.66/sqrt(v))+' nm. Stronger fields increase both the orbital capacity per level and the level spacing.']
  }});
  addFig({id:'solid-photons',nodes:'sphoton,sg2,sdelay,fsfano,fsthin,fsmultimode,fsmodevar',title:['热光的符合峰与光子计数','Thermal bunching and photon statistics'],control:['独立等亮模式数 M','Equal independent modes M'],range:[1,16,1,3],draw(m,g){
    const {t,teal,gold,muted,ink,rect,line,text}=g,mean=3,f=x=>1+exp(-abs(x)*2)/m;
    const p=chart(g,[50,56,286,247],[-3,3],[.95,2.05],[-3,0,3],[1,1.5,2],'τ / τc','g⁽²⁾(τ)');
    p.plot(f,teal);p.point(0,f(0),gold);
    const q=chart(g,[356,56,562,247],[-.5,9.5],[0,.3],[0,3,6,[9,'≥9']],[0,.1,.2,.3],t('光子数 n','Photon count n'),'P(n)');
    let prev=(m/(m+mean))**m,res=1;
    for(let n=0;n<=9;n++){
      let val=n===9?max(0,res):prev;
      rect(q.X(n)-7,q.Y(val),14,q.Y(0)-q.Y(val),gold,'none',2);
      res-=val;prev*=(n+m)/(n+1)*mean/(m+mean);
    }
    return ['取单模一阶相干度按指数衰减。固定平均光子数为 3，g⁽²⁾(0) = '+fmt(f(0),3)+'，计数方差为 '+fmt(mean+9/m)+'。模式增多会压低热光符合峰。','Each mode has exponential first-order coherence. At mean count 3, g⁽²⁾(0) = '+fmt(f(0),3)+' and the count variance is '+fmt(mean+9/m)+'. More modes reduce bunching.']
  }});
  addFig({id:'solid-hom',nodes:'fshom,sg2,sdelay,sfock,sexch',title:['双光子波包与符合谷','Two photon wave packets and the coincidence dip'],control:['相对延迟 τ / σ','Relative delay τ / σ'],range:[-4,4,.05,.65],draw(v,g){
    const {t,teal,gold,blue,muted,ink,line,text,arrow}=g,a=exp(-v*v/4),prob=x=>.5*(1-exp(-x*x/4));
    const p=chart(g,[43,60,278,244],[-5,5],[0,1.05],[-4,0,4],[0,1],'t / σ',t('输入光子强度包络','Input intensities'));
    p.plot(x=>exp(-.5*(x-v/2)**2),teal);p.plot(x=>exp(-.5*(x+v/2)**2),gold,2.8,'6 4');
    const q=chart(g,[352,60,563,244],[-4,4],[0,.53],[-4,0,4],[0,.25,.5],'τ / σ',t('异端符合概率','Coincidence probability'));
    q.plot(prob,blue);line(q.X(v),q.Y(0),q.X(v),q.Y(prob(v)),muted,1.6,'3 3');q.point(v,prob(v),gold);
    return ['平衡分束器两端各入射一个高斯单光子。重叠模方为 '+fmt(a,3)+'，异端符合概率 '+fmt(100*prob(v),1)+'%。σ 是强度包络的时间标准差。','One Gaussian photon enters each input of a balanced beam splitter. Squared overlap '+fmt(a,3)+', coincidence probability '+fmt(100*prob(v),1)+'%. σ is the intensity profile’s time standard deviation.']
  }});
  addFig({id:'solid-doppler',nodes:'sdopp,srecoil,fsdopopt,slang,swalk',title:['红失谐、摩擦与冷却温度','Red detuning, friction and cooling'],control:['红失谐大小 2|δ|/Γ','Red detuning 2|δ|/Γ'],range:[.2,4,.05,1],draw(x,g){
    const {t,ink,muted,gold,teal,blue,line,text,arrow,circle}=g;
    const R=u=>1/(1+u*u),f=u=>R(x+u)-R(x-u),T=u=>(u+1/u)/2;
    const p=chart(g,[49,52,283,245],[-3,3],[-1,1],[-3,0,3],[-1,0,1],'2kv / Γ',t('散射力 F / F₀','Scattering force F / F₀'));
    line(p.X(-3),p.Y(0),p.X(3),p.Y(0),muted,1.3);p.plot(f,blue);p.point(1,f(1),blue);
    const q=chart(g,[360,52,564,245],[.2,4],[.9,2.7],[1,2,3,4],[1,1.5,2,2.5],'2|δ| / Γ',t('温度 T / TD','Temperature T / TD'));
    q.plot(T,teal);line(q.X(x),q.Y(.9),q.X(x),q.Y(T(x)),muted,1.5,'4 4');q.point(x,T(x),gold);
    return ['两束弱光的散射力相减，低速时合力反向。对线宽 Γ/(2π) = 6 MHz 的理想两能级原子，稳态约 '+fmt(144*T(x),1)+' μK，最小值在 2|δ|/Γ = 1。','Opposing weak beams damp slow atoms. For a two-level transition with Γ/(2π) = 6 MHz, the predicted temperature is '+fmt(144*T(x),1)+' μK. The minimum occurs at 2|δ|/Γ = 1.']
  }});
})();
