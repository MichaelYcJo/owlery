# Routing: 1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1281-a-pass-leaves-the-screenshots-it-took-again-uncommitted |

Answered 2026-12-15 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that put this issue into the release, in this session on 2026-12-15, answering whether #1281 joins release 0.8.0: "옮기자". The run's opening batch of 2026-12-14 stands for the merge: "merge into the release branch".

- **The issue:** #1281. Since #147, a crafter's pass hands its record commit only the records its definition gives it to write (`apps/desktop/src/daemon/stage-commit.ts#commitRecords`), so a shot of `screenshots/` that the round's fix pass, the pass on a failed check or the batch of a person's line comments took again stays uncommitted, and the pull request links the shot from before the fix. It is the deferred finding round-6#1 of #147's review. Its pull request carries `Closes #1281`.
- **Planning: the session**, drawn after the build at the inspection's withhold (`frame/plan.md` *Judgments of the run*, the row on who draws the frame): the change adds the work item's `screenshots/` folder to what a pass's record commit takes, as the build's recorder does, with a case per pass; there is no choice between designs.
- **Implementation: a crafter**, on Sonnet: the change is small, in one module with its three callers' cases.
- **Review: the review chain**; **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above.
- **Branch:** cut from `origin/release/v0.8.0` at `d4d4e1a75` on 2026-12-15.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
