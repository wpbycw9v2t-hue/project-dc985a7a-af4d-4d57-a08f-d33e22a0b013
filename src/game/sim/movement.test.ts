import { describe, it, expect } from 'vitest';
import { step, jump, inputVector, type Player } from './movement';
const player = (): Player => ({ x: 0, z: 0, y: 0, vy: 0, yaw: 0 });
describe('Robot controls', () => {
  it('left stick moves the robot and faces movement', () => { const p = player(); const v = inputVector(-1, 0, 0); step(p, v.x, v.z, 0.05, []); expect(p.x).toBeLessThan(0); expect(p.yaw).toBeCloseTo(-Math.PI / 2); });
  it('maps upward touch and keyboard to forward from the camera', () => { const v = inputVector(0, -1, Math.PI / 2); expect(v.x).toBeCloseTo(-1); expect(v.z).toBeCloseTo(0); });
  it('cannot enter buildings even while jumping', () => { const p = player(); jump(p); for(let i=0;i<100;i++) step(p,1,0,0.05,[{x:3,z:0,w:2,d:4,h:8,color:''}]); expect(p.x).toBeLessThanOrEqual(1.4); });
  it('jumps and lands without a second jump in the air', () => { const p = player(); jump(p); step(p,0,0,0.05,[]); expect(p.y).toBeGreaterThan(0); const vy=p.vy; jump(p); expect(p.vy).toBe(vy); for(let i=0;i<100;i++) step(p,0,0,0.05,[]); expect(p.y).toBe(0); });
  it('diagonal movement is not faster', () => { const v=inputVector(1,1,0); expect(Math.hypot(v.x,v.z)).toBeCloseTo(1); });
});
