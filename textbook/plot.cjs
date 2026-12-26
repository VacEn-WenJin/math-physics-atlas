const {cos,sin,exp,PI,sqrt,abs,log}=Math,teal='#08786e',red='#b95729',ink='#1a3c55',grey='#bbd0ce';
const svg=(body,h=258)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 '+h+'" font-family="Microsoft YaHei,sans-serif" font-size="15" fill="'+ink+'">'+body+'</svg>';
const line=(x,y,a,b,c=grey,dash='')=>'<path d="M'+x+','+y+' L'+a+','+b+'" stroke="'+c+'" fill="none" stroke-dasharray="'+dash+'"/>';
const label=(x,y,s,c=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+'">'+s+'</text>';
const dot=(x,y,c=red,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function curve(fn,c=teal,width=2.4,N=400){let p='';for(let i=0;i<=N;i++)p+=(i?'L':'M')+fn(i/N).map(u=>u.toFixed(2)).join(',');return '<path d="'+p+'" stroke="'+c+'" stroke-width="'+width+'" fill="none" stroke-linejoin="round"/>'}
exports.cover=()=>{let s='';for(let j=0;j<44;j++){let z=j/43;s+=curve(x=>[14+x*485+100*z,135+z*177-(1-.25*z)*87*sin(2*PI*x)*cos(PI*z)-52*sin(4*PI*x)*sin(PI*z)],j%11===0?red:(j<20?ink:teal),j%11===0?2.4:1.15)}return svg(s,420)};
function chart(fns,limits,txt,xlabel,ylabel,ticks,ys){let [a,b,l,h]=limits,X=x=>58+(x-a)/(b-a)*530,Y=y=>213-(y-l)/(h-l)*160;
let s=label(22,29,ylabel,ink,'start')+label(598,245,xlabel,ink,'end');
for(let y of ys)s+=line(58,Y(y),588,Y(y))+label(49,Y(y)+5,(+y.toFixed(2))+'',ink,'end');
for(let [x,t] of ticks)s+=line(X(x),53,X(x),213)+label(X(x),234,t);
s+=line(58,53,58,213,ink)+line(58,Y(0),588,Y(0),ink);
for(let i=0;i<fns.length;i++){const f=fns[i],c=[teal,red,ink][i];s+=curve(t=>[X(a+(b-a)*t),Y(f(a+(b-a)*t))],c)+line(225+i*145,23,249+i*145,23,c)+label(256+i*145,28,txt[i],c,'start')}
return svg(s)}
function diagram(n){let b='',t='';let pi=[[0,'0'],[PI/2,'π/2'],[PI,'π']],unit=[[0,'0'],[.25,'¼'],[.5,'½'],[.75,'¾'],[1,'1']];
if(n===1){b=svg(line(65,35,545,35,ink)+line(252,35,252,225,grey,'5 4')+line(252,35,384,188,teal)+dot(252,35,ink)+dot(384,188,red,10)+curve(t=>[252+49*sin(.712*t),35+49*cos(.712*t)],red,1.7)+label(278,106,'θ')+label(336,98,'ℓ')+label(410,182,'m')+line(384,188,384,241,ink)+label(384,245,'▼')+label(403,229,'mg')+line(252,16,372,16,red)+label(372,21,'▶',red)+label(222,21,'+x',red)+label(194,56,'支点 a(t)')+line(384,188,455,127,teal)+label(501,123,'切向',teal),255);t='虚位移沿圆的切线。支点的运动会改变实际速度，固定时刻的虚位移仍垂直于杆。'}
if(n===4){b=chart([x=>.5/(x*x)-1/x], [.36,4,-.55,1.2],['有效势'], 'r / r₀','无量纲势能',[[.5,'½'],[1,'1'],[2,'2'],[3,'3']],[-.5,0,.5,1]);t='吸引势与离心项之和。以圆轨道半径为长度单位，势能最低点在 1，水平能量线与曲线的交点给出径向转折点。'}
if(n===9){b=chart([x=>2*sin(x/2),x=>x],[0,PI,0,3.2],['离散链','连续近似'],'ka','ω √(m/K)',pi,[0,1,2,3]);t='长波端两条曲线相切。在区边界附近，离散链的群速度趋于零，连续近似却给出常数。'}
if(n===10){b=chart([x=>sin(x)*exp(-.2*x),x=>exp(-.2*x)],[0,16,-.6,1],['脉冲响应','衰减包络'],'Ω t','mΩ G',[[0,'0'],[PI,'π'],[2*PI,'2π'],[3*PI,'3π'],[4*PI,'4π']],[-.5,0,.5,1]);t='取 γ/Ω = 0.2。单位冲量使速度突变，位移从零连续起振。负时间的延迟响应为零。'}
if(n===11){let s=line(22,127,598,127,ink)+label(510,115,'接地平面')+dot(310,50,red,7)+dot(310,204,teal,7)+label(340,54,'+q',red)+label(340,208,'−q',teal)+label(480,217,'镜像区域');for(let x of [138,220,270,350,400,482])s+=line(310,50,x,127,red)+line(310,204,x,127,teal,'4 3');b=svg(s);t='实电荷和镜像到平面上同一点的距离相等。细线表示距离，电势逐点相消。'}
if(n===14){b=chart([x=>x*x*exp(-x)/(1+exp(-x))**2],[0,10,0,.5],['两能级热容'],'βε','C / kB',[[0,'0'],[2,'2'],[4,'4'],[6,'6'],[8,'8']],[0,.1,.2,.3,.4,.5]);t='两能级的能量差为 ε。极低温时激发冻结，极高温时两级等概率，热容在中间出现峰值。'}
if(n===16){b=chart([x=>-.5*x*x+.25*x**4,x=>.25*x**4,x=>.5*x*x+.25*x**4],[-1.42,1.42,-.3,2.1],['低温','临界','高温'],'m','自由能差',[[-1,'−1'],[0,'0'],[1,'1']],[-.25,0,.5,1,1.5,2]);t='零外场的四次朗道自由能。二次项变号后，原点从稳定极小点变为极大点，出现两个对称的低谷。'}
if(n===19){b=chart([x=>2*sin(PI*x)**2,x=>2*sin(2*PI*x)**2],[0,1,0,2.1],['基态','第一激发态'],'x / L','L |ψ|²',unit,[0,.5,1,1.5,2]);t='无限深方势阱的前两个归一化概率密度。两条曲线面积都为 1，第一激发态在正中心有节点。'}
if(n===22||n===35){if(n===22)return '';b=chart([x=>(1+cos(x))/2,x=>(1+.55*cos(x))/2],[0,2*PI,0,1],['理想条纹','对比度 0.55'],'相位', '探测概率',[...pi,[1.5*PI,'3π/2'],[2*PI,'2π']],[0,.25,.5,.75,1]);t='相位在 π/2 附近时概率对小变化最敏感。较低对比度减小了同一工作点的斜率。'}
if(n===27){b=chart([x=>1+x*x],[-1,1,0,2.1],['光子交换'],'cos θ','归一到直角的微分截面',[[-1,'−1'],[-.5,'−0.5'],[0,'0'],[.5,'0.5'],[1,'1']],[0,.5,1,1.5,2]);t='忽略轻子质量、只保留单光子交换，质心系中前后方向的微分截面均为直角处的两倍。'}
if(n===33){b=chart([x=>-2*cos(x)],[-PI,PI,-2.2,2.2],['紧束缚能带'],'ka','E / t',[[-PI,'−π'],[-PI/2,'−π/2'],...pi],[-2,-1,0,1,2]);t='单轨道最近邻模型。带底的曲率为正，带顶的曲率为负，半填充时两个费米点位于 ±π/2。'}
if(n===36){b=chart([x=>.8*sin(x)**2],[0,2*PI,0,1],['转化概率'],'振荡相位','P',[...pi,[1.5*PI,'3π/2'],[2*PI,'2π']],[0,.2,.4,.6,.8,1]);t='两味近似下取振幅因子 0.8。峰距测量质量平方差带来的相位变化，理想峰高测量混合。'}
return b?'<figure>'+b+'<figcaption>图 '+n+'　'+t+'</figcaption></figure>':''}
exports.diagram=diagram;
