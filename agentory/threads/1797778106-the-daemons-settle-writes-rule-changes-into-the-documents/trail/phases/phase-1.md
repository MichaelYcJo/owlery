# Phase 1: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

## What this phase found

### The frame before the build

The frame holds against the tree at `ebd4272cb` in every part phase 1 builds. Each path the plan's *Technical context* names for phase 1 stands. `ROLE_STAGES` in `apps/desktop/src/shared/protocol-roles.ts` held six pairs, and each table keyed by a pair or a stage failed the typecheck until it held the seventh. That is how phase 1 found the tables *Scope* item 1 means by "each table that holds a row for each role's stage": `role-grants.ts#GRANTS`, `removal.ts#ROLE_STAGE_SAYS` and `shared/stage-models.ts#STAGE_WORDS`.

### The choice taken from row 20 of *Alternatives considered*

Row 20 leaves to the build where the bundle states the settler's model and how the launch picks its definition. H1 says no workflow file gains a key, and the session reads the role bundle's own definition whatever workflow the repository names.

Phase 1 puts the settler's stage in a file of the bundle's own, `apps/desktop/role-bundle/stages/settle.json`, in a workflow stage's form: its role, its definition `agents/settler.md`, its documents, its provider `claude` and its model `opus`. `workflow.ts#loadWorkflow` reads that file from the bundle beside each workflow it loads, into the new field `Workflow.settle`, and refuses the bundle where the file is missing or does not hold to the form. It refuses a role other than the settler, another role's definition, and an extra key. `stageFor` gives `workflow.settle` for the pair, so the Claude adapter's launch, `launchOf`, picks the definition and the model the way it picks every other stage's, with no branch of its own. No skeleton holds the stage, so `holdsStage` stays false for it, and a repository's own workflow never runs it as a step of a work item. `writeDefinitionModels` writes the model into the built definition's frontmatter, as it does for each stage of the workflow.

The grounds are H1 and A17 of `frame/design.md`. A file of the bundle keeps the model where a person reads every other stage's. A model set in code would be the one stage whose model a person could not read in the bundle. The model `opus` is the one every stage of the Owl Chain names.

### A gap filled: a work item's tables name no stage `settle`

The frame lists the pair among every pair, and it does not say which tables over the pairs belong to one work item. The settler runs for a repository and no work item (H1). A work item's routing `Models` row that names `settle` would choose a model for a stage the work item never runs. So would a batch's `sets: model settle`, and so would the route judgment's open stages.

Phase 1 adds `CHAIN_STAGES` to `protocol-roles.ts`: every pair but the settler's, in the order of `ROLE_STAGES`. These read it, so each refuses or leaves out `settle`:

- the `Models` row of `routing-declaration.ts`
- the `sets: model` line of `decision-record-text.ts`
- `AFTER_BATCH` and the new `isChainStageName` of `shared/stage-models.ts`
- `stagesInForce` of `daemon/stage-models.ts`
- `stagesOpen` and the answer's reading in `judged-models.ts`

The person's stores keep `ROLE_STAGES`, as A17 asks: the default model, the range and the budget of each stage. `stageModelsOf` keeps it too, so the Settings dialog draws a row "Release settles" for the model and for the budget. `modelRecord`, the route judgment's record of costs by stage and model, keeps `ROLE_STAGES`, so a settle's ledger entries stand in it under `settle`.

`word-taken.ts#modelsChosen` reads the answer to a question the batch asked for the stages it named. The batch names no `settle`, since `sets: model settle` is refused, so either list reads the same answer. Commit `ee8390249` puts the line back as it stood.

The readers are the proofer, and the builders of phases 2 to 4, which launch the session. The document judged against is `frame/design.md` H1 and A17.

### What the next phases need

- **The refusal of a command outside the worktree** in `role-grants.ts` still says "the work item's worktree". Phase 3 launches the settler in a worktree that belongs to a release and to no work item. Phase 3 may want that sentence to name the worktree without a work item.
- **The scratch folder's paragraph.** The daemon appends it to the prompt of a grant whose commands write in scratch, and it says "since the system refuses a write to the worktree". For the settler that holds for its commands alone: its file tools write in the worktree. Phase 3 composes the settler's prompt and may give it a paragraph of its own.
- **`startRoleSession` takes a work item.** The case of `daemon-role-sessions.test.ts` launches the settler for a framed work item, as it launches every pair. That case shows the grant's places, a scratch folder and commands refused the worktree and the git folder. It does not show the launch phase 3 builds, which has no work item.
- **A window of an earlier build** beside a daemon of this build reads a stage `settle` in `stageModels` and in `budgets`. Its `STAGE_WORDS` holds no word for that stage, so it should draw that row with no name until the window is updated. A window and a daemon of one build draw "Release settles".

### Rule changes of the settler's definition, as A4 reads them

`apps/desktop/role-bundle/agents/settler.md` states each kind of row the settler closes and each kind it leaves open, in sentences `apps/desktop/test/role-bundle-settle.test.ts` reads exactly. Its opening names Owlery's settle and no other product.

### Each new case seen red, and each break

Every mutant below ran in `apps/desktop`, as one batch per file, with its output under `<scratch>/mutants-<file>`.

The settle stage of `workflow.ts`: the settle branch of `stageFor`, the read of the stage file in `loadWorkflow`, `writeDefinitionModels`' inclusion of the stage, and the key names of `stageAt` for a file read at its top:

```
agentic mutate src/daemon/workflow.ts --replace "if (pair.stage === SETTLER.stage) {" "if (false) {" --replace ", settle: settleStage(bundleDir) };" " };" --replace "[...Object.values(workflow.stages), workflow.settle]" "[...Object.values(workflow.stages)]" --replace 'const sub = (name: string): string => (key === ""' 'const sub = (name: string): string => (false' --tests "node scripts/test-in-electron.mjs test/workflow.test.ts test/role-bundle-settle.test.ts test/stage-models.test.ts --bail=1" --cwd <root>/apps/desktop --out <scratch>/mutants-workflow
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (14.4s)
```

The seam `stageAt` changed: the runner its refusals name, for a workflow's and an inspector module's stage:

```
agentic mutate src/daemon/workflow.ts --replace 'pair, reads, `the skeleton ${skeleton}`));' 'pair, reads, `the skeleton`));' --replace '{ ...reads, agent: bundleAgent }, `the skeleton ${skeleton}`);' '{ ...reads, agent: bundleAgent }, `the skeleton`);' --tests "node scripts/test-in-electron.mjs test/workflow.test.ts test/workflow-repository.test.ts test/inspector-repository.test.ts --bail=1" --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mutants-seam
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

In the runs below, `$T` was `node scripts/test-in-electron.mjs test/stage-models.test.ts test/judged-models.test.ts test/routing-declaration.test.ts test/decision-record-text.test.ts test/role-bundle-settle.test.ts test/role-grants.test.ts test/claude-role-launch.test.ts test/workflow.test.ts --bail=1`.

The filter of `CHAIN_STAGES`:

```
agentic mutate src/shared/protocol-roles.ts --replace "ROLE_STAGES.filter((pair) => pair.stage !== SETTLER.stage)" "ROLE_STAGES.filter(() => true)" --tests "$T" --cwd <root>/apps/desktop --out <scratch>/mutants-roles
red: the cases failed against the mutation (exit 1) (208.3s)
```

`isChainStageName` and `AFTER_BATCH`. The first call's two mutants each waited on the machine's slots past the default bound of 300 s and gave no verdict, so the call ran again with a bound of its own and fewer files:

```
agentic mutate src/shared/stage-models.ts --replace "  return CHAIN_STAGES.some((pair) => pair.stage === value);" "  return ROLE_STAGES.some((pair) => pair.stage === value);" --replace 'CHAIN_STAGES.filter(({ stage }) => stage !== "frame")' 'ROLE_STAGES.filter(({ stage }) => stage !== "frame")' --tests "node scripts/test-in-electron.mjs test/stage-models.test.ts test/judged-models.test.ts test/routing-declaration.test.ts test/decision-record-text.test.ts --bail=1" --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mutants-shared-models-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.8s)
```

`stagesInForce` with no workflow, and the settle model in `stageModelsOf`:

```
agentic mutate src/daemon/stage-models.ts --replace "workflow === null ? CHAIN_STAGES : CHAIN_STAGES.filter" "workflow === null ? ROLE_STAGES : CHAIN_STAGES.filter" --replace "(pair.stage === SETTLER.stage ? workflow.settle !== undefined : holdsStage(workflow, pair))" "holdsStage(workflow, pair)" --tests "$T" --cwd <root>/apps/desktop --out <scratch>/mutants-daemon-models
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (192.1s)
```

The `Models` row's refusal of `settle`:

```
agentic mutate src/daemon/routing-declaration.ts --replace "if (!isChainStageName(stage) || !isModelChoice(model)) return" "if (!(isChainStageName(stage) || stage === \"settle\") || !isModelChoice(model)) return" --tests "$T" --cwd <root>/apps/desktop --out <scratch>/mutants-routing
red: the cases failed against the mutation (exit 1) (48.9s)
```

The batch's refusal of `sets: model settle`:

```
agentic mutate src/daemon/decision-record-text.ts --replace "stage !== undefined && !isChainStageName(stage)) {" "stage !== undefined && !(isChainStageName(stage) || stage === \"settle\")) {" --tests "$T" --cwd <root>/apps/desktop --out <scratch>/mutants-decision
red: the cases failed against the mutation (exit 1) (10.0s)
```

The route judgment's open stages and its reading of a listing:

```
agentic mutate src/daemon/judged-models.ts --replace "  return CHAIN_STAGES.flatMap((pair) => {" "  return [...CHAIN_STAGES, { role: \"settler\", stage: \"settle\" }].flatMap((pair) => {" --replace "if (!isChainStageName(stage) || range === undefined" "if (!(isChainStageName(stage) || stage === \"settle\") || range === undefined" --tests "$T" --cwd <root>/apps/desktop --out <scratch>/mutants-judged
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.6s)
```

The settler's grant:

```
agentic mutate src/daemon/role-grants.ts --replace '"settler at settle": { writes: "worktree", runs: true, commands: "scratch" }' '"settler at settle": { writes: "worktree", runs: true, commands: "worktree" }' --replace '"settler at settle": { writes: "worktree", runs: true, commands: "scratch" }' '"settler at settle": { writes: "frame", runs: true, commands: "scratch" }' --tests "$T" --cwd <root>/apps/desktop --out <scratch>/mutants-grants
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.5s)
```

A4's sentences and the rules of *Scope* item 1 in the settler's definition:

```
agentic mutate role-bundle/agents/settler.md --replace "   - another record of the repository, or a later run that a record names," "   - another record of the repository," --replace "Leave open a row whose answer something on record needs" "Leave open a row whose answer a person needs" --replace "the code bears out: an earlier settle" "the policy names: an earlier settle" --replace "   memo your prompt names as \`old form\`, \`no block\` or \`unread\` you rewrite" "   memo your prompt names as \`old form\` or \`no block\` you rewrite" --tests "node scripts/test-in-electron.mjs test/role-bundle-settle.test.ts --bail=1" --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mutants-settler
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

### The runs of the phase

- `pnpm run typecheck` in `apps/desktop` at `3a8cdd16c`: exit 0 (executed).
- The test files that `node apps/desktop/scripts/tests-reading.mjs` prints for the paths changed since `ebd4272cb`. `scripts/suite-reads.mjs` among them prints every test file of the suite, so phase 1 took the files the other paths print, with the files that read `suite-reads.mjs` by name: 367 files. `node scripts/test-in-electron.mjs <the 367 files>` in `apps/desktop` at `edb16e96e` (executed): 7 files failed, 13 cases, 350 passed, 10 skipped.
  - Six files failed on a count or a list of the pairs, which the settler's pair grows: `claude-launch`, `claude-streams`, `daemon-budgets`, `daemon-role-sessions`, `role-bundle-app` and `settings-budgets`. Commit `3a8cdd16c` adds the pair to each.
  - `daemon-work-items-archive-panes.test.ts`, a file of the layer `pty`, failed one case. Its pane's replay held no output before the archive. No path of the change reads panes or the archive, and the file passed when it ran again beside `settings-budgets.test.ts`. That makes it a file failing in one run of two.
  - The seven files ran again at `3a8cdd16c`: `node scripts/test-in-electron.mjs test/claude-launch.test.ts test/claude-streams.test.ts test/daemon-budgets.test.ts test/daemon-role-sessions.test.ts test/daemon-work-items-archive-panes.test.ts test/role-bundle-app.test.ts test/settings-budgets.test.ts` passed every file but `settings-budgets`, which counted seven rows in two more cases. After that fix, `node scripts/test-in-electron.mjs test/settings-budgets.test.ts test/daemon-work-items-archive-panes.test.ts` printed `Test Files  2 passed (2)` (executed).
- `pnpm run screenshots` in `apps/desktop` at `3a8cdd16c`: exit 0, 182 shots (executed). The app's Settings dialog changed: a row "Release settles" under the models, and one under the budgets. Both shots, Night watch dark and light, are committed under this work item's `screenshots/` in `540200429`. The rows draw as the rows above them, so no other theme draws the changed part differently. Outside the Settings dialog, the window names a stage only where a session, a limit or a launch carries it: `facts.ts`, `expected-spend.ts` and `removal.ts`. The scene holds no settle session, so no other view's shot changes (read).
- `node scripts/file-sizes-notice.mjs --grew ebd4272cb` names `apps/desktop/test/role-bundle-texts.test.ts`, at 824 lines, past the guide of 800 and 823 at the base. The file still holds one subject, the texts of the role bundle, and phase 1 adds the settler's row to its lists of roles and models.
