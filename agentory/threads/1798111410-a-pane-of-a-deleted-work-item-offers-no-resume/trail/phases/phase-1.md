# Phase 1: 1798111410-a-pane-of-a-deleted-work-item-offers-no-resume

## What this phase found

Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:

- **Where the hold of a removal stands.** The daemon keeps a set `removing` beside `archiving` and `deleting` (`apps/desktop/src/daemon/daemon.ts`). `work-item-start.ts#whyNothingStarts` reads it as its own arm, since H1 gives it a sentence of its own. The offer reads the delete and the removal through one read, `leaving` of `conversation-start.ts#OfferReads`, since both give the same absent offer.
- **Which files take the cases.** S1, S2 and S4 stand in `apps/desktop/test/daemon-resume.test.ts`, beside the case of the refused archive. S3 stands there for a resume and in `apps/desktop/test/daemon-repositories-panes.test.ts` for a `start`. The decisions are calls in `apps/desktop/test/conversation-start.test.ts` and `apps/desktop/test/work-item-start.test.ts`.
- **Further comments that list why nothing starts.** Beside those R2 names, the build rewrote the ones in `comment-send.ts`, `daemon-line-comments.ts`, the comment of `daemon-chain-start.ts#ChainStartSubject.startBringUp`, and a second comment each in `daemon-panes.ts`, `daemon-conversations.ts`, `daemon-merge-pull-request.ts` and `daemon-resume.ts`, all in `apps/desktop/src/daemon/`.

What a reader of the build has to know:

- In S4 the case ends the agent before it sends the act, so the case stands on no guess of how soon the act ends a pane. That the act itself ends the pane is what the cases of S1 and S2 hold.
- That no offer is given once git removed the folder is held by the call in `conversation-start.test.ts`, which reads no folder during a delete. The running daemon sends no lists of its own in that moment that a case could wait for.
- Commit `d18d2f8e1` took in a line of a mutation run by mistake, and the next commit puts the line back. The two together change one comment.

The new cases and the rewritten one, `seen red` against the code before the change:

```
agentic red --from bd8774331 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts test/daemon-repositories-panes.test.ts test/conversation-start.test.ts test/work-item-start.test.ts" apps/desktop/src
agentic red: red (exit 1 with the paths as bd8774331 holds them, exit 0 at HEAD ab3908bd1; 0 of 1 paths did not stand at bd8774331, and 0 files of HEAD's were taken out; 34.6s)
```

There the S4 case of a removal that keeps the work items fails at the set the change adds, and not at the lists. The second mutant below shows it red at the lists.

The hold of a removal, the lists after its refusal and the hold's end, broken one at a time in `daemon-repositories.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --replace "for (const id of ids) this.removing.add(id);" "" --replace "if (begun) this.broadcastInbox();" "if (deleted > 0) this.broadcastInbox();" --replace "for (const id of ids) this.removing.delete(id);" "" --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts test/daemon-repositories-panes.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (62.5s)
```

The lists after the refusal of a removal that deletes the work items:

```
agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --replace "for (const id of ids) this.deleting.add(id);
          begun = true;" "for (const id of ids) this.deleting.add(id);" --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1952 --bail 1"
red: the cases failed against the mutation (exit 1) (275.3s)
```

The lists after a delete's refusal, and the hold handed to `whyNothingStarts`, in `daemon-work-items.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace "if (begun) this.broadcastInbox();" "" --replace "removing: this.removing, folderStands" "removing: new Set(), folderStands" --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (55.8s)
```

The two reads of the offer, in `daemon-resume.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-resume.ts --replace "this.uses.deleting.has(workItemId) || " "" --replace " || this.uses.removing.has(workItemId)" "" --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (244.6s)
```

The arm of `conversation-start.ts#resumeOffer`, and the arm of `work-item-start.ts#whyNothingStarts`:

```
agentic mutate apps/desktop/src/daemon/conversation-start.ts --replace "  if (reads.leaving(info.workItemId)) return null;" "" --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/conversation-start.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (10.6s)
agentic mutate apps/desktop/src/daemon/work-item-start.ts --replace "  if (reads.removing.has(workItem.id)) return" "  if (false) return" --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/work-item-start.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (9.4s)
```

The two sets handed to the resume, in `daemon-wiring-sessions.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-sessions.ts --timeout 1800 --replace "    removing: root.removing," "    removing: new Set()," --replace "    deleting: root.deleting," "    deleting: new Set()," --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1952 --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.2s)
```

S7, the case of #1961 under the hold of `frame/grounding.md` F5: two copies of `daemon-creation-panes.test.ts` with a `git` first on the `PATH` that waits 700 ms before every command but `add`, `commit`, `worktree`, `branch`, `init` and `config`, and with the verdict written 300 ms after the lists carried the first commit. The copy `test_tmp_before` holds the wait as it stood and failed at its read of the verdict's fields, the verdict being null; the copy `test_tmp_after` holds the wait of the change:

```
node scripts/test-in-electron.mjs test/test_tmp_before.test.ts -t "carries only the fields"
Tests  1 failed | 7 skipped (8)
node scripts/test-in-electron.mjs test/test_tmp_after.test.ts -t "carries only the fields"
Tests  1 passed | 7 skipped (8)
```

The account of the search for the facts the change removed or changed. What an ended pane offers during a delete or a removal, and when nothing starts in a work item:

```
git grep -nE 'PaneResume|ResumeRefusal|resumeOffer|an ended pane.*offer|ended pane offers' -- apps/desktop/src apps/desktop/test docs
git grep -nE 'the ended|ended panes?' -- docs apps/desktop/src
git grep -nE 'archived, being deleted|is being deleted|being deleted' -- apps/desktop/src docs
git grep -nE 'an archive or a delete|archive, a delete' -- apps/desktop/src docs
git grep -nE 'nothing (starts|runs) in' -- docs apps/desktop/src
git grep -nE '이어 가기|저장소를 (빼|뺀)' -- docs
```

- `apps/desktop/src/daemon/daemon-prerequisites.ts` and `apps/desktop/src/daemon/daemon-usage-hold.ts`, "an archive or a delete": stand, since they speak of a work item already archived or gone, and not of the hold.
- `apps/desktop/src/shared/protocol-sessions.ts`, the comment of `stopped`, "an archive, a delete or a removal that ended it": stands, since it names the removal.
- The comments that say "Why nothing starts in a work item now" with no list of the reasons: stand.
- `docs/product.md` and `docs/roadmap.ko.md`: stand, since they speak of an archive that removes the folder and of a restore.

That a removal is refused where a session started while it waited:

```
git grep -nE "A session started since you looked" -- apps docs
git grep -nE "removal (of|that).{0,60}(refus|fail)" -- docs apps/desktop/src
```

- `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.endSessions`, "It refuses where a session started in one of the work items while it waited": stands, since the check stays behind the hold, as `frame/plan.md` *Alternatives considered* chose.
- The cases of the test files the first search prints: stand, since each sends an act that leaves out a session that ran before it.
