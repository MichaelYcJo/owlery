# Review round 3: 1797981006-the-screenshot-run-ends-with-every-shot

```aicd
target: 6edf5c934, fixes d474f4d12..6edf5c934
```

## Findings

### 1. A case of the screenshot command fails in the merged tree, since it writes out the limit of a theme with one view fewer

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/screenshot-command.test.ts:303`, `apps/desktop/test/screenshot-command.test.ts:304`
evidence: executed `node scripts/test-in-electron.mjs test/screenshot-command.test.ts`; read `apps/desktop/test/screenshots.ts:13`, `apps/desktop/test/screenshots.ts:98`
```

Why it matters: the broad run fails on this case, so nothing merges until it is changed. The base brought the view `carry`, so a theme's case draws 190 shots and no longer 188. `drawingLimit` follows, and gives 1,010 s. The case of this work expects 1,000 s for each theme, and git merged the file with no conflict: the base's lines on 588 files and this work's lines on the limits stand apart. A screenshot run does not show it, because the case is skipped there.

The number in the case pins the count of the run's views, which is not its fact. The next view added would fail it again, although `docs/design.md` says that a view added to the run needs no change of a limit. The form below holds the same sum on counts the case writes itself. The case's first line still holds that each case draws its own shots. The file passed with it.

```ts
// apps/desktop/test/screenshot-command.test.ts, in place of the two lines that write out the limits
    // The limit of a count of shots, not of the run's own views, so a view added to the run changes no line here.
    expect([6, 18, 188].map((count) => drawingLimit(count))).toEqual([90_000, 150_000, 1_000_000]);
```

```aicd
verdict: fixed a2069b76f
answer: the case reads the limit of counts it writes itself, in the form the finding gives, so no count of the run stands in it; its file passes, 21 cases of 21.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `atRest` asks for a late frame again until 30 s have passed since it began, and only then gives up (`apps/desktop/test/screenshots-rest.ts:33`). The new case of `apps/desktop/test/screenshot-command.test.ts` has a frame come after three timers of 2 s, before the first frame, during a motion and after the last one, so it opens the window the finding named. The case of a page that draws no more frames holds the end of the wait.

```aicd
confirms: round-2#2
```
What holds: `PANES_PRINTED` asks that the cursor stand past the start of the prompt's row, and the case reads a pane whose cursor is at that start as not printed.

What matched: the message at the first view. `sayingWhatStood` keeps the wait's own words and adds the summary's sentence and its lines' marks (`apps/desktop/test/screenshots-views.ts:226`). It reads the page only where the wait failed, and says so where the page cannot be read. A case holds the three.

What matched: the resolution in `apps/desktop/test/screenshots-settle.ts`. It keeps the base's shared functions whole and puts this work's two refreshes where its own `settle` had them, after the commit and after the commit is taken back. Both views therefore press the refresh after each change of git the inbox counts.

What matched: `carry` stands at rest and whole. Its wait asks for a main button that is on, which it is only once the draft came, the fields hold a title and the repository is known, all drawn in one act (`apps/desktop/src/renderer/carry.ts`). The remote it adds after the refresh changes nothing behind the dialog: the remote holds no branch, the daemon reads its address only as it answers the draft, and the lists it sends name no remote. The view takes the remote away before the refresh of its way back. With every message to the window 1.2 s late, `settle`, `carry` and the view after them gave the same bytes 8 s after their shot, in both appearances.

What matched: the sentences of the work item after the merge and the calm run. The numbers of the frame, of `frame/questions.md`, of `gaps.md` and of the comment of `SHOT_MS` each name the count of views, the commit or the run they were read at, and hold for it: H1 says "At 97 views", and the comment says 1,000 s of the run at `e436d3f13`. No text a person reads claims a third. That a shot costs less is read from two runs under different loads, as the records say. The merge itself changed only which case expects what, which is finding 1.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how each view is brought to the front, waited for and closed, and the five lines added since round 2 are the wait of its first view.

The four lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are those rounds 1 and 2 judged, `drawn.title`, `ViewPage`, `DrawingCase` and `SHOT_MS`, and each stands for the reason given there.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 lists the views that commit to the repository's branch and press the refresh, and the ways back that do. `carry` is one of them since the merge, on its way to the front and back | `frame/design.md` *Scope* item 5 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the merged tree | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| The time of a theme with `carry` on a calm machine: 190 shots at the measured 0.8 s are about 152 s of 1,010 s, which is worked out and not measured | `frame/questions.md` Q1 | nobody owes it, since the limit stands far above it |

## Probes

`<scratch>` is the round's scratch directory. Each run was taken in a clone there at the target, in `apps/desktop`, beside other agents' runs. The clone is removed.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` | 1 failed, 20 passed: expected 1,000,000 three times and 150,000, and received 1,010,000 three times and 150,000. With finding 1's form in place: 21 passed. |
| `OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch`, over `summary`, `settle`, `carry` and `records-earlier`, with `apps/desktop/src/renderer/renderer.ts` handing on every message of the daemon 1.2 s late, and each view captured again 8 s later | The case passed, and each of the eight pairs held the same bytes. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/test/screenshots-views.ts`: 950 lines, past the guide of 800, and 930 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Four lines, judged under `## Confirmations` |
