# Review round 2: 1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions

```iadd
target: 1898b059, fixes 436928ea..1898b059
```

This is a verifying round. It read `trail/rounds/round-1.md` first, then issue #1082, then the range's own commits (`git log --no-merges -p 436928ea..1898b059 ^origin/release/v0.7.0`) and the merge `423c9cf0`, and only then the work item's other records. The merge brings in #1200's text, which this round does not review. That text changes `version` of `apps/desktop/package.json` and the inspection workflow's pin, and adds #135's records and `apps/desktop/measurements/ready-worktree.md`. `git show --remerge-diff 423c9cf0` prints no conflict hunk. This work item's diff and records were then held against the merged tree. The round ran in a `git clone --no-local` of the branch at `1898b059` with its own `pnpm install`.

Carried from round 1 and not established again: the reading of `endingItems` in `apps/desktop/test/editor-korean.ts`, in which seven of the eight endings commit the syllable before their act (opened again at the target, unchanged); and round 1's judgment of each `unreached` export, which this round reopened only for the files the fix range changed. Every verdict below is this round's own.

## Findings

No finding. Every close of round 1 holds at the target, and the fix range adds no defect this round found.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `docs/architecture.md:667` and `docs/architecture.ko.md:667` now say that each line arrived, and that each ending arrived in an order of events the replay assumed. They say the replay committed the syllable before the act in seven of the eight endings, and that only the keyboard leaving the editor ended a composition still open. That matches `endingItems` (`apps/desktop/test/editor-korean.ts:98-107`): every ending but "the keyboard leaving the editor" sends `commit` first (read). The lead of `apps/desktop/measurements/editor-component.md:3` says the same, and points to the sentence under the Korean table (`:208`), which already said so. `git grep -n -i -E "ending|endings"` over `docs/architecture.md`, `docs/roadmap.md`, `apps/desktop/measurements/editor-component.md` and `README.md` printed `:3`, `:42`, `:208`, `:230`, `:242` and `:277` of the measurement and `docs/architecture.md:667` (executed). `:42` says the endings are replayed, `:230` that their order is assumed, `:242` that each ending arrived and `:277` what a person's typing reads. None says an ending met an open composition. The search is a sample, since a statement in other words escapes it, and the round read each sentence of the section and of the measurement's lead for the fact. `node scripts/documents-check.mjs` passed (executed).

```iadd
confirms: round-1#2
```
What holds: CodeMirror's four core packages are now read beside `@codemirror/state` and `@codemirror/view` in the app's install (`apps/desktop/test/editor-candidates.ts:59-69`, `:154-157`). `unpinned` now names a pin outside a caret or exact range, and a range of any other form (`:275-302`). `prepareCandidates` refuses on either (`:375`). The fix replaced a mechanism, the four constants. The `answer:` lists what those handled: an install that holds those versions, which the fix keeps, and an install that holds others, which is the defect it drops. That list is whole, since constants decide on no input. The case "is pinned at the versions the app's install resolves beside ..." (`apps/desktop/test/editor-candidates.test.ts:192-205`) holds the kept item by Node's own lookup, which is an oracle apart from `installedBeside`. The `answer:` names the three mutants that survived the fix's mutation run: `m >= major`, `n >= minor` and `p > patch`. The round ran them again, with a mutant that drops the exact-range refusal, one that lets an unreadable range through `unpinned`, and one that reads the first `node_modules` of the real folder in place of the last. All six turned `editor-candidates.test.ts` red (executed, *Probes*). The probe over the packages cached by the build's run found each package at the version `CANDIDATES` pins at the target, and `unpinned` named nothing for either candidate (executed, *Probes*). The four core versions the install resolves, 1.0.4, 1.0.7, 4.1.5 and 2.2.8, are the constants the fix replaced and the versions `pnpm-lock.yaml` holds (executed).

```iadd
confirms: round-1#3
```
What holds: the case "measures $scenario, run $run" (`apps/desktop/test/memory.test.ts:41`) asserts that a scenario of the Changes tab hands back its read. The round ran the break of round 1 again: `measure` handed `launch` an `after` that answers nothing (`apps/desktop/test/memory.ts:622`). The run turned `memory.test.ts` red at the new line, with `AssertionError: the Changes tab's read, which `launch` hands back from `after`: expected undefined to be defined` (executed, *Probes*). The new line reads a value `measure` returns after `launch` has awaited `after` (`memory.ts:689`), so it stands on no state the app reaches later in its own time (`skills/code-review/when-a-case-acts.md`, read).

```iadd
confirms: round-1#4
```
What holds: the row "Finding text in the file" (`apps/desktop/measurements/editor-component.md:262`) now says the window's `renderer.js` holds `@codemirror/state` and `@codemirror/view`, and that `crelt` would join it. `git grep -n crelt -- apps/desktop/measurements docs` printed `:11` and `:48`, the versions fetched, and `:262` (executed). The renderer that this round's built-app run built holds no `crelt`. `grep -c crelt dist/renderer.js` printed `0`, and the packages of `dist/renderer.js.map` are `@codemirror/state`, `@codemirror/view`, `@marijn/find-cluster-break`, `style-mod`, `w3c-keyname`, the `@xterm` packages and `src` (executed in `apps/desktop`).

What matched: whether the numbers stand without a new run of phase 3, by the `chosen` row of `frame/plan.md` *Alternatives considered* that reads the numbers again only where a fix changes what a scenario does or reads. None of the fixes does. The pins resolve to the versions the published run fetched, and the new range check refuses nothing over the cached packages (the probe above, executed). The same packages give the same bundles. `memory.test.ts` gains an assertion that reads nothing new from the app. The merge changes only the app's `version` among the files the app is built from (`git diff --stat 10c2781f 423c9cf0`, executed), and the document names the commit it measured, `2f61fd04`. So the fix pass's account, that the pins resolved to the same versions and the bundles to the same bytes, holds, and no reading changes.

What matched: whether the change still does what the issue asks after the merge. Neither *Open decisions* table of either edition holds a decided row (the first search of G12 exited 1, executed), and the documents' leg passed (executed). The merged tree changes no sentence of `docs/` that this work's section or rows stand on (`git diff --stat 10c2781f 423c9cf0`, executed).

What matched: whether the tests protect the seams the fix diff touches. The fix diff splits no module and removes, moves or narrows no case. It changes the wiring of `dependenciesIn` into `unpinned`, which only the measurement's run reaches, and the build's run at `cabd0d93` took it. The round broke the one seam a case now holds, finding 3's wiring of `after` (*Probes*).

The file-size notice: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so it names no file to judge (executed).

Case candidates, each line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` (executed):

- `gated` `editor-measurement.test.ts:18`: stands. It is the measurement, which `pnpm run measure:editors` runs and which takes a launch of two apps for each case.
- `gated` `editor-typed.test.ts:75`: stands. It is a person's run at a Korean input source (Q1), which no agent's run can take.
- `unreached` `editor-candidates.test.ts` (file): stands. Its subject is the harness's fetch, pins and range check in `apps/desktop/test`, and it runs in the `logic` layer of every suite run. The six mutants of this round turned it red.
- `unreached` exports `BUNDLES`, `SETUPS`, `FileKind`, `packageOf` and `Package` of `editor-candidates.ts`; `replayed`, `Act`, `KoreanItem` and `QUESTIONS` of `editor-korean.ts`; `EditorRead`, `EditorMeasured`, `stepsOf`, `COMPONENT_SCENARIOS`, `ComponentScenario`, `EDITOR_SCENARIOS`, `EditorScenario`, `KOREAN`, `Launch` and `OpenedFile` of `editor-measurement.ts`; `Repository` and `Launched` of `memory.ts`: each stands. `grep -c -w` of each name in its own module printed 2 or more, so each is used past its declaration, and no code is dead. Only the `export` reaches no other file. The new export `inRange` is reached by its cases and is not listed.

Round 1's `paired` line, `editor-measurement.test.ts:46` with `memory.test.ts:38`, is no longer printed, since finding 3's assertion made the two bodies differ.

The name of the case at `apps/desktop/test/editor-candidates.test.ts:193`, and the comments at `apps/desktop/test/editor-candidates.ts:60-63` and `:138-140`, say that the window's `renderer.js` holds the core packages pinned beside `@codemirror/view`. Of those, `crelt` stands in no build of the renderer (finding 4), and the case checks only the versions. That is a name and comments that claim more than the code pins. No step reads them, so they are no finding.

## Nits

| What differs | Location |
|---|---|
| The `why:` line says that on 2026-12-12 `agentory/threads` on the release branch held this work item's directory alone. At the cut it held no directory, and since the merge of #1200 it holds #135's, whose `## Rule changes` is `nothing`. The conclusion, that no unsettled `## Rule changes` names a section this work moves, holds at the merged tree | `agentory/threads/1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the lint and the whole suite at the target. The round ran only the files named in *Probes*, so the suite stands `unverified` (contract rule 2) | the broad gate | the orchestrator |
| Korean typed by a person into both components, and whether the order the replay assumes at each ending is the order a macOS Korean input source sends (acceptance row A8) | `apps/desktop/test/editor-typed.test.ts`, `pnpm --filter @owlery/desktop run editors:typed` | a person, as Q1 names |
| Whether the pull request carries `Closes #1082` while row Q1 stands open, which round 1 left to the orchestrator, and which the fix range does not change | `routing.md` *Why this way*, `frame/questions.md` Q1 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/editor-candidates.test.ts test/editor-korean.test.ts test/editor-measurement-plan.test.ts` in `apps/desktop` | exit 0: 3 files, 29 cases passed |
| `agentic mutate test/editor-candidates.ts` with six `--replace` pairs: `m === major` to `m >= major`; `n === minor` to `n >= minor` and `p >= patch` to `p > patch` in the branch of a zero major; the exact-range refusal removed; `fits === true` to `fits !== false` in `unpinned`; `lastIndexOf("node_modules")` to `indexOf` in `installedBeside`; `--tests "node scripts/test-in-electron.mjs test/editor-candidates.test.ts"` | `agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (5.6s)` |
| `test_tmp_pins.test.ts`, a probe of the `logic` layer run once in the clone: for each candidate, `unpinned` over the `package.json` files of the packages the build's run cached, and each cached package's version beside the pin. Its first start was refused by the suite's config for a missing layer line and ran no case | exit 0: every cached version equals its pin, CodeMirror's core at 1.0.4, 1.0.7, 4.1.5 and 2.2.8, and `unpinned` printed no line for either candidate. The file was removed after the run |
| `agentic mutate test/memory.ts --replace "await launch(STEPS[scenario], start, changesRead);" "await launch(STEPS[scenario], start, async () => undefined);" --tests "env OWLERY_BACKGROUND=1 OWLERY_MEASURE_MEMORY=1 OWLERY_MEMORY_SCENARIOS=changes-open OWLERY_MEMORY_RUNS=1 node scripts/test-in-electron.mjs test/memory.test.ts"` in `apps/desktop` | `red: the cases failed against the mutation (exit 1) (144.0s)`. The failing line is the new assertion, `expected undefined to be defined`. `agentic mutate` restored the file |
| `node scripts/documents-check.mjs`, and the first `git grep` of G12, at the repository's top | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."; the search exited 1 with no line |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` | exit 0 each; the lines judged under *Confirmations* |
| `grep -c crelt dist/renderer.js`, and `node -e` listing the package of each source of `dist/renderer.js.map` under `node_modules/`, in `apps/desktop` after the built-app run | `0`; the packages named under `confirms: round-1#4` |
| `git status --porcelain` in the clone after every edit was restored | no line |
