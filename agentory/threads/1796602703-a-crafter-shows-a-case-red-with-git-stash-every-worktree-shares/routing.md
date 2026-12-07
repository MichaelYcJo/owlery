# Routing: 1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/523-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares |

Answered 2026-12-07 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work. In the one batch of release 0.5.0's request, on 2026-12-05: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯"; "agentic (Recommended)"; "오케스트레이터가 merge (Recommended)", which the question stated as the session squash-merging each cleared work item into `release/v0.5.0` once every check passed; and to the question of the release's close: "오케스트레이터가 함". In this session on 2026-12-07, while #977 ran: "지금 마일스톤말고 마일스톤4 에서 혹시 미리땡겨와서 병렬로 할만한거있어? 지금 도는것들 꽤 시간이 길게 돌릴거같아서", and to the orchestrator's recommendation of #619, #523 and #869: "땡겨와서 하자".

- **The issue:** #523, moved from `milestone 4: the person's hands on the work` into `release: 0.5.0` on 2026-12-07, as the fifth track of the milestone's description.
- **Planning: a framer**: the issue leaves open whether the role bundle's texts alone name the way to a red run without `git stash`, or the role session's tools also refuse `git stash`, and which texts state the rule.
- **Implementation: a crafter**; **Review: the review chain**: it changes texts every crafter of the daemon's chain reads, and may change the role session's tool rules.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, from the owner's answers above.
- **Order:** it touches no file #977, #67 or #619 changes on its branch; #869 changes another paragraph of `apps/desktop/role-bundle/agents/crafter.md`, so this work merges before #869, as the frame's *Overlap with the release* reads.
- **Branch:** cut from `origin/release/v0.5.0` at `788d64d4` on 2026-12-07.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.4.
