# Ralf do PDS

Mobile 3D game (in Portuguese) based on a sandal-capture game played as kids at the Residencial Pôr do Sol, Natal/RN.

Built in small steps. Current step: **sandal loop (single-player)**. You play Time Azul (base: Bloco A). The red sandal is hidden at a random spot in Bloco D; pick it up, carry it (light beam + alarm), and drop it inside Bloco A to score. The 12 hiding spots (H1–H3 hall, J1–J2 garden, P1–P3 pillars, C1–C2 cars, L1 bin, B1 bike rack) are provisional.

The character is a procedural toon rig (cel shading, ink outline, blinking eyes, havaianas) with blended procedural animation: walk/run gait, lean and bank into turns, squash and stretch on jump and landing, dust puffs, carry pose with the sandal overhead, and a celebration when you score.

- `index.html`: the game (Three.js from a CDN, no build step). Touch: left side joystick, right side camera, Correr/Pular/Pegar buttons. Keyboard: WASD/arrows, Shift, Space, E.
- `mapa.html`: the earlier top-down map blockout.
- Layout data lives at the top of each script (`LOT`, `GATE`, `BLOCKS`), in meters: x points east (street side), z points south, and the street wall sits at x = 0. Positions are estimated from satellite imagery.

## Cars and bikes

The parked cars are models from Kenney's **Car Kit** (CC0, free for any use): sedan, hatchback, two SUVs, van and pickup. The originals are in `models/kenney-car-kit/`. The game page can't download files from other sites, so the models are compressed and embedded inside `index.html`. After changing the models, run:

```
npm install
npm run pack-cars
```

The car collision boxes are measured from each model, so you can jump onto the bonnet and then the roof. The bikes are built from simple parts in code (frame, spoked wheels, seat, handlebar). The Car Kit has no bicycle.

## Buildings and life

The blocks follow the real photos: white tile facades, navy tile corner columns and window strips, grey balcony stacks with dark railings, split AC units and white-framed small windows. The gate has the navy tiled "Cond. Por do Sol" sign, white tile pillars and the 978 plate.

The condo has people moving around (all built in code, same toon style as the player):

- 6 residents walking around and out through the gate to the street. Three of them walk dogs on a leash. The dogs bark when you get close.
- 2 kids playing tag (pega-pega). When one is caught, they swap roles.
- 2 kids kicking a ball at the court. You can kick the ball too.
- The doorman at the gate, who waves when you arrive.
- 2 cars driving on the street. They stop and honk if you stand in front of them.

People walk along a fixed network of paths (`NODES`/`EDGES` in `index.html`) that stays clear of buildings and cars. Static boxes are merged by colour, and outlines/shadows are only drawn for characters within 30 m, to keep the phone frame rate up.

