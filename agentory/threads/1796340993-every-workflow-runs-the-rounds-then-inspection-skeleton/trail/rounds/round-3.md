# Review round 3: 1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton

```iadd
target: aeee439c, fixes 74a026a4..aeee439c
```

This round reads the merge `aeee439c` of the base `b092afeb`, which is #348's squash. #348 makes the daemon read an inspector module of a repository's own. The range from round 2's target holds the merge and these commits of the work item's records alone: `bc694e18`, `54b93e20`, `fa695179`, `5cc0e518`, `d49c35e5`, `419f9176` and `30dc12e3`. `git log --no-merges -p 74a026a4..aeee439c ^b092afeb -- apps` prints nothing, so the code this round reviews is the merge's resolution: `git show --remerge-diff aeee439c`, 15 files. The round holds the work item's diff and the records a later step acts on against the merged tree. Two frames are the references: this work item's `frame/design.md`, and #348's `frame/design.md` under `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/`. The round also reads `419f9176`, which closed the row at `gaps.md:10`. The base has since moved to #653's squash, which this round does not merge or read.

Carried from rounds 1 and 2 as coordinates, not as verdicts: where "Route…" fills its list (`apps/desktop/src/renderer/work-item-dialogs.ts:174`), and the reasons the files `daemon.ts`, `test/chain-command-stages.test.ts` and `test/role-bundle.test.ts` hold one subject, which this round checked against the merge's lines. Carried as claims and not run again: the inspection's re-runs at `d49c35e5`, and the crafter's `survival.py` account of the carried lines. The crafter's title census was run again at HEAD (*Probes*).

The findings stand in causal order. Finding 1 is a unit of the merge's resolution in the chain command, where #348's reading at `inspect` now stands behind this branch's earlier read, and two docstrings describe a path the code no longer takes. Finding 2 is the frame's `## Rule changes`. #348 merged first and rewrote the sentences four operations of this frame quote, so the settle cannot place those four, and a fifth sentence #348 rewrote still says every workflow names one skeleton.

## Findings

### 1. `inspect` reads the work item's workflow before #348's reader of its module name, so that reader's refusal of nothing is dead, and two docstrings describe it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-command-here.ts:221-245`, `apps/desktop/src/daemon/chain-command-stages.ts:520`, `apps/desktop/src/daemon/chain-command-stages.ts:531-532`, `apps/desktop/src/daemon/chain-command-stages.ts:455-456`, `apps/desktop/src/daemon/chain-command-stages.ts:281`
evidence: read `apps/desktop/src/daemon/chain-command-stages.ts:115-118`, `:252-281`, `:445-456`, `:520-532`, `apps/desktop/src/daemon/chain-command-here.ts:196-245`, `apps/desktop/src/daemon/workflow-choice.ts:105-141`, `apps/desktop/test/chain-command-workflows.test.ts:168-183`; executed `git show --remerge-diff aeee439c -- apps/desktop/src/daemon/chain-command-stages.ts` and `git grep -n "inspectorHere\|inspectedModuleHere" -- apps docs`
```

Why it matters: the unit is `inspect` of the chain command, with the readers of the inspector module it and `gate` call. #348 gave `inspect` its own reader, `inspectedModuleHere`, because #348's `inspect` read the step with `stepOwed(standing)` and no workflow. That reader reads only the module's name (`workflow-choice.ts#inspectorChoiceAt`). Where the choice at the head does not read, it refuses nothing, so that the stage refuses later with the choice's sentence (`chain-command-here.ts:226-229`). The resolution kept both lines (`chain-command-stages.ts:531-532`). The step is now read by `owedHere` first, and `owedHere` reads the whole workflow at the same head (`chain-command-stages.ts:115-118`). Its reader, `workflow-choice.ts#workItemWorkflow`, reads the choice with the same `workflowChoiceAt`, then the file, then the module's name through `inspectorNamed` (`workflow-choice.ts:105-116`). Every `WorkflowRefusal` that `inspectorChoiceAt` can throw at that head is therefore thrown first by `owedHere`, and the `return` at `chain-command-here.ts:236` cannot be reached from `inspect`. The crafter's rewritten case shows this. At `chain-command-workflows.test.ts:168-183`, a choice that does not read now ends `inspect` with the choice's bare sentence, the way `owed` ends. #348 ended it with the stage's stop sentence.

Two docstrings still describe #348's path. `inspect`'s, at `chain-command-stages.ts:520`, says it "first reads the name of the inspector module" and that "a choice that does not read is the stage's stop, with the choice's sentence". `inspectedModuleHere`'s, at `chain-command-here.ts:221-229`, says `inspect` "reads the workflow no further than its module's name". Both are false in the merged tree. The next agent to edit `inspect` would read that a choice at the head that does not read reaches `stage-records.ts#recordVerdict`, and it would keep a guard nothing reaches. `recordVerdict` still refuses a choice of the inspected commit that does not read, where the head's choice reads, and the fix keeps that sentence of the docstring. The same resolution also reads the workflow twice at one head in `gate` (`:455-456`) and at the inspection of `owed` (`:281`): `owedHere` reads it, then `inspectorHere` reads it again to take the module's name. The crafter's `survival.py` account names the first read and keeps the second.

The fix replaces a mechanism, so here is what the replaced lines handle and how the fix keeps each:

| Input | The replaced lines | The fix |
|---|---|---|
| No bundle beside the command | `inspectorHere` refuses through `workflowHere` | `owedHere` refuses through `workflowHere`, in the same call and before the step, as it does now |
| A choice, a workflow file or a module that does not read | `inspectorHere` refuses with its sentence; `inspectedModuleHere` returns, which no call reaches | `owedHere` refuses with its sentence, as it does now (`chain-command-workflows.test.ts:168`) |
| The branch changed the module | each refuses with `moduleChangedSays` | `inspectorUnchangedHere` refuses with `moduleChangedSays`, held by the case at `chain-command-workflows.test.ts:134` at `gate`, `owed` and `inspect` |
| git cannot read a commit | thrown | thrown by `owedHere` or by `moduleChanged`, as now |

In `apps/desktop/src/daemon/chain-command-here.ts`, `inspectorHere`, `inspectedModuleHere` and `moduleUnchanged` at lines 207-245 become one function, and line 7 of the file's comment names it as `(`inspectorUnchangedHere`)`. The import of `inspectorChoiceAt` at line 25 is then unused there and goes.

```ts
/**
 * Throws a `Refusal` with `inspector-repository.ts#moduleChangedSays` where
 * the branch changed the inspector module `workflow` names since the commit
 * the head last shared with the base the chain reads
 * (`inspector-repository.ts#moduleChanged`), at a step that runs under that
 * module, the broad gate's or the inspection's. `workflow` is the work item's
 * workflow at the head, which the step was read under
 * (`chain-command-stages.ts#owedHere`).
 */
export async function inspectorUnchangedHere(at: Here, base: ChainBase, workflow: Pick<Workflow, "inspector">): Promise<void> {
  const changed = await moduleChanged(at.worktree, workflow.inspector, at.head, base.reads);
  if (changed.length > 0) throw new Refusal(moduleChangedSays(workflow.inspector, changed));
}
```

In `apps/desktop/src/daemon/chain-command-stages.ts`, the import at line 47 takes `inspectorUnchangedHere` in place of `inspectedModuleHere` and `inspectorHere`, and the three callers pass the workflow `owedHere` read:

```ts
  // line 281, in stepHere
  if (step.is === "inspection") await inspectorUnchangedHere(at, base, workflow);

  // lines 455-456, in gate
  const owedNow = await owedHere(context, at, standing);
  const step = owes(owedNow.step, "gate", "gate");
  await inspectorUnchangedHere(at, base, owedNow.workflow);

  // lines 531-532, in inspect
  const owedNow = await owedHere(context, at, standing);
  const step = owes(owedNow.step, "inspection", "inspect");
  await inspectorUnchangedHere(at, base, owedNow.workflow);
```

The docstring of `inspect` at line 520:

```ts
/** Commits an inspector's answer as the verdict (`stage-records.ts#recordVerdict`), and once it is committed tells the daemon that the worktree's stage ended. It first reads the work item's workflow at the head, which refuses a choice, a workflow file or a module that does not read with its sentence, and refuses where the branch changed the inspector module that workflow names (`chain-command-here.ts#inspectorUnchangedHere`); a choice of the inspected commit that does not read is the stage's stop, with the choice's sentence. A refused call commits and tells nothing. */
```

The search `git grep -n "inspectorHere\|inspectedModuleHere" -- apps docs` printed the two definitions, the file comment at `chain-command-here.ts:7`, the import at `chain-command-stages.ts:47`, the three calls, and the docstrings at `chain-command-stages.ts:234`, `:448` and `:520` and at `daemon-chain-stage.ts:299`. The fix renames `inspectorHere` to `inspectorUnchangedHere` in each docstring that cites it. The search is a sample by wording: a sentence that describes the reading at `inspect` in other words escapes it.

```iadd
verdict: fixed d2a3cb18
answer: `inspectorHere(at, base, workflow)` takes the workflow `owedHere` read and refuses with `moduleChangedSays`; `inspectedModuleHere`, `moduleUnchanged` and the import of `inspectorChoiceAt` in `chain-command-here.ts` are gone, and `gate`, `owed`'s inspection and `inspect` read the workflow once. The fix keeps the name `inspectorHere` and not the paste-ready `inspectorUnchangedHere`: the frame holds neither name and the tree held `inspectorHere`, so changing its signature is a change to a part the tree holds, and a new name would be a unit that waits for the fold (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*). The docstring of `inspect` now says it reads the workflow at the head first and that a choice of the inspected commit that does not read is the stage's stop (`stage-records.ts#recordVerdict`); the docstring of the function says that a choice, a file or a module that does not read was refused by `owedHere`. The other docstrings that cite `inspectorHere` (`chain-command-stages.ts:234`, `:448`, `daemon-chain-stage.ts:299`, the file comment) stay true and need no edit. What the replaced lines handled, each read from `inspectorHere`, `inspectedModuleHere` and `moduleUnchanged` and from what `workflowHere` and `inspectorChoiceAt` throw: (1) no bundle beside the command, kept, held by the new case `refuses gate, owed at the inspection and inspect with the workflow's own sentence ... beside no role bundle` in `chain-command-workflows.test.ts`; (2) a choice, a workflow file or a module that does not read, kept as `owedHere`'s refusal, held at `owed` by the case at `chain-command-workflows.test.ts:76` and at `gate`, `owed` at the inspection and `inspect` by the same new case, which names a workflow with no file and was green before the change; (3) the branch changed the module, kept, held at `gate`, `owed` and `inspect` by the case `refuses gate, owed at the inspection and inspect, naming each path` (`chain-command-workflows.test.ts:134`), and a commit that holds `agentory/inspectors/owl-chain.json` refuses every stage in the same case; (4) git cannot read a commit, kept, thrown by `owedHere` or `moduleChanged` as before, with no case of its own at these three callers, which the block says as not held here; (5) `inspectedModuleHere` returning where the choice at the head does not read, dropped: it is the defect, `owedHere` refuses first. Red before the change: the new case was green before the change and red with the refusals of `workflowHere` taken out (the no-bundle throw and the `WorkflowRefusal` conversion), 5 of 8 cases of the file failed, the new one at its first `expect`, which reads the bare sentence where the refusal's was expected. The helper `commandOn` of `test/chain-command-run.ts` gained a trailing `bundleDir` parameter of `run`, which a call that passes `null` runs beside no bundle. Mutants: `agentic mutate` over `chain-command-here.ts` (`changed.length > 0` to `< 0`; the module name `workflow.inspector` replaced by `"owl-chain"` in `moduleChanged` and in `moduleChangedSays`): 3 mutants, 3 red, 0 survived; over `chain-command-stages.ts` (each of the three calls of `inspectorHere` removed): 3 mutants, 3 red, 0 survived, both under `chain-command-workflows.test.ts`. Run: `node apps/desktop/scripts/tests-reading.mjs` over the four changed paths names 23 files, all run under `node scripts/test-in-electron.mjs` through the launcher: 23 passed, 305 cases passed; `pnpm run typecheck` exit 0. The search of the evidence line, `git grep -n "inspectorHere\|inspectedModuleHere" -- apps docs`, after the last fix commit prints `inspectorHere` at its definition, the file comment, the import, the three calls and the docstrings at `chain-command-stages.ts:234`, `:448`, `:521` and `daemon-chain-stage.ts:299`, each true of HEAD, and prints no `inspectedModuleHere`; `git grep -n "inspectedModuleHere\|moduleUnchanged" -- apps docs agentory` prints it in #348's `trail/phases/phase-1.md`, `phase-2.md` and `trail/rounds/round-1.md`, which state their commits, and in this record's finding. The `Verified by` cell of the suite is the launcher's command; the broad gate and its suite are the orchestrator's and `unverified` here.
```

### 2. Four operations of `## Rule changes` quote #347's sentences that #348's operations rewrote, so the settle places none of them, and #348's sentence that a repository's workflow names `rounds-then-inspection` stays

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/design.md:174-193`, `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/design.md:136-145`, `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/plan.md:69`, `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/plan.md:74`
evidence: executed `python3 test_tmp_settle_order.py`, the probe of *Probes*, which placed every design's `## Rule changes` at HEAD through the plugin's `skills/settle/scripts/rule_changes.py#apply_op`, in the release branch's merge order with this design last, and printed the four refusals quoted below; executed a search of the documents the probe drafted for `rounds-then-inspection`, `other skeletons` and `다른 뼈대`; read `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md:113-117`, `:173-182`, `agentory/threads/1796339493-a-person-cannot-run-a-workflow-of-their-own/frame/design.md:134`
```

Why it matters: the settle reads each released design's operations in merge order, and #348 merged into the release branch before this work item. #348's operations on *What no code reads yet* replace the paragraph #347 writes there (`#348 frame/design.md:173-182`). The `from` texts of this design's four operations on that section quote #347's `to`, as `frame/plan.md:69` says they do. So the settle finds none of the four. The probe printed:

```text
1796340993 line 174: NOT PLACED change docs/iadd.md [What no code reads yet]: the `from` text is not in section `What no code reads yet` of docs/iadd.md
1796340993 line 179: NOT PLACED change docs/iadd.ko.md [아직 어떤 코드도 읽지 않는 것]: the `from` text is not in section `아직 어떤 코드도 읽지 않는 것` of docs/iadd.ko.md
1796340993 line 184: NOT PLACED change docs/iadd.md [What no code reads yet]: the `from` text is not in section `What no code reads yet` of docs/iadd.md
1796340993 line 189: NOT PLACED change docs/iadd.ko.md [아직 어떤 코드도 읽지 않는 것]: the `from` text is not in section `아직 어떤 코드도 읽지 않는 것` of docs/iadd.ko.md
```

#348's `to` keeps the two facts these operations take out. It says "the skeleton every workflow names is `rounds-then-inspection`", and it lists "other skeletons" among what the milestone still holds. With the four operations unplaced, `docs/iadd.md` and its Korean twin would tell a reader that no second skeleton exists. They would say so in the same documents where this design's `add` operations describe `inspection-alone`.

The search of the drafted documents found a fifth statement of the same fact. #347's `to` in *A workflow as data* says of a repository's own workflow file that "It names the skeleton `rounds-then-inspection`" (`#347 frame/design.md:134`). #348 rewrote that sentence and kept the claim (`#348 frame/design.md:116-117`), and this design changes neither. After the settle, that section would hold both that sentence and this design's `add` "A workflow file names one of Owlery's two skeletons". The class is each sentence of an earlier design's `to` that says a workflow names `rounds-then-inspection` alone. The search listed it by wording, so it is a sample; a sentence that says so in other words escapes it. The search printed three such sentences, in both languages: the two of *What no code reads yet* and the one of *A workflow as data*. The other hits are this design's own `to` texts, which name both skeletons, and `docs/roadmap.md`'s milestone line "Other skeletons than the Owl Chain's `rounds-then-inspection` (#349)", which names this work.

`frame/plan.md` *Overlap with the release* also states the old order. The row of #347 at line 69 says the `from` of this design's operations on *What no code reads yet* quotes #347's `to`. The row of #348 at line 74 gives `#349` as the item that merges first, and gives its grounds on that order. A fold of the frame owes those two rows too.

The operations at `frame/design.md:174-193`, with `from` texts that quote #348's `to`:

```markdown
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
```

Two operations added beside this design's `add` operations on *A workflow as data*, at `frame/design.md:136-145`:

```markdown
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
```

In `frame/plan.md` *Overlap with the release*, the grounds of the row of #347 at line 69 say instead that the `from` of the operations on *What no code reads yet* quotes #348's `to`, which merged after #347's. The row of #348 at line 74 gives `#348` in *Merges first*, with the grounds that #348 merged first and this work took it by the merge `aeee439c`. The fold is the orchestrator's (`skills/implement/fold-and-reframe.md`), and the probe of *Probes*, run again after it, prints no line for this design.

```iadd
verdict: fixed 6be8e473
answer: The framer's fold of the frame. In `frame/design.md` `## Rule changes`, the four operations on *What no code reads yet* take this round's `from` texts, which quote #348's `to`, and the two operations on *A workflow as data* stand before this design's `add` operations there. The Grounding rows of both sections name #348's sentences. A new Grounding fact records the probe run again: the round's `test_tmp_settle_order.py`, extended with #653's design read from `origin/release/v0.4.0`, placed every design's operations over HEAD's policy root in the release branch's first-parent order (#804, #347, #418-#420, #699/#487, #756, #545, #348, #653) with this design last, and printed no refusal; this design placed 30 of 30. The class beyond the round's sample: each sentence of the drafted documents that holds `skeleton` or `뼈대` was listed with `grep -o` and read, and none else says every workflow names `rounds-then-inspection`. In `frame/plan.md` *Overlap with the release*, the rows of #347 and #348 are rewritten as the round asks. The same class held the rows of #418-#420, whose grounds said it merges before #347, of #699/#487, which said the same, and of #756, whose *Merges first* was still open: each now names its squash and the merge of the base that took it, and #545's row names its own. The #348 row no longer says #348 extends invariant 5 to a module's checks, which are #768's.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: both links at `gaps.md:27` and `:29` name `952530297888a026f748b85b149e6ba2ef423670`. `git rev-parse` gives the same object for each shot there and at HEAD: dark `43834cf5`, light `546582fe`. The merge changes no file under the work item's directory (`git diff --stat 30dc12e3 aeee439c -- agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/` printed nothing). Executed.

```iadd
confirms: round-2#2
```
What holds: `trail/rounds/round-1.md:75` reads `verdict: fixed f050668b`, and this round's chain check printed no refusal of the line. Executed.

What matched, the merge's resolution in `workflow.ts`: #348's `moduleForm`, `owlChainModule`, `ModuleReads` and `BUNDLE_MODULES` replace this branch's `moduleOf`, and each takes the skeleton. `workflowForm` reads the skeleton from `SKELETONS`, refuses a stage the skeleton does not hold or lacks, and reads the module through `modules(at, top.inspector, skeleton)` (`apps/desktop/src/daemon/workflow.ts:302-313`). It returns the module's `inspector` in place of this branch's constant `owl-chain`, as #348's H3 and H7 ask, and keeps this branch's `Partial<Record<PairKey, Stage>>`. The refusals that #348 moved from the workflow file into `BUNDLE_MODULES` take #348's sentence, which `test/workflow.test.ts` pins. `git grep` of `moduleForm(`, `repositoryModuleOf(`, `BUNDLE_MODULES` and `repositoryModules(` under `apps/desktop/src` prints no caller that leaves the skeleton out. Executed for the search, read for the rest.

What matched, the daemon's chain: `daemon-chain-run.ts` reads the step with `stepUnder(await this.skeletonAt(...), standing)` at line 309. It calls #348's `inspectorUnchanged` before the gate's command at line 351 and before the inspection's session at line 797. `daemon.ts:571-572` wires both. #348's H5 ends hold in the daemon's chain, and this work's H3 refusal still comes before any step. Read.

What matched, the cases: the crafter's account is that each moved case of `chain-command-stages.test.ts` takes this branch's sentences in `chain-command-workflows.test.ts`. `git diff 7b71be2b 30dc12e3 -- apps/desktop/test/chain-command-stages.test.ts` shows two changes this branch made to the cases #348 moved: the refusal at `skeleton`, which now names both skeletons, and the choice's bare sentence at `inspect`. The remerge diff applies both in `chain-command-workflows.test.ts:49` and `:179-181`. This branch's two cases of `inspection-alone` stay in `chain-command-stages.test.ts`. The crafter's title census, run again at HEAD, printed `missing 0`: of the test titles that either side added, none is missing from the merged tree. Executed.

What matched, the crafter's open point: no case holds that a module's `stage.role` refusal under a workflow of `inspection-alone` names `inspection-alone`. The cases at `test/workflow.test.ts:143` and `test/inspector-repository.test.ts:95` pin the sentence under `rounds-then-inspection`. A mutant that passed `OWL_CHAIN_SKELETON` in place of `skeleton` at `apps/desktop/src/daemon/workflow.ts:267` would survive both. The code threads the workflow's skeleton to that refusal through every caller listed above, so the release ships the right words. The words of a refusal beyond the file and the key are the build's (`frame/plan.md` *Alternatives considered*, the row on the words of the refusals of the form; H2), so the case would hold no fact the frame states. By `skills/code-review/SKILL.md` *The record*, this is the gap named here and no finding. Read.

What matched, `419f9176` and the run it cites: the closed row at `gaps.md:10` names a run at `d49c35e5`. The run's outputs under the crafter's `real-daemon/` folder agree with the row. `choose-route.txt` holds `"stands":null`, the two options `Inspection only` and `Direct, no records`, the two end options, and exit 0. `choose-route-refused.txt` holds the refusal of `"Whole Owl Chain"` and exit 1. The repository's `agentory/config.json` names `Workflow` `alone`, and `agentory/workflows/alone.json` names `inspection-alone`. The merge touched part of what that run read. `chain-command-setup.ts#skeletonHere` takes the skeleton through `chain-command-here.ts#workflowHere`, `workflow-choice.ts#workItemWorkflow`, `workflow-repository.ts#repositoryWorkflowOf` and `workflow.ts#workflowForm`, and the merge changed all four files. It changed how the module is read: `workflowForm` now reads it through `modules`, and for the run's file, which names `owl-chain`, that is `BUNDLE_MODULES`. The skeleton still comes from the file's `skeleton` key. The merge changed neither the questions and the refusal (`chain/routing.ts#routeQuestions`, `chain-command-setup.ts#choiceOf`) nor the daemon's answer on the turn socket. The case at `test/chain-command-setup.test.ts:233` holds the same question under a repository's workflow of `inspection-alone`, and it passed in this round's run at HEAD. So the merge changed nothing the run printed, and the row's account, dated to its commit, stands. Executed for the case, read for the rest.

What matched, the screenshot run: the one path the merge changed under the `screenshots` entry of `Check inputs` is `apps/desktop/src/shared/protocol-ledger.ts`. Its diff is the docstring of `LedgerEntry.given`, so nothing the window draws changes, and the shots of `inspection-alone` are not owed again. Read.

What matched, the label of the suite: the crafter's account labels its run as the files `tests-reading.mjs` names, exit 0, and claims no broad gate. Read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` runs a work item's chain. This work's eleven lines read the step through `chain/skeletons.ts#stepUnder` and hand the skeleton to the frame's, the route's and the directory's records, which are calls into the skeletons' module. So at 806 lines, 795 at the merge base, the file still holds one subject. The merge's 11 lines over the guide come from #348's `inspectorUnchanged` added beside this work's lines.

One subject: `apps/desktop/src/daemon/daemon.ts` composes the daemon from its subjects, and this work's lines in it wire `skeletonAt` and the skeleton's reader, so at 865 lines it still holds one subject.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stage subcommands, and this work's two cases run those subcommands under `inspection-alone`, so at 852 lines, 792 at the merge base, it still holds one subject.

One subject: `apps/desktop/test/role-bundle.test.ts` pins the role bundle's texts, and this work's lines pin the two bundle documents it rewrote, so at 867 lines it still holds one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole, the repository-wide lint and the typecheck after the merge | the broad gate, `node scripts/gate.mjs`, whose last run at `5cc0e518` precedes the merge's code | The orchestrator, after the rounds settle |
| The daemon's chain on a real `claude` login under a workflow of `inspection-alone`, and the orchestrator's judgment of a route left to it there | `frame/questions.md` Q1, `gaps.md` *Not verified* | The owner, as the release's batch of 2026-12-04 keeps every run on a real login |
| The inspection, which stands behind HEAD and withheld | `inspection.md` | The inspector, at the head the orchestrator spawns it on |
| The mutation runs and the `seen red` claims of the phases and the fix pass, and the crafter's `survival.py` account of the merge, carried as claims | `trail/phases/`, `trail/rounds/round-1.md`, the crafter's `merge-348/` folder | The inspector, where it weighs a case's power |
| The case of scenario F in `test/chain-gate.test.ts:291` failed in one run of two: in the run of the 107 files it read `peakMemory` as `null` for the first gate's run, and alone it passed. Neither side of the merge changes `gate.ts`, `daemon-gate.ts` or that file, so this round reads it as a timing of the memory sample under the machine's load, not as the merge's defect | `apps/desktop/test/chain-gate.test.ts:291` | The orchestrator, through the broad gate and `skills/verify/one-run-of-two.md` |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs <the 15 paths git show --remerge-diff --name-only aeee439c prints>`, from the repository's top | 107 test files |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <those 107 files>`, in `apps/desktop`, at `aeee439c` | exit 1: 102 files passed, 4 skipped, 1 failed; 1865 cases passed, 12 skipped, 1 failed, the case of scenario F at `test/chain-gate.test.ts:291`, `peakMemory` received as `null` |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs test/chain-gate.test.ts`, in `apps/desktop`, at `aeee439c` | exit 0: 21 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | names `daemon-chain-run.ts` at 806 lines (795 at the merge base), `daemon.ts` at 865 (862), `test/chain-command-stages.test.ts` at 852 (792) and `test/role-bundle.test.ts` at 867 (866); exit 0 |
| `python3 test_tmp_settle_order.py <plugin root> <the branch worktree>`, under this round's scratch directory: each design's `## Rule changes` at HEAD placed through `rule_changes.py#parse` and `#apply_op` over the policy root, in the release branch's first-parent order of the squash commits that add each design (the squashes of pull requests #820, #818, #822, #824, #826, #803 and #829, the last #348's), this design last | four lines, this design's operations at `frame/design.md:174`, `:179`, `:184` and `:189`, each `the from text is not in section`; no line for any other design |
| `python3 titles.py <the branch worktree> 30dc12e3 b092afeb`, the crafter's census of test titles, at HEAD | `titles: base 4245, ours 4298, theirs 4273, merged 4326; missing 0`, exit 0 |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`, the plugin's, with this record written | exit 0; the two findings of this record open, the inspection behind HEAD and withheld; no notice on a `frame/design.md` and no `File length` line |
