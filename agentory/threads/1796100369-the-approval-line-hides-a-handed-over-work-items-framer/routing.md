# Routing: 1796100369-the-approval-line-hides-a-handed-over-work-items-framer

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/558-the-approval-line-hides-a-handed-over-work-items-framer |

Answered 2026-12-01 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #558 is in the milestone *milestone 3: hand over an issue*.

The owner's words that delegate the work, answered on 2026-12-01 in the batch put before the first edit of release 0.3.1:
- to question 1, the mode: "agentic (Recommended)";
- to question 3, the merge: "release 브랜치에 머지", which delegates the merge of this work item's pull request into the release branch once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's;
- to the release's number: "0.3.1 (Recommended)", set when the release branch was cut from `main` at `39d33ea2` on 2026-12-01;
- to the order: "#532·#558 먼저 (Recommended)", which runs #532 and #558 first and leaves #546, #542 and #543 until AgenticSeal releases the `kind:` and `recurs:` lines (the dated *Order* sections of those issues).

- **Planning: a framer**, on Fable: the issue leaves to the frame how the line draws a role whose row names the session.
- **Implementation: a crafter**: the change reaches the protocol, the daemon's list and the view; Opus.
- **Review: the review chain**: the change alters what a person sees on the approval line, and a reader independent of the build checks it against the routing rows.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer to question 3.
- **Branch:** cut from `origin/release/v0.3.1` at `39d33ea2` on 2026-12-01. The view's split of #532 moves `src/renderer/view.ts`, so this build waits for that part's merge and reads the moved code.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*.
