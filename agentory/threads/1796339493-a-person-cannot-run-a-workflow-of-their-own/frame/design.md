# Design: a person cannot run a workflow of their own (#347)

## Grounding

The tree as read at `a9ecd7d5`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *A workflow as data* | The form a repository's file holds (H2): the keys of a workflow file and of a stage are those of the Owl Chain's file. Each stage kind's grant of tools stays code, so *Scope* item 10 keeps a stage's agent the bundle's definition of its role. |
| `docs/iadd.md` *Where a workflow is stored, and how one is shared* | The file's path (H1), that it is read as a commit holds it (H4), and that `owl-chain` is the app's alone (acceptance row 7). A shared workflow is its files, so a workflow's own documents stand in one folder beside its file (H2). A person chooses among the model aliases the section names, and H2 holds a repository's file to them. |
| `docs/iadd.md` *What holds for every workflow* | Invariant 3 says a pane's role is a subagent whose definition names its tools, which is why *Scope* item 10 leaves a stage's own agent definition out. Invariant 4 keeps the order code, so a workflow file orders nothing. Invariant 6 has the verdict block name the workflow (H6). |
| `docs/iadd.md` *What no code reads yet* | The section the issue asks rewritten, by `## Rule changes`. |
| `docs/iadd.md` *The root and its configuration* | `agentory/config.json` holds one key per item, so the repository's default is one key (H3). |
| `docs/iadd.md` *A work item's route* | A row of `routing.md` may be absent, and an edit of the file by hand or by a session of the branch is followed, so the `Workflow` row is optional and no code has to write it (H3). |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own (*Scope* items 1 and 2), and a file under `apps/desktop/src` stands around 800 lines and never passes 1,000. |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell in `frame/plan.md`. |
| `docs/roadmap.md` *Milestones*, the row `Workflows: a person's own, and shared` | What belongs to #347 and what to #348, #349, #352 and #351 (*Scope*, *Out*). |

Facts the scope, the decisions and the order stand on:

- **read**, `apps/desktop/src/daemon/workflow.ts`: the loader takes the role bundle's folder, reads `workflows/owl-chain.json` and `inspectors/owl-chain.json` from the file system, and refuses a file at a key with a sentence that names the file and the key as names and list positions joined by dots. It reads no file of a repository.
- **executed**, `git grep -nE "loadWorkflow|stageFor\(" a9ecd7d5 -- apps/desktop/src apps/desktop/build.mjs`: the places that read a stage from the workflow are the role launch in `apps/desktop/src/daemon/adapters/claude.ts`, the role session's start in `apps/desktop/src/daemon/daemon-role-sessions.ts`, the batch's model answers in `apps/desktop/src/daemon/daemon-route.ts`, the listings of the stages' models in `apps/desktop/src/daemon/stage-models.ts`, the hand of a stage in `apps/desktop/src/daemon/chain-command-stages.ts` through `apps/desktop/src/daemon/chain-command-here.ts`, the daemon's start in `apps/desktop/src/daemon/main.ts`, the daemon's own read in `apps/desktop/src/daemon/daemon.ts`, and the build in `apps/desktop/build.mjs`. Acceptance rows 1, 2 and 12 are built from this list.
- **read**, `apps/desktop/src/daemon/adapters/claude.ts` and `apps/desktop/src/daemon/adapters/claude-roles.ts`: a role session is launched with the bundle as its plugin folder, the bundle's agent of the stage by name, the tools of the pair's grant, and a rules file that holds the stage's documents whole. It loads no settings of the repository. A pane's stage is handed the same agent's name and a rules file, and the pane's session starts it as a subagent.
- **read**, `apps/desktop/role-bundle/agents/crafter.md` beside `apps/desktop/role-bundle/agents/proofer.md`: the proofer's definition names the tools that read, search and run a command and none that writes, and the crafter's names no tool, so a pane's subagent started from the crafter's definition holds the session's tools. A file that gave the `round` stage the crafter's definition would widen that stage's tools in a pane. Acceptance row 6 refuses it.
- **read**, `apps/desktop/src/daemon/workflow.ts`, the build's step that writes each stage's model into the built copy of its definition: a pane's subagent started with no model runs on the model its definition names, which is the Owl Chain's. So a `null` model in a repository's file would run on the Owl Chain's model and not on the CLI's default. H2 refuses it.
- **read**, `docs/iadd.md` *A workflow as data*, the paragraph on a stage's model: a pane's subagent tool takes the aliases that paragraph names and no other name. H2 holds a repository's file to them, so no file names a model that the chain command cannot hand a pane.
- **read**, `apps/desktop/src/daemon/stage-models.ts` and `apps/desktop/src/daemon/daemon-chain-stage.ts`: the daemon's chain and the chain command read the `Models` row of `routing.md` as the worktree's head commit holds it, and a row that does not read stops the stage in the daemon's chain and refuses the subcommand in the chain command, each with the row's sentence. H5 gives a workflow's refusal the same ends.
- **read**, `apps/desktop/src/daemon/commit-reads.ts`: the tree holds a read of a file, and of a folder's files, as a commit holds them. H4 stands on it.
- **read**, `apps/desktop/src/daemon/commit-reads.ts` and `apps/desktop/src/daemon/chain/prompts.ts`: the tree holds a read of the paths a commit changed since the commit it last shared with another, and the prompts of a round and of the inspection are composed by one module for the daemon's chain and the chain command. H8 stands on both.
- **read**, `apps/desktop/src/daemon/routing-declaration.ts`: rows are read by their label, a label nobody reads is passed over, and the comments of the units that rewrite a `routing.md` say every other line stays as it is. No run showed it, so acceptance row 10 pins it.
- **read**, `pr-check/skills/code-review/scripts/chain_check.py` and `pr-check/lib/fields.py`: the pull request check takes one word on a verdict block's `workflow:` line, titles a cleared or lapsed inspection with the Owl Chain where each block names `owl-chain`, and with no workflow otherwise. Its code names no `Models` row and no `Workflow` row. So this work changes nothing under `pr-check/`.
- **executed**, `wc -l` at `a9ecd7d5`: `apps/desktop/src/daemon/daemon.ts` 841, `apps/desktop/src/daemon/records-place.ts` 741, `apps/desktop/src/daemon/adapters/claude.ts` 711, `apps/desktop/src/daemon/daemon-role-sessions.ts` 614, `apps/desktop/src/daemon/daemon-route.ts` 585, `apps/desktop/src/daemon/chain-command-stages.ts` 505, `apps/desktop/src/daemon/routing-declaration.ts` 497, `apps/desktop/src/daemon/workflow.ts` 267. The case `apps/desktop/test/file-sizes.test.ts` fails a file past 1,000 lines, and `node scripts/file-sizes-notice.mjs --grew <base>` names a file past 800 that the change grew. `daemon.ts` stands past the guide at that commit, so *Scope* item 4 adds no unit to it.
- **executed**, `git grep -nE "one workflow|two built-in files|loads? the two files|the one workflow|only workflow|workflow it loads|no named workflow|workflow of no name|bundle's workflow" a9ecd7d5 -- apps scripts README.md README.ko.md docs pr-check CLAUDE.md`: the search is a sample by wording. It prints `docs/iadd.md` *What no code reads yet*, which `## Rule changes` rewrites; the rows of `README.md` *The inspection check on GitHub* that say "an inspection of no named workflow", which *Scope* item 7 names; the comment of `apps/desktop/src/daemon/inspection-records.ts` that `## Removes` names; and comments and case names under `apps/desktop/src` and `apps/desktop/test` that say a stage is read from "the bundle's workflow", which *Scope* item 8 names. `apps/desktop/build.mjs`, `apps/desktop/test/workflow.test.ts` and `apps/desktop/test/screenshots-scene.ts` speak of the bundle's own file and hold as they stand. `docs/architecture.md` and `docs/design.md` match on another sense of the word.
- **executed**, a probe under the framer's scratch directory that hands this file to the plugin's reader, `skills/settle/scripts/rule_changes.py`, and places each operation of `## Rule changes` in the document it names as `a9ecd7d5` holds it, in memory: the reader refused no line, left none unread, and placed each operation. The issue's line on `docs/iadd.md` *What no code reads yet* is therefore the settle's write, and no phase edits a document of the policy root.
- **executed**, `git show --shortstat 8fb1e441 -- . ':(exclude)agentory'`: the work item of #55, whose review took five hours by the release's brief, added 2,126 lines in 50 files. The split of `frame/plan.md` *Alternatives considered* is weighed against it.
- **executed**, `git ls-tree -r --name-only <branch> -- agentory/threads` on 2026-12-04, for the branches of the release's other work items as this repository's refs held them: the branch of #545 held a frame at `4926d805`, the branch of #418, #419 and #420 held one at `eb70d15f`, and the branch of #699 and #487 held its `routing.md` alone at `8c6584a6`, and at a later read that day a frame at `18fedaf6`. `frame/plan.md` *Overlap with the release* is written from those three frames, read with `git show`, and from the issues of #348, #349, #352 and #351, read with `gh issue view`.

## Scope

In:

1. **A repository's workflow, read at a commit**, is a new subject and stands in `apps/desktop/src/daemon/workflow-repository.ts`: the file H1 names, the documents of its own folder that it names, and each refusal of acceptance rows 6 and 7. The rules of the form that hold for the Owl Chain's file too stay with the form, in `apps/desktop/src/daemon/workflow.ts`.
2. **Which workflow a work item runs** is a new subject and stands in `apps/desktop/src/daemon/workflow-choice.ts`: the judgment of H3 from the row, the key and the default, and the refusals of acceptance row 5. The `Workflow` row is read where the other rows of `routing.md` are read, in `apps/desktop/src/daemon/routing-declaration.ts`, which answers for that file's rows.
3. **The chain command** hands each stage from the work item's workflow, prints the stages' models in force from it, and ends refused where H5 says so (acceptance rows 2, 5, 6, 7 and 12).
4. **The daemon's chain** launches each role session from the work item's workflow and stops a stage where H5 says so (acceptance rows 1, 5, 8, 9 and 12). The unit that gives a work item's workflow to the daemon's parts stands in the module of item 2, and `apps/desktop/src/daemon/daemon.ts` gains wiring alone.
5. **A workflow's own documents** reach a role session and a pane's stage as the bundle's documents do (acceptance row 4).
6. **The verdict block** names the workflow the work item ran, in the daemon's chain and in the chain command (H6, acceptance row 11).
7. **The texts outside the policy root that state what changes**: the rows of `README.md` *The inspection check on GitHub* and of `README.ko.md` that speak of an inspection of no named workflow, which becomes an inspection of another workflow or of none; and the sentence of `apps/desktop/role-bundle/README.md` *The Owl Chain's two files* that says the launches read each stage from the bundle's files, which holds for a work item that runs the Owl Chain.
8. **Each comment and case name that says a stage is read from the bundle's workflow**, where the build makes the stage the work item's workflow's. The search of `## Grounding` printed them in `apps/desktop/src/daemon/adapters/claude-roles.ts`, `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/src/daemon/chain-command-here.ts`, `apps/desktop/src/daemon/chain-command-setup.ts`, `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/daemon-role-sessions.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/main.ts`, `apps/desktop/src/shared/protocol-roles.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/claude-role-launch.test.ts` and `apps/desktop/test/daemon-role-sessions-ledger.test.ts`.
9. **The prompts of a round and of the inspection name what the branch changed of its own workflow** (H8, acceptance row 15), in the daemon's chain and in the chain command. A session of the branch can commit a change to a document a later round carries, and a reviewing or inspecting party that is told which paths changed reads them as a claim to check.

Out:

10. **A stage's agent definition of a person's own.** In this work item a stage's `agent` is the bundle's definition of the stage's role, in every workflow. A definition of the person's own has to reach a role session, which loads no file of the repository as an agent, and a pane's subagent, whose tools its definition names, without the definition stating or widening the grant. That is a mechanism of its own with a run on a real login behind it, and `frame/plan.md` *Alternatives considered* splits it into a work item of its own. Until that one is built, what a person changes in a stage is its documents and its model.
11. **A person's own inspector module** and the checks it names are #348's. A repository's file names the module `owl-chain`.
12. **Other skeletons** are #349's. A repository's file names `rounds-then-inspection`.
13. **The list of the inspectors a repository accepts** is #352's, and **publishing, finding, adopting and updating a shared workflow** is #351's, with the key by which a copy states its source.
14. **A provider other than `claude`** is #709's. The form keeps the key, and a file that names another provider is refused at it.
15. **The window.** The "New work item" form, "Route…", the Settings dialog and the inspection sheet change nothing. The Settings dialog shows the Owl Chain's model beside each stage's default, since it knows no work item. *What the daemon could do beyond the issue* names what a window could offer.
16. **The pull request check.** Its title names no workflow for an inspection of a repository's own workflow, as the tree at `a9ecd7d5` titles an inspection that names no workflow, and nothing under `pr-check/` changes.
17. **The build's step that writes each stage's model into the built definitions** stays the Owl Chain's. Under a repository's workflow each launch is given the stage's model by name.

## What the daemon could do beyond the issue

The daemon reads every repository's records place, every work item's commits and every stage's ledger entry. Each line says whether the candidate is cheap and inside the issue's scope. None is in *Scope*: the orchestrator's reading of the frame took the candidate that is now *Scope* item 9.

- **Say that a branch changed which workflow it runs.** *Scope* item 9 names the changed files of the workflow a stage runs. A branch can also change the choice, by the key or by a row, to a workflow whose files it left alone. The prompts could name the workflow chosen at the commit the branch shares with its base beside the one chosen at its head. Cheap, and beside the scope: the choice read at one more commit.
- **A subcommand of the chain command that reads a workflow file of the working tree and prints its refusal.** A person writing a file otherwise learns of a wrong key only when a stage is owed, after a commit. Cheap, and beside the scope: the loader exists, and the subcommand is one more row of the command's table.
- **Refuse a workflow file before any work item names it.** The daemon passes over each repository's records place. It could read each file under `agentory/workflows/` at the main checkout's commit and say a refused one on the repository's row. Not cheap: a line of the sidebar and its protocol. Outside the scope.
- **Offer the repository's workflows in the "New work item" form and in "Route…", and write the row.** Not cheap: the form, the protocol, the view and its screenshots. Outside the scope.
- **Name the workflow in each ledger entry and on the inspection sheet.** The entry already names what a stage was given, and the cost and the rounds of work items under different workflows could then be compared. Not cheap here, since the work item of #418, #419 and #420 changes the same entry and the same sheet. Outside the scope.
- **Title the check with a repository's workflow.** Outside the scope: it changes the check a repository fetches at a pinned version, and #352 changes the same title.

## User scenarios & acceptance *(mandatory)*

In each row "the work item's commit" is the commit H4 names, and "refused" has the ends H5 names. A row is cited by the number that opens its first cell.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A repository's workflow in the daemon's chain | Given a repository whose commit holds a workflow file of its own and names it by the key or the row, when the daemon's chain runs a work item through the fake adapter, then each stage of the workflow file is launched with the documents the file names for it, on the model the order of precedence gives with the file's model as the workflow's rung, and the stage's ledger entry names the definition and each document it was given, a document of the workflow's own by its path from the repository's top. The inspection's stage is the Owl Chain's module's. | A case of the daemon's chain through the fake adapter, and a case of the Claude adapter's launch arguments |
| 2. A repository's workflow in a pane | Given the same repository, when the chain command's `owed` hands a stage, then the rules file it writes holds the documents the workflow file names for the stage, and the model it hands is the one the order of precedence gives. `models` prints the workflow's rung from the same file. | A case of the chain command, and the run on the real path of phase 1 |
| 3. The choice | A row `Workflow` names the workflow whatever the key says. With no row, the key names it. With neither, the Owl Chain runs, as before this work. A row or a key that names `owl-chain` runs the Owl Chain, in a repository whose key names another too. A `config.json` that holds no JSON object reads as holding no key. | Cases of the choice |
| 4. A document of the workflow's own | Given a stage whose `documents` list holds a bundle's document and `./guide.md`, then the launch carries both after the core and the agent contract, in the list's order, the second read from `agentory/workflows/<name>/guide.md` as the work item's commit holds it and named by its path from the repository's top. In a pane's rules file the line that names such a document says it is the repository's own, as the work item's commit holds it, and a line that names a bundle's document does not. An edit of that file that no commit holds changes nothing of the launch. | Cases of a role session's launch and of a pane's hand |
| 5. A choice that does not read is refused | Refused, naming `routing.md` and the row `Workflow`: a row written twice, a row with an empty value, a value outside the name's grammar. Refused, naming `agentory/config.json` and the key `Workflow`: a value that is no string, an empty string, a string outside the grammar. Refused, naming the file H1 gives the name: a name whose file the work item's commit does not hold. No stage runs on the Owl Chain in its place. | A case for each |
| 6. A file that does not hold to the form is refused | Refused, naming the file by its path from the repository's top and the key: a file that holds no JSON; a top that is no object; a key the form does not hold, at the top or in a stage; a key the form holds that is missing; a `workflow` that is not the file's name; a `skeleton` other than `rounds-then-inspection`; a stage the skeleton does not hold; a stage the skeleton holds that is missing; a `role` other than the skeleton's for the stage; an `agent` that is not the bundle's definition of that role; a `documents` that is no list; a document that is an absolute path, holds a `..` part, names a file the bundle does not hold, or with `./` names a file the workflow's folder does not hold at the commit; a workflow file or a document of its folder that the commit holds as no plain file, a link among them, or that is larger than the bound `apps/desktop/src/daemon/repository-file.ts` holds a file of a person's repository to, and the text of such a file is never read; a `provider` other than `claude`; a `model` that is none of the aliases H2 names, `null` among them; an `inspector` other than `owl-chain`. | A case for each, which the issue's last *Done when* line asks |
| 7. The name `owl-chain` | Where the work item's commit holds `agentory/workflows/owl-chain.json`, every stage of the work item is refused, naming that file, whichever workflow the row and the key name. | A case of the daemon's chain and a case of the chain command |
| 8. A refused file stops only what names it | The daemon starts while a registered repository holds a workflow file the loader refuses. A work item of that repository that names another workflow, or none, runs. Work items of one repository that name different workflows run at the same time, each stage from its own. | Cases of the daemon's chain |
| 9. A change between stages, and an interruption | A commit that changes the row, the key, the workflow file or a document of its folder is followed from the next stage launched or handed, and a stage already running keeps what it was launched with. A stage the daemon's end cut starts again and reads the choice and the file at the head it starts at. Nothing of the choice is stored outside the commit. | A case of two stages around such a commit, and a case of a cut chain under a repository's workflow |
| 10. Owlery's rewrites of `routing.md` keep the row | A route changed in the work item's view, a model answered in the batch and the orchestrator's judgment of a route each rewrite a `routing.md` that holds a `Workflow` row, and the row stands after each as it stood. | A case for each rewrite |
| 11. The verdict names the workflow | The verdict block the daemon's chain and the chain command write holds `workflow: <name>` for the workflow chosen at the inspected commit, and `inspector: owl-chain`. The pull request check passes a cleared block of a repository's workflow and titles it with no workflow. A work item that runs the Owl Chain is written and titled as before this work. | Cases of the daemon's chain and of the chain command, a case of the check over such a block, and the run on the real path of phase 3 |
| 12. The workflow's rung of a model, wherever a work item's model is said | The stages' models the judgment of a route is given, the comparison that decides whether a batch's model answer writes the `Models` row, and the chain command's `models` each read the workflow's rung from the work item's workflow. | A case of each |
| 13. The grant under a repository's workflow | Each role session is launched with the tools and the sandbox of its pair's grant, and a pane is handed the bundle's agent of the stage's role, whatever the workflow file holds. | A case of the launch arguments and a case of the hand |
| 14. An earlier build | A daemon or a chain command of a build before this work reads no row and no key. It runs the Owl Chain on a work item whose routing names another workflow and writes `workflow: owl-chain`, which is what ran. Records that hold no row and no key read under this work as they did. | Read: the earlier build's code is not this tree's. The existing suites hold the second sentence |
| 15. The prompts name what the branch changed of its workflow | Given a work item that runs a repository's workflow, where the head differs from the commit it last shared with the work item's base at the workflow's file or at a path of its folder, then the prompt of a round and the prompt of the inspection name each such path from the repository's top, in the daemon's chain and in the chain command. A file the branch added is named as a changed one is. Where no such path differs, where the paths came with a merge of the base alone, and where the work item runs the Owl Chain, the prompts name none and read as before this work. | Cases of the two prompts, a case of the daemon's chain and a case of the chain command, and the run on the real path of phase 3 |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A repository's workflow named `<name>` is the file `agentory/workflows/<name>.json` under the records root. `<name>` is lower-case letters and digits in parts joined by single hyphens, as the pattern `[a-z0-9]+(-[a-z0-9]+)*` matches whole. The file's `workflow` key holds the same `<name>`. `owl-chain` is no repository's name. | Phases 2 and 3; a person who writes the file; the frames of #348, #349, #351 and #352 |
| H2 | The file holds the keys `workflow`, `skeleton`, `stages` and `inspector`, and no other. `skeleton` is `rounds-then-inspection`. `stages` holds the keys `frame`, `build`, `round`, `fix-pass` and `judgment`, and no other. Each stage holds the keys `role`, `agent`, `documents`, `provider` and `model`, and no other. `role` is the role the skeleton runs the stage as: `framer`, `crafter`, `proofer`, `crafter` and `orchestrator` in the order of the stages above. `agent` is the path in the role bundle of the definition whose `name:` line is that role. `documents` is a list of paths, in the order a launch carries them: a path that opens with `./` is read in the folder `agentory/workflows/<name>/`, and every other path in the role bundle. No path is absolute or holds a `..` part. `provider` is `claude`. `model` is one of `fable`, `opus`, `sonnet` and `haiku`. `inspector` is `owl-chain`. A byte order mark at the start of the file is read past, and a file that opens with one is read as the same file without it. The rule of `agent` and the rule against a `..` part hold for the Owl Chain's own file too, which meets both, so the bundle's loader refuses no file it took before. | Phases 2 and 3; a person who writes the file; the frames of #348, #349, #351 and #352; the work item of #699 and #487, where its frame adds a key to a stage |
| H3 | A work item's workflow is the first of these that names one: the row `Workflow` of its `routing.md`, a table row whose first cell is `Workflow` and whose second is a name; the key `Workflow` of `agentory/config.json`, whose value is a name as a string; then `owl-chain`. A name is H1's `<name>` or `owl-chain`. The row and the key are optional, and no code of Owlery writes either. | Phases 2 and 3; a person and a session of the branch, who write them; the frames of #348, #349, #351 and #352 |
| H4 | The row, the key, the workflow file and the documents of its folder are each read as one commit holds them: the head commit of the work item's worktree at which the step owed is read, when a stage is launched or handed. | Phases 2 and 3; the frames of #348 and #351 |
| H5 | A refusal names the file by its path from the repository's top and the key by its names and list positions joined by dots, as the bundle's file is refused, or the row or the key of H3. In the daemon's chain it stops the stage before any session starts, with that sentence, as a `Models` row that does not read stops it. In the chain command the subcommand ends refused with that sentence and writes nothing, where the error is a refusal of the form, the file, the row or the key. Any other error of the read, a failure of git among them, ends the subcommand with the chain command's sentence for an error that is no refusal, as it does for the routing's read. | Phases 2 and 3; a person who reads the sentence |
| H6 | A verdict block's `workflow:` line holds the name H3 gives at the inspected commit, and its `inspector:` line holds `owl-chain`. | The pull request check, which titles by the line; a person who reads the block; the frames of #348 and #352 |
| H8 | The prompt of a round and the prompt of the inspection name each path, from the repository's top, that is the file of the workflow the stage runs (H1) or stands under its folder (H2), and that differs between the head commit of H4 and the commit that head last shared with the work item's base, as the chain reads that base. They name no path where none differs or where the workflow is `owl-chain`. | The proofer's and the inspector's sessions, which read the prompt; the frame of #348, whose module's files a branch can change the same way |
| H7 | The cases that hold each rule of `## Rule changes` stand in the test files its `check:` line names. These are new with this work, each beside the module of a new subject: `apps/desktop/test/workflow-repository.test.ts` and `apps/desktop/test/workflow-choice.test.ts`. | Each phase's build; the settle; the pull request check, which refuses a `check:` line that names no file |

## Rule changes

- change
  file: docs/iadd.md
  section: The root and its configuration
  from: and `Tests reading paths`, the command that lists the test files reading given paths.
  to: `Tests reading paths`, the command that lists the test files reading given paths, and `Workflow`, the name of the workflow the repository's work items run where their routing names none ([Where a workflow is stored, and how one is shared](#where-a-workflow-is-stored-and-how-one-is-shared)).
- change
  file: docs/iadd.ko.md
  section: 루트와 그 설정
  from: `Tests reading paths`(주어진 경로를 읽는 테스트 파일을 꼽는 명령)를 읽습니다.
  to: `Tests reading paths`(주어진 경로를 읽는 테스트 파일을 꼽는 명령), `Workflow`(작업의 routing이 워크플로를 밝히지 않을 때 저장소의 작업이 도는 워크플로의 이름)를 읽습니다. `Workflow`는 [워크플로를 두는 곳과 나누는 법](#워크플로를-두는-곳과-나누는-법)에 있습니다.
- change
  file: docs/iadd.md
  section: The root and its configuration
  from: `agentory/workflows/<name>.json` and `agentory/inspectors/<name>.json` will hold a repository's own workflows and inspector modules, and no code reads them yet ([What no code reads yet](#what-no-code-reads-yet)).
  to: `agentory/workflows/<name>.json` holds a repository's own workflow, and the folder `agentory/workflows/<name>/` the documents of its own that the workflow names ([Where a workflow is stored, and how one is shared](#where-a-workflow-is-stored-and-how-one-is-shared)). `agentory/inspectors/<name>.json` will hold a repository's own inspector module, and no code reads it yet ([What no code reads yet](#what-no-code-reads-yet)).
- change
  file: docs/iadd.ko.md
  section: 루트와 그 설정
  from: `agentory/workflows/<이름>.json`과 `agentory/inspectors/<이름>.json`에는 저장소가 직접 둔 워크플로와 검수자 모듈이 들어갈 자리이고, 아직 어떤 코드도 이것들을 읽지 않습니다([아직 어떤 코드도 읽지 않는 것](#아직-어떤-코드도-읽지-않는-것)).
  to: `agentory/workflows/<이름>.json`에는 저장소가 직접 둔 워크플로가 있고, 폴더 `agentory/workflows/<이름>/`에는 그 워크플로가 밝히는 자체 문서가 있습니다([워크플로를 두는 곳과 나누는 법](#워크플로를-두는-곳과-나누는-법)). `agentory/inspectors/<이름>.json`은 저장소가 직접 둘 검수자 모듈의 자리이고, 아직 어떤 코드도 이것을 읽지 않습니다([아직 어떤 코드도 읽지 않는 것](#아직-어떤-코드도-읽지-않는-것)).
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **A repository's own workflow file holds the form of the Owl Chain's, and changes each stage's documents and model.** Its name is lower-case letters and digits in parts joined by single hyphens, and the file's `workflow` key holds it. It names the skeleton `rounds-then-inspection` and the inspector module `owl-chain`. A stage's `agent` is the role bundle's definition of the stage's role, so a pane's subagent holds the tools that definition names, as under the Owl Chain. A stage's `documents` name documents of the role bundle, or, by a path that opens with `./`, documents of the workflow's own folder `agentory/workflows/<name>/`, and a launch carries them in the list's order after the core and the agent contract. A stage's `provider` is `claude`. Its `model` is one of the aliases a person chooses among and never `null`: a pane's subagent tool takes no other name, and where a launch gives no model the bundle's definition runs on the Owl Chain's. Owlery refuses a file that does not hold to this, naming the file by its path in the repository and the key.
    check: apps/desktop/test/workflow.test.ts apps/desktop/test/workflow-repository.test.ts apps/desktop/test/chain-command-stages.test.ts
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **저장소가 직접 둔 워크플로 파일은 Owl Chain의 파일과 같은 형식이고, 단계마다의 문서와 모델을 바꿉니다.** 이름은 소문자와 숫자로 된 마디를 붙임표 하나씩으로 이은 것이고, 파일의 `workflow` 키가 그 이름을 담습니다. 파일은 뼈대 `rounds-then-inspection`과 검수자 모듈 `owl-chain`을 밝힙니다. 단계의 `agent`는 역할 묶음에 있는 그 단계 역할의 정의입니다. 그래서 창의 서브에이전트는 Owl Chain에서와 같이 그 정의가 밝힌 도구를 갖습니다. 단계의 `documents`는 역할 묶음의 문서를 밝히거나, `./`로 시작하는 경로로 워크플로의 자체 폴더 `agentory/workflows/<이름>/`의 문서를 밝힙니다. 띄울 때는 core와 agent contract 다음에 목록의 순서대로 싣습니다. 단계의 `provider`는 `claude`입니다. `model`은 사람이 고르는 별칭 가운데 하나이고 `null`일 수 없습니다. 창의 서브에이전트 도구는 다른 이름을 받지 않고, 띄울 때 모델을 주지 않으면 묶음의 정의는 Owl Chain의 모델로 돌기 때문입니다. Owlery는 이것을 지키지 않는 파일을 저장소 안의 경로와 키를 밝혀 거절합니다.
    check: apps/desktop/test/workflow.test.ts apps/desktop/test/workflow-repository.test.ts apps/desktop/test/chain-command-stages.test.ts
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: A repository's own files will stand under `agentory/workflows/<name>.json` and `agentory/inspectors/<name>.json`, committed, so a team shares them through the repository and the inspected commit holds the files as they were read.
  to: A repository's own workflow stands in `agentory/workflows/<name>.json`, committed, with the documents of its own in the folder `agentory/workflows/<name>/`. Owlery reads the file and those documents as the commit holds them at which it reads the step a work item owes. So a team shares them through the repository, the inspected commit holds them as the inspection read them, and a change no commit holds is not followed. A repository's own inspector module will stand in `agentory/inspectors/<name>.json`.
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: 저장소가 직접 둔 파일은 `agentory/workflows/<이름>.json`과 `agentory/inspectors/<이름>.json`에 커밋되어 설 자리입니다. 그래서 팀은 저장소로 그 파일을 나누고, 검수한 커밋은 읽은 그대로의 파일을 담습니다.
  to: 저장소가 직접 둔 워크플로는 `agentory/workflows/<이름>.json`에 커밋되어 있고, 그 워크플로의 자체 문서는 폴더 `agentory/workflows/<이름>/`에 있습니다. Owlery는 작업이 치러야 할 단계를 읽는 커밋이 담은 그대로 이 파일과 문서를 읽습니다. 그래서 팀은 저장소로 그 파일을 나누고, 검수한 커밋은 검수가 읽은 그대로의 파일을 담고, 커밋되지 않은 변경은 따르지 않습니다. 저장소가 직접 둘 검수자 모듈의 자리는 `agentory/inspectors/<이름>.json`입니다.
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: The name `owl-chain` is the app's alone in both folders.
  to: The name `owl-chain` is the app's alone in both folders: where a work item's commit holds `agentory/workflows/owl-chain.json`, Owlery starts no stage of the work item and names the file.
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: `owl-chain`이라는 이름은 두 폴더 모두에서 앱만 씁니다.
  to: `owl-chain`이라는 이름은 두 폴더 모두에서 앱만 씁니다. 작업의 커밋에 `agentory/workflows/owl-chain.json`이 있으면 Owlery는 그 작업의 어떤 단계도 띄우지 않고 그 파일을 밝힙니다.
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: A reader opens the module's file at the inspected commit, or, for `owl-chain`, the role bundle of the Owlery version the `rules:` line names.
  to: A reader opens the workflow's file and the module's file at the inspected commit, or, for `owl-chain`, the role bundle of the Owlery version the `rules:` line names. A repository's own workflow names documents of the role bundle too, and that version's bundle holds them.
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: 읽는 사람은 검수한 커밋에서 그 모듈의 파일을 열거나, `owl-chain`이면 `rules:` 줄이 밝히는 Owlery 버전의 역할 묶음을 엽니다.
  to: 읽는 사람은 검수한 커밋에서 워크플로의 파일과 모듈의 파일을 열거나, `owl-chain`이면 `rules:` 줄이 밝히는 Owlery 버전의 역할 묶음을 엽니다. 저장소가 직접 둔 워크플로도 역할 묶음의 문서를 밝히고, 그 문서는 그 버전의 묶음에 있습니다.
- add
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  to: **A work item runs the workflow its `routing.md` names in the row `Workflow`, otherwise the one `agentory/config.json` names under the key `Workflow`, otherwise the Owl Chain.** The row and the key hold a workflow's name, and `owl-chain` names the Owl Chain in either, so a work item can run it in a repository whose default is another. Both are read at the commit the workflow's file is read at. A row or a key that does not read, a name whose file that commit does not hold, and a file the loader refuses stop the stage's launch with a sentence that names the file and the key, or the row, as a `Models` row that does not read does, so no stage runs on a workflow nobody chose. The order of the stages, each stage kind's grant and the inspector module stay Owlery's under every workflow. Where the branch's own commits changed the file of the workflow a stage runs or a path of its folder, the prompt of a round and of the inspection names each such path, since a session of the branch can change a document a later round carries. The pull request check reads neither the row nor the key. No code of Owlery writes the row: a person or a session of the branch writes it, and Owlery's rewrites of `routing.md` keep it.
    check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts
- add
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  to: **작업은 자기 `routing.md`의 `Workflow` 행이 밝힌 워크플로로 돌고, 그 행이 없으면 `agentory/config.json`의 `Workflow` 키가 밝힌 워크플로로, 그것도 없으면 Owl Chain으로 돕니다.** 행과 키는 워크플로의 이름을 담고, 어느 쪽에서든 `owl-chain`은 Owl Chain을 가리킵니다. 그래서 기본값이 다른 워크플로인 저장소에서도 작업 하나는 Owl Chain으로 돌 수 있습니다. 둘 다 워크플로의 파일을 읽는 그 커밋에서 읽습니다. 읽히지 않는 행이나 키, 그 커밋에 파일이 없는 이름, 불러오는 코드가 거절하는 파일이 있으면 그 단계는 뜨기 전에 파일과 키, 또는 그 행을 밝히는 문장으로 멈춥니다. 읽히지 않는 `Models` 행과 같습니다. 그래서 아무도 고르지 않은 워크플로로 도는 단계는 없습니다. 단계의 순서, 단계 종류마다의 도구 허용 범위, 검수자 모듈은 어느 워크플로에서나 Owlery의 것입니다. 브랜치 자신의 커밋이 단계가 도는 워크플로의 파일이나 그 폴더의 경로를 바꿨으면, 라운드와 검수의 프롬프트는 그 경로를 하나씩 밝힙니다. 브랜치의 세션이 뒤 라운드가 싣는 문서를 바꿀 수 있기 때문입니다. PR 검사는 이 행도 키도 읽지 않습니다. Owlery의 코드는 이 행을 쓰지 않습니다. 사람이나 브랜치의 세션이 쓰고, Owlery가 `routing.md`를 고쳐 쓸 때는 이 행을 그대로 둡니다.
    check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts
- change
  file: docs/iadd.md
  section: What no code reads yet
  from: Owlery's daemon and chain command load the two built-in files and no other. They read no `agentory/workflows/`, no `agentory/inspectors/`, no workflow row of `routing.md` and no workflow key of `config.json`, and the loader names one workflow and one module, `owl-chain`. A person's own workflow and inspector module, other skeletons, the window's editor of a workflow, and publishing and adopting a shared one stand in the milestone `workflows: a person's own, and shared`, where issue #324 placed them.
  to: Owlery's daemon and chain command read no `agentory/inspectors/`, so every workflow names the inspector module `owl-chain`, and the skeleton every workflow names is `rounds-then-inspection`. A stage's agent is the role bundle's definition of its role in every workflow. A stage's agent definition of a person's own, a person's own inspector module, other skeletons, the window's editor of a workflow, and publishing and adopting a shared one stand in the milestone `workflows: a person's own, and shared`, where issue #324 placed them.
- change
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: Owlery의 데몬과 체인 명령은 앱에 든 두 파일을 싣고, 다른 파일은 싣지 않습니다. `agentory/workflows/`, `agentory/inspectors/`, `routing.md`의 워크플로 줄, `config.json`의 워크플로 키는 읽지 않고, 불러오는 코드는 워크플로 하나와 모듈 하나, `owl-chain`만 밝힙니다. 사람이 만든 워크플로와 검수자 모듈, 다른 뼈대, 창에서 워크플로를 고치는 편집기, 나눠 쓰는 워크플로를 펴내고 받아들이는 일은 이슈 #324가 자리를 정한 마일스톤 `workflows: a person's own, and shared`에 있습니다.
  to: Owlery의 데몬과 체인 명령은 `agentory/inspectors/`를 읽지 않습니다. 그래서 모든 워크플로는 검수자 모듈 `owl-chain`을 밝히고, 모든 워크플로가 밝히는 뼈대는 `rounds-then-inspection`입니다. 단계의 에이전트는 어느 워크플로에서나 역할 묶음에 있는 그 역할의 정의입니다. 사람이 직접 쓴 단계의 에이전트 정의, 사람이 만든 검수자 모듈, 다른 뼈대, 창에서 워크플로를 고치는 편집기, 나눠 쓰는 워크플로를 펴내고 받아들이는 일은 이슈 #324가 자리를 정한 마일스톤 `workflows: a person's own, and shared`에 있습니다.
- change
  file: docs/architecture.md
  section: What each session loads
  from: The documents after the two, the agent's definition and the model are the ones each stage names in the Owl Chain's two files of the bundle, `workflows/owl-chain.json` and `inspectors/owl-chain.json` ([A workflow as data](iadd.md#a-workflow-as-data)).
  to: The documents after the two, the agent's definition and the model are the ones each stage names in the workflow the work item runs ([Where a workflow is stored, and how one is shared](iadd.md#where-a-workflow-is-stored-and-how-one-is-shared)). Under the Owl Chain that is the bundle's two files, `workflows/owl-chain.json` and `inspectors/owl-chain.json` ([A workflow as data](iadd.md#a-workflow-as-data)), and the sentences below name what those two give. A document of a repository's own workflow is read as the work item's commit holds it and stands in the file whole, as a bundle's document does.
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 두 문서 뒤에 오는 문서, 에이전트의 정의, 모델은 묶음에 있는 Owl Chain의 두 파일 `workflows/owl-chain.json`과 `inspectors/owl-chain.json`에서 단계마다 밝힌 것입니다([데이터로서의 워크플로](iadd.ko.md#데이터로서의-워크플로)).
  to: 두 문서 뒤에 오는 문서, 에이전트의 정의, 모델은 작업이 도는 워크플로에서 단계마다 밝힌 것입니다([워크플로를 두는 곳과 나누는 법](iadd.ko.md#워크플로를-두는-곳과-나누는-법)). Owl Chain에서는 그것이 묶음의 두 파일 `workflows/owl-chain.json`과 `inspectors/owl-chain.json`이고([데이터로서의 워크플로](iadd.ko.md#데이터로서의-워크플로)), 아래 문장들은 이 두 파일이 주는 것을 밝힙니다. 저장소가 직접 둔 워크플로의 문서는 작업의 커밋이 담은 그대로 읽고, 묶음의 문서와 같이 이 파일에 통째로 싣습니다.
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: then the stage's in the role bundle's `workflows/owl-chain.json` or `inspectors/owl-chain.json`, where one of them names a model.
  to: then the stage's in the workflow the work item runs or in its inspector module, where one of them names a model.
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: 그리고 역할 묶음의 `workflows/owl-chain.json`이나 `inspectors/owl-chain.json`에 있는 그 단계의 모델이고, 그 가운데 모델을 밝힌 것이 있을 때입니다.
  to: 그리고 작업이 도는 워크플로나 그 검수자 모듈에 있는 그 단계의 모델이고, 그 가운데 모델을 밝힌 것이 있을 때입니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The comment's sentence that this version loads the two files of the Owl Chain and no other, so `owl-chain` is the name the loader loads by | `apps/desktop/src/daemon/workflow.ts` | The file's comment states what the form's module reads once *Scope* item 1 is built, and H1 owns the names. |
| The comment's clause that a verdict is written as the Owl Chain's, "the one workflow it loads" | `apps/desktop/src/daemon/inspection-records.ts` | H6 owns what the `workflow:` line holds. |

Framed 2026-12-04 by framer, before the build.
