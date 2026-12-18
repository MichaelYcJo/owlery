# Routing: 1797573833-usage-panel-and-korean-input-failed-under-load

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1450-usage-panel-and-korean-input-failed-under-load |

Answered 2026-12-18 by the orchestrator, before the first edit.

## Why this way

The owner's words that hand the next release over, in this session on 2026-12-17, as typed: "끝나며ㆍ알아섬니지하고 다음 마일스톤만들어서쭉쭉진행해", read as "끝나면 알아서 머지하고 다음 마일스톤 만들어서 쭉쭉 진행해" (when it is done, merge it yourself, make the next milestone and keep going). Release 0.10.1's opening batch of the same day had the owner answer its first question with `agentic` and its third with "release 브랜치에 머지" (merge into the release branch). The orchestrator merged release 0.10.2 into `main` on 2026-12-18, opened milestone `release: 0.10.3` (#41), and routes each of its work items with those answers, since the owner's words hand the release over and put no new question.

- **The issue:** #1450: test: usage-panel's S9 and korean-input's cases timed out or failed once in a run of the built-app files under load, and passed alone
- **Planning: a framer**, on Opus, since the frame names what produces the symptom before it frames a fix.
- **Implementation: a crafter**, and **Review: the review chain**, since the work changes what the daemon, the window, the pull request check or the suite read or write.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the answers above.
- **Order:** no other item of the release is known to order it yet; its frame names the siblings it meets in *Overlap with the release*.
- **Branch:** cut from `origin/release/v0.10.3` at `d0c815568` on 2026-12-18.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.61.1.
