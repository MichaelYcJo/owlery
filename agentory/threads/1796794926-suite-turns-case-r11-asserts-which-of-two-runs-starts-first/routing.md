# Routing: 1796794926-suite-turns-case-r11-asserts-which-of-two-runs-starts-first

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1062-suite-turns-case-r11-asserts-which-of-two-runs-starts-first |

Answered 2026-12-09 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-09, answering the orchestrator's question whether #1062 joins release 0.6.0 after R11 had failed four hosted runs that day and held the release's merge queue: "넣어". The release's opening batch of 2026-12-08 was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, and "모두 Opus (Recommended)" for the framers' model.

- **The issue:** #1062, R11 of `apps/desktop/test/suite-turn.test.ts` asserting which of two runs starts first, which both runs leave to chance. Its pull request carries `Closes #1062` where every *Done when* item is met.
- **Planning: a framer**, on Opus: what decides the order is to be named from the case and `scripts/suite-turn.mjs` before either the case or the launcher changes, and which of the two changes is a design choice the issue leaves open.
- **Implementation: a crafter**; **Review: the review chain**: the launcher's turn orders every run of the suite on the machine.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** it starts now; no work item of the release changes `scripts/suite-turn.mjs` or `suite-turn.test.ts` (`git branch -r` and the open pull requests, read 2026-12-09). It merges ahead of the queue's later items where it clears first, since R11 fails their hosted runs.
- **Branch:** cut from `origin/release/v0.6.0` at `d6ed2368` on 2026-12-09.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
