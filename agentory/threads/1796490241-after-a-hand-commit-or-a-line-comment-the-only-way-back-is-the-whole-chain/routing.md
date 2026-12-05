# Routing: 1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/66-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain |

Answered 2026-12-06 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-05 in the one batch of release 0.5.0's request, which the owner opened with "그럼 다음 마일스톤 할까하는데 어떻게 만들어서 진행하는게 좋을까?":
- to the question of the release and its scope: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯", which the question stated as release 0.5.0 holding milestone 4's #59, #60, #61, #62, #63, #64, #65, #66, #67, #180 and #350 with #863; the orchestrator cut it to milestone 4's path from the diff to the merge and the worktree's lifecycle with #863, leaving #180 and #350, showed the owner the milestone's description, and the owner answered "진행해", then "ㅇㅇ 진행해";
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "오케스트레이터가 merge (Recommended)", which the question stated as the session squash-merging each cleared work item into `release/v0.5.0` once every check passed;
- to the question of the release's close: "오케스트레이터가 함", which the question stated as the settle, the merge of the release pull request into `main` with `gh pr merge --merge` after every check passed, and the tag `v0.5.0` by the orchestrator, with the GitHub Release's publication left to the owner.

The milestone `release: 0.5.0` (number 25) holds this work item's issue, with the release's tracks and their order in its description.

- **The issue:** #66. It depends on #63 and #65, whose frames stand committed on their branches (`origin/feat/63-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view`, `origin/feat/65-a-person-cannot-send-line-comments-as-one-message`); this work item's frame reads them there, and its build takes them by merging the release branch once each has merged. The owner set on 2026-11-29 that a frame may start before the work it stands on merges: "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (CLAUDE.md *Work items across sessions and machines*).
- **Planning: a framer**: the issue leaves open what one round over what changed reads after a hand commit or a line comment, how a branch with no inspection at all gets its first, and what the view offers.
- **Implementation: a crafter**: the work adds a chain entry in the daemon, its state and a control in the view, more than this session should hold beside the release's other items.
- **Review: the review chain**: it changes how a branch's inspection is reached, so it is not small by *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above.
- **The version move:** the work item of #863 carried it. This work item merges after #63 and #65, and #64 and #67 stand on it (`skills/implement/merge-order.md`).
- **Branch:** cut from `origin/release/v0.5.0` at `4c2fe41b` on 2026-12-06.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.0.
