'use strict';
// English companions for the ten astronomy teaching figures.
const ink='#24384a',teal='#007c70',clay='#ad4b22',blue='#325faa';
const label=(x,y,s,c=ink,pos='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+pos+'" fill="'+c+'">'+s+'</text>';
const line=(pts,c=ink,w=2)=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round"/>';
const circle=(x,y,c=teal,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const svg=(s,caption,h=345)=>'<figure><svg viewBox="0 0 660 '+h+'" style="font:16px Arial,sans-serif" xmlns="http://www.w3.org/2000/svg">'+s+'</svg><figcaption>'+caption+'</figcaption></figure>';
function plot(xt,yt,xx,yy,funcs,extra,caption){
 const x=t=>60+(t-xt[0])/(xt.at(-1)-xt[0])*548,y=v=>279-206*(v-yt[0])/(yt.at(-1)-yt[0]);
 let s=label(26,28,yy,ink,'start')+label(332,333,xx);
 for(let a of yt)s+=line([[60,y(a)],[608,y(a)]],'#c9d6da',1)+label(48,y(a)+5,a,ink,'end');
 for(let b of xt)s+=label(x(b),304,b);
 for(let [j,[name,c,f]] of funcs.entries()){
 let pts=Array.isArray(f)?f:Array.from({length:151},(_,i)=>{let v=xt[0]+(xt.at(-1)-xt[0])*i/150;return [v,f(v)]});
 s+=line(pts.map(([a,b])=>[x(a),y(b)]),c,3);
 if(name)s+=line([[60+280*j,51],[80+280*j,51]],c,3)+label(90+280*j,57,name,c,'start')
 }
 return svg(s+extra(x,y),caption)
}
function notes(head,rows,caption){
 return svg(label(22,29,head,ink,'start')+rows.map(([a,b],i)=>label(23,i*67+63,a,teal,'start')+label(23,i*67+87,b,ink,'start')+line([[23,i*67+102],[632,i*67+102]],'#c4d2da',1)).join(''),caption,55+rows.length*67)
}
const fig={
 r63:()=>plot([4.5,4.25,4,3.75,3.5,3.4],[-4,-2,0,2,4,6],'log₁₀ effective temperature (K)  ·  cooler to the right','log₁₀ luminosity in solar units',[['Main sequence (schematic)',teal,[[4.5,4.8],[4.35,4],[4.18,3],[4.03,2],[3.9,1.15],[3.76,0],[3.63,-.95],[3.53,-2],[3.46,-3.02]]]],(x,y)=>[[3.76,0,'Sun',ink],[3.61,2.5,'Red giant',clay],[4.09,-2.68,'White dwarf',blue]].map(([u,v,s,c])=>circle(x(u),y(v),c)+label(x(u),y(v)-13,s,c)).join(''),'Combine luminosity and temperature to infer radius. At twice the solar temperature and 0.002 solar luminosities, the radius is only 0.011 solar radii. A star at 0.7 times the solar temperature with 100 solar luminosities needs a radius about 20 times that of the Sun.'),
 r31:()=>plot([5,10,15,20,25],[0,50,100,150,200,250],'Galactocentric radius (kpc)','Circular speed (km/s)',[['Flat curve',teal,x=>200],['Central mass',clay,x=>200*Math.sqrt(5/x)]],()=>'', 'At 20 kpc the speeds differ by a factor of two. With spherical symmetry, M(&lt;R) = Rv²/G. A flat curve implies four times more enclosed mass at 20 kpc than at 5 kpc. Test the baryon distribution and disk geometry before attributing the discrepancy to dark matter.'),
 r29:()=>plot([0,1,2,3,4,5],[0,.25,.5,.75,1],'Radius in disk scale lengths','Fraction of central brightness or total luminosity',[['Local surface brightness',teal,x=>Math.exp(-x)],['Enclosed light',clay,x=>1-(1+x)*Math.exp(-x)]],(x,y)=>circle(x(1.678),y(.5),clay)+label(x(1.678),y(.5)-15,'Half-light radius',clay),'An ideal face-on exponential disk encloses 26% of its light inside one scale length. The annular area increases with radius. Integrating over rings gives a half-light radius of 1.678 scale lengths.'),
 r47:()=>plot([0,2,4,6,8,10,12,14],[0,.5,1,1.5,2,2.5],'Redshift','Observed wavelength (micrometres)',[['Lyman alpha',teal,x=>.1216*(1+x)],['150 nm continuum',clay,x=>.15*(1+x)]],()=>'', 'The observed wavelength equals the rest wavelength times 1 + z. At z = 10 the 150 nm ultraviolet continuum appears at 1.65 micrometres. A photometric break suggests a redshift. Spectroscopy provides an independent check.'),
 r85:()=>notes('Building a spherical star',[
 ['Mass     dm/dr = 4πr²ρ','A denser or larger shell contains more mass per unit thickness.'],
 ['Force balance     dP/dr = −Gmρ/r²','The outward pressure force supports the weight of the gas.'],
 ['Energy     dL/dr = 4πr²ρε','The net local energy supply changes the luminosity across the shell.'],
 ['Transport     dT/dr = (T/P) ∇ dP/dr','Radiation and convection require different temperature gradients.']
 ],'At the centre m and L vanish for a regular solution. The surface must also match the total mass and atmospheric conditions. Composition, opacity and the equation of state close this system.'),
 r82:()=>plot([.9,.95,1,1.05,1.1],[0,1,2,3,4,5,6],'Temperature relative to reference','Relative rate at fixed density and composition',[['pp chain, exponent 4',teal,x=>x**4],['CNO cycle, exponent 18',clay,x=>x**18]],()=>'', 'A 5% temperature rise gives factors of 1.22 and 2.41 in these local power laws. The curves are independently normalized. Concentrated CNO heating can drive core convection.'),
 r93:()=>{const a=[[0,0,0],[.02,.001,.007],[.04,.007,.053],[.06,.02,.153],[.08,.044,.293],[.1,.076,.452],[.12,.118,.602],[.14,.166,.729],[.16,.22,.826],[.18,.277,.894],[.2,.336,.938],[.25,.482,.988],[.3,.61,.999],[.35,.712,1],[.4,.79,1]];
 return plot([0,.1,.2,.3,.4],[0,.25,.5,.75,1],'Radius in solar radii','Fraction of the solar total',[['Enclosed mass',teal,a.map(d=>[d[0],d[1]])],['Luminosity',clay,a.map(d=>[d[0],d[2]])]],(x,y)=>line([[x(.2),y(0)],[x(.2),y(1)]],ink,1),'Selected solar-model values from Christensen-Dalsgaard, table 11.2. Inside 0.2 solar radii, 0.8% of the volume contains 33.6% of the mass and produces 93.8% of the luminosity. A flat luminosity profile farther out implies transport with little further production.')},
 r95:()=>notes('Three paths after the main sequence',[
 ['Low mass','Shell hydrogen burning expands the envelope as the helium core contracts.'],
 ['Intermediate mass','Helium burning builds a carbon–oxygen core. AGB winds remove the envelope.'],
 ['High mass','Successive burning stages can produce an iron core and trigger collapse.']
 ],'Mass loss, composition and binary interaction alter the boundaries between these schematic paths. A white dwarf cools with degeneracy support. A collapsing massive core can leave a neutron star or black hole.'),
 r99:()=>plot([0,.3,.6,.9,1.2],[0,2,4,6,8],'Colour index  ·  redder to the right','Relative brightness (magnitudes above reference)',[['Single-star main sequence',teal,[[.26,6.5],[.4,5.7],[.65,4],[.9,2],[1.2,.5]]],['Equal-light binaries',clay,[[.26,7.253],[.4,6.453],[.65,4.753],[.9,2.753],[1.2,1.253]]]],(x,y)=>circle(x(.26),y(6.5))+label(x(.26)-8,y(6.5)+20,'Turnoff',ink,'end'),'Illustrative cluster sequence. Combining two equal stars doubles the flux and raises the sequence by about 0.753 magnitudes. Fit the turnoff using membership, extinction, distance and binary information together.'),
 r109:()=>notes('Distinguishing compact remnants',[
 ['White dwarf  ·  thousands of kilometres','Electron degeneracy supports a compact remnant that cools over time.'],
 ['Neutron star  ·  roughly ten kilometres','Fast periodic pulses or bursts can reveal spin and a material surface.'],
 ['Nonrotating black hole  ·  2.95 km per solar mass','The horizon radius scales with mass. Orbital motion constrains the mass.']
 ],'These are order-of-magnitude scales. A mass function alone gives a lower bound. Inclination, other companions and the nature of the radiation must also be considered.')
};
module.exports=id=>fig[id]?.()||'';
