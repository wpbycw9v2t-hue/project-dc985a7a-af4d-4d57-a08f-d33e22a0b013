# Development checks
These hooks only exist in development builds.
- `window.__game.snapshot()` returns player, camera yaw, combat and effects state.
- `window.__game.sim(seconds)` advances the live simulation at 60 fixed steps per second without drawing; respects pause.
- `window.__game.setup('hit' | 'core' | 'damage' | 'over')` sets deterministic combat check states; never exposed in published builds.
- Scene wrapper `data-scene-ready="1"` signals a rendered frame.
- Wrapper attributes expose robot position, camera yaw, active laser and explosion count for input checks.
