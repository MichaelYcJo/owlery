# Inspection: 1798136103-an-inspection-that-leaves-a-step-stands

`<clone>` is a clone of the inspector's own at the audited commit, `T` is `node scripts/test-in-electron.mjs` run in `<clone>/apps/desktop`, and each break was taken back before the next run. After every run the clone's `git status --porcelain` printed nothing. A row that opens with "Second inspection" was read at `fc4f8e860`, and each other row at `198be7849`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The three cases of the daemon's chain fail against the daemon before the change, on a second inspector | `trail/phases/phase-2.md` *What the runs showed* | `apps/desktop/src/daemon` as `6b015404b` holds it, then `T test/chain-left-steps.test.ts test/chain-inspection-cut.test.ts` | holds: the three cases failed at their assertions, two of them on a second `inspector` session, and none at an import |
| The cases of what stands fail against the check before the change | `trail/phases/phase-1.md` *What the runs showed* | `pr-check/lib/fields.py` and `chain_check.py` as `6b015404b` holds them, then `T test/left-steps.test.ts -t standing` | holds: 10 cases failed |
| The earlier verdicts have to stand unchanged beside the inspector's step | `trail/phases/phase-1.md`, the second batch | `return bool(now) and now[:-1] == before` of `pr-check/lib/left_steps.py` read as `return bool(now)`, then `T test/left-steps.test.ts -t verdict` | holds: 5 cases failed |
| The gate's walk asks the rule of each commit | `trail/phases/phase-1.md`, the batch over `chain_check.py` | ` and LEFT_STEPS.alone(root, item, later)` taken out, then `T test/left-steps.test.ts -t "lapses the inspection and the gate"` | holds: the case of a decision a later commit takes back failed |
| The daemon's walk leaves `decisions.md` out only where left steps alone changed | `trail/phases/phase-2.md`, the last batch | `path === record && leftStepsAlone(…)` of `left-steps.ts` read as `path === record`, then `T test/left-steps.test.ts -t S9` | holds: the row of a decision failed |
| With both guards of the line of first parents out of the daemon's reader, the history of the base's merge commit fails | `trail/phases/phase-3.md` *The base with #1824, taken before this phase* | the check of `line.at(-1)` taken out and `[...own, ...line]` read as `own`, then `T test/left-steps.test.ts -t base` | holds: that case failed, and so did a mark after a decision the base has taken |
| The case of the window's note fails where the page holds the old words | `trail/rounds/round-1.md`, the close of finding 1 | the old note put back in `index.html`, then `T test/themes.test.ts` | holds: "quotes the note the page holds under the inspection's words, in both editions (#1977)" failed |
| `apps/desktop/test/daemon-ready-worktree.test.ts`, which failed in the gate's first run and passed in its second, does not fail by this change | `trail/gate.md` | the failure the suite kept for the gate's run, `git diff --stat origin/release/next...HEAD` over the case and `ready-worktree.ts`, and `T test/daemon-ready-worktree.test.ts` | holds: `git worktree list` in the case ended with "Invalid path" on a `.git/worktrees` that was not there, the change touches neither file, and 10 of 10 cases passed |
| Second inspection: `fc4f8e860`, which no round read, changes the one file outside the records and is a small change | the commit | `git diff 198be7849..HEAD -- . ':(exclude)agentory/threads'` | holds: the diff is three lines of the docstring of `daemon-word.ts#commitOwed` in place of two, and no line of code. No behaviour changes, so none asks for a case, and no format another program reads changes |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| "A cleared inspection whose answer leaves a step for the person stands, and the chain goes on to the step after it, held by a case." | `apps/desktop/src/daemon/left-steps.ts`, its callers in `chain/standing.ts`, `gate-checks.ts` and `inspection-state.ts`, `pr-check/lib/left_steps.py`, and `apps/desktop/test/chain-left-steps.test.ts` | holds without the run on the real path: the item asks for a case, and the case runs the daemon's chain on real git with a stand-in for the agent, to the pull request with one inspector |
| "A later change of `decisions.md` that is not the inspection's own is judged as today." | `left-steps.ts#stepsChange` and `left_steps.py#change`, which take a mark whoever wrote it; `docs/aicd.md:112` | does not hold as the body states it: a commit of the person's mark alone is a later change that is not the inspection's own, and it now keeps the inspection. Every other later change is judged as before. The issue's comment of 2026-12-24T18:49:57Z words the item so that the mark is excepted, and the diff does what that comment says, but the body was never edited, and `docs/roadmap.md:172` puts such a decision into the body as a dated section. The mend is in the issue and not in the code: the body's second item replaced by the comment's two items, under a dated section, and the comment edited to point at it |
| `changelog.md` against HEAD | the two readers, `index.html:1443`, and the cases above | holds, but for the one place in the tree that still states what it says is gone: `apps/desktop/src/daemon/daemon-word.ts:697-700`, the docstring of `commitOwed`, says that the chain starts again after a commit that holds a step taken "since the commit owes the inspection again". A commit of marks alone owes none, as the comment at line 730 of the same function says. The mend: "since the pull request does not hold that commit yet, and the commit owes the inspection first where it holds more than marks (`left-steps.ts`)" |
| `frame/design.md` *Removes* | the row `nothing` | holds: the row names nothing to search for |
| Second inspection: the first reason, the second *Done when* item | the issue's body, its section *Decided 2026-12-25: the person's mark leaves the inspection standing*, and `left-steps.ts#stepsChange` with `left_steps.py#change` | holds: the body now excepts the person's mark that stands alone in its change, held by a case, and has any other later change judged as before. The code and `apps/desktop/test/left-steps.test.ts` do both, and the comment points at the section |
| Second inspection: the second reason, what `changelog.md` says is gone | `apps/desktop/src/daemon/daemon-word.ts:697-701` against the call of `resumeChain` in the same function | holds: the docstring says that the chain starts again since the pull request does not hold the commit yet, and that the commit owes the inspection first where it holds more than marks. `changelog.md` did not change, and no sentence of it is contradicted |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/plan.md` *Judgments of the run*, row 1: "The issue's second *Done when* item was amended with it on 2026-12-25" | The issue's body holds the item in its first words and no edit. A comment alone words it anew |
| `frame/plan.md` *Judgments of the run*, row 4, and `gaps.md` `unverified: 2` | Read as they stand: both say that neither run showed a promise, and claim nothing more. Their grounds hold for the first item, which asks for a case. No real session has shown either promise |
| `frame/design.md` *Statements of a rewritten fact*, R3 | Its table misses `daemon-word.ts:697-700`: the sentence breaks over two lines there, so the search by line prints nothing of it |
| Second inspection: the notes on `frame/plan.md` row 1 and on R3 | Both are answered: the issue's body holds the amended item, and R3 has the row of `daemon-word.ts#commitOwed` |

```aicd
target: 198be78493e69737da7401daa3794ad25534bdbc against 6b015404ba29ca16a8a631a599d97203b3b3b797
Verdict: withheld reason: (1) the change against the issue: the second *Done when* item of the body of #1977 has every later change of `decisions.md` that is not the inspection's own judged as today, and `apps/desktop/src/daemon/left-steps.ts#stepsChange` with `pr-check/lib/left_steps.py#change` keep the inspection over the person's mark; a comment on the issue words the item so, and the body does not hold it, as `docs/roadmap.md:172` asks. (2) a sentence that still states what `changelog.md` says is gone: `apps/desktop/src/daemon/daemon-word.ts:697-700` says that a commit that holds a step taken owes the inspection again, and a commit of marks alone owes none.
```

```aicd
target: fc4f8e8602c60195e05af29abfe7a8c9049c6ca0 against 6b015404ba29ca16a8a631a599d97203b3b3b797
Verdict: cleared
```
