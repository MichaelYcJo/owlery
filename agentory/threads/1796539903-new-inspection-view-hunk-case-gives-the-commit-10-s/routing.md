# Routing: 1796539903-new-inspection-view-hunk-case-gives-the-commit-10-s

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/969-new-inspection-view-hunk-case-gives-the-commit-10-s |

Answered 2026-12-06 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-05 in the one batch of release 0.5.0's request, which the owner opened with "그럼 다음 마일스톤 할까하는데 어떻게 만들어서 진행하는게 좋을까?":
- to the question of the release and its scope: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯";
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "오케스트레이터가 merge (Recommended)";
- and, before the owner slept that night, of the backlog and the run: "알아서 분류하고 마무리하고 계속 작업진행해 나 잘거야".

- **The issue:** #969. #66's built-app case failed on the hosted runner's `app` job of #968 at its 10 s wait for the daemon's commit, so it would fail the pull requests of #64, #67 and the release; the orchestrator filed it into the milestone `release: 0.5.0` on 2026-12-06.
- **Planning: the session**: the issue fixes the change at its coordinate, the hunk case of `apps/desktop/test/new-inspection-view.test.ts`, and its *Done when*, after #65's CI fix of the same class in `hand-git-view.test.ts`.
- **Implementation: a crafter**: the case must be made red under the runner's conditions before it is fixed, and the file's other presses read for the same class.
- **Review: straight to the PR**: the change is small by *A small change*: it changes a test file and none outside its tests and records, the case it fixes holds the behaviour, and it alters no format another program reads.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above.
- **Branch:** cut from `origin/release/v0.5.0` at `9f5ff5a17` on 2026-12-06.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and *A small change*, AgenticSeal 0.51.0.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-06 | Which prefix the pull request's title takes, and which issues it closes: `test:`, closing #969 | #969's *Done when* asks that the case wait for the bar's "Committed", or another condition the daemon sets once the commit has landed, before it reads `git status`, with the file's usual 30 s bound and no span of time, and that it pass on the hosted runner's `app` job. The case now waits for the bar to say a commit other than the first hand commit, then reads git (`trail/phases/phase-1.md`); it was red under a pre-commit hook that held the commit 12 s, as on the runner, and green under it and five times with the renderer slowed. The hosted runner's `app` job at `230d5309` passed on #971 (run 47621376844) | `skills/commit-pr-convention/SKILL.md`; #969's *Done when*; `docs/roadmap.md` *Releases and the tracker* |
