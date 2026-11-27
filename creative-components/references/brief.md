# Component brief (copy into components/.<theme>/BRIEF.md for builder agents)

The user is building <THEME / landing page> and wants unique, original, premium, usable, interactive UI patterns.
Each component = ONE self-contained HTML file in the project's `components/` folder (name given in your task).
A concept image for your component is in `components/.<theme>/` — open it with Read. Match its mood, materials and composition; it is a reference, not a pixel target; AI text in it is not copy.

## House style
- Fonts: Switzer (`https://api.fontshare.com/v2/css?f[]=switzer@300,400,500,600&display=swap`) for text, JetBrains Mono 500 (Google Fonts) for small uppercase labels with letter-spacing.
- Fine SVG feTurbulence grain overlay (`#grain`, fixed, opacity ~.06, overlay, pointer-events none) and a tiny mono caption bottom-left, e.g. `<p class="cap">Luggage Tags · Pricing</p>`.
- Restraint: no AI slop, no gradients for the sake of it, no emoji, no glow spam, no chrome or titles around the component. One strong visual idea, meticulous detail.
- Original IP only: no real brands, logos or people. Fictional but plausible copy.

## Rendering (pick what serves the object)
- True 3D: three.js r128 from `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` or raw WebGL2. Real lights, soft shadows, an environment map for reflections (PMREMGenerator.fromScene with emissive softbox planes), physically plausible roughness.
- 2.5D: canvas 2D / CSS with procedural or plate textures, contact + soft shadows from one consistent light, springs.
- Non-3D physical: shaders or simulations (smoke, liquid, frost, ink, cloth); interaction moves the matter.
- Flat vector illustration = failure. Generated textures must not tile visibly (no chevrons, no grid look).

## Must be usable
- All text and data from a `CONFIG` object at the top of the script, documented in a header comment with the events dispatched and the JS API.
- Real semantics + ARIA, full keyboard support, visible focus ring that fits the style, `prefers-reduced-motion`.
- Responsive: right at 1440×900, 1920×1080 and 375×812 (phone layout may differ, it must still feel designed).
- No build step, vanilla JS. Zero console errors. 60 fps on a laptop; only redraw when something moves.

## Look at your own render
```
W=1440 H=900 DPR=2 node ~/.claude/skills/creative-components/scripts/ctest.mjs <page.html> <outdir> '<json steps>'
```
Steps `{move}` `{click}` `{drag}` `{key:'Tab'}` `{wait}` `{shot}` `{eval}`; it prints page errors. Mid-animation frames: `scripts/demorec.mjs` (virtual clock, scenario format in its header). Put outputs in the session scratchpad. Read the PNGs, crop at 2–3×, compare with the concept, iterate at least 3 visual passes.

## Report back
File path, what the interaction does, CONFIG/API summary, remaining weaknesses honestly. Do not publish or upload anything.
