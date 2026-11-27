# Review checklist (orchestrator, on every return)

Run ctest at 1440×900 DPR 2, 1920×1080, 375×812; drive the interaction; crop details. Failures seen before:

**Composition**
- Component too small in frame / big empty band (tarmac zoomed out, windows 250 px, jets small in sky panel). Fill the stage.
- Labels or text over geometry: callouts crossed by lines, jet over city names, tag on a wall edge, guard covering its label.
- Moving things passing under header text. Clamp with margins at every size.
- Empty states that look broken: carousel paused with nothing centred, card with a gap where copy should be.

**Rendering**
- Flat / illustrated / plastic look where photoreal was asked. Ask for curved shading, AO, specular, contact shadow.
- Engravings that look printed, slots that are flat black, shadows as blobs.
- Artifacts: banding, dither grain in stills, vertical smears, jaggies, tiling chevrons, starburst brushing, graph-paper grids.
- Volumetric attempts that look worse than a clean 2D version: prefer clean and believable.

**Interaction**
- Main gesture works with mouse, touch and keyboard; hover hit areas big enough (horizon instrument missed by 9 px).
- Springs settle; nothing stuck open after click (guard), state resets.
- Real browser timing vs headless: confirm long animations with demorec frames.

**Usability**
- CONFIG drives all copy; events fire; reduced motion checked (force it in a scratch copy).
- Perf notes: GPU-heavy raymarch, big textures (throttle 70–90 MB) — mention to the user, offer to lighten.

