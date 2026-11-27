# Creative Components — a Claude skill

A skill for [Claude Code](https://claude.com/claude-code) that turns real-world objects into web components people can actually use. A rolodex becomes a testimonials carousel. A filing cabinet becomes a FAQ. Luggage tags become a pricing table.

Everything in the preview below was made with it.

![Components made with this skill](media/preview.jpg)

## The method

Every idea follows three steps:

| Step | Question | Example |
|---|---|---|
| **1. Object** | Pick a real thing you can touch. | A rolodex |
| **2. Move** | How does your hand move with it? Pull, turn, push, tap? | You turn the knob and the cards flip |
| **3. Interface** | Which part of a website needs that same move? | Flipping through reviews → a testimonials carousel |

If the move feels natural, people understand it right away. No instructions needed.

## What Claude does with it

1. **Ideas.** A table of 6–13 ideas, each as *object → move → part of the website*, with its favourites marked. Anything you have seen before is dropped.
2. **Pictures first.** A concept image of each idea, before any code, so you can choose what is worth building. (Uses any image tool you have connected. It always tells you the price first.)
3. **Build.** One self-contained HTML file per component, built by several helpers at the same time. Real materials and light, real interaction (mouse, touch and keyboard), all the copy in a `CONFIG` object.
4. **Check.** Claude opens every component in a browser, clicks, drags and takes screenshots, and sends a list of problems back to the helper who made it.
5. **Polish.** Rounds of fixes until it feels like an object you could touch.
6. **Deliver.** A board of the finished components, and an optional demo video.

## Install

```bash
git clone https://github.com/madebysourasith-sudo/creative-components-skill.git
cp -r creative-components-skill/creative-components ~/.claude/skills/
```

Restart Claude Code. The skill loads when you ask for creative components, or you can name it.

**Needs:** Node 22+ (for the screenshot and video scripts), Google Chrome (or set `CHROME_BIN`), Python 3 with Pillow (for the boards), and ffmpeg (for demo videos).

## Try it

Open Claude Code in your project and type:

```
Use the creative-components skill.
Give me ideas for a pricing section, inspired by vintage office objects.
```

Or start from a theme:

```
Make me 3 original components for a coffee shop landing page:
a hero, a menu carousel and a newsletter form.
```

Claude answers with the idea table first. Pick the ones you like, look at the concept images, then let it build.

## What's inside

```
creative-components/
├── SKILL.md                    the method, step by step
├── references/
│   ├── ideation.md             how to find the weird-but-right idea
│   ├── brief.md                the house style every component follows
│   ├── review-checklist.md     what Claude checks on every component
│   └── inventory.md            ideas already made (so it never repeats them)
└── scripts/
    ├── ctest.mjs               open a component, click/drag/type, take screenshots
    ├── demorec.mjs             frame-perfect demo video of a live component
    ├── board.py                contact board of screenshots or concepts
    └── cdp.mjs                 tiny Chrome driver (no npm install)
```

Add your own components to `references/inventory.md` after each set, so the next ideas stay new.

## Free components made with it

- [Rolodex testimonials](https://github.com/madebysourasith-sudo/rolodex-testimonials) · [live](https://madebysourasith-sudo.github.io/rolodex-testimonials/)
- [Rain glass weather card](https://github.com/madebysourasith-sudo/rain-glass)

## License

MIT. Use it, change it, share it. If you make something with it, tag me. I really want to see it.

Made by [@madebysourasith](https://neuform.ai/@madebysourasith).
