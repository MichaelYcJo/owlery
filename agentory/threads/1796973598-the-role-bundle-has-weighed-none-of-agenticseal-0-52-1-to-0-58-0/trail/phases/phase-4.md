# Phase 4: 1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0

## What this phase found

### Choices taken from rows left to the build

The three `left to the build` rows of `frame/plan.md` *Alternatives considered* name sentences and cases of phases 1 to 3. This phase writes no sentence of a role's text and no case, so it takes no choice from them. Its two files are `apps/desktop/role-bundle/taken.json` and `changelog.md`.

### H5 and the units that are only moved

- Every `release` of `taken.json` read `0.52.0` except the new document's, which phase 2 wrote as `0.58.0` (correction row of `be30def3`). This phase changes the other 22 entries to `0.58.0`. `from` and `own` stand as they were.
- No case is added: the move changes a value that `apps/desktop/test/role-bundle-taken.test.ts` already checks for its form (`X.Y.Z`), and the value itself is what the lister of `scripts/agenticseal-changes.mjs` reads. S14's run below is the check of the value. The existing cases of the two files pass at the new record, and are the census of this phase.

### S14 on the real path

The command, run in the worktree against a clone that holds the tag `v0.58.0`:

```
node scripts/agenticseal-changes.mjs --repo <AgenticSeal clone> --to 0.58.0
```

It exited 0. Its output holds 24 headings: the title and one section for each of the 23 taken texts. Each of the 23 reads `Nothing to weigh up to 0.58.0.`, and the last line is `None stands.`, the section of added files.

### Departures and gaps

- **No `### Process changes` table.** `docs/layout/the-record-layout.md` asks for one of a work item whose diff changes `skills/core/SKILL.md`, `CLAUDE.md`, an `agents/*.md` file or the files cut from them, in the repository whose own way of working they state. This work item's diff changes the bundle's copies under `apps/desktop/role-bundle/`, which are a product's texts and not this repository's own, and no file at the repository's top of those names. Release 0.6.0's #1042, which changed the same texts, wrote none (`changelog.md` at its commit). Reader: the proofer, and the orchestrator, which decides whether a row is owed.
- **The changelog names #1180 to #1184,** the issues `frame/plan.md` *Judgments of the run* records filed for Q1's cuts and for the first item of *What the daemon could do beyond the issue*. #1180 was read with `gh issue view 1180`, and its title is the reframe's correction; the other four numbers are the judgment row's.
- **The version does not move here,** as `routing.md` *Why this way* and the frame's *Scope* Out say. No `changelog.md` line states a version.
- **`gaps.md` takes no row from this phase.** S14 is `executed`, and this phase delivers no promise a role session on a real login would show.

### Runs

```
pnpm run test test/role-bundle-taken.test.ts test/agenticseal-changes.test.ts
exit 0
```

Both files ran, in the layers `logic` and `process`, in 2.9 s. `pnpm run typecheck` exited 0. `node scripts/file-sizes-notice.mjs --grew` names no file, since this phase changes no file under `apps/desktop/src` or `apps/desktop/test`. The broad gate and the other files of the suite are the orchestrator's (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*).
