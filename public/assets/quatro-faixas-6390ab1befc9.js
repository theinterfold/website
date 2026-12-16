// Interfold / Participate. Four axes, guide filter and hash from snstiago/Pontilhismo d964fc4 (v92).
const FIELD_W=384,FIELD_H=216;
const FLOW_BANDS = [
  { ax: -180, ay: 105, bx: 1030, by: 485, widthA: 138, widthB: 78 },
  { ax: 2100, ay: 40, bx: 930, by: 520, widthA: 195, widthB: 82 },
  { ax: 2100, ay: 875, bx: 560, by: 400, widthA: 184, widthB: 66 },
  { ax: -180, ay: 1045, bx: 1080, by: 590, widthA: 218, widthB: 58 },
].map((band, id) => {
  const dx = band.bx - band.ax;
  const dy = band.by - band.ay;
  const length = Math.hypot(dx, dy) || 1;
  return { ...band, id, dx: dx / length, dy: dy / length };
});

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(a, b, value) {
  const t = clamp01((value - a) / (b - a || 1));
  return t * t * (3 - 2 * t);
}

// Stable coordinate hash. Reloading produces the same field and no random values
// are generated during animation.
function hash01(x, y, salt = 0) {
  let n = Math.imul((x + 8191) | 0, 0x1f123bb5);
  n ^= Math.imul((y + 131071) | 0, 0x5f356495);
  n ^= Math.imul((salt + 524287) | 0, 0x6c8e9cf5);
  n ^= n >>> 15;
  n = Math.imul(n, 0x2c1b3c6d);
  n ^= n >>> 12;
  n = Math.imul(n, 0x297a2d39);
  n ^= n >>> 15;
  return (n >>> 0) / 4294967296;
}

// Transfer the ink between two faces of a fold in a short overlap. The
// underlying field defines the silhouette, including both shallow folded tips.
function separations(raw) {
  const out=FLOW_BANDS.map(()=>new Float32Array(raw.length));
  // Evaluate the two sides from the interior of each face. This preserves
  // the guide's straight creases without cutting off a moving dot in one frame.
  function tone(x,y){
    const u=Math.max(0,Math.min(383,Math.floor(x/5))),v=Math.max(0,Math.min(215,Math.floor(y/5)));
    const i=u+v*384;
    return raw[i];
  }
  for(let j=0;j<216;j++)for(let k=0;k<384;k++){
    const i=j*384+k,x=k*5+2.5,y=j*5+2.5;
    const top=264+.225*x, bottom=Math.max(253+.41*x,136+.508*x);
    // Keep the full tip of the rising diagonal on the lower-right stream.
    // The overlap is outside its visible crease, never across its centre.
    const face=smoothstep(top-10,top+2,y)*(1-smoothstep(bottom-3,bottom+11,y));
    const front=smoothstep(316,404,x)*smoothstep(top-10,top-6.5,y)*(1-smoothstep(bottom+7.5,bottom+11,y));
    const split=x<574?512:(top+bottom)*.5;
    const lower=smoothstep(split-15,split+15,y);
    const right=smoothstep(876,1030,x);
    // Ease the last few rows into the joint without a notch on the left edge.
    const up=54+.242*x,base=291+.18*x-17.5*smoothstep(205,395,x);
    let a=tone(x,Math.max(up+16,Math.min(y,(x<573?base:top)-16)));
    a*=smoothstep(up-4,up+4,y)*(1-smoothstep(base-4,base+4,y)*(1-smoothstep(550,604,x)));
    if(x>550)a*=1-smoothstep(bottom-6,bottom+6,y);
    const first=902-.515*x,last=851-.289*x;
    const b=tone(x,Math.min(Math.max(y,first+15),Math.min(last,top)-15))
            *smoothstep(first-5,first+5,y)*(1-smoothstep(last-6,last+6,y));
    const c=tone(Math.max(590,x),Math.min(Math.max(y,top+17),bottom-17));
    const crease=839-.204*x,tip=551+.026*x;
    const keep=smoothstep(crease-4,crease+4,y);
    let z=Math.max(y,tip+15);
    if(x>575&&x<1190)z=Math.max(z,bottom+14);
    const under=(1-keep)*tone(x,Math.min(z,crease-16))+keep*tone(x,Math.max(z,crease+16));
    const d=(under*(1-smoothstep(853,935,x))+smoothstep(853,935,x)*tone(x,z))*smoothstep(tip-4,tip+4,y);
    out[0][i]=a*(1-front)*(1-lower)*(1-right);
    out[1][i]=b*(1-front)*(1-lower)*right*.92;
    out[2][i]=c*face*smoothstep(410,450,x);
    out[3][i]=d*(1-front)*lower*(1-smoothstep(1080,1190,x));
  }
  return out;
}
function makeFlow(raw,tile){
  const sinLUT=Float32Array.from({length:2048},(_,i)=>Math.sin(i*Math.PI/1024)),q=1024/Math.PI;
  const maps=separations(Float32Array.from(raw,v=>v/255));
  const g={W:112,H:52,N:112*52,x:[],y:[]};
  for(let i=0;i<g.N;i++){
    g.x[i]=(i%g.W)+.5+(tile[3*i]-128)/64;
    g.y[i]=Math.floor(i/g.W)+.5+(tile[3*i+1]-128)/64;
  }
  const bounds=maps.map((map,k)=>{
    const {ax,ay,dx,dy}=FLOW_BANDS[k];
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
    for(let i=0;i<map.length;i++)if(map[i]>.0001){
      let x=(i%384)*5+2.5-ax,y=Math.floor(i/384)*5+2.5-ay;
      const u=x*dx+y*dy,v=y*dx-x*dy;
      l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v);
    }
    return {l:l-16,r:r+16,b:b-16,t:t+16};
  });
  let points=new Float32Array(0),runs=[],pitch;
  function fit(spacing){
    if(spacing===pitch)return;
    pitch=spacing;runs=[];
    let n=0;
    for(let k=0;k<4;k++){
      const {l,r,b,t}=bounds[k],band=FLOW_BANDS[k],period=pitch*g.W;
      const rows=[];
      for(let i=0;i<g.N;i++){
        const u=(g.x[i]*((k&1)?-1:1)+g.W+27.1*k)%g.W*pitch;
        for(let v=b+(g.y[i]*(k>=2?-1:1)+g.H+9*k)%g.H*pitch;v<t;v+=g.H*pitch){
          rows.push(u,band.ax+band.dx*l-band.dy*v,band.ay+band.dy*l+band.dx*v,
            hash01(k,i,11),(.969+hash01(k,i,41)*.062)*(.28+.72*tile[3*i+2]/200));
        }
      }
      n+=Math.ceil((r-l)/period)*rows.length/5;
      runs.push({band,period,length:r-l,data:new Float32Array(rows),map:maps[k]});
    }
    points=new Float32Array((n+8)*4);
  }
  // Constant phase in the original axes. No velocity integration or particle
  // collisions, so a very late frame costs exactly the same as the first one.
  return function sample(time,spacing=7.25,pointer=null,intro=1,waves=null,halfWidth=960,bottom=1080){
    fit(spacing);
    let count=0;
    for(const {band,period,length,data,map} of runs){
      const advance=(time*15.25)%period;
      const phase1=(.63*time+band.id*1.77)*q,phase2=.81*time*q;
      for(let i=0;i<data.length;i+=5){
        let u=data[i]+advance;
        if(u>=period)u-=period;
        for(;u<length;u+=period){
          let x=data[i+1]+band.dx*u,y=data[i+2]+band.dy*u;
          if(x< -6||x>1926||y< -6||y>1086)continue;
          if(Math.abs(x-960)>halfWidth+48||y>bottom+48)continue;
          const fx=Math.max(0,Math.min(382.9999,x*.2-.5)),fy=Math.max(0,Math.min(214.9999,y*.2-.5));
          const ix=fx|0,iy=fy|0,m=iy*384+ix;
          const left=map[m]+(map[m+384]-map[m])*(fy-iy);
          const right=map[m+1]+(map[m+385]-map[m+1])*(fy-iy);
          const d=left+(right-left)*(fx-ix);
          if(d<.001)continue;
          const chance=Math.min(1.24,d*(band.id===1?10:7.6)+.025);
          const grow=smoothstep(data[i+3]-.218,data[i+3]+.218,chance);
          if(grow<.001)continue;
          // Soften the free ends along the direction of travel. Timing is
          // individual but constant per seed. The diagonal runs all the way
          // through the fold, thinning in diameter rather than alpha.
          let tip=1;
          const seed=data[i+3]-.5;
          if(band.id===2&&x<862){
            const offset=(y-(258+.318*x))*.68;
            const reach=478+offset+seed*149;
            tip=smoothstep(reach,reach+227,x);
          }else if(band.id===3&&x<420&&y<842){
            const fold=1-smoothstep(806-.204*x,842-.204*x,y);
            tip=1-fold*(1-smoothstep(70+seed*84,314+seed*76,x));
          }else if(band.id===3&&x>985){
            tip=1-smoothstep(985+seed*60,1180+seed*30,x);
          }else if(band.id===0&&x>760){
            tip=1-smoothstep(780+seed*40,1022+seed*30,x);
          }else if(band.id===1&&x<1100){
            tip=smoothstep(863+seed*56,1054+seed*61,x);
          }
          // Four incoming streams. Project each seed onto its direction of
          // travel. Advance the drawing front through the fold, including
          // the right-hand ribbon beyond the central crossing.
          let arrival=1;
          if(intro<1){
            const inward=band.dx>0?x:1920-x;
            const side=(y-band.ay)*band.dx-(x-band.ax)*band.dy;
            const run=Math.max(0,Math.min(1,(inward+side*.28)/(band.id===2?1390:1120)));
            const phase=band.id===3?0:band.id===0?.037:band.id===1?.018:.066;
            const jitter=.094*seed+.018*Math.sin(side*.036+band.id*2.7);
            const start=-.137+phase+.607*run+jitter;
            const f=smoothstep(start,start+.345+.044*seed,intro);
            // The first still already has a few marks on the page edges.
            const ink=.55*(1-smoothstep(0,.29,run));
            arrival=ink+(1-ink)*f;
            if(arrival<.003)continue;
            const shift=(1-f)*(1-f)*(16+seed*9);
            x-=band.dx*shift;y-=band.dy*shift;
          }
          const dia=spacing*data[i+4]*grow*tip*arrival*Math.sqrt(1.39*d/Math.min(1,chance));
          if(dia<.045)continue;
          // Cross-current movement stays within 18.5% of one dot spacing.
          const drift=spacing*(.12*sinLUT[(phase1+(.019*x-.027*y)*q)&2047]+.065*sinLUT[(phase2+seed*2048)&2047]);
          x-=band.dy*drift;y+=band.dx*drift;
          // A small wave displaces the ink without changing its size or flow.
          if(waves){
            for(let w=0;w<waves.length;w++){
              const wave=waves[w],dx=x-wave.x,dy=y-wave.y,dd=dx*dx+dy*dy;
              if(dd>wave.outer||dd<wave.inner||dd<.01)continue;
              const distance=Math.sqrt(dd),phase=(distance-wave.travel)/wave.width;
              const fall=1-phase*phase;
              const push=wave.gain*Math.sin(phase*Math.PI)*fall*fall*
                (.82+.22*seed)*smoothstep(0,wave.width*.38,distance)/distance;
              x+=dx*push;y+=dy*push;
            }
          }
          if(pointer){
            const dx=x-pointer.x,dy=y-pointer.y;
            const fall=1-(dx*dx+dy*dy)*pointer.ir2;
            if(fall>0){const f=pointer.force*fall*fall;x+=f*pointer.dx;y+=f*pointer.dy;}
          }
          points[count++]=x;points[count++]=y;points[count++]=dia;points[count++]=1;
        }
      }
    }
    return points.subarray(0,count);
  }
}
// Run only on the Participate route. Offload drawing and clock from the UI.
function paintSurface(canvas, direct2D) {
  let gl;
  if (!direct2D) try { gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'}); } catch {}
  if(!gl){
    const c=canvas.getContext('2d',{alpha:false});
    if(!c)throw Error('Missing canvas');
    let frame,pix;
    const colors=new Uint32Array(256);
    for(let i=0;i<256;i++){
      colors[i]=0xff000000|Math.round(16+229*i/255)<<16|Math.round(16+230*i/255)<<8|Math.round(16+232*i/255);
    }
    return function draw(p,w,h,s){
      if(!pix||w!==frame.width||h!==frame.height){
        frame=c.createImageData(w,h);pix=new Uint32Array(frame.data.buffer);
      }
      pix.fill(colors[255]);
      for(let i=0;i<p.length;i+=4){
        const x=(p[i]-960)*s+w*.5,y=p[i+1]*s,r=p[i+2]*s*.5,R=r+.5;
        if(y-R>=h||x-R>=w||x+R<0||y+R<0)continue;
        for(let j=Math.max(0,(y-R)|0);j<Math.min(h,y+R);j++){
          const dy=(j+.5-y)**2;
          for(let k=Math.max(0,(x-R)|0);k<Math.min(w,x+R);k++){
            const ds=dy+(k+.5-x)**2;
            if(ds>=R*R)continue;
            const key=j*w+k,a=Math.min(1,R-Math.sqrt(ds),r*2);
            const l=((pix[key]&255)-16)*(255/232);
            pix[key]=colors[Math.round(l*(1-a))];
          }
        }
      }
      c.putImageData(frame,0,0);
    };
  }
  canvas.addEventListener('webglcontextlost',()=>self.postMessage('failed'));
  const program=gl.createProgram();
  function shader(stage,code){
    const sh=gl.createShader(stage);
    gl.shaderSource(sh,code);gl.compileShader(sh);gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  layout(location=0) in vec4 dotData;
  uniform vec3 screen;
  out float r;
  out float widthPx;
  void main(){
    gl_Position=vec4((dotData.x-960.)*2.*screen.z/screen.x,1.-dotData.y*2.*screen.z/screen.y,0.,1.);
    r=dotData.z*screen.z*.5;
    widthPx=ceil(2.*r)+2.;
    gl_PointSize=widthPx;
  }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  in float r;
  in float widthPx;
  out vec4 ink;
  void main(){
    float d=length(gl_PointCoord-.5)*widthPx;
    float aa=clamp(r+.5-d,0.,min(1.,2.*r));
    ink=vec4(vec3(16./255.),aa);
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Could not link the flow shader');
  gl.useProgram(program);
  const screen=gl.getUniformLocation(program,'screen');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(248/255,246/255,245/255,1);
  return function draw(p,w,h,s){
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(screen,w,h,s);
    gl.bufferData(gl.ARRAY_BUFFER,p,gl.STREAM_DRAW);
    gl.drawArrays(gl.POINTS,0,p.length/4);
  };
}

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
function playFlow(sample){
  let draw,canvas,width=0,height=0,ratio=1,visible=false,play=false,waiting=false,ready=false;
  const waves=[];
  let reveal=1,span=0;
  let time=0,last=0,deadline=0,hover=null,spacing=7.25,interval=1000/30;
  let applied=-1,direct2D=false;
  function paint(){
    if(applied!==adaptive.level){
      applied=adaptive.level;
      // Preserve pitch, axis and phase. Change only the backing resolution.
      const ceiling=(direct2D?[1.3,1.15,1]:[2,1.5,1.15])[applied];
      const pixels=[2350000,1500000,930000][applied];
      const scale=Math.min(ceiling,Math.max(1.25,ratio),Math.sqrt(pixels/(width*height)));
      const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
      if(canvas.width!==w)canvas.width=w;
      if(canvas.height!==h)canvas.height=h;
      interval=1000/(applied===2?24:width<=600?25:30);
    }
    const w=canvas.width,h=canvas.height,s=Math.max(w/1920,h/1080);
    draw(sample(time,spacing,hover,reveal,waves.length?waves:null,w/(2*s),h/s),w,h,s);
    if(!ready){ready=true;self.postMessage('painted')}
  }
  function queue(){
    if(!waiting&&play&&visible){
      waiting=true;
      if(!direct2D && typeof requestAnimationFrame==='function'){
        try { requestAnimationFrame(tick);return; } catch {}
      }
      const delay=direct2D&&last?Math.min(interval,Math.max(1,deadline-performance.now())):interval;
      setTimeout(()=>tick(performance.now()),Math.ceil(delay));
    }
  }
  function tick(now){
    waiting=false;
    if(!play||!visible)return;
    if(!last){last=now;deadline=now+interval}
    if(now>=deadline-2){
      const start=performance.now();
      const dt=Math.max(0,Math.min(.075,(now-last)*.001));
      last=now;deadline=Math.max(deadline+interval,now+interval*.5);
      const running=reveal<1;
      if(running)reveal=Math.min(1,reveal+dt/span);
      time+=dt*(.24+.76*smoothstep(0,.40,time));
      for(let i=waves.length-1;i>=0;i--){
        const wave=waves[i],age=wave.age+=dt;
        if(age>=1.85){waves.splice(i,1);continue}
        wave.travel=age*wave.speed;
        wave.gain=wave.amplitude*smoothstep(0,.14,age)*(1-smoothstep(.35,1.85,age));
        wave.inner=Math.max(0,wave.travel-wave.width)**2;
        wave.outer=(wave.travel+wave.width)**2;
      }
      if(hover){
        hover.force*=Math.exp(-dt*3.6);
        if(hover.force<.02)hover=null;
      }
      paint();
      if(running&&reveal===1)self.postMessage('arrived');
      if(!running){
        adaptive.observe(start,interval);
        if(adaptive.level===3){play=false;self.postMessage('failed');return}
      }
    }
    queue();
  }
  function receive(m){
    if(m.canvas){canvas=m.canvas;direct2D=!!m.direct2D;draw=paintSurface(canvas,direct2D);span=m.span||0;reveal=span?(m.lead||0):1}
    if(m.finish&&reveal<1){reveal=1;if(ready)paint()}
    if(m.size){
      [width,height,ratio]=m.size;
      adaptive.clear();
      spacing=width<=600?10.2:7.25;
      applied=-1;hover=null;waves.length=0;
      paint();
    }
    if(m.state){
      [play,visible]=m.state;
      if(!play||!visible){adaptive.clear();last=0;hover=null;if(!visible)waves.length=0}
      queue();
    }
    if(m.tap&&play&&visible){
      const [x,y]=m.tap,s=Math.max(width/1920,height/1080);
      if(waves.length===2)waves.shift();
      waves.push({x:(x-width*.5)/s+960,y:y/s,age:0,width:78/s,speed:190/s,
        amplitude:5.7/s,travel:0,gain:0,inner:0,outer:0});
    }
    if(m.pointer&&play&&visible){
      const [x,y,dx,dy]=m.pointer,mag=Math.hypot(dx,dy),s=Math.max(width/1920,height/1080);
      if(mag<.02)return;
      const impulse=Math.min(3.1,mag*.36),f=1-Math.exp(-.32);
      const oldX=hover?hover.dx*hover.force*s:0,oldY=hover?hover.dy*hover.force*s:0;
      hover={x:(x-width/2)/s+960,y:y/s,ir2:(s/106)**2,force:1,
        dx:(oldX+(impulse*dx/mag-oldX)*f)/s,dy:(oldY+(impulse*dy/mag-oldY)*f)/s};
    }
  }
  return receive;
}
let handle,buffered=[];
self.onmessage=({data})=>{if(handle)handle(data);else buffered.push(data)};
(async()=>{
  const bytes=Uint8Array.from(atob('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'),c=>c.charCodeAt(0));
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const raw=new Uint8Array(await new Response(reader).arrayBuffer());
  if(raw.length!==82944+17472)throw Error('Invalid Participate field');
  for(let i=1;i<82944;i++)raw[i]+=raw[i-1];
  handle=playFlow(makeFlow(raw.subarray(0,82944),raw.subarray(82944)));
  buffered.forEach(handle);buffered.length=0;
})().catch(()=>self.postMessage('failed'));
