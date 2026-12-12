# The editor component: CodeMirror 6 and Monaco, measured in the built app

**CodeMirror 6 is the window's editor component, by the decision rule the frame of #1082 fixed before any launch.** With a file of 1,000 lines open, the window's page read 72.6 to 73.1 MB after the browser's garbage collection with CodeMirror 6, and 99.5 to 99.6 MB with Monaco, against 69.2 to 70.0 MB with no component loaded. So CodeMirror 6 added 2.6 to 3.9 MB, and Monaco 29.5 to 30.4 MB. The first file stood at its line 9 to 18 ms after CodeMirror 6 was handed its text, and 43 to 47 ms after Monaco was. Every replayed Korean line and ending arrived in both components, and the syllable being composed stood in the document of both. In seven of the eight endings the replay committed the syllable before the act that ends it, so only the keyboard leaving the editor ended a composition still open (the sentence under the Korean replay's table). CodeMirror 6 was lighter on seven of the eight readings the rule compares, and the two components' ranges overlapped on the eighth. Monaco was lighter on none. `docs/architecture.md` *Memory design* publishes what a scene costs as a measurement and holds no feature to its number.

## What was measured

| | |
|---|---|
| Date | 2026-12-12 |
| Commit | `2f61fd04`, with nothing under `apps/desktop` that the commit does not hold. Its tree under `apps/desktop` is that of `a0d24795`, which the commits after it do not change |
| Versions | macOS 26.5, Electron 45.3.3. CodeMirror 6: `@codemirror/state` 6.7.6 and `@codemirror/view` 6.44.2, the versions `apps/desktop/package.json` pins, with `@marijn/find-cluster-break` 1.0.4, `crelt` 1.0.7, `style-mod` 4.1.5, `w3c-keyname` 2.2.8, `@codemirror/commands` 6.11.2, `@codemirror/language` 6.13.1, `@codemirror/lang-javascript` 6.2.5, `@codemirror/autocomplete` 6.20.4, `@codemirror/lint` 6.9.8, `@codemirror/streamparser` 6.0.0, `@lezer/common` 1.5.7, `@lezer/highlight` 1.2.5, `@lezer/lr` 1.4.13 and `@lezer/javascript` 1.5.8. Monaco: `monaco-editor` 0.58.0, with `@vscode/diff` 0.0.2-145, `dompurify` 3.4.17, `@types/trusted-types` 2.0.7 and `marked` 14.0.0 |
| Where each component is drawn | In the built app's page, in place of the Changes tab: the stage gives way as it does when that tab comes in front, and an element of the harness's own takes its place (`PLACE` in `apps/desktop/test/editor-measurement.ts`). Both components are drawn there by the same steps, from files put beside the built page, and no build of the product holds either |
| The candidates | Each component's packages are fetched from the npm registry at the versions above and bundled unminified by `apps/desktop/test/editor-candidates.ts`. The scenarios `loaded`, `open`, `open-long` and `after` load each component read-only, `editable` loads it with its typing, undo and keys on, and `coloured` loads it with TypeScript's colours. Every bundle is each component at its defaults |
| The app itself, and 1 MB | as `measurements/memory.md` *What was measured* gives them |

Each launch is an agent's start, as `measurements/memory.md` *The kind of start* describes it. Each number of the app itself is the sum of macOS's `phys_footprint` over the app's processes, read with `footprint --noCategories -f bytes`, as in `measurements/memory.md`. Samples are taken 20, 25 and 30 seconds after a scenario's last step. After the last sample, the browser's garbage collection is asked for through the debugging port, and the window's page, the renderer, is read again 3 s later, as `measurements/diff-view.md` read it. Each scenario and run is a launch of its own, and inside each run the two components are launched one after the other, so the drift of the machine over a scenario falls on both alike.

The run was the measurement's only run of the suite: under `OWLERY_TEST_ALONE=1` it took every slot of the launcher, and it waited 51 s for another work item's run of the suite to give its slots back. Other work on the machine ran beside it. The 1-minute load average stood at 9.81 when the command started and at 3.53 when it ended, and each sample's load stands in the first table. The load rose to 13.14 and 12.25 at two samples of CodeMirror 6's third launch of `open`, and that launch's renderer after the collection, 72.6 MB, lies inside the other two launches' readings of that scenario.

## The command

It was run from `apps/desktop`, with `sysctl -n vm.loadavg` before and after:

```
OWLERY_BACKGROUND=1 OWLERY_TEST_ALONE=1 pnpm run measure:editors
```

It exited 0 after 1,510.7 s, with every one of its 44 launches passed. `OWLERY_EDITOR_RUNS` sets the launches of each scenario, 3 where absent, and `OWLERY_EDITOR_SCENARIOS` names the scenarios to run, every one and the Korean replay where absent. The command needs the network, since it fetches the packages.

## The scenarios

Each scenario is a launch on one work item with one shell pane.

- `before`: the place of the Changes tab given to the harness, and no component loaded.
- `four`: four panes of one work item side by side, the reference scene of `measurements/memory.md`, measured again in the same run.
- `loaded`: the component's files loaded in the page, and no file drawn.
- `open`: a file of 1,000 lines drawn at its first line, then a second file of 1,000 lines handed to the same drawing.
- `open-long`: a file of 10,000 lines, 588,893 bytes, drawn at line 5,000 with that line marked, then a second one.
- `editable`: `open`, with the component's typing, undo and keys on. Nothing is typed.
- `coloured`: `open` on a TypeScript file of 1,000 lines, with its syntax coloured.
- `after`: `open`, then the drawing let go, and the place of the drawing left empty.
- The Korean replay: one launch for each component, which takes no sample of the memory. Each line of `apps/desktop/test/fixtures/korean-input.json` and each ending of a composition is replayed into a fresh document of the `editable` bundle (`apps/desktop/test/editor-korean.ts`).

## The samples

What follows, to the end of the Korean replay's table, is the run's print, as it printed it.

Measured 2026-12-12 on macOS 26.5, Electron 45.3.3, at commit 2f61fd043. CodeMirror 6: @codemirror/state 6.7.6, @codemirror/view 6.44.2, @marijn/find-cluster-break 1.0.4, crelt 1.0.7, style-mod 4.1.5, w3c-keyname 2.2.8, @codemirror/commands 6.11.2, @codemirror/language 6.13.1, @codemirror/lang-javascript 6.2.5, @codemirror/autocomplete 6.20.4, @codemirror/lint 6.9.8, @codemirror/streamparser 6.0.0, @lezer/common 1.5.7, @lezer/highlight 1.2.5, @lezer/lr 1.4.13, @lezer/javascript 1.5.8. Monaco: monaco-editor 0.58.0, @vscode/diff 0.0.2-145, dompurify 3.4.17, @types/trusted-types 2.0.7, marked 14.0.0.

| Scenario | Component | Run | Start | App itself, MB, at 20 s / 25 s / 30 s | Renderer, MB, at 20 s / 25 s / 30 s | Renderer after the collection, MB | Load average, 1 min |
|---|---|---|---|---|---|---|---|
| before | none | 1 | agent | 301.1 / 301.4 / 298.8 | 106.6 / 106.7 / 106.6 | 70.0 | 8.09 / 7.77 / 7.38 |
| before | none | 2 | agent | 303.6 / 303.7 / 298.0 | 106.9 / 107.0 / 106.5 | 69.4 | 6.40 / 6.21 / 5.95 |
| before | none | 3 | agent | 309.5 / 309.7 / 304.8 | 105.9 / 106.2 / 106.2 | 69.2 | 5.15 / 5.05 / 4.81 |
| four | none | 1 | agent | 559.1 / 560.1 / 557.7 | 118.6 / 119.2 / 125.8 | 93.5 | 4.28 / 4.18 / 6.49 |
| four | none | 2 | agent | 562.2 / 562.1 / 568.0 | 120.3 / 120.9 / 125.9 | 93.4 | 7.08 / 6.83 / 6.53 |
| four | none | 3 | agent | 559.1 / 562.2 / 556.7 | 117.2 / 117.6 / 122.6 | 91.9 | 5.58 / 5.54 / 5.49 |
| loaded | CodeMirror 6 | 1 | agent | 302.9 / 303.2 / 298.6 | 107.0 / 107.1 / 107.2 | 70.8 | 4.36 / 4.33 / 4.22 |
| loaded | Monaco | 1 | agent | 303.7 / 304.0 / 298.1 | 105.3 / 105.3 / 104.1 | 87.9 | 3.87 / 3.80 / 3.98 |
| loaded | CodeMirror 6 | 2 | agent | 302.5 / 302.7 / 298.5 | 106.6 / 106.7 / 107.0 | 70.8 | 3.64 / 3.51 / 3.39 |
| loaded | Monaco | 2 | agent | 297.5 / 297.8 / 292.1 | 101.8 / 101.9 / 100.7 | 84.4 | 3.91 / 3.76 / 3.70 |
| loaded | CodeMirror 6 | 3 | agent | 301.9 / 302.2 / 296.9 | 105.7 / 105.7 / 105.9 | 69.3 | 3.72 / 3.66 / 3.77 |
| loaded | Monaco | 3 | agent | 299.4 / 299.7 / 294.6 | 103.9 / 104.0 / 103.1 | 86.9 | 4.20 / 4.27 / 4.08 |
| open | CodeMirror 6 | 1 | agent | 315.4 / 312.2 / 307.4 | 110.2 / 106.6 / 106.9 | 72.8 | 3.72 / 3.75 / 3.69 |
| open | Monaco | 1 | agent | 366.1 / 365.7 / 361.4 | 145.9 / 145.2 / 145.4 | 99.5 | 3.75 / 4.01 / 3.93 |
| open | CodeMirror 6 | 2 | agent | 312.8 / 312.0 / 307.4 | 107.3 / 106.6 / 106.9 | 73.1 | 4.07 / 4.06 / 3.98 |
| open | Monaco | 2 | agent | 337.9 / 338.2 / 333.5 | 115.9 / 116.0 / 115.2 | 99.5 | 4.25 / 4.07 / 4.06 |
| open | CodeMirror 6 | 3 | agent | 312.4 / 312.7 / 307.5 | 107.9 / 108.0 / 107.3 | 72.6 | 3.84 / 13.14 / 12.25 |
| open | Monaco | 3 | agent | 367.8 / 368.3 / 363.5 | 144.2 / 144.3 / 144.3 | 99.6 | 9.43 / 8.76 / 8.62 |
| open-long | CodeMirror 6 | 1 | agent | 317.0 / 317.4 / 311.7 | 104.1 / 104.2 / 103.3 | 72.7 | 7.18 / 7.01 / 6.69 |
| open-long | Monaco | 1 | agent | 374.9 / 374.1 / 359.1 | 147.0 / 146.0 / 135.7 | 102.2 | 5.47 / 5.28 / 5.17 |
| open-long | CodeMirror 6 | 2 | agent | 322.6 / 322.9 / 317.6 | 105.5 / 105.5 / 104.5 | 74.2 | 4.68 / 4.55 / 4.34 |
| open-long | Monaco | 2 | agent | 369.7 / 363.2 / 356.8 | 141.9 / 135.2 / 131.2 | 96.9 | 4.13 / 3.96 / 3.80 |
| open-long | CodeMirror 6 | 3 | agent | 318.4 / 318.5 / 315.4 | 104.5 / 104.6 / 103.6 | 72.8 | 3.73 / 3.59 / 3.70 |
| open-long | Monaco | 3 | agent | 367.3 / 360.1 / 353.0 | 145.6 / 137.7 / 135.8 | 100.8 | 3.60 / 3.79 / 3.73 |
| editable | CodeMirror 6 | 1 | agent | 312.8 / 309.7 / 304.7 | 107.4 / 104.2 / 103.9 | 72.6 | 4.18 / 4.00 / 4.00 |
| editable | Monaco | 1 | agent | 336.9 / 337.2 / 333.0 | 116.0 / 116.0 / 116.4 | 98.9 | 3.74 / 3.60 / 3.56 |
| editable | CodeMirror 6 | 2 | agent | 310.0 / 306.1 / 300.4 | 110.6 / 106.4 / 106.5 | 73.2 | 3.86 / 4.11 / 4.43 |
| editable | Monaco | 2 | agent | 356.2 / 356.4 / 353.0 | 140.7 / 140.7 / 140.8 | 95.6 | 3.93 / 3.94 / 3.86 |
| editable | CodeMirror 6 | 3 | agent | 316.1 / 311.6 / 307.1 | 111.6 / 107.1 / 107.3 | 73.7 | 3.56 / 3.52 / 3.39 |
| editable | Monaco | 3 | agent | 331.0 / 331.3 / 326.6 | 111.1 / 111.2 / 111.2 | 93.4 | 3.19 / 3.09 / 3.32 |
| coloured | CodeMirror 6 | 1 | agent | 311.0 / 311.3 / 307.8 | 106.0 / 106.1 / 105.0 | 76.5 | 3.66 / 3.85 / 3.70 |
| coloured | Monaco | 1 | agent | 368.4 / 368.6 / 366.4 | 154.2 / 154.4 / 154.5 | 102.8 | 3.78 / 3.64 / 3.91 |
| coloured | CodeMirror 6 | 2 | agent | 307.8 / 308.2 / 302.5 | 107.3 / 107.4 / 106.6 | 78.5 | 3.90 / 3.83 / 3.84 |
| coloured | Monaco | 2 | agent | 346.3 / 344.5 / 339.5 | 129.2 / 127.4 / 126.9 | 104.0 | 4.04 / 4.20 / 4.58 |
| coloured | CodeMirror 6 | 3 | agent | 321.3 / 321.6 / 316.4 | 108.9 / 109.0 / 108.4 | 76.8 | 5.54 / 5.54 / 5.34 |
| coloured | Monaco | 3 | agent | 351.6 / 350.3 / 345.6 | 129.1 / 127.6 / 127.2 | 103.9 | 4.67 / 4.54 / 4.49 |
| after | CodeMirror 6 | 1 | agent | 306.4 / 306.7 / 300.1 | 111.9 / 112.1 / 107.9 | 72.2 | 3.89 / 5.02 / 4.86 |
| after | Monaco | 1 | agent | 335.7 / 335.9 / 331.6 | 140.2 / 140.3 / 140.3 | 95.3 | 4.71 / 4.58 / 4.37 |
| after | CodeMirror 6 | 2 | agent | 306.1 / 306.3 / 297.5 | 111.5 / 111.6 / 107.6 | 71.9 | 4.19 / 4.09 / 3.92 |
| after | Monaco | 2 | agent | 302.0 / 302.3 / 297.8 | 106.1 / 106.1 / 106.2 | 89.8 | 3.94 / 3.86 / 3.79 |
| after | CodeMirror 6 | 3 | agent | 306.4 / 306.5 / 296.9 | 111.3 / 111.4 / 106.9 | 71.8 | 3.38 / 3.27 / 3.41 |
| after | Monaco | 3 | agent | 302.7 / 303.0 / 299.3 | 106.8 / 106.9 / 107.0 | 89.8 | 3.26 / 3.24 / 3.30 |

| Scenario | Component | Run | Files loaded, ms | First file to its line, ms | Second file to its line, ms |
|---|---|---|---|---|---|
| loaded | CodeMirror 6 | 1 | 6 |  |  |
| loaded | Monaco | 1 | 66 |  |  |
| loaded | CodeMirror 6 | 2 | 6 |  |  |
| loaded | Monaco | 2 | 54 |  |  |
| loaded | CodeMirror 6 | 3 | 6 |  |  |
| loaded | Monaco | 3 | 54 |  |  |
| open | CodeMirror 6 | 1 | 6 | 18 | 13 |
| open | Monaco | 1 | 60 | 47 | 20 |
| open | CodeMirror 6 | 2 | 6 | 10 | 11 |
| open | Monaco | 2 | 54 | 43 | 13 |
| open | CodeMirror 6 | 3 | 6 | 9 | 13 |
| open | Monaco | 3 | 61 | 45 | 9 |
| open-long | CodeMirror 6 | 1 | 6 | 20 | 4 |
| open-long | Monaco | 1 | 55 | 49 | 21 |
| open-long | CodeMirror 6 | 2 | 6 | 12 | 4 |
| open-long | Monaco | 2 | 54 | 48 | 17 |
| open-long | CodeMirror 6 | 3 | 6 | 12 | 5 |
| open-long | Monaco | 3 | 57 | 81 | 15 |
| editable | CodeMirror 6 | 1 | 8 | 19 | 4 |
| editable | Monaco | 1 | 55 | 43 | 13 |
| editable | CodeMirror 6 | 2 | 9 | 9 | 8 |
| editable | Monaco | 2 | 63 | 44 | 8 |
| editable | CodeMirror 6 | 3 | 12 | 12 | 13 |
| editable | Monaco | 3 | 54 | 43 | 13 |
| coloured | CodeMirror 6 | 1 | 11 | 18 | 16 |
| coloured | Monaco | 1 | 63 | 47 | 9 |
| coloured | CodeMirror 6 | 2 | 18 | 23 | 14 |
| coloured | Monaco | 2 | 63 | 48 | 9 |
| coloured | CodeMirror 6 | 3 | 13 | 18 | 15 |
| coloured | Monaco | 3 | 95 | 47 | 18 |
| after | CodeMirror 6 | 1 | 6 | 10 | 9 |
| after | Monaco | 1 | 58 | 43 | 20 |
| after | CodeMirror 6 | 2 | 6 | 11 | 9 |
| after | Monaco | 2 | 53 | 42 | 20 |
| after | CodeMirror 6 | 3 | 6 | 10 | 10 |
| after | Monaco | 3 | 54 | 42 | 16 |

| Scenario | Component | Launches | Renderer after the collection, MB | Files loaded, ms | First file to its line, ms | Second file to its line, ms |
|---|---|---|---|---|---|---|
| before | none | 3 | 69.2 to 70.0 |  |  |  |
| four | none | 3 | 91.9 to 93.5 |  |  |  |
| loaded | CodeMirror 6 | 3 | 69.3 to 70.8 | 6 to 6 |  |  |
| loaded | Monaco | 3 | 84.4 to 87.9 | 54 to 66 |  |  |
| open | CodeMirror 6 | 3 | 72.6 to 73.1 | 6 to 6 | 9 to 18 | 11 to 13 |
| open | Monaco | 3 | 99.5 to 99.6 | 54 to 61 | 43 to 47 | 9 to 20 |
| open-long | CodeMirror 6 | 3 | 72.7 to 74.2 | 6 to 6 | 12 to 20 | 4 to 5 |
| open-long | Monaco | 3 | 96.9 to 102.2 | 54 to 57 | 48 to 81 | 15 to 21 |
| editable | CodeMirror 6 | 3 | 72.6 to 73.7 | 8 to 12 | 9 to 19 | 4 to 13 |
| editable | Monaco | 3 | 93.4 to 98.9 | 54 to 63 | 43 to 44 | 8 to 13 |
| coloured | CodeMirror 6 | 3 | 76.5 to 78.5 | 11 to 18 | 18 to 23 | 14 to 16 |
| coloured | Monaco | 3 | 102.8 to 104.0 | 63 to 95 | 47 to 48 | 9 to 18 |
| after | CodeMirror 6 | 3 | 71.8 to 72.2 | 6 to 6 | 10 to 11 | 9 to 10 |
| after | Monaco | 3 | 89.8 to 95.3 | 53 to 58 | 42 to 43 | 16 to 20 |

| Component | Bundle | File | Kind | Bytes | Bytes by package |
|---|---|---|---|---|---|
| CodeMirror 6 | codemirror | codemirror.js | script | 454,263 | @codemirror/view 322,122, @codemirror/state 118,936, style-mod 6,327, @marijn/find-cluster-break 3,732, w3c-keyname 1,782, the measurement's own code 1,078 |
| CodeMirror 6 | codemirror-editable | codemirror-editable.js | script | 619,908 | @codemirror/view 329,179, @codemirror/state 120,488, @lezer/common 52,647, @codemirror/commands 50,143, @codemirror/language 35,822, @lezer/highlight 17,584, style-mod 6,327, @marijn/find-cluster-break 3,732, w3c-keyname 2,408, the measurement's own code 1,078 |
| CodeMirror 6 | codemirror-coloured | codemirror-coloured.js | script | 735,711 | @codemirror/view 329,185, @codemirror/state 119,505, @lezer/javascript 81,138, @lezer/lr 59,669, @lezer/common 55,394, @codemirror/language 28,909, @lezer/highlight 21,277, @codemirror/autocomplete 14,042, @codemirror/lang-javascript 12,308, style-mod 6,330, @marijn/find-cluster-break 3,732, w3c-keyname 2,408, the measurement's own code 1,155 |
| Monaco | monaco | monaco.js | script | 5,827,660 | monaco-editor 5,770,500, the measurement's own code 1,211 |
| Monaco | monaco | monaco.css | style | 114,529 | monaco-editor 109,553 |
| Monaco | monaco-editable | monaco-editable.js | script | 5,827,670 | monaco-editor 5,770,500, the measurement's own code 1,212 |
| Monaco | monaco-editable | monaco-editable.css | style | 114,529 | monaco-editor 109,553 |
| Monaco | monaco-coloured | monaco-coloured.js | script | 6,565,760 | monaco-editor 6,502,736, the measurement's own code 1,233 |
| Monaco | monaco-coloured | monaco-coloured.css | style | 114,529 | monaco-editor 109,553 |
| Monaco | monaco.worker | monaco.worker.js | worker | 728,003 | monaco-editor 721,461, the measurement's own code 0 |

A start `agent` is made under `OWLERY_BACKGROUND=1`, with the page told that it has the focus. A start `person` is the app as it ships, with the system's focus.
1 MB is 1,048,576 bytes. The app itself is the main process, every process below it and the daemon. The renderer is the window's page. The collection is the browser's garbage collection, asked for through the debugging port after the last sample, and the renderer is read 3 s after it.
A file's time runs from the call that hands the component its text to the frame in which the line it shows stands in the page. The files load from the first file's load to the end of the last one's, the component's code run among it. A range runs from the lowest launch to the highest.
A bundle's bytes are unminified, as the app's own renderer is built, and each package's bytes are those it put into that file.

| Component | Typed | Arrived | The document read | The composing syllable in the document while composed |
|---|---|---|---|---|
| CodeMirror 6 | 한글 | yes | "한글\n" | yes |
| CodeMirror 6 | 하나 | yes | "하나\n" | yes |
| CodeMirror 6 | 갑시다 | yes | "갑시다\n" | yes |
| CodeMirror 6 | 과일 | yes | "과일\n" | yes |
| CodeMirror 6 | 어디 | yes | "어디\n" | yes |
| CodeMirror 6 | 한 글 | yes | "한 글\n" | yes |
| CodeMirror 6 | 한1 | yes | "한1\n" | yes |
| CodeMirror 6 | 글. | yes | "글.\n" | yes |
| CodeMirror 6 | 할 | yes | "할\n" | yes |
| CodeMirror 6 | 안녕하세요 반갑습니다 | yes | "안녕하세요 반갑습니다\n" | yes |
| CodeMirror 6 | ended by a space | yes | "한 " | yes |
| CodeMirror 6 | ended by a digit | yes | "한1" | yes |
| CodeMirror 6 | ended by Enter | yes | "한\n" | yes |
| CodeMirror 6 | ended by an arrow key | yes | "한" | yes |
| CodeMirror 6 | ended by a press of the pointer | yes | "한" | yes |
| CodeMirror 6 | ended by the save shortcut | yes | "한" | yes |
| CodeMirror 6 | ended by Escape | yes | "한" | yes |
| CodeMirror 6 | ended by the keyboard leaving the editor | yes | "한" | yes |
| Monaco | 한글 | yes | "한글\n" | yes |
| Monaco | 하나 | yes | "하나\n" | yes |
| Monaco | 갑시다 | yes | "갑시다\n" | yes |
| Monaco | 과일 | yes | "과일\n" | yes |
| Monaco | 어디 | yes | "어디\n" | yes |
| Monaco | 한 글 | yes | "한 글\n" | yes |
| Monaco | 한1 | yes | "한1\n" | yes |
| Monaco | 글. | yes | "글.\n" | yes |
| Monaco | 할 | yes | "할\n" | yes |
| Monaco | 안녕하세요 반갑습니다 | yes | "안녕하세요 반갑습니다\n" | yes |
| Monaco | ended by a space | yes | "한 " | yes |
| Monaco | ended by a digit | yes | "한1" | yes |
| Monaco | ended by Enter | yes | "한\n" | yes |
| Monaco | ended by an arrow key | yes | "한" | yes |
| Monaco | ended by a press of the pointer | yes | "한" | yes |
| Monaco | ended by the save shortcut | yes | "한" | yes |
| Monaco | ended by Escape | yes | "한" | yes |
| Monaco | ended by the keyboard leaving the editor | yes | "한" | yes |

Each line and ending is typed into a fresh document, at the start of its empty first line, which the line "the other line of the document the Korean is typed into" follows; a line ends with Enter. An ending leaves a syllable composing and ends it. The order of the events at each ending is assumed, as each line of the fixture is: the syllable is committed before the ending's key, press of the pointer or shortcut, and where the keyboard leaves the editor the replay commits nothing. The replay sends the debugging port's calls to the page, with no input source between.

## What the tables show

The memory each component added is its renderer after the collection less that of `before`, 69.2 to 70.0 MB. Each range below runs from the lowest launch less the highest `before` to the highest launch less the lowest `before`.

| Scenario | CodeMirror 6, renderer after the collection, MB | Added, MB | Monaco, renderer after the collection, MB | Added, MB |
|---|---|---|---|---|
| loaded | 69.3 to 70.8 | -0.7 to 1.6 | 84.4 to 87.9 | 14.4 to 18.7 |
| open | 72.6 to 73.1 | 2.6 to 3.9 | 99.5 to 99.6 | 29.5 to 30.4 |
| open-long | 72.7 to 74.2 | 2.7 to 5.0 | 96.9 to 102.2 | 26.9 to 33.0 |
| editable | 72.6 to 73.7 | 2.6 to 4.5 | 93.4 to 98.9 | 23.4 to 29.7 |
| coloured | 76.5 to 78.5 | 6.5 to 9.3 | 102.8 to 104.0 | 32.8 to 34.8 |
| after | 71.8 to 72.2 | 1.8 to 3.0 | 89.8 to 95.3 | 19.8 to 26.1 |

- **Monaco's code, loaded with no file drawn, held 14.4 to 18.7 MB of the page after the collection, and CodeMirror 6's could not be told from `before`.** CodeMirror 6's files loaded in 6 ms in each launch, and Monaco's in 54 to 66 ms.
- **A file of 1,000 lines added 2.6 to 3.9 MB with CodeMirror 6 and 29.5 to 30.4 MB with Monaco.** A file of 10,000 lines added about as much as one of 1,000 with each component, since each draws only the lines in sight.
- **After the drawing was let go, CodeMirror 6 left 1.8 to 3.0 MB and Monaco 19.8 to 26.1 MB.** The component's code stays loaded after its drawing is let go, and Monaco's code alone held 14.4 to 18.7 MB in `loaded`.
- **The first file stood at its line 9 to 18 ms after CodeMirror 6 was handed its text, and 43 to 47 ms after Monaco was.** For a file of 10,000 lines at line 5,000 the times were 12 to 20 ms and 48 to 81 ms. A second file handed to the same drawing took 11 to 13 ms and 9 to 20 ms for 1,000 lines, and 4 to 5 ms and 15 to 21 ms for 10,000.
- **Before the collection the samples moved apart.** Monaco's renderer read 115.2 to 145.9 MB at the samples of `open`, where the collection brought each launch to 99.5 or 99.6 MB. So, as `measurements/diff-view.md` found, the page held memory it had freed and not yet given back, and the readings compared are those after the collection.
- **The app itself read 298.0 to 309.7 MB in `before` and 307.4 to 315.4 MB with CodeMirror 6 in `open`, against 333.5 to 368.3 MB with Monaco.** Less the renderer, the last sample of each launch read 191.5 to 198.6 MB in `before`, 200.2 to 200.5 MB with CodeMirror 6 in `open` and 216.0 to 219.2 MB with Monaco. The run prints no other kind of process, so which process holds Monaco's 16 to 19 MB more outside the page was not read.
- **The reference scene `four` read 556.7 to 568.0 MB**, near the 532.0 to 543.0 MB of `measurements/memory.md` on 2026-11-26 and not near the 309.8 to 321.7 MB of `measurements/diff-view.md`. The display's scale was not read in this run, and `frame/design.md` G14 of #1082 names it among what sets that number. Every reading here is compared with readings of the same run alone.
- **Every replayed line and ending arrived in both components, and the syllable being composed stood in the document of both.** The order of the events at each ending is assumed, as each line of the fixture is, and the replay reaches the page with no input source between, as the sentence under its table says.

### CodeMirror 6's second copy of its core

Each CodeMirror 6 reading holds a copy of `@codemirror/state`, `@codemirror/view`, `style-mod`, `@marijn/find-cluster-break` and `w3c-keyname` that the window's own `renderer.js` already holds for the diff view. In `codemirror.js` that copy is 453,185 bytes, the file's 454,263 less the measurement's own 1,078. A product that draws a file with CodeMirror 6 shares the window's copy and pays neither these bytes nor the memory their parse and heap hold. How much of each CodeMirror 6 reading that copy holds was not measured. Every CodeMirror 6 reading above is heavier than the product would pay by that share, and Monaco's are not.

## The decision

The rule is `frame/design.md` H3 of #1082, fixed before the first launch, read with the correction row of its plan on CodeMirror 6's second copy.

| Step of the rule | What the tables give | Result |
|---|---|---|
| (1) A component in which a line or an ending of the replayed Korean does not arrive, at its defaults, is out, unless the other fails too | Each of the 10 lines and 8 endings arrived in both, and the syllable being composed stood in the document of both | neither is out |
| (2) A component that cannot give a surface #180 or #1083 needs, with no language server and no extension, is out | *The surfaces a person touches* below: each surface stands in each component's own packages, some in a package or a contribution the measured bundles do not take | neither is out |
| (3) A component is lighter on a reading only where its range over the launches lies wholly below the other's. Compared: the renderer after the collection in `loaded`, `open`, `editable` and `after`, each less that of `before`, and the first and second file's times to the target line in `open` and in `open-long` | Memory: `loaded` 69.3 to 70.8 against 84.4 to 87.9 MB; `open` 72.6 to 73.1 against 99.5 to 99.6; `editable` 72.6 to 73.7 against 93.4 to 98.9; `after` 71.8 to 72.2 against 89.8 to 95.3. Times: `open` first file 9 to 18 against 43 to 47 ms, second file 11 to 13 against 9 to 20; `open-long` first file 12 to 20 against 48 to 81, second file 4 to 5 against 15 to 21 | CodeMirror 6 is lighter on seven readings. On `open`'s second file the ranges overlap, and neither is lighter. Monaco is lighter on none |
| (4) Monaco is chosen where it is lighter on the memory of `open` and of `editable` and CodeMirror 6 is lighter on no reading of (3). In every other case CodeMirror 6 is chosen | Monaco is lighter on neither memory | **CodeMirror 6** |
| (5) No decision where both are out at (1) or (2), or a component could not be measured | Both were measured in every launch | does not apply |

The second copy of CodeMirror 6's core weighed against CodeMirror 6 alone, and the rule chose CodeMirror 6 with it, so the copy does not change the decision. `coloured` and the bytes decide nothing by themselves. With colours, CodeMirror 6 added 6.5 to 9.3 MB and Monaco 32.8 to 34.8 MB, and Monaco's script was 6,565,760 bytes against CodeMirror 6's 735,711.

The Korean reading that decided step (1) is the replay. Nobody has typed Korean into either component at a macOS Korean input source. The run that does is `pnpm --filter @owlery/desktop run editors:typed`, row Q1 of #1082's `frame/questions.md`, whose default lets the decision stand on the replay until a person has typed.

## The surfaces a person touches

Each surface is read from the component's code at the version measured, in the packages the run fetched. A package no measured bundle takes was read at the version the npm registry served on 2026-12-12, and its row names that version. "The measured entry" is the code each scenario's bundle starts from (the row "The candidates" of *What was measured*). A surface that stands outside it costs bytes and memory that no reading here holds.

| Surface | The job a person does there, and who asks for it | CodeMirror 6 | Monaco |
|---|---|---|---|
| A file opened at a line, with the line or a span marked | Reading a line the review flagged, in its file (#180) | `EditorView.scrollIntoView` with `y: "center"`, and `Decoration.line` and `Decoration.mark` of `@codemirror/view`. The measured bundles take both | `revealLineInCenter` and `createDecorationsCollection` of the editor's core. The measured bundles take both |
| A file kept read-only with the reason said, and made editable in place | Seeing why a file cannot be edited while a session works in the work item, and editing it once none does (#1083) | The facets `EditorState.readOnly` and `EditorView.editable`, which a `Compartment` of `@codemirror/state` swaps in place. CodeMirror says no reason of its own: the reason is an element of the app's, or a panel of `showPanel` of `@codemirror/view` | The option `readOnly`, which `updateOptions` changes in place. The option `readOnlyMessage` stands in the core, but the code that shows the message is the contribution `readOnlyMessage`, which the measured entry does not import. So the reason is an element of the app's, or the bundle adds that contribution |
| Typing, selection, undo, redo, copy and paste, Korean among what is typed | Fixing one comment line, one name or one value (#1083, `docs/product.md` *File explorer and editor*) | Typing and selection are `@codemirror/view`'s. Undo and redo are `history()` and `historyKeymap` of `@codemirror/commands`, which the `editable` bundle takes. Copy, cut and paste come through the page's clipboard events, which the view takes. Korean: the replay's table under *The samples* | The editor's core types, selects, undoes and redoes. Copy, cut and paste come through the page's clipboard events, which `nativeEditContext.js` of the core takes. The contribution `clipboard`, which adds the actions of a context menu, is not in the measured entry. Korean: the replay's table under *The samples* |
| Saving by a shortcut, and a mark on a file with unsaved changes | Saving the fix, and seeing that a file holds an unsaved change (#1083) | A binding of `keymap.of([{ key: "Mod-s", run }])` of `@codemirror/view`, and each update's `docChanged`. The mark is the app's | `editor.addCommand(KeyMod.CtrlCmd \| KeyCode.KeyS, run)` of the core, and the model's `getAlternativeVersionId()` against the one saved. The mark is the app's |
| Finding text in the file | Finding a name in a file opened at a line | `@codemirror/search` 6.7.3, MIT, with `openSearchPanel` and `searchKeymap`. No measured bundle takes it. It needs `@codemirror/state`, `@codemirror/view` and `crelt`. The window's own `renderer.js` already holds the first two. `crelt`, which `@codemirror/view` names and the diff view's imports do not reach, would join it | The contribution `find`, which the measured entry does not import. `monaco-editor/features/register.all` adds it with the other contributions, and the editor's entry came to 8,421,161 bytes of script with them, against 5,827,434 without (`trail/phases/phase-1.md`) |
| A commit's diff drawn beside the file | Reading what a commit changed in the file (`docs/product.md` *File explorer and editor*) | The window's diff view draws diffs today with `@codemirror/state`, `@codemirror/view` and its own code (`apps/desktop/src/renderer/diff-editor.ts`). `@codemirror/merge` 6.13.0, MIT, gives `MergeView`, two sides, and `unifiedMergeView`, and no bundle takes it | `monaco.editor.createDiffEditor`, which the measured entry holds and which computes the diff in its worker. Choosing it for a diff beside the file puts a second diff view in the window beside the CodeMirror one, or moves the diff view to Monaco |
| A mark and a message at a span of the document | Seeing a loader's refusal at the key it names before saving (#350) | `setDiagnostics` and `lintGutter` of `@codemirror/lint` 6.9.8, which the run fetches as a package CodeMirror's candidate reaches and no measured bundle takes. Its message shows in a tooltip of `@codemirror/view` | `monaco.editor.setModelMarkers` of the core, whose marks the core draws: the measured bundle holds `MarkerDecorationsService`. The message shows on hover through the contribution `hover`, which the measured entry does not import |
| The three themes and their two appearances | Reading the file in the theme the window is in, with no flash at a change (`apps/desktop/src/renderer/themes.css`) | CodeMirror draws plain elements of classes such as `.cm-editor` and `.cm-gutters`, and `EditorView.theme` takes CSS. So the page's style rules can name the properties of `themes.css` as `var(--…)` and follow `data-theme` and `data-appearance` with no code, as the window's diff view does in `apps/desktop/src/renderer/index.html` | `defineTheme` takes each colour as a hex value (`Color.fromHex` in `standaloneThemeService.js`), and one theme holds for every editor of the page. So the app reads each colour's computed value, and defines and sets a theme of Monaco's at each change of the theme or the appearance |
| The keyboard entering and leaving the editor by Tab | Moving through the window by the keyboard | `defaultKeymap` binds no Tab, and `indentWithTab` is an export of its own, so Tab leaves the editor as it leaves a field. Where Tab is bound, Escape then Tab leaves it (`@codemirror/view`'s tab focus mode) | Tab types a tab while `tabFocusMode` is off, its default. The option is the core's, and the app can set it. The toggle on Ctrl-M is the contribution `toggleTabFocusMode`, which the measured entry does not import |
| A file at the daemon's bound of 2 MiB | Opening the largest file the daemon hands the window | Draws the lines in its viewport, and sets no bound on a document's size | Turns its tokenization off past 20 MB or 300,000 lines (`textModel.js`), so a file of 2 MiB keeps every feature. No scenario read a file of 2 MiB: the first file of `open-long` is 588,893 bytes |
| Syntax colours | No issue asks for them | `@codemirror/lang-javascript` with `@lezer/javascript`, a parser that runs in the page. The scenario `coloured` reads it | Monaco's TypeScript tokenizer, `languages/definitions/typescript/register`, which starts no worker of a language. The scenario `coloured` reads it |
| Loading under the page's policy | The page's policy, `apps/desktop/src/renderer/index.html` | Every launch loaded it with no load refused, since a launch with a refused load fails (`PLACE` in `apps/desktop/test/editor-measurement.ts`). It starts no worker. `style-mod` writes its rules into the page's style sheets, which `style-src 'unsafe-inline'` lets in | Every launch loaded it with no load refused. Its worker must be a file beside the page, since Monaco's own start makes a `blob:` worker, which the policy refuses (`trail/phases/phase-1.md`) |
| The licence of each package | What ships with the app | MIT, every package the candidate fetched, and `@codemirror/search` and `@codemirror/merge` | `monaco-editor` is MIT and ships `ThirdPartyNotices.txt`. Of the packages the candidate pins, `marked`, `@vscode/diff` and `@types/trusted-types` are MIT, and `dompurify` is MPL-2.0 or Apache-2.0. The measured bundles hold code of `monaco-editor` alone (esbuild's metafile, the probe under this table) |

Which contributions of Monaco and which packages the measured entries hold was read from esbuild's metafile of each entry, bundled as `apps/desktop/test/editor-candidates.ts` bundles it, by a probe on 2026-12-12 that changed no file of the repository. Monaco's `editor.api` reached the contributions `editorState` and `format` alone, and the diff editor's widget. CodeMirror 6's `editable` entry reached the packages its row of the bytes table names.

## Not measured

- A person's start of the app, as `measurements/memory.md` *The kind of start* describes it.
- Korean typed by a person at a macOS Korean input source, into either component: whether each line and ending arrives as typed, whether the syllable being composed is drawn at the caret, whether the candidate window of a Hanja conversion opens at the caret, and whether a candidate chosen there replaces the syllable. `pnpm --filter @owlery/desktop run editors:typed` asks each of these of the person who types.
- The product's own code around a component, which the window's file view and light editor write. It is absent for both components alike.
- The share of each CodeMirror 6 reading that its second copy of the core holds (*CodeMirror 6's second copy of its core* above).
- A find, the clipboard's menu actions, a message on hover, a read-only message, a diff beside the file and a lint mark, in either component. No measured bundle holds them (*The surfaces a person touches*).
- Typing into the `editable` drawing during the samples: `editable` turns typing on and types nothing, and the Korean replay takes no sample of the memory.
- Whether Monaco started its worker in a launch.
- A file at the daemon's bound of 2 MiB. The largest file drawn was 588,893 bytes.
- The display's scale, and the window's and the drawing's sizes.
- A second machine. Every launch ran on one, one after another.
