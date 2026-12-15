import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {art} from './designs.js'
export async function studio(el){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.83
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.01,60),canvas=renderer.domElement
 const model=(await new GLTFLoader().loadAsync('./cause-cleat-blank.glb')).scene
 scene.add(model)
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.48;pm.dispose();room.dispose()
 function light(color,p,power){let l=new T.DirectionalLight(color,power);l.position.set(...p);scene.add(l);return l}
 const key=light(0xfff8ee,[-2,5,2],3.3)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});key.shadow.normalBias=.003;key.shadow.bias=-.00015
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 light(0xc0eaff,[1,3,-4],4);light(0xd9e4ff,[4,1,2],1)
 const controls=new OrbitControls(cam,canvas);controls.target.set(0,.68,0);controls.enablePan=false;controls.minDistance=2;controls.maxDistance=14;controls.autoRotateSpeed=.95
 let texture,dirty=true
 const materials=new Set()
 model.traverse(n=>{if(n.isMesh){materials.add(n.material);n.castShadow=!n.name.includes('stitch');n.receiveShadow=true}})
 function design(d){
 texture?.dispose();texture=new T.CanvasTexture(art(d));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 for(const m of materials){
 const s=m.name.toLowerCase()
 if(s.includes('painted')){m.map=s.includes('outside')?texture:null;m.color.set(s.includes('outside')?'white':d.a);m.normalScale.setScalar(.55);m.clearcoat=.17;m.clearcoatRoughness=.48;m.roughness=.71}
 if(s.includes('lace')&&s.includes('woven')){m.color.set(d.c);m.normalScale.setScalar(.95);m.sheen=.38;m.sheenColor.set(d.c);m.map.repeat.set(2,1)}
 if(s.includes('collar')||s.includes('tongue')){m.color.set(s.includes('collar')?d.a:d.b);m.normalScale.setScalar(.76);m.sheen=.35;m.sheenColor.set(d.b)}
 if(s.includes('tpu')){m.color.set(s.includes('heel')?d.a:d.b);m.clearcoat=.85;m.roughness=.34;m.clearcoatRoughness=.23}
 if(s.includes('cotton'))m.color.set(d.c)
 m.needsUpdate=true
 }
 dirty=true
 }
 function resize(){let {clientWidth:w,clientHeight:h}=el;if(!w||!h)return;renderer.setPixelRatio(Math.min(2,devicePixelRatio,1600/w,1600/h));renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
 function view(i=0){controls.autoRotate=false;cam.position.set(...[[.79,1.82,5.15],[3.4,2.7,4.25],[0,5.9,.01],[0,-4.7,.01]][i]).sub(controls.target).multiplyScalar(Math.max(1,1.48/cam.aspect)).add(controls.target);controls.update();dirty=true}
 el.replaceChildren(canvas);resize();view();new ResizeObserver(()=>{
   const old=Math.max(1,1.48/cam.aspect)
   resize()
   cam.position.sub(controls.target).multiplyScalar(Math.max(1,1.48/cam.aspect)/old).add(controls.target)
   controls.update()
 }).observe(el)
 controls.addEventListener('change',()=>dirty=true)
 function draw(){renderer.render(scene,cam);dirty=false}
 if(!location.pathname.endsWith('render.html'))renderer.setAnimationLoop(()=>{if(canvas.isConnected&&el.clientWidth){controls.update();if(dirty)draw()}})
 return {canvas,design,view,draw,controls,materials,resize}
}
