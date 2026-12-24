# Phase 3: 1798111408-a-hook-that-does-not-end-holds-one-change

## What this phase found

**What the phase changed for a person** stands in `changelog.md`, which this phase wrote for phases 1 to 3, the first pull request. It promises nothing of phase 4.

**Departures from the frame, and gaps filled.** The proofer reads each.

- A branch that `worktrees.ts#trackingBranch` was making when git was ended is taken back too, where it stands at the remote branch's commit with no worktree on it. Phase 2 left this to phase 3, and C1 asks that no branch stands. Two cases of `apps/desktop/test/worktrees.test.ts` that asserted the branch stays now assert that it is gone. A branch git refused to make by itself is not touched, since another process may have made one of the name.
- The update that moves a new branch on to a commit made while git switched now runs with the hooks off, since a hook that holds it would hold the change again.
- The owed sentence (H1) is kept in the daemon's memory. It is null once the worktree was last read at another commit, so a worktree put back on its base says nothing. Only a git that was ended sets it. One that refuses at once is tried again at each read, as before, and a rename that was ended answers its own asker.
- A rename or a delete the close ended has no window to answer, so the log says it, as "work item N, at the daemon's close: ...".
- The rules of `docs/architecture.md` and the sentence of `docs/product.md` say more than the frame's items did, in both editions: the log names the commit of a branch whose old name could not be put back, a creation from an issue takes both the worktree and the branch away, and the view says why only where the worktree is not on the branch. The items of `frame/design.md` `## Rule changes` are rewritten to what the documents hold.
- D4's sentence is held in the built window with a stand-in daemon that sends the field, since the app has no way to shorten the ten minutes. The daemon that sends it is held by `apps/desktop/test/daemon-branch-making.test.ts` with a real hook.
- `frame/plan.md` held a closing keyword before an issue's number. The sentence says the same without one.

**Choices taken from the rows left to the build.**

- The sentences: "The branch X was made, but git did not say that it finished: ..." for a branch the worktree is on, and "The work item's branch was not made: .... Owlery tries again at the next commit and when you rename the work item with its branch." in the view.
- The cases of the making stand in `apps/desktop/test/branch-making.test.ts` (D1 to D3, D6, E1 and E5 on real git), with the cases of `makeBranch` moved there from `worktrees.test.ts` with what they assert, `apps/desktop/test/daemon-branch-making.test.ts` (D1, D2, D4, D5, E1 and E5 by a running daemon) and `apps/desktop/test/branch-owed-window.test.ts` (D4's sentence and G1 in the built app). E2 to E5 for a rename and a delete stand in `branch-rename.test.ts`, `worktree-loss.test.ts` and `daemon-branch-rename.test.ts`, and the sentence's words in `view-decisions.test.ts`. The `check:` lines name the new files.
- `branchOfHead` moved to `worktree-git.ts`, since `branch-making.ts` and `worktrees.ts` both read it.
- The comments rewritten are those of `daemon.ts`, `daemon-reads.ts`, `daemon-work-items.ts`, `daemon-creation.ts`, `worktrees.ts` and `worktree-loss.ts` that said what the close ends, what a making leaves, or who reads a list of worktrees.

**What phase 4 needs.** `daemon-reads.ts#branchUp` keeps the owed try by the work item's id, so a queue for each repository leaves it as it is.

**The screenshot run** passed, and no fixture of it holds a work item whose branch is owed. No shot is committed.

**The breaks of each new unit and seam.** `<scratch>` is the directory the builder kept outside the repository.

The making in `branch-making.ts`, seen red but for the first, the check that no worktree is on a branch before it is taken away.

```
agentic mutate apps/desktop/src/daemon/branch-making.ts --replace 'if (holder !== undefined) return' 'if (false) return' --replace 'env: await withoutHooks(folder) })(folder, ["update-ref"' '})(folder, ["update-ref"' --replace 'if (before === null) throw notMade("");' '' --replace '(await branchOfHead(worktree)) === name' 'false' --replace 'commit === before || (' 'false && (' --replace 'ended, aborted: endedAtClose })(worktree' 'aborted: endedAtClose })(worktree' --replace 'limitMs: gitLimitMs(), ended' 'limitMs: 1e9, ended' --replace ', made.ended !== null);' ', false);' --replace 'throw notMade(await branchTakenBack(' 'throw notMade(await (async (..._: unknown[]) => "")(' --tests "node scripts/test-in-electron.mjs --bail 1 test/branch-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-making"
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (337.3s)
```

A case where a hook puts another worktree on the branch was added, and the first is seen red after that.

```
agentic mutate apps/desktop/src/daemon/branch-making.ts --replace 'if (holder !== undefined) return' 'if (false) return' --tests "node scripts/test-in-electron.mjs --bail 1 test/branch-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-making2"
red: the cases failed against the mutation (exit 1) (24.4s)
```

The signal of the close in the rename and in the removal of a branch, and the environment of the removal, seen red.

```
agentic mutate apps/desktop/src/daemon/branch-rename.ts --replace '{ ended, aborted: endedAtClose },' '{ aborted: endedAtClose },' --tests "node scripts/test-in-electron.mjs --bail 1 test/branch-rename.test.ts -t close" --timeout 0 --cwd apps/desktop --out "<scratch>/m-rename"
red: the cases failed against the mutation (exit 1) (66.6s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-loss.ts --replace '{ ...bounds, aborted: endedAtClose },' '{ env: bounds.env, aborted: endedAtClose },' --replace '{ ...bounds, aborted: endedAtClose },' '{ ended: bounds.ended, aborted: endedAtClose },' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktree-loss.test.ts test/worktrees.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-loss"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (81.2s)
```

The taking back in `trackingBranch`, seen red.

```
agentic mutate apps/desktop/src/daemon/worktrees.ts --replace '(commit) => commit === from' '() => false' --replace 'made.ended === null ? "" : await' 'false ? "" : await' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktrees.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-worktrees"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (69.4s)
```

The first commit in `daemon-reads.ts`, seen red: no second try at the commit, the signal, the owed sentence for an ended git alone, the log, and the ownership.

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --replace '|| this.branchOwed.get(workItemId)?.commit !== stands.commit' '|| true' --replace 'branch, this.ending.signal)' 'branch)' --replace 'error instanceof BranchNotMade && error.ended' 'error instanceof BranchNotMade' --replace 'if (words !== null) console.error' 'if (false) console.error' --replace 'ownsBranch: !taken })' 'ownsBranch: false })' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-branch-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-reads"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (212.4s)
```

The rename, the delete and the list in `daemon-work-items.ts`, seen red but for the last, which drops the sentence once the worktree stands at another commit.

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace 'planned.branch, this.ending.signal)' 'planned.branch)' --replace 'this.options.configLimitMs, this.ending.signal)' 'this.options.configLimitMs)' --replace '{ ended: this.ending.signal })' '{})' --replace 'if (words !== null) said = madeButSays(planned.branch, words);' '' --replace 'if (this.closed) console.error' 'if (false) console.error' --replace 'if (message.branch === true) this.saidAtClose' 'if (false) this.saidAtClose' --replace 'if (said !== null) this.saidAtClose(message.id, said);' '' --replace '|| (head !== null && head !== owed.commit) ? null' '? null' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-branch-making.test.ts test/daemon-branch-rename.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-items"
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (380.0s)
```

The case of D4 now also puts the worktree back on its base, and the last is seen red after that.

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace '|| (head !== null && head !== owed.commit) ? null' '? null' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-branch-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-items2"
red: the cases failed against the mutation (exit 1) (62.5s)
```

The creation from an issue, the drawing and the sentence, seen red.

```
agentic mutate apps/desktop/src/daemon/daemon-creation.ts --replace 'branch, this.ending.signal);' 'branch);' --replace 'if (unfinished !== null) throw new Error(unfinished);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-branch-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-creation"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (136.2s)
```

```
agentic mutate apps/desktop/src/renderer/shared.ts --replace 'if (unmade !== null) parts.push' 'if (false) parts.push' --tests "node scripts/test-in-electron.mjs --bail 1 test/branch-owed-window.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-shared"
red: the cases failed against the mutation (exit 1) (5.7s)
```

```
agentic mutate apps/desktop/src/renderer/view/decisions.ts --replace 'workItem.branchOwed ?? null' 'null as string | null' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-decisions.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/m-view"
red: the cases failed against the mutation (exit 1) (2.3s)
```

**The search for each fact the change removed or changed**, over the tree outside `agentory/`: where `makeBranch` stands, that an ended tracking branch stays, what the close ends, when the branch of a first commit is tried again, and who draws the owed lines.

```
git grep -nE "worktrees(\.ts|\.test\.ts)?#(makeBranch|branchOfHead)|makeBranch" -- . ':!agentory'
git grep -nE "stands, with no upstream|removes nothing: another" -- . ':!agentory'
git grep -nE "a few seconds to end|몇 초 준|takes no signal|every making of a worktree" -- . ':!agentory'
git grep -nE "next read tries again|first commit in the worktree|첫 커밋" -- . ':!agentory'
git grep -nE "word-owed|wordOwedSays" -- . ':!agentory'
```

- `docs/roadmap.ko.md` stands: its row says what a past release shipped, which is a dated moment.
- `daemon-release-close.ts`, `daemon-release-settle.ts` and `release-settle.ts` stand: their next read is that of a release.
- `daemon-reads.ts` and `daemon-branch-making.test.ts` stand: the next read still tries again where git refused by itself.
- `daemon.ts` stands: the removal of a worktree still takes no signal.
- `shared/protocol.ts` and `daemon-branch-record.test.ts` stand: neither says what becomes of a making that did not end.
- `index.html`, `screenshots-views.ts` and `work-item-menu.test.ts` stand: they style, or look for, the class the new sentence shares.

The suite command of the phase is `node scripts/test-in-electron.mjs` in `apps/desktop`, over files that read the changed modules. Most files that read them, those of the layers `app` and `pty` above all, were not run and wait for the broad run, whose row of `gaps.md` is open.
