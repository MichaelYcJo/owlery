# Phase 3: 1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes

## What this phase found

**The frame holds for this phase, except for the set its *Verified by* cell names.** It was read at `bc74941c` before the build.
- H2 holds. `apps/desktop/role-bundle/taken.json` held 22 entries of `taken`, each at `0.50.3`. Its `own` named `agents/orchestrator.md` and `skills/inspection/SKILL.md`.
- H3 holds. `git -C /Users/yc/Documents/GitHub/owlery-wt-863 ls-remote origin 'refs/heads/release/*'` printed `release/v0.5.0` at `3d6b5be9`, the cut `routing.md` names. `git ls-remote --tags origin v0.5.0` printed no tag. So the workflow's clone falls back to the branch until the tag exists. `git cat-file -e origin/release/v0.5.0:pr-check/skills/code-review/scripts/chain_check.py` exited 0, so the fallback branch holds the script the workflow runs.
- *Grounding* fact 15 holds. `apps/desktop/test/records-place-workflow.test.ts`, the case opening "holds Owlery's own workflow to the one a setup writes for the app's version", reads both files in the tree.
- The cell's set is narrower than the *Phase boundary* set. `node apps/desktop/scripts/tests-reading.mjs` printed the following readers for each path of this phase:
  - `apps/desktop/role-bundle/taken.json`: 51 files.
  - `.github/workflows/owlery-inspection.yml`: 2 files, `citations.test.ts` and `records-place-workflow.test.ts`.
  - `apps/desktop/package.json`: 270 files. That is every `*.test.ts` file that `git ls-files 'apps/desktop/test/*.test.ts'` lists.
  
  The cell names three files and no `test:app`. `test:app` is owed for two reasons. `Check inputs` in `agentory/config.json` gives `test:app` both `apps/desktop/package.json` and `apps/desktop/role-bundle/`. And `apps/desktop/test/records-dialog.test.ts` reads the version and belongs to the `app` layer. `test:app` is the command the cell is missing. The run below took it, as phase 2's run did.

**Which set ran, and which part did not.** The set that ran is the union of the following, 55 files in all:
- the 51 readers of `taken.json`;
- the 2 readers of the workflow;
- the 3 files that `PATH_READERS` of `scripts/suite-reads.mjs` names as the readers of `apps/desktop/package.json`: `korean-input.test.ts`, `records-dialog.test.ts` and `records-place-workflow.test.ts`, which it describes as "The version and the pins a case compares";
- the three files the cell names.

The other 215 files of the package.json listing did not run. The listing names them because vitest's module graph holds `package.json` for every test file. The `version` field is read by those three files and by the build alone. Running all 270 files is the whole desktop suite, which contract rule 2 gives to the orchestrator's broad gate. So their run goes to that gate, in a row of `gaps.md` `## Not verified`.

**The changes, each shown able to fail.** This phase changes values and adds no unit of behaviour, so it owes no `agentic mutate` run (`skills/implement/SKILL.md`, the rule on mutation-testing a unit that adds behaviour).
- **The workflow case.** With `apps/desktop/package.json` at `0.5.0` and the workflow still at `0.4.0`, `caffeinate -s -i pnpm --filter @owlery/desktop run test test/records-place-workflow.test.ts -t "holds Owlery's own workflow"` exited 1. The assertion diff named the step's name, the `--branch v0.5.0` clone and the `--branch release/v0.5.0` fallback, each expected at 0.5.0 and received at 0.4.0. With the workflow moved, the case passed in the run below.
- **S10 on the real path.** The command is `node scripts/agenticseal-changes.mjs --repo /Users/yc/Documents/GitHub/AgenticSeal --to 0.51.0`. It ran in the worktree against the AgenticSeal clone of *Grounding* fact 1, whose tags `v0.50.3` and `v0.51.0` read `c2ea730d` and `6c937cc5`. The script reads git in the clone and writes nothing, so no scratch clone was needed.
  - Before the move it exited 0. Twelve text sections read "Nothing to weigh up to 0.51.0.". Ten listed commits: `agents/crafter.md`, `agents/framer.md`, `agents/inspector.md`, `skills/agent-contract/SKILL.md`, `skills/code-review/SKILL.md`, `skills/implement/SKILL.md`, `skills/implement/fix-pass.md`, `skills/implement/framing.md`, `skills/verify/SKILL.md` and `templates/records/sdd-plan.md`, each with `889cc22bd`, `aadde8754` or both. The section of added files named `skills/code-review/scripts/run_path.py`, added at `40960f419`.
  - After the move, in the tree that `6a25f559` holds, it exited 0. It printed 23 sections. Each of the 22 text sections read "Weighed up to 0.51.0" and "Nothing to weigh up to 0.51.0.". The last section, "Each file under `agents/`, `skills/`, `docs/` and `templates/` at 0.51.0 that 0.51.0 did not hold ...", read "None stands.". Its standard error was empty.

**The phase-boundary runs**, at `6a25f559`. The 47-file run started before that commit, on a working tree whose code matched it. The only file that commit added beyond the run's tree is `changelog.md`, which `tests-reading.mjs` names no reader of.
- `caffeinate -s -i pnpm --filter @owlery/desktop run test <the 47 files of the set outside the app layer>` exited 0. 47 files passed, 673 cases: 9 of the `logic` layer, 20 of `process` and 18 of `pty`. The layer report named four files past their time budget: `chain-command-stages.test.ts`, `chain-gate.test.ts`, `pr-check.test.ts` and `chain-workflow.test.ts`. None of them failed, and this phase changed none of them.
- `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm run test:app` in `apps/desktop` exited 0. 28 files passed and 3 were skipped; 286 cases passed and 11 were skipped. Seven of the set's eight `app` files passed. The eighth, `test/screenshots.test.ts`, skipped itself, as noted below. `test/pane-session.test.ts` skipped itself, as did `test/role-session.test.ts`, which starts a real login only under `OWLERY_ROLE_RUN`, and `test/screenshots.test.ts`, which runs only under `OWLERY_SCREENSHOTS`.
- `caffeinate -s -i pnpm run typecheck` in `apps/desktop` exited 0.
- No path of this phase is selected by the `screenshots` entry of `Check inputs`, so no screenshot run is owed.

**The promises.**
- S10 is `executed` on its real path, as quoted above.
- S11 is `executed` as the cell gives it: the case reads both files in the tree. The check `inspection` itself, cloning at `release/v0.5.0` on a pull request into the release branch, runs only on GitHub when that pull request's check runs. No agent of this run can start it. It has a row in `gaps.md`, for the orchestrator.

**The changelog fragment carries the process table.** This work changes `apps/desktop/role-bundle/agents/crafter.md`, `agents/framer.md` and `skills/implement/fix-pass.md`. #856's fragment wrote a `### Process changes` row for each role-bundle text of the same kinds, so this fragment does the same, one row for each. The judgment was made against `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file*, a document of the plugin, read as this repository's earlier fragment applied it.

**The sample of other places that state the moved values.** At `6a25f559`:
- `git grep -n -F "0.50.3" -- ':!agentory/threads'` printed only row 71 of `docs/roadmap.md` and `docs/roadmap.ko.md`. That row records release 0.4.0 at its close, a published release, so it stands.
- `git grep -n -F "0.4.0" -- ':!agentory/threads' ':!pnpm-lock.yaml'` printed the same rows and `apps/desktop/src/daemon/accepted-inspectors.ts:31`, `FIRST_LIST_VERSION`. That constant is the first version whose check reads the list of accepted inspectors, not the app's version, so it stands.
- `git grep -n -e "weighed up to" -- ':!agentory/threads'` printed the header and the `describe` line of `apps/desktop/test/role-bundle-taken.test.ts`, which name no release, and `docs/roadmap.md` row 71 and line 122, which state no current release.

This is a sample. The part it did not reach is a sentence that states the app's version or a text's release in other words. That part stands in `docs/` and the bundle's texts, which this phase did not read whole.
