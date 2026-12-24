# Review round 2: 1798111416-the-local-check-is-the-one-the-pull-request-runs

```aicd
target: c73863475, fixes 5d2c908a8..c73863475
```

`SCRATCH` below is this round's scratch directory, which holds the clone `clone` of the target and the probe `test_tmp_probe.mjs`, taken over from round 1 with its waits read for the command's own folder. No finding is open after this round.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `CLAUDE.md:23` now places the command before the opening and before the push after which the orchestrator waits on the checks to merge. It says that the push of a step that still owes a round or an inspection does not wait for the command, and names the rule on pushing after every step. So `CLAUDE.md:18` and `CLAUDE.md:23` ask for one act at each step of a repair: the push goes out, and only the opening or the wait stands behind exit 0. The bullet also reads against `CLAUDE.md:24`, which leaves the wait on the work item's own checks to the plugin's gate. That gate holds an open pull request open through a repair and merges at no push, so the draft round 1 offered protects nothing the bullet lacks. Both editions of `docs/testing.md`, the *Process changes* row and *Scope* item 4 say the same moment.

```aicd
confirms: round-1#2
```
What holds: `scripts/gate-course.mjs:201` takes the later of two equal counts, and git lists `origin/main` first. Round 1's probe, run again at the target, has the gate judge against `origin/release/next` with the newer check and exit 0, as the command does. What the replaced comparison handled is listed in the close, and the case of the fewest commits still holds it. The new case asserts that the two counts are equal before it runs the gate, and it expects the newer check's output, so it fails against the old comparison.

```aicd
confirms: round-1#3
```
What holds: `CLAUDE.md:23` asks for `--body <file>` at both moments, the file being the body the pull request holds once it is open or pushed. A body the session left alone is therefore read too, and an open pull request's stale link is refused before the wait.

```aicd
confirms: round-1#4
```
What holds: the case at `apps/desktop/test/records-check.test.ts:303` gives `origin` the silent address and expects the line, the check's own output and exit 0. Without the bound the command would outlast the 60 s after which the case's helper kills it and throws. The probe's silent `origin` was named after the bound of 2 s and the run went on.

What matched: the change still does what the issue asks and breaks nothing that worked. The range changes one comparison and one list of signals in the code, read at `scripts/gate-course.mjs:201` and `scripts/records-check.mjs:167`. The course and the notice take the base the tie now gives, and at such a tie both bases have one merge base with `HEAD`, so the change they read is the same.

What matched: the tests protect the fixes. The close blocks hold the break of the comparison, of the bound and of `SIGQUIT`, each red at the case that names it, and the range touches no other seam.

`SIGQUIT` now ends the run as the other three signals do. The probe sent an interrupt, a hang-up and a quit to the gate during a call that waits, and each left no folder of the command and no process. The header of `scripts/records-check.mjs` names the four signals.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each `unasserted` in `apps/desktop/test/records-check.test.ts`, are four of round 1's five. Each case asserts through the helper `refused`:

- Line 273 stands: each wrong argument, body, base, folder and `HEAD` has its own sentence.
- Line 287 stands: it holds each way the workflow or its refs name no copy.
- Line 321 stands: it holds the two ways no Python can run the check.
- Line 332 stands: it holds that exit 2 and a traceback of the check are no refusal.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

The base's tip `633a2eb4f` is not in the branch, and it changes no script, no workflow and no file of `pr-check/`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole desktop suite passes at the target | `gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node SCRATCH/test_tmp_probe.mjs`: two bases that tie, a released check that refuses and a newer one that accepts | the gate and the command both judged against `origin/release/next` with the newer check, and both exited 0 |
| the same probe, with an `origin` that never answers, bound 2 s | one line that `origin` did not answer, exit 0 |
| the same probe, with a signal to the gate during that call | `SIGINT`, `SIGHUP` and `SIGQUIT`: the gate ended by the signal, with no folder of the command and no process left |
| `node scripts/records-check.mjs origin/release/next --inspecting` at the target | exit 1 for the verifying round this record is, and for nothing else |
