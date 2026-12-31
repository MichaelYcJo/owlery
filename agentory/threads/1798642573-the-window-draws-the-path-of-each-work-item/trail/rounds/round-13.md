# Review round 13: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 54639d67a379a76e36c72d1f2fa14cd5b32c825a, fixes e765f1b08..54639d67a
```

The round reads the mends of the three things the inspector found: where the path is drawn, the changelog's bullet on the short form, and the groups that hid an open question. No count says something false. One thing is open: a long question can push its group's count out of sight.

## Findings

### 1. In a group that ends with a long question, the count is cut off

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/path.ts:154`
evidence: executed `node scripts/test-in-electron.mjs test/path-strip.test.ts -t "PROBE notes"`
```

Why it matters: a group with no phase and no review in it takes the words of its last step, and where that step is a question, its words are the whole question. A node shows four lines at most and the note stands behind the keyword. With a question of 474 characters beside a failed run, the node showed the question alone, and "1 question open, 1 run failed" lay under its foot, in a window 1440 px wide and at 200 % zoom. `docs/design` promises that neither an open question nor a failed run goes out of sight, and that a question past 80 characters is cut. A question that stands alone is cut so (`ASKS_DRAWN`), and one that names a group is not. Of the 265 questions in the history 99 are longer than 80 characters, but none of the 417 paths has such a group today: it needs a question after a change of the plan with no phase and no review beside it, and another step there. So a person meets it seldom.

Cut at 80 characters, the same node stood in two lines with its count in sight:

```diff
--- a/apps/desktop/src/renderer/view/path.ts
+++ b/apps/desktop/src/renderer/view/path.ts
@@
-    return { id, mark: "stack", keyword: node.keyword, note: node.note, answer: null, whole: node.whole, steps: node.steps, group: { open, ordered: node.group === "steps", inside } };
+    // A group with no phase and no review takes its words from its last step, which can be a question of a whole paragraph.
+    return { id, mark: "stack", keyword: shortened(node.keyword, ASKS_DRAWN), note: node.note, answer: null, whole: node.whole, steps: node.steps, group: { open, ordered: node.group === "steps", inside } };
```

An answered question as the last step hands on its answer as the note, before the counts and as long as it was written. `reviewsNode` in `apps/desktop/src/shared/path-short.ts` cuts it with `shortened(words.note, 40)`.

```aicd
verdict: deferred #2006
answer: No path of this repository's history has a group named by a question, and the sentence on the group names each step whole. The line of #2006 holds the cut and the one-line change.
```

## Confirmations

Round 12 left no finding, so no close is confirmed here.

**Where the path is drawn.** What matched: the comments of `path-short.ts`, `path-words.ts` and `protocol-path.ts` and both editions of `docs/architecture` name the strip in a work item's view and in the previews of the lists, and no text of this branch's code or documents says that the path stands in a pull request's body or on a board. The frame says it still, as the plan of the later phases.

**The changelog.** What matched: its bullet on the short form against `shortNodes`, each sentence. `docs/design` in both editions, S11, H3 and `user-flow.md` say the same.

**What a count says.** What matched, in `noteOf` and in what the daemon hands it:

- A question answered later is no open one: its answer is read from the newest records, wherever the question stands in the path.
- A question the work settled by its default is counted as open, and that is true: its row's status is still `open` and nobody answered it. In the history that is each of the 161 rows counted. The question's own node says "no answer yet" of it, and its sentence names the default. The words do not say that somebody must still answer, but on work that merged a person may read them so.
- A failed run that a fix answered later is counted, and the word is true: the run failed. It stands beside "13 problems", which counts what was found and not what is left. The sentence says "A fix answered it."
- A run that failed only as the base does is not counted, and neither is one that passed on a rerun. The group's sentence tells of both.
- A group with the words of its last step counts that step once: "Tests: 2 runs failed", "Tests: passed, 1 run failed".
- The sentence heard on Tab says each step in turn, so it holds each open question with "It has no answer yet" and each failed run with what was done about it. It does not say the counts, and nothing in it speaks against them.

**The longest note.** What matched: "Reviews 1–13 104 problems, 2 questions open, 3 runs failed" stands on one line of the strip in a window 1440 px wide and at 200 % zoom, with nothing cut.

`case-candidates.mjs --new origin/release/next` prints the eight lines of round 12 and the files of `file-sizes-notice.mjs --grew origin/release/next` are the same four; both stand for the same reasons. The three new cases of `path-short.test.ts` each hold a fact no other one does: which steps are counted, that the last step is counted once, and the three other kinds of group.

Cases that drive another program: none in `apps/desktop/test/path-short.test.ts`: calls in the case's own process.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| The drawing at the target | `screenshots/` | the orchestrator's screenshot run |

## Probes

| Command | Result |
|---|---|
| the short form over 417 composed paths of this repository's history | 168 long, 350 groups; 83 name an open question, 10 a failed run, none both; the longest reads "Reviews 1–3: 4 problems, 1 question open" |
| the status of each question counted as open, in the history's own tables | `open` in 161 of 161 |
| `node scripts/test-in-electron.mjs test/path-short.test.ts test/path-words.test.ts test/view-path.test.ts test/file-sizes.test.ts` | 122 passed |
| the two groups above handed to the built app as the daemon's answer, 1440 px wide and at 200 % zoom | as said above |
| `tsc --noEmit` in `apps/desktop`, `node scripts/documents-check.mjs` | exit 0 |
