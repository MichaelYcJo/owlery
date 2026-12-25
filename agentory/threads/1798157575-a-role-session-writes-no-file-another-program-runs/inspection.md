# Inspection: 1798157575-a-role-session-writes-no-file-another-program-runs

Each command below ran in `apps/desktop` of a clone of its own at the audited commit, whose two dependency folders are copies. "Broken" means one unit changed as the row says, the cases run, and the unit restored. After the runs the clone's `git status --porcelain` printed nothing.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A path the worktree's index names past a link or by `..` is not read, and the case fails without the check | `trail/rounds/round-3.md` finding 1, `answer:` | `agentic mutate src/daemon/run-files.ts` with `standsBelow(top, path)` taken out, `--tests "node scripts/test-in-electron.mjs test/run-files.test.ts --reporter=default"` | holds: the case of the index and the case of the folder that became a link failed, each on the read's bound, which the file outside passes |
| The same in a checkout below `.claude/worktrees/` | the same | the same, with `standsBelow(folder, from)` taken out | holds: the case of the index failed on the bound |
| Each part of `standsBelow` is held: `..`, and a link above the entry | the same | the same, with each of the two lines taken out alone | holds: red for each |
| No path of a kind the cases do not give gets past the check | the same | a probe of the inspection's own over planted files: index paths in another letter case than the link, below a link to a link, a link two folders up, the same in a checkout, and a folder of a checkout turned into a link between two reads; run at HEAD and with each part of the check taken out | holds: at HEAD no file outside was held, no edit was named once it changed, the entries were named `staged` by path, and the folder turned link gave `removed`; with either call, or the link part, taken out the read opened a file outside. A folder that is a link to another folder of the worktree is named by the path where the file stands |
| `GIT_ALLOW_PROTOCOL` and `GIT_NO_LAZY_FETCH` each hold the fetch alone, and no file monitor runs | the same | the same command, with each of the two variables and `core.fsmonitor=false` taken out alone | holds: red for each, on the mark the command it guards left |
| A commit that changed a mode alone is not said to change the file | the same | the same, with `modeAlone` ignored in `differs` | holds: red |
| First judged clause of a small change: a test holds the changed behaviour of `4acd7e9f7` | `trail/rounds/round-3.md` finding 1 | the rows above | holds |
| Second judged clause: `4acd7e9f7` alters no format another program reads | the same | `git show 4acd7e9f7 -- apps/desktop/src` | holds: it changes which paths are read and the environment of a git call; the kept read, the stored chain and the protocol keep their form |
| The names of the class in both editions of the rule are the code's | `trail/rounds/round-3.md`, confirmation of `round-2#3` | the same command as the first row, with `".zed"` taken out of `RUN_NAMES` | holds: the case of D1 failed on `docs/architecture.md` |
| The name stands on the stage before the daemon answers the call | `trail/phases/phase-3.md` | `agentic mutate src/daemon/daemon-role-sessions.ts` with the two acts in the other order, `--tests "node scripts/test-in-electron.mjs test/chain-run-files-live.test.ts --reporter=default"` | holds: the case of L1 failed, its stored names one call late |
| A failed call takes its name back, and the read before a session outlives the daemon | `trail/phases/phase-4.md`; `frame/design.md` L8, M8 | `agentic mutate src/daemon/daemon-chain-stage.ts` with each taken out, on the same file | holds: red for each |
| The stage's commit, or a failed stage's own, carries the decision | `trail/phases/phase-2.md` | the same unit with the decision taken out, on `test/chain-run-files.test.ts` | holds: five of the six cases failed, and the one that expects no decision passed |
| Only a call whose result holds an error is read as failed | `frame/design.md` L8 | `agentic mutate src/daemon/adapters/claude.ts` with `is_error` not read, on `test/claude-streams.test.ts` | holds: red |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The grants refuse each such file, or the daemon names each such write on the work item's line before anything runs it | `apps/desktop/src/daemon/daemon-role-sessions.ts`, the allowed answer; `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.runStage`; `apps/desktop/src/renderer/view/line.ts#runFilesMark`; the committed shot of the line | holds, by the second way: a file tool's write, which is what the issue is about, is named on the line before the daemon answers the call, so before the file stands. A command's write, a rename and a write through a link are named at the stage's end, in a heavy decision the line counts |
| "each such file": `.claude/settings.json`, `.mcp.json`, a `.vscode/` task, a shell rc file | `apps/desktop/src/daemon/run-files.ts#RUN_NAMES` | holds: each is named, nested and in another letter case, with `.cursor`, `.zed`, `.idea` and `.worktreesetup` beside them |
| The grants that write the worktree | `apps/desktop/src/daemon/role-grants.ts`; each caller of `beginHeadless` | holds: each crafter's and framer's stage of the chain goes through `runStage`. No window starts a role session outside it. The settler writes a worktree that belongs to no work item, whose commit takes the paths the settle's rule names and which the daemon then removes |
| The choice is written in `docs/architecture.md` *Agent adapters* with its grounds | `docs/architecture.md`, the rule that opens "A stage may edit a file that another program runs", and its Korean edition | holds: a refusal would stop work an issue asks for and would hold a file tool alone |
| Cases hold each refusal or mark, red without the guard | `apps/desktop/test/run-files.test.ts`, `apps/desktop/test/chain-run-files.test.ts`, `apps/desktop/test/chain-run-files-live.test.ts`, `apps/desktop/test/claude-streams.test.ts` | holds, by the breaks above |

What was decided for the owner cuts none of these. The one decision an owner may read otherwise is that a file below a folder git ignores whole, such as `node_modules/`, is named nowhere: the issue's first comment calls it "of the same kind", and its body does not name it. The body's files are run by a program nobody asked to run the repository's code, and that one runs in the repository's own gate. The rule in `docs/architecture.md` and `changelog.md` both say that it is not named.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/grounding.md` F14, "`.cursor`, `.zed` and `.envrc` are left out" | `apps/desktop/src/daemon/run-files.ts#RUN_NAMES` holds `.cursor` and `.zed` since the fix pass of round 1, as H1 of `frame/design.md` says; `.envrc` alone is left out |

```aicd
target: ab2276915997b62a89b314ce996c17dbdcae8b10 against 49d2504a6e8237b4399d4c0443d55dafe53b35e4
confirms: round-3#1
Verdict: cleared
```
