export const SPEED = 5.8;
export const RADIUS = 0.6;
export type Building = { x: number; z: number; w: number; d: number; h: number; color: string };
export const buildings: Building[] = [];
for (const x of [-24, -13, 13, 24]) {
  for (const z of [-34, -20, -6, 15, 30]) {
    buildings.push({ x, z, w: 7, d: 8, h: 7 + ((Math.abs(x + z) * 7) % 11), color: ['#f29879', '#85bbc7', '#b2a1d2', '#f1c16e', '#87c3a2'][Math.abs(x + z) % 5] ?? '#85bbc7' });
  }
}
export type Player = { x: number; z: number; y: number; vy: number; yaw: number };
export function inputVector(x: number, y: number, cameraYaw: number) {
  const length = Math.max(1, Math.hypot(x, y));
  return { x: (x * Math.cos(cameraYaw) + y * Math.sin(cameraYaw)) / length, z: (-x * Math.sin(cameraYaw) + y * Math.cos(cameraYaw)) / length };
}
export function blocked(x: number, z: number, boxes: Building[]) {
  return Math.abs(x) > 38 || Math.abs(z) > 43 || boxes.some(b => Math.abs(x - b.x) < b.w / 2 + RADIUS && Math.abs(z - b.z) < b.d / 2 + RADIUS);
}
export function jump(p: Player) { if (p.y <= 0.001) p.vy = 8; }
export function step(p: Player, x: number, z: number, dt: number, boxes = buildings, speed = SPEED) {
  dt = Math.min(dt, 0.05);
  const nx = p.x + x * speed * dt;
  if (!blocked(nx, p.z, boxes)) p.x = nx;
  const nz = p.z + z * speed * dt;
  if (!blocked(p.x, nz, boxes)) p.z = nz;
  if (Math.hypot(x, z) > 0.1) p.yaw = Math.atan2(x, z);
  p.vy -= 21 * dt;
  p.y = Math.max(0, p.y + p.vy * dt);
  if (p.y === 0) p.vy = 0;
}
