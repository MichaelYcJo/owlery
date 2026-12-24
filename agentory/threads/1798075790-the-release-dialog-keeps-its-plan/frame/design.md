# Design: the release dialog keeps its plan, and its lists' rows stand clear of their scroll bar

The tree as read at `12b070c3f`.

## Scope

In:

1. The dialog "Open a release" drops the plan it holds, and asks it again, where a release moved, and a move is a change of a field that is named as one (S1 to S5, `frame/plan.md` *Alternatives considered*). The naming is a function of the releases in `apps/desktop/src/renderer/view/release.ts`, which holds what the dialog says and sends from what it holds. `apps/desktop/src/renderer/release-dialog.ts` compares what it gives.
2. The press of "Hand over" while another waits is held by one thing, the button drawn off, and the second guard in the send goes (S6, `## Removes`).
3. The rows of a list inside a dialog end clear of the list's scroll bar while the list scrolls (S7 to S9), in `apps/desktop/src/renderer/index.html`.
4. The sentences that state the old comparison: the comment over it in `apps/desktop/src/renderer/release-dialog.ts`, the comment on what the dialog holds in `apps/desktop/src/renderer/view/release.ts`, the comment on the send of "Hand over" in the first file, and in `apps/desktop/test/release-dialog.test.ts` the comment of the case that keeps the plan over two reads of the milestone, which says that a new time of a close's read drops a plan.
5. The rule of item 3 in both editions of the design document (`## Rule changes`).

Out:

- What the daemon keeps and sends. It already leaves the time of a read out when it decides whether to send the lists for a close (`frame/grounding.md` F2), and the time reaches the window with the next lists sent for any other reason.
- A plan that grows old while no release moves, as where another machine makes the milestone on GitHub. The daemon reads GitHub and the remote again at the press, but where the plan shown is a refusal the press repeats it and sends nothing.
- The text fields and the boxes of a file's text that scroll inside a dialog. They hold no rows, and their own padding stands between the text and the edge.
- The lists outside a dialog.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a read that moved nothing | Given a version typed with its plan in sight, and an open or a closing release. When the lists carry a later `readAt` of its close and no other change, or the first close of a release that held none with no pull request, no merge commit and no tag. Then the plan stays in sight and the window sends no `planRelease` for it. | A case over the function for each field, and a case in the built app's window that counts the `planRelease` sent |
| S2 a close that moved | Given the same. When the release's state, its `version`, its milestone's number or title, or its close's pull request, merge commit or `tagged` changed. Then the plan held is dropped and asked again. | The same two cases, the built app's one for one such change |
| S3 a change that is no move | Given the same. When another field changed: the sentence of what the close waits for, `holdsSince` or `liftedBy`, the answers, the issues, `numberTaken` with the same `version`, or the reading of the milestone and its failure. Then the plan stays. | The case over the function |
| S4 an opening that moved | Given a version typed with its plan. When a release appeared or went, or an opening's state, `cutFrom`, milestone or stop changed. Then the plan is dropped and asked again, and an answer to the ask before it is let go, as today. | The case over the function, and the first case of `apps/desktop/test/release-dialog.test.ts`, which stands |
| S5 a field a later build adds | Given lists that carry a field this window does not name. When it changes. Then the plan stays. | The case over the function |
| S6 a second "Hand over" | Given a press of "Hand over" the daemon has not answered. When the person presses another. Then it is drawn off, and the daemon is asked nothing for it. | The case of `apps/desktop/test/release-dialog.test.ts` that presses #10 while #9 waits, seen red with the button left on |
| S7 a list that scrolls | Given a list of the dialog "Open a release" whose rows pass its height, in the dark or the light appearance. Then the last press of a row ends at least 16px, `--space-6`, before the right edge of the list's room for its rows, and the bar drawn over the list's edge covers no part of it. | A case in the built app, and the views `release`, `release-number` and `release-number-kept` of the screenshot run |
| S8 a list that fits | Given a list of a dialog whose rows fit its height. Then its rows end where they end today. | The same case in the built app |
| S9 the other lists | Given any other `ul` or `ol` of a dialog that scrolls, the list a delete names its losses in among them. Then its rows' content ends as in S7. | The case takes the lists from the page and fills them with rows |

A Mac set to show scroll bars at all times gives the bar room of its own beside the rows, and S7 is stated from the edge of the rows' room, so it reads the same there.

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: no phase reads what the other makes, and no message or file changes.

## Rule changes

- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 키보드 초점이 옮겨 간 필드와 대화 상자가 보여 주는 거절은, 대화 상자가 그것에서 벗어난 곳에 스크롤되어 있으면 발 위로 들어와 보입니다.
  to: 키보드 초점이 옮겨 간 필드와 대화 상자가 보여 주는 거절은, 대화 상자가 그것에서 벗어난 곳에 스크롤되어 있으면 발 위로 들어와 보입니다. 대화 상자 안의 목록이 스크롤되면 그 행은 시스템이 스크롤 막대를 겹쳐 그리는 가장자리보다 `--space-6`만큼 앞에서 끝나서, 막대가 행 끝의 단추나 글을 가리지 않습니다. 목록이 다 들어가면 행은 목록의 가장자리까지 닿습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A field the keyboard's focus moves to, and a refusal the dialog shows, come into sight above the foot where the dialog stands scrolled away from them.
  to: A field the keyboard's focus moves to, and a refusal the dialog shows, come into sight above the foot where the dialog stands scrolled away from them. Where a list inside a dialog scrolls, its rows end `--space-6` before the edge the system draws the scroll bar over, so the bar covers no control and no word at a row's end, and where the list fits, its rows reach its edge.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the check in the send that another press of "Hand over" waits | `apps/desktop/src/renderer/release-dialog.ts#handOver` | The press draws the rows again before it returns, with each "Hand over" off, so no press in the window reaches the check (`frame/grounding.md` F6). The button drawn off holds the fact alone, and the case of S6 holds the button |
| the list of a release's fields left out of the comparison | `apps/desktop/src/renderer/release-dialog.ts#showRelease` | The fields named as moves in `apps/desktop/src/renderer/view/release.ts` |

## What the daemon could do beyond the issue

- **Tell the window which release moved, and what moved in it.** The daemon knows each move as it writes it, so a window would compare nothing. No open issue was found that holds it. Not taken: it adds to the protocol what a comparison in the window answers.
- **Send a fresh plan by itself where the remote or GitHub changed under a plan in sight.** No open issue was found that holds it; #1728 asks the plan to say more, and not to stay fresh. Not taken: it costs reads of GitHub, which this work saves.

Amended 2026-12-24 by the orchestrator, by round 1 (`trail/rounds/round-1.md`): the *Scope* item on a plan that grows old, and the first row of `frame/plan.md` *Alternatives considered*.

Framed 2026-12-24 by framer, before the build.
