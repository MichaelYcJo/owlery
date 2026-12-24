# Review round 3: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

```aicd
target: 27ac47bc8, fixes a0c899e87..27ac47bc8
```

`<cut-run>` below is `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts -t PROBE` in `apps/desktop` of a clone at the target. `## Probes` describes the case.

## Findings

### 1. Where the found decision has no step of its own, a later judgment's step is taken for it, and nobody is asked to file its finding's issue

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/judgment-left.ts:84-90`, `apps/desktop/test/judgment-left.test.ts`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/plan.md:9`
evidence: executed `<cut-run>`, at the target, with `judgment-left.ts` of a0c899e87, and with the fix below
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is `stepLeft`, which fix pass 2 changed. The frame's row on the step gives as its reason that "a looser match could take another round's step for this one". Where no step has both lines, the fix takes the first step below the decision with the same `does:` line. It does not ask whether another judgment's decision stands between the two. The docstring's "is its own, since the daemon writes a judgment's step after its decision" holds only where that step was written and still stands.

In the probe the record held decision 1 on the text at the head, without a step, then decision 2 on another text of round 1's record with its step 3, whose `how:` names another heading. The next run took step 3 for decision 1. The head then held `round-1#1` closed `deferred decision 1`, and the only step asks for an issue on the other heading. With the `judgment-left.ts` of before the fix pass, the run wrote step 4 with the right heading. The branch need not be renamed.

The state is rare. The step has to be missing, by a cut between the two writes or by a person's removal. A judgment on another text has to have left its blocks below. The head then has to hold the first text again. The round found no single act that gives it, and the probe built it by hand. The order itself is right: "first" and not "last" is what a reset with a rename needs (`## Confirmations`).

The fix ends the search at the next decision the daemon wrote. Where that ends it too early, the run writes a step more, as before. The round ran it: the probe gains step 4, and the cases of `judgment-left.test.ts`, `judgment-records.test.ts` and `chain-judgment-cut.test.ts` pass, the rename case among them.

```ts
// apps/desktop/src/daemon/judgment-left.ts, the end of the docstring of stepLeft, from "where no step has both lines":
//   where no step has both lines, the first step with the first line below that decision, and above the next decision of the kind `route` by the orchestrator or Owlery, is its own, since the daemon writes a judgment's step after its decision and before the next judgment.
export function stepLeft(text: string | null, step: { does: string; how: string }, decision: number | null = null): number | null {
  const [does, how] = [step.does, step.how].map((line) => oneLine(cutText(line.trim())));
  if (text === null) return null;
  const { decisions, steps } = readDecisionRecord(text);
  const same = steps.filter((each) => each.by === OWLERY_DECIDES && each.does === does);
  const both = same.findLast((each) => each.how === how);
  if (both !== undefined || decision === null) return both?.id ?? null;
  const next = decisions.find(({ id, kind, by }) => id > decision && kind === "route" && (by === ORCHESTRATOR.role || by === OWLERY_DECIDES))?.id ?? Infinity;
  return same.find(({ id }) => id > decision && id < next)?.id ?? null;
}

// apps/desktop/test/judgment-left.test.ts, at the end of the case on the renamed branch
// Decision 1 has no step, and the step below it is that of decision 2, on another text.
const other = withStep(settles(withoutBlock(files(settles("")), "step", 2), 2, SETTLED, "orchestrator", OTHER), { ...step(2, SETTLED, "The token is logged"), by: "owlery" });
expect(stepLeft(other, step(2), 1)).toBeNull();

// frame/plan.md:9, in place of "the first below that decision whose `does:` is":
//   the first below that decision, and above the next one a judgment wrote, whose `does:` is
```

```aicd
verdict: fixed 0539d5d28
answer: the search for the found decision's step ends at the next decision a judgment wrote.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: after a rename the one step stays, `taken`, with no second one. The case that renames from the window fails once `closingRecord` no longer passes the found decision. What the looser match lets in is finding 1.

```aicd
confirms: round-2#2
```
What holds: both editions and both `to:` texts say that a judgment of only fixes is told by its round's number alone, that a person who takes such a round off the branch takes the decision out too, and that only a judgment the chain looks for and does not find is asked again.

What matched: whether the changed order holds after a reset. With decision 1 and step 2 on one text, and decision 3 and step 4 on another, a rename finds step 4 for decision 3, and step 2 for decision 1 once the head holds the first text again. The last match, as round 2 proposed it, would have given step 4 there.

What matched: whether it matters that a step with both lines wins wherever it stands. Such a step names the same round, findings, headings, record and branch, so it asks the person for the same issue. The id decides only that no step is written and none is taken back.

One subject: `apps/desktop/test/chain-judgments.test.ts` (845 lines, 842 at the merge base) holds a chain whose rounds and fix passes are judged, and the lines it gained only name the new opening in assertions that stood there. It is the one file `node scripts/file-sizes-notice.mjs --grew origin/release/next` named.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, with the lint and the typecheck | `gaps.md` `## Not verified` | the broad run: the orchestrator, once the rounds end |

## Probes

The probe is one case added to `chain-judgment-cut.test.ts` in the clone. It cuts a weighing, takes its step out, and adds the decision and the step of a judgment on another blob and heading. `test_tmp_step-order.test.ts` asks `stepLeft` for each order. Both stay in the round's scratch directory, and the clone is gone.

| Command | Result |
|---|---|
| `<cut-run>` at the target | decisions 1 and 2; step 3 alone, with the other heading; `round-1#1` closed `deferred decision 1` |
| `<cut-run>` with `judgment-left.ts` of a0c899e87 | steps 3 and 4, the second with the finding's own heading |
| `<cut-run>` with the fix of finding 1 | steps 3 and 4, as before the fix pass |
| `node scripts/test-in-electron.mjs test/test_tmp_step-order.test.ts` | after a reset and a rename each decision finds its own step; a decision without one finds the later judgment's |
| break: `foundDecision` no longer passed to `stepLeft` in `judgment-records.ts`, with `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts -t "renamed the branch"` | red: a step 3 `left` beside step 2 |
| the fix of finding 1 with its case, which fails without the fix, then `node scripts/test-in-electron.mjs test/judgment-left.test.ts test/judgment-records.test.ts test/chain-judgment-cut.test.ts` | passed |
