// Record deterministic frames of the actual nine switches. No test hooks ship in the controls.
// Usage: node scripts/render-switch-film.mjs [--proof]  (Playwright, Chromium and ffmpeg)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { openSync, readSync, closeSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = resolve(root,'evidence/nine-switch-film/temp');
await mkdir(tmp,{recursive:true});
const proof = process.argv.includes('--proof');
const tiles = ['pixel','solar','lunar','lily','aurora','sakura','butterfly','jelly','galaxy'];
const width = proof ? 1440 : 2880, height = width * 9 / 16;
const steps = 192;
const fps = 60;
const raw = resolve(tmp,'phases.yuv');
const output = resolve(tmp,'../exports/nine-switches.mp4');
const load = async path => readFile(resolve(root,path),'utf8');
async function stage() {
  const html = await load('demo/lunar.html');
  const css = html.split('<style>')[1].split('</style>')[0].replaceAll('body','section').replace('position: fixed;', 'position: absolute;');
  const controls = tiles.map(id => '<section data-style="'+id+'"><main></main></section>').join('');
  return `<!DOCTYPE html><meta charset="UTF-8"><style>
    ${css}
    body { margin:0; display:grid; grid-template-columns:repeat(3,1fr); grid-template-rows:repeat(3,1fr); height:100vh; background:#080b1d }
    section { position:relative; overflow:hidden; }
    main { --eclipse-width: 27.5vw; }
    main::before { filter:blur(1.5vw); }
    section::after { content:""; position:absolute; inset:0; box-shadow:inset 0 0 0 .5px #ffffff10; pointer-events:none; }
  </style>${controls}
  <script type="module">
    import {createGlassThemeToggle} from '/glass-theme-toggle.js';
    import {createGlassEclipseToggle} from '/glass-eclipse-toggle.js';
    const buttons=Array.from(document.querySelectorAll('section'), scope => {
      const variant=scope.dataset.style;
      const create=variant==='pixel'?createGlassThemeToggle:createGlassEclipseToggle;
      return create(scope.querySelector('main'), {scope,variant,persist:false,theme:'light',ariaLabel:'Dark mode'});
    });
    window.paint = t => buttons.forEach(button=>button.scrub(t));
  </script>`;
}
async function capture() {
  const files = new Map([
    ['/', ['text/html',await stage()]],
    ['/glass-eclipse-toggle.js',['text/javascript',(await load('assets/glass-eclipse-toggle.js'))
      .replace('return button;', 'button.scrub = t => { setProgress(t); draw(); }; return button;')]],
    ['/glass-theme-toggle.js',['text/javascript',(await load('assets/glass-theme-toggle.js'))
      .replace('return toggle;', `toggle.scrub = t => {
        posX = travel() * (1-t);
        setThumbTranslate();
        renderColor(1-t);
        toggle.setAttribute('aria-checked', String(t > .5));
        glow.style.setProperty('--glow-rot', (-180 * (1+t)) + 'deg');
      }; return toggle;`)]],
    ['/glass-nature-scenes.js',['text/javascript',await load('assets/glass-nature-scenes.js')]],
    ['/eclipse-luna.png',['image/png',await readFile(resolve(root,'assets/eclipse-luna.png'))]]
  ]);
  const server = createServer((req,res)=>{
    const asset = files.get(req.url);
    if (!asset) { res.writeHead(404).end(); return; }
    res.writeHead(200,{'Content-Type':asset[0]}); res.end(asset[1]);
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.GLASS_BROWSER_PATH || undefined, args:['--enable-gpu','--ignore-gpu-blocklist', ...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
    const page = await browser.newPage({viewport:{width,height}});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='warning')console.warn(msg.text().slice(0,400));});
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.waitForFunction(()=>window.paint && document.querySelectorAll('[data-renderer=webgl]').length===8,null,{timeout:90000});
    const samples = proof ? [0,.25,.5,.75,1] : Array.from({length:steps+1},(_,i)=>{
      const t=i/steps;
      return t*t*(3-2*t);
    });
    const encoder = proof ? null : ffmpeg(['-f','image2pipe','-vcodec','png','-i','pipe:0','-vf',
      'scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p','-f','rawvideo',raw]);
    for (const [i,t] of samples.entries()) {
      await page.evaluate(t=>window.paint(t),t);
      const data=await page.screenshot({type:'png'});
      if(proof || i % 48 === 0) await writeFile(resolve(tmp,(proof?'proof':'phase')+i+'.png'),data);
      if(encoder && !encoder.stdin.write(data)) await once(encoder.stdin,'drain');
      if(i%24===0) console.log('Phase',i,'of',samples.length-1);
    }
    if(encoder) await finish(encoder);
    assert.deepEqual(errors,[]);
  } finally {
    await browser?.close();
    server.close();
  }
}

// Keep the exact 60 fps phases for one normal pass and the 2x / 4x slow
// passes. Each tile reads its own rendered phase without interpolating pixels.
const cues = [
  // Start frame, travel frames, delay per rank, rank of each tile.
  [  42,  48,  0, [0,0,0, 0,0,0, 0,0,0]],
  [ 153,  96,  0, [0,0,0, 0,0,0, 0,0,0]],
  [ 300,  96, 33, [0,1,2, 1,2,3, 2,3,4]],
  [ 570,  96, 23, [4,3,2, 3,2,1, 2,1,0]],
  [ 798,  96, 31, [0,1,2, 5,4,3, 6,7,8]],
  [1182,  96, 48, [2,1,2, 1,0,1, 2,1,2]],
  [1410, 192,  0, [0,0,0, 0,0,0, 0,0,0]],
  [1668, 192,  0, [0,0,0, 0,0,0, 0,0,0]],
];
const frames = 32*fps;
function indexAt(frame,tile) {
  let phase = 0;
  for (const [start,duration,delay,ranks] of cues) {
    const elapsed = frame-start-delay*ranks[tile];
    if (elapsed<=0) break;
    if (elapsed<duration) return phase === 0 ? steps*elapsed/duration : steps-steps*elapsed/duration;
    phase = steps-phase;
  }
  return phase;
}
function ffmpeg(args) {
  const child = spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],
    {stdio:['pipe','inherit','inherit'],windowsHide:true});
  child.result = once(child,'exit');
  return child;
}
async function finish(child) {
  child.stdin.end();
  const [code] = await child.result;
  if (code!==0) throw Error('ffmpeg exited with status '+code);
}
async function encode() {
  await mkdir(dirname(output),{recursive:true});
  const bytes = width*height*3/2;
  assert.equal(statSync(raw).size,(steps+1)*bytes);
  const fd = openSync(raw,'r');
  const cache = new Map();
  function lookup(index) {
    assert.ok(Number.isInteger(index) && index>=0 && index<=steps);
    if (cache.has(index)) return cache.get(index);
    let pixels;
    if (cache.size<16) pixels=Buffer.allocUnsafe(bytes);
    else {
      const oldest=cache.keys().next().value;
      pixels=cache.get(oldest);
      cache.delete(oldest);
    }
    assert.equal(readSync(fd,pixels,0,bytes,index*bytes),bytes);
    cache.set(index,pixels);
    return pixels;
  }
  const encoder = ffmpeg(['-f','rawvideo','-pixel_format','yuv420p','-video_size',width+'x'+height,
    '-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','16',
    '-maxrate','14M','-bufsize','22M','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-movflags','+faststart','-metadata','title=Liquid Glass | Nine day and night switches',output]);
  const frame=Buffer.allocUnsafe(bytes);
  const previous=tiles.map(()=>-1);
  try {
    for(let f=0; f<frames; f++) {
      for(let tile=0;tile<tiles.length;tile++) {
        const index=indexAt(f,tile);
        if(previous[tile]===index) continue;
        previous[tile]=index;
        const source=lookup(index);
        for(const [offset,w,h] of [[0,width,height],[width*height,width/2,height/2],[width*height*5/4,width/2,height/2]]) {
          const first=offset+Math.floor(tile/3)*h/3*w+(tile%3)*w/3;
          for(let i=first;i<first+w*h/3;i+=w) source.copy(frame,i,i,i+w/3);
        }
      }
      // Wait for the pipe to consume the entire frame before reusing its buffer.
      await new Promise((ok,fail)=>encoder.stdin.write(frame,error=>error?fail(error):ok()));
      if(f%300===0) console.log('Encoded',f,'of',frames);
    }
    await finish(encoder);
    console.log(output,statSync(output).size,'bytes');
  } finally { closeSync(fd); }
}

if(!process.argv.includes('--encode-only')) await capture();
if(!proof && !process.argv.includes('--capture-only')) await encode();
