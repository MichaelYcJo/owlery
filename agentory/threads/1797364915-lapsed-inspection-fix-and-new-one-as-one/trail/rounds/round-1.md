# Review round 1: 1797364915-lapsed-inspection-fix-and-new-one-as-one

```iadd
target: 5370e5147 against origin/release/v0.9.0
```

This is the first round, so no earlier round's coordinate was carried and every verdict below was reached at the target. Stage 1 read issue #72 with its re-triage, the diff against the merge base `28943e6eb` and the code it calls, before any record of the work item but `routing.md`. Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, the frame, `gaps.md`, `changelog.md` and the three phase records.

## Findings

### 1. The end of one way back raises "Inspection cleared again" twice, the first time before any check ran on the new head

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/came-back.ts:72`, `apps/desktop/src/renderer/view/notifications.ts:161`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wayback.test.ts` in `apps/desktop` (the probe of `## Probes`); read `apps/desktop/src/daemon/daemon-pull-request.ts:276-283`, `apps/desktop/src/daemon/pull-request-checks.ts:114`, `apps/desktop/src/shared/line-state.ts:173-179`, `apps/desktop/test/view-notifications.test.ts:74-81`
```

Why it matters: `frame/design.md` W7 promises one notification at the end of a way back, and the `add` this diff writes on `docs/product.md` *Foundation* says "the end of the way back raises one notification that names what came back". The usual path after the push raises two.

The push stage stores the pull request it viewed right after the push (`daemon-pull-request.ts:278-280`). Its own comment at `:282` says GitHub lists the checks a push starts some seconds after it. A rollup that lists no check reads `checks: "none"` (`pull-request-checks.ts:114`), and `pullRequestRow` gives that the row `pull-request`. Once the chain rests, the inspection cleared again gives the line the row `cleared` (`line-state.ts:177-178`). `wayBackEnds` reads that as the end, so the window tells it. The next read of the watch gives `pending`, the row `checks`, which is no end. The read after it gives `passed`, the row `cleared` again. The earlier lists did not end there, so `wayBackEnds` answers true a second time at the same cleared commit. The probe ran these four lists through `pullRequestNotifications` and got two notifications, after the second list and after the fourth. The case of `view-notifications.test.ts` goes from `pending` to `passed` alone, so it never meets the read that lists no check.

W7's rule reads two lists, and two lists cannot tell a way back that ended already from one that ends now. The window has to keep which cleared commit's end it told. The first notification also comes before the new head's checks ran, while `docs/product.md` names the end as the inspection cleared again and the checks passed. Whether the end waits for a check read at the pushed head, where a repository with no check would then never be told, is the fix pass's to decide, and the fix below holds the count to one either way.

The window keeps the cleared commit whose end it told for each work item, and tells an end only for a cleared commit it has not told. A case from values runs the lists of the probe, `none`, then `pending`, then `passed`, and expects one notification.

```ts
// apps/desktop/src/renderer/view/notifications.ts
// `told` is the cleared commit whose way back's end the window told, by work item's id. The caller in
// renderer.ts keeps it across the lists and takes back what the call adds. NAME NOT IN TREE: `told`.
export function pullRequestNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], inFront: number | undefined, told: Map<number, string> = new Map()): { workItemId: number; title: string; body: string }[] {
  // ...
      const cleared = workItem.cameBack?.cleared ?? null;
      if (workItem.cameBack && cleared !== null && told.get(workItem.id) !== cleared && wayBackEnds(earlier, earlier ? lineStateOf(earlier, before, sessions, paneKinds).why : null, workItem, why)) {
        told.set(workItem.id, cleared);
        return [...changed, toldOf(clearedAgainSays(workItem.cameBack))]; // the local `told` of the body is renamed `toldOf`
      }
  // ...
}
```

### 2. A way back whose new inspection is withheld or left undecided drops what came back from the line

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/came-back.ts:120`
evidence: read `apps/desktop/src/daemon/inspection-state.ts:128-132`, `apps/desktop/src/daemon/came-back.ts:119-132`, `apps/desktop/src/renderer/view/line.ts:287-289`, `apps/desktop/test/came-back.test.ts:123-125`
```

Why it matters: `frame/design.md` W11 says that where the pass or a later stage stops, the line takes the row of a stopped chain with what came back named before its sentence. The inspector is a later stage of the way back, and its verdict is the new verdict the issue asks the line to show.

A `withheld` verdict stops the chain with its reason on the line (`docs/architecture.md` *Code runs the order, the orchestrator judges*). Its verdict block is committed as the newest of `inspection.md`. `inspectionAt` then gives no inspection, since the newest block does not clear (`inspection-state.ts:132`). `cameBackAt` answers null for no inspection (`came-back.ts:120`), so the line's `told` at `line.ts:288` gets nothing and the stopped chain's sentence stands alone. The same holds for `undecided`. The case at `came-back.test.ts:123-125` pins the null for no inspection at all, which stays right. `frame/design.md` H4 says the field is null "where no inspection stands", so H4 and W11 disagree here. The fix pass owes a correction row on H4 beside the code.

Where the head holds no inspection, `cameBackAt` reads the way back from the newest earlier verdict that cleared a commit the head holds, as `clearedBefore` already reads it, with `cleared` null. A first verdict that withheld finds no earlier cleared verdict and stays null. A case of `came-back.test.ts` commits a batch after a cleared run, then a withheld run, and expects the events with `cleared` null.

```ts
// apps/desktop/src/daemon/came-back.ts, cameBackAt
export async function cameBackAt(worktree: string, directory: string, head: string, inspection: Inspection | null): Promise<CameBack | null> {
  const place = relative(worktree, directory);
  if (inspection === null) {
    // A newest verdict that withheld or left undecided stops the way back, which still runs from the commit cleared before it (W11).
    const before = await clearedBefore(worktree, place, head);
    if (before === null) return null;
    const events = (await handedBetween(worktree, place, before, head)).map(eventOf);
    return events.length === 0 ? null : { events, cleared: null };
  }
  const commit = await commitNamed(worktree, inspection.commit);
  // ... as it stands
}
```

### 3. The line says the batch waits for its pass after the pass has closed it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/line.ts:297`, `apps/desktop/src/renderer/view/came-back.ts:28`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wayback.test.ts` in `apps/desktop` (the probe of `## Probes`); read `apps/desktop/src/shared/line-state.ts:164-173`
```

Why it matters: the line tells the person that a pass is still owed when it already ran, so the person looks for a pass that will not come.

The row `lapsed` holds wherever no chain runs, no pane's stage runs and no pane works (`line-state.ts:164-173`). That is so between two `owed` stages of a pane's chain after its pass committed the closes, and for a work item whose daemon chain an end of the daemon cut before it starts again. `line.ts:297` writes `BATCH_WAITS`, "Inspection lapsed, the batch waits for its pass", whatever the closes say. The probe gave a lapsed work item whose one event reads `close: "fixed"` the text "Check records came back · Inspection lapsed, the batch waits for its pass". `frame/design.md` W6 places those words at the inspection lapsed while the batch waits for a pane. H4 carries each event's close, so the line can tell the two apart.

```ts
// apps/desktop/src/renderer/view/line.ts:297
if (why === "lapsed") return { says: "inspection", text: back === null ? INSPECTION_LAPSED : wayBackLine(back, back.events.some(({ close }) => close === "open") ? BATCH_WAITS : INSPECTION_LAPSED) };
```

A row of `view-line.test.ts`'s case of a way back gives a lapsed work item whose events are all closed, and expects "Check records came back · Inspection lapsed".

### 4. The line names nothing that came back while the way back waits for the machine or runs in a pane

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/line.ts:292`, `apps/desktop/src/renderer/view/line.ts:306`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wayback.test.ts` in `apps/desktop` (the probe of `## Probes`); read `apps/desktop/src/renderer/view/line.ts:286-306`, `docs/product.md` *Foundation*, the paragraph this diff adds
```

Why it matters: the `add` this diff writes on `docs/product.md` *Foundation* says "From the hand on, the work item's line names what came back in every state the way back passes through". The broad gate of every way back takes the machine's turn (`docs/architecture.md` *Code runs the order, the orchestrator judges*). While another heavy command holds the machine, `line.ts:292` returns `machineWaits(ahead)` before any word of what came back. The probe gave a lapsed work item with what came back and a running gate the text "Waiting for the machine (1 ahead)". The pane rows `pane-stage`, `pane` and the pane's finish fall through to `paneText` at `:306`, also without it. *Scope*'s Out keeps a pane's way back out of the daemon's run, and says the line still reads what came back. W6 lists the states and leaves these out, so the build followed W6, while the policy sentence the same diff writes says every state. Either the code names what came back in these rows, or the sentence in `docs/product.md` and `docs/product.ko.md` narrows to the rows W6 lists. The fix below takes the first.

```ts
// apps/desktop/src/renderer/view/line.ts
if (ahead !== null) return { says: "machine", text: told(machineWaits(ahead)) };
// ...
const pane = paneText(workItem, session);
return why === "pane-stage" || why === "pane" ? { ...pane, text: told(pane.text) } : pane;
```

### 5. The window asks the daemon for comment texts on every pull request, and the daemon refuses each ask

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/pull-request-comments.ts:201`
evidence: read `apps/desktop/src/renderer/pull-request-comments.ts:197-210`, `apps/desktop/src/renderer/column.ts:389-406`, `apps/desktop/src/daemon/comment-texts.ts:118-120`
```

Why it matters: the claim in `trail/phases/phase-1.md` is that the window asks for the comments' texts of a work item whose pull request holds failed checks alone. The code asks for a work item whose pull request holds no comment event, failed check or not. The diff took out the early return for a pull request with no event, and the ask at `:201` stands before `commentsFacts`. `column.ts:406` calls the part for every stored pull request. So every view of a work item with a pull request and no writing sends a `readPullRequestComments`, and the daemon answers each with the error "holds no comment by another login" (`comment-texts.ts:120`). The single slot `read` then holds that refusal, so a move to another work item and back asks again. No ask is needed where no comment event stands.

```ts
// apps/desktop/src/renderer/pull-request-comments.ts:201
if (events.length > 0 && read?.key !== key && asked?.key !== key) {
```

### 6. `apps/desktop/src/renderer/shared.ts` grew past the guide and holds the inspection sheet's drawing beside what the window's parts share

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/shared.ts:621-822`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`; read `apps/desktop/src/renderer/shared.ts:1-4`, `apps/desktop/src/renderer/shared.ts:621-822`, `apps/desktop/src/renderer/sheet.ts:11`; executed `grep -rn "backParts" apps/desktop/src/renderer`, which prints `sheet.ts` as the one caller
```

Why it matters: the notice reads "apps/desktop/src/renderer/shared.ts: 822 lines, past the guide of 800, and 819 at the merge base with origin/release/v0.9.0." The file's opening comment names its subject as what the window's parts share: the lists the window holds, its state, the connection to the daemon and the pieces every part draws with. From `RecordShown` at `:621` to the end of `backParts`, it holds the drawing of the inspection sheet: `SheetActs`, `stageKey`, `stageLine`, `stageLines`, `findingLine`, `roundPart`, `earlierList` and `backParts`. `sheet.ts` is the one caller of `backParts` and `stageKey`, so that drawing is the sheet's subject and no piece every part draws with. This diff added to it (`earlierList`). `docs/architecture.md` *Overall layout* puts each subject in a module of its own.

The cut falls at `:621`. `RecordShown` through `backParts` move to a new module `apps/desktop/src/renderer/sheet-parts.ts` that `sheet.ts` imports. `part`, `withCode`, `item`, `markPlace` and the other pieces stay in `shared.ts`, and `item` is exported for the new module. No behaviour changes, and the built-app cases of `inspection-sheet-view.test.ts` hold the drawing across the move.

### 7. The Korean `to:` of the screenshot operation still states the scene the correction row replaced

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/frame/design.md:196`
evidence: executed `git grep -n -F "다른 작업의 worktree"` and `git grep -n -F "둘째 작업의 시트"`, which print `frame/design.md:196` and no policy document of this scene; read `docs/design.ko.md:654`, `frame/plan.md` *Judgments of the run*, row 2
```

Why it matters: the second correction row of `frame/plan.md` *Judgments of the run* says the `add` on `docs/design.md` *A pull request that changes the window carries its screenshots* and its `.ko.md` edition were rewritten in place, "the `to:` and both documents". The English `to:` at `frame/design.md:192` and both documents were. The Korean `to:` at `:196` still says that the run commits the batch in one work item's worktree and the closed batch and the later inspection in another's, and that the second work item's sheet lists what came back. `docs/design.ko.md:654` holds the scene as built. A reader who applies `## Rule changes`, or checks a document against it, reads an operation whose `to:` the document does not hold, and writing it would put back the scene the build left. The search is on two phrases of the old text and is a sample: a statement of the old scene in other words would escape it.

```
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면에는 실패한 검사에서 돌아가는 길에 있는 작업과, 그 뒤 다시 합격한 작업이 있습니다.** 다른 사람이 PR에 쓴 것을 실은 장면의 작업은 실패한 검사도 실으므로, 화면 `pull-request-comments`는 댓글 옆에 검사 고르기를 그립니다. 실행은 두 화면을 하나씩 여는 동안 한 작업의 worktree에, 합격한 검수 뒤에 실패한 검사를 넘긴 묶음을 커밋하고, 이어서 그 묶음이 닫히고 뒤의 검수가 합격한 기록을 커밋합니다. 화면을 닫을 때는 둘 다 되돌립니다. 그래서 작업함에는 돌아가는 길에 있는 줄이 보이고, 다시 합격한 작업의 시트는 앞선 검수 아래에 돌아온 것을 늘어놓습니다.
```

## Confirmations

What matched: whether one action starts the fix, Done when 1. The hand writes the picked comments and then the failed checks as one batch, commits it alone and starts the chain (`apps/desktop/src/daemon/daemon-line-comments.ts:308-321`). The order owes the pass, a verifying round whatever the count, the gate and the inspector for a batch (`apps/desktop/src/daemon/chain/step.ts`, G3), and the pull request stage pushes the cleared head (`apps/desktop/src/daemon/chain/pull-request.ts`, G4). The daemon case "starts the daemon's chain on a batch of a failed check" reaches `reviewedSays(2)` after the crafter's pass (`apps/desktop/test/daemon-line-comments.test.ts:618-635`), read.

What matched: whether the sheet lists each event that came back with its fix and the cost of the extra stages, Done when 4. `earlierOf` reads the handed sections of each earlier inspection's way back (`apps/desktop/src/daemon/inspection-sheet-records.ts:156-161`), `cameBackLine` words each with its batch and its close (`apps/desktop/src/shared/inspection-sheet.ts:297-301`), and `earlierList` draws them under the existing sentence of the way back's cost (`apps/desktop/src/renderer/shared.ts:740-752`), read.

What matched: whether the decision on a fix that starts by itself stands in `docs/product.md`, Done when 5. The `add` on *Foundation* says nothing starts by itself and why, and `docs/architecture.md` keeps "No event starts an agent or a chain" with the hand as the start, read.

What matched: whether what worked before still works. `writerOf` moved from `view/line.ts` to `view/came-back.ts` with its body unchanged, and `grep -rn "writerOf" apps/desktop/src apps/desktop/test` prints only imports from the new place, executed. `handedIn` now leaves a pull request with no comment events as it is, where #71's wrote an empty list, and `withComments` already read an empty list as none, read at `apps/desktop/src/daemon/comment-events.ts:137-140`. The watch's comparison of the pull request it began from leaves `taken` out on both sides (`apps/desktop/src/daemon/daemon-pull-request.ts:462`), so only a store other than an output, a hand or a comments read keeps a read from storing, as before, read.

What matched: whether the seams the diff touches are broken by a case. The seams listed from the diff are the hand's wiring of checks into the batch, the send's count and the store's mark; the watch's store beside a hand; the chain's read of a handed check's failure and its pass to the prompt; the read of what came back at a moved head and its send with the work item; the sheet's reader's call of `handedBetween` and the cut of what it sends; the check row's box and the press's reset of picks; and the line, the lapse notification, the end notification and the summary's calls of `view/came-back.ts`. Each stands broken in the mutation runs of `trail/phases/phase-1.md`, `phase-2.md` and `phase-3.md` under the narrow tests on both sides, read as the build's claims, and none needed a run again here.

The crafter's surviving mutant of `apps/desktop/src/shared/inspection-sheet.ts`, `close === "fixed"` read as `close !== "rejected"` after `open` is taken, is equivalent over the three values `CameBackEvent.close` takes (`apps/desktop/src/shared/protocol-back-records.ts:53-58`), read.

`gaps.md` *Not verified* names this round for W10's cut between the batch's commit and the mark of `taken`. Read at `apps/desktop/src/daemon/daemon-line-comments.ts:308-321`: the mark is stored only after `commitBatch` returns, so a daemon cut between them leaves the event open. The next daemon's hand of it passes `handTakes` and meets `comment-send.ts#sendRefused`, whose `batchOpenSays` refuses while the batch holds an open section. Once the pass closes the batch, a second hand of the same event at the same head would be taken, but the chain then runs (`runsSays`) until the push moves the head and the event leaves the store, so the read holds.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` its opening comment names one subject, the pull request, with its stage, its watch and its merge, and the diff adds to that watch the store of a hand beside a read and the read of a handed check's failure.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its style with no logic, which `EXCEPTIONS` of `scripts/file-sizes.mjs` already names, and the diff adds style rules alone.

One subject: `apps/desktop/test/screenshots-views.ts` it brings each view of the screenshot run to the front, and the diff adds the import and the two spreads of the new views' file.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, executed:

- `paired` `apps/desktop/test/check-failures.test.ts:112` and `apps/desktop/test/comment-events.test.ts:103`: both cases stand. Their titles match, and they hold two units, `check-failures.ts#checksHandedIn` over failed-check events and `comment-events.ts#handedIn` over comment events. A mutant of either unit fails one of them and not the other.
- `unreached` `apps/desktop/test/screenshots.ts:12` `VIEWS`: it stands. The diff adds two views to the list, which `shots` of the same file reads and `screenshot-command.test.ts` counts through it. The `export` that no file imports predates this change.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Done when 1, 2, 3, 4 and 6 on the real path, and W13. Each is an open row of `gaps.md` *Not verified* that names the orchestrator, as `frame/plan.md` *Phases* row 3 gives it, so the open rows are no finding. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/gaps.md` *Not verified* | the orchestrator |
| Whether this change raises the rate at which `test/daemon-merge-pull-request.test.ts` "refuses, with the daemon's sentence and no gh, a work item with no branch" fails in a whole run. The case counts every call of `gh` between a press and its answer, and the phase records say a watch's `pr view` landed in that window twice and the file passed alone after each. One run of the file says nothing of a rate, so the round took none. | `apps/desktop/test/daemon-merge-pull-request.test.ts`, `gaps.md` *Not done* | the orchestrator's broad run |
| The suite at the target, which the build labels by its phase runs and no whole run. | the target | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | exit 0; four files named: `apps/desktop/src/daemon/daemon-pull-request.ts` 805 lines (799 at the base), `apps/desktop/src/renderer/index.html` 1922 (1915), `apps/desktop/src/renderer/shared.ts` 822 (819), `apps/desktop/test/screenshots-views.ts` 865 (862) |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, the script the plugin's root holds | exit 0; it refuses the seven findings of this record as open, which a fix pass's close blocks answer, and names no gate record and no inspection file, which the orchestrator's steps write; it prints no notice at the frame and no line for the `File length` key |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | exit 0; two lines, one `paired` and one `unreached`, each judged under `## Confirmations` |
| `node scripts/test-in-electron.mjs test/test_tmp_wayback.test.ts` in `apps/desktop`, a probe file of the layer `logic`, written into the worktree and removed after its one run | exit 0. Four lists of one work item cleared again with what came back, the push stage running at the old head with a failed check, then the chain rested with the new head's checks `none`, `pending` and `passed`, gave the rows `stage`, `cleared`, `checks`, `cleared`, and `pullRequestNotifications` told "Inspection cleared again after check records came back" after the second list and again after the fourth. A lapsed work item whose one event reads `fixed`, with no chain, gave "Check records came back · Inspection lapsed, the batch waits for its pass". A lapsed work item with what came back and a running gate, given one command ahead, gave "Waiting for the machine (1 ahead)". |
