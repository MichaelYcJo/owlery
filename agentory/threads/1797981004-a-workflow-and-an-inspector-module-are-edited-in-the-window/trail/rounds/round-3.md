# Review round 3: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

```aicd
target: e3a3d3d7d, fixes 067f6247a..e3a3d3d7d
```

## Findings

### 1. The merge left the screenshot command's test expecting one view fewer than the run holds, and the test fails

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/screenshot-command.test.ts:245`
evidence: executed `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` in `apps/desktop` at e3a3d3d7d: exit 1, "expected [ …(594) ] to have a length of 588 but got 594"
```

This work added the view `workflow-edit` and #139 added the view `carry`. Each adds six shots over the three themes and two appearances, and each branch raised the same four numbers of the test from the same old values to the same new ones. Git saw one identical change and merged it with no conflict, so one of the two views is missing from the count: 588 where the run holds 594, and the first shot of a release's proposal at 570 where it stands at 576. The lists of names in the same case hold both views. The code is right, and the case's numbers are wrong, so the broad run would fail on this file.

With the four numbers below, all nine cases of the file passed in a clone at the target.

```ts
    expect(all).toHaveLength(594);
    expect(new Set(all.map((shot) => shot.file)).size).toBe(594);
    // The shots of a release's proposal stand after every other shot of every theme and appearance.
    expect(all[575]).toEqual({ theme: "desk", appearance: "light", view: "update-waits", file: "desk-light-update-waits.png" });
```

In the line after them, `all.slice(570)` becomes `all.slice(576)`.

```aicd
verdict: fixed ec597f594
answer: the two counts are 594, and the proposal shots start at 576, so the case counts both views; its file passes, nine cases of nine.
```

## Confirmations

What matched: the three resolutions. Compared word by word against the merge base, each file holds what this work added and what #139 added, and nothing else: `workflowDrafts` and `carry` in the handlers' table and in what is wired to it, and in `apps/desktop/test/screenshots.ts` both views in `VIEWS` and both phrases in the sentence over it.

What matched: the other files both sides changed. In `daemon-parts.ts`, `daemon.ts`, `renderer.ts`, `index.html`, `protocol.ts`, `docs/design.md` and `docs/design.ko.md`, the merge holds the lines of each side's change unaltered. `screenshot-command.test.ts` is the one where the two sides made the same change, which is finding 1.

What matched: where the two works meet in the window. The dialogs of the settle and of the carry take the one hold `draws`, which this work moved to `apps/desktop/src/renderer/draws.ts` unchanged, and the hold for an open menu is asked of the Files tab alone (`fileDraws`). Each answer or refusal of a carry and of a reading is taken by the id of its own request. Both dialogs are modal, and neither writes to a work item's file.

What matched: the order of the screenshot run. `workflow-edit` stands after `file-held` and `carry` after `settle`, in `VIEWS` and in the sentence over it. The carry's view takes back its commit and its remote as it leaves.

What matched: the documents and this work's records. The row of what a save changes and the row of the carry's dialog stand apart in both editions of `docs/design.md`, and neither speaks of the other's subject. #139 changed how a decision is carried, which no sentence of this work states. The row of #139 in `frame/plan.md` *Overlap with the release* foresaw the meeting places and dates its reading. The closed row of the menu's run in `gaps.md` names the commit it ran at, and the merge changed neither `apps/desktop/src/renderer/draws.ts` nor `apps/desktop/src/renderer/files-view.ts`, which hold the draw while the menu is open.

One subject: `apps/desktop/src/renderer/index.html` this work's part of it is still the 20 lines round 1 read, and it holds the page's markup and style with no logic.

The two lines of `case-candidates.mjs`, `EditView` and `VIEWS`, are those of the earlier rounds. They name no case, and both stand.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck on the merged tree | `gaps.md` `## Not verified` | the orchestrator's broad run |
| The screenshot run at the target, 198 files at exit 0 for one theme, and the comparison of the two `workflow-edit` shots, which the orchestrator reports and this round did not repeat | `screenshots/` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` in `apps/desktop`, at the target | One case failed of nine, as finding 1 says. |
| The same in a clone at the target, with the four numbers of finding 1 | Nine cases passed. |
| A script that lists, word by word, what each side changed from the merge base and what the merge changed from each side, over the files both sides changed | The same changes in each file but `screenshot-command.test.ts`, where the four numbers were changed the same way by both. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `apps/desktop/src/renderer/index.html` alone, 2142 lines from 2122. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Printed `EditView` and `VIEWS`. |
