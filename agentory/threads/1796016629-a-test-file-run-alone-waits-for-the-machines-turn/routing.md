# Routing: 1796016629-a-test-file-run-alone-waits-for-the-machines-turn

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | fix/474-a-test-file-run-alone-waits-for-the-machines-turn |

Answered 2026-11-30 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #474 is in milestone 3, *hand over an issue*. A `pty` or built-app test file run alone through `scripts/test-in-electron.mjs` takes no turn on the machine, so two worktrees' runs overlap after each checked `ps`.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (2026-11-29), which has the orchestrator start every work item whose prerequisites hold;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

The rows, judged against `skills/implement/orchestration.md` *Under agentic*:
- **Planning: a framer.** The issue leaves open how a run outside an Owlery pane, where no daemon's turn socket stands, takes the machine's turn, and how a role session's prompt names that run.
- **Implementation: a crafter.** The change reaches the test runner, the chain command's turn and the role sessions' prompts.
- **Review: the review chain.** A defect in the runner would show as overlapping runs or as a run that waits for ever, in every later work item's verification.
- **Automation: yes.** Every question foreseen has a default the tree or the framer can give.
- **Destination: a pull request into `release/v0.3.0`.**
- **Models:** the framer on Fable, every other role on Opus.
- **Branch:** cut from `origin/release/v0.3.0` at `60b54542` on 2026-11-30. No unmerged work item of the release changes `scripts/test-in-electron.mjs` at that date, read with `git diff --name-only origin/release/v0.3.0...<branch>` over the remote's work branches.
