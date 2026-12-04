# Phase 1: 1796339493-a-person-cannot-run-a-workflow-of-their-own

## What this phase found

The phase is built in `439da718`. `34799512` adds the two cases the mutation runs asked for, and `33cbf278` corrects three cases the phase boundary set found broken. The frame held as written: `frame/design.md` *Data & interfaces* H1 to H5 and `frame/plan.md` *Alternatives considered* answered every question the build met, and no row of either was found false against the tree at `c5a586a0`.

### The units the later phases call

`frame/plan.md` *Alternatives considered* left the names of the units to the build, for the builder of phases 2 and 3. They are these, each in its own module, as `docs/architecture.md` *Overall layout* asks for a new subject:

- `apps/desktop/src/daemon/workflow-choice.ts#workItemWorkflow(worktree, directory, head, bundleDir)` gives the work item's workflow at a commit (H3, H4). It is the one call a launch needs. The daemon's chain of phase 2 calls it where it now calls `loadWorkflow`.
- `workflow-choice.ts#workflowChosen(rows, routingFile, configText)` gives the name and the place that named it, from the values of the `Workflow` rows and the text of `agentory/config.json`. It reads no file, so the daemon can call it with what it already read.
- `apps/desktop/src/daemon/workflow-repository.ts` holds the file format of a repository's workflow (H1, H2). `heldAt(worktree, commit, name)` reads what the commit holds with one `git ls-tree` and a `git cat-file` per file it needs. `repositoryWorkflowOf(name, held, bundleDir)` reads the form from that and reads no git itself. `owlChainHeldSays(held)` gives the refusal of a committed `owl-chain.json`. `WORKFLOW_NAME`, `workflowFileOf` and `workflowFolderOf` give the name's grammar and the paths.
- `apps/desktop/src/daemon/workflow.ts#workflowForm(at, json, name, reads)` is the form both sources share. The two sources differ only in a `StageReads`: where a document is read from and which models a stage may name. `WorkflowRefusal` is the error every refusal of the form, the file, the row and the key throws. The chain command turns it into its own `Refusal` (`chain-command-here.ts#workflowHere`), and the daemon of phase 2 can catch it the same way.
- `Stage.own` holds, for a stage of a repository's workflow, the text of each document of the workflow's folder as the commit holds it, by its path from the repository's top. `adapters/claude-roles.ts#rulesText` reads a document from it before it reads the bundle. Phase 3's prompts (H8) can read the paths from it.
- `routing-declaration.ts#RouteRows.workflow` holds the values of the `Workflow` rows, and `WORKFLOW_LABEL` is the label.

### Decisions

- **The key `Workflow` is read in `workflow-choice.ts`, with `records-place.ts#configFrom` now exported for it.** `frame/plan.md` *Alternatives considered* left the place to the build. `records-place.ts` already reads the other keys of `agentory/config.json` and stands at 741 lines, so the choice reads the key itself with the one parser the other keys go through, and that file changed by one word. Judged against `docs/architecture.md` *Overall layout* and `scripts/file-sizes.mjs`.
- **A file with more than one defect is refused at the first key the form reads, and the work item at the first of these that fails: the choice (the row, then the key), then a committed `owl-chain.json`, then a name whose file the commit does not hold, then the file's form.** `frame/plan.md` *Alternatives considered* left the order to the build, since no program and no later phase reads it. The choice comes first because without a name there is no file to look for.
- **The rule that a stage's `agent` is the definition whose `name:` is the stage's role, and the rule that no document path holds a `..` part, are checked in the shared form, so the bundle's own file is held to them too.** H2 states both for a repository's file, and the chosen row of `frame/plan.md` *Alternatives considered* on keeping the Owl Chain's reading keeps the form's rules in one place, so a rule added to one source alone cannot let the other pass a file the first refuses. The Owl Chain's file meets both rules, as `test/workflow.test.ts` reads it, so the bundle's loader refuses nothing it took before. Judged against that row and `frame/design.md` *Scope* item 1.
- **`chain-command-here.ts#workflowHere` turns a `WorkflowRefusal` into the subcommand's refusal and lets every other error through, where it turned every error into one before.** The read now runs git, and a failure of git is no refusal of the person's file. It ends the subcommand with the sentence `chain-command.ts` gives any other error, as a failure of git under `routedHere` does. Judged against H5, which gives the refusal's sentence to a choice or a file that does not read.
- **A workflow file that opens with a byte order mark is read past the mark.** An editor on another platform writes one, and `JSON.parse` refuses it. H2 says nothing of it, and the mark carries no content.
- **The rules file names a document of the workflow's own folder as "the repository's own, as the work item's commit holds it".** The rules file names each document by its path, and a bundle path and a repository path read alike, so the reader of the rules file is told which one it opens and which commit it reads. `test/claude-roles.test.ts` holds the text.
- **A workflow's file or document that the commit holds as a link, or past the bound, is no plain file, and its text is never read.** H2 says nothing of links. Owlery reads at most `repository-file.ts#REPOSITORY_FILE_BYTES` of a file of a person's repository, and a link's blob is its target's path, not the file it points at. The mutation run found the first version of `heldAt` read a linked workflow file's text and called it plain; `34799512` adds the case, and the mutant is red against it.

### Item 8 of *Scope*, and the sample beyond it

Of the places `frame/design.md` *Scope* item 8 names, this phase's change made these false, and it rewrote each: the header and `workflowHere` of `chain-command-here.ts`, the docstring of `models` in `chain-command-setup.ts`, the docstrings of `handed`, `owed` and `routeModelsHere` and the comments in `stepHere` in `chain-command-stages.ts`, the header and `rulesHead` of `adapters/claude-roles.ts`, the comment on `ROLE_STAGES` in `shared/protocol-roles.ts`, and the name of the Owl Chain's case in `test/chain-command-stages.test.ts`. The comment on `ROLE_STAGES` now says the stage is the one "in the workflow the work item runs", which the chain command does from this phase and the daemon's chain from phase 2.

The rest of item 8 is the daemon's chain, and each statement there stays true until phase 2 changes the code under it: `adapters/claude.ts`, `daemon-role-sessions.ts`, `daemon-route.ts`, `daemon.ts`, `main.ts`, `test/claude-role-launch.test.ts` and `test/daemon-role-sessions-ledger.test.ts`. The search for further places was `git grep -n -i "bundle's workflow\|workflow of the bundle\|loadWorkflow" -- apps/desktop/src apps/desktop/test` at `34799512`. It printed only those files, the new modules, and cases that read the Owl Chain's file on purpose (`role-bundle*.test.ts`, `role-session.test.ts`, `stage-models.test.ts`, `screenshots-scene.ts`, `claude-adapter-cases.ts`). The search is a sample by wording; a statement that says the same in other words is not in it.

### Test-first and mutation

Each new case was run red against the base's source before the source was written. The runs stashed `apps/desktop/src` with `git stash push -u -- apps/desktop/src` and ran the changed test files: `workflow-choice.test.ts` and `workflow-repository.test.ts` failed to import their modules, and the cases of `workflow.test.ts`, `claude-roles.test.ts`, `routing-declaration.test.ts` and `chain-command-stages.test.ts` failed on their assertions (the chain command's case on the model `opus` where `sonnet` was expected).

`agentic mutate` ran over each unit that adds behaviour, after the commit:

| File | Mutants | Red | Survived |
|---|---|---|---|
| `workflow.ts` | 5 | 5 | 0 |
| `workflow-repository.ts` | 13 | 13 | 1 at `439da718`, red at `34799512`: the check that the workflow file is plain and within the bound before its text is read |
| `workflow-choice.ts` | 11 | 11 | 0 |
| `chain-command-stages.ts` | 3 | 3 | 1 at `439da718`, red at `34799512`: the route step read the bundle's workflow, and no case ran a route on a repository's workflow. The third mutant, `routeModelsHere` reading the bundle's workflow, was first run at `34799512` |
| `chain-command-setup.ts` | 1 | 1 | 0 |
| `chain-command-here.ts` | 1 | 1 | 0 |
| `routing-declaration.ts` | 1 | 1 | 0 |
| `adapters/claude-roles.ts` | 2 | 2 | 0 |

A mutation run whose `--tests` words held `--bail 1` waited for another worktree's suite to give up the machine's turn, since the launcher takes the turn wherever its words could select a `pty` file. The first `workflow-repository.ts` mutant that met it took 265 s; the runs after it left the words out.

### The phase boundary set

`node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changes under `apps/` named 126 test files: 21 of the layer `logic`, 35 of `process`, 55 of `pty` and 15 of `app`. The 111 of the first three ran in one `node scripts/test-in-electron.mjs` call at `34799512`. 108 passed and 2 skipped. `test/pane-memory.test.ts` and `test/pane-first-start.test.ts` skip unless `OWLERY_PANE_MEMORY` or `OWLERY_PANE_FIRST_START` is `1`, since each starts a real Claude Code pane. `test/chain-routing.test.ts` failed in three cases: each compares `routeRows` whole with a literal that has no `workflow` field. The new field is right and the literals were stale, so `33cbf278` adds `workflow: []` to them, and the file then passed alone. The phase's first narrow run missed the file because the run took the files the phase changed and not the listing.

The built-app suite, `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app`, passed at `33cbf278`: 25 files passed and 3 skipped by their own variables (`role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`). The phase changes `apps/desktop/src/shared/protocol-roles.ts`, a path the `screenshots` entry of `Check inputs` selects, so the screenshot run (`OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run screenshots`, into a scratch folder) ran at `33cbf278` and passed, writing 76 shots. The change there is one comment, and the work item commits no shot, so no shot was opened or compared.

### The run on the real path

The built chain command (`node build.mjs <scratch>/built`), run through a launcher written as `main.ts#writePaneChain` writes `owl-chain`, in a repository made under the scratch directory whose commit holds `agentory/workflows/mine.json` and `agentory/workflows/mine/guide.md` and whose `agentory/config.json` names `mine`:

- `owed` printed the round with `"agent":"owlery:proofer","model":"sonnet","from":"workflow"`, and its rules file names `agentory/workflows/mine/guide.md` as the repository's own and ends with the guide's committed text.
- `models` printed `round` on `sonnet` from the workflow and every other stage on `opus`.
- With the key changed to `gone` and committed, `owed` exited 1 with "The workflow gone that the key `Workflow` of agentory/config.json names has no file: the work item's commit holds no agentory/workflows/gone.json."
- With `agentory/workflows/owl-chain.json` committed, `owed` exited 1 with the sentence of `workflow-repository.ts#owlChainHeldSays`, which names that file.

The built `chain.js` requires `node-pty` from the `node_modules` beside the app's `dist`. The scratch build stands beside a link to `apps/desktop/node_modules` for that, and the launcher is the daemon's, unchanged.
