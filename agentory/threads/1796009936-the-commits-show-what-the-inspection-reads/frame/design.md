# Design: the commits show what the inspection reads, and a route that takes no inspection says so

## Grounding

The tree as read at `ffeb4a1b`, the routing's commit on the work item's branch, which was cut from `origin/release/v0.3.0` at `60b54542`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 426 --json title,body,comments` and `gh issue view 442 --json title,body,comments` (executed, 2026-11-30) | Neither issue holds a comment. #426: the view's commits mark the commit each round read, the commit the inspection names, and the first commit after it that changed more than the closing records, where the inspection lapsed; a case and a screenshot in every theme hold it. #442: a direct work item's view says its route takes no inspection, in the review route's form, and its line draws no inspection's place, or a place that says so; a case and a screenshot in every theme hold it. The spawn named the command and gave no line on the comments, so the run above is this frame's finding. |
| `routing.md` (read) | `Planning` framer, `Implementation` crafter, `Review` through the review chain, `Automation` yes, `Destination` open the pull request into the release branch. *Why this way* quotes the owner's delegation of milestone 3 and names #54 and the flaky cases' work item as unmerged work on `view.ts` that merges first. |
| `docs/design.md` *Principles* 1, 4, 7 and 8 (read) | Red stands on the inspection's mark alone, so no mark this work adds is red unless it is the inspection's place. A state is said by a shape, a colour and words. A chip is never a full circle. The pull request that draws a form writes its row in both editions of `docs/design.md` and leaves none to the settle, so the rows this work changes are written in the pull request (*Scope* items 5, 12 and 16), and `## Rule changes` holds no operation on `docs/design.md`. |
| `docs/design.md` *What every theme shares*, the bullet **The inspection's mark** (read) | "Before an inspection, its place is pressed blank into the ground in the theme's own tones, and a line of the inbox ends in the inspection's place." |
| `docs/design.md` *Components and their states*, row *The inspection's place* (read) | The words are "No inspection yet", "Cleared at 3f2a9c1" or "Inspection lapsed, cleared at 3f2a9c1". Where the route takes no inspection and the rounds hold at the head, "the place stays blank", the line's second row says "Reviewed: the route takes no inspection" where nothing says more, and the view's foot says the same sentence under its head. The blank form is the form drawn "Before an inspection". |
| `docs/design.md` row *A row of a list of records* (read) | A commit's row has no ground and `--line-edge`. The row names no mark of a commit. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* (read) | The run's views hold the summary, the inbox, the views of the finished and the lapsed work items, which open to their sheets, and the views made on "Review only", "Inspection only" and "Direct, no records", among others. The lapsed work item's records hold a round and a cleared inspection, and one commit after them changes `avatars.ts`. |
| `docs/product.md` *The inspection*, items 2 and 3 (read) | Item 2: the line shows the mark lit or parted, and the place says why it lapsed. Item 3: a lapsed inspection's sheet names the commit that lapsed it. No sentence names marks on the commits. Unsettled operations of `1795946109-a-base-merge-keeps-the-inspection` and `1795962752-the-daemon-reruns-only-what-a-change-touched` change other sentences of item 2 (executed: a listing of every unsettled design's operations on the sections *The inspection*, *검수*, *State lives in three places* and *상태는 세 곳에 둡니다*), so each sentence this work's `## Rule changes` quotes reads as quoted in the policy in force. #54's and #410's frames name none of these sections. |
| `docs/architecture.md` *State lives in three places*, the paragraph opening **The inspection sheet is composed from the committed records and the ledger** (read) | "The window asks for the two readings when the sheet comes in front and drops them when it leaves, and no work item carries them in the lists the daemon sends." The sheet's readings stay asked that way. The commits' marks are a reading of the same records carried in the lists, which `## Rule changes` states beside that sentence. The same paragraph says one function composes the sheet for the window and for the pull request's body. |
| `docs/architecture.md` *Memory design*, the paragraph opening **A feature is built first** (read) | A feature is built with ordinary care and made efficient where a measurement shows its cost. The marks reader is built so, and `frame/plan.md` *Technical context* names what it costs at each head. |
| `docs/testing.md` *The layers* and *The runs of a work item* (read) | Each file names its layer on its first line. A phase runs the files it changed and the files that read them, a built-app file alone with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>`, and the built-app batch `OWLERY_BACKGROUND=1 pnpm run test:app` at its end where it changed what the built app is built from. The whole suite runs at the broad gate. |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet opening **A heavy check runs where its input changed** (read) | The screenshot run runs in a work item whose diff changes the renderer, the scene or a form of `docs/design.md`. Every phase of this work changes one of the three. |
| `ls agentory/` (executed) | No `agentory/follow-up.md` stands, so no follow-up item waits on this work. |
| `gh release view --json body` (executed) and the `### Process changes` tables of `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/changelog.md` and `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/changelog.md` (read) | The latest release's one row (#323) puts the session rules in `CLAUDE.md`. The fragments say what the broad gate's input is, and that a frame may read another work item's branch with `git show` while the build takes that work only by merging the base after it squash-merged. This frame read #54's and #410's frames that way. |
| `apps/desktop/src/shared/protocol.ts#CommitInfo` (`:39`), `WorkItem.commits` (`:449`), `#Recorded` (`:722`) and `#Inspection` (`:746`) (read) | A commit's `hash` is git's short name (`%h`). `commits` holds the 20 newest commits after the base commit. `Inspection.commit` is whole where the repository names the commit. `Recorded` is read from the worktree, committed or not, and its `verdict` holds any verdict word. No field names the commit a round read. |
| `apps/desktop/src/daemon/worktrees.ts#branchCommits` (`:956`), `#commitNamed` (`:1439`) and `#firstCommitOutside` (`:1633`) (read) | The log prints `%h`. `commitNamed` asks one `git rev-parse` for each name. `firstCommitOutside` gives the oldest first-parent commit after a commit that changes a path the excluded pathspecs leave. |
| `apps/desktop/src/daemon/inspection-sheet-records.ts#roundFiles`, `#lapsedByOf` and `#backRecords` (read) | The sheet already reads each round's `target:` as written and, where the inspection lapsed, the commit that lapsed it. The window asks for that reading only while the sheet is in front (`apps/desktop/src/renderer/work-item-view.ts#showBack`, `:1518`). The reading the commits need extends these readers. No code of the renderer marks a commit's row (executed: `git grep -n -i -w "commits\|commit" -- apps/desktop/src/renderer`, filtered for `mark`, `round`, `target`, `verdict` and `lapsed by`: its lines draw the gained dot, the sheet's round titles and the facts of an inspection, and none a mark on a commit's row). |
| `apps/desktop/src/daemon/daemon.ts#readBranch` (`:6051`, its reads at the head at `:6087`), `#inspectionOf` (`:6128`) and `#workItemOf` (`:3681`), and `apps/desktop/src/daemon/last-look.ts` (`:170`) (read) | At each move of a branch's head the daemon reads the commits, the changes, the inspection, the route and the work the branch took, at that head, and sends them with the work item. The look keeps the fields it names and no other, so a new field of `WorkItem` is kept by no look unless the look names it. |
| `apps/desktop/src/daemon/inspection-state.ts#routeAt` (`:129`), `apps/desktop/src/shared/protocol.ts#ROUTE_OPTIONS` (`:301`) and `apps/desktop/src/renderer/view.ts#inspectionShown` (`:709`), `#reviewedSays` (`:695`), `#reviewedLine` (`:690`) and `#ROUTE_PLACES` (`:609`) (read) | The cause of #442, shown by the code read: a work item on "Direct, no records" holds no routing, so `routeAt` reads none and the daemon sends no `reviewed`; its `inspection` is null; `inspectionShown` reads the inspection alone and gives "No inspection yet" and the state `none`, whose form is the blank place. The same holds for a work item on "Review only", and for a judged direct, before its rounds hold: its foot and its line say that an inspection is still to come, though `ROUTE_PLACES` gives its route no inspector. |
| `apps/desktop/src/renderer/shared.ts#markPlace` (`:177`), `#drawMark` (`:186`) and their callers (executed: `git grep -n "markPlace(\|drawMark(" -- apps/desktop/src`) | The place is drawn at `list.ts:85`, `:126` and `:188`, `shared.ts:349` (the approval line's inspector place) and `:577` (the sheet's head), `summary.ts:74` (the summary screen's line of a changed work item), and `work-item-view.ts:199` and `:1219`. The preview's words come from `list.ts:127`, and the foot's from `work-item-view.ts:1220` to `:1223`. |
| `apps/desktop/src/renderer/index.html` (`:136` to `:152`, `:212` to `:219`, `:509`) (read) | Each state of the place is a `data-inspection` value with its own rules. A commit's row is a grid of `gained hash subject counts age` in the preview, and of `subject hash age` over `counts` in the view's facts column. |
| `apps/desktop/test/screenshots.test.ts` (`:865` to `:897`) (read) | The views `finished`, `lapsed`, `reviewed`, `inspection-only`, `direct` and `judged-direct` stand. `reviewed` and `judged-direct` wait for `view-inspection-why` to read `REVIEWED_LINE` and `DIRECT_LINE`, which *Scope* item 15 moves to the head. |
| MichaelYcJo/iadd-workflows, branch `feat/3-the-site-introduces-iadd`, `site/src/components/OneCommit.tsx` and `site/src/i18n/ui.ts` *commit* (executed: `gh api` of both files, 2026-11-30) | The landing's branch marks a commit "round 1", the inspected commit "inspected" or "withheld", a closing-records commit "does not lapse it", and the later code commit "touches code" where the inspection lapsed. This work takes the first, the second and the last. The closing-records mark is one of the marks #498 holds. |
| `apps/desktop/src/daemon/chain-records.ts#lastRun` and `apps/desktop/src/renderer/view.ts#byRecords` (`:830`) (read); `gh issue view 498 --json title,body,state` (executed, 2026-11-30) | `lastRun` gives the commit the newest run block of `trail/gate.md` names, and null where the file holds no run block or its reader refuses a line. The approval line's inspector place already says "Gate passed" of that commit. #498, open, holds the marks of *What the daemon could do beyond the issue* that this work leaves out. |
| Probe: `git cat-file --batch-check='%(objectname) %(objecttype)'` fed `<short>^{commit}`, `<whole>^{commit}`, `deadbee^{commit}` and a tree's name with `^{commit}`, in a repository under `<scratchpad>/1796009936-the-commits-show-what-the-inspection-reads/frame/test_tmp_catfile`, git 2.54.0 (executed) | One process resolves every name: a short and a whole name each print the whole commit and `commit`, an unknown name prints `<name> missing`, and a tree's name prints a line on stderr and `<name> missing`. It exits 0. |
| `git grep --no-color --no-line-number -P '\breviewedSays\b' -- . ':!agentory/threads/1796009936-the-commits-show-what-the-inspection-reads'` at `ffeb4a1b` (executed) | It prints 35 lines. The ten of `apps/desktop/src/renderer/view.ts`, `apps/desktop/src/renderer/work-item-view.ts` and `apps/desktop/test/view.test.ts` are the renderer's `reviewedSays`, which *Scope* item 3 removes. The others are kept, by the kinds the last paragraph of `## Removes` gives, in `frame/keep-1.txt`. With that keep file, the keep command printed the ten lines at `ffeb4a1b`, so it can fail. |
| #54's frame at `3319ed90` and #410's at `2f5c8cf2` (read with `git show`) | `frame/plan.md` *Overlap with the release* holds where each meets this work. |

## Scope

Two issues, one reader of the inspection's place in the window. Phase 1 builds items 1 to 6, phase 2 items 7 to 14, and phase 3 items 15 to 17.

**#442: a route that takes no inspection says so.**

1. **`view.ts#untakenSays(workItem): string | null`** gives the words of a work item that holds no inspection and whose route takes none, which is a route whose row of `ROUTE_PLACES` holds no inspector (`review` and `direct`). They are `reviewedLine(workItem)` where `WorkItem.reviewed` is set (`REVIEWED_LINE` or `DIRECT_LINE`, as today). Otherwise they are `REVIEW_ROUTE_LINE`, "Review only: the route takes no inspection", for `review`, and `DIRECT_ROUTE_LINE`, "Direct: the route takes no inspection", for `direct`, the person's direct and a judged direct alike. It gives null where the work item holds an inspection, carries no route, or carries a route that takes one, `left` among them.
2. **`inspectionShown(inspection, untaken: string | null = null)`** gives `{ state: "untaken", words: untaken, why: "" }` where `inspection` is null or absent and `untaken` is not null, and what it gives today otherwise. `shared.ts#markPlace`, `#drawMark` and `#backParts` take the same words as a required argument after the inspection, so the compiler stops a caller that leaves them out. Every caller *Grounding* lists passes `untakenSays(workItem)`: the inbox's line, the summary's line, the preview's place and its words, the approval line's inspector place, the sheet's head and the view's foot. A place made before it shows any work item, the preview's and the foot's, passes null.
3. **The view's foot shows the words at its head, and `view.ts#reviewedSays` goes.** `work-item-view.ts#showInspection` sets the line under the head from `shown.why` alone, since the head now says the route's words. The line's second row keeps `inspectionLine`'s words, `REVIEWED_LINE` or `DIRECT_LINE` once `reviewed` is set, and gains none for the person's direct.
4. **The form `untaken` draws nothing.** In `index.html`, `.mark[data-inspection="untaken"]` draws no disc, no edge and no owl. On a line the place keeps its room, so the line still ends in the inspection's place and the lines' marks stand in one column. In the preview, at a view's foot and at the sheet's head the drawn place takes `display: none`, so it holds no room there and leaves the accessibility tree. The same words stand there alone as visible text, in `#inbox-preview-mark-words`, `#view-inspection-head` and the sheet's `h2`, and a screen reader reads them there. On the inbox's line and the summary's line the place keeps `role="img"`, its `aria-label` and its `title`, so it says its words to a pointer and to a screen reader.
5. **`docs/design.md` and `docs/design.ko.md` state it**, in *What every theme shares*, the bullet **The inspection's mark**, and in the row *The inspection's place*, whose sentence on the review route is rewritten in place: a work item with no inspection whose route takes none draws nothing in the place, a line keeping its room, and the place says the route's words, which the preview and the head of a view's foot show.
6. **Cases**, each shown red as contract rule 15 asks. `test/view.test.ts` reads `untakenSays` for every route `WorkItem.route` can carry, with and without `reviewed` and with an inspection, and `inspectionShown` for `untaken`. The cases of `reviewedSays` (`view.test.ts:1785`, `:5293`, `:5294`, `:5302` and `:5304`) read the same facts through `untakenSays`. `test/approval-line.test.ts`'s case of a work item created on the direct route, whose title opens "draws no approval section in the view or in the preview", reads its line's place, `data-inspection="untaken"` with the words, its preview's words, and its foot's head "Direct: the route takes no inspection" with no sentence of the inspection under it. Its case of a committed routing that takes no inspection, whose title opens "draws, for a work item whose committed routing takes no inspection", reads the head "Review only: the route takes no inspection" before the round and `REVIEWED_LINE` after it.

**#426: the commits mark what the inspection reads.**

7. **`protocol.ts` gains `CommitMark` and `WorkItem.commitMarks?: CommitMark[]`** (*Data & interfaces*). A daemon of an earlier build sends none, which a client reads as no mark. The look keeps none.
8. **`inspection-sheet-records.ts#commitMarks(worktree, directory, head, inspection)`** reads, as the commit `head` holds them: each round record's `target:` commit, where a record whose reader gives no target gives no mark; the commit the newest run block of `trail/gate.md` names, read through `chain-records.ts#lastRun`, which gives none where the reader refuses a line of the file; the newest verdict block of `inspection.md` with its word, where the reader refuses no line of the file; and, where `inspection` lapsed, the commit `lapsedByOf` names. `backRecords` already calls `lapsedByOf`, so the sheet's "Lapsed by" and the commits' lapse name one commit. `commitMarks` resolves every name to a whole commit in one git process, `worktrees.ts#commitsNamed(worktree, names)`, which feeds `git cat-file --batch-check='%(objectname) %(objecttype)'` one line `<name>^{commit}` for each name, and reads a name it prints `missing` or `ambiguous` for as none. A name that resolves to none gives no mark.
9. **The daemon reads the marks with the inspection at each head.** `Daemon#readBranch` reads them after `#inspectionOf` at the same head and keeps them in its reading of the branch, and `#workItemOf` sends `commitMarks` where the reading holds a mark. A work item whose worktree holds no directory of its own reads none. Where git fails, the log says so and the work item carries none, as `#inspectionOf` does.
10. **`view.ts#commitLines` gives each line its marks**: the work item's `commitMarks` whose `commit` starts with the line's `hash`, in the order rounds, gate, verdict, lapse. Rounds on one commit join as "Round 2" or "Rounds 3 and 4". The gate's run says "Gate passed", the words the approval line's inspector place already gives it. The verdict says "Cleared", "Withheld" or "Undecided". The lapse says "Lapsed it". To a pointer and a screen reader each says its whole words: "Review round 2 read the branch to this commit", "The broad gate passed at this commit", "The inspection cleared this commit", "The inspector withheld its verdict on this commit", "The inspector left its verdict on this commit undecided", and "This commit lapsed the inspection: it is the first after the cleared commit to change more than the closing records". Where `workItem.inspection` names the verdict's commit, the verdict's mark carries the inspection's place, drawn as on a line at `--icon`, lit or parted.
11. **`shared.ts` draws the marks on the commit's row** in the preview and in the view. In the preview they stand after the subject and before the counts. In the view's facts column they stand on the row's second line before the counts. In both, the marks and the counts wrap inside their cell where they do not fit, each mark whole, and the subject keeps a width of about twelve characters, cut with an ellipsis, so no part of the row overlaps another. Each is a word in `--font-ui` at `--size-caption` in `--ink-muted`, with no ground and no edge, and "Lapsed it" is in `--ink-strong` at weight 600, as `docs/design.md` gives it. No mark but the inspection's place is red.
12. **`docs/design.md` and `docs/design.ko.md` state it**, in the row *A row of a list of records*, whose commit gains its marks with their words and their inks, and in the row *The inspection's place*, which names the commit's row as one more place the inspection's place stands.
13. **`docs/product.md` and `docs/architecture.md`, and their Korean editions, change through `## Rule changes`.**
14. **Cases**, each shown red. `test/inspection-sheet-records.test.ts` (layer `process`) reads `commitMarks` for rounds whose targets are written short and whole, for a gate record with a run block and one whose reader refuses a line, for each verdict word, for a refused `inspection.md`, for a lapsed inspection with and without a commit that lapsed it, and for a name the repository does not hold. `test/worktrees.test.ts` reads `commitsNamed` for a short name, a whole name, an unknown name and a tree's name. `test/daemon-inbox.test.ts` reads that a work item is sent `commitMarks` after its head moves past a round record, a gate's run and a verdict, and none where its worktree holds no directory. `test/view.test.ts` reads `commitLines`' marks, their order and their words. `test/approval-line.test.ts`'s cleared and lapsed cases, whose titles open "lights the inspection where the inspection holds" and "parts the inspection in two once a commit lands after it", read the marks on the view's commit rows, "Gate passed" on the row of the commit the gate's run names, the inspection's place on the cleared commit's row, and "Lapsed it" on the commit after it.

**The screenshots.**

15. **`test/screenshots.test.ts`**: the views `reviewed` and `judged-direct` wait for their words at `view-inspection-head` in place of `view-inspection-why`; `direct` waits for its head "Direct: the route takes no inspection"; `inbox` waits for the direct work item's line to hold the place `untaken`; and the run gains the view `commits`, the inbox's preview of the lapsed work item, opened after its view so the preview shows it, with `#inbox-preview-detail section.commits` scrolled into view, so its shot can never be the `lapsed` view's bytes, which waits for round 1's mark, the gate's mark, the cleared commit's mark with the parted place, and "Lapsed it" on the commit that changes `avatars.ts`. The listing of the shots and its count follow.
16. **`docs/design.md` and `docs/design.ko.md`** *A pull request that changes the window carries its screenshots* name the view `commits` among the views, the inbox's preview of the lapsed work item, say what its commits mark, and say that the direct view's shot shows its foot's head, which *Scope* item 15 waits for.
17. **The shots.** The orchestrator runs `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` in `apps/desktop`, alone on the machine and with the Mac's display on (#496), and commits the shots under this work item's directory (`frame/plan.md` phase 3).

### Out, and why

- **A mark on a commit the list does not hold.** `WorkItem.commits` holds the 20 newest, so a round's commit further back has no row, and the list's foot already says how many more commits the branch holds.
- **A mark from a record no commit holds.** The marks are read at the head, as the inspection and the sheet are, so a round record written and not committed marks nothing.
- **Words on the line's second row for the person's direct.** #442 asks for the place and the view, and the line keeps the words it takes today, which are the agent's or a commit's.
- **The sheet's round titles**, "Round 2, on `abc1234`", which already name each round's commit and stay as they are.
- **The marks #498 holds**, which *What the daemon could do beyond the issue* names.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A direct work item says its route takes no inspection | Given a work item created on "Direct, no records". When its line, its preview and its view are drawn. Then the line's place draws nothing in its room and says "Direct: the route takes no inspection" to a pointer and a screen reader, the preview shows those words with no drawing, and the view's foot shows them as its head, with no sentence of the inspection under it and no drawing. | `test/view.test.ts`; `test/approval-line.test.ts`, the direct route's case (*Scope* item 6) |
| 2. The review route says the same | Given a work item whose committed routing answers `Inspection` `none`. When it is drawn before its round, and again once its round holds. Then the place is `untaken` both times, and the head says "Review only: the route takes no inspection", then "Reviewed: the route takes no inspection". | `test/view.test.ts`; `test/approval-line.test.ts`, the review route's case (*Scope* item 6) |
| 3. A route that takes an inspection keeps its words | Given a work item with no inspection on the whole Owl Chain, on the inspection alone, left to the orchestrator, or with no route. When it is drawn. Then its place is `none` and says "No inspection yet". | `test/view.test.ts` |
| 4. The renderer's `reviewedSays` is gone | Given phase 1's close. When phase 1's keep command runs. Then it prints nothing. | `frame/plan.md` phase 1's *Verified by* |
| 5. The marks are read at the head | Given a branch whose head holds round records with short and whole targets, a `trail/gate.md` with a run block, an `inspection.md` whose newest block is each verdict word in turn, and a commit after a cleared inspection that changes a file outside the closing records. When `commitMarks` reads the head. Then it names each round's commit whole, the commit the gate's newest run names, the verdict's commit with its word, and the commit `lapsedByOf` names; a record written and not committed, a refused `trail/gate.md`, a refused `inspection.md` and a name the repository does not hold mark nothing. | `test/inspection-sheet-records.test.ts`; `test/worktrees.test.ts` |
| 6. The daemon sends the marks | Given a work item whose head moves past a round record, a gate's run and a verdict. When a client is sent the work item. Then it carries `commitMarks` for those commits, and a work item with no directory carries none. | `test/daemon-inbox.test.ts` |
| 7. The view's commits carry the marks | Given the cleared work item and the lapsed one of the approval line's cases. When their views are drawn. Then the round's commit row says "Round 1", the row of the commit the gate's run names says "Gate passed", the cleared commit's row holds the inspection's place, lit or parted, and "Cleared", and in the lapsed case the commit after it says "Lapsed it", each with its whole words to a pointer. | `test/view.test.ts`; `test/approval-line.test.ts`, the cleared and the lapsed cases (*Scope* item 14) |
| 8. The screenshots | Given `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` in `apps/desktop`, alone on this Mac with its display on. Then each view `frame/plan.md` phase 3 names is written in each theme and appearance, and each committed shot is opened and read against the rows *The inspection's place* and *A row of a list of records*. | the orchestrator's run; read at review |

## Data & interfaces

```ts
// src/shared/protocol.ts
/** A commit of the branch that a record at the branch's head names: the commit, whole, and which record names it. */
export type CommitMark =
  | { commit: string; by: "round"; round: number }
  | { commit: string; by: "gate" }
  | { commit: string; by: "verdict"; is: "cleared" | "withheld" | "undecided" }
  | { commit: string; by: "lapse" };

export interface WorkItem {
  // ...
  /** The commits the records at the branch's head name, as `inspection-sheet-records.ts#commitMarks` reads them with the inspection. Absent where the daemon holds no reading of the branch, where the reading holds no mark, and from a daemon of an earlier build: a client reads its absence as no mark. The look keeps none. */
  commitMarks?: CommitMark[];
}

// src/daemon/worktrees.ts
/** Each name as git resolves it to a commit, whole, or null where git prints it missing or ambiguous: one `git cat-file --batch-check` for every name. */
export async function commitsNamed(worktree: string, names: readonly string[]): Promise<Map<string, string | null>>;

// src/daemon/inspection-sheet-records.ts
export async function commitMarks(worktree: string, directory: string, head: string, inspection: Inspection | null): Promise<CommitMark[]>;

// src/renderer/view.ts
export const REVIEW_ROUTE_LINE = "Review only: the route takes no inspection";
export const DIRECT_ROUTE_LINE = "Direct: the route takes no inspection";
export function untakenSays(workItem: WorkItem): string | null;
export function inspectionShown(inspection: Inspection | null | undefined, untaken?: string | null): { state: "none" | "untaken" | Inspection["state"]; words: string; why: string };
export interface CommitLineMark { by: CommitMark["by"]; words: string; says: string; inspection: boolean }
export interface CommitLine {
  // ... the fields it holds today, and:
  marks: CommitLineMark[];
}
```

## What the daemon could do beyond the issue

The daemon reads every record of the branch at each head, so the commits could say more than the issue asks. Each item names its cost. The commit the broad gate ran at, which this part first named, is *Scope* item 8's gate mark, by the orchestrator's decision. The items below are filed as #498.

- **The commits after the cleared commit that touch only the closing records**, which the landing marks "does not lapse it". It costs one `git log` with the closing records' pathspecs, the converse of `firstCommitOutside`, read where the inspection holds. It answers why an inspection still holds after later commits.
- **The commit a finding's close names**, `verdict: fixed <commit>`, as "Fixes round 1, finding 2". The round records are already read for their targets, and the row grows by one mark for each fix.
- **The commit each phase closed at**, once #54's build stage writes each phase's commit into the Status column of `frame/plan.md`: a mark "Phase 2".
- **The other work item's commit the branch took** (`WorkItem.took.commit`), which the daemon already sends: a mark on that row, in the renderer alone.
- **The commit in the lapse's notification.** The notification that an inspection lapsed could name the commit that lapsed it, which the daemon now reads at each head.

## Rule changes

- change
  file: docs/product.md
  section: The inspection
  from: The work item's line shows the inspection's mark lit where the inspection is cleared and parted in two where it lapsed.
  to: The work item's line shows the inspection's mark lit where the inspection is cleared and parted in two where it lapsed. The work item's commits, in its view and in its preview, mark the commit each review round read, the commit the broad gate ran at, the commit the inspection names, and the first commit after it that changed more than the closing records, where the inspection lapsed.
- change
  file: docs/product.md
  section: The inspection
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/view.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/view.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/approval-line.test.ts
- change
  file: docs/product.ko.md
  section: 검수
  from: 작업의 줄은 검수가 합격했으면 불이 든 검수 표식을, 효력을 잃었으면 둘로 갈라진 표식을 보입니다.
  to: 작업의 줄은 검수가 합격했으면 불이 든 검수 표식을, 효력을 잃었으면 둘로 갈라진 표식을 보입니다. 작업 화면과 미리 보기의 커밋 목록은 리뷰 회차마다 읽은 커밋, 전체 검사가 돈 커밋, 검수가 가리키는 커밋, 그리고 그 뒤에 마감 기록 말고 다른 것을 처음 바꾼 커밋, 곧 검수의 효력을 잃게 한 커밋에 표시를 붙입니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/view.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/view.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/approval-line.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: The window asks for the two readings when the sheet comes in front and drops them when it leaves, and no work item carries them in the lists the daemon sends.
  to: The window asks for the two readings when the sheet comes in front and drops them when it leaves, and no work item carries them in the lists the daemon sends. The lists carry one reading of the same records: the commits that the round records, the newest run of the broad gate's record, the inspection's newest verdict and the commit that lapsed it name, read with the inspection at each move of the branch's head (`inspection-sheet-records.ts#commitMarks`), which the work item's commits mark.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 창은 시트가 앞에 올 때 두 가지를 묻고 시트가 물러나면 버리며, 데몬이 보내는 목록의 어떤 작업도 그것을 싣지 않습니다.
  to: 창은 시트가 앞에 올 때 두 가지를 묻고 시트가 물러나면 버리며, 데몬이 보내는 목록의 어떤 작업도 그것을 싣지 않습니다. 목록은 같은 기록에서 읽은 것 하나만 싣습니다. 회차 기록, 전체 검사 기록의 가장 새 실행, 검수의 가장 새 판정, 검수의 효력을 잃게 한 커밋이 가리키는 커밋들이고, 데몬은 브랜치의 head가 움직일 때마다 검수와 함께 읽으며(`inspection-sheet-records.ts#commitMarks`), 작업의 커밋 목록이 그 커밋에 표시를 붙입니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The foot's sentence under the head for a route that takes no inspection | `apps/desktop/src/renderer/view.ts#reviewedSays`, and its call and its mention in `apps/desktop/src/renderer/work-item-view.ts#showInspection` | The head says the route's words through `view.ts#untakenSays` and `#inspectionShown` (*Scope* items 1 to 3), so the sentence under it would say them twice |
| The test pins of `reviewedSays` | `apps/desktop/test/view.test.ts`, the import and the lines `:1785`, `:5293`, `:5294`, `:5302` and `:5304` | The same facts are read through `untakenSays` (*Scope* item 6) |
| The blank place for a route that takes no inspection, and the foot's "No inspection yet" there | `docs/design.md` and `docs/design.ko.md`, row *The inspection's place*, the sentence opening "Where the work item's route takes no inspection and its rounds hold at the head, the place stays blank" | Rewritten in place by *Scope* item 5 |
| The waits of the views `reviewed` and `judged-direct` on `view-inspection-why` | `apps/desktop/test/screenshots.test.ts`, `:879` and `:895` | They wait on `view-inspection-head` (*Scope* item 15) |

The work adds no gate, check, hook, CI step, record grammar or label. The marks are a reading of records the tree already holds, through readers that stand: `readRoundRecord`, `chain-records.ts#lastRun`, `readInspection` and `lapsedByOf`, which the marks share with the sheet and the approval line rather than copy. The one new reader of git, `commitsNamed`, serves the marks alone.

The keep file `frame/keep-1.txt` holds two kinds of line. The daemon's own `chain.ts#reviewedSays(round)`, the sentence of a chain that rests at `reviewed`, is another function of the same name: its definition, its calls in `daemon.ts` and its cases in `chain.test.ts`, `chain-judgments.test.ts` and `chain-pull-request.test.ts` stay. The records of other work items under `agentory/threads/` that name either function are history, which their own settle removes. No later phase changes a kept line.

Framed 2026-11-30 by framer, before the build.
