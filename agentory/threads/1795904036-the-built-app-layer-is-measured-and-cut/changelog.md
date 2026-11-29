# Changelog: the built-app layer is measured and cut

Issue #376. The test files that start the built app ran one at a time, each building the app first, and took about three minutes of every whole verification on the owner's Mac.

- **The built-app test files run three at a time, after the other three layers, and the run builds `dist/` once, before the first of them.** On 2026-11-29 on the owner's Mac, `OWLERY_BACKGROUND=1 pnpm run test:app` took 189.1 s and 186.4 s before the work and 56.2 s and 56.4 s after it, with every case passing in each run.
- **`node build.mjs <folder>` builds into that folder**, and with no folder it builds `dist/` as before. The role bundle's case that rebuilds the app builds into a folder of its own, so it no longer rewrites the `dist/` that other running apps read.
- **`terminal-basics.test.ts`, the longest built-app file, waits once for each claim that something does not happen.** It took 71.8 s and 69.7 s in the two runs before the work and 52.6 s and 52.7 s in the two after it.
- **A failed case of `terminal-basics.test.ts` no longer fails every case after it.** Its `afterEach` puts the first work item's view back, so a later case starts from the view it expects. One failure planted early in the file had failed 23 cases and made the file take 229.5 s.
- A person's `pnpm run test:app` starts three apps at once in the background, about three times the memory of one at their start. Nothing the app shows changes. `apps/desktop/measurements/suite-times.md` *The built-app layer of issue #376* holds the runs, each file's time and where it goes, and the trials of three files at once.
