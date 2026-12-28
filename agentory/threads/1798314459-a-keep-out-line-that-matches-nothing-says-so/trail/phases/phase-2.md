# Phase 2: 1798314459-a-keep-out-line-that-matches-nothing-says-so

## What this phase found

**Departures from the frame.**

- The `said` of H1 is absent in one more case: where the repository holds other patterns than the Save set, once their lines are read. A later Save then changed them, and the text would be of lines the repository no longer holds. The orchestrator asked for it in the phase's spawn. `apps/desktop/src/daemon/daemon-repositories.ts#setRepository` decides it by the stored patterns after the reading, so a later Save that sets another field alone leaves the text. H1 of `frame/design.md` does not hold this case. Judged against S11, where the text is of the Save that stands.

**Gaps filled, each read by the proofer.**

- Git can fail for the question about the lines alone, after the paths were read. The copy stands, the setup's state and failure are what they are without the question, the field is absent, and the daemon's log says why. Judged against S15, and against S18, which has a setup fail where the paths cannot be read.
- `docs/design.md` *Components and their states* had no row for the section "Setup" of a work item's view, which the last row of `## Rule changes` writes into. The rule stands in a row of its own, after "A setup's text", in both editions.
- A refused plan that comes after a Save's answer stands under the answer, on a line of its own and in the answer's colour. The spawn left the choice between both texts and the answer alone. Both are kept, since the refusal says why the settings list no base. The same holds after a refused Save, whose refusal stands above the plan's. `apps/desktop/src/renderer/repository-dialogs.ts#takeSettingsPlan` decides it by the text the settings show when the refusal is drawn.

**Choices taken from the rows `left to the build`.**

- `apps/desktop/src/daemon/included-paths.ts#includedPaths` gives its whole reading beside the paths, so the lines are judged by the reading the copy went by, and at a take by the reading that compared the ready worktree. No named folder is walked twice.
- A line in the section is shown as the row "A setup's text" has it, which takes off white space at the line's end. A line that is idle for a tab at its end reads there as one without it.
- Places outside the policy root that stated R2 and stand in no row of the frame's table: the heads of `apps/desktop/src/daemon/idle-patterns.ts` and `apps/desktop/src/daemon/included-paths.ts`, the comments of `apps/desktop/src/daemon/worktree-setup.ts#beginSetup`, `apps/desktop/src/daemon/ready-worktree.ts#take` and `apps/desktop/src/daemon/ready-made-from.ts#filesNow`, and the comment of `createWorkItem` in `apps/desktop/src/shared/protocol.ts`.

**The phase's runs.** `pnpm run typecheck`. `node scripts/test-in-electron.mjs <files>` over the files of the layers `logic`, `process`, `daemon` and `pty` that name a changed module, unit, field or message, and those that read `docs/architecture.md`, `docs/design.md` or `index.html`, with `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/screenshot-command.test.ts`, and `test/daemon-archived-issue.test.ts`, `test/daemon-inbox-reads.test.ts` and `test/daemon-ledger-export.test.ts`, whose cases count git's processes. The other files that `node apps/desktop/scripts/tests-reading.mjs` lists for the changed paths were not run, and are the broad run's. Then `test/setup-approval-window.test.ts`, whose case "stays open at a save whose line keeps nothing out" is the run on the real path for S13, `pnpm --filter @owlery/desktop run screenshots`, whose two shots of `setup-failed` stand in the work item's `screenshots/`, and `node scripts/documents-check.mjs`.

One case failed in the run of the many files and passed when its file ran again: `apps/desktop/test/daemon-ready-worktree.test.ts` "removes at its start a ready worktree that no file of the keeper names". Its poll runs `git worktree list`, which ended with `fatal: Invalid path '<repo>/.git/worktrees': No such file or directory`, and the poll does not take a failure of git as "not yet". The likely cause is that git took away that folder with the last worktree while the poll read it. The work changes neither the case nor its helpers.

**Each new case was seen red by a break of what it holds.** The runs were taken from `apps/desktop`. `<launcher>` is `node scripts/test-in-electron.mjs`, `<out>` a folder of the phase's scratch directory, and `<line break>` a line break inside an argument.

The first call breaks `apps/desktop/src/daemon/idle-patterns.ts#idleKeepOuts`:

```
agentic mutate src/daemon/idle-patterns.ts --timeout 1200 --replace 'linesOf(own).filter(({ leavesOut }) => leavesOut);<line break>  if (lines' 'linesOf(own);<line break>  if (lines' --replace 'return idle.length === 0 ? {} :' 'return' --replace '    console.error(`which lines' '    throw error; console.error(`which lines' --replace '    console.error(`which lines of the files to copy of ${repo} keep nothing out could not be told: ${whyOf(error)}`);' '' --tests "<launcher> test/idle-patterns.test.ts --bail 1" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (21.0s)
```

The next breaks the take of a ready worktree, by the field left out and by the lines judged as they stood at the making:

```
agentic mutate src/daemon/ready-worktree.ts --timeout 1200 --replace 'takenReady: true, ...idle }' 'takenReady: true }' --replace '{ commit, ...now.files }' '{ commit, ...made }' --tests "<launcher> test/ready-worktree-person.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.6s)
```

The next three break `apps/desktop/src/daemon/worktree-setup.ts#beginSetup`, `#setupOf` and `#isWorktreeSetup`. The break of `#setupOf` survived the first of them, under the daemon's cases, and the second shows it red under the case of `test/repositories.test.ts` that reads a stored setup back:

```
agentic mutate src/daemon/worktree-setup.ts --timeout 1200 --replace 'failure: copy.failure, ...idle };' 'failure: copy.failure };' --replace 'await copyPaths(repo, worktree, included, CLONE)' '{ copied: [], copiedCount: 0, failed: [], failure: null }' --replace '...(idleKeepOuts === undefined ? {} : { idleKeepOuts: [...idleKeepOuts] })' '' --tests "<launcher> test/daemon-person-setup.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (41.3s)
```

```
agentic mutate src/daemon/worktree-setup.ts --timeout 1200 --replace '...(idleKeepOuts === undefined ? {} : { idleKeepOuts: [...idleKeepOuts] })' '' --tests "<launcher> test/repositories.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (3.9s)
```

```
agentic mutate src/daemon/worktree-setup.ts --timeout 1200 --replace ' && value.idleKeepOuts.every((line) => typeof line === "string")' '' --replace '(Array.isArray(value.idleKeepOuts) && value' '(value' --tests "<launcher> test/repositories-file.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

The next breaks the answer of an overtaken Save, once by a text that is always sent and once by one that never is:

```
agentic mutate src/daemon/daemon-repositories.ts --timeout 1200 --replace '.patterns === patterns ? idleSays(idle) : undefined' '.patterns !== null ? idleSays(idle) : undefined' --replace 'personSetupOf(this.store.repository(message.id)?.setupOwn).patterns === patterns' 'this.store.repository(message.id) === null' --tests "<launcher> test/daemon-person-setup.test.ts -t 'later save changed'" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.1s)
```

The last three break the window's side: the section's words, and, in the built app, the refusal of the plan and the drawing of the section:

```
agentic mutate src/renderer/view/facts.ts --timeout 1200 --replace '`"${shownText(line)}"`' '`"${line}"`' --replace 'lines.length === 1 ? '"'"'This line' 'lines.length > 1 ? '"'"'This line' --replace 'if (lines.length === 0) return "";' '' --tests "<launcher> test/view-facts.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.0s)
```

```
agentic mutate src/renderer/repository-dialogs.ts --timeout 1200 --replace 'if (said === "") showAnswer(SETTINGS, plan.error);<line break>      else showAnswer(SETTINGS, `${said}\n${plan.error}`, classList.contains("carried-out"));' 'showAnswer(SETTINGS, plan.error);' --replace '${plan.error}`, classList.contains("carried-out"))' '${plan.error}`)' --tests "<launcher> test/setup-approval-window.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (38.4s)
```

```
agentic mutate src/renderer/shared.ts --timeout 1200 --replace '...(setup.keptNothing ? [part("setup-says kept-nothing", setup.keptNothing)] : []), ' '' --tests "<launcher> test/setup-approval-window.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (50.7s)
```

**The search for each fact the change removed or changed.**

What the setup kept with a work item holds, and what the section "Setup" says, by the two commands of R2 and one more:

```
git grep -n -E "the setup.s other fields are|What the daemon did to set up a work item|The \"Setup\" section of a work item, or nothing|What the \"Setup\" section of the preview|A copy of a setup with only|with every field of the protocol" -- apps/desktop/src
git grep -n -E "view (says|shows) what was copied|its view says|작업 화면은 무엇을" -- docs README.md README.ko.md
git grep -n -i -E "(names|says|holds|lists|shows) (what|the paths|each path|the files).{0,30}cop(ied|y)" -- apps docs README.md
```

- `apps/desktop/src/daemon/worktree-archive.ts` stands: it says what a deleted work item's archive kept.
- `apps/desktop/test/view-facts.test.ts` "lists the paths that were not copied with why" stands: the case holds as it did.

What `includedPaths` and `filesNow` give, and which way a new worktree's files are copied:

```
git grep -n -E "includedPaths|filesNow|copyIncluded" -- . ':!agentory/threads/1798314459*'
```

- `apps/desktop/measurements/ready-worktree.md` stands: it states a measurement of its date.
- `apps/desktop/src/daemon/included-paths.ts`, at `Included` and at `readIncluded`, and `apps/desktop/src/daemon/worktree-setup.ts`, at `copyIncluded`, stand: which paths are given did not change.
- `apps/desktop/src/daemon/ready-made-from.ts`, at `madeFromNow`, and `apps/desktop/src/daemon/ready-worktree.ts`, at its import, its making and its reading at a take, stand: they name the units by names that did not change.
- `apps/desktop/test/included-paths.test.ts`, `apps/desktop/test/worktree-setup.test.ts` and `apps/desktop/test/screenshots-app.ts` stand: their calls read the paths, the failure and the copy as before.

What the settings show at a refused plan after a Save:

```
git grep -n -E "takeSettingsPlan|settings-error" -- . ':!agentory'
```

- `apps/desktop/src/renderer/renderer.ts` and `apps/desktop/src/renderer/index.html` stand: they call the unit and hold the element.
- `apps/desktop/src/renderer/app-settings.ts`, `apps/desktop/test/settings-budgets.test.ts`, `apps/desktop/test/terminal-basics.test.ts` and `apps/desktop/test/work-item-form-choice.test.ts` stand: they are of the app's own Settings dialog.
- `apps/desktop/test/screenshots-ready.ts` and the other cases of `apps/desktop/test/setup-approval-window.test.ts` stand: they wait for an answer with no refusal of the plan after it.

What the view `setup-failed` shows, and the names moved in the tests:

```
git grep -n -E "HOLD_SAVES" -- . ':!agentory'
git grep -n -E "MISTYPED|setup-failed" -- . ':!agentory'
```

- `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.ts` and `apps/desktop/test/screenshots.test.ts` stand: they name the view and its files, and list nothing of what the section holds.

Cases that drive another program:

- `apps/desktop/test/setup-approval-window.test.ts` "stays open at a save whose line keeps nothing out": the text, the open settings and the store read after a mistyped line's Save (230 and 249) stand on the daemon's answer drawn, shown reached by `tellsOf` (229 and 248); the second press of "Save" (231) stands on the button on again, shown reached by `tellsOf` (229); each read of the store after a Save that closes the settings, and each opening after it, stands on the answer that closes them, shown reached by `closed` (232, 244 and 251); the read of the first worktree's folder (239) stands on the files copied, shown reached by the wait for the setup's line in the view (238); the read of the second one's (258) stands on the files copied, shown reached by the wait for the line of the command that runs after the copy (257)
- `apps/desktop/test/setup-approval-window.test.ts` "sends what is typed while a save is answered at the next press": the text typed over a Save (268) stands on that Save sent and unanswered, shown reached by the wait for the message held in the page (267); the next press of "Save" (271) stands on the first answer drawn, shown reached by `tellsOf` (270); "Cancel" (273) stands on the second Save held, shown reached by the wait at 272; the read of the store and of the closed settings (278) stands on the second answer, shown reached by the wait for its line in the status line (277); the read of how the plan's refusal is drawn (285) stands on the refusal drawn, shown reached by the wait at 284
- `apps/desktop/test/setup-approval-window.test.ts` "keeps the answer to a save above the refusal of the plan that comes after it": the Save (303) stands on the plan asked and unanswered, shown reached by the wait for the message held in the page (300); the read of the answer (305) and the plan let go (308) stand on the answer drawn, shown reached by `tellsOf` (304); the read of both texts and their colour (310) stands on the refusal drawn, shown reached by the wait at 309
- `apps/desktop/test/daemon-person-setup.test.ts` "says nothing of the lines of a save whose patterns a later save changed": the later Save (252) stands on the first one's lines being read, shown reached by the wait for the file the stand-in git writes (251); git let go on (254) stands on the later Save stored, shown reached by the wait for the lists that hold what it set (253); the reads of the first answer (259 and 260) stand on it, shown reached by `answerTo` (250)
- `apps/desktop/test/daemon-person-setup.test.ts` "names in a work item's setup the keep-out line whose file was renamed since its save": the rename of the file (278) stands on the first work item's files copied, shown reached by `made` (275); the reads of the second one's setup and worktree (280 and 281) stand on its creation, shown reached by `made` (279); each read of the setup after a run again (287 and 289) stands on that run ended, shown reached by `answerTo` (283)
- `apps/desktop/test/ready-worktree-person.test.ts` "names, of the keep-out lines at the take": the change of the file (144 and 145) and the take (147) stand on the worktree ready, shown reached by `reaches` (143); the end of the setup's command (142) stands on its start, shown reached by `startOf` (142)
- `apps/desktop/test/screenshots-views.ts` `show["setup-failed"]`, which the run of `apps/desktop/test/screenshots.test.ts` acts through: the shot stands on the section drawn with the line, shown reached by the wait at 483
- none in `apps/desktop/test/idle-patterns.test.ts`: units of the daemon called in the case's own process, whose git ends before the call returns; `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/repositories-file.test.ts`: the store and its file read in the case's own process; `apps/desktop/test/view-facts.test.ts`: the section's words, a unit with no program; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-ready.ts` and `apps/desktop/test/screenshots-scene.ts`: a field of the stored scene and a constant that moved
