# Routing: 1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1607-a-gate-and-a-screenshot-run-build-one-dist-at-once |

Answered 2026-12-19 by the orchestrator, before the first edit.

## Why this way

The owner's words that open and run the release, in this session on 2026-12-19, as typed: "다음 마일스톤에 넣자. 미리 다음 마일스톤 미리 만들어두자" (put it in the next milestone; make the next milestone now), then "다 넣어" (put them all in) to the orchestrator's proposed issues, "ㅇㅇ" (yes) to taking #1313 cut first, "쭉 진행하고 다음 마일스톤까지 진행해" (keep going, through the next milestone too), and "아 agentic모드로 쭉 진행하면돼" (just run it all in agentic mode). The orchestrator takes that as the mode `agentic` and the merge of each work item into the release branch by the orchestrator. The release's merge into `main` and its tag stay the owner's: the owner delegated them for release 0.11.0 alone.

- **The issue:** #1607: fix: a broad gate and a screenshot run in one worktree build its app at once, and one fails at the other's removal of dist
- **Planning: a framer**, on Opus, since it decides how two builds of one worktree take turns or part.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon, the window or the suite read or write.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** The gate's track, beside #604.
- **Branch:** cut from `origin/release/v0.12.0` at `8cf2f2bcc` on 2026-12-19.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.63.2.
