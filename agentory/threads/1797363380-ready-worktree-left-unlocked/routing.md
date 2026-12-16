# Routing: 1797363380-ready-worktree-left-unlocked

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1327-ready-worktree-left-unlocked |

Answered 2026-12-16 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-15, before the owner went out: "나 외출할건데 알아서 마무리하고 미리 다음 마일스톤까지 만들고 이거 마무리다하고 릴리즈하면 알아서 다음 마일스톤 만들게할까/", then "정확히는 다음 마일스톤 알아서 쭉쭉 진행하게". Release 0.8.0 closed on 2026-12-16 (#1330, tag v0.8.0), and the orchestrator opened `release: 0.9.0` with its number, issues and order in the milestone's description. That delegation answers the opening batch: each cleared work item merges into `release/v0.9.0` by the orchestrator, and nothing merges into `main` but the release's pull request.

- **The issue:** #1327: a ready worktree whose removal git refused or a stop cut stays on the disk unlocked, and no start removes it.
- **Planning: a framer**, on Opus. No Fable framer was asked for, and asking would hold a run the owner left unattended.
- **Implementation: a crafter**, and **Review: the review chain**, since the work changes what the daemon or the window does.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the delegation above.
- **Order:** track 1 of the milestone. Deferred from #135's round 5, whose record stands in the history of `release/v0.8.0`.
- **Branch:** cut from `origin/release/v0.9.0` at `a8777687` on 2026-12-16.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.60.1.
