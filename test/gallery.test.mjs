import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { galleryServer } from '../server.mjs';
import { works, artworkSVG } from '../dist/immersive/artworks.js';
test('seven unique works with SVG assets and descriptions',()=>{
  assert.equal(works.length,7);
  assert.equal(new Set(works.map(w=>w.title)).size,7);
  works.forEach(w=>{assert.ok(w.desc.length>20);assert.match(artworkSVG(w),/^<svg .+<\/svg>$/);});
});
test('node serves exhibition and Three.js, preserves 2D, and does not expose repository files',async t=>{
  const server=galleryServer().listen(0,'127.0.0.1');t.after(()=>server.close());
  await once(server,'listening');
  const root='http://127.0.0.1:'+server.address().port;
  for(const [path,match] of [
    ['/','The exhibition'],['/immersive/','A spatial exhibition in three rooms.'],
    ['/immersive/room.js','makeGallery'],['/immersive/artworks.js','Counterform'],
    ['/sculpture/','Tidal Fold'],['/sculpture/sculpture.js','GLTFLoader'],
    ['/vendor/addons/loaders/GLTFLoader.js',"from '/vendor/three.module.js'"],
    ['/vendor/three.module.js','WebGLRenderer'],['/vendor/three.core.js','REVISION']]){
    const response=await fetch(root+path);
    assert.equal(response.status,200,path);
    assert.ok((await response.text()).includes(match),path);
  }
  assert.equal((await fetch(root+'/immersive',{redirect:'manual'})).headers.get('location'),'/immersive/');
  const head=await fetch(root+'/immersive/',{method:'HEAD'});
  assert.equal(head.status,200);assert.equal(await head.text(),'');
  const glb=await fetch(root+'/sculpture/tidal-fold.glb');
  assert.equal(glb.headers.get('content-type'),'model/gltf-binary');
  const model=Buffer.from(await glb.arrayBuffer());
  assert.equal(model.toString('ascii',0,4),'glTF');
  assert.equal(model.readUInt32LE(4),2);
  assert.equal(model.readUInt32LE(8),model.length);
  assert.equal((await fetch(root+'/package.json')).status,404);
  assert.equal((await fetch(root+'/.git/config')).status,404);
  assert.equal((await fetch(root+'/immersive/',{method:'POST'})).status,405);
});
