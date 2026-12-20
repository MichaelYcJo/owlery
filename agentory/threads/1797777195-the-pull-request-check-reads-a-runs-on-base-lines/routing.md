# Routing: 1797777195-the-pull-request-check-reads-a-runs-on-base-lines

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1687-the-pull-request-check-reads-a-runs-on-base-lines |

Answered 2026-12-20 by the orchestrator, before the first edit.

## Why this way

The owner's words that lay out and run this release, in the sessions of 2026-12-20, as typed: "없는것들 순으로 마일스톤 쭉 배치해봐 그리고 이것들 먼저 끝내자" (lay the milestones out in the order of what is missing, and finish these first), "확인필요한거있으면 지금 말해줘 다 agentic으로진행하면돼" (tell me now what needs checking; run it all agentic), "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself), "다음 마일스톤 진행하자" (let's run the next milestone), and, after #1685's `inspection` check failed, "다음 마일스톤 이어서 진행하자" (let's carry on with the next milestone). The orchestrator takes these as the mode `agentic` for release 0.14.0, the merge of each work item into `release/next` by the orchestrator, and the release's merge into `main` and its tag by the orchestrator. The orchestrator filed #1687 into the release on 2026-12-20, since #1685 cannot merge while the check refuses its gate record.

- **The issue:** #1687: fix: the pull request check refuses a broad gate's run block that holds an on-base, on-base-by-hand or grew line, which the plugin's gate writes
- **No frame, and Implementation: the session**, since the issue names the place, the run block of `pr-check/lib/fields.py` and its mirror `apps/desktop/src/daemon/record-blocks.ts#RUN_BLOCK`, and the form to take, AgenticSeal 0.64.0's `lib/fields.py#RUN_BLOCK`, which the check reads for shape alone.
- **Review: through the review chain**, one finding round and the verifying round its fixes owe, since the change touches two files outside the tests, so *A small change* does not hold.
- **Destination: a pull request into `release/next`**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** before #1685, whose `inspection` check runs the check this change fixes from `release/next`.
- **Branch:** cut from `origin/release/next` at `c1e9fbace` on 2026-12-20.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.64.0.
