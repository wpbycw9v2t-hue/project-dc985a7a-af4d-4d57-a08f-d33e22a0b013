import { describe,it,expect } from 'vitest';
import { createCombat,advanceCombat,shoot,orbitYaw } from './combat';
import { type Player } from './movement';
const player=():Player=>({x:0,y:0,z:10,vy:0,yaw:Math.PI});
describe('Camera and gameplay rules',()=>{
  it('only a drag delta rotates camera, not joystick input',()=>{expect(orbitYaw(1,0)).toBe(1);expect(orbitYaw(0,100)).toBeCloseTo(-0.6);});
  it('drones fly toward the robot',()=>{const c=createCombat(),p=player();const before=Math.abs(c.drones[0]!.z-p.z);advanceCombat(c,p,0.05);expect(Math.abs(c.drones[0]!.z-p.z)).toBeLessThan(before);});
  it('one destroyed drone awards exactly 10 coins and cannot reward twice',()=>{const c=createCombat(),p=player();const result=shoot(c,p);expect(result.target).toBe(c.drones[0]);expect(c.drones[0]!.alive).toBe(false);expect(c.coins).toBe(10);shoot(c,p);expect(c.coins).toBe(10);});
  it('cannot shoot enemies behind robot or through a building',()=>{const c=createCombat(),p=player();c.drones=c.drones.slice(0,1);c.drones[0]!.z=20;expect(shoot(c,p).target).toBeNull();c.cooldown=0;p.x=5;p.z=-6;p.yaw=Math.PI/2;c.drones[0]!.x=20;c.drones[0]!.z=-6;expect(shoot(c,p).target).toBeNull();});
  it('each golden core is collected once',()=>{const c=createCombat(),p=player();p.z=7;advanceCombat(c,p,0.05);expect(c.energy).toBe(1);advanceCombat(c,p,0.05);expect(c.energy).toBe(1);expect(c.cores[0]!.collected).toBe(true);});
  it('touching drone reduces health with a damage cooldown',()=>{const c=createCombat(),p=player();c.drones=c.drones.slice(0,1);c.drones[0]!.z=10;advanceCombat(c,p,0.05);expect(c.health).toBe(90);for(let i=0;i<10;i++)advanceCombat(c,p,0.05);expect(c.health).toBe(90);for(let i=0;i<12;i++)advanceCombat(c,p,0.05);expect(c.health).toBe(80);});
  it('zero health stops combat and never goes negative',()=>{const c=createCombat(),p=player();c.health=0;advanceCombat(c,p,0.05);expect(shoot(c,p).fired).toBe(false);expect(c.health).toBe(0);});
  it('paused combat is unchanged when not advanced',()=>{const c=createCombat();const before=JSON.stringify(c);orbitYaw(0,20);expect(JSON.stringify(c)).toBe(before);});
});
