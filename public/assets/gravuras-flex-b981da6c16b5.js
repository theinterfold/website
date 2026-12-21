(()=>{
// Interfold adaptive clock. Inlined so a cold visit needs no extra request.
// Count active frames only. Ignore network startup, a hidden tab and isolated stalls.
function frameBudget() {
  let level=0, previous=0, span=0, work=0, count=0, late=0, over=0;
  let hard=0, easy=0, critical=0, age=0, cooldown=3;
  function clear(){
    previous=span=work=count=late=over=hard=easy=critical=age=0;
  }
  function observe(start, period){
    const cost=performance.now()-start;
    const gap=start-previous;
    if(!previous||gap<=0||gap>1500){
      clear();previous=start;return;
    }
    previous=start;
    // One long task cannot demote a scene, even on a very slow browser.
    span+=Math.min(250,gap);
    work+=Math.min(cost,period*2);
    count++;
    if(gap>period*1.63)late++;
    if(cost>100)over++;
    if(span<1450||count<6)return;
    const use=work/count/period, missed=late/count;
    const heavy=use>(level===0?.66:.77)||missed>.23;
    const comfortable=use<(level===2?.32:.44)&&missed<.06;
    hard=heavy?hard+1:0;
    easy=comfortable?easy+1:0;
    critical=level===2&&over/count>.34&&span/count>128?critical+1:0;
    age++;
    span=work=count=late=over=0;
    let target=level;
    if(critical>=4)target=3;
    else if(level<2 && hard>=2)target++;
    else if(level>0 && easy>=cooldown)target--;
    if(target===level)return;
    // If an attempted upgrade quickly overloads the machine, wait longer
    // before probing a higher setting again.
    if(target>level && age<=3 && promoted)cooldown=Math.min(12,cooldown*2);
    else if(age>10)cooldown=3;
    promoted=target<level;
    level=target;
    clear();
  }
  let promoted=false;
  return {observe,clear,get level(){return level}};
}
const adaptive=frameBudget();
var V="#d9fce8",w=2*Math.PI,W=[{hubs:[[305,162],[216,85],[192,160],[215,237],[395,84],[416,160],[395,237]],links:[[1,0],[2,0],[3,0],[4,0],[5,0],[6,0]],scale:1.075,cy:161},{hubs:[[304,190],[301,77],[352,99],[246,105],[406,108],[198,113],[298,124],[391,139],[262,146],[345,146],[434,152],[204,153],[165,157],[376,178],[239,183],[432,196],[179,197],[224,214],[371,218],[256,224],[193,236],[331,237],[407,236],[278,248],[230,253],[366,256],[311,270]],links:[[1,2],[1,3],[1,6],[2,4],[2,7],[2,9],[3,5],[3,6],[3,8],[4,7],[4,10],[5,11],[5,12],[5,8],[6,0],[6,8],[6,9],[7,10],[7,9],[7,13],[8,0],[8,11],[8,14],[9,0],[9,13],[10,13],[10,15],[11,12],[11,14],[11,16],[12,16],[13,0],[13,15],[13,18],[14,0],[14,16],[14,17],[15,18],[15,22],[16,17],[16,20],[17,19],[17,20],[18,0],[18,21],[18,22],[19,0],[19,23],[19,24],[20,24],[21,0],[21,25],[21,26],[22,25],[23,0],[23,24],[23,26],[25,26]],scale:.947,cy:174},{hubs:[[303,170],[302,75],[446,149],[391,251],[207,251],[160,148]],links:[[1,2,-6,2],[2,3,-8,2],[3,4,-21,3],[4,5,-4,1],[5,1,-2,3],[1,0,2,10],[0,2,10,-8],[3,0,6,9],[0,4,-13,7],[5,0,-2,-10]],scale:.943,cy:168}];function Z(t){let s=t;return()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296}var H=344,J=268,Y=new Map,_=2.399963229728653,{sin:r,cos:S,sqrt:$,hypot:K}=Math,N=t=>Math.min(1,Math.max(0,t));function k(t){let{hubs:s,links:e,cy:o,scale:g}=W[t],c=Z(5189+t),q=[];function edge(v,d){let h=d/(2*g)-16;return Math.abs(v)<=h?v:Math.sign(v)*(h+4*Math.tanh((Math.abs(v)-h)/4))}function A(b,T,a,P){a<.09||q.push({x:edge(b,H),y:edge(T,J),r:a,phase:P})}let B=s.map(([b,T],a)=>{let P=t===0?a===0?0:9.85:t===1?a===0?24.5:3.2+c()*.85:a===0?13.5:10.2,h=t===0?a===0?982:208:t===1?a===0?390:39:a===0?318:217,x=t===0?a===0?52:25:t===1?a===0?26:12:a===0?24:22,n=t===0&&!a,y=b-303,f=T-o;for(let i=0;i<h;i++){let l=(i+.25+c()*.5)/h,u=n?l**.66:l**1.25,M=n?u*x*(.93+.38*l**5):P+.9+x*(u*.8+u**4*.5),d=i*_+c()*(n?.105:.22),v=c()*w,p=c()*w,j=(1.02-.57*l)*(.6+c()*.75),C=d+(n?-.17*r(l*2)+.048*r(p):.09*r(p)),I=M+(n?1.12:1.65)*r(p)+(n?2.8*r(2*C)*l:0);A(y+I*S(C),f+I*r(C)*(n?.79:1),j*(1+.1*r(p))*(n?1.12:1),v)}return c(),{x:y,y:f,r:P,weight:.36+.07*c()}});for(let[b,T,a=0,P=0]of e){let h=B[b],x=B[T],n=x.x-h.x,y=x.y-h.y,f=K(n,y),i=t===0?7:t===1?2:4,l=t===0?3.65:t===1?1.9:2.7,u=c()*w,M=a+r(u)*(t===0?4.7:t===1?1.65:2.6);for(let d=0;d<i;d++){let v=d-(i-1)/2,p=c()*w,j=Math.max(3,Math.round((f-h.r-x.r)/(t===1?5.55:4.85))),C=c();for(let I=0;I<j;I++){let L=((I+c()*.42)/j+C)%1,R=c()*w,U=(.9+c()*.52)*(t===1?.59:.79-Math.abs(v)*.105),F=(h.r+(f-h.r-(t===0?19:x.r))*L)/f,X=r(L*Math.PI),G=X*(M+v*l*(1+.16*r(u+w*L)))+P*r(L*w)+(t===1?1.35:2.5)*r(R)+X*1.35*r(u+w*L);A(h.x+n*F-y/f*G,h.y+y*F+n/f*G,U*N(X*4.6)*(1+.12*S(R)),R+p)}}}return{kind:t,bodies:B,grains:q,scale:g}}function m(t,s,e,o){let g=r(.022*t+.015*s-.49*e),c=S(.014*t-.028*s-.35*e+.82),q=r(.048*s-.017*t+.62*e+.14);o.x=3.24*g+1.715*c+.927*q,o.y=2.464*c-1.41*g+1.334*S(.042*t+.012*s-.56*e)}function t1(t,s){if(s.type==="leave"){t.mouse&&(t.mouse.out=!0);return}let e=s.x/t.scene.scale,o=s.y/t.scene.scale;if(s.type==="press"){t.ripple={x:e,y:o,age:0};return}t.mouse||(t.mouse={x:e,y:o,force:0,vx:0,vy:0}),Object.assign(t.mouse,{tx:e,ty:o,out:!1})}function e1(t,s){let e=t.mouse;if(e){let o=1-Math.exp(-s/.09);e.vx=e.out?e.vx*(1-o):e.tx-e.x,e.vy=e.out?e.vy*(1-o):e.ty-e.y,e.out||(e.x+=e.vx*o,e.y+=e.vy*o),e.force=N(e.force+s*(e.out?-1/1.5:1/.3)),e.out&&e.force===0&&(t.mouse=null)}t.ripple&&(t.ripple.age+=s)>1.35&&(t.ripple=null),t.time+=s}
function followPull(item,dt){
  const spring=item.pull;
  if(!spring)return;
  // Mildly underdamped response of the suspended nodes. Use closed form
  // integration so the recoil stays the same at different frame rates.
  const omega=18, drag=13, offset=spring.x-spring.goal;
  const wave=Math.sin(omega*dt),cs=Math.cos(omega*dt),decay=Math.exp(-drag*dt);
  const a=(spring.v+drag*offset)/omega;
  const next=decay*(offset*cs+a*wave);
  spring.v=decay*omega*(a*cs-offset*wave)-drag*next;
  spring.x=spring.goal+next;
  if(!spring.goal&&Math.abs(next)<.0008&&Math.abs(spring.v)<.015)item.pull=null;
}
function D({ctx:t,scene:s,time:e,mouse:o,ripple:g,pull}){let{bodies:c,grains:q,scale:A}=s;
const factor=[2,1.5,1,1][adaptive.level],width=H*factor,height=J*factor;
if(t.canvas.width!==width)t.canvas.width=width;
if(t.canvas.height!==height)t.canvas.height=height;
t.resetTransform();t.fillStyle="#121718";t.fillRect(0,0,width,height);
t.setTransform(A*factor,0,0,A*factor,width/2,height/2);function B(n,y,f){t.moveTo(n+f,y),t.arc(n,y,f,0,w)}let b={x:0,y:0},T=o?o.force**2*(3-2*o.force):0,a=o?2.85/$(165+o.vx**2+o.vy**2):0,P=.54*r(.92*e+.44),h=.47*S(.71*e);function x(n,y){m(n.x,n.y,e,b);let f=y<1,i=n.x+y*b.x,l=n.y+y*b.y;if(f||(i+=.597*r(n.phase+e*.76),l+=.508*S(n.phase-e*.59)),o){let u=i-o.x,M=l-o.y,d=u*u+M*M;if(d<6400){let v=1-d/6400,p=T*v*v,j=f?.95:.82;i+=p*(j*a*o.vx+P-(f?.036*u:0)),l+=p*(j*a*o.vy+h-(f?.036*M:0))}}if(g){let u=i-g.x,M=l-g.y,d=K(u,M),v=(d-128*g.age)/22;if(Math.abs(v)<1){let p=(1-v*v)**2*1.35*(1-g.age/1.35)*(f?.87:1)/Math.max(10,d);i+=p*u,l+=p*M}}
  if(pull){
    // Project the bending surface at each node, link and grain. The group
    // furthest from the grip behaves as an anchor. Free grains lag behind.
    const u=i*A/172, v=l*A/134;
    const dx=pull.x, strength=Math.min(1,Math.abs(dx));
    const grip=Math.max(-.84,Math.min(.84,(pull.grip-.665)*3.1));
    const d=v-grip;
    const weight=.52+.48/(1+3.1*d*d);
    const edgeX=N((1-u*u)*1.6), edgeY=N((1-v*v)*1.8);
    const lag=f?0:Math.min(1,Math.abs(pull.v)*.11);
    const drift=f?0:Math.sin(n.phase+e*1.6);
    const scatter=f?0:(strength*4.5+lag*8.5);
    const pressure=weight*(dx*30-strength*u*17);
    i+=edgeX*(pressure+scatter*drift-(f?.26:.62)*pull.v);
    l+=edgeY*(strength*(7*v-5*grip)+(f?0:scatter*Math.cos(n.phase+e*1.35))
        +pull.v*.45*Math.sin(u*4.2));
  }
  B(i,l,n.r)}t.fillStyle=V,t.beginPath();for(let n of q)x(n,1);t.fill(),t.beginPath();for(let n of c)n.r&&x(n,n.weight);t.fill()}var O=new Map,E=0,z=0;function Q(){
  E=0;
  let active=false;
  const start=performance.now(),dt=z?Math.min(.1,(start-z)/1000):0;
  let flex=false;
  for(const item of O.values())if(item.active&&item.pull)flex=true;
  const period=1000/(flex?[48,36,24,16]:[24,20,16,16])[adaptive.level];
  for(const item of O.values()){
    if(!item.active)continue;
    active=true;e1(item,dt);followPull(item,dt);D(item);
  }
  if(!active){adaptive.clear();z=0;return}
  z=start;
  adaptive.observe(start,period);
  if(adaptive.level!==3)E=setTimeout(Q,Math.max(4,period-(performance.now()-start)));
}
self.onmessage=({data:t})=>{try{if(t.type==="add"){Y.has(t.kind)||Y.set(t.kind,k(t.kind));let s={ctx:t.canvas.getContext("2d",{alpha:!1}),scene:Y.get(t.kind),time:0,active:!1};O.set(t.id,s),D(s),self.postMessage({id:t.id,ready:!0})}else if(t.type==="remove")O.delete(t.id);else if(t.type==="pull"){
  const item=O.get(t.id);
  if(item&&item.active&&adaptive.level!==3){
    item.pull??={x:0,v:0};
    item.pull.goal=t.force;
    item.pull.grip=t.grip;
  }
}else if(t.type==="move"||t.type==="leave"||t.type==="press"){let s=O.get(t.id);s?.active&&t1(s,t)}else if(t.type==="active"){let s=O.get(t.id);s&&(s.active=t.active,t.active||(s.mouse=null,s.ripple=null,s.pull=null,D(s))),t.active&&!E&&adaptive.level!==3&&Q()}}catch{self.postMessage({id:t.id,ready:!1})}};})();
