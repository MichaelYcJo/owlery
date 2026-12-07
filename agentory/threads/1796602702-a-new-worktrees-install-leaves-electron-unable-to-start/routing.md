# Routing: 1796602702-a-new-worktrees-install-leaves-electron-unable-to-start

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/619-a-new-worktrees-install-leaves-electron-unable-to-start |

Answered 2026-12-07 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work. In the one batch of release 0.5.0's request, on 2026-12-05: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯"; "agentic (Recommended)"; "오케스트레이터가 merge (Recommended)", which the question stated as the session squash-merging each cleared work item into `release/v0.5.0` once every check passed; and to the question of the release's close: "오케스트레이터가 함". In this session on 2026-12-07, while #977 ran: "지금 마일스톤말고 마일스톤4 에서 혹시 미리땡겨와서 병렬로 할만한거있어? 지금 도는것들 꽤 시간이 길게 돌릴거같아서", and to the orchestrator's recommendation of #619, #523 and #869: "땡겨와서 하자".

- **The issue:** #619, moved from `milestone 4: the person's hands on the work` into `release: 0.5.0` on 2026-12-07, as the fifth track of the milestone's description.
- **Planning: a framer**: the issue leaves open whether the worktree's setup restores Electron's download or the launcher names what is missing, or both, and where in the daemon's worktree setup (#59) and the scripts the step stands.
- **Implementation: a crafter**; **Review: the review chain**: it changes the worktree setup or the launcher every built-app run goes through.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, from the owner's answers above.
- **Order:** it touches the launcher, `apps/desktop/package.json`'s scripts and `suite-turn.test.ts`, which #977 changes too, as the frame's *Overlap with the release* reads; it merges after #977 and takes #977 by merging the base, and before or after #67, #523 and #869 as each is cleared.
- **Branch:** cut from `origin/release/v0.5.0` at `788d64d4` on 2026-12-07.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.4.
