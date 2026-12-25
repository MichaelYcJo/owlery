# Phase 2: 1798136115-no-merge-while-the-chain-runs-again

## What this phase found

**The `chosen` row on the case of scenario 32 could not be kept as stated.** `frame/plan.md` *Alternatives considered* has the case make its second change before the hook goes, with short waits of the pass and its tries, and `frame/design.md` T2 has the hook go. That order still races. A try of the first change that is under way when the second change is stored has already read the first change. Once the hook is gone, that try commits it alone. The short waits make such a try likelier, and each refusal doubles the wait to the next one, so a slow machine could also run out the case's 30 s. The build took a hook that refuses every commit whose `routing.md` does not hold the second change, and the case never removes it. So no try of the first change can be committed at any moment, the second change is committed by the try its own message makes, and the case needs no short waits. The case never held that a refused change is committed once its hook is gone; the case of #393 scenario 22 in `apps/desktop/test/daemon-route-commit.test.ts` holds that. Judged against T2's "on any machine".

**The moved-head case needed no further change.** It is as #1984 left it. The stage stands in the store only after the order has read the records, and it reads the head after that, so a read of the head held from then on always meets the case's commit, whichever reader it holds.

**The two orders with the delays put in.** One probe file held seven copies of the two cases, ran once, and is not in the tree. The old order of each case is the file's text at be767acd1, or, for scenario 32, the same text before this phase's commit 7370bfc5b.

| Case and order | Put in for the run | Result |
|---|---|---|
| Scenario 32, old order | 8 s after the hook went (F6) | red on the first change's rows |
| Scenario 32, as built | 8 s before the second change | green |
| Scenario 32, the plan's order with short waits | a `git commit` of the first change held until the second is stored and the hook is gone | red on the first change's rows |
| Scenario 32, as built, with short waits | the same `git commit` held until the second change is stored | green |
| Moved head, old order | 1.5 s between letting git go and the commit (F5) | red: the stage opened the pull request, and the wait for the stopped chain ran out |
| Moved head, old order | one more read of `routing.md` (F5) | red: the wait for the stopped chain ran out |
| Moved head, as #1984 left it | both: the further read, and 1.5 s between the commit and letting git go | green |

**Seen red.** Two breaks at 7370bfc5b, each with its own case: the hook of the case "merges nothing from the person's change away from the merge on" in `apps/desktop/test/chain-pull-request.test.ts` lets every commit through, and `apps/desktop/src/daemon/daemon-pull-request.ts#runPullRequest` no longer compares the head.

```
agentic mutate apps/desktop/test/chain-pull-request.test.ts --replace "'\${routing}' || exit 1\`" "'\${routing}' || exit 0\`" --timeout 900 --tests "sh -c \"cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/chain-pull-request.test.ts -t 'scenario 32'\""
red: the cases failed against the mutation (exit 1) (31.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "if (head !== standing.head) throw" "if (false) throw" --timeout 900 --tests "sh -c \"cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/chain-pull-request.test.ts -t 'stops the stage, pushes nothing'\""
red: the cases failed against the mutation (exit 1) (73.0s)
```

**The two reads of the last phase.** Each sentence the work's commits added or rewrote, and each of `changelog.md`, was read against the code at HEAD. None outside this directory needed a correction. The search for what still states an old fact, of what stands between the last look and the merge, of what takes a worktree's turn, and of the hook of scenario 32:

```
git grep -lF "mergeWaits" -- apps docs CLAUDE.md
git grep -lF "last read of GitHub" -- apps docs CLAUDE.md
git grep -lF "match-head-commit" -- apps docs CLAUDE.md
git grep -lF "press that opens the pull request" -- apps docs CLAUDE.md
git grep -lF "wordCommits" -- apps docs CLAUDE.md
git grep -nE "press of (\"Merge\"|Merge)" -- docs apps/desktop/src
git grep -lF "scenario 32" -- apps docs CLAUDE.md
```

What stands, beside what the frame's tables name:

- `docs/architecture.md`, the rule that opens "A person's press of "Merge" in a work item's view": it sends the reader to `docs/aicd.md` for what the press reads again, and what it says of the base and the head holds.
- `docs/architecture.md`, the watch's `--match-head-commit`: the call still names the head the inspection was read at.
- `docs/roadmap.md`, the rows of past releases: each states its release.
- `apps/desktop/src/daemon/release-merge.ts`, `daemon-release-close.ts` and `daemon-release-settle.ts`: the merges of a release's close, which the frame leaves out.
- `apps/desktop/src/daemon/daemon-chain-start.ts`, `daemon-word.ts`, `daemon-hand-git.ts` and `daemon-parts.ts`, the comments of `wordCommits`: each cites the list in `daemon.ts`, which names the merge.
