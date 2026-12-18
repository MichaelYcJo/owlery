# Routing: 1797631015-the-tabs-mark-case-fails-on-the-hosted-runner

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1581-the-tabs-mark-case-fails-on-the-hosted-runner |

Answered 2026-12-19 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the release, in this session on 2026-12-18, as typed: "다음 마일스톤 진행하자" (let us run the next milestone). The same day the opening batch put three questions, and the owner chose these answers: question 1, the mode, `agentic (Recommended)`; question 3, the merge of each work item, "release 브랜치에 병합" (merge into the release branch); and the release's merge into `main` with its tag, "오케스트레이터에게 위임" (delegate to the orchestrator), which `docs/roadmap.md` *Releases and the tracker* asks in each release's opening batch.

- **The issue:** #1581: test: an unsaved edit's case of the tab's mark fails twice on the hosted runner and holds release 0.10.4
- **Why it is in this release:** the release's pull request #1580 into `main` failed its hosted `app` job twice in a row on this case, so `docs/testing.md`, the paragraph that opens **A job that fails in the hosted run of the release's pull request into `main` holds the release**, gives it a work item of its own that merges before the release.
- **Planning: a framer**, on Opus, since the issue reports a symptom and the frame names what produces it before it frames a change.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the suite or the window reads.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the answers above.
- **Branch:** cut from `origin/release/v0.10.4` at `492611ad7` on 2026-12-19.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.63.2.
