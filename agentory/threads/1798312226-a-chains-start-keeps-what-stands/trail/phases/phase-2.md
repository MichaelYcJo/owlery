# Phase 2: 1798312226-a-chains-start-keeps-what-stands

## What this phase found

**How a reader of the base takes the second value** (`left to the build`). `apps/desktop/src/daemon/chain/odd-base.ts#readFor` decides in one place what git reads the branch against. The standing carries that as `Standing.base`, so each reader of the standing takes it with no argument of its own. `Standing.named` holds the commit a record names in its place, and is absent where the two are one. A reader that holds no standing asks `apps/desktop/src/daemon/chain/standing.ts#recordedRead`, and the chain's own base comes from `baseOf`. Only what writes or compares a `target:` line asks for the commit, through `apps/desktop/src/daemon/chain/step.ts#baseWritten`.

**Gap filled: which commit the chain command records.** `frame/design.md` H2 has a pane's environment name the branch, and does not say which commit round 1's record then names in a pane. Before, the command took the commit of whatever it was given, which is now the branch's tip. A head that had not merged that tip would not hold the commit its record names, and once the branch is gone every start would be refused. So `apps/desktop/src/daemon/chain-command-here.ts#baseHere` names the commit the branch and the head last shared. `apps/desktop/test/chain-odd-base.test.ts` holds it, and the proofer reads it.

**What a stage says of such a base.** The prompts of the route, the frame and a build name the base branch where they named a commit, since they print `Standing.base`. So do the two refusals that say that the branch and its base share no commit, which `whyNoBase` and `apps/desktop/src/daemon/build-stages.ts#runsSince` write. A person and an agent can then look the branch up.

**The conditions, as the tree decides them.** The recorded word counts as a commit where the commit it names opens with it, so a tag or a branch in the record rules, whatever branch is stored. Before round 1's record the stored branch is read while its name gives a commit, as the daemon's chain read it before. A verdict written before this phase, `against` a commit alone, is read as before.

**A built-app case that failed once.** `apps/desktop/test/held-answers.test.ts`, "keeps the open menu of the tab's source open where an answer arrives", failed in the run of the 18 files: the window heard a press on "Back" and its release and no click. The file passed alone afterwards, 13 cases of 13. This phase changes no code of the window.

**A limit this phase leaves.** A record that names a commit says nothing of whose commit it is. Where a branch was reviewed against another base by a commit, and the stored branch of an odd name holds that commit too, the branch is read against the stored branch. The frame's part *What the daemon could do beyond the issue* holds the field that would end it.

**A fix pass's range (B3).** A fix pass's prompt names the heavy runs since the stage before it, and round 1's record stands on the branch's own line by then. So its range starts at that record with either base, and no code changed for it. The case is the build's.

**A round after the merge (B4).** With a base named `main`, a merge of the base that git made owes no round after a round that holds, and a resolution a party wrote in such a merge owes one. One case holds both for the two names.

**What phase 3 meets.** Nothing of its scope reads what this phase changed. In `apps/desktop/src/daemon/daemon-panes.ts` this phase changed `paneBase` and the comment of `PaneStart` alone.

**R2.** Each statement the table marks `rewritten` was rewritten, and the clause under `## Removes` is gone from both editions. The two it marks `stands` still state what the tree does, and the first gained the reason for the shared commit. Four statements the frame's searches did not print stated the old fact and were rewritten too: the comment in `apps/desktop/src/daemon/test-runner.ts`, the docstring of `runsSince`, the two of `apps/desktop/src/daemon/stage-records.ts` on the `target:` line, and the comment of `Standing.built` in `apps/desktop/src/daemon/chain/step.ts`.

**Departure: which test files ran.** `node apps/desktop/scripts/tests-reading.mjs` printed 873 files for this phase's paths, which is most of the suite. As in phase 1, the phase ran every printed file of the layer `logic`, and of the layers `process`, `daemon` and `pty` those that name a changed unit, field or helper, start a chain, run the chain command, read an inspection or a pull request's body, or count git's processes: 553 files in one run, 7322 cases passed and 1 failed. That one was a new case of this phase, whose last assertion refused the branch's own merge commit in the prompt; it lost that assertion and passed. Of the built-app files it ran those that name one of these units: `apps/desktop/test/adoptions-dialog.test.ts`, `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/chain-command-real-signals.test.ts`, `apps/desktop/test/decisions-and-questions.test.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/hand-git-view.test.ts`, `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/inspection-sheet-view.test.ts`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, `apps/desktop/test/new-inspection-view.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `apps/desktop/test/open-pull-request-way-back-view.test.ts`, `apps/desktop/test/pane-tabs.test.ts`, `apps/desktop/test/records-dialog.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/role-session-run-files.test.ts`, `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/usage-hold-view.test.ts`. The cases of `apps/desktop/test/role-session.test.ts` and `apps/desktop/test/role-session-run-files.test.ts` were skipped there, as in phase 1. The others are the broad gate's (`gaps.md`).

**Seen red.** Against the source before the phase, each new and changed case of these files failed, but the case of `main` in "owes no round for a merge of", which holds what a base of that name does today:

```
agentic red --from 1a69f995f --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-odd-base.test.ts test/daemon-odd-base.test.ts test/daemon-panes-claude.test.ts test/chain-standing.test.ts test/build-stages.test.ts test/chain.test.ts'" apps/desktop/src/daemon
      Tests  13 failed | 127 passed (140)
```

`apps/desktop/test/odd-base.test.ts` loads the new module, so its cases are shown by breaks of it:

```
agentic mutate apps/desktop/src/daemon/chain/odd-base.ts <6 pairs> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/odd-base.test.ts --bail 1'" --timeout 3600
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (38.3s)
```

`agentic mutate apps/desktop/src/daemon/chain/step.ts --replace '${standing.head} against ${baseWritten(standing)}' '${standing.head} against ${standing.base}'` over `apps/desktop/test/chain.test.ts` read `red: the cases failed against the mutation (exit 1) (6.3s)`.

**Departure: the other seams were not broken with `agentic mutate`.** Each of its runs would have waited for the machine's slots by itself, and the first had not started after 21 minutes. So a clone in the scratch folder held all 17 breaks at once, each behind a switch, with a copy of the case's file for each break that turned that one on, and one copy for each file that turned none on. One launch ran the 22 files: each of the 17 failed, and each of the 5 with no break passed.

```
node scripts/test-in-electron.mjs <the 22 copies, in the clone>
 Test Files  17 failed | 5 passed (22)
```

The breaks, each red in the file named:

- `apps/desktop/test/chain-odd-base.test.ts`: in `standingOf`, the recorded base read as itself, the stored branch not read before round 1, the commit in its place left out, and `Test runner` read at the recorded base; in `baseOf`, the recorded base read as itself; in `stage-records.ts`, the verdict's target written and compared by `Standing.base`; in `chain-command-here.ts`, the branch's tip in place of the shared commit; in `stages-before-build.ts`, the route's prompt given the commit
- `apps/desktop/test/chain-standing.test.ts`: `recordedRead` giving the recorded base, which `buildAt` reads, and `Standing.built` read from it
- `apps/desktop/test/build-stages.test.ts`: the refusal of `runsSince` naming the commit
- `apps/desktop/test/daemon-odd-base.test.ts`: `recordedRead` given no stored branch in `daemon-reads.ts`, in `daemon-open-pull-request.ts` and in both places of `daemon-pull-request.ts`
- `apps/desktop/test/daemon-panes-claude.test.ts`: the pane given the commit in place of the branch

Cases that drive another program:

- `apps/desktop/test/daemon-odd-base.test.ts` "reads its inspection after a merge of the base as it does with a base named `main`": the commit of the base and the merge, at lines 60 to 62, stand on the chain at rest and on the daemon's read of the cleared verdict, shown reached by the waits at lines 58 and 59; the read of the inspection, at line 68, stands on the daemon's read of the merge, shown reached by the wait for the lists that carry that head and an inspection no longer cleared, at line 64
- `apps/desktop/test/daemon-odd-base.test.ts` "hands the crafter of a phase the base branch": the read of the prompt, at line 85, stands on the build's start, shown reached by the wait for the chain at rest, at line 84
- `apps/desktop/test/daemon-odd-base.test.ts` "names, in the inspection sheet and in the body the stage": the read of the sheet stands on the daemon's answer, at line 96; the body of the stage, at line 99, on the chain at rest, at line 98; the body of the press, at line 102, on the press's answer, at line 101; the body of the watch, at line 107, on the edit the watch made, shown reached by the lists that carry the head as pushed, at line 106
- `apps/desktop/test/daemon-panes-claude.test.ts` "names in a pane's environment a base branch": the read of the variable, at line 187, stands on the pane's start, shown reached by the wait for the file the stand-in shell renames into place, at line 186; each read after it stands on git and the command's own functions, each awaited to its end
- none in `apps/desktop/test/odd-base.test.ts`, `apps/desktop/test/chain.test.ts`: calls of functions with values; `apps/desktop/test/chain-odd-base.test.ts`, `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/build-stages.test.ts`: git, the command's own functions and the pull request check, each awaited to its end; `apps/desktop/test/chain-roles.ts`, `apps/desktop/test/merge-pull-request-cases.ts`, `apps/desktop/test/pr-check-cases.ts`, `apps/desktop/test/test-runner-merge-cases.ts`: a further argument of a helper, and no new act or wait
