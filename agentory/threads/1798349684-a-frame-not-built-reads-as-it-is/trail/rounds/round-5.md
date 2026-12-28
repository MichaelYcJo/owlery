# Review round 5: 1798349684-a-frame-not-built-reads-as-it-is

```aicd
target: 139f387f1c88de2c7a15d0c3b0d6bdfb08a73d50, fixes 2def1d443..139f387f1
```

The range holds no merge of the base. It changes the row of the design in both editions, the end of one comment, the title of one case and records, and no line that runs. It takes the texts the inspector's draft asked for. Rounds 1 to 4 missed what that draft names.

## Findings

### 1. The comment of `buildReached` still says that a place whose plan has a phase left has started, and with nothing built it has not

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/approval-line.ts:62`, `apps/desktop/src/renderer/view/stages.ts:16`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_590_words.test.ts`; read `apps/desktop/test/view-approval-line.test.ts:401`
recurs: round-2#1
```

Why it matters: the two findings share `buildReached`. This is the sentence the range took out of the design's row and the changelog, in a fourth text. The comment says: "While the plan a named crafter builds to has a phase left (`WorkItem.buildOwed`) and no pull request merged, the place has started and not finished." With a plan committed, every phase open and nothing built, `buildOwed` is true, no pull request merged, and the place says "Not started". The row "The approval line" of `docs/design.md`, as this range leaves it, limits the sentence to a place that would say the number or "Built", and the comment's own second sentence says that the place has started where a build stands. So the change ships two sentences that disagree, which is what makes this a `must` and not its size. The code is right, and the case of S10 holds that state.

`stages.ts:16` gives the mark of a place asleep to a place that has started, "the crafter's whose plan has a phase left". With a pull request merged and a phase left the place takes the finished mark, as the same case holds. The range made the design's words exact on this mark, and this comment is to say the same. It would be no `must` by itself.

The fix changes no line that runs.

```diff
--- a/apps/desktop/src/renderer/view/approval-line.ts
- * While the plan a named crafter builds to has a phase left
- * (`WorkItem.buildOwed`) and no pull request merged, the place has started and
- * not finished. It is not read (`NOT_READ`) where git could not say whether a
+ * A place that has started has not finished while the plan a named crafter
+ * builds to has a phase left (`WorkItem.buildOwed`) and no pull request
+ * merged. It is not read (`NOT_READ`) where git could not say whether a
--- a/apps/desktop/src/renderer/view/stages.ts
-the crafter's whose plan has a phase left, and `skipped`
+the crafter's whose words end in "not finished", and `skipped`
```

```aicd
verdict: fixed 3212efb80
answer: Both comments hold the record's text.
```

## Confirmations

What matched: the row "The approval line" in both editions. A place says "not finished" only where it would say the number or "Built", so a plan with nothing built stays "Not started", or "Your session" where the session builds. The sentence on the marks names the crafter's place by its words, which leaves out a place with a round recorded or a pull request merged. The two editions say one thing.

What matched: `changelog.md`. The third bullet speaks of a build, and leaves out a stage of the crafter's that runs, failed or waits, whose words stand over these. The first bullet says what changed, the merge of the base, and its example holds.

What matched: the end of `buildReached`'s comment and the title of the S16 case. A daemon from before `built` is read by its count, and the daemon of v0.21.0 sends `built` and no `buildTaken`. From such a daemon a merge followed by a commit of records reads "Not started". Where the base holds the head the place still counts it as started by `aheadOfBase`, which the comment gives beside `buildTaken` as the other half of that fact. "Took nothing" is `buildTaken` false, so the sentence holds.

What matched: the row of `frame/plan.md` *Judgments of the run* that round 4 noted. It now gives each of the two histories its own ground.

What matched: the same sentence searched for by its words in `apps/desktop/src`, `apps/desktop/test`, `docs`, the frame and `gaps.md`. S10 and *Scope* item 3 name a build, and the second row of `## Rule changes` says only that the place does not read finished, which holds of "Not started" too. The two places of finding 1 are what is left. The search is a sample, since a text can say it in other words.

What matched: `case-candidates.mjs --new origin/release/next` prints no line.

The diff touches no seam and owes no break.

The chains, as `CLAUDE.md` *Review* counts them: finding 1 names round-2#1 on its `recurs:` line, and that one names round 1, so finding 1 is the third of a chain. It is a `must`, so the fix pass takes it, and the round has no `should` to put off.

Cases that drive another program: none

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite over both phases and the fixes | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_590_words.test.ts`, a probe that writes the crafter's words | a phase left and nothing built: "Not started"; with two commits: "2 commits, not finished"; with a build and no commit to count: "Built, not finished", note "Not finished"; no `buildTaken` and the base holding the head: "2 commits"; no `buildTaken` and a commit after the merge: "Not started"; `buildTaken` true there: "2 commits" |
| `git show v0.21.0:apps/desktop/src/daemon/daemon-work-items.ts` | sends `built` and `buildCommits`, no `buildTaken` |
