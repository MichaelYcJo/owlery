# Phase 1: 1798317026-a-refused-read-tells-the-folder-went

## What this phase found

**The sign that a folder moved under a read** (the `left to the build` row of `frame/plan.md` *Alternatives considered*): the time of the last change of the worktree's own entry and that of the folder it stands in, both. A run on macOS over a folder of its own showed that a rename away and back changes both, a new entry at the worktree's top its own alone, and a folder made beside it the other alone. So a session that builds has no read made again, which the worktree's own time by itself would do at every new entry at its top, and a repository's next worktree has none either. The failure of the read was not taken: a read that meets no folder on the disk answers that a file is not there, with nothing failed. Judged against S3 to S5 of `frame/design.md`. A read whose folder moved is made again twice at most, so a read costs three times its processes at the most, and one whose folder nothing moved starts the processes it started before, with four readings of the disk beside them.

At this phase's commit the sign did not see, and the fix pass of round 1 has it see, a folder further above the worktree that goes and comes back within one read. The read then answered as it did before this work. Where that folder is still away as the read ends, the read is refused as S3 has it.

**The lists are told before the refusal is sent, and by what they carried.** The daemon sends the list that says that the folder is gone, and then judges by that list, and not by another look at the disk, whether it said so (`held-told.ts#HeldTold.saysGone`). Where it did not, the folder was back as the list was composed, and the read is made again. A second look could answer otherwise than the list, which is the order S4 names. A window that has the refusal therefore has the list too, so it asks once more at the refusal, is refused again, and rests until a list tells of the return.

**S12 waits for the answer to the ask it lets go before its commit, beside the list of the commit.** The daemon could answer that ask after the commit, and then gave the reading the case waits for with no list, so the case ended early and did not show what its title says. With that ask held back by 0.3 s the steps as they stood ended before the list in 8 rounds of 8, and the steps as they stand now in none of 8.

**S4's first order is a case of the layer `logic`.** `apps/desktop/test/while-standing.test.ts` moves a real folder away and back under a read of its own. The second order stands there and over a daemon, in `apps/desktop/test/daemon-gone-reads.test.ts`, since it rests on the lists the daemon composes.

The cases of `apps/desktop/test/daemon-gone-reads.test.ts` were `seen red` against the code before the change, but for the last, which asserts that a closed daemon tells no list:

```
agentic red --from 14f3ffc08 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts'" $(git diff --name-only 14f3ffc08 HEAD -- apps/desktop/src)
agentic red: red (exit 1 with the paths as 14f3ffc08 holds them, exit 0 at HEAD 52624ff99; 0 of 7 paths did not stand at 14f3ffc08, and 0 files of HEAD's were taken out; 107.7s)
```

Each unit the change adds and each seam it touches was broken alone, and a case failed on each break. In `diff-reads.ts#whileStanding` and what it calls: the wait for the lists, the refusal, the read made again, its bound, the two times taken together, a folder gone at the start, and what the read threw. In `held-told.ts#HeldTold.saysGone`: every client, a folder judged as gone, and a work item no list carries.

```
agentic mutate apps/desktop/src/daemon/diff-reads.ts --replace "if (tellGone()) throw" "if (tellGone() || true) throw" --replace "if (after === null) {" "if (after === null && false) {" --replace "if (again > 0 && placedAnew(before, after)) {" "if (false) {" --replace "const READS_AGAIN = 2;" "const READS_AGAIN = 3;" --replace "before.own !== after.own && before.above" "before.own !== after.own || before.above" --replace "return before === null || (" "return before !== null && (" --replace 'if ("error" in ended) throw ended.error;' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/while-standing.test.ts --bail 1'"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (43.8s)
```

```
agentic mutate apps/desktop/src/daemon/held-told.ts --replace "[...told].every((reason) => reason === gone)" "[...told].some((reason) => reason === gone)" --replace "this.now(held, () => false)" "this.now(held)" --replace "if (told === undefined) return true;" "if (told === undefined) return false;" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/held-told.test.ts --bail 1'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (22.3s)
```

The seams are in `daemon-wiring-changes.ts#wireChanges`: a daemon that closed and what the list carried, in a first call that was stopped after these two verdicts since another run held the machine, then a list told once alone, and the call in `daemon-diffs.ts` and the one in `daemon-workflow-drafts.ts`. They are also in `daemon-work-items.ts#WorkItemsSubject.handHeldNow` and its `whyNoRun`, and in `daemon-wiring-work-items.ts`. All run under `apps/desktop/test/daemon-gone-reads.test.ts`, and the last three failed in the case "is made again where the folder is back as the lists are composed". In the commands below `\n` stands for a line break of the text given, and the `--out` directory is left out.

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-changes.ts --replace "if (root.isClosed() || parts" "if (parts" --replace "parts.clientsSubject.broadcastInbox();\n    return parts.heldTold.saysGone(held);" "parts.clientsSubject.broadcastInbox();\n    return true;" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts --bail 1'"
mutant 2: red (exit 1, 31.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-changes.ts --timeout 2400 --replace "root.isClosed() || parts.heldTold.saysGone(held)) return true" "root.isClosed()) return true" --replace "tellGone });\n  parts.lineComments" "tellGone: () => true });\n  parts.lineComments" --replace "tellGone });\n}" "tellGone: () => true });\n}" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts --bail 1'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (510.6s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --timeout 2400 --replace "this.whyNoRun(item.id, folderStands)" "this.whyNoRun(item.id)" --replace "removing: this.removing, folderStands });" "removing: this.removing, folderStands: existsSync });" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts --bail 1'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (45.6s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-work-items.ts --timeout 2400 --replace "handHeldNow(held, folderStands)" "handHeldNow(held)" --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-gone-reads.test.ts --bail 1'"
red: the cases failed against the mutation (exit 1) (25.2s)
```

**The loops of S12 and S16 in the built app**, probes that stand in no commit: S12 and S16 in their steps, 24 rounds with the case S12 of this phase, 24 with its steps as they stood, 24 with the commit and the rename set at one another, and 8 with the steps as they stood and the ask held back by 0.3 s, so S12 ended before its list in each. None stood still, and with the case of this phase S12 ended before its list in none of its 24.

**The runs of the *Verified by* cell.** The command of the cell prints most files of the suite for the paths this phase changed, `apps/desktop/src/daemon/diff-reads.ts` and `apps/desktop/src/daemon/daemon-work-items.ts` among them, so they are the broad run's, by the plugin's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*. The phase ran 44 files in one run at `d119c8a55`: those it changed, the two built-app files the cell names, and those that call or drive the units it changed. They passed, and `gaps.md` holds the row for the rest.

**The search for the facts the change rewrote.** The facts are what tells the lists that a folder went or came back (R1), and what a read answers whose git had no folder to start in.

```
git grep -n -E '#1225|heldTold|HeldTold' -- docs apps/desktop/src
git grep -n -E 'folder (went|came back|is back|comes back)|폴더가 돌아' -- docs apps/desktop/src
git grep -n -E "cannot say whether a save|git's words say why" -- docs apps/desktop/src
```

- `apps/desktop/src/daemon/daemon-record.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/daemon-word.ts` and `apps/desktop/src/main/update-trust.ts`: each says what its own act does where a folder went, which this work does not change.
- `apps/desktop/src/renderer/file-tree.ts` and `apps/desktop/src/renderer/workflow-edit.ts`: they say when the window asks again, which stands.
- `docs/product.md` and `docs/product.ko.md`, the item on the tab "Files" above the one this phase changed: a refused folder or file is read again once the reason that holds the work item changed, which stands.
- `docs/roadmap.md` and `docs/roadmap.ko.md`: rows of releases, each of its own time.
- `apps/desktop/src/daemon/hand-save.ts`: `editOf` still answers a git that failed with git's words, and a folder that went under it is refused above it.

Cases that drive another program:

- `apps/desktop/test/workflow-edit.test.ts` "marks the line in a file that takes no typing": the read of the sentence and of the mark stands on the reading of the file opened, shown reached by the wait for "the module refused" and by `marks`; the press of "Refresh" stands on the file drawn, shown reached by the same; the release of the held ask stands on the ask sent, shown reached by the wait for "the reading asked again"; the commit stands on that ask answered, shown reached by the wait for "the reading asked again answered"; the read of the sentence after the commit stands on the list of the commit and the reading it had the tab ask for, shown reached by the wait for "the list of the commit" and by `says`.
- none in `apps/desktop/test/daemon-gone-reads.test.ts`, `apps/desktop/test/daemon-workflow-drafts.test.ts`: a daemon in the case's own process, whose answers and lists each read waits for; `apps/desktop/test/while-standing.test.ts`, `apps/desktop/test/held-told.test.ts`: units called in the case's own process
