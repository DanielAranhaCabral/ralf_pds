# Ralf do PDS

Mobile 3D game (in Portuguese) based on a sandal-capture game played as kids at the Residencial Pôr do Sol, Natal/RN.

Built in small steps. Current step: **base game**, a third-person doll that walks, runs and jumps around the condo (4 blocks with parking on the ground floor and 7 floors above, cobblestone patio, gate, court).

- `index.html`: the game (Three.js from a CDN, no build step). Touch: left side joystick, right side camera, Correr/Pular buttons. Keyboard: WASD/arrows, Shift, Space.
- `mapa.html`: the earlier top-down map blockout.
- Layout data lives at the top of each script (`LOT`, `GATE`, `BLOCKS`), in meters: x points east (street side), z points south, and the street wall sits at x = 0. Positions are estimated from satellite imagery.
