# Routing: 1797761088-the-sign-in-stand-ins-login-ends-at-a-fixed-time

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1683-the-sign-in-stand-ins-login-ends-at-a-fixed-time |

Answered 2026-12-20 by the orchestrator, before the first edit.

## Why this way

The owner's words that lay out and run this release, in the sessions of 2026-12-20, as typed: "없는것들 순으로 마일스톤 쭉 배치해봐 그리고 이것들 먼저 끝내자" (lay the milestones out in the order of what is missing, and finish these first), "확인필요한거있으면 지금 말해줘 다 agentic으로진행하면돼" (tell me now what needs checking; run it all agentic), "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself), then "일단13.0릴리즈하고홀딩하자" (release 0.13.0 and hold for now), and, resuming, "다음 마일스톤 진행하자" (let's run the next milestone). The orchestrator takes these as the mode `agentic` for release 0.14.0, the merge of each work item into the release branch by the orchestrator, and the release's merge into `main` and its tag by the orchestrator. The orchestrator filed #1683 into the release on 2026-12-20, when #1122's broad gate failed in a file that fails at the base for this cause, since every later gate of the release meets it.

- **The issue:** #1683: test: the sign-in stand-in's login ends at a fixed 2026-12-20T09:30Z, so theme-controls' case of Add an account fails on every run after that time
- **No frame, and Implementation: the session**, since the issue names the place, the fixture's fixed login end, and what stands there after, a date past any run's clock; the change alters no behaviour a person or another program meets, the rung of `skills/implement/orchestration.md` *Orchestrator: when a work item is required* that writes the closing memo and a plan of its title and *Judgments of the run* alone.
- **Review: straight to the PR**, since the issue fixes the change and both judged clauses of *A small change* hold: the case of `apps/desktop/test/theme-controls.test.ts` fails with the change taken out on any run after 2026-12-20T09:30Z, and no format another program reads changes. The change removes, moves and narrows no test: it moves the same value in the fixture and in the cases that read it.
- **Destination: a pull request into `release/next`**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** none against #1122 and #1237; it touches none of their files.
- **Branch:** cut from `origin/release/next` at `5db719b3c` on 2026-12-20.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.64.0.
