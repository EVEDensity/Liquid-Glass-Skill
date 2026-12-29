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
.glass-eclipse-toggle .eclipse-night { opacity:var(--eclipse-fade,0); }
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
.glass-eclipse-toggle .eclipse-face.eclipse-night::after {
  background:radial-gradient(circle at 32% 23%,#303744,#080a10 80%);box-shadow:0 0 3px 1px #ffefd5;
}
.glass-eclipse-toggle[data-variant=lunar] .eclipse-face {
  background:linear-gradient(165deg,#568fcc,#e1d8f1 58%,#ffc398);
}
.glass-eclipse-toggle[data-variant=lunar] .eclipse-face::before {
  scale:.35;box-shadow:0 0 30px 16px #ffce7a;
}
.glass-eclipse-toggle[data-variant=lunar] .eclipse-face.eclipse-night {
  background:radial-gradient(circle at 18% 35%,#ffdead 1%,transparent 2%),
    radial-gradient(circle at 40% 69%,#fafbff 1%,transparent 2%),linear-gradient(145deg,#090c32,#44377b 36%,#110c25 70%);
}
.glass-eclipse-toggle[data-variant=lunar] .eclipse-face.eclipse-night::before { display:none; }
.glass-eclipse-toggle[data-variant=lunar] .eclipse-face.eclipse-night::after {
  background:radial-gradient(circle at 23% 21%,#ffc17b,#de5038 40%,#78192c 72%,#290724);
  box-shadow:0 0 8px 1px #ff8554,inset 2px 1px 2px #ffdda4;
}
.glass-eclipse-toggle[data-variant=lily] .eclipse-face {
  background:radial-gradient(circle at 73% 66%,#94c375 13%,transparent 14%),linear-gradient(160deg,#ceffdf,#248494);
}
.glass-eclipse-toggle[data-variant=lily] .eclipse-night {
  background:radial-gradient(circle at 22% 38%,#265373 13%,transparent 14%),linear-gradient(140deg,#224584,#10082d);
}
.glass-eclipse-toggle[data-variant=lily] .eclipse-face::before { display:none; }
.glass-eclipse-toggle[data-variant=lily] .eclipse-face::after {
  background:radial-gradient(circle,#ffe29a 15%,transparent 18%),
    repeating-conic-gradient(#cf477a,#ffc2d2 17deg,#fff1e1 22deg,#cf477a 40deg);
  box-shadow:inset 0 0 0 2px #fffd,0 0 9px #ffe0cc;
}
.glass-eclipse-toggle[data-variant=lily] .eclipse-night::after {
  background:radial-gradient(circle,#ffe29a 15%,transparent 18%),
    repeating-conic-gradient(#57249d,#bcacff 17deg,#baffff 22deg,#57249d 40deg);
}
.glass-eclipse-toggle[data-variant=aurora] .eclipse-face {
  background:linear-gradient(#ad86af,#ffbb83 49%,#794c78 67%,#df9689);
}
.glass-eclipse-toggle[data-variant=aurora] .eclipse-night {
  background:linear-gradient(160deg,#16194a,#3ad6c3 30%,#243971 46%,#090b23 68%,#455b99);
}
.glass-eclipse-toggle[data-variant=aurora] .eclipse-face::before { display:none; }
.glass-eclipse-toggle[data-variant=aurora] .eclipse-face::after {
  background:radial-gradient(circle,#fffbd4 43%,#ffed9b 47%,#ffcb6555 59%);
  box-shadow:inset 0 0 0 2px #fff9,0 0 11px #ffdf9b;
}
.glass-eclipse-toggle[data-variant=aurora] .eclipse-night::after {
  background:radial-gradient(circle at 65% 37%,#23376a 40%,transparent 41%),
    radial-gradient(circle,#cefbff 48%,#8dd3ff55 51%);
  box-shadow:inset 0 0 0 2px #c2f5ffcc,0 0 10px #8fc9ff;
}
.glass-eclipse-toggle[data-variant=sakura] { --day-sky:linear-gradient(#ffe0da,#f69493 55%,#893e67); --night-sky:linear-gradient(#231943,#9c589c 55%,#201433); --day-orb:#ff9956; --night-orb:#c9c5ff; }
.glass-eclipse-toggle[data-variant=butterfly] { --day-sky:linear-gradient(135deg,#446226,#ffe898); --night-sky:linear-gradient(135deg,#23577a,#0c122f); --day-orb:#ff9f26; --night-orb:#21c5ff; }
.glass-eclipse-toggle[data-variant=jelly] { --day-sky:linear-gradient(#78ede8,#10659d); --night-sky:linear-gradient(#24518b,#140e40); --day-orb:#ff8e9f; --night-orb:#a186ff; }
.glass-eclipse-toggle[data-variant=galaxy] { --day-sky:linear-gradient(155deg,#804889,#ffb397); --night-sky:linear-gradient(155deg,#080c38,#5c2788); --day-orb:#ed8641; --night-orb:#686dff; }
.glass-eclipse-toggle:is([data-variant=sakura],[data-variant=butterfly],[data-variant=jelly],[data-variant=galaxy]) .eclipse-face {
  background:radial-gradient(circle at 69% 24%,#fffd 1%,transparent 2%),var(--day-sky);
  --orb:var(--day-orb);
}
.glass-eclipse-toggle:is([data-variant=sakura],[data-variant=butterfly],[data-variant=jelly],[data-variant=galaxy]) .eclipse-night {
  background:radial-gradient(circle at 22% 29%,#fffd 1%,transparent 2%),var(--night-sky);
  --orb:var(--night-orb);
}
.glass-eclipse-toggle:is([data-variant=sakura],[data-variant=butterfly],[data-variant=jelly],[data-variant=galaxy]) .eclipse-face::before { display:none; }
.glass-eclipse-toggle:is([data-variant=sakura],[data-variant=butterfly],[data-variant=jelly],[data-variant=galaxy]) .eclipse-face::after {
  background:radial-gradient(circle at 36% 20%,#fff7e1,var(--orb) 61%,#1c153a);
  box-shadow:inset 0 0 0 2px #fff9,0 0 12px var(--orb);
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

const common = `#version 300 es
precision highp float;
uniform vec3 view;       // framebuffer pixels, then globe radius
uniform vec4 pose;       // travel, height, sky darkening, solar power
uniform vec4 eclipse;    // corona, diamond, starfield opacity, lunar variant
uniform sampler2D terrain;

out vec4 outColor;
const float pi=3.14159265359;
const float halfRun=1.575;
const float trackR=1.14;
float sat(float x){return clamp(x,0.,1.);}
float bell(float x){return exp(-x*x);}
float hash(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
float slot(vec2 p){return length(vec2(max(abs(p.x)-halfRun,0.),p.y))-trackR;}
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
float cloudNoise(vec2 p){
    vec2 f = fract(p), i = floor(p);
    f *= f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y);
}
float vapor(vec2 p){
    float f=0., a=.52;
    for(int i=0; i<5; i++){
        f+=a*cloudNoise(p);
        p=mat2(1.73,1.18,-1.18,1.73)*p+vec2(8.,12.);
        a*=.5;
    }
    return f;
}
// Bright pinpoints and fine diffraction spikes, sized to stay legible in a small switch.
float glint(vec2 p, float size){
    vec2 d=abs(p)/size;
    float r=length(d);
    float rays=exp(-10.*sqrt(d.x*d.y)-1.9*r)*1.86;
    float core=bell(r/.112);
    return core+rays+.25*exp(-4.*r);
}
`;
const astronomy = `vec3 skyColor(float k) {
    return mix(vec3(234.,231.,227.),vec3(14.,16.,20.),k)+vec3(2.,9.,24.)*(4.*k*(1.-k));
}
vec3 umbra(vec2 q, vec3 n, float z, float rock, float travel, float relief);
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
    if(eclipse.w>.5) return umbra(pos,n,z,rock,travel,relief);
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
// A broad penumbra sweeps over the globe. Red light remains inside Earth's shadow.
vec3 umbra(vec2 q, vec3 n, float z, float rock, float travel, float relief){
    vec2 axis = normalize(vec2(.83,-.55));
    float distanceToEdge = length(q-axis*mix(3.31,.94,travel))-2.014;
    float light = smoothstep(-.024,.206,distanceToEdge);
    float warmth = exp(-2.45*max(0.,-distanceToEdge));
    float top = sat(dot(n,normalize(vec3(-.58,.72,.23)))*.5+.5);
    float albedo = clamp(1.+rock*.86+relief*.42,.55,1.35);
    float plains = (.48+.32*z+.19*top+relief*.4)*albedo;
    vec3 silver = mix(vec3(166.,184.,217.),vec3(255.,248.,224.),top)*plains;
    silver += vec3(43.,32.,15.)*pow(max(n.x,0.),4.)*(1.-travel);
    vec3 earth = mix(vec3(52.,7.,29.),vec3(175.,42.,21.),smoothstep(.12,.93,top));
    earth += vec3(51.,17.,5.)*z;
    earth = mix(earth,vec3(269.,134.,64.),warmth);
    earth *= (.73+.26*z+.16*top)*albedo;
    earth += vec3(60.,82.,47.)*bell(distanceToEdge/.105);
    silver -= max(vec3(0.),silver-vec3(228.))*.69;
    vec3 tint = mix(earth,silver,light);
    float rim = pow(1.-z,2.);
    return tint + mix(vec3(160.,51.,23.),vec3(175.,194.,240.),light)*rim*(.38+.62*top);
}
vec3 lunarSky(vec2 p, vec2 q, float travel, float dusk, float aa, float edge){
    float enter = 1.-smoothstep(-.22,-.048,edge);
    float y = p.y + .12*p.x;
    float mist = vapor(p*vec2(1.5,3.2)+vec2(.31*travel,4.7));
    float fold = vapor(p*vec2(.85,1.4)+vec2(2.5,2.7));
    float lane = p.y-.44*p.x-.51+.52*(fold-.5)+.22*sin(p.x*2.6+.2);
    float cloud = bell((lane+.15)/.43)*smoothstep(.21,.83,mist);
    float drift = bell((lane-.18)/.87)*smoothstep(.18,.85,fold);
    vec3 night = mix(vec3(6.,11.,39.),vec3(46.,18.,57.),sat(.36-y*.34));
    night+=vec3(33.,47.,138.)*drift + vec3(111.,43.,104.)*cloud;
    night+=vec3(63.,94.,171.)*bell((lane-.03+.20*mist)/.083)*cloud;
    night+=vec3(26.,56.,100.)*bell((p.y+.55+.32*p.x)/.34)*mist;
    float air = smoothstep(-.84,.9,y+.36*(fold-.5));
    vec3 sky=mix(vec3(255.,169.,146.),vec3(75.,146.,224.),air);
    sky+=vec3(27.,32.,28.)*bell((y+.13)/.48);
    float cloudEdge = .53-mist+.23*sin(p.x*1.5+1.7)+.84*(p.y+.34);
    sky=mix(sky,vec3(255.,221.,202.)+vec3(0.,21.,31.)*mist,
            .83*(1.-smoothstep(-.25,.22,cloudEdge)));
    sky+=vec3(31.,26.,25.)*bell(cloudEdge/.074);
    sky+=vec3(36.,30.,25.)*bell((y-.49+mist*.66)/.083)*smoothstep(.24,.75,fold);
    // A small sun sinks into the cloud bank before the umbra arrives.
    float setting = smoothstep(0.,.59,travel);
    vec2 toSun = p-vec2(1.58,.15-setting*.62);
    float rd=length(toSun);
    float phi=atan(toSun.y,toSun.x);
    float rays=pow(.5+.5*cos(24.*phi),18.)*smoothstep(.34,.42,rd)*(1.-smoothstep(.43,.61+.09*cos(12.*phi),rd));
    vec3 sunLight=vec3(255.,157.,63.)*exp(-rd*rd*1.69);
    float twilight=4.*dusk*(1.-dusk);
    vec3 col = mix(sky,night,dusk);
    col+=vec3(18.,-16.,14.)*twilight+vec3(39.,16.,7.)*bell((y+.44)/.31)*twilight;
    float sun = 1.-smoothstep(.16,.54,travel);
    col+=sun*(sunLight*.32+vec3(102.,90.,62.)*rays);
    col+=sun*vec3(95.,76.,45.)*bell((rd-.393)/(.008+.56*aa));
    float disc = 1.-smoothstep(.305-aa,.305+aa,rd);
    col=mix(col,mix(vec3(255.,253.,209.),vec3(255.,143.,48.),setting),disc*sun);
    vec2 orbit = p-vec2(.15,.2);
    float arc = length(vec2(orbit.x*.4,orbit.y+.27*orbit.x))-.863;
    float gold = bell(arc/(.006+.52*aa))*.35 + bell((arc-.052)/(.004+.39*aa))*.13;
    col+=gold*vec3(164.,117.,84.)*enter;
    vec2 field=p+vec2(.14,.06)*(1.-travel);
    col+=(starsAt(field,2.08)+starsAt(field+4.4,1.41))*(.23+1.03*dusk)*enter;
    float pulse = sin(3.14159265*travel);
    float spark = glint(p-vec2(-1.84,.36),.32+.16*pulse)
                + glint(p-vec2(-.97,-.29),.21)
                + glint(p-vec2(-.45,.61),.15)
                + glint(p-vec2(.03,.19),.16+.28*pulse)
                + glint(p-vec2(-2.16,-.30),.13)
                + glint(p-vec2(.41,-.63),.18)
                + glint(p-vec2(.72,.53),.23);
    col+=mix(vec3(176.,164.,126.),vec3(255.,213.,158.),dusk)*spark*enter;
    vec2 comet=p-vec2(-1.49-.29*travel,-.12+.16*travel);
    float along=dot(comet,vec2(.853,.522));
    float across=dot(comet,vec2(-.522,.853));
    float trail=bell(across/(.009+.48*aa))*exp(-max(0.,along)*3.5)*smoothstep(-aa,aa,along);
    col+=vec3(175.,203.,255.)*(trail+glint(comet,.106))*dusk;
    float md=length(q)-1.;
    float intensity=.64+.38*dot(normalize(q+vec2(.0001)),vec2(-.72,.69));
    col*=1.-.27*exp(-abs(md)*6.);
    col+=mix(vec3(184.,222.,255.),vec3(255.,73.,25.),dusk)*intensity*
         (.76*exp(-abs(md)*32.)+.38*exp(-abs(md)*6.)+.19*exp(-abs(md)*2.));
    col*=.72+.28*enter;
    return col;
}
`;
const lens = depth => `void main(){
    float unit=view.z,aa=1./unit;
    vec2 p=(gl_FragCoord.xy-.5*view.xy)/unit;
    // The round glass lip bends the illuminated track, but not the page behind it.
    vec2 side=vec2(p.x-clamp(p.x,-halfRun,halfRun),p.y);
    vec2 normal=side/max(.001,length(side));
    float glass=length(side)-1.225;
    float shell=1.-smoothstep(-aa,aa,glass);
    float lip=smoothstep(-.19,-.01,glass)*shell;
    p-=normal*${depth}*lip;
    float travel=pose.x, lift=pose.y, dusk=pose.z, power=pose.w;
    float halo=eclipse.x,diamond=eclipse.y,stars=eclipse.z;
`;
const eclipseScene = `    vec2 sun=vec2(halfRun,0.);
    vec2 moon=vec2(mix(-halfRun,halfRun,travel),lift);
    vec2 q=p-moon, r=p-sun;
    float m=length(q),d=length(r);
    float md=m-1., sd=d-.942;
    float day=1.-dusk;
    float edge=slot(p);
    float inTrack=1.-smoothstep(-aa,aa,edge);
    vec3 col;
    if (eclipse.w > .5) {
        col = lunarSky(p,q,travel,dusk,aa,glass);
    } else {
        // Warm penumbra beside the sun, cool scattered light on the far side.
        float twilight=4.*dusk*(1.-dusk);
        col=skyColor(dusk)+mix(vec3(-32.,-25.,13.),vec3(48.,5.,-25.),smoothstep(-1.,1.5,p.x))*twilight;
        col+=starsAt(p,1.35)*.34*twilight*(1.-smoothstep(-1.8,.54,p.x));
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
    }
    if(md<aa*1.2){
        vec3 surface=lunar(q,travel,dusk,stars,lift,aa);
        col=mix(col,surface,1.-smoothstep(-aa*.82,aa*.82,md));
        if(eclipse.w<.5){
            float limb=bell((md+.008)/(.013+.65*aa))+.28*bell(md/.075);
            col+=vec3(227.,151.,74.)*limb*smoothstep(.12,.86,q.x)*sin(pi*travel)*.82;
        }
    }
    // The thin photosphere has a shorter falloff on the lunar side.
    if(eclipse.w>.5) {
        float gleam = .53 + .45 * (-q.x*.78+q.y*.61);
        col+=mix(vec3(229.,248.,255.),vec3(255.,157.,81.),dusk)*gleam*bell(md/(.012+.64*aa));
        col+=vec3(255.,193.,114.)*glint(q-vec2(-.80,.60),.23)*dusk;
        col+=vec3(145.,131.,226.)*bell((glass+.081)/(.008+.42*aa))*.26;
    } else if(halo>.0001){
        float phi=atan(q.y,q.x);
        float stream=1.+.068*sin(7.*phi)+.036*sin(18.*phi+.4)+.04*cos(27.*phi)+.023*sin(39.*phi);
        float rolloff=abs(md)*(md<0.?1.65:1.);
        float line=exp(-rolloff/(.012+.5*aa))*.62+.33*exp(-rolloff/.075);
        float haze=(.25*exp(-rolloff/.214)+.075*exp(-rolloff/.54))*stream;
        haze*=.36+.64*smoothstep(-.12,.015,md);
        col+=vec3(232.,227.,218.)*(line+haze)*halo;
    }
    if(eclipse.w<.5 && diamond>.0001){
        vec2 f=p-(moon+vec2(.981,.026));
        float dist=length(f);
        float blaze=exp(-dist*3.)+.45*exp(-dist*.94)+1.42*exp(-dist*14.);
        col+=vec3(167.,99.,54.)*blaze*diamond+vec3(246.,235.,211.)*exp(-dist*8.)*diamond;
        col+=vec3(102.,76.,49.)*exp(-abs(f.y)*104.-abs(f.x)*2.9)*diamond;
    }
`;
const reflection = `    // Fresnel reflection and a narrow caustic along the two edges of the lens.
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

function makeRenderer(canvas, image, variant, artwork) {
  // Compile only the selected landscape. Both use the same refractive glass lip.
  const fragment = artwork
    ? common + artwork + lens(variant === 'lily' || variant === 'aurora' ? .115 : .04) + '    vec3 col = landscape(p,travel,aa);\n' + reflection
    : common + astronomy + lens(.115) + eclipseScene + reflection;
  const gl = canvas.getContext('webgl2', { antialias:false, alpha:true, depth:false });
  if (!gl) return null;
  const program = gl.createProgram();
  const map = artwork ? null : gl.createTexture();
  function destroy() {
    if (map) gl.deleteTexture(map);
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
    if (map) {
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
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
      gl.uniform4f(eclipse, halo, flash, stars, variant === 'lunar' ? 1 : 0);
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
  const nature = ['lily', 'aurora', 'sakura', 'butterfly', 'jelly', 'galaxy'].includes(config.variant);
  const variant = nature || config.variant === 'lunar' ? config.variant : 'solar';
  button.dataset.variant = variant;
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-checked', String(theme === 'dark'));
  button.setAttribute('aria-label', ariaLabel);
  const face = doc.createElement('span');
  face.className = 'eclipse-face';
  face.setAttribute('aria-hidden', 'true');
  const nightFace = face.cloneNode();
  nightFace.classList.add('eclipse-night');
  button.append(face, nightFace);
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
  const previousNight = scope.style.getPropertyValue('--glass-night');
  const priority = scope.style.getPropertyPriority('--glass-night');
  const publishNight = () => scope.style.setProperty('--glass-night', (100 * progress).toFixed(3) + '%');
  publishNight();
  const image = nature ? null : new win.Image();
  let artwork;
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
      button.style.setProperty('--eclipse-fade', dusk.toFixed(4));
      button.style.setProperty('--eclipse-sky', `rgb(${234-220*dusk} ${231-215*dusk} ${227-207*dusk})`);
      button.style.setProperty('--eclipse-x', (progress*157.5) + '%');
    }
  }
  function setProgress(next) {
    if (progress === next) return;
    progress = next;
    publishNight();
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
      try { renderer = makeRenderer(canvas, image, variant, artwork); }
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
  // Let a host copy just the assets for the chosen design.
  if (nature) {
    import('./glass-nature-scenes.js').then(module => {
      artwork = module[variant];
      ready = true;
      updateSurface();
    }).catch(() => { /* Keep the CSS face if the optional scene file is missing. */ });
  } else {
    image.src = new URL('./eclipse-luna.png', import.meta.url).href;
    image.decode().then(() => { ready = true; updateSurface(); }, () => { /* Keep the CSS face. */ });
  }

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
    scope.style.setProperty('--glass-night', previousNight, priority);
    button.remove();
  };
  return button;
}
