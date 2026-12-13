# Ralf do PDS

Mobile 3D game (in Portuguese) based on a sandal-capture game played as kids at the Residencial Pôr do Sol, Natal/RN.

Built in small steps. Current step: **map blockout**, a top-down view of the condo with blocks A–D, gate, street, lawn and court, measured approximately from satellite imagery.

- `index.html`: the whole page (Three.js from a CDN, no build step). Open it in a browser.
- Layout data lives at the top of the script (`LOT`, `GATE`, `BLOCKS`), in meters: x points east (street side), z points south, and the street wall sits at x = 0.
