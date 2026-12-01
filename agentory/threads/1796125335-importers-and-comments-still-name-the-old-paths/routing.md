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

#532's five parts merged into this release, and #558 with them; this issue is the sweep #532's parts left. The bound's part (#573) is open and re-points the `check:` lines under `docs/`, so this frame reads that branch with `git show origin/feat/532-nothing-stops-a-file-from-growing-past-1000-lines:<path>` and its build waits for that part's squash merge.

- **Planning: a framer**, on Fable: which old paths stay as entry points and which go is the frame's to decide against #532's line rule.
- **Implementation: a crafter**, on Opus: the change re-points imports and comments across `apps/desktop/src`, `apps/desktop/test` and `docs/`.
- **Review: the review chain**, a reader independent of the build checks the change against the issue's *Done when*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer to question 3.
- **Branch:** cut from `origin/release/v0.3.1` at `39858159` on 2026-12-01.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*.
