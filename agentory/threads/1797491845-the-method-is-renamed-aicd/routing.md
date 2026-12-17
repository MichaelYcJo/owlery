# Routing: 1797491845-the-method-is-renamed-aicd

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1405-the-method-is-renamed-aicd |

Answered 2026-12-17 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the work, in this session on 2026-12-17: "다음 마일스톤 진행하자". The opening batch put question 1 and question 3 to the owner the same day, and the owner answered question 1 with `agentic` and question 3 with "release 브랜치에 머지" (merge into the release branch). Later the same day, asked whether #1405 was under way, the owner answered: "지금 여기넣어서 진행하자" (put it in here now and run it). The orchestrator cut #1405's first step, the readers, into #1426, since an issue holds what one pull request finishes, and put both into release 0.10.1.

- **The issue:** #1405: the method is renamed AICD, but Owlery writes only the IADD spellings of its trailers, blocks and documents (step 2, the writers; step 1 is #1426).
- **Planning: a framer**, on Opus: the writers stand in the daemon, the role bundle and the policy documents, and the rename touches many files, so the frame says whether one pull request finishes it.
- **Implementation: a crafter**, and **Review: the review chain**, since the work changes what the daemon and the pull request check read or write.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the owner's answers above.
- **Order:** its build waits for #1426's merge, since its writers stand on the readers; its frame may start now.
- **Branch:** cut from `origin/release/v0.10.1` at `9bb0bb975` on 2026-12-17.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.61.1.
