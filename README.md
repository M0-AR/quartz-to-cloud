<div align="center">

# Quartz to Cloud

**See what is inside an AI chip and how it is made, from a quartz mine to a data center, in your browser.**

[![Live site](https://img.shields.io/badge/live-m0--ar.github.io%2Fquartz--to--cloud-2563eb)](https://m0-ar.github.io/quartz-to-cloud/)
[![Code licence: AGPL-3.0](https://img.shields.io/badge/code-AGPL--3.0-blue)](LICENSE)
[![Content licence: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-lightgrey)](LICENSE-CONTENT.md)
[![Languages: English and Arabic](https://img.shields.io/badge/languages-English%20%7C%20%D8%B9%D8%B1%D8%A8%D9%8A-0f766e)](https://m0-ar.github.io/quartz-to-cloud/app.html?lang=ar)
[![Features checked: 121](https://img.shields.io/badge/features%20checked-121-16a34a)](docs/FEATURES.md)

[**Open the showcase**](https://m0-ar.github.io/quartz-to-cloud/) · [**Open the app**](https://m0-ar.github.io/quartz-to-cloud/app.html) · [Read 🌱 Beginner guide](#-beginner-guide--read-this-and-you-are-a-professional) · [All features](docs/FEATURES.md)

</div>

## In one minute

- **What it is.** An interactive explainer of the AI chip supply chain. You take a GPU apart, zoom from the whole module down to single silicon atoms, follow a chip around the world, walk through a factory, and see what happens if one company or country stops.
- **Who it is for.** Students, teachers, journalists, analysts, investors and anyone who hears "chips" in the news and wants to understand them in an afternoon.
- **Why it matters.** Almost every AI product depends on a few companies in a few countries. This project shows that chain with sources, so people can reason about it themselves.
- **How big it is.** 37 companies in 8 countries, 10 raw materials from 15 producing countries, 10 factory machines, a 13-stage supply chain, 33 glossary terms and 42 cited sources. 121 features, each checked in English and Arabic.
- **How it runs.** Plain HTML, CSS and JavaScript. No account, no server, no tracking. It works on a phone, with mouse, touch or keyboard.
- **How you can use it.** Free under AGPL-3.0 (code) and CC BY 4.0 (text and drawings). A paid licence is available for closed products. See [COMMERCIAL.md](COMMERCIAL.md).

<p align="center"><a href="https://m0-ar.github.io/quartz-to-cloud/"><img src="assets/demo.gif" width="800" alt="Short tour of the app: a GPU is taken apart, then one SM, the zoom into the chip, the journey on a world map, What if?, the fab floor, the library and Inside HBM"></a></p>

## Try it

| What | Live link |
|---|---|
| Showcase: 3D hero, live demo, game, quiz | https://m0-ar.github.io/quartz-to-cloud/ |
| The full app | https://m0-ar.github.io/quartz-to-cloud/app.html |
| Take a GPU apart | https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/compute |
| Zoom from module to atoms | https://m0-ar.github.io/quartz-to-cloud/app.html#zoom |
| A chip's journey around the world | https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/1 |
| What if ASML stops? | https://m0-ar.github.io/quartz-to-cloud/app.html#made/risk/asml/lasts |
| Factory tour | https://m0-ar.github.io/quartz-to-cloud/app.html#trip/fab/expose |
| Game: build a chip, grow a brain | https://m0-ar.github.io/quartz-to-cloud/preview.html#game |
| Quiz: from scratch to pro | https://m0-ar.github.io/quartz-to-cloud/preview.html#quiz |
| The app in Arabic | https://m0-ar.github.io/quartz-to-cloud/app.html?lang=ar |

**Run it on your computer in 3 steps:**

```sh
git clone https://github.com/M0-AR/quartz-to-cloud.git
cd quartz-to-cloud
python3 -m http.server 8111        # then open http://127.0.0.1:8111
```

Any static file server works. Nothing needs to be installed or built.

## Screenshots

| | | |
|---|---|---|
| <img src="assets/screenshots/gpu-apart.jpg" alt="GPU taken apart into board, substrate, interposer, memory and compute die"><br>**Take a GPU apart** | <img src="assets/screenshots/zoom.jpg" alt="Zoom view of the GPU die"><br>**Zoom to atoms** | <img src="assets/screenshots/journey.jpg" alt="World map with the chip's route"><br>**The journey** |
| <img src="assets/screenshots/risk.jpg" alt="What-if map with paused stages"><br>**What if?** | <img src="assets/screenshots/tour.jpg" alt="Factory tour: the lithography scanner"><br>**Factory tour** | <img src="assets/screenshots/minerals.jpg" alt="Map of mineral origins"><br>**Mineral origins** |
| <img src="assets/screenshots/hbm.jpg" alt="Inside HBM memory"><br>**Inside HBM** | <img src="assets/screenshots/library.jpg" alt="Searchable library"><br>**Library** | <img src="assets/screenshots/tpu.jpg" alt="GPU versus TPU"><br>**GPU vs. TPU** |
| <img src="assets/screenshots/game.jpg" alt="The game with the growing brain"><br>**Game** | <img src="assets/screenshots/quiz.jpg" alt="Quiz levels"><br>**Quiz** | <img src="assets/screenshots/journey-ar.jpg" alt="The journey page in Arabic, right to left"><br>**Arabic, right to left** |

More in [assets/screenshots/](assets/screenshots/).

## Features

The full list, with where each one lives in the code and a live link, is in [docs/FEATURES.md](docs/FEATURES.md). The main parts:

- **Inside a GPU.** An isometric GPU module that takes itself apart into board, substrate, interposer, memory (HBM) and compute die. Six close-ups: die floorplan, one streaming multiprocessor, memory stack, interposer wiring, substrate layers, board power.
- **Zoom.** One continuous zoom over 9 levels, from the GPU module to the die, one SM, logic cells, copper wires, transistors and silicon atoms. Tap a part to learn what it does; switch a transistor on and off.
- **How it's made.**
  - *Journey*: a playable route from design to server over 11 places, on a world map and a flow graph.
  - *Countries*: 37 companies in 8 countries, filtered by role.
  - *Mineral origins*: 10 materials and the 15 countries that produce them, plus "Trace silicon" from quartz to wafer.
  - *Supply chain*: the 13-stage chain, filtered by raw material.
  - *What if?*: pause a key company or country and watch which stages stop, slow down or keep running.
- **Factory tour.** 8 illustrated scenes: design studio, transfer, foundry, fab floor with 4 machines, wafer test, assembly, server, data center. Hotspots, zoom and pan, play, arrow keys.
- **Who makes a GPU?** Six stages with their companies, a company spotlight and a timeline of the product life and of history.
- **Library.** Search companies, components, materials, machines, glossary and history. Activities: prompt lab, "pick the next token", lifecycle, quiz and sources.
- **Reading pages.** Inside HBM with a "will it fit?" memory calculator, the six stages, material uses, the fab, GPU vs. TPU, module and cooling.
- **Showcase.** A 3D hero from quartz to data center, a live demo of the real app in 7 tabs, a game and a quiz.
- **Everywhere.** English and Arabic (right to left) with one click, deep links for every view, a back button that returns to where you were, search with the `/` key, and phone layouts.

## User stories

- As a **student**, I want to take a GPU apart and zoom into it, so that words like "die", "HBM" and "transistor" become pictures I remember.
- As a **teacher**, I want to send one link to a single view, so that my class lands exactly on the part I am explaining.
- As a **journalist**, I want to see which companies and countries each step depends on, with sources, so that my story about chip shortages is accurate.
- As an **investor or analyst**, I want to pause one supplier and see what stops, so that I understand where the real bottlenecks are.
- As a **manager new to AI**, I want a ten-minute tour in plain language, so that I can follow conversations about AI hardware.
- As an **Arabic speaker**, I want the whole product in Arabic, laid out right to left, so that I can learn in my own language.
- As a **learner who likes challenges**, I want a game and a graded quiz, so that I can check that I really understood.

## 🌱 Beginner guide — read this and you are a professional

No background needed. Read the parts in order; each one takes a minute.

1. **What a chip is.** A chip is a small flat piece of silicon with billions of tiny switches on it. Each switch is a *transistor*: it is either on or off. Millions of on/off decisions per second are all a computer really does.
2. **Why AI needs special chips.** AI models do the same simple multiplication billions of times. A *GPU* (graphics processing unit) has thousands of small cores that do this in parallel, so it is much faster at AI than a normal processor. A *TPU* is Google's chip built only for this job.
3. **What is inside a GPU package.** The *compute die* does the maths. Next to it sit stacks of fast memory called *HBM* (high-bandwidth memory). Both sit on an *interposer*, a thin silicon bridge full of wires, which sits on a *substrate*, which sits on the *board*. Try it: [take a GPU apart](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/compute).
4. **How small it gets.** A die is about 28 by 28 mm and holds about 80 billion transistors. Copper wires in the lowest layers are only 28 nanometres apart. Silicon atoms are 0.235 nm apart. Try it: [zoom to atoms](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom).
5. **Where silicon comes from.** It starts as quartz (sand and rock). Quartz is melted into very pure silicon, grown into one large crystal (an *ingot*), and sliced into thin round discs called *wafers*. Try it: [trace silicon](https://m0-ar.github.io/quartz-to-cloud/app.html#made/minerals/trace/1).
6. **How a chip is drawn onto the wafer.** In a *fab* (chip factory) the wafer is coated with a light-sensitive layer, exposed to a pattern of light, etched, and inspected. This loop repeats many times, building the chip layer by layer. The most advanced patterns need EUV light machines, which only one company, ASML, makes. Try it: [walk the fab floor](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/fab/coat).
7. **Design versus manufacturing.** Some companies design chips but own no factory (NVIDIA, for example). A *foundry* such as TSMC manufactures chips for them. This split is why one chip can touch many countries.
8. **Yield.** Not every die on a wafer works. Testing finds the good ones; the share that works is the *yield*. Better yield means cheaper chips. Try it: [test a wafer](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/test).
9. **Packaging.** Good dies are joined with memory on the interposer and substrate. Advanced packaging is now a bottleneck of its own, as important as making the die.
10. **From chip to cloud.** Packaged GPUs go into servers, servers into racks, racks into data centers. When you use an AI app, your request runs on chips like these somewhere in such a building.
11. **Why the supply chain is fragile.** A few steps depend on very few companies or countries: the light machines, the most advanced fabs, the best memory. If one stops, many others stop too. Try it: [what if ASML stops?](https://m0-ar.github.io/quartz-to-cloud/app.html#made/risk/asml/lasts)
12. **Check yourself.** Play the [game](https://m0-ar.github.io/quartz-to-cloud/preview.html#game), then pass all four levels of the [quiz](https://m0-ar.github.io/quartz-to-cloud/preview.html#quiz).

You will know more than most interview candidates.

## How it works

- **Two pages.** [preview.html](https://m0-ar.github.io/quartz-to-cloud/preview.html) is the showcase. [app.html](https://m0-ar.github.io/quartz-to-cloud/app.html) is the app. The root `index.html` sends app addresses (such as `#gpu`) to the app and everything else to the showcase, keeping the address and query.
- **One router.** Every view has its own address after `#`, for example `#made/journey/3` or `#trip/fab/etch`. Copying the address shares exactly that view. `?open=co:asml` also opens a detail panel.
- **Content in one file.** All text, figures and sources live in `js/data.js`. The drawings are made in code (SVG and canvas), not images, so they stay sharp at any size.
- **3D.** The showcase hero and the game use three.js, loaded from the repo itself. If WebGL is missing, a still image is shown. With "reduce motion" turned on, nothing moves until you press play. Animation pauses when it is off screen or the tab is hidden.
- **Arabic.** `js/i18n.js` translates every text as it is drawn, using the dictionary in `js/ar.js` (1,919 entries and 51 sentence patterns). In Arabic the page is laid out right to left. `?lang=ar` or `?lang=en` in any address picks the language.
- **Live demo.** The showcase loads the real app in a frame, only for the tab you open, so the page stays light.
- **Game.** Six missions, each adding one rule: pick the raw material, order the steps from quartz to wafer, run the fab loop, test and pick good dies, build the package, and route each part to the country that makes it. Wrong moves are blocked with an explanation. Each concept you learn becomes a neuron in a growing 3D brain, which says the concept out loud (your browser's built-in voice; you can turn it off). At the end, your first guesses are compared with the real answers.
- **Quiz.** Four levels of eight questions, from basic words to supply-chain facts. Score 6 of 8 to unlock the next level. Wrong answers go into a review deck. Progress is saved in your browser.

## Run, rebuild, test

```sh
npm start                  # dev server with no cache, http://127.0.0.1:8111
npm run serve:sub          # serves the site under /quartz-to-cloud/ on :8130, like the live site
```

Rebuild the generated files (only when you change the map or the icon list):

```sh
npm install
npm run build              # regenerates js/world.js and js/icons.js
npm run check              # syntax check of every script
```

Test everything (opens every feature in English and Arabic, the live demo, the game, the quiz, phone width, reduced motion):

```sh
npm install
npx playwright install chromium
npm run serve:sub &        # in another terminal
npm test                   # report and screenshots in tests/report/
npm test -- https://m0-ar.github.io/quartz-to-cloud/   # the same checks on the live site
```

`node tools/media.mjs` remakes the screenshots, posters, demo video and GIF from the running site.

## Controls

| Where | Mouse / touch | Keyboard |
|---|---|---|
| Everywhere | Click any part, link or chip | `Tab` to move, `Enter` to open, `/` to search, `Esc` to close a panel |
| Zoom | Scroll, pinch, or drag up and down to zoom; tap a part | `+` / `-` or `↑` / `↓` to zoom, `Page Up` / `Page Down` to jump a level |
| Factory tour | Tap hotspots, drag to pan | `←` / `→` for the previous or next scene |
| Live demo tabs | Click a tab, then "Launch interactive demo" | `←` / `→` to move between tabs, `Home` / `End`, `Enter` or `Space` to open |
| Game | Tap an option or a die | `1`–`9` to pick an option, `U` to undo |
| Quiz | Tap an answer | `1`–`3` to pick an answer |
| Showcase hero | Step buttons, pause button | `Tab` to the buttons, `Enter` |

## Folder layout

```
index.html            sends you to the showcase or the app, keeping the address
preview.html          showcase page
app.html              the app
assets/               showcase scripts (hero, game, quiz, 3D forms), styles, media
css/app.css           app styles
js/data.js            all content, figures and sources
js/app.js             router, detail panels, search, quiz, prompt lab
js/gpu.js             Inside a GPU
js/zoom.js            Zoom from module to atoms
js/made.js            How it's made: journey, countries, minerals, chain, What if?
js/trip.js, scenes.js Factory tour
js/overview.js        Who makes a GPU?
js/library.js         Library
js/pages.js           Reading pages: HBM, stages, uses, fab, TPU, layers
js/art.js             drawings made in code
js/i18n.js, ar.js     Arabic translation and right-to-left layout
js/world.js, icons.js generated map shapes and icons
vendor/               three.js and the Inter font, with their licences
docs/features.json    the feature list (feeds the showcase, the tests and FEATURES.md)
docs/FEATURES.md      every feature with a live link
tests/walkthrough.mjs browser test of every feature
tools/                small helper scripts (servers, map and icon builds, media, translation merge)
```

## Honest limits

- **Simplified on purpose.** Drawings show how parts relate, not exact layouts. Numbers are rounded and use public data (mostly 2023–2025); they change every year.
- **Not every company is listed.** 37 companies stand for the main roles; many more suppliers exist.
- **What if? is a teaching model,** not a forecast. It shows which stages depend on whom, not how long a real outage would last.
- **3D needs a reasonably modern browser.** On computers without a graphics card the 3D parts can be slow. Without WebGL a still image is shown.
- **Spoken concepts in the game** use your browser's built-in voices. Some systems have no Arabic voice; the caption is always shown.
- **Not affiliated** with any company named here. Names are used only to describe who does what. There are no logos.

## Roadmap

- More languages, using the same translation layer as Arabic.
- More chip families (CPUs, phone chips) next to the GPU.
- Teacher packs: printable worksheets that match the quiz levels.
- Yearly data refresh when new public figures come out.

Ideas are welcome in [issues](https://github.com/M0-AR/quartz-to-cloud/issues).

## Licence and commercial use

- **Code:** [GNU AGPL-3.0](LICENSE). You may use, change and share it. If you run a changed version for others, including over a network, you must share your source under the same licence.
- **Text, figures and drawings:** [CC BY 4.0](LICENSE-CONTENT.md). Reuse them anywhere, with credit.
- **Closed or commercial products:** a paid licence removes the AGPL duties. See [COMMERCIAL.md](COMMERCIAL.md) or open a [commercial enquiry](https://github.com/M0-AR/quartz-to-cloud/issues/new?template=commercial.yml).

## Contributing

Fixes, data corrections with a source, and translations are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Security issues: see [SECURITY.md](SECURITY.md).

## Citing

If you use this project in teaching or research, please cite it. GitHub shows a "Cite this repository" button built from [CITATION.cff](CITATION.cff).

```
M0-AR (2026). Quartz to Cloud: an interactive explainer of the AI chip supply chain (Version 1.0.0). https://github.com/M0-AR/quartz-to-cloud
```

## Credits and data sources

- **Facts and figures:** 42 cited sources, listed in the app under [Sources & notes](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/about) and in `SOURCES` in `js/data.js`. Main ones: USGS Mineral Commodity Summaries 2025, NVIDIA H100 documentation, JEDEC, and the companies' own sites.
- **Country shapes:** Natural Earth (public domain).
- **Icons:** Lucide (ISC licence).
- **Font:** Inter (SIL Open Font License 1.1).
- **3D:** three.js (MIT licence).

Details for each are in [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
