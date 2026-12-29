/* Eclipse light/dark switch. MIT.
   The glass samples its own procedural scene, never the host DOM. */
const styleText = `
.glass-eclipse-toggle {
  position:relative;display:block;box-sizing:border-box;appearance:none;
  width:var(--eclipse-width,192px);min-width:101px;aspect-ratio:192 / 84;
  min-height:44px;padding:0;border:0;border-radius:999px;touch-action:pan-y;
  background:none;cursor:grab;user-select:none;-webkit-tap-highlight-color:transparent;
  box-shadow:0 7px 20px rgba(14,20,31,.22),0 1px 3px rgba(14,20,31,.14);
}
.glass-eclipse-toggle:active { cursor:grabbing; }
.glass-eclipse-toggle:focus-visible { outline:3px solid #65a5ff;outline-offset:4px; }
.glass-eclipse-toggle canvas {
  position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;
}
.glass-eclipse-toggle canvas { border-radius:inherit; }
.glass-eclipse-toggle .eclipse-face {
  position:absolute;inset:0;border-radius:inherit;background:var(--eclipse-sky,#eae7e3);
  box-shadow:inset 0 3px 9px #080e243b,inset 0 -2px 5px #fff7;
}
.glass-eclipse-toggle .eclipse-face::before,.glass-eclipse-toggle .eclipse-face::after {
  content:"";position:absolute;top:9.18%;left:4.018%;width:35.714%;height:81.64%;border-radius:50%;
}
.glass-eclipse-toggle .eclipse-face::before {
  left:60.268%;background:radial-gradient(#fffde6 48%,#fff6ae 92%,#ffbd62);
  box-shadow:0 0 15px #ffca6680;
}
.glass-eclipse-toggle .eclipse-face::after {
  translate:var(--eclipse-x,0%) 0;
  background:radial-gradient(circle at 70% 34%,#0002 0 4%,transparent 6%),
    radial-gradient(circle at 35% 59%,#0002 0 7%,transparent 9%),
    radial-gradient(circle at 84% 32%,#fff9d8,#d3d3d6 44%,#878787 91%);
  box-shadow:0 3px 7px #141c343d;
}
.glass-eclipse-toggle[aria-checked=true] .eclipse-face::after {
  background:radial-gradient(circle at 32% 23%,#303744,#080a10 80%);box-shadow:0 0 3px 1px #ffefd5;
}
.glass-eclipse-toggle[data-renderer="webgl"] .eclipse-face { display:none; }
@media (forced-colors:active) {
  .glass-eclipse-toggle { border:2px solid ButtonText; }
  .glass-eclipse-toggle .eclipse-face::before { display:none; }
  .glass-eclipse-toggle .eclipse-face::after { forced-color-adjust:none;background:ButtonText!important; }
}
`;
const vertex = `#version 300 es
void main() {
    vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(a*2.-1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform vec3 view;       // framebuffer pixels, then globe radius
uniform vec4 pose;       // travel, height, sky darkening, solar power
uniform vec4 eclipse;    // corona, diamond, starfield opacity, unused
uniform sampler2D terrain;

out vec4 outColor;
const float pi=3.14159265359;
const float halfRun=1.575;
const float trackR=1.14;
float sat(float x){return clamp(x,0.,1.);}
float bell(float x){return exp(-x*x);}
float hash(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
float slot(vec2 p){return length(vec2(max(abs(p.x)-halfRun,0.),p.y))-trackR;}
vec3 skyColor(float k) {
    return mix(vec3(234.,231.,227.),vec3(14.,16.,20.),k)+vec3(2.,9.,24.)*(4.*k*(1.-k));
}
vec3 lunar(vec2 pos, float travel, float dusk, float ambient, float height, float aa){
    // Orthographic sphere. Recover the local meridian for a rolling, slightly tilted moon.
    float z=sqrt(max(.000005,1.-dot(pos,pos)));
    vec3 sphere=normalize(vec3(pos,z));
    float lon=atan(sphere.x,sphere.z);
    float lat=asin(clamp(sphere.y,-1.,1.));
    float roll=travel*3.15;
    vec2 uv=vec2((lon-roll)/(2.*pi),lat/pi)+.5;
    vec3 map=textureLod(terrain,uv,clamp(log2(221.*aa/max(.22,pow(z,.56))),.0,4.)).rgb;
    vec2 slope=(map.rg-vec2(128./255.))*.668;
    vec3 east=vec3(cos(lon),0.,-sin(lon)), north=cross(sphere,east);
    vec3 n=normalize(sphere+(slope.x*east+slope.y*north)*1.28);
    float rock=(map.b-.58);
    vec3 key=normalize(vec3(-.22,.78,.62));
    float plane=dot(sphere,key);
    float relief=dot(n-sphere,key);
    float diff=sat(.46+.52*plane);
    float shade=98.+98.*diff+17.*pow(z,.7)+rock*102.+relief*110.;
    float bounce=4.*pow(1.-z,2.);
    vec3 stone=vec3(shade+bounce,shade-.6+bounce,shade-1.+4.*diff);
    vec3 nightStone=(vec3(6.8,7.8,11.)+vec3(18.,20.,25.)*diff+vec3(9.,10.,13.)*rock+relief*25.);
    vec3 moon=mix(stone,vec3(.435,.472,.578)*shade,smoothstep(.01,.57,dusk));
    moon=mix(moon,nightStone*(.47+.53*ambient),smoothstep(.47,.98,dusk));
    // The visible crescent shrinks with the angular separation of the two bodies.
    float sep=clamp(1.-travel,0.,1.);
    float terminator=mix(.52,1.22,smoothstep(.05,.89,travel));
    float lambert=dot(n,normalize(vec3(1.,-height*.32,-terminator/(max(.09,1.50-terminator)))));
    float dayEdge=smoothstep(.20,.94,sphere.x+.12*z)*smoothstep(0.,.7,sep);
    float lit=smoothstep(-.17,.53,lambert);
    vec3 sunlight=mix(vec3(252.,139.,48.),vec3(132.,114.,77.),smoothstep(.36,1.,pose.w));
    float warmth=lit*(.64+.36*pose.w)*smoothstep(.015,.47,sep);
    moon+=sunlight*(warmth+.066*dayEdge)*smoothstep(.01,.56,pose.w);
    moon+=vec3(88.,66.,39.)*(n.x-sphere.x)*smoothstep(-.22,.5,lambert)*pose.w;
    moon+=vec3(86.,42.,11.)*pow(max(0.,sphere.x),12.)*smoothstep(.02,.35,sep)*pose.w*(1.-pose.w);
    moon+=vec3(146.,84.,39.)*pow(max(0.,sphere.x),54.)*smoothstep(.01,.22,sep)*pose.w;
    vec3 threshold=vec3(238.,237.,231.);
    vec3 excess=max(moon-threshold,0.);
    return min(moon,threshold)+vec3(22.,21.,24.)*(1.-exp(-excess/27.));
}
// Stable pin lights in two depth planes. No particle animation between themes.
vec3 starsAt(vec2 point, float scale){
    vec2 cell = floor(point*scale);
    float h = hash(cell+19.);
    vec2 local = fract(point*scale)-.12-.76*vec2(hash(cell+1.),hash(cell+4.2));
    float bright = pow(h,24.);
    float s = max(.72/view.z, .010+.019*bright+.006*h);
    vec2 d = local/(scale*s);
    float r = length(d);
    float spike = exp(-min(abs(d.x),abs(d.y))*3.-r*.43)*bright;
    float light = exp(-1.43*r*r)+spike*.58+.19*exp(-r*.35)*bright;
    vec3 color = mix(vec3(.64,.782,1.),vec3(1.,.83,.64),smoothstep(.63,.78,hash(cell+3.3)));
    return color*235.*light*(.14+.4*h+.54*bright);
}
void main(){
    float unit=view.z,aa=1./unit;
    vec2 p=(gl_FragCoord.xy-.5*view.xy)/unit;
    // The round glass lip bends the illuminated track, but not the page behind it.
    vec2 side=vec2(p.x-clamp(p.x,-halfRun,halfRun),p.y);
    vec2 normal=side/max(.001,length(side));
    float glass=length(side)-1.225;
    float shell=1.-smoothstep(-aa,aa,glass);
    float lip=smoothstep(-.19,-.01,glass)*shell;
    p-=normal*.115*lip;
    float travel=pose.x, lift=pose.y, dusk=pose.z, power=pose.w;
    float halo=eclipse.x,diamond=eclipse.y,stars=eclipse.z;
    vec2 sun=vec2(halfRun,0.);
    vec2 moon=vec2(mix(-halfRun,halfRun,travel),lift);
    vec2 q=p-moon, r=p-sun;
    float m=length(q),d=length(r);
    float md=m-1., sd=d-.942;
    float day=1.-dusk;
    float edge=slot(p);
    float inTrack=1.-smoothstep(-aa,aa,edge);
    vec3 col=skyColor(dusk);
    // Long penumbra cast by the moon across the porcelain.
    float beam=(1.-smoothstep(-.5,1.8,q.x))*bell(q.y/(1.01+.155*max(0.,-q.x)));
    col-=vec3(9.5,6.8,2.)*beam*day;
    col-=vec3(1.4,1.6,2.)*smoothstep(1.6,5.8,length(p))*(.6+.4*dusk);
    float scattered=exp(-.235*d*d);
    float soft=exp(-.078*d*d);
    vec3 daylight=vec3(20.,21.,17.)*scattered+vec3(7.,6.,1.)*soft;
    vec3 fire=(vec3(143.,75.,26.)*scattered+vec3(26.,7.,1.)*soft);
    float warm=mix(1.-smoothstep(.39,1.,power),smoothstep(.05,.64,dusk),.5);
    vec3 glow=mix(daylight,fire,warm)*power;
    col+=glow;
    // Rounded recess with an occlusion gradient, a narrow bevel and a reflected lower lip.
    float face=slot(p-vec2(.035,-.070));
    float cavity=smoothstep(-.127,.077,face);
    float bevel=bell((edge+.045)/.062);
    float ny=clamp(p.y/max(.6,trackR+edge),-1.,1.);
    float nx=clamp((p.x-clamp(p.x,-halfRun,halfRun))/(trackR+edge+.0001),-1.,1.);
    float facing=ny*.86-nx*.46;
    float direct=smoothstep(-1.42,.78,p.x)*power;
    float shadow=(cavity*.724+.22*bevel+exp(min(0.,edge*6.))*.186);
    vec3 groove=col*(1.-.275*shadow*(1.-.84*direct));
    groove-=mix(vec3(.6,.8,1.8),vec3(4.2,5.,5.8),dusk);
    groove+=mix(vec3(28.,27.,28.),vec3(8.,9.,11.),dusk)*bevel*smoothstep(-.15,.68,-facing);
    groove+=vec3(16.,9.,1.)*bell((edge+.056)/.105)*direct;
    groove+=vec3(4.,3.,1.)*smoothstep(.05,.98,-ny)*day;
    groove+=vec3(39.,29.,12.)*bell(edge/.011)*day*.45;
    col=mix(col,groove,inTrack);
    col+=vec3(8.,7.,7.)*bell(edge/.012)*day;
    // Ambient contact and the reflection of the amber light on the inside of the slot.
    vec2 shadowVec=(q+vec2(.033,.061+lift*.43))*vec2(.992,1.);
    float ms=max(0.,length(shadowVec)-.897);
    float contact=.187*exp(-ms*6.5)+.094*exp(-ms*2.95);
    col*=1.-contact*(1.-.48*lift);
    col+=vec3(24.,12.,1.)*bell((m-1.02)/.43)*smoothstep(-.3,1.,q.x)*power*day;
    col+=vec3(22.,20.,10.)*bell(sd/.197)*power;
    col+=vec3(31.,28.,12.)*bell(sd/.04)*power;
    vec3 ambientPeak=max(vec3(0.),col-vec3(248.,248.,244.));
    col=col-ambientPeak+vec3(9.,9.,12.)*(1.-exp(-ambientPeak/11.));
    // Warm limb darkening, yellow aureole and white-hot center.
    float rim=exp(min(0.,sd*8.4)),hair=exp(min(0.,sd*49.));
    vec3 core=mix(vec3(153.,57.,20.),vec3(255.,196.,106.),smoothstep(.0,.64,power));
    core=mix(core,vec3(255.,255.,240.),smoothstep(.54,1.,power));
    core-=mix(vec3(34.,36.,27.),vec3(0.,1.,37.),smoothstep(.32,1.,power))*rim;
    core-=vec3(1.,29.,54.)*hair;
    core+=vec3(1.,.2,.2)*bell(d/.45);
    col=mix(col,core,1.-smoothstep(-aa,aa,sd));
    if (stars>0. && glass<0.) {
        vec3 sky=starsAt(p,1.79)+starsAt(p+5.6,1.31);
        col+=sky*stars*(1.-smoothstep(-.34,-.09,glass));
    }
    if(md<aa*1.2){
        vec3 surface=lunar(q,travel,dusk,stars,lift,aa);
        col=mix(col,surface,1.-smoothstep(-aa*.82,aa*.82,md));
    }
    // The thin photosphere has a shorter falloff on the lunar side.
    if(halo>.0001){
        float phi=atan(q.y,q.x);
        float stream=1.+.068*sin(7.*phi)+.036*sin(18.*phi+.4)+.04*cos(27.*phi)+.023*sin(39.*phi);
        float rolloff=abs(md)*(md<0.?1.65:1.);
        float line=exp(-rolloff/(.012+.5*aa))*.62+.33*exp(-rolloff/.075);
        float haze=(.25*exp(-rolloff/.214)+.075*exp(-rolloff/.54))*stream;
        haze*=.36+.64*smoothstep(-.12,.015,md);
        col+=vec3(232.,227.,218.)*(line+haze)*halo;
    }
    if(diamond>.0001){
        vec2 f=p-(moon+vec2(.981,.026));
        float dist=length(f);
        float blaze=exp(-dist*3.)+.45*exp(-dist*.94)+1.42*exp(-dist*14.);
        col+=vec3(167.,99.,54.)*blaze*diamond+vec3(246.,235.,211.)*exp(-dist*8.)*diamond;
        col+=vec3(102.,76.,49.)*exp(-abs(f.y)*104.-abs(f.x)*2.9)*diamond;
    }
    // Fresnel reflection and a narrow caustic along the two edges of the lens.
    float up=dot(normal,vec2(-.54,.842));
    float streak=pow(abs(up),3.);
    float border=bell((glass+.016)/(.012+.65*aa));
    float reflection=bell((glass+.052)/.049)*(.34+.66*max(0.,up));
    float shine=(.24+.44*streak)*border+.21*reflection+.12*bell((glass+.117)/.012)*streak;
    col*=1.-.19*bell((glass+.085)/.042);
    col=mix(col,vec3(255.,254.,249.),shine*(1.-.5*dusk));
    col+=vec3(12.,18.,28.)*lip*dusk;
    col+=vec3(hash(gl_FragCoord.xy)-.5)*1.4;
    outColor=vec4(col/255.,1.);
}`;

function makeRenderer(canvas, image) {
  const gl = canvas.getContext('webgl2', { antialias:false, alpha:true, depth:false });
  if (!gl) return null;
  const program = gl.createProgram();
  const map = gl.createTexture();
  function destroy() {
    gl.deleteTexture(map);
    gl.deleteProgram(program);
  }
  try {
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  } catch (error) {
    destroy();
    throw error;
  }
  const location = name => gl.getUniformLocation(program, name);
  const view = location('view'), pose = location('pose'), eclipse = location('eclipse');
  return {
    destroy,
    draw(radius, travel, dusk, power, halo, flash, stars) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(view, canvas.width, canvas.height, radius);
      gl.uniform4f(pose, travel, 0, dusk, power);
      gl.uniform4f(eclipse, halo, flash, stars, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}

const clamp = t => Math.min(1, Math.max(0, t));
const ease = t => t * t * (3 - 2 * t);
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const anchor = theme => theme === 'dark' ? 1 : 0;

export function createGlassEclipseToggle(target, config = {}) {
  const doc = target.ownerDocument, win = doc.defaultView;
  const root = target.getRootNode();
  if (!root.querySelector?.('style[data-glass-eclipse]')) {
    const style = doc.createElement('style');
    style.dataset.glassEclipse = '';
    style.textContent = styleText;
    (root === doc ? doc.head : root).append(style);
  }
  const { scope = doc.documentElement, storageKey = 'liquid-glass-theme', persist = true,
    duration = 800, ariaLabel = 'Dark mode', onProgress } = config;
  let theme = config.theme;
  if (theme == null && persist) {
    try { theme = win.localStorage.getItem(storageKey); } catch { /* Storage may be disabled. */ }
  }
  if (theme !== 'light' && theme !== 'dark') theme = scope.dataset.theme === 'dark' ? 'dark' : 'light';
  scope.dataset.theme = theme;
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'glass-eclipse-toggle';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-checked', String(theme === 'dark'));
  button.setAttribute('aria-label', ariaLabel);
  const face = doc.createElement('span');
  face.className = 'eclipse-face';
  face.setAttribute('aria-hidden', 'true');
  button.append(face);
  const canvas = doc.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  button.prepend(canvas);
  target.append(button);

  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const opaque = win.matchMedia('(forced-colors: active), (prefers-reduced-transparency: reduce)');
  const abort = new AbortController();
  const listen = (el, type, fn) => el.addEventListener(type, fn, {signal: abort.signal});
  let progress = anchor(theme), radius = 1, renderer = null, ready = false;
  let frame = 0, motion, drag, suppressClick = false, lost = false;
  const image = new win.Image();
  const now = () => win.performance.now();

  function draw() {
    const dusk = smooth(.205, .97, progress);
    const power = 1 - .38*smooth(.35, .88, progress) - .62*smooth(.865, .995, progress);
    const halo = .339*smooth(.949, .998, progress);
    const flash = reduced.matches ? 0 : .52*smooth(.88, .976, progress)*(1-smooth(.976, 1, progress));
    const stars = smooth(.686, .978, progress);
    if (renderer && !opaque.matches) {
      renderer.draw(radius, progress, dusk, power, halo, flash, stars);
    } else {
      button.style.setProperty('--eclipse-sky', `rgb(${234-220*dusk} ${231-215*dusk} ${227-207*dusk})`);
      button.style.setProperty('--eclipse-x', (progress*157.5) + '%');
    }
  }
  function setProgress(next) {
    if (progress === next) return;
    progress = next;
    onProgress?.(progress);
  }
  function schedule() {
    if (!frame && !doc.hidden && !abort.signal.aborted) frame = win.requestAnimationFrame(tick);
  }
  function tick(time) {
    frame = 0;
    if (motion) {
      const t = reduced.matches ? 1 : clamp((time - motion.start) / motion.ms);
      setProgress(t === 1 ? motion.to : motion.from + (motion.to - motion.from) * ease(t));
      if (t === 1) motion = null;
    }
    draw();
    if (motion) schedule();
  }
  function resize() {
    const w = button.clientWidth, h = button.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(win.devicePixelRatio || 1, 3, Math.sqrt(5300000 / (w*h)));
    radius = w*dpr/5.6;
    const width = Math.round(w*dpr), height = Math.round(h*dpr);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    draw();
  }
  function updateSurface() {
    if (abort.signal.aborted) return;
    if (ready && !opaque.matches && !lost && !renderer) {
      try { renderer = makeRenderer(canvas, image); }
      catch (error) { console.warn('Eclipse uses the CSS fallback.', error); }
    }
    const active = !!renderer && !opaque.matches && !lost;
    button.dataset.renderer = active ? 'webgl' : 'css';
    canvas.style.display = active ? 'block' : 'none';
    resize();
    schedule();
  }
  listen(canvas, 'webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    renderer = null;
    updateSurface();
  });
  listen(canvas, 'webglcontextrestored', () => { lost = false; updateSurface(); });
  listen(opaque, 'change', updateSurface);
  listen(reduced, 'change', schedule);
  listen(doc, 'visibilitychange', schedule);
  listen(win, 'resize', resize);
  const observer = new win.ResizeObserver(resize);
  observer.observe(button);
  updateSurface();
  image.src = new URL('./eclipse-luna.png', import.meta.url).href;
  image.decode().then(() => { ready = true; updateSurface(); }, () => { /* Keep the CSS face. */ });

  function change(next) {
    if (abort.signal.aborted || (next !== 'dark' && next !== 'light')) return;
    const to = anchor(next);
    const ms = duration * Math.sqrt(Math.abs(to - progress));
    motion = null;
    if (ms > 0 && !reduced.matches) {
      motion = {from:progress, to, ms, start:now()};
    } else setProgress(to);
    schedule();
    if (theme === next) return;
    theme = next;
    scope.dataset.theme = theme;
    button.setAttribute('aria-checked', String(theme === 'dark'));
    if (persist) {
      try { win.localStorage.setItem(storageKey, theme); } catch { /* Storage may be disabled. */ }
    }
    button.dispatchEvent(new win.CustomEvent('glassthemechange', {bubbles:true, detail:{theme}}));
  }
  listen(button, 'pointerdown', event => {
    if (event.button !== 0 || drag || !event.isPrimary) return;
    suppressClick = false;
    drag = {id:event.pointerId, start:event.clientX, origin:progress, moved:false};
    try { button.setPointerCapture(event.pointerId); } catch { /* Pointer is no longer active. */ }
  });
  listen(button, 'pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.start;
    if (!drag.moved && Math.abs(dx) < 4) return;
    drag.moved = true;
    motion = null;
    setProgress(clamp(drag.origin + dx / (button.getBoundingClientRect().width * .5625)));
    schedule();
  });
  function release(event) {
    if (event.pointerId !== drag?.id) return;
    const {moved} = drag;
    drag = null;
    if (!moved) return;
    suppressClick = true;
    const crossed = Math.abs(progress - anchor(theme)) >= .4;
    change(event.type === 'pointerup' && crossed ? (theme === 'light' ? 'dark' : 'light') : theme);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(button, type, release);
  listen(button, 'click', event => {
    if (event.detail && suppressClick) { suppressClick = false; return; }
    change(theme === 'dark' ? 'light' : 'dark');
  });
  listen(button, 'keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? 'light' : 'dark');
    }
  });
  button.setGlassTheme = next => { if (next !== theme) change(next); };
  button.setGlassThemeLabel = label => button.setAttribute('aria-label', label);
  Object.defineProperties(button, {
    theme: {get: () => theme},
    progress: {get: () => progress},
  });
  button.destroy = () => {
    abort.abort();
    observer.disconnect();
    win.cancelAnimationFrame(frame);
    renderer?.destroy();
    button.remove();
  };
  return button;
}
