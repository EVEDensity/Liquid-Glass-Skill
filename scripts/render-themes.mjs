// Regenerate the gallery from the actual controls. Run npm run dev first.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = process.env.GLASS_TEST_URL || 'http://127.0.0.1:58423';
const dir = resolve(root, 'demo/previews');
const output = process.env.GLASS_IMAGE_DIR || resolve(root, 'evidence/day-night-gallery/exports');
await mkdir(dir, {recursive:true});
await mkdir(output, {recursive:true});
const browser = await chromium.launch(process.env.GLASS_BROWSER_PATH ? {executablePath:process.env.GLASS_BROWSER_PATH} : {});
try {
  if (!process.argv.includes("--overview-only")) {
    const capture = await browser.newPage({viewport:{width:800,height:400},deviceScaleFactor:2});
    const pair = await browser.newPage({viewport:{width:1600,height:400},deviceScaleFactor:2});
    capture.setDefaultTimeout(90000);
    const ids = ['pixel','solar','lunar','lily','aurora','sakura','butterfly','jelly','galaxy'];
    for (const id of ids) {
      await capture.goto(base+'/demo/lunar.html?style='+id, {waitUntil:'domcontentloaded'});
      const control = capture.locator(id === 'pixel' ? '.glass-theme-toggle' : '[data-variant="'+id+'"][data-renderer="webgl"]');
      await control.waitFor();
      const images = [];
      for (const state of ['day','night']) {
        const dark = state === 'night';
        if (dark) await control.click();
        await capture.mouse.move(1,1);
        await capture.waitForFunction(night => {
          const el = document.querySelector('[role=switch]');
          return el.theme === (night ? 'dark' : 'light') && (el.progress ?? 1-el.glowProgress) === Number(night);
        }, dark);
        if (id === 'pixel') await capture.waitForFunction(() => document.querySelector('.glass-theme-toggle').glowRotation % 180 === 0);
        await capture.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        images.push(await capture.screenshot({path:resolve(output, id+'-'+state+'.png')}));
      }
      assert.ok(!images[0].equals(images[1]));
      await pair.setContent('<style>body{margin:0;display:flex}img{width:50%;height:100vh}</style>'+
        images.map(data=>'<img src="data:image/png;base64,'+data.toString('base64')+'">').join(''));
      await pair.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
      await pair.screenshot({path:resolve(output,id+'-pair.png')});
      await pair.screenshot({path:resolve(dir,id+'.jpg'),type:'jpeg',quality:94,scale:'css'});
      console.log('Captured '+id);
    }
  }
  const gallery = await browser.newPage({viewport:{width:1660,height:860},deviceScaleFactor:2});
  await gallery.goto(base+'/demo/gallery.html');
  await gallery.emulateMedia({media:'print'});
  assert.equal(await gallery.locator('article img').count(),9);
  await gallery.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  await gallery.screenshot({path:resolve(output,'overview.png'), fullPage:true});
  await gallery.screenshot({path:resolve(dir,'overview.jpg'),type:'jpeg',quality:94,fullPage:true});
} finally { await browser.close(); }
