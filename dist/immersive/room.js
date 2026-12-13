import { works, artworkSVG } from './artworks.js';
const byId=id=>document.getElementById(id);
const stage=byId('stage'), status=byId('status'), still=byId('still'), dialog=byId('detail-dialog');
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const rooms=['The threshold','Chromatic field','The quiet room'];
const stops=[
  {room:0,x:-4.3}, {room:0,x:0}, {room:0,x:4.3},
  {room:1,x:11.5}, {room:1,x:16.5},
  {room:2,x:25.5}, {room:2,x:30.5}
];
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const count=n=>String(n).padStart(2,'0');
let selected=0, view=null, activeDetail=null;
const stopButtons=works.map((w,i)=>{
  const b=document.createElement('button');
  b.type='button'; b.textContent=count(i+1)+' '+w.title;
  b.addEventListener('click',()=>visit(i));
  byId('index').append(b); return b;
});
function visit(i,{write=true}={}){
  selected=(i+works.length)%works.length;
  const work=works[selected], room=stops[selected].room;
  byId('room-label').textContent=count(room+1)+' / '+rooms[room];
  byId('counter').textContent=count(selected+1)+' / '+count(works.length);
  byId('work-title').textContent=work.title;
  byId('work-description').textContent=work.desc;
  stopButtons.forEach((b,n)=>b.setAttribute('aria-current',String(n===selected)));
  still.innerHTML=artworkSVG(work);
  if(write) history.replaceState(null,'','#'+slug(work.title));
  view?.visit(selected);
}
function readLocation(){
  const id=location.hash.slice(1);
  const i=works.findIndex(w=>slug(w.title)===id);
  if(i>=0||!id) visit(Math.max(i,0),{write:false});
}
const next=dir=>visit(selected+dir);
byId('previous').addEventListener('click',()=>next(-1));
byId('next').addEventListener('click',()=>next(1));
byId('open-detail').addEventListener('click',()=>{
  const w=works[selected]; activeDetail=document.activeElement;
  byId('detail-title').textContent=w.title;
  byId('detail-description').textContent=w.desc;
  byId('detail-image').innerHTML=artworkSVG(w); dialog.showModal();
});
byId('close-detail').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>activeDetail?.focus());
byId('recenter').addEventListener('click',()=>view?.visit(selected));
window.addEventListener('hashchange',readLocation);
window.addEventListener('keydown',event=>{
  if(dialog.open||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||event.defaultPrevented) return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();next(event.key==='ArrowLeft'?-1:1);}
});
readLocation(); visit(selected,{write:false});
for(const id of ['previous','next','open-detail']) byId(id).disabled=false;

async function start(){
  if(!window.WebGL2RenderingContext){
    status.textContent='Artwork view · WebGL 2 is unavailable.'; return;
  }
  try {
    const THREE=await import('/vendor/three.module.js');
    view=await makeGallery(THREE);
    view.visit(selected,{immediate:true}); status.hidden=true; still.hidden=true;
    byId('recenter').hidden=false;
    byId('instructions').textContent='Drag to look around. Tap a work or use the artwork stops and arrow keys to move.';
  } catch (error) {
    console.warn('Gallery switched to the artwork view:',error.message);
    status.textContent='Artwork view · the 3D rooms couldn’t load.';
  }
}
async function makeGallery(T){
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.28;
  const scene=new T.Scene();
  scene.background=new T.Color(0x373028);
  const camera=new T.PerspectiveCamera(53,1,.08,76);
  scene.add(new T.HemisphereLight(0xfff1d8,0x514b42,2.05));
  const mats={}; const mat=(color,roughness=.83)=>mats[color]??=new T.MeshStandardMaterial({color,roughness});
  const box=(x,y,z,w,h,d,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof color==='object'?color:mat(color));m.position.set(x,y,z);scene.add(m);return m;};
  const floorCanvas=document.createElement('canvas');floorCanvas.width=floorCanvas.height=128;
  const ctx=floorCanvas.getContext('2d'); let seed=17;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=(seed*1664525+1013904223)>>>0;const c=158+((seed>>>24)%23);ctx.fillStyle='rgb('+c+','+(c-9)+','+(c-17)+')';ctx.fillRect(x,y,1,1);}
  const floorMap=new T.CanvasTexture(floorCanvas);floorMap.colorSpace=T.SRGBColorSpace;floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(13,13);
  const floor=new T.MeshStandardMaterial({color:0xae9e89,map:floorMap,roughness:.96});
  const lightPanel=new T.MeshBasicMaterial({color:0xfff1d9});
  const walls=[0xcac0a8,0xa05e43,0x53616f], ceilings=[0xb7ac97,0x784633,0x475560];
  for(let r=0;r<3;r++){
    const x=r*14,c=walls[r];
    box(x,-.14,0,14,.28,13,floor);
    box(x,2.65,-6.4,14,5.3,.34,c);box(x,2.65,6.4,14,5.3,.34,c);
    box(x,5.22,0,14,.2,13,ceilings[r]);
    box(x,.065,-6.18,14,.13,.16,0x292724);
    box(x,5.08,-1,6.7,.12,3.2,0x322b24);box(x,4.99,-1,6.3,.09,2.8,lightPanel);
    box(x,.25,3.7,2.8,.48,.8,0x2c2926);box(x,.54,3.7,2.95,.12,.9,0x694f3d);
    const light=new T.PointLight(r===1?0xffdfc4:0xfff3e1,37,19,1.7);
    light.position.set(x,4.55,-2.8);scene.add(light);
    for(const side of [-1,1]){
      const col=x+side*6.88,outer=(r===0&&side===-1)||(r===2&&side===1);
      if(outer) box(col,2.65,0,.24,5.3,13,c);
      else {
        box(col,2.65,-2.24,.24,5.3,8.5,c);box(col,2.65,5.35,.24,5.3,2.1,c);
        box(col,4.36,3.17,.27,1.88,2.35,c);
      }
    }
  }
  function texture(work){
    return new Promise((resolve,reject)=>{
      const u=URL.createObjectURL(new Blob([artworkSVG(work)],{type:'image/svg+xml'}));
      const img=new Image();
      img.onload=()=>{URL.revokeObjectURL(u);const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;resolve(tex);};
      img.onerror=()=>{URL.revokeObjectURL(u);reject(new Error('An artwork texture could not load'));};
      img.src=u;
    });
  }
  const maps=await Promise.all(works.map(texture));
  const meshes=[];
  works.forEach((w,i)=>{
    const {x}=stops[i];
    const stroke=0x24201a;
    box(x,2.65,-6.16,3.31,2.63,.14,stroke);
    box(x,2.65,-6.07,3.16,2.48,.08,0xe7e0ce);
    const mesh=new T.Mesh(new T.PlaneGeometry(3,3*540/700),new T.MeshBasicMaterial({map:maps[i],toneMapped:false}));
    mesh.position.set(x,2.65,-6.012);mesh.userData.index=i;scene.add(mesh);meshes.push(mesh);
    box(x+1.95,1.95,-6.19,.38,.18,.06,0xe7e0ce);
    box(x,4.48,-5.64,.32,.16,.39,0x332b21);
  });
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','3D view of Forms in Relation');canvas.tabIndex=0;
  stage.append(canvas);
  const ray=new T.Raycaster(), pos=new T.Vector3(), target=new T.Vector3(), desired=new T.Vector3(), goal=new T.Vector3();
  let selectedStop=-1, drag=null, biasX=0,biasY=0,turn=0,way=[],raf=0,alive=true;
  function home(index){
    const x=stops[index].x, z=camera.aspect<1.04? Math.min(2.8,-.4+(1.04-camera.aspect)*7):-1.1;
    return new T.Vector3(x,2.53,z);
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    if(selectedStop!==-1){desired.copy(home(selectedStop));if(reduce.matches)pos.copy(desired);draw();}
  }
  const ro=new ResizeObserver(resize);ro.observe(stage);resize();
  function move(index,{immediate=false}={}){
    const last=selectedStop;selectedStop=index;const dest=stops[index];
    biasX=0;biasY=0;turn=0;way=[];desired.copy(home(index));goal.set(dest.x,2.65,-6);
    if(last!==-1&&stops[last].room!==dest.room&&!reduce.matches&&!immediate){
      way=[new T.Vector3(pos.x,2.53,3.2),new T.Vector3(dest.x,2.53,3.2)];
    }
    if(immediate||reduce.matches){pos.copy(desired);target.copy(goal);}
    draw();
  }
  canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)drag.moved=true;
    if(drag.moved){biasX=Math.max(-4,Math.min(4,biasX+(drag.x-e.clientX)*.017));biasY=Math.max(-1.4,Math.min(1.4,biasY+(e.clientY-drag.y)*.012));}
    drag.x=e.clientX;drag.y=e.clientY;draw();
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  canvas.addEventListener('pointerup',e=>{
    if(!drag||!e.isPrimary)return;
    const moved=drag.moved;drag=null;
    if(moved)return;
    const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
    const visible=meshes.filter(m=>stops[m.userData.index].room===stops[selectedStop].room);
    const hit=ray.intersectObjects(visible)[0]?.object.userData.index;
    if(hit===selectedStop)byId('open-detail').click();else if(hit!==undefined)visit(hit);
  });
  let previous=0;
  function draw(){
    if(raf||!alive)return;
    raf=requestAnimationFrame(now=>{
      raf=0;
      const currentGoal=way[0]??desired;const dt=Math.min(40,previous?now-previous:16.7);previous=now;
      const elapsed=1-Math.exp(-dt/133);
      pos.lerp(currentGoal,elapsed);
      if(way.length&&pos.distanceTo(currentGoal)<.14){pos.copy(currentGoal);way.shift();}
      const aim=goal.clone();if(way.length){aim.set(pos.x+(desired.x-pos.x)*.35,2.5,way.length===2?3.6:1.9);if(Math.abs(aim.x-pos.x)<.5)aim.x+=.65;}
      target.lerp(aim,elapsed);turn=reduce.matches?biasX:turn+(biasX-turn)*elapsed;
      camera.position.copy(pos);camera.lookAt(target.x+turn,target.y+biasY,target.z);renderer.render(scene,camera);
      if(way.length||pos.distanceTo(desired)>.012||target.distanceTo(goal)>.012||Math.abs(turn-biasX)>.006)draw();else previous=0;
    });
  }
  const syncMotion=()=>{if(reduce.matches&&selectedStop>=0)move(selectedStop,{immediate:true});};
  reduce.addEventListener('change',syncMotion);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();alive=false;cancelAnimationFrame(raf);ro.disconnect();
    reduce.removeEventListener('change',syncMotion);canvas.remove();view=null;still.hidden=false;status.hidden=false;
    status.textContent='Artwork view · the 3D renderer stopped.';byId('recenter').hidden=true;
    byId('instructions').textContent='Use the artwork stops to explore the exhibition.';
  },{once:true});
  return {visit:move};
}
start();
