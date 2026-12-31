# Phase 13: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The line of a check, in its final forms** (`apps/desktop/src/daemon/gate-where.ts#ranWhere`). It is one line, directly above the run block, and always opens with the words of phase 6 (`#RAN_IN_WORKTREE`). A reader that matches the line, as #724's in 0.24.0, takes one of four:

```
<phase 6's words>
<phase 6's words> Owlery read the files git ignores before and after each stage whose session may write, and none was new, changed or gone.
<phase 6's words> While a stage whose session may write ran, files git ignores changed: in `node_modules/`, `node_modules/dep/index.js` changed; in `dist/`, 40 new, 2 changed and 1 gone. Owlery compared each file's times, size and number, not its text, so this does not say who wrote a file or whether its text differs.
<phase 6's words> Owlery did not read the files git ignores before and after the build of phase 1 and the fix pass of round 2, so what changed among them then is not known.
```

- The third and the fourth can stand together, in that order, with a space between them.
- The first and the second name nothing (`#namesNothing`): the inspection's prompt names no rule for them and the record of decisions gets no entry.
- A file that git ignores by itself, in no folder ignored whole, stands under "in no folder that git ignores whole, `.env.local` new".
- After ten folders comes "in 2 more folders, 3 new and 1 changed". After five stages comes "and 2 more".
- The first form stands where no session that may write is listed: a work item whose person built it, under a module that only inspects, and each run of a pane's chain command, which reads nothing.

**What a read costs.** A prototype of the list and the walk, run before the rest was built, took 0.2 s here, so the frame's place for it stands. These are the built module's numbers. A read is git's list and a walk of the disk in a thread, once before and once after each session of a frame, a build and a fix pass. It ran on this repository's worktree with 10,078 ignored files and on a made one with 100,000, under Node.js on the owner's Mac at a load of 34 to 37:

| | 10,078 files | 100,000 files |
|---|---|---|
| One read, from the ask to the answer | 0.27 to 0.41 s, the first 1.04 s | 1.59 to 1.93 s |
| The longest the daemon's event loop was held | 14 ms | 29 ms |
| What the process grew by while the thread ran | 16 to 27 MB | 21 to 40 MB |
| What it held once the thread had ended | 1 to 3 MB more after each read | nothing more |

A read ends unread after 10 seconds, and the line then names its stage. The thread ends with the read, so the daemon holds nothing of it between two stages but the few names the line needs. Judged against `docs/architecture.md` *Memory design*. A limit on the thread's own memory was tried and dropped: under Electron as Node.js, a thread that passed `maxOldGenerationSizeMb` neither ended nor reported, and grew past 700 MB, so the bound in time is what holds it.

**What the line says after an ordinary phase of this repository.** In most worktrees here a phase left exactly one such file changed: `apps/desktop/node_modules/.vite/vitest/<hash>/results.json`, which each run of the suite writes. A build of the app adds the 59 files of `apps/desktop/dist/`, which the line counts. So the line stays short, but nearly every work item of this repository gets it, with one decision in the view and the inspector's rule in the prompt. S27 names no file as ordinary, and the build adds no list of such files: a list is a judgment on a repository's tools that a person would have to make. The orchestrator reads this.

**The gaps of the frame, and what was taken for each.** The orchestrator reads them; H5, S27 and the rows of `## Rule changes` state them now.

- S27 bounds the files a folder names, and no count of folders. The line names ten, those with the fewest changed files first, so one rewritten dependency stands before a build's output, and counts the rest.
- A path can spell a folder of this machine, as the cache of a tool that names its files after a path does. A record is committed, so such a path is not written. Its folder keeps the count.
- H5 gives a decision where a file is named. S30 and S31 ask one for a stage that was not read too, and it is the same decision.
- S27 speaks of size and time. A file is told by the time of its last change (`ctime`), which the system sets at every write and which no call sets back, by its size and by its number. So a file put back to its old modification time is told. A tool that touches a file without changing its text is told as well.
- A file is named once for the whole work item, by what the stages came to together: made and then removed is not named, and removed and made again is "changed".
- The decision in the same words is written once, and again only where a later run's line differs.

**The inspector's rule** (`apps/desktop/role-bundle/agents/inspector.md`). The line that names something is a row and no reason by itself. The inspector reads, as data, each file it names by its path that the check could load, and withholds only over a change that no install would make and by which alone the check could pass. It copies no text of such a file, since the line can name an environment file and its answer is committed. Judged against H5, "it is no gate", and against the rule beside it, by which a note is a row where the diff does not reach it.

**The crafter handed a failed check is told the same** (`gate-failure-stages.ts#failurePrompt`), in the words behind phase 6's, right after the sentence that a file git ignores can be the cause. What is kept of a failed run holds them, and a run an earlier build kept holds none.

**Round 21's findings, each with its commit**: finding 1 in `91cc2b6f7`, and the names of the changed files in `1d954850c`; finding 3 in `1d954850c`; finding 4 in `77c793cfa`; the three files that let `OWLERY_GATE_BRANCH` through in `146a6932e`. Finding 2 is the orchestrator's.

**A failure's sentence says first how the command ended.** The inbox cut `The broad gate failed: in the work item's worktree, with the files there that git ignores, the command exited with code 1.` before the exit code. It now reads `The broad gate failed: the command exited with code 1 in the work item's worktree, with the files there that git ignores.` Where two runs failed, the words stand once at the end, after "both". In the built app at 1440 pixels the inbox's line shows it through the exit code where no mark stands beside it. Beside a mark, such as "Likely over budget", the line holds about 38 characters and cuts off the exit code, as it did before phase 6. `trail/phases/phase-6.md` tells the old order.

**Seen red and broken.** The first two calls are the `seen red` of the plan's case, `apps/desktop/test/chain-ignored-files.test.ts`, whose daemon runs a chain on a real repository: without the read before the stage, without the one after it, and with the line, or the prompt of a failed check, left as phase 6 wrote it. The other calls break what each unit decides, and the last two hold round 21's findings 1 and 3.

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-ignored-files.test.ts --bail 1" --replace 'ignored?.begins(stageName(kind, round));' '' --replace 'await ignored?.ends();' ''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (114.3s)
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-ignored-files.test.ts --bail 1" --replace ', where: ranWhere(ignoredCame)' '' --replace ', ignored: ignoredCame' ''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (65.7s)
agentic mutate apps/desktop/src/daemon/ignored-reads.ts --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/ignored-reads.test.ts --bail 1" --replace … (five pairs)
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (74.5s)
agentic mutate apps/desktop/src/daemon/ignored-reads.ts --timeout 100 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/ignored-reads.test.ts test/role-bundle-review.test.ts --bail 1" --replace 'void uses.closes.then(() => this.closing.abort(new Error("the daemon closed")));' ''
red: the cases failed against the mutation (exit 1) (67.7s)
agentic mutate apps/desktop/src/daemon/gate-where.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/ignored-files.test.ts test/inspection-records.test.ts --bail 1" --replace … (seven pairs)
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (14.4s)
agentic mutate apps/desktop/src/daemon/stage-records.ts --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/stage-records.test.ts -t paragraph.of.where.a.check --bail 1" --replace … (two pairs)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.7s)
agentic mutate apps/desktop/src/daemon/inspection-records.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/inspection-records.test.ts --bail 1" --replace 'above(where)' 'above(RAN_IN_WORKTREE)' --replace '!namesNothing(line)' 'line !== RAN_IN_WORKTREE'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.2s)
agentic mutate apps/desktop/src/daemon/gate-stage.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/gate-stage.test.ts --bail 1" --replace 'if (second.where === "") return' 'if (false) return' --replace ', both${second.where}' ''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.8s)
agentic mutate apps/desktop/src/daemon/gate-failure-stages.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/gate-failure-pass.test.ts --bail 1" --replace … (four pairs)
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (13.1s)
agentic mutate apps/desktop/role-bundle/agents/inspector.md --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail 1" --replace … (three pairs)
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.6s)
```

Of seven breaks of `ignored-files.ts` two survived first: the read of the modification time in place of the change time, whose case set the old time only after its first read, and a new file that a later stage wrote again. `f977c82bf` mends the one case and adds the other:

```
agentic mutate apps/desktop/src/daemon/ignored-files.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/ignored-files.test.ts --bail 1" --replace 'String(of.ctimeNs)' 'String(of.mtimeNs)' --replace 'return was === "new" ? "new" : "changed";' 'return "changed";' --replace 'if (line === JSON.stringify(held)) return;' 'if (line !== undefined) return;'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

**The runs.** The set is the files that `git grep -lE` prints in `apps/desktop/test` for the changed units and texts, with those that read the changed documents. Of the layer `app` it takes the two that load what changed; the others wait for the broad run. The 14 cases that failed expected the decisions or the record of a check without the new line, which names the ignored file the case had written. They were corrected and passed in the slowed run, which holds each changed file of the layers `process`, `daemon` and `app`. The run of 16 files had `OWLERY_GATE_BRANCH` set, as inside a check. Round 21 read 33 failing cases of three files there, and all passed with `146a6932e`. Its two failures were in the new file `chain-ignored-files.test.ts`, whose stand-ins were wrong.

```
OWLERY_GATE_BRANCH=some/branch node scripts/test-in-electron.mjs <16 files>
      Tests  2 failed | 275 passed (277)
node scripts/test-in-electron.mjs <78 files>
      Tests  14 failed | 1237 passed (1251)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 21 changed files of the layers process, daemon and app>
      Tests  309 passed (309)
OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots
exit 0
node scripts/test-in-electron.mjs <the role bundle's files, the documents', ignored-reads.test.ts and ignored-files.test.ts>
      Tests  217 passed (217)
```

**The built app reads by its thread.** No case of the suite starts the build's daemon over a stage that wrote, so the line of `main.ts` that names `ignored-files.js` is watched by none. A case written for one run and removed started the built app on a repository with a read of a cut stage in its run folder and one changed file. Its check's record named `node_modules/dep/index.js`, so the build's thread ran.

**The account of the search.** The facts are: the line of a check says the same words above every run; a failure's sentence opens with where the command ran; a failed check is the tree's; and which files a copy of the build holds.

```
git grep -nE "opens? (the )?sentence|where (it|the check|a check|its command) ran|in the same words|at a path git ignores|no diff and no review" -- ':!agentory/threads'
git grep -nE "failure is the tree|the tree's at that commit"
git grep -nE "with the files there that git ignores, |opens the sentence of its failure|sentence of its failure open"
git grep -n "held-stop\.js"
```

- `trail/rounds/round-21.md` and `trail/phases/phase-6.md` state the old words of their own moment.
- `apps/desktop/src/daemon/held-stop.ts` and `held-stop-main.ts` name that thread's own script.

Cases that drive another program:
- `apps/desktop/test/chain-ignored-files.test.ts` "names in the gate's record": the write of round 2's stand-in stands on the end of the fix pass, shown reached by the round's own start; the reads of the record stand on the chain's rest, shown reached by the wait of `rests(c)`; the read of the run folder stands on the deletion's end, shown reached by its answer `done`
- `apps/desktop/test/chain-ignored-files.test.ts` "tells the crafter" and "says that no file git ignores changed": the reads stand on the chain's rest, shown reached by the wait of `rests(c)`
- `apps/desktop/test/chain-ignored-files.test.ts` "names what a fix pass that the daemon's end cut": the daemon's close stands on the pass's file written and the pass listed, shown reached by the waits for `written` and for the stage of the kind `fix-pass`; the read of the record stands on the next chain's rest, shown reached by the wait for the state `rested`
- `apps/desktop/test/ignored-reads.test.ts` "ends at its bound and at the daemon's close": the close stands on a thread at work, shown reached by the wait for the file the thread writes first
- none in the other changed files: each changes the text a case expects or the decisions it reads, and no act and no wait
