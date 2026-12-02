# Routing: 1796185055-a-new-accounts-first-pane-stops-at-the-first-start-screens

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/641-a-new-accounts-first-pane-stops-at-the-first-start-screens |

Answered 2026-12-02 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #641 is in the milestone `release: 0.3.2`, taken on 2026-12-02 (row 13 of the milestone's description).

The owner's words that delegate the work:
- on 2026-12-02 in this session, to the choice between finishing release 0.3.2 before a new milestone, with #641 taken into it, and releasing 0.3.2 as it stood: "1 진행하자";
- on 2026-12-02 in this session, of the open pull requests into `release/v0.3.2`: "머지까지 너가알아서 하고 너가 알아서 진행해";
- on 2026-12-02 in this session, of a permission prompt that held a session: "데몬에서 실행할때 이런걸로 작업 홀딩되면안되는데 조치필요할듯", which #641 answers for the first-start screens as #533 did for memory writes;
- on 2026-12-01, to the merge of release 0.3.2's work items: "release 브랜치에 머지 (Recommended)", which delegates the merge of this work item's pull request into `release/v0.3.2` once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's;
- on 2026-12-01, to who decides a release's number and issues: "AI가 정하고 기록" (`docs/roadmap.md` *Releases and the tracker*).
The mode is `agentic`, the owner's answer of 2026-12-01 to question 1 of release 0.3.1's batch, "agentic (Recommended)".

- **Planning: a framer**: the issue names the missing key but leaves open what an account folder should carry from the person's own config folder (the theme, the onboarding marks) and when Owlery writes it, at the folder's making or at each pane's start, without overwriting what Claude Code writes there.
- **Implementation: a crafter**: the change reaches the daemon's account folders and the launch of a pane.
- **Review: the review chain**: the change is not small by *A small change*, since it writes into a file Claude Code owns.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.2` at `5caba7c8` on 2026-12-02.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.46.0.
