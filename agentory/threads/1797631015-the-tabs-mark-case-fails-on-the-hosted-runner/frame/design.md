# Design: the tab's mark case that fails on the hosted runner (#1581)

## Grounding

The tree as read at `99e75651e`. `<scratch>` below is the framer's scratch directory for this work item, outside the repository.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *File explorer and editor*, the bullet opening **A person edits and saves a file in the Files tab** | The edit goes when the person saves or discards it. The bullet is silent on when the unsaved mark leaves the tab "Files", so the work states that in `## Rule changes` (*Scope* item 3). |
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A job that fails in the hosted run of the release's pull request into `main` holds the release** | This work item names what produces the failure, its fix is read on the runner through a draft into `main`, and it merges into the release branch before the release does. |
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection** | The phase's run on the runner (`plan.md` *Phases*, phase 1, *Verified by*), and its bound. |
| `docs/testing.md` *The runs of a work item* | The phase's own runs: the typecheck, the test files the listing prints for the change, and the changed built-app file run slowed once. |
| `docs/testing.md` *Waits* | The case reads the mark at a state it can read, with the page's sends held, and adds no wait for a time. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A file under `apps/desktop/test` stands around 800 lines (the guide) and passes 1000 (the limit) only where the list of exceptions names it. |

**G1. What failed on the runner** (`executed`: `gh run view 50385427459 --repo MichaelYcJo/owlery --attempt 4 --log-failed`, the same with `--attempt 2`, and `gh api repos/MichaelYcJo/owlery/actions/runs/50385427459/attempts/<n>/jobs` for `<n>` 1 to 4). Run 50385427459 of `check` ran at `492611ad7`, which `origin/release/v0.10.4` holds. Its `app` job failed in attempts 2 and 4, each on one case, the U7/U13 case of `apps/desktop/test/unsaved-edit-kept.test.ts`, at line 463: `head()` read `tab: true` and `unsaved: false`, right after the file `notes.txt` was drawn with the lines the disk holds. Attempts 1 and 3 ran no case: no runner took their macOS jobs, GitHub cancelled them 15 min 1 s after they were queued, and `rerun-unstarted.yml` started the next attempt 41 s and 83 s after the cancel. The `app` job ran 9 min 44 s in attempt 2 and 10 min 54 s in attempt 4.

**G2. The view draws the tab "Files"'s mark before it draws the Files tab** (`read`: `apps/desktop/src/renderer/work-item-view.ts`). Each drawing of a work item's view draws the strip of place tabs, the unsaved mark of the tab "Files" among them, and only after that draws the place in front, the Files tab among them (`apps/desktop/src/renderer/files-view.ts`). The mark is read from the page's own edit where the page holds one, and otherwise from the daemon's lists, unless a letting go of the window's is on its way (`apps/desktop/src/renderer/file-edit.ts`, `apps/desktop/src/renderer/view/unsaved-edits.ts`).

**G3. The take-back lets the edit go and draws nothing again** (`read`: `apps/desktop/src/renderer/file-edit.ts`, `apps/desktop/src/renderer/files-view.ts`). The Files tab takes back the edit the daemon keeps inside the drawing of the view, once both the kept edit and the file's read have come. Where the kept text is the text the disk holds, the take-back makes an edit with nothing unsaved and sends the letting go to the daemon. Nothing it does draws the view again, so the strip drawn earlier in the same drawing keeps the mark the lists gave it.

**G4. The next drawing of the view comes from whatever answer comes next** (`read`: `apps/desktop/src/renderer/unsaved-edits.ts`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/renderer/files-view.ts`). The daemon's answer to the letting go draws nothing. The mark therefore leaves at the next drawing of the view: the answer to the tree's read, the daemon's lists after it let the edit go, or any other message that draws the view.

**G5. The mark stands on the tab at the drawing that takes the edit back** (`executed`: a probe in a `git clone --no-local` of `99e75651e` under `<scratch>/clone`, run as `PROBE_OUT=<scratch>/probe-order.json OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_order.test.ts` from its `apps/desktop`). The probe file was a copy of `unsaved-edit-kept.test.ts` running the U7/U13 case alone. It held the page's send of `dropUnsavedEdit` from the press of "Files" and logged each message the page took, with whether the mark stood after the page's handler. The log read: `unsavedEdit` taken, mark on; `worktreeFile` taken, the file's lines drawn, mark on; `diffFile` taken, mark on; `folder` taken, mark off. On the owner's Mac the tree's answer came after the file's and drew the mark away before the case read it. On the runner the case read `tab: true` (G1), which is what the case reads where no message draws the view between the file's drawing and its read; the order of the runner's messages was not measured, since the job's log holds none.

**G6. With the tree's read and the letting go held, the old code keeps the mark on every machine** (`executed`: the same clone, `PROBE_OUT=<scratch>/probe-red.json OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_red.test.ts`, which held the page's sends of `readFolder` and `dropUnsavedEdit`). At the file's drawing `head()` read `tab: true`, `unsaved: false`, and it read `tab: true` again 2 s later. A first probe of the same clone, `test/test_tmp_mark.test.ts`, held `dropUnsavedEdit` alone and read `tab: false` at the drawing and 2 s later, because the tree's answer still drew the view (G5).

**G7. What produces the symptom stands in the repository and is not what the issue asks to change.** The producer is the window's drawing (G2 to G6), in `apps/desktop/src/renderer/`. The issue asks to change what keeps the mark on, or the case's read where the mark's later going is the rule. G8 shows the rule is the mark's going at the act.

**G8. The rule is that the mark leaves at the act** (`read`: `git show 8afb3a80d:agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/changelog.md` and the same commit's `frame/design.md` of that directory; `gh pr view 1577` reads it merged at `8afb3a80d`). #1205's changelog says "the mark leaves the tab at that act". Its frame's U7 says "The mark leaves the tab "Files" at the person's act and not at the daemon's next lists". The comments of `apps/desktop/src/renderer/unsaved-edits.ts` and of the mark's function in `apps/desktop/src/renderer/view/unsaved-edits.ts` state the same, and hold as they stand once the work makes them true. `docs/product.md` does not state it (Policy clause row 1).

**G9. The class: each act inside the Files tab's drawing that takes the mark away** (`read`, built from what produces the defect, the drawing of G2, by listing each act of `apps/desktop/src/renderer/files-view.ts` and `apps/desktop/src/renderer/file-edit.ts` that runs inside the Files tab's drawing and changes what the mark reads). Two acts take the mark away:
- the take-back of a kept text that the disk holds (G3);
- the drop of the page's own unsaved edit where another file of the work item opens over it after "Discard" in the dialog. The opening draws the view with the edit still unsaved, and the Files tab lets the edit go only once it draws the other file's place, so the mark stays until that file's read is answered.

The other acts there change nothing the mark reads: the drop of an edit with nothing unsaved, the take-back of a kept text the disk no longer holds (it stays unsaved), the taking up of an edit kept while the tab was away, and the keeping of the edit when another place comes in front. Every other letting go of the window, at a save's answer, at an undo back to the text read and at "Discard edit and read again", draws the view again after the act already.

**G10. The hosted run's frame** (`read`: `.github/workflows/check.yml`, `.github/workflows/rerun-unstarted.yml`). A run of `check` on a pull request into `main` holds four macOS jobs, `unit` in three shards and `app`, each bounded at 30 min, after `changes` on Ubuntu. `rerun-unstarted.yml` reruns a macOS job GitHub cancelled for want of a runner, about 15 minutes after it was queued (G1 measured 15 min 1 s).

**G11. The case's file and its size** (`executed`: `wc -l`). `apps/desktop/test/unsaved-edit-kept.test.ts` holds 776 lines. The guide is 800 and the limit 1000 (`scripts/file-sizes.mjs`). The renderer files G2 to G4 name hold 310, 515, 151 and 318 lines.

## Scope

1. **The tab "Files" loses its mark at the act that lets the edit go, inside the view's drawing.** Each act of G9 that takes the mark away leaves the tab "Files" unmarked in the same drawing of the view, or in a drawing made before the page takes its next message. Rows A1 and A2 of *User scenarios & acceptance* state the results, and rows A3 and A4 state what does not change. The change adds no subject: it changes when an existing mark is drawn. So it adds no module, and it stands in the renderer files G2 to G4 name.
2. **The U7/U13 case reads the mark where the old code fails it on every machine.** It holds the page's sends that would draw the view again, the tree's read and the letting go among them, from the press of "Files" until it has read the mark, as G6 did. It releases them before it reads that the daemon keeps no edit. A case holds row A2 in the built-app layer.
3. **`docs/product.md` *File explorer and editor* and its Korean edition state when the mark leaves** (`## Rule changes`).
4. **Out of scope.** No runner GitHub fails to take, and no other case of the hosted run: issue #1517 and issue #1315 hold the built-app files' other hosted failures. No change of the daemon: its lists and its answers stay as they are. No wait for the mark in the case: `plan.md` *Alternatives considered* rejects it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 A kept text the disk holds, taken back | Given another client handed the daemon an edit of `notes.txt` whose text is the text the disk holds, and the tab "Files" carries the mark from the lists. When the person presses "Files" and the tab draws `notes.txt` with the kept text. Then the tab "Files" carries no mark at that drawing, before the daemon answers the letting go, before its next lists and before the tree's read is answered. | The U7/U13 case of `apps/desktop/test/unsaved-edit-kept.test.ts`, with its sends held (*Scope* item 2), shown red against `99e75651e` by `agentic red`. |
| A2 Discard in the dialog before another file | Given the Files tab holds an unsaved edit of `notes.txt`. When the person presses another file of the tree and then "Discard" in the dialog. Then the tab "Files" carries no mark before that file's read is answered. | A built-app case that holds the page's sends that would draw the view again, the other file's read and the letting go among them, from the press of "Discard" until it has read the mark, shown red against `99e75651e` by `agentic red`. |
| A3 A kept text the disk does not hold | Given the daemon keeps an edit whose text differs from the disk, or whose file changed on disk. When the tab takes it back. Then the tab "Files" keeps its mark and the file opens unsaved, as before. | The existing U1 and U4 cases of `apps/desktop/test/unsaved-edit-kept.test.ts`. |
| A4 A daemon of an earlier build | Given a daemon that does not know a hand-over. Then the mark follows the page's own edit alone, as before. | The existing U11 case of `apps/desktop/test/unsaved-edit-kept.test.ts`. |
| A5 The hosted runner | Given the branch's head on GitHub's macOS runner. When the `app` job of a draft pull request into `main` runs. Then the U7/U13 case passes. | The orchestrator's run of `plan.md` *Phases*, phase 1. |

## User flow

The work changes no flow a user follows: the same presses give the same screens, and the mark leaves the tab at the act where it used to leave at the next drawing.

## What the daemon could do beyond the issue

- **Name the case's order of messages in a hosted failure.** The daemon sees each message the page takes. A built-app case that fails could print the messages the page took between its last act and its read, as G5's probe did, so one failed hosted job names the order that produced it. Issue #1315 and issue #1517 hold traces of built-app cases, and the part belongs with them.
- **Open the work item for a held release itself.** The daemon reads each check of the release's pull request. Where a case fails the `app` job in two attempts that ran, it could make the work item `docs/testing.md` asks for, with the failing lines of the job's log. That is a feature beyond this issue.
- **Say how long the macOS jobs waited for a runner.** Each no-runner attempt cost 15 minutes in G1. The daemon could show that wait on the release's pull request, so a person reads the hosted run's time apart from the suite's.

## Data & interfaces

The work has no handover: one phase, and no format, field or interface that another program or a later phase reads.

## Rule changes

- change
  file: docs/product.md
  section: File explorer and editor
  from: The edit goes when the person saves or discards it, and with a work item that is archived or deleted.
  to: The edit goes when the person saves or discards it, or undoes it back to the text the file holds, and with a work item that is archived or deleted. A kept text that is the text the file holds goes as the Files tab takes it back. The unsaved mark leaves the tab "Files" at each of these acts, and not at the daemon's next lists.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 고친 것은 사람이 저장하거나 버릴 때, 그리고 작업 항목을 보관하거나 삭제할 때 함께 사라집니다.
  to: 고친 것은 사람이 저장하거나 버리거나 파일이 담은 글로 되돌릴 때, 그리고 작업 항목을 보관하거나 삭제할 때 함께 사라집니다. 데몬이 보관한 글이 파일이 담은 글과 같으면 Files 탭이 그것을 되찾을 때 사라집니다. 저장하지 않았다는 표시는 그 각각의 순간에 탭 "Files"에서 사라지고, 데몬이 다음 목록을 보낼 때까지 남지 않습니다.

## Removes

- nothing
  why: the work changes when the mark is drawn and adds holds to a case; it takes no code, case or sentence out of the tree.

Framed 2026-12-19 by framer, before the build.
