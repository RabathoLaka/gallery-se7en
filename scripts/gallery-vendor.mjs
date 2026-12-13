import { readFile } from 'node:fs/promises';
const root=new URL('../node_modules/three/',import.meta.url);
export const vendorFiles=new Map([
  ['three.module.js','build/three.module.js'],['three.core.js','build/three.core.js'],['three-LICENSE.txt','LICENSE'],
  ['addons/loaders/GLTFLoader.js','examples/jsm/loaders/GLTFLoader.js'],
  ['addons/utils/BufferGeometryUtils.js','examples/jsm/utils/BufferGeometryUtils.js'],
  ['addons/utils/SkeletonUtils.js','examples/jsm/utils/SkeletonUtils.js']
]);
export async function readVendor(name){
  const source=vendorFiles.get(name);
  if(!source)throw Error('Unknown vendor module');
  const bytes=await readFile(new URL(source,root));
  return name.startsWith('addons/') ? Buffer.from(bytes.toString().replace(/from 'three';/g,"from '/vendor/three.module.js';")) : bytes;
}
