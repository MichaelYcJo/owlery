# Phase 1: 1798314459-a-keep-out-line-that-matches-nothing-says-so

## What this phase found

**What phase 2 stands on (H2).** `apps/desktop/src/daemon/idle-patterns.ts` exports these names, and `apps/desktop/src/daemon/included-paths.ts` the reading they take.

- `idleLines(repo, own)` gives `{ lines: IdleLine[], failure: null }`, or `{ lines: [], failure }` with why the lines could not be read. It throws nothing. `repo` is the main checkout, and `own` the text of the person's patterns. An `IdleLine` is `{ line, leavesOut }`: the line as written without its line end, and whether it opens with `!`. It reads the paths itself, so a caller that has read them walks the named folders twice by it.
- `idleAmong(repo, lines, included)` gives the idle lines among `lines`, by a reading already made, and walks no folder. It throws where git fails. `included` is what `readIncluded` gave for the same patterns, or its `keptOut` and `ignored` alone. For the lines of H3, `lines` is `linesOf(own).filter(({ leavesOut }) => leavesOut)`.
- `linesOf(own)` and `readIncluded(repo, own)` stand in `apps/desktop/src/daemon/included-paths.ts`. `readIncluded` gives `{ paths, keptOut, ignored }` and throws where `includedPaths` gives a `failure`. `includedPaths` is `readIncluded`'s `paths` or its failure, so the copy and the take of a ready worktree can call `readIncluded` in its place and hold the reading `idleAmong` takes.
- `idleAmong` asks git one question for each line that starts with `!`, and two more, once, for the repository it asks in, where anything is kept out. Where nothing is kept out it asks none, and each such line is idle.
- `idleSays` words the Save's answer alone, and a work item's view has other words to say.

**Departures from the frame and gaps filled.**

- Gap, read by phase 2's builder and the proofer: the order of the answer and the lists. A Save that sets the patterns to a text sends every client the lists before the reading and its `done` after it, where each other `setRepository` sends `done` first. Settings that a person closes and opens again during a long reading fill their fields from the lists, and would otherwise show the text from before the Save. `apps/desktop/src/shared/protocol.ts` says so at `done`. Judged against `frame/design.md` S11, where the Save stands once the settings close.
- Gap, read by the proofer: the colour of the text in the refusal's place. It stands in `--state-waiting`, the colour the status line has for the same text, and not in a failure's, since S10 has the Save not reported as failed. Judged against `docs/design.md` *Components and their states*.
- The row of R1 that has the comment of `apps/desktop/src/renderer/repository-dialogs.ts#saveSettings` as `stands` was rewritten: what "changed" counts from is now the opening or the last Save that left the settings open.

**Choices taken from the rows `left to the build`.**

- A line whose match stands in a folder nobody can read is told of as idle. The copy of that folder fails and says so.
- A line of white space alone that git would read as a pattern, such as a tab, counts as blank.
- The settings take the answer through the optional `said` of an `Asking` in `apps/desktop/src/renderer/dialog.ts`, and no other dialog has one, so each other dialog closes at every `done`. What the fields held is taken at the press of "Save" and not at the answer, so what the person types while the daemon reads is sent at the next press.
- Further places outside the policy root that stated R1 and were rewritten: `apps/desktop/src/renderer/view/repository-setup.ts#ownField`, the head of `apps/desktop/src/renderer/repository-dialogs.ts`, and the comments of `done` in `apps/desktop/src/renderer/renderer.ts`. The paragraph of `docs/design.md` on the view `settings-setup` said that the setup typed there is not saved, and was rewritten in both editions with *Scope* item 6.

**The phase's runs.** `pnpm run typecheck`, and `node scripts/test-in-electron.mjs <files>` over the files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` lists for the changed paths, `test/citations.test.ts` and `test/file-sizes.test.ts` among them, then `test/setup-approval-window.test.ts` and `test/dialog-keeps-place.test.ts`, and `pnpm --filter @owlery/desktop run screenshots` for the two shots of `settings-setup`. The run on the real path for S1 and S2 is the case "stays open at a save whose line keeps nothing out", which also saves with nothing changed. The work item's `screenshots/` holds the shots.

**Each new case was seen red by a break of what it holds.** The runs were taken from `apps/desktop`. `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the phase's scratch directory.

The first call breaks `apps/desktop/src/daemon/idle-patterns.ts#idleAmong`, `#idleLines` and `#idleSays`, under `test/idle-patterns.test.ts`:

```
agentic mutate src/daemon/idle-patterns.ts --timeout 1200 --replace '      if (line.trim() === "") continue;' '' --replace 'included.keptOut)).size > 0' 'included.keptOut)).size >= 0' --replace 'included.ignored)).length > 0' 'included.ignored)).length >= 0' --replace 'if (!acts) idle.push({ line, leavesOut });' 'if (!acts) idle.push({ line, leavesOut: true });' --replace 'failure: whyOf(error)' 'failure: "" + String(error === null)' --replace 'if (lines.length === 0) return undefined;' '' --tests "<launcher> test/idle-patterns.test.ts --bail 1" --out <out>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (995.1s)
```

The second breaks `apps/desktop/src/daemon/included-paths.ts#notCopied`, `#linesOf`, `#readIncluded` and `#withMatcher`, under the same file. The break of a folder whose content is taken in again survived it. The case "names a folder's line where later ones take in again, file by file, all the folder holds" was rewritten to hold it, and the call after shows it red:

```
agentic mutate src/daemon/included-paths.ts --timeout 1200 --replace '!covers(copied, path) && !parted.has(path)' '!parted.has(path)' --replace '!covers(copied, path) && !parted.has(path)' '!covers(copied, path)' --replace 'line: written.replace(/\r$/u, "")' 'line: written' --replace 'for (const name of step.out) out.add(name);' '' --replace 'await writeFile(file, patterns);' '' --tests "<launcher> test/idle-patterns.test.ts --bail 1" --out <out>
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (60.8s)
```

```
agentic mutate src/daemon/included-paths.ts --timeout 1200 --replace '!covers(copied, path) && !parted.has(path)' '!covers(copied, path)' --tests "<launcher> test/idle-patterns.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (16.0s)
```

The next breaks the seam to `apps/desktop/src/daemon/daemon-repositories.ts#setRepository`: the lists before the reading, the text the reading takes, and the `said` of the answer:

```
agentic mutate src/daemon/daemon-repositories.ts --timeout 1200 --replace '          if (changed) this.broadcastInbox();<line break>          const said' '          const said' --replace 'textOrNone(settings.setupOwn?.patterns)' 'textOrNone(repository.setupOwn?.patterns)' --replace 'said === undefined ? done : { ...done, said }' 'done' --tests "<launcher> test/daemon-person-setup.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (73.6s)
```

Two calls without the flag that stops at the first failure show the cases the calls above stopped before, the daemon's case "keeps a save whose lines cannot be read" and each row of `idleLines`:

```
agentic mutate src/daemon/daemon-repositories.ts --timeout 1200 --replace 'said === undefined ? done : { ...done, said }' 'done' --tests "<launcher> test/daemon-person-setup.test.ts -t 'cannot be read, and says why in the answer'" --out <out>
red: the cases failed against the mutation (exit 1) (255.8s)
```

```
agentic mutate src/daemon/idle-patterns.ts --timeout 1200 --replace 'if (!acts) idle.push' 'idle.push' --replace 'if (!acts) idle.push' 'if (acts) idle.push' --tests "<launcher> test/idle-patterns.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (55.5s)
```

The last three break the window's side in the built app, `apps/desktop/src/renderer/dialog.ts#answered` and `#showAnswer`, `apps/desktop/src/renderer/repository-dialogs.ts#takeSettingsPlan` and its `said`, and the call of `answered` in `apps/desktop/src/renderer/renderer.ts`:

```
agentic mutate src/renderer/dialog.ts --timeout 1200 --replace 'refusal ?? (of.said === undefined ? undefined : said)' 'refusal ?? undefined' --replace 'if (refusal === null) of.said?.();' '' --replace 'toggle("carried-out", carriedOut)' 'toggle("carried-out", false)' --tests "<launcher> test/setup-approval-window.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (473.1s)
```

```
agentic mutate src/renderer/repository-dialogs.ts --timeout 1200 --replace 'ownOpened = ownSent' 'ownOpened = ownNow()' --replace 'showAnswer(SETTINGS, plan.error)' 'SETTINGS.error.textContent = plan.error' --tests "<launcher> test/setup-approval-window.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (86.5s)
```

```
agentic mutate src/renderer/renderer.ts --timeout 1200 --replace 'answered(message.requestId, null, message.said)' 'answered(message.requestId, null)' --tests "<launcher> test/setup-approval-window.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (65.8s)
```

Cases that drive another program:

- `apps/desktop/test/setup-approval-window.test.ts` "stays open at a save whose line keeps nothing out": the text, the open settings and the store read after a mistyped line's Save (lines 229 and 242) stand on the daemon's answer drawn, shown reached by `tellsOf` (228 and 241); the second press of "Save" (230) stands on the button on again, shown reached by `tellsOf` (228); each read of the store after a Save that closes the settings, and each opening after it, stands on the answer that closes them, shown reached by `closed` (231, 237 and 244); the read of the worktree's folder (251) stands on the files copied, shown reached by the wait for the line of the command that runs after the copy (250)
- `apps/desktop/test/setup-approval-window.test.ts` "sends what is typed while a save is answered at the next press": the text typed over a Save (261) stands on that Save sent and unanswered, shown reached by the wait for the message held in the page (260); the next press of "Save" (264) stands on the first answer drawn, shown reached by `tellsOf` (263); "Cancel" (266) stands on the second Save held, shown reached by the wait at 265; the read of the store and of the closed settings (271) stands on the second answer, shown reached by the wait for its line in the status line (270); the read of how the plan's refusal is drawn (278) stands on the refusal drawn, shown reached by the wait at 277
- `apps/desktop/test/daemon-person-setup.test.ts` "answers a save whose patterns hold a line that does nothing" and "keeps a save whose lines cannot be read": the reads of the messages, of the lists a new client is told and of the store stand on the daemon's answer to the Save, shown reached by `answerTo` (223 and 238)
- `apps/desktop/test/screenshots-ready.ts` `ownSettings` and `ownNone`, which the run of `apps/desktop/test/screenshots.test.ts` acts through: what is typed after the Save (81) stands on the answer drawn and on the ready worktree made again, shown reached by the wait at 79 and by `madeAgain` (80); the next view stands on the pattern cleared, the ready worktree made again and the lists drawn, shown reached by `answerTo` (89), `madeAgain` (90) and `pressRefresh` (92)
- none in `apps/desktop/test/idle-patterns.test.ts`: units of the daemon called in the case's own process, whose git ends before the call returns; `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots-views.ts`: one helper exported and one leave step that calls `ownNone`
