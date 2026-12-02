# Routing: 1796252740-the-settings-case-keeps-the-dialog-open-after-a-save

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/672-the-settings-case-keeps-the-dialog-open-after-a-save |

Answered 2026-12-03 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-02 in the one batch of release 0.3.3's request, which named #579, #636, #536, #538, #544, #51, #56, #539, #550 and #57:
- to question 1, the mode: "agentic (Recommended)";
- to question 3, the merge of each work item's pull request into `release/v0.3.3` once the inspector cleared it and every check on its head passed: "release 브랜치에 머지", which delegates that merge; the merge into `main` stays the owner's;
- to whether a frame or a verification may run short real `claude` sessions on a real login: "짧은 실제 세션 허용".

The owner on 2026-11-29, in `CLAUDE.md` *Work items across sessions and machines*, of work items that can start: "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?".

The owner on 2026-12-03, after every work item of the batch had merged and #671, #672 and #673 were filed: "진행해".

#672 stood in the milestone `hardening: boundaries and edge cases`. The orchestrator takes it into release 0.3.3 because #636's first *Done when* item, ten hosted `app` jobs in a row passing `pane-links.test.ts` and `terminal-basics.test.ts`, cannot be met while this case of `terminal-basics.test.ts` fails on the hosted runner: it broke the count at nine (job 143532895857, #656 at `a29949f6`; #636's comment of 2026-12-02).

- **No frame**: the issue's *Done when* is the plan: name where the Save's answer went by a run, and have the case wait for what it reads.
- **Implementation: a crafter**, who finds the cause by a run and changes the case, or the app where the cause stands in it.
- **Review: straight to the PR, at the routing; through the review chain since the change below**: the change is expected in a test file; where the cause stands in `apps/desktop/src/`, the orchestrator reads the build's account and routes a round.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.3` at `652d060a` on 2026-12-03.

**Changed on 2026-12-03, after the build's first run:** the crafter found the cause in the app, not in the case. The Settings dialog's `close` listener (`apps/desktop/src/renderer/app-settings.ts:194-197`) clears the requests it waits on without checking whether the dialog stands open again. A late `close` event of the first Save, delivered at a frame after the dialog reopened and the second Save sent its requests, drops both answers. This was shown on the built app with the frames held (3 of 3; control 3 of 3 closed). It is the defect #328 guarded in the form's, the work item dialogs' and the records' listeners (`if (<dialog>.open) return;`). So the work changes `apps/desktop/src/`, and *Review* moves from straight to the PR to review rounds: a proofer's round reads the change of the app, and the inspection follows. This is as the row's own reason foresaw.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.47.1.
