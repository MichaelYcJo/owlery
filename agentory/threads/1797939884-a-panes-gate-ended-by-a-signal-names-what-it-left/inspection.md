# Inspection: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

Each command below ran in a clone of its own at the audited commit. `<D>` stands for `apps/desktop/src/daemon`, and `<T>` for `node scripts/test-in-electron.mjs`, run in `apps/desktop`. The clone was clean before the first run and after the last.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases with real signals fail with the entry's hand to `gate` taken out, and with the hand to `run` taken out. | `trail/phases/phase-1.md`, *The cases, seen red* | `agentic mutate <D>/chain-main.ts`, each of the two lines out, `--tests "<T> test/chain-command-real-signals.test.ts"` | holds: 2 red. Without the first line S1 fails and S2 does not. Without the second, S2 alone fails. The third break of that claim, a program that ends before its signal, was not run. |
| The entry's handling of a failed write is held by the case of S9. | `trail/phases/phase-2.md`, *The cases, seen red* | the same call, the line that sets the `error` listeners out, as it stands now in `sayAtSignal` | holds: red by both cases of S9 |
| The open of the standard output at the start is held by the case with a terminal of its own. | `trail/rounds/round-2.md`, the answer to finding 2 | the same call, `void process.stdout;` out | holds: red by that case alone, which then waits for an end that does not come |
| The new cases fail under the code before the change. | `trail/phases/phase-2.md`, *The cases, seen red* | `agentic red --from a2338b02c`, over the seven source files of `<D>` the change touches, with the five test files the claim names | holds: 18 cases red at the base and all green at the audited commit. Those of S4, S7, S7b, S7c, S8, S9, S10 and of earlier runs' leftovers are among them. |
| Six breaks of the end of a run are each noticed, and so are the two that round 1 found unheld. | `trail/phases/phase-2.md`, and `trail/rounds/round-1.md`, the answer to finding 4 | `agentic mutate <D>/chain-command-run-end.ts`, eight breaks, `--tests "<T> test/chain-command-run-end.test.ts"` | holds: 8 red |
| Four breaks of the seams in `gate` and its run are each noticed. | `trail/phases/phase-2.md` | `agentic mutate <D>/chain-command-stages.ts`, the claim's four breaks, `--tests "<T> test/chain-command-gate-leftovers.test.ts test/chain-command-gate-folders.test.ts --bail 1"` | holds: 4 red, by the cases of S7b, S7, S8 of #615 and the one beside it |
| The hook that hears of the processes before `SIGTERM` is held. | `trail/phases/phase-2.md` | `agentic mutate <D>/leftover-ends.ts`, the claim's two breaks, `--tests "<T> test/leftover-ends.test.ts -t S7c"` | holds: 2 red |
| The ids past the tenth process and the run the line names are held. | `trail/phases/phase-2.md` | `agentic mutate <D>/gate-leftovers.ts`, the claim's two breaks, `--tests "<T> test/gate-leftovers.test.ts test/chain-command-run-end.test.ts"` | holds: 2 red |
| A reading runs `/bin/ps` again up to three times, and not after its own limit. | `trail/rounds/round-2.md`, the answer to finding 1, and `trail/rounds/round-3.md`, *Probes* | `agentic mutate <D>/gate-leftovers.ts`, two further runs in place of three, and the condition on the limit out, `--tests "<T> test/leftover-ends.test.ts"` | holds: 2 red |
| A hang-up that follows cuts nothing, and an interrupt or `SIGTERM` that follows ends the command. | `trail/rounds/round-2.md`, the answer to finding 1 | `agentic mutate <D>/chain-command-signals.ts`, five breaks of which handlers come off and when, `--tests "<T> test/chain-command-signals.test.ts"` | holds: 5 red |
| What `## Removes` names is gone: two cases and the words of the old rule. | `frame/design.md`, *Removes* | `git grep` for the two titles, and for `no further`, `lets no` and `further signal` | holds: neither title stands, and what the search finds states the daemon's rule, which stays. The search by words is a sample. |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1773: a pane's gate ended by a signal says on its error output, before it ends, the processes its run left, in the clause of #602's paragraph, or says they were not read | `apps/desktop/src/daemon/chain-command-run-end.ts#paneRunEnd`, `apps/desktop/src/daemon/gate-leftovers.ts#leftParagraph`, `apps/desktop/src/daemon/chain-main.ts` | holds. The line has the paragraph's words and items, and is said before the signal is raised. |
| #1773: a case of the chain command's signals shows it | `apps/desktop/test/chain-command-real-signals.test.ts`, the case of S4, and `apps/desktop/test/chain-command-run-end.test.ts`, the case of S5 and S6 for processes not read | holds |
| #1774: a case of the layer `app` starts the built chain command for `run` and for `gate`, sends each of the three signals, and reads that the run's folder is gone and the command ends by that signal | `apps/desktop/test/chain-command-real-signals.test.ts`, the cases of S1 and S2 | holds |
| #1774: it fails with the entry's hand of either subcommand taken out | the first row of *Claims re-run* | holds |
| The owner's limit of 2026-12-22 on #1761: Owlery ends only processes of a run that has ended, and records each | `apps/desktop/src/daemon/leftover-ends.ts#endShown`, whose judgment of what may be ended the diff leaves as it was, and `apps/desktop/src/daemon/gate-leftovers.ts#sendingSays` | holds. The signal's path ends processes only once the check's command has ended, by the same judgment as a run's own end, and names each one. |

`changelog.md` and the changed sentences of `docs/architecture.md` and `docs/architecture.ko.md` were read against the code, and none is contradicted.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md`, *Choices taken from the rows `left to the build`*, quotes the line said at the signal as ending with `A second signal ends it at once and leaves what still stands.` | `apps/desktop/src/daemon/chain-command-signals.ts#signalEndSays` ends it with `An interrupt or SIGTERM from now on ends it at once and leaves what still stands.`, since the fix of finding 1 of round 2. |

```aicd
target: c77d257be68de7c05fd67a09da82df05b532fbcc against a2338b02c13fc3a083d0a921cdcebb9bead154d5
Verdict: cleared
```
