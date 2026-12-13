import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { readVendor, vendorFiles } from './scripts/gallery-vendor.mjs';
import { sculptureGLB } from './scripts/sculpture-model.mjs';

const origin = new URL('.', import.meta.url);
const routes = new Map([
  ['/', 'dist/index.html'], ['/index.html','dist/index.html'],
  ['/gallery.css','dist/gallery.css'], ['/gallery.js','dist/gallery.js'],
  ['/immersive', 'dist/immersive/index.html'], ['/immersive/', 'dist/immersive/index.html'],
  ['/immersive/index.html', 'dist/immersive/index.html'],
  ['/immersive/room.css', 'dist/immersive/room.css'], ['/immersive/room.js', 'dist/immersive/room.js'],
  ['/immersive/artworks.js', 'dist/immersive/artworks.js'],
  ['/sculpture/', 'dist/sculpture/index.html'], ['/sculpture/index.html','dist/sculpture/index.html'],
  ['/sculpture/sculpture.css','dist/sculpture/sculpture.css'], ['/sculpture/sculpture.js','dist/sculpture/sculpture.js']
]);
const mime = { html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8', glb:'model/gltf-binary', txt:'text/plain; charset=utf-8' };
export function galleryServer() {
  return createServer(async (req,res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405,{Allow:'GET, HEAD'}).end(); return; }
    const path = req.url?.split('?')[0];
    if (path === '/immersive'||path === '/sculpture') { res.writeHead(308,{Location:path+'/'}).end();return; }
    const file = routes.get(path);
    const vendor=path?.startsWith('/vendor/')&&path.slice(8);
    const model=path==='/sculpture/tidal-fold.glb';
    if (!file&&!model&&!vendorFiles.has(vendor)) { res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end(req.method==='HEAD' ? undefined:'Not found');return; }
    try {
      const data = model ? await sculptureGLB() : file ? await readFile(new URL(file,origin)) : await readVendor(vendor);
      res.writeHead(200,{'Content-Type':mime[path.split('.').at(-1)]||mime[(file||'').split('.').at(-1)],'Content-Length':data.length}).end(req.method==='HEAD' ? undefined : data);
    } catch {
      res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'}).end(req.method==='HEAD' ? undefined:'File unavailable. Install dependencies with npm ci.');
    }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {values}=parseArgs({options:{host:{type:'string'},port:{type:'string'},strictPort:{type:'boolean'}}});
  const host = values.host ?? process.env.HOST ?? '127.0.0.1';
  const port = Number(values.port ?? process.env.PORT ?? 4173);
  galleryServer().listen(port,host,()=>console.log(`Gallery Se7en: http://${host}:${port}/immersive/`));
}
