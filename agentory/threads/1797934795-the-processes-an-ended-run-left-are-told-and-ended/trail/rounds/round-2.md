# Review round 2: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

```aicd
target: 90d0fb20e, fixes eca4feda1..90d0fb20e
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/chain-command-stages.ts#gate` says the paragraph of the first run before the second run asks for its turn. Round 1's probe 1 ran again: the refused second run now stands below the line that names the ended process with `ended by Owlery`. The same line covers a second run that a signal ends and one whose record is refused, since it is said before either. The case that opens "are named before the second run asks for its turn" runs that command.

```aicd
confirms: round-1#2
```
What holds: each path on which a close or a signal comes after Owlery's signal now says what became of each process, but for the two that stand under *Not judged* and in S10. Round 1's probe 2 ran again, and the daemon logged both processes, the ended one and the one that stayed. The log is written before `Daemon.close` gives its result, since the close waits for each chain's run. A real `SIGTERM` and a real `SIGINT` to the built chain command each gave the same two items on its error output before the command ended by that signal, with no commit and with the run's folder gone. The fix is of a race, and its cases open the window: a leftover that ignores `SIGTERM` holds the wait open, and a hook of git holds the commit open.

```aicd
confirms: round-1#3
```
What holds: *Operational impact* of `frame/plan.md` names the end by descent and the helper of an earlier check or a heavy command, as `leftover-ends.ts#judgment` and `#earlierJudgedOf` decide it.

What the pane's wait does, read in `chain-command-stages.ts#gateRun`, `leftover-ends.ts#endShown` and `chain-command-signals.ts#signalEnds`:

- **How long it is.** The wait after a signal to a leftover looks every 20 ms and stops at the next look. What is left is the reading under way and, where the run was to run once more, one more reading for earlier runs, each bounded by the ten seconds of a run of `/bin/ps`. With real signals the command ended 10 ms and 24 ms after the signal.
- **Whether it can block.** The promise it waits for is settled in the `finally` of the run, so a throw settles it too, and a held end that rejects does not keep the signal from being raised. Where Owlery had signalled no process, nothing is waited for.
- **Whether it hides the signal.** The command still ends by the signal it got, by the parent's reading of its exit. The hold now covers the removal of the folder, where a signal before ended the command with the folder half removed.
- **Whether it says of a process that Owlery ended it where it did not.** A process that got a signal and still holds its id, or is still the same at the reading, is given as `not ended: it still ran after Owlery's signal, as Owlery itself ended`. That can be said of one that ends a moment later, which errs to the side of naming it.
- **Whether a second signal ends the command at once.** It does: the handlers come off at the first. The built command took the second and ended 5 ms after the first, and its folder stood, as before.

What matched: the tests protect the fix. This round broke the seams the fix touches, since no close claims a break of them: the wait, the condition that a signal went out, the order of the removal and the release, the words of earlier runs, the signal handed to the ending in both callers, both places of the daemon's log, and the four conditions of a cut ending. Each break turned a case red (`## Probes`).

What matched: each sentence the fix adds to the docstrings, the comments and both editions of `docs/architecture.md` says what the code does, and `## Rule changes` holds the documents' words, the sentence round 1 named as missing among them.

The lines of the two named commands over what the fix changed: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/test/chain-command-stages.test.ts` and `apps/desktop/test/chain-gate.test.ts`, which the fix did not touch. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the six lines of round 1 and none for a case the fix adds. The pairs of `chain-gate-leftovers.test.ts` still stand for the reasons round 1 gives.

## Nits

| What differs | Location |
|---|---|
| The list of `<why>` has no comma between `the system refused the signal` and `it still ran after SIGKILL`. | `agentory/threads/1797934795-the-processes-an-ended-run-left-are-told-and-ended/frame/design.md:61` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether what Owlery had already ended is to be said at the first signal, before the wait. A second signal during the wait ends the command with a process ended and named nowhere: in probe 4 the ended id stood in no line. Here the wait is a few milliseconds. The frame of #1773 makes it up to four seconds and tells the person that a second signal ends it, so there the gap is one a person will meet. | `apps/desktop/src/daemon/chain-command-stages.ts#gateRun` | the orchestrator, in the frame of #1773, which holds a second signal |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in the clone's `apps/desktop`: round 1's probes 1 and 2 again | Probe 1: the pane was told the ended id with `ended by Owlery` before the refusal. Probe 2: the daemon logged one line with both ids and what became of each. |
| The same file, probe 4: the chain command built with `buildInto`, its folder `/tmp` written as a folder of the case's own, run as `gate` with a leftover that ends at `SIGTERM` and one that ignores it, and sent a real `SIGTERM`, then in a second run `SIGINT`, by its id. Two starts before it did not reach the command, since the built script did not find `node-pty`; `NODE_PATH` named it then. | The command ended by the signal it got after 10 ms and 24 ms. Its error output named the first as `ended by Owlery` and the second as still running. No folder stood and nothing was committed. |
| The same probe, a third run with a second `SIGTERM` sent as soon as the first line on the signal came | The command ended by `SIGTERM` after 5 ms. The run's folder stood, and no line named the process Owlery had ended. |
| `agentic mutate apps/desktop/src/daemon/chain-command-stages.ts`, five breaks: no wait for the ending; the words with no signal gone out; the release before the removal; earlier runs' words dropped; the signal not handed to the ending. Tests: `chain-command-gate-leftovers.test.ts`, `chain-command-gate-folders.test.ts` | 5 red, 0 survived |
| `agentic mutate apps/desktop/src/daemon/daemon-gate.ts`, four breaks: no log at each of the two places; the log with no signal gone out; the signal not handed to the ending. Tests: `chain-gate-leftovers.test.ts` | 4 red. The third first survived under `-t log`, which left out the case that holds it, and was red over the whole file. |
| `agentic mutate apps/desktop/src/daemon/leftover-ends.ts`, four breaks: no cut in the first wait and in the second; a failed reading that gives none; one that has gone given as still there. Tests: `leftover-ends.test.ts` | 4 red, 0 survived |
