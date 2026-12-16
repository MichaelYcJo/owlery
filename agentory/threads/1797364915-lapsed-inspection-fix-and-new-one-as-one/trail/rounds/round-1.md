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

```iadd
verdict: fixed fec29617f
answer: The window now keeps, in `held.wayBacksTold` of `apps/desktop/src/renderer/shared.ts`, the cleared commit of the last way back's end it found for each work item, and `renderer.ts` hands it to `notifications.ts#pullRequestNotifications` as its new parameter `endsTold`. The call records an end before it leaves out a muted work item or the one in front, tells "Inspection cleared again" only for a cleared commit not recorded, and where the end at that cleared commit was recorded already tells neither it nor the pull request's "Finished" (W7's "no pull request notification for the same change"); `a1acaafc4` then dropped a test of the cleared commit that `wayBackEnds` already makes. Decision taken on the finding's open question: the end is still told at the first list that ends it, as W7's rows 17 and 18 place it, since a read that lists no check cannot be told from a repository with no check, so the count is one and, right after a push, the one notification can come before the new head's checks are listed; a check that then fails at the new head says "Check failed" as before. The case "raises one notification for a way back whose new head GitHub first lists with no check..." of `apps/desktop/test/view-notifications.test.ts` runs the probe's lists `none`, `pending`, `passed` with one map and a muted end, seen red with `agentic red --from 28dba29d9` (`agentic red: red (exit 1 with the paths as 28dba29d9 holds them, exit 0 at HEAD ac4ef2a4e ...)`, the third list told again). Mutation of `notifications.ts` under `view-notifications.test.ts`, `view-line.test.ts`, `view-line-state.test.ts` and `view-inspection.test.ts`: dropping the `endsTold.get` test, dropping the record, recording only an unmuted end and letting a recorded end fall through to the finish were each red on that case; two survived and are equivalent: `cleared !== null` in the reading of `ending`, which `a1acaafc4` then removed since `wayBackEnds` answers true only where `cameBack.cleared` is a string, and `workItem.cameBack &&` in `ends`, which the same fact makes always true and which the typecheck needs. The seam of `renderer.ts` handing `held.wayBacksTold` is held by no case, since no built-app case reads a way back's notifications across lists; it is a new argument of a call and no split or narrowing of the table's seam row. Not a unit by `skills/implement/fix-pass.md`: the parameter and the field of `held` are new names inside parts the tree holds, and the frame names the notifications' module (*Scope* item 6). Frame statement HEAD now contradicts: `frame/design.md` W7 reads the end from two lists alone; named for a correction row in the hand-back.
location: `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/renderer/shared.ts`, `apps/desktop/test/view-notifications.test.ts`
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

```iadd
verdict: fixed e3e9e8a48
answer: Where no inspection stands, `cameBackAt` now reads the handed sections a commit added after the commit that `clearedBefore` gives, the newest of the verdicts before the newest that cleared a commit the head holds, with `cleared` null, and null where no such verdict stands or nothing was handed; its docstring and that of `WorkItem.cameBack` in `apps/desktop/src/shared/protocol-work-item.ts` say so. The line then names what came back before the stopped chain's sentence through the `stopped` row, which `view-line.test.ts` already holds. The case "lists, where the newest verdict withheld or left undecided..." of `apps/desktop/test/came-back.test.ts` commits a withheld run on a way back that handed nothing (null), a batch, then a withheld and an undecided run (the events, `cleared` null), and a first verdict that withheld (null); seen red with `agentic red --from fec29617f` (`agentic red: red (exit 1 with the paths as fec29617f holds them, exit 0 at HEAD ac4ef2a4e ...)`, failing line `withheld reason: The check still fails.: expected null to deeply equal { events: [ ... ], cleared: null }`); the null of a way back that handed nothing was added in `380f7f2ed`. Mutation of `came-back.ts` under `came-back.test.ts`: dropping the guard of a null `from`, dropping the null of no event, the old early return and reading the way back from `from` to `from` were all red, none survived. This contradicts `frame/design.md` H4's "null ... where no inspection stands"; the texts for a correction row and for H4 rewritten in place are in the crafter's hand-back, and `frame/design.md` is left to the orchestrator.
location: `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/test/came-back.test.ts`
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

```iadd
verdict: fixed 666462a68
answer: A lapsed line on a way back says "Inspection lapsed, the batch waits for its pass" while a handed section stands open and "Inspection lapsed" once each is closed, in `apps/desktop/src/renderer/view/line.ts#lineText`, whose docstring says so; `BATCH_WAITS` in `view/came-back.ts` is unchanged. The case "names what came back before the wait for the machine..." of `apps/desktop/test/view-line.test.ts` holds a lapse whose events are fixed and rejected and one with an event open. Mutation of `line.ts` under `view-line.test.ts`, `view-came-back.test.ts` and `view-line-state.test.ts`: `BATCH_WAITS` whatever the closes, and `every` in place of `some`, were each red on that case's lines of the lapse.
location: `apps/desktop/test/view-line.test.ts`
```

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

```iadd
verdict: fixed 666462a68
answer: `lineText` names what came back before "Waiting for the machine" and before what a pane says on the rows `pane-stage` and `pane`, the pane's waiting, working and finished states among them, as the fix proposed, and the docstring lists them. Class, listed from the rows `line-state.ts#lineState` gives and the fall-through of `lineText`: the rows that now carry what came back are `stopped`, the machine's wait, `stage`, `between`, `lapsed`, `pane-stage`, `pane`, `checks` and `cleared`; the rows left as they were are `question`, `batch` and `request`, which put the person's question first, `took`, the daemon's sentence on another work item's commit, `wrote` and `check`, which name a new thing on the pull request (W6 keeps a new failure's words), `merged` and `closed`, after the pull request leaves, `reviewed`, no inspection's way back, and a row this build has no words for, which a new assertion holds as saying the pane's words alone. The case "names what came back before the wait for the machine..." holds the machine's wait, a pane's stage and a working and a waiting pane; seen red with `agentic red --from e3e9e8a48` (`agentic red: red (exit 1 with the paths as e3e9e8a48 holds them, exit 0 at HEAD ac4ef2a4e ...)`, failing on the machine's line), and each guard was seen red by its own mutant of `line.ts`: the machine's `told` dropped, the pane rows' `told` dropped, `pane-stage` alone, `pane` alone and `true` for every fall-through row, all red, none survived. `frame/design.md` W6 lists fewer states than HEAD names; named for a correction row in the hand-back. `docs/product.md` and `docs/product.ko.md` *Foundation*'s "in every state the way back passes through" stands as written. The `changelog.md` bullet of the line was rewritten in `5bd8458cf`.
location: `apps/desktop/test/view-line.test.ts`, `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/changelog.md`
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

```iadd
verdict: fixed ac4ef2a4e
answer: `showPullRequestComments` asks for the texts only where an event stands, with the fix as proposed and its docstring corrected. The built-app case "makes the line wait naming who wrote..." of `apps/desktop/test/pull-request-comments-view.test.ts` now opens the view of the work item while its pull request holds no event and counts no `readPullRequestComments`; seen red in a clone of the branch, since a built-app run rebuilds `apps/desktop/dist`, with `OWLERY_BACKGROUND=1 agentic red --timeout 1500 --from ac4ef2a4e~1 --tests "node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts -t 'makes the line wait naming who wrote'" src/renderer/pull-request-comments.ts` (`agentic red: red (exit 1 with the paths as 666462a6 holds them, exit 0 at HEAD a1acaafc ...)`, failing at `pull-request-comments-view.test.ts:116`, `expected 1 to be +0`), which is the one guard the fix adds, so no mutation run was owed beyond it. The sentence of `trail/phases/phase-1.md` under `## What this phase found` that the window asks for the texts of a pull request holding failed checks alone was false of its own commit too, since the ask stood for every pull request; it is a phase record, so it stays as it reads and is named here.
location: `apps/desktop/test/pull-request-comments-view.test.ts`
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

```iadd
verdict: fixed e3d9dca22
answer: The drawing of the sheet's parts, `RecordShown`, `SheetActs`, `stageKey`, `stageLine`, `stageLines`, `findingLine`, `roundPart`, `earlierList` and `backParts`, moved from `apps/desktop/src/renderer/shared.ts` into `apps/desktop/src/renderer/sheet.ts`, its one caller, and no new module was made: that cut reads better, since `sheet.ts`'s subject is the sheet of a work item's view and a new path would be a unit no frame line names (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*). `shared.ts` exports `item`, `listOf` and `opener`, drops the imports the moved code alone used, and stands at 619 lines; `sheet.ts` stands at 379. A diff of the moved text at `e3d9dca22~1` against `sheet.ts` at HEAD differs in the four dropped `export` words alone; the comments of `sheet.ts` that cited `./shared` for `backParts` and `stageKey` were corrected. Census: `git grep -n "backParts"` prints `sheet.ts` alone; `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` no longer names `shared.ts` and names `apps/desktop/test/view-line.test.ts` at 812 lines, grown past the guide by this pass's case of finding 4, which still holds the cases of `view/line.ts` alone. A move adds no behaviour and no case was written for it; the existing built-app cases at the new place passed in the run of the 55 built-app files below. The seams the split touches were broken with `agentic mutate src/renderer/sheet.ts` in a clone under `OWLERY_BACKGROUND=1`: `sheet.ts#showBack`'s call of `backParts` fed a sentence in place of the sheet, red under `test/inspection-sheet-view.test.ts`; `earlierList`'s call of `shared.ts#item` taken out, and `stageLines`' call of `shared.ts#listOf` taken out, both red there; `findingLine`'s call of `shared.ts#opener` taken out, which `inspection-sheet-view.test.ts` left green and `test/diff-view.test.ts` "opens a finding's place, by pointer and by keyboard..." turned red. Two mutants of class names survived under `inspection-sheet-view.test.ts` alone: the class `columns` of the stages' head row emptied is red under `test/approval-line.test.ts` "makes each place of the view that has started a button...", which reads `#back .stages .columns`; the class `came-back-event` emptied is equivalent, since no style rule of `index.html`, no script and no case names that class (`grep -rn came-back-event apps/desktop/src/renderer/index.html apps/desktop/test` prints nothing). The round's own confirmation cites `apps/desktop/src/renderer/shared.ts:740-752` for `earlierList`, and `trail/phases/phase-3.md` cites `shared.ts#earlierList`; HEAD holds it in `sheet.ts`, and both records stay as they read.
location: `apps/desktop/src/renderer/sheet.ts`
```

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

```iadd
verdict: fixed 28dba29d9
answer: The orchestrator's commit `28dba29d9` rewrote the Korean `to:` of the `add` on `docs/design.ko.md` 창을 바꾸는 PR은 스크린샷을 싣습니다 at `frame/design.md:196` to the scene `docs/design.ko.md` holds, as the correction row says (`git show 28dba29d9` changes `frame/design.md` alone, and `git merge-base --is-ancestor 28dba29d9 HEAD` exits 0). The finding's searches run again at HEAD: `git grep -n -F "다른 작업의 worktree"` prints the finding itself in `trail/rounds/round-1.md:148` and `docs/architecture.ko.md:671`, a sentence on a command-click of another work item's worktree in a pane and no statement of this scene; `git grep -n -F "둘째 작업의 시트"` prints the finding alone.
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
