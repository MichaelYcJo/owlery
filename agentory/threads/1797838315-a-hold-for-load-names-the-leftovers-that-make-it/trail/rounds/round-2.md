# Review round 2: 1797838315-a-hold-for-load-names-the-leftovers-that-make-it

```aicd
target: 17801ba54, fixes 7af4d197d..17801ba54
```

In this record `<root>` is the repository's worktree of the branch, and `<clone>` is the round's own clone of the branch at `17801ba54`, made in the proofer's scratch folder with `git clone --no-local`, with the worktree's two `node_modules` folders copied in. This is a verifying round. It reviewed the fix diff `7af4d197d..17801ba54`: the orchestrator's `ae5c1d3a4` and `e895a737f`, the fix pass's `20a181280`, `b38e38104`, `305bd39cd` and `663580998`, and the record commit `17801ba54`. The range holds no merge of the base.

Facts carried from round 1 and not established again: where the sentence of a running second run is set (`apps/desktop/src/daemon/daemon-gate.ts:412`, opened again for break B1), the shapes of probe P1, and the seams of the build outside the fix diff that round 1 broke (B2, B3). Every verdict below was reached on the code at `17801ba54`.

## Findings

### 1. The rule in `docs/architecture.md` still reads as counting only a check's folder, though the code now counts a heavy command's folder too

```aicd
severity: should
kind: acted-on record
location: `docs/architecture.md:459`, `docs/architecture.ko.md:459`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md:97`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md:102`
evidence: executed `git grep -n -F "a path inside a run's folder" -- docs agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it apps/desktop/src` and `git grep -n -F "어떤 실행의 폴더 안의 경로" -- docs agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it` at `<root>`; read `docs/architecture.md:459`, `docs/architecture.md:465`, `docs/architecture.ko.md:459`, `apps/desktop/src/daemon/gate-leftovers.ts:149-152`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/changelog.md:5`
reopens: round-1#1
```

Why it matters: round-1#1's close fixed the code. `namesRunFolderIn` now counts a path inside a folder `owlery-heavy-*` beside `owlery-gate-*` (`gate-leftovers.ts:152`), and probe P1, run again, confirms it. The close also claimed that `docs/architecture.md:459` and its Korean edition "say 'a run's folder' and name no prefix, which covers both folders, so they stand unchanged". The orchestrator's `ae5c1d3a4` makes the same claim for the `to` of `## Rule changes`. The paragraph at `docs/architecture.md:459` does not read that way. It is the paragraph of the broad gate. It defines one folder: "Owlery makes a folder for each run of the command, outside the worktree, under `/tmp` as `owlery-gate-`". A few sentences later it says that a leftover of an earlier run is a process "whose arguments name a path inside a run's folder". In that paragraph, a run's folder is the check's folder it has just defined. The heavy command's folder is described only in a later paragraph (`:465`). There it is called "a folder for each command it runs", and it is compared to the gate's folder ("as a gate run's is"). It is never called a run's folder. The Korean sentence, "어떤 실행의 폴더 안의 경로", reads the same way under `:459`'s definition of the `owlery-gate-` folder.

So the sentence has two readings. The reader who acts on it gets the narrow one. A framer of `frame/questions.md` Q1, which would end the leftovers, would read this rule to learn which processes count, and would leave out a heavy command's orphans. An inspector reading the policy against `gate-leftovers.ts` would find a difference from it that is not there. The builder found that the changelog needed a sentence to say this (`changelog.md:5`, "A run's folder is a check's, `owlery-gate-*`, or that of a heavy command the runner ran, `owlery-heavy-*`"). The policy document holds no such sentence.

The two `git grep` commands printed the English sentence at `docs/architecture.md:459` and in the `to` at `frame/design.md:97`, and the Korean one at `frame/design.md:102`, with `docs/architecture.ko.md:459` read beside it. They also printed `changelog.md:5`, which already names both folders, a docstring of `gate-leftovers.ts`, which already names both, and lines of the phase record and of round 1's record, which describe the run. A search on the sentence's words is a sample under contract rules 12 and 19: a statement of the fact in other words would escape it. The `to` lines stand in the frame, so their rewrite is the orchestrator's. The two documents are the builder's.

```text
docs/architecture.md:459, in the sentence opening "Before it asks for its turn, Owlery takes", and the `to` of `frame/design.md:97`:
  ... each process whose parent is process 1 and whose arguments name a path inside a run's folder, a check's run's folder `owlery-gate-` or the folder `owlery-heavy-` the runner makes for a heavy command, and each process that descends from one, ...

docs/architecture.ko.md:459, in the matching sentence, and the `to` of `frame/design.md:102`:
  ... 부모가 프로세스 1이고 인자가 어떤 실행의 폴더, 곧 검사의 실행 폴더 `owlery-gate-`나 실행기가 무거운 명령마다 만드는 폴더 `owlery-heavy-` 안의 경로를 밝히는 프로세스, 그리고 그런 프로세스에서 이어진 프로세스가 그것입니다.
```

```aicd
verdict: deferred #1781
answer: Deferred by the default of the plugin's skills/code-review/orchestration.md: no `must` is open, so no round follows, and the fix changes two policy documents, `docs/architecture.md` and its Korean edition, past the one file the counted clause of *A small change* allows after the last round. #1781 holds the finding with the round's text for both editions. The code it names counts both folders, as the round confirmed by its probe P1; what stays is the sentence a reader acts on.
```

## Confirmations

```aicd
confirms: round-1#2
```
What holds: `chain-command-stages.ts:542-543` says `gateAgainSays(check, first.again.left)` through `context.say` once a first run ends in a run again. It says it before `gateRun` asks for the second run's turn, so a pane's error output carries the sentence while the second run waits and runs, as *Scope* item 3 asks. The A4 case of `chain-command-gate-leftovers.test.ts:138-151` asserts that line once, naming the spinning process, both for the run again that passed and for the one that failed twice. The case of `chain-command-stages.test.ts:697-698` asserts it before the turn's waiting line, so the order is held too, read. The fix adds one call and replaces no mechanism, and it is not a race. Its class is every runner path that runs a second run, and `gateRun` with `alone` true is called only at `chain-command-stages.ts:544`, read. Its two mutants are read as a claim, and the assertions pin both: one with the line taken out, and one with its words emptied.

```aicd
confirms: round-1#3
```
What holds: after `second.on`, the case of A1, A2 and A13 at `chain-gate-leftovers.test.ts:151-157` waits through the harness's `c.until` for a client chain whose last stage holds no `waits`. It then reads `says` from that chain. The daemon sets the running stage and its sentence in one `chainSet` (`daemon-gate.ts:412`), so the read now stands on the daemon's state and not on the order of a file and a message. The race was in the case's own read, which `skills/code-review/when-a-case-acts.md` names as its third form, so no product window is owed. Break B1, run again at `17801ba54`, sent the case red with the running sentence, executed (`## Probes`).

What matched: the question of whether the change does what the issue asks. The issue names orphans "whose parent is 1 and whose path is under `$TMPDIR/owlery-*`", and its title names "leftovers of an earlier gate". The reading at `17801ba54` counts an orphan under a check's folder, and an orphan under the folder the runner makes for a heavy command. That includes a launcher run inside either folder, whose own folder stands inside the one it was handed (`docs/testing.md:186`). Probe P1, run again, counted `/tmp/owlery-gate-*`, `/tmp/owlery-heavy-*/tmp/owlery-suite-*` and `/private/tmp/owlery-heavy-*`. It left out `/tmp/owlery-suite-*` and `/private/tmp/owlery-suite-*`, and a heavy folder named with no path inside it, executed. The folder `owlery-suite-*` directly under `/tmp` belongs only to a launcher run outside both a gate and the runner, so leaving it out leaves no gate's leftover unnamed. *Out* states this as the orchestrator's decision in `ae5c1d3a4`, grounded on the rejected row of `frame/plan.md:24`.

What matched: the question of whether what worked before still works. The fix diff changes only one thing a check's run reads: the alternation of `namesRunFolderIn` (`gate-leftovers.ts:152`). A check's folder is matched as before, and the boundary before the parent stands. The A7 case keeps its exclusions and adds pid 913 (`gate-leftovers.test.ts:196`), read. The new line of the pane goes to the error output through `CommandContext.say`, which `chain-command-here.ts:59` declares as required. No reader parses the error output of `gate`. Its answer on the standard output is unchanged, and `chain-command-gate-leftovers.test.ts:74` still reads it, read.

What matched: the question of whether the tests protect the change. These are the seams the fix diff touches. `gate-leftovers.ts#namesRunFolderIn` now reads `gate-folder.ts#HEAVY_FOLDER_PREFIX`. `chain-command-stages.ts#gate` now calls `chain/says.ts#gateAgainSays`, and writes through `CommandContext.say`. The fix pass's close blocks claim a break of each. The three mutants of the alternation are pinned by pids 806 and 913. The two mutants of the line are pinned by the A4 assertions, which name the spinning process. Each is read as a claim, and reading settles it. The round ran break B1 again for the case that 305bd39cd changed, executed.

What matched: the frame places the reading of earlier runs' leftovers in `gate-leftovers.ts` (*Scope* item 5). The fix diff adds the heavy prefix there. The pane's line is wiring in `chain-command-stages.ts#gate` that takes its sentence from `chain/says.ts`, read.

One subject: `apps/desktop/test/chain-command-stages.test.ts` still holds the cases of the chain command's stage subcommands. The one line this fix range adds stands inside its existing case of a gate run again for load.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/next`, run at `<root>`, printed one line, executed: "apps/desktop/test/chain-command-stages.test.ts: 982 lines, past the guide of 800, and 978 at the merge base with origin/release/next." The `One subject:` line above answers it.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run at `<root>`, printed two lines, executed. Both cases stand:

- `paired bodies`, `apps/desktop/test/gate-outcome.test.ts:52` with `:56`: the first case holds a first run that exited with a code, and the second a first run that a signal ended. They reach the two arms of `chain/says.ts#endedWith` that give a run again, so neither holds the other's fact.
- `paired titles`, `apps/desktop/test/chain-command-gate-leftovers.test.ts:103` with `apps/desktop/test/chain-gate-leftovers.test.ts:104`: one runs the chain command's `gate` in the case's own process, and the other runs the daemon's chain. The two runners decide and record a run again in separate code (`frame/design.md` G2), so each case holds a fact of its own runner.

## Nits

| What differs | Location |
|---|---|
| Item 5 says the part on leftovers of runs outside a gate "is held there", in #1620, "and in `plan.md` *Overlap with the release*". Since `ae5c1d3a4`, the Overlap row of #1620 and *Out* take `owlery-heavy-*` in and leave the launcher's `owlery-suite-*` out, so the part is held only for runs through the runner. | `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md` *What the daemon could do beyond the issue* |
| *Scope* item 5 says the module's subject becomes "the processes runs of a check's command left", and the `chosen` row at `frame/plan.md:36` grounds the placement on "which processes runs of a check's command left". Since `20a181280`, the module also counts what a heavy command's run left. | `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md:51` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The screenshot run, which `agentory/config.json` `Check inputs` `screenshots` selects through `apps/desktop/src/daemon/chain/says.ts`, a file the work item's diff changes. The fix range does not change it. | `apps/desktop/src/daemon/chain/says.ts` | the orchestrator |
| The suite, the repository-wide lint and the typecheck, labelled `unverified`. `gaps.md` `## Not verified` hands them to the broad run, and the label is honest: the close blocks name only narrow runs. | `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/gaps.md` | the orchestrator, by the broad run `node scripts/gate.mjs` |

## Probes

| Command | Result |
|---|---|
| P1, written again from round 1's row and widened: `<clone>/apps/desktop/test/test_tmp_earlier.test.ts`, a `logic` case that gives `earlierLeftoversOf` eight processes with parent 1, then `cd <clone>/apps/desktop && node scripts/test-in-electron.mjs test/test_tmp_earlier.test.ts` | exit 0: it printed `PROBE counted: [11,13,15,18]`. Counted: `/tmp/owlery-gate-*`, `/tmp/owlery-heavy-*/tmp/owlery-suite-*`, `/private/tmp/owlery-heavy-*` and `/tmp/owlery-heavy-/tmp/` (a name with nothing after the prefix). Left out: `/tmp/owlery-suite-*`, `/private/tmp/owlery-suite-*`, a heavy folder named with no path inside it, and `/var/tmp/owlery-heavy-*` |
| B1, run again: in `<clone>`, `daemon-gate.ts:412` edited to `gateRunsSays(check, null, unread)`, then `cd <clone>/apps/desktop && node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts -t "while a run again waits"`, then the edit restored | exit 1: the case of A1, A2 and A13 failed with `expected 'The broad gate is running.' to be 'The broad gate failed while the machine was over its load, and runs once more, alone; 1 process left by earlier runs was running, using 0.8 cores (pid <id>).'` |
