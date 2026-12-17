# Design: on the hosted macOS runner the card's edge beside a dialog's foot is out of sight in every dialog (#1416)

## Grounding

The tree as read at `59a1f079e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A case holds on GitHub's runner as it holds on the owner's Mac** | The case reads no fact of the machine it runs on that its own fact does not name. The number of the screen's pixels to a point is such a fact, so the case's reading changes (*Scope* item 1) and the drawing does not. `## Rule changes` adds this case to the paragraph's instances. |
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection** | The hosted read is a draft pull request into `main` that the orchestrator opens, runs and closes unmerged, before the inspection; the frame states the bound on its reruns (*Scope* item 5); the case's failure names what it read (*Scope* item 3). |
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A job that fails in the hosted run of the release's pull request into `main` holds the release** | This work item merges into the release branch before the release does, and the release's pull request runs `check` again at that merge, which is where the issue's third *Done when* item is first read. |
| `docs/testing.md` *The runs of a work item* | The phase runs `dialog-foot.test.ts` alone, at full speed and slowed once, since it changes a case of the layer `app`; it changes nothing the built app is built from, so it runs no batch of the built-app files. |
| `docs/design.md` *Components and their states*, the row "A dialog" | The dialog's form, its card with `--card-edge`, is unchanged; the work changes no file under `apps/desktop/src`. |

**G1. The failure on the runner** (executed). `gh run view 49974034950 --attempt 1 --log-failed` and `gh run view 49974034950 --log-failed` (attempt 2), the `app` job of pull request #1415: in each attempt the one failed case is the first case of `apps/desktop/test/dialog-foot.test.ts`, and its diff prints `"edge": false` for each of the 27 dialogs the case listed, with `scrolls`, `foot`, `wholeAtTop`, `roomAbove`, `wholeAtEnd`, `ground` and `lastAbove` true for each.

**G2. What the case reads, and what the drawing leaves** (read). The case's `edge` reading in `apps/desktop/test/dialog-foot.test.ts` asks which element stands at three points, `document.elementFromPoint`, at the top of the dialog's scroll: half a point inside the card's left side and half a point inside its right side, both at the foot's middle height, and half a point inside its lower side under the foot's middle. It expects no point to stand on the foot or on a part of it. The foot's rule in `apps/desktop/src/renderer/index.html`, the one whose comment opens "A dialog's foot", stops the foot one point short of the card's left, right and lower side, so the card's edge (`--card-edge`, `inset 0 0 0 1px` in every theme of `apps/desktop/src/renderer/themes.css`) stays drawn there.

**G3. What produces the symptom: the case's points, hit-tested on a page of one pixel to the point** (executed). In a clone of the worktree at `59a1f079e` in the framer's scratch directory, with its dependencies installed, `apps/desktop/test/built-app.ts` was given the probe's extra switches for the app's start, and a probe file of the `app` layer measured each dialog in the case's window for `edge`:

```
PROBE_ARGS=<switches> PROBE_OUT=<file> OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_edge.test.ts
```

run in `<clone>/apps/desktop`, `<clone>` being the clone, `<file>` a file of the scratch directory, and `<switches>` empty or Chromium's `--force-device-scale-factor=1`.

- With no switch the page stood at two pixels to the point (`devicePixelRatio` 2). No point of the case stood on the foot in any of the 27 dialogs.
- With `--force-device-scale-factor=1` the page stood at one pixel to the point. The point inside the card's left side stood on the foot in each of the 27 dialogs, and the right and the lower point did not. This is G1's result, for the same 27 dialogs.
- The boxes were the same at both: for the dialogs 460 points wide the card's left at 385 and the foot's left at 386, the card's lower side at 126 and the foot's at 125.
- A sweep along the foot's middle height, at one pixel to the point: the points 0.25, 0.49, 0.5, 0.51, 0.75 and 1 inside the card's left stood on the foot. At two pixels to the point the points up to 0.5 inside stood on the dialog, and 0.51 and further on the foot. So the engine answers a point that lies inside a device pixel with what stands at that pixel's far edge. At one pixel to the point every point inside the card's one-point edge is answered with the foot; at two pixels to the point a point up to half a point inside is answered with the card.
- The right point stood on the dialog's scroll bar, which the hit test gives as the dialog: on this Mac the bar takes 15 points of the dialog's width (`offsetWidth - clientWidth`), and the foot ended 16 points inside the card's right side. In `discard-edit-dialog` and `close-pane-dialog`, which did not scroll in that window, the bar took no width and the foot ended one point inside the card's right side.

**G4. What a person sees: the edge is drawn in sight at both scales** (executed). The same probe captured the window's pixels with Electron's `webContents.capturePage` while each dialog stood open, in the theme the suite's app starts in. At one pixel to the point, at the foot's middle height, the card's leftmost column read `2c2b2d`, the colour that column read 30 points from the card's top, and the foot's ground `1c1c1e` began one pixel in. Under the foot, the card's lowest row read `2c2b2d`. At two pixels to the point the same held, two pixels wide. So the card's edge stands in sight beside and under the foot at one pixel to the point, and what produces the symptom is the case's reading and not the drawing.

**G5. The hosted runner's pixels to the point** (unverified). No run on the hosted runner has read the page's `devicePixelRatio`; G1's failure matches G3's run at one pixel to the point in every dialog and every field. `frame/questions.md` Q1 holds it, and the orchestrator's draft of *Scope* item 5 answers it.

**G6. The class of the defect: every point a case hit-tests** (executed). `git grep -n -E 'elementFromPoint|elementsFromPoint'` at `59a1f079e` lists the calls in `apps/desktop/test/pane-links.test.ts`, `apps/desktop/test/line-comments-view.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/built-app-presses.ts` and `apps/desktop/test/dialog-foot.test.ts`, and no call outside `apps/desktop/test/`. Read point by point, only the three points of `edge` stand within one point of a box the case expects not to find there. The others stand at the middle of their element or of a cell of the terminal, two points inside their element's own right side (`line-comments-view.test.ts`), four points above the foot's first button inside the foot (`roomAbove` of `dialog-foot.test.ts`), or at the middle of the field (`dialog-foot.test.ts`, the second case). A press at a point a case names (`built-app-presses.ts`, `along`) stands at the offset the case gives, and no case of the tree gives an offset under one point (`git grep -n -E '\b(x|y): -?0\.[0-9]' -- apps/desktop/test` printed none).

**G7. The work item's own pull request runs no `app` job** (read). In `.github/workflows/check.yml` the jobs `unit` and `app` run only where the pull request's base is `main`, and the workflow starts from pull request events alone, with no `workflow_dispatch`. A hosted run of this work item's head is a draft pull request into `main`, as the second clause of the table states. Such a run takes four macOS jobs, the three `unit` shards and `app`, as #1415's checks listed them (`gh pr checks 1415`, executed).

**G8. The case lists the dialogs from the page** (read). The first case of `apps/desktop/test/dialog-foot.test.ts` lists every `<dialog>` the page holds, so a dialog another work item adds is read with no edit. G1 and G3 list the same 27 dialog ids.

**G9. The test file's size** (executed). `wc -l apps/desktop/test/dialog-foot.test.ts` printed 296 at `59a1f079e`, under the guide of 800 lines in `scripts/file-sizes.mjs`.

**G10. The limit outside the repository that bounds the draft's runs.** The draft's run waits while GitHub gives the account's macOS jobs to other runs: `CLAUDE.md` *Framing and research* names five macOS jobs at once from #1070 (read; not read from GitHub's settings, so unverified, answered by the orchestrator where a run queues). The bound of *Scope* item 5 counts runs and not time, so the limit lengthens the wait and leaves the bound as it stands.

## Scope

In:

1. **The case reads the card's edge from the boxes.** The `edge` reading of the first case of `apps/desktop/test/dialog-foot.test.ts` reads, for each dialog, at the top of its scroll in the window the case already sets for `edge`, the box of the foot and the box of each element inside the foot that has one. Each stands at least the card edge's width inside the card's left side, its right side and its lower side. It asks the page no question whose answer turns on the screen's pixels to the point (S1, S2).
2. **The edge's width is the dialog's own.** The width the reading asks for is the spread of the dialog's inset shadow as the page computes the dialog's `box-shadow`, which `--card-edge` sets, so a theme whose edge is wider than the gap the foot's rule leaves fails the case (S4).
3. **A failure names what it read.** Where the reading fails, the case's failure names, for each dialog where it fails, the side, the element whose box reaches into the edge, and how far inside the card's side that box stands, as the second clause of `## Grounding` asks (S3).
4. **The rule's instance.** The build writes the operations of `## Rule changes` into `docs/testing.md` and `docs/testing.ko.md`.
5. **The hosted read, the orchestrator's.** Before the inspection, the orchestrator opens a draft pull request into `main` whose head branch holds the work item's head and, on top of it, one commit that adds the probe file `test_tmp_1416_scale.test.ts` to `apps/desktop/test/`. The framer wrote that file in its scratch directory; it fails nothing and prints one line that opens `PROBE-1416 `, holding the page's `devicePixelRatio`, the displays' scale factors and, for each dialog, what stood at each of the old reading's three points. The orchestrator reads that line and the result of `dialog-foot.test.ts` in the draft's `app` job (S1, S5), closes the draft unmerged, and deletes its head branch. The bound: one run of the `app` job, and one more only where that run did not run both files to their end, as when no runner took it or its install failed. A failure in another file of that run is read as that file's and asks no rerun. The case's old reading failed in both hosted runs that ran it (G1), so one run of the new reading is read as the runner's answer. The probe commit stays off the work item's branch.

Out:

- **The drawing.** The foot's rule in `apps/desktop/src/renderer/index.html` and `--card-edge` stay as they are: G4 shows the edge drawn in sight at both scales. A wider gap to pass the case is `rejected` in `frame/plan.md` *Alternatives considered*.
- **The case's other readings.** `scrolls`, `foot`, `wholeAtTop`, `roomAbove`, `wholeAtEnd`, `ground` and `lastAbove` held on the runner (G1), and G6 finds no point of theirs within one point of a box they expect not to find.
- **The scroll bar over the card's right edge.** Where macOS shows scroll bars at all times, the dialog's bar stands over the card's right edge at every height of the dialog, beside the foot and above it (G3). That is the engine's bar of a box that scrolls, not the foot's doing, and no issue asks for it.
- **A run of the suite at one pixel to the point on the owner's Mac.** A switch that starts the built app at one pixel to the point would have shown this failure before the release's pull request (G3). It is a mechanism of the suite, whose saving `CLAUDE.md` *Work items across sessions and machines* asks to be measured before it is built, so the framer drafted it as a follow-up issue.

## What the daemon could do beyond the issue

- **Beyond the scope.** The daemon reads each check run of a pull request and each work item's broad gate record. It could tell, in the release's view, that a case failed in the hosted `app` job of the release's pull request while every work item's gate passed it, and say that the failure stands on the runner alone, beside the run's link. The person would then read a failure of this kind as a difference of the runner before opening the log.
- **Beyond the scope.** The daemon could keep, from each hosted run it reads, the runner's display facts that a case's probe printed, such as the pixels to the point and whether scroll bars show, so the next frame of a hosted-only failure reads them from the record and not from a new run.
- Neither part is cheap inside this issue's scope; no part of this section is inside it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The runner | Given the hosted macOS runner, when the `app` job runs `apps/desktop/test/dialog-foot.test.ts` at the work item's head, then the first case passes. | The draft of *Scope* item 5, read by the orchestrator. |
| S2 Either scale | Given the built app at two pixels to the point and at one, when the first case runs, then `edge` holds for every dialog the page lists. | The phase's run of the file on the owner's Mac, and its run with the app at one pixel to the point in the crafter's scratch clone, by G3's method. |
| S3 A foot that reaches into the edge | Given the foot's rule changed so that the foot reaches the card's left side, or its right side, or its lower side, when the first case runs at either scale, then it fails, and its failure names each dialog, the side, the element and how far inside the card's side its box stands. | Seen red by the crafter against each of the three breaks. Where the dialog's scroll bar takes width, the foot cannot reach the card's right side, so the right break fails the case in the dialogs whose bar takes none (G3). |
| S4 A wider edge | Given `--card-edge` two points wide in the theme the suite's app starts in, with the foot's gap of one point, when the first case runs, then it fails. | Seen red by the crafter with the token changed. |
| S5 What made `edge` false, named on the runner | Given the old reading's points on the hosted runner, when the probe runs in the draft's `app` job, then its line names the page's pixels to the point and which of the three points stood on the foot. | The line opening `PROBE-1416 ` in the draft's `app` job log, read by the orchestrator; Q1 of `frame/questions.md`. |
| S6 The release's `app` job | Given this work item merged into the release branch, when the release's pull request into `main` runs `check` again, then its `app` job passes `dialog-foot.test.ts`. | The release's pull request's `check` run, read by the orchestrator of the release after this work item merges. |
| S7 Nothing a person sees changes | Given any dialog at any scale, then it is drawn as at `59a1f079e`. | The diff touches no file under `apps/desktop/src`, read by the proofer. |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: one phase builds it, and no other program or person reads what it writes other than the case's failure, whose content S3 states.

## Rule changes

- change
  file: docs/testing.md
  section: `check` on GitHub
  from: Issue #295 was a case of the same kind in release 0.0.5, eight shapes of `gh` in series near a limit of 60 s.
  to: Issue #295 was a case of the same kind in release 0.0.5, eight shapes of `gh` in series near a limit of 60 s. In release 0.10.0 the case of `dialog-foot.test.ts` that reads the card's edge beside a dialog's foot asked what stood at a point half a point inside the card's side, where the foot begins one point inside it. On a page of two pixels to the point that point stood on the card, and on a page of one pixel to the point it stood on the foot, as the app started at one pixel to the point on the owner's Mac showed on 2026-12-17. The case failed both `app` jobs of pull request #1415 on the runner (issue #1416), and now reads the edge from the boxes of the card and the foot.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: 릴리스 0.0.5의 이슈 #295도 같은 종류였습니다. 60초 한계 가까이에서 `gh`의 모양 여덟 개를 차례로 돌린 테스트였습니다.
  to: 릴리스 0.0.5의 이슈 #295도 같은 종류였습니다. 60초 한계 가까이에서 `gh`의 모양 여덟 개를 차례로 돌린 테스트였습니다. 릴리스 0.10.0에서 `dialog-foot.test.ts`의 테스트 가운데 대화상자 아래쪽 줄 옆의 카드 테두리를 읽는 테스트는, 카드 가장자리에서 반 포인트 안쪽의 점에 무엇이 있는지 물었습니다. 아래쪽 줄은 그 가장자리에서 한 포인트 안쪽에서 시작합니다. 한 포인트가 두 픽셀인 화면에서는 그 점이 카드 위에 있었고, 한 포인트가 한 픽셀인 화면에서는 아래쪽 줄 위에 있었습니다. 2026-12-17에 소유자의 Mac에서 앱을 한 포인트에 한 픽셀로 띄워 확인한 결과입니다. 이 테스트는 PR #1415의 `app` 작업 두 번 모두에서 러너에서 실패했고(이슈 #1416), 이제 카드와 아래쪽 줄의 상자로 테두리를 읽습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The reading of the card's edge by what stands at three points half a point inside the card | `apps/desktop/test/dialog-foot.test.ts#edge` | The same case's reading of *Scope* items 1 and 2 holds what it held, that the foot and its parts stop short of the card's edge beside and under the foot, at both scales (S2, S3, S4). |

Framed 2026-12-17 by framer, before the build.
