# Routing: 1796129242-flaky-cases-under-load

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/441-443-444-448-flaky-cases-under-load |

Answered 2026-12-01 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issues #441, #443, #444, #448 are in the milestone `release: 0.3.2`.

The owner's words that delegate the work, answered on 2026-12-01 in this session, before the first edit of the release's work:
- to the release's run: "새 세션은 settle release → release/v0.3.2 를 자르고 #570 #564로 넘어갑니다";
- to the merge: "release 브랜치에 머지 (Recommended)", which delegates the merge of this work item's pull request into `release/v0.3.2` once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's;
- to the release's issues: "추천안 (Recommended)", the set the milestone `release: 0.3.2` names in its description, this work item's issue among them;
- to who decides a release's number and issues: "AI가 정하고 기록" (`docs/roadmap.md` *Releases and the tracker*, merged as #578).
The mode is `agentic`, the owner's answer of 2026-12-01 to question 1 of release 0.3.1's batch, "agentic (Recommended)".

- **Planning: a framer**: Four cases that failed under load or on the hosted runner, most of them fixed by #452 and waiting on counts of runs; which of them a run closes and which need a change is the frame's to read, one work item since each is small and none changes a format.
- **Implementation: a crafter**: the change reaches code or text an agent or a check reads.
- **Review: the review chain**: the change is not small by *A small change*, since it reaches more than one file or a format a check reads, so a reader independent of the build checks it against the issues' *Done when*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.2` at `5e71528b` on 2026-12-01.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.45.0.
