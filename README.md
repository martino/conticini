# Conticini

A mental-math game for kids around 8 years old. Horses parachute down from the sky, each carrying a math problem: type the answer to save them before they land in the mud.

**[Play it here](https://martino.github.io/conticini/)** (the game is in Italian)

![Three horses parachuting down with math problems, next to the number pad](docs/screenshot.png)

## How it works

Levels are named after horse gaits.

| Level | Problems | Ends after |
| --- | --- | --- |
| Passo (walk) | Sums and subtractions up to 20 | 20 horses |
| Trotto (trot) | Times tables, 1 to 10 | 20 horses |
| Galoppo (canter) | Sums and subtractions up to 100 | 20 horses |
| Gran galoppo (gallop) | Sums, subtractions and times tables mixed | Never |

- Finishing a level unlocks the next one. The pace picks up every 5 horses saved.
- A wrong answer only resets the streak. A horse in the mud costs one of three hearts, shows the correct result, and its problem comes back later.
- Missed problems also show up more often in later games, and fade out as they are answered correctly.
- Horses saved across all games build a ranch: 24 goals unlock special horses and things like a fence, a barn and a windmill.
- The ranch has two screens to swipe between: the ranch itself, where the horses wander around, and the list of goals.
- Tap something in the ranch and a horse goes and uses it: it drinks, jumps the hurdles, swims in the pond, pulls the carriage or runs along the rainbow.
- Every game is recorded, along with the problems missed most often, so you can see what needs practice.

Scores stay in the browser, on the device. There are no accounts, no tracking and no server.

![The finished ranch, with a barn, a windmill, a pond and twelve horses](docs/ranch.png)

## Install on a tablet

Conticini is a PWA and works offline once installed.

1. Open the link above. On an iPad, use Safari.
2. Choose **Share → Add to Home Screen** (on Android, **Install app** in the browser menu).
3. Open it once from the icon while online.

On an iPad, always play from the icon: Safari and the installed app keep separate scores, and removing the icon deletes the app's scores.

## Adjust the difficulty

Everything tunable is in [`js/config.js`](js/config.js): fall speed, acceleration, horses on screen, hearts, number ranges, how often missed problems return, points and ranch goals. The comments are in Italian.

The setting that matters most is `secondiCaduta`, the seconds a horse takes to land at the start of a level. Higher is easier.

Installed copies download changes the next time they open online, and use them from the launch after that.

## Development

Plain HTML, CSS and JavaScript, with no runtime dependencies and no build step. Open `index.html` to play. Offline support needs HTTPS or `localhost`.

Node is only needed for the tests. The version is pinned in `.tool-versions` for [asdf](https://asdf-vm.com):

```sh
asdf install
npm install
npx playwright-core install chromium-headless-shell
git config core.hooksPath .githooks   # runs npm test before every push

npm test                # game rules, a few seconds
npm run test:browser    # plays the real game in headless Chromium, about a minute
```

Every push to `main` runs both test suites on GitHub Actions and, if they pass, publishes the game to GitHub Pages. `scripts/online.sh` waits for that and checks that the site serves the new files.

| File | Contents |
| --- | --- |
| `js/config.js` | Difficulty settings |
| `js/motore.js` | Game rules, independent of the interface |
| `js/archivio.js` | Scores and progress |
| `js/app.js` | Screens, input and animations |
| `js/cavalli.js` | SVG horses, parachutes and icons |
| `js/ranch.js` | Ranch scene: drawings and positions |
| `js/vita.js` | Ranch life: how horses wander and what they do with each object |
| `js/suoni.js` | Synthesized sound effects |
| `sw.js` | Offline copy; new files must be added to its list |

The code uses Italian names. [`GLOSSARY.md`](GLOSSARY.md) defines the main terms.
