# Phase 1: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

## What this phase found

The frame held for this phase, read with the rows of `frame/plan.md` *Judgments of the run*, none of which opens as a correction row, and against #180's merged code, with the gaps and the choices below. `daemon.ts` stands at 997 lines as before: one of its lines changed, so that the hand acts' read of what runs is `daemon-work-items.ts#WorkItemsSubject.whatRuns`, the one read the lists' `handHeld` takes too. Judged against `frame/design.md` *Scope* item 2 and `skills/core/SKILL.md` *The rule a mechanism is kept against* (a fact has one source).

**#180's merged code against the frame's H1, H2, H3 and H5.** The answer `worktreeFile` stands as `frame/design.md` H2 states it, with `differs` read through git's comparison of the path's attributes and null where no text is drawn; `edit` is computed beside it from the same bytes and reads nothing of `differs`. The refusals of #180's S10 that a save takes over are `diff-request.ts#pathNamed`'s shape and a link among the folders above the path; `hand-save.ts#saveTaken` and `saveFile` hold the same two. H3 and H5 are the window's and phase 2's. No difference this phase builds on was met.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- *How `read` of H2 names a file's bytes*: the SHA-256 of the bytes, in hexadecimal (`hand-save.ts#readOf`). Read by: no other party; E13's case of `hand-save.test.ts` holds that two reads give one value exactly where the bytes are one.
- *How the write leaves the file whole and keeps its mode*: the bytes go into a new file beside the file, named `.<name>.owlery-save-<12 hex digits>`, opened with the file's mode, set to that mode again after the umask, synced, and renamed over the file; a write that fails removes the new file. So the file's inode changes, a hard link to it is cut, and its owner, its access list and its extended attributes are not carried. A folder that takes no new file refuses the save, where the file itself is writable, with "Nothing was saved: `<path>` could not be written: <the system's words>". A daemon killed between the write and the rename leaves the new file beside the file, an untracked file that the chain and the broad gate then refuse the worktree for (G6). Read by: the proofer.
- *Each input a save refuses that E8's list does not name*: a request whose text, read or message is no text; a link at the path, refused as a file that is gone; a write the folder does not take, or a rename over the file that the system refuses; a file whose save git cannot say commits or not ("git cannot say whether a save of `<path>` would commit: <git's words>"); and a save whose turn comes after the daemon's close ("Nothing was saved: the daemon closed.", which no client reads, since the close ends each socket). Read by: the proofer.

**Gaps of the frame, filled:**

- *The sentences H1 to H3 carry.* H1's value is the daemon's reason as a sentence of its own, its first letter upper-cased and a period after it ("A stage of the work item's chain is running."), and a save refused for a held work item gives the same reason after "Nothing was saved: ", with "Save it once that has ended." after a reason of what holds a change of the route, as `hand-git-act.ts#actTurn` words the Changes tab's acts. H2's `readOnly` is a sentence too. H3's `uncommitted` is "Git ignores `<path>`, so nothing was committed." for E5, and for E6 one of two sentences, for an untracked file and for one that held changes no commit held, each ending that the change stands in the Changes tab's changes not staged; phase 2 draws these as the daemon sent them, so `view-file-edit.test.ts` needs no sentence of its own for E6. Read by: phase 2's builder.
- *What H2's `readOnly` names beyond E3.* A path with a `.git` part is read-only, as E8 refuses its save, so the window never draws as editable a file whose save is refused; and a file git cannot say commits or not is read-only with git's words. Read by: phase 2's builder, the proofer.
- *The closing records of which directory.* A file is a closing record where it is one of any directory whose `routing.md` names the branch (`decision-record.ts#workItemDirectories`), not only of the one directory `workItemDirectory` names where exactly one does: a branch two directories name has no inspection read, and a closing record of either stays unsaved. Judged against `frame/design.md` G4 and *Scope* item 1. Read by: the proofer.
- *A work item with no branch.* E8 refuses a work item with no branch only where the save would commit, so `hand-git-act.ts#saveTurn` takes a work item with no branch, where `actTurn` refuses it for every act; `saveFile` refuses it where the save commits.
- *Whether a save commits.* `whyNoSaveCommit` asks `git check-ignore --no-index` for the path, then `git --no-optional-locks status --porcelain=v1` for it, which takes no lock of the index and writes none: an empty status is a file the head, the index and the disk hold alike. The commit is one `git commit -m <message> -- :(literal)<path>` with no `git add`, so what else is staged stays staged; git stages the path in an index of its own and writes it into the worktree's index only once the commit stands, so a refused or ended commit leaves the file written and not staged with no reset. The mutation run below found the reset first written there held by no case, against `hand-save.test.ts` and `daemon-hand-save.test.ts` with its close, and the phase took it out.

**What phase 2 and phase 3 need from this phase.**

- The lists carry `handHeld` each time they are sent. They are sent at a chain's start and end, a pane's change of state and of its stage, and a turn of the machine's queue, and not at a change of a headless session, which sends `headless` alone (`daemon-role-sessions.ts#RoleSessionsSubject.headlessChanged`). In the tree at `f4cd26d57` the daemon starts a headless session for a stage of a running chain, whose own changes send the lists, and outside a chain only where a case calls `Daemon.startRoleSession`, so the window reads the lists' hold late only there, and the save's refusal in the worktree's turn answers it (E11). `daemon-record-reads-pane.test.ts` shows a list sent while a case's headless session works carrying "A session of the work item is working.".
- E12, the residue the spawn named, is answered by a case: in `daemon-hand-save.test.ts` a save holds its commit in a held `pre-commit` hook, a headless session of the work item starts and works, and on the hook's release the save's commit stands, while a second save, whose turn came after that start, is refused with the session's reason. A chain could not be started there in its place: the daemon's chain start declares the work item's directory in the worktree's turn before it runs, and a run whose start was asked while a save held the turn read `handHeld` null for 30 s, until the case's wait ended.
- E2's *Verifiable how* asks `daemon-hand-save.test.ts` for each reason of H1. That file takes three end to end: a running chain and an archived work item through the lists and the refusal, and a working headless session through the refusal. A pane's stage, a pane's working session and the broad gate reach the save through the one `whatRuns` the Changes tab's acts read, which `daemon-hand-git-pane.test.ts` reads end to end in the `pty` layer and which ran in this phase's set; each reason's words are held by `hand-git-act.test.ts`, through `saveTurn` and `handHeldWhy`.
- The window's table of handlers holds `worktreeFileSaved() {}` in `renderer.ts`, which phase 2 replaces.
- Six existing test files compared a whole read of a file or a whole work item, and now hold `edit` and `handHeld`: `file-reads.test.ts`, `daemon-diffs.test.ts`, `daemon-reads-branches.test.ts` (a work item whose folder is gone carries that reason as its hold), `daemon-inbox.test.ts` (the look keeps no `handHeld`), `daemon-record-reads-pane.test.ts` and `daemon-creation-panes.test.ts`, with `WORK_ITEM_FIELDS` of `daemon-run.ts`.

**Seen red and mutation claims.** Each case the phase adds stands on a unit it adds, so each was shown able to fail by `agentic mutate`, run in `apps/desktop` after the commit that holds it. Over `hand-save.ts` at `947501c4e`, 29 mutants: the line-break rule both ways, the UTF-8 check, each reason of `readOnly`, each arm of `whyNoSaveCommit`, `commits`, each refusal of `saveTaken` and `saveFile`, the mode, the chmod, the new file beside, the pathspec of the commit, the reset, the head's comparison, the commit of a save that commits nothing, and the removal of the new file:

```
agentic mutate src/daemon/hand-save.ts --replace ... (29 pairs) --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --bail=1"
agentic mutate: 29 mutants, 26 red, 3 SURVIVED, 0 with no verdict (42.0s)
```

The three that survived were the chmod after the open, the reset after a refused commit and the removal of the new file after a failed write. At `fd6cd394d` the cases hold a mode the umask cuts and a rename over an immutable file, and the reset is gone:

```
agentic mutate src/daemon/hand-save.ts --replace "      await file.chmod(mode);" "" --replace "await rm(beside, { force: true });" "" --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.2s)
```

The reset, before it was removed, against both files:

```
agentic mutate src/daemon/hand-save.ts --replace '  await gitIn(worktree, ["reset", "--quiet", "--", literal]);' '' --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts test/daemon-hand-save.test.ts --bail=1"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (15.7s)
```

Over `hand-git-act.ts` at `fd6cd394d`, the save's refusal where nothing runs and where something holds, the order of `handHeldWhy`, its sentence, `sentenceOf` and the save's words:

```
agentic mutate src/daemon/hand-git-act.ts --replace ... (6 pairs) --tests "node scripts/test-in-electron.mjs test/hand-git-act.test.ts --bail=1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (5.6s)
```

Over the subject's `saveWorktreeFile` in `daemon-hand-git.ts` at `fd6cd394d`, the close's check, the turn's refusal, the request's refusal, the login shell's environment and the commit's bounds; the fifth went red at the close case's wait, since an unbounded commit outlives the close:

```
agentic mutate src/daemon/daemon-hand-git.ts --replace ... (5 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-hand-save.test.ts --bail=1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (94.2s)
```

Over `daemon-work-items.ts` (`handHeld` and the chain of `whatRuns`) and `file-reads.ts` (`edit`, and its branch) at `fd6cd394d`:

```
agentic mutate src/daemon/daemon-work-items.ts --replace ... (2 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-hand-save.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (44.3s)
agentic mutate src/daemon/file-reads.ts --replace ... (2 pairs) --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.7s)
```

One red mutant of the first batch, the line-break rule cut to a lone `\r`, was run again alone with its output kept, and failed the case of E3 on `expected null to be '`mixed.txt` mixes its line breaks, wh…'`. The protocol's types, the handler table's entry and the window's empty handler add no behaviour, and the typecheck holds them.

**Suites and run.** In `apps/desktop`, executed. The plan row's files, with the logic file the phase changed, at `f4cd26d57`, and the typecheck there:

```
node scripts/test-in-electron.mjs test/hand-save.test.ts test/daemon-hand-save.test.ts test/hand-git-act.test.ts
Test Files  3 passed (3)
pnpm run typecheck
exit 0
```

`node apps/desktop/scripts/tests-reading.mjs` over the phase's 17 changed paths since `5ca816999` printed 171 files: 47 of the layer `app`, every file of that layer, 61 `daemon`, 32 `pty`, 18 `logic` and 13 `process`. At `fd6cd394d`, in two commands, the second as the built-app run is taken:

```
node scripts/test-in-electron.mjs $(cat <the 124 files of the other layers>)
Test Files  5 failed | 119 passed (124)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <the 47 files of the layer app>)
Test Files  40 passed | 7 skipped (47)
```

The five that failed compared a whole read of a file or a whole work item, which now carry `edit` and `handHeld`; `f4cd26d57` changed those cases alone and no code, and the five ran again there:

```
node scripts/test-in-electron.mjs test/file-reads.test.ts test/daemon-diffs.test.ts test/daemon-reads-branches.test.ts test/daemon-inbox.test.ts test/daemon-record-reads-pane.test.ts
Test Files  5 passed (5)
```

The files of the layers `process` and `daemon` that the phase adds or changes, each once slowed at `f4cd26d57`:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/hand-save.test.ts
Tests  15 passed (15)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-hand-save.test.ts
Tests  6 passed (6)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/file-reads.test.ts
Tests  17 passed (17)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-diffs.test.ts
Tests  8 passed (8)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts
Tests  18 passed (18)
```

No lint or formatter is configured in `apps/desktop`. The frame holds no keep file.
