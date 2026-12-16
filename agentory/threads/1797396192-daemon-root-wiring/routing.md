# Routing: 1797396192-daemon-root-wiring

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | refactor/1345-daemon-root-wiring |

Answered 2026-12-16 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the release's work, in this session on 2026-12-15: "나 외출할건데 알아서 마무리하고 미리 다음 마일스톤까지 만들고 이거 마무리다하고 릴리즈하면 알아서 다음 마일스톤 만들게할까/", then "정확히는 다음 마일스톤 알아서 쭉쭉 진행하게"; on 2026-12-16: "ㅇㅇ 이어서 진행해".

- **The issue:** #1345: the daemon's root stood at its line limit on three branches at once.
- **Planning: a framer**, on Opus, since where the wiring is cut is a structure later work stands on (`docs/architecture.md` *Overall layout*).
- **Implementation: a crafter**, and **Review: the review chain**.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the delegation above.
- **Order:** after #74, which merges first, and before #1107 and #71, so neither moves wiring on its own. The frame is written against the base as it stands and the build merges #74's merge first.
- **Branch:** cut from `origin/release/v0.9.0` at `3ed0c3483` on 2026-12-16.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.60.2.
