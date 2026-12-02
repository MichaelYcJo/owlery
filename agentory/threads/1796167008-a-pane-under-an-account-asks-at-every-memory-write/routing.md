# Routing: 1796167008-a-pane-under-an-account-asks-at-every-memory-write

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/533-a-pane-under-an-account-asks-at-every-memory-write |

Answered 2026-12-02 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #533 is in the milestone `release: 0.3.2`, taken on 2026-12-02 (row 12 of the milestone's description).

The owner's words that delegate the work:
- on 2026-12-02 in this session, of the open pull requests into `release/v0.3.2`: "머지까지 너가알아서 하고 너가 알아서 진행해";
- on 2026-12-02 in this session, of the permission prompt that held this session's auto-memory write: "데몬에서 실행할때 이런걸로 작업 홀딩되면안되는데 조치필요할듯", which this work item answers;
- on 2026-12-01, to the merge of release 0.3.2's work items: "release 브랜치에 머지 (Recommended)", which delegates the merge of this work item's pull request into `release/v0.3.2` once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's;
- on 2026-12-01, to who decides a release's number and issues: "AI가 정하고 기록" (`docs/roadmap.md` *Releases and the tracker*).
The mode is `agentic`, the owner's answer of 2026-12-01 to question 1 of release 0.3.1's batch, "agentic (Recommended)".

- **Planning: a framer**: the issue names the setting that lifts the prompt, and leaves open where a per-pane value stands, since every pane shares one settings file today, and how the project key of a long path is derived.
- **Implementation: a crafter**: the change reaches the daemon's launch of a pane.
- **Review: the review chain**: the change is not small by *A small change*, since it reaches more than one file and the launch every pane takes.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.2` at `ad1134ee` on 2026-12-02.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.46.0.
