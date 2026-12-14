# The diff view: what the Changes tab costs

**On a branch of 2,003 changed files, the app read 331.7 to 334.4 MB with the Changes tab open, against 272.8 to 274.5 MB before it opened, so the open tab added about 60 MB.** Thirty seconds after the tab left the front it read 459.4 to 465.9 MB, 185 to 193 MB more than before it opened. One probe ran the browser's own garbage collection at that point, and the renderer process then fell from 290.9 MB to 88.9 MB. So what the app read after the tab was memory the page had freed and had not yet given back, not drawings the tab still held. The time from a press of a file's row to the file's first drawn lines was 365 to 385 ms, for a file of 1,000 changed lines and one of 10,000 alike. That time is mostly the list of 2,003 files the press reads and draws, and not the file. `docs/architecture.md` *Memory design* publishes what a view costs as a measurement and holds no feature to its number.

## What was measured

| | |
|---|---|
| Date | 2026-12-05 |
| Commit | `6f7b07ea`, with nothing under `apps/desktop` that the commit does not hold. The next commit, `ddb4cc6f`, changes how the tab keeps its scroll when it reads its list again, which no scenario here does |
| Machine | Apple M1 Pro, 16 GB |
| Displays | the window stood on a display of 1920 by 1080 at one device pixel to one pixel of the page, where `measurements/memory.md` measured at two |
| Versions | macOS 26.6, Electron 45.3.3, xterm.js 6.0.0, `@codemirror/view` 6.44.2, `@codemirror/state` 6.7.6 |
| Window | 1440 by 900 px, the size it opens at |
| Stage | 696 by 788.8 px, between the sidebar and the view's right column |
| The scene | one work item with one shell pane of the fixture `test/fixtures/printer.sh`, whose branch adds 2,003 files in one commit: `a-1000.txt` and `a-10000.txt`, files of 1,000 and 10,000 lines that stand first in the view's changed files; 2,000 files of three lines under `many/`; and `zz-big.txt`, 22,000 lines of 100 bytes, whose diff passes the daemon's bound of 2 MiB and is not drawn. This is the scene of acceptance row 12 of #62, with the two files of row 15 |
| The app itself, and 1 MB | as `measurements/memory.md` *What was measured* gives them |

Each number is the sum of macOS's `phys_footprint` over the app's processes, read with `footprint --noCategories -f bytes`, as in `measurements/memory.md`. Samples are taken 20, 25 and 30 seconds after a scenario's last step. Each scenario and run is a launch of its own. Every run is an agent's start, as `measurements/memory.md` *The kind of start* describes. The machine ran other work items' suites while the runs were taken, so each sample gives the load average of the minute before it. The load average stood at 15.47 when the command started and at 4.78 when it ended.

The bounds the build took, as the frame's plan asks phase 4 to name them:
- The daemon's bounds are `apps/desktop/src/daemon/diff-reads.ts#DIFF_FILE_BYTES` and `apps/desktop/src/daemon/diff-reads.ts#DIFF_FILES_LISTED`. A file's diff is bounded at 2 MiB, past which the file comes back as too large with git's counts. A source's list is bounded at 20,000 files.
- The tab puts no bound on the count of files it draws. Every file's head stands in the page. A file's lines are asked for once its place comes within 400 px of the visible part of the tab. Its drawing is let go once its place leaves that margin, and the place keeps the height it was drawn at. A file not yet drawn keeps the height of its changed lines and one more, 2,000 lines at most. Everything is let go when the tab leaves the front.

## The command

It was run from `apps/desktop`:

```
OWLERY_BACKGROUND=1 OWLERY_MEMORY_SCENARIOS=changes-before,changes-open,changes-after,changes-press,four pnpm run measure:memory
```

## The scenarios

- `changes-before`: the work item's view with its pane in front, and the Changes tab never opened.
- `changes-open`: the Changes tab in front on the branch. Once every file's head is drawn, its list is scrolled to its end and back to its top, a screen at a time, two frames after each step, as a person scrolls it. The samples are then taken with the tab at its top.
- `changes-after`: `changes-open`, then the pane in front again, which lets the tab go.
- `changes-press`: with the pane in front, the row of `a-1000.txt` in the view's changed files is pressed and timed, and the pane is put in front again. The same is then done for `a-10000.txt`. The samples are taken with the pane in front.
- `four`: four panes of one work item side by side, the reference scene of `measurements/memory.md`, measured again on this machine.

## The samples

| Scenario | Run | Start | App itself, MB, at 20 s / 25 s / 30 s | Highest, MB | Panes' processes, MB | Terminals | Displayed | Canvases | Frames a second | Load average, 1 min |
|---|---|---|---|---|---|---|---|---|---|---|
| changes-before | 1 | agent | 260.4 / 271.0 / 272.8 | 272.8 | 1.3 / 1.3 / 2.2 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 145 / 145 / 145 | 12.56 / 12.11 / 11.94 |
| changes-before | 2 | agent | 260.4 / 271.2 / 274.5 | 274.5 | 1.3 / 2.2 / 1.3 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 145 / 145 / 145 | 9.71 / 9.09 / 8.44 |
| changes-before | 3 | agent | 266.7 / 273.6 / 274.5 | 274.5 | 1.3 / 1.3 / 1.3 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 145 / 145 / 145 | 9.58 / 9.38 / 8.71 |
| changes-open | 1 | agent | 329.8 / 330.3 / 331.7 | 331.7 | 1.3 / 1.3 / 1.3 | 1 / 1 / 1 | 0 / 0 / 0 | 3 / 3 / 3 | 144 / 144 / 143 | 8.21 / 8.52 / 8.08 |
| changes-open | 2 | agent | 333.2 / 334.0 / 334.3 | 334.3 | 2.1 / 1.3 / 2.1 | 1 / 1 / 1 | 0 / 0 / 0 | 3 / 3 / 3 | 144 / 144 / 145 | 8.52 / 8.16 / 7.74 |
| changes-open | 3 | agent | 334.0 / 333.2 / 334.4 | 334.4 | 1.3 / 1.3 / 1.3 | 1 / 1 / 1 | 0 / 0 / 0 | 3 / 3 / 3 | 144 / 144 / 144 | 6.73 / 6.43 / 6.39 |
| changes-after | 1 | agent | 462.3 / 464.8 / 465.4 | 465.4 | 1.3 / 2.1 / 1.3 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 145 / 143 / 144 | 7.14 / 6.88 / 6.81 |
| changes-after | 2 | agent | 464.6 / 461.0 / 459.4 | 464.6 | 1.3 / 1.3 / 1.3 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 145 / 145 / 145 | 6.54 / 6.18 / 5.76 |
| changes-after | 3 | agent | 465.9 / 464.4 / 462.6 | 465.9 | 1.3 / 2.1 / 2.1 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 144 / 144 / 144 | 6.25 / 5.91 / 5.52 |
| changes-press | 1 | agent | 343.1 / 343.1 / 325.7 | 343.1 | 2.2 / 1.3 / 1.3 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 144 / 145 / 145 | 4.48 / 4.44 / 4.97 |
| changes-press | 2 | agent | 343.3 / 346.8 / 326.7 | 346.8 | 2.1 / 1.3 / 2.1 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 144 / 145 / 144 | 4.67 / 4.46 / 4.42 |
| changes-press | 3 | agent | 337.7 / 339.5 / 320.3 | 339.5 | 2.1 / 2.1 / 1.3 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 144 / 145 / 145 | 4.42 / 4.55 / 4.58 |
| four | 1 | agent | 311.8 / 312.8 / 321.7 | 321.7 | 5.3 / 5.3 / 8.5 | 4 / 4 / 4 | 4 / 4 / 4 | 9 / 9 / 9 | 144 / 144 / 144 | 4.14 / 4.13 / 4.04 |
| four | 2 | agent | 312.5 / 313.1 / 317.5 | 317.5 | 5.3 / 5.3 / 5.3 | 4 / 4 / 4 | 4 / 4 / 4 | 9 / 9 / 9 | 144 / 143 / 144 | 5.18 / 5.40 / 5.21 |
| four | 3 | agent | 307.5 / 308.7 / 309.8 | 309.8 | 8.5 / 8.5 / 5.3 | 4 / 4 / 4 | 4 / 4 / 4 | 9 / 9 / 9 | 144 / 144 / 145 | 5.01 / 4.85 / 4.78 |

## The last sample of each run, by the kind of process

| Scenario | Run | Main | Renderer | GPU | Utility | Daemon | Other | App itself, MB, at 30 s |
|---|---|---|---|---|---|---|---|---|
| changes-before | 1 | 62.6 | 115.7 | 64.3 | 7.5 | 22.8 | 0.0 | 272.8 |
| changes-before | 2 | 64.3 | 117.0 | 63.6 | 7.4 | 22.2 | 0.0 | 274.5 |
| changes-before | 3 | 64.3 | 115.6 | 64.9 | 7.5 | 22.2 | 0.0 | 274.5 |
| changes-open | 1 | 64.4 | 163.9 | 64.9 | 7.8 | 30.7 | 0.0 | 331.7 |
| changes-open | 2 | 64.3 | 165.1 | 67.1 | 7.8 | 30.1 | 0.0 | 334.3 |
| changes-open | 3 | 64.5 | 164.8 | 67.1 | 7.9 | 30.1 | 0.0 | 334.4 |
| changes-after | 1 | 64.6 | 290.7 | 72.0 | 7.8 | 30.3 | 0.0 | 465.4 |
| changes-after | 2 | 64.5 | 291.3 | 66.2 | 7.8 | 29.6 | 0.0 | 459.4 |
| changes-after | 3 | 64.5 | 291.9 | 67.5 | 7.8 | 30.9 | 0.0 | 462.6 |
| changes-press | 1 | 61.5 | 155.0 | 66.2 | 7.6 | 35.4 | 0.0 | 325.7 |
| changes-press | 2 | 63.3 | 162.7 | 69.1 | 7.6 | 24.1 | 0.0 | 326.7 |
| changes-press | 3 | 64.5 | 155.2 | 63.0 | 7.7 | 29.9 | 0.0 | 320.3 |
| four | 1 | 64.4 | 136.1 | 82.5 | 7.5 | 31.2 | 0.0 | 321.7 |
| four | 2 | 64.6 | 134.6 | 84.7 | 7.4 | 26.2 | 0.0 | 317.5 |
| four | 3 | 64.4 | 132.3 | 79.8 | 7.6 | 25.8 | 0.0 | 309.8 |

## What the tab read

| Scenario | Run | Files in the tab | Files drawn | Lines drawn | Longest task of the page, ms | From the press of a file's row to its first drawn lines, ms |
|---|---|---|---|---|---|---|
| changes-before | 1 | 0 | 0 | 0 | not read | none pressed |
| changes-before | 2 | 0 | 0 | 0 | not read | none pressed |
| changes-before | 3 | 0 | 0 | 0 | not read | none pressed |
| changes-open | 1 | 2003 | 1 | 71 | 51 | none pressed |
| changes-open | 2 | 2003 | 1 | 71 | none of 50 or more | none pressed |
| changes-open | 3 | 2003 | 1 | 71 | 52 | none pressed |
| changes-after | 1 | 0 | 0 | 0 | 51 | none pressed |
| changes-after | 2 | 0 | 0 | 0 | 52 | none pressed |
| changes-after | 3 | 0 | 0 | 0 | 50 | none pressed |
| changes-press | 1 | 0 | 0 | 0 | not read | 1,000 lines: 365; 10,000 lines: 375 |
| changes-press | 2 | 0 | 0 | 0 | not read | 1,000 lines: 371; 10,000 lines: 385 |
| changes-press | 3 | 0 | 0 | 0 | not read | 1,000 lines: 371; 10,000 lines: 384 |

The longest task is the longest the page's thread ran without a break while the tab opened and was scrolled to its end and back, as the page's `longtask` entries give it, which name a task of 50 ms or more. A file's time runs from the press of its row in the view's changed files to the frame in which its first lines stand in the page. In `changes-after` the tab is no longer in front at the last sample, so it lists no file, and the longest task is the one noted while it was open.

## What the tables show

- **The open tab added 57 to 62 MB to the app.** The renderer process grew from 115.6 to 117.0 MB to 163.9 to 165.1 MB with the tab open, and the daemon from about 22 MB to about 30 MB. The tab then held 2,003 files' heads and one drawing of 71 lines, `a-1000.txt` at its top: CodeMirror draws only the lines in its viewport. The pane's terminal was not displayed while the tab was in front.
- **After the tab left the front, the renderer process read 290.7 to 291.9 MB, against 115.6 to 117.0 MB before the tab opened.** The tab held nothing then: the scenario waits until its place holds no child. In the probe below, the page held one element more than before the tab opened. One probe launch of each of `changes-before`, `changes-open` and `changes-after` read the page's heap and the renderer's footprint, then ran the browser's garbage collection through the debugging protocol's `HeapProfiler.collectGarbage`, and read both again 3 seconds later. The probe was a change to `test/memory.ts` that was not committed, and the file was restored from a copy, with its `git hash-object` unchanged.

  | Probe, one launch each | Elements in the page | JavaScript heap used, MB | Renderer before the collection, MB | Renderer after the collection, MB |
  |---|---|---|---|---|
  | changes-before | 1,256 | 8.4, then 5.2 | 115.5 | 73.9 |
  | changes-open | 13,437 | 6.1, then 5.7 | 95.9 | 91.5 |
  | changes-after | 1,257 | 6.9, then 6.4 | 290.9 | 88.9 |

  So about 200 MB of what the renderer read after the tab was memory the page had freed, and had not yet collected or given back to the system 30 seconds later. After the collection, the renderer read 15 MB more than before the tab had opened. A person's start of the app was not measured, and how long the page waits before it collects is the browser's.
- **The longest task of the page's thread while the tab opened and was scrolled through 2,003 files was 50 to 52 ms.** One run had no task of 50 ms or more. The page drew 143 to 145 frames a second at every sample, on a display drawn at 144 Hz.
- **A press of a file's row drew its first lines 365 to 385 ms later, and a file of 10,000 lines took 10 to 14 ms more than one of 1,000 in each run.** The press opens the branch at that file, so the time holds the daemon's read of the list of 2,003 files, the drawing of their heads, and the read and drawing of the pressed file. CodeMirror draws only the lines in sight, so the file's length adds little.
- **The reference scene `four` read 309.8 to 321.7 MB on this machine, where it read 532.0 to 543.0 MB on 2026-11-26.** The GPU process holds 79.8 to 84.7 MB here and held about 320 MB there. Here the window stood at one device pixel to a pixel of the page, and there at two. So the numbers here are compared with this machine's `four`, and not with `measurements/memory.md`.

## The renderer's bundle

`node build.mjs <folder>` built the renderer at the commit the work item last merged from the release branch, `72df6b26`, and at the head of this measurement. The build bundles the renderer unminified.

| | Bytes | Gzipped at level 9, bytes |
|---|---|---|
| `renderer.js` at `72df6b26` | 1,127,147 | 261,245 |
| `renderer.js` at `6f7b07ea` | 1,626,105 | 379,705 |
| Gained | 498,958 | 118,460 |

esbuild's metafile of the head's bundle gives 469,797 bytes of the gain to CodeMirror and the packages it brings. `@codemirror/view` gives 337,803 bytes, `@codemirror/state` 120,124, `style-mod` 6,348, `@marijn/find-cluster-break` 3,738 and `w3c-keyname` 1,784. The renderer's own code under `src/renderer` gained 28,839 bytes, and `src/shared` 16. The frame's probe measured three CodeMirror packages, `@codemirror/merge` among them, at 278,029 bytes minified (`frame/design.md` *Grounding* G9). The app takes two of them, unminified.

## Not measured

- A person's start of the app, as `measurements/memory.md` *The kind of start* describes it.
- Monaco. `measurements/editor-component.md` measures it beside CodeMirror 6, and `docs/architecture.md` *The editor component* states the decision that measurement gave.
- The memory with the tab open and a file of 10,000 lines drawn and scrolled through, and the time to draw a file whose row is not in the view's changed files, which list the first 50 files by path.
