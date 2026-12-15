# Implementation Plan: a pass's record commit leaves the screenshots it took again uncommitted (#1281)

## Technical context

The tree as read at `d4d4e1a75`: `apps/desktop/src/daemon/stage-commit.ts`, its three callers that give `corrected`, the three prompts (`chain/prompts.ts`, `chain/comments-prompt.ts`, `gate-failure-stages.ts`) and `apps/desktop/role-bundle/agents/crafter.md` *Job*, as `frame/design.md` *Grounding* shows them.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take the folder `screenshots/` of the work item's directory in `passWrites`, as the build's recorder takes every loose path | A pass's draft left under that folder is committed with it, which the build's recorder already does | chosen: one folder the policy gives the shots, and no list of the views a pass touched kept beside the tree |
| Commit only the shots the pass names in its answer | A shot the pass took and did not name stays uncommitted, the defect again | rejected |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A pass's record commit takes the shots it took again, and the definition and the prompts say so: S1, S2 | `node scripts/test-in-electron.mjs` over the files of S1 and S2; the broad gate; S3 by its cases, as the issue's second *Done when* line, read and not run on the real path, since the link was not what failed | built `fd8fc6af8`, fixed `de4760825` |

## Overlap with the release

Read on 2026-12-15: #917 builds on `stage-commit.ts`'s neighbours (`chain-turn.ts`, `daemon-chain-run.ts`) and does not change `commitRecords`; #919 does not touch the pass stages. None meets this work.

## Operational impact

None: no migration, no environment variable, no dependency and no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-15 | Which prefix the pull request's title takes: `fix:`, and the pull request closes `#1281` | A pass's record commit had left the shots it took again uncommitted since #147 (`d4d4e1a75`), so a pull request linked the shot from before the fix: a defect of the daemon's chain, which the change mends. Both *Done when* lines of #1281 are met: the case per pass holds a retaken shot committed with the pass's record, and the body links each shot at the head, which `shot-links.test.ts` and `shot-links-stage.test.ts` hold (`gaps.md`, its closed row). | `~/.claude/skills/commit-pr-convention/SKILL.md`, the prefix table; `docs/roadmap.md` *Releases and the tracker*, on when a pull request closes an issue; issue #1281's *Done when*. |
| 2026-12-15 | Who draws the frame of a crafter's build that the routing sent with none: the session, after the build, and `routing.md` reads `Planning` `the session` | The inspection at `2439c94fb` withheld on a crafter's work item with no frame, which the plugin's *`crafter` building with no frame* says does not stand. The issue fixed the change, so no framer was called; the session drew `frame/design.md` and `frame/plan.md` stating what the build holds, with phase 1's row and its Status cell, and rewrote the routing's rows. | the plugin's `skills/implement/orchestration.md` *Under agentic*, *Three combinations do not stand*; `inspection.md`, its verdict at `2439c94fb`. |
