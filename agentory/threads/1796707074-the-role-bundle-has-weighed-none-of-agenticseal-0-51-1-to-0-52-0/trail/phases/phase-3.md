# Phase 3: 1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0

## What this phase found

**The frame holds for this phase.** `apps/desktop/role-bundle/taken.json` held `0.51.0` in each of its 22 entries at `540001db`, `apps/desktop/package.json` held `0.5.0`, and `.github/workflows/owlery-inspection.yml` named `0.5.0` in the step's name, the `--branch v0.5.0` clone and its `--branch release/v0.5.0` fallback, as `frame/design.md` H3 and H4 state. `git ls-remote origin 'refs/heads/release/*'` printed `refs/heads/release/v0.6.0` as the newest, at `1d049cea`, which is the release branch this work merges into (`routing.md`, the `Branch` row's cut). The edits are H3 and H4 as written: every `release` to `0.52.0` with each `from` and `own` untouched, the `version` to `0.6.0`, and the workflow's three mentions of the number. No `chosen` row or handover failed, and the build filled no gap and departed from no sentence.

**Phases 1 and 2 had taken what each text's changes asked before the move.** The move is the last act, as the plan's row on phase 3 says, so no entry moved past a text that still lacked a change.

**Other places that hold the old version stand as they are.** `git grep -n "0\.5\.0" -- . ':!agentory' ':!docs' ':!pnpm-lock.yaml' ':!*.md'` printed `apps/desktop/src/daemon/hotfix-prefix.ts:22` (`FIRST_PREFIX_VERSION`, the first Owlery version that reads the hotfix prefix, a fact of release 0.5.0), `apps/desktop/test/gate-course.test.ts:29` (a fixture's release branch) and `apps/desktop/test/view-records.test.ts:236` to `242` (a moved check's sentence with its own `from` and `to`). None of them is the app's version, so none moved. `git grep -n "0\.51\.0" -- . ':!agentory'` printed `CLAUDE.md:35` and two rows of `docs/roadmap.md` and `docs/roadmap.ko.md`, which state a release's history and a rule's first release, and not a text's weighed release.

**The changelog fragment** covers the whole work item, in the form of the fragments of #1025, #1027 and #1028: a title, a line naming the issue, and one bullet for each change a reader of the release notes meets. It carries no `### Process changes` table, since the work item's diff changes no file the process-row rule of `docs/layout/the-record-layout.md` names in this repository (`CLAUDE.md`, an agent definition of the repository's own or an `orchestration.md`). `apps/desktop/role-bundle/` is the daemon's own payload.

**No unit of behaviour was added**, so `agentic mutate` ran on none: the phase moves a JSON value, a version and a workflow's text.

**The runs.**
- `node apps/desktop/scripts/tests-reading.mjs apps/desktop/role-bundle/taken.json .github/workflows/owlery-inspection.yml` printed 60 files. With the three files of the *Verified by* cell, which the list already held, 61 files stand: 6 of the layer `app` and 55 of the layers `logic`, `process` and `pty`. `apps/desktop/package.json` was not given to the command: it prints 363 files for any change to that file, the whole suite nearly, where the only line this work changes is the `version` that `records-place-workflow.test.ts`, `package.test.ts` and `view-records.test.ts` read.
- `pnpm --filter @owlery/desktop run test` over the 55 files passed at `ef9b5050`: 55 files, 737 cases. The run's own notice says `test/chain-command-stages.test.ts` took 75.6 s of the process layer's 60.0 s budget, a file this phase did not change.
- The 6 files of the layer `app` ran as phase 2 ran them, with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` in `apps/desktop`, and passed: 5 files and 19 cases, with 1 file skipped (`screenshots.test.ts`, which runs only where its own environment is set). The command differs from the `pnpm --filter @owlery/desktop run test:app` the cell names, which runs the layer's every file.
- `pnpm --filter @owlery/desktop run typecheck` exited 0 at `ef9b5050`.
- No case was seen red: the phase adds no case, and the cases it reads (`role-bundle-taken.test.ts`, `agenticseal-changes.test.ts`, `records-place-workflow.test.ts`) read a fixture's or a tree's shape, which the move leaves as it stood. That the move was read, and no more, is the claim.

**S14 on the real path.** `node scripts/agenticseal-changes.mjs --repo /Users/michael/Documents/GitHub/AgenticSeal --to 0.52.0`, run in the worktree at `ef9b5050`, exited 0. Its output opens "# The AgenticSeal changes up to 0.52.0 that the role bundle's taken texts have not weighed", holds for each of the 22 texts a section whose last line is "Nothing to weigh up to 0.52.0.", for example:

```
## skills/implement/framing.md

Weighed up to 0.52.0, from `skills/implement/framing.md`.

Nothing to weigh up to 0.52.0.
```

and it ends with the section of added files:

```
## Files AgenticSeal added that no taken text records

Each file under `agents/`, `skills/`, `docs/` and `templates/` at 0.52.0 that 0.52.0 did not hold, which no text's `from` names and no rename of a text's path reaches, with the oldest commit that added it.

None stands.
```

The clone was not changed. `agentory/threads/.../gaps.md` carries the three rows of `## Not verified` that earlier phases wrote, and this phase adds none.

**S15.** `apps/desktop/test/records-place-workflow.test.ts` reads this repository's own workflow beside the one a setup writes, and passed in the run above with the workflow at `0.6.0`.

**Statements of the frame and of `routing.md` that the build made untrue.** None. `frame/plan.md` *Operational impact* says "on 2026-12-08 that branch was `release/v0.6.0`", a dated reading that the ls-remote above agrees with.
