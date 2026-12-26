# Review round 3: 1798184302-a-heavy-decision-is-read-where-it-was-shown

```aicd
target: a40c282a2, fixes 83af153c5..a40c282a2
```

The range holds no merge of the base. No state this round tried lets a merge go out on a heavy decision that stands at the head and that nobody read, and the return taken out before `mergeOwed` opens none. One finding is open, a `should`. The scratch probes named below are not in the tree; `## Probes` says what each did.

## Findings

### 1. Where the worktree lost `agentory/README.md`, the hold gives a command that changes nothing, and says it again each time

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:828`, `apps/desktop/src/daemon/chain/says.ts:262`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/frame/design.md:91`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_states.test.ts` (probe 1)
regression: round-2#1
recurs: round-2#2
```

Why it matters: `unplacedOf` came with the fix pass and chooses what the hold's command brings back. The frame says in S31 that who does once what the words say ends the hold or meets the next one the row names. The fix gives the work item's folder where it is gone and its `routing.md` where the folder stands. Owlery reads no folder of a records root whose `README.md` is missing or does not open with the root's line (`apps/desktop/src/daemon/decision-record.ts:34`), and the fix does not ask that, so the defect comes from the fix.

Probe 1 met it four ways. With `agentory/README.md` gone, or its first line changed, the hold gives the command for `routing.md`, which stands there as committed. The command ends well, changes nothing, and the same hold stands. With all of `agentory` gone or renamed, the first command brings the work item's folder back, the next hold gives the command for `routing.md`, and from there it is the same circle. The words name nothing else, so a person who follows them does not get out. They have to find out for themselves that another file is missing. It takes a person or an agent that removed the folder or that file in the worktree, which is rare, and no merge goes out wrongly.

`recordUnplacedSays` is the function this finding shares with round 2's finding 2. The change below was tried in the scratch clone: each of the four ways, and the file and the work item's folder gone together, then comes to the read of the decision, the two cases pass with the ten others of their file, and `tsc --noEmit` prints nothing. The file stands at 971 lines after it.

```diff
diff --git a/apps/desktop/src/daemon/daemon-pull-request.ts b/apps/desktop/src/daemon/daemon-pull-request.ts
index dbf85ccf..a4d28bad 100644
--- a/apps/desktop/src/daemon/daemon-pull-request.ts
+++ b/apps/desktop/src/daemon/daemon-pull-request.ts
@@ -76,6 +76,7 @@ import { ArchivedPullRequest } from "./archived-pull-request";
 import { MergedMeanwhile } from "./merged-meanwhile";
 import { mergedInRepository } from "./merged-of-branch";
 import { type RecordPlace, placePath } from "./record-source";
+import { rootOf } from "./records-place";
 import type { Held, RepositoryStore } from "./repositories";
 import { branchHead } from "./branch-since-base";
 import { fileAt, worktreeHead } from "./commit-reads";
@@ -825,7 +826,10 @@ export class PullRequestSubject {
   private unplacedOf(item: Held["item"], branch: string, directory: string): string | null {
     const naming = workItemDirectories(item.worktree, item.branch).map((each) => placePath({ folder: item.worktree, directory: each }));
     if (naming.length === 1 && naming[0] === directory) return null;
-    const lost = naming.includes(directory) ? null : existsSync(join(item.worktree, directory)) ? `${directory}/${ROUTING_FILE}` : directory;
+    const root = directory.slice(0, directory.indexOf("/"));
+    // Without the records root's own README no folder of it is read, whatever its routing names.
+    const [folder, file] = rootOf(item.worktree) === null ? [root, `${root}/README.md`] : [directory, `${directory}/${ROUTING_FILE}`];
+    const lost = naming.includes(directory) ? null : existsSync(join(item.worktree, folder)) ? file : folder;
     return recordUnplacedSays({ branch, directory, lost, others: naming.filter((each) => each !== directory) });
   }
 
diff --git a/apps/desktop/test/heavy-merge-walks.test.ts b/apps/desktop/test/heavy-merge-walks.test.ts
index 5950a43d..9bdde69d 100644
--- a/apps/desktop/test/heavy-merge-walks.test.ts
+++ b/apps/desktop/test/heavy-merge-walks.test.ts
@@ -4,14 +4,17 @@
 // hold's own words until the merge goes out or the words' own end is reached
 // (round 2). The other rows stand in `heavy-merge-mended.test.ts`, since the two
 // take longer than one file may.
-import { renameSync } from "node:fs";
+import { renameSync, rmSync } from "node:fs";
+import { dirname, join } from "node:path";
 import { describe, it } from "vitest";
-import { STATES, UNREAD_1, walked, committed, unplaced } from "./heavy-merge-cases";
+import { recordUnplacedSays } from "../src/daemon/chain/says";
+import { type At, type World, STATES, UNREAD_1, walked, committed, unplaced } from "./heavy-merge-cases";
 
 describe("a delegated merge held on what the head's record holds (#548, round 2)", () => {
   walked([
   ...STATES.map(([state, change, { held }]) => ({ head: "the decision", state, change, holds: [held, () => UNREAD_1], ends: "merged" as const })),
     { head: "the decision", state: "holds it reworded, and is committed", change: STATES[4]![1], holds: [STATES[4]![2].held], ends: "lapsed", commits: true },
     { head: "the decision", state: "stands in a folder of another name", change: ({ folder }) => renameSync(folder, `${folder}-again`), holds: [(w) => `${UNREAD_1} ${unplaced(w, "", true)}`], ends: "merged" },
+    ...["agentory", "agentory/README.md"].map((lost) => ({ head: "the decision", state: `is there, and ${lost} is gone`, change: ({ folder }: At) => rmSync(join(folder, "../../..", lost), { recursive: true }), holds: [({ branch, at }: World) => recordUnplacedSays({ branch, directory: dirname(at.path), lost, others: [] }), () => UNREAD_1], ends: "merged" as const })),
   ]);
 });
```

In `frame/design.md` S31's row of the directory, the last cell opens "Bring the head's directory back, and" and becomes:

```text
Bring the head's directory back, or the records root or its `README.md` where the worktree lost that, and take the branch out of the others, each by its path. The merge is then judged by the row above that fits
```

```aicd
verdict: fixed 4dfbe5e73
answer: the finding's change stands: where `rootOf` reads no records root in the worktree, the hold brings back the root, or its `README.md` where the root's folder stands. `rootOf` gives null for a `README.md` that is missing, is not read or opens with another line, so the one condition holds each of them, and three walks in `heavy-merge-head.test.ts` take the root gone, the file gone and its first line changed to the merge. With the condition taken out the three fail. They stand in that file and not in `heavy-merge-walks.test.ts`, which took 64 s alone with them against 60. The nits in `gaps.md` are mended
```

## Confirmations

What matched: round 2's finding 1 holds for the states it named. Following the words of each hold once ends it, or leads to the next one the words name, in all 19 walks of `heavy-merge-walks.test.ts` and `heavy-merge-mended.test.ts`, and a commit that lapses the inspection is said before the person makes it. It takes no `confirms:` line, since the class it asked for has the member finding 1 gives.

```aicd
confirms: round-2#2
```
What holds: a head with no folder of the work item, with two, or whose routing names another branch says what `mergeOwed` asks first, with no `personHold`, whether the decision is read or not, and asks no merge (probe 2). The inspection is null where the head's folder is not told (`apps/desktop/src/daemon/inspection-state.ts:203`), so a cleared one that only the worktree still holds does not let the merge go. With the inspection read by the worktree's place again, ten cases fail; with the null head left out, three.

```aicd
confirms: round-2#3
```
What holds: the case of a record over the bound stands in `apps/desktop/test/heavy-merge-head.test.ts:50`, reads the hold's whole sentence and no merge, and passes at the target. It is the case round 2 asked for.

```aicd
confirms: round-2#4
```
What holds: at 945 by 330 and at 1173 by 330 the strip ends at the edge of the view's middle, so no button lies over the column (probe 4). The keyboard reaches each button at four widths, a sideways scroll reaches the last one, and the strip clips no button's top or foot. The strip's width taken out fails its case alone. The 16 cases of `pane-tabs.test.ts` pass.

```aicd
confirms: round-2#5
```
What holds: line 11 of the changelog now says "a heavy decision you have not read", and that one read with the commit's own words stays read. Lines 10 and 13 say what the tree does.

What matched: a moved head asks GitHub once and not over and over (probe 3). With the record committed, one `pr view` follows; five commits after the hold ended ask none. With each read of GitHub failing, each move of the head asks once, five for six commits half a second apart, and none in the four seconds of rest after them. Where GitHub still gives the old head with its passed checks, the merge is held on the two heads, so the old head's checks judge nothing of the new one. The call taken out fails two cases of `heavy-merge-mended.test.ts`.

What matched: the restore command does what it says for 15 names of a branch, `+`, `#`, a slash, `$`, `;`, `&`, a quote, a backtick and letters outside ASCII among them, in a folder with and without a space and a quote, run by `sh`, `bash` and `zsh`, with a tag of the branch's name beside it (probe 5).

What matched: S26 and S31 state `judgeAtHead`, `fileHere` and `unplacedOf` truly, but for the row finding 1 names. `user-flow.md`: each edge is one the code takes, but that `back` leads to the record only once the root's file is back too, which finding 1's change makes true. No file claims an answer to `frame/questions.md` Q2; the changelog states what this build does and leaves the merge by hand open.

Carried from rounds 1 and 2 and not derived again: where the subsystems stand, what the reader of `decisions.md` names, the cost of the read at the head, and the sizes at which large text leaves the decision in sight.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints five lines `unreached export`, `Walk`, `Window`, `World`, `apart` and `unnamed` of `apps/desktop/test/heavy-merge-cases.ts`. Each is used in that file by the walk or the states its two readers take, so none is dead and none is a case; the word `export` alone is spare. `World` and the type `At` are what finding 1's cases take.

One subject: `apps/desktop/test/heavy-decision-view.test.ts` what in the window counts as a read of a heavy decision: its ten cases share one world and one probe of the reports sent. It took 83 s here with other runs beside it, 37 s of that in two cases that wait well past the second a read takes. It is slow under load and holds no second subject.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the watch of a pull request and the judgment of its merge; the words stand in `says.ts` and the count in `pull-request-watch.ts`.

One subject: `apps/desktop/src/daemon/github.ts` what Owlery reads from and writes to GitHub; the growth is one stored field and one sentence.

One subject: `apps/desktop/src/daemon/repositories.ts` the store of the repositories and their work items; the growth is the name of one stored field.

One subject: `apps/desktop/src/renderer/index.html` the page and its styles; the growth is the rules of a decision's row and of the strips.

One subject: `apps/desktop/test/chain-pull-request.test.ts` the pull request stage's cases; the growth is one line of a case that stood.

One subject: `apps/desktop/test/repositories.test.ts` the cases of that store; the growth is the stored field's.

One subject: `apps/desktop/test/screenshots-app.ts` the app the screenshot run drives; the growth is one line.

One subject: `apps/desktop/test/screenshots-views.ts` the views that run draws; the growth is one line.

What matched: the chains. By the `recurs:` and `reopens:` lines finding 1 stands second, after round-2#2, which holds a `regression:` line alone. By what it is about, words that lead back to the same hold, it stands third: round-1#2, round-2#1, round-3#1. No other finding of round 2 goes on.

## Nits

| What differs | Location |
|---|---|
| It says that no button is seen whole narrower than about 800 points; at 860 the strip is 80 points wide and shows none whole either, and at 945 it shows two. "Narrower than about 900 points" is true | `gaps.md` `## Not done`, the entry on the header's buttons |
| The same entry says the last button is out of sight until the strip is scrolled; a wheel that turns up and down does not scroll it, a sideways scroll does | `gaps.md` `## Not done`, the entry on the header's buttons |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a tick under *Read before merging* on GitHub counts as a read, which the issue's first *Done when* item names | `frame/questions.md` Q2 | the owner |

## Probes

| Command | Result |
|---|---|
| 1. `node scripts/test-in-electron.mjs test/test_tmp_states.test.ts`: twelve states of the worktree beside a head with an unread decision, and a control, on the world of `heavy-merge-cases.ts`, each hold's restore command run in `sh` and the merge judged again | 0 merges in 13; nine end or come to the next hold as said; the root's `README.md` gone or changed and `agentory` gone or renamed give finding 1. Over finding 1's change, all come to the read |
| 2. `node scripts/test-in-electron.mjs test/test_tmp_head.test.ts`: a head with no folder, two folders, a routing of another branch and a merge that is the person's, beside a whole worktree with a cleared inspection, unread and read | 0 merges in 8; held with "No inspection is cleared" and no `personHold`, or nothing said where the merge is the person's. For the routing of another branch, Owlery commits the branch's name back, and the merge is held on the pull request's body after that |
| 3. The same file: `pr view` calls counted as the head moves, with GitHub answering and failing, and with GitHub at the old head | 1 call and then none; 5 calls for six moves and then none; held on the two heads |
| 4. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_strip.test.ts`: the strip's box, what it shows and what a wheel does, at 945x330, 1173x330, 800x400 and 860x571 | the box ends at 439, 667, 294 and 354, the middle's edge; a turn up and down moves nothing, a sideways one reaches the end; the last button is then hit at each size but 800, where the strip is 20 points wide, as `gaps.md` says |
| 5. `node scripts/test-in-electron.mjs test/test_tmp_names.test.ts`: the command of `headApartSays` and of `recordUnplacedSays` for 15 branch names, two folder names and three shells | the file is back as the branch holds it in 90 of 90 |
| 6. Eleven breaks of the pass's seams, one at a time, each over the test files of its unit | ten fail a case. The worktree's text taken for nothing beside a head that cannot be read passes: it would count a step marked taken and not committed as one left, in a hold that stands anyway, so it lets no merge go |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts` | 10 passed, 83 s |
| `node scripts/test-in-electron.mjs` over `daemon-bring-up`, `daemon-merge-leaves`, `heavy-reads-merge`, `daemon-reads-order`, `citations`, `branch-record`, `chain-pull-request` and `heavy-merge-head` | 123 passed in 8 files |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts` | 16 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the eight files named above |
