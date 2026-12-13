const el=id=>document.getElementById(id);
const stage=el('stage'), poster=el('poster'),status=el('sculpt-status'),hint=el('sculpt-hint');
const keys=['left','right','reset','front','side','back'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function fallback(msg){
  if(stage.querySelector('canvas'))stage.querySelector('canvas').remove();
  poster.hidden=false; status.hidden=false;status.textContent=msg;
  hint.textContent='The illustration gives a still view. The GLB can also be opened in a compatible 3D viewer.';
  keys.forEach(k=>el(k).disabled=true);
}
async function load(){
  if(!('WebGL2RenderingContext' in window)||!window.WebGL2RenderingContext){
    fallback('Illustration · WebGL 2 unavailable.');return;
  }
  try{
    const [T,{GLTFLoader}]=await Promise.all([import('/vendor/three.module.js'),import('/vendor/addons/loaders/GLTFLoader.js')]);
    const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
    const scene=new T.Scene();scene.background=new T.Color(0x302a24);scene.fog=new T.Fog(0x302a24,10,22);
    const camera=new T.PerspectiveCamera(44,1,.04,40);
    scene.add(new T.HemisphereLight(0xffe4cb,0x4b4552,1.7));
    for(const [color,intensity,x,y,z] of [[0xffe8d4,4.2,4,5,3],[0xc4bdff,2,-4,2,-2]]){
      const light=new T.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
    }
    const plinth=new T.Mesh(new T.CylinderGeometry(1.55,1.59,.26,72),new T.MeshStandardMaterial({color:0x746457,roughness:.86}));
    plinth.position.y=.13;scene.add(plinth);
    const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x36312a,roughness:1}));
    ground.rotation.x=-Math.PI/2;scene.add(ground);
    const gltf=await new GLTFLoader().loadAsync('./tidal-fold.glb');
    const model=gltf.scene;const bounds=new T.Box3().setFromObject(model);
    model.position.y=.26-bounds.min.y;scene.add(model);
    const targetY=(bounds.max.y-bounds.min.y)*.5+.16;
    const canvas=renderer.domElement;canvas.setAttribute('aria-label','Orbit the Tidal Fold sculpture');canvas.tabIndex=0;
    stage.append(canvas);
    let angle=.43, goal=angle,elev=.31,elevGoal=elev,frame=0,drag=null;
    function resize(){
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return;
      camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
    }
    function draw(){
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const ease=motion.matches?1:.22;
        angle+=ease*(goal-angle);elev+=ease*(elevGoal-elev);
        const radius=camera.aspect<1?5.5+(1-camera.aspect)*2.6:5.5;
        const horizontal=radius*Math.cos(elev);
        camera.position.set(Math.sin(angle)*horizontal,targetY+radius*Math.sin(elev),Math.cos(angle)*horizontal);
        camera.lookAt(0,targetY,0);renderer.render(scene,camera);
        if(Math.abs(goal-angle)+Math.abs(elevGoal-elev)>.003)draw();
      });
    }
    const ro=new ResizeObserver(resize);ro.observe(stage);resize();
    function set(a,b=.31){while(a-goal>Math.PI)a-=Math.PI*2;while(a-goal< -Math.PI)a+=Math.PI*2;goal=a;elevGoal=b;draw();}
    el('left').onclick=()=>set(goal-.49);el('right').onclick=()=>set(goal+.49);el('front').onclick=()=>set(0);
    el('side').onclick=()=>set(Math.PI/2);el('back').onclick=()=>set(Math.PI);el('reset').onclick=()=>set(.43);
    canvas.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(!drag)return;goal+=(drag.x-e.clientX)*.014;elevGoal=Math.min(.85,Math.max(.08,elevGoal+(e.clientY-drag.y)*.008));drag={x:e.clientX,y:e.clientY};draw();};
    canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
    canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();set(goal+(e.key==='ArrowLeft'?-.35:.35));}};
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);ro.disconnect();fallback('Illustration · the 3D renderer stopped.');},{once:true});
    poster.hidden=true;status.hidden=true;keys.forEach(k=>el(k).disabled=false);
    hint.textContent='Drag to orbit, use the angle buttons, or focus the sculpture and press left/right.';
  }catch(e){console.warn('Sculpture switched to its illustration:',e.message);fallback('Illustration · the 3D model couldn’t load.');}
}
load();
