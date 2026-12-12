# Phase 2: 1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions

## What this phase found

The phase was built on the frame as `21fe86db` leaves it. Its two correction rows in `frame/plan.md` *Judgments of the run* change phases 3 and 4 alone. The commands below were run in `apps/desktop` unless a path from the repository's top stands in them. `<scratch>` stands for the phase's scratch folder, which no record names.

### Where the frame holds, and where it does not

The frame holds for *Scope* items 4 and 5, H4 and H5. The build found no statement of the frame that HEAD contradicts. The gaps below are places where the frame decides nothing that a reader breaks on.

### Choices and gaps filled

These are for phase 3, the round and the inspector, and for the person who makes the typed run.

- **Gap: how a run takes the replay alone.** H1 says `OWLERY_EDITOR_SCENARIOS` names the scenarios of H2. The replay of H4 is no scenario of H2, and the frame gives no way to run it without the memory's launches. So the variable also takes the name `korean` (`KOREAN` in `editor-measurement.ts`). Where the variable is absent, as in phase 3's command, the replay runs after the memory's launches. `OWLERY_EDITOR_RUNS` does not repeat it. Phase 3's command and a person who measures again read the result. Judged against H1, whose command is unchanged.
- **Gap: one launch for each component.** The phase's *Verified by* cell asks for "the replayed reading of each candidate in one launch". The build reads it as one launch for each candidate. Each bundle sets `window.owleryCandidate`, and a second component loaded into the same page would be read in a page that already ran the first's code and style sheets. So each component's reading comes from a page like the measurement's. Each launch took under 5 s in the runs below.
- **Gap: a Korean launch takes no sample of the memory.** `launch` of `memory.ts` takes a fourth parameter, the seconds of its samples, `SAMPLE_SECONDS` where absent. The replay and the typed run pass none. The samples serve H2's readings, which neither publishes, and each launch would wait 30 s more for them. Judged against the *Alternatives considered* row that keeps `memory.ts` the one home of a launch: no launch is copied.
- **The steps' calls of `korean-pane.ts`.** Its wait between keys moved out of `Typing.replay` into an exported `replaySteps`, which `Typing.replay` now calls with its own check of an ended composition. The body is the one that stood, so the replay of the pane and the replay of the editors keep one rule of how a person's keys are spaced. `korean-input.test.ts`, which replays through `Typing.replay`, passed in the run below.
- **Gap: the order of the events at each ending.** H4 says the order is assumed and the document says so, and names no order. The replay commits the composing syllable and then sends the ending's key, press of the pointer or shortcut. That is the order the fixture's lines "한 글" and "한1" assume for a space and a digit. Where the keyboard leaves the editor, the replay commits nothing, and the browser ends the composition whose element lost the keyboard. The replay's table ends with a sentence that says so, which phase 3's document takes.
- **Gap: the document each item is typed into, and where the composing syllable is read.** Each item is typed into a fresh document of an empty first line and a second line, `OTHER` in `editor-korean.ts`. The second line is where the press of the pointer at its ending lands. A line is typed with its Enter (`withEnter`), as the pane is given it, so it should leave its text and a new line. Its syllable is read while composed at its first whole syllable, the place `korean-input.test.ts` reads the pane's composition at. Each ending leaves composing the syllable the fixture's first line composes before its first commit, 한, by the steps through the last key released before that commit.
- **Gap: the keyboard leaving the editor.** The replay and the typed run both move the keyboard by code to the sidebar's "New work item" button. No key of a person's should move the keyboard out of both components alike, read from their code and not run: CodeMirror's editable bundle binds no Tab, so Tab leaves it as it leaves any field, and Monaco types a tab where its `tabFocusMode` is off, its default. So the typed run asks the person to type the syllable and press nothing else, and moves the keyboard itself half a second after the syllable's last key.
- **Two guards make each of those acts able to fail.** A press of the pointer that does not leave the caret at the end of the second line, and a move that does not give the button the keyboard, each fail the launch. A press that missed would otherwise leave the syllable as it stood, and the ending would read as arrived with no press made.
- **The page's calls.** Each bundle's `window.owleryCandidate` gains `focus()`, `text()` and `caret()`. They add to each bundle's bytes that the table names "the measurement's own code": 1,078 to 1,233 bytes a bundle in the run below. Monaco's `text()` reads the model with `\n` between lines, as CodeMirror's does.
- **Gap: the step in which the person makes a Hanja conversion.** H5 asks two of its three questions of a Hanja conversion and names no step in which the person makes one. So the typed run ends each component with one. The bar asks for 한, Option-Return, a Hanja chosen with Return, then the right arrow, and the run prints the document it left beside the questions. It compares it with nothing. The person reads the result.
- **Gap: where the typed run's record of events goes.** H5 says the run records the events the typing produced, and not where. The run writes them, with the document each item left, into `record.json` in a new folder under the system's temporary folder, and prints its path. The person and whoever reads the typed readings into the document read it.
- **Gap: what a failed line does to a run.** A line or an ending that reads otherwise than expected is a reading for H3 (1), and no failure of the run. So neither the replay's case nor the typed run's fails for it. Each fails where the harness fails: a launch that leaves a process, a guard above, a load the page's policy refused or an error the page did not catch. The pane's typed run fails on a failed line, since there the line is a regression of the product.
- **Gap: how the typed run knows an item is typed.** It notes the page's events from the document's capture phase, and the events of the `EditContext` that Monaco's element holds, since the page sees no composition event in Monaco (G8). It reads the document 300 ms after the key or the press that ends the item. It asks for an item once more where the document read otherwise, as the pane's typed run does for a line. Each wait for a person's act is bounded at 600 s, the pane's typed run's bound for a line.
- **The layer of each new test file.** `editor-korean.test.ts` is `logic`, and `editor-typed.test.ts` is `app`.

### What the next phases need

- Phase 3's command runs the replay after the memory's launches and prints `koreanTable` after the bytes table, under the line of the date and the commit.
- In the trial runs below, every line and ending arrived in both components, and the composing syllable stood in the document while composed in both. These are a trial and not phase 3's reading.
- `editor-korean.ts` exports `OTHER`, `documentOf`, `Act`, `EndsAt`, `KoreanItem`, `committedBy`, `koreanItems`, `replaysOf`, `typedRunning`, `TEXT`, `FRESH`, `LEAVE`, `KoreanRead`, `replayed`, `drawEditable`, `placed`, `replayKorean`, `shown`, `koreanTable`, `EditorNoted`, `NOTE`, `endedBy`, `HANJA`, `barOf`, `TypedResult`, `QUESTIONS` and `typedVerdicts`. `editor-measurement.ts` now exports `KOREAN`, `PLACE` and `loadOf`, and `korean-pane.ts` exports `replaySteps`.
- No party of the run has typed into either component. The typed run is row Q1 of `frame/questions.md`, and `gaps.md` *Not verified* names who takes it.

### Seen red, mutation runs, and the runs of the phase

Each unit of `editor-korean.ts` that a case of `editor-korean.test.ts` reaches was broken one at a time:

```
agentic mutate test/editor-korean.ts --replace 'step.text === "\r" ? "\n"' 'step.text === "\r" ? "\r"' --replace 'step.type === "compose" && SYLLABLE.test(step.text)' 'step.type === "compose"' --replace 'committedBy(composing.slice(0, -1))' '""' --replace 'expected: `${line.text}\n`' 'expected: line.text' --replace 'before.findLastIndex((step) => step.type === "keyUp") + 1' 'before.length' --replace 'if (composed === undefined || !SYLLABLE.test(composed.text)) throw' 'if (composed === undefined) throw' --replace 'slice(0, imeKeys.length)' 'slice(0, imeKeys.length + 1)' --replace 'acts: [{ type: "leave" }]' 'acts: [commit, { type: "leave" }]' --replace 'after: " ", then' 'after: "", then' --replace 'keyDown(imeKeys.at(-1)?.code ?? "")' 'keyDown(imeKeys[0]?.code ?? "")' --replace 'measuring(env) && planOf(env).korean' 'planOf(env).korean' --replace 'env.OWLERY_EDITOR_TYPED === "1"' 'env.OWLERY_EDITOR_TYPED !== "0"' --replace 'document.endsWith(tail) ?' 'false ?' --replace 'read.read === read.expected ? "yes"' 'read.read !== read.expected ? "yes"' --replace 'read.composed === read.whileComposing ? "yes"' 'true ? "yes"' --replace 'read.whileComposing === null ? "not read' 'false ? "not read' --replace '&& event.inEditor' '' --replace 'Boolean(event.meta) === endsAt.meta' 'true' --replace 'again ? ", once more' 'false ? ", once more' --replace 'does[0]?.toUpperCase()' 'does[0]' --replace 'result.expected !== null && result.read !== result.expected' 'result.read !== result.expected' --replace 'hanja === undefined ? []' 'true ? []' --replace 'if (first === undefined) throw' 'if (false) throw' --replace 'expected: syllable + after' 'expected: syllable' --tests "node scripts/test-in-electron.mjs test/editor-korean.test.ts --bail=1"
agentic mutate: 24 mutants, 23 red, 1 SURVIVED, 0 with no verdict (20.4s)
```

The survivor was mutant 6, the refusal of a first line whose syllable before its first commit is a lone consonant. `a0d247951` added that case, and the same mutant was then seen red:

```
agentic mutate test/editor-korean.ts --replace 'if (composed === undefined || !SYLLABLE.test(composed.text)) throw' 'if (composed === undefined) throw' --tests "node scripts/test-in-electron.mjs test/editor-korean.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (1.9s)
```

The name `korean` of `planOf` in `editor-measurement.ts`, the guard of acceptance row A2 among it:

```
agentic mutate test/editor-measurement.ts --replace '[...EDITOR_SCENARIOS, KOREAN]' '[...EDITOR_SCENARIOS]' --replace '(name) => name !== KOREAN && ' '(name) => ' --replace 'korean: names.includes(KOREAN)' 'korean: true' --replace '(name): name is EditorScenario => name !== KOREAN' '(name): name is EditorScenario => true' --tests "node scripts/test-in-electron.mjs test/editor-korean.test.ts test/editor-measurement-plan.test.ts --bail=1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.0s)
```

The two guards of the built app, the press of the pointer and the move of the keyboard, each broken against the replay's case:

```
agentic mutate test/editor-korean.ts --replace 'x: last.right + 4' 'x: last.left - 200' --replace 'getElementById("new-work-item")' 'getElementById("editor-candidate")' --tests "env OWLERY_BACKGROUND=1 OWLERY_MEASURE_EDITORS=1 OWLERY_EDITOR_SCENARIOS=korean node scripts/test-in-electron.mjs test/editor-measurement.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (22.6s)
```

`agentic mutate` prints no failing line, so each break was also made by hand with the `Edit` tool, run with `OWLERY_BACKGROUND=1 OWLERY_MEASURE_EDITORS=1 OWLERY_EDITOR_SCENARIOS=korean node scripts/test-in-electron.mjs test/editor-measurement.test.ts`, and edited back. The first printed `Error: the press of the pointer at 62, 118.375 did not put the caret of CodeMirror 6 at the end of the line that reads "the other line of the document the Korean is typed into"`, and the same for Monaco. The second printed `Error: the "New work item" button did not take the keyboard`. `git status --porcelain` printed nothing after both.

The default seconds of `memory.ts`'s `launch`, against a memory scene:

```
agentic mutate test/memory.ts --replace 'at: readonly number[] = SAMPLE_SECONDS' 'at: readonly number[] = []' --tests "env OWLERY_BACKGROUND=1 OWLERY_MEASURE_MEMORY=1 OWLERY_MEMORY_RUNS=1 OWLERY_MEMORY_SCENARIOS=inbox node scripts/test-in-electron.mjs test/memory.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (34.8s)
```

No mutation run was taken over the other units that only the built app reaches: `replayed`'s reads, the save shortcut's keys, `replayActs`, `drawEditable`, `placed`, the typed run's flow in `editor-typed.test.ts`, and the loop of `launch` over the seconds it is given. What they produce is the table a person reads and what a person types into, which no case asserts. `gaps.md` *Not done* holds this decision. `replaySteps` is the body that stood in `Typing.replay`, moved, and `korean-input.test.ts` ran it.

The runs at `a0d247951`, each typed in one call:

- `pnpm run typecheck` exited 0.
- `pnpm run test:unit` exited 0: `Test Files  413 passed | 2 skipped (415)`.
- The built-app files `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths other than `apps/desktop/package.json`, with `records-dialog.test.ts`, which `scripts/suite-reads.mjs` names as a reader of `apps/desktop/package.json`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 21 files>` exited 0, with `Test Files  17 passed | 4 skipped (21)`. The skipped files are `editor-typed.test.ts`, `editor-measurement.test.ts`, `memory.test.ts` and `launch.test.ts`, each without its variable, so each started no app and fetched no package (A2). `<scratch>/app-files.txt` held the list.
- The real path of the phase's *Verified by* cell, for A7: `OWLERY_BACKGROUND=1 OWLERY_EDITOR_SCENARIOS=korean pnpm run measure:editors` exited 0, with `Tests  2 passed (2)`, one launch for each component of 5.3 s and 5.4 s. It printed `Measured 2026-12-12 on macOS 26.5, Electron 45.3.3, at commit a0d247951.` and the replay's table, whose 36 rows each read `yes` in both columns. After it, `dist/` held no `candidates` folder.
- The changed built-app file, slowed once: `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 OWLERY_MEASURE_EDITORS=1 OWLERY_EDITOR_SCENARIOS=korean node scripts/test-in-electron.mjs test/editor-measurement.test.ts` exited 0: `Tests  2 passed (2)`.
- The added built-app file, slowed once: `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/editor-typed.test.ts` exited 0: `Tests  1 skipped (1)`. Its one case needs a person, so this run reached none of it.
- `launch` with its default seconds, at a memory scene: `OWLERY_BACKGROUND=1 OWLERY_MEMORY_RUNS=1 OWLERY_MEMORY_SCENARIOS=one pnpm run measure:memory` exited 0: `Tests  1 passed (1)`, with samples at 20, 25 and 30 s.

`node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths prints every test file of the suite, since `apps/desktop/package.json` is among them. The phase's change there is the line of the script `editors:typed`, and `build.mjs` reads only `version` from that file. The other built-app files were not run, and `gaps.md` *Not done* holds why.
