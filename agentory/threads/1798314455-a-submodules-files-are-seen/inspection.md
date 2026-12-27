# Inspection: 1798314455-a-submodules-files-are-seen

`scratch` is the inspection's scratch directory. Its probes bundle the daemon's functions from a clone at the target and from one at the base, and run them over real git 2.54.0. The inspection ran no file of the suite; `trail/gate.md` holds that run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| D5 is red at the base: git refuses the delete of a clean one | `trail/phases/phase-1.md` *What this phase found*, the first `agentic red` | `node scratch/test_tmp_inspector.cjs`, case A, at the base and at the target | holds: refused at the base with "working trees containing submodules cannot be moved or removed"; removed at the target with the force the read gives |
| D1 is red at the base: the loss named `sub` in the place of the files inside | `trail/phases/phase-1.md` *What this phase found* | the same, case B, `.gitmodules` at `ignore = all` and `diff.ignoreSubmodules` at `all` | holds: `sub` alone at the base; `sub/a.txt`, `sub/new.txt` and `sub/out/` by kind at the target |
| The body of the submodule, the source `unstaged`, the Files tab's mark and the paths no commit holds are red at the base | `trail/phases/phase-2.md`, `trail/phases/phase-3.md`, `agentic red` | the same, case C: a clean, a changed and a new file, `core.fsmonitor` planted | holds: none names it at the base; each does at the target. The program ran at the base by the loss, and at the target by none of the reads; a plain `git status` ran it |
| The submodules in the stamp of the loss | `trail/phases/phase-1.md`, the mutants of `worktree-loss.ts` | the same, case J, with `inside` taken out of the stamp in the clone | holds: the stamp no longer moves with a new ignored file of the submodule |
| The commit the work item started with is no loss | `trail/rounds/round-1.md` finding 1, its close | the same, case I, a shallow submodule, with the pointer not handed on in the clone | holds: no commit at the target, "sub: mine" alone after a commit on top; two of the remote's under the break |
| The setting in git's configuration has the chain pass over new files | `trail/rounds/round-1.md` finding 2, its close | the same, case D, with the setting not followed in the clone | holds: no path at the target, `sub/x.o` under the break |
| A clean submodule listed | `trail/phases/phase-2.md`, the breaks of `diff-submodules.ts` | the same, case C, the count of changes taken out in the clone | holds: the clean one is listed under the break |
| The force by `modules` and by the folder | `trail/phases/phase-1.md`, the mutants of `submodule-loss.ts` | the same, case A, `forced` made false in the clone | holds: git refuses under the break |
| An archive keeps the folder over a folder git cannot open and does not ignore, and says which | `changelog.md`, `trail/phases/phase-3.md` | `node scratch/test_tmp_shut.cjs`, `new/deep/closed` and the ignored `out/closed` | holds: kept and named for the first; neither for the second |
| The Changes tab and a delete's loss name the files the chain passed over, and the Files tab marks the submodule | `docs/architecture.md:158`, `docs/architecture.ko.md:158`, `changelog.md` | `node scratch/test_tmp_inspector.cjs`, case D, both reads after the command, and the row of the Files tab with a press on it | holds: the loss and the Changes tab give the file; the submodule is marked `M` and does not open |
| The message that names an untracked file in a submodule gives the command that ends the stop; a role of the daemon's chain is handed it without the command, and a pane's session with the line that the person decides | `changelog.md`, `docs/architecture.md:158`, `trail/rounds/round-4.md` finding 1, its close | `node scratch/test_tmp_stop.cjs`: `noChangeOutside`, `failureForAgent` and `passOverAsked` over `sub/x.o` in a submodule named `the library's`, then the printed command run by a shell | holds: each of the three as said, and no stop after the command. Over `own.txt` first, and over a tracked file, no command and no line |
| A commit no longer checked out in the submodule, on no branch and in no stash there, is not named | `changelog.md`, *What to know*, #2123 | `node scratch/test_tmp_inspector.cjs`, case K, a commit on the detached `HEAD`, then `git submodule update` | holds: the loss names no commit |
| Git removes a worktree whose submodule was made ready only by force | `docs/architecture.md:161`, `docs/architecture.ko.md:161`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/worktree-loss.ts`, `apps/desktop/src/daemon/daemon-work-items.ts` | the same, cases A and F | holds: refused unforced for one made ready; removed unforced where it never was, and `forced` is false |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2019, a work item whose worktree holds an initialized submodule can be deleted from the window | `apps/desktop/src/daemon/daemon-work-items.ts` `deleteOne`, `apps/desktop/src/daemon/submodule-loss.ts` `forced`; case A | holds |
| #2019, the dialog says what of the submodule goes with it, whatever the configuration hides, but for the two cases the issue excepts, both before the branch's first commit outside `agentory/` | `apps/desktop/src/daemon/submodule-loss.ts#submodulesLost`, `apps/desktop/src/renderer/view/removal.ts#lossSections`; cases B, I and K; the shot `screenshots/night-watch-light-submodule-delete.png` | holds: files of each kind, commits, submodules and what was not read. A commit that no ref of the submodule holds is not named, as none of the worktree itself is, and `changelog.md` says so; #2123 takes both |
| #2019, a case holds the refusal of a clean one and one the hidden change | `apps/desktop/test/daemon-submodule-delete.test.ts`, `apps/desktop/test/submodule-loss.test.ts` | holds |
| #2066, a submodule whose files alone changed is shown as changed, or the window says that it did not look inside | `apps/desktop/src/daemon/diff-submodules.ts`, `apps/desktop/src/daemon/file-reads.ts`, `apps/desktop/src/renderer/view/diff.ts`; case C; the shot `screenshots/night-watch-light-submodule.png` | holds |
| #2066, no program a submodule's configuration names runs for it | `apps/desktop/src/daemon/submodule-look.ts#onRepository`; case C | holds |
| #2066, cases hold a changed file, a new file and a clean submodule, each with `core.fsmonitor` planted | `apps/desktop/test/submodule-look.test.ts`, `apps/desktop/test/diff-submodules.test.ts`, `apps/desktop/test/submodule-changes.test.ts` | holds |

## Notes

No note.

```aicd
target: 0c56d71a180e4d0362630e73a1d9424b5d1ff1c9 against 3f2c72f983f2cb99fd227221c491f71c68b92a4b
Verdict: cleared
```
