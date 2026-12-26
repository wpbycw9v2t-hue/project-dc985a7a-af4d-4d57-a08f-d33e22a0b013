import { buildings, type Player } from './movement';
export const DRONE_REWARD = 10;
export const CONTACT_DAMAGE = 10;
export const LASER_RANGE = 22;
export type Drone = { x:number; y:number; z:number; alive:boolean; respawn:number };
export type EnergyCore = { x:number; z:number; collected:boolean };
export type Combat = { health:number; coins:number; energy:number; invulnerable:number; cooldown:number; drones:Drone[]; cores:EnergyCore[] };
export function createCombat():Combat {
  return { health:100,coins:0,energy:0,invulnerable:0,cooldown:0,
    drones:[{x:0,z:1},{x:5,z:-10},{x:-5,z:-20},{x:4,z:27}].map(d=>({...d,y:1.6,alive:true,respawn:0})),
    cores:[{x:0,z:7},{x:-3,z:1},{x:3,z:-5},{x:-2,z:-12},{x:3,z:-22},{x:-3,z:22},{x:0,z:33},{x:6,z:15},{x:-6,z:-30},{x:25,z:5}].map(c=>({...c,collected:false})) };
}
export function orbitYaw(yaw:number, pixels:number) { return yaw-pixels*0.006; }
export function advanceCombat(c:Combat,p:Player,dt:number) {
  dt=Math.min(dt,0.05);if(c.health<=0)return;
  c.invulnerable=Math.max(0,c.invulnerable-dt);c.cooldown=Math.max(0,c.cooldown-dt);
  for(const d of c.drones){
    if(!d.alive){d.respawn-=dt;if(d.respawn<=0){d.alive=true;d.x=p.x;d.z=p.z+(p.z>0?-18:18);d.y=1.6;}continue;}
    const dx=p.x-d.x,dz=p.z-d.z,length=Math.hypot(dx,dz);
    if(length>0.85){const speed=Math.min(1.5*dt,length-0.85);d.x+=dx/length*speed;d.z+=dz/length*speed;}
    d.y+=((1.5+p.y)-d.y)*Math.min(1,dt*3);
    if(Math.hypot(d.x-p.x,d.z-p.z)<1.3 && Math.abs(d.y-(p.y+1.5))<1 && c.invulnerable<=0){c.health=Math.max(0,c.health-CONTACT_DAMAGE);c.invulnerable=1;}
  }
  for(const core of c.cores){if(!core.collected && Math.hypot(core.x-p.x,core.z-p.z)<1.15 && p.y<1.8){core.collected=true;c.energy++;}}
}
function unobstructed(p:Player,d:Drone) {
  const distance=Math.hypot(d.x-p.x,d.z-p.z);
  for(let t=0.5;t<distance;t+=0.4){const x=p.x+(d.x-p.x)*t/distance,z=p.z+(d.z-p.z)*t/distance;
    if(buildings.some(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2&&p.y+1.5<b.h))return false;
  }return true;
}
export function shoot(c:Combat,p:Player): { fired:boolean; target:Drone|null } {
  if(c.health<=0||c.cooldown>0)return {fired:false,target:null};c.cooldown=0.25;
  let target:Drone|null=null,nearest=LASER_RANGE;
  for(const d of c.drones){if(!d.alive)continue;const dx=d.x-p.x,dz=d.z-p.z,dist=Math.hypot(dx,dz);
    const facing=dist<1.6?1:(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/dist;
    if(dist<nearest&&facing>0.7&&unobstructed(p,d)){target=d;nearest=dist;}
  }
  if(target){target.alive=false;target.respawn=9;c.coins+=DRONE_REWARD;}
  return {fired:true,target};
}
