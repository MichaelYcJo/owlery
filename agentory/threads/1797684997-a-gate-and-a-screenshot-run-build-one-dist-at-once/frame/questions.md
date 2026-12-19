# Questions for the planner: a broad gate and a screenshot run in one worktree build its app at once

The issue left these judgments open, and the tree answered each:

- Whether two runs of one worktree take turns at the build or build into folders of their own: `frame/plan.md` *Alternatives considered*, the first three rows, on `frame/design.md` `## Grounding` G5 and G7.
- Where a run's own folder stands, and how its app reaches the installed packages: `frame/plan.md` *Alternatives considered*, the rows of the folder inside the worktree and of the copy or `NODE_PATH`, on G8.
- What a run started without the launcher does: `frame/plan.md` *Alternatives considered*, the row of the fallback to `apps/desktop/dist`.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| 1 | Runs that cost the owner's usage | Will the owner run `pnpm run role:run`, `pnpm run pane:run` and `pnpm run editors:typed` in `apps/desktop` once this work merges, to read that a real role session, a real pane and a typed editor open the run's own app folder? | a person | **Run them**: each starts the owner's own `claude` or waits for the owner's typing, and reads the folder `run-app.ts` names. **Leave them**: the broad gate, `measure:launch`, `measure:editors` and `role:refusal` read the same functions, and these three files stay unrun until a later change of theirs. | Leave them | open |

One question stands open, for the owner: Q1.
