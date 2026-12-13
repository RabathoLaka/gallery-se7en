import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { readVendor, vendorFiles } from './gallery-vendor.mjs';
import { sculptureGLB } from './sculpture-model.mjs';
const root = new URL('../',import.meta.url);
const target=new URL('public-build/',root);
await rm(target,{recursive:true,force:true});
await cp(new URL('dist/',root),target,{recursive:true});
const vendor=new URL('vendor/',target);
await mkdir(vendor,{recursive:true});
for(const name of vendorFiles.keys()){
  const url=new URL(name,vendor);
  await mkdir(new URL('.',url),{recursive:true});
  await writeFile(url,await readVendor(name));
}
await writeFile(new URL('sculpture/tidal-fold.glb',target),await sculptureGLB());
console.log('Static site ready in public-build/. Deploy that directory at the host root.');
