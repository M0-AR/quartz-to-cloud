# Contributing

Thank you for helping. The most valuable contributions are corrections from people who know the industry:
a wrong supplier, an outdated figure, a step described in the wrong order, or a missing source.

## Ways to help

- **Report a problem or a wrong fact** with the [problem form](https://github.com/M0-AR/quartz-to-cloud/issues/new?template=bug.yml).
  Please add a source for any figure.
- **Fix a fact**: all content and figures are in `js/data.js`; each figure points to an entry in `SOURCES`.
- **Improve the Arabic**: translations are in `js/ar.js`. Add lines with `node tools/ar-merge.mjs pairs.tsv`
  (each line: `English<TAB>Arabic`). In Arabic mode, `I18N.miss` in the browser console lists anything untranslated.

## Before you open a pull request

```sh
npm install                       # dev tools only; the site itself has no build step
npm run check                     # syntax check of every script
npm run serve:sub &               # the site under /quartz-to-cloud/, like GitHub Pages
npm test                          # opens every feature in a real browser, in English and Arabic
```

Keep changes small and say what you checked. Match the existing style: plain JavaScript, no framework, no build step.

## Licence of contributions

By submitting a contribution you agree that:

1. it is your own work, or you have the right to submit it;
2. it is licensed to everyone under the project licences (AGPL-3.0 for code, CC BY 4.0 for written content); and
3. you grant M0-AR a perpetual, worldwide, royalty-free, irrevocable licence to use, change and relicense your
   contribution, including under commercial terms, so that the project can stay dual licensed
   (see [COMMERCIAL.md](COMMERCIAL.md)).

You keep the copyright in your contribution.

## Conduct

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
