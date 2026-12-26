(function(){
"use strict";
const {sin,cos,sqrt,exp,abs,min,max,pow,PI}=Math,TAU=2*PI;
const n=(x,d=2)=>(abs(x)<.5*10**-d?0:x).toFixed(d);
const seq=(N,f)=>Array.from({length:N+1},(_,i)=>f(i/N,i));
const graph=(g,f,c,w=2.6,d='',N=150)=>g.poly(seq(N,f),c,w,'none',d);
const keys=(g,...entries)=>entries.forEach(([color,zh,en],j)=>{
 const x=22+560*j/entries.length;g.line(x,20,x+17,20,color,3);g.text(x+24,25,g.t(zh,en),color,'start',16);
});
const ticks=(g,x0,y0,x1,y1,nx=8,ny=4)=>{
 for(let i=0;i<=nx;i++){let x=x0+(x1-x0)*i/nx;g.line(x,y0,x,y1,g.grid,1)}
 for(let i=0;i<=ny;i++){let y=y0+(y1-y0)*i/ny;g.line(x0,y,x1,y,g.grid,1)}
};
const foot=(g,a,b)=>{g.text(38,294,a,g.ink,'start',17);g.text(562,294,b,g.gold,'end',17)};
const box=(g,i,j,label,c)=>{g.circle(i,j,17,g.bg,c,2);g.text(i,j+6,label,c,'middle',17)};
addFig({id:'math-proj',nodes:'minner,mdual,fmcs,fmproj,fmgs,fmqr,fmclosed,mriesz,fmdirect,mquot',title:['投影是向量在一个方向上的读数','Projection onto a unit direction'],control:['夹角 θ（度）','Angle θ (degrees)'],range:[0,180,1,38],draw(v,g){
 const {ink,teal,blue,gold,grid,muted,t,line,arrow,circle,text,poly}=g;
 const x=300,y=236,r=178,a=v*PI/180,b=cos(a),h=sin(a),px=x+r*b,py=y-r*h;
 keys(g,[blue,'单位向量 v','Unit vector v'],[teal,'投影 p','Projection p'],[gold,'残差 v − p','Residual v − p']);
 line(64,y,550,y,muted,1.4);line(x,44,x,258,grid,1,'4 5');
 graph(g,s=>[x+r*cos(PI*s),y-r*sin(PI*s)],grid,1.5,'4 5');
 line(x-178,y-6,x-178,y+6,muted);line(x+178,y-6,x+178,y+6,muted);
 text(122,260,'−1',muted);text(478,260,'1',muted);text(300,260,'0',muted);text(551,225,'u',teal);
 if(abs(b)>.075&&h>.075){const d=11*Math.sign(b);poly([[px-d,y],[px-d,y-11],[px,y-11]],muted,1.7)}
 if(h>.01)line(px,py,px,y,gold,2.5,'6 4');
 if(abs(b)>.05)arrow(x,y,px,y,teal,4);
 if(v>5)graph(g,s=>[x+36*cos(a*s),y-36*sin(a*s)],g.violet,2);
 arrow(x,y,px,py,blue,3.5);circle(px,y,4.4,teal);circle(x,y,4,ink);
 foot(g,'⟨u, v⟩ = cos θ = '+n(b,3),'‖v − p‖ = '+n(h,3));
 return ['蓝箭头长度固定为 1，沿 u 的有符号分量为 '+n(b,3)+'。金色残差垂直于 u，长度为 '+n(h,3)+'。转过 90° 后，投影反向。','The blue arrow has unit length. Its signed component along u is '+n(b,3)+'. The perpendicular residual has length '+n(h,3)+'. Beyond 90° the projection reverses.'];
}});
addFig({id:'math-stretch',nodes:'mlinear,mbasis,mrank,meigen,mspectral,msvd,mregular,fmcond,fmroot,fmgen,dstrain',title:['单位圆怎样揭示矩阵的伸缩','How a matrix stretches the unit circle'],control:['纵向缩放 s','Vertical scale s'],range:[0,1,.05,.35],draw(v,g){
 const {grid,blue,teal,gold,muted,ink,line,text,arrow,t}=g;
 const y=144,r=84;
 for(const x of [135,445]){line(x-127,y,x+127,y,grid);line(x,y-105,x,y+105,grid);graph(g,s=>[x+r*cos(TAU*s),y-r*sin(TAU*s)],muted,1.3,'4 5')}
 graph(g,s=>[135+r*cos(TAU*s),y-r*sin(TAU*s)],teal,3);
 graph(g,s=>[445+1.45*r*cos(TAU*s),y-v*r*sin(TAU*s)],blue,3);
 for(let j=0;j<12;j++){let a=j*PI/6;g.circle(135+r*cos(a),y-r*sin(a),3,teal);g.circle(445+1.45*r*cos(a),y-r*v*sin(a),3,blue)}
 arrow(135,y,135+r,y,teal,3);arrow(135,y,135,y-r,gold,3);arrow(445,y,445+r*1.45,y,teal,3);if(v>.08)arrow(445,y,445,y-r*v,gold,3);
 arrow(248,y,299,y,muted,2);text(274,119,'A',ink);
 text(135,27,t('输入','Input'),teal);text(445,27,t('输出','Output'),blue);
 foot(g,'A = diag(1.45, '+n(v)+')','κ₂ = '+(v?n(1.45/v):'∞'));
 return v?['两个半轴长分别为 1.45 和 '+n(v)+'。反演时，纵向误差被放大 '+n(1/v)+' 倍。','The semiaxes are 1.45 and '+n(v)+'. Inversion multiplies vertical errors by '+n(1/v)+'.']:['圆被压成线段。纵向信息完全丢失，矩阵秩降到 1。','The circle collapses to a segment. Vertical information is lost and the rank falls to 1.'];
}});
addFig({id:'math-shear',nodes:'mform,mpull,fmjac,fmorient,mjordan,msymp,dgrad,dsmall',title:['剪切怎样改变形状与面积','A shear changes shape but preserves area'],control:['剪切系数 k','Shear coefficient k'],range:[-1.2,1.2,.05,.6],draw(v,g){
 const {line,poly,teal,blue,gold,grid,muted,text,ink}=g;
 keys(g,[muted,'原单位正方形','Unit square'],[teal,'剪切结果','Sheared image']);
 const p=(x,y,k=v)=>[234+132*(x+k*y),229-132*y];
 line(36,229,561,229,grid);line(234,56,234,253,grid);
 for(let i=0;i<=4;i++){let z=i/4;line(...p(z,0),...p(z,1),grid);line(...p(0,z),...p(1,z),grid)}
 const pts=[[0,0],[1,0],[1,1],[0,1],[0,0]];
 poly(pts.map(([x,y])=>p(x,y,0)),muted,1.8,'none','5 5');poly(pts.map(([x,y])=>p(x,y)),teal,2.6);
 g.arrow(...p(0,0),...p(1,0),blue,3);g.arrow(...p(0,0),...p(0,1),gold,3);
 text(300,252,'(1, 0)',blue);text(...[234+132*v,81],'('+n(v)+', 1)',gold);
 foot(g,'det A = 1','‖A e₂‖ = '+n(Math.hypot(1,v)));
 return ['斜边长度变成 '+n(Math.hypot(1,v))+'，底边与高都仍是 1。剪切保持有向面积，却能改变两条基向量间的夹角。','The sloping side has length '+n(Math.hypot(1,v))+'. Base and height remain 1. This shear preserves oriented area while changing the angle between basis vectors.'];
}});
addFig({id:'math-fit',nodes:'mfit,fmwls,fmcenter,fmresid,mlike,ugrad,uconvex,mcov',title:['直线斜率与残差平方和','Slope and the sum of squared residuals'],control:['斜率 b','Slope b'],range:[-.5,2,.05,.45],draw(b,g){
 const {line,circle,text,teal,blue,gold,muted}=g;keys(g,[teal,'拟合直线','Fitted line'],[gold,'残差','Residuals'],[blue,'观测值','Observations']);
 const x=i=>98+101*i,y=u=>151-23*(u-4),a=[1,3,3,6,7];ticks(g,98,59,502,243,4);
 line(x(0),y(4-2*b),x(4),y(4+2*b),teal,2.8);
 let s=0;for(let i=0;i<5;i++){let m=4+b*(i-2);s+=(m-a[i])**2;line(x(i),y(m),x(i),y(a[i]),gold,3,'4 3');circle(x(i),y(a[i]),5,blue);text(x(i),266,String(i),muted)}
 for(let j=0;j<=8;j+=2)text(79,y(j)+5,String(j),muted,'end');
 foot(g,'ŷ = 4 + b(x − 2)','Σ e² = '+n(s));
 return ['直线经过样本中心 (2, 4)。斜率 '+n(b)+' 时残差平方和为 '+n(s)+'，在 b = 1.50 时最小。','Every line passes through the sample centroid (2, 4). At slope '+n(b)+' the residual sum of squares is '+n(s)+'. Its minimum occurs at b = 1.50.'];
}});
addFig({id:'math-secant',nodes:'mlimit,mcalc,fmmean,fmdirect,fmstencil,mpartial',title:['割线怎样趋向切线','A secant approaches the tangent'],control:['横向增量 h','Horizontal increment h'],range:[-1,1,.02,.7],draw(h,g){
 const {line,blue,gold,muted,teal,circle,text}=g;keys(g,[blue,'抛物线 y = x²','Curve y = x²'],[teal,'切线','Tangent'],[gold,'割线','Secant']);
 let x=t=>58+234*t,y=z=>246-46*z;
 ticks(g,58,62,526,246,4);line(58,y(0),554,y(0),muted,1.3);
 graph(g,t=>[x(2*t),y(4*t*t)],blue,3);
 const m=2+h,a=max(0,1-1.22/m),e=min(2,1+3.25/m);
 line(x(.4),y(-.2),x(2),y(3),teal,2.5);
 if(h!==0)line(x(a),y(1+(a-1)*m),x(e),y(1+(e-1)*m),gold,2.5,'7 4');
 line(x(1+h),y((1+h)**2),x(1+h),246,gold,1.6,'4 5');circle(x(1+h),y((1+h)**2),5,gold);circle(x(1),y(1),4.5,teal);
 for(let j=0;j<=2;j++)text(x(j),270,String(j),muted);for(let k=0;k<=4;k+=2)text(44,y(k)+5,String(k),muted,'end');
 foot(g,'x₀ = 1',h?'Δy / Δx = '+n(m):'f′(1) = 2');
 return h?['第二点在 x = '+n(1+h)+'。割线斜率为 2 + h = '+n(m)+'，与导数相差 '+n(abs(h))+'。','The second point is at x = '+n(1+h)+'. The secant slope is 2 + h = '+n(m)+', differing from the derivative by '+n(abs(h))+'.']:['两点重合时差商没有定义。左右两侧的极限都是 2。','With coincident points the difference quotient is not defined. Both one-sided limits equal 2.'];
}});
addFig({id:'math-area',nodes:'mint,uquad,uinterp,fmrich,dsimple,dmct',title:['梯形求积与内接矩形','Trapezoids and lower rectangles'],control:['等分段数 N','Number of intervals N'],range:[1,24,1,5],draw(v,g){
 const {blue,teal,gold,muted,line,text}=g;keys(g,[teal,'左端矩形','Left rectangles'],[gold,'梯形斜边','Trapezoids'],[blue,'y = x²','y = x²']);
 const x=u=>64+462*u,y=u=>248-182*u;ticks(g,64,66,526,248,4);
 let s=0;for(let j=0;j<v;j++){let a=j/v,b=(j+1)/v;s+=a*a/v;g.rect(x(a),y(a*a),462/v,182*a*a,'none',teal);line(x(a),y(a*a),x(b),y(b*b),gold,2.8);line(x(b),y(b*b),x(b),y(a*a),gold,1.5,'3 3')}
 graph(g,a=>[x(a),y(a*a)],blue,2.2);line(64,248,549,248,muted,1.2);
 text(64,269,'0',muted);text(526,269,'1',muted);text(46,72,'1',muted);
 foot(g,'L = '+n(s,5),'T = '+n(s+.5/v,5));
 return ['真值为 1/3。左端和低估 '+n(1/3-s,5)+'，梯形和高估 '+n(1/(6*v*v),5)+'。段数加倍，梯形误差缩至四分之一。','The exact integral is 1/3. The left sum is low by '+n(1/3-s,5)+' and the trapezoidal sum is high by '+n(1/(6*v*v),5)+'. Doubling N quarters the trapezoidal error.'];
}});
addFig({id:'math-taylor',nodes:'mtaylor,fmrem,fmsmall,masym,mradius',title:['正弦的逐阶多项式近似','Successive polynomial approximations to sine'],control:['最高次数','Polynomial degree'],range:[1,11,2,3],draw(v,g){
 const {blue,teal,gold,muted,line,text}=g;keys(g,[blue,'sin x','sin x'],[gold,'原点展开','Taylor series at 0']);
 const P=x=>{let z=x,a=x;for(let m=3;m<=v;m+=2){a*=-x*x/(m*(m-1));z+=a}return z};
 const X=x=>300+x*96,Y=y=>153-y*39;ticks(g,60,55.5,540,250.5,10,5);line(60,153,540,153,muted,1);line(300,51,300,255,muted,1);
 graph(g,s=>[X(5*s-2.5),Y(sin(5*s-2.5))],blue,3.5);
 graph(g,s=>[X(5*s-2.5),Y(P(5*s-2.5))],gold,2.5,'7 4');
 for(let j=-2;j<=2;j++)text(X(j),271,String(j),muted);
 foot(g,'P(2.5) = '+n(P(2.5),6),'|Δ| = '+n(abs(P(2.5)-sin(2.5)),6));
 return ['蓝线在 x = 2.5 处约为 '+n(sin(2.5),6)+'。保留至 '+v+' 次项，端点绝对误差约 '+n(abs(P(2.5)-sin(2.5)),6)+'。','At x = 2.5 the blue curve is about '+n(sin(2.5),6)+'. The degree-'+v+' approximation has absolute endpoint error '+n(abs(P(2.5)-sin(2.5)),6)+'.'];
}});
addFig({id:'math-peak',nodes:'mdelta,muniform,mdct,dfatou,fmtails,mprobconv,mweak,fmae,dlp',title:['峰变窄，面积会消失吗','Does a narrowing peak lose area?'],control:['峰高 n','Peak height n'],range:[1,12,1,4],draw(v,g){
 let {teal,gold,line,text,muted,grid,poly,t}=g;
 keys(g,[teal,'窄峰 fₙ','Narrow peak fₙ'],[gold,'累积面积','Cumulative area']);
 const Y=a=>233-15*a;for(let j=0;j<=12;j+=4){line(51,Y(j),293,Y(j),grid,1);text(42,Y(j)+5,String(j),muted,'end')}
 const w=232/v;for(let i=3;i<w;i+=6)line(54+i,Y(v)+2,54+i,233,teal,1);
 poly([[54,233],[54,Y(v)],[54+w,Y(v)],[54+w,233],[286,233]],teal,2.4);
 line(352,233,558,233,muted,1);line(352,233,352,53,muted,1);line(352,53,558,53,grid,1,'4 4');
 poly([[352,233],[352+206/v,53],[558,53]],gold,3.2);text(339,59,'1',muted);for(let x of [54,352])text(x,258,'0',muted);for(let x of [286,558])text(x,258,'1',muted);
 foot(g,t('宽度','Width')+' = '+n(1/v,3),'∫ fₙ dx = 1');
 return ['在 (0, '+n(1/v,3)+') 内峰高为 '+v+'，其余为零。固定任意一点，极限都是零，但每个峰的积分仍为 1。','The peak has height '+v+' and width '+n(1/v,3)+'. It tends to zero at every fixed point, yet its integral stays 1.'];
}});

addFig({id:'math-hilbert',nodes:'mhilbert,mcspec,mfourier,mcompact,madjoint,mweak,minner,fmclosed,fmweakconv,fmcs,udiv',title:['把一条弦投影到有限个正弦模','Project a string onto finitely many sine modes'],control:['保留的奇次模数','Number of odd modes'],range:[1,9,1,2],draw(v,g){
 const {line,text,teal,blue,gold,muted,grid,poly,t}=g;
 keys(g,[muted,'三角形初值','Initial shape'],[teal,'正交投影','Projection'],[gold,'系数绝对值','Coefficients |a|']);
 let vals=seq(8,(_,i)=>(-1)**i*8/(PI*(2*i+1))**2),kept=vals.slice(0,v),remain=max(0,1/3-kept.reduce((s,a)=>s+a*a/2,0));
 ticks(g,29,64,357,238,4,3);
 poly([[29,238],[193,64],[357,238]],muted,2.2,'none','5 4');
 graph(g,x=>[29+x*328,238-174*kept.reduce((s,a,i)=>s+a*sin(PI*x*(2*i+1)),0)],teal,3);
 line(396,238,576,238,grid);text(482,59,t('对数刻度','Log scale'),muted);
 for(let i=0;i<9;i++){let x=407+i*20,h=46*Math.log10(abs(vals[i])/0.001);line(x,238,x,238-h,i<v?gold:grid,10);if(i%2===0)text(x,259,String(2*i+1),muted)}
 text(29,259,'0',muted);text(357,259,'1',muted);
 foot(g,'‖f − P f‖₂ = '+n(sqrt(remain),5),t('保留的平方范数','Norm² retained')+'  '+n(100*(1-3*remain),3)+'%');
 return ['正弦模彼此正交，平方误差可逐项扣除。最高保留至第 '+(2*v-1)+' 模时，均方根误差为 '+n(sqrt(remain),5)+'。右图柱底为 0.001。','Orthogonality lets us subtract each squared contribution. Through mode '+(2*v-1)+', the RMS error is '+n(sqrt(remain),5)+'. The bars start at 0.001.'];
}});
addFig({id:'math-readout',nodes:'mriesz,mhahn,mbounded,mbanach,fmpoint,fmpar,mdomain,mhilbert',title:['平均读数需要多大的放大率','How a narrower measurement window amplifies signals'],control:['窗口宽度 h','Window width h'],range:[.05,1,.05,.35],draw(v,g){
 const {teal,blue,muted,line,text,gold,grid,t}=g;
 keys(g,[teal,'单位范数输入','Unit-norm input'],[blue,'窗口外','Outside window'],[gold,'读数上限','Maximum reading']);
 const y=233,xx=47+295*v,h=34/sqrt(v);
 ticks(g,47,63,342,y,5,5);
 for(let j=4;j<295*v;j+=6)line(47+j,y,47+j,y-h,teal,1.2);
 g.poly([[47,y],[47,y-h],[xx,y-h],[xx,y]],teal,2.6);line(xx,y,342,y,blue,3);
 for(let i=0;i<=5;i++)text(37,y-34*i+5,String(i),muted,'end');
 text(47,259,'0',muted);text(342,259,'1',muted);
 const a=385,w=172;line(a,y,a,y-170,grid);line(a,y,a+w,y,grid);
 graph(g,s=>[a+w*s,y-34/sqrt(.05+.95*s)],gold,2.6);
 let u=a+w*(v-.05)/.95;line(u,y-h,u,y,muted,1.3,'4 4');g.circle(u,y-h,5.5,gold);
 text(a,259,'0.05',muted);text(a+w,259,'1',muted);text(a+w/2,259,'h',muted);
 foot(g,'∫ |f|² dx = 1','‖Aₕ‖ = '+n(1/sqrt(v),3));
 return ['在前 h 长度内取平均，单位平方范数信号的读数最多为 1/√h = '+n(1/sqrt(v),3)+'。左图的矩形信号达到该界。','Averaging over the first h units gives a maximum of 1/√h = '+n(1/sqrt(v),3)+' for inputs of unit L² norm. The rectangle attains this bound.'];
}});
addFig({id:'math-fitroot',nodes:'ubisect,unewton,uinterp,mlip,mpicard',title:['用切线追踪方程的根','Following tangent lines toward a root'],control:['牛顿迭代步数','Newton steps'],range:[1,5,1,2],draw(v,g){
 const {blue,gold,muted,teal,line,text,circle,t}=g;
 keys(g,[blue,'f(x) = x² − 2','f(x) = x² − 2'],[gold,'当前切线','Current tangent'],[teal,'下一次估计','Next estimate']);
 const X=x=>40+180*x,Y=y=>208-30*y;
 ticks(g,40,56,535,268,5,4);line(40,208,560,208,muted,1.2);
 graph(g,u=>[X(2.6*u),Y((2.6*u)**2-2)],blue);
 let x=.45;
 for(let i=0;i<v;i++){
 let q=(x+2/x)/2;let c=i===v-1?gold:muted;
 line(X(x),Y(0),X(x),Y(x*x-2),c,1.4,'4 3');line(X(x),Y(x*x-2),X(q),Y(0),c,i===v-1?3:1.4);circle(X(x),Y(x*x-2),3,c);
 if(i===v-1){let r=min(.45,.78/x);line(X(q-r),Y(-2*x*r),X(min(q+r,2.78)),Y(2*x*(min(q+r,2.78)-q)),gold,2,'5 3');circle(X(q),Y(0),5,teal)}
 x=q
 }
 for(let i=0;i<=2;i++)text(X(i),197,String(i),muted);
 foot(g,'x₀ = 0.45','x'+String(v)+' = '+n(x,7));
 return ['每步用切线的横轴交点更新 x。第 '+v+' 次估计与 √2 的差为 '+abs(x-sqrt(2)).toExponential(2)+'。','Each tangent gives the next x-intercept. At step '+v+', the absolute error relative to √2 is '+abs(x-sqrt(2)).toExponential(2)+'.'];
}});
addFig({id:'math-contour',nodes:'mhessian,fmdiscr,ulagrange,fmconstraint,uconvex,ugrad,fmray,mspectral',title:['耦合改变二次型的稳定性','How coupling changes a quadratic form'],control:['交叉项系数 b','Coupling b'],range:[-1.5,1.5,.1,.6],draw(b,g){
 const {gold,blue,teal,pink,ink,muted,grid,line,text,t}=g;
 keys(g,[teal,'正等值线','Positive levels'],[pink,'负等值线','Negative levels'],[gold,'零等值线','Zero level']);
 const X=x=>171+110*x,Y=y=>155-110*y,q=(x,y)=>x*x+2*b*x*y+y*y;
 ticks(g,61,45,281,265,4);line(50,155,291,155,muted,1);line(171,45,171,265,muted,1);
 const size=40;
 for(let lev of [-.85,-.38,-.10,0,.1,.38,.85,1.5,2.4]){
   if(lev===0&&abs(b)<=1)continue;
   if(lev<0&&abs(b)<=1)continue;
   let paths=[];
   for(let i=0;i<size;i++)for(let j=0;j<size;j++){
     let x=2*i/size-1,y=2*j/size-1,h=2/size,pt=[[x,y],[x+h,y],[x+h,y+h],[x,y+h]],cuts=[];
     for(let k=0;k<4;k++){let a=pt[k],z=pt[(k+1)%4],da=q(...a)-lev,dz=q(...z)-lev;if((da>0)===(dz>0))continue;
     let f=da/(da-dz);cuts.push([X(a[0]+f*(z[0]-a[0])),Y(a[1]+f*(z[1]-a[1]))]);}
     if(cuts.length===2)paths.push('M'+cuts[0].map(x=>n(x,2)).join(',')+'L'+cuts[1].map(x=>n(x,2)).join(','));
   }
   if(paths.length)g.path(paths.join(' '),lev===0?gold:lev>0?teal:pink,1.8);
 }
 if(abs(b)===1)line(X(-1),Y(b),X(1),Y(-b),gold,2.3);
 g.circle(171,155,3.5,gold);
 let a=1+b,d=1-b;
 text(436,68,'Q = x² + 2bxy + y²',ink,'middle',19);
 for(let [i,val]of [a,d].entries()){
   let y=129+i*74;text(330,y-17,(i?'x = −y':'x = y')+'     λ = '+n(val,1),val<0?pink:ink,'start',16);line(332,y,544,y,grid,2);line(377,y-7,377,y+7,muted,1.5);line(377,y,377+63*val,y,val>0?teal:val<0?pink:gold,8)
 }
 let state=abs(b)<1?t('严格极小','Strict minimum'):abs(b)===1?t('平坦方向','Flat direction'):t('鞍点','Saddle point');
 foot(g,'det = '+n(1-b*b,2),state);
 return ['两个主方向的系数是 '+n(a,1)+' 和 '+n(d,1)+'。任何一个变负，原点就沿该方向失稳。','The principal coefficients are '+n(a,1)+' and '+n(d,1)+'. A negative coefficient makes the origin unstable along its direction.'];
}});
addFig({id:'math-ode',nodes:'mode,mnum,fmlocal,fmheun,fmimplicit,fmrich,umaster,fmdamp',title:['相同步长下的三种衰减预测','Three predictions of decay at the same step size'],control:['步长 h','Step size h'],range:[.1,1.8,.1,.8],draw(h,g){
 const {blue,gold,teal,muted,ink,line,text}=g;
 keys(g,[blue,'精确解','Exact'],[gold,'前向欧拉','Forward Euler'],[teal,'后向欧拉','Backward Euler']);
 const X=i=>50+64*i,Y=a=>157-99*a;
 ticks(g,50,58,562,256,8,4);line(50,157,562,157,muted,1.4);
 for(let [a,c]of [[1-h,gold],[1/(1+h),teal]]){
 let ps=seq(8,(_,i)=>[X(i),Y(pow(a,i))]);g.poly(ps,c,2);ps.forEach(p=>g.circle(...p,3.5,c))
 }
 graph(g,t=>[X(8*t),Y(exp(-8*t*h))],blue,2.8,'6 3');
 for(let i=0;i<=8;i+=2)text(X(i),269,String(i),muted);
 for(let i of [-1,0,1])text(37,Y(i)+6,String(i),muted,'end');
 foot(g,'dy/dt = −y',g.t('8 步后时间','Time at step 8')+' = '+n(8*h,1));
 return ['初值为 1，第八步精确值 '+n(exp(-8*h),5)+'，前向法 '+n((1-h)**8,5)+'，后向法 '+n((1+h)**-8,5)+'。h 大于 1 时前向法逐次反号。','Starting at 1, step 8 gives '+n(exp(-8*h),5)+' exactly to the displayed precision, '+n((1-h)**8,5)+' with forward Euler and '+n((1+h)**-8,5)+' with backward Euler. Forward Euler alternates in sign above h = 1.'];
}});
addFig({id:'math-heat',nodes:'mpde,uclass,uparabolic,mfd,fmstencil,fmamp,fmcfl,fmenergy,mgreen',title:['热方程中的锯齿误差','Grid-scale noise in the heat equation'],control:['网格比 r','Grid ratio r'],range:[0,.75,.025,.55],draw(r,g){
 const {muted,teal,blue,gold,pink,grid,line,text,t}=g;
 keys(g,[muted,'初始误差','Initial error'],[gold,'一步后','After one step'],[teal,'两步后','After two steps']);
 let a=1-4*r,X=i=>48+42*i,Y=x=>154-24*x;
 ticks(g,48,58,552,250,12);line(48,154,552,154,muted,1);
 for(let [m,c,h] of [[1,muted,'4 3'],[a,gold,'7 3'],[a*a,teal,'']]){
 let ps=seq(12,(_,i)=>[X(i),Y(i%2?-m:m)]);g.poly(ps,c,2.5,'none',h);ps.forEach(p=>g.circle(...p,h?2.3:3.6,c))}
 for(let i of [-4,-2,0,2,4])text(37,Y(i)+6,String(i),muted,'end');
 for(let j=0;j<=12;j+=2)text(X(j),271,String(j),muted);
 foot(g,'G = 1 − 4r = '+n(a,2),t('两步倍率','Two-step gain')+' '+n(a*a));
 return ['相邻格点反号的误差每一步乘 '+n(a)+'。'+(abs(a)>1?'误差增长，显式更新失稳。':abs(a)===1?'误差大小不变。':'误差幅度逐步缩小。'),'Alternating grid errors are multiplied by '+n(a)+' at each step. '+(abs(a)>1?'The explicit update is unstable.':abs(a)===1?'The magnitude is constant.':'The amplitude decays.')];
}});
addFig({id:'math-phase',nodes:'mflow,mstab,mcycle,fmtrace,fmexp,fmphase,mlie,mgroup,msymp',title:['会聚、旋转与相面积','Contraction, rotation and phase area'],control:['径向增长率 a','Radial rate a'],range:[-.45,.45,.025,-.15],draw(a,g){
 const {teal,muted,gold,blue,line,text,ink,t}=g;
 keys(g,[muted,'初始圆','Initial circle'],[teal,'时刻 t = 3','At t = 3'],[gold,'样本轨迹','Sample path']);
 let x=178,y=156,r=28,ra=r*exp(3*a);
 line(61,y,295,y,muted,1);line(x,43,x,269,muted,1);
 g.circle(x,y,r,'none',muted,1.8);g.circle(x,y,ra,'none',teal,2.3);
 for(let i=0;i<3;i++){
 const p=t=>[x+r*exp(a*t)*cos(2*t+i*TAU/3),y-r*exp(a*t)*sin(2*t+i*TAU/3)];
 graph(g,s=>p(3*s),gold,1.8);g.circle(...p(0),3.2,muted);g.circle(...p(3),4.7,teal);g.arrow(...p(2.5),...p(2.78),gold,1.6)
 }
 text(434,95,'r′ = ar',ink,'middle',21);text(434,131,'θ′ = 2',ink,'middle',21);
 text(434,185,'tr A = '+n(2*a),blue,'middle',19);text(434,224,t('面积倍率','Area factor')+'  '+n(exp(6*a),3),teal,'middle',19);
 foot(g,'λ = '+n(a,3)+' ± 2i',a===0?t('中心','Center'):a<0?t('稳定焦点','Stable focus'):t('不稳定焦点','Unstable focus'));
 return ['三秒后半径乘 '+n(exp(3*a),3)+'，面积乘 '+n(exp(6*a),3)+'。旋转只改变方向，面积倍率由矩阵的迹决定。','After three seconds the radius scales by '+n(exp(3*a),3)+' and the area by '+n(exp(6*a),3)+'. Rotation changes the direction. The trace sets the area change.'];
}});

addFig({id:'math-bayes',nodes:'mprob,mcond,mbayes,uinclusion,fmtower,mcondexp,mlike',title:['稀有信号与误报的竞争','When false alarms compete with rare signals'],control:['先验发生率（%）','Prior prevalence (%)'],range:[.1,20,.1,1],draw(v,g){
 const {teal,pink,blue,muted,ink,grid,line,text,rect,t}=g;
 const a=v*100,b=10000-a,c=.90*a,d=.01*b,q=c/(c+d);
 keys(g,[teal,'真触发','True triggers'],[pink,'假触发','False triggers']);
 const bar=(y,l,x,r,col1,col2)=>{
 text(44,y-10,l,ink,'start');text(556,y-10,r,muted,'end');
 rect(44,y,512,24,grid,'none',4);rect(44,y,512*x,24,col1,'none');rect(44+512*x,y,512*(1-x),24,col2,'none');
 };
 bar(76,t('10,000 次观测','10,000 observations'),a/10000,t('真信号 ','Signal ')+n(a,0)+'   ·   '+t('背景 ','Background ')+n(b,0),blue,grid);
 text(44,138,t('检出率 90%','Detection rate 90%'),teal,'start');text(556,138,t('背景误报率 1%','False alarm rate 1%'),pink,'end');
 let w=max(c,d,1);
 line(46,172,46+356*c/w,172,teal,10);line(46,207,46+356*d/w,207,pink,10);
 text(555,178,t('真 ','True ')+n(c,1),teal,'end');text(555,213,t('假 ','False ')+n(d,1),pink,'end');
 rect(44,239,512*q,20,teal);rect(44+512*q,239,512*(1-q),20,pink);
 foot(g,t('触发中的真信号占比','Signal fraction among triggers'),n(100*q,2)+'%');
 return ['按期望计数，每 '+n(c+d,1)+' 条触发中有 '+n(c,1)+' 条来自真信号。下方比例只在已触发的样本内计算。','Expected counts give '+n(c,1)+' true triggers out of '+n(c+d,1)+'. The bottom bar conditions on the observed trigger.'];
}});
addFig({id:'math-binomial',nodes:'ubinom,ugen,mprob,mexp,mclt,mlln,mprobconv,fmcheb,fmthin,mrv',title:['独立计数的分布怎样集中','How independent counts concentrate'],control:['独立试验次数 N','Independent trials N'],range:[4,72,2,20],draw(v,g){
 const {blue,gold,teal,muted,line,text,rect,t}=g;
 keys(g,[blue,'二项概率','Binomial mass'],[gold,'正态近似','Normal fit'],[teal,'一个标准差','One std. dev.']);
 const x=u=>55+491*u,y=p=>244-405*p,sd=.5/sqrt(v);
 ticks(g,55,82,546,244,4,4);
 for(let i=0;i<=4;i++){text(x(i/4),266,(25*i)+'%',muted);text(44,y(i/10)+5,n(i/10,1),muted,'end')}
 let p=2**(-v);for(let i=0;i<=v;i++){if(i>0)p*= (v-i+1)/i;let w=min(28,350/v);rect(x(i/v)-w/2,y(p),w,405*p,blue,'none',1)}
 graph(g,u=>[x(u),y(exp(-.5*((u-.5)/sd)**2)/(sqrt(TAU)*sd*v))],gold,2.5);
 line(x(.5-sd),57,x(.5+sd),57,teal,3);for(let a of [-1,1])line(x(.5+a*sd),50,x(.5+a*sd),244,teal,1.5,'5 5');
 foot(g,t('成功频率','Success frequency'),'σ = '+n(sd,4));
 return ['每次成功率为 1/2。成功频率的标准差是 '+n(sd,4)+'。金线按相邻离散结果的间距缩放，便于和柱高比较。','Each trial succeeds with probability 1/2. The standard deviation of the success fraction is '+n(sd,4)+'. The normal density is scaled by the outcome spacing to match the bars.'];
}});
addFig({id:'math-markov',nodes:'umarkov,ustation,umaster,fmperiod,fmmix,mexp,ugraph',title:['两个状态何时趋向平衡','How a two-state chain approaches equilibrium'],control:['切换概率 p','Switching probability p'],range:[0,1,.05,.7],draw(p,g){
 let {teal,blue,gold,ink,muted,line,text,t}=g;
 box(g,97,73,'A',teal);box(g,248,73,'B',blue);
 g.arrow(118,63,225,63,teal);g.arrow(227,83,119,83,blue);
 text(172,48,n(p),teal);text(172,106,n(p),blue);
 text(454,50,t('留在原状态','Stay probability'),muted);
 text(454,82,'1 − p = '+n(1-p),ink,'middle',20);
 let X=k=>54+41*k,Y=w=>247-116*w;ticks(g,54,131,546,247,12,2);
 line(54,Y(.5),546,Y(.5),gold,2,'5 5');for(let x of [0,.5,1])text(42,Y(x)+5,n(x,1),muted,'end');
 for(let i=0;i<=12;i+=2)text(X(i),267,String(i),muted);
 let z=seq(12,(_,k)=>[X(k),Y((1+(1-2*p)**k)/2)]);g.poly(z,teal,2.5);z.forEach(x=>g.circle(...x,3.5,teal));
 text(555,117,t('处在 A 的概率','Probability of A'),teal,'end');foot(g,'λ₂ = '+n(1-2*p),'P₁₂(A) = '+n((1+(1-2*p)**12)/2,4));
 return ['从 A 出发，每步偏离 1/2 的差值乘 '+n(1-2*p)+'。'+(p===1?'系统永久交替。':p===0?'没有转移，始终停在 A。':p===.5?'一步就到平衡。':p>.5?'概率在平衡线两侧交替。':'概率单调趋近平衡。'),'Starting in A, each step multiplies the deviation from 1/2 by '+n(1-2*p)+'. '+(p===1?'The chain alternates forever.':p===0?'The chain never leaves A.':p===.5?'One step gives equilibrium.':p>.5?'The approach oscillates.':'The approach is monotone.')];
}});
addFig({id:'math-walk',nodes:'ugraph,ubfs,udag,utree,fminc,ulap,fmwalk',title:['沿有向边逐层寻找前置知识','Explore prerequisites by graph distance'],control:['回溯层数','Search depth'],range:[0,4,1,2],draw(v,g){
 let {teal,gold,blue,muted,grid,ink,text,t}=g;
 const pos=[[534,149],[407,91],[407,206],[286,91],[286,206],[166,91],[166,206],[54,149]],edges=[[1,0],[2,0],[3,1],[3,2],[4,2],[5,3],[5,4],[6,4],[7,6],[7,5]],d=[0];let q=[0];
 while(q.length){let s=q.shift();for(let [a,b] of edges)if(s===b&&d[a]==null){d[a]=d[b]+1;q.push(a)}}
 keys(g,[teal,'已访问','Visited'],[gold,'本轮到达','Current layer'],[muted,'未访问','Unseen']);
 for(let [a,b] of edges){let [x,y]=pos[a],[c,f]=pos[b],l=Math.hypot(c-x,f-y),dx=(c-x)/l*21,dy=(f-y)/l*21;
 g.arrow(x+dx,y+dy,c-dx,f-dy,d[a]<=v?teal:grid,d[a]<=v?2.6:1.7)}
 pos.forEach(([x,y],i)=>box(g,x,y,i===0?'T':String.fromCharCode(64+i),d[i]===v?gold:d[i]<v?teal:muted));
 for(let [j,x] of [534,407,286,166,54].entries())text(x,253,'d = '+j,j===v?gold:muted);
 let k=d.filter(a=>a<=v).length;
 foot(g,t('箭头指向后继','Arrows point to dependents'),t('已访问 ','Visited ')+k+' / 8');
 return ['从 T 逆着箭头走，'+v+' 步内可以访问 '+(k-1)+' 个不同前置点。多条路径通向同一节点时只记一次。','Following edges backward from T reaches '+(k-1)+' distinct prerequisites within '+v+' steps. Multiple paths to one node count only once.'];
}});
addFig({id:'math-complex',nodes:'mcomplex,mbranch,mextend,mtop,fmwinding,mcohom,mflux,mlie,mspin',title:['绕原点一圈，平方根走了多远','How far does a square root turn?'],control:['连续辐角（度）','Unwrapped angle (degrees)'],range:[0,720,5,360],draw(v,g){
 const {blue,teal,muted,gold,grid,ink,line,text,circle,t}=g;
 for(let j of [0,1]){
 let x=154+292*j,y=150,r=89,a=v*PI/180/(j+1),c=j?teal:blue;
 line(x-113,y,x+113,y,grid);line(x,43,x,258,grid);
 circle(x,y,r,'none',muted,1.2);
 if(j===0)line(x-r-20,y,x,y,gold,2,'4 4');
 if(a>0)graph(g,u=>[x+r*cos(a*u),y-r*sin(a*u)],c,3);
 let X=x+r*cos(a),Y=y-r*sin(a);
 g.arrow(x,y,X,Y,c,2.5);circle(X,Y,5,c);text(x+112,y+20,'Re',muted);text(x+21,53,'Im',muted);
 text(x,23,j?t('连续平方根 w','Continuous root w'):t('复数 z','Complex number z'),c,'middle',18);
 text(x,289,(j?'arg w = ':'arg z = ')+n(v/(j+1),1)+'°',ink,'middle',18)
 }
 return ['始终保持 w² = z。连续跟踪平方根时，z 转 '+n(v/360)+' 圈，w 只转 '+n(v/720)+' 圈。金色虚线标出主值支割。','Keep w² = z while following the root continuously. The input makes '+n(v/360)+' turns and the root makes '+n(v/720)+'. Gold marks the principal branch cut.'];
}});
addFig({id:'math-residue',nodes:'mcauchy,mres,fmpole,fmres2,fmarc,mhol,mradius,mextend,fmwinding',title:['围道跨过极点，积分怎样跳变','Moving a contour across poles'],control:['圆心实部 a','Real center a'],range:[-2,2,.05,-.75],draw(a,g){
 const {muted,grid,blue,teal,gold,pink,ink,bg,text,line,circle,arrow,t}=g;let X=x=>300+80*x,y=153,R=1.25,r=80*R;
 keys(g,[blue,'逆时针圆','Positive circle'],[teal,'内部极点','Inside'],[muted,'外部极点','Outside']);
 line(33,y,568,y,grid);line(300,42,300,260,grid);text(568,178,'Re',muted);text(319,57,'Im',muted);
 circle(X(a),y,r,'none',blue,2.5);arrow(X(a)+12,y-r,X(a)-11,y-r,blue,2.8);
 let sum=0,ok=true;
 for(let p of [-1,1]){let diff=abs(p-a)-R,h=abs(diff)<1e-7,c=h?pink:diff<0?teal:muted;
 if(h)ok=false;else if(diff<0)sum+=p/2;
 circle(X(p),y,6,c);text(X(p),y+29,p>0?'+1':'−1',ink);
 }
 g.line(X(a),y-10,X(a),y+10,gold,1.7);text(X(a),y-23,'a',gold);
 foot(g,'f(z) = 1/(z² − 1)',ok?'∮ f dz = '+(sum===0?'0':sum>0?'πi':'−πi'):t('围道穿过极点','Pole on contour'));
 return ok?['圆半径固定为 1.25。两极点的留数分别为 −1/2 与 +1/2，圈内留数之和为 '+n(sum,1)+'。','The radius is 1.25. The residues at −1 and +1 are −1/2 and +1/2, so the enclosed sum is '+n(sum,1)+'.']:['围道恰好穿过一个极点。普通围道积分没有定义，不能直接使用留数定理。','The contour passes through a pole. The ordinary contour integral is not defined and the residue theorem does not apply directly.'];
}});

addFig({id:'math-curvature',nodes:'darc,dcurve,dfrenet,dgeocurv,mtangent,mconn,mmetric,mlie,fmexp',title:['沿圆周移动的切向与法向','A moving tangent and normal on a circle'],control:['转角 θ（度）','Rotation θ (degrees)'],range:[0,360,5,50],draw(v,g){
 let {teal,gold,blue,muted,ink,grid,arrow,line,text,circle,t}=g;
 const x=180,y=154,r=92,a=v*PI/180,X=x+r*cos(a),Y=y-r*sin(a),u=sin(a),w=cos(a);
 circle(x,y,r,'none',grid,2);line(x-r-15,y,x+r+15,y,grid,1);line(x,y-r-15,x,y+r+15,grid,1);
 if(v>0)graph(g,k=>[x+r*cos(k*a),y-r*sin(k*a)],blue,3.3);
 line(x,y,X,Y,muted,1.5,'4 5');circle(x,y,3,ink);
 line(X+42*u,Y+42*w,X-60*u,Y-60*w,muted,1.3);
 arrow(X,Y,X-60*u,Y-60*w,teal,3.5);
 arrow(X,Y,X-54*w,Y+54*u,gold,3.5);circle(X,Y,5,ink);
 g.poly([[X-10*u,Y-10*w],[X-10*(u+w),Y-10*(w-u)],[X-10*w,Y+10*u]],muted,1.6);
 for(let [j,label,val,c]of [[0,t('单位切向 T','Unit tangent T'),[ -u,w],teal],[1,t('主法向 N','Principal normal N'),[-w,-u],gold]]){
 text(338,73+93*j,label,c,'start',17);text(338,105+93*j,'('+n(val[0],3)+', '+n(val[1],3)+')',ink,'start',18)}
 text(338,247,'T · N = 0',muted,'start');
 foot(g,'R = 2   ·   κ = 0.50','s = '+n(2*a,3));
 return ['圆的半径恒为 2，切向方向随弧长每单位转 0.5 弧度。蓝弧长 '+n(2*a,3)+'，主法向始终指向圆心。','With radius 2, the tangent turns through 0.5 radians per unit arc length. The blue arc has length '+n(2*a,3)+'. The principal normal points inward.'];
}});
addFig({id:'math-sphere',nodes:'dbonnet,dgeocurv,dgauss,dsurf,mmetric,mman,mcurv,mtop,mconn,mpull,fmjac',title:['球面三角形的内角和','Angle sum of a spherical triangle'],control:['经度跨度 α（度）','Longitude span α (degrees)'],range:[10,160,5,70],draw(v,g){
 const {teal,gold,blue,grid,ink,muted,t,text,line,circle}=g;
 const x=163,y=154,r=110,a=v*PI/180,h=.43,k=sqrt(1-h*h);
 const P=(lon,lat)=>[x+r*cos(lat)*sin(lon),y-r*(k*sin(lat)-h*cos(lat)*cos(lon))];
 circle(x,y,r,'none',muted,1.5);
 for(let lat of [0,15,30,45,60,75])graph(g,s=>P(-PI/2+PI*s,lat*PI/180),grid,1.2);
 for(let lon=-75;lon<=75;lon+=15)graph(g,s=>P(lon*PI/180,s*PI/2),grid,1.2);
 for(let lon=-a/2+.055;lon<a/2;lon+=.055)graph(g,s=>P(lon,s*PI/2),grid,2,'',32);
 for(let lon of [-a/2,a/2])graph(g,s=>P(lon,s*PI/2),teal,3);
 graph(g,s=>P(a*(s-.5),0),gold,3);graph(g,s=>P(a*(s-.5),1.22),blue,2.6);
 for(let [j,lon] of [-a/2,a/2].entries()){let [xx,yy]=P(lon,0);circle(xx,yy,4,ink);text(xx+(j?6:-6),yy+23,'90°',ink,j?'start':'end')}
 circle(...P(0,PI/2),4.5,ink);text(163,31,'α = '+n(v,0)+'°',teal,'middle',17);
 text(332,62,t('单位球','Unit sphere'),muted,'start',16);
 text(332,104,t('三个内角之和','Sum of interior angles'),ink,'start',17);
 text(332,138,n(180+v,0)+'°',teal,'start',25);
 text(332,184,t('角盈 = 球面面积','Excess = surface area'),ink,'start',17);
 text(332,220,n(a,4),gold,'start',24);
 foot(g,'K = 1',t('占整球面积','Fraction of sphere')+'   '+n(100*a/(4*PI),2)+'%');
 return ['两段经线和一段赤道都是大圆弧。两个底角各为直角，内角和超过 180° 的部分为 '+n(v,0)+'°，换成弧度就得到单位球面面积。','Both meridians and the equator follow great circles. Two angles are right angles. The excess over 180° is '+n(v,0)+'°, giving the area on a unit sphere when converted to radians.'];
}});
addFig({id:'math-stokes',nodes:'mstokes,mext,mform,fmcurl,fmorient,fmclosedflux,fmjac,fmmixed,dsmall',title:['绕边界一圈与区域内的旋度','Circulation and curl over a region'],control:['角速度 Ω','Angular velocity Ω'],range:[-2,2,.1,1],draw(v,g){
 const {t,text,grid,blue,teal,muted,ink,line,gold,circle}=g;
 let x=159,y=153,r=66;let f=(i,j)=>[x+r*i,y-r*j];
 ticks(g,60,54,258,252,6,6);
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
 let [xx,yy]=f(i/2,j/2),dx=-v*j*2.6,dy=-v*i*2.6;
 circle(xx,yy,1.8,muted);if(i||j)g.arrow(xx-dx*.5,yy-dy*.5,xx+dx*.5,yy+dy*.5,blue,1.7)
 }
 g.rect(x-r,y-r,2*r,2*r,'none',teal);
 for(let [i,j,k,l]of [[-.2,-1,.2,-1],[1,-.2,1,.2],[.2,1,-.2,1],[-1,.2,-1,-.2]])g.arrow(...f(i,j),...f(k,l),teal,3.4);
 text(x,29,t('逆时针正向','Counterclockwise boundary'),teal);
 text(336,55,'F = Ω (−y, x)',blue,'start',20);
 text(336,105,t('每边的环流贡献','Integral on each side'),muted,'start');
 text(336,135,'2Ω = '+n(2*v),ink,'start',19);
 text(336,191,t('旋度 × 面积','Curl × area'),muted,'start');
 text(336,222,n(2*v)+' × 4 = '+n(8*v),gold,'start',19);
 foot(g,t('正方形边长为 2','Side length = 2'),'∮ F · dl = '+n(8*v));
 return ['蓝箭头表示速度，绿色箭头指定边界正向。四边的环流之和为 '+n(8*v)+'，等于面内恒定旋度的积分。','Blue arrows show the field. Teal arrows fix the boundary orientation. The four sides give '+n(8*v)+' in total, equal to the integral of the constant curl.'];
}});
})();
