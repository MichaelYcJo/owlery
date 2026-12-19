# Review round 1: 1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning

```aicd
target: e78afc0a7 against origin/release/v0.11.0
```

This is the first round, so it carries no fact from an earlier round: each fact below was established at the target. The round worked in the branch's worktree, which the spawn prompt names as the place to work and to run from, and took that worktree as its clone. Each break below was an edit of `apps/desktop/test/worktree-snapshot.test.ts` through the `Edit` tool, restored after its run, and `git status --porcelain` printed nothing after the last restore. `<scratch>` below is the round's scratch directory, and `<root>` the worktree.

## Findings

### 1. The correction row takes back the issue's first *Done when* item only, while the second asks for the same end that never comes

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning/frame/plan.md:40`, `agentory/threads/1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning/routing.md:20`
evidence: executed `/bin/bash <scratch>/test_tmp_filter_modes.sh`; executed `git grep -n -F "first *Done when*" -- agentory/threads/1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning`; read issue #1603 *Done when* item 2, `apps/desktop/test/worktree-snapshot.test.ts:219-229`
```

Why it matters: the issue's second *Done when* item asks for "a case [that] shows a filter whose run's cleanups did not run ending on its own after its git exited". The new case at `apps/desktop/test/worktree-snapshot.test.ts:219-229` kills the started `sleep`, waits for the filter's end and only then aborts. Its `git` has not exited when the filter ends. The round's probe shows why no case could show the order the item names: in each of the five modes the orphaned `git` was still alive one second after its parent died (`git-alive=yes`), and it ended only once the filter had ended. Where `git` alone was killed, the new filter stayed, idle at 0.0 % of a core, until its started process ended. So the build is right by `frame/design.md` G2, and the second item names the same end that G2 says does not come.

The correction row at `frame/plan.md:40` corrects only "the issue's first *Done when* item". The inspector reads the issue against the tree, and the correction rows tell it which of the issue's sentences the work no longer builds to. Acting on this row, it holds item 2 as the work's ask. It then finds no case that shows the filter ending after its `git` exited, and withholds on a defect the build does not have. `routing.md:20` states the same scope in "The frame corrects the issue's first *Done when* item". The search above printed these two lines and `frame/design.md:19` (G2). G2's sentence is true of item 1 as it stands, and is dated to the commit the framer read, so the fix owes it nothing. The search runs on the row's words, so it is a sample: a sentence that names the corrected item in other words escapes it.

The fix appends a correction row, which then is the statement over the row above it (`skills/implement/SKILL.md` *Document layout*, the paragraph opening **A correction row is what the frame states.**), and widens the routing sentence:

```markdown
| 2026-12-19 | Which frame statement this corrects: the issue's first and second *Done when* items, that the filter ends once the `git` that started it has exited, and that a case shows a filter no cleanup reached ending on its own after its `git` exited. In their place: the filter ends once the process it started has ended, and the case of *Scope* item 2 shows the filter ending on its own once that process ended, while its `git` still waits on it (`frame/design.md` G2). | The leaked `git` waits on the filter and exits only after the filter has ended, so no case can show the filter ending after its `git` exited. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
```

```markdown
The frame corrects the issue's first and second *Done when* items, which named the wrong end (`frame/design.md` G2).
```

```aicd
verdict: fixed e4ed33ae8
answer: The round's row is appended to *Judgments of the run* as written, and stands over the row above it: it corrects both *Done when* items and puts in their place the end of the process the filter started, which the case of *Scope* item 2 shows while its `git` still waits. The routing sentence now names both items.
location: `agentory/threads/1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning/frame/plan.md`, `agentory/threads/1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning/routing.md`
```

## Confirmations

What matched: the change does what the issue asks, read with the frame's correction of the end (finding 1 aside). The probe `<scratch>/test_tmp_filter_modes.sh` ran the filter script of `apps/desktop/test/worktree-snapshot.test.ts:58-62` verbatim, old and new, under each of the five modes `plain`, `trapped`, `escaped`, `long-running` and `fsmonitor`. It ran the script in a real `git add --all` whose parent it then killed, as a cut-short run leaves it. With the base's loop, each filter ran at 99.3 % to 100 % of a core two seconds after its started process was killed. With the new loop, each filter and its `git` had ended by then. Where `git` alone was killed first, the new filter waited at 0.0 % until its started process ended, so no mode leaves a process that spins.

What matched: what worked before still works. While the started process runs, the new loop blocks in `wait` as the base's did. Break A below, which put the base's loop back, left each of the 16 cases of the base passing, so each is held by what the fixture does while that process runs and not by the loop's end. The case at `:199-216` still reads the filter in git's group ended by the group's SIGKILL and the `perl` alive, since the filter dies by that signal before its loop is reached again.

What matched: the tests protect the change. Break A, the base's loop at `:62`, failed the new case with `timed out after 30000 ms waiting for the end of the filter once the process it started ended; the last value read was [false,true]`. Break B, a loop on an empty id that ends the filter at once, failed the case at `:159-174` at `:164` with `expected [ true, false ] to deeply equal [ true, true ]`, so the other side of the seam, the filter still waiting while its process runs, is held too. The checks of the long-running, fsmonitor, trapped and escaped cases passed under break B. They read the filter's hang through the started process, which keeps git's pipe open, and only `:164` read the filter's own id early enough.

What matched: the seams the spawn prompt named hold. `$!` after the id writes names the started process in every mode: the probe killed the id the process had written and the filter ended, because the `/bin/mv` between them runs in the foreground and leaves `$!` as it was. `kill -0` on a zombie succeeds, and the loop is still correct, since the `wait` that follows reaps the child and the next `kill -0` fails. The escaped `perl` leads its own session after `setsid()` yet stays the shell's child, so `kill -0` reaches it and `wait` reaps it: the probe's escaped runs ended as the other modes did.

The new case holds the end under `trapped` alone, as *Scope* item 2 gives it. The other four modes run the same loop, and the round's probe, not a case, showed their end. A later id taken by another process between the reap and the next `kill -0` would make the filter spin again while that process lives. On macOS ids are handed out in turn, so that window is one id's reuse in microseconds, and the round opens no finding for it.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` named no file: `apps/desktop/test/worktree-snapshot.test.ts` holds 288 lines, under the guide of 800.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unasserted apps/desktop/test/worktree-snapshot.test.ts:219`. The case stands: its assertion is the `until` at `:226`, which throws at its bound where the filter does not end, and break A showed it failing there.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target, labelled `unverified` by the build's hand-over; the round ran the one file only, under breaks | `apps/desktop` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `/bin/bash <scratch>/test_tmp_filter_modes.sh` | The base's loop: in every mode `git-alive=yes`, then the filter at 99.3 % to 100 % with its `git` alive, two seconds after its started process was killed. The new loop: in every mode `git-alive=yes`, then the filter and its `git` ended after that kill. Where `git` alone was killed, the filter stayed at 0.0 % and ended after the started process was killed. Nothing of the probe was left running. |
| Break A, `:62` loop put back to `while :; do wait; done`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/worktree-snapshot.test.ts` in `<root>/apps/desktop` | Exit 1. `ends a filter that ignores SIGTERM on its own once the process it started ended, ...` failed at `:226`, timed out after 30000 ms, last value read `[false,true]`. The 16 other cases passed. `pgrep -f "owlery-work-items-.*/hanging-filter.sh"` found none after the run. |
| Break B, `:62` loop on `kill -0 "$nothing"`: the same command | Exit 1. `ends with the git under way every process git started where the signal aborts, ...` failed at `:164`, `expected [ true, false ] to deeply equal [ true, true ]`. The 16 other cases passed. `pgrep` found no filter after the run. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` in `<root>` | Exit 0, no file named. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` in `<root>` | Exit 0, one line: `unasserted` at `apps/desktop/test/worktree-snapshot.test.ts:219`. |
