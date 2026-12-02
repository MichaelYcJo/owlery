# Routing: 1796125335-importers-and-comments-still-name-the-old-paths

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | refactor/564-importers-and-comments-still-name-the-old-paths |

Answered 2026-12-01 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #564 is in the milestone *milestone 3: hand over an issue*.

The owner's words that delegate the work, answered on 2026-12-01 in the batch put before the first edit of release 0.3.1:
- to question 1, the mode: "agentic (Recommended)";
- to question 3, the merge: "release 브랜치에 머지", which delegates the merge of this work item's pull request into the release branch once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's;
- to the release's number: "0.3.1 (Recommended)", set when the release branch was cut from `main` at `39d33ea2` on 2026-12-01;
- to the order: "#532·#558 먼저 (Recommended)", which runs #532 and #558 first and leaves #546, #542 and #543 until AgenticSeal releases the `kind:` and `recurs:` lines (the dated *Order* sections of those issues).

#532's five parts merged into this release, and #558 with them; this issue is the sweep #532's parts left. The bound's part (#573), which re-points the `check:` lines under `docs/`, was open when this frame was drawn, so the frame read that branch with `git show origin/feat/532-nothing-stops-a-file-from-growing-past-1000-lines:<path>`; it merged as `33026bf7` in release 0.3.1, which `release/v0.3.2` holds.

- **Planning: a framer**, on Fable: which old paths stay as entry points and which go is the frame's to decide against #532's line rule.
- **Implementation: a crafter**, on Opus: the change re-points imports and comments across `apps/desktop/src`, `apps/desktop/test` and `docs/`.
- **Review: the review chain**, a reader independent of the build checks the change against the issue's *Done when*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer to question 3.
- **Branch:** cut from `origin/release/v0.3.1` at `39858159` on 2026-12-01.

On 2026-12-01 release 0.3.1 shipped without this work item, as the owner chose (`docs/roadmap.md`, the row of 0.3.1), and the work moved to release 0.3.2. The owner's words that hand it over, the same day: "새 세션은 settle release → release/v0.3.2 를 자르고 #570 #564로 넘어갑니다". To the merge, in the batch put before this session's first edit: "release 브랜치에 머지 (Recommended)", which delegates the merge of this work item's pull request into `release/v0.3.2` once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's. `release/v0.3.2` was cut from `main` at `932b5e45`, and this branch merged it at `a3dd73a6`.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*.
