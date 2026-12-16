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
var Oe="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";var Pe="FgAMgGUDQAMbA/UC3QK2AogCUQIhAv8B0gGxAYwBZQFUARsB6QDBAJYAdQBHADIAGgASgE4EPwQtBBQE+wPoA9IDtwOQA3QDRwM0AxYD2wKsAoICWgIwAu4BowFSARoBAQG7AHoARoBXAEoAJ4D2A88DowOMA3EDTQMdA9QCmgJmAikC+wHXAZsBYQE7ARAB1wCxgEIEMgQYBAYE7QPLA7MDmANrA0gDKwMXA+gCzAKcAnYCPAIFAuQBsgFxAS8B2IBYBEYEPQQvBBIE5wPHA58DhwNbAy8DAQPnAsUCmAJrAhICzAGLATgB8ADNAKKAMAQWBOUD1AO4A5kDhgNsAz4DCAPpAr4CnQKAAk8CIALVAbABfgFAgVAENwQdBAsE3wPFA7YDlQNyA1YDQgMFA6oChQJJAh4C5QGJAVkBKAHqAL+A6AG/AXwBTQEYAQoB7gCzAI4Ae4APgBYBAgHfALkAmABtAE8AQAApACMACwADgOoCvwKNAlwCRwIjAvEBzwGzAXUBLAH9ANEArQCJAGQASQA5gFMERAQ5BC4EHgT8A+QD0wOuA5YDewNRAyQD+gKTAl4CEwLUAZMBSQEIAckAggBZACqA/wPbA7wDiANcAzYD9wLSAsAChAJNAiQCBALIAWgBNQH+ANAApQB/AFsARQAxAB8AEYC8ApkCcwJFAh0C9AG4AY8BcwFLAQ8B4gC1AI2AWAM1AxID8wLWAq4CgwJSAhwC7wHJAZkBbQE+ASQB/ADUAJeAfQNZAy0D/wK6AokCagI6Ag8C7AHLAYMBRwEfgaoDkQN8A2EDSwMiA/wC0wKtAmgCPQLnAb4BgQFKASMBBgHdALgAlQCFAF+AEQTzA9UDrwOJA2cDPQMZA/YC2QK3AqYCdAJMAgkCxAGRAVgBFwHOAJ8AcoAzBCAEDAT0A+MDwgOoA4MDRgMTA+sCyAKLAmACNgL+AacBbwFDgeYAvgCRAIsAa4BIBDoEJQT9A9gDrAN2A0UDHgPgAsMCogJyAkECHwL2AccBhAFkATaBXARABCMECAT1A90DvgOhA2kDMwMQA+QCswJ5AioCCwLrAbcBgAFIAQMBtwCMAFiAXQRRBDwEJgQJBOEDvwOcA38DZAMxAwcD7wLNApsCZwI1AvMBxQGSAV4BIQHggEoEKQQXBAUE6gPBA5QDYgMoA9oCuAKSAlMCNAIKAtgBqAFQAQsB1QCqAF0AUIBaBEwENgQhBA0E6wPJA6QDfgNXAzoDIQMGA/gCzgKnAoYCWAI5AvcBlQE3AQcByIAZBAME2gPAA54DdwNJAxgD8ALGAowCYQI4AgEC3AG9AYUBXAEqAfUAzwCmgF4EVwRDBCoEFQT3A9kDugN6A1MDHwPQAqsCegJdAhEC3gGrAWsBPwHrAKcAZQA+gC6AqQJpAkYCJwIDAt0BuwGXAWcBRQEUAdsAvQCSAG4AQQAsAB4AFYDpA8gDuQOaA4IDXwM4AwoD8gLHApQCVwIxAgYC5gHDAZgBbAFBASIB+wDFAIqAFwLwAboBkAFmAToBAAHaALQAiABqAEQAJYBSBEkEPgQoBBME+gPeA6UDbgNQAyoD+QLRAqQCfwJZAjsCDQLfAZ8BXwENAa4AbAA2ABOAkgN4A0wDJgMEA+ICvQKWAnECKAIHArQBjQFdATkB8wCwAIMAYYB7AksCJgICAuIBpgGHAVUBJgHvAMoAnQB9AFSAWQRPBDgEGgT5A9YDvQObA3MDYwNDAw8D4QK5An0CVAIaAvIB0AGpAWkBPAHnAKEAcwAwABsACYAKBOYDuwOXA28DTwMsAxED3AK0Ao8CWwIrAtoBrAGGAWABCYETAeQAwwCaAIaALQL5AdMBpQF0AUQBHQHeALYAngBvAE0AQgA8ACAADoAHBNwDqwONA20DOQMjA+MCsgKRAmICMwLjAZwBbgExAfqAWwRNBDQEJwQPBPED0AOiA4oDUgMpA+0CywKjAn4CQgIMAs0BqgFqAT0BBAHMAIGAAwPuAsICwQKVAmwCSgJAAhUC4QGuAXsBQgEcAfYA0wCyAHiABATNA6cDgQNeAzwDCQPxArUCdwJQAiIC+gHCAaQBeQFTATQB4wCkAIQAYwA/ACYAHAAIAAKAqQCPAHkAaABTAEgALwAQgO8DzgOxA3UDQQMnAwAD1wKhAo4CZQI+AggC1gG2AYgBTwEuAfgAxwCTAHYAVQA7ADUAGAAKgCQEAgTuA8wDqQOFA10DOwMCA9gCngJuAlUCJQL4AaABfwEzARIBwACUAF4AOgAdgEcENQQfBBAE+APsA8oDpgOEA1QDJQP7AskCbQI/AhYCvAF9AScB7ACogLkBggFjASsBBQHZALwAowB8AFoAPQA0ACQAF4CWAVsBHgHlAMYAhwBmAE4ANwAUgFYERQQsBBwEAQTGA60DgANOAxoD5QK7AocCZAIvAu0BngF4ASkB/wC6AJwAdABDABkABoAEgEsEMQQOBPADwwOgA3kDWgM3Aw4D7ALEApcCYwIuAvwB2QGvAYoBWgEVAfQAxACAAGIAM4CvAJkAcABnAEsAKwAhAA0ABwAAgFUEOwQiBAAE4AOyA48DaANEAxQD/QLPAqACTgIbAtEBnQFwASAB3IBcAFYAOAAtgBwD3gKxAnwCXwIyAhgC/QHqAcoBmgFOAS0B9wDLAJsAcYAgA/4CygKlAoECRAIQAtsBrQF2AUYBEQHoAMIAoABpAFIAKIAigF8EVARBBCsEGwT+A+ID0QOwA50DagMuAxUD9AKoAnUCVgI3AgACwQGOAVEBDAHhAJAATIDpAcABlAF3AVcBJQHygMQDjgNwA2YDPwMMA+YCsAKQAnACQwIUAuABogF6AVYBMgHtgEwBMAH5APEAqwB+AGCABQABgPID1wO0A4sDYANKAzIDCwPVAp8CbwIsAg4CzgGhAWIBDgHWAKwAdwBRgLUDkwNVAzADDQPfAq8CigJ4AkgCGQL1AcYBtQFyARkB0oA=";function go(){let e=atob(Oe),o=new Float32Array(e.length/4*3);for(let t=0,a=0;t<e.length;t+=4){let i=e.charCodeAt(t+2),n=((e.charCodeAt(t)|(i&15)<<8)-2048)/2047,r=((e.charCodeAt(t+1)|i>>4<<8)-2048)/2047,g=166*(1-Math.hypot(n,r)),d=Math.min(e.charCodeAt(t+3)/96,1.8*g);o[a++]=n*166,o[a++]=r*166,o[a++]=d}return o}function wo(e,o){function t(i,n){let r=-i.x*(.77+.47*i.y/166),g=87-i.y,d=Math.hypot(r,g),l=r/d,u=g/d,A=i.x*l+i.y*u,f=n?-A-Math.sqrt(A*A+27556-i.x*i.x-i.y*i.y):6;return{x:i.x+l*f,y:i.y+u*f,area:0}}e.unshift(t(e[0],!0)),e.push(t(e[e.length-1],!1));let a=e.length-1;for(let i=0;i<=a;i++){let n=e[i],r=e[Math.max(0,i-1)],g=e[Math.min(a,i+1)],d=Math.hypot(n.x-r.x,n.y-r.y)||1/0,l=Math.hypot(g.x-n.x,g.y-n.y)||1/0,u=(n.x-r.x)/d+(g.x-n.x)/l,A=(n.y-r.y)/d+(g.y-n.y)/l,f=Math.min(7.5,1.15*d,1.15*l)/Math.max(.5,Math.hypot(u,A));n.dx=u*f,n.dy=A*f}return{nodes:e,count:a,period:3.55+o*.61803398875%1}}function he(){let e=go(),o=atob(Pe),t=[],a=[];for(let i=0;i<o.length;i+=2){let n=o.charCodeAt(i)|o.charCodeAt(i+1)<<8,r=3*(n&32767);a.push({x:e[r],y:e[r+1],area:e[r+2]**2}),n&32768&&(t.push(wo(a,t.length)),a=[])}return{lanes:t,vertices:new Float32Array(e.length+t.length*3)}}function Ae(e,o){let{lanes:t,vertices:a}=e,i=Math.max(0,o.time-1/60),n=6*o.tiltX,r=6*o.tiltY,g=Math.min(1,i/6),d=g*g*(3-2*g),l=i*.241,u=1.1-i*.189,A=0;for(let f=0;f<t.length;f++){let{nodes:B,count:X,period:k}=t[f],b=i/k,C=Math.floor(b),E=b-C,v=E*E*(3-2*E),Q=E*(1-E)*(1-E),x=E*E*(E-1),tt=(X-C%X)%X;for(let I=0;I<X;I++){let w=B[I],R=B[I+1],p=w.x+(R.x-w.x)*v+w.dx*Q+R.dx*x,Y=w.y+(R.y-w.y)*v+w.dy*Q+R.dy*x,P=Math.min(1,Math.max(0,(27556-p*p-Y*Y)/3600))*d,V=P*Math.sin(.079*Y+.026*p+l),D=P*Math.sin(.063*Y-.039*p+u);if(p+=1.05*V+.72*D,Y+=-.346*V+.446*D,n||r){let Z=Math.sqrt(Math.max(0,1-(p*p+Y*Y)/27556));p+=n*Z,Y+=r*Z}let K=Math.sqrt(w.area+(R.area-w.area)*v),W=166-.51*K,H=p*p+Y*Y;if(H>W*W){let Z=W/Math.sqrt(H);p*=Z,Y*=Z}let T=A+3*tt;a[T]=p,a[T+1]=Y,a[T+2]=K,++tt===X&&(tt=0)}A+=X*3}return moonMarks(a)}function Me(e,o){return e*Math.sqrt(Math.min(1,Math.max(0,o)))}function Ne({data:e,smoothing:o},t){let{positions:a,sizes:i,alphas:n,count:r,width:g,height:d}=e,l=g*.5+48,u=d*.5+48,A=0;for(let f=0;f<r;f++){if(n[f]<.001||i[f]<.001)continue;let B=a[3*f],X=a[3*f+1];Math.abs(B)>l||Math.abs(X)>u||(t[A++]=B,t[A++]=X,t[A++]=Me(i[f],n[f]),t[A++]=o[f])}return A/4}function Te(e,o){let t=e.getContext("2d");if(!t)throw Error("Canvas unavailable");let{data:a,pose:i}=o,{positions:n,alphas:r,sizes:g,primaryOrb:d,width:l,height:u}=a,A=he(),f=Math.PI*2;function B(k,b,C){let E=Math.min(1,Math.max(0,(C-k)/(b-k)));return E*E*(3-2*E)}
let queued=0;
function flushCircles(){
 if(!queued)return;
 t.fill();queued=0;
}
function X(k,b,C){
 if(C<.0125)return;
 if(!queued)t.beginPath();
 t.moveTo(k+C,-b);t.arc(k,-b,C,0,f);
 if(++queued===64)flushCircles();
}
return k=>{let b=Math.round(k.width*k.dpr),C=Math.round(k.height*k.dpr);(e.width!==b||e.height!==C)&&(e.width=b,e.height=C);let E=k.width/l,v=Math.min(b/l,C/u),Q=d.radius*i.scale;t.resetTransform(),t.fillStyle="#121718",t.fillRect(0,0,b,C),t.setTransform(v,0,0,v,b/2,C/2),t.fillStyle="#d9fce8";for(let I=0;I<a.count;I++){if(r[I]<.01||g[I]<.05)continue;let w=n[I*3],R=n[I*3+1];if(Math.abs(w)>705||Math.abs(R)>305)continue;let p=Math.sqrt(w*w+R*R),Y=1-B(Q+12,Q+118,p);w+=Y*(i.x+(i.scale-1)*w),R+=Y*(i.y+(i.scale-1)*R);let P=Math.hypot(w-i.x,R-i.y)-Q;if(P<=0)continue;let V=Me(g[I],r[I])/E;X(w,R,.5*V*B(0,Math.max(.1/E,.55*V),P))}X(i.x,i.y,Q);flushCircles();let x=Ae(A,i),tt=Q/166;t.fillStyle="#121718";for(let I=0;I<x.length;I+=3)X(i.x+tt*x[I],i.y+tt*x[I+1],tt*x[I+2]/2);flushCircles()}}var Le=`#version 300 es
  precision highp float;

  in vec3 position;
  uniform vec2 uWorld;
  uniform float uPixelRatio;
  uniform vec2 uWorldToCss;
  uniform vec3 uOrb;
  uniform float uZoom;

  in float aSize;
  in float aSmoothing;

  out float vSize;
  out float vSmoothing;
  out vec2 vToOrbCss;
  out float vOrbRadiusCss;
  out float vSpriteSize;

  void main() {
    // Carry the points touching the rim with the moon. Fade this transform
    // out before it reaches the independent, freely moving outer field.
    float contact = 1.0 - smoothstep(uOrb.z + 12.0, uOrb.z + 118.0, length(position.xy));
    vec2 point = position.xy + contact * (uOrb.xy + (uZoom - 1.0) * position.xy);
    vec2 toOrbCss = (uOrb.xy - point) * uWorldToCss;
    float radius = uOrb.z * min(uWorldToCss.x, uWorldToCss.y);
    float gap = length(toOrbCss) - radius;
    float size = aSize * smoothstep(0.0, max(0.1, aSize * 0.55), gap);
    float spriteSize = aSmoothing > 0.001 ? (size + (aSmoothing * 2.0) + 6.0) : size + 1.5 / uPixelRatio;
    gl_Position = vec4(2.0 * point / uWorld, 0.0, 1.0);
    gl_PointSize = spriteSize * uPixelRatio;
    if (size < 0.001) gl_Position.xy = vec2(3.0);

    vSize = size;
    vSmoothing = aSmoothing * smoothstep(0.0, max(0.1, 0.35 * aSize), gap);
    vToOrbCss = toOrbCss;
    vOrbRadiusCss = radius;
    vSpriteSize = spriteSize;
  }
`,Ue=`#version 300 es
  out highp vec4 pixel;
  precision highp float;

  uniform vec3 uColor;
  uniform float uPixelRatio;
  in float vSize;
  in float vSmoothing;
  in vec2 vToOrbCss;
  in float vOrbRadiusCss;
  in float vSpriteSize;

  float smoothMin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / max(k, 0.0001);
    return min(a, b) - (h * h * k * 0.25);
  }

  void main() {
    // gl_PointCoord has Y down; convert to the app's positive-up world convention.
    vec2 p = vec2(gl_PointCoord.x - 0.5, 0.5 - gl_PointCoord.y) * vSpriteSize;

    // Pixel coverage keeps small dots round during slow subpixel movement.
    if (vSmoothing < 0.001) {
      float edge = length(p) - 0.5 * vSize;
      float aa = (vSpriteSize - vSize) * 0.40;
      float mask = 1.0 - smoothstep(-aa, aa, edge);
      float alpha = min(mask, 0.785398 * vSize * vSize * uPixelRatio * uPixelRatio);
      if (alpha <= 0.001) discard;
      pixel = vec4(uColor, alpha);

      return;
    }

    float dotRadius = vSize * 0.5;
    // Draw incoming grains out along the direction of attraction.
    // The stretch is localized to the final two dot diameters.
    vec2 normal = normalize(vToOrbCss);
    float stretch = smoothstep(0.0, 3.8, vSmoothing);
    float along = dot(p, normal);
    vec2 q = p - normal * (max(0.0, along) * 0.32 * stretch);
    float dotSdf = length(q) - dotRadius;
    // The orb SDF is evaluated at the actual circle centre in the dot-local
    // pixel coordinates. Its negative interior naturally forms the bulb/neck.
    float orbSdf = length(p - vToOrbCss) - vOrbRadiusCss;
    float unionSdf = smoothMin(dotSdf, orbSdf, vSmoothing);
    float aa = clamp(0.65 * fwidth(unionSdf), 0.24, 0.82);
    float dotMask = 1.0 - smoothstep(0.455, 0.5, length(p) / max(vSize, 0.0001));
    float unionMask = 1.0 - smoothstep(-aa, aa, unionSdf);
    // The sphere is already drawn underneath. Limit the bridge to
    // the point's neighbourhood instead of repainting a slice of the rim.
    float influence = 1.0 - smoothstep(0.58*vSmoothing, vSmoothing, dotSdf-orbSdf);
    float mask = max(dotMask, unionMask * influence * smoothstep(0.0, 0.5, vSmoothing));
    float alpha = mask;
    if (alpha <= 0.001) discard;
    pixel = vec4(uColor, alpha);

  }
`;function Je(e){return{smoothing:new Float32Array(e),lastDistance:new Float32Array(e).fill(-1)}}function de(e,o,t){return Math.max(o,Math.min(t,e))}function Mo(e,o,t){let a=de((t-e)/Math.max(1e-4,o-e),0,1);return a*a*(3-2*a)}function Ve(e,o,t,a,i,n,r,g,d=60,l=1){if(!e||!i||!n||!r||n.width<=0||n.height<=0)return;let u=Math.min(t.length,e.smoothing.length,e.lastDistance.length),A=n.width/Math.max(1e-4,r.width),f=n.height/Math.max(1e-4,r.height),B=Math.min(A,f),X=i.radius*B,k=12*de(d/100,0,1)*de(l,0,1),b=de(g||1/60,1/120,1/24),C=1-Math.exp(-b*12),E=1-Math.exp(-b*7);for(let v=0;v<u;v+=1){let Q=v*3,x=o[Q],tt=o[Q+1],I=x-i.x,w=tt-i.y,R=Math.sqrt(I*I*A*A+w*w*f*f),p=e.lastDistance[v],Y=p<0||R<p+.01;e.lastDistance[v]=R;let P=R-X,V=a[v]>.001&&t[v]>.05;if(!V||P>=12||p>=0&&Math.abs(R-p)>16){e.smoothing[v]=0;continue}let D=Math.min(k,.5+.96*t[v],3.95),K=P>0&&P<2*D,W=V&&l>0&&K&&Y?D*(1-Mo(.68*D,2*D,P)):0,H=p<0?W:e.smoothing[v];e.smoothing[v]=H+(W-H)*(W>H?C:E)}}var Ke=1746,He=744,bo=1.9,xo=3.6,xe=10,qt=16,yo=.92,So=.965,Co=1.06,Ge={globalMotion:0,globalSpeed:.2,inwardFlow:.04,flowSpeed:.36,flowDistance:.35,respawnSpread:.8,mergeReach:.91,flowArc:1.46,curvedEntry:!1,absorption:60,waveFlow:0,localMotion:1.12,localSpeed:1.35,backgroundMotion:1.36,foregroundMotion:1.14,backgroundSpeed:.92,foregroundSpeed:1.12,fieldAmount:.3,driftAmount:.2,hoverAmount:.16,swayAmount:.22,tideAmount:.81,globalDotSize:.84,dotSpacing:1.3,dotOrder:.84,edgeDensity:35,upperDotSize:51,orbDotSize:1.8,orbSolidFill:1,dotProtection:1.8,hoverSpacing:1.2,hoverReach:1.1,hoverEaseIn:.3,hoverRelease:1.5,motionCohesion:.9,foregroundCircleAmount:1.84,sunPointPopulation:3,rippleStrength:6,rippleSpeed:200,rippleWidth:80,rippleLife:2.1,rippleSpread:0,rippleEaseOut:.8,backgroundColor:"#121718",dotColor:"#d9fce8"},jt={x:890,y:300,radius:207};function j(e,o,t){return Math.max(o,Math.min(t,e))}function F(e,o,t){let a=j((t-e)/(o-e),0,1);return a*a*(3-2*a)}function z(e,o,t){return e+(o-e)*t}function vo(e,o,t,a){let i=(a.globalDotSize??.9)*4.4,n=j((a.upperDotSize??29)/100,.05,1),r=F(.28,1,(o*.5-e)/o),g=t.sizeVariation;return Math.min(i,i*z(n,1,r)*g)}function U(e,o,t=0){let a=Math.sin(e*127.1+o*311.7+t*74.7)*43758.5453123;return a-Math.floor(a)}function Yo(e,o,t,a){let i=t/Ke,n=a/He,r=jt.x*i,g=jt.y*n,d=jt.radius*((i+n)*.5),l=Math.hypot(e-r,o-g),u=F(d*1.02,d*.72,l),A=(o-g)/d,f=u*(1-F(-.26,.08,A)),B=u*F(-.18,.44,A),X=u*F(d*.52,d*.98,l);return{mask:u,topSolid:f,lowerTexture:B,rim:X}}function Bo(e,o){let t=e/Ke,a=o/He,i=jt.x*t,n=jt.y*a,r=jt.radius*((t+a)*.5);return{x:i-e/2,y:o/2-n,radius:r}}function Io(){return{particles:[],positions:[],sizes:[],alphas:[]}}function ze(e,o){e.particles.push(o),e.positions.push(o.baseX,o.baseY,0),e.sizes.push(o.size),e.alphas.push(o.alpha)}function Ro(e){return{count:e.particles.length,particles:e.particles,positions:new Float32Array(e.positions),sizes:new Float32Array(e.sizes),alphas:new Float32Array(e.alphas)}}function Do(e,o,t,a,i,n,r){
  const u=Math.abs(t)>1e-4?((t>0?i/2+r:-i/2-r)-e)/t:0;
  const v=Math.abs(a)>1e-4?((a>0?n/2+r:-n/2-r)-o)/a:0;
  return (u>0?(v>0?Math.min(u,v):u):v>0?v:r)+r;
}
function Fo(e,o,t,a){for(let i=0;i<e.particles.length;i++){let n=e.particles[i],r=n.baseX-o.x,g=n.baseY-o.y,d=Math.max(1e-4,Math.hypot(r,g)),l=F(o.radius*1.08,o.radius*.72,d),u=1-l,A=j(g/o.radius,-1,1),f=l*F(-.08,.48,A),B=l*(1-f),X=j(1-n.concentration,0,1),k=1-F(0,o.radius*.5,g),b=F(o.radius*2.4,o.radius*.82,d)*F(o.radius*2,o.radius*.16,Math.max(0,g)),C=Math.max(k,b*.42),E=Math.min(0,Math.max(-Math.PI,Math.atan2(g,r))),v=o.x+Math.cos(E)*o.radius,Q=o.y+Math.sin(E)*o.radius,x=Math.hypot(n.baseX-v,n.baseY-Q),tt=F(o.radius*2.5,o.radius*.15,x),I=u*C*z(.12,1,tt),w=(1-C)*u,R=-r/d,p=-g/d,Y=U(n.baseX,n.baseY,8101),P=-r,V=o.radius-g,D=Math.sqrt(P*P+V*V),K=P/D,W=V/D,H=Math.max(0,d-o.radius*.9),T=(I*(9+X*17+n.concentration*7+j(H,0,o.radius*2.6)*.032)+B*4.6+f*1.35)*(.78+Y*.32),Z=(I*j(H*.34+12,18,o.radius*1.24)+B*5.4+f*1.8)*(.82+U(n.baseX,n.baseY,8111)*.28),q=T+Z,lt=.34+f*.14+B*.34+u*(.44+X*.8),Yt=U(n.baseX,n.baseY,8123),xt=-g/d,st=r/d,pt=(Math.atan2(g,r)+Math.PI)/(Math.PI*2),Ot=Math.sin(n.baseX*.0042-n.baseY*.0036)*.7,ht=n.baseX*.0062+n.baseY*.0048+Ot,at=r<0?-1:1,ut=-g/d*at,Tt=r/d*at,yt=ut*.92+R*.42,gt=Tt*.92+p*.24,Bt=Math.max(1e-4,Math.hypot(yt,gt));e.particles[i]={baseX:n.baseX,baseY:n.baseY,sourceIndex:n.sourceIndex,amplitude:n.amplitude,hoverRadius:n.hoverRadius,hoverSpeed:n.hoverSpeed,concentration:n.concentration,size:n.size,alpha:n.alpha,phase:n.phase,speed:n.speed,edgeRank:n.edgeRank,edgeWeight:n.edgeWeight,sizeVariation:.92+U(n.baseX,n.baseY,421)*.16,rippleRank:U(n.baseX,n.baseY,431),livingPhase:Yt*Math.PI*2,livingSpeed:.16+U(n.baseX,n.baseY,8137)*.14,coherentPhase:ht,coherentSpeed:.16+u*.11+X*.04,coherentLivingPhase:ht+pt*Math.PI*.7,coherentMicroPhase:ht*1.38+pt*Math.PI*.32,livingRadiusX:lt*(.72+U(n.baseX,n.baseY,8147)*.42),livingRadiusY:lt*(.46+U(n.baseX,n.baseY,8161)*.34),livingTangentX:xt,livingTangentY:st,livingTangentAmount:.08+u*(.2+n.concentration*.52)+B*.12,livingPulse:.008+u*.01+B*.008,microPhase:U(n.baseX,n.baseY,8237)*Math.PI*2,microSpeed:.2+U(n.baseX,n.baseY,8243)*.18,microRadiusX:.34+u*(.34+X*.44)+B*.16,microRadiusY:.28+u*(.26+X*.32)+B*.14,wanderPhase:U(n.baseX,n.baseY,9001)*Math.PI*2,wanderSpeed:.8+U(n.baseX,n.baseY,9011)*.5,wanderRadiusX:w*w*w*(15+U(n.baseX,n.baseY,9021)*15),wanderRadiusY:w*w*w*(14+U(n.baseX,n.baseY,9031)*13),alivePhase:ht+U(n.baseX,n.baseY,8251)*.24,aliveSpeed:.18+u*.08+X*.035,aliveRadius:1.18+u*.86+X*.42+B*.32,aliveDriftX:yt/Bt*.72+xt*.28,aliveDriftY:gt/Bt*.72+st*.28,inwardCycleSpan:q,inwardCycleOrbMask:l,inwardCycleX:K,inwardCycleY:W,inwardCycleNormalX:-W,inwardCycleNormalY:K}}}var ee=18,be=26713,ue=19621,Xo=65535;
// The light field stores original source IDs and opening wave indices. Both
// tiers run the same motion solver, with no switch during active playback.
let originalWaveIndex=null;
async function We(input){
 const stream=new Blob([input]).stream().pipeThrough(new DecompressionStream("gzip"));
 const raw=new Uint8Array(await new Response(stream).arrayBuffer());
 const mobile=raw[0]===73 && raw[1]===70 && raw[2]===51 && raw[3]===50;
 let rows=ue,count=18288,low=9901,high=8582,offset=0;
 originalWaveIndex=null;
 if(mobile){
   count=rows=raw[4]+256*raw[5];
   high=raw[6]+256*raw[7];
   low=rows-high;
   offset=8;
   if(rows<1 || rows>18288 || low<0)throw Error('Invalid mobile field');
   const idx=new Uint16Array(count);
   let found=0;
   for(let i=0;i<18288;i++)if(raw[offset+(i>>3)]&(1<<(i&7)))idx[found++]=i;
   if(found!==count)throw Error('Invalid dot index');
   originalWaveIndex=idx;
   offset+=2286;
 }
 if(raw.length!==offset+rows*6+count*2+low*2+high*8)throw Error('Invalid dot data');
 function unpack(n,width){
   const dst=new Uint8Array(n*width);
   for(let column=0;column<width;column++){
     let sum=0;
     for(let i=0;i<n;i++)dst[i*width+column]=sum=(sum+raw[offset++])&255;
   }
   return new DataView(dst.buffer);
 }
 const header=unpack(rows,6),delta=unpack(count,2),levels=unpack(low,2),full=unpack(high,8);
 const dst=new DataView(new ArrayBuffer(rows*ee));
 function predict(full,level){return Math.floor((full ? full*65535 : level*.32)*1.12)}
 let ei=0,li=0,hi=0;
 for(let row=0;row<rows;row++){
   const j=row*6,k=row*ee,flags=header.getUint16(j+4,true);
   const live=header.getUint16(j,true)!==65535;
   const exact=flags&32768?full.getFloat64(hi++*8,true):0;
   const level=live&&!exact?levels.getUint16(li++*2,true):0;
   const energy=live?(delta.getUint16(ei++*2,true)+predict(exact,level))&65535:0;
   dst.setUint32(k,header.getUint32(j,true),true);
   dst.setUint16(k+4,flags&32767,true);
   dst.setFloat32(k+6,energy/65535,true);
   dst.setFloat64(k+10,exact||level*.32/65535,true);
 }
 if(ei!==count||li!==low||hi!==high)throw Error('Invalid dot rows');
 return dst.buffer;
}
function ko(e){let a=Ge,i=Io(),n=j(a.dotProtection??0,0,1.8),g=j(Math.min(1400,597)/245,bo,xo)*(1+n*.24),d=new DataView(e),l=0,u=[];if(e.byteLength!==(originalWaveIndex?.length??ue)*ee)throw Error("Invalid orb field");for(let f=0;f<e.byteLength;f+=ee){let B=d.getUint16(f,!0),X=d.getUint16(f+2,!0),k=X>>>12,b=X&4095,C=d.getUint16(f+4,!0),E=d.getFloat32(f+6,!0),v=d.getFloat64(f+10,!0);B<be&&l++;let Q=Yo(b,C,1400,597),x=Q.mask,tt=F(.32,.92,v),I=g*z(.78,1.18,tt)*z(1,.52,x),w=(U(b,C,331)-.5)*I,R=(U(b,C,337)-.5)*I,p=j(b+w,0,1399)-1400/2,Y=597/2-j(C+R,0,596),P=F(1400*.2,1400*.43,Math.abs(p)),V=.26+(1-v)*.58,D=1.8+(1-v)*4.4+U(b,C,131)*.7,K=j(E*.32+v*.7+Q.topSolid*.7+Q.lowerTexture*.24,0,1),W=K<.22?-.08:0,H=K>.42?.28:0,T=K>.74?.72:0,Z=Q.topSolid*1.52+Q.lowerTexture*.62+Q.rim*.18,q=.42+Math.pow(K,.56)*2.92+W+H+T+Z+U(b,C,97)*.055,lt=1,Yt=.14+(1-v)*.2+U(b,C,149)*.028,xt=.18+U(b,C,157)*.16,st={sourceIndex:B,baseX:p,baseY:Y,size:q,alpha:lt,amplitude:V,hoverRadius:D,hoverSpeed:xt,concentration:v,phase:U(b,C,113)*Math.PI*2,speed:Yt,edgeRank:U(b,C,8543),edgeWeight:P};if(k){let pt=[0,0,53,107][k],Ot=k===1?x>.35?.46:.92:k===2?x>.35?.42:.84:Q.topSolid>.2?.28:.36,ht=k===1?x>.35?.6:.68:k===2?x>.35?.48:.68:Q.topSolid>.2?.46:.42,at=U(b,C,181+pt)*Math.PI*2,ut=(.18+U(b,C,197+pt)*.52)*g*Ot;st.baseX+=Math.cos(at)*ut,st.baseY+=Math.sin(at)*ut,st.size*=ht+U(b,C,211+pt)*.12,st.amplitude*=.94,st.hoverRadius*=.96,st.hoverSpeed*=1.02,st.concentration*=.94,st.phase=U(b,C,223+pt)*Math.PI*2,st.speed*=1.04}B<be?ze(i,st):u.push({particle:st,rank:originalWaveIndex?B:U(p,Y,8561)})}u.sort((f,B)=>f.rank-B.rank);for(let f=0;f<u.length;f++){let{particle:B}=u[f];B.sourceIndex!==Xo&&(originalWaveIndex||(B.sourceIndex=be+f),ze(i,B))}let A=Bo(1400,597);return Fo(i,A,1400,597),{...Ro(i),baseParticleCount:l,focus:A,primaryOrb:A,width:1400,height:597}}function Qo(e,o,t,a,i,n){if(o<0||o>=n.life)return 0;let r=1+.11*Math.sin(2*a+i)+.065*Math.cos(3*a-i*.6),g=Math.max(0,o-t*.04),d=(e-n.speed*g*r)/n.width;if(Math.abs(d)>=1)return 0;let l=1-d*d,u=F(0,Math.min(.16,n.life*.2),o)*(1-F(n.life*(1-n.ease),n.life,o)),A=1/(1+n.speed*o*n.spread);return n.strength*Math.sin(Math.PI*d)*l*l*u*A*F(0,32,e)*(.58+t*.42)}function Eo(e,o,t){let a=Float32Array.from({length:e},(i,n)=>U(t[n].sourceIndex,0,487));return{base:new Float32Array(e*2),work:new Float32Array(e*2),offset:new Float32Array(e*2),previousOffset:new Float32Array(e*2),step:new Float32Array(e),push:new Float32Array(e*2),limit:new Float32Array(e),speed:new Float32Array(e),radius:new Float32Array(e),selectionRadius:new Float32Array(e),reservedSize:new Float32Array(e),order:new Float32Array(e),grain:a,priority:Uint32Array.from({length:e},(i,n)=>n).sort((i,n)=>+(i>=o)-+(n>=o)||a[i]-a[n]),edgeVisibility:new Float32Array(e),membership:new Uint8Array(e),visibility:new Float32Array(e),eligible:new Uint8Array(e),active:new Uint32Array(e),next:new Int32Array(e),heads:new Int32Array(0),width:0,height:0}}function Oo(e,o,t){let a=o.baseParticleCount,i=j(t/100,0,1);for(let n=a;n<o.particles.length;n+=1){let r=o.particles[n],g=r.edgeRank,d=F(o.width*.16,o.width*.42,-r.baseX),l=i+(1-i)*.5*d*F(0,.35,i),u=z(1,l,r.edgeWeight??1),A=F(g*.9,g*.9+.1,u);e.edgeVisibility[n]=A}}function ye(e,o,t=0){let a=Math.abs(e);if(a<=106||o<=-255)return o;let i=Math.min(600,Math.max(0,a-100)),n=(e<0?53:27)*F(395,593,a),r=69*F(570,724,a),g=Math.max(-180,165-.00104*i*i-n+r)+t,d=F(106,180,a)*F(-255,-196,o),l=(o-g)/32;return o-.82*d*32*Math.log1p(Math.exp(l))}function Po(e,o){if(ye(e,o)===o)return o;let t=o,a=298.5;for(let i=0;i<16;i+=1){let n=(t+a)/2;ye(e,n)<o?t=n:a=n}return(t+a)/2}function Ze(e,o,t,a){if(!o)return e;let i=e-o,n=a+(i<0?o:-o),r=Math.min(t,n*.95),g=1-F(r,n,Math.abs(i));return e-o*g}function No(e,o,t,a){if(!o)return e;let i=e+Math.min(0,o),n=e+Math.max(0,o);for(let r=0;r<14;r+=1){let g=(i+n)*.5;Ze(g,o,t,a)<e?i=g:n=g}return(i+n)*.5}function To(e,o,t){let a=t.primaryOrb,i=a.radius+t.height*.06,n=No(e,a.x,i,t.width*.5),r=Po(e,o)+a.y;return{x:n,y:r}}function Lo(e,o,t){let a=o.primaryOrb,i=a.radius+o.height*.06;for(let n=0;n<o.particles.length;n+=1){let r=n*3;e[r]=Ze(e[r],a.x,i,o.width*.5),e[r+1]=ye(e[r],e[r+1]-a.y,t[n])}}function it(e,o){return Math.sqrt(e*e+o*o)}function Uo(e,o,t,a,i,n,r,g=2.4,d=1){if(n.width<=0||n.height<=0)return;let{base:l,work:u,offset:A,push:f,limit:B,speed:X,radius:k,selectionRadius:b,reservedSize:C,order:E,grain:v,active:Q,next:x,priority:tt,membership:I,visibility:w,eligible:R}=e,p=n.width/i.width,Y=n.height/i.height,P=Math.min(p,Y),V=i.primaryOrb,D=e.width!==n.width||e.height!==n.height;D&&A.fill(0),e.previousOffset.set(A),e.width=n.width,e.height=n.height;let K=D?0:.44*(1-F(601,1250,n.width));
 // The compact mobile field stores only a subset of the original motion
 // paths. As they cycle, let more incoming dots compete for space without
 // touching the position, collision or size of dots already on screen.
 // A rotated phone also has more horizontal room for the same paths.
 if(originalWaveIndex){
   const landscape=j((n.width-601)*.008,0,2.4);
   if(D && n.width>602)e.rotated=true;
   const cycle=e.rotated?Math.max(F(32,38,e.time),(D?1:.36)*F(.5,8,e.time)):F(32,38,e.time);
   K-=Math.max(landscape,(D?1.1:1.7)*cycle);
 }
 let W=Math.min(1,n.width/800),H=j(g,0,8),T=j(d,0,1),Z=D||e.requestedAmount!==H;e.requestedAmount=H,Z&&I.fill(0),e.amount??=H,e.regularity??=T,e.amount+=(H-e.amount)*(1-Math.exp(-r*10)),e.regularity+=(T-e.regularity)*(1-Math.exp(-r*10));let q=e.amount,lt=1-Math.exp(-r*12),Yt=Math.exp(-r*.6),xt=Math.exp(-r*8),st=0,pt=0,Ot=0;for(let h=0;h<t.length;h+=1){let m=h*2,y=o[h*3],N=o[h*3+1],ft=it(l[m]-y*p,l[m+1]-N*Y);e.step[h]=D||e.resuming||ft>4?-1:ft,X[h]=D||e.resuming||ft>80?0:z(X[h],Math.min(160,ft/Math.max(.001,r)),lt),ft>80&&(I[h]=0,A[m]=0,A[m+1]=0),l[m]=y*p,l[m+1]=N*Y;let rt=F(.6,2.8,t[h]);if(E[h]=rt*e.regularity*(1-.38*F(-160,90,N)),B[h]=0,R[h]=0,a[h]>.001&&t[h]>.05&&Math.abs(l[m])<n.width/2+10&&Math.abs(l[m+1])<n.height/2+10){let Ft=V?(it(y-V.x,N-V.y)-V.radius-qt)*P:100,mt=z(8,56,rt)*W;if(B[h]=Math.min(mt,Math.max(0,Ft*.45)),R[h]=Ft+qt*P>0?1:0,R[h]||(a[h]=0),D&&R[h]&&i.particles[h].inwardCycleY>0){let c=F(-24,132,N),s=z(.55,.26,F(601,1502,n.width));U(i.particles[h].sourceIndex,0,8929)<c*s&&(I[h]=2)}}else I[h]=0,w[h]=0;let Et=z(.4+v[h]*1.2,1,E[h]);k[h]=(t[h]*.5+(.35+q*.5)*Et)*z(1,1.45,E[h]);let At=Math.max(t[h],C[h]);b[h]=At*.5+(.35+H*.5)*z(.16,1,F(.6,2.8,At)),st=Math.max(st,k[h]),pt=Math.max(pt,b[h]),A[m]*=Yt,A[m+1]*=Yt,u[m]=l[m]+A[m],u[m+1]=l[m+1]+A[m+1]}let ht=Math.max(2,Math.ceil(st*2)),at=80,ut=Math.ceil((n.width+at*2)/ht),Tt=Math.ceil((n.height+at*2)/ht);e.heads.length!==ut*Tt&&(e.heads=new Int32Array(ut*Tt));let yt=e.heads,gt=n.width/2+at,Bt=n.height/2+at;yt.fill(-1);for(let h=0;h<tt.length;h+=1){let m=tt[h];if(!R[m]||I[m]!==1)continue;let y=Math.floor((l[m*2+1]+Bt)/ht)*ut+Math.floor((l[m*2]+gt)/ht);x[m]=yt[y],yt[y]=m}for(let h=0;h<tt.length;h+=1){let m=tt[h];if(!R[m]||I[m])continue;let y=m*2,N=Math.floor((l[y]+gt)/ht),ft=Math.floor((l[y+1]+Bt)/ht),rt=b[m]+K,St=!0,Et=Math.ceil((rt+pt)/ht);for(let At=Math.max(0,ft-Et);St&&At<=Math.min(Tt-1,ft+Et);At+=1)for(let Ft=Math.max(0,N-Et);St&&Ft<=Math.min(ut-1,N+Et);Ft+=1)for(let mt=yt[At*ut+Ft];mt!==-1;mt=x[mt]){let c=(rt+b[mt])*.92,s=l[y]-l[mt*2],Mt=l[y+1]-l[mt*2+1];if(s*s+Mt*Mt<c*c){St=!1;break}}if(I[m]=St?1:2,St){let At=ft*ut+N;x[m]=yt[At],yt[At]=m}}for(let h=0;h<t.length;h+=1){let m=I[h]===2?0:1;if(w[h]=D?m:z(w[h],m,1-xt),a[h]*=w[h],B[h]&&I[h]===1)Q[Ot++]=h;else{let y=h*2,N=xt*Math.min(1,B[h]/Math.max(1e-4,it(A[y],A[y+1])));A[y]*=N,A[y+1]*=N}}let Kt=Math.ceil(st*2/ht),Ht=D||e.resuming?12:(adaptive.level?1:2);for(let h=0;h<Ht;h+=1){yt.fill(-1),f.fill(0);for(let m=0;m<Ot;m+=1){let y=Q[m],N=Math.floor((u[y*2]+gt)/ht),rt=Math.floor((u[y*2+1]+Bt)/ht)*ut+N;x[y]=yt[rt],yt[rt]=y}for(let m=0;m<Ot;m+=1){let y=Q[m],N=y*2,ft=Math.floor((u[N]+gt)/ht),rt=Math.floor((u[N+1]+Bt)/ht);for(let St=Math.max(0,rt-Kt);St<=Math.min(Tt-1,rt+Kt);St+=1)for(let Et=Math.max(0,ft-Kt);Et<=Math.min(ut-1,ft+Kt);Et+=1)for(let At=yt[St*ut+Et];At!==-1;At=x[At]){// Head insertion reverses the ascending list. All remaining pairs have already been visited.
if(At<=y)break;let Ft=At*2,mt=u[N]-u[Ft],c=u[N+1]-u[Ft+1],s=k[y]+k[At],Mt=mt*mt+c*c;if(Mt>=s*s)continue;let Ct=Math.sqrt(Mt),ie=s-Ct;if(Ct<1e-4){let Rt=U(i.particles[y].sourceIndex,i.particles[At].sourceIndex,467)*Math.PI*2;mt=Math.cos(Rt),c=Math.sin(Rt),Ct=1}let Lt=z(.2,.48,(E[y]+E[At])*.5),It=ie*Lt/Ct,Xt=(6+X[y])**3,fe=(6+X[At])**3,ae=2*Xt/(Xt+fe),se=2-ae;f[N]+=mt*It*ae,f[N+1]+=c*It*ae,f[Ft]-=mt*It*se,f[Ft+1]-=c*It*se}}for(let m=0;m<Ot;m+=1){let y=Q[m],N=y*2,ft=u[N]+f[N]-l[N],rt=u[N+1]+f[N+1]-l[N+1],St=Math.min(1,B[y]/Math.max(1e-4,it(ft,rt)));u[N]=l[N]+ft*St,u[N+1]=l[N+1]+rt*St}}let Pt=D||e.resuming?1:1-Math.exp(-r*18);e.resuming=!1;for(let h=0;h<Ot;h+=1){let m=Q[h],y=m*2;A[y]+=(u[y]-l[y]-A[y])*Pt,A[y+1]+=(u[y+1]-l[y+1]-A[y+1])*Pt;let N=Math.min(1,B[m]/Math.max(1e-4,it(A[y],A[y+1])));A[y]*=N,A[y+1]*=N}for(let h=0;h<t.length;h+=1){let m=h*2;if(e.step[h]>=0&&i.particles[h].inwardCycleY>0){let y=A[m]-e.previousOffset[m],N=A[m+1]-e.previousOffset[m+1],ft=e.step[h]*.35,rt=Math.min(1,ft/Math.max(1e-4,it(y,N)));A[m]=e.previousOffset[m]+y*rt,A[m+1]=e.previousOffset[m+1]+N*rt}o[h*3]+=A[m]/p,o[h*3+1]+=A[m+1]/Y}}// A single scratch buffer is sufficient for all sequential arc integrations.
const arcLengths=new Float64Array(33);
function Jo(e,o,t=1.46){let a=o.primaryOrb,i=Math.max(0,a.radius-xe-qt),n=e.inwardCycleX,r=e.inwardCycleY,g=Do(e.baseX,e.baseY,-n,-r,o.width,o.height,40),d=Y=>U(e.baseX,e.baseY,Y)-.5,l=e.baseX-n*g,u=F(.31,.51,Math.abs(l)/o.width),A=l+u*o.width*(.155*d(8713)-Math.sign(l)*.025),f=-o.height*.5-40,B=Math.sign(A-a.x),X=F(a.radius*.2,a.radius*2.4,Math.abs(A-a.x)),k=F(-o.height*.5,a.y+a.radius*.5,e.baseY),b=a.x+i*(B*.22*X+.17*d(8723)),C=a.y+i*(z(-.65,.63,X)+.37*d(8731)),E=z(a.x,A,.71+.19*d(8737)),v=z(-.35,1.89,k)+(.37+k*.6)*(d(8741)+d(8747)),Q=Math.max(f,a.y+a.radius*v*j(t/1.46,.5,1.5)),x=arcLengths,tt=A,I=f;for(let Y=1;Y<=32;Y+=1){let P=Y/32,V=1-P,D=V*V*A+2*V*P*E+P*P*b,K=V*V*f+2*V*P*Q+P*P*C;x[Y]=x[Y-1]+it(D-tt,K-I),tt=D,I=K}let w=U(e.baseX,e.baseY,8687)*x[32],R=1;for(;x[R]<w&&R<32;)R+=1;let p=(R-1+(w-x[R-1])/Math.max(.001,x[R]-x[R-1]))/32;return{x0:A,y0:f,x1:E,y1:Q,x2:b,y2:C,phase:p}}function Vo(e){let o={x:0,y:0,scale:1,tiltX:0,tiltY:0,time:0},t=0,a=0,i=0;function n(d,l){let u=Math.hypot(d,l)/e;i=1-F(.9,2.45,u);let A=3.4*i/(e*Math.max(.94,u));t=d*A,a=l*A}function r(){t=a=i=0}function g(d){let l=1-Math.exp(-d/(i>0?.21:.36)),u=1-Math.exp(-d/.15);o.time+=d,o.x+=(t-o.x)*l,o.y+=(a-o.y)*l,o.scale+=(1+.007*i-o.scale)*l,o.tiltX+=(o.x*.013-o.tiltX)*u,o.tiltY+=(o.y*.013-o.tiltY)*u}return{pose:o,aim:n,release:r,advance:g}}function qe(e){let o=Ge,t=ko(e),{positions:a,sizes:i,alphas:n}=t,r=Eo(t.count,t.baseParticleCount,t.particles);Oo(r,t,o.edgeDensity);let g=t.particles.map(w=>Jo(w,t,o.flowArc)),d={...t,primaryOrb:{...t.primaryOrb,x:0,y:0}},l=Je(t.count),u=Vo(t.primaryOrb.radius),A=Float64Array.from(t.particles,w=>U(w.baseX,w.baseY,419)),f=Float64Array.from(t.particles,w=>12*(.85+U(w.baseX,w.baseY,8671)*.3)*o.flowSpeed/.36),B=Float32Array.from(r.grain,w=>(w-.5)*32),X=new Float64Array(t.count).fill(NaN),k=new Float32Array(t.count*2),b=new Float32Array(t.count*2),C=null,E=null,v=0,Q=[],x={previousX:new Float32Array(t.particles.length),previousY:new Float32Array(t.particles.length),previousSize:new Float32Array(t.particles.length),previousAlpha:new Float32Array(t.particles.length),renderedVisible:new Uint8Array(t.particles.length),initialized:new Uint8Array(t.particles.length)};function tt(w,R,p){if((w==="clear"||w==="leave")&&u.release(),w==="move"&&u.aim((R-.5)*t.width,(.5-p)*t.height),w==="clear"){E=null,Q.length=0;return}if(w==="leave"){E=null;return}let Y=To((R-.5)*t.width,(.5-p)*t.height,t);if(w==="move"){E=Y;return}let P=performance.now()/1e3;Q.length>=3||Q.length&&P-Q[Q.length-1].born<.14||Q.push({...Y,born:P,age:0,seed:U(R*t.width,p*t.height,Math.floor(P*1e3))*Math.PI*2})}// Each cell samples only the slow, smooth background drift. Advection,
// spacing, the edge of the moon and user input are solved on every frame.
// Stagger samples by index to avoid recalculating the entire field at once.
const blockSize=768, bucket=0.125;
const blocks=Array.from({length:Math.ceil(t.count/blockSize)},()=>({first:0,head:0,filled:false}));
const drift=new Float64Array(t.count*18);
function sampleDrift(c, v, out, T, Z, q, lt, Ot, ht, yt, Tt, at, ut, pt) {
  let s=t.particles[c],Mt=s.concentration,Ct=j(1-Mt,0,1),ie=T*z(yt,Tt,Ct),Lt=Z*z(o.foregroundSpeed,o.backgroundSpeed,Ct),It=ie*q*Ot*ht,Xt=Lt*lt,fe=o.globalDotSize*z(2.2,2.8,Ct),se=1+F(.62,.94,s.inwardCycleOrbMask??0)*((o.orbDotSize??1)-1),Rt=z(s.phase,s.coherentPhase??s.phase,ut),ve=z(s.speed,s.coherentSpeed??s.speed,ut*.86),je=Math.sin(s.baseY*.009+v*.2*Xt+Rt)*s.amplitude*1.12*o.fieldAmount*It*at,_e=Math.cos(s.baseX*.008-v*.18*Xt+Rt*.7)*s.amplitude*1.12*o.fieldAmount*It*at,$e=Math.sin(v*ve*Xt+Rt)*s.amplitude*1.55*o.driftAmount*It*at,to=Math.cos(v*(ve*.9)*Xt+Rt*1.31)*s.amplitude*1.55*o.driftAmount*It*at,Ut=(s.hoverRadius??1.6+(1-Mt)*3.8)*o.hoverAmount*It,re=z(s.hoverSpeed??.22,.22+Ct*.06,ut*.72)*Xt,pe=Math.sin(v*re+Rt*.8),me=Math.cos(v*(re*.94)+Rt*1.1),eo=pe*Ut,oo=me*Ut,no=(s.aliveDriftX??s.inwardCycleX)*pe*Ut*.58+(s.inwardCycleNormalX??0)*me*Ut*.18,io=(s.aliveDriftY??s.inwardCycleY)*pe*Ut*.58+(s.inwardCycleNormalY??0)*me*Ut*.18,ao=z(eo,no,pt),so=z(oo,io,pt),Ye=Ut*.46*o.swayAmount,ro=Math.cos(v*(re*.7+.08)+Rt*1.9)*Ye*at,co=Math.sin(v*(re*.62+.06)+Rt*1.4)*Ye*at,Be=Ut*.26*o.tideAmount,lo=Math.sin(s.baseY*.0028+v*.12*Xt+Rt*.35)*Be*at,ho=Math.cos(s.baseX*.0025-v*.11*Xt+Rt*.42)*Be*at,J=s.baseX+$e+je+ao+ro+lo,L=s.baseY+to+_e+so+co+ho,ce=s.size*fe*se,Ie=s.alpha,Re=F(.04,.24,Mt)*(1-(s.inwardCycleOrbMask??0));ce*=z(1,1.5,Re);if((s.livingRadiusX??0)>.001){let M=(.34+T*.72)*q,S=(.72+Z*.16)*s.livingSpeed*lt,et=z(s.livingPhase,s.coherentLivingPhase??s.livingPhase,ut),G=v*S+et,dt=Math.cos(G)*s.livingRadiusX+Math.sin(G*.63+et)*s.livingRadiusY*.28,ct=Math.sin(G*.92)*s.livingRadiusY+Math.cos(G*.57+et)*s.livingRadiusX*.2,vt=s.inwardCycleX*Math.sin(G*.78+et)*s.livingRadiusX*.58,ot=s.inwardCycleY*Math.sin(G*.78+et)*s.livingRadiusX*.58,_=Math.sin(G*.41+et)*s.livingTangentAmount,Dt=Math.sin(G*.73+et)*s.livingPulse,$=z(dt,vt,pt*.58),nt=z(ct,ot,pt*.58);J+=($+s.livingTangentX*_*at)*M,L+=(nt+s.livingTangentY*_*at)*M,ce*=1+Dt}if((s.microRadiusX??0)>.001){let M=z(s.microPhase,s.coherentMicroPhase??s.microPhase,ut),S=v*s.microSpeed*(.82+Z*.18)*lt+M,et=(.68+T*.32)*(.76+q*.34),G=Math.cos(S)*s.microRadiusX+Math.sin(S*.47+M)*s.microRadiusY*.34,dt=Math.sin(S*.88)*s.microRadiusY+Math.cos(S*.53+M)*s.microRadiusX*.28,ct=s.inwardCycleX*Math.sin(S*.74+M)*s.microRadiusX*.48,vt=s.inwardCycleY*Math.sin(S*.74+M)*s.microRadiusX*.48;J+=z(G,ct,pt*.62)*et,L+=z(dt,vt,pt*.62)*et}if((s.wanderRadiusX??0)>.001){let M=v*s.wanderSpeed+s.wanderPhase,S=(.68+T*.32)*(.76+q*.34)*.1;J+=Math.sin(M)*s.wanderRadiusX*S,L+=Math.cos(M*.87+s.wanderPhase)*s.wanderRadiusY*S}if((s.aliveRadius??0)>.001){let M=s.alivePhase??Rt,S=v*s.aliveSpeed*(.86+Z*.18)*lt+M,et=Math.sin(S),G=Math.cos(S*.73+M),dt=(.72+T*.42)*(.78+q*.32),ct=s.aliveRadius*dt;J+=s.aliveDriftX*et*ct+s.inwardCycleNormalX*G*ct*.24*at,L+=s.aliveDriftY*et*ct+s.inwardCycleNormalY*G*ct*.24*at}
  drift[out] = J;
  drift[out+1] = L;
  drift[out+2] = ce;
}
let samples=0;
function I(w,R){let p=j(R||.016666666666666666,.008333333333333333,adaptive.level===2?1/12:1/24);v+=p,u.advance(p);let Y=E,P=Math.max(0,o.hoverEaseIn??.3),V=Math.max(0,o.hoverRelease??.3);if(Y)if(!C)C={x:Y.x,y:Y.y,vx:0,vy:0,release:P<=1e-4?1:0,exiting:!1};else{let c=C;c.exiting=!1;let s=1-Math.exp(-p/.09),Mt=(Y.x-c.x)*s,Ct=(Y.y-c.y)*s;c.x+=Mt,c.y+=Ct,c.vx=Mt/p,c.vy=Ct/p,c.release=P<=1e-4?1:Math.min(1,c.release+p/P)}else if(C){let c=C;c.exiting=!0,V<=1e-4?C=null:(c.release-=p/V,c.vx*=Math.exp(-p/.09),c.vy*=Math.exp(-p/.09),c.release<=0&&(C=null))}let D=C,K=t.width/2,W=t.height/2,H=24,T=.16+(o.globalMotion??1)*.84,Z=o.globalSpeed??1,q=.22+(o.localMotion??1)*.78,lt=o.localSpeed??1,Yt=o.flowSpeed??1,xt=j(o.dotProtection??0,0,1.8),st=j(o.hoverSpacing??1.2,0,1.8),pt=j(st/1.8,0,1),Ot=1-j(xt*.1,0,.18),ht=1-j(st*.14,0,.24),at=1-j(pt*.7,0,.7),ut=j((o.motionCohesion??1.12)/1.8,0,1),Tt=.18+(o.backgroundMotion??1)*.82,yt=.18+(o.foregroundMotion??1)*.82,gt={speed:o.rippleSpeed??200,width:Math.max(1,o.rippleWidth??80),strength:Math.max(0,o.rippleStrength??6),life:Math.max(.05,o.rippleLife??2.1),spread:Math.max(0,o.rippleSpread??0),ease:j(o.rippleEaseOut??.8,.05,1)},Bt=Q,Kt=performance.now()/1e3;for(let c=Bt.length-1;c>=0;c-=1){let s=Bt[c];if(s.age=Kt-s.born,s.age>=gt.life){Bt.splice(c,1);continue}let Mt=gt.speed*s.age;s.inner2=Math.max(0,Mt*.82-gt.speed*.04-gt.width)**2,s.outer2=(Mt*1.18+gt.width)**2}let Ht=Bt.length||D?w:null,Pt=Ht?Ht.width/t.width:1,h=Ht?Ht.height/t.height:1,m=D?it(D.vx*Pt,D.vy*h):0,y=Math.min(30,m*.12)*F(4,42,m)*j((o.hoverAmount??.16)/.16,0,2),N=m>0?D.vx/m*y:0,ft=m>0?D.vy/m*y:0,rt=96*(o.hoverReach??1),St=t.primaryOrb.radius-xe-qt,Et=Math.pow(So,p*60),At=Math.pow(Co,p*60),Ft=D&&!D.exiting&&y>0;samples++;
let i0=0,i1=0,i2=0,i3=0,i4=0,i5=0,w0=0,w1=0,w2=0,w3=0,w4=0,w5=0;
let cached=false;
for(let c=0;c<t.particles.length;c+=1){
  const cell=c*18;
  if(c%blockSize===0){
    const group=c/blockSize, block=blocks[group];
    // Warm up one block at a time after the first frames. No first-frame
    // cost for generating an entire animation ahead of the visible frame.
    cached=group<samples-3;
    if(cached){
      let fill=0;
      if(!block.filled){
        block.first=v-2*bucket;
        block.filled=true;
        fill=6;
      }else if(v>block.first+3*bucket){
        block.first+=bucket;
        block.head=(block.head+1)%6;
        fill=1;
      }
      const end=Math.min(t.count,c+blockSize);
      for(let knot=6-fill;knot<6;knot++){
        const atTime=block.first+knot*bucket;
        const col=((block.head+knot)%6)*3;
        for(let id=c;id<end;id++) sampleDrift(id,atTime,id*18+col,T,Z,q,lt,Ot,ht,yt,Tt,at,ut,pt);
      }
      // Six equally spaced samples of an analytic motion curve. The
      // interpolation weights and ring offsets are shared by the block.
      const u=(v-block.first)/bucket-2;
      const a=u+2,b=u+1,d=u-1,e=u-2,f=u-3;
      w0=-b*u*d*e*f/120;w1=a*u*d*e*f/24;w2=-a*b*d*e*f/12;
      w3=a*b*u*e*f/12;w4=-a*b*u*d*f/24;w5=a*b*u*d*e/120;
      const slot=block.head;
      i0=3*slot;i1=3*((slot+1)%6);i2=3*((slot+2)%6);
      i3=3*((slot+3)%6);i4=3*((slot+4)%6);i5=3*((slot+5)%6);
    }
  }
  const s=t.particles[c],Mt=s.concentration,Ct=j(1-Mt,0,1),Lt=Z*z(o.foregroundSpeed,o.backgroundSpeed,Ct);
  const Re=F(.04,.24,Mt)*(1-(s.inwardCycleOrbMask??0));
  let J,L,ce,Ie=s.alpha;
  if(!cached) {
    sampleDrift(c,v,cell,T,Z,q,lt,Ot,ht,yt,Tt,at,ut,pt);
    J=drift[cell];L=drift[cell+1];ce=drift[cell+2];
  } else {
    J=drift[cell+i0]*w0+drift[cell+i1]*w1+drift[cell+i2]*w2+drift[cell+i3]*w3+drift[cell+i4]*w4+drift[cell+i5]*w5;
    L=drift[cell+i0+1]*w0+drift[cell+i1+1]*w1+drift[cell+i2+1]*w2+drift[cell+i3+1]*w3+drift[cell+i4+1]*w4+drift[cell+i5+1]*w5;
    ce=drift[cell+i0+2]*w0+drift[cell+i1+2]*w1+drift[cell+i2+2]*w2+drift[cell+i3+2]*w3+drift[cell+i4+2]*w4+drift[cell+i5+2]*w5;
  }
let ge=1,Jt=0,De=0,Nt=!1,Fe=!1,we=0,Xe=f[c],ke=s.inwardCycleY>0;if(ke&&(s.inwardCycleSpan??0)>.001){Jt=1-F(.22,.5,s.inwardCycleOrbMask);let M=g[c],S=X[c];Number.isFinite(S)||(S=M.phase);let et=x.initialized[c]?it(x.previousX[c]-t.primaryOrb.x,x.previousY[c]-t.primaryOrb.y):1/0;S>=1&&et<=St+.001&&(S=0);let G=2*((1-S)*(M.x1-M.x0)+S*(M.x2-M.x1)),dt=2*((1-S)*(M.y1-M.y0)+S*(M.y2-M.y1)),ct=it(G*w.width/t.width,dt*w.height/t.height);we=Math.min(1-S,Xe*p/Math.max(1,ct)),S+=we,X[c]=S,De=S;let vt=F(.8,1,S)*Jt;ge=z(1,1/z(1,1.5,Re),vt),Fe=S<.08;let ot=S,_=1-ot;J+=_*_*M.x0+2*_*ot*M.x1+ot*ot*M.x2-s.baseX,L+=_*_*M.y0+2*_*ot*M.y1+ot*ot*M.y2-s.baseY}
let Gt=0,Wt=0;if(Ft&&Math.abs(D.x-J)*Pt<rt&&Math.abs(D.y-L)*h<rt||k[c*2]||k[c*2+1]||b[c*2]||b[c*2+1]){let M=c*2,S=k[M],et=k[M+1],G=0,dt=0,ct=A[c];if(D&&!D.exiting&&y>0&&rt>0&&(s.inwardCycleOrbMask??0)<.3){let fo=D.x-J,po=D.y-L,mo=it(fo*Pt,po*h),Ee=(1-F(0,rt,mo))*(.25+ct*.75)*F(0,1,D.release??1);G=N*Ee,dt=ft*Ee}let _=4/(!D||D.exiting||G===0&&dt===0?Math.max(.18,V*(.55+ct*.15)):Math.max(.08,P*(.4+ct*.45))),Dt=Math.exp(-_*p),$=S-G,nt=et-dt,wt=b[M]+_*$,bt=b[M+1]+_*nt,Qt=G+($+wt*p)*Dt,Zt=dt+(nt+bt*p)*Dt;k[M]=Qt,k[M+1]=Zt,b[M]=(b[M]-_*wt*p)*Dt,b[M+1]=(b[M+1]-_*bt*p)*Dt,Gt=Qt-S,Wt=Zt-et,J+=Qt,L+=Zt}let O=t.primaryOrb;if(x&&O&&ke){let M=x.previousX[c],S=x.previousY[c];Nt=x.initialized[c]===1;let et=M>-K-H&&M<K+H&&S>-W-H&&S<W+H,G=J>-K-H&&J<K+H&&L>-W-H&&L<W+H,dt=it(M-O.x,S-O.y)<O.radius*.9,ct=it(J-O.x,L-O.y)<O.radius*.9,vt=Nt?it(J-M-Gt,L-S-Wt):0;if(Nt&&et&&G&&!dt&&!ct&&vt>86&&s.baseY>O.y-O.radius*.18){let $=O.x-M,nt=O.y-S,wt=Math.max(1,it($,nt)),bt=Math.min(vt,(1.2+Lt*.25+Yt*.35)*p*60);J=M+$/wt*bt,L=S+nt/wt*bt}if(Nt&&O){let $=it(J-O.x,L-O.y)/O.radius;if($<1.5&&$>.85){let nt=J-M-Gt,wt=L-S-Wt,bt=it(nt,wt),Qt=(1.8+F(1.05,1.5,$)*2.4)*p*60;if(bt>Qt){let Zt=Qt/bt;J=M+nt*Zt+Gt,L=S+wt*Zt+Wt}}}let _=Math.max(0,O.radius-xe-qt);if(Nt){let $=it(M-O.x,S-O.y),nt=it(J-O.x,L-O.y);if($<O.radius&&nt>_&&(Jt<.001||De>.12||nt<O.radius*1.42)){let bt=_/Math.max(1e-4,nt);J=O.x+(J-O.x)*bt,L=O.y+(L-O.y)*bt}}if((s.inwardCycleOrbMask??0)>.44&&Jt<.22){let $=J-O.x,nt=L-O.y,wt=it($,nt),bt=_;if(wt>bt){let Qt=bt/Math.max(1e-4,wt);J=O.x+$*Qt,L=O.y+nt*Qt}}if(Nt&&Jt>.001&&x.renderedVisible[c]&&et&&G&&!dt){let $=J-M-Gt,nt=L-S-Wt,wt=it($*w.width/t.width,nt*w.height/t.height),bt=Xe*p;if(wt>bt){let Qt=bt/wt;X[c]-=we*(1-Qt),J=M+$*Qt+Gt,L=S+nt*Qt+Wt}}x.previousX[c]=J,x.previousY[c]=L,x.initialized[c]=1}a[c*3]=J,a[c*3+1]=L,a[c*3+2]=0;let le=O?it(J-O.x,L-O.y):9999;if(O&&le>=O.radius){let M=L-(k?.[c*2+1]??0);ce=vo(M,t.height,s,o),ge=1}Ie=s.alpha;let Ao=o.globalDotSize*4.4,Qe=ce,uo=Math.min(o.globalDotSize*yo,Qe),kt=Math.min(Qe*ge,Ao);r.reservedSize[c]=kt;let Vt=Ie;if(x&&O){let M=J>-K-H&&J<K+H&&L>-W-H&&L<W+H,S=J>-K&&J<K&&L>-W&&L<W,et=J<-K+34||J>K-34||L<-W+34||L>W-34,G=le<O.radius,dt=Vt>.001&&kt>.05,ct=x.renderedVisible[c]===1;if(Nt&&ct&&M&&!G&&!Fe){let ot=x.previousSize[c],_=x.previousAlpha[c];if(ot>.05){let Dt=Jt>.001?Math.max(ot*Et,uo):ot*.94,$=ot*(Jt>.001?At:1.12);kt=j(kt,Dt,$)}dt||(kt=Math.max(kt,ot*.9)),Vt=Math.max(Vt,_*.97)}let vt=o.globalDotSize*2.64;Nt&&!ct&&kt>vt&&(kt=vt),Nt&&Jt>.001&&!ct&&S&&!et&&!G&&(Vt=0,kt=0)}if(x&&O){let M=J>-K&&J<K&&L>-W&&L<W,S=le<O.radius;x.previousSize[c]=kt,x.previousAlpha[c]=Vt,x.renderedVisible[c]=Vt>.001&&kt>.05&&M&&!S?1:0}if(i[c]=kt,n[c]=Vt,Bt.length&&gt.strength>0&&kt>.05&&Vt>.001&&Pt>0&&h>0){let M=O?Math.max(0,le-O.radius-qt)*Math.min(Pt,h):gt.strength*2,S=F(0,gt.strength*2,M);if(S>0){let et=s.rippleRank,G=0,dt=0;for(let ot of Bt){let _=(J-ot.x)*Pt,Dt=(L-ot.y)*h,$=_*_+Dt*Dt;if($<ot.inner2||$>ot.outer2||$<1e-4)continue;let nt=Math.sqrt($),wt=Qo(nt,ot.age,et,Math.atan2(Dt,_),ot.seed,gt);G+=_/nt*wt,dt+=Dt/nt*wt}let ct=it(G,dt),vt=S*Math.min(1,gt.strength/Math.max(1e-4,ct));a[c*3]+=G*vt/Pt,a[c*3+1]+=dt*vt/h}}}for(let c=t.baseParticleCount;c<t.count;c++)n[c]*=r.edgeVisibility[c];let mt=t.primaryOrb;for(let c=0;c<t.count;c++){if(!n[c])continue;let s=c*3,Mt=a[s]-mt.x,Ct=a[s+1]-mt.y,Lt=F(mt.radius+22,mt.radius+110,it(Mt,Ct))*(.13+.87*F(-220,95,Ct));if(!Lt)continue;let It=t.particles[c],Xt=It.wanderPhase+v*.32*It.wanderSpeed;a[s]+=5.4*Lt*Math.sin(Xt),a[s+1]+=3.7*Lt*Math.cos(Xt*.81+It.phase)}Lo(a,t,B),(r.globalSize!==o.globalDotSize||r.upperSize!==o.upperDotSize)&&(r.requestedAmount=void 0,r.globalSize=o.globalDotSize,r.upperSize=o.upperDotSize),r.time=v,Uo(r,a,i,n,d,w,p,o.dotSpacing,o.dotOrder),adaptive.level===2?l.smoothing.fill(0):Ve(l,a,i,n,d.primaryOrb,w,t,p,o.absorption*(adaptive.level?.32:1),o.orbSolidFill)}return{advance:I,input:tt,data:t,smoothing:l.smoothing,pose:u.pose}}function zo(e,o){let t;try{t=e.getContext("webgl2",{antialias:!0,depth:!1,alpha:!0})}catch{}if(!t)return Te(e,o);e.addEventListener("webglcontextlost",()=>self.postMessage("fallback"));let{data:a,pose:i}=o,{width:n,height:r,primaryOrb:g}=a;function d(T,Z){let q=t.createProgram();for(let[lt,Yt]of[[t.VERTEX_SHADER,T],[t.FRAGMENT_SHADER,Z]]){let xt=t.createShader(lt);if(t.shaderSource(xt,Yt),t.compileShader(xt),!t.getShaderParameter(xt,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(xt));t.attachShader(q,xt),t.deleteShader(xt)}if(t.linkProgram(q),!t.getProgramParameter(q,t.LINK_STATUS))throw Error(t.getProgramInfoLog(q));return t.useProgram(q),t.uniform3f(t.getUniformLocation(q,"uColor"),217/255,252/255,232/255),t.uniform2f(t.getUniformLocation(q,"uWorld"),n,r),q}let l=d(`
    attribute vec2 unit;
    uniform vec2 uWorld;
    uniform float radius;
    uniform vec2 centre;
    void main() {
      gl_Position = vec4((unit * radius + centre) * 2.0 / uWorld, 0.0, 1.0);
    }
  `,`
    precision highp float;
    uniform vec3 uColor;
    void main() { gl_FragColor = vec4(uColor, 1.0); }
  `),u=t.getUniformLocation(l,"radius"),A=t.getUniformLocation(l,"centre"),f=[0,0];for(let T=0;T<=512;T++)f.push(Math.cos(T*Math.PI/256),Math.sin(T*Math.PI/256));let B=t.createVertexArray();t.bindVertexArray(B),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array(f),t.STATIC_DRAW);let X=t.getAttribLocation(l,"unit");t.enableVertexAttribArray(X),t.vertexAttribPointer(X,2,t.FLOAT,!1,0,0);let k=T=>{t.useProgram(l),t.bindVertexArray(B),t.uniform1f(u,T),t.uniform2f(A,i.x,i.y),t.drawArrays(t.TRIANGLE_FAN,0,514)},b=d(`
    precision highp float;
    attribute vec3 mark;
    uniform vec2 uWorld, centre;
    uniform float radius, pixelScale;
    varying float diameter;
    void main() {
      float scale = radius / 166.0;
      gl_Position = vec4(2.0 * (centre + mark.xy * scale) / uWorld, 0.0, 1.0);
      diameter = mark.z * scale * pixelScale;
      gl_PointSize = diameter + 1.6;
      if (diameter < 0.025) gl_Position.xy = vec2(3.0);
    }
  `,`
    precision highp float;
    varying float diameter;
    void main() {
      // Geometric pixel coverage only. Tiny marks can be smaller than one pixel.
      float d = length(gl_PointCoord - 0.5) * (diameter + 1.6);
      float r = 0.5 * diameter;
      float coverage = min(smoothstep(-0.56, 0.56, r - d), 3.141593 * r * r);
      gl_FragColor = vec4(0.071, 0.090, 0.094, coverage);
    }
  `),C=t.createVertexArray();t.bindVertexArray(C);let E=he(),v=E.vertices.length/3,Q=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,Q),t.bufferData(t.ARRAY_BUFFER,E.vertices.byteLength,t.STREAM_DRAW);let x=t.getAttribLocation(b,"mark");t.enableVertexAttribArray(x),t.vertexAttribPointer(x,3,t.FLOAT,!1,0,0);let tt=t.getUniformLocation(b,"centre"),I=t.getUniformLocation(b,"pixelScale"),w=t.getUniformLocation(b,"radius");function R(T,Z){t.bindBuffer(t.ARRAY_BUFFER,Q),t.bufferSubData(t.ARRAY_BUFFER,0,Ae(E,i)),t.useProgram(b),t.bindVertexArray(C),t.uniform2f(tt,i.x,i.y),t.uniform1f(w,T),t.uniform1f(I,Z),t.drawArrays(t.POINTS,0,v)}let p=d(Le,Ue),Y=t.createVertexArray();t.bindVertexArray(Y);let P=new Float32Array(a.count*4),V=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,V),t.bufferData(t.ARRAY_BUFFER,P.byteLength,t.STREAM_DRAW);for(let[T,Z,q]of[["position",2,0],["aSize",1,2],["aSmoothing",1,3]]){let lt=t.getAttribLocation(p,T);t.enableVertexAttribArray(lt),t.vertexAttribPointer(lt,Z,t.FLOAT,!1,16,q*4)}let D=t.getUniformLocation(p,"uPixelRatio"),K=t.getUniformLocation(p,"uWorldToCss"),W=t.getUniformLocation(p,"uOrb"),H=t.getUniformLocation(p,"uZoom");return t.clearColor(18/255,23/255,24/255,1),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA),T=>{let Z=Math.round(T.width*T.dpr),q=Math.round(T.height*T.dpr);(e.width!==Z||e.height!==q)&&(e.width=Z,e.height=q),t.viewport(0,0,Z,q),t.clear(t.COLOR_BUFFER_BIT);let lt=g.radius*i.scale;k(lt),t.useProgram(p),t.bindVertexArray(Y),t.uniform1f(D,T.dpr),t.uniform3f(W,i.x,i.y,lt),t.uniform1f(H,i.scale),t.uniform2f(K,T.width/n,T.height/r);let Yt=Ne(o,P);if(Yt&&(t.bindBuffer(t.ARRAY_BUFFER,V),t.bufferSubData(t.ARRAY_BUFFER,0,P,0,Yt*4),t.drawArrays(t.POINTS,0,Yt)),k(lt-10),R(lt,Math.min(Z/n,q/r)),t.isContextLost())throw Error("Lost WebGL context")}}// The existing physics continue to run. This short-lived stage changes
// only the coordinates and diameters passed to the renderer.
let opening=null;
function setWave(sim,pace=1,lead=0){
  const n=sim.data.count;
  opening={time:lead,pace,born:false,
    start:new Float32Array(n),speed:new Float32Array(n),distance:new Float32Array(n),
    oldPos:new Float32Array(n*3),oldSize:new Float32Array(n),oldJoin:new Float32Array(n)};
}
function noiseWave(i){
  let x=Math.imul(i+8527,0x9e3779b1);
  x^=x>>>16;x=Math.imul(x,0x85ebca6b);x^=x>>>13;
  return (x>>>0)/4294967296;
}
function riseWave(t){
  if(t<=0)return 0;
  if(t>=1)return 1;
  return t*t*(3-2*t);
}
function moonMarks(marks){
  if(!opening)return marks;
  for(let i=0;i<marks.length;i+=3){
    const y=marks[i+1],x=marks[i];
    const delay=.06+.52*(y+300)/540+.027*Math.sin(x*.019)+.13*noiseWave(i+950);
    const f=riseWave((opening.time-delay)/.49);
    const lift=3.1*(1-f);
    // Keep the marks exactly inside the disk as it gains its shading.
    const bottom=Math.sqrt(Math.max(0,166*166-x*x));
    marks[i+1]=Math.max(-bottom+marks[i+2]*.5,y-lift);
    marks[i+2]*=f;
  }
  return marks;
}
function openingFrame(sim,paint,size,dt){
  const w=opening;
  if(!w)return paint(size);
  const {positions:p,sizes:s,count:n}=sim.data;
  if(w.born)w.time+=Math.min(.075,Math.max(0,dt))*w.pace;
  if(w.time>=1.43){
    opening=null;
    paint(size);
    self.postMessage("wave-done");
    return;
  }
  const joins=sim.smoothing;
  w.oldPos.set(p);w.oldSize.set(s);w.oldJoin.set(joins);
  if(!w.born){
    w.born=true;
    const px=1400/size.width;
    for(let i=0;i<n;i++){
      const x=p[3*i],y=p[3*i+1],id=originalWaveIndex?originalWaveIndex[i]:i;
      // Broad upward progression, soft neighbouring clusters and fixed
      // per-dot offsets. No common hard edge, no animation of opacity.
      const level=Math.min(1,Math.max(0,(y+300)/525));
      const arc=.047*Math.sin(x*.010+y*.004)+.024*Math.sin(.024*x-.013*y);
      w.start[i]=.02+.56*level+arc+.174*noiseWave(id);
      w.speed[i]=1/(.472+.119*noiseWave(id+57060));
      w.distance[i]=(8.4+5.6*noiseWave(id+37179))*Math.min(1.47,Math.pow(px,.62));
    }
  }
  try{
    for(let i=0;i<n;i++){
      if(s[i]<=0)continue;
      const t=(w.time-w.start[i])*w.speed[i];
      if(t>=1)continue;
      const f=riseWave(t);
      const u=Math.max(0,t);
      p[3*i+1]-=w.distance[i]*(1-u)*(1-u)*(1+.75*u);
      s[i]*=f;joins[i]*=f;
    }
    paint(size);
  }finally{
    p.set(w.oldPos);s.set(w.oldSize);joins.set(w.oldJoin);
  }
}
// One animation loop per surface. An early visibility or resize event
// must never paint a completed field before the entry signal arrives.
let simulation, paintFrame, viewport;
let active = false, waiting = false, frame = 0, last = 0, next = 0, painted = false;

// Some engines support OffscreenCanvas but lack a worker refresh clock.
let nativeFrame = typeof self.requestAnimationFrame === "function" &&
                  typeof self.cancelAnimationFrame === "function";
function failed() {
  active = false;
  paintFrame = null;
  self.postMessage("fallback");
}
function tick(now) {
  try { draw(now); } catch { failed(); }
}
function queueFrame() {
  if (!active || !paintFrame || waiting || frame) return;
  if (nativeFrame) {
    try { frame = self.requestAnimationFrame(tick); return; }
    catch { nativeFrame = false; }
  }
  const delay = Math.min(1000/24, Math.max(0, next - performance.now()));
  frame = setTimeout(() => tick(performance.now()), Math.ceil(delay));
}
// The reduced mode draws at 24 Hz, solving two display intervals at once.
// Hold two snapshots only while needed. Midpoints are computed from the same
// paths, never across a wrap, resize or pointer impulse.
let tween=null, pendingHalf=false, halfDt=0, responsiveUntil=0, lastLevel=0;
const poseKeys=["time","x","y","scale","tiltX","tiltY"];
function cancelTween(){
  if(pendingHalf)restoreNext();
  halfDt=0;
}
function restoreNext(){
  const data=simulation.data;
  data.positions.set(tween.p);
  data.sizes.set(tween.s);
  data.alphas.set(tween.a);
  Object.assign(simulation.pose,tween.pose);
  pendingHalf=false;
}
function advanceFrame(dt,now){
  const level=adaptive.level;
  if(lastLevel!==level){
    cancelTween();
    if(level!==2)tween=null;
    lastLevel=level;
  }
  const moving=level===2 && !opening && now>responsiveUntil && dt>0 && dt<.085;
  if(!moving){
    cancelTween();
    simulation.advance(viewport,dt||1/60);
    return;
  }
  if(pendingHalf){
    restoreNext();
    halfDt=dt;
    return;
  }
  const {positions:p,sizes:s,alphas:a,count:n}=simulation.data;
  if(!tween)tween={p:new Float32Array(p.length),s:new Float32Array(n),
    a:new Float32Array(n),pose:{}};
  const h=tween;
  h.p.set(p);h.s.set(s);h.a.set(a);
  Object.assign(h.pose,simulation.pose);
  simulation.advance(viewport,Math.min(1/12,halfDt?halfDt+dt:2*dt));
  for(let i=0;i<n;i++){
    const j=i*3, px=p[j], py=p[j+1], size=s[i], alpha=a[i];
    const dx=h.p[j]-px,dy=h.p[j+1]-py;
    if(dx*dx+dy*dy<324){
      p[j]=px+.5*dx; p[j+1]=py+.5*dy;
      s[i]=(size+h.s[i])*.5;
      a[i]=(alpha+h.a[i])*.5;
    }
    h.p[j]=px;h.p[j+1]=py;h.s[i]=size;h.a[i]=alpha;
  }
  for(const key of poseKeys){
    const next=simulation.pose[key];
    simulation.pose[key]=(next+h.pose[key])*.5;
    h.pose[key]=next;
  }
  pendingHalf=true;
}
function surfaceSize(){
  const level=adaptive.level;
  if(!level && !viewport.direct2D)return viewport;
  const {width,height,dpr}=viewport;
  const maxPixels=level<2?1500000:930000;
  const ceiling=viewport.direct2D?[1.3,1.15,1][level]:(level===1?1.5:1.15);
  return {width,height,dpr:Math.min(dpr,ceiling,
    Math.sqrt(maxPixels/(width*height)))};
}
function draw(now) {
  frame=0;
  if(!active||waiting||!paintFrame)return;
  if(!last||now>=next-1){
    const period=adaptive.level===2?1000/24:1000/30;
    const start=performance.now(), intro=!!opening;
    const dt=last?(now-last)/1000:0;
    advanceFrame(dt,start);
    openingFrame(simulation,paintFrame,surfaceSize(),dt);
    next=!last||now-next>=period?now+period:next+period;
    last=now;
    if(!painted){
      painted=true;
      self.postMessage("ready");
    }else if(!intro){
      adaptive.observe(start,period);
      if(adaptive.level===3){failed();return}
    }
  }
  queueFrame();
}
async function handle({data: msg}) {
  switch (msg.type) {
    case "init":
      viewport = msg.size;
      // Use the deadline timer at the actual paint rate on touch WebKit.
      // Avoid registering and cancelling a display callback on each flick.
      if(viewport.direct2D)nativeFrame=false;
      active = true;
      waiting = !!msg.wave;
      try {
        simulation = qe(await We(msg.buffer));
        paintFrame = msg.size.direct2D ? Te(msg.canvas, simulation) : zo(msg.canvas, simulation);
        if (waiting) self.postMessage("wave-ready");
        else queueFrame();
      } catch {
        self.postMessage("fallback");
      }
      break;
    case "begin":
      if (!waiting || !simulation) break;
      waiting = false;
      if (msg.wave) setWave(simulation, msg.pace || 1, msg.lead || 0);
      queueFrame();
      break;
    case "finish-wave":
      if (waiting) {
        waiting = false;
        queueFrame();
      }
      if (opening) {
        opening = null;
        if (paintFrame && painted && active) paintFrame(surfaceSize());
      }
      break;
    case "resize":
      if(viewport && (viewport.width!==msg.size.width||viewport.height!==msg.size.height)){
        adaptive.clear();cancelTween();
      }
      viewport = msg.size;
      simulation?.input("clear");
      if (!active && painted && paintFrame) paintFrame(surfaceSize());
      break;
    case "active":
      if (active === msg.active) break;
      active = msg.active;
      adaptive.clear();
      if(active)cancelTween();
      last = next = 0;
      simulation?.input("clear");
      if (!active && frame) {
        if (nativeFrame) self.cancelAnimationFrame(frame);
        else clearTimeout(frame);
        frame = 0;
      }
      queueFrame();
      break;
    default:
      if (active){
        if(msg.type==="click"||msg.type==="move")responsiveUntil=performance.now()+240;
        simulation?.input(msg.type,msg.x,msg.y);
      }
  }
}
self.onmessage = event => handle(event).catch(failed);
})();
