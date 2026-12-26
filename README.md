# مدينة الروبوت

مشروع جديد — ابدأ ببناء Robot City، وابدأ بمشهد المدينة والروبوت والتحكم بعصا الحركة.

Follow these game instructions for this and every later change:

# My Game: Robot City
A 3D third-person robot game for phones, portrait mode, built with Three.js.
The robot explores a colorful city, shoots enemy drones with a laser,
collects golden energy cores, earns coins, finishes levels, and buys
skins and upgrades in a shop. Arabic UI.

# Robot design (never change)
Cute detailed robot: blue and white body, glowing green eyes, antenna
with light, gold shoulder pads, arms and legs that swing when running,
laser blaster on the right arm.

# Controls (never break)
- Left virtual joystick moves the ROBOT on the ground, never the camera.
- Robot faces the direction it moves.
- Camera follows smoothly behind the robot.
- Jump and ليزر buttons on the right.
- All buttons work with touchstart and click. No overlay may block taps.
  Check pointer-events and z-index after every change.

# Rules for every change
1. Change only what I ask. Never remove or break working features.
2. Keep code simple, few files, only Three.js as a library.
3. Arabic text must be correct Arabic, menus lang="ar" dir="rtl".
   Never mix Korean, Chinese or random characters.
4. HUD and gameplay buttons show only during gameplay, never on menus.
5. Smooth performance on phones: reuse geometries/materials,
   limit shadows and particles.
6. Save coins, skins, upgrades and level in localStorage.
7. After each change, check for JavaScript errors, verify joystick,
   jump, laser and all menu buttons still work.
8. Reply briefly in simple Arabic: what changed and what to test.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/dc985a7a-af4d-4d57-a08f-d33e22a0b013).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
