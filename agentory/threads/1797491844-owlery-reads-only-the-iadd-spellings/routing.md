# Routing: 1797491844-owlery-reads-only-the-iadd-spellings

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1426-owlery-reads-only-the-iadd-spellings |

Answered 2026-12-17 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the work, in this session on 2026-12-17: "다음 마일스톤 진행하자". The opening batch put question 1 and question 3 to the owner the same day, and the owner answered question 1 with `agentic` and question 3 with "release 브랜치에 머지" (merge into the release branch). Later the same day, asked whether #1405 was under way, the owner answered: "지금 여기넣어서 진행하자" (put it in here now and run it). The orchestrator cut #1405's first step, the readers, into #1426, since an issue holds what one pull request finishes, and put both into release 0.10.1.

- **The issue:** #1426: Owlery reads only the IADD spellings of its trailers and blocks, so a record written under the AICD name would not be read.
- **Planning: a framer**, on Opus: the readers stand in the daemon and in `pr-check`, and which spellings each reader takes, and where, is a judgment the frame states before the build.
- **Implementation: a crafter**, and **Review: the review chain**, since the work changes what the daemon and the pull request check read or write.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the owner's answers above.
- **Order:** it merges before #1405, whose writers stand on it.
- **Branch:** cut from `origin/release/v0.10.1` at `9bb0bb975` on 2026-12-17.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.61.1.
