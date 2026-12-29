/* Optional WebGL2 scenes for the glass theme switch. All dimensions use the
   radius of the sliding lens. The host supplies noise, glints and the glass lip. */
const optics = `
mat2 turn(float a) {
    float s=sin(a), c=cos(a);
    return mat2(c,s,-s,c);
}
float fillEdge(float distance, float aa) {
    return 1.-smoothstep(-aa,aa,distance);
}
// A floating cabochon with a white bevel and a reflected line on its lower rim.
vec3 jewel(vec3 backdrop, vec3 face, vec2 q, float aa, vec3 tint) {
    float r=length(q);
    float d=r-1.;
    vec2 n=q/max(r,.001);
    float light=dot(n,vec2(-.58,.815));
    float rim=pow(abs(light),4.);
    float edge=bell((d+.02)/(.011+.68*aa));
    float caustic=bell((d+.069)/.035)*pow(max(-light,0.),3.);
    backdrop*=1.-.38*exp(-abs(length(q+vec2(-.025,.067))-1.)*12.);
    backdrop+=tint*.22*exp(-abs(d)*6.);
    face*=1.-.19*bell((d+.05)/.052);
    face+=vec3(90.,115.,130.)*bell((d+.107)/.033)*max(light,0.);
    vec3 c=mix(backdrop,face,fillEdge(d,aa));
    c+=tint*(.54*caustic+.18*bell((d+.012)/.066));
    c=mix(c,vec3(255.),(.32+.6*rim)*edge);
    return c+vec3(254.,246.,214.)*glint(q-vec2(-.615,.765),.135);
}
`;

// A top-down pond. Each whorl has its own curvature, veins, occlusion and
// opening angle. Advancing the slider opens the blossom and cools its petals.
export const lily = optics + `
vec3 dew(vec3 c, vec2 p, float r, float aa) {
    vec2 t=p/r;
    float z=length(t);
    vec3 bead=c*(.78+.43*sat(-t.y));
    bead+=vec3(215.,255.,241.)*(bell(length(t-vec2(-.32,.4))/.30)+.45*bell((z-.81)/.10));
    c*=1.-.25*bell(length(t-vec2(.12,-.28))/.95);
    return mix(c,bead,fillEdge(length(p)-r,aa));
}
vec3 pad(vec3 c, vec2 p, float angle, float size, float night, float aa) {
    vec2 t=turn(angle)*p/size;
    float r=length(t);
    if (r>1.35) return c;
    float a=atan(t.y,t.x+.0001);
    float cut=.13*t.x-abs(t.y);
    float edge=max(r-.98-.016*cos(a*9.)-.01*cos(a*17.),cut);
    float vein=sin(6.*a+.21*r);
    float veins=bell(vein/(.063+.09*(1.-r)))*.4+.19*bell(sin(18.*a+.8*r*r)/.14);
    float grain=cloudNoise(20.*t);
    vec3 leaf=mix(vec3(17.,113.,87.),vec3(140.,209.,133.),sat(.12+.7*r+.25*t.y+.13*grain));
    leaf+=vec3(53.,55.,26.)*(veins+.35*bell((r-.05)/.12));
    leaf=mix(leaf,leaf*vec3(.17,.35,.64)+vec3(6.,7.,28.),night);
    leaf+=vec3(125.,178.,149.)*bell(edge/.019)*(.62+.38*t.y);
    c*=1.-.44*exp(-abs(edge+.075*t.y)*11.);
    c=mix(c,leaf,fillEdge(edge,aa/size));
    return dew(c,(t-vec2(-.35,.27))*size,size*.127,aa);
}
vec3 whorl(vec3 c,vec2 p,float count,float len,float width,float offset,float row,float night,float aa) {
    float stepA=2.*pi/count;
    float sector=floor((atan(p.y,p.x+.0001)+offset)/stepA+.5);
    for(int i=-1;i<=1;i++) {
        float theta=(sector+float(i))*stepA-offset;
        vec2 local=turn(-theta)*p;
        float h=len*(.988+.034*sin(theta*5.+row*1.75));
        float u=local.x/h;
        if (u<.01 || u>1.09) continue;
        float curve=local.y-.12*local.x*(1.-u);
        float breadth=width*pow(max(.001,sin(pi*sat(u))),.74)*(.76+.39*u);
        float edge=max(abs(curve)-breadth,local.x-h);
        float v=curve/max(.006,breadth);
        float light=.52+.48*sin(theta-.55);
        float silk=pow(sat(1.-.83*abs(v)),.7);
        float ribs=sin(27.*v+4.*u)*.041+sin(61.*v-5.*u)*.018;
        float fold=bell((v+.44-.2*u)/.3);
        float t=sat(.14+.40*u+.18*light+.20*silk+.12*fold+ribs-.065*row);
        vec3 pink=mix(vec3(165.,22.,81.),vec3(255.,137.,166.),smoothstep(.05,.61,t));
        pink=mix(pink,vec3(255.,247.,222.),smoothstep(.52,.98,t));
        vec3 blue=mix(vec3(47.,15.,118.),vec3(129.,106.,249.),smoothstep(.16,.66,t));
        blue=mix(blue,vec3(162.,250.,255.),smoothstep(.59,.99,t));
        vec3 petal=mix(pink,blue,night);
        petal+=vec3(35.,33.,21.)*bell(v/.13)*sat(u)*.75;
        petal+=vec3(44.,58.,68.)*bell((edge+.012)/(.011+aa*.33))*sat(.6+.45*v);
        petal*=.76+.24*smoothstep(.12,.56,u);
        float shade=exp(-max(0.,edge)*27.)*smoothstep(.03,.25,u);
        c*=1.-.36*shade;
        c=mix(c,petal,fillEdge(edge,aa*.72));
    }
    return c;
}
vec3 blossom(vec2 p,vec3 water,float night,float aa) {
    float r=length(p);
    if (r>1.05) return water;
    float a=atan(p.y,p.x+.0001);
    float spin=.34*night;
    vec3 c=water*.74+vec3(31.,16.,32.)+vec3(97.,146.,167.)*pow(sat(r),7.)*.55;
    float open=mix(.87,1.,night);
    c=whorl(c,p,11.,.965*open,.196,.31+spin,0.,night,aa);
    c=whorl(c,p,9.,.783*open,.181,.65+spin,1.,night,aa);
    c=whorl(c,p,8.,.58*open,.155,-.52+spin,1.6,night,aa);
    c=whorl(c,p,7.,.41*open,.113,.64+spin,1.2,night,aa);
    // Two rings of slender gold stamens around a warm, luminous seed head.
    float threads=.184+.067*pow(.5+.5*cos(22.*a+sin(7.*a)),2.)+.023*sin(9.*a);
    vec3 gold=mix(vec3(255.,151.,36.),vec3(255.,223.,134.),night);
    c=mix(c,gold*(.8+.19*cos(22.*a)),fillEdge(r-threads,aa));
    c+=vec3(130.,116.,56.)*bell((r-threads)/(.016+aa*.28));
    c=mix(c,vec3(230.,121.,22.)+vec3(42.,76.,68.)*bell(r/.09),fillEdge(r-.122,aa));
    c+=vec3(175.,142.,83.)*(.10+.48*night)*bell(r/.30);
    c+=vec3(255.,229.,155.)*glint(p,.095+.092*night);
    c=dew(c,p-vec2(.29,.46)*open,.04,aa);
    return c;
}
vec3 landscape(vec2 p,float travel,float aa) {
    float night=smoothstep(.04,.97,travel);
    vec2 q=p-vec2(mix(-halfRun,halfRun,travel),0.);
    vec2 w=p+vec2(.11,-.17)*travel;
    float f=vapor(w*1.62+3.);
    float streak=vapor(w*vec2(2.2,3.8)+.43*f);
    float depth=sat(.39+.37*w.y+.74*(f-.5)+.17*sin(2.5*w.x));
    vec3 day=mix(vec3(14.,136.,151.),vec3(177.,240.,210.),depth);
    day+=vec3(85.,43.,14.)*bell(length(w-vec2(1.69,.9))/1.4);
    vec3 pond=mix(vec3(8.,15.,55.),vec3(19.,94.,143.),depth);
    pond+=vec3(59.,19.,94.)*bell(length(w-vec2(-1.,-.67))/.91);
    vec3 water=mix(day,pond,night);
    water+=vec3(80.,103.,101.)*(.19*bell((streak-.51)/.084)+.16*bell((streak-.52)/.021));
    float r=length(q);
    float wave=r-.14*sin(pi*travel)+.013*sin(13.*p.x+streak*7.);
    water+=vec3(110.,135.,135.)*(.54*bell((wave-1.18)/(.012+aa*.45))+.22*bell((wave-1.31)/.024));
    water=pad(water,p-vec2(1.25,-.34)-.08*travel,-2.69,.588,night,aa);
    water=pad(water,p-vec2(2.15,.34)-.055*travel,.87,.39,night,aa);
    water=pad(water,p-vec2(-1.73,.33)+.08*travel,1.3,.61,night,aa);
    water=pad(water,p-vec2(-.97,.72)+.06*travel,2.7,.28,night,aa);
    for(int i=0;i<7;i++){
        float k=float(i);
        vec2 dp=p-vec2(-2.16+.692*k,.72*sin(4.72*k-1.2))-.14*vec2(cos(k),sin(k))*travel;
        dp=turn(2.29*k+.46*travel)*dp;
        float u=dp.x/(.09+.061*hash(vec2(k,5.)));
        float v=dp.y-.025*u*u;
        float leaf=max(abs(v)-.059*pow(max(.001,1.-u*u),.74)*(1.+.42*u),.10*(abs(u)-1.));
        vec3 rose=mix(vec3(255.,184.,188.),vec3(170.,149.,255.),night);
        rose+=vec3(39.,74.,66.)*(.6*bell((v-.01)/.018)+.45*u);
        water*=1.-.19*bell((leaf+.6*v)/.033);
        water=mix(water,rose,fillEdge(leaf,aa));
    }
    vec2 fireflies=p+vec2(.12,.25)*travel;
    water+=starsAt(fireflies,1.81)*mix(.25,.68,night)*vec3(1.,1.,.71);
    float spark=glint(p-vec2(.37,.51),.235)+glint(p-vec2(-.56,-.41),.27)
               +glint(p-vec2(1.49,.43),.16)+glint(p-vec2(-2.12,-.07),.17);
    water+=vec3(255.,242.,162.)*spark;
    vec3 face=blossom(q,water,night,aa);
    return jewel(water,face,q,aa,mix(vec3(255.,228.,174.),vec3(138.,232.,255.),night));
}
`;

// A stratified alpine horizon. Reflect the actual sky and ridgelines in
// wind-ruffled water, then refract them through the moving sun / moon lens.
export const aurora = optics + `
float ridge(float x, float seed) {
    float w=.22, h=0.;
    for(int i=0;i<6;i++) {
        h+=(cloudNoise(vec2(x,seed))-.5)*w;
        x=x*2.08+1.76;
        w*=.53;
    }
    return h;
}
vec3 ribbon(vec2 p,float phase,float power) {
    float x=p.x+.2*p.y+phase;
    float y=.48+.29*sin(1.93*x+1.36)+.156*sin(3.64*x)+.051*sin(8.1*x);
    float u=p.y-y;
    float weave=cloudNoise(vec2(48.*x+5.*u,4.9));
    float ray=cloudNoise(vec2(113.*x+10.*u,7.4));
    float curtain=exp(-3.7*max(0.,u)) * smoothstep(-.075,.052,u);
    float band=.84*bell(u/.087)+.4*bell(u/.31)+1.2*curtain*(.33+.79*weave+.27*ray);
    vec3 glow=mix(vec3(24.,218.,142.),vec3(156.,54.,216.),smoothstep(-.01,.36,u+.072*sin(x*3.8)));
    return glow*band*power*(.4+.32*cloudNoise(vec2(4.*x,2.9))+.13*weave);
}
vec3 highlands(vec2 p,float night,float travel,float aa) {
    float y=p.y;
    float x=p.x;
    float haze=vapor(vec2(x*.83,y*4.74)+vec2(-.09*travel,8.));
    float alt=smoothstep(-.22,1.23,y+.13*haze);
    vec3 sunset=mix(vec3(255.,177.,98.),vec3(232.,119.,131.),smoothstep(-.13,.48,y));
    sunset=mix(sunset,vec3(94.,110.,182.),smoothstep(.21,1.25,y));
    sunset+=vec3(47.,52.,48.)*bell((y-.2+.095*sin(x*2.2)-.67*haze)/.075);
    sunset+=vec3(32.,30.,26.)*bell((y-.09-.46*haze)/.05);
    vec3 sky=mix(vec3(36.,98.,137.),vec3(7.,9.,44.),pow(alt,.56));
    sky+=vec3(28.,17.,65.)*haze;
    sky+=ribbon(p,.29*travel,.76)+ribbon(p+vec2(1.2,-.25),-.54*travel,.29);
    sky+=(starsAt(p,2.46)+starsAt(p+4.71,1.85))*.86;
    sky+=vec3(240.,247.,255.)*(glint(p-vec2(-1.94,.64),.16)+glint(p-vec2(-.58,.87),.12));
    vec3 c=mix(sunset,sky,night);
    float farRidge=.1+.12*sin(x*3.4+4.)+ridge(x*3.1,22.1);
    vec3 farColor=mix(vec3(197.,118.,131.),vec3(54.,74.,126.),night);
    c=mix(c,farColor+18.*haze,fillEdge(y-farRidge,aa));
    // Angular peaks and the branching snow channels below the summit.
    float peak=max(.48-abs(x-1.64)*.91,.29-abs(x-.78)*.72);
    peak=max(peak,max(.425-abs(x+1.26)*.85,.28-abs(x+2.01)*.94));
    float top=max(peak,-.07+.11*sin(5.4*x))+ridge(x*5.3,12.1);
    float rock=vapor(vec2(12.*x+5.9*y,y*3.4));
    float sunSide=smoothstep(-.04,.09,top-max(peak,-.07)+.14*(rock-.51)+.068*cos(13.*x+4.*y));
    vec3 cliff=mix(vec3(109.,69.,113.),vec3(20.,37.,79.),night);
    cliff+=mix(vec3(92.,57.,17.),vec3(13.,55.,58.),night)*sunSide;
    vec3 snow=mix(vec3(255.,211.,180.),vec3(131.,209.,237.),night);
    float ice=smoothstep(.048,.24,y+(rock-.51)*.39+.18*sunSide);
    cliff=mix(cliff,snow,ice*(.31+.69*sunSide));
    c=mix(c,cliff,fillEdge(y-top,aa));
    // A pine fringe at the waterline, taller on the outer shores.
    float ground=-.27+.086*cos(2.65*x)+.095*smoothstep(1.6,2.56,abs(x))+ridge(x*3.,10.2)*.53;
    float treeX=x*13.4;
    float h=(.066+.138*hash(vec2(floor(treeX),12.)))*(.63+1.83*smoothstep(1.94,2.53,abs(x)));
    float t=(y-ground)/h;
    float needles=.68*(1.-t)*(.53+.47*(1.-fract(4.6*t)));
    float edge=max((abs(fract(treeX)-.5)-needles)/13.4,y-ground-h);
    vec3 forest=mix(vec3(64.,43.,80.),vec3(6.,24.,48.),night);
    c=mix(c,forest,fillEdge(min(y-ground,edge),aa));
    return c;
}
vec3 landscape(vec2 p,float travel,float aa) {
    float night=smoothstep(.04,.95,travel);
    vec2 q=p-vec2(mix(-halfRun,halfRun,travel),0.);
    float r=length(q);
    vec2 v=p-q*.17*sat(1.-r*r);
    float water=-.315-v.y;
    float waves=cloudNoise(vec2(v.x*4.,v.y*112.+2.*travel));
    float distortion=(waves-.5)*(.034+.37*max(0.,water));
    vec2 sky=vec2(v.x+step(0.,water)*distortion,-.315+abs(water)+distortion*step(0.,water));
    vec3 c=highlands(sky,night,travel,aa);
    float sunpath=bell((q.x+distortion*2.)/(.16+.45*max(0.,water)));
    vec3 lake=c*vec3(.72,.79,.96)+vec3(13.,13.,20.)*(1.-night);
    lake+=mix(vec3(255.,179.,76.),vec3(94.,214.,235.),night)*sunpath*smoothstep(.35,.83,waves);
    lake+=vec3(52.,51.,67.)*smoothstep(.66,.94,waves);
    c=mix(c,lake,smoothstep(-aa,aa,water));
    c+=vec3(96.,101.,130.)*bell(water/(aa*.45+.006))*.65;
    // A solar disk cools to a sliver of moonlight inside the clear globe.
    vec2 u=q-vec2(0.,.115);
    float rad=length(u);
    float moonEdge=length(u-vec2(.295,.205)*night)-.552;
    float lit=fillEdge(rad-.566,aa)*(1.-night*fillEdge(moonEdge,aa));
    vec3 gold=vec3(255.,166.,64.), blue=vec3(115.,219.,251.);
    vec3 light=mix(gold,blue,night);
    c+=light*exp(-1.72*rad*rad)*.30;
    vec3 lens=c*(1.-.24*night)+vec3(4.,8.,14.);
    lens+=light*(.26*bell(rad/.9)+.42*bell((rad-.566)/.054))*(1.-night*fillEdge(moonEdge,aa));
    vec3 star=mix(vec3(255.,226.,137.),vec3(217.,248.,255.),night);
    star+=vec3(31.,34.,81.)*sat(.54+1.25*u.y);
    lens=mix(lens,star,lit);
    lens+=vec3(237.,245.,255.)*night*(glint(u-vec2(.19,.06),.27)+glint(u-vec2(.38,.38),.137));
    float a=atan(u.y,u.x+.001);
    float spokes=pow(.5+.5*cos(24.*a+travel),38.);
    lens+=vec3(155.,116.,71.)*spokes*bell((rad-.725)/(.087+.041*cos(12.*a)))*(1.-night);
    return jewel(c,lens,q,aa,mix(vec3(255.,208.,145.),vec3(124.,240.,253.),night));
}
`;
