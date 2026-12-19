# Phase 1: 1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis

## What this phase found

The frame held as the tree stands at `56e93e8f9`. `frame/plan.md` *Judgments of the run* holds no correction row, so the frame was read as its sections state. The version stood at 0.11.0 in the four lines G8 names and nowhere else outside the excluded paths. `gh api repos/MichaelYcJo/owlery/milestones/44 --jq .title` printed `release: 0.12.0` on 2026-12-19, and `git ls-remote origin refs/heads/release/v0.12.0 refs/tags/v0.12.0` printed the branch alone, so until the tag stands, the workflow's second clone line is the one that fetches the check. `agentory/follow-up.md` does not stand in the tree, so no item waits on this work.

- **Version move (H1).** `apps/desktop/package.json` `version` and the step of `.github/workflows/owlery-inspection.yml` that clones the check, its name and its two clone lines, read 0.12.0. The census after the move: `git grep -n "0\.11\.0" -- ':!agentory/threads' ':!docs/roadmap*' ':!**/CHANGELOG*' ':!pnpm-lock.yaml'` printed the line of the dependency `@xterm/addon-fit` alone, whose own version is 0.11.0 and which stays (G8). The four lines of `pnpm-lock.yaml` that hold `0.11.0` are that dependency's, and the lockfile holds no version of the workspace's own package.
- **Departure from `frame/plan.md` *Operational impact*: the move stands in a commit before the one that adds `changelog.md`.** *Operational impact* and `skills/implement/orchestration.md` put the move in the commit that adds the entry. The build committed the move as `427b716b9` before the phase's runs, so the runs read a committed tree, and the commit that closes the phase adds `changelog.md` with its line of the move. No commit is rewritten to join them (`skills/implement/SKILL.md` *A work item's branch is never rewritten, and a correction is a new commit*). The repository squashes a pull request into its base, as `git show --stat ed6fa1044` shows for #1591, so the base receives the move and its entry in one commit.
- **Departure from the *Verified by* cell of phase 1: the run of the listing's other files.** `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` printed 592 lines, every test file of `apps/desktop/test`, since `apps/desktop/package.json` is a path of the suite's harness. A run of every file is the whole suite, which `skills/agent-contract/SKILL.md` rule 2 withholds from every agent, and `docs/testing.md` *The runs of a work item* gives the whole suite to the work item's first broad gate, which runs every test file whatever its change holds. So the phase ran the file the cell names by name and the built-app files the cell names, and left the rest of the listing to the first broad gate, in a row of `gaps.md` `## Not verified`. The listing for `.github/workflows/owlery-inspection.yml` printed `apps/desktop/test/citations.test.ts` and `apps/desktop/test/records-place-workflow-text.test.ts`. Judged against contract rule 2 and `docs/testing.md` *The runs of a work item*.
- **The run on the real path (S5).** From `apps/desktop`, at `427b716b9`, the 7 cases of the file passed and the run exited 0. The file reads the tree's own `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`.

  ```
  OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts
        Tests  7 passed (7)
  ```

- **The built-app files.** `apps/desktop/package.json` is an input of `test:app` in `Check inputs`, so the phase ran the batch from `apps/desktop`, at `427b716b9`, and it exited 0. `apps/desktop/test/records-dialog.test.ts`, whose cases read the workflow the dialog shows for the version in `apps/desktop/package.json`, passed its 3 cases. The run skipped 7 files whole: `role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`, `editor-typed.test.ts`, `editor-measurement.test.ts`, `launch.test.ts` and `memory.test.ts`, each under `apps/desktop/test/`, so what each reaches stays unrun by this run.

  ```
  OWLERY_BACKGROUND=1 pnpm run test:app
   Test Files  57 passed | 7 skipped (64)
  ```

- **The typecheck.** `pnpm run typecheck` in `apps/desktop`, at `427b716b9`, exited 0, as `docs/testing.md` *The runs of a work item* asks of a phase once before it hands back.
- **No mutation run, and no seam.** The phase adds no unit of behaviour: it moves two version values. It removes, moves and narrows no assertion, and wires in no call a split moves, so no row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names a seam to break, and the phase adds no case that owes a red.
- **Not run.** `agentory/config.json` declares no `Fast checks` key, so no command ran for it.
- **For phase 3.** The built app reads its version from `apps/desktop/package.json`, which now reads 0.12.0, so the workflow the move from the earlier form shows clones `v0.12.0`, or else `release/v0.12.0` (H1).
