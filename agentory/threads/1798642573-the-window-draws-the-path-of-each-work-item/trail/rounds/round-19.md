# Review round 19: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 1caae875e78fb53345982f65c442491219afb8f4 against origin/release/next
```

The round reads phases 4 and 5, `a601d3588..1caae875e`: the count of a workflow's reruns, and the end of the path. Phases 1 and 2 were read in rounds 1 to 5 and 9, and what they established of the steps, the strip and the reading of the records is carried from there. Rounds 6 to 8 stand on another branch. Four findings are open: two `must` and two `should`.

## Findings

### 1. The path names, and opens, a work item that the build does not wait for

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/shared/path-live.ts:130`, `docs/design.md:514`, `docs/design.ko.md:514`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_waits.test.ts` in the round's clone, which gives the daemon's own `besideOn` and `prerequisiteHold` a scene and puts their answer into `pathLive`, `lineText` and `waitPlace`
```

Why it matters: `changelog.md` says "Where Owlery holds no work item for it, you see the number of its issue", and `docs/design.md` says the same of "Waits for". `workOf` breaks this in two ways. Its second look takes any work item of the repository that was made from the issue. The daemon looks only at those on the same base (`prerequisite-hold.ts#besideOn`). Its first look takes the first listed of several.

| The scene, a build that waits for issue 7 on `release/next` | The view's foot, from the daemon | The path |
|---|---|---|
| The one work item of issue 7 is built on `hotfix/0.23.1` | "Owlery holds no work item for #7 on `origin/release/next`" | "Waits for “Speed up search for 0.23.1”", which is yours, and a press opens it |
| The same one, already merged into the hotfix | the same | the same, so the path waits for work that merged |
| Two work items on `release/next`, the first asleep, the second at work | both are named as ones that can end the wait | the first alone, and a press opens the one nobody works on |
| The first stopped, the second closed its pull request | "pull request #12 was closed without a merge" | the first alone |

In each of these the line in the lists says "Build waits for #7", which is true. What it costs: the person opens the wrong work item and waits for it, or lets the wait go because that one merged. The first two rows come wherever an issue is mended on a hotfix's branch and on the next release's. The last two come where an issue was started a second time, which is the limit the build's hand-back names.

Saying nothing of a title where it is not certain costs one condition, and the number of the issue is what the documents promise there. Naming both titles would make the longest node of the path longer, for a case that is rare. So the change below names a title only where exactly one work item is meant. `sameBase` moves into `apps/desktop/src/shared/protocol-release.ts`, beside the `ofRelease` it is made of, so that the window and the daemon look an issue up alike.

```diff
diff --git a/apps/desktop/src/shared/path-live.ts b/apps/desktop/src/shared/path-live.ts
index ed39f70a..d3a9eeca 100644
--- a/apps/desktop/src/shared/path-live.ts
+++ b/apps/desktop/src/shared/path-live.ts
@@ -25,2 +25,3 @@ import type { PullRequest } from "./protocol-github";
 import type { WorkPath } from "./protocol-path";
+import { sameBase } from "./protocol-release";
 import type { WorkItem } from "./protocol-work-item";
@@ -128,5 +129,7 @@ function waitsForYou(workItem: WorkItem, why: string | null): LiveNode[] {
 
-/** The work item listed that an issue's work is done in, one whose progress can end the wait before another, or undefined where the lists hold none. */
-function workOf(waited: WaitedIssue, repoId: number, workItems: readonly WorkItem[]): WorkItem | undefined {
-  return workItems.find(({ id }) => waited.workItems?.includes(id)) ?? workItems.find((each) => each.repoId === repoId && each.issue?.number === waited.issue);
+/** The one work item listed that an issue's work is done in: the one whose progress the daemon says can end the wait, and otherwise the one made from the issue on the base the build waits on, as the daemon looks an issue up (`protocol-release.ts#sameBase`). Undefined where the lists hold none, and where they hold several, since nothing says which of them ends the wait. */
+function workOf(waited: WaitedIssue, { id: own, repoId, baseBranch }: WorkItem, workItems: readonly WorkItem[]): WorkItem | undefined {
+  const { issue, workItems: ends } = waited;
+  const [work, another] = workItems.filter((each) => (ends === undefined ? each.id !== own && each.repoId === repoId && each.issue?.number === issue && sameBase(each.baseBranch, baseBranch) : ends.includes(each.id)));
+  return another === undefined ? work : undefined;
 }
@@ -138,3 +141,3 @@ function waitsForWork(workItem: WorkItem, { waitsFor = [], says }: Chain, workIt
   if (first === undefined) return node("waits-for", "no-agent", "Waits for", "other work", says);
-  const named = issues.map((waited) => ({ waited, work: workOf(waited, workItem.repoId, workItems) }));
+  const named = issues.map((waited) => ({ waited, work: workOf(waited, workItem, workItems) }));
   const [work] = named.map((each) => each.work);
diff --git a/apps/desktop/src/daemon/prerequisite-hold.ts b/apps/desktop/src/daemon/prerequisite-hold.ts
index ef911f9a..eb735825 100644
--- a/apps/desktop/src/daemon/prerequisite-hold.ts
+++ b/apps/desktop/src/daemon/prerequisite-hold.ts
@@ -21,3 +21,3 @@ import { type Chain, type WaitedIssue, WAITS_FOR_WORK } from "../shared/protocol
 import type { PullRequest } from "../shared/protocol-github";
-import { ofRelease } from "../shared/protocol-release";
+import { sameBase } from "../shared/protocol-release";
 import { joinedWithAnd } from "./daemon-text";
@@ -140,7 +140,2 @@ function ringOf(issue: number, after: (issue: number) => readonly number[]): num
 
-/** Whether two work items share a base: both name one, and the two read the same without a remote's name, as `protocol-release.ts#ofRelease` reads a base. */
-export function sameBase(one: string | null, other: string | null): boolean {
-  return one !== null && other !== null && (ofRelease(one, other) || ofRelease(other, one));
-}
-
 /** The work items among `all` that the hold of `held` looks a named issue up in, in their order: each of the same repository, archived or not, but `held` itself, whose base is `held`'s (`sameBase`). */
diff --git a/apps/desktop/src/shared/protocol-release.ts b/apps/desktop/src/shared/protocol-release.ts
index eb665d67..509dc905 100644
--- a/apps/desktop/src/shared/protocol-release.ts
+++ b/apps/desktop/src/shared/protocol-release.ts
@@ -480 +480,6 @@ export function ofRelease(baseBranch: string | null, branch: string): boolean {
 }
+
+/** Whether two work items share a base: both name one, and the two read the same without a remote's name, as `ofRelease` reads a base. */
+export function sameBase(one: string | null, other: string | null): boolean {
+  return one !== null && other !== null && (ofRelease(one, other) || ofRelease(other, one));
+}
```

```ts
// apps/desktop/test/path-live.test.ts, after the case on the work its build waits for
  it("names the issue alone where no work item, or more than one, is the work the build waits for (S19)", () => {
    const issue = { number: 7, title: "x", url: "https://github.com/o/r/issues/7" };
    const base = "origin/release/next";
    const running = chain("running", { stages: [stage("build", 1)] });
    const waits = (waited: NonNullable<Chain["waitsFor"]>[number]): Partial<WorkItem> => ({ baseBranch: base, chain: chain("rested", { waits: "prerequisites", waitsFor: [waited] }) });
    const [first, second] = [{ ...SEARCH, issue, baseBranch: base }, { ...SEARCH, id: 3, title: "Speed up search, again", issue, baseBranch: base, chain: running }];
    // Two work items are made from the issue, and either one's merge ends the wait.
    const either = read(waits({ issue: 7, says: "#7 has not merged", workItems: [2, 3] }), { workItems: [first, second] }).nodes;
    expect([either.map(words), either[0]?.to]).toEqual([["no-agent / Waits for / #7"], null]);
    // The only one is built on another base, where Owlery holds no work item for the issue on this one.
    const person = waits({ issue: 7, says: "Owlery holds no work item for #7", person: true });
    expect(now(person, { workItems: [{ ...second, baseBranch: "origin/main" }] })).toEqual(["waiting / Waits for / #7"]);
    expect(now(person, { workItems: [{ ...first, chain: chain("stopped") }] })).toEqual(["waiting / Waits for / “Speed up search”"]);
  });
```

The case fails at the target and passes with the change. The other 58 cases of the file, `prerequisite-hold.test.ts`, `view-path.test.ts`, the built-app file `path-strip-now.test.ts` and the type check pass with it too. Three texts state the fact and take these words:

| Where | The words |
|---|---|
| `docs/design.md:514` | "Waits for" with the title of the other work item, the number of its issue where Owlery holds none or more than one, or the release |
| `docs/design.ko.md:514` | 다른 작업의 제목이나 Owlery에 그 작업이 없거나 여럿일 때의 이슈 번호나 릴리스를 말하는 "Waits for" |
| `changelog.md` | Where Owlery holds no work item for it, or more than one, you see the number of its issue. |

```aicd
verdict: fixed fce7cd849
answer: A title stands only where exactly one listed work item is meant: the one the daemon names as able to end the wait, or, where it names none, the one made from the issue in the same repository on the base the build waits on, looked up by the daemon's own `sameBase`, which moved to `protocol-release.ts`. Otherwise the issue's number stands and nothing is pressed. What the replaced lookup handled: the daemon's id, kept, held by "is the work its build waits for"; a work item made from the issue in the repository, kept, held by the last line of "names the issue alone"; another repository's issue 7, still refused, held by a line of the same case (6d7c5e3ab), since the old line passed by its missing base alone; the first of several, a work item on another base and the waiting work item itself, dropped as the defect, each held by a line of that case. Two mutants survived the first mutation run, the repository and the issue's number taken out of the lookup, and 6d7c5e3ab turns both red. The two editions of `docs/design.md` and `changelog.md` say "or more than one". S19 of `frame/design.md` still says "where Owlery holds none", which the orchestrator writes. Cases that drive another program: none in `apps/desktop/test/path-live.test.ts`: calls in the case's own process
location: `apps/desktop/src/shared/path-live.ts`, `apps/desktop/src/shared/protocol-release.ts`, `apps/desktop/src/daemon/prerequisite-hold.ts`, `apps/desktop/test/path-live.test.ts`
```

### 2. The policy on the approval line still allows a note two words, and the same row now asks for four

```aicd
severity: must
kind: unforeseen defect
location: `docs/design.md:513`, `docs/design.ko.md:513`
evidence: executed `git grep -n -F "two words" HEAD -- docs/design.md`; read `docs/design.md:513`, `docs/design.ko.md:513`, `apps/desktop/src/renderer/view/stages.ts`
```

Why it matters: the row opens with "a note of two words at most", and says further on that a wide note "breaks between its two words". The change wrote "1 of 3 phases" and "Phase 2 of 3" into the same row. The build changed the comment of `stages.ts` from "Two words at most" to "A few words" and left the policy as it was, in both editions. Whoever next works on the line has to pick one of the two sentences, and a review that takes the first would ask for the count of phases to go.

```diff
--- a/docs/design.md
-under the name a note of two words at most in `--ink-muted`
+under the name a note of a few words in `--ink-muted`
-A note wider than its place breaks between its two words.
+A note wider than its place breaks between its words.
--- a/docs/design.ko.md
-이름 아래의 두 낱말 이하의 메모(`--ink-muted`)가 있습니다
+이름 아래의 몇 낱말로 된 메모(`--ink-muted`)가 있습니다
-자리보다 넓은 메모는 두 낱말 사이에서 줄을 바꿉니다.
+자리보다 넓은 메모는 낱말 사이에서 줄을 바꿉니다.
```

```aicd
verdict: fixed fce7cd849
answer: Both editions say "a note of a few words" and that a wide note breaks between its words. `git grep` for "two words" and for its Korean words prints line 583 of each edition, which speaks of the six states, each of two words at most, and stands
```

### 3. "Needs you" misspells a name that opens its sentence: "gitHub did not merge", "owlery cannot write", and a login without its capital

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/path-live.ts:59`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_words.test.ts` in the round's clone, which gives the line and the path each of the 21 holds of a merge that are the person's, a comment and a request for changes
```

Why it matters: `inside` makes the first letter of every sentence small. Six of the 23 sentences open with a name: "GitHub" in three of them, "Owlery" in three. A seventh opens with a person's login, and a login's own capital goes too. The line in the lists says "GitHub did not merge the pull request" at the same moment. These are the words a person reads when the work stops for them, so the fault stands exactly where they look. The one case on a login writes it small already (`path-live.test.ts:237`), so nothing fails today.

```diff
diff --git a/apps/desktop/src/shared/path-live.ts b/apps/desktop/src/shared/path-live.ts
index ed39f70a..d3a9eeca 100644
--- a/apps/desktop/src/shared/path-live.ts
+++ b/apps/desktop/src/shared/path-live.ts
@@ -57,4 +58,4 @@ const TITLE_DRAWN = 60;
 const ended = (text: string): string => (/[.!?…]$/u.test(text) ? text : `${text}.`);
-/** The text as it stands inside a sentence. */
-const inside = (text: string): string => text.replace(/^[A-Z](?=[a-z])/u, (letter) => letter.toLowerCase());
+/** The text as it stands inside a sentence. Only a word that opens a sentence of ours loses its capital, so a name keeps the one it is written with, as "GitHub" and a login do. */
+const inside = (text: string): string => text.replace(/^(?:A|Bringing|For|No|The|Waiting)(?= )/u, (word) => word.toLowerCase());
 const afterReview = (round: number): string => (round > 0 ? `, after review round ${String(round)}` : "");
```

```ts
// apps/desktop/test/path-live.test.ts, beside the case of finding 1
  it("keeps the capital of a name that opens what the line says", () => {
    const needs = (more: Partial<PullRequest>): string | undefined => now({ pullRequest: { ...PULL, ...more } }).at(-1);
    expect(needs({ personHold: "call", held: "x" })).toBe("waiting / Needs you / GitHub did not merge the pull request");
    expect(needs({ personHold: "body", held: "x" })).toBe("waiting / Needs you / Owlery cannot write the inspection into the pull request's body");
    expect(needs({ comments: [{ ...WROTE, author: "Dana" }] })).toBe("waiting / Needs you / Dana wrote on the pull request");
    expect(needs({ personHold: "step", held: "x" })).toBe("waiting / Needs you / a step left for you holds the merge");
  });
```

The case fails at the target and passes with the change. With it "A heavy decision" also becomes "a heavy decision", as every other opening word of ours does.

```aicd
verdict: fixed fce7cd849
answer: Only the words that open one of our own sentences lose their capital, as the round wrote it. Beside that, a sentence that opens with a login is left as it is, since a person can be called "No" or "The", and the words for an account GitHub names no more read "a deleted account". The case "keeps the capital of a name" goes through every hold of `PersonHold`, whose table does not compile with a kind missing, so a new hold whose first word is neither lowered nor a name fails it. What the replaced expression handled: the wait for the machine, kept, held by "says that a stage waits for the machine"; each hold and an account with no name, kept, held by the new case; a login and the names GitHub and Owlery, dropped as the defect. Cases that drive another program: none in `apps/desktop/test/path-live.test.ts`: calls in the case's own process
location: `apps/desktop/src/shared/path-live.ts`, `apps/desktop/test/path-live.test.ts`
```

### 4. The path says GitHub ran a workflow 2 times where it ran 3, and the changelog says that no number means no second run

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`, `apps/desktop/src/shared/path-live.ts:200`
evidence: executed `gh api` for the newest 800 runs of this repository that a pull request started, counted by commit and workflow
```

Why it matters: the count is GitHub's attempt of one run, and a new run starts at 1 again. H6 and `docs/architecture.md` say so, and the choice itself holds: a sum would count a push's run beside the pull request's. The words a person reads do not say it. Of 738 pairs of a commit and a workflow, 57 had several runs and none run again. There the path says nothing, and the changelog says "Owlery knows of no second run", though Owlery read both. 32 had a count, and in 3 of those GitHub had run the workflow more often than the whole line says. The changelog becomes the text of the release, and a person who looks for a check that is not steady would trust the number.

```diff
--- a/agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md
-Where no number stands, Owlery knows of no second run.
+The number counts how often GitHub ran the same run again. A new run, as after the pull request was closed and opened again, begins at one, so where no number stands Owlery knows of no rerun.
diff --git a/apps/desktop/src/shared/path-live.ts b/apps/desktop/src/shared/path-live.ts
index ed39f70a..d3a9eeca 100644
--- a/apps/desktop/src/shared/path-live.ts
+++ b/apps/desktop/src/shared/path-live.ts
@@ -199,3 +202,3 @@ function onGitHub(workItem: WorkItem, why: string | null): LiveNode[] {
   const to = { url };
-  const again = (pullRequest.attempts ?? []).filter((each) => each.head === head).map(({ workflow, count }) => node(`ran ${workflow}`, "return", workflow, `ran ${String(count)} times`, `GitHub ran “${workflow}” ${String(count)} times at the pull request's newest commit.`, to));
+  const again = (pullRequest.attempts ?? []).filter((each) => each.head === head).map(({ workflow, count }) => node(`ran ${workflow}`, "return", workflow, `ran ${String(count)} times`, `GitHub ran the same run of “${workflow}” ${String(count)} times at the pull request's newest commit.`, to));
   if (state === "merged") {
```

The file's cases pass with the change, since none of them holds this sentence.

```aicd
verdict: fixed fce7cd849
answer: The whole line says that GitHub ran the same run of the workflow that often, and a case holds it. `changelog.md` says that a new run counts from one and that no number means no known rerun, and both editions of `docs/design.md` name the same run. The comments on the stored count in `protocol-github.ts` and `workflow-attempts.ts` said that the workflow ran more than once, and say one run of it since d36a7d68d. H5 and H6 of `frame/design.md` keep "ran more than once", and H6 defines it as GitHub's `run_attempt`. Cases that drive another program: none in `apps/desktop/test/path-live.test.ts`: calls in the case's own process
location: `apps/desktop/src/shared/path-live.ts`, `docs/design.md`, `docs/design.ko.md`, `apps/desktop/test/path-live.test.ts`
```

## Confirmations

No finding was handed to this round to answer: round 9 left none open.

```aicd
confirms: round-18#1
```
This line stands here because the record was round 10 of this branch until the base brought its rounds 10 to 18, and round 21 read the close: its *Confirmations* say what holds.

**Now, beside the line.** What matched: 52,272 combinations of a pull request, a chain, a pane, questions, a request, an inspection and a wait for the machine were given to `lineState`, `lineText`, `approvalPlaces` and `pathLive` at once. In none does the line say that it waits for the person while the path asks nothing of them. The line gives one thing, and the path several: a check that failed while a stage works, a question while an agent in a pane works. Both are true then. Where the two part otherwise:

- A command in a pane outside a stage waits for the machine. The line says "Waiting for the machine (2 ahead)" and the path has no node to say it on. It leaves something out and says nothing false.
- Where this work item is itself the one of its request whose plan is still being made, the path says "Waits for the plan of its request's other work". The line says "Its request is still being framed". By the code (`request-hold.ts#leavesAtStop`, `daemon-chain-start.ts#startAfterCreation`) it can stand only between the hand-over and the chain's first write, which I read and did not run.
- A stage of the tests that waits for the machine has the whole line "Owlery is running all the tests. Waiting for the machine (2 ahead)." The first sentence is early. The node's own note says that it waits.

**While an answer is on its way.** What matched: `endingMerge` ends a wait, a stop, "Inspection lapsed" and "Fixes not read yet" in one place for the line and the path. An archived work item shows its pull request alone. A daemon that ends takes the window with it, which loads itself anew from the next daemon's lists (`path-strip-now.test.ts`, the third case). Between a new head and its path, the steps are the earlier head's and what happens now is the newer one's, which phase 5 states and `path-strip.test.ts` "keeps its steps as they were" holds.

**The count.** What matched: a new head begins with none, since the window shows the counts of the pull request's head alone. A list cut at 100 gives none, and a stored count stands only where no check began since. A cancelled run that is run again counts. While the pull request is open no call is added. The read that finds the merge asks once, and `RunsKept` gives that answer to whoever asks for it in the same read.

**The cost with 60 work items.** What matched: a path is asked for by the one strip in front, and only where `pathKey` changed (`apps/desktop/src/renderer/path-strip.ts`). `pathLive` reads the lists the window has. The page is touched only where what the strip shows changed. `path-strip-now.test.ts` counts no `readPath` at two lists that change another work item.

**Read once.** What matched: the 18 pictures were opened, three views in three themes, light and dark. The end reads plainly, the longest is "Waits for #51 and 1 more", and nothing overlaps. No picture holds a stage at work, a pull request, checks, a rerun or "Merged" at the path's end, so those were read in the cases and not seen. Each node's whole sentence is its label for a screen reader. The strip stands under the four places, so a list that changes its end moves only what is under it, and a press under way holds the drawing back. Where the node that has the keyboard goes, such as "Checks" once the work merged, the keyboard goes to no other node, and Tab begins at the view again.

**The seam of the count of phases.** What matched: with the count taken out of both places of `list.ts` that hand it to the preview, `path-strip-now.test.ts` fails. Taken out of the second alone, nothing changes that a case could see, since the strip's own drawing hands it on.

**The choices left to the build.** What matched: no file passed its limit. The words of the nodes stand in `path-live.ts` and `path-words.ts`, the marks are those of `docs/design.md` with the one arrow for a rerun, and both editions hold them. The Korean and the English text of `docs/product.md`, `docs/design.md` and `docs/architecture.md` say one thing for the range, findings 1 and 2 standing alike in both.

The lines of `case-candidates.mjs --new origin/release/next`, each judged:

- `paired bodies` of `path-plan.test.ts:10` and `path-words.test.ts:91` with four others: each stands. They share the form of a table and one `expect`, and call different units.
- `paired titles` of `daemon-open-pull-request.test.ts:398` and `daemon-pull-request.test.ts:231`: both stand. One is the person's press and one the daemon's look, and the second now also holds the count of an earlier head.
- `paired titles equal`, `work-path.test.ts:396` with `chain-start-refusal.test.ts`: stands. The title is `%s`, and each row brings its own name.
- The same with `cut-files-merge.test.ts`, `git-programs.test.ts`, `left-steps.test.ts` twice and `stay.test.ts`: each stands, for the same reason.
- `unreached export VIEWS` of `screenshots.ts:13`: stands. It is the list of the views, and stood at the base too.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts`, 1 line longer at 998, holds the reads of a pull request, and the count is one more field they keep. It is 2 lines under its limit.

One subject: `apps/desktop/src/daemon/repositories.ts`, 1 line longer, for the field in its table of what is stored.

One subject: `apps/desktop/src/renderer/index.html`, 35 lines longer, holds the window's style sheet, and the strip's rules stand together in it.

One subject: `apps/desktop/src/renderer/renderer.ts`, 5 lines longer, for the entries of the path's messages.

One subject: `apps/desktop/test/fixtures/work-path/1798318086.json` holds the trimmed records of one work item.

One subject: `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots-views.ts`, 1 line longer each, for the scene's question and the new view.

Cases that drive another program:

- `apps/desktop/test/path-strip-now.test.ts` "names the stage at work until it ends in its step": each read stands on a session the stand-in holds, shown reached by `askedOf` and `endsIn`; the count of the requests on the two lists the renames bring, shown reached by the `until` for each title.
- `apps/desktop/test/path-strip-now.test.ts` "asks the person's question until another window answers it": the answer stands on the drawn question, and the read after it on the held session.
- `apps/desktop/test/path-strip-now.test.ts` "names the work a build waits for": the press stands on the drawn wait, and the end of the daemon on the phase at work, shown reached by `askedOf` and `endsIn`.
- `apps/desktop/test/watch-workflow-attempts.test.ts`, both cases: each count of the calls stands on the watch at rest, shown reached by `rests`, and each read of the count on the stored read before it.
- `apps/desktop/test/daemon-merge-pull-request.test.ts` "stores how often GitHub ran a workflow again": the changed answers stand on the held call of `gh pr merge`, shown reached by the `until` for it, and the count on the stored merge.
- `apps/desktop/test/daemon-pull-request.test.ts` "keeps the comment events of the closed pull request": the count stands on the two events stored, shown reached by its `until`.
- `apps/desktop/test/path-strip.test.ts` "keeps its steps as they were", "says why no record is read" and "stands in a list's preview": each read stands on a path kept back, shown reached by `keptBack` or `quiet`.
- `apps/desktop/test/screenshots-path.ts` `path-waits`: the shot stands on the three nodes drawn, shown reached by its `until`.
- none in `apps/desktop/test/path-live.test.ts`, `apps/desktop/test/view-path.test.ts`, `apps/desktop/test/view-approval-line.test.ts`, `apps/desktop/test/workflow-attempts.test.ts`, `apps/desktop/test/run-checks.test.ts` and `apps/desktop/test/head-runs.test.ts`: calls in the case's own process; `apps/desktop/test/archived-pull-request.test.ts`, `apps/desktop/test/chain-merged-by-hand.test.ts`, `apps/desktop/test/chain-merged-meanwhile.test.ts` and `apps/desktop/test/chain-run.ts`: the stand-in for `gh`, which each case waits for through the read it calls; `apps/desktop/test/role-stand-in.ts`: the answers it keeps back; `apps/desktop/test/path-scene.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: the scene's records and the names of the views.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop` | `gaps.md` rows 1, 2, 5 and 6 | the broad run |
| The end of the path on a chain with a real agent | `gaps.md` row 7 | the orchestrator, by its run on the real path |
| `user-flow.md`, which `frame/design.md` *User flow* says the work owes. None of the work item's three branches on `origin` holds it, and no phase of `frame/plan.md` names it. The inspection reads it | `frame/design.md` *User flow* | the orchestrator, before the inspection of the first part that merges |
| Where the path stands, and whether the four places stay above it (Q1) | `frame/questions.md` | the owner; the build took the default |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_live.test.ts`, 52,272 combinations of what a work item can hold | exit 0; the partings named above |
| `node scripts/test-in-electron.mjs test/test_tmp_waits.test.ts` | exit 0; the table of finding 1 |
| `node scripts/test-in-electron.mjs test/test_tmp_words.test.ts` | exit 0; six holds and one login misspelt |
| `node scripts/test-in-electron.mjs test/path-live.test.ts` with the two new cases, at the target | exit 1, 2 failed and 58 passed |
| The same with the changes of findings 1, 3 and 4 | exit 0, 60 passed |
| `node scripts/test-in-electron.mjs test/path-strip-now.test.ts` with the changes of findings 1, 3 and 4 | exit 0, 3 passed |
| `node scripts/test-in-electron.mjs --bail 1 test/path-strip-now.test.ts test/path-strip.test.ts` with `phases: null` at `list.ts:126` | exit 0, 18 passed; a line added to a case saw no difference either |
| The same with the count taken out at `list.ts:72` too | exit 1, the preview's count of phases never came |
| `gh api` for the newest 800 runs a pull request started | 738 pairs of commit and workflow, 32 with a count, 3 of them below the runs there were, 57 with several runs and no count |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, nine lines, judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, seven lines, judged above |
| `node scripts/documents-check.mjs` | exit 0 |
| `git merge-tree --write-tree --name-only HEAD origin/release/next` at `09ca164b6` | five files conflict: `agentory/config.json`, and `screenshot-command.test.ts`, `screenshots-views.ts`, `screenshots.test.ts` and `screenshots.ts` of `apps/desktop/test` |
| The same with `origin/fix/2198-a-rename-waits-for-what-owlery-commits` at `6eff3de41` | the same five files, which that branch holds from #2173 |
