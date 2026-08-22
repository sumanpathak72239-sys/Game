# APEX//DRIVE

A polished, dependency-free browser car simulator with a complete tuning garage and ten unique driving environments.

## Play

Open `index.html` directly, or run a local server:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then visit `http://localhost:4173`.

## Controls

| Input | Action |
| --- | --- |
| `W` / `↑` | Throttle |
| `S` / `↓` | Brake / reverse |
| `A D` / `← →` | Steer |
| `Space` | Handbrake / drift |
| `Shift` | Nitrous |
| `R` | Reset to route |
| `Esc` | Pause |

Touch controls appear automatically on mobile devices.

## Features

- Physics-based acceleration, braking, lateral grip, drifting, off-road drag, collisions, gears and RPM
- Time Attack (three laps) and unlimited Free Drive modes
- Working nitrous, traffic cars, minimap, weather, lap timing, personal bests and drift scoring
- Full visual customization: paint, finish, body kit, wheels, spoiler, vinyl, tint, ride height and underglow
- Performance tuning: engine, turbo, ECU, transmission, nitrous and exhaust
- Handling tuning: brakes, tires, suspension, steering, brake bias, tire pressure, ABS, TCS and ESC
- Ten maps with distinct road layouts, grip levels, terrain and weather
- Local persistence for the active build, selected route, discovered maps and best times

## Maps

1. Metro Pulse
2. Redline Desert
3. Alpine Ascent
4. Pacific Coast
5. Sakura Sprint
6. Arctic Zero
7. Canyon Rush
8. Storm District
9. Magma Circuit
10. Lunar Outpost

The game uses procedural Canvas rendering and has no runtime dependencies or required image assets.
