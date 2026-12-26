(() => {
  'use strict';
  const {sin,cos,PI:pi,sqrt,exp,log10,abs,min,max,pow}=Math;
  const f=(a,n=2)=>(abs(a)<.5*10**(-n)?0:a).toFixed(n);
  function sample(g,fun,c,w=2.6,dash='',N=160){
    g.poly(Array.from({length:N+1},(_,i)=>fun(i/N)),c,w,'none',dash)
  }
  function key(g,x,y,label,c,dashed=false){
    g.line(x,y,x+22,y,c,3,dashed?'6 4':'');g.text(x+29,y+5,label,g.ink,'start')
  }
  function plot(g,[l,top,r,b],xs,ys,xt,yt,nameX,nameY){
    const {line,text,grid,muted,ink,circle,bg}=g;
    const X=x=>l+(r-l)*(x-xs[0])/(xs[1]-xs[0]),Y=y=>b+(top-b)*(y-ys[0])/(ys[1]-ys[0]);
    for(let x of xt){let u=Array.isArray(x)?x:[x,x];line(X(u[0]),b,X(u[0]),top,grid,1);text(X(u[0]),b+24,u[1]+'',muted)}
    for(let y of yt){let u=Array.isArray(y)?y:[y,y];line(l,Y(u[0]),r,Y(u[0]),grid,1);text(l-9,Y(u[0])+3,u[1]+'',muted,'end')}
    line(l,b,r,b,muted,1.4);line(l,b,l,top,muted,1.4);
    text((l+r)/2,b+47,nameX,ink);text((l+r)/2,top-16,nameY,ink);
    const trace=(fn,c,w=2.7,dash='',start=xs[0],end=xs[1])=>sample(g,u=>{let x=start+(end-start)*u;return [X(x),Y(fn(x))]},c,w,dash);
    return {X,Y,trace,at:(x,y,c)=>circle(X(x),Y(y),5.4,c,bg,1.8),guide:x=>line(X(x),b,X(x),top,muted,1.3,'4 4')};
  }
  function disk(g,x,y,r,c=g.gold){g.circle(x,y,r,c);g.circle(x,y,r*.83,g.bg);g.circle(x,y,r*.8,c)}
  const whole=[62,73,563,245],curvebox=[55,50,340,245];
  addFig({id:'stellar-collapse',nodes:'r59,fx59_2,r70,r79,r87,fx87_2,r88,r89,r90,r63,fx63_2',title:['沿林氏轨迹收缩的时间','Contraction along a Hayashi track'],control:['半径 R / R☉','Radius R / R☉'],range:[1,5,.05,2.5],draw(r,g){
    const {t,gold,teal,muted,text,circle,line}=g;
    const lum=x=>x*x*(4000/5772)**4, time=x=>31.4/(7*lum(1))*(x**-3-5**-3);
    const a=plot(g,curvebox,[1,5],[0,20],[1,2,3,4,5],[0,5,10,15,20],'R / R☉',t('已收缩时间（百万年）','Elapsed time (Myr)'));
    a.trace(time,teal);a.guide(r);a.at(r,time(r),gold);
    circle(465,145,94,'none',muted,1.5);disk(g,465,145,18.8*r);
    text(465,35,t('初始半径 5 R☉','Initial radius 5 R☉'),muted);
    text(465,273,'L / L☉ = '+f(lum(r)),gold);
    return ['取一太阳质量、有效温度 4000 K，忽略核能。从 5 R☉ 收缩至此约需 '+f(time(r))+' 百万年，目前热时标约为 '+f(31.4/(r*lum(r)))+' 百万年。另作比较，若等温云团等比例收缩且质量守恒，其金斯质量降至初值的 '+f(100*(r/5)**1.5,1)+'%。','For a one-solar-mass model at 4000 K with no nuclear heating, contraction from 5 R☉ takes '+f(time(r))+' Myr. The current Kelvin–Helmholtz timescale is '+f(31.4/(r*lum(r)))+' Myr. Separately, an isothermal cloud contracting by the same factor at fixed mass retains '+f(100*(r/5)**1.5,1)+'% of its original Jeans mass.']
  }});
  addFig({id:'stellar-shell',nodes:'aeq,r71,r85,r86,fx85_3,fx86_2,r66,r60',title:['一颗解析模型星的内部','Inside an analytic model star'],control:['所选球壳 r / R','Shell radius r / R'],range:[0,1,.01,.54],draw(v,g){
    const {t,gold,teal,blue,pink,muted,ink,circle,text,line}=g;
    const rho=x=>x<1e-9?1:sin(pi*x)/(pi*x),P=x=>rho(x)**2,M=x=>(sin(pi*x)-pi*x*cos(pi*x))/pi;
    key(g,24,24,t('密度','Density'),teal);key(g,183,24,t('压强','Pressure'),pink,true);key(g,355,24,t('包围质量','Enclosed mass'),blue);
    const a=plot(g,[52,78,322,243],[0,1],[0,1],[0,.25,.5,.75,1],[0,.5,1],'r / R',t('归一化剖面','Normalized profiles'));
    a.trace(rho,teal);a.trace(P,pink,2.7,'6 4');a.trace(M,blue);a.guide(v);
    for(let [u,c] of [[rho,teal],[P,pink],[M,blue]])a.at(v,u(v),c);
    for(let i=30;i>=1;i--)circle(458,159,3.35*i,i%2===0?g.grid:g.bg);
    for(let i=0;i<380;i++){let r=sqrt((i+.5)/380),x=458+99*r*cos(i*2.4),y=159+99*r*sin(i*2.4);if(((i*137)%379)/379<rho(r))circle(x,y,1.9,teal)}
    circle(458,159,max(1,100*v),'none',gold,2.5);
    text(458,288,'M(r) / M = '+f(M(v),3),gold);
    return ['n = 1 多方球。此处密度与中心值之比为 '+f(rho(v),3)+'，压强比为 '+f(P(v),3)+'。金圈内包围全星质量的 '+f(100*M(v),1)+'%。','For the n = 1 polytrope, density and pressure relative to their central values are '+f(rho(v),3)+' and '+f(P(v),3)+'. The selected sphere contains '+f(100*M(v),1)+'% of the mass.']
  }});
  addFig({id:'stellar-sound',nodes:'r60,r65,r66,r67,fx66_2,r69,r91,r92,r93,fx93_1,fx71_2',title:['同一声速可以对应不同的核心温度','Different core temperatures at the same sound speed'],control:['氢质量分数 X','Hydrogen mass fraction X'],range:[0,1,.01,.35],draw(v,g){
    const {t,teal,blue,gold,pink,text,line,rect}=g;
    const mu=x=>1/(.75+1.25*x),temp=x=>500000**2*mu(x)*1.66054e-27/(1.380649e-23*(5/3))/1e6;
    const a=plot(g,[58,51,322,245],[0,1],[0,26],[0,.25,.5,.75,1],[0,5,10,15,20,25],'X',t('温度（百万 K）','Temperature (MK)'));
    a.trace(temp,teal);a.guide(v);a.at(v,temp(v),gold);
    text(465,40,t('完全电离的氢氦气体','Fully ionized H and He'),g.ink);
    const Y=1-v;
    for(let [i,name,n,col] of [[0,t('质子','Protons'),v,teal],[1,t('氦核','He nuclei'),Y/4,blue],[2,t('电子','Electrons'),v+Y/2,gold]]){
      let y=80+i*62;text(366,y,name,col,'start');text(559,y,f(n,3),col,'end');rect(366,y+9,193,9,g.grid);if(n>0)rect(366,y+9,193*n,9,col)
    }
    text(461,274,t('每个重子对应的粒子数','Particles per baryon'),g.muted);
    const fraction=100*7.5657e-16*(temp(v)*1e6)**4/(3*2.25e16);
    return ['取声速 500 km/s、绝热指数 5/3，气压主导。μ = '+f(mu(v),3)+'，T = '+f(temp(v))+' 百万 K。若密度 150 g/cm³，辐射压约为气压的 '+f(fraction,3)+'%。','Gas pressure dominates. For 500 km/s and adiabatic exponent 5/3, μ = '+f(mu(v),3)+' and T = '+f(temp(v))+' MK. At 150 g/cm³, radiation pressure is '+f(fraction,3)+'% of gas pressure.']
  }});
  addFig({id:'stellar-limb',nodes:'r73,r74,fx74_2,r75,fx71_2,fx73_1',title:['从盘心到边缘，光从哪里逃出','Where light escapes across a stellar disk'],control:['投影半径 b / R','Projected radius b / R'],range:[0,1,.01,.81],draw(b,g){
    const {t,gold,teal,ink,muted,circle,line,text}=g,U=x=>sqrt(max(0,1-x*x)),I=x=>.4+.6*U(x);
    const a=plot(g,[55,57,300,245],[0,1],[0,1],[0,.5,1],[0,.2,.4,.6,.8,1],'b / R',t('中心归一化亮度','Intensity relative to center'));
    a.trace(I,teal);a.trace(U,gold,2,'5 4');a.guide(b);a.at(b,I(b),teal);a.at(b,U(b),gold);
    const x=455,y=151,R=106;circle(x,y,R,g.bg);
    for(let i=100;i>=1;i--){circle(x,y,R*i/100,g.bg);circle(x,y,R*i/100,gold+Math.round(255*I(i/100)).toString(16).padStart(2,'0'))}
    line(x,y,x+R*b,y,g.bg,2);circle(x+R*b,y,5,g.bg,ink,1.6);
    key(g,354,285,t('亮度','Intensity'),teal);key(g,468,285,t('深度 τ','Depth τ'),gold,true);
    return ['灰大气近似下，视线主要取样垂直光学深度 τ ≈ '+f(U(b),3)+'。该处亮度为盘心的 '+f(100*I(b),1)+'%。','In a grey atmosphere, the ray samples a vertical optical depth τ ≈ '+f(U(b),3)+'. The intensity is '+f(100*I(b),1)+'% of its central value.']
  }});
  addFig({id:'stellar-convection',nodes:'r73,r76,fx76_1,r77,fx77_2,r79,r85',title:['比较上升气团和周围物质的温度','A rising parcel and its surroundings'],control:['环境梯度 ∇ = d ln T / d ln P','Ambient gradient ∇ = d ln T / d ln P'],range:[.1,.7,.01,.51],draw(v,g){
    const {t,ink,teal,gold,blue,pink,muted,text,line,circle,arrow}=g;
    const a=plot(g,[54,65,334,240],[0,1],[.45,1],[0,.5,1],[.5,.75,1],'−ln(P/P₀)','T / T₀');
    a.trace(u=>exp(-u*v),blue);a.trace(u=>exp(-u*.4),gold,2.6,'6 4');
    key(g,49,20,t('环境','Ambient'),blue);key(g,201,20,t('气团','Parcel'),gold,true);
    const x=465,Y=167,delta=v-.4,ratio=exp(-delta);
    text(x,56,t('同压密度比','Density at equal pressure'),ink);text(x,86,'ρp / ρenv = '+f(ratio,3),gold,'middle',19);
    for(let i=0;i<7;i++)line(379,116+i*17,550,116+i*17,g.grid,2);
    circle(x,Y,28,g.bg,gold,2.2);
    if(abs(delta)>1e-5)arrow(x,Y,x,Y-181*delta,delta>0?pink:teal,3);
    else line(x-15,Y,x+15,Y,teal,3);
    text(x,263,abs(delta)<1e-5?t('中性','Neutral'):delta>0?t('继续上升','Rises farther'):t('受到回复力','Restoring force'),delta>0?pink:teal);
    return ['均匀成分、绝热梯度 0.4。压强降到初值的 1/e 后，气团与环境的温度比为 '+f(exp(delta),3)+'。箭头表示浮力的方向。','Uniform composition and adiabatic gradient 0.4. When pressure falls to 1/e of its initial value, the parcel-to-ambient temperature ratio is '+f(exp(delta),3)+'. The arrow indicates buoyancy.']
  }});
  addFig({id:'stellar-burning',nodes:'r81,r82,fx82_1,fx82_2,r83,fx83_1,r91,r95,r96,r97,r103',title:['相同温度扰动，三种核反应响应','Three responses to the same fractional heating'],control:['温度变化（%）','Temperature change (%)'],range:[-4,4,.1,2],draw(v,g){
    const {t,ink,teal,gold,pink,muted,line,text,rect}=g,a=plot(g,[52,52,324,245],[-4,4],[0,5],[-4,-2,0,2,4],[0,1,2,3,4,5],'ΔT / T₀ (%)',t('产能率比','Heating rate ratio'));
    a.guide(v);line(a.X(-4),a.Y(1),a.X(4),a.Y(1),muted,1.4,'4 4');
    let i=0,vals=[];
    for(let [n,c,name] of [[4,teal,'pp'],[17,gold,'CNO'],[40,pink,t('三氦','3α')]]){
      let fun=x=>(1+x/100)**n,r=fun(v);vals.push(f(r,3));
      a.trace(fun,c,2.7,i===1?'6 3':'');a.at(v,r,c);
      let y=78+i*70;key(g,366,y,name+' · ν = '+n,c,i===1);text(560,y+5,'×'+f(r,2),ink,'end');
      rect(366,y+20,194,9,g.grid);rect(366,y+20,194*r/5,9,c);line(404.8,y+16,404.8,y+34,ink,1.4);i++
    }
    return ['固定密度与成分，以各自燃烧温区的局部幂律举例。pp 链、CNO 循环、三氦反应分别变为初值的 '+vals.join('、')+' 倍，不比较绝对产能。','Illustrative local power laws at each process’s own reference temperature, with density and composition fixed. Relative pp, CNO, and triple-alpha rates are '+vals.join(', ')+'. Absolute rates are not compared.']
  }});
  addFig({id:'stellar-support',nodes:'alim,r68,fx68_2,r103,r104,fx104_1,r108,r109',title:['电子俘获与核心支撑极限','Electron capture and core support'],control:['每个重子的电子数 Yₑ','Electrons per baryon Yₑ'],range:[.38,.50,.002,.46],draw(v,g){
    const {t,ink,muted,teal,pink,gold,line,text,rect}=g,m=x=>5.83*x*x,M=1.30;
    const a=plot(g,[50,50,334,247],[.38,.50],[.8,1.5],[.38,.42,.46,.50],[.8,1,1.2,1.4],'Yₑ',t('极限质量 / M☉','Limiting mass / M☉'));
    a.trace(m,teal);line(a.X(.38),a.Y(M),a.X(.50),a.Y(M),pink,2,'6 4');a.guide(v);a.at(v,m(v),gold);
    text(465,26,t('固定核心质量','Fixed core mass'),ink);
    for(let [x,y,c,name] of [[410,M,pink,t('核心','Core')],[522,m(v),teal,t('上限','Limit')]]){
      rect(x-29,231-113*y,58,113*y,c,'none',3);text(x,218-113*y,f(y,3),c);text(x,259,name,muted)
    }
    line(370,231,560,231,muted,1);
    return ['冷、无旋转、理想电子气给 Mlim ≈ 5.83 Yₑ² M☉，当前为 '+f(m(v),3)+' M☉。示例核心'+(M>m(v)?'超过':'低于')+'此估计，真实坍缩还取决于热压和组成演化。','The cold nonrotating ideal-gas limit 5.83 Yₑ² M☉ is '+f(m(v),3)+' M☉. The trial core is '+(M>m(v)?'above':'below')+' this estimate. Thermal support and composition also affect collapse.']
  }});
  addFig({id:'stellar-dwarf',nodes:'r68,fx68_2,r88,r96,r108,r109,alim,aeq',title:['白矮星的质量、半径与红移','White dwarf mass, radius and redshift'],control:['质量 M / M☉','Mass M / M☉'],range:[.3,.9,.01,.6],draw(v,g){
    const {t,ink,muted,teal,blue,gold,pink,circle,line,text,arrow}=g,R=m=>9000*pow(.6/m,1/3),red=m=>1.3271244e11*m/(R(m)*299792.458);
    const a=plot(g,[74,51,331,246],[.3,.9],[7500,12000],[.3,.5,.7,.9],[8000,9000,10000,11000,12000],'M / M☉',t('半径 R (km)','Radius R (km)'));
    a.trace(R,teal);a.guide(v);a.at(v,R(v),gold);
    circle(466,157,90,'none',muted,1);disk(g,466,157,R(v)/128,blue);circle(466,157,6371/128,g.bg,teal);
    text(466,162,t('地球','Earth'),teal);text(466,41,t('半径对照','Radius comparison'),ink);text(466,278,'cz = '+f(red(v),1)+' km/s',gold,'middle',18);
    return ['示例以 0.6 M☉、9000 km 标定非相对论简并标度。R ≈ '+f(R(v),0)+' km，弱场等效红移速度 '+f(red(v),1)+' km/s。接近质量上限时需换模型。','Nonrelativistic scaling anchored at 0.6 M☉ and 9000 km gives R ≈ '+f(R(v),0)+' km and gravitational redshift cz ≈ '+f(red(v),1)+' km/s. This scaling fails near the mass limit.']
  }});
  addFig({id:'stellar-cobalt',nodes:'r103,r104,r105,r107',title:['钴衰变与逃逸的伽马射线','Cobalt decay and escaping gamma rays'],control:['伽马光学深度为一的时刻（天）','Time of unit gamma optical depth (days)'],range:[40,300,5,135],draw(v,g){
    const {t,ink,teal,gold,muted,line,text}=g,D=t=>1-exp(-((v/t)**2)),f0=x=>-log10(2)*(x-100)/77.2,leak=x=>f0(x)+log10(D(x)/D(100));
    const a=plot(g,[55,79,558,243],[100,400],[-3,0],[100,150,200,250,300,350,400],[-3,-2,-1,0],t('爆发后天数','Days since explosion'),'log₁₀ [L(t) / L(100 d)]');
    a.trace(f0,teal,2.7,'6 4');a.trace(leak,gold,3);a.at(300,leak(300),gold);
    key(g,67,21,t('全部沉积','Full trapping'),teal,true);key(g,342,21,t('允许逃逸','Gamma escape'),gold);
    return ['仅计钴–56 供能，沉积率取 1 − exp[−(t₀/t)²]。第 300 天沉积 '+f(100*D(300),1)+'%，较第 100 天变暗 '+f(-2.5*leak(300))+' 等。','Cobalt-56 only, with deposited fraction 1 − exp[−(t₀/t)²]. At 300 days '+f(100*D(300),1)+'% is deposited. The decline since day 100 is '+f(-2.5*leak(300))+' mag.']
  }});
  addFig({id:'stellar-capture',nodes:'r106,fx106_2,r107,r103',title:['一个不稳定核的两条去路','Two competing paths for an unstable nucleus'],control:['log₁₀(俘获率 / β 衰变率)','log₁₀(capture rate / β decay rate)'],range:[-3,3,.05,0],draw(v,g){
    const {t,ink,muted,teal,pink,gold,line,text,arrow,rect,circle}=g,ratio=10**v,cap=ratio/(1+ratio);
    text(150,29,t('核素图上的下一步','Next reaction'),ink);
    for(let i=0;i<4;i++){line(47+70*i,56,47+70*i,266,g.grid);line(47,56+70*i,257,56+70*i,g.grid)}
    arrow(26,267,26,53,muted,1.5);text(26,40,'Z',muted);
    arrow(45,282,262,282,muted,1.5);text(280,287,'N',muted);
    circle(152,228,10,gold);arrow(164,228,221,228,teal,1.7+7*cap);arrow(143,219,83,159,pink,1.7+7*(1-cap));
    text(81,133,'β⁻',pink);text(221,202,'(n,γ)',teal);
    text(438,40,t('最先发生的过程','Which occurs first?'),ink);
    for(let [y,c,p,label] of [[112,teal,cap,t('中子俘获','n capture')],[208,pink,1-cap,t('β 衰变','β decay')]]){
       text(319,y-16,label,c,'start');text(560,y-16,f(100*p,2)+'%',ink,'end');rect(319,y,241,14,g.grid);rect(319,y,241*p,14,c);
    }
    return ['独立恒定速率竞争，俘获先发生的概率为 '+f(cap*100,2)+'%。横轴为中子数 N，纵轴为质子数 Z。β⁻ 衰变使核素向左上移动。','For independent constant rates, capture occurs first with probability '+f(cap*100,2)+'%. N counts neutrons and Z counts protons. Beta-minus decay goes up and left.']
  }});
  addFig({id:'stellar-gamow',nodes:'r80,r81,r82,fx82_1,r65,r93',title:['质子碰撞的伽莫夫窗口','The proton–proton Gamow window'],control:['温度（百万 K）','Temperature (MK)'],range:[5,30,.25,15],draw(v,g){
    const {t,ink,teal,gold,pink,muted,line,text}=g;
    const kT=.0861733*v,Eg=493,E=pow(Eg*kT*kT/4,1/3),weight=u=>u<=0?0:exp(-u/kT-sqrt(Eg/u)+3*E/kT);
    const a=plot(g,[51,51,560,241],[0,23],[0,1.04],[0,5,10,15,20],[0,.25,.5,.75,1],t('质心动能 E（keV）','Center-of-mass kinetic energy E (keV)'),t('相对反应权重 · 峰值归一','Reaction weight normalized to its maximum'));
    a.trace(weight,teal,3.2);a.trace(x=>exp(-x/kT),pink,2.5,'6 4');
    line(a.X(E),a.Y(0),a.X(E),a.Y(1),gold,1.3,'5 4');a.at(E,1,gold);
    key(g,369,81,t('热权重','Thermal factor'),pink,true);key(g,369,112,t('计入隧穿','With tunneling'),teal);
    text(371,152,'E₀ = '+f(E)+' keV',gold,'start',18);
    return ['近似取 S(E) 不变，质子对的伽莫夫能量为 493 keV。峰值在 '+f(E)+' keV，约为 kT 的 '+f(E/kT)+' 倍。曲线只比较形状。','For a slowly varying S(E) and proton-pair Gamow energy 493 keV, the peak is at '+f(E)+' keV or '+f(E/kT)+' times kT. The curves compare shapes only.']
  }});
  addFig({id:'stellar-binary',nodes:'r64,fx64_2,r109,fx109_3,r62',title:['单线双星的质量下限','A mass limit from a single-lined binary'],control:['轨道倾角 i（度）','Orbital inclination i (degrees)'],range:[15,90,1,65],draw(v,g){
    const {t,muted,ink,gold,blue,teal,line,circle,text}=g;
    const rad=i=>pi*i/180,mass=i=>{let l=0,h=20;for(let k=0;k<48;k++){const x=(l+h)/2;if((x*sin(rad(i)))**3/(1+x)**2>.25)h=x;else l=x}return (l+h)/2};
    const m=mass(v);
    const a=plot(g,[326,54,562,245],[15,90],[0,18],[15,30,45,60,75,90],[0,5,10,15],'i (°)',t('伴星质量 / M☉','Companion mass / M☉'));
    a.trace(mass,teal);a.guide(v);a.at(v,m,gold);
    text(145,36,t('圆轨道的天空投影','Projected circular orbit'),ink);
    circle(144,147,100,'none',g.grid,1.5);
    const orbit=(u,r)=>[144+100*r*cos(2*pi*u),147-100*r*sin(2*pi*u)*cos(rad(v))],a1=m/(m+1),a2=1-a1;
    for(let [r,c,phase] of [[a1,blue,.13],[a2,gold,.63]]){
      sample(g,u=>orbit(u,r),c,1.8);circle(...orbit(phase,r),6,c,ink,1.2)
    }
    circle(144,147,2.7,ink);
    key(g,29,280,t('主星','Primary'),blue);key(g,145,280,t('伴星','Companion'),gold);
    return ['固定主星 1 M☉、质量函数 0.25 M☉。二分求解得到伴星 '+f(m,3)+' M☉；侧视时下限为 1 M☉。投影按相对轨道半径归一。','For a 1 M☉ primary and mass function 0.25 M☉, bisection gives a companion of '+f(m,3)+' M☉. The edge-on limit is 1 M☉. Projected lengths use the relative orbital radius.']
  }});
  addFig({id:'stellar-turnoff',nodes:'r63,r78,r90,r91,r99,r100,fx99_3,fx100_2,r101,r111,r112',title:['星团转折点与未分辨双星','Cluster turnoff and unresolved binaries'],control:['星团年龄（十亿年）','Cluster age (Gyr)'],range:[.4,12,.1,2],draw(v,g){
    const {t,ink,muted,teal,gold,blue,line,text,circle}=g;
    const m=(10/v)**.4,L=m**3.5,T=m**.5;
    const a=plot(g,[61,52,348,243],[2,.65],[-1.1,2.4],[2,1.5,1,.7],[-1,0,1,2],'T / T☉',t('log₁₀(L/L☉)','log₁₀(L/L☉)'));
    const trace=(r,c,d)=>a.trace(x=>7*log10(x)+log10(r),c,2.8,d,sqrt(.5),T);
    trace(1,teal,'');trace(2,blue,'5 4');a.at(T,log10(L),gold);a.at(T,log10(2*L),blue);
    key(g,375,70,t('主序单星','Single stars'),teal);
    key(g,375,105,t('等质量双星','Equal-mass binary'),blue,true);
    text(474,163,t('转折点','Turnoff'),gold);text(474,198,'M = '+f(m)+' M☉',ink,'middle',18);text(474,231,'L = '+f(L,1)+' L☉',ink,'middle',18);
    return ['标度示例采用太阳单位，光度正比于质量的 3.5 次方，T = √M，寿命正比于 M/L。转折质量约 '+f(m)+' M☉。双星支亮 0.753 等。仅示意主序部分。','Illustrative main sequence in solar units with L proportional to the 3.5 power of M, T = √M and lifetime proportional to M/L. Turnoff mass '+f(m)+' M☉. Equal-mass binaries are brighter by 0.753 mag.']
  }});
  addFig({id:'stellar-reddening',nodes:'r61,fx61_3,r63,r99,r100,r111,r114,fx114_2',title:['颜色与亮度怎样随消光移动','How extinction shifts color and magnitude'],control:['色余 E(B−V)（等）','Color excess E(B−V) (mag)'],range:[0,.8,.01,.28],draw(v,g){
    const {t,ink,teal,gold,pink,blue,muted,line,text,arrow,circle,rect}=g;
    const A=3.1*v,B=A+v,a=plot(g,[59,50,328,244],[-.2,1.9],[7.9,.5],[0,.5,1,1.5],[1,3,5,7],'B−V (mag)',t('V 波段星等','V magnitude'));
    let m=x=>1.2+3.5*x+.45*x*x;
    a.trace(m,teal,2.4,'5 4',0,1);a.trace(x=>m(x-v)+A,gold,2.7,'',v,v+1);
    for(let x of [.1,.55,.95]){
      if(v>.025)arrow(a.X(x),a.Y(m(x)),a.X(x+v),a.Y(m(x)+A),blue,1.5);
      circle(a.X(x),a.Y(m(x)),3.3,teal);circle(a.X(x+v),a.Y(m(x)+A),3.3,gold);
    }
    key(g,371,44,t('无消光','Unreddened'),teal,true);key(g,371,76,t('观测值','Observed'),gold);
    for(let [k,c,m,y] of [['B',blue,B,150],['V',teal,A,220]]){
      text(385,y-11,k,c,'start');text(562,y-11,f(m,2)+' mag',ink,'end');rect(383,y,180,10,g.grid);if(m>0)rect(383,y,m*52,10,c)
    }
    text(473,270,'RV = 3.1',muted);
    return ['同一距离下，示例主序右移 '+f(v)+' 等并变暗 '+f(A)+' 等。若把 V 波段消光误作距离模数，推得的距离是实际值的 '+f(10**(A/5))+' 倍。','At fixed distance the example sequence shifts right by '+f(v)+' mag and dims by '+f(A)+' mag. Attributing all V-band extinction to distance gives '+f(10**(A/5))+' times the true distance.']
  }});
  addFig({id:'stellar-zeeman',nodes:'r62,fx62_3,r107,r114',title:['弱磁场下的谱线分裂','Spectral splitting in a weak magnetic field'],control:['磁场（高斯）','Field strength (gauss)'],range:[0,2000,10,940],draw(v,g){
    const {t,teal,gold,blue,pink,muted,line,text}=g,d=4.67e-13*6000**2*v*1000;
    const a=plot(g,[54,76,562,241],[-66,66],[.25,1.04],[-60,-30,0,30,60],[.4,.6,.8,1],'Δλ (mÅ)',t('归一化流量','Normalized flux'));
    const G=x=>exp(-.5*(x/8)**2);
    a.trace(x=>1-.66*G(x),muted,2,'6 5');
    a.trace(x=>1-.22*(G(x+d)+G(x)+G(x-d)),teal);
    for(let [x,c] of [[-d,blue],[0,gold],[d,pink]])line(a.X(x),a.Y(1.02),a.X(x),a.Y(.95),c,2.8);
    key(g,57,26,t('无磁场','Zero field'),muted,true);key(g,319,26,t('等强三分量叠加','Three equal components'),teal);
    return ['取 6000 Å、有效朗德因子 1，三个高斯分量等权示意。侧分量各偏移 '+f(d,2)+' mÅ。分裂小于谱线宽度时，常先表现为展宽。','A 6000 Å line with effective Landé factor 1 and three equally weighted Gaussian components. Each side component shifts by '+f(d,2)+' mÅ. Small splittings can first appear as broadening.']
  }});
  addFig({id:'stellar-populations',nodes:'r78,r101,r112,r113,r114,fx114_2',title:['为什么少量年轻恒星能改变整体颜色','How a small young population changes the color'],control:['年轻恒星的质量占比（%）','Young stellar mass fraction (%)'],range:[0,20,.2,4],draw(v,g){
    const {t,teal,gold,ink,muted,rect,line,text}=g;
    const flux=x=>{const y=x/100/.25,o=(1-x/100)/5,z=y+o,b=y*10**(-.4*.1)+o*10**(-.4*.95);return [y/z,1/z,-2.5*log10(b/z)]};
    const [lp,ml,color]=flux(v);
    const a=plot(g,[55,54,329,244],[0,20],[0,1],[0,5,10,15,20],[0,.25,.5,.75,1],t('年轻质量占比 (%)','Young mass fraction (%)'),'B−V (mag)');
    a.trace(x=>flux(x)[2],g.blue);a.guide(v);a.at(v,color,gold);
    key(g,361,35,t('年轻','Young'),teal);key(g,484,35,t('年老','Old'),gold);
    for(let [u,y,s] of [[v/100,114,t('质量','Mass')],[lp,201,t('V 光度','V light')]]){
      text(363,y-12,s,ink,'start');text(560,y-12,f(100*u,1)+'%',teal,'end');rect(363,y,198,17,gold);if(u>0)rect(363,y,198*u,17,teal)
    }
    text(462,270,'M / LV = '+f(ml),ink);
    return ['示例年轻与年老族群的 V 波段质光比分别为 0.25 和 5，B−V 分别为 0.10 和 0.95 等。按通量合成，整体 B−V = '+f(color,3)+' 等。','Example young and old populations have V-band mass-to-light ratios 0.25 and 5 and B−V colors 0.10 and 0.95 mag. Adding fluxes gives a combined B−V of '+f(color,3)+' mag.']
  }});
})();
