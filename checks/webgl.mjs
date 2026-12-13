import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { galleryServer } from '../server.mjs';

const server=galleryServer().listen(0,'127.0.0.1');
await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/immersive/';
let browser;
const shotDir=process.env.GALLERY_SCREENSHOTS;
try {
  // Software rendering keeps browser checks reproducible on CI; no flags are needed by visitors.
  browser=await chromium.launch({executablePath:process.env.GALLERY_CHROMIUM||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  if(shotDir)await mkdir(shotDir,{recursive:true});
  const desktop=await browser.newPage({viewport:{width:1440,height:1000}});
  const errors=[];
  desktop.on('pageerror',e=>errors.push(e.message));
  desktop.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await desktop.goto(url);
  const canvas=desktop.locator('#stage canvas');
  await canvas.waitFor({state:'visible',timeout:12000});
  assert.equal(await desktop.locator('#status').isHidden(),true);
  assert.equal(await canvas.evaluate(el=>{const gl=el.getContext('webgl2');return !!gl && !gl.isContextLost() && gl.drawingBufferWidth>0;}),true);
  const first=await canvas.screenshot();
  assert.ok(first.length>6000,'first rendered room should not be an empty canvas');
  if(shotDir)await desktop.screenshot({path:join(shotDir,'threshold-desktop.png')});
  await desktop.getByRole('button',{name:'04 Interleave'}).click();
  await desktop.waitForURL('**/#interleave');
  assert.match(await desktop.locator('#room-label').innerText(),/CHROMATIC FIELD/i);
  await desktop.getByRole('button',{name:'Reset view'}).click();
  const before=await canvas.screenshot();
  assert.notDeepEqual(before,first);
  const bounds=await canvas.boundingBox();
  await desktop.mouse.move(bounds.x+bounds.width*.48,bounds.y+bounds.height*.45);
  await desktop.mouse.down();await desktop.mouse.move(bounds.x+bounds.width*.72,bounds.y+bounds.height*.45,{steps:8});await desktop.mouse.up();
  const dragged=await canvas.screenshot();
  assert.notDeepEqual(dragged,before);
  await desktop.keyboard.press('ArrowRight');
  assert.equal(await desktop.locator('#work-title').innerText(),'Breathing Room');
  await desktop.getByRole('button',{name:'View artwork up close'}).click();
  await desktop.getByRole('dialog',{name:'Breathing Room'}).waitFor();
  await desktop.keyboard.press('Escape');
  assert.equal(await desktop.getByRole('dialog').isHidden(),true);
  assert.equal(await desktop.evaluate(()=>document.activeElement.id),'open-detail');
  assert.deepEqual(errors,[]);
  console.log('Desktop: WebGL 2 rendered, room and camera changed, keyboard navigation and modal passed.');

  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  await mobile.goto(url+'#still-moving');
  await mobile.locator('#stage canvas').waitFor({state:'visible',timeout:12000});
  assert.equal(await mobile.locator('#work-title').innerText(),'Still Moving');
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(shotDir)await mobile.screenshot({path:join(shotDir,'quiet-room-mobile.png'),fullPage:true});
  await mobile.getByRole('button',{name:'Previous'}).tap();
  assert.equal(await mobile.locator('#work-title').innerText(),'Interval');
  console.log('390px mobile emulation: WebGL, reduced motion, artwork deep link, touch navigation and no horizontal overflow.');

  const sculpt=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  await sculpt.goto(new URL('/sculpture/',url).href);
  const objectCanvas=sculpt.locator('#stage canvas');
  await objectCanvas.waitFor({state:'visible',timeout:12000});
  assert.equal(await sculpt.locator('#poster').isHidden(),true);
  assert.equal(await objectCanvas.evaluate(e=>!!e.getContext('webgl2')),true);
  const original=await objectCanvas.screenshot();
  await sculpt.getByRole('button',{name:'Side',exact:true}).click();
  const side=await objectCanvas.screenshot();
  assert.notDeepEqual(side,original);
  if(shotDir)await sculpt.screenshot({path:join(shotDir,'tidal-fold.png')});
  await objectCanvas.focus();
  await sculpt.keyboard.press('ArrowRight');
  const keyboard=await objectCanvas.screenshot();
  assert.notDeepEqual(keyboard,side);
  console.log('Tidal Fold: GLB rendered, and preset and keyboard orbit controls changed the view.');

  const fallback=await browser.newPage();
  await fallback.addInitScript(()=>{Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined});});
  await fallback.goto(url);
  await fallback.getByText('Artwork view · WebGL 2 is unavailable.').waitFor();
  assert.equal(await fallback.locator('#still svg').isVisible(),true);
  await fallback.getByRole('button',{name:'Next artwork'}).click();
  assert.equal(await fallback.locator('#work-title').innerText(),'Soft Repeat');
  console.log('No WebGL: artwork fallback and next button passed.');
} finally {
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
