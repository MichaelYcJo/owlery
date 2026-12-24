# Phase 2: 1798111406-the-look-for-a-branchs-merged-pull-request

## What this phase found

`<root>` is the worktree and `<scratch>` the phase's scratch directory.

### The frame against the tree

- R1's search misses two statements of its fact, and both are rewritten. A comment of `apps/desktop/src/daemon/daemon-release-close.ts#openClose` said that the look lists open pull requests alone. The code under it stays: a release's close can read before the next look. `docs/architecture.md` *Code runs the order, the orchestrator judges*, in the rule opening "A work item's build waits until the pull request", said that the daemon looks for an open pull request of an archived work item's branch, and now says "open or merged", in both editions. No item of `## Rule changes` names that sentence, so it is a gap of the frame, filled so because *Scope* item 5 stores a merged one for an archived work item. The proofer reads the result.
- The item of `## Rule changes` on the look spoke of the work items whose branch was pushed alone, and *Scope* item 4 also takes one whose upstream gives a pruned name. The item is rewritten in both editions with the words the documents hold.

### Choices the frame left to the build

- How a pull request is read by its address: `gh pr view <address>` with the fields of the list by a branch's name (`MERGED_FIELDS`), in the repository's folder, once in a look whatever the count of work items that ask for it. Before it the look asks the marks the list gives: this repository's, the name, the time and the base. The reads of one work item stop at the first that is its own.
- The stored name of the base stands in where the clone's remotes do not tell which one is pushed to. The frame counts a merge into any branch only where no base can be told, and here the stored name tells it.
- A branch the clone no longer holds has no head, so the test has nothing to ask and the look reads no commit for it.
- An open pull request that bears the pruned name comes before a merged one too, since *Scope* item 4 counts that name among the work item's.
- The merge is stored only while the work item is still looked for and stores the pull request it stored as the look began (`FindUses.adoptMerged`, its `stands`), so a chain that started meanwhile keeps it out as S9 states. `MergedMeanwhile.readFound` takes the same question from the read before a create, which asks only for the archive and the address, since its own chain runs.
- The log's sentences are "the merged pull requests of <folder> were not looked for: ...", "the merged pull request of work item <id> was not looked for: ..." and "the merged pull request of work item <id> was not read: ...". None is written once the daemon closed.
- The stand-ins: `apps/desktop/test/chain-run.ts` answers the look's new list with none, so no count of calls of an older case changed. The two stand-ins that answer every `pr list` alike needed no change.
- Comments rewritten beyond R1's list: the headers of `pull-request-find.ts` and `daemon-pull-request.ts`, and the doc comments of `MERGED_FIELDS`, `ListedMerged`, `PullRequestFind`, `readFound` and `ArchivedPullRequest.adopt`.

### A case added to a file past its budget

`apps/desktop/test/daemon-prerequisites.test.ts` ran 89.2 s of its layer's 60 s, on a machine other runs shared. The case added there took 6.1 s in a run beside one other file. It holds that the merge the look stores for an archived work item starts the build that waits for it (S9), which needs the daemon's look, its store and a resting chain together. The cases of a lighter layer hold each alone.

### Cases shown able to fail

The cases of the look on a running daemon, each seen red at the frame's commit, whose code is the base's:

```
agentic red --timeout 3600 --from 7f0fb679d --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/look-merged-by-hand.test.ts --reporter=verbose'" apps/desktop/src/daemon/merged-of-branch.ts apps/desktop/src/daemon/merged-meanwhile.ts apps/desktop/src/daemon/pull-request-find.ts apps/desktop/src/daemon/push-name.ts apps/desktop/src/daemon/pull-request-send.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/archived-pull-request.ts
agentic red: red (exit 1 with the paths as 7f0fb679d holds them, exit 0 at HEAD 6b5d8a2b1; 0 of 7 paths did not stand at 7f0fb679d, and 0 files of HEAD's were taken out; 185.4s)
```

The case of a build that waits for an archived work item, seen red there:

```
agentic red --timeout 3600 --from 7f0fb679d --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t \"#1943\"'" apps/desktop/src/daemon/merged-of-branch.ts apps/desktop/src/daemon/merged-meanwhile.ts apps/desktop/src/daemon/pull-request-find.ts apps/desktop/src/daemon/push-name.ts apps/desktop/src/daemon/pull-request-send.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/archived-pull-request.ts
agentic red: red (exit 1 with the paths as 7f0fb679d holds them, exit 0 at HEAD b46d343b1; 0 of 7 paths did not stand at 7f0fb679d, and 0 files of HEAD's were taken out; 143.7s)
```

The mutation run of `pull-request-find.ts`: which work items are asked for (`noneOpen`, the pruned name, none left), the daemon's close, each part of `stands`, the log, what the look answers, and one work item's failure kept from the others':

```
agentic mutate apps/desktop/src/daemon/pull-request-find.ts --timeout 1800 --out <scratch>/m-find --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/pull-request-find.test.ts --bail 1'" --replace '=> !fromFork && (names' '=> (names' --replace ' || headBranch === pruned?.name' '' --replace 'names.length === 0 && pruned === null ?' 'names.length === 0 ?' --replace 'if (asked.length === 0 || this.uses.isClosed()) return false;' 'if (asked.length === 0) return false;' --replace 'if (asked.length === 0 || ' 'if (' --replace 'url !== null && stands() && (' 'url !== null && (' --replace '!this.uses.isClosed() && [...this.looked()' '[...this.looked()' --replace ' && item.pullRequest?.url === began);' ');' --replace '[...this.looked().values()].flat().some(({ item }) => item.id === id && item.pullRequest?.url === began)' 'held.item.pullRequest?.url === began' --replace 'if (!this.uses.isClosed()) console.error(`${what}' 'console.error(`${what}' --replace 'return merged || adopted.includes(true);' 'return adopted.includes(true);' --replace 'return merged || adopted.includes(true);' 'return merged;' --replace 'return failed(`the merged pull request of' 'throw error; return failed(`the merged pull request of'
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (27.0s)
```

The mutation run of `merged-of-branch.ts#mergedInRepository`, `#newestMerged` and `#readMerged`. The first four take out, one each, a mark the list gives:

```
agentic mutate apps/desktop/src/daemon/merged-of-branch.ts --timeout 1800 --out <scratch>/m-branch --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/merged-of-branch.test.ts --bail 1'" --replace '!each.fromFork && each.headBranch' 'each.headBranch' --replace 'each.headBranch === name && ' '' --replace ' && each.mergedAt >= made)' ')' --replace 'if (base !== null && into !== base) continue;' '' --replace '() => baseBranch)' '() => null)' --replace 'if (head === null) return null;' 'if (head === null) throw new Error("no head");' --replace 'reads.set(url, under);' '' --replace 'made, base }, directory)) !== null) return url;' 'made, base }, null)) !== null) return url;' --replace 'typeof headRefName !== "string" || ' '' --replace 'if (one === null) throw new Error("gh pr view' 'if (one === null) return null as never; throw new Error("gh pr view'
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (646.6s)
```

The mutation run of the two marks of `merged-of-branch.ts#ownMerged` that S2 rests on beside the time, a commit past the start and the merge commit the head lacks, under the look's cases alone. The second survived a first run, where the case's next part held no commit of the first, and `9909a5eb9` has it hold them:

```
agentic mutate apps/desktop/src/daemon/merged-of-branch.ts --timeout 1800 --out <scratch>/m-own2 --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/merged-of-branch.test.ts --bail 1 -t \"newest merged\"'" --replace 'past.length === 0 || ' '' --replace ' || (each.mergeCommit !== null && held.has(each.mergeCommit))) continue;' ') continue;'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.2s)
```

The mutation run of `merged-meanwhile.ts#adopt`, `#readFound` and what `#beforeCreate` hands it:

```
agentic mutate apps/desktop/src/daemon/merged-meanwhile.ts --timeout 1800 --out <scratch>/m-mean --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts --bail 1 -t \"the read of a merged pull request found before a create\"'" --replace 'if (!stands()) return false;' '' --replace ' || !stands()) return false;' ') return false;' --replace 'if (this.uses.isClosed() || item === undefined || current' 'if (item === undefined || current' --replace 'if (stored) this.uses.broadcastInbox();' '' --replace 'return item?.archivedAt === null && ' 'return ' --replace 'item?.archivedAt === null && item.pullRequest?.url === began' 'item?.archivedAt === null' --replace 'if (!this.uses.isClosed()) console.error(`the merged pull request' 'console.error(`the merged pull request'
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (54.0s)
```

The mutation run of the calls `daemon-pull-request.ts` wires in, the store of a work item that is not archived, the store of an archived one, and the close:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --timeout 1800 --out <scratch>/m-wire --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/look-merged-by-hand.test.ts test/daemon-prerequisites.test.ts --bail 1 -t \"#1943|a pull request a person opened and merged between two looks\"'" --replace 'this.mergedMeanwhile.adopt(held, url, stands) : this.archived.adopt(held, url)' 'Promise.resolve(false) : this.archived.adopt(held, url)' --replace 'this.mergedMeanwhile.adopt(held, url, stands) : this.archived.adopt(held, url)' 'this.mergedMeanwhile.adopt(held, url, stands) : Promise.resolve(false)' --replace 'this.archived.adopt(held, url)), isClosed: () => this.closed });' 'this.archived.adopt(held, url)), isClosed: () => false });'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (177.0s)
```

### The run on the real path

The probe bundled the daemon of `b05784f7` and started it on a temporary clone of this repository that fetches from GitHub and pushes to a bare local remote, with the machine's own `gh` behind a wrapper that lets `pr list` and `pr view` through and refuses every other call. The work item was made before #1966 merged, on a branch of that pull request's name at its head. `<base>` was `origin/release/next` and then `origin/main`, each with a run folder of its own. The first look with the first base made four calls, the two lists and the two reads of #1966, and the one with the second made the two lists alone.

```
node test_tmp_look.cjs <scratch> <base>
base origin/release/next: {"number":1966,"state":"merged","base":"release/next","mergeCommit":"3f9b5ad9ecdb63b1ffc2045c9e03bb0f348f439e","pushed":""}
base origin/main: none stored after 45 s
```

### The narrow runs

`pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs` exit 0. The files that send a head, look for a pull request or count the calls of `gh` ran in one command, `node scripts/test-in-electron.mjs` with the files below, at `6b5d8a2b1`, and passed. They are the files `trail/phases/phase-1.md` lists, but `test/late-reversal-carry.test.ts`, which belongs to `test:app`, and three more:

- `test/look-merged-by-hand.test.ts`
- `test/daemon-release-close.test.ts`
- `test/daemon-release-left-out.test.ts`

`test/merged-of-branch.test.ts` ran again whole at `9909a5eb9`, which changes that file alone, and passed.

The screenshot run, `pnpm run screenshots` in `apps/desktop`, ran at the same commit and passed. No shot is committed, since the work draws nothing.

### The account of the search

For the fact that the look finds open pull requests alone (R1):

```
git grep -n -E "looks for none|looks? for (an open one|its open)|lists open ones|among its repository.s open" -- docs apps/desktop/src
git grep -n -E "newest merged|between two looks" -- docs apps/desktop/src
git grep -n -E "opened again|reopened" -- docs apps/desktop/src/daemon
git grep -n -E "열린 PR 가운데서|열린 PR을 찾" -- docs
```

- `docs/architecture.ko.md`, "저장소의 열린 PR 가운데서 찾습니다": stands as its English twin does by R1's table, since the sentences after it say the rest.
- `apps/desktop/src/daemon/daemon.ts` and `apps/desktop/src/daemon/github.ts`, "between two looks for the pull requests of a repository's work items": they name no state.
- `apps/desktop/src/daemon/leftover-ends.ts` and `apps/desktop/src/main/update.ts`, "between two looks": other looks.
- The places that say "opened again" or "reopened" speak of a closed pull request found open, which the look still finds so, or of a release or a finding.

For what reads and stores a merged pull request:

```
git grep -n -E "readFound|mergedOfBranch|listedMerged|MERGED_FIELDS" -- apps/desktop/src docs
```

It prints no place that states the old fact.
