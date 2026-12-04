# Review round 1: 1796340992-the-daemon-reads-only-the-owl-chains-inspector-module

```iadd
target: 4885b564 against origin/release/v0.4.0
```

The round read the branch against `origin/release/v0.4.0` at `e41fc2aa`, the merge base: the build's commits `cf5f39f1`, `d7dc73e8`, `7ec9dd43` and `51d18c84`, and the resolutions of the two merges of the base, `f9a1a480` and `4885b564`, each through `git show --remerge-diff`. This is the work item's first round, so no fact is carried from an earlier one: every coordinate below was opened at `4885b564`.

## Findings

### 1. The merge `4885b564` drops #699's case of a pane's stage handed on the nearest end of the person's range

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/chain-command-stages.test.ts:99-101`
evidence: executed `git show --remerge-diff 4885b564 -- apps/desktop/test/chain-command-stages.test.ts`, `git grep -n "hands a stage on the nearest end" origin/release/v0.4.0 -- apps/desktop/test` (one line, `apps/desktop/test/chain-command-stages.test.ts:201`), `git grep -n "hands a stage on the nearest end" HEAD -- apps/desktop/test` (no line), `git diff e41fc2aa^1 e41fc2aa -- apps/desktop/test/chain-command-stages.test.ts`; read `agentory/threads/1796339495-a-stages-model-stops-the-work-item-at-a-question/frame/design.md:118`, `agentory/threads/1796339495-a-stages-model-stops-the-work-item-at-a-question/frame/design.md:123`
```

Why it matters: the claim was that the resolution "removed again from `test/chain-command-stages.test.ts` the three cases #348 had moved to `test/chain-command-workflows.test.ts`", and that #699 had not changed them. The remerge diff shows something else. The base's side of the conflict held six cases. Five are #347's cases that phase 1 moved: the Owl Chain's workflow from the bundle, the workflow the key `Workflow` names, the prompt that names the workflow's changed files, the verdict refused under a routing that names no workflow, and the model in force. They stand unchanged at the new path (finding-free, under *Confirmations*). The sixth is the case `e41fc2aa` (#699, merged as PR #824) added: "hands a stage on the nearest end of the person's range from `stage-ranges.json` of the run folder where its model in force stands outside it, with the rung `range` ... (scenario 2 of #699)". The resolution kept the branch's empty side, so the sixth case went with the five. At `4885b564` no file under `apps/desktop/test` holds it.

That case is the only one that hands a stage through the chain command's `owed` on a range and reads the rung `range` it prints. The other `range` cases are of the pure function (`test/stage-models.test.ts:129`), of the daemon's launch (`test/daemon-role-sessions.test.ts:149`) and of the prompts and `models` (`test/chain-command-setup.test.ts:126`, `test/chain-command-stages.test.ts:576-586`). #699's rule "A stage with a range runs inside it" names `apps/desktop/test/chain-command-stages.test.ts` on its `check:` line (its `frame/design.md:118` and `:123`), and the case this merge dropped is the one in that file that holds "The launch then names the rung `range`" for a pane. Once #348 merges, the release branch loses a case another work item's review chain cleared, and nothing refuses it: the file still stands, so `agentic rules --check` passes.

Restore the case where #699 put it, in `apps/desktop/test/chain-command-stages.test.ts` after the case that ends at line 99 and before "names in a stage's prompt the worktree it is run in". Every name it uses is still imported there: `STAGE_MODELS_FILE` (line 25), `STAGE_RANGES_FILE` (line 26), `proofs` and `givenRound` (line 28). The file then holds about 705 lines, under the guide of 800.

```ts
  it("hands a stage on the nearest end of the person's range from `stage-ranges.json` of the run folder where its model in force stands outside it, with the rung `range`, and on the person's default again once the file holds no range (scenario 2 of #699)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "haiku" }));
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), JSON.stringify({ round: { highest: "sonnet" }, "fix-pass": { lowest: "sonnet", highest: "opus" } }));
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    expect(first).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer", model: "sonnet", from: "range" });
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "sonnet", from: "range" });
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), "[]");
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "haiku", from: "person" });
  });

```

The fix pass runs the file narrowly after the edit. The case is #699's as it passed at `e41fc2aa`, so it owes no `seen red` of its own.

```iadd
verdict: fixed 9e7cc7c0
answer: Restored #699's case in `apps/desktop/test/chain-command-stages.test.ts` after the case ending at line 99, with the text of the round's paste-ready fix, which matches `git show e41fc2aa:apps/desktop/test/chain-command-stages.test.ts`. Read against that source before applying; every name it uses was imported already. It owes no `seen red`, being #699's case as cleared at `e41fc2aa`. Executed `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs test/chain-command-stages.test.ts test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop`: 3 files and 54 cases passed, the restored case among them, and the file-size case holds the file under its guide. `node scripts/tests-reading.mjs` over the two changed paths named those three files.
```

### 2. The `check:` lines of #348's rules name a test file that holds none of #348's cases

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md:99`, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md:127`, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md:132`, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md:187`, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md:192`
evidence: executed `git grep -n "check:.*chain-command-stages" -- agentory/threads`, `grep -n "inspectors/\|TEMPLATE_SAYS\|#348\|inspector: m" apps/desktop/test/chain-command-stages.test.ts` (no line); read `apps/desktop/test/chain-command-workflows.test.ts:106`, `apps/desktop/test/chain-command-workflows.test.ts:134`, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/trail/phases/phase-1.md:23`
```

Why it matters: H8 says the cases that hold the rules of `## Rule changes` stand in the test files their `check:` lines name. The `add` of `docs/iadd.md` and `docs/iadd.ko.md` *A workflow as data* (lines 127 and 132) and the `add` of `docs/architecture.md` and `docs/architecture.ko.md` *What each session loads* (lines 187 and 192) each name `apps/desktop/test/chain-command-stages.test.ts`. Phase 1's cut, a `left to the build` row, moved both of #348's chain command cases into `apps/desktop/test/chain-command-workflows.test.ts` (lines 106 and 134), and `trail/phases/phase-1.md:23` records the move. At `4885b564`, `chain-command-stages.test.ts` holds no case that names a module, `TEMPLATE_SAYS` or #348. The settle writes each `check:` line into the policy documents as it stands. A later change of either rule then runs `chain-command-stages.test.ts` as the rule's check, and runs neither case that holds the pane's rules file under a module (the module's documents, the line before the template, the template) nor its refusals. `agentic rules --check` cannot see the gap, since the file stands.

The paste-ready fix, for the frame's folder (the framer's or the orchestrator's fold, as `skills/implement/SKILL.md` *3. The SDD file set* gives who writes `frame/design.md`):

```text
line 99, H8, the "Handover" cell's second sentence:
  New with this work, beside the module of *Scope* item 1: `apps/desktop/test/inspector-repository.test.ts`, and, from phase 1's cut of `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-command-workflows.test.ts`.

lines 127 and 132:
    check: apps/desktop/test/workflow.test.ts apps/desktop/test/inspector-repository.test.ts apps/desktop/test/chain-command-workflows.test.ts

lines 187 and 192:
    check: apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-workflows.test.ts
```

The search above is a sample by one file's name. It also printed #347's `check:` lines at `agentory/threads/1796339493-a-person-cannot-run-a-workflow-of-their-own/frame/design.md:135`, `:140`, `:175` and `:180`, which name `chain-command-stages.test.ts` for rules whose five cases phase 1 moved out of it. Those lines still pin part of their rules: `chain-command-stages.test.ts:543` holds #347's case of the route's judgment under a repository's workflow named by the key `Workflow`. Whether this branch edits another work item's frame is a row of `## Not judged`, and this finding does not owe it.

```iadd
verdict: fixed be0bc810
answer: The orchestrator folded the frame, which the crafter does not write: H8's *Handover* cell names `apps/desktop/test/chain-command-workflows.test.ts` beside `inspector-repository.test.ts`, and the four `check:` lines at 127, 132, 187 and 192 name it in place of `apps/desktop/test/chain-command-stages.test.ts`, as the round's paste-ready text gives them. `agentic rules --check` printed "all 306 check lines in 15 rule files hold". #347's own check lines stand in that work item's frame, which merged at `9abd7d05`; the settle reads them.
```

### 3. The ledger entry's `given` comment says the documents are paths in the role bundle

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-ledger.ts:57`
evidence: executed `git grep -n -F "paths in the role bundle" -- apps docs` (one line, `apps/desktop/src/shared/protocol-ledger.ts:57`); read `apps/desktop/src/daemon/daemon-role-sessions.ts:140`, `apps/desktop/src/daemon/daemon-role-sessions.ts:520`, `apps/desktop/src/renderer/view/inspection.ts:107`, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/gaps.md`
```

Why it matters: `LedgerEntry.given` is the field the inspection sheet's "Given ..." line prints (`renderer/view/inspection.ts:107`). Its comment says the documents are named "by their paths in the role bundle". Since #347 a document of a repository's own workflow is named by its path from the repository's top. With this work, `daemon-role-sessions.ts:520` also writes a module's documents that way, and adds the record template last. Phase 2 corrected the same sentence of `daemon-role-sessions.ts#HeadlessSession.given` (line 140) and left this one, `gaps.md` `## Not done` says, because `apps/desktop/src/shared/` is a path the `screenshots` entry of `Check inputs` selects. The sheet prints the paths as given, so nothing a person sees is wrong today. The comment is the type's contract, though: an agent that writes the next reader of `given.documents` and opens them in the bundle, as the comment says, fails on every document and template of a repository's own. This change is what made the comment false of the template, so rule 19 has it rewrite the sentence in place.

Whether the edit is worth the screenshot run the repository's `CLAUDE.md` attaches to that path is the orchestrator's to weigh. Where it is not, the fix pass closes this finding `deferred` to an Owlery issue, and the issue names the sentence below.

```ts
  /** The agent's definition and the documents the stage's launch carried after the ones every role is given, as the workflow the daemon loaded gave the stage: a document of the role bundle by its path in the bundle, a document of a repository's own workflow or inspector module by its path from the repository's top, and, last, the record template where the stage carries one (`daemon/workflow.ts#Stage.template`). Null for a broad gate, for a session begun where no workflow was loaded, and in a line written before entries named it. */
  given?: { agent: string; documents: string[] } | null;
```

```iadd
verdict: fixed 9e7cc7c0
answer: Rewrote the comment of `apps/desktop/src/shared/protocol-ledger.ts#LedgerEntry.given` in place: a document of the role bundle by its path in the bundle, a document of a repository's own workflow folder by its path from the repository's top, and the record template last. The round's paste-ready text also names "inspector module" documents; the frame's name for that folder is the repository's own workflow folder, so the comment says that. `git grep -n -F "paths in the role bundle" -- apps docs` now prints none. The path is one the `screenshots` entry of `Check inputs` selects, so the screenshot run was taken once: `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots sh heavy.sh pnpm run screenshots` in `apps/desktop` exited 0 (1 file passed). This work item commits no shot, so no view was compared. The row of `gaps.md` `## Not done` that left this comment is now false and reads "Nothing." in its place. `pnpm run typecheck` exited 0.
```

## Confirmations

What matched: the merge `f9a1a480` resolves `chain-command-stages.ts#stepHere` as claimed. The inspection reads its workflow through `inspectorHere` (`apps/desktop/src/daemon/chain-command-stages.ts:265`), and each step's `stage` carries `given.model`, #418's form. Read through `git show --remerge-diff f9a1a480`.

What matched: the merge `4885b564` changes `apps/desktop/test/chain-workflow.test.ts:443` to #699's wording of a stage with no range ("; it has no range, so the batch asks your choice"), the wording #699's own cases use (`apps/desktop/test/chain-workflow.test.ts:233`). Read through `git show --remerge-diff 4885b564`.

What matched: phase 1's claim that the five #347 cases moved to `apps/desktop/test/chain-command-workflows.test.ts` unchanged. A `diff` of the base's `chain-command-stages.test.ts` against the head's `chain-command-workflows.test.ts` from the first moved case on prints only #348's two added cases and the case finding 1 names. Executed.

What matched: H1 to H5 and H7, word for word against the code. H1 and H3: `inspector-repository.ts#inspectorFileOf`, `#inspectorNamed` and `#repositoryModules`, with `WORKFLOW_NAME` and `owl-chain` read through `workflow.ts#BUNDLE_MODULES`. H2: `workflow.ts#moduleForm` and `#stageAt` hold the keys, the one broad gate check, the role, an agent whose `name:` line is `inspector`, and `folderReads` the `./` paths and `isModelChoice` the four aliases. H4: `workflow-choice.ts#workItemWorkflow` reads the module through `moduleHeldAt` at the same `head`. H5: `chain-command-here.ts#inspectorHere` and `#inspectedModuleHere`, and `daemon-chain-stage.ts#ChainStageSubject.inspectorUnchanged`, called at `daemon-chain-run.ts:344` before `runGate` and at `:786` before the inspection's prompt. H7: `stage-records.ts#recordVerdict` passes `inspectorChoiceAt`'s names to `inspection-records.ts#inspectionText`, whose read-back holds `parties.inspector`. Read.

What matched: H6. `adapters/claude-roles.ts#rulesText` writes the template after the documents and after `TEMPLATE_SAYS`, and `moduleForm` gives the Owl Chain's module no template (`carries` false), so the Owl Chain's rules file is as before. Read, and held by `test/claude-roles.test.ts`, `test/claude-role-launch.test.ts:280` and `test/chain-command-workflows.test.ts:106`.

What matched: acceptance row 8's base. `moduleChanged` reads `pathsSinceFork(base, head)`, so a path a merge of the base alone brought is none, as `test/inspector-repository.test.ts` holds against a real merge and `test/chain-workflow.test.ts` holds in the daemon's chain. The branch that switches its workflow to another module the base holds unchanged runs under it, since `moduleChanged` reads the module's paths alone. Read.

What matched: the swallowed refusal of `chain-command-here.ts#inspectedModuleHere`. Where the choice does not read at the head it skips the module's stop, and `recordVerdict` then refuses with the choice's sentence. A module the branch changed cannot reach the verdict through that skip: `chain/standing.ts:308` makes the inspected commit the newest commit outside the closing records, so a commit that changes the routing's `Workflow` row or `agentory/config.json` is itself the inspected commit, and the choice refuses there too. Read.

What matched: *Scope* item 1's placement. The module's reading, its folder, its name and the row 8 judgment stand in `apps/desktop/src/daemon/inspector-repository.ts`. What `workflow-repository.ts` and `workflow.ts` gained is the form's shared rules made general (`folderReads`, `heldJson`, `heldWithFolder`, `moduleForm`), which item 1 keeps with the form. The daemon's and the chain command's stops call into the subject's module, which is wiring. Read.

What matched: the phase 2 crafter's choice to add no case of the daemon's chain for acceptance rows 4 to 6. The plan's *Phases* gives phase 2 rows 1, 3, 7, 8 and 9 for the daemon's chain, while *Scope* item 4 and row 6's *Verifiable how* cell name the daemon's chain too, so the frame reads both ways. The daemon's chain meets each refusal of rows 4 to 6 as one `WorkflowRefusal` from `workItemWorkflow`, which `launchReads` and `inspectorUnchanged` turn into the step's stop with the refusal's sentence. The loader's cases hold each refusal (`test/inspector-repository.test.ts`, `test/workflow-choice.test.ts`), and the case of row 7 (`test/chain-workflow.test.ts`, the second case of the group) holds the stop in the daemon's chain, of the gate's step among them. A case per refusal in the daemon's chain would drive the same path with another sentence, so the promise is held and no finding is owed. Read.

What matched: #347's changelog line `agentory/threads/1796339493-a-person-cannot-run-a-workflow-of-their-own/changelog.md:10`, "the `inspector:` line still names `owl-chain`", needs no edit from this branch. It says what #347's pull request did at its squash merge, `9abd7d05`, a named commit. The release note gives each pull request its own entry, and this work's fragment (`changelog.md:9` of this work item) says the `inspector:` line names the work item's module. Editing #347's fragment from this branch would rewrite the record of another pull request. Read.

What matched: the phase 2 choice that a role session the view starts outside the chain is not stopped by a module the branch changed. Rows 7 and 8 name the gate's step and the inspection's, such a session writes no verdict, and a module that does not read still refuses it (`test/chain-workflow.test.ts`, the case of row 7). Read.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by one line, the wiring of `inspectorUnchanged` into the chain's run, and the file still builds each of the daemon's subjects and hands each the acts of the others, which is one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this branch rewrites #347's `check:` lines, which name `chain-command-stages.test.ts` for rules whose five cases phase 1 moved to `chain-command-workflows.test.ts`, in another work item's merged frame | `agentory/threads/1796339493-a-person-cannot-run-a-workflow-of-their-own/frame/design.md:135`, `:140`, `:175`, `:180` | The orchestrator |
| The run on the real path of the daemon's chain under a repository's module, on a real `claude` login | `frame/questions.md` Q1, `gaps.md` `## Not verified` | The owner |
| The whole suite, the repository-wide lint and the typecheck, at the head the inspection reads; the round ran four files only | `gaps.md` `## Not verified` | The orchestrator, at its broad run once the rounds settle |
| The orchestrator's claims after `4885b564`: typecheck exited 0, and six files passed with 103 cases | the orchestrator's account | The orchestrator; this round ran four of the files, under *Probes* |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0`, from the repository's top | exited 0 and named one file: `apps/desktop/src/daemon/daemon.ts`, 862 lines, 861 at the merge base |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/chain-command-stages.test.ts test/chain-command-workflows.test.ts test/inspector-repository.test.ts test/chain-workflow.test.ts`, in `apps/desktop` | exited 0 at `4885b564`: 4 files and 56 cases passed, in 26.6 s. It shows the head's cases pass; it cannot show the case finding 1 names, which no file holds |
