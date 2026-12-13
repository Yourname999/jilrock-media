# PRESS works layout (2026-12-13)
Files touched: press.js (fillWorks, crop, south title bar), press/manifest.json. Nothing else.
- North wall: SHIBUYA 01 + 03, each 5.30 x 2.98 m (16:9 kept), centres x = RX -/+ 2.96, y 3.3; frame gap 0.5 m, 0.33 m to corners.
- Texture crop for the two landscapes: uniform zoom 1.4 around the billboard (focus u/v in manifest); same factor on both axes, no stretch. Applied to poster and video texture. Set "zoom" to 1 or remove to disable.
- South wall: SHIBUYA 02 + 04 flank the exit door, both 4.2 m tall (04 enlarged from 2.5), centres x = RX -/+ 3.7, y 3.05; new title bar ...\SHIBUYA\VERTICAL.
- Switch spots (f.wx, f.wz): 01 (-57.5, 41), 03 (-54.5, 41), 02 (-59.5, 43.8), 04 (-52.5, 43.8). Spawn (-56, 43.4) -> a landscape plays first; left/right half of room picks 01/03; walking to a south corner picks 02/04.
- QA done: node --check only. NOT checked in browser (no screenshot) - final visual QA is with the orchestrator.
- Risks to look at: 960x540 source at 5.3 m with 1.4 crop is soft; south-wall verticals mirror order (02 is on the visitor's right when facing south).
