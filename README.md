# Ralf do PDS

Mobile 3D game (in Portuguese) based on a sandal-capture game played as kids at the Residencial Pôr do Sol, Natal/RN.

Built in small steps. Current step: **match against the red bot team**. You play Time Azul (base: Bloco A) for 4 minutes. Find the red sandal hidden in Bloco D, carry it (light beam + alarm) and drop it inside Bloco A to score. The red team does the same with your sandal.

The characters are procedural toon rigs (cel shading, ink outline, rim light, havaianas with white sole and V strap). Kids have team jerseys (number on the back, "PDS" on the front), collar and sleeve trims, shorts stripes, a slightly bigger head and their own hair style (short, buzz, curly, buns, ponytail, backwards cap). Faces change expression: smile, happy grin, effort with gritted teeth (tug of war), scared "O" (when grabbed), sad (jail) and focused (running, chasing), with moving eyebrows and squinting eyes.

Animation is procedural: legs use IK so the planted foot stays still on the ground while walking and running, feet step when turning in place, long hair and ponytails swing on a spring, squash and stretch on jump and landing, dust puffs. There are poses for the game moments: grab lunge, tug of war (lean back, heels dug in, shaking, stumbling when dragged), kneeling to search or hide, sitting hugging the knees in jail (bots stand up now and then to wave for help), a victory dance with a spin when scoring, and idle gestures (scratching the head, tapping a foot, stretching).

- `index.html`: the game (Three.js from a CDN, no build step). Touch: left side joystick, right side camera, Correr/Pular/Pegar buttons. Keyboard: WASD/arrows, Shift, Space, E.
- `mapa.html`: the earlier top-down map blockout.
- `teste.html`: realistic-textures test. Same game with `REAL = true`: photo textures (CC0 from Poly Haven, in `tex/`: cobblestones, sidewalk, grass, plaster) with relief and roughness maps, physically based materials lit by the sunset sky, filmic tone mapping, glossy windows, tile relief and rain stains on the facades, shinier car paint. The kids keep their cartoon look. Regenerate it with `sh tools/make-teste.sh` after editing `index.html`.
- Realistic kids (`KIDS = true`, the default since the friends test): the 6 players use semi-realistic bodies with motion-capture animations (CC0 from Quaternius: Universal Base Characters and Universal Animation Library, packed into `kids/` by `tools/pack-kids.mjs`). Kid proportions (smaller body, bigger head), jerseys with numbers, shorts and havaianas painted by a shader, hairstyles and Caio's cap attached to the same skeleton. Moves blend by what each kid is doing: idle, walk, jog and sprint with the step locked to the real speed (no foot sliding), jump, crouch to search or hide, squat in jail, dance, grab, flinch when caught, tug of war (low crouch leaning back, dragged backwards), carrying the sandal raised and waving from jail. The world keeps its simple look; the residents, the porter and the NPC kids use the same realistic bodies and animations (adult size with long pants, holding the leash or a bag, the elderly bent forward, kicking the ball); far away they are animated less often to save work. The dogs are realistic too: a Shiba Inu, a Husky and a cream Shiba (CC0, Quaternius Ultimate Animated Animal Pack), cleaned and checked in Blender (`tools/dogs-blender.py`, which removes a stray sphere hidden in the files, scales them to real size and keeps 6 clips) and packed by `tools/pack-dogs.mjs`; they walk, gallop, sniff the ground, bark and turn their heads to look at you. The kids blink: a "blink" morph made in Blender (`tools/face-blink-blender.py`, data in `tools/face/`, injected by `tools/pack-kids.mjs`); they also squint while pulling in a tug of war and while celebrating. `teste2.html` now just redirects to the game.
- Layout data lives at the top of each script (`LOT`, `GATE`, `BLOCKS`), in meters: x points east (street side), z points south, and the street wall sits at x = 0. Positions are estimated from satellite imagery.

- Game feel (using the `game-feel-and-juice` and `gamedev-shaders` skills in `.claude/skills/`): every event has a fixed, capped feedback bundle. Grabs and tug-of-war wins briefly freeze the action (hit-stop) and shake the camera (rotation only, decaying); jail, pickups, steals and points each have their own particles, sound and phone vibration; a point gets the biggest effect (confetti, crowd noise), saved for the rarest moment. Layered synthesized sounds with pitch variation (sandal slaps on every step, whoosh, thump, jail clank, chime). A yellow ring and outline show who you are about to grab; the kids have a soft rim light so they stand out from the ground; a dropped sandal pulses. Score and messages pop with eased animations. Camera shake is reduced when the phone asks for reduced motion.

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

- 6 residents walking around and out through the gate to the street. Three of them walk dogs on a leash. The dogs bark when you get close and watch you walk by.
- 2 kids playing tag (pega-pega). When one is caught, they swap roles.
- 2 kids kicking a ball at the court. You can kick the ball too.
- The doorman at the gate, who waves when you arrive.
- 2 cars driving on the street. They stop and honk if you stand in front of them.

People walk along a fixed network of paths (`NODES`/`EDGES` in `index.html`) that stays clear of buildings and cars. Static boxes are merged by colour, and outlines/shadows are only drawn for characters within 30 m, to keep the phone frame rate up.


## Match and hiding places

Each block now has a **hall** that crosses it from side to side, with **2 elevators** (doors open when someone gets close), a **lixeira** (green bin with a lid) and a thin **sewer channel** that runs around the building, covered by a grate, with lift-up hatches.

Each round starts with a **hiding phase** (30 s): you start in Bloco A holding your sandal, blue circles mark the hiding spots, and you tap **Esconder** at one of them. Meanwhile the red team hides theirs in Bloco D, out of your sight. You can't leave Bloco A until the round starts (3 s countdown). After every point both teams hide again in a new round. The match clock only runs during play.

25 hiding spots per block:

- Visible (look around): hall (2), behind pillars (3), next to/between cars (2), bike rack, planter, behind the plant pot in the hall, inside each elevator (2).
- Hidden, need **Procurar** (they open when searched): lixeira, 4 sewer hatches, mailbox in the hall, fire-hose cabinet ("hidrante"), electric meter box on a pillar ("relógio de luz"), under the "BEM-VINDO" doormat, gas cylinder shelter with a grille door, cardboard boxes, under a car (that car is always parked there) and inside a stack of tires.

Teams (all built in code): **Time Azul** is you plus **Léo** (searches Bloco D) and **Nina** (guards Bloco A). **Time Vermelho** is **Caio** and **Bia** (search Bloco A) and **Duda** (guards Bloco D). Searchers remember the spots they already checked. A carrier gets a beam in their team colour.

Tagging and jail:

- You can be caught if you are inside the other team's block area or carrying their sandal.
- Get within about 1.5 m of a red player, anywhere, and tap **Puxar!** to grab them. The red team grabs you only when you are in their block area or carrying their sandal.
- If you are caught inside the other team's block area, there is no tug of war: you go straight to their jail (this is also what happens to a rescuer caught at the jail).
- Anywhere else, a grab is a real **cabo de guerra** (tug of war): the two are dragged along the walking paths between the two jails. Tap **Puxar!** fast (E on a computer) to pull toward the Bloco A jail; the bar shows how close each jail is. Whoever is dragged into the other team's jail stays there. Between two bots the stronger one wins.
- **Soltar** (Q on a computer): if both players in a tug choose to let go, the tug ends and both are free (with a moment of protection). A bot agrees when it is losing or when the tug lasts more than 12 s; the bar says when the bot wants to let go. Tapping Puxar! again cancels your Soltar.
- The jail is a painted area with a sign next to the west door of each hall. A carrier sent to jail drops the sandal, and it goes back to its hiding spot.
- A teammate frees you by sneaking in and touching you (they can be caught there too). Léo comes to rescue you or Nina; Caio or Bia rescue their teammates.
- You can also leave by tapping **Dar dica**: the red team learns what kind of spot your sandal is in ("no esgoto", "atrás do pilar"…) and lets you go. Red prisoners in your jail sometimes offer a hint about the red sandal; accept it and they go free. A blue bot left in jail long enough gives a hint to the red team.
- After every point, everyone is released and both teams hide again.

The bots walk on a path graph made from the patio paths, a ring around each block and the route to each spot, all checked against the colliders when the page loads.
