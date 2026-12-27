# Routing: 1798311987-the-unit-shards-stand-in-their-limit

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | the session |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | ci/2073-the-unit-shards-stand-in-their-limit |

Answered 2026-12-27 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "릴리스 PR #2070의 실패한 검사 두 개부터 해결해. unit (1)은 30분 제한을 넘겼고, app은 workflow-edit.test.ts의 S16에서 시작해 실패했어." (first solve the two failed checks of release pull request #2070: unit (1) passed its limit of 30 minutes, and app failed from S16 of workflow-edit.test.ts on), and "방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마" (the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). The orchestrator reads them as release 0.21.0 was handed over: the mode `agentic`, and the merge of the cleared pull request into `release/next` by the orchestrator. This work is the first of the two checks.

- **The issue:** #2073, filed on 2026-12-27 from that run.
- **Planning, Implementation:** the session. The issue names the places, the three figures of `.github/workflows/check.yml` and the rule of `docs/testing.md` with its Korean twin, and what stands there after.
- **Review:** through the review chain, for one finding round and what it asks. No case fails with the whole change taken out: `apps/desktop/test/check-workflow.test.ts` holds the three figures equal and the macOS jobs within five, whatever the figure is, so the rule and its figures want a reader of their own.
- **The base** is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.6.
