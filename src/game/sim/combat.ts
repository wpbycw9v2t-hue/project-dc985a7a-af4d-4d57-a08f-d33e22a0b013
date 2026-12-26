import { buildings, type Player } from './movement';
import { freshProgress, levelConfig, type Progress } from './progress';
export const DRONE_REWARD = 10;
export const CONTACT_DAMAGE = 10;
export const LASER_RANGE = 22;
export type Drone = { x:number; y:number; z:number; alive:boolean; respawn:number; phase:'cruise'|'dive'|'retreat';timer:number;bx:number;bz:number };
export type EnergyCore = { x:number; z:number; collected:boolean };
export type Combat = { health:number; coins:number; energy:number; invulnerable:number; cooldown:number; drones:Drone[]; cores:EnergyCore[]; level:number;maxHealth:number;droneSpeed:number;laserUpgrade:number;complete:boolean };
export function createCombat(progress:Progress=freshProgress()):Combat {
 const config=levelConfig(progress.level),maxHealth=100+progress.health*20;
 return { health:maxHealth,maxHealth,coins:progress.coins,energy:0,invulnerable:0,cooldown:0,level:progress.level,droneSpeed:config.speed,laserUpgrade:progress.laser,complete:false,
 drones:Array.from({length:config.drones},(_,i)=>({x:Math.sin(i*2.4)*6,z:1-i*6,y:config.cruiseHeight+i%3,alive:true,respawn:0,phase:'cruise' as const,timer:2+i*0.7,bx:0,bz:0})),
 cores:[{x:0,z:7},{x:-3,z:1},{x:3,z:-5},{x:-2,z:-12},{x:3,z:-22},{x:-3,z:22},{x:0,z:33},{x:6,z:15},{x:-6,z:-30},{x:25,z:5}].map(c=>({...c,collected:false})) };
}
export const DRONE_BODY_RADIUS=1.35;
export function resolveDroneContact(c:Combat,p:Player,d:Drone){
 const dx=d.x-p.x,dz=d.z-p.z,dist=Math.hypot(dx,dz);
 if(dist>=DRONE_BODY_RADIUS||d.y>p.y+3.65||d.y<p.y-0.5)return false;
 const nx=dist>0.0001?dx/dist:Math.sin(p.yaw),nz=dist>0.0001?dz/dist:Math.cos(p.yaw);
 d.x=p.x+nx*DRONE_BODY_RADIUS;d.z=p.z+nz*DRONE_BODY_RADIUS;d.bx=nx;d.bz=nz;d.phase='retreat';d.timer=2;
 if(c.invulnerable<=0){c.health=Math.max(0,c.health-CONTACT_DAMAGE);c.invulnerable=0.7;}return true;
}
export function orbitYaw(yaw:number, pixels:number) { return yaw-pixels*0.006; }
export function advanceCombat(c:Combat,p:Player,dt:number) {
  dt=Math.min(dt,0.05);if(c.health<=0||c.complete)return;
  c.invulnerable=Math.max(0,c.invulnerable-dt);c.cooldown=Math.max(0,c.cooldown-dt);
  for(const d of c.drones){
    if(!d.alive){d.respawn-=dt;if(d.respawn<=0){d.alive=true;d.x=p.x+6;d.z=p.z-15;d.y=10;d.phase='cruise';d.timer=2;}continue;}
    const dx=p.x-d.x,dz=p.z-d.z,length=Math.hypot(dx,dz);d.timer-=dt;
    if(d.phase==='cruise'){
      d.y+=Math.min(10-d.y,dt*5);if(length>4){const amount=Math.min(c.droneSpeed*dt,length-4);d.x+=dx/length*amount;d.z+=dz/length*amount;}
      if(d.timer<=0){d.phase='dive';d.timer=4;}
    }else if(d.phase==='dive'){
      const dy=p.y+1.8-d.y,total=Math.hypot(dx,dz,dy),travel=Math.min(c.droneSpeed*2.3*dt,total);
      if(total>0.001){d.x+=dx/total*travel;d.z+=dz/total*travel;d.y+=dy/total*travel;}
      if(d.timer<=0){d.phase='retreat';d.timer=2;d.bx=length? -dx/length:1;d.bz=length? -dz/length:0;}
    }else {d.x+=d.bx*c.droneSpeed*1.5*dt;d.z+=d.bz*c.droneSpeed*1.5*dt;d.y=Math.min(10,d.y+5*dt);if(d.y>=9.9&&d.timer<=0){d.phase='cruise';d.timer=2;}}
    resolveDroneContact(c,p,d);
  }
  for(const core of c.cores){if(!core.collected && Math.hypot(core.x-p.x,core.z-p.z)<1.15 && p.y<1.8){core.collected=true;c.energy++;}}
  c.complete=c.energy===c.cores.length;
}
function unobstructed(p:Player,d:Drone) {
  const distance=Math.hypot(d.x-p.x,d.z-p.z);
  for(let t=0.5;t<distance;t+=0.4){const x=p.x+(d.x-p.x)*t/distance,z=p.z+(d.z-p.z)*t/distance;
    if(buildings.some(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2&&p.y+1.5<b.h))return false;
  }return true;
}
export function shoot(c:Combat,p:Player): { fired:boolean; target:Drone|null } {
  if(c.health<=0||c.complete||c.cooldown>0)return {fired:false,target:null};c.cooldown=0.25/(1+c.laserUpgrade*0.3);
  let target:Drone|null=null,nearest=LASER_RANGE+c.laserUpgrade*4;
  for(const d of c.drones){if(!d.alive)continue;const dx=d.x-p.x,dz=d.z-p.z,dist=Math.hypot(dx,dz);
    const facing=dist<1.6?1:(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/dist;
    if(dist<nearest&&facing>0.7&&unobstructed(p,d)){target=d;nearest=dist;}
  }
  if(target){target.alive=false;target.respawn=9;c.coins+=DRONE_REWARD;}
  return {fired:true,target};
}
