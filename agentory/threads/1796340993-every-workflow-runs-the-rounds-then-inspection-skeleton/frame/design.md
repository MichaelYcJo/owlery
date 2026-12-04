# Design: every workflow runs the `rounds-then-inspection` skeleton, so a person cannot pick another shape (#349)

## Grounding

The tree as read at `1cd06fed`. The work of #347, which this work stands on, as its frame stands on `origin/feat/347-a-person-cannot-run-a-workflow-of-their-own` at `c5a586a0`, read with `git show` on 2026-12-04.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *A workflow as data* | A skeleton is code and its name picks a function of the committed records, so a new skeleton is a function (*Scope* item 2) and a workflow file only names it (H2). Each stage kind's grant stays code, so `inspection-alone` runs pairs whose grants exist and adds none (*Scope* item 12). The sentence #348's `## Rule changes` writes there says a repository's workflow file names the skeleton `rounds-then-inspection`, and `## Rule changes` here has it name one of Owlery's skeletons. |
| `docs/iadd.md` *A work item's route* | The routes take stages of the Owl Chain away and add none, and the `Review` row says whether review rounds run. So a skeleton that runs no review round holds only the routes whose `Review` row reads `straight to the PR` (H1, H3). |
| `docs/iadd.md` *What holds for every workflow* | The seven invariants hold whatever a workflow file says, and invariant 4 says the step owed comes through the skeleton's function. Acceptance row 8 pins each one under each skeleton, as the issue's second *Done when* line asks. |
| `docs/iadd.md` *What is the Owl Chain's alone* | The review rounds, the fix passes and the judgment of convergence are the Owl Chain's, and another workflow may hold none of them. `inspection-alone` holds none (H1). |
| `docs/iadd.md` *What no code reads yet* | #348's `## Rule changes` rewrites the paragraph #347's writes there. Its paragraph says the skeleton every workflow names is `rounds-then-inspection`, and lists other skeletons among what the milestone still holds. `## Rule changes` here takes both out. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The order is code and the orchestrator agent judges a route among those it is offered. So the offers follow the skeleton (H4), and no agent orders a stage. |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own (*Scope* items 1 and 2), and a file under `apps/desktop/src` stands around 800 lines and never passes 1,000. |
| `docs/design.md` *Components and their states*, the row *The approval line*, and *A pull request that changes the window carries its screenshots* | What the approval line holds under each route, which *Scope* item 7 changes, and the views the screenshot run makes, to which *Scope* item 8 adds one. |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell in `frame/plan.md`. |
| #322's `frame/plan.md` *Alternatives considered*, at `7413b3f0`, the merge of #345 | #322 chose a skeleton in code and rejected a skeleton as data "for this version", leaving the question to the issue that adds a second skeleton. That is this issue, and `frame/plan.md` *Alternatives considered* weighs it again. |

Facts the scope, the decisions and the order stand on:

- **executed**, a probe under the framer's scratch directory: a repository whose branch holds a `routing.md` declaring `Review` `through the review chain` and no round record, checked with `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline main --root <repository>` from this tree. The check named `declares \`through the review chain\` and agentory/threads/1-x/trail/rounds/ holds no \`round-N.md\``. With the row changed to `straight to the PR` and nothing else, it named only the missing gate record and inspection. So a work item that ran no review round passes the check only where its `Review` row reads `straight to the PR`, and the check reads no workflow. H3 and the route rows of H1 stand on this.
- **read**, `pr-check/skills/code-review/scripts/chain_check.py`, the docstring of its arms: the check knows two shapes by the `Review` row, review rounds and none, and under both it asks the broad gate's run and a cleared inspection. The decision to keep a skeleton code (`frame/plan.md` *Alternatives considered*) stands on it.
- **read**, `apps/desktop/src/daemon/chain/step.ts`, the order `stepOwed`: where the `Review` row reads `straight to the PR`, it owes no round, reads no round record, owes no fix pass, and goes from the build to the broad gate, the inspection and `cleared`. It owes the judgment of a route left to the orchestrator before any stage. So `inspection-alone` is that order under a routing its routes hold, and adds no step kind (H1, *Scope* item 2).
- **executed**, `git grep -n "stepOwed(" 1cd06fed -- apps/desktop/src`: the readers of the step owed are `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/stages-before-build.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/inspection-state.ts`. *Scope* item 4 is built from this list.
- **read**, `apps/desktop/src/daemon/inspection-state.ts`: the window's reading of whether an inspection holds, and of the route and of `reviewed` at the branch's head, asks the order for the step owed, and reads records that do not read (a `ChainStop`) as a lapse. Acceptance row 9 stands on it.
- **read**, `apps/desktop/src/daemon/role-grants.ts` and `apps/desktop/src/shared/protocol-roles.ts`: a grant is a row per pair of role and stage, and the pairs of `frame`, `build`, `judgment` and `inspection` exist with their grants. So `inspection-alone` adds no pair and no grant.
- **read**, `apps/desktop/src/daemon/chain/judgments.ts`, `apps/desktop/src/daemon/chain/routing.ts`, `apps/desktop/role-bundle/agents/orchestrator.md` and `apps/desktop/role-bundle/skills/inspection/SKILL.md`: the judgment of a route offers four routes and refuses an answer naming another; the route question of the batch offers the form's routes; a recommendation of a model for a stage the routing's batch does not ask about is refused; the orchestrator's definition says the route it judges is one of four; and a pane's `start` writes the whole Owl Chain where no daemon answers the route question. *Scope* item 6 is built from these.
- **read**, `apps/desktop/src/renderer/view/approval-line.ts`: the places come from the route and the `Planning` row alone, and a work item with no route holds the proofer's place. The window is sent no skeleton (`apps/desktop/src/shared/protocol-work-item.ts`). H5 and *Scope* item 7 stand on it.
- **read**, `apps/desktop/src/daemon/chain/says.ts` and `apps/desktop/src/daemon/daemon-chain-run.ts`: a `ChainStop` ends the daemon's chain in the state `stopped` with the sentence "The chain stopped: <why>.", and the chain command ends refused with the same sentence. H3's ends are these.
- **read**, `c5a586a0`'s `frame/design.md` of #347: H1 to H5 there, and its *Scope* item 12, which leaves every skeleton but `rounds-then-inspection` to this work. Its `frame/plan.md` *Overlap with the release* says this work may rely on the `skeleton` key being read before the stages and on a stage's keys. H2 here changes what #347's H2 says of `skeleton` and `stages`, and nothing else of it.
- **executed**, `git grep -n -i "skeleton" 1cd06fed -- apps scripts README.md README.ko.md pr-check CLAUDE.md`: the lines that say this version holds one skeleton are in `apps/desktop/src/daemon/workflow.ts` (the file's comment, the docstrings of the skeleton and of the loader, and the loader's refusal sentence) and the cases that pin that sentence in `apps/desktop/test/workflow.test.ts`, `apps/desktop/test/chain-command-stages.test.ts` and `apps/desktop/test/claude-role-launch.test.ts`, which *Scope* item 9 names. `apps/desktop/src/shared/protocol-roles.ts` says a new stage is one stage of "the workflow's skeleton", which *Scope* item 9 names. `apps/desktop/role-bundle/README.md` and `apps/desktop/role-bundle/workflows/owl-chain.json` speak of the Owl Chain's own skeleton and hold as they stand. `apps/desktop/role-bundle/agents/framer.md` uses the word in another sense.
- **executed**, `git grep -n "one skeleton" 1cd06fed -- apps docs README.md README.ko.md pr-check`: five lines, `apps/desktop/src/daemon/workflow.ts` twice and one in each of the three test files above. Each is a line *Scope* item 9 changes, so phase 1's search of `frame/plan.md` keeps none.
- **read**, `docs/architecture.md` *Code runs the order, the orchestrator judges*: its sentence that Owlery's code is the order, citing `chain/step.ts#stepOwed`, holds as it stands, since that order stays `rounds-then-inspection`'s and `inspection-alone` reads it.
- **executed**, `wc -l` at `1cd06fed`: `apps/desktop/src/daemon/daemon-chain-run.ts` 775, `apps/desktop/src/daemon/stages-before-build.ts` 548, `apps/desktop/src/daemon/chain/step.ts` 539, `apps/desktop/src/daemon/chain/judgments.ts` 515, `apps/desktop/src/daemon/chain-command-stages.ts` 505, `apps/desktop/src/daemon/chain/routing.ts` 383, `apps/desktop/src/daemon/chain-command-setup.ts` 289, `apps/desktop/src/daemon/workflow.ts` 267, `apps/desktop/src/daemon/stage-models.ts` 210, `apps/desktop/src/daemon/inspection-state.ts` 192, `apps/desktop/src/renderer/view/approval-line.ts` 178, `apps/desktop/test/chain.test.ts` 735, `apps/desktop/test/approval-line.test.ts` 610, `apps/desktop/test/screenshots-views.ts` 511. The case `apps/desktop/test/file-sizes.test.ts` fails a file past 1,000 lines, and `node scripts/file-sizes-notice.mjs --grew <base>` names a file past 800 that the change grew. `daemon-chain-run.ts` stands near the guide, so the daemon's chain gains no unit of this work: it asks the module of *Scope* item 2 where it asked `stepOwed`.
- **executed**, `git show v0.2.0:seal/threads/1795797447-322-workflows-compose-around-iadd/frame/plan.md` failed: the settle of release 0.2.0 removed #322's records before the tag, so they are read at the merge `7413b3f0`, which holds them.
- **executed**, `git ls-tree -r --name-only origin/<branch> -- agentory/threads` on 2026-12-04, after `git fetch origin`, for the branches of the brief's work items: #545's branch held a frame at `381a7fa3`, that of #418, #419 and #420 at `eb70d15f`, that of #699 and #487 at `1dfc69e2`, and those of #348 (`74a9c4ab`), #756 (`df44fd17`) and #700 with #508 and #542 (`12c53664`) held none. `frame/plan.md` *Overlap with the release* is written from those three frames and from the issues of the others, read with `gh issue view`.
- **executed**, on 2026-12-04 at the fold of review round 3: `python3 test_tmp_settle_order.py <plugin root> <the branch worktree> origin/release/v0.4.0`, under the framer's scratch directory. It placed each design's `## Rule changes` over the policy root as this branch's HEAD holds it, through the plugin's `skills/settle/scripts/rule_changes.py#parse` and `#apply_op`. The order was the release branch's first-parent order of the squashes that add each design: #804 (`cf658547`), #347 (`9abd7d05`), #418, #419 and #420 (`097bf26c`), #699 and #487 (`e41fc2aa`), #756 (`df598a17`), #545 (`7b71be2b`), #348 (`b092afeb`) and #653 (`2e02d94a`), then this design. #653's design was read from the release branch with `git show`, and every other from HEAD. Every operation of every design placed, this design's 30 of 30. Each sentence of the documents it drafted that holds `skeleton` or `뼈대` was listed with `grep -o` and read: none says that every workflow names `rounds-then-inspection`, or that Owlery holds no skeleton but it. `## Rule changes` stands on this.

## Scope

In:

1. **The skeletons Owlery holds** are a new subject and stand in `apps/desktop/src/shared/protocol-skeletons.ts`: each skeleton's name, its stage kinds with the role each runs as, and the routes it holds, as H1 states them. Both the daemon and the window read them, so they stand under `shared/`.
2. **The step a skeleton owes** is a new subject and stands in `apps/desktop/src/daemon/chain/skeletons.ts`: the function a skeleton's name picks, `inspection-alone`'s function, and the refusal of a routing whose rows the skeleton does not hold (H3). `rounds-then-inspection`'s function stays the order of `apps/desktop/src/daemon/chain/step.ts`.
3. **The form reads the skeleton a file names** (H2), for the role bundle's file and for a repository's alike, in the form's module `apps/desktop/src/daemon/workflow.ts`. Acceptance rows 3 and 6.
4. **Every reader of the step owed reads it through the work item's skeleton**: the daemon's chain, each subcommand of the chain command, the stages before the build, and the window's reading of the inspection and of the route at the branch's head, each listed in `## Grounding`. The window's reading takes the work item's workflow at the branch's head by #347's H3 and H4. Acceptance rows 1, 2, 4, 9, 10 and 11.
5. **The stages' models a work item lists are its skeleton's stages** (acceptance row 7).
6. **Each place that offers or writes a route takes the routes the work item's skeleton holds** (H4): the orchestrator's judgment of a route, its prompt and the reading of its answer; the route question of the batch; a pane's route question and the route the chain command writes where nobody answered it; and the texts of the role bundle that name the four routes, `apps/desktop/role-bundle/agents/orchestrator.md` and `apps/desktop/role-bundle/skills/inspection/SKILL.md`. Acceptance row 5.
7. **The approval line draws the places of the skeleton a work item runs** (H5, acceptance row 12).
8. **The screenshot run adds the view** of acceptance row 13, and the scene's work item it needs.
9. **Each place outside the policy root this work makes false**, as the searches of `## Grounding` printed them: in `apps/desktop/src/daemon/workflow.ts`, the file's comment and the docstrings that say this version holds one skeleton, and the loader's refusal sentence "the one skeleton of this version", with the cases that pin it; the comment of `apps/desktop/src/shared/protocol-roles.ts` that a new stage is one stage of the workflow's skeleton; the comment of `apps/desktop/src/daemon/chain/step.ts` that lists the modules of the chain's folder, which gains the module of item 2; and the comment of `apps/desktop/src/daemon/inspection-state.ts` that whether an inspection holds is `stepOwed`'s answer.

Out:

10. **The window's offers of a route.** The "New work item" form and "Route…" offer every route, since the form knows no work item's workflow (#347's *Scope* item 15). A route the skeleton does not hold is refused at the next step with a sentence that names the routes it holds (H3). *What the daemon could do beyond the issue* names the change.
11. **More skeletons.** The first set is `inspection-alone` alone, beside `rounds-then-inspection`. `frame/plan.md` *Alternatives considered* gives why, and *What the daemon could do beyond the issue* names the shapes left as candidates.
12. **A new stage kind, a new pair or a changed grant.** `inspection-alone` runs pairs that exist, each with its grant.
13. **The pull request check.** Nothing under `pr-check/` changes: a work item of `inspection-alone` holds the records the check reads under `Review` `straight to the PR` (`## Grounding`, the probe).
14. **The role bundle's workflow files.** The Owl Chain's file names `rounds-then-inspection` as before, and the bundle ships no workflow of `inspection-alone`: a person names the skeleton in a workflow file of their repository (#347's H1).
15. **A person's own inspector module** is #348's, and **a stage's agent definition of a person's own** is #756's.

## What the daemon could do beyond the issue

The daemon reads every work item's routing, records, ledger entries and commits, and sees which workflow and skeleton each runs. Each line says whether the candidate is cheap and inside the issue's scope. None is in *Scope*.

- **Offer in the "New work item" form and in "Route…" the routes the work item's skeleton holds.** A person whose repository runs `inspection-alone` by default otherwise picks the form's default route, and the first step is refused until they change it (*Scope* item 10). Not cheap: the form, the dialog, the protocol that would carry the repository's default workflow, and their screenshots. Outside the scope.
- **Say on the work item's line that its routing and its skeleton disagree, before any chain starts.** The daemon reads the routing at each read of the branch (`apps/desktop/src/daemon/inspection-state.ts`) and could read H3's refusal there too. Cheap in the daemon, but a new row of the line's state and its words. Outside the scope.
- **A skeleton `inspection-with-fixes`**: after a `withheld` verdict the crafter's fix pass answers the verdict's reason, then the broad gate and the inspection run again, up to a ceiling. It is the issue's example, one inspection with no review rounds, that corrects itself, where `inspection-alone` stops at the verdict. Not cheap: a fix pass on a verdict is a stage kind with its own prompt and its own record, and the check's inspection arm must read the withheld blocks before a cleared one. Outside the scope, as an issue of its own.
- **A skeleton `rounds-alone`** for a team that reviews and opens no pull request through Owlery. Cheap in the order, which is the route *the review alone*, but its workflow file would hold no inspector module, which the form of #347 and #348 asks. Outside the scope.
- **Compare the cost and the rounds of work items by skeleton.** The ledger names each stage's chain kind, and a work item's skeleton is read at its head. Not cheap: #347's candidate of naming the workflow in each ledger entry comes first. Outside the scope.

## User scenarios & acceptance *(mandatory)*

In each row "the work item's commit" is the commit #347's H4 names, "refused" has the ends H3 names, and "a workflow of `inspection-alone`" is a repository's workflow file (#347's H1) whose `skeleton` is `inspection-alone`. A row is cited by the number that opens its first cell.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. `inspection-alone` in the daemon's chain | Given a work item that runs a workflow of `inspection-alone`, whose routing reads `Review` `straight to the PR` and names a framer and a crafter, when the daemon's chain runs it through the fake adapter, then it runs the frame, the build of each phase, the broad gate and the inspection, and no review round, fix pass, judgment of convergence, settlement or fold; the verdict block names the workflow; and where the routing sends it to a pull request, the pull request stage follows the cleared inspection. | A case of the daemon's chain through the fake adapter |
| 2. `inspection-alone` in a pane | Given the same work item, the chain command's `owed` hands the frame, each phase's build, the broad gate and the inspection, in that order, and never a round. `round` and `fix-pass` end refused, as a subcommand whose step is not owed ends. | A case of the chain command, and the run on the real path of phase 1 |
| 3. A file names a skeleton | A file whose `skeleton` is `inspection-alone` and whose `stages` hold `frame`, `build` and `judgment`, run as the framer, the crafter and the orchestrator, loads. Refused, naming the file and the key: a `skeleton` none of H1's names; under `inspection-alone`, a stage `round` or `fix-pass`, or any key H1 does not give it; a missing `frame`, `build` or `judgment`; a `role` other than H1's for the stage. The Owl Chain's file of the role bundle loads as before. | A case for each |
| 4. A routing the skeleton does not hold | Under a workflow of `inspection-alone`, a routing whose `Review` row reads `through the review chain` and whose `route` block, where one stands, holds a judgment is refused at every step but a park, in the daemon's chain and in the chain command, with a sentence that names `routing.md`, the row, the skeleton and the routes it holds. Where the `route` block holds no judgment, the judgment of the route is owed first. Under `rounds-then-inspection` every routing reads as before this work. | A case for each, in the daemon's chain and in the chain command |
| 5. The offers of a route follow the skeleton | Under a workflow of `inspection-alone`: the judgment's prompt offers the inspection alone and direct, and an answer that names the whole Owl Chain or the review alone stops the stage, as an answer that names no route does; the route question of the batch offers the routes it holds among those the batch offers under `rounds-then-inspection`, so a judged inspection is its one option, which the person answers as the confirmation of the hand-over, and a judged direct offers the inspection alone and direct; a pane's route question offers the inspection alone and direct, and refuses another label; and where no daemon answers a pane's route, the chain command writes the inspection alone. Under `rounds-then-inspection` each offers and writes what it did before this work. | A case for each, and the run on the real path of phase 2 |
| 6. A workflow named by an earlier build | A build of #347 without this work refuses a workflow file of `inspection-alone` at `skeleton`, so no stage of it runs on another shape. A build before #347 reads no workflow and runs the Owl Chain on the routing's rows, which under `straight to the PR` is the same order. | Read: an earlier build's code is not this tree's. The existing suites hold the Owl Chain's file |
| 7. The stages' models | Under a workflow of `inspection-alone`, `models` prints the stages `frame`, `build`, `judgment` and `inspection`, each with its rung, and the stages' models the judgment of a route is given are those. An entry of the `Models` row for `round` or `fix-pass` reads as before and changes no launch, and a recommendation of a model for either is refused as a recommendation for a stage the batch does not ask about is. | A case of each |
| 8. The invariants under each skeleton | For each skeleton H1 names, a case for each invariant of `docs/iadd.md` *What holds for every workflow*, drawn from H1's table so that a skeleton added to it without passing them fails: 1, a cleared verdict names an inspecting session that is none of the building sessions; 2, the order clears one commit and owes the inspection again where a commit after it changed more than the closing records; 3, each pair the skeleton runs that reviews, inspects or judges has a grant that writes nowhere; 4, the step owed is a function of the committed records, and no step owes a stage kind the skeleton does not hold; 5, no inspection is owed where the broad gate does not hold at the head; 6, the verdict block holds `built-by:`, `inspected-by:`, `model:`, `rules:`, `workflow:` and `inspector:`; 7, the pull request stage is owed only at `cleared`. | The cases, in the files H6 names |
| 9. The window's reading of the inspection | Under a workflow of `inspection-alone`, a cleared verdict at the head reads cleared where the skeleton's order owes nothing more. A routing H3 refuses, or a choice or a workflow file that does not read, reads as records that do not read: a cleared inspection lapses with that sentence. | Cases of the window's reading |
| 10. A change between steps, and an interruption | A commit that changes the routing's rows, the workflow's `skeleton` or the choice of workflow is followed from the next step read, and a stage already running keeps what it started with. A chain cut by the daemon's end starts again from the records under the skeleton read at the head it starts at. Nothing of the skeleton is stored. | A case of two steps around such a commit, and a case of a cut chain under `inspection-alone` |
| 11. Work items under different skeletons | Work items of one repository that run workflows of different skeletons run at the same time, each step from its own skeleton. | A case of the daemon's chain |
| 12. The approval line | A work item the daemon sends with the skeleton `inspection-alone` holds no proofer's place under any route, and none with no route, unless something says of that role, as a place out of the route stands today. Under `rounds-then-inspection`, and where the work item carries no skeleton, the line holds the places it held before this work. | Cases of the line's places and of the view |
| 13. The screenshot | The screenshot run makes the view of a work item of the scene that runs a workflow of `inspection-alone` named by its routing's `Workflow` row, holds a routing of the whole Owl Chain, and is stored with a chain stopped by H3's refusal: its approval line holds the crafter's and the inspector's places and no proofer's. | The screenshot run, phase 3 |
| 14. The pull request check | A branch whose work item ran `inspection-alone` to a cleared inspection, with `Review` `straight to the PR`, passes the check, which reads no workflow. | A case of the check over such a branch, and the run on the real path of phase 1 |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | Owlery holds two skeletons. **`rounds-then-inspection`**: the stage kinds `frame`, `build`, `round`, `fix-pass` and `judgment` of a workflow file, run as the `framer`, the `crafter`, the `proofer`, the `crafter` and the `orchestrator`, then the inspection of the inspector module, run as the `inspector`; its order is `stepOwed`'s; it holds every route of `docs/iadd.md` *A work item's route*. **`inspection-alone`**: the stage kinds `frame`, `build` and `judgment`, run as the `framer`, the `crafter` and the `orchestrator`, then the inspection; its order is the judgment of a route left to the orchestrator, the frame, the build of each phase, the broad gate, the inspection, `cleared` and the pull request stage, each where the routing owes it as under `rounds-then-inspection`, and no review round, fix pass, judgment of convergence, settlement or fold; it holds the routes whose `Review` row reads `straight to the PR`, with `Inspection` `the inspector` or `none`, and a route left to the orchestrator until it is judged. Of these routes, the one written where nobody chose one is the whole Owl Chain under `rounds-then-inspection` and the inspection alone under `inspection-alone`. | Phases 1 to 3; a person who writes a workflow file; the frames of #348, #351 and #756 |
| H2 | A workflow file's `skeleton` holds one of H1's names, and its `stages` hold the stage kinds H1 gives that skeleton and no other, each with the `role` H1 gives. This replaces what #347's H2 says of `skeleton` and of `stages`; every other key of #347's H2 stands. A refusal names the file and the key as #347's H5 does. | Phases 1 to 3; a person who writes a workflow file; the frames of #348, #351 and #756 |
| H3 | Where the routing at the commit the step is read at holds rows that the work item's skeleton does not hold (H1), and no `route` block without a judgment stands, every step but a park is refused. In the daemon's chain the chain stops before any session starts, in the state `stopped`, with a sentence that names `routing.md` by its path from the repository's top, the row `Review`, the skeleton and the routes the skeleton holds. In the chain command the subcommand ends refused with that sentence and writes nothing. In the window's reading it is records that do not read. Owlery rewrites no row for it. | Phases 1 to 3; a person, who reads the sentence and changes the route with "Route…" |
| H4 | The orchestrator's judgment of a route is offered the routes the work item's skeleton holds, by the words the prompt gives each today, and an answer that names another stops the stage as an answer naming no route does. The route question of the batch and a pane's route question offer those routes and no other. Where no daemon answers a pane's route, the chain command writes H1's route written where nobody chose one. | Phase 2; the orchestrator agent, which reads the prompt and its definition; a person, who answers the questions |
| H5 | A work item the daemon sends carries `skeleton`: the name H1 gives the skeleton of the workflow the work item runs at its branch's head, read with the route at each read of the branch. It is null where the head holds no routing that declares the work item, and where the choice of the workflow or the workflow file does not read. It is absent from a daemon of an earlier build. A client reads an absent or null `skeleton` as no skeleton, and draws the line as before this work. The daemon stores none of it. | Phase 3; the window |
| H6 | The cases that hold each rule of `## Rule changes` stand in the test files its `check:` line names. `apps/desktop/test/chain-skeletons.test.ts` is new with this work, beside the module of *Scope* item 2, and holds the cases of acceptance row 8 that read the order and the grants. | Each phase's build; the settle; the pull request check, which refuses a `check:` line that names no file |

## Rule changes

- change
  file: docs/iadd.md
  section: A work item's route
  from: **A work item's route says which stages of the Owl Chain run for it, and its destination says where the run ends.**
  to: **A work item's route says which stages of its workflow's skeleton run for it, and its destination says where the run ends.**
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: **작업의 경로는 그 작업에 Owl Chain의 어느 단계가 도는지를 정하고, 목적지는 실행이 어디서 끝나는지를 정합니다.**
  to: **작업의 경로는 그 작업에 워크플로 뼈대의 어느 단계가 도는지를 정하고, 목적지는 실행이 어디서 끝나는지를 정합니다.**
- change
  file: docs/iadd.md
  section: A work item's route
  from: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, weighing
  to: the orchestrator chooses one of the routes the work item's skeleton holds, under the Owl Chain's the whole Owl Chain, the inspection alone, the review alone or direct, weighing
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: Owl Chain 전체, 검수만, 리뷰만, 직접 가운데 하나를 고르고 그 근거를 적습니다.
  to: 작업의 뼈대가 둔 경로 가운데 하나, Owl Chain의 뼈대에서는 Owl Chain 전체, 검수만, 리뷰만, 직접 가운데 하나를 고르고 그 근거를 적습니다.
- add
  file: docs/iadd.md
  section: A work item's route
  to: **A skeleton holds the routes whose stages it runs, and a routing whose rows name a stage its skeleton does not run stops the work item.** `rounds-then-inspection` holds every route above. `inspection-alone` holds the routes whose `Review` row reads `straight to the PR`, the inspection alone and the rows a judged direct writes, and a route left to the orchestrator until it is judged. Under it a routing whose `Review` row reads `through the review chain` stops every step but a park, with a sentence that names `routing.md`, the row, the skeleton and the routes it holds, as a `Models` row that does not read stops a stage. Owlery rewrites no row for it, and the person changes the route with "Route…". The judgment of a route, the route question of the batch and a pane's route question offer the routes the skeleton holds and no other, and where nobody answers a pane's route the chain command writes the whole Owl Chain under `rounds-then-inspection` and the inspection alone under `inspection-alone`. The pull request check reads the `Review` row and no workflow, and refuses a routing that names review rounds where the branch holds no round record.
    check: apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/inspection-state.test.ts
- add
  file: docs/iadd.ko.md
  section: 작업의 경로
  to: **뼈대는 자기가 돌리는 단계의 경로를 두고, 라우팅의 행이 뼈대가 돌리지 않는 단계를 밝히면 작업은 멈춥니다.** `rounds-then-inspection`은 위의 모든 경로를 둡니다. `inspection-alone`은 `Review` 행이 `straight to the PR`인 경로, 곧 검수만과 판단된 직접이 쓰는 행을 두고, orchestrator에게 맡긴 경로는 판단되기 전까지 둡니다. 이 뼈대에서 `Review` 행이 `through the review chain`인 라우팅은 멈춤을 뺀 모든 단계를 멈춥니다. 그 문장은 `routing.md`, 그 행, 뼈대, 뼈대가 두는 경로를 밝히고, 읽히지 않는 `Models` 행이 단계를 멈추는 것과 같습니다. Owlery는 그 때문에 행을 고쳐 쓰지 않고, 사람이 "Route…"로 경로를 바꿉니다. 경로의 판단, 묶음의 경로 질문, 칸의 경로 질문은 뼈대가 두는 경로만 내놓습니다. 칸의 경로에 아무도 답하지 않으면 체인 명령은 `rounds-then-inspection`에서는 Owl Chain 전체를, `inspection-alone`에서는 검수만을 씁니다. PR 검사는 `Review` 행을 읽고 워크플로는 읽지 않으며, 리뷰 회차를 밝힌 라우팅의 브랜치에 회차 기록이 없으면 거절합니다.
    check: apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/inspection-state.test.ts
- change
  file: docs/iadd.md
  section: A workflow as data
  from: It names the skeleton `rounds-then-inspection` and an inspector module: `owl-chain`, or a repository's own by its name.
  to: It names one of Owlery's skeletons and an inspector module: `owl-chain`, or a repository's own by its name.
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: 파일은 뼈대 `rounds-then-inspection`과 검수자 모듈 하나를 밝힙니다.
  to: 파일은 Owlery의 뼈대 하나와 검수자 모듈 하나를 밝힙니다.
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **A workflow file names one of Owlery's two skeletons, and its `stages` hold the content of that skeleton's stage kinds and no other.** `rounds-then-inspection`, the Owl Chain's, holds `frame`, `build`, `round`, `fix-pass` and `judgment`, run as the framer, the crafter, the proofer, the crafter and the orchestrator. `inspection-alone` holds `frame`, `build` and `judgment`, run as the framer, the crafter and the orchestrator: after the build it runs the broad gate and the inspection, as the route *the inspection alone* runs them under the Owl Chain, and no review round, fix pass or judgment of convergence. Both end in the inspection of the workflow's inspector module, and each stage kind keeps its grant under both. Owlery refuses a file that names another skeleton, names a stage its skeleton does not hold, or lacks one it holds, naming the file and the key.
    check: apps/desktop/test/workflow.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/chain-command-stages.test.ts
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **워크플로 파일은 Owlery의 두 뼈대 가운데 하나를 밝히고, 그 `stages`는 그 뼈대가 가진 단계 종류의 내용만 담습니다.** Owl Chain의 뼈대인 `rounds-then-inspection`은 `frame`, `build`, `round`, `fix-pass`, `judgment`를 두고, 이 단계들은 차례로 framer, crafter, proofer, crafter, orchestrator로 돕니다. `inspection-alone`은 `frame`, `build`, `judgment`를 두고, 이 단계들은 차례로 framer, crafter, orchestrator로 돕니다. 이 뼈대는 구현 뒤에 Owl Chain의 경로 *검수만*처럼 전체 검사와 검수를 돌리고, 리뷰 회차, 지적 수정, 수렴 판단은 돌리지 않습니다. 두 뼈대 모두 워크플로의 검수자 모듈이 정한 검수로 끝나고, 단계 종류마다의 도구 허용 범위는 두 뼈대에서 같습니다. Owlery는 다른 뼈대를 밝히거나, 뼈대에 없는 단계를 밝히거나, 뼈대에 있는 단계가 빠진 파일을 그 파일과 키를 밝혀 거절합니다.
    check: apps/desktop/test/workflow.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/chain-command-stages.test.ts
- add
  file: docs/iadd.md
  section: A workflow as data
  to: **A skeleton stays code, a function of the committed records, and no workflow file states an order.** Each rule of [What holds for every workflow](#what-holds-for-every-workflow) is a property of that function, and a case holds each rule under each skeleton Owlery holds. An order written as data, stages, edges and conditions that an engine runs, would leave each person's file to be proved to end in an inspection that read every commit, and a mistake in one file would be a chain that clears what no stage read. The pull request check runs without the app at the version a repository pins and reads two shapes from the `Review` row, review rounds and none, each before the broad gate and the inspection, so the records of a skeleton of any other shape would fail it whatever Owlery ran. A shape a person needs is one more function, with its cases, in a release of Owlery. Issue #349 weighed this again when it added the second skeleton, against #322's first choice.
- add
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  to: **뼈대는 커밋된 기록의 함수인 코드로 남고, 어떤 워크플로 파일도 순서를 적지 않습니다.** [모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것)의 규칙은 저마다 그 함수의 성질이고, 케이스가 Owlery가 가진 뼈대마다 각 규칙을 지킵니다. 순서를 엔진이 돌리는 단계, 간선, 조건의 데이터로 쓰면, 사람의 파일마다 모든 커밋을 읽은 검수로 끝난다는 것을 따로 보여야 하고, 파일 하나의 실수가 아무 단계도 읽지 않은 것을 합격시키는 체인이 됩니다. PR 검사는 앱 없이 저장소가 고정한 버전으로 돌고 `Review` 행에서 두 모양, 리뷰 회차가 있는 것과 없는 것만 읽으며, 둘 다 전체 검사와 검수 앞에 섭니다. 그래서 다른 모양의 뼈대가 남긴 기록은 Owlery가 무엇을 돌렸든 검사를 통과하지 못합니다. 사람에게 필요한 모양은 Owlery의 한 릴리스에서 함수 하나와 그 케이스로 더합니다. 이슈 #349가 두 번째 뼈대를 더할 때 #322의 처음 선택과 견주어 이것을 다시 따졌습니다.
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: whatever a workflow file says, as follows.
  to: whatever a workflow file says and under each skeleton it names, as follows.
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 워크플로 파일이 무엇을 말하든, Owlery의 코드가 명세의 불변식 일곱 가지
  to: 워크플로 파일이 무엇을 말하든, 그 파일이 밝힌 뼈대가 무엇이든, Owlery의 코드가 명세의 불변식 일곱 가지
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts
- change
  file: docs/iadd.md
  section: What no code reads yet
  from: Every inspector module names the repository's `Broad gate` command as its one check, and the skeleton every workflow names is `rounds-then-inspection`.
  to: Every inspector module names the repository's `Broad gate` command as its one check.
- change
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: 모든 검수자 모듈은 저장소의 `Broad gate` 명령 하나를 검사로 밝히고, 모든 워크플로가 밝히는 뼈대는 `rounds-then-inspection`입니다.
  to: 모든 검수자 모듈은 저장소의 `Broad gate` 명령 하나를 검사로 밝힙니다.
- change
  file: docs/iadd.md
  section: What no code reads yet
  from: A check beyond the broad gate, other skeletons, the window's editor of a workflow
  to: A check beyond the broad gate, the window's editor of a workflow
- change
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: 전체 검사 말고 다른 검사, 다른 뼈대, 창에서 워크플로를 고치는 편집기
  to: 전체 검사 말고 다른 검사, 창에서 워크플로를 고치는 편집기
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: It names the whole Owl Chain, the inspection alone, the review alone or direct, by one rule in every repository the daemon runs.
  to: It names one of the routes the work item's skeleton holds ([A work item's route](iadd.md#a-work-items-route)), by one rule in every repository the daemon runs.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 판단이 고르는 것은 Owl Chain 전체, 검수만, 리뷰만, 직접 가운데 하나이고, 데몬이 돌리는 저장소마다 같은 규칙으로 고릅니다.
  to: 판단이 고르는 것은 작업의 뼈대가 둔 경로 가운데 하나이고([작업의 경로](iadd.ko.md#작업의-경로)), 데몬이 돌리는 저장소마다 같은 규칙으로 고릅니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A route left to the orchestrator holds the whole Owl Chain's places until the orchestrator judges it, and the places of the route it judged once it has.
  to: A route left to the orchestrator holds the whole Owl Chain's places until the orchestrator judges it, and the places of the route it judged once it has. A role whose stages the work item's skeleton does not run has its place out of every route ([A workflow as data](iadd.md#a-workflow-as-data)): under `inspection-alone`, which runs no review round, that is the proofer's place, so a routing of the whole Owl Chain's rows, and a work item that carries no route, hold the crafter's and the inspector's places there.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: orchestrator에게 맡긴 경로는 orchestrator가 판단하기 전에는 Owl Chain 전체의 자리를, 판단한 뒤에는 판단한 경로의 자리를 갖습니다.
  to: orchestrator에게 맡긴 경로는 orchestrator가 판단하기 전에는 Owl Chain 전체의 자리를, 판단한 뒤에는 판단한 경로의 자리를 갖습니다. 작업의 뼈대가 단계를 돌리지 않는 역할의 자리는 어느 경로에서나 경로 밖의 자리입니다([데이터로서의 워크플로](iadd.ko.md#데이터로서의-워크플로)). 리뷰 회차를 돌리지 않는 `inspection-alone`에서는 proofer의 자리가 그렇습니다. 그래서 그 뼈대에서 Owl Chain 전체의 행을 가진 라우팅과 경로가 없는 작업에는 crafter와 검수자의 자리가 있습니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the views of the work items made on "Review only", on "Inspection only" and on "Direct, no records",
  to: the views of the work items made on "Review only", on "Inspection only" and on "Direct, no records", the view of a work item whose workflow's skeleton is `inspection-alone` and whose routing names the whole Owl Chain, stopped on that routing,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: "Review only", "Inspection only", "Direct, no records"로 만든 작업의 화면,
  to: "Review only", "Inspection only", "Direct, no records"로 만든 작업의 화면, 워크플로의 뼈대가 `inspection-alone`이고 라우팅이 Owl Chain 전체를 밝혀 그 라우팅에서 멈춘 작업의 화면,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The app opens on a temporary repository with seventeen invented work items:
  to: The app opens on a temporary repository with eighteen invented work items:
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 앱은 지어낸 작업 열일곱 개가 있는 임시 저장소에서 열립니다.
  to: 앱은 지어낸 작업 열여덟 개가 있는 임시 저장소에서 열립니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: and two were handed over together from two invented issues, as one request whose questions wait for the person.
  to: one runs a workflow of the repository's own, named by its routing's `Workflow` row, whose skeleton is `inspection-alone`, holds a routing of the whole Owl Chain's rows and is stored with a chain that stopped on that routing, so its approval line holds the crafter's and the inspector's places and no proofer's, and two were handed over together from two invented issues, as one request whose questions wait for the person.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 둘은 지어낸 이슈 둘에서 한 요청으로 함께 맡겨져 그 질문이 사람의 답을 기다립니다.
  to: 하나는 라우팅의 `Workflow` 행이 밝힌 저장소 자체의 워크플로로 돌고 그 뼈대가 `inspection-alone`이며, Owl Chain 전체의 행을 가진 라우팅을 담고 그 라우팅에서 멈춘 체인으로 저장되어 있어 승인 줄에 crafter와 검수자의 자리만 있고 proofer의 자리는 없고, 둘은 지어낸 이슈 둘에서 한 요청으로 함께 맡겨져 그 질문이 사람의 답을 기다립니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The one skeleton of this version, as a constant with its docstring | `apps/desktop/src/daemon/workflow.ts#SKELETON` | The skeletons' module of *Scope* item 1 names both skeletons (H1). |
| The one list of the stage kinds a workflow file's `stages` hold, with their roles | `apps/desktop/src/daemon/workflow.ts#WORKFLOW_PAIRS` | The same module gives each skeleton's stage kinds and roles (H1), and the form reads them from there (H2). |

Framed 2026-12-04 by framer, before the build.
