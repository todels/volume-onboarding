# Volume.fun — Onboarding 1 (immersive 3D)

The first onboarding screen for Volume.fun: the copy and the two buttons sit in the middle of a deep
3D field of Volume UI pieces (trading cards, campaign card, leaderboard, points, tier badges) and PFPs.
The camera pushes in on load, looks around softly with the pointer and drifts on its own when idle.
Start flies the camera through the scene.

Plain HTML, CSS and JavaScript — no build step, no dependencies. Every piece in the scene is real DOM
placed with CSS 3D transforms, so it stays crisp and is easy to restyle.

**Live:** https://todels.github.io/volume-onboarding/

## Files

| File | What's in it |
| --- | --- |
| `index.html` | Page markup: the scene container, the copy, the buttons |
| `styles.css` | All styling: scene, buttons (incl. the moving Start gradient), the UI cards |
| `main.js` | The scene: card templates, where every piece sits (`FIELD`), the camera and intro |
| `assets/` | PFPs, tier badges, campaign logos, trading-card and button artwork (from the Figma file) |

## URL options

| Option | Effect |
| --- | --- |
| `?tune` | Shows the prototype controls: randomizer, zoom and fade-in bars, replay, grey / white background, and the "1 layer" version |
| `?tune&layout=wall` | Opens the "1 layer" version: one curved wall, smaller pieces packed close around the copy |
| `?bg=grey` | The grey background from Figma instead of white |
| `?scene` | Only the background: the 3D scene without the copy or buttons |
| `?level=12` | Use randomized layout 12 instead of the hand-placed one (`0`) |
| `?zoom=1.5` | How close the camera lands after the intro (1–2, default 1.35) |
| `?fade=2` | How long each piece takes to fade in, in seconds (default 1.4) |

Options combine, e.g. `?tune&bg=white&level=12`.

## Run it locally

Any static server works, for example:

```bash
python3 -m http.server 4321
```

then open http://localhost:4321.

## Hooking up the next step

Start dispatches a `volume:onboarding-start` event on the page once the camera dive begins:

```js
document.addEventListener("volume:onboarding-start", () => { /* go to step 2 */ });
```
