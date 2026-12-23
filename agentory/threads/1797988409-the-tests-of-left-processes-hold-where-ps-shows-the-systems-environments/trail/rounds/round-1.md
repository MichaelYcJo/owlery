# Review round 1: 1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments

```aicd
target: 527e22950 against origin/release/next
```

`<scratch>` in this record is the round's scratch directory, and `<clone>` is a clone of the target in it, deleted at the round's end.

## Findings

### 1. The comment on the processes a live run needs still says the system hides a shell's environment, with no condition

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/leftover-ends.ts:109`
evidence: executed `git grep -n -i -E "(hide|hides|hidden|shows? (no|none)).{0,80}environment|environment.{0,80}(hide|hides|hidden|shows? (no|none))" -- . ':!agentory'`
```

Why it matters: the third item of the issue's *Done when* asks that the comments that say macOS shows no environment of its own programs say what that rests on. `apps/desktop/src/daemon/leftover-ends.ts:108-109` gives the reason why a maker's descendant is spared whatever it names: "since the system hides the environment of the shell that leads a run's command". That shell is `/bin/sh`, so the sentence states the same fact, and it is false on a machine that shows those environments, such as GitHub's runner. A reader who tests the rule there finds the reason untrue and can take the rule for a needless one, while a machine with System Integrity Protection on needs it. The code is right on both machines, and only the comment changes.

The search printed these other statements of the fact. `apps/desktop/src/daemon/gate-leftovers.ts:26` and `apps/desktop/test/left-child.ts:10` carry the condition. `apps/desktop/test/leftover-ends.test.ts:157` describes a process of a made-up reading and holds on any machine. `docs/architecture.md:469` and `docs/architecture.ko.md:469` carry the condition too. A search on words is a sample; the round also read the comments of `leftover-ends.ts`, up to its function `endShown`, and of `gate-leftovers.ts`, up to its function `runLeftovers`, and found no other.

```ts
 *   of the makers. A maker's descendant counts whatever it names, since the
 *   system hides the environment of the shell that leads a run's command
 *   where System Integrity Protection is on
 *   (`gate-leftovers.ts#ENVIRONMENTS_ARGS`).
```

```aicd
verdict: fixed b59e7ab56
answer: the comment now says that the system hides the environment where System Integrity Protection is on, in the round's text. The round's search prints no other statement of the fact without its condition.
```

### 2. The closing memo holds no row for the hosted `unit` jobs, which the issue asks to pass

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments/gaps.md:5`
evidence: read `agentory/threads/1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments/gaps.md:5`, `agentory/threads/1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments/routing.md:22`, `docs/testing.md:241`
```

Why it matters: the fourth item of the issue's *Done when* is that the hosted `unit` jobs pass on a pull request into `main`. The table `## Not verified` names the broad run alone, and `## Not done` says that nothing of the issue is left out. The broad run is on a Mac that hides these environments, so it cannot answer that item. A reader who settles by the memo takes the item as met with no hosted run read. `routing.md` says that a draft pull request runs the jobs, and names neither the open item nor who reads its result.

```markdown
| The hosted `unit` jobs pass at the branch's head on the draft pull request into `main`, the last item of the issue's *Done when* | the orchestrator, from the draft's jobs, before the inspection |
```

```aicd
verdict: fixed 9de6747d7
answer: the table names the hosted jobs, the `app` job among them, and who reads them before the inspection.
```

## Confirmations

What matched: whether the change does what the issue asks, its third and fourth items aside (findings 1 and 2). The two children that nothing should show, `apps/desktop/test/left-child.ts:19` and `apps/desktop/test/leftover-ends.test.ts:487`, start with an empty environment, and each expectation about them is unchanged. With copies of the shell, `tail` and `perl` whose environments `ps` shows, all 127 cases of the five files that leave real processes and read what became of them passed.

What matched: whether what worked before still works. The one product file of the diff changes a comment alone. The product also does right on a machine that shows these environments. Beyond the processes in the group of the run's shell and what descends from a process shown to come from the run, `apps/desktop/src/daemon/leftover-ends.ts:149` ends one only where its arguments name the run's folder and its environment holds the run's own `TMPDIR` or `OWLERY_GATE_NOTES`. A person's `/bin/sh` or `tail` holds those values only where it was started from a process of that run. That is the rule every program that is not macOS's own already meets on any Mac, and `sparedOf` still spares what a live run needs. A live run's shell that shows its environment is spared by that too.

What matched: whether the tests protect the change. With the two empty environments taken out under the same copies, five cases failed, the ones `gaps.md` names. The H2 case failed when the reading took the environment for a part of the command line. It accepts both answers of `ps` for `/bin/sh`, and its Node process still pins that an environment is read at all.

What matched: the diff touches no seam between modules of the product, so the round owed no break of one.

What matched: the sentence of `docs/architecture.md` and the one of `docs/architecture.ko.md` say the same: where System Integrity Protection is on, macOS shows no environment of its own programs, and there such a process outside the group is named and left.

No file grew past the guide of 800 lines: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names none.

The one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` pairs `apps/desktop/test/chain-command-stages.test.ts:519` with `apps/desktop/test/chain-gate.test.ts:588`. Both stand: the first holds the run the chain command starts in a pane, and the second the run the daemon's own chain starts, and each path builds the command's environment and commits the record in code of its own (`apps/desktop/src/daemon/chain-command-stages.ts:654`, `apps/desktop/src/daemon/daemon-gate.ts:427`).

A gap that is no finding: `apps/desktop/test/leftover-ends.test.ts:487` waits for no sign that `/usr/bin/env` has started the shell. On a machine that shows these environments, a reading that came before that would show the run's variables. Several runs of `ps` stand between the start and the reading that decides a signal, and the round saw no failure of it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the hosted `unit` jobs pass at the target: they were queued when the round read them | the draft pull request into `main` | the orchestrator |
| Whether System Integrity Protection is off on GitHub's runner, as the new comments say. The issue shows that `ps` prints the environment of `/bin/sh` there, and no record holds a reading of the protection itself | `apps/desktop/src/daemon/gate-leftovers.ts:26`, `apps/desktop/test/leftover-ends.test.ts:540` | the orchestrator |
| Whether the clause of `docs/testing.md` that such a work item's "frame names what produces the failure" is met by the issue naming it. `routing.md` gives that reason for having no frame | `docs/testing.md:243` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In `<clone>`, with the shell, `tail` and `perl` the cases leave replaced by copies signed ad hoc, whose environments `ps` shows, and `COMMAND_CHARS` raised to 600 for the copies' longer paths: `node scripts/test-in-electron.mjs test/leftover-ends.test.ts test/chain-gate-leftovers.test.ts test/chain-gate.test.ts test/chain-command-stages.test.ts test/chain-command-gate-leftovers.test.ts` | exit code 0, 127 cases passed |
| The same without `chain-gate-leftovers.test.ts`, with `env: {}` taken out of `left-child.ts` and `/usr/bin/env -i` out of `leftover-ends.test.ts` | exit code 1, 5 of 113 cases failed: the S4 case of `leftover-ends.test.ts`, the `TMPDIR` case of `chain-gate.test.ts` and of `chain-command-stages.test.ts`, and in `chain-command-gate-leftovers.test.ts` the case of a signal while the check's command runs (S4 of #1773) and the case of a process a `gate` that still runs detached (S1, S2 of #1760) |
| The same copies, with `PROCESSES_ARGS` of `gate-leftovers.ts` changed from `-axww` to `-axwwE`: `node scripts/test-in-electron.mjs test/leftover-ends.test.ts -t 'are read with the environment'` | exit code 1, the H2 case failed: `expected [ false, undefined, false ] to deeply equal [ true, 'environment', true ]` |
