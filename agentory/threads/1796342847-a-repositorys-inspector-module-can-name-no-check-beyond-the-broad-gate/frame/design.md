# Design: a repository's inspector module can name no check beyond the broad gate (#768)

## Grounding

The tree as read at `b4270d5e`. The frame of #348, on which this work stands, as read at `931f0aa4` on `origin/feat/348-the-daemon-reads-only-the-owl-chains-inspector-module`, and the frame of #347, on which #348 stands, as read at `c5a586a0` on `origin/feat/347-a-person-cannot-run-a-workflow-of-their-own`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *A workflow as data* | A check is a command Owlery's code runs at the commit and reads by its exit code, and a passed run is a block of `trail/gate.md`. H1 to H3 keep both, and `## Rule changes` states the form of a check beyond the broad gate and the gate's step over several checks. |
| `docs/iadd.md` *What holds for every workflow* 5 | A run holds at a later commit where no path of its input differs and no commit of the branch's own between them changed one. H4 applies that rule to each check with its own input, so a check whose input nothing changed does not run again (acceptance row 6). |
| `docs/iadd.md` *What holds for every workflow* 1, with #348's acceptance row 8 | A branch that changed its module's files runs neither the gate nor the inspection under that module. So the list of checks, which stands in the module's file, is never the branch's own, and only the commands and inputs in `agentory/config.json` are left for the prompt to name (H5, `frame/plan.md` *Alternatives considered*). |
| `docs/iadd.md` *What is the Owl Chain's alone* | The broad gate is the Owl Chain's module's one check, and the Owl Chain's module keeps it alone (acceptance row 10). |
| `docs/iadd.md` *The record blocks*, the bullet on the gate record | The run block's form, which H3 extends by one line. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraphs on the broad gate, on heavy commands and on `Check inputs` | How the broad gate runs, takes its turn on the machine and reads its input. H2 and H4 give each check the same. |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own (*Scope* item 2). A file under `apps/desktop/src` stands around 800 lines and never passes 1,000. |
| `docs/design.md` *Components and their states*, the row "The lines of the daemon's chain" | The gate's line says "Broad gate" with its command. `## Rule changes` has it name the check (acceptance row 13). |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell in `frame/plan.md`. |
| `docs/roadmap.md` *Milestones*, the row `Workflows: a person's own, and shared` | Its done criteria hold "A module that names two checks runs both before the inspection, and a failed check stops it", which acceptance rows 1 to 3 deliver. |

The policy root holds no index file: `docs/README.md` does not stand at `b4270d5e` (`executed`, `ls docs`). Each `file:` of `## Rule changes` names a document of `docs/` that a clause above or a fact below shows to state what this work changes.

Facts the scope, the decisions and the order stand on:

- **read**, `apps/desktop/src/daemon/workflow.ts`: a check is `{ name, command: { config } }`, a command the repository's `config.json` names under the key `config`, and the loader refuses a module whose `checks` is not the list of the one broad gate check. #348's H2 holds a repository's module to the same list. *Scope* item 1 and `## Removes` lift it.
- **read**, `apps/desktop/src/daemon/stage-records.ts`, the broad gate's part, and `apps/desktop/src/daemon/gate.ts`: the gate's command is the `Broad gate` key of `config.json` in the worktree at the head the step was read at, refused with nothing started where it is empty. Owlery's code starts it with `/bin/sh -c` in the worktree with no terminal and a notes file of its own. A pass appends one run block, `run: <head> against <base>`, to `trail/gate.md` as the head holds the file, and commits it.
- **read**, `apps/desktop/src/daemon/records-place.ts`: the keys of `Check inputs` the daemon reads are `Broad gate` and the names of `Heavy commands`, and an entry under any other name is reported as one no command takes. So a check named by a `Heavy commands` entry has its input in the vocabulary the daemon already reads (H2).
- **read**, `apps/desktop/src/daemon/machine-turns.ts`: a turn on the machine is asked by a name and a place, and the place `gate` is served first. The broad gate asks under `Broad gate`.
- **read**, `apps/desktop/src/daemon/record-blocks.ts` and `pr-check/lib/fields.py`: a run block holds `run:` and at most one `plugin:`, and both readers refuse a line of any other key.
- **executed**, a probe under the framer's scratch directory that hands `pr-check/lib/fields.py` at `b4270d5e` a gate record whose run block holds `check: lint`: the reader returns no block and refuses the line, "`check: lint` is no field of a run block, which takes `run:` and `plugin:`". The `pr-check/` of `b4270d5e` is Owlery 0.3.4's, so a repository whose `.github/workflows/owlery-inspection.yml` fetches the check of 0.3.4 or earlier fails a gate record that holds a `check:` line (acceptance row 11).
- **read**, `.github/workflows/owlery-inspection.yml` and `apps/desktop/src/daemon/records-place.ts`, the workflow's text and the reading of its pinned version: a repository's workflow fetches `pr-check/` at the tag of one Owlery version, and the app offers to move it to its own version once the person read it.
- **read**, `pr-check/skills/code-review/scripts/chain_check.py`, the arm `broad gate`: it takes the last run block of `trail/gate.md` as the broad gate's newest run and judges it against HEAD with the `Broad gate` entry of `Check inputs`. It reads no inspector module.
- **executed**, ``git grep -n -E 'readGate\(|lastRun\(|RUN_BLOCK' -- apps/desktop/src scripts pr-check`` at `b4270d5e`, the callers of each program's one reader and writer of run blocks. The daemon reads the newest run in `apps/desktop/src/daemon/chain/standing.ts` (the gate's commit the chain judges), in `apps/desktop/src/daemon/chain-records.ts` (the commit the window's approval line, the commit marks and the inspection sheet name, the last through `apps/desktop/src/daemon/inspection-sheet-records.ts`) and in `apps/desktop/src/daemon/github.ts` (the pull request body). `apps/desktop/src/daemon/inspection-records.ts` writes the block. `apps/desktop/src/daemon/records-migration.ts` reads the form to migrate records and decides nothing on which run is newest. The pull request check reads it in `chain_check.py`. `scripts/gate.mjs` and `scripts/gate-reruns.mjs` read and write this repository's own gate records, which AgenticSeal's gate writes, and hold as they stand. *Scope* items 3 and 4 name each reader of the newest run.
- **read**, `apps/desktop/src/daemon/chain/standing.ts` and `apps/desktop/src/daemon/chain/step.ts`: the chain's standing holds one gate's commit, the paths of the gate's input changed since it, and the paths a merge of the base dropped, and the gate holds where neither holds a path but a closing record. H4 holds this rule for each check.
- **read**, `apps/desktop/src/daemon/chain/prompts.ts`, the inspection's prompt: it names the gate's record, and the gate's commit where it is not the target, with the sentence that no path of the gate's input differs between them. It names no change to `config.json`.
- **read**, `apps/desktop/src/shared/protocol-chain.ts` and `apps/desktop/src/renderer/view/facts.ts`: a chain stage of the kind `gate` holds its run's command, exit code and whether its output was kept, and the view's foot draws the newest such stage as the gate's line, with "Broad gate" and the command.
- **read**, `apps/desktop/src/daemon/chain-command-stages.ts`, `gate`: one call runs the broad gate in its turn on the machine, and once more alone where its first run failed while the machine was over its load, and records a pass or ends refused with what the command printed.
- **read**, `apps/desktop/role-bundle/agents/inspector.md`, *Owlery holds that the gate passed on the audited commit's input*, and the table of invariants of `apps/desktop/role-bundle/skills/core/SKILL.md`: both speak of "the newest run of `trail/gate.md`" as the broad gate's. That holds of the Owl Chain's module. Under a repository's module the prompt names each check and its commit (H5), and *Scope* item 11 leaves the bundle's texts as they stand.
- **executed**, ``git grep -n -i -E 'one check|broad gate alone|BROAD_GATE_CHECK|its one check|runs one check|the one check|a check beyond' HEAD -- apps scripts pr-check docs README.md CLAUDE.md ':!*.ko.md'`` at `b4270d5e`, a sample by wording, for the places that state the hold this work lifts. It prints `apps/desktop/src/daemon/workflow.ts`, the docstring of the broad gate's check, the loader's comment and its refusal, and the cases of `apps/desktop/test/workflow.test.ts` that pin that refusal, which *Scope* item 1 and `## Removes` change. It prints `docs/iadd.md` *What holds for every workflow* 5, which `## Rule changes` rewrites, and `docs/iadd.md` *What is the Owl Chain's alone* and `apps/desktop/role-bundle/README.md`, which state the Owl Chain's module and hold as they stand. Its other lines use "one check" of a pull request's checks or of a stage's records, and hold. #348's build adds statements of the hold of its own, which `frame/plan.md` *Alternatives considered* leaves to the build's search.
- **executed**, `wc -l` at `b4270d5e`: `apps/desktop/src/daemon/workflow.ts` 267, `apps/desktop/src/daemon/daemon-gate.ts` 390, `apps/desktop/src/daemon/chain-command-stages.ts` 505, `apps/desktop/src/daemon/chain/standing.ts` 355, `apps/desktop/src/daemon/chain/step.ts` 539, `apps/desktop/src/daemon/chain/prompts.ts` 489, `apps/desktop/src/daemon/records-place.ts` 741, `apps/desktop/src/daemon/github.ts` 774, `apps/desktop/src/daemon/record-blocks.ts` 620, `apps/desktop/src/renderer/view/facts.ts` 392, `apps/desktop/test/chain-command-stages.test.ts` 680, `apps/desktop/test/chain-gate.test.ts` 626. `scripts/file-sizes.mjs` holds the guide of 800 and the limit of 1,000. The frames of #347, #348, #349, #418 to #420 and #756 grow some of these files too.
- **executed**, `git show` of the frames of the release's other work items after `git fetch origin` on 2026-12-04: #347 at `c5a586a0`, #348 at `931f0aa4`, #349 at `c76b5d99`, #756 at `77376d69`, #418 to #420 at `92cec8dd`, #699 and #487 at `1dfc69e2`, #545 at `9378789c`, and #700 with #508 and #542 at `eb9d8a44`. The branches of the other three items of #700's split, of #352 and of #351 held no frame at `f3c21c38`, `16ba48a9`, `2759c9ee`, `89fd0110` and `bfe4b6cd`. `frame/plan.md` *Overlap with the release* is written from these. Where an operation of `## Rule changes` changes a sentence that #348's `## Rule changes` writes, its `from` quotes #348's `to`, since this work merges after #348's.
- **executed**, a probe under the framer's scratch directory that hands the designs of #347 and #348 at the commits above, and this one, to the plugin's reader, `skills/settle/scripts/rule_changes.py` of AgenticSeal 0.50.2, and places each operation of #347's, then of #348's, then of this design's `## Rule changes` in the document it names as `b4270d5e` holds it, in memory: the reader refused no line of this design, left none unread, and placed each operation. So no phase edits a document of the policy root.

## Scope

In:

1. **The form of `checks` is lifted** to H1, for a repository's module and the Owl Chain's alike. Its rules stand with the form, beside the rules #348 keeps there for both, in `apps/desktop/src/daemon/workflow.ts`, with the refusals of acceptance row 5.
2. **A module's checks at the head** are a new subject and stand in `apps/desktop/src/daemon/gate-checks.ts`: each check's command and input read from `agentory/config.json` (H2), whether each check's newest run holds at the head, which check the gate's step owes (H4), and the changes to a check's command or input since the commit the branch last shared with its base (H5).
3. **The gate record's `check:` line** (H3), in the daemon's reader and writer, and the broad gate's newest run read as the newest block with no `check:` line wherever the daemon takes it: the chain's standing, the commit the window's approval line, the commit marks and the inspection sheet name, and the pull request body (acceptance row 7).
4. **The pull request check** takes the `check:` line in a run block and reads the broad gate's newest run as the newest block with no `check:` line (acceptance rows 1 and 7). It judges no other check.
5. **The chain command's gate**: `owed` names the check the gate's step owes, `gate` runs that check and records it, and both end refused as acceptance rows 3 and 4 state.
6. **The daemon's chain's gate**: one stage of the kind `gate` per check it runs, and the chain's stop names the check (acceptance rows 2, 3, 4, 9 and 12).
7. **The inspection's prompt** in both launches names each check of the work item's module and each change to a check's command or input (H5, acceptance row 8).
8. **The window's line of the gate** names the check (H6, acceptance row 13).

Out:

9. **A repository's module that names no broad gate.** The pull request check owes the broad gate's run and reads no module, so a repository's module names the broad gate among its checks (H1). Dropping it needs the check to read the module, which #348's frame decided against.
10. **The pull request check judging a check beyond the broad gate.** It reads no module, so it cannot know which checks a module names. Owlery's chain holds them before the inspection and at each step after it (H4): a merge of the base after a cleared inspection that changes another check's input owes that check in the chain. The pull request check reads the broad gate alone, as before this work.
11. **The role bundle's texts** that speak of "the newest run of `trail/gate.md`" as the broad gate's (*Grounding*). They hold of the Owl Chain's module, and under a repository's module the prompt names each check (H5). A change to them belongs to the weighing of AgenticSeal's texts that #545 records and #700's items make.
12. **How a check's command is bounded outside the sandbox** is #314's, as #348's frame decided for the broad gate. **Whether an agent's preflight on a local server is a check a module names** is #120's.
13. **The ledger's entry and the commit marks of a check beyond the broad gate.** *What the daemon could do beyond the issue* names both.

## What the daemon could do beyond the issue

The daemon sees every work item's gate records, every check's run and output, and the ledger of the machine. Each line says whether the candidate is cheap and inside the issue's scope. None is in *Scope*.

- **Name the check in each ledger entry of a gate's run.** The ledger's entry for a gate names the stage `gate` alone, so the cost of a lint and of the suite add up under one name. Cheap, and beside the scope: one field of the entry, read where the window sums the cost.
- **Say at the first step after the commit, and not at the gate, that the module names a check whose command `config.json` does not name.** Acceptance row 4 stops the gate's step. The daemon reads the head at each step and could say it on the work item's line before the rounds end. Cheap, and beside the scope: the same read at an earlier step.
- **Keep each check's output, and not the newest run's alone.** The window shows what the newest run printed, so a later check's pass hides the output of an earlier one that passed over a case it ran again. Cheap, and beside the scope: one file per check in the run folder.
- **Mark each check's passed run on the work item's commits**, beside "Gate passed". Not cheap: the view, its words and its screenshots. Outside the scope.
- **Say which check fails on one run and passes on the next**, across work items, from the ledger and the kept outputs. Not cheap, and outside the scope.

## User scenarios & acceptance *(mandatory)*

In each row "the work item's module" is the module #348's H3 gives at the work item's commit, "a module with two checks" names in its `checks` the check `lint`, whose `config` is a `Heavy commands` entry `lint`, and then the broad gate, and "refused" has #348's H5 ends. A row is cited by the number that opens its first cell.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. Two checks in a pane | Given a work item whose module has two checks, when the chain command's `owed` is asked after the rounds settle, then it names the gate's step and `lint`; `gate` runs `lint` and commits a run block that holds `check: lint`; `owed` then names the broad gate, and `gate` commits a run block with no `check:` line; `owed` then hands the inspection. The pull request check passes the branch once `inspect` has recorded a cleared verdict. | A case of the chain command, a case of the check over such a branch, and the run on the real path of phase 1 |
| 2. Two checks in the daemon's chain | Given the same work item, when the daemon's chain reaches the gate, it runs `lint`, then the broad gate, as two stages of the kind `gate`, commits a block for each pass, and then launches the inspection. | A case of the daemon's chain, and the run on the real path of phase 1 |
| 3. A failed check | Where `lint` exits with a code other than 0, or a signal ends it, the step commits nothing for it and no check after it in the list runs. In the daemon's chain the chain stops with a sentence that names `lint`. In the chain command `gate` ends refused with a sentence that names `lint`, followed by what it printed. The blocks of checks that passed before it stay. A first run that failed while the machine was over its load runs once more, alone, as the broad gate's does. | Cases of the daemon's chain and of the chain command |
| 4. A check whose command `config.json` does not name | Where `config.json` at the head names no `Heavy commands` entry `lint`, or one that holds no text, the gate's step is refused before any check's command starts, naming the check and the key. The same holds where `Broad gate` holds no command, as before this work. | Cases of the daemon's chain and of the chain command |
| 5. A module whose `checks` do not hold to the form | Refused, naming the module's file and the key: a `checks` that is no list, or an empty list; a check that is no object, lacks `name` or `command`, or holds another key; a `name` outside H1's grammar; two checks of one name; a `command` that is no object or holds a key other than `config`; a `config` that is no text, or an empty one; two checks of one `config`; a list without the broad gate's check; a check named `broad gate` whose `config` is not `Broad gate`, and one whose `config` is `Broad gate` and whose name is not `broad gate`. | A case for each, which the issue's last *Done when* line asks |
| 6. Only a check whose input changed runs again | After both checks passed, a commit of the branch that changes a path of `lint`'s input and of no other check's input owes `lint` alone; one that changes a path of both inputs owes both, `lint` first; one that changes a closing record alone owes neither. A merge of the base that leaves the head without the base's content at a path of `lint`'s input owes `lint`. A run of the same command by a building stage or by a person through the runner is no passed run of the check. | Cases of the judgment, and a case of the chain command |
| 7. The broad gate's newest run, whichever check ran last | Where the newest block of `trail/gate.md` is `lint`'s, the commit the window's approval line says "Gate passed at", the gate's field of the inspection sheet, the gate's line of the pull request body and the pull request check's broad gate arm each read the newest block with no `check:` line. | A case of each reader |
| 8. The inspection's prompt | The prompt of the inspection, in both launches, names each check of the work item's module, and, for a check whose run names a commit before the target, that commit. Where the target and the commit it last shared with the work item's base, as the chain reads that base, hold different values of a check's command (`Broad gate`, or its entry of `Heavy commands`) or of its entry of `Check inputs` in `config.json`, the prompt names the check, the key and both values. It names no change where none differs. This holds under the Owl Chain's module too. | Cases of the prompt |
| 9. A stop, the time limit and the daemon's end | A check stopped at the person's request or at its time limit stops the chain with a sentence that names the check, and runs no second time. A check the daemon's end cut is ended by the next daemon, which starts the chain again from the records and runs each check owed then. | Cases of the daemon's chain |
| 10. The Owl Chain's module | Under the Owl Chain's module the gate's step runs the broad gate alone, its block holds no `check:` line, and the window's line says "Broad gate", as before this work. | The existing cases of the gate, which hold |
| 11. Older builds | A pull request check of an earlier Owlery refuses a gate record whose block holds a `check:` line (*Grounding*, the probe), and so does a daemon of an earlier build. A chain stage an earlier daemon stored or sent holds no check's name, and the window draws its line as the broad gate's. A window of an earlier build draws a stage that names a check as the broad gate's. A gate record of an earlier build holds no `check:` line and reads as before. | Cases of the window's line and of the daemon's store over a stage with no check's name. The rest is read: an earlier build's code is not this tree's |
| 12. Two work items at once | Two work items whose modules name a check of one `Heavy commands` entry each ask their own turn on the machine, in the place of a broad gate, under that entry's name, and neither's run counts for the other. | A case of the daemon's chain |
| 13. The window's line names the check | While a check runs, the gate's line at the view's foot names that check, with its command and "Stop". After a failure, the line names the check that failed, with the failure's sentence and "Show output" where the daemon kept what it printed. A run of the broad gate says "Broad gate" as before. | A case of the line, and the run on the real path of phase 2 |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | An inspector module's `checks` is a list of one or more checks, in the order they run. A check holds the keys `name` and `command` and no other. `name` is lower-case letters and digits in parts joined by single spaces or single hyphens, the pattern `[a-z0-9]+([ -][a-z0-9]+)*` matched whole, and no two checks of a list share one. `command` holds the key `config` and no other, whose value is a text that is not empty: `Broad gate`, or the name of an entry of `Heavy commands` in `agentory/config.json`. No two checks of a list share a `config`. The list holds `{ "name": "broad gate", "command": { "config": "Broad gate" } }` once, and no other check is named `broad gate` or has the `config` `Broad gate`. The Owl Chain's module holds that check alone. | Phases 1 and 2; a person who writes a module; the frames of #351, whose shared module names its checks by `config` names that each adopting repository's `config.json` fills, and of #352 |
| H2 | At the gate's step, a check's command is the value of `Broad gate` where its `config` is `Broad gate`, and otherwise the value of the entry of `Heavy commands` its `config` names, each in `agentory/config.json` as the head the step was read at holds it. Its input is the entry of `Check inputs` its `config` names, read as the broad gate's entry is read: every path outside the work item's directory where no such entry stands or it does not read, `config.json` always, and no closing record. | Phases 1 and 2; a person who writes `config.json`. The pull request check reads the `Broad gate` entry alone, as before this work |
| H3 | A run block of `trail/gate.md` holds `run: <commit> against <base commit>`, at most one `plugin:` line, and, for a run of a check whose `config` is not `Broad gate`, one line `check: <name>` with the check's `name` of H1. A block with no `check:` line is a run of the broad gate, and Owlery writes no `check:` line for one. The notes the run's command left stand above its block, as the broad gate's do. | The pull request check; the daemon's and the chain command's readers; a person who reads the record. A pull request check of an earlier Owlery and a reader of AgenticSeal refuse such a line |
| H4 | The gate's step is owed where a check of the work item's module does not hold at the head. A check holds where its newest block, for the broad gate the newest block with no `check:` line, names a commit at which its run holds at the head by the rule of `docs/iadd.md` *What holds for every workflow* 5, read with that check's input of H2. A step runs one check, the first of the list that does not hold: one stage of the kind `gate` in the daemon's chain, one call of `gate` in the chain command. Before its command starts, the step reads the command of every check of the list, and stops where one is missing, naming the check and the key. The check runs as the broad gate runs: in its turn on the machine, in the place `gate` under its `config` name, under the broad gate's time limit, with a notes file of its own, and once more alone where its first run failed while the machine was over its load. A pass appends its block and commits it. A failure commits nothing and stops the chain, naming the check. The inspection is owed only where every check of the module holds at the head, on the commit the chain owes it on before this work. | Phases 1 and 2; the frame of #349, whose cases of invariant 5 under each skeleton read this rule |
| H5 | The inspection's prompt names each check of the work item's module by its `name`, with the commit its holding run names where that commit is not the target. For each check whose command or `Check inputs` entry of H2 holds a different value at the target and at the commit the target last shared with the work item's base, as the chain reads that base, it names the check, the key and both values, a key that one commit lacks among them. | The inspector's sessions in both launches |
| H6 | A chain stage of the kind `gate` holds, in its run beside the command, the `name` of the check its run is of, as H1 spells it. A stage an earlier daemon stored or sent holds none and is read as the broad gate's. | Phase 2's window; the daemon's store of chain stages; a window of an earlier build, which does not read it |
| H7 | The cases that hold each rule of `## Rule changes` stand in the test files its `check:` line names. New with this work, beside the module of *Scope* item 2: `apps/desktop/test/gate-checks.test.ts`. | Each phase's build; the settle; the pull request check, which refuses a `check:` line that names no file |

## Rule changes

- change
  file: docs/iadd.md
  section: A workflow as data
  from: A check is a command Owlery's code runs at the commit and reads by its exit code, and a run that passes is a block of `trail/gate.md`.
  to: A check is a name and a command of the repository's `config.json`, its `Broad gate` or an entry of its `Heavy commands`, that Owlery's code runs at the commit and reads by its exit code. A run that passes is a block of `trail/gate.md`, which names the check on a line `check:` unless the check is the broad gate.
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: 검사는 Owlery의 코드가 그 커밋에서 돌리고 종료 코드로 읽는 명령이고, 통과한 실행은 `trail/gate.md`의 블록 하나가 됩니다.
  to: 검사는 이름 하나와 저장소의 `config.json`에 있는 명령 하나, 곧 `Broad gate`나 `Heavy commands`의 한 항목이고, Owlery의 코드가 그 커밋에서 돌리고 종료 코드로 읽습니다. 통과한 실행은 `trail/gate.md`의 블록 하나가 되고, 그 검사가 전체 검사가 아니면 블록의 `check:` 줄이 검사의 이름을 밝힙니다.
- change
  file: docs/iadd.md
  section: A workflow as data
  from: Its `checks` name the repository's `Broad gate` command as the one check.
  to: Its `checks` name the repository's broad gate once, as the Owl Chain's module does, and may name other commands of the repository's `Heavy commands` before or after it, each once, in the order they run.
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: `checks`는 저장소의 `Broad gate` 명령 하나를 검사로 밝힙니다.
  to: `checks`는 Owl Chain의 모듈처럼 저장소의 전체 검사를 한 번 밝히고, 그 앞이나 뒤에 저장소의 `Heavy commands`에 있는 다른 명령을 하나씩, 도는 순서대로 밝힐 수 있습니다.
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **The gate's step runs the checks of the work item's inspector module one at a time, in the module's order, and stops at the first that fails, naming it.** A check's command is the value of `Broad gate`, or of its entry of `Heavy commands`, in `config.json` as the head the step is read at holds it, and its input is its entry of `Check inputs`, read as the broad gate's is. Before a check's command starts, Owlery reads the command of every check the module names, and stops the step where `config.json` names none, naming the check and the key. A step runs a check only where its newest passed run does not hold at the head, as [What holds for every workflow](#what-holds-for-every-workflow) 5 states, so a check whose input nothing changed does not run again. Each check runs as the broad gate runs: in its turn on the machine in the place of a broad gate, under the same time limit, with a notes file of its own, and once more alone where its first run failed while the machine was over its load. A passed run is committed as its block before the next check starts, and a failed run commits nothing. The inspection is owed only where every check of the module holds at the head. Only a run of the gate's step counts, so a run of the same command by a building stage or by a person is no run of the check.
    check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **전체 검사의 단계는 작업의 검수자 모듈에 있는 검사를 모듈의 순서대로 하나씩 돌리고, 처음 실패한 검사에서 그 이름을 밝히며 멈춥니다.** 검사의 명령은 단계를 읽은 head가 담은 `config.json`의 `Broad gate` 값이거나 `Heavy commands`에 있는 그 검사의 항목 값이고, 검사의 입력은 `Check inputs`에 있는 그 검사의 항목이며, 전체 검사의 항목과 같은 식으로 읽습니다. Owlery는 검사의 명령을 띄우기 전에 모듈이 밝힌 모든 검사의 명령을 읽고, `config.json`에 명령이 없는 검사가 있으면 그 검사와 키를 밝히며 단계를 멈춥니다. [모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것) 5가 말하는 대로, 단계는 가장 새로 통과한 실행이 head에서 성립하지 않는 검사만 돌립니다. 그래서 입력이 바뀌지 않은 검사는 다시 돌지 않습니다. 검사마다 전체 검사가 도는 그대로 돕니다. 전체 검사의 자리에서 기기의 차례를 받고, 같은 시간 한도를 지키며, 자기 몫의 메모 파일을 받고, 기기가 부하를 넘긴 동안 첫 실행이 실패했으면 혼자서 한 번 더 돕니다. 통과한 실행은 다음 검사가 시작되기 전에 블록으로 커밋되고, 실패한 실행은 아무것도 커밋하지 않습니다. 검수는 모듈의 모든 검사가 head에서 성립할 때만 빚집니다. 전체 검사의 단계가 돌린 실행만 셈에 들어가므로, 빌드 단계나 사람이 같은 명령을 돌린 것은 그 검사의 실행이 아닙니다.
    check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **The inspection's prompt names each check of the work item's inspector module, and each change the branch made to a check's command or input.** For a check whose run names a commit before the inspected one, the prompt names that commit. Where the inspected commit and the commit it last shared with the work item's base hold different values of a check's command, its `Broad gate` or its entry of `Heavy commands`, or of its entry of `Check inputs`, the prompt names the check, the key and both values. A check runs the command the branch's own `config.json` holds, so without this a branch could weaken its own checks with nothing but its diff to show it.
    check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/chain-prompts.test.ts
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **검수의 프롬프트는 작업의 검수자 모듈에 있는 검사를 하나하나 밝히고, 브랜치가 검사의 명령이나 입력을 바꾼 곳도 하나하나 밝힙니다.** 검사의 실행이 검수한 커밋보다 앞선 커밋을 밝히면 프롬프트는 그 커밋을 밝힙니다. 검수한 커밋과, 그 커밋이 작업의 기준과 마지막으로 공유한 커밋에서 검사의 명령, 곧 `Broad gate`나 `Heavy commands`에 있는 그 검사의 항목이 다르거나 `Check inputs`에 있는 그 검사의 항목이 다르면, 프롬프트는 그 검사와 키와 두 값을 밝힙니다. 검사는 브랜치 자신의 `config.json`이 담은 명령을 돌리므로, 이것이 없으면 브랜치가 diff 말고는 드러나는 것 없이 자기 검사를 약하게 만들 수 있습니다.
    check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/chain-prompts.test.ts
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: The Owl Chain's inspector module names the repository's `Broad gate` command as its one check. Owlery's code runs it, and each passed run stands in `trail/gate.md`. A run holds at the inspected commit where it ran there, or where it ran at an earlier commit, no path of the gate's input, as `Check inputs` of `config.json` names it, differs between the two, and no commit of the branch's own between them changed one.
  to: The Owl Chain's inspector module names the repository's `Broad gate` command as its one check, and a repository's own module may name more. Owlery's code runs each, and each passed run stands in `trail/gate.md`. A check's run holds at the inspected commit where it ran there, or where it ran at an earlier commit, no path of that check's input, as `Check inputs` of `config.json` names it, differs between the two, and no commit of the branch's own between them changed one.
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: Owl Chain의 검수자 모듈은 저장소의 `Broad gate` 명령을 유일한 검사로 밝힙니다. Owlery의 코드가 그것을 돌리고, 통과한 실행은 하나하나 `trail/gate.md`에 있습니다. 실행은 검수한 커밋에서 돌았거나, 그보다 앞선 커밋에서 돌았고 `config.json`의 `Check inputs`가 밝히는 전체 검사의 입력 가운데 두 커밋 사이에서 다른 경로가 없으며, 그 사이 브랜치 자신의 커밋이 그 입력의 경로를 바꾼 적이 없을 때 검수한 커밋에서 성립합니다.
  to: Owl Chain의 검수자 모듈은 저장소의 `Broad gate` 명령을 유일한 검사로 밝히고, 저장소가 직접 둔 모듈은 그보다 많은 검사를 밝힐 수 있습니다. Owlery의 코드가 검사마다 돌리고, 통과한 실행은 하나하나 `trail/gate.md`에 있습니다. 검사의 실행은 검수한 커밋에서 돌았거나, 그보다 앞선 커밋에서 돌았고 `config.json`의 `Check inputs`가 밝히는 그 검사의 입력 가운데 두 커밋 사이에서 다른 경로가 없으며, 그 사이 브랜치 자신의 커밋이 그 입력의 경로를 바꾼 적이 없을 때 검수한 커밋에서 성립합니다.
- change
  file: docs/iadd.md
  section: The record blocks
  from: **The gate record** holds one block per passing run, `run: <commit> against <base commit>`.
  to: **The gate record** holds one block per passing run, `run: <commit> against <base commit>`, with at most one `check: <name>`, which names the check of the inspector module that ran where it is not the broad gate. A block with no `check:` line is a run of the broad gate, and each reader of the broad gate's newest run, the pull request check among them, reads the newest such block.
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: **gate 기록**에는 통과한 실행마다 `run: <commit> against <base commit>` 블록이 하나씩 있습니다.
  to: **gate 기록**에는 통과한 실행마다 `run: <commit> against <base commit>` 블록이 하나씩 있고, 돈 검사가 전체 검사가 아니면 블록에는 검수자 모듈에 있는 그 검사의 이름을 밝히는 `check: <이름>` 줄이 하나 있습니다. `check:` 줄이 없는 블록은 전체 검사의 실행이고, 전체 검사의 가장 새 실행을 읽는 곳은 PR 검사를 비롯해 모두 그런 블록 가운데 가장 새것을 읽습니다.
- change
  file: docs/iadd.md
  section: What no code reads yet
  from: Every inspector module names the repository's `Broad gate` command as its one check, and the skeleton every workflow names
  to: The skeleton every workflow names
- change
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: 모든 검수자 모듈은 저장소의 `Broad gate` 명령 하나를 검사로 밝히고, 모든 워크플로가 밝히는 뼈대는
  to: 모든 워크플로가 밝히는 뼈대는
- remove
  file: docs/iadd.md
  section: What no code reads yet
  from: a check beyond the broad gate,
- remove
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: 전체 검사 말고 다른 검사,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: and the daemon's chain and the chain command's `gate` ask for the broad gate themselves.
  to: and the daemon's chain and the chain command's `gate` ask themselves for the turn of the broad gate and of each other check an inspector module names, in the place of a broad gate.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬의 체인과 체인 명령의 `gate`는 전체 검사의 차례를 직접 청합니다.
  to: 데몬의 체인과 체인 명령의 `gate`는 전체 검사의 차례와, 검수자 모듈이 밝힌 다른 검사마다의 차례를 전체 검사의 자리에서 직접 청합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: then "Broad gate" with the gate's command in the fixed-width face
  to: then "Broad gate", or the name of the inspector module's check the run is of, with its command in the fixed-width face
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그다음에 "Broad gate"와 고정폭 글꼴의 검사 명령
  to: 그다음에 "Broad gate" 또는 그 실행이 속한 검수자 모듈의 검사 이름과 고정폭 글꼴의 검사 명령
- change
  file: docs/roadmap.md
  section: Milestones
  from: and the checks a module names beyond the broad gate (the issue split from #348).
  to: and the checks a module names beyond the broad gate (#768).
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 그리고 모듈이 전체 검사 말고도 이름 짓는 검사(#348에서 나뉜 이슈).
  to: 그리고 모듈이 전체 검사 말고도 이름 짓는 검사(#768).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The refusal of a module whose `checks` is other than the list of the one broad gate check, the loader's comment that the gate runs the broad gate alone, and the docstring that calls the broad gate the one check this version runs | `apps/desktop/src/daemon/workflow.ts` | H1: the form's rules of `checks`, with the refusals of acceptance row 5, and the broad gate's check as one member of the list. |
| The cases that pin that refusal's sentence | `apps/desktop/test/workflow.test.ts` | The cases of acceptance row 5. |

Framed 2026-12-04 by framer, before the build.
