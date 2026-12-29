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
    float phase=4.*night*(1.-night);
    float spin=.34*night;
    vec3 c=water*.74+vec3(31.,16.,32.)+vec3(97.,146.,167.)*pow(sat(r),7.)*.55;
    float open=mix(.87,1.,night);
    c=whorl(c,p,11.,.965*open,.196,.31+spin,0.,night,aa);
    c=whorl(c,p,9.,.783*open,.181,.65+spin-.072*phase,1.,night-.061*phase,aa);
    c=whorl(c,p,8.,.58*open,.155,-.52+spin-.13*phase,1.6,night-.118*phase,aa);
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
    water+=vec3(-24.,-8.,15.)*4.*night*(1.-night);
    float wake=length(vec2(q.x*1.08,q.y))-.98-.85*travel;
    water+=vec3(114.,224.,231.)*bell(wake/(.012+aa*.45))*night*(1.-night);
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
    c+=vec3(-29.,-27.,9.)*4.*night*(1.-night)*alt;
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
    // Sweep one occluder in from outside the disk. At half travel the
    // crescent has a defined silhouette, with no double-exposed sun.
    float cut=smoothstep(.13,.71,travel);
    float moonEdge=length(u-vec2(.295,.205)*mix(3.35,1.,cut))-.552;
    float lit=fillEdge(rad-.566,aa)*smoothstep(-aa,aa,moonEdge);
    vec3 gold=vec3(255.,166.,64.), blue=vec3(115.,219.,251.);
    vec3 light=mix(gold,blue,night);
    c+=light*exp(-1.72*rad*rad)*.30;
    vec3 lens=c*(1.-.24*night)+vec3(4.,8.,14.);
    lens*=1.-.39*fillEdge(rad-.6,aa)*fillEdge(moonEdge,aa)*sin(pi*night);
    lens+=light*(.26*bell(rad/.9)+.42*bell((rad-.566)/.054))*smoothstep(-.025,.025,moonEdge);
    vec3 star=mix(vec3(255.,226.,137.),vec3(217.,248.,255.),night);
    star+=vec3(31.,34.,81.)*sat(.54+1.25*u.y);
    lens=mix(lens,star,lit);
    lens+=vec3(237.,245.,255.)*smoothstep(.66,.94,travel)*(glint(u-vec2(.19,.06),.27)+glint(u-vec2(.38,.38),.137));
    float a=atan(u.y,u.x+.001);
    float spokes=pow(.5+.5*cos(24.*a+travel),38.);
    lens+=vec3(155.,116.,71.)*spokes*bell((rad-.725)/(.087+.041*cos(12.*a)))*(1.-smoothstep(.02,.46,travel));
    return jewel(c,lens,q,aa,mix(vec3(255.,208.,145.),vec3(124.,240.,253.),night));
}
`;

// Cherry branches frame a sunlit valley. Petals follow curved paths in
// the wind while the sun cools into a pearl moon.
export const sakura = optics + `
float sprig(vec2 p,vec2 a,vec2 b,float w) {
    vec2 d=b-a;
    float t=sat(dot(p-a,d)/dot(d,d));
    return length(p-a-t*d)-w*(1.-.73*t);
}
vec3 flower(vec3 c,vec2 p,float r,float spin,float night,float aa){
    vec2 t=p/r;
    if(length(t)>1.25)return c;
    float a=atan(t.y,t.x+.001)+spin;
    float rad=length(t);
    float lobes=.77+.22*cos(5.*a)-.16*pow(.5+.5*cos(5.*a),26.);
    float d=(rad-lobes)*r;
    vec3 pink=mix(vec3(215.,45.,96.),vec3(255.,215.,221.),sat(.05+1.17*rad+.15*t.y));
    pink+=vec3(17.,32.,38.)*bell(sin(5.*a)*3.);
    pink=mix(pink,pink*vec3(.89,.63,.94)+vec3(18.,8.,43.),night);
    pink+=vec3(61.,76.,55.)*bell((d+.013)/.014);
    pink=mix(pink,vec3(255.,208.,127.),fillEdge((rad-.225-.095*cos(11.*a))*r,aa));
    c*=1.-.16*bell((d-.012)/.035);
    return mix(c,pink,fillEdge(d,aa*.74));
}
vec3 branch(vec3 c,vec2 p,float night,float aa){
    vec2 b=p-vec2(1.12,.55);
    float wood=sprig(b,vec2(1.76,-.44),vec2(.85,.035),.072);
    wood=min(wood,sprig(b,vec2(.86,.03),vec2(.16,.09),.035));
    wood=min(wood,sprig(b,vec2(.56,.05),vec2(-.39,.43),.019));
    wood=min(wood,sprig(b,vec2(1.14,-.08),vec2(.62,-.51),.032));
    wood=min(wood,sprig(b,vec2(.75,-.4),vec2(.33,-.34),.018));
    c=mix(c,mix(vec3(108.,44.,66.),vec3(29.,14.,50.),night),fillEdge(wood,aa));
    for(int i=0;i<18;i++){
        float k=float(i);
        bool low=i>=12;
        float x=low?.32+(k-12.)*.14:1.57-k*.165;
        float y=low?-.38+.17*(x-.42):.04-.32*max(0.,x-.86)+.40*max(0.,.53-x);
        vec2 pos=vec2(x,y+.29*(hash(vec2(k,3.7))-.5));
        float size=.09+.16*hash(vec2(k,12.4));
        c=flower(c,b-pos,size,k*.78,night,aa);
    }
    return c;
}
vec3 landscape(vec2 p,float travel,float aa){
    float night=smoothstep(.06,.96,travel);
    vec2 q=p-vec2(mix(-halfRun,halfRun,travel),0.);
    float f=vapor(vec2(1.28*p.x,5.*p.y)+.16*travel);
    float h=sat(.29+.64*p.y+.22*f);
    vec3 c=mix(mix(vec3(255.,191.,152.),vec3(249.,219.,215.),h),
               mix(vec3(148.,72.,139.),vec3(25.,23.,77.),h),night);
    c+=vec3(42.,36.,33.)*bell((p.y-.47*f)/.084);
    c+=night*starsAt(p,2.1);
    for(int i=0;i<3;i++){
        float layer=float(i);
        float peak=.06-.23*layer+.16*sin(2.5*p.x+layer*3.)+.09*sin(4.*p.x);
        peak+=.36*(vapor(vec2(2.*p.x+layer*4.+.12*travel,3.))-.45);
        vec3 hill=mix(vec3(233.,142.,158.)-vec3(47.,32.,22.)*layer,vec3(78.,50.,110.)-vec3(25.,18.,26.)*layer,night);
        hill+=vec3(65.,57.,57.)*sat((peak-p.y)*2.1)*(.95-.64*night);
        c=mix(c,hill,fillEdge(p.y-peak,aa+.016));
    }
    // Eaves of a distant pagoda and windows that light up at twilight.
    vec2 u=p-vec2(.72-.62*travel,-.58);
    float dx=abs(u.x);
    float ink=max(dx-.011,abs(u.y-.55)-.24);
    float windows=0.;
    for(int i=0;i<3;i++){
        float w=.384-.052*float(i), t=dx/w;
        float y=u.y-.185*float(i);
        float d=max(dx-w,abs(y-.17-.14*exp(-5.*t)-.064*pow(min(t,1.),4.))-.046*(1.-.74*t));
        ink=min(ink,min(d,max(dx-.485*w,abs(y-.08)-.088)));
        windows+=fillEdge(max(dx-.38*w,abs(y-.076)-.034),aa)*smoothstep(.28,.6,abs(cos(57.*dx)));
    }
    c=mix(c,mix(vec3(113.,44.,66.),vec3(24.,17.,48.),night),fillEdge(ink,aa));
    c+=vec3(242.,146.,46.)*windows*(.38+.62*night);
    float ground=-.65+.12*sin(p.x*2.)+.19*(vapor(p*3.)-.4);
    c=mix(c,mix(vec3(112.,45.,72.),vec3(26.,15.,50.),night),fillEdge(p.y-ground,aa));
    c=branch(c,p,night,aa);
    c=branch(c,vec2(-p.x+.15,p.y+.13),night,aa);
    vec3 tint=mix(vec3(255.,154.,73.),vec3(205.,190.,255.),night);
    float r=length(q);
    float rock=vapor(q*4.+2.);
    vec3 sun=mix(vec3(255.,122.,72.),vec3(255.,239.,163.),sat(.43+.54*q.y+.14*rock));
    vec3 moon=mix(vec3(126.,150.,212.),vec3(235.,230.,252.),sat(.44+.50*rock-.21*q.x+.16*q.y));
    float haze=bell((q.y+.36+f*.22)/.038)+.4*bell((q.y+.11+f*.21)/.045);
    float twilight=4.*night*(1.-night);
    vec3 rose=mix(vec3(255.,86.,67.),vec3(255.,216.,189.),sat(.48+.57*q.y+.26*rock));
    vec3 face=mix(mix(sun,moon,night),rose,twilight*.86)+vec3(60.,39.,40.)*haze;
    face+=vec3(64.,26.,19.)*twilight*bell((r-.766)/.018);
    // Keep the foreground pagoda in silhouette as the luminous disk passes.
    float silhouette=fillEdge(min(ink,p.y-ground),aa);
    vec3 lantern=mix(vec3(84.,29.,57.),vec3(36.,20.,57.),night)+vec3(224.,127.,40.)*windows;
    face=mix(face,lantern,.86*silhouette*twilight*twilight);
    face+=vec3(255.,244.,197.)*glint(q-vec2(-.48,.51),.23)*night;
    face=mix(face,c*.59+tint*.37,smoothstep(.78-aa,.78+aa,r));
    c=jewel(c,face,q,aa,tint);
    for(int i=0;i<17;i++){
        float k=float(i);
        vec2 a=vec2(-2.66+.317*k+.33*travel,.712*sin(5.7*k+.34)-.39*travel+.19);
        vec2 d=turn(2.3*k+1.8*travel)*(p-a);
        float edge=length(vec2(.56*d.x,d.y-1.53*d.x*d.x))-(.028+.026*hash(vec2(k,2.))+.15*d.x);
        c=mix(c,mix(vec3(255.,178.,200.),vec3(255.,222.,241.),sat(.5+8.*d.y)),fillEdge(edge,aa));
    }
    return c;
}
`;

// Wings have separate fore- and hindwing contours, dark veins, an ivory
// spotted border and a shared hinge. The wings pitch once during travel.
export const butterfly = optics + `
vec3 wing(vec3 c,vec2 p,float night,float aa,bool upper){
    vec2 a=turn(upper?-.64:.83)*(p-vec2(.018,upper?.07:-.025));
    float len=upper?.931:.775;
    float u=a.x/len;
    float center=upper?.16*sin(sat(u)*pi)-.062*u:-.08*sin(sat(u)*pi);
    float v=a.y-center;
    float width=(upper?.33:.314)*pow(max(.0001,sin(pi*sat(u))),upper?.64:.57)*(.58+.74*u);
    float angle=atan(a.y,a.x+.001);
    float border=max(abs(v)-width,abs(a.x-len*.5)-len*.5);
    border+=.012*sin(angle*35.)*smoothstep(.62,.95,u);
    if(border>.085)return c;
    float vein=abs(sin((angle+.12*sin(4.*u)+.11*u)*18.));
    float cell=length(vec2((u-.34)*2.94,(v-.035)*8.9));
    float line=max(bell(vein/.16)*smoothstep(.35,.57,u),bell((cell-1.)/.072)*.82);
    float dust=hash(floor(p*264.))-.5;
    float gleam=sat(.19+.44*sin(2.85*u)+.3*vein+.155*dust+.25*v);
    vec3 amber=mix(vec3(201.,43.,17.),vec3(255.,195.,43.),gleam);
    vec3 morpho=mix(vec3(34.,25.,146.),vec3(35.,222.,251.),gleam);
    morpho+=vec3(44.,45.,75.)*bell((u-.6)/.18);
    vec3 ink=mix(vec3(48.,22.,27.),vec3(8.,9.,46.),night);
    // The iridescent band moves from the hinge to the outer wing margin.
    float wave=smoothstep(-.32,.32,1.64*night-.32-u);
    vec3 violet=mix(vec3(105.,25.,146.),vec3(244.,155.,250.),gleam);
    vec3 hue=mix(mix(amber,morpho,wave),violet,4.*wave*(1.-wave));
    hue=mix(hue,ink,.8*line);
    hue=mix(hue,ink,smoothstep(-.098,-.045,border));
    hue+=vec3(251.,238.,213.)*bell((border+.044)/(.012+aa*.28))*smoothstep(.56,.89,sin(angle*53.+u*18.));
    hue+=vec3(62.,44.,32.)*bell((border+.017)/.011);
    c*=1.-.27*bell(border/.063);
    return mix(c,hue,fillEdge(border,aa));
}
vec3 landscape(vec2 p,float travel,float aa){
    float night=smoothstep(.03,.96,travel);
    vec2 q=p-vec2(mix(-halfRun,halfRun,travel),0.);
    float mist=vapor(p*1.25+vec2(.26*travel,.4));
    float haze=sat(mist*1.15+.22*p.y-.13);
    vec3 c=mix(mix(vec3(39.,88.,50.),vec3(254.,217.,123.),haze),
        mix(vec3(6.,8.,41.),vec3(31.,111.,144.),haze),night);
    float sun=bell(length(p-vec2(1.67,.6))/.98);
    c+=vec3(107.,89.,44.)*sun*(1.-night);
    // Backlit grasses and circles of defocused light in the meadow.
    for(int i=0;i<18;i++){
        float k=float(i);
        float t=hash(vec2(k,2.35));
        vec2 off=vec2(.3*k-2.55+.27*cos(4.*k),2.15*(hash(vec2(k,.32))-.5));
        float r=length(p-off-.095*vec2(1.,-1.)*travel)-.046-.206*t;
        c+=mix(vec3(108.,85.,42.),vec3(58.,94.,125.),night)*(.4*fillEdge(r,.052)+.12*bell(r/.04));
        vec2 b=p-vec2(-2.69+.323*k,-1.2);
        float u=b.y/(.37+.85*t);
        float leaf=abs(b.x-.3*sin(11.*k)*u*u)-.057*sin(pi*sat(u));
        c=mix(c,mix(vec3(38.,78.,23.),vec3(7.,14.,43.),night),.69*fillEdge(max(leaf,u-1.),aa+.013));
    }
    float change=4.*night*(1.-night);
    c+=vec3(-20.,-27.,38.)*change;
    float path=p.y-.28*sin(p.x*2.+.53*travel);
    vec3 trail=mix(mix(vec3(255.,208.,84.),vec3(71.,208.,255.),night),vec3(246.,163.,255.),change*.87);
    c+=trail*(.62*bell(path/(.008+.41*aa))+.23*bell((path+.11)/.014)+.14*bell(path/.17));
    c+=starsAt(p+travel*.16,2.82)*vec3(1.,.93,.65);
    c+=trail*(glint(p-vec2(.61,.63),.24)+glint(p-vec2(-.86,-.34),.17)+glint(p-vec2(-1.53,.43),.18));
    vec2 b=turn(.22-.44*travel)*q;
    b.x=abs(b.x)/(1.-.23*change*change);
    vec3 face=.47*c+trail*.27;
    face=wing(face,b,night,aa,false);
    face=wing(face,b,night,aa,true);
    float body=length((b-vec2(0.,-.031))*vec2(1.,.154))-.061;
    float horn=abs(b.x-.025-.51*pow(max(0.,b.y-.28),1.64))-.009;
    vec3 ink=vec3(30.,15.,34.)+vec3(60.,50.,38.)*bell((b.x-.024)/.01);
    face=mix(face,ink,fillEdge(min(body,max(horn,abs(b.y-.55)-.26)),aa));
    face+=trail*glint(b-vec2(.205,.81),.085);
    return jewel(c,face,q,aa,trail);
}
`;

// A glass bell, scalloped rim and trailing oral arms. Surface rays recede
// as the anemones and jellyfish become bioluminescent.
export const jelly = optics + `
vec3 medusa(vec3 c,vec2 p,float night,float motion,float aa){
    float pulse=sin(pi*motion);
    p.y-=.085*pulse;
    p.x*=1.+.118*pulse;
    vec3 glow=mix(vec3(255.,153.,106.),vec3(99.,202.,255.),night);
    vec3 pink=mix(vec3(255.,70.,99.),vec3(135.,55.,244.),night);
    float d=.27-p.y;
    if (d>0.){
        for(int i=-5;i<=5;i++){
            float k=float(i);
            float w=sin(k*4.44+d*7.-motion*4.);
            float x=p.x-.090*k-.11*d*w-.065*sin(d*5.+motion*4.)*d;
            float l=1.13-.07*abs(k)+.067*sin(k*56.);
            float thickness=(abs(k)<2.5?.047+.024*sin(22.*d+k):.009)*sat(1.37-d);
            float arm=abs(x)-thickness;
            float opacity=smoothstep(0.,.18,l-d);
            vec3 filament=mix(pink,glow,.54+.44*w);
            c=mix(c,filament,opacity*.84*fillEdge(arm,aa));
            c+=glow*(.37*bell(arm/(aa*.51+.011))+.14*bell(arm/.063))*opacity;
        }
    }
    vec2 t=vec2(p.x/.647,(p.y-.188)/.59);
    float r=length(t);
    float edge=length(t)-1.;
    float lace=.147+.09*t.x*t.x+.042*cos(22.*t.x);
    float bellEdge=max(edge*.59,lace-p.y);
    float z=sqrt(max(0.,1.-dot(t,t)));
    float rib=sin(12.*atan(t.x,z+.001)+.45*sin(p.y*9.));
    vec3 bellTint=mix(pink,glow,sat(.33+.49*t.y+.22*z));
    bellTint=mix(bellTint,vec3(182.,74.,248.)+vec3(28.,45.,6.)*t.y,.68*pulse);
    vec3 dome=mix(c,bellTint,.59+.33*z);
    dome+=glow*(.37*bell(rib/.19)+.17*bell(rib/.56))*sat(z+.2);
    dome+=vec3(107.,116.,143.)*(1.-.53*pulse)*bell(length((t-vec2(-.38,.64))*vec2(.85,1.32))/.235);
    dome+=vec3(87.,70.,56.)*bell((r-.89)/.033);
    dome+=pink*(.63*bell((p.y-.25)/.105)+.39*bell((p.y-lace)/.036));
    float spots=cloudNoise(t*21.);
    dome+=vec3(152.,164.,172.)*smoothstep(.76,.93,spots);
    c=mix(c,dome*(1.-.126*pulse),fillEdge(bellEdge,aa));
    c+=glow*(.57*bell(bellEdge/(.014+aa*.54))+.24*bell(bellEdge/.069));
    c+=vec3(141.,181.,202.)*glint(p-vec2(-.321,.637),.118);
    return c;
}
vec3 landscape(vec2 p,float travel,float aa){
    float night=smoothstep(.04,.97,travel);
    vec2 q=p-vec2(mix(-halfRun,halfRun,travel),0.);
    float h=sat(.47+.44*p.y);
    float u=p.x+.46*p.y;
    float rays=cloudNoise(vec2(6.*u-.4*travel,4.6))+.5*cloudNoise(vec2(16.*u,5.4));
    vec3 c=mix(mix(vec3(13.,89.,156.),vec3(58.,221.,217.),h),
         mix(vec3(16.,7.,62.),vec3(22.,71.,139.),h),night);
    float twilight=4.*night*(1.-night);
    c+=vec3(-11.,-18.,19.)*twilight;
    c+=vec3(79.,102.,98.)*rays*h*h*(1.-.67*night);
    float seabed=-.91+.115*sin(3.8*p.x)+.17*(vapor(p*3.)-.5);
    c=mix(c,vec3(6.,37.,83.)+vec3(8.,-23.,-25.)*night,.71*fillEdge(p.y-seabed,aa));
    for(int i=0;i<14;i++){
        float k=float(i);
        float depth=hash(vec2(k,14.9));
        float len=.34+.58*depth;
        vec2 b=p-vec2(-2.54+.39*k+.11*sin(k*5.),-1.23);
        if(abs(b.x)>.54)continue;
        float h=b.y/len;
        float x=b.x+.065*sin(8.*b.y+4.*k)+.115*sin(k)*h;
        float coral=length(vec2(x,max(0.,b.y-len)))-.046*max(.28,1.-.74*h);
        for(int j=0;j<5;j++){
            float n=float(j);
            float a=hash(vec2(k+4.,n));
            float scale=(.34+.26*a)*len;
            float sy=b.y-len*(.095*n+.072);
            float t=sat(sy/scale);
            float side=mod(n,2.)-.5;
            float dx=x-side*(.27+.28*a)*t*(1.78-.78*t);
            float branch=length(vec2(dx,sy-scale*t))-.025*(1.-.61*t);
            float offset=sat((sy-.39*scale)/(.6*scale));
            float fork=length(vec2(dx-.155*side*offset,sy-.39*scale-.6*scale*offset))-.012;
            coral=min(coral,min(branch,fork));
        }
        vec3 reef=mix(vec3(255.,100.,97.),vec3(153.,45.,182.),night)*(.45+.57*depth);
        reef+=vec3(68.,53.,28.)*sat(h);
        c=mix(c,reef,fillEdge(coral,aa+.008));
        c+=vec3(118.,72.,129.)*bell(coral/.018)*(.21+.43*night)*sat(h);
    }
    for(int i=0;i<5;i++){
        float k=float(i);
        vec2 b=p-vec2(1.61-.366*k-1.66*travel,.18+.15*sin(k*3.75));
        float size=.105+.04*cos(k*4.);
        float fish=length(b*vec2(.55,1.))-.39*size;
        float tail=max(abs(b.x-.81*size)-.22*size,abs(b.y)-.81*(b.x-.55*size));
        c=mix(c,vec3(7.,71.,112.)*(1.-.66*night),.59*fillEdge(min(fish,tail),aa));
    }
    for(int i=0;i<16;i++){
        float k=float(i);
        float sz=.026+.074*hash(vec2(4.,k));
        vec2 b=p-vec2(-2.48+.316*k,.73*sin(k*10.4)+.26*travel);
        float ring=length(b)-sz;
        c+=vec3(126.,165.,176.)*(.46*bell(ring/(.007+aa*.45))+.78*bell(length(b+vec2(.37,-.5)*sz)/(.22*sz)));
    }
    c+=starsAt(p-vec2(0.,travel*.24),2.4)*(.3+.6*night);
    c+=vec3(113.,192.,231.)*glint(p-vec2(-.6,.62),.23);
    vec3 face=medusa((.61-.27*twilight)*c+vec3(9.,15.,26.),q,night,travel,aa);
    return jewel(c,face,q,aa,mix(vec3(255.,217.,196.),vec3(99.,221.,255.),night));
}
`;

// A banded gas giant. Tilted dust rings cross in front of the lower
// hemisphere, then disappear behind the upper hemisphere.
export const galaxy = optics + `
vec3 landscape(vec2 p,float travel,float aa){
    float night=smoothstep(.03,.96,travel);
    vec2 q=p-vec2(mix(-halfRun,halfRun,travel),0.);
    vec2 t=turn(-.37-.11*travel)*q;
    float dust=vapor(p*vec2(1.5,3.)+vec2(.26*travel,3.4));
    float lane=p.y-.33*p.x+.23*sin(2.*p.x)+.76*(dust-.51);
    float cloud=.88*dust*bell(lane/.38)+.39*bell(lane/.84);
    vec3 c=mix(mix(vec3(241.,128.,112.),vec3(97.,58.,133.),sat(.48+.4*p.y)),
               mix(vec3(43.,14.,80.),vec3(4.,8.,39.),sat(.48+.4*p.y)),night);
    c+=mix(vec3(125.,108.,62.),vec3(77.,71.,183.),night)*cloud;
    c+=vec3(156.,93.,99.)*bell(lane/.139)*dust;
    c+=starsAt(p+.17*travel,3.34)+starsAt(p+.3*travel,1.76);
    c+=vec3(237.,219.,137.)*(glint(p-vec2(.66,.7),.215)+glint(p-vec2(-1.87,-.56),.207));
    for(int i=0;i<2;i++){
        float k=float(i);
        vec2 m=p-vec2(1.61-k*2.62-.28*travel,.33+.09*k-.43*travel);
        float d=length(m)-.245+.095*k;
        vec3 rock=mix(vec3(255.,236.,162.),vec3(146.,217.,255.),night);
        rock+=vec3(21.,-33.,14.)*4.*night*(1.-night);
        float l=sat(.51+1.44*(m.y-m.x));
        c=mix(c,mix(c*.43,rock,l),fillEdge(d,aa));
        c+=rock*(.36*bell(d/.014)+.16*bell(d/.12));
    }
    float r=length(t), d=r-.717;
    float z=sqrt(max(0.,.717*.717-r*r));
    vec3 n=normalize(vec3(t,z+.001));
    float h=n.y+.06*vapor(t*5.+.38*travel);
    float bands=.43*sin(9.*h)+.19*sin(26.*h+.16)+.11*sin(55.*h)+.045*sin(123.*h);
    float swirl=vapor(vec2(3.*n.x,24.*h)+vec2(.81*travel,3.));
    float pattern=sat(.5+.53*bands+.73*(swirl-.5)+.11*h);
    vec3 rock=mix(mix(vec3(196.,57.,26.),vec3(255.,232.,158.),pattern),
                  mix(vec3(65.,28.,148.),vec3(93.,241.,251.),pattern),night);
    float twilight=4.*night*(1.-night);
    vec3 dusk=mix(vec3(116.,31.,114.),vec3(255.,173.,126.),pattern);
    rock=mix(rock,dusk,twilight);
    c+=vec3(-23.,-26.,14.)*twilight;
    float lit=sat(.42+.61*dot(n,normalize(vec3(-.34,.82,.49))));
    vec3 tint=mix(vec3(255.,170.,69.),vec3(141.,164.,255.),night);
    vec3 face=c*.53+tint*.16;
    rock=mix(vec3(36.,14.,47.),rock,lit);
    rock+=tint*.67*pow(1.-sat(n.z),2.);
    rock*=1.-.36*bell((t.y+.21)/.058);
    face=mix(face,rock,fillEdge(d,aa));
    face+=tint*(.63*bell(d/(aa*.68+.011))+.3*bell(d/.073));
    vec3 result=jewel(c,face,q,aa,tint);
    float ellipse=length(t*vec2(1.09,4.15));
    float ring=fillEdge(abs(ellipse-.986)-.189,aa*2.5);
    float plane=mix(1.,fillEdge(-d,aa),smoothstep(-.05,.05,t.y));
    float lines=.7+.21*cos(64.*ellipse)+.12*sin(179.*ellipse);
    vec3 ice=mix(vec3(255.,196.,118.),vec3(156.,154.,255.),night);
    result=mix(result,ice*lines+vec3(41.,33.,44.),ring*plane*(.89-.69*bell((ellipse-1.036)/.022)));
    result+=ice*plane*(.61*bell((ellipse-1.193)/(.014+1.9*aa))+.41*bell((ellipse-.811)/(.02+aa)));
    result+=vec3(255.,217.,155.)*glint(t-vec2(-.89,-.144),.19);
    return result;
}
`;
