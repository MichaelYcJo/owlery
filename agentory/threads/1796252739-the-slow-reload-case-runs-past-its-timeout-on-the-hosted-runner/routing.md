# Routing: 1796252739-the-slow-reload-case-runs-past-its-timeout-on-the-hosted-runner

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/671-built-app-navigation-runs-past-its-timeout |

Answered 2026-12-03 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-02 in the one batch of release 0.3.3's request, which named #579, #636, #536, #538, #544, #51, #56, #539, #550 and #57:
- to question 1, the mode: "agentic (Recommended)";
- to question 3, the merge of each work item's pull request into `release/v0.3.3` once the inspector cleared it and every check on its head passed: "release 브랜치에 머지", which delegates that merge; the merge into `main` stays the owner's;
- to whether a frame or a verification may run short real `claude` sessions on a real login: "짧은 실제 세션 허용".

The owner on 2026-11-29, in `CLAUDE.md` *Work items across sessions and machines*, of work items that can start: "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?".

The owner on 2026-12-03, after every work item of the batch had merged and #671, #672 and #673 were filed: "진행해".

#671 stood in the milestone `hardening: boundaries and edge cases`. The orchestrator takes it into release 0.3.3 because it is a defect of #636's own work (`apps/desktop/test/built-app-navigation.test.ts`, merged as #659): on the hosted runner its first case ran past the file's timeout and the cases after it failed (job 143532895857, #656 at `a29949f6`), which turns an `app` job red and so holds the merges of the release's pull requests and #636's count of hosted passes.

- **No frame**: the issue's *Done when* is the plan: name the cause by a run, and have the case end within its timeout on a loaded runner or leave nothing to the cases after it.
- **Implementation: a crafter**, who finds the cause by a run and changes the case or the harness.
- **Review: straight to the PR**: the change is expected in a test file and the harness of the built app; where it reaches `apps/desktop/src/`, the orchestrator reads the build's account and routes a round.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.3` at `652d060a` on 2026-12-03.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.47.1.
