# Ideation — finding the weird-but-right idea

## The move
**UI pattern needed → theme object whose mechanic matches it → gesture.** Start from the pattern list (navbar, hero, tabs, accordion, cards, carousel, pricing, input, submit, upload, toast, modal, delete+undo, pagination, stepper, slider, testimonials, loader, empty state), never from a pretty object. In the table, the pattern comes first and the object second. If the idea only works as a 3D object and not as that pattern on a real page, drop it.

Older order, still useful for brainstorming objects: **Theme → objects → mechanics → UI job.**

1. **Objects of the theme.** List 25+ physical things around the theme: tools, packaging, signage, instruments, paper goods, furniture, rituals, machines, materials. Aviation gave luggage tags, throttle, seat map, window shade, baggage belt, airmail, safety card, cockpit switches, attitude indicator, runway lights, contrails.
2. **Their real mechanic.** What does the object physically do? It swings, flips, tears, pours, rolls, clicks into detents, unfolds, fogs, burns, rotates, stacks, slides out, rings, stamps, prints.
3. **Match the mechanic to a UI job.** The mechanic must *mean* the job:
   - choose one of N → punch / pick / pull a tag
   - confirm / commit → push a lever past a detent, stamp, seal, tear off
   - progress → altitude, sand, liquid level, distance flown, fuse burning
   - browse → belt, rolodex, crate, tarmac stands, window bank
   - reveal → shade, envelope, fold-out, fog wipe, scratch
   - navigate → switches, dial, elevator buttons, signage
   - toggle → candle, porthole, light switch, ignition
4. **Reject the déjà-vu.** If it is a known pattern with a texture on it (glass card, gradient blob, progress fill bar, split-flap counter, typewriter text, tilt card), drop it. A fill-bar idea is exactly the kind of "seen it before" to avoid.
5. **Usability test.** Can a real landing page use it tomorrow with its own content? There must be a CONFIG, an event and accessible semantics. If it only works as an art piece, rethink the UI job.

## Rendering choice per idea
- **True 3D** when the object has depth you turn or move through (throttle, instruments, clouds, cabins).
- **2.5D canvas/CSS** for paper, leather, labels, cards, wall-mounted things: photographic material maps, real shadows, springs.
- **Non-3D physical** for liquid, smoke, ink, fabric, light, frost, sand: simulation or shader, interaction moves matter.

## Presenting ideas (table, in the user's language)
| # | Usage | Idea | Object → mechanic → gesture |
Group by usage. Add favourites with a one-line why. Offer concept images (cost per image) next.

## Seeds that worked (don't reuse, learn the shape)
- Luggage tags → pricing (swing on hover, punch to select, brass toggle stamps savings)
- Throttle quadrant → "push to book" slide-to-confirm (detents, lock at TO)
- Baggage claim belt → testimonials (bags carry quote tags, dwell in spotlight)
- Cabin window shades → destination cards (pull shade, live view outside)
- Seat map → seat picker (seats swivel when chosen)
- Flight path on chart → booking stepper (jet flies, contrail = progress)
- Skywriting → hero headline written in smoke
- Card catalog drawer → tabs; apothecary drawers → accordion; hourglass → progress
- Rain on glass / frost → weather cards with wipe interaction
- Fuse → button that burns; candle → theme toggle (candle and frozen-at-rest button felt weak: avoid)
