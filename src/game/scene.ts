import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildings, step, jump, inputVector, type Player } from './sim/movement';
export type Controls = { x: number; y: number; jump: boolean; laser: boolean; playing: boolean };
export function createGame(host: HTMLDivElement, input: Controls) {
  const scene = new T.Scene(); scene.background = new T.Color('#b7deeb'); scene.fog = new T.Fog('#b7deeb', 45, 115);
  const camera = new T.PerspectiveCamera(58, 1, 0.5, 120);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; host.appendChild(renderer.domElement);
  const sky = new T.HemisphereLight('#e8f6ff', '#9b9b7e', 2.5); scene.add(sky);
  const sun = new T.DirectionalLight('#fff1d5', 3.2); sun.position.set(-15, 30, 15); sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera, { left:-35,right:35,top:35,bottom:-35,near:1,far:85 }); sun.shadow.normalBias=0.04; sun.shadow.bias=-0.0002; scene.add(sun, sun.target);
  // Local environment reflects the same sky palette, with no external assets.
  const envScene=new T.Scene(); envScene.background=new T.Color('#cfebf3'); const pmrem=new T.PMREMGenerator(renderer); const environment=pmrem.fromScene(envScene); scene.environment=environment.texture; scene.environmentIntensity=0.25;
  const cube=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,12,8), round=new RoundedBoxGeometry(1,1,1,2,0.15);
  const materials=new Map<string,T.MeshStandardMaterial>();
  function mat(color:string, metal=0) { const key=color+metal; let m=materials.get(key); if(!m){m=new T.MeshStandardMaterial({ color,roughness:0.72,metalness:metal }); materials.set(key,m);} return m; }
  const batches=new Map<T.Material,T.BufferGeometry[]>();
  function box(color:string,x:number,y:number,z:number,w:number,h:number,d:number, parent:T.Object3D=scene, rounded=false, batch=false) {
    const m=mat(color); const mesh=new T.Mesh(rounded?round:cube,m); mesh.position.set(x,y,z); mesh.scale.set(w,h,d); mesh.castShadow=true; mesh.receiveShadow=true;
    if(batch){ mesh.updateMatrix(); const g=mesh.geometry.clone().applyMatrix4(mesh.matrix); const list=batches.get(m)??[]; list.push(g); batches.set(m,list); } else parent.add(mesh); return mesh;
  }
  const ground=box('#98bca8',0,-0.22,0,100,0.4,110);
  const grass=document.createElement('canvas');grass.width=128;grass.height=128;const gc=grass.getContext('2d')!;gc.fillStyle='#92b9a1';gc.fillRect(0,0,128,128);for(let i=0;i<2500;i++){gc.fillStyle=i%2?'#8db099':'#9ac0a6';gc.fillRect((i*47)%128,(i*89)%128,2,2);}const grassMap=new T.CanvasTexture(grass);grassMap.colorSpace=T.SRGBColorSpace;grassMap.wrapS=grassMap.wrapT=T.RepeatWrapping;grassMap.repeat.set(40,40);(ground.material as T.MeshStandardMaterial).map=grassMap;
  const paint=document.createElement('canvas'); paint.width=128;paint.height=128; const ctx=paint.getContext('2d')!; ctx.fillStyle='#798793';ctx.fillRect(0,0,128,128);for(let i=0;i<1600;i++){ctx.fillStyle=i%2?'#84919c':'#727f8b';ctx.fillRect((i*43)%128,(i*71)%128,1,1);}const texture=new T.CanvasTexture(paint);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(4,20);texture.colorSpace=T.SRGBColorSpace;
  const road=box('#ffffff',0,0.01,0,17,0.06,98); road.material=(road.material as T.MeshStandardMaterial).clone(); (road.material as T.MeshStandardMaterial).map=texture;
  box('#8997a1',0,0.025,5,88,0.06,12);
  for(const side of [-1,1]) { box('#e2dcd2',side*9.7,0.14,0,2.4,0.28,95); for(let z=-44;z<46;z+=2)box(z%4===0?'#ffffff':'#f7d77c',side*8.6,0.19,z,0.2,0.18,1.9,scene,false,true); }
  for(let z=-43;z<45;z+=5) { if(z>0&&z<12)continue; box('#f5e3aa',0,0.055,z,0.16,0.015,2.3,scene,false,true); }
  for(let x=-7;x<8;x+=1.5)box('#f0f1dc',x,0.065,-1,0.7,0.015,4,scene,false,true);
  for(const b of buildings) {
    box('#e5dfd7',b.x,0.15,b.z,b.w+0.8,0.3,b.d+0.8,scene,false,true);
    box(b.color,b.x,b.h/2,b.z,b.w,b.h,b.d,scene,false,true);
    box('#e7ede9',b.x,b.h+0.15,b.z,b.w+0.3,0.35,b.d+0.3,scene,false,true);
    box('#535f75',b.x,b.h+0.7,b.z,2,1,2,scene,false,true);
    for(let y=1.8;y<b.h-0.5;y+=2.4)for(let x=-2.3;x<=2.3;x+=2.3){box('#365769',b.x+x,y,b.z+4.025,1.2,1.5,0.06,scene,false,true);box('#f7dea3',b.x+x,y+0.42,b.z+4.06,1.05,0.12,0.025,scene,false,true);box('#365769',b.x+(b.x<0?3.525:-3.525),y,b.z+x,0.06,1.5,1.2,scene,false,true);}
    box('#fff0cc',b.x,0.9,b.z+4.05,1.5,1.8,0.08,scene,false,true);
  }
  // Rounded trees, street lamps and small park details soften the city.
  for(const x of [-10,10]) for(const z of [-29,-14,20,35]) {
    box('#80634e',x,1,z,0.35,2,0.35,scene,false,true);
    for(const [dy,r] of [[2.5,1.4],[3.5,1.1]]) { const g=sphere.clone();g.scale(r??1,r??1,r??1);g.translate(x,dy??2,z); const m=mat('#5f9973'); const list=batches.get(m)??[];list.push(g);batches.set(m,list); }
    box('#355c66',x,2.7,z+4,0.12,5.4,0.12,scene,false,true);box('#355c66',x-0.55,5.3,z+4,1.2,0.12,0.12,scene,false,true);box('#fff4cd',x-1,5.15,z+4,0.65,0.2,0.5,scene,false,true);
    box('#a27658',x,0.65,z+2.5,1.8,0.18,0.6,scene,false,true);box('#526d65',x,0.35,z+2.5,0.1,0.6,0.5,scene,false,true);
  }
  const clouds=new T.Group();scene.add(clouds);
  for(let i=0;i<12;i++){const g=sphere.clone();g.scale(3+i%3,1.2,1.5);g.translate((i%4-1.5)*22,25+i%3*3,-35+Math.floor(i/4)*30); const m=mat('#ffffff');const list=batches.get(m)??[];list.push(g);batches.set(m,list);}
  for(const [m,list] of batches){const merged=mergeGeometries(list);if(merged){const mesh=new T.Mesh(merged,m);mesh.castShadow=m!==mat('#ffffff');mesh.receiveShadow=true;scene.add(mesh);}list.forEach(g=>g.dispose());}
  const robot=new T.Group();scene.add(robot);
  box('#276fc4',0,1.35,0,0.92,1.05,0.65,robot,true);
  box('#e9f4ef',0,1.42,0.34,0.66,0.72,0.15,robot,true);
  box('#173d62',0,1.46,0.435,0.36,0.24,0.07,robot,true);
  const green=new T.MeshStandardMaterial({color:'#91ff7c',emissive:'#65ff53',emissiveIntensity:2,roughness:0.3});
  const core=new T.Mesh(sphere,green);core.scale.set(0.11,0.11,0.06);core.position.set(0,1.46,0.49);robot.add(core);
  box('#e6f1ed',0,2.26,0,1.12,0.8,0.79,robot,true);
  box('#16374e',0,2.29,0.405,0.88,0.42,0.07,robot,true);
  for(const x of [-0.23,0.23]) { const eye=new T.Mesh(round,green);eye.scale.set(0.22,0.15,0.07);eye.position.set(x,2.31,0.46);robot.add(eye);box('#3283c9',x*2.65,2.26,0,0.16,0.35,0.45,robot,true); }
  box('#4e7380',0,2.86,0,0.08,0.42,0.08,robot);
  const antenna=new T.Mesh(sphere,green);antenna.scale.setScalar(0.12);antenna.position.set(0,3.12,0);robot.add(antenna);
  box('#adc8d2',0,2.05,0.45,0.3,0.06,0.03,robot);
  box('#174369',0,1.35,-0.42,0.64,0.78,0.3,robot,true);box('#78bcec',0,1.35,-0.59,0.4,0.5,0.05,robot,true);
  const arms:T.Group[]=[],legs:T.Group[]=[];
  for(const side of [-1,1]) {
    const arm=new T.Group();arm.position.set(side*0.72,1.7,0);robot.add(arm);arms.push(arm);
    box('#e5b853',0,0.1,0,0.5,0.44,0.65,arm,true);box('#e5efed',0,-0.38,0,0.3,0.6,0.3,arm,true);box('#317bc3',0,-0.72,0.06,0.38,0.4,0.4,arm,true);
    const leg=new T.Group();leg.position.set(side*0.28,0.9,0);robot.add(leg);legs.push(leg);
    box('#3a7db9',0,-0.27,0,0.33,0.53,0.35,leg,true);box('#e4eeeb',0,-0.57,0,0.36,0.32,0.4,leg,true);box('#234e72',0,-0.78,0.14,0.46,0.24,0.68,leg,true);
  }
  const blaster=arms[0]!;box('#163b59',-0.05,-0.68,0.35,0.4,0.4,0.7,blaster,true);box('#69d8c5',-0.05,-0.68,0.75,0.3,0.3,0.12,blaster,true);
  const laser=new T.Mesh(new T.CylinderGeometry(0.04,0.04,9,8),green);laser.rotation.x=Math.PI/2;robot.add(laser);laser.position.set(-0.77,1.05,5.4);laser.visible=true;
  // Merge rigid robot parts per articulated group, preserving the swinging limbs.
  for(const group of [robot,...arms,...legs]){const grouped=new Map<T.Material,T.Mesh[]>();for(const child of [...group.children]){if(child instanceof T.Mesh&&child!==laser){const m=child.material as T.Material;const list=grouped.get(m)??[];list.push(child);grouped.set(m,list);}}for(const [m,list] of grouped){if(list.length<2)continue;const gs=list.map(mesh=>{mesh.updateMatrix();const g=mesh.geometry.clone().applyMatrix4(mesh.matrix);if(g.index){const expanded=g.toNonIndexed();g.dispose();return expanded;}return g;});const g=mergeGeometries(gs);if(g){const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);for(const old of list)group.remove(old);}gs.forEach(g=>g.dispose());}}
  // One draw per robot material, with matrices updated from articulated joints.
  const robotParts=new Map<string,{material:T.Material;parts:T.Mesh[]}>();robot.traverse(o=>{if(o instanceof T.Mesh&&o!==laser){const m=o.material as T.Material;const key=m.uuid+o.geometry.uuid;const entry=robotParts.get(key)??{material:m,parts:[]};entry.parts.push(o);robotParts.set(key,entry);}});
  const robotInstances:{mesh:T.InstancedMesh;parts:T.Mesh[]}[]=[];
  for(const {material,parts} of robotParts.values()){const geometry=parts[0]!.geometry;const instance=new T.InstancedMesh(geometry,material,parts.length);instance.castShadow=true;instance.receiveShadow=true;instance.frustumCulled=false;scene.add(instance);robotInstances.push({mesh:instance,parts});for(const part of parts){part.visible=false;part.castShadow=false;}}
  const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));const finish=new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){vec4 c=texture2D(tDiffuse,vUv);float v=smoothstep(0.2,0.85,distance(vUv,vec2(0.5)));gl_FragColor=vec4(c.rgb*(1.-v*0.14),c.a);}'});composer.addPass(finish);composer.addPass(new OutputPass());
  const p:Player={x:0,z:10,y:0,vy:0,yaw:Math.PI};let time=0,beam=0,frame=0,raf=0;const keys=new Set<string>();
  camera.position.set(5,4.6,22);const follow=new T.Vector3(),look=new T.Vector3(0,1.4,10);let cameraYaw=0;
  function keydown(e:KeyboardEvent){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyL','Escape'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='Space')input.jump=true;if(e.code==='KeyL')input.laser=true;}
  const keyup=(e:KeyboardEvent)=>keys.delete(e.code); const blur=()=>{keys.clear();input.x=0;input.y=0;};window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};const observer=new ResizeObserver(resize);observer.observe(host);resize();
  let last=performance.now();
  function tick(now:number){raf=requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,0.05);last=now;time+=dt;
    const ix=input.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    const iy=input.y+(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0);
    const v=inputVector(ix,iy,cameraYaw);
    if(input.playing){if(input.jump)jump(p);step(p,v.x,v.z,dt);if(input.laser)beam=0.2;}
    input.jump=false;input.laser=false;beam=Math.max(0,beam-dt);laser.visible=frame<2||beam>0;
    robot.position.set(p.x,p.y,p.z);robot.rotation.y=T.MathUtils.damp(robot.rotation.y,robot.rotation.y+Math.atan2(Math.sin(p.yaw-robot.rotation.y),Math.cos(p.yaw-robot.rotation.y)),12,dt);
    const moving=input.playing&&Math.hypot(ix,iy)>0.1;for(let i=0;i<2;i++){const swing=moving?Math.sin(time*11+i*Math.PI)*0.65:0;arms[i]!.rotation.x=T.MathUtils.damp(arms[i]!.rotation.x,swing,12,dt);legs[i]!.rotation.x=T.MathUtils.damp(legs[i]!.rotation.x,-swing,12,dt);}
    // Follow the robot position; joystick never directly changes the camera.
    if(moving)cameraYaw=T.MathUtils.damp(cameraYaw,cameraYaw+Math.atan2(Math.sin(p.yaw-Math.PI-cameraYaw),Math.cos(p.yaw-Math.PI-cameraYaw)),0.7,dt);
    follow.set(p.x+Math.sin(cameraYaw)*11,4.6+p.y*0.3,p.z+Math.cos(cameraYaw)*11);camera.position.lerp(follow,1-Math.exp(-3*dt));look.lerp(new T.Vector3(p.x,1.7+p.y*0.5,p.z),1-Math.exp(-6*dt));camera.lookAt(look);
    sun.position.set(p.x-15,30,p.z+15);sun.target.position.set(p.x,0,p.z);sun.target.updateMatrixWorld();
    robot.updateMatrixWorld(true);for(const batch of robotInstances){batch.parts.forEach((part,i)=>batch.mesh.setMatrixAt(i,part.matrixWorld));batch.mesh.instanceMatrix.needsUpdate=true;}composer.render();frame++;if(frame===3)host.dataset['sceneReady']='1';
    host.dataset['robotX']=p.x.toFixed(3);host.dataset['robotY']=p.y.toFixed(3);host.dataset['robotZ']=p.z.toFixed(3);host.dataset['laser']=String(beam>0);
  }
  raf=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});materials.forEach(m=>m.dispose());green.dispose();texture.dispose();grassMap.dispose();(road.material as T.Material).dispose();composer.dispose();finish.dispose();environment.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove();};
}
