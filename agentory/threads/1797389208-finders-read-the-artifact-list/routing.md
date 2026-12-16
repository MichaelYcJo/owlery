# Routing: 1797389208-finders-read-the-artifact-list

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1338-finders-read-the-artifact-list |

Answered 2026-12-16 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the release's work, in this session on 2026-12-15: "나 외출할건데 알아서 마무리하고 미리 다음 마일스톤까지 만들고 이거 마무리다하고 릴리즈하면 알아서 다음 마일스톤 만들게할까/", then "정확히는 다음 마일스톤 알아서 쭉쭉 진행하게". On 2026-12-16, after #1339 merged, the owner said: "ㅇㅇ 이어서 진행해".

- **The issue:** #1338: the release's pull request dealt its shards by vitest's slices and listed no slowdowns, since its earlier records stood past a window of 20 runs. It is the part cut from #1334's frame, and its body carries that frame's text for this part.
- **Planning: a framer**, on Opus, which starts from the text the issue carries.
- **Implementation: a crafter**, and **Review: the review chain**.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the delegation above.
- **Order:** before the release's pull request into `main`, whose `check` it serves.
- **Branch:** cut from `origin/release/v0.9.0` at `91f689363` on 2026-12-16.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.60.2.
