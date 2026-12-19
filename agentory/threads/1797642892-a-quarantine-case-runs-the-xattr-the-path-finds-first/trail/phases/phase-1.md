# Phase 1: 1797642892-a-quarantine-case-runs-the-xattr-the-path-finds-first

## What this phase found

The frame held as the tree stands at `25f9269d6`: the case started `xattr` by its bare name in the three calls G3 names, and the version stood at 0.10.4 in the four lines G8 names and nowhere else outside the excluded paths. No departure from the frame.

- **Choice from the `left to the build` row of `frame/plan.md` *Alternatives considered*** (one constant or the path at each call). The build took one constant, `XATTR = "/usr/bin/xattr"`, in the `describe` block of the quarantine case, beside `QUARANTINE`, with a comment that says why the case names the path. The three calls read it. Grounds: the row itself says no other person, program or later phase reads the form, and one constant keeps the three calls on one tool where a later edit changes one of them. Judged against that row.
- **Version move.** `apps/desktop/package.json` `version` and the step of `.github/workflows/owlery-inspection.yml` that clones the check, its name and its two clone lines, read 0.11.0 (H1). The number is the title of milestone 43, which `gh api repos/MichaelYcJo/owlery/milestones/43 --jq .title` printed as `release: 0.11.0` on 2026-12-19. After the move, `git grep -n "0\.10\.4" -- ':!agentory/threads' ':!docs/roadmap*' ':!**/CHANGELOG*'` printed nothing and exited 1, and `pnpm-lock.yaml` holds no line with `0.10.4`. `git ls-remote origin refs/heads/release/v0.11.0 refs/tags/v0.11.0` printed the branch alone, so until the tag stands, the workflow's second clone line is the one that fetches the check.
- **Seen red.** The case was shown red against the code before the change, on this shell's `PATH`, where `command -v xattr` printed `<home>/.pyenv/shims/xattr` (`<home>` the home folder of the owner's Mac). The red run's failing line was `AssertionError: expected 64 to be +0` at `test/daemon-files-starts.test.ts:130:94`, which is the write (`-r -w`) of the code before the change.

  ```
  agentic red --from 25f9269d6 --timeout 0 --tests "env OWLERY_BACKGROUND=1 pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-files-starts.test.ts" apps/desktop/test/daemon-files-starts.test.ts
  agentic red: red (exit 1 with the paths as 25f9269d6 holds them, exit 0 at HEAD 9284a63b4; 0 of 1 paths did not stand at 25f9269d6, and 0 files of HEAD's were taken out; 6.8s)
  ```

- **The run on the real path (S1, S3).** From `apps/desktop`, with the code at `9284a63b4` and the version move in the working tree, on the same `PATH`, where `command -v xattr` printed `<home>/.pyenv/shims/xattr`. No folder was put first on the `PATH` for the run. Both cases of `daemon-files-starts.test.ts` ran, the quarantine case among them, and passed, as did the 7 cases of `records-place-workflow-text.test.ts`. The run's exit code was 0.

  ```
  OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-starts.test.ts test/records-place-workflow-text.test.ts
       Tests  9 passed (9)
  ```

- **No mutation run, and no seam.** The phase adds no unit of behaviour: it changes which program the case's three calls start and moves two version values. It removes, moves and narrows no assertion, and wires in no call a split moves, so no row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names a seam to break. The `agentic red` run above is the case's proof that it can fail.
- **Not run.** `agentory/config.json` declares no `Fast checks` key, so no command ran for it. No linter or formatter is configured for `apps/desktop`. The typecheck (`pnpm run typecheck`, the whole app's) and the suite are the broad gate's, which the orchestrator runs. The test files that read `apps/desktop/package.json`, other than the two named above, are the broad run's too, since this is the plan's last phase.
