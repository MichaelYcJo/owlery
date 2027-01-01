# Review round 35: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 67a725af58226e066e9908cfe5203d1f078eb987 against origin/release/next
```

A finding round over phase 7: the arrows between the lanes of the board, the record of an archived work item's step, and two mends. The merge base is `9a1bbfa6a`. Rounds 31 to 33 belong to phase 8, which merges first from another branch and is not in this tree. Two `must` and three `should` findings are open. The two mends hold.

## Findings

### 1. The board draws and counts a wait for work whose issue is closed on GitHub, where a work item made from it here holds no merge

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/view/board-waits.ts:66`, `apps/desktop/src/renderer/view/board.ts:322`, `apps/desktop/test/view-board-waits.test.ts:35`, `docs/product.md:108`, `docs/product.ko.md:108`
evidence: executed: 20,000 random boards held against `daemon/prerequisite-hold.ts#prerequisiteHold`, and the case below over `test/view-board-waits.test.ts` with and without the fix (*Probes*)
```

Why it matters: S29 has the arrow go "once the first merged", and `docs/product.md:108` has it stand "until then". `laneWaits` has the rule for that in its own comment, "A closed issue is work done, unless the daemon says that it still holds the build", but reads it only for an issue with no work item, in the last line of its `laneOf`. Where a work item here was made from the issue, the wait stands until Owlery itself stored a merge of it.

Owlery does not always store one. A person archives a work item while its pull request is open and merges it on GitHub afterwards, and the daemon reads that pull request on only once a chain's build rests on it (`daemon/archived-pull-request.ts`). Or another pull request, or a person by hand, did the work and closed the issue. Until the second work item's chain reaches its build, the board then says of done work: an arrow, "Waits for #1" in the second lane with "The plan has this work built after “Work 1” (#1).", and "waited for by 1" in the first. The daemon's hold passes that wait, so the build would start at once. A person who plans from the board holds back work that nothing holds. A merge order has the same arrow with no end, since the daemon never reads anything for it.

In the random boards this is the only class of arrow that the daemon's hold contradicts. The fix reads the closed issues of the milestone before any work item. It keeps the arrow where the daemon names the issue, as the code does today for an issue with no work item.

```diff
--- a/apps/desktop/src/renderer/view/board-waits.ts
+++ b/apps/desktop/src/renderer/view/board-waits.ts
@@ -59,6 +59,6 @@
 const open = (workItem: WorkItem): boolean => workItem.archivedAt === null && !mergedWorkItem(workItem);
 
-/** The waits between the lanes of a milestone, each pair of lanes once. Where a build waits for the work that its plan also has merge first, the build's wait says both. */
-export function laneWaits(works: readonly WorkOnBoard[], issues: readonly IssueOnBoard[]): LaneWait[] {
+/** The waits between the lanes of a milestone, each pair of lanes once. `closed` holds the numbers of its issues that are closed on GitHub. Where a build waits for the work that its plan also has merge first, the build's wait says both. */
+export function laneWaits(works: readonly WorkOnBoard[], issues: readonly IssueOnBoard[], closed: ReadonlySet<number>): LaneWait[] {
   const live = works.map(({ workItem }) => workItem).filter(({ archivedAt }) => archivedAt === null);
   const keyOf = (workItem: WorkItem | undefined): string | null => works.find((each) => each.workItem === workItem)?.key ?? null;
@@ -67,4 +67,6 @@
     const same = works.filter(({ workItem }) => workItem.issue?.number === waited.issue && sameBase(workItem.baseBranch, own.baseBranch)).map(({ workItem }) => workItem);
     if (same.some(mergedWorkItem)) return null;
+    // A closed issue is work done, whatever its work item here came to, unless the daemon says that it still holds the build.
+    if (by !== "daemon" && closed.has(waited.issue)) return null;
     const work = keyOf(workOfIssue(waited, own, live));
     if (work !== null) return work;
@@ -72,6 +74,5 @@
     const [put, another] = same;
     if (by !== "merge" && another === undefined && put !== undefined && put.archivedAt !== null) return keyOf(put);
-    // A closed issue is work done, unless the daemon says that it still holds the build.
-    return issues.find(({ number, closed }) => number === waited.issue && (by === "daemon" || !closed))?.key ?? null;
+    return issues.find(({ number }) => number === waited.issue)?.key ?? null;
   };
   const builds = ({ key, workItem, path }: WorkOnBoard): LaneWait[] => {
--- a/apps/desktop/src/renderer/view/board.ts
+++ b/apps/desktop/src/renderer/view/board.ts
@@ -320,5 +320,5 @@
     return { key: `work ${String(workItem.id)}`, workItem, path, now };
   });
-  const tied: Waits = { waits: laneWaits(on, issues), works: on, issues };
+  const tied: Waits = { waits: laneWaits(on, issues, new Set((reading?.closed ?? []).map(({ number }) => number))), works: on, issues };
   const works = on.map((each) => ({ at: each.workItem.issue?.number ?? Number.POSITIVE_INFINITY, lane: workLane(each, each.now, tied) }));
   const lines = issues.map(({ key, number, title, url, closed }): { at: number; lane: Lane } => ({ at: number, lane: { kind: "issue", key, title, issue: `#${String(number)}`, url, says: closed ? CLOSED_ISSUE_SAYS : NO_WORK_ITEM_SAYS, ...tiedTo(key, tied, null) } }));
```

The helper `lanes` of the test lists the issue of every work item as open, so it takes a way to close one, and the case goes beside "starts at an open issue nobody started on":

```ts
  // in `lanes`:
  return boardLanes(PICKED, { open: [...open, ...workItems.map(({ id }) => id).filter((id) => !closed.includes(id))].map(issue), closed: closed.map(issue), cut: false, readAt: 1 }, all, known, () => null);

  it("is none for an issue closed on GitHub, whatever its work item here came to, unless the daemon says that it still holds the build", () => {
    const first = { buildAfter: [1], order: [{ issue: 1, first: "it" as const }] };
    for (const more of [{}, pull("open"), pull("closed"), { archivedAt: 5 }, { archivedAt: 5, ...pull("open") }]) {
      const shown = lanes([[work(1, more)], [work(2), first]], [], [1]);
      expect([arrows(shown), waitsIn(tied(shown, "work 2")), tied(shown, "work 1").waited]).toEqual([[], [], null]);
    }
    expect(arrows(lanes([[work(1, { archivedAt: 5, ...pull("open") })], [work(2, rests({ issue: 1 })), first]], [], [1]))).toEqual(["work 1 > work 2 build"]);
  });
```

Both editions of `docs/product.md` take the sentence "No arrow stands for an issue that is closed on GitHub, unless the daemon still holds the build for it." It stands in its place in the text of finding 5.

```aicd
verdict: fixed cfe6b7b33
answer: The board counts an issue of the milestone that is closed on GitHub as work done, whatever its work item here came to, unless the daemon names it as what holds the build. The pass took one step past the round's fix: an order of two merges goes where either issue is closed, since the round's code drew one that the closed side's own plan states, or that the closed side's work merges first. A build whose own issue is closed keeps its arrow, since the daemon holds that build as any other, and `gaps.md` says so. Cases, each red at the code before: "is none for work whose issue is closed on GitHub…" and "is none for an order of two merges where either issue is closed on GitHub…". Each part of the condition is red under `agentic mutate`. `trail/phases/phase-7.md` gives an arrow to one open work item on the same base with no word of its issue, which HEAD gives only where that issue is not closed. Cases that drive another program: none in `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process
```

### 2. A lane says nothing of a wait its plan names where several work items were made from the issue, or its work goes to another branch

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/board-waits.ts:62`, `apps/desktop/src/renderer/view/board.ts:196`, `apps/desktop/test/view-board-waits.test.ts:85`, `docs/product.md:108`, `docs/product.ko.md:108`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:127`
evidence: executed: the last case below at the target and with the fix, and the random boards of finding 1 (*Probes*)
```

Why it matters: `docs/product.md:108` names the waits that get no arrow, and its next sentence says "The lane that waits names what it waits for". It does not in these cases. The plan of work 2 says `build-after: #1` and "#1 merges first". With two open work items of #1, or with one that goes to another branch, work 2's lane ends in its last step, with no arrow and no word, as a lane that waits for nothing. The daemon will hold that build (7,314 held waits with no arrow in the random boards), and says so only once the chain reaches the build stage. For a merge order nothing ever says it.

The limits in `gaps.md` name the missing arrow for work that has no lane, and say that "Waits for" stands where the daemon holds the build. They do not say that the lane is silent before. The person loses the one thing the board is for, and the plan's own number is at hand.

The fix, on top of finding 1's, has the lane name the issue where no one lane stands for the work. It says "Built after", and not "Waits for", of a build, since of work outside the milestone the board does not know whether it merged. Where the fix pass defers this finding, the sentence in the two editions is false and owes the other wording finding 5 gives.

```diff
--- a/apps/desktop/src/renderer/view/board-waits.ts
+++ b/apps/desktop/src/renderer/view/board-waits.ts
@@ -51,4 +51,11 @@
 }
 
+/** A wait a plan names for work that no one lane of the board stands for: the lane that waits, the issue, and whether its build or its merge waits. */
+export interface WaitWithNoLane {
+  then: string;
+  issue: number;
+  of: "build" | "merge";
+}
+
 /** Whether the build of the plan began: a phase of it is built, or its chain or the agent in its pane came to a stage that follows the plan. */
 function began(workItem: WorkItem, { phases }: WorkPath): boolean {
@@ -60,9 +67,9 @@
 
 /** The waits between the lanes of a milestone, each pair of lanes once. `closed` holds the numbers of its issues that are closed on GitHub. Where a build waits for the work that its plan also has merge first, the build's wait says both. */
-export function laneWaits(works: readonly WorkOnBoard[], issues: readonly IssueOnBoard[], closed: ReadonlySet<number>): LaneWait[] {
+export function laneWaits(works: readonly WorkOnBoard[], issues: readonly IssueOnBoard[], closed: ReadonlySet<number>): { waits: LaneWait[]; noLane: WaitWithNoLane[] } {
   const live = works.map(({ workItem }) => workItem).filter(({ archivedAt }) => archivedAt === null);
   const keyOf = (workItem: WorkItem | undefined): string | null => works.find((each) => each.workItem === workItem)?.key ?? null;
-  /** The lane of the work a wait names by its issue, or null where that work merged, and where no lane or no one lane stands for it. `by` is who names it: the daemon, which holds the build, a plan's block for its build, or a plan's order of two merges. */
-  const laneOf = (waited: Pick<WaitedIssue, "issue" | "workItems">, own: WorkItem, by: "daemon" | "build" | "merge"): string | null => {
+  /** The lane of the work a wait names by its issue, or null where nothing waits for it, as where it merged, and undefined where no lane or no one lane stands for it. `by` is who names it: the daemon, which holds the build, a plan's block for its build, or a plan's order of two merges. */
+  const laneOf = (waited: Pick<WaitedIssue, "issue" | "workItems">, own: WorkItem, by: "daemon" | "build" | "merge"): string | null | undefined => {
     const same = works.filter(({ workItem }) => workItem.issue?.number === waited.issue && sameBase(workItem.baseBranch, own.baseBranch)).map(({ workItem }) => workItem);
     if (same.some(mergedWorkItem)) return null;
@@ -74,15 +81,23 @@
     const [put, another] = same;
     if (by !== "merge" && another === undefined && put !== undefined && put.archivedAt !== null) return keyOf(put);
-    return issues.find(({ number }) => number === waited.issue)?.key ?? null;
+    return issues.find(({ number }) => number === waited.issue)?.key;
   };
+  const noLane: WaitWithNoLane[] = [];
   const builds = ({ key, workItem, path }: WorkOnBoard): LaneWait[] => {
     const named = namedByDaemon(workItem);
     const waited = named ?? (path === null || began(workItem, path) ? [] : (path.buildAfter ?? []).map((issue) => ({ issue })));
-    return waited.flatMap((each) => laneOf(each, workItem, named === null ? "build" : "daemon") ?? []).map((first) => ({ first, then: key, of: "build" }));
+    return waited.flatMap((each): LaneWait[] => {
+      const first = laneOf(each, workItem, named === null ? "build" : "daemon");
+      // What the daemon names stands in the lane's own "Waits for".
+      if (first === undefined && named === null) noLane.push({ then: key, issue: each.issue, of: "build" });
+      return first == null ? [] : [{ first, then: key, of: "build" }];
+    });
   };
   const merges = ({ key, workItem, path }: WorkOnBoard): LaneWait[] =>
     (path?.order ?? []).flatMap(({ issue, first }: PathOrder) => {
       const other = laneOf({ issue }, workItem, "merge");
-      if (other === null) return [];
+      // Only open work of the board has a merge that is known to be still to come.
+      if (other === undefined && first === "it" && works.some((each) => each.workItem.issue?.number === issue && open(each.workItem))) noLane.push({ then: key, issue, of: "merge" });
+      if (other == null) return [];
       if (first === "it") return [{ first: other, then: key, of: "merge" as const }];
       // An issue nobody started has no merge that could wait.
@@ -95,5 +110,5 @@
     if (!made.has(pair)) made.set(pair, wait);
   }
-  return [...made.values()];
+  return { waits: [...made.values()], noLane };
 }
 
--- a/apps/desktop/src/renderer/view/board.ts
+++ b/apps/desktop/src/renderer/view/board.ts
@@ -14,5 +14,5 @@
 import type { LineIs, WorkItem } from "../../shared/protocol-work-item";
 import { releaseOfWorkItem } from "../../shared/release-members";
-import { type IssueOnBoard, laneWaits, type LaneWait, ordersNotRead, stoppedSays, type Waited, waitedFor, waitersOf, type WorkOnBoard } from "./board-waits";
+import { type IssueOnBoard, laneWaits, type LaneWait, type WaitWithNoLane, ordersNotRead, stoppedSays, type Waited, waitedFor, waitersOf, type WorkOnBoard } from "./board-waits";
 import { hiddenRepositories } from "./lists";
 import { stateCounted } from "./line";
@@ -170,4 +170,5 @@
 interface Waits {
   waits: readonly LaneWait[];
+  noLane: readonly WaitWithNoLane[];
   works: readonly WorkOnBoard[];
   issues: readonly IssueOnBoard[];
@@ -201,8 +202,15 @@
     const { note, all, view } = firstNamed(keys, tied);
     return [{ id: `waits ${of}`, mark: "no-agent", keyword: "Waits for", note: noteOf(note), answer: null, whole: wholeOf(inProse(all)), steps: [], to: null, group: null, opens: { view: view ?? workItem.id, step: null } }];
+  };
+  const apart = (of: LaneWait["of"], keyword: string, wholeOf: (named: string) => string): LaneNode[] => {
+    const issues = tied.noLane.filter((wait) => wait.then === key && wait.of === of).map(({ issue }) => `#${String(issue)}`);
+    const note = `${of === "merge" ? "the merge of " : ""}${issues[0] ?? ""}${issues.length > 1 ? ` and ${String(issues.length - 1)} more` : ""}`;
+    return issues.length === 0 ? [] : [{ id: `no lane ${of}`, mark: "no-agent", keyword, note, answer: null, whole: wholeOf(inProse(issues)), steps: [], to: null, group: null, opens: { view: workItem.id, step: null } }];
   };
   return [
     ...(shown.some(({ id }) => id === WAITS_FOR_NODE) ? [] : node("build", (note) => note, (all) => `The plan has this work built after ${all}.`)),
     ...node("merge", (note) => `the merge of ${note}`, (all) => `By the plans, ${all} ${firsts("merge").length === 1 ? "merges" : "merge"} before this work. Owlery holds nothing back for that.`),
+    ...apart("build", "Built after", (named) => `The plan has this work built after ${named}, and the board has no one lane for that work.`),
+    ...apart("merge", "Waits for", (named) => `The plan has ${named} merge before this work, and the board has no one lane for it. Owlery holds nothing back for that.`),
   ];
 }
@@ -320,5 +328,5 @@
     return { key: `work ${String(workItem.id)}`, workItem, path, now };
   });
-  const tied: Waits = { waits: laneWaits(on, issues, new Set((reading?.closed ?? []).map(({ number }) => number))), works: on, issues };
+  const tied: Waits = { ...laneWaits(on, issues, new Set((reading?.closed ?? []).map(({ number }) => number))), works: on, issues };
   const works = on.map((each) => ({ at: each.workItem.issue?.number ?? Number.POSITIVE_INFINITY, lane: workLane(each, each.now, tied) }));
   const lines = issues.map(({ key, number, title, url, closed }): { at: number; lane: Lane } => ({ at: number, lane: { kind: "issue", key, title, issue: `#${String(number)}`, url, says: closed ? CLOSED_ISSUE_SAYS : NO_WORK_ITEM_SAYS, ...tiedTo(key, tied, null) } }));
```

```ts
  it("is in the words of the lane that waits, by the issue's number, where no one lane stands for the work", () => {
    const first = { buildAfter: [1], order: [{ issue: 1, first: "it" as const }] };
    const words = (...others: WorkItem[]) => (tied(lanes([...others.map((each): [WorkItem] => [each]), [work(2), first]]), "work 2") as Extract<Lane, { kind: "work" }>).nodes.map(({ keyword, note }) => `${keyword} ${note}`);
    const both = ["Built after #1", "Waits for the merge of #1"];
    expect([words(work(1), work(5, { issue: issue(1) })), words(work(1, { baseBranch: "release/x" })), words(work(1, pull("merged"))), words(), words(work(1, { baseBranch: "release/x", ...pull("merged") }))]).toEqual([both, both, [], ["Built after #1"], ["Built after #1"]]);
  });
```

In `gaps.md`, *Limits that phase 7 leaves*, the second bullet reads:

```text
- A wait for work that no one lane of the milestone stands for gives no arrow. The lane that waits names the issue, as "Built after #12". Of a merge order with work that has no open work item in the milestone it says nothing.
```

```aicd
verdict: fixed cfe6b7b33
answer: The code fix, of about 45 added lines of source. The lane whose own plan names the wait gives the issue's number where no one lane stands for the work. Three things differ from the round's fix. The words are "Builds after #12" and not "Built after #12", which beside the steps of a lane reads as done. Work the plan names for both the build and the merge is said once, as the build's, as the arrow is. The whole sentence says that the board has no lane for the work on that branch, or more than one. Where a plan has its own work merge before an issue that several open work items were made from, nothing says it in their lanes, and `gaps.md` names that limit. Cases: "is in the words of the lane whose plan names it…" and "says in a sentence what the plan has and why no lane is named…", both red at the code before. Two mutants survived the first run, the one that took work of which one part merged for work with no one lane and the one that gave a lane the words of another, and each is red since a724f67f7. Cases that drive another program: none in `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process
location: `docs/design.md:504`, `docs/design.ko.md:504`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md`
```

### 3. No case holds that an arrow follows the work item the daemon names among several of one issue

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/board-waits.ts:69`, `apps/desktop/test/view-board-waits.test.ts:73`
evidence: executed: `agentic mutate` of `workOfIssue(waited, own, live)` to one that drops `workItems`, over `test/view-board-waits.test.ts` and `test/view-board.test.ts`: SURVIVED (*Probes*)
```

Why it matters: where two open work items were made from the issue and the first stopped, the daemon says in `Chain.waitsFor[].workItems` which goes on. The arrow then leads from that one. Without `workItems` the board draws no arrow, while "Waits for “Work 5”" still stands in the lane. The cases give the daemon's `workItems` only for an issue with one work item, where the result is the same either way. The case below is red against that change and green at the target:

```ts
  it("leads from the one the daemon says goes on, where several work items were made from the issue", () => {
    const held = lanes([[work(1)], [work(5, { issue: issue(1) })], [work(2, rests({ issue: 1, workItems: [5] })), { buildAfter: [1] }]]);
    expect([arrows(held), waitsIn(tied(held, "work 2"))]).toEqual([["work 5 > work 2 build"], ["“Work 5”"]]);
  });
```

```aicd
verdict: fixed cfe6b7b33
answer: The round's case stands as "leads from the one the daemon says goes on, where several work items were made from the issue", and `agentic mutate` of `workOfIssue(waited, own, live)` to one that drops `workItems` is red. The lists the cases give as what stands beside a work item hold the live ones alone now, as the window's do. Cases that drive another program: none in `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process
```

### 4. No case holds that the thin lines at a lane's ends follow the window's width

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/board.ts:595`, `apps/desktop/test/board.test.ts:392`
evidence: executed: `agentic mutate` that empties the `ResizeObserver` of `initBoard`, over the whole of `test/board.test.ts`: SURVIVED, 26 cases passed; with the lines below added, red (*Probes*)
```

Why it matters: `docs/design.md:504` has the thin line stand at an end of a lane where more steps are. Since this phase counts a lane's scroll from its end, the end is the scroll 0, and a window that grows until the lane shows every step moves no scroll. Only the observer then takes the line away. The case of the widths sets the width of `#board-scroll`, and the observer watches `#board-screen`, so no case ever fires it. With it gone, the lane says at its start that earlier steps are hidden where every step stands. The lines go into "shows a lane's end at every width", before its last `await nextReview()`:

```ts
      // The window grown until the lane shows every step has no line at either end, and the window of before has the one at the start again.
      for (const [width, more] of [[4000, false], [1230, true]] as const) {
        await app.cdp("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 0, mobile: false });
        await value(FRAMES_PAST);
        expect([await edges(), await value(`${LONG_STEPS}.scrollWidth > ${LONG_STEPS}.clientWidth`)], `the window ${String(width)} wide`).toEqual([[more, false], more]);
      }
```

```aicd
verdict: fixed a1404045e
answer: The round's lines stand in "shows a lane's end at every width", and `agentic mutate` that empties the `ResizeObserver` of `initBoard` is red. Cases that drive another program: `apps/desktop/test/board.test.ts` "shows a lane's end at every width": the reads at 4000px and at 1230px stand on the window's new size, shown reached by the two frames after each, and the read of whether the lane scrolls beside them says that the size took; `apps/desktop/test/board.test.ts` "shows the whole sentence of the words at a lane's end to the keyboard": the keys stand on the five lanes with their paths, shown reached by `openWaits`, and each read after a key on the page's handler of it, which has ended as the key's call returns; the read of the count that changed, by the `until` for "2 wait for it", and the keyboard on the title, by the `until` for no count; `apps/desktop/test/board.test.ts` "gives the keyboard, once the record is closed": each press on the board stands on the lane with that step, shown reached by `openWaits` or the `until` for it, and the close on the record's text, by its `until`; the crafted path and each refusal on the daemon's own answer, kept back, shown reached by `answerKept`; the keyboard after each close on no open dialog and two frames, and the last on the `until` for the lane without the merge; `apps/desktop/test/board.test.ts` "opens the record of a step of an archived work item": as the phase's record has it, with its first press in a helper two cases share
```

### 5. Five sentences of the documents and the changelog say what the code does not do

```aicd
severity: must
kind: unforeseen defect
location: `docs/product.md:108`, `docs/product.ko.md:108`, `docs/architecture.md:735`, `docs/architecture.ko.md:735`, `docs/design.md:504`, `docs/design.ko.md:504`, `docs/design.md:519`, `docs/design.ko.md:519`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:12`
evidence: executed: `git grep -n -E 'stated in words|states in words|말로 적었거나|말로만 적었거나|by its number, or this work|번호로 적었거나|stood whole in sight|온전히 보이던' -- docs`, the cells of *Probes* through `daemon/path-plan.ts#overlapOrders`, and a view with two unread heavy decisions in the built app (*Probes*)
```

Why it matters: each is a sentence of a document a later reader builds or answers by, and the changelog is what the person reads. They are given together, in the order of the files. The search is a sample: a statement in other words escapes it. It printed the lines above, and line 493 of both editions of `docs/design.md`, which speaks of a terminal's tabs.

1. `docs/product.md:108`: several open work items of one issue give no arrow. Where the daemon names the one that goes on, one stands (finding 3).
2. `docs/product.md:108` and `docs/architecture.md:735`: an order not read is one "in words with no issue's number", and the cell is read "where it names an issue by its number, or this work". `overlapOrders` reads a cell only where it holds numbers alone. `#12, once its second part is in`, `#12 first`, `**#12**` and a number in code marks name #12 and are counted as not read. So is "this work" in a row whose first cell names no issue by number. A framer who writes "#12 first" by these sentences gets no arrow.
3. `docs/design.md:504`: the number of the issue stands where more than one open work item was made from it. At the target nothing stands there (finding 2), and where the daemon names one of them its title stands.
4. `docs/design.md:519` and the changelog: an unread heavy decision that stood whole in sight stays in sight as the person comes back. `keepPlace`, `viewOpened` and `keepInSight` of `decisions-in-sight.ts` hold the first unread one alone. With two in sight and 200px come in above while the person was away, the first stood in sight and the second below the column. That the first alone is held is right, since two may not fit.
5. `docs/design.md:519`: the sentence this phase put in, "One they scrolled out of sight stays where they left it.", stands between "stays in sight" and "Where that would move what the person points at". "That" now points at the decision left where it was, and so does the Korean "그러느라". It goes after that sentence.

`docs/product.md:108`, from "Where several open work items" to "how many of those there are.", with findings 1 and 2 fixed:

```text
No arrow stands for an issue that is closed on GitHub, unless the daemon still holds the build for it. None stands where several open work items were made from the issue a plan names and the daemon does not say which of them goes on, where none is open and several are archived, where its work goes to another branch, or where an order names an archived work item. The lane that waits names what it waits for, by the issue's number where no one lane stands for that work, and the lane that comes first says how many work items wait for it, directly or through others. Where its chain stopped, or its pull request was closed without a merge, that count stands out. An order is read only where its cell holds the numbers of issues and nothing else, or "this work" in a row that names the other work by its issue's number. Every other order that the plan of an open work item states, and one stated both ways round, gives no arrow, and the lane says how many of those there are.
```

Where finding 2 is deferred, its third sentence opens: `Where an arrow stands, and once the daemon holds the build, the lane that waits names what it waits for. The lane that comes first says how many work items wait for it, directly or through others.`

`docs/product.ko.md:108`, from "계획이 적은 이슈로 만든 열린 작업이 여럿이거나" to "줄이 말합니다.":

```text
GitHub에서 닫힌 이슈에는, 데몬이 그 이슈 때문에 구현을 아직 붙잡고 있을 때가 아니면 화살표가 서지 않습니다. 계획이 적은 이슈로 만든 열린 작업이 여럿인데 그 가운데 어느 것이 이어 가는지 데몬이 말하지 않았거나, 열린 작업은 없고 보관한 작업이 여럿이거나, 그 일이 다른 브랜치로 가거나, 순서가 보관한 작업을 적었을 때도 서지 않습니다. 기다리는 줄은 무엇을 기다리는지 말하고, 그 일을 나타내는 줄이 하나로 정해지지 않으면 이슈 번호로 말합니다. 먼저 오는 줄은 직접 또는 다른 작업을 거쳐 자신을 기다리는 작업이 몇 개인지 말합니다. 먼저 오는 작업의 체인이 멈췄거나 그 PR이 머지되지 않고 닫혔으면 그 수가 도드라집니다. 순서는 칸에 이슈 번호만 있을 때와, 상대 작업을 이슈 번호로 적은 행의 칸에 "this work"만 있을 때 읽습니다. 열린 작업의 계획이 그 밖의 말로 적었거나 양쪽으로 다르게 적은 순서에는 화살표가 없고, 그런 순서가 몇 개인지 줄이 말합니다.
```

`docs/architecture.md:735` and `docs/architecture.ko.md:735`, the sentence of the *Merges first* cell:

```text
The board reads the table's *Merges first* cell where it holds the numbers of issues and nothing else, or "this work" in a row that names the other work by its issue's number, to draw an order between two merges, and no other code of Owlery reads the table.

표의 *Merges first* 칸에 이슈 번호만 있거나, 상대 작업을 이슈 번호로 적은 행의 칸에 "this work"만 있으면 보드가 그것을 읽어 두 머지의 순서를 그리고, Owlery의 다른 코드는 그 표를 읽지 않습니다.
```

`docs/design.md:504`, the sentence that opens "After the steps of a work item that is open and waits", and "1 merge order not read" after it:

```text
After the steps of a work item that is open and waits stands "Waits for" and the title of the work that comes first, or the number of its issue where no open work item was made from it, with "and 1 more" after it where several come first, and with "the merge of" before it where the order is one of two merges. Where several open work items were made from the issue and the daemon names none of them, or its work goes to another branch or has no lane here, "Built after #12" stands for a build, and for an order of merges with open work "Waits for the merge of #12".

"1 merge order not read" stands before that where the plan of an open work item holds an order that is stated in any other way than by the numbers of issues alone or by "this work", or both ways round.
```

`docs/design.ko.md:504`, the same two:

```text
열려 있고 기다리는 작업이면 걸음들 뒤에 "Waits for"와 먼저 오는 일의 제목이 서고, 그 이슈로 만든 열린 작업이 없으면 이슈 번호가 섭니다. 먼저 오는 일이 여럿이면 그 뒤에 "and 1 more"가 붙고, 두 머지의 순서이면 그 앞에 "the merge of"가 붙습니다. 그 이슈로 만든 열린 작업이 여럿인데 데몬이 어느 것인지 말하지 않았거나, 그 일이 다른 브랜치로 가거나 여기에 줄이 없으면, 구현의 기다림은 "Built after #12"로 서고, 열린 작업과의 머지 순서는 "Waits for the merge of #12"로 섭니다.

열린 작업의 계획에 이슈 번호만으로나 "this work"로 적지 않은 순서나 양쪽으로 다르게 적은 순서가 있으면 그 앞에 "1 merge order not read"가 섭니다.
```

Where finding 2 is deferred, the second sentence of the first paragraph goes, and in its place stands: `Where several open work items were made from it, or its work goes to another branch or has no lane here, nothing stands until the daemon holds the build.` In Korean: `그 이슈로 만든 열린 작업이 여럿이거나, 그 일이 다른 브랜치로 가거나 여기에 줄이 없으면 데몬이 구현을 붙잡기 전에는 아무것도 서지 않습니다.`

`docs/design.md:519` and `docs/design.ko.md:519`, from "An unread heavy decision that stood" and "온전히 보이던":

```text
The first unread heavy decision stays in sight where it stood whole in sight, also as the person leaves the view and comes back, whatever came in above it meanwhile. Where that would move what the person points at, the next opening of the view brings the decision into sight instead. One the person scrolled out of sight stays where they left it.

아직 읽지 않은 첫 무거운 결정은 온전히 보였으면 계속 보이고, 사람이 작업 화면을 떠났다 돌아와도 그사이 위에 무엇이 들어왔든 보입니다. 그러느라 사람이 가리키는 것이 움직이게 될 때는, 작업 화면을 다음에 열 때 그 결정을 보이는 자리로 가져옵니다. 사람이 스크롤해 벗어난 결정은 떠날 때의 자리에 둡니다.
```

The changelog's bullet, its first two sentences:

```text
- **The first heavy decision you have not read is still there when you come back.** If it stood in sight in a work item's view and you leave the view and return, it is in sight again, also where the path or something else came in above it meanwhile.
```

```aicd
verdict: fixed 20d3c86a1
answer: The five are reworded in both editions for what the code does after finding 2, in the pass's own words, since the round's text did not hold in each state: it let the daemon's hold bring an arrow for a closed issue whose merge is known, it had every lane that waits name its wait, also where the other work's plan alone states the order, and it gave an issue outside the milestone as known to be closed. The window's own sentence said of an order not read that the plan states it in words, which `#12` in bold is not. It says "in a form Owlery does not read" now. In the same reading the pass mended the number that stands for work with more than one work item, which stands only where the daemon does not say which goes on (`docs/design.md`, `docs/design.ko.md`, the changelog, `user-flow.md`), and the press on a wait that names an issue's number, which opens the lane's own work item. The round's search prints three places still: the row on a terminal's tabs of the two editions of `docs/design.md`, and no sentence of this fact, and the row on the path in `docs/design.md`, which says now that the first unread heavy decision alone is held. Cases that drive another program: none in `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md`, `apps/desktop/src/renderer/view/board-waits.ts`
```

## Confirmations

What matched: each arrow is a wait that the daemon's hold or a plan states, finding 1 excepted. In the 20,000 random boards (80,892 open work items, 50,474 arrows) no arrow led into work that merged or was archived, each waiting lane named a wait, and the count of each lane was the number of lanes its arrows reach. Two plans that name each other draw an arrow each way, and no lane counts itself (`view-board-waits.test.ts:129`).

What matched: a heavy decision in sight stands in sight again. `viewOpened` puts back the person's own scroll and then moves only for the decision that stood whole as the view was left. It lets go of the time the decision was shown, so a return alone counts no read, and `keepPlace` writes only for the work item whose view is drawn, so a late path moves no other view's place. A decision the person scrolled out stays out.

What matched: a lane stands at its end at every width, and a lane the person scrolled back stays. `HeldScroll` counts from the end, so the signs, the room it makes and its bounds hold under `direction: rtl`, and the steps inside read left to right. With the direction taken away the case of the widths is red. The board's own up and down scroll is as it was.

What matched: an archived work item's step opens its record with a press and with Enter. Each face is a button, the dialog takes the keyboard, and its close gives it back to the step by its address where the lane was drawn anew. A late answer to a closed dialog is said nowhere.

What matched: the arrows are no stop for a screen reader and carry nothing alone. What each says stands in the two lanes as words, and the width of the two columns leaves the lanes their room.

Cases that drive another program:

- `apps/desktop/test/board.test.ts` "lists the open milestones": the reads of the menu and of the lanes stand on the page with the milestones and the lanes, shown reached by `openBoard` and `openLanes`, line 197 and line 201
- `apps/desktop/test/board.test.ts` "opens a work item's view at the step a press names": the added read of the archived lane stands on the lanes, shown reached by `openLanes` of the case; the addresses opened, on the two lines of the stand-in, shown reached by the `until`, line 228
- `apps/desktop/test/board.test.ts` "keeps the step under the pointer, the one with the keyboard": each read after a review stands on the lane with that review, shown reached by `nextReview`; the scroll back and to the end stand on the page's own layout, two frames after, lines 373 to 388
- `apps/desktop/test/board.test.ts` "shows a lane's end at every width": the reads in one task stand on the lane at its end, shown reached by the read at line 394; the later ones on two frames, and the last on `nextReview`
- `apps/desktop/test/board.test.ts` "keeps the lane under the pointer where it stood as a lane above it goes": the reads stand on the lanes without the issue, shown reached by the `until` of `issueAbove`, line 415; the last on the room gone, shown reached by the `until`, line 438
- `apps/desktop/test/board.test.ts` "keeps the lane under the pointer where it stood as a lane comes in above it": the read stands on the issue's line, shown reached by `issueAbove`, line 451
- `apps/desktop/test/board.test.ts` "is read by the keyboard": the keys stand on the lanes, shown reached by `openLanes`, line 475; the plan in the sheet, by the `until`, line 490
- `apps/desktop/test/board.test.ts` "says why a repository's milestones could not be read while one of them is picked too": the added answer of the stand-in stands before the press that asks, line 543, and the read after it is the `until`, line 544
- `apps/desktop/test/board.test.ts` "scrolls a lane that holds no button with the arrows": the keys stand on the narrow board, shown reached by two frames, line 619; the scroll, by the `until`, line 627
- `apps/desktop/test/board.test.ts` "draws an arrow for each wait two plans name": the reads of the arrows and the words stand on five lanes with their paths, shown reached by the `until` and the `quiet` of `openWaits`, lines 639 and 640; the colour, on the chain that stopped, by the `until`, line 665; the arrow left, on the merge, by the `until`, line 668; the milestone with no wait, by `openLanes`, line 673
- `apps/desktop/test/board.test.ts` "opens the record of a step of an archived work item": the reads of the dialog stand on the record's text, shown reached by the `until`, lines 688 and 700; the close over the lane drawn anew, by the `until` for "Merged", line 693; the keyboard on the step, by its `until`, line 695; the reads beside an answer held back, by `keptBack`, lines 705 and 712; the last refusal, on the dialog closed, by the `until` and two frames, lines 714 and 716
- `apps/desktop/test/board.test.ts` "asks for the milestones of a repository that is hidden and shown again": the counts of the asks stand on the menu drawn from the lists, shown reached by the `until`, lines 729 and 732
- `apps/desktop/test/heavy-decision-view.test.ts` "stands in sight still as the person comes back to a view whose path came in" and "lets the person come back to what they read": the path handed over and the press that leaves stand in one task on an answer held back, shown reached by `answerKept`; the reads after on the view, by `open`
- `apps/desktop/test/heavy-decision-view.test.ts` "stands in sight still as the person comes back to a view that grew above it": the reads stand on the view with its path, shown reached by the `until` for a node; each return on the view, by `open`
- `apps/desktop/test/usage-hold-view.test.ts` "starts a held chain at the dialog's Start now": the read of the sentence stands on the list that carries the stop, shown reached by its own `until`, line 193
- `apps/desktop/test/screenshots-board.ts` `board`: the shot stands on the seven lanes with their paths, shown reached by the `until`, line 68; the way back on both branches taken back, by `listsName`, lines 76 and 79
- none in `apps/desktop/test/view-board.test.ts`, `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process

One subject: `apps/desktop/src/renderer/index.html` the markup of the window's one page with its one style sheet, which grew by the rules of the arrows and by the dialog of a step's record.

One subject: `apps/desktop/src/renderer/renderer.ts` the wiring of the window's messages and screens to their modules, which grew by one import and two calls, while the arrows, the dialog and the scroll stand in modules of their own.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line to judge.

Carried from the earlier rounds and not reached again: the reading of the steps and of the short form of the path (rounds 1 to 21), and the release's own lane (rounds 25 to 30).

## Nits

| What differs | Location |
|---|---|
| *Scope* item 12 and S29 have the words "after it merges" and "merges first" on the arrow. The build has them in the facts of the two lanes, where a screen reader reads them too. | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md` *Scope*, and S29 in *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The join with phase 8, where a lane must not name one wait twice: that phase is not in this tree | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/trail/phases/phase-7.md` | the orchestrator, at the merge of the base |
| Whether the whole suite passes at the target, and the shot of the board beside the build | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md` `## Not verified` | the orchestrator, by the broad run and the screenshot run |

## Probes

| Command | Result |
|---|---|
| A case written in the clone, `test/test_tmp_waits.test.ts`: 20,000 random boards, each arrow held against `prerequisiteHold` at the moment the build would start, each count against the arrows | passed as a report. Every arrow the hold contradicts has a closed issue with a work item here that did not merge. Held with no arrow: the work goes to another branch 5,856, several open 1,201, several archived 257 |
| `overlapOrders` on 13 cells in that file | `#12`, `this work` and `#7 and #12` give an order; `#12` in code marks or in bold, `#12 first`, `#12, once its second part is in`, and `this work` in a row with no number count as not read |
| The cases of findings 1 to 3 in `test/view-board-waits.test.ts`, run with `test/view-board.test.ts` | `at the target:` the cases of findings 1 and 2 fail, 35 pass; with both fixes 37 pass and `tsc --noEmit` exits 0 |
| `agentic mutate` of the daemon's `workItems` in `laneOf`, over the same two files | survived. With finding 3's case and finding 1's fix in place, the same change is red |
| `agentic mutate` of `workOfIssue` in `laneOf` to the first open work item of the issue, over the same two files | red |
| `agentic mutate` that empties the `ResizeObserver` of `initBoard`, over the whole of `test/board.test.ts` | survived, 26 passed |
| The same with finding 4's lines added, `-t 'every width'` | green without the change, red with it: at 4000px the line at the start still stands |
| `agentic mutate` that takes `direction: rtl` from `.lane-steps`, `-t 'every width'` | red |
| A case in `test/heavy-decision-view.test.ts` of a view with two unread heavy decisions, both whole in sight, left, 200px put in above, and opened again | the first in sight, the second below the column |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | names `index.html` (2,474 lines, 2,442 at the base) and `renderer.ts` (977, 975 at the base) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
