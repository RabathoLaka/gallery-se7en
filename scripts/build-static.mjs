import { cp, mkdir, rm } from 'node:fs/promises';
const root = new URL('../',import.meta.url);
const target=new URL('public-build/',root);
await rm(target,{recursive:true,force:true});
await cp(new URL('dist/',root),target,{recursive:true});
const vendor=new URL('vendor/',target);
await mkdir(vendor,{recursive:true});
for(const [source,destination] of [
  ['build/three.module.js','three.module.js'],
  ['build/three.core.js','three.core.js'],
  ['LICENSE','three-LICENSE.txt']
])await cp(new URL('node_modules/three/'+source,root),new URL(destination,vendor));
console.log('Static site ready in public-build/. Deploy that directory at the host root.');
