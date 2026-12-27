# Inspection: 1798349685-a-pull-request-without-a-work-item-is-tested

## Claims re-run

`<scratch>` is the inspector's scratch directory. The probes there bundle `apps/desktop/test/built-app.ts` of a commit with esbuild and run its stops on stand-in processes started with the suite's Electron as Node, since the machine's test slots were taken and no suite command was run. The code of the stop is the same at `ab06e4669`, where the probes ran, and at the audited commit: `git diff ab06e4669..c83a6acfc` changes in `apps/desktop/test/built-app.ts` comments alone.

| Claim | Source | Command | Result |
|---|---|---|---|
| The base's order leaves a daemon the app started as it ended, and the new order leaves none | `trail/phases/phase-1.md`, the cases of S1 and S2 seen red with the base's order | `node <scratch>/test_tmp_stop.cjs`, part A: the base's `endWithHelpers` at `317aaeecd`, `endApp` and `endAppNow` at HEAD | holds: 1 of 2 daemons ran on after the base's stop; none after either stop of HEAD, which killed nothing |
| `round-2#1`: a `ps` that ends with its own error (exit 1, words on its error stream) is read as the end of a process before the fix, and fails the stop after it | `trail/rounds/round-2.md`, finding 1 and its `answer:` | the same probe, part B, at `7f158fdc1` and at HEAD: `endApp` with the environment's read, `endAppNow` with the environment's and the state's | holds: before the fix each of the three answered `[]` with the daemon running; at HEAD each throws the error of `ps` |
| `round-2#1`: a `ps` that cannot be started still fails the stop | the same `answer:` | the same probe, part B | holds: each of the three throws, before the fix and at HEAD |
| `round-2#1`: `ps` exits 1 and prints nothing for an id no process has | the same finding | the same probe, part C | holds: status 1, an empty error stream |
| `round-2#1`, the first judged clause: a test holds the changed behaviour | `skills/implement/start-of-a-run.md` *A small change* | `apps/desktop/test/built-app.test.ts`, "fails where a `ps`", read against part B | holds: its three cases of a `ps` that ends with its own error assert what part B shows changing |
| `round-2#1`, the second judged clause: no format another program reads | the same | `git diff 7f158fdc1..fb1bc4c9d -- apps` | holds: the reading of one `ps` and its cases |
| `test/running-case.test.ts` passed in ten runs of `test:app`, and so did each other file | `gaps.md`, row 2 | a search of the ten kept logs for the file's line, the counts, `FAIL` and `ENOTEMPTY` | holds: each log has the file passed, 81 files and 631 cases passed, no `FAIL` and no `ENOTEMPTY`; the first began at 23:13 and the last ended at 01:31. The run's own output has another worktree's run beside each in every look, at a 1-minute load of 13 to 26 |
| `round-3#1` and `round-3#2`: the clause on Ctrl-C is gone, and the launch measurement's line names each wait with its step | `trail/rounds/round-3.md`, the two `answer:` lines | `git grep` for the dropped clause and for the line's old words; the waits of `listed`, `untilOwnPage` and `untilGone` read against the line | holds: neither stands in the documents, the changelog or the code, and the steps are 200, 100 and 50 ms as printed |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The stop waits for what still writes into the folder, or removes it so that a late write cannot fail it | `apps/desktop/test/built-app.ts` `ending`, `outliving`, `endApp`, `endAppNow`, and their three callers: `end`, `stopNow` and `failed` | holds: the app ends first, then each daemon of its run folder is asked and waited for, then the folder is removed |
| The cause is named | `docs/testing.md` *Waits*, the rule on the harness's stop; `changelog.md` | holds: an app that still runs starts a daemon in place of one that ended, and nothing waited for it |
| The file passes ten runs of `test:app` under the load of a second worktree's run | `gaps.md`, row 2, and the ten logs | holds: ten of ten, beside other worktrees' runs of the suite. The base's merge after them touches neither the stop nor the file |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Scope* item 3, S8 and the second row of *Cases left out*, and the first bullet of *Not done* of `gaps.md`: the removal names each path that came during it | `apps/desktop/test/remove-folder.ts` names a path that did not stand before the removal alone. A file that stood before, and that the writer wrote again, is not named |
| `frame/design.md` *Rule changes*, the first row: the stop removes the app's folder once no daemon of it runs | The stop leaves a folder the case named with `userDataAt`, as S7 and `docs/testing.md` say |

```aicd
target: c83a6acfcc043ce1c8c14a94a440a1df1adc041e against 317aaeecddc78fefca28f6ad62c667b0cc925397
Verdict: cleared
```
