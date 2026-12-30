// Refract the original campus print. Everything interactive stays in the DOM.
const vert = `
attribute vec2 point;
varying vec2 pos;
void main(){pos=vec2(.5+.5*point.x,.5-.5*point.y);gl_Position=vec4(point,0.,1.);}
`;
const frag = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D campus;
uniform vec2 size;
uniform vec2 fit;
uniform vec2 pointer;
uniform float time;
varying vec2 pos;
float bell(float x){return exp(-x*x);}
void main(){
  float t=time*.57;
  vec2 ratio=size/min(size.x,size.y);
  vec2 p=(pos-.5)*ratio;
  vec2 anchor=(pointer-.5)*ratio;
  // Two rolling wave fronts with a broad convex centre and a fine meniscus.
  vec2 q=p-anchor;
  q.y+=.046*sin(q.x*5.8-t*1.7)+.068*q.x;
  float th=atan(q.y,q.x+.00001);
  float r=length(q);
  float radius=.355+.051*sin(t+th*2.)+.025*sin(th*3.-t*.8)+.022*cos(th*4.+t*.46);
  float d=r-radius;
  float edge=bell(d*16.);
  float inside=1.-smoothstep(-.13,.006,d);
  float shine=pow(.5+.5*cos(3.*th-t*1.62),3.);
  float glint=pow(.5+.5*sin(th*2.+t*1.45),4.);
  float ring=bell((d+.086+.055*sin(th*2.+t))*35.);
  vec2 dir=q/(r+.005);
  vec2 disp=-q*.205*inside + dir*(.033*edge-.013*ring);
  disp+=.012*vec2(sin(9.*q.y+t),sin(11.*q.x-t))*edge;
  vec2 uv=(pos+disp/ratio-.5)*fit+vec2(.5,.5+.39*(1.-fit.y));
  vec3 c=texture2D(campus,clamp(uv,.001,.999)).rgb;
  float glitter=bell(d*91.)*(.14+.84*shine)+.4*ring*glint+.52*bell((d-.022)*127.)*glint;
  float haze=edge*(.11+.33*shine)+.12*inside;
  vec2 dots=fract((pos*size)/max(4.3, size.y/275.))-.5;
  float halftone=1.-smoothstep(.09,.36,length(dots));
  c*=.95+.086*inside-.23*bell((d-.037)*32.);
  c+=vec3(1.,.79,.57)*(haze+glitter*.9+halftone*(edge*.55+inside*.14));
  c+=vec3(.08,.035,.006)*sin(8.*p.x-t+4.*p.y)*.65;
  gl_FragColor=vec4(c,1.);
}`;
export function campusGlass(host: HTMLElement) {
  const still=window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  const image=new Image();
  let closed=false,visible=false,raf=0,last=0,elapsed=0,attempted=false;
  let width=0,height=0;
  let x=.59,y=.46,tx=x,ty=y,activeUntil=0;
  let contact:number|null=null;
  const glint=host.querySelector<HTMLElement>('.day-glint')!;
  let draw:((time:number)=>void)|undefined;
  let dispose:(()=>void)|undefined;
  const render=()=>{
    const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
    if(!gl)return;
    const program=gl.createProgram(),buf=gl.createBuffer(),tex=gl.createTexture();
    if(!program||!buf||!tex)return;
    for(const [kind,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]] as const){
      const s=gl.createShader(kind);
      if(!s)return;
      gl.shaderSource(s,src);gl.compileShader(s);
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'point');
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    const t=gl.getUniformLocation(program,'time'),mouse=gl.getUniformLocation(program,'pointer'),size=gl.getUniformLocation(program,'size'),fit=gl.getUniformLocation(program,'fit');
    draw=(time)=>{
      const w=canvas.width,h=canvas.height,f=w*image.height/(h*image.width);
      gl.viewport(0,0,w,h);
      gl.uniform2f(size,w,h);
      gl.uniform2f(fit,Math.min(1,f),Math.min(1,1/f));
      gl.uniform2f(mouse,x,y);gl.uniform1f(t,time);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
    dispose=()=>{gl.deleteBuffer(buf);gl.deleteProgram(program);gl.deleteTexture(tex)};
    host.prepend(canvas);
    host.setAttribute('data-glass','');
  };
  function frame(now:number){
    raf=0;
    if(closed||!visible||document.hidden||still.matches)return;
    const tracking=contact!==null||now<activeUntil;
    if(!last||now-last>=(tracking?15:32)){
      const dt=last?Math.min(80,now-last):16;
      last=now;elapsed+=dt/1000;
      // Keep the idle path moving behind the gesture. Release blends to its
      // current position instead of snapping back or restarting the animation.
      const t=elapsed*.57;
      const targetX=tracking?tx:.59+.21*Math.sin(t*.73);
      const targetY=tracking?ty:.46+.09*Math.sin(t*1.12);
      const ease=1-Math.exp(-dt/(tracking?72:480));
      x+=(targetX-x)*ease;y+=(targetY-y)*ease;
      if(draw)draw(elapsed);
      else {
        glint.style.setProperty('--lens-x',x*width+'px');
        glint.style.setProperty('--lens-y',y*height+'px');
      }
    }
    raf=requestAnimationFrame(frame);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    width=w;height=h;
    const scale=Math.min(1.6,devicePixelRatio,Math.sqrt(1850000/Math.max(1,w*h)));
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    draw?.(elapsed);
  }
  function schedule(){
    if(closed)return;
    if(!visible||document.hidden||still.matches){
      cancelAnimationFrame(raf);raf=last=activeUntil=0;contact=null;return;
    }
    if(!attempted&&image.naturalWidth){attempted=true;render();resize();}
    if(!raf)raf=requestAnimationFrame(frame);
  }
  const pointer=(e:PointerEvent)=>{
    if(!e.isPrimary||still.matches||!visible)return;
    if(e.pointerType!=='mouse'){
      if(e.type==='pointerdown')contact=e.pointerId;
      if(contact!==e.pointerId)return;
    }else if(contact!==null)return;
    const bounds=host.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    tx=Math.min(.98,Math.max(.02,(e.clientX-bounds.left)/bounds.width));
    ty=Math.min(.98,Math.max(.02,(e.clientY-bounds.top)/bounds.height));
    activeUntil=performance.now()+360;
  };
  const release=(e:PointerEvent)=>{
    if(contact!==null&&contact!==e.pointerId)return;
    if(e.pointerType==='mouse'&&e.type==='pointerup')return;
    contact=null;activeUntil=0;
  };
  const endEvents=['pointerup','pointerleave','pointercancel','lostpointercapture'] as const;
  const lost=(event:Event)=>{event.preventDefault();host.removeAttribute('data-glass');draw=undefined;canvas.remove()};
  canvas.addEventListener('webglcontextlost',lost);
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()});
  const ro=new ResizeObserver(resize);
  io.observe(host);ro.observe(host);
  still.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  host.addEventListener('pointerdown',pointer,{passive:true});
  for(const event of endEvents)host.addEventListener(event,release,{passive:true});
  host.addEventListener('pointermove',pointer,{passive:true});
  image.onload=schedule;image.src='/campus/walkway.webp';
  return ()=>{
    closed=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();image.onload=null;
    document.removeEventListener('visibilitychange',schedule);still.removeEventListener('change',schedule);
    host.removeEventListener('pointerdown',pointer);
    for(const event of endEvents)host.removeEventListener(event,release);
    glint.style.removeProperty('--lens-x');glint.style.removeProperty('--lens-y');
    host.removeEventListener('pointermove',pointer);canvas.removeEventListener('webglcontextlost',lost);
    dispose?.();canvas.remove();host.removeAttribute('data-glass');
  };
}
