# Phase 1: 1797573830-files-view-saw-one-read-more-on-the-hosted-runner

## What this phase found

The frame held at the tree. G1 to G3 and G9 of `frame/design.md` *Grounding* were not re-measured; the file's first case read the strip at the lines the frame names, and `wc -l` and `node apps/desktop/scripts/tests-reading.mjs` gave what G9 states (read). No `chosen` row or handover needed a change, and no gap of the frame was filled.

Choice taken from the `left to the build` row of `frame/plan.md` *Alternatives considered* (which element of the window the setup's wait reads): the setup opens the shown work item's view by the file's own `openView`, then waits until the strip holds a tab labelled "Inspection sheet". The sidebar's line of a work item draws nothing from the commit, so the strip is the element the window draws from the lists that carry it (`apps/desktop/src/renderer/sidebar.ts`, read). The file alone reads it, so no other reader breaks on it; `frame/design.md` S1 holds whichever element is read.

The wait stands at the end of `beforeAll`, before the page's `send` is wrapped. The first case's `openView` then clicks a line already in front. The nine cases of the file pass with the view open from the setup (executed, below).

Departure: the frame's *Scope* item 1 has the setup wait "before the first case reads the window"; the build also leaves the view open on that work item at that point, which the frame does not state. Each case of the file opens its view by `openView` and none reads another view first, so no case reads the difference.

No `Fast checks` key stands in `agentory/config.json`, so no run of one followed the phase's suites; `pnpm run typecheck` in `apps/desktop` ran over the tree instead (executed, exit 0).

Mutation claim: the sentence that introduces the block names the break of the setup's wait, by the `path#unit` of `apps/desktop/test/files-view.test.ts#beforeAll`: the wait's test of each label for "Inspection sheet" replaced by true, so the wait returns at once. The first case of the file, "asks nothing until its tab is in front, ...", failed on its first read of the strip, that read finding three tabs where four are expected. `--bail 1` stands in the command, since vitest has no `-x`.

```
OWLERY_BACKGROUND=1 agentic mutate apps/desktop/test/files-view.test.ts --replace '(label) => label.textContent === "Inspection sheet")`' '(label) => true)`' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/files-view.test.ts --bail 1" --timeout 1800 --out <scratch>/mutants
red: the cases failed against the mutation (exit 1) (50.6s)
```

The failing line of the mutant's output reads `AssertionError: expected [ 'Changes', 'Files', 'Shell' ] to deeply equal [ 'Inspection sheet', 'Changes', …(2) ]` at `test/files-view.test.ts:183`, the strip read the wait protects.

Seams the diff touches: the test's reads of the built app's page and the daemon's timed read are the seam. The mutation above breaks the wait that orders them, and a case failed on it, so no case was written new.

Suites, run from `apps/desktop` (executed, at the build's commit):

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts
Tests  9 passed (9)
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts
Tests  24 passed (24)
```

Not run, and not this phase's: the hosted `app` job of the release's pull request into `main` (S4), whose row stands in `gaps.md`.
