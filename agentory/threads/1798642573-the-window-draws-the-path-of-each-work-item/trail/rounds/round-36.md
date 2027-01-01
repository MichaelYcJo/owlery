# Review round 36: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: b1c3fdb564f0debaaea65b4208d7e541619d2840, fixes 950b9df64..b1c3fdb56
```

A verifying round over the fixes of round 35 and the join of the arrows with the rings of phase 8. The five closes hold. One `must` finding is open, over sentences that leave out the ring and say something false where one stands, and one `should`, over an order named twice. The merge `98c6328d3` lost and doubled no sentence. Phase 8's own code was read only where the board meets it, since rounds 31 to 34 hold it.

## Findings

### 1. Five sentences about the waits are false where a ring stands, where Owlery holds the build, or where several work items were made from a closed issue

```aicd
severity: must
kind: unforeseen defect
location: `docs/product.md:108`, `docs/product.ko.md:108`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md:64`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md:65`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md:66`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:14`
evidence: executed: 20,000 random boards with rings (*Probes*), five boards written out (*Probes*), and `git grep -n -i "no arrow\|arrow each way\|화살표가 없\|화살표와 글" -- docs agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md`
regression: round-35#5
```

Why it matters: the pass that closed round 35's finding 5 wrote these sentences at `20d3c86a1`, and the join then brought the ring's words into the lanes. The frame has a lane say what it waits for (S29) and both work items name their ring (S31), and the two together were written for a ring of two open issues whose lanes both stand. An inspector or a person who checks one of the other states finds the document contradicted. Each of these is false, and not only silent:

1. **`docs/product.md:108`, a closed issue.** "a plan that names it gives no arrow and no words". Where the daemon names the two on a ring, the lane says "Waits for “Work 1”, which waits for this" though #1 is closed on GitHub. The next sentence excepts only a build the daemon holds, and this stands before any build comes to its turn. 898 lanes of the random boards are in this state, and for 454 of them the daemon's hold would pass the issue. The words themselves are the daemon's and a limit phase 8 states, so the sentence gives way and not the code.
2. **`docs/product.md:108`, work with no lane here.** "the lane whose own plan names it gives the issue's number". On a ring with work of another milestone, the lane gives that work's title. 294 lanes.
3. **`user-flow.md:64`.** "The lane says “Builds after” with the number of the issue until its build begins". Once the chain rests on the wait, the lane says "Waits for #1", as `docs/design.md:504` has it. This is the common one of the five: every such work item on Owlery's chain comes to it.
4. **`user-flow.md:66`.** "with an arrow where the issue is closed and Owlery knows of no merge". Where two open work items were made from the closed issue, the lane says "Waits for #1" and no arrow stands. `docs/product.md:108` has the condition, "where one lane stands for the work".
5. **The changelog's bullet on the board.** Of work the board has no one line for, it gives "Waits for #12, which waits for this" on a ring. With work of another milestone the line gives its title.

`docs/design.md:504` and its Korean edition hold in each of these states, and so do the two paragraphs of `docs/architecture.md`.

These leave a case out and are not false. They need no fix for this round, and the texts below take in the first two at the cost of a few words:

- `docs/product.md:108`, "Two lanes can have an arrow each way, where each plan has its build begin after the other": two plans that each have the other's work merge first also give an arrow each way, a broken one.
- `docs/product.md:108`, the same place: a ring through a closed issue, or through an issue with several work items, has no arrow from that work.
- The changelog, "An arrow goes once the work it comes from merged or its issue in the milestone was closed on GitHub": a whole arrow also goes as the build begins.
- `gaps.md`: of a closed issue whose work the base lacks, the board says nothing until the chain comes to its build, and Owlery then holds it. `docs/product.md` says so by "counts as done here".

`docs/product.md:108`, the two places:

```text
so a plan that names it gives no arrow, and no words but those of a ring, and an order of two merges has neither where either issue is closed.

Two lanes can have an arrow each way, where each plan has the other work come first. Where the daemon names work items whose builds wait for each other, straight or through others, each lane says once, in what happens now, which work waits for it in turn, by its title or by its issue's number where several work items were made from it, and names beside it whatever else it waits for. It says so also where the issue of that work is closed on GitHub or the work has no lane here, and then no arrow comes from that work
```

The first stands for "so a plan that names it gives no arrow and no words, and an order of two merges has neither where either issue is closed." The second stands for "Two lanes can have an arrow each way, where each plan has its build begin after the other. Where the daemon names the two as work items whose builds wait for each other, as it does those of a longer ring, each lane says once, in what happens now, which work waits for it in turn, and names beside it whatever else it waits for", and the link to `docs/architecture.md` follows it as it does now.

`docs/product.ko.md:108`, the same two:

```text
그래서 계획이 그 이슈를 적었어도 화살표가 없고, 글도 고리를 말하는 것밖에 없습니다. 두 머지의 순서는 어느 한쪽의 이슈가 닫혔으면 둘 다 없습니다.

두 계획이 서로 상대의 일이 먼저라고 했으면 두 줄 사이에 화살표가 양쪽으로 설 수 있습니다. 데몬이 구현이 직접 또는 다른 작업을 거쳐 서로를 기다리는 작업들을 알리면, 줄마다 지금 일어나는 일에서 어느 일이 다시 이 작업을 기다리는지 한 번 말합니다. 그 일은 제목으로 적고, 그 이슈로 만든 작업이 여럿이면 이슈 번호로 적습니다. 그 밖에 기다리는 것은 그 옆에 적습니다. 그 일의 이슈가 GitHub에서 닫혔거나 그 일의 줄이 여기에 없어도 그렇게 말하고, 그때는 그 일에서 나가는 화살표가 없습니다
```

`user-flow.md`, in the nodes `unnamed`, `inturn` and `nowait`, each in place of the words named:

```text
unnamed, for "with the number of the issue until its build begins.":
with the number of the issue until Owlery holds the build for it, and then #quot;Waits for#quot; with that number, until the build begins.

inturn, for "The arrows stand as for any build, so two lanes can have one each way":
The arrows stand as for any build, so two lanes can have one each way. None comes from work whose issue is closed on GitHub or that has no one lane here, and the lane says so all the same

nowait, for "with an arrow where the issue is closed and Owlery knows of no merge":
with an arrow where the issue is closed, one lane stands for the work and Owlery knows of no merge
```

The edge to `nowait` opens with "it merged, its issue is closed on GitHub, or": `it merged, its issue is closed on GitHub and Owlery finds no ring, or`.

The changelog, in place of `or "Waits for #12, which waits for this" where Owlery names the two as waiting for each other`:

```text
or, where Owlery names the two as waiting for each other, "Waits for #12, which waits for this", with the title for the number where Owlery holds one work item for it
```

```aicd
verdict: fixed c98f25d5c
answer: The five sentences are corrected in both editions of `docs/product.md`, `user-flow.md` and the changelog. Three of the round's texts would have been false in a state of their own, so the pass claims less there. "And then no arrow comes from that work" is out of `docs/product.md` and of `user-flow.md`: once the daemon holds the build for the closed issue, an arrow stands. "`Waits for` with that number" is out of `user-flow.md`: for work of another milestone the daemon's hold gives the title. "Which work waits for it in turn" names one such work, since a work item on several rings names one. `docs/product.md` also gave the number "until the build begins", which the daemon's hold ends before, and says so now. Of the four places that only left a case out, one clause each makes whole: the arrow each way, the whole arrow that goes as the build begins, and the closed issue whose work the base lacks, in `gaps.md`. The ring through a closed issue or through several work items takes no clause of its own.
```

### 2. A lane names one merge order twice, by title and by number, where the plan of one of several work items of the issue states it too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/board-waits.ts:120`, `apps/desktop/test/view-board-waits.test.ts:133`
evidence: executed: the case below at the target and with the fix, and the random boards of finding 1 (*Probes*)
regression: round-35#2
recurs: round-35#1
```

Why it matters: the unit is `laneWaits`, which finding 1 of round 35 names too, and its `noLane` is what the fix `cfe6b7b33` added. The frame has the waiting lane name the work that comes first (S29). The fix added the issue's number where no one lane stands for the work, and looked at the lane's own plan alone. Work 1 and work 5 are two open work items of #1. Work 1's plan has its own work merge before #2, and work 2's plan has #1 merge first. An arrow comes from work 1, and work 2's lane says "Waits for the merge of “Work 1”" and after it "Waits for the merge of #1". A person reads two merges to wait for, where the plans state one order. It is rare: 39 times over 55,763 lanes of boards made dense with such orders.

The fix leaves the number out where the arrow's own words name the issue:

```diff
diff --git a/apps/desktop/src/renderer/view/board-waits.ts b/apps/desktop/src/renderer/view/board-waits.ts
index 313ca4098..c2014042a 100644
--- a/apps/desktop/src/renderer/view/board-waits.ts
+++ b/apps/desktop/src/renderer/view/board-waits.ts
@@ -117,7 +117,9 @@ export function laneWaits(works: readonly WorkOnBoard[], issues: readonly IssueO
     const pair = JSON.stringify([wait.first, wait.then]);
     if (!made.has(pair)) made.set(pair, wait);
   }
-  return { waits: [...made.values()], noLane };
+  // An order that the plan of one of several work items of the issue states too is said by that one's lane, which the arrow comes from.
+  const saidByArrow = ({ then, issue, of }: WaitWithNoLane): boolean => of === "merge" && [...made.values()].some((wait) => wait.then === then && works.some((each) => each.key === wait.first && each.workItem.issue?.number === issue));
+  return { waits: [...made.values()], noLane: noLane.filter((each) => !saidByArrow(each)) };
 }
 
 /** The lanes that wait for the one given, directly or through others, each once and never the lane itself. */
diff --git a/apps/desktop/test/view-board-waits.test.ts b/apps/desktop/test/view-board-waits.test.ts
index 0412f08f3..59938c66f 100644
--- a/apps/desktop/test/view-board-waits.test.ts
+++ b/apps/desktop/test/view-board-waits.test.ts
@@ -152,6 +152,11 @@ describe("a wait between two lanes (S29)", () => {
     expect(words({ ...build, ...merge }, { archivedAt: 5 }, ...two)).toEqual([]);
   });
 
+  it("names an order of two merges once where the plan of one of several work items of the issue states it too", () => {
+    const shown = lanes([[work(1), { order: [{ issue: 2, first: "this" }] }], [work(5, { issue: issue(1) })], [work(2), { order: [{ issue: 1, first: "it" }] }]]);
+    expect([arrows(shown), wordsIn(shown, "work 2")]).toEqual([["work 1 > work 2 merge"], ["Waits for the merge of “Work 1”"]]);
+  });
+
   it("says in a sentence what the plan has and why no lane is named, and a press opens the view of the lane's own work item", () => {
     const nodes = (tied(lanes([[work(1, { baseBranch: "release/x" })], [work(3, { baseBranch: "release/x" })], [work(2), { buildAfter: [70, 71], order: [{ issue: 1, first: "it" }, { issue: 3, first: "it" }] }]]), "work 2") as Extract<Lane, { kind: "work" }>).nodes.slice(-2);
     expect(nodes).toMatchObject([
```

Two likenesses of it stand and are no finding. "Builds after #5" beside "Waits for the merge of “Work 6”", or the daemon's "Waits for #5" beside it, where work 6 is one of several of #5, are two facts of two plans: the build waits for any one of them, and work 6 merges first. Where "the merge of “Work 3” and 1 more" counts two work items of one issue, both plans state it.

```aicd
verdict: fixed 1e198c5e8
answer: The round's fix, with its case, and two more beside it: a build of the same issue and an order with other work are still named, and an arrow from that work item to another lane takes nothing out of this one. Each part of the condition is red under `agentic mutate`, one of them after the second case came. The sentences that give the number "while an open work item of that issue has a lane" except this state now (`c98f25d5c`).
location: `docs/product.md:108`, `docs/product.ko.md:108`, `docs/design.md:504`, `docs/design.ko.md:504`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md`
```

## Confirmations

```aicd
confirms: round-35#1
```
What holds: in the 20,000 random boards no arrow and no word of a build stands for a closed issue, but where the daemon holds the build for it and on a ring (finding 1). No merge order is named where either issue is closed. The step past the round's fix is right: an order needs both works open. `agentic mutate` of the condition is red.

```aicd
confirms: round-35#2
```
What holds: every issue that holds a build, and is open on GitHub with no merge known, is named in the lane, with or without one lane for it. The number that stands for work outside the milestone can be of merged work, which the words "Builds after" do not deny and `gaps.md` says. "Builds after" is right over the round's "Built after": beside "Plan 1 phase" the round's words read as done.

```aicd
confirms: round-35#3
```
What holds: the case stands, and the mutant that dropped the daemon's `workItems` is red.

```aicd
confirms: round-35#4
```
What holds: the lines stand in "shows a lane's end at every width", and the mutant that empties the `ResizeObserver` is red.

```aicd
confirms: round-35#5
```
What holds: the five sentences of that finding are corrected in both editions, and the pass's wording of closed issues and of orders read is truer than the round's. What the new text leaves out is finding 1 of this round.

What matched: the join names each wait once. On 7,184 lanes that stand on a ring, no lane names the ring's next issue a second time, whether the daemon holds the build, the plan alone names it, or an order of merges goes the same way, and every other issue the lane waits for stands beside it. Each of the two filters and the condition on the ring's node is red under `agentic mutate`.

What matched: the words take the meaning they should. "Builds after #12" reads as what this work will do, its sentence says that the plan has it so and why no lane is named, and "Waits for" is kept for what the board knows to be open or the daemon holds.

What matched: the keyboard. Tab stops at a lane's end at most twice, and only where the lane counts something. The arrow down goes to the next lane from there as from any step, so a person who wants the next lane pays nothing. The card shows the whole sentence, and with `tabIndex` taken away the case is red. Once the record's dialog closes, the keyboard stands on the group that took the step in, on the lane's first button, or on the menu.

What matched: the merge. A comparison of the sentences of each of the thirteen files both parents changed, with the merge base and both parents, found each change of either side once in the six documents, the changelog and `user-flow.md`. The one limit it brought back into `gaps.md` is out again at `7a8009e54`.

Cases that drive another program:

- `apps/desktop/test/board.test.ts` "shows a lane's end at every width": the reads at 4000px and at 1230px stand on the lane at that width, shown reached by the two frames after each, and the read beside them of whether the lane scrolls
- `apps/desktop/test/board.test.ts` "shows the whole sentence of the words at a lane's end": the keys stand on the five lanes with their paths, shown reached by `openWaits`, line 645; each read after a key on the page's own handler, which ended as the key's call returned; the read of the count that changed, by the `until`, line 714; the keyboard on the title, by the `until`, line 717
- `apps/desktop/test/board.test.ts` "opens the record of a step of an archived work item": as round 35 has it, with the first press in a helper, which scrolls the step into sight and waits two frames
- `apps/desktop/test/board.test.ts` "gives the keyboard, once the record is closed": each press stands on the lane with that step, shown reached by `openWaits` or by the `until` at line 795 or 808; each close on the record's text, by the `until` at line 788 or 801; the path handed over on the daemon's answer, by `answerKept`, line 776; the lane drawn with it, by the `until` at line 791 or 804; the keyboard, on the dialog closed, by the `until` at line 780 and two frames; the last read on the lane without the merge, by the `until`, line 818
- none in `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process

The test files of phase 8 that the merge brought in are in the statements of rounds 31 to 34.

One subject: `apps/desktop/test/board.test.ts` the board of a milestone in the built app, whose cases share one app and its stored repository, which grew past the guide by the arrows, the words at a lane's end and the records of an archived work item.

One subject: `apps/desktop/src/renderer/index.html` the markup of the window's one page with its one style sheet, which grew by the focus of the words at a lane's end.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes at the target, and the shots of the board | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md` `## Not verified` | the orchestrator, by the broad run and the screenshot run |

## Probes

| Command | Result |
|---|---|
| A case written in the clone, `test/test_tmp_ringboard.test.ts`: 20,000 random boards of 2 to 6 work items on 7 issues, of which 5 are in the milestone, with closed issues, several work items of one issue, another branch, archives, merges the base lacks and chains at their build. The rings come from `RingsSubject`, and each lane's words are held against `prerequisiteHold` | 55,763 open lanes, 7,184 on a ring, 16,193 held by the daemon. Left out though the daemon would hold the build: a closed issue that is not done 3,488 and a merge the base lacks 626, each before the chain comes to its build. Named though it holds nothing: on a ring whose issue GitHub shows as done 454, and "Builds after" merged work outside the milestone 154. Named twice: the order of finding 2, 39, and the two likenesses it names |
| The same with finding 2's fix | no order named by title and by number |
| A case written in the clone, `test/test_tmp_states.test.ts`, five boards | a ring with #1 closed: "Waits for “Work 1”, which waits for this" and no arrow from it. The daemon's hold for a closed #1 of two open work items: "Waits for #1", no arrow. The same for an open #1: "Waits for #1". Two plans that each have the other merge first: a broken arrow each way. A ring with work of another milestone: its title, no arrow |
| Finding 2's case in `test/view-board-waits.test.ts`, run with `test/view-board.test.ts` | `at the target:` it fails on "Waits for the merge of #1", 43 pass; with the fix 44 pass and `tsc --noEmit` exits 0 |
| `agentic mutate src/renderer/view/board-waits.ts` over the same two files: the daemon's `workItems` dropped, the closed issues unread, the open work of an order unasked | 3 red |
| `agentic mutate src/renderer/view/board.ts` over the same two files: the ring's issue left in the named waits, in the numbers, and left out without the ring's node | 3 red |
| `agentic mutate src/renderer/board.ts` over `test/board.test.ts` `-t 'every width|whole sentence of the words'`: the `ResizeObserver` emptied, the words at a lane's end no stop of Tab | 2 red |
| The sentences of each file that both parents of `98c6328d3` changed, counted in the base, the parents and the merge | no sentence of the documents lost or doubled |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | of the files the fixes changed, `index.html` (2,475 lines) and `board.test.ts` (857) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
