# Design: the daemon reads only the Owl Chain's inspector module (#348)

## Grounding

The tree as read at `74a9c4ab`. The frame of #347, on which this work stands, as read at `c5a586a0` on `origin/feat/347-a-person-cannot-run-a-workflow-of-their-own`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *A workflow as data* | The form of a repository's module (H2): the keys of the Owl Chain's module, and a check as a command Owlery's code runs and reads by its exit code. Each stage kind's grant stays code, so a module's stage runs as the bundle's inspector (H2, acceptance row 9). |
| `docs/iadd.md` *Where a workflow is stored, and how one is shared* | The module's path (H1), that it is read as a commit holds it (H4), that `owl-chain` is the app's alone in both folders (acceptance row 6), and that a reader opens the module's file at the inspected commit, which acceptance row 8 keeps true. |
| `docs/iadd.md` *What holds for every workflow* | Invariant 1 is why neither the gate nor the inspection runs under a module the branch changed (acceptance row 8, H5). Invariant 3 keeps the inspector's grant code under every module. Invariant 6 has the verdict block name the module (H7). |
| `docs/iadd.md` *What is the Owl Chain's alone* | The broad gate is the Owl Chain's module's own check. A repository's module names it as its one check in this work, and a check beyond it is the split's (*Scope* item 8). |
| `docs/iadd.md` *The root and its configuration*, the bullet on `agentory/parity.json` | The pull request check alone reads the file, and Owlery writes no `original:` line. The decision on #147's part (b) stands on it (`frame/plan.md` *Alternatives considered*). |
| `docs/iadd.md` *What no code reads yet* | The section `## Rule changes` rewrites. |
| `apps/desktop/role-bundle/README.md` *What the bundle leaves out* | The bundle holds no `tracer` definition, so no stage of Owlery runs the parity review of a migration. The same decision stands on it. |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own (*Scope* item 1), and a file under `apps/desktop/src` stands around 800 lines and never passes 1,000. |
| `docs/architecture.md` *What each session loads* | A role session's rules file holds the core, the agent contract and the stage's documents whole. The record template reaches the inspector the same way (H6). |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell in `frame/plan.md`. |
| `docs/roadmap.md` *Milestones*, the row `Workflows: a person's own, and shared` | Its done criteria hold "A module that names two checks runs both before the inspection, and a failed check stops it", which the split carries (*Scope* item 8). |

Facts the scope, the decisions and the order stand on:

- **read**, `apps/desktop/src/daemon/workflow.ts`: the loader reads the inspector module from the role bundle alone, as part of the workflow it loads, and the stage of the inspection reaches both launches from that reading. It refuses a module whose `checks` is not the list of the one broad gate check, whose stage runs as a role other than `inspector`, or whose `record` is no file of the bundle, naming the file and the key.
- **executed**, `cat apps/desktop/role-bundle/inspectors/owl-chain.json`: the module holds `inspector`, `checks` (one check, `{ "name": "broad gate", "command": { "config": "Broad gate" } }`), `stage` (role `inspector`, agent `agents/inspector.md`, no documents, provider `claude`, model `opus`) and `record` (`templates/records/sdd-inspection.md`).
- **read**, `apps/desktop/src/daemon/inspection-records.ts`: the verdict's `inspector:` line is written as `owl-chain` whatever ran, and an inspector's block that holds any of the six lines Owlery writes is refused. So no template can make the inspector write its own `inspector:` line.
- **read**, `apps/desktop/src/daemon/stage-records.ts` and `apps/desktop/src/daemon/chain/prompts.ts`: the inspection's prompt names no template. **read**, `apps/desktop/role-bundle/agents/inspector.md`: the definition names `templates/records/sdd-inspection.md` as the template of its answer, at its step 4, and the tools `Read`, `Glob`, `Grep` and `Bash`. So a module's own template reaches the inspector only where the launch carries it (H6).
- **read**, `apps/desktop/src/daemon/adapters/claude-roles.ts`: a rules file is a head, then each of the stage's documents whole after a line that names it, read from the bundle. #347's *Scope* item 5 adds a document of a workflow's own folder, read at the commit. H6 stands on both.
- **read**, `apps/desktop/src/daemon/commit-reads.ts`: the tree holds a read of the paths a commit changed since the commit it last shared with another. Acceptance row 8 stands on it, as #347's H8 does.
- **read**, `apps/desktop/src/daemon/gate.ts` and `apps/desktop/src/daemon/stage-records.ts`: the broad gate's command is read from the `Broad gate` key of `config.json` in the worktree at the head the step was read at, and Owlery's code starts it with `/bin/sh -c` in the worktree, from the daemon in its chain and from the chain command in a pane, under no sandbox. The decision on where a check runs stands on it (`frame/plan.md` *Alternatives considered*).
- **read**, `pr-check/skills/code-review/scripts/chain_check.py`, the arm `original`: where `agentory/parity.json` stands at the head and a pull request changes a path outside the document roots, the check refuses each round block that holds no `original:` line naming the file's `Baseline commit`.
- **executed**, `grep -n 'INSPECTOR' pr-check/skills/code-review/scripts/chain_check.py pr-check/lib/*.py` at `74a9c4ab`: `inspector:` is defined in `pr-check/lib/fields.py` as one word, and no arm of the check reads its value. So a module's name passes the check, and nothing under `pr-check/` changes.
- **executed**, `git ls-files agentory` at `74a9c4ab`: this repository holds no `agentory/inspectors/` and no `agentory/parity.json`.
- **executed**, ``git grep -n -E 'inspectors/|inspector module|inspector: owl-chain|`inspector:`|one module|module `owl-chain`' HEAD -- apps scripts README.md README.ko.md docs pr-check CLAUDE.md ':!*.ko.md'`` at `74a9c4ab`, a sample by wording. It prints `docs/iadd.md` *The root and its configuration*, *Where a workflow is stored, and how one is shared* and *What no code reads yet*, and `docs/roadmap.md` *Milestones*, which `## Rule changes` rewrites, each over #347's operations on the same sentences; `apps/desktop/src/daemon/inspection-records.ts`, whose comment and read-back name `owl-chain` as the module and which *Scope* item 5 changes; and `apps/desktop/src/daemon/workflow.ts`, whose comment #347 rewrites. `docs/iadd.md` *A workflow as data* and *What holds for every workflow* 5 and 6, `docs/product.md`, `docs/architecture.md`, `apps/desktop/role-bundle/README.md`, `apps/desktop/role-bundle/docs/forms/the-inspection.md`, `apps/desktop/build.mjs`, `apps/desktop/src/daemon/record-blocks.ts` and `apps/desktop/src/daemon/records-migration.ts` state what holds of the Owl Chain's module or of any module, and hold as they stand. The cases under `apps/desktop/test` that hold `inspector: owl-chain` write or read a block of the Owl Chain and hold too.
- **executed**, `wc -l` at `74a9c4ab`: `apps/desktop/src/daemon/workflow.ts` 267, `apps/desktop/src/daemon/inspection-records.ts` 288, `apps/desktop/src/daemon/stage-records.ts` 198, `apps/desktop/src/daemon/chain-command-stages.ts` 505, `apps/desktop/src/daemon/daemon-role-sessions.ts` 614, `apps/desktop/src/daemon/adapters/claude-roles.ts` 140. `scripts/file-sizes.mjs` holds the guide of 800 and the limit of 1,000. The frames of #347, of #418 to #420 and of #699 and #487 grow some of these files too.
- **executed**, `git show` of the frames of the release's other work items on 2026-12-04: #347 at `c5a586a0`, #545 at `381a7fa3`, #418 to #420 at `eb70d15f`, #699 and #487 at `1dfc69e2`. The branches of #349, #756 and #700 held no frame at `1cd06fed`, `df44fd17` and `12c53664`, and no branch of #352 or #351 stood. `frame/plan.md` *Overlap with the release* is written from these frames and from the issues, read with `gh issue view`. Where an operation of `## Rule changes` changes a sentence that #347's `## Rule changes` writes, its `from` quotes #347's `to`, since this work merges after #347's (`frame/plan.md` *Overlap with the release*) and the settle reads the operations in merge order.
- **executed**, a probe under the framer's scratch directory that hands #347's design and this one to the plugin's reader, `skills/settle/scripts/rule_changes.py`, and places each operation of #347's `## Rule changes`, then each of this design's, in the document it names as `74a9c4ab` holds it, in memory: the reader refused no line of this design, left none unread, and placed each operation. So no phase edits a document of the policy root.

## Scope

In:

1. **A repository's inspector module, read at a commit**, is a new subject and stands in `apps/desktop/src/daemon/inspector-repository.ts`: the file H1 names, the documents and the record template of its folder, each refusal of acceptance row 4, and the judgment of acceptance row 8, which paths of the module the branch changed. The rules of the form that hold for the Owl Chain's module too stay with the form, in `apps/desktop/src/daemon/workflow.ts`.
2. **A workflow names its module.** A repository's workflow file names `owl-chain` or a repository's module by its `inspector` key (H3), and a work item's workflow is read with its module (H4). The refusals of acceptance rows 5 and 6 stand beside #347's refusals of the workflow file.
3. **The chain command** hands the inspection from the work item's module, prints the module's model at `models`, and ends refused where H5 says so, at `gate`, at `owed` and at `inspect` (acceptance rows 2 to 8, 11 and 12).
4. **The daemon's chain** launches the inspection's role session from the work item's module, and stops the gate's step and the inspection's where H5 says so (acceptance rows 1, 3 to 8, 11 and 12).
5. **The verdict block** names the work item's module (H7, acceptance row 10), in both launches, and the read-back of `apps/desktop/src/daemon/inspection-records.ts` holds the name given.

Out:

6. **The pull request check.** It reads `inspector:` as one word and reads no module file (*Grounding*), so nothing under `pr-check/` changes. It does not refuse a verdict block of a module the branch changed: Owlery writes none (acceptance row 8), and a block written by hand is as far out of every reader's reach as any forged block.
7. **The window.** The inspection sheet, the approval line and the gate's line change nothing. *What the daemon could do beyond the issue* names what a window could show.
8. **A check beyond the broad gate**, the issue's second *Done when* line and its cases of a module with two checks and of a failed check. A repository's module names the broad gate as its one check (H2). `frame/plan.md` *Alternatives considered* splits the rest into a work item of its own, and decides where such a check runs, which that work item stands on.
9. **The original-against-new comparison of #147's part (b).** No stage and no check of this work makes it. `frame/plan.md` *Alternatives considered* holds the grounds, and `## Rule changes` writes the decision into `docs/iadd.md` *What no code reads yet*.
10. **A stage's agent definition of a person's own** is #756's. A module's stage runs the bundle's definition of the inspector (H2).
11. **The list of the inspectors a repository accepts** is #352's, and **publishing, finding, adopting and updating a shared module** is #351's.

## What the daemon could do beyond the issue

The daemon reads every work item's commits at every step, every verdict block and every ledger entry of the machine. Each line says whether the candidate is cheap and inside the issue's scope. None is in *Scope*.

- **Say at the first step after the commit, and not at the gate, that the branch changed its module.** Acceptance row 8 stops the gate's step. The daemon reads the head at each step, so it could say on the work item's line, at the first step after such a commit, that neither the gate nor the inspection will run under that module. Cheap, and beside the scope: the same read at an earlier step, and a sentence of the chain's.
- **Name a change to `config.json`'s `Broad gate` or `Check inputs` in the inspection's prompt.** The gate's command and its input are read at the head, so a branch can weaken its own gate, the exposure acceptance row 8 closes for the module's files. Cheap, and outside the scope: one more line of the prompt. It belongs with the split, whose checks read `config.json` the same way.
- **A subcommand of the chain command that reads a module file of the working tree and prints its refusal**, beside #347's candidate for a workflow file. Cheap, and beside the scope: one more row of the command's table.
- **Say that a repository which declares `agentory/parity.json` cannot clear through Owlery's chain.** Its rounds carry no `original:` line, so the pull request check refuses each one, and the person learns it at the pull request. The daemon could read the file at the head and say so on the work item's line before the first round. Cheap, and outside the scope: it follows from *Scope* item 9.
- **Name the inspector module on the inspection sheet.** The block names it, and the sheet does not show it. Not cheap: the view, its words and its screenshots. Outside the scope.
- **Compare modules by their outcomes.** The ledger and the verdict blocks could give, per module, how often it withheld and what its inspections cost, for a person choosing which module to adopt (#351). Not cheap, and outside the scope.

## User scenarios & acceptance *(mandatory)*

In each row "the work item's commit" is the commit #347's H4 names, "the work item's module" is the module H3 gives at that commit, and "refused" has the ends H5 names. A row is cited by the number that opens its first cell.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A repository's module in the daemon's chain | Given a repository whose commit holds a workflow file of its own naming the module `m`, and the file `agentory/inspectors/m.json`, when the daemon's chain reaches the inspection through the fake adapter, then the inspector's role session is launched with the bundle's inspector agent and the tools of its grant, with the documents and the record template row 3 orders, on the model the order of precedence gives with the module's model as its rung. The stage's ledger entry names each document it was given, a document of the module's folder by its path from the repository's top. | A case of the daemon's chain through the fake adapter, and a case of the Claude adapter's launch arguments |
| 2. A repository's module in a pane | Given the same repository, when the chain command's `owed` hands the inspection, then the rules file it writes holds the module's documents and its record template as row 3 orders them, and the model it hands is the one the order of precedence gives. `models` prints the module's rung for the inspection from the same file. | A case of the chain command, and the run on the real path of phase 1 |
| 3. A document and a template of the module's own | Given a module whose `documents` holds a bundle's document and `./guide.md`, and whose `record` is `./record.md`, then the launch carries, after the core and the agent contract, the bundle's document, then `agentory/inspectors/m/guide.md`, then `agentory/inspectors/m/record.md`, each as the work item's commit holds it, the last two named by their paths from the repository's top. A line before the template says it stands in place of the template the inspector's definition names. Under the module `owl-chain` the rules file is as before this work. An edit of a module's file that no commit holds changes nothing of the launch. | Cases of a role session's launch and of a pane's hand |
| 4. A module that does not hold to the form is refused | Refused, naming the module's file by its path from the repository's top and the key: a file that holds no JSON; a top that is no object; a key the form does not hold, at the top or in the stage; a key the form holds that is missing; an `inspector` that is not the file's name; a `checks` other than the list of the one broad gate check; a `stage.role` other than `inspector`; a `stage.agent` that is not the bundle's definition of the inspector; a `documents` that is no list; a document or a `record` that is an absolute path, holds a `..` part, names a file the bundle does not hold, or with `./` names what the module's folder holds as no plain file at the commit; a module file, a document or a template larger than the bound `apps/desktop/src/daemon/repository-file.ts` holds a file of a person's repository to; a `provider` other than `claude`; a `model` that is none of the aliases H2 names, `null` among them. | A case for each, which the issue's last *Done when* line asks |
| 5. A workflow that names no module the commit holds is refused | Refused, naming the workflow file by its path from the repository's top and the key `inspector`: a value outside H1's grammar and other than `owl-chain`; a name whose file the work item's commit does not hold, with that file's path. | A case for each |
| 6. The name `owl-chain` among the modules | Where the work item's commit holds `agentory/inspectors/owl-chain.json`, every stage of the work item is refused, naming that file, whichever workflow and module H3 gives. | A case of the daemon's chain and a case of the chain command |
| 7. A refused module stops only what names it | A work item whose workflow names a module the loader refuses has each step refused, the gate's among them, before any session or command starts. The daemon starts while a registered repository holds such a module. A work item of that repository whose workflow names another module, or the Owl Chain, runs. Work items of one repository whose workflows name different modules run at the same time, each inspection from its own module. | Cases of the daemon's chain |
| 8. The branch changed its module | Given a work item whose module is a repository's, where the module's file or a path of its folder differs between the commit a step is read at and the commit that commit last shared with the work item's base, as the chain reads that base, the gate's step and the inspection's step are refused, naming each such path from the repository's top: in the daemon's chain before the gate's command or the inspector's session starts, and in the chain command at `gate`, at `owed` where it would hand the inspection, and at `inspect`. A path that differs only by a merge of the base does not stop them. The other steps run. A branch that changes the workflow's `inspector` key to a module its base holds unchanged runs under that module. | Cases of the judgment, a case of the daemon's chain and a case of the chain command, and the run on the real path of phase 1 |
| 9. Zero Self-Approval under a module | Under any module that loads, the inspecting session is launched with the inspector's grant, a verdict is refused where the inspecting session is one of the sessions that built, and the answer is read by the same reader: an answer that holds no `## Run <N>` heading or no single verdict block, or a block that holds a line Owlery writes, is refused as it is under the Owl Chain, whatever the module's template asks. | Cases of the daemon's chain and of the chain command over a module whose template asks for another form |
| 10. The verdict names the module | The verdict block the daemon's chain and the chain command write holds `inspector: <name>` for the work item's module at the inspected commit, and `workflow:` as #347's H6 gives it. The pull request check passes a cleared block that names a repository's module. A work item that runs the Owl Chain's module is written as before this work. | Cases of the daemon's chain and of the chain command, a case of the check over such a block, and the run on the real path of phase 1 |
| 11. The module's rung of a model, wherever a work item's model is said | The stages' models the judgment of a route is given, the comparison that decides whether a batch's model answer writes the `Models` row, and the chain command's `models` each read the inspection's rung from the work item's module. | A case of each |
| 12. A change between steps, and an interruption | A commit that changes the workflow's `inspector` key, or the module's file or a path of its folder, is followed from the next step, under row 8. An inspection already running keeps what it was launched with. An inspection the daemon's end cut starts again and reads the module at the head it starts at. Nothing of the module is stored outside the commit. | A case of two steps around such a commit, and a case of a cut chain under a repository's module |
| 13. An earlier build | A daemon or a chain command of a build before #347 reads no workflow file of a repository and runs the Owl Chain. Records whose verdict blocks name `inspector: owl-chain` read under this work as they did. | Read: the earlier build's code is not this tree's. The existing suites hold the second sentence |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A repository's inspector module named `<name>` is the file `agentory/inspectors/<name>.json` under the records root. `<name>` has the grammar of #347's H1, the pattern `[a-z0-9]+(-[a-z0-9]+)*` matched whole. The file's `inspector` key holds the same `<name>`. `owl-chain` is no repository's name. | Phases 1 and 2; a person who writes the file; the frames of #352, #351 and the split |
| H2 | The file holds the keys `inspector`, `checks`, `stage` and `record`, and no other. `checks` is the list of the one check `{ "name": "broad gate", "command": { "config": "Broad gate" } }`. `stage` holds the keys `role`, `agent`, `documents`, `provider` and `model`, and no other: `role` is `inspector`; `agent` is the path in the role bundle of the definition whose `name:` line is `inspector`; `documents` is a list of paths in the order a launch carries them; `provider` is `claude`; `model` is one of `fable`, `opus`, `sonnet` and `haiku`. `record` is one path. A path that opens with `./` is read in the folder `agentory/inspectors/<name>/`, and every other path in the role bundle. No path is absolute or holds a `..` part. | Phases 1 and 2; a person who writes the file; the frames of #352, #351, #756 and the split, which lifts `checks` |
| H3 | The `inspector` key of a repository's workflow file (#347's H2) holds `owl-chain` or an H1 name whose file the commit holds. The work item's module is the one its workflow names, and the Owl Chain's workflow names `owl-chain`. | Phases 1 and 2; a person who writes a workflow file; the frames of #352 and #351 |
| H4 | The work item's module, its documents and its template are read with its workflow, at the commit #347's H4 names, at every step the chain owes, the gate's among them. | Phases 1 and 2; the frames of #351 and the split |
| H5 | A refusal of the module, of the workflow's `inspector` key, of a module named `owl-chain` in the repository, and of a module the branch changed (acceptance row 8) has #347's H5 ends: the sentence names the file and the key, or each changed path; in the daemon's chain it stops the step before any session or command starts; in the chain command the subcommand ends refused with that sentence and writes nothing. | Phases 1 and 2; a person who reads the sentence |
| H6 | The inspection's launch under a repository's module carries, after the core and the agent contract, the module's documents in the list's order, then the module's record template whole, each read at the commit of H4, and each that stands in the module's folder named by its path from the repository's top. A line before the template says that the answer follows it in place of the template the inspector's definition names. Under `owl-chain` the launch is as before this work. | Phase 2, which builds the role session's launch on phase 1's hand; the inspector's sessions |
| H7 | A verdict block's `inspector:` line holds the name of the work item's module at the inspected commit: `owl-chain` or an H1 name. | The pull request check, which reads it as one word; a person who reads the block and opens the module's file at the inspected commit; the frame of #352, whose check reads the line against the repository's list |
| H8 | The cases that hold the rules of `## Rule changes` stand in the test files their `check:` lines name. New with this work, beside the module of *Scope* item 1: `apps/desktop/test/inspector-repository.test.ts`, and, from phase 1's cut of `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-command-workflows.test.ts`. | Each phase's build; the settle; the pull request check, which refuses a `check:` line that names no file |

## Rule changes

- change
  file: docs/iadd.md
  section: The root and its configuration
  from: `agentory/inspectors/<name>.json` will hold a repository's own inspector module, and no code reads it yet ([What no code reads yet](#what-no-code-reads-yet)).
  to: `agentory/inspectors/<name>.json` holds a repository's own inspector module, and the folder `agentory/inspectors/<name>/` the documents and the record template of its own that the module names ([Where a workflow is stored, and how one is shared](#where-a-workflow-is-stored-and-how-one-is-shared)).
- change
  file: docs/iadd.ko.md
  section: 루트와 그 설정
  from: `agentory/inspectors/<이름>.json`은 저장소가 직접 둘 검수자 모듈의 자리이고, 아직 어떤 코드도 이것을 읽지 않습니다([아직 어떤 코드도 읽지 않는 것](#아직-어떤-코드도-읽지-않는-것)).
  to: `agentory/inspectors/<이름>.json`에는 저장소가 직접 둔 검수자 모듈이 있고, 폴더 `agentory/inspectors/<이름>/`에는 그 모듈이 밝히는 자체 문서와 기록 템플릿이 있습니다([워크플로를 두는 곳과 나누는 법](#워크플로를-두는-곳과-나누는-법)).
- change
  file: docs/iadd.md
  section: A workflow as data
  from: It names the skeleton `rounds-then-inspection` and the inspector module `owl-chain`.
  to: It names the skeleton `rounds-then-inspection` and an inspector module: `owl-chain`, or a repository's own by its name.
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: 파일은 뼈대 `rounds-then-inspection`과 검수자 모듈 `owl-chain`을 밝힙니다.
  to: 파일은 뼈대 `rounds-then-inspection`과 검수자 모듈 하나를 밝힙니다. 그 모듈은 `owl-chain`이거나, 이름으로 밝힌 저장소의 자체 모듈입니다.
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **A repository's own inspector module holds the form of the Owl Chain's, and changes the inspector's documents, its model and the template of its record.** Its name is lower-case letters and digits in parts joined by single hyphens, and the file's `inspector` key holds it. Its `checks` name the repository's `Broad gate` command as the one check. Its stage runs as the `inspector`, and its `agent` is the role bundle's definition of the inspector, so the inspector holds the tools of its grant under every module. The stage's `documents` and the module's `record` name documents of the role bundle, or, by a path that opens with `./`, documents of the module's own folder `agentory/inspectors/<name>/`. The inspector's launch carries the documents in the list's order after the core and the agent contract, then the record template whole, which the inspector answers with in place of the template its definition names. The run's heading and the verdict block keep Owlery's form whatever the template says. The stage's `provider` is `claude`, and its `model` is one of the aliases a person chooses among. Owlery refuses a module that does not hold to this, naming the file by its path in the repository and the key.
    check: apps/desktop/test/workflow.test.ts apps/desktop/test/inspector-repository.test.ts apps/desktop/test/chain-command-workflows.test.ts
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **저장소가 직접 둔 검수자 모듈은 Owl Chain의 모듈과 같은 형식이고, 검수자의 문서와 모델과 기록 템플릿을 바꿉니다.** 이름은 소문자와 숫자로 된 마디를 붙임표 하나씩으로 이은 것이고, 파일의 `inspector` 키가 그 이름을 담습니다. `checks`는 저장소의 `Broad gate` 명령 하나를 검사로 밝힙니다. 단계는 `inspector`로 돌고, 그 `agent`는 역할 묶음에 있는 검수자의 정의입니다. 그래서 어느 모듈에서나 검수자는 자기 허용 범위의 도구를 갖습니다. 단계의 `documents`와 모듈의 `record`는 역할 묶음의 문서를 밝히거나, `./`로 시작하는 경로로 모듈의 자체 폴더 `agentory/inspectors/<이름>/`의 문서를 밝힙니다. 검수자를 띄울 때는 core와 agent contract 다음에 목록의 순서대로 문서를 싣고, 그 뒤에 기록 템플릿을 통째로 싣습니다. 검수자는 자기 정의가 밝힌 템플릿 대신 이 템플릿으로 답합니다. 회차의 제목과 판정 블록은 템플릿이 무엇을 말하든 Owlery의 형식을 지킵니다. 단계의 `provider`는 `claude`이고, `model`은 사람이 고르는 별칭 가운데 하나입니다. Owlery는 이것을 지키지 않는 모듈을 저장소 안의 경로와 키를 밝혀 거절합니다.
    check: apps/desktop/test/workflow.test.ts apps/desktop/test/inspector-repository.test.ts apps/desktop/test/chain-command-workflows.test.ts
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: A repository's own inspector module will stand in `agentory/inspectors/<name>.json`.
  to: A repository's own inspector module stands in `agentory/inspectors/<name>.json`, committed, with the documents and the record template of its own in the folder `agentory/inspectors/<name>/`, and Owlery reads them at the commit it reads the workflow at.
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: 저장소가 직접 둘 검수자 모듈의 자리는 `agentory/inspectors/<이름>.json`입니다.
  to: 저장소가 직접 둔 검수자 모듈은 `agentory/inspectors/<이름>.json`에 커밋되어 있고, 그 모듈의 자체 문서와 기록 템플릿은 폴더 `agentory/inspectors/<이름>/`에 있습니다. Owlery는 이것들을 워크플로를 읽는 그 커밋에서 읽습니다.
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: The name `owl-chain` is the app's alone in both folders: where a work item's commit holds `agentory/workflows/owl-chain.json`, Owlery starts no stage of the work item and names the file.
  to: The name `owl-chain` is the app's alone in both folders: where a work item's commit holds `agentory/workflows/owl-chain.json` or `agentory/inspectors/owl-chain.json`, Owlery starts no stage of the work item and names the file.
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: 작업의 커밋에 `agentory/workflows/owl-chain.json`이 있으면 Owlery는 그 작업의 어떤 단계도 띄우지 않고 그 파일을 밝힙니다.
  to: 작업의 커밋에 `agentory/workflows/owl-chain.json`이나 `agentory/inspectors/owl-chain.json`이 있으면 Owlery는 그 작업의 어떤 단계도 띄우지 않고 그 파일을 밝힙니다.
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: The order of the stages, each stage kind's grant and the inspector module stay Owlery's under every workflow.
  to: A workflow whose `inspector` names a module that commit does not hold, and a module the loader refuses, stop each step of the work item the same way, the broad gate's among them. The order of the stages and each stage kind's grant stay Owlery's under every workflow, and the inspector's agent stays the role bundle's under every inspector module.
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: 단계의 순서, 단계 종류마다의 도구 허용 범위, 검수자 모듈은 어느 워크플로에서나 Owlery의 것입니다.
  to: 워크플로의 `inspector`가 그 커밋에 없는 모듈을 밝히거나 불러오는 코드가 모듈을 거절하면, 전체 검사를 포함해 그 작업의 단계마다 같은 식으로 멈춥니다. 단계의 순서와 단계 종류마다의 도구 허용 범위는 어느 워크플로에서나 Owlery의 것이고, 검수자의 에이전트는 어느 검수자 모듈에서나 역할 묶음의 것입니다.
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: Owlery writes no verdict where the inspecting session is one of the building sessions, and the check refuses such a block.
  to: Owlery writes no verdict where the inspecting session is one of the building sessions, and the check refuses such a block. Under a repository's own inspector module, Owlery runs neither the broad gate nor the inspection where the branch changed the module's file or a file of its folder since the commit it last shared with its base, and names each such path: those files are the inspector's rules, and a session that built would otherwise write the rules of the party that judges its work.
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 검수하는 세션이 작업을 만든 세션 가운데 하나이면 Owlery는 판정을 쓰지 않고, 검사도 그런 블록을 거절합니다.
  to: 검수하는 세션이 작업을 만든 세션 가운데 하나이면 Owlery는 판정을 쓰지 않고, 검사도 그런 블록을 거절합니다. 저장소가 직접 둔 검수자 모듈에서는, 브랜치가 기준과 마지막으로 공유한 커밋 뒤로 그 모듈의 파일이나 그 폴더의 파일을 바꿨으면 Owlery는 전체 검사도 검수도 돌리지 않고 바뀐 경로를 하나씩 밝힙니다. 그 파일들은 검수자의 규칙이므로, 그러지 않으면 작업을 만든 세션이 자기 작업을 판정하는 쪽의 규칙을 쓰게 되기 때문입니다.
- change
  file: docs/iadd.md
  section: What no code reads yet
  from: Owlery's daemon and chain command read no `agentory/inspectors/`, so every workflow names the inspector module `owl-chain`, and the skeleton every workflow names is `rounds-then-inspection`. A stage's agent is the role bundle's definition of its role in every workflow. A stage's agent definition of a person's own, a person's own inspector module, other skeletons, the window's editor of a workflow, and publishing and adopting a shared one stand in the milestone `workflows: a person's own, and shared`, where issue #324 placed them.
  to: Every inspector module names the repository's `Broad gate` command as its one check, and the skeleton every workflow names is `rounds-then-inspection`. An inspector module's stage agent is the role bundle's definition of its role, since a stage of a workflow's own may name a definition of its folder (#756) and a module's may not. A check beyond the broad gate, other skeletons, the window's editor of a workflow, and publishing and adopting a shared one stand in the milestone `workflows: a person's own, and shared`, where issue #324 placed them. No stage and no check of Owlery compares a repository's code with the original that `agentory/parity.json` declares, since the role bundle holds no tracer and no reader of that file.
- change
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: Owlery의 데몬과 체인 명령은 `agentory/inspectors/`를 읽지 않습니다. 그래서 모든 워크플로는 검수자 모듈 `owl-chain`을 밝히고, 모든 워크플로가 밝히는 뼈대는 `rounds-then-inspection`입니다. 단계의 에이전트는 어느 워크플로에서나 역할 묶음에 있는 그 역할의 정의입니다. 사람이 직접 쓴 단계의 에이전트 정의, 사람이 만든 검수자 모듈, 다른 뼈대, 창에서 워크플로를 고치는 편집기, 나눠 쓰는 워크플로를 펴내고 받아들이는 일은 이슈 #324가 자리를 정한 마일스톤 `workflows: a person's own, and shared`에 있습니다.
  to: 모든 검수자 모듈은 저장소의 `Broad gate` 명령 하나를 검사로 밝히고, 모든 워크플로가 밝히는 뼈대는 `rounds-then-inspection`입니다. 검수자 모듈의 단계 에이전트는 역할 묶음에 있는 그 역할의 정의입니다. 워크플로 자체의 단계는 그 폴더의 정의를 밝힐 수 있지만(#756), 모듈의 단계는 그럴 수 없기 때문입니다. 전체 검사 말고 다른 검사, 다른 뼈대, 창에서 워크플로를 고치는 편집기, 나눠 쓰는 워크플로를 펴내고 받아들이는 일은 이슈 #324가 자리를 정한 마일스톤 `workflows: a person's own, and shared`에 있습니다. 역할 묶음에는 tracer도 `agentory/parity.json`을 읽는 것도 없으므로, Owlery의 어떤 단계도 어떤 검사도 저장소의 코드를 그 파일이 밝힌 원본과 견주지 않습니다.
- add
  file: docs/architecture.md
  section: What each session loads
  to: Under a repository's own inspector module, the inspector's documents after the two are the module's, read as the work item's commit holds them, and the template of the record it answers with follows them whole, after a line that says it stands in place of the template the inspector's definition names ([A workflow as data](iadd.md#a-workflow-as-data)).
    check: apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-workflows.test.ts
- add
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  to: 저장소가 직접 둔 검수자 모듈에서는 두 문서 뒤에 오는 검수자의 문서가 그 모듈의 것이고, 작업의 커밋이 담은 그대로 읽습니다. 그 뒤에는 검수자가 답할 기록의 템플릿이 통째로 오고, 그 앞의 한 줄이 이 템플릿이 검수자의 정의가 밝힌 템플릿을 대신한다고 말합니다([데이터로서의 워크플로](iadd.ko.md#데이터로서의-워크플로)).
    check: apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-workflows.test.ts
- change
  file: docs/roadmap.md
  section: Milestones
  from: A person's own inspector module, read from `agentory/inspectors/`, and the checks a module names beyond the broad gate (#348).
  to: A person's own inspector module, read from `agentory/inspectors/` (#348), and the checks a module names beyond the broad gate (the issue split from #348).
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: `agentory/inspectors/`에서 읽는 사람 자신의 검수자 모듈, 그리고 모듈이 전체 검사 말고도 이름 짓는 검사(#348).
  to: `agentory/inspectors/`에서 읽는 사람 자신의 검수자 모듈(#348), 그리고 모듈이 전체 검사 말고도 이름 짓는 검사(#348에서 나뉜 이슈).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The refusal of a repository's workflow whose `inspector` is other than `owl-chain`, which #347's build adds | `apps/desktop/src/daemon/workflow-repository.ts` | H3: an `inspector` names `owl-chain` or a module the commit holds, and acceptance row 5 refuses the rest. |
| The case that pins that refusal, which #347's build adds | `apps/desktop/test/workflow-repository.test.ts` | The cases of acceptance row 5. |
| The verdict's `inspector:` line written as `owl-chain` whatever module ran, and the read-back that holds it to that name | `apps/desktop/src/daemon/inspection-records.ts#inspectionText` | H7: the line holds the name of the work item's module. |

Framed 2026-12-04 by framer, before the build.
