# Phase 1: 1798136115-no-merge-while-the-chain-runs-again

## What this phase found

**The order of the two turns.** Each place that takes a turn of a base's merges (`apps/desktop/src/daemon/merge-turns.ts`) or a worktree's turn (`wordCommits` in `apps/desktop/src/daemon/daemon.ts`) was read for the other. In this table, "never waits" means the act ends at once where the worktree's turn is taken.

| Place | Turn it takes first | Then |
|---|---|---|
| The watch's merge, `apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead` | the base's | the worktree's, through `apps/desktop/src/daemon/merge-ask.ts`, and never waits |
| The press of "Merge", `apps/desktop/src/daemon/daemon-merge-pull-request.ts` | the base's | the same |
| The watch's bring-up of a branch to its base, `apps/desktop/src/daemon/daemon-bring-up.ts#onTip`, inside the watch's turn of the base | the base's | the worktree's, for the chain's start, and waits for it |
| The merges of a release's close and of its settle, `apps/desktop/src/daemon/release-merge.ts` | the base's | none |
| Every other start of a chain, `apps/desktop/src/daemon/daemon-chain-start.ts#beginChain` | the worktree's, from the daemon's queue of changes | none |
| The chain's commits, its merge of the base and its declaration of the routing (`daemon-chain-stage.ts#turnOf`, `daemon-chain-run.ts`) | the worktree's | none |
| The commits of the person's words, of a change of the route and of a renamed branch's routing (`daemon-word.ts`, `daemon-route.ts`) | the worktree's | none. The start they ask for is queued after the turn |
| A send of line comments (`daemon-line-comments.ts`), a carry (`carry-place.ts`), the acts of the Changes tab and saves (`daemon-hand-git.ts`), the press that opens a pull request (`daemon-open-pull-request.ts`) | the worktree's | none |

So the one wait that crosses goes from a base's turn to a worktree's, and nothing that holds a worktree's turn asks for a base's. The merge asks for no step of the daemon's queue of changes either. The "turn of the base" a work item holds in `daemon-bring-up.ts` across reads is another thing: it is a note of who goes next, and nothing waits on it.

**How long a merge can hold the worktree's turn.** Each of the two calls of `gh` is ended 60 s after it started, by a SIGTERM to its process group and a SIGKILL 2 s later, so a `gh` that never ends holds the turn for at most 62 s a call and about 124 s in all. The look between them is one `git rev-parse`, which starts no hook and has the daemon's limit for any git, 10 minutes. The plan's 60 s for each call leaves out the 2 s and that git. Meanwhile a save, a commit and a chain's start in that worktree wait. A start asked for by a person holds the daemon's queue of changes while it waits, so creations, renames and deletes in every repository wait too, as they do behind the press that opens a pull request. The turn ends however the calls end, and the read of the merged pull request after the merge stands outside it.

**Choices the frame left to the build**, for the proofer.

- *Whether a turn is free*: `apps/desktop/src/daemon/daemon-word.ts#inFreeWorktree` reads the promise the turn's last taker left in the map, which every taker of the comment in `daemon.ts` sets, and counts the turn as free where that promise has settled.
- *A change of the route after the press*: the press keeps the stored route as it stands when the message comes, before it waits behind an earlier press of the same work item, and compares it with the stored route in the look. The store sets a new object at each change, so a change that was committed, refused, or needed no commit is seen, also where two fall on one tick of the clock. Where the change was committed too, the press names the change and not the head.
- *The watch and a busy worktree*: it stores no sentence.
- *Further statements of R1*: the comment of the message `mergePullRequest` in `apps/desktop/src/shared/protocol.ts` was rewritten. No further statement of R2 was found.

**Gaps of the frame filled**, for the proofer.

- The world, the stand-in for `gh` and the start of the daemon that `apps/desktop/test/watch-merge.test.ts` held moved to `apps/desktop/test/watch-merge-cases.ts`, since the new cases need the same two work items. Nothing in them changed but a parameter for further options of the daemon.
- A press refused for a moved head names both heads. H1 has the look read the head, and M2 and M3 name only the change of the route.

**Runs.** The six cases on M1 to M6 and the moved head were seen red against the code before the change, each on its own assertion: a `gh pr merge` that was called, or `pullRequestMerged` where the case expects the refusal. The command, and the last line it printed, cut after its time:

```
agentic red --from be767acd1 --timeout 0 --tests "sh -c \"cd apps/desktop && node scripts/test-in-electron.mjs test/merge-ask.test.ts\"" apps/desktop/src/daemon/merge-ask.ts apps/desktop/src/daemon/daemon.ts apps/desktop/src/daemon/daemon-word.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/daemon-merge-pull-request.ts apps/desktop/src/daemon/daemon-wiring-pull-request.ts
agentic red: red (exit 1 with the paths as be767acd1 holds them, exit 0 at HEAD 5cc7e4d16; 1 of 6 paths did not stand at be767acd1, and 1 files of HEAD's were taken out; 1147.1s)
```

The two cases added after it hold a turn another act took meanwhile and an archive during the press, and each is red under its mutant below. The mutants ran in a clone at 5cb1419b4. In the order of the lines, they broke: in `merge-ask.ts`, what stands in the way, the head, the base, the release's hold and the turn itself; in `daemon-word.ts#inFreeWorktree`, the read that the last act ended and the read that no other took the turn meanwhile; in the press, the comparison of the routes and the second read of whether the work item can run; in the watch, the chain that runs and the change that waits. The last file ran with `chain-pull-request.test.ts` beside `merge-ask.test.ts`, the first with `watch-merge.test.ts`. Each line gives the mutated file, put in here, and the totals its run printed last:

```
agentic mutate apps/desktop/src/daemon/merge-ask.ts: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (685.8s)
agentic mutate apps/desktop/src/daemon/daemon-word.ts: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (102.3s)
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (59.8s)
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (388.7s)
```

The first mutant of `daemon-pull-request.ts`, the chain that runs, was red there only by the case phase 2 corrects (T1), whose race the mutant does not touch: it stops a stage before any merge of the watch. So nothing held that read. The case "asks no merge where the work item's chain was started while GitHub answered the merge's reads" was then added to `merge-ask.test.ts`, and the same mutant ran again at db75ba1a8 with that file alone, red on that case:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace '(this.chains.has(item.id) || (this.store' '(false || (this.store' --timeout 3000 --tests 'sh -c "cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/merge-ask.test.ts"'
red: the cases failed against the mutation (exit 1) (1109.2s)
```

The files the plan names, and those beside them that read the change, passed at 5cb1419b4: 284 cases of 18 files, and the two built-app files after them. After it, 4b0655bb2 changed a comment and db75ba1a8 added the case above, with which `merge-ask.test.ts` passed slowed (`OWLERY_TEST_SLOW=1`), 9 cases.
