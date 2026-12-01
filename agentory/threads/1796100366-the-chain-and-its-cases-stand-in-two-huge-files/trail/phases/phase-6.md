# Phase 6: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

## What this phase found

### The frame read against the commit the phase began at

The phase began at `76f58acd`. H4 and G12 hold as stated, each judged against the tree at that commit:

- **The number.** `routing.md` *Why this way* quotes the owner's answer to the release's number, "0.3.1 (Recommended)", and `origin/release/v0.3.1` holds `"version": "0.3.0"` in `apps/desktop/package.json` (`git show`, executed). So no other work item had moved the version on the release branch.
- **The files that carry the version.** `git grep -n '0\.3\.0' -- . ':(exclude)agentory/threads/'` named `apps/desktop/package.json`, the step name and the two `--branch` lines of `.github/workflows/owlery-inspection.yml`, lines of `apps/desktop/test/view.test.ts` that name the branch `release/v0.3.0` in a case, and lines of `docs/` that name release 0.3.0 in history (executed). G12 keeps the last two, so the phase changed the first two files alone.
- **The text a setup writes.** `apps/desktop/src/daemon/records-place.ts#workflowText` writes the version in the step name and in the two `--branch` lines and nowhere else (read). The case of G12 compares the whole file with `workflowText(version)`, so the three lines are the whole move.

### The move, and the case seen red

The phase adds no behaviour: it changes two values that existing cases hold together. Of the rows of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the nearest is *Logic*, whose tests are the cases that read the two values: the case of G12 and the cases of `test/records-dialog.test.ts` (the next section). No case was written new, and no `agentic mutate` ran, because no unit's code changed.

The case was seen red before the workflow moved. With `apps/desktop/package.json` at `0.3.1` and the workflow still at `0.3.0`, `node scripts/test-in-electron.mjs test/records-place.test.ts` in `apps/desktop` exited 1 (executed). Its one failing case was *holds Owlery's own workflow to the one a setup writes for the app's version…*, and the diff it printed named the step name and the two `--branch` lines, each expected at `0.3.1` and received at `0.3.0`. The other 47 cases passed. With the workflow moved, the same command passed 48 of 48 (the runs below).

After the move, `git grep -n '0\.3\.0' -- . ':(exclude)agentory/threads/' | grep -v "docs/\|view.test.ts"` printed nothing (executed): no file but those G12 keeps carries the last release's number.

### Which test files read the changed paths

`node apps/desktop/scripts/tests-reading.mjs .github/workflows/owlery-inspection.yml` printed no file (executed). `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` printed every one of the suite's test files (executed). That is vitest's rule and no read: `filterTestsBySource` in vitest 4.1.12 returns every test file where a path given as related matches `forceRerunTriggers`, whose default holds `**/package.json/**` (read, `node_modules/.pnpm/vitest@4.1.12…/dist/chunks/cli-api.B0Pz1_R7.js` and `defaults.9aQKnqFk.js`). A run of that list is the whole suite, which is the broad gate's (the plugin's `skills/agent-contract/SKILL.md` rule 2), so the phase did not run it.

The test files that open the app's `package.json` or the tree's workflow are these, found by `git grep -ln "package.json\|owlery-inspection" -- test` in `apps/desktop` and read one by one. The other files that search named write a file of that name into a fixture, or, as `test/korean-pane.ts` does, read the `package.json` of a dependency under `node_modules`. No change of the tree's two files moves either.

- `test/records-place.test.ts` reads both files (`../package.json` and the workflow at the repository's top). Its run is the *Verified by* cell's first.
- `test/records-dialog.test.ts` reads `version` from `../package.json` and expects the workflow the records dialog writes at that version. It is a built-app file, so the built-app batch ran it: 3 of 3 passed.
- `test/korean-input.test.ts` reads the pin of `@xterm/xterm` from `../package.json`, a key the phase does not change. It is a built-app file, so the built-app batch ran it.
- `test/package.test.ts` writes a `package.json` of its own into a folder it makes, and reads no file of the app's folder (`grep -n "__dirname\|APP_DIR"` printed nothing, executed).

The built app reads the version through `apps/desktop/build.mjs`, which writes it into the bundles as `OWLERY_VERSION`, so every built-app file reads it through the build. That is why the cell owes the batch.

### The runs of the phase's *Verified by* cell

Each ran in `apps/desktop`. The typecheck and the first run were made on the working tree that `e3ca6e09` then committed unchanged. The batch ran at `e3ca6e09`.

- `node scripts/test-in-electron.mjs test/records-place.test.ts`: `Test Files 1 passed (1)`, `Tests 48 passed (48)`, exit 0 (executed).
- `pnpm run typecheck`: exit 0 (executed).
- `OWLERY_BACKGROUND=1 pnpm run test:app`: `Test Files 18 passed | 2 skipped (20)`, `Tests 257 passed | 11 skipped (268)`, exit 0 (executed). The skipped files are `test/role-session.test.ts`, whose six cases each wait for a run of a real `claude` (`gaps.md` *Not verified*, the rows of phases 1 and 2), and `test/pane-session.test.ts`, whose one case skipped. The launcher waited for the turn a run in another worktree held, and then started.

The run on the real path for S12 is the `inspection` check on the pull request. It needs GitHub's runner, so it stands in `gaps.md` *Not verified*.

### The changelog fragment

The commit `e3ca6e09` adds `changelog.md`, as *Operational impact* asks. It holds no `### Process changes` table. The plugin's `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file* asks for that table only where the diff changes `CLAUDE.md` or one of the plugin's process files, and this work item's diff changes none of them (`git diff --stat 39d33ea2..HEAD`, executed).

The fragment names the modules and test files by subject, and states no count of files, after the plugin's `skills/agent-contract/SKILL.md` rule 19. The line counts it gives are those of the files at release 0.3.0, as G1 measured them.
