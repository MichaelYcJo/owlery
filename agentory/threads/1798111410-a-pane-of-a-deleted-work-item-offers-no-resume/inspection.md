# Inspection: 1798111410-a-pane-of-a-deleted-work-item-offers-no-resume

Every command below ran in a clone at the audited commit, the `node` ones in `apps/desktop`. A `test_tmp_*` file is a copy of the named test file with the edit its row states. `<shim>` is a scratch folder with a `git` that waits 700 ms before every command but `add`, `commit`, `worktree`, `branch`, `init` and `config`. A stall is a busy loop in the case's own process, in which the daemon runs too.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases and the rewritten one were seen red against the code before the change | `trail/phases/phase-1.md` *What this phase found* | `node scripts/test-in-electron.mjs test/conversation-start.test.ts test/work-item-start.test.ts test/daemon-repositories-panes.test.ts test/daemon-resume.test.ts -t 1952`, with `apps/desktop/src` as `94d4cd79d` holds it | holds: all 9 cases of #1952 failed, each at the offer, the start or the lists it names. The case that rewrites a removal in `daemon-repositories-panes.test.ts` failed with `started` in place of the refusal |
| The case of a removal in `apps/desktop/test/daemon-repositories-panes.test.ts:74` holds that a pane is refused while the removal waits, and that the removal is then carried out | `trail/phases/phase-1.md` *What this phase found*, S3 | `node scripts/test-in-electron.mjs test/test_tmp_five.test.ts test/test_tmp_five_bound.test.ts -t 1952`: both copies stall 5,200 ms right after the removal takes its hold, and `five_bound` gives the second daemon `endWaitMs: 30_000` in place of 5,000 | does not hold on right code that is slow: `five` failed with `started` in place of the refusal, and `five_bound` passed. The start, its answer, the line that ends the shell, the shell's exit and the removal's `done` all have to fit in the daemon's 5,000 ms |
| The hold of a removal, the lists after its refusal and the hold's end are each held by a case | `trail/phases/phase-1.md` *What this phase found* | `agentic mutate apps/desktop/src/daemon/daemon-repositories.ts` with the phase's three replacements, over `daemon-resume.test.ts` and `daemon-repositories-panes.test.ts` with `-t 1952 --bail 1` | holds: 3 mutants, 3 red |
| The lists after a delete's refusal are held by a case | `trail/phases/phase-1.md` *What this phase found* | `agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace "if (begun) this.broadcastInbox();" ""`, over `daemon-resume.test.ts` with `-t 1952 --bail 1` | holds: red at the lists after the refusal |
| The two reads of the offer are each held by a case | `trail/phases/phase-1.md` *What this phase found* | `agentic mutate apps/desktop/src/daemon/daemon-resume.ts` with the phase's two replacements, over `daemon-resume.test.ts` with `-t 1952 --bail 1` | holds: 2 mutants, 2 red |
| The case of #1961 failed as it stood and passes with each read of git 700 ms slower | `trail/phases/phase-1.md` *What this phase found*, S7 | `PATH=<shim>:$PATH node scripts/test-in-electron.mjs test/test_tmp_before.test.ts test/test_tmp_after.test.ts -t "carries only the fields"`: both copies write the verdict 300 ms after the lists carried the first commit, and `before` holds the earlier wait | holds: `before` failed at its read of the verdict's fields, `after` passed |
| Round 1, finding 1: the case of a refused act no longer resumes the pane inside the wait of 400 ms | `trail/rounds/round-1.md`, the close of finding 1 | `node scripts/test-in-electron.mjs test/test_tmp_stall_old.test.ts test/test_tmp_stall_new.test.ts -t 1952`: copies of `daemon-resume.test.ts` at `c28c1a731` and at the audited commit, with a stall of 500 ms right after the hold | holds: the copy before the fix failed with `expected 'done' to be 'error'` for the removal that keeps the work items, and the copy after it passed in all three arms |
| Round 1, finding 1: the steps of the case of a delete no longer have to fit in 3 s | `trail/rounds/round-1.md`, the close of finding 1 | `node scripts/test-in-electron.mjs test/test_tmp_ended_old.test.ts test/test_tmp_ended_new.test.ts -t "a delete ended"`: the same two commits, with a stall of 3,500 ms once the case has seen the pane end | holds: the copy before the fix failed at the delete's `done`, and the copy after it passed |
| The fix of finding 1, first judged clause: a test holds the changed behaviour | `abaea61f6` | the two rows above, and the mutants of `daemon-repositories.ts` and `daemon-work-items.ts` | holds: each change fails under its stall with the fix taken out, and the shortened case still turns red at the lists after a refusal |
| The fix of finding 1, second judged clause: no format another program reads changes | `abaea61f6` | read of `git show abaea61f6` | holds: it changes one test file |
| The half of a case that `frame/design.md` *Removes* names is gone | `frame/design.md` *Removes* | `git grep -nE "A session started since you looked\|session started while it waited" -- . ':!agentory/threads'` | holds: no case and no sentence still has a pane start during a removal. The refusal for a session the person was not told of stands in the cases the row names |

No run wrote a new path into its clone. The wait of 5,000 ms in the second row stood in the case at the base too, where the half this change rewrites had the same steps to fit in it.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1952: the lists sent while a delete or a removal is under way offer no resume of its panes | `apps/desktop/src/daemon/conversation-start.ts#resumeOffer`, `apps/desktop/src/daemon/daemon-resume.ts` (`leaving`) | holds: every list takes the offer from this read, and it gives nothing while either set holds the work item |
| #1952: they offer it again where the act is refused | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.deleteWorkItem`, `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.removeRepository` | holds: the hold ends in a `finally`, and the lists follow the refusal |
| #1952, comment: a resume sent while a repository's removal ends its panes is refused, as at a delete | `apps/desktop/src/daemon/work-item-start.ts#whyNothingStarts`, `apps/desktop/src/daemon/daemon-repositories.ts` (`removing`) | holds: the hold is taken before the first session ends, and the removal is then carried out |
| #1961: the case waits for the lists that carry the verdict before it reads them, and passes with each read of git 700 ms slower | `apps/desktop/test/daemon-creation-panes.test.ts:111` | holds |
| The documents, comments and messages the diff changes, against the code | `docs/architecture.md`, `docs/design.md` and their Korean versions, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/shared/protocol-sessions.ts`, the comments under `apps/desktop/src/daemon/` | holds |
| The release note | `changelog.md` | holds against HEAD and both issues |

## Notes

No note.

```aicd
target: d02348bb4ad3d1f524e25ebea2be7419a6e7b4ec against 94d4cd79d040bf1dd073fa7ca01fe525420f4339
confirms: round-1#1
Verdict: withheld reason: the case "refuses a removal where a pane's process has not exited within the wait, and removes nothing; and starts no pane in a work item it holds while it waits for another to end, and is then carried out (#1952)", whose second half this change rewrites, acts and reads under a timer of the daemon shorter than the suite's bound: `apps/desktop/test/daemon-repositories-panes.test.ts:92` gives the daemon `endWaitMs: 5000`, and the start at line 102, its answer, the shell's exit and the removal's `done` at line 105 have to fit in it. The crafter's claim S3 of `trail/phases/phase-1.md` does not hold for it on a slow machine: with a stall of 5,200 ms after the hold it failed on right code with `started` in place of the refusal, and with a wait of 30,000 ms in place of 5,000 it passed under the same stall. It is the defect round 1's finding 1 repaired in `apps/desktop/test/daemon-resume.test.ts` with `STATE_MS`, and `docs/testing.md` *Waits* rules it out
```
