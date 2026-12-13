import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// GLTFExporter uses FileReader even for geometry-only assets. Supply the
// minimal Node adapter only if the runtime has no browser FileReader.
if (!globalThis.FileReader) globalThis.FileReader=class {
  readAsArrayBuffer(blob){blob.arrayBuffer().then(value=>{this.result=value;this.onloadend?.();});}
};
class Fold extends T.Curve {
  constructor(phase){super();this.phase=phase;}
  getPoint(t,target=new T.Vector3()){
    const a=t*2*Math.PI, p=this.phase;
    const r=1.04+.22*Math.cos(3*a+p);
    return target.set(r*Math.cos(a),.82*Math.sin(2*a+p),r*Math.sin(a));
  }
}
let binary;
export function sculptureGLB(){
  return binary??=(async()=>{
    const piece=new T.Group();piece.name='Tidal Fold';
    for(const [i,color] of [0xe3f96a,0x634fde,0xe8976c].entries()){
      const mesh=new T.Mesh(
        new T.TubeGeometry(new Fold(i*Math.PI*2/3),84,.115,10,true),
        new T.MeshStandardMaterial({color,roughness:.31,metalness:.18})
      );
      mesh.name=['Citron ribbon','Violet ribbon','Copper ribbon'][i];
      mesh.rotation.y=i*.35;mesh.position.y=(i-1)*.19;
      piece.add(mesh);
    }
    return Buffer.from(await new GLTFExporter().parseAsync(piece,{binary:true}));
  })();
}
