# Inspection: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

Each run below was taken in a clone at `bbf373150`, from `apps/desktop`, with `TMPDIR` naming a folder of the inspection's own, by `node scripts/test-in-electron.mjs <the files named>`. A break changed one unit at a time and was taken back after its run. Before the breaks, the four files `gate-folders-left`, `gate-folder`, `suite-folders-left` and `suite-folder` of `apps/desktop/test/` passed whole, 60 cases, and the four cases of `heavy-run-killed.test.ts` that `-t "stands through|killed inside|first name back"` takes passed. Its fifth case, the runner killed while it waits for its turn, was left out, since its socket's path would pass the system's limit under that `TMPDIR`; the broad run holds it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The order of a failed removal is held for the runner: `none` before the name comes back | `trail/rounds/round-2.md` finding 1, `answer:` | the two steps turned round in `src/daemon/gate-folder.ts#removal`, over `test/heavy-run-killed.test.ts` with the `-t` above | holds: the case "killed directly after its failed removal gave the folder its first name back" fails, since the next run names and removes no folder |
| The same for the launcher | the same | the two steps turned round in `scripts/suite-folder.mjs#suiteFolder`, over `test/suite-folders-left.test.ts` | holds: the case of a launcher killed there fails, since the later removal takes nothing |
| The same for the product's later removal | the same | the two steps turned round in `src/daemon/gate-folders-left.ts`, over `test/gate-folders-left.test.ts` | holds: its case fails on `no file` in place of `none` |
| The same for the launcher's later removal | the same | the two steps turned round in `scripts/suite-folders-left.mjs`, over `test/suite-folders-left.test.ts` | holds: its case fails on `no file` in place of `none` |
| The new cases of the failing paths are red with the write of `none` dropped | the same | the write dropped in `gate-folder.ts`, then in `suite-folder.mjs`, over `test/gate-folder.test.ts` and `test/suite-folder.test.ts` | holds: in each file the two new cases that read `none`, and the case that stood, fail |
| They are red with a failed write let end the removal | the same | the write made one that throws, in each of the two units, over the same files | holds: in each file the case whose file `command` cannot be written fails, and no other |
| They are red with the line naming the first name after a failed rename back | the same | the first name given in each of the two units, over the same files | holds: in each file the case that keeps the name its removal gave it fails, and no other |
| A case holds the changed behaviour, the first judged clause of a small change | `77f1e9a6d` | the rows above, and a read of the commit for a case that acts before its state | holds: each order and each failing path has a case that fails without it. The cases wait on a process's end or read inside the replaced call, and none waits on a span of time |
| The change alters no format another program reads, the second judged clause | `77f1e9a6d` | `git show --stat 77f1e9a6d` | holds: it touches files of `apps/desktop/test/` alone |
| The folder of a maker that runs stays | `trail/phases/phase-1.md` and `trail/phases/phase-2.md` *Runs* | the maker's check dropped in `gate-folders-left.ts`, then in `suite-folders-left.mjs`, each over its own file | holds: the cases of a maker's id that a process holds fail in both |
| The folder of a command that goes on after its maker was killed stays | the same | a started command read as ended in both modules, each over its own file, and in `gate-folders-left.ts` over `heavy-run-killed.test.ts` | holds: red in each, with a real runner killed and its command running among them |
| A heavy command's folder goes only where its file `command` was asked | `trail/phases/phase-2.md` *Runs* | the check of the file dropped in `gate-folders-left.ts` | holds: the case of a file that is absent, empty or holds anything else fails |
| Another user's folder stays | both phase records | the owner's check dropped in both modules | holds: red in both |
| A link or a file of such a name stays | `trail/phases/phase-1.md` *Runs* | the folder's check dropped in `suite-folders-left.mjs` | holds: red |
| A folder whose name was changed stays | `trail/phases/phase-2.md` *Runs* | the name's end left open in `gate-folders-left.ts` | holds: red |
| The runner says before the start that its command may run, a survivor closed later | `trail/phases/phase-2.md` *Runs* | `folder.starting()` dropped in `chain-command-own-ends.ts#run`, over `heavy-run-killed.test.ts`; the emptying of the file dropped in `gate-folder.ts`, over `gate-folder.test.ts` | holds: red in both, the first in the case of a runner killed between the start and the write of the id |
| The maker's own rename is held | `trail/phases/phase-2.md` *Runs* | the rename made to fail in `gate-folder.ts#removal`, over `heavy-run-killed.test.ts` | holds: the case of a runner killed inside its own removal fails |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A run's folder of the launcher or the runner carries the id of the process that made it | `apps/desktop/scripts/suite-folder.mjs#suiteFolder`, `apps/desktop/src/daemon/gate-folder.ts#madeFolder` | holds: `owlery-suite-<id>-` is new, and `owlery-heavy-<id>-` stood |
| The daemon's start, or the next run, removes each such folder whose maker no longer runs, and names each folder it removed | `apps/desktop/src/daemon/daemon.ts:262`, `chain-command-own-ends.ts#run`, `chain-command-stages.ts:646`, `daemon-gate.ts:391`, `apps/desktop/scripts/test-in-electron.mjs#main` | holds, with one line for each folder. A folder whose command still runs, or may, stays until a later removal, since the issue's words taken literally would delete the files of a running command. A launcher whose run measures begins none, and the next one that does not measure does |
| A case kills a launcher's run and finds its folder removed by the next | `apps/desktop/test/suite-folder-runs.test.ts`, "stands through a later launcher's run while the killed one's vitest runs" | holds: it kills a real launcher, sees the folder stand beside its running vitest, and sees it gone after a launcher that follows that vitest's end |
| No folder of a live run, of a command that goes on, of another person, or of a like name can go | both removals, both makers and `run-makers.ts#makerGone` | holds. The maker's id is read first and the file after it; only `ESRCH` reads as ended, so an id given again keeps the folder; `command` is emptied before the start with no wait between, so a kill at any point leaves an empty file or a running id; the name is read whole, and the folder by `lstat` with its owner. The second form of the name is given only after the command had ended or never started |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/plan.md` *Judgments of the run*, the row of 2026-12-23 | It names four places where the frame is behind the build. One more departure stands in `trail/phases/phase-2.md` *Departures and gaps of the frame* and was judged right in `trail/rounds/round-2.md`: two calls of a maker's own removal at once share one removal (`gate-folder.ts#removal`). That row does not name it. |
| `trail/gate.md` | The first run failed in `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, and the run again of that file passed. The failing line is the one open issue #1155 describes, and the diff touches neither that file nor what a pane prints. |

```aicd
target: bbf3731501e0e1ec4200ecba5fb8b9c713a8cc7b against 3869435010a5083098045a06b66ac4a5c252cffe
confirms: round-2#1
Verdict: cleared
```
