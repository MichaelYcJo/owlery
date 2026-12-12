# Phase 3: 1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions

## What this phase found

The phase was built on the frame as `2f61fd04` leaves it, read with its three correction rows in `frame/plan.md` *Judgments of the run*. The row on CodeMirror's second copy of its core is the one that bears on this phase. The commands below were run in `apps/desktop`. `<scratch>` stands for the phase's scratch folder, which no record names.

### Where the frame holds, and where it does not

The frame holds for *Scope* items 6 and 7, H3 and H6. The build found no statement of the frame that HEAD contradicts.

- **The document leaves out the rows "Machine" and "Displays" that `apps/desktop/measurements/diff-view.md` holds.** *Scope* item 7 asks for that document's form. The document names no machine. It says instead that every launch ran on one machine, one after another, and that every reading is compared with readings of the same run alone, so no reading the decision stands on is compared with another machine's. The run printed no display's scale, so *Not measured* names it. The round reads the result. Judged against `frame/design.md` G14, which names the machine and the display among what sets the numbers and asks that they be compared within one run.

### Choices taken from `left to the build` rows, and gaps filled

These are for phase 4, the round and the inspector. Each reads the decision and its numbers in `apps/desktop/measurements/editor-component.md` *The decision*.

- **Which component H3 chooses: CodeMirror 6.** The `left to the build` row "Which component H3 chooses, each number of H2 and each cell of H6" gives it to this phase. Step (1): each of the 10 lines and 8 endings arrived in both components. Step (2): each surface of H6 stands in each component's own packages, so neither is out. Step (3): CodeMirror 6 is lighter on seven of the eight readings, and the ranges overlap on `open`'s second file. Step (4): Monaco is lighter on neither the memory of `open` nor that of `editable`, so CodeMirror 6 is chosen. The correction row on the second copy holds that the copy can only change a decision for Monaco, so it changes nothing here, and phase 4 waits for no framer on it.
- **Gap: what "the two times to the target line in `open` and in `open-long`" of H3 (3) names.** H2 reads a time for the first file of a launch and one for a second file. The build reads "the two times" as both, in each scenario, so step (3) compares four times and four memories. Read with only the first file's time, the result is the same: CodeMirror 6 is lighter on both. The round reads the result.
- **Gap: how a reading "less that of `before`" is compared.** Each component's reading less the same `before` range moves both components' ranges by the same amount, so whether one lies wholly below the other does not change. The document compares the renderer's readings after the collection, and publishes beside them what each added. Each added range runs from the lowest launch less the highest `before` to the highest launch less the lowest `before`. The round reads the result.
- **Gap: the bytes of the second copy.** The correction row asks that the copy be named with its bytes. In `codemirror.js` the copy is 453,185 bytes, the file's 454,263 less the measurement's own 1,078. That is the sum of `@codemirror/view`, `@codemirror/state`, `style-mod`, `@marijn/find-cluster-break` and `w3c-keyname` in that file, each of which the window's `renderer.js` already holds. Phase 1's 454,096 bytes were read at `a7399f311`, before phase 2 added the page's calls `focus()`, `text()` and `caret()`.
- **Gap: where a surface of H6 stands outside the measured bundles.** Find (`@codemirror/search` 6.7.3) and a diff beside the file (`@codemirror/merge` 6.13.0) for CodeMirror 6 stand in packages the candidate does not fetch. The build read them at the versions the npm registry served on 2026-12-12, fetched with `npm pack` into `<scratch>`, and the document names each version. Which of Monaco's contributions the measured entry holds was read from esbuild's metafile of the entry, bundled as `editor-candidates.ts` bundles it. The probe was `<scratch>/test_tmp_reach.cjs`, run once with the app's esbuild, and it printed `monaco contribs editorState,format` and `monaco diffEditor widget true`. So find, the clipboard's menu actions, the message on hover, the read-only message and the toggle of Tab are contributions the measured Monaco bundle does not hold, and the document says so at each.

### What the next phase needs

- H3 gives a decision, so phase 4 adds the section of H7 and takes both rows out of *Open decisions*, as *Scope* items 8 and 9 state.
- The numbers the section of H7 states, with the date 2026-12-12 and the commit `2f61fd04`. Renderer after the collection, against 69.2 to 70.0 MB with no component: `open`, CodeMirror 6 72.6 to 73.1 MB and Monaco 99.5 to 99.6 MB, so CodeMirror 6 added 2.6 to 3.9 MB and Monaco 29.5 to 30.4 MB. `editable`, 72.6 to 73.7 against 93.4 to 98.9 MB. First file to its line in `open`, 9 to 18 against 43 to 47 ms.
- The Korean reading that decided step (1) is the replay, and the typed run is still owed (Q1 of `frame/questions.md`).
- The method the section of H7 names is the document's *What was measured* and *The command*.

### The run of the phase

The real path of the phase's *Verified by* cell, for the issue's first *Done when* item and A1, A5, A6 and A7, at `2f61fd043`, whose tree under `apps/desktop` is that of `a0d247951`. `git -C <worktree> diff --stat a0d247951 2f61fd043 -- apps/desktop` printed nothing, and `git status --porcelain` printed nothing before the run.

```
OWLERY_BACKGROUND=1 OWLERY_TEST_ALONE=1 pnpm run measure:editors
Test Files  1 passed (1)
```

It exited 0 after 1,510.67 s, with `Tests  44 passed (44)`. It waited 51 s for another work item's run of the suite to give back the launcher's slots. `sysctl -n vm.loadavg` printed `{ 9.81 10.20 7.80 }` before and `{ 3.53 3.96 4.79 }` after. The print stands in `apps/desktop/measurements/editor-component.md` from its line `Measured 2026-12-12 on macOS 26.5, Electron 45.3.3, at commit 2f61fd043.` to the sentence under the Korean replay's table. This is the first and only run of the phase. After it, `dist/` held no `candidates` folder.

For A6, each launch's case asserts that no process of the launch was left after the app was stopped, and each of the 44 passed. No list of the machine's processes was read after the run, since the spawn's notes asked that no process list be read. The round reads the run's code for the end on Ctrl-C, as A6's *Verifiable how* cell says.

The phase changes no code, so it ran no suite, as its *Verified by* cell states. Its one changed file outside the work item's records is `apps/desktop/measurements/editor-component.md`, which no script and no case reads.
