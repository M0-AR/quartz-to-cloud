# Features

Every feature of Quartz to Cloud, one row each. All 121 run on the live site; none needs a server.
Status comes from the browser walkthrough (`npm test`), which opens every row in English and Arabic.
Generated from [features.json](features.json) by `node tools/features-md.mjs`; do not edit by hand.

| Area | Features |
|---|---|
| [Showcase](#showcase) | 7 |
| [Everywhere](#everywhere) | 7 |
| [Inside a GPU](#inside-a-gpu) | 13 |
| [Zoom](#zoom) | 11 |
| [How it’s made](#how-its-made) | 16 |
| [Factory tour](#factory-tour) | 12 |
| [Who makes a GPU?](#who-makes-a-gpu) | 3 |
| [Library](#library) | 15 |
| [Details](#details) | 6 |
| [Reading pages](#reading-pages) | 31 |

## Showcase

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 1 | Showcase page: hero, key numbers, live demo, game, quiz, all pages | `preview.html` | Open the site address | [open](https://m0-ar.github.io/quartz-to-cloud/preview.html) | PASS (en + ar) |
| 2 | 3D hero: quartz becomes a wafer, a chip and a data center | `assets/hero.js` | Top of the showcase; pause button bottom right | [open](https://m0-ar.github.io/quartz-to-cloud/preview.html#top) | PASS (en + ar) |
| 3 | Live demo tabs (real app in a frame, one tab per room) | `assets/preview.js` | Showcase → Live demo → pick a tab → Launch interactive demo | [open](https://m0-ar.github.io/quartz-to-cloud/preview.html#live) | PASS (en + ar) |
| 4 | Learning game: build a chip in 6 missions, a brain network grows and speaks | `assets/game.js` | Showcase → Game → Start | [open](https://m0-ar.github.io/quartz-to-cloud/preview.html#game) | PASS (en + ar) |
| 5 | Quiz from zero to pro: 4 levels × 8 questions | `assets/quiz.js` | Showcase → Quiz → Start level 1 | [open](https://m0-ar.github.io/quartz-to-cloud/preview.html#quiz) | PASS (en + ar) |
| 6 | Browse all pages (this list) | `assets/preview.js` | Showcase → All pages | [open](https://m0-ar.github.io/quartz-to-cloud/preview.html#pages) | PASS (en + ar) |
| 7 | Arabic showcase (right-to-left) | `assets/preview.js` | Showcase → عربي button (top right) | [open](https://m0-ar.github.io/quartz-to-cloud/preview.html?lang=ar) | PASS (en + ar) |

## Everywhere

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 8 | Room menu: Inside a GPU, How it’s made, Library | `js/app.js` | Header menu | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu) | PASS (en + ar) |
| 9 | Search companies and glossary terms (or press /) | `js/app.js` | Header → magnifier, or press / | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu) | PASS (en + ar) |
| 10 | About and sources drawer | `js/app.js` | Header → (i) | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu) | PASS (en + ar) |
| 11 | English / Arabic switch (remembered) | `js/i18n.js` | Header → عربي / EN | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?lang=ar#gpu) | PASS (en + ar) |
| 12 | Deep link to any details page (?open=…) | `js/app.js` | Add ?open=co:<company> to an app address | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?open=co:asml#library) | PASS (en + ar) |
| 13 | Back to the showcase | `js/app.js` | Header → presentation icon | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu) | PASS (en + ar) |
| 14 | “Back to …” pill after a cross-room link | `js/app.js` | Follow a link to another room; the pill returns you | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library) | PASS (en + ar) |

## Inside a GPU

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 15 | Isometric GPU module, assembles itself | `js/gpu.js` | Header → Inside a GPU | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu) | PASS (en + ar) |
| 16 | Take it apart (exploded view) | `js/gpu.js` | Inside a GPU → Take it apart | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/compute) | PASS (en + ar) |
| 17 | Part: Compute die | `js/gpu.js` | Take it apart → click the compute die | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/compute) | PASS (en + ar) |
| 18 | Part: HBM memory | `js/gpu.js` | Take it apart → click the hbm memory | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/hbm) | PASS (en + ar) |
| 19 | Part: Interposer | `js/gpu.js` | Take it apart → click the interposer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/interposer) | PASS (en + ar) |
| 20 | Part: Substrate | `js/gpu.js` | Take it apart → click the substrate | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/substrate) | PASS (en + ar) |
| 21 | Part: Board | `js/gpu.js` | Take it apart → click the board | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/board) | PASS (en + ar) |
| 22 | Close-up: Die floorplan | `js/gpu.js` | Part → Look closer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/compute/inside) | PASS (en + ar) |
| 23 | Close-up: One SM with 5 parts | `js/gpu.js` | Part → Look closer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/compute/sm) | PASS (en + ar) |
| 24 | Close-up: HBM stack, Unstack | `js/gpu.js` | Part → Look closer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/hbm/stack) | PASS (en + ar) |
| 25 | Close-up: Interposer read path | `js/gpu.js` | Part → Look closer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/interposer/wiring) | PASS (en + ar) |
| 26 | Close-up: Substrate layers | `js/gpu.js` | Part → Look closer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/substrate/layers) | PASS (en + ar) |
| 27 | Close-up: Board power | `js/gpu.js` | Part → Look closer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#gpu/board/power) | PASS (en + ar) |

## Zoom

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 28 | Zoom from module to silicon atoms (9 levels, scroll/pinch/keys) | `js/zoom.js` | Inside a GPU → Zoom into the chip | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom) | PASS (en + ar) |
| 29 | Level: GPU module | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/module) | PASS (en + ar) |
| 30 | Level: The die | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/die) | PASS (en + ar) |
| 31 | Level: One SM | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/sm) | PASS (en + ar) |
| 32 | Level: Inside a tensor core | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/block) | PASS (en + ar) |
| 33 | Level: Logic cells | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/cells) | PASS (en + ar) |
| 34 | Level: Wires above | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/wires) | PASS (en + ar) |
| 35 | Level: A row of transistors | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/gates) | PASS (en + ar) |
| 36 | Level: One transistor (FinFET / nanosheet) | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/fet) | PASS (en + ar) |
| 37 | Level: Silicon atoms | `js/zoom.js` | Zoom → level buttons | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/atoms) | PASS (en + ar) |
| 38 | Follow mode: the zoom plays by itself | `js/zoom.js` | Zoom → Follow | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#zoom/follow) | PASS (en + ar) |

## How it’s made

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 39 | Journey step 1 of 6 (world map + flow graph) | `js/made.js` | How it’s made → Journey → step 1 | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/1) | PASS (en + ar) |
| 40 | Journey step 2 of 6 (world map + flow graph) | `js/made.js` | How it’s made → Journey → step 2 | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/2) | PASS (en + ar) |
| 41 | Journey step 3 of 6 (world map + flow graph) | `js/made.js` | How it’s made → Journey → step 3 | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/3) | PASS (en + ar) |
| 42 | Journey step 4 of 6 (world map + flow graph) | `js/made.js` | How it’s made → Journey → step 4 | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/4) | PASS (en + ar) |
| 43 | Journey step 5 of 6 (world map + flow graph) | `js/made.js` | How it’s made → Journey → step 5 | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/5) | PASS (en + ar) |
| 44 | Journey step 6 of 6 (world map + flow graph) | `js/made.js` | How it’s made → Journey → step 6 | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/6) | PASS (en + ar) |
| 45 | Journey place card (what happens, what it hands on, how we know) | `js/made.js` | Journey → click a place | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/journey/3/logic) | PASS (en + ar) |
| 46 | Countries: 37 companies in 8 countries, role filter, Play route | `js/made.js` | How it’s made → Countries → pick a country | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/countries/TW) | PASS (en + ar) |
| 47 | Mineral origins map (10 materials, USGS 2025 shares) | `js/made.js` | How it’s made → Mineral origins | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/minerals) | PASS (en + ar) |
| 48 | Mineral detail: copper producers | `js/made.js` | Mineral origins → pick a material | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/minerals/m/cu) | PASS (en + ar) |
| 49 | Trace silicon from quartz to wafer | `js/made.js` | Mineral origins → Trace silicon | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/minerals/trace/1) | PASS (en + ar) |
| 50 | Supply chain graph (13 stages) | `js/made.js` | How it’s made → Supply chain → pick a stage | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/supply/logic) | PASS (en + ar) |
| 51 | Supply chain filtered by raw material | `js/made.js` | Supply chain → raw-material filter | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/supply/m/co) | PASS (en + ar) |
| 52 | What if? Pause a company (ASML) | `js/made.js` | How it’s made → What if? → Company | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/risk/asml/lasts) | PASS (en + ar) |
| 53 | What if? Pause a country (Taiwan), first weeks | `js/made.js` | What if? → Country → phase | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/risk/TW/first) | PASS (en + ar) |
| 54 | What if? Stage card (normal phase) | `js/made.js` | What if? → click a stage card | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#made/risk/hynix/normal/fab) | PASS (en + ar) |

## Factory tour

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 55 | Scene: Design studio | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/design) | PASS (en + ar) |
| 56 | Scene: Transfer globe | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/transfer) | PASS (en + ar) |
| 57 | Scene: Foundry | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/foundry) | PASS (en + ar) |
| 58 | Scene: Fab floor | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/fab) | PASS (en + ar) |
| 59 | Scene: Wafer test: run, yield, pick a die | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/test) | PASS (en + ar) |
| 60 | Scene: Assembly: join the package | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/assembly) | PASS (en + ar) |
| 61 | Scene: Server | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/server) | PASS (en + ar) |
| 62 | Scene: Data center | `js/trip.js` | How it’s made → Factory tour → step rail | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/datacenter) | PASS (en + ar) |
| 63 | Fab floor: Coat & develop | `js/trip.js` | Fab floor → tool hotspots | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/fab/coat) | PASS (en + ar) |
| 64 | Fab floor: Expose | `js/trip.js` | Fab floor → tool hotspots | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/fab/expose) | PASS (en + ar) |
| 65 | Fab floor: Etch patterns | `js/trip.js` | Fab floor → tool hotspots | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/fab/etch) | PASS (en + ar) |
| 66 | Fab floor: Inspect & measure | `js/trip.js` | Fab floor → tool hotspots | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#trip/fab/inspect) | PASS (en + ar) |

## Who makes a GPU?

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 67 | Six stages with their companies, spotlight carousel | `js/overview.js` | Library → Who makes a GPU? | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#overview) | PASS (en + ar) |
| 68 | Timeline: chip lifecycle | `js/overview.js` | Overview → Timeline | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#overview/timeline/life/1) | PASS (en + ar) |
| 69 | Timeline: industry history | `js/overview.js` | Overview → Timeline → History | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#overview/timeline/history/1) | PASS (en + ar) |

## Library

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 70 | Library: search and browse everything | `js/library.js` | Header → Library | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library) | PASS (en + ar) |
| 71 | Shelf: Companies | `js/library.js` | Library → Companies | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/companies) | PASS (en + ar) |
| 72 | Shelf: Components | `js/library.js` | Library → Components | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/components) | PASS (en + ar) |
| 73 | Shelf: Materials | `js/library.js` | Library → Materials | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/materials) | PASS (en + ar) |
| 74 | Shelf: Equipment | `js/library.js` | Library → Equipment | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/equipment) | PASS (en + ar) |
| 75 | Shelf: Glossary | `js/library.js` | Library → Glossary | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/glossary) | PASS (en + ar) |
| 76 | Shelf: History | `js/library.js` | Library → History | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/history) | PASS (en + ar) |
| 77 | Activity: Run a prompt (prompt lab) | `js/library.js` | Library → Run a prompt (prompt lab) | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/prompt) | PASS (en + ar) |
| 78 | Activity: Pick the next token | `js/library.js` | Library → Pick the next token | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/token) | PASS (en + ar) |
| 79 | Activity: Chip lifecycle | `js/library.js` | Library → Chip lifecycle | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/life) | PASS (en + ar) |
| 80 | Activity: Industry history | `js/library.js` | Library → Industry history | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/history) | PASS (en + ar) |
| 81 | Activity: NVIDIA’s suppliers | `js/library.js` | Library → NVIDIA’s suppliers | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/nvsup) | PASS (en + ar) |
| 82 | Activity: Why is TSMC so hard to replace? | `js/library.js` | Library → Why is TSMC so hard to replace? | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/tsmc) | PASS (en + ar) |
| 83 | Activity: Quiz yourself | `js/library.js` | Library → Quiz yourself | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/quiz) | PASS (en + ar) |
| 84 | Activity: Sources & notes | `js/library.js` | Library → Sources & notes | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#library/act/about) | PASS (en + ar) |

## Details

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 85 | Company page (TSMC) | `js/app.js` | Click any item in the Library | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?open=co:tsmc#library) | PASS (en + ar) |
| 86 | Component page (HBM) | `js/app.js` | Click any item in the Library | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?open=comp:hbm#library) | PASS (en + ar) |
| 87 | Material page (silicon) | `js/app.js` | Click any item in the Library | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?open=mat:si#library) | PASS (en + ar) |
| 88 | Equipment page (EUV scanner) | `js/app.js` | Click any item in the Library | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?open=eq:expose#library) | PASS (en + ar) |
| 89 | Glossary term (Wafer) | `js/app.js` | Click any item in the Library | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?open=term:Wafer#library) | PASS (en + ar) |
| 90 | History entry (2006) | `js/app.js` | Click any item in the Library | [open](https://m0-ar.github.io/quartz-to-cloud/app.html?open=hist:2006#library) | PASS (en + ar) |

## Reading pages

| # | Feature | Where in the code | How to reach it | Live link | Status |
|---|---|---|---|---|---|
| 91 | Inside HBM: stacking animation, makers, “will it fit?” calculator | `js/pages.js` | Inside a GPU → Inside HBM | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#hbm) | PASS (en + ar) |
| 92 | Inside HBM: DRAM dies | `js/pages.js` | Inside HBM → layer selector | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#hbm/dram) | PASS (en + ar) |
| 93 | Inside HBM: Vertical links | `js/pages.js` | Inside HBM → layer selector | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#hbm/tsv) | PASS (en + ar) |
| 94 | Inside HBM: Base die | `js/pages.js` | Inside HBM → layer selector | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#hbm/base) | PASS (en + ar) |
| 95 | Inside HBM: Interposer | `js/pages.js` | Inside HBM → layer selector | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#hbm/inter) | PASS (en + ar) |
| 96 | Stage page: Raw materials | `js/pages.js` | Library → Six stages → previous / next | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#stage/raw) | PASS (en + ar) |
| 97 | Stage page: Design | `js/pages.js` | Library → Six stages → previous / next | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#stage/design) | PASS (en + ar) |
| 98 | Stage page: Tools | `js/pages.js` | Library → Six stages → previous / next | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#stage/tools) | PASS (en + ar) |
| 99 | Stage page: Fabrication | `js/pages.js` | Library → Six stages → previous / next | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#stage/fab) | PASS (en + ar) |
| 100 | Stage page: Packaging | `js/pages.js` | Library → Six stages → previous / next | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#stage/pack) | PASS (en + ar) |
| 101 | Stage page: Servers | `js/pages.js` | Library → Six stages → previous / next | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#stage/servers) | PASS (en + ar) |
| 102 | Materials and their uses | `js/pages.js` | Library → Materials and their uses | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#uses) | PASS (en + ar) |
| 103 | Material uses: Compute die | `js/pages.js` | Uses → part filter | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#uses/compute) | PASS (en + ar) |
| 104 | Material uses: HBM | `js/pages.js` | Uses → part filter | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#uses/hbm) | PASS (en + ar) |
| 105 | Material uses: Packaging | `js/pages.js` | Uses → part filter | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#uses/pack) | PASS (en + ar) |
| 106 | Material uses: Board | `js/pages.js` | Uses → part filter | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#uses/board) | PASS (en + ar) |
| 107 | Material uses: Cooling | `js/pages.js` | Uses → part filter | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#uses/cool) | PASS (en + ar) |
| 108 | Material uses: Fab process | `js/pages.js` | Uses → part filter | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#uses/fab) | PASS (en + ar) |
| 109 | Explore the fab: EUV scanner, ten tools, wafer loop | `js/pages.js` | Library → Explore the fab | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#fab) | PASS (en + ar) |
| 110 | GPU vs. TPU: lanes vs systolic grid, 4 accelerators | `js/pages.js` | Library → GPU vs. TPU | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#tpu) | PASS (en + ar) |
| 111 | GPU vs. TPU: Silicon | `js/pages.js` | GPU vs. TPU → what both need | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#tpu/silicon) | PASS (en + ar) |
| 112 | GPU vs. TPU: HBM | `js/pages.js` | GPU vs. TPU → what both need | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#tpu/hbm) | PASS (en + ar) |
| 113 | GPU vs. TPU: Package | `js/pages.js` | GPU vs. TPU → what both need | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#tpu/package) | PASS (en + ar) |
| 114 | GPU vs. TPU: Cooling | `js/pages.js` | GPU vs. TPU → what both need | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#tpu/cooling) | PASS (en + ar) |
| 115 | Module and cooling: six layers | `js/pages.js` | Inside a GPU → Module and cooling | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#layers) | PASS (en + ar) |
| 116 | Module and cooling: Cold plate | `js/pages.js` | Module and cooling → layer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#layers/cool) | PASS (en + ar) |
| 117 | Module and cooling: Compute die | `js/pages.js` | Module and cooling → layer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#layers/compute) | PASS (en + ar) |
| 118 | Module and cooling: HBM stacks | `js/pages.js` | Module and cooling → layer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#layers/hbm) | PASS (en + ar) |
| 119 | Module and cooling: Interposer | `js/pages.js` | Module and cooling → layer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#layers/interposer) | PASS (en + ar) |
| 120 | Module and cooling: Substrate | `js/pages.js` | Module and cooling → layer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#layers/substrate) | PASS (en + ar) |
| 121 | Module and cooling: Module board | `js/pages.js` | Module and cooling → layer | [open](https://m0-ar.github.io/quartz-to-cloud/app.html#layers/board) | PASS (en + ar) |
