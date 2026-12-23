# Inspection: 1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments

`<scratch>` is the inspection's scratch directory and `<clone>` a clone of the audited commit in it. "The copies" are a copy of the system's shell, signed ad hoc, whose environment `ps` prints. It stands in `<clone>` for the `/bin/sh` of `apps/desktop/test/left-child.ts`, of the S4 and H2 cases of `apps/desktop/test/leftover-ends.test.ts` and of the lines `chain-gate.test.ts` and `chain-command-stages.test.ts` expect, with `COMMAND_CHARS` raised to 600 for the copy's longer path. The machine has System Integrity Protection on, and `ps` prints no environment of its own `/bin/sh`. "The cases" are those the name filter `the machine's own processes\|with .TMPDIR` takes from `leftover-ends.test.ts`, `chain-gate.test.ts` and `chain-command-stages.test.ts`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| With the change, the cases pass on a machine that shows the environment of the system's shell | `gaps.md:14`, `trail/rounds/round-1.md` *Probes*, first row | in `<clone>` with the copies: `node scripts/test-in-electron.mjs test/leftover-ends.test.ts test/chain-gate.test.ts test/chain-command-stages.test.ts -t '<the filter>'` | holds: exit code 0, 6 passed |
| With the empty environments taken out, the S4 case and the two `TMPDIR` cases fail | `gaps.md:14`, `trail/rounds/round-1.md` *Probes*, second row | the same, with `env: {}` taken out of `left-child.ts` and `/usr/bin/env -i` out of `leftover-ends.test.ts` | holds for the three: exit code 1, 3 failed, the S4 case on the ends it reads and the two `TMPDIR` cases on the child, which was no longer alive. The two cases of `chain-command-gate-leftovers.test.ts` were not run again |
| The H2 case fails where the environment is taken for a part of the command line | `trail/rounds/round-1.md` *Probes*, third row | in `<clone>` with the copies and `PROCESSES_ARGS` changed from `-axww` to `-axwwE`: the same command with `-t 'are read with the environment'` | holds: exit code 1, `expected [ false, undefined, false ] to deeply equal [ true, 'environment', true ]` |
| The cases pass on a machine that hides those environments | `changelog.md:5` | in `<clone>` with nothing changed: the first row's command | holds: exit code 0, 6 passed |
| Close of round 1's finding 1: the comment says what the hiding rests on, and no other statement of the fact stands without its condition | `trail/rounds/round-1.md`, `answer:` of finding 1 | `git grep -n -i -E "(hide\|hides\|hidden\|shows? (no\|none)\|not shown).{0,80}environment\|environment.{0,80}(hide\|hides\|hidden\|shows? (no\|none)\|not shown)\|System Integrity\|무결성" -- . ':!agentory/threads'` | holds: each statement about macOS carries the condition. `leftover-ends.test.ts:157` tells of a made-up reading. A search on words is a sample |
| First judged clause, over `b59e7ab56`: a case fails with the change taken out | `apps/desktop/test/leftover-ends.test.ts:489` | in `<clone>` with the copies, and a script of the copied shell that sleeps 0.5 s before it runs `/usr/bin/env -i`: the S4 case, with the wait for `shell.on` and without it | holds: exit code 0 with the wait, exit code 1 without it. The comment of `leftover-ends.ts` changes no behaviour, so it owes no case |
| Second judged clause, over `b59e7ab56`: no format another program reads changes | `apps/desktop/src/daemon/leftover-ends.ts:109` | `git show b59e7ab56` | holds: one comment, and one case with its own command |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The child the cases leave with nothing that shows its run starts with an empty environment, and each case's expectation stays as it is | `apps/desktop/test/left-child.ts:19`, `apps/desktop/test/leftover-ends.test.ts:487` | holds: both start with none, no expectation about them changed, and the S4 case reads the processes only once the shell runs, so not while `env` still holds the run's variables |
| The H2 case holds on both kinds of machine, and fails where the environment is taken for a part of the command line | `apps/desktop/test/leftover-ends.test.ts:539-542` | holds: it takes no environment or the whole one for `/bin/sh`, and asks that the command line ends with the case's folder |
| The comments that say macOS shows none for its own programs say what that rests on | `apps/desktop/src/daemon/gate-leftovers.ts:26`, `apps/desktop/src/daemon/leftover-ends.ts:109-111`, `apps/desktop/test/left-child.ts:10`, `apps/desktop/test/leftover-ends.test.ts:540`; the sentence of `docs/architecture.md:469` and of `docs/architecture.ko.md:469` | holds: each names System Integrity Protection. The two comments of the `TMPDIR` cases name the empty environment in its place |
| The hosted `unit` jobs pass on a pull request into `main` | `gh pr checks 1849`, and each `unit` job's head commit from GitHub's list of jobs | holds: the three `unit` jobs passed at `e9762ec8d` on the draft into `main`, closed unmerged. The commits after it touch the work item's records alone |
| Owlery does what its rule says on both machines, so the product does not change | the diff of `apps/desktop/src/` | holds: comments alone |

## Notes

No note.

```aicd
target: cca5c9efb against 0ec434c4d
confirms: round-1#1
Verdict: cleared
```
