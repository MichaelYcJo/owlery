# Phase 2: 1797363384-merge-delegated-cleared-pull-request

## What this phase found

**The frame holds for this phase, with the gaps and the departure below.** No `chosen` row of `frame/plan.md` *Alternatives considered* and no handover H1 to H5 of `frame/design.md` *Data & interfaces* had to change. The plan's *Judgments of the run* holds no correction row, so the frame was read as its sections state.

**A departure from `frame/design.md` *Scope* item 6: `apps/desktop/src/daemon/daemon.ts` changes one line.** The item says the root takes no line of this work, on the ground of G12 that both subjects already hold the person's `gh` and the reads they call. H5 asks the press and the watch to share one order of merges per base, and the press reaches nothing of the watch's subject but through the root. What the build made: `PullRequestSubject` holds the turns (`mergeTurns`), and the one line of the root that builds `MergePullRequestSubject` passes them to it as `mergeTurns: this.pullRequest.mergeTurns`. The file stays at 994 lines. The other ways held the order nowhere a reader of the root sees it: a map of turns at the module's top, which every daemon of one process would share, or one keyed by the store both subjects hold. Judged against `docs/architecture.md` *Overall layout*, whose bound is the count of lines, which the change keeps. Who reads it: the proofer of each round, and the orchestrator, who writes the correction row of *Scope* item 6.

**A gap of the frame, filled: how `mergeOwed` takes the reads that only a merge owed on every other condition makes.** `frame/design.md` *Scope* item 6 makes H3 and H4 conditions of `mergeOwed`, a function of values alone, and G16 has the reads made only where the merge is owed on every other condition. What I took: `mergeOwed` takes `reads: MergeReads | null`. Given null, it answers `{ owed: "read" }` where every other condition holds, and the watch then takes its turn of the base, makes the three reads, and asks `mergeOwed` again with them. Given the reads, it holds the merge on the first of these that fails: no method stands, the head lacks the base's tip, a run of the head has not ended or did not pass. The method comes first because no later read can lift it, and the tip before the runs because once a release's first pull request merges, every other one lacks the tip whatever its runs read, and that sentence says what a person or #1081 has to do. Who reads it: the proofer, and #1107's builder, who calls `mergeOwed` the same way.

**A gap of the frame, filled: where the order of H5 is decided among the reads of one turn.** The watch reads every due pull request of a turn at once (G10), so the first read to reach its merge would go first. What I took: as a turn starts, each work item it reads that owes a merge (`pull-request-watch.ts#owesMerge`) takes a turn of its stored pull request's base, in the order `merge-turns.ts#mergeOrder` gives, the lowest id first, and ends it once its read has ended. A read waits for that turn only once its merge is owed on every other condition, so a read that owes nothing waits for nothing. Where GitHub names another base than the store does, the read ends the turn it took and takes one of GitHub's base behind the others. A press takes its turn when it is about to merge, behind every turn taken before it. Judged against `frame/design.md` H5. Who reads it: the proofer, and #1107's builder, whose merge into the default branch takes its turn the same way.

**G16 holds now: the folding of `readMergeMethod`'s `gh repo view` into `repositoryFacts`, which phase 1 left to this phase, is made.** `github.ts#repositoryFacts` reads the default branch and the methods in one `gh repo view` (`defaultBranchRef` with `merge-method.ts#METHOD_FIELDS`), and `RepositoryFacts` holds `methods` in place of `method`. So a read whose merge is owed on every other condition adds three calls of `gh api`, the rules, the runs and the comparison, which it makes at once. The press makes one call more than before, the rules. An answer of `gh repo view` whose default names none of the three methods is now read as no default where it was refused before, as `trail/phases/phase-1.md` states of `readMergeMethod`.

**Names changed from those `trail/phases/phase-1.md` gave, for #71 and #1107.** `merge-method.ts#readMergeMethod(read, base, repository)` takes `check-output.ts#GhRead` and the repository's methods, and calls only `gh api` for the rules; `GhAsk` is gone. `merge-method.ts` exports `repositoryMethods(value)` and `METHOD_FIELDS`. `chain/pull-request.ts` exports `RepositoryMethods` (`{ allowed, preferred }`), `MergeReads` (`{ method, runs, tip }`) and `MergeOwed`. `merge-turns.ts` exports `MergeTurns`, whose `take(repository, base)` gives a `MergeTurn` (`{ base, ready, end }`), and `mergeOrder(items, id)`. `pull-request-watch.ts#MergeTurn` reads `{ holds } | { reads }`; the method comes from the second call of `mergeOwed`.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- Whether the reads of H1, H3 and H4 share calls, and their order: H1's repository call is shared with `repositoryFacts`, as above, and the three calls of `gh api` go at once, inside the base's turn. Who reads it: no program, as the row states.
- Whether `apps/desktop/test/fixtures/sample-gh/gh` answers the new reads: it is unchanged. Its `repo view` answers only `repositoryTopics`, so no built-app case merges through it, and the built-app cases that press "Merge" run on `test/chain-run.ts#ghStandIn`, whose defaults this phase extended. Who reads it: the proofer.
- Each further place outside the policy root that states the method or the checks: beside the places of G15 and of phase 1's record, the docstring of `daemon-pull-request.ts#PullRequestSubject.mergeRead`, the header of `daemon-merge-pull-request.ts`, the header of `github.ts`, which now names the reads of `merge-method.ts`, `head-runs.ts` and `base-tip.ts` among the calls of `gh`, and the comment of `GH_CALLS` and the docstring of `ghStandIn` in `apps/desktop/test/chain-run.ts`. The search was `git grep -n -i "default method\|default merge method\|merge button offers\|every check GitHub lists\|check GitHub lists\|merge method\b\|and merge method"` and `git grep -n -i "repository's default method\|default method\|기본 방식\|기본 머지 방식\|viewerDefaultMergeMethod"` over `apps/desktop/src`, `apps/desktop/role-bundle`, `apps/desktop/test` and `docs`, a sample of these wordings. Who reads it: the proofer of each round.

**The operations of `frame/design.md` `## Rule changes` are written**, each `from` replaced by its `to` in `docs/iadd.md`, `docs/iadd.ko.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md`. Each `from` stood once in its file before the write. The files their check lines name all stand, `apps/desktop/test/merge-turns.test.ts` among them.

**The stand-ins.** `test/chain-run.ts#ghStandIn` keys three more calls, `rules`, `runs` and `compare`, and answers them where the case set nothing with no rule, no workflow run and `behind_by` 0; its `repo view` allows every method. So each case that merged before merges as it did, with the method it asserts (*Scope* item 8). `test/chain-delegated.ts#repoView` gives a `repo view` with the allowances, which the cases that set the person's default now use. The daemon cases of this phase stand in `apps/desktop/test/watch-merge.test.ts`, on a world of two work items whose chains cleared with the merge delegated into `release/x`, built once for the file, and on a stand-in for `gh` of that file that answers each pull request by its number and each read by the worktree it runs in. One case each was added to `test/gh-stand-in.test.ts` and `test/daemon-merge-pull-request.test.ts`.

**No `Fast checks` key stands in `agentory/config.json`**, so that run was not taken.

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` with the paths `git diff --name-only 7ee53db9f HEAD` printed listed 246 files. In `apps/desktop`, `node scripts/test-in-electron.mjs` ran its 192 files of the layers `logic`, `process`, `daemon` and `pty` (2,413 cases passed), and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` its 54 built-app files (47 passed and 7 skipped by their own gates). `OWLERY_TEST_SLOW=1` ran the changed files of the layers `process` and `daemon`: `test/pull-request.test.ts`, `test/gh-stand-in.test.ts`, `test/chain-pull-request.test.ts`, `test/daemon-merge-pull-request.test.ts` and `test/watch-merge.test.ts` (77 cases passed). `pnpm run typecheck` exited 0. `OWLERY_TEST_ALONE=1 pnpm --filter @owlery/desktop run screenshots`, owed since the phase changed `apps/desktop/src/shared/protocol.ts`, passed with its shots written to a scratch folder; the change there is a comment, so no view changed and no shot is committed.

**Seen red.** The daemon cases of `test/watch-merge.test.ts` that stood at the phase's first commit are red against the code before the phase, each at its own guard: the holds of A2, A5 and A7 never came, since the old code merged, and A9 failed on the second work item's `pr merge` asked while the first's read was held.

```
agentic red --from 7ee53db9f --timeout 600 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/watch-merge.test.ts" <the nine paths of apps/desktop/src the phase changed>
agentic red: red (exit 1 with the paths as 7ee53db9f holds them, exit 0 at HEAD 5a362c7e5; 1 of 9 paths did not stand at 7ee53db9f, and 1 files of HEAD's were taken out; 199.6s): a file HEAD holds under the paths did not stand at 7ee53db9f, so a case that loads one fails at its import whatever the change did; read the failing line above
agentic red --from 7ee53db9f --timeout 600 --tests 'pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/watch-merge.test.ts -t "made first first"' <the same paths>
agentic red: red (exit 1 with the paths as 7ee53db9f holds them, exit 0 at HEAD 8bc5e0253; 1 of 9 paths did not stand at 7ee53db9f, and 1 files of HEAD's were taken out; 50.5s): a file HEAD holds under the paths did not stand at 7ee53db9f, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The press's case `merges with the method the base's rules allow` of `test/daemon-merge-pull-request.test.ts`, the case of `repositoryFacts` in `test/pull-request.test.ts`, and the new and changed cases of `mergeOwed` and `mergeTurn` in `test/pull-request-owed.test.ts` and `test/pull-request-watch.test.ts` are seen red against the same commit. Of those last, `asks no merge again at the head and the checks it was asked at` stays green there: it holds the memory of a merge asked, which stood before the phase, with the new answer `read` as its input.

```
agentic red --from 7ee53db9f --timeout 600 --tests 'pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts -t "rules allow"' <the same paths>
agentic red: red (exit 1 with the paths as 7ee53db9f holds them, exit 0 at HEAD 8bc5e0253; 1 of 9 paths did not stand at 7ee53db9f, and 1 files of HEAD's were taken out; 68.6s): a file HEAD holds under the paths did not stand at 7ee53db9f, so a case that loads one fails at its import whatever the change did; read the failing line above
agentic red --from 7ee53db9f --timeout 600 --tests 'pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request.test.ts -t "merge methods it allows"' <the same paths>
agentic red: red (exit 1 with the paths as 7ee53db9f holds them, exit 0 at HEAD 8bc5e0253; 1 of 9 paths did not stand at 7ee53db9f, and 1 files of HEAD's were taken out; 136.7s): a file HEAD holds under the paths did not stand at 7ee53db9f, so a case that loads one fails at its import whatever the change did; read the failing line above
agentic red --from 7ee53db9f --tests 'pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request-owed.test.ts test/pull-request-watch.test.ts -t "waits on the reads|read.s sentence|reads for a merge owed|reads nothing for it|count of the checks changed"' <the same paths>
agentic red: red (exit 1 with the paths as 7ee53db9f holds them, exit 0 at HEAD 8bc5e0253; 1 of 9 paths did not stand at 7ee53db9f, and 1 files of HEAD's were taken out; 2.9s): a file HEAD holds under the paths did not stand at 7ee53db9f, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The case `answers the reads a merge takes` of `test/gh-stand-in.test.ts` is seen red against the stand-in as that commit holds it, which keyed none of the three reads:

```
agentic red --from 7ee53db9f --tests 'pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/gh-stand-in.test.ts -t "reads a merge takes"' apps/desktop/test/chain-run.ts
agentic red: red (exit 1 with the paths as 7ee53db9f holds them, exit 0 at HEAD 705b25a5b; 0 of 1 paths did not stand at 7ee53db9f, and 0 files of HEAD's were taken out; 250.2s)
```

**Mutation.** For `merge-turns.ts#MergeTurns.take` and `mergeOrder`, five breaks: a turn ready at once, a turn that does not wait for the one before it, one key for every repository, the removal of the check that the turn deleted is the newest, and the order reversed. The fourth survived the first run, and the case `keeps a turn taken while an earlier one held the base behind every turn not yet ended` was written, which fails on it:

```
agentic mutate apps/desktop/src/daemon/merge-turns.ts --replace 'const ready = this.newest.get(key) ?? Promise.resolve();' 'const ready = Promise.resolve();' --replace 'const settles = ready.then(() => ended);' 'const settles = ended;' --replace 'const key = JSON.stringify([repository, base]);' 'const key = base;' --replace 'if (this.newest.get(key) === settles) this.newest.delete(key);' 'this.newest.delete(key);' --replace 'id(one) - id(other)' 'id(other) - id(one)' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/merge-turns.test.ts --bail=1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

For `chain/pull-request.ts#mergeOwed`'s new arms, five breaks, all red: no answer `read`, no hold for the method, the tip or the runs, and a method not the read's.

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace 'if (reads === null) return { owed: "read" };' '' --replace 'if (reads.method.method === null) return held(reads.method.why);' '' --replace 'if (!reads.tip.holds) return held(reads.tip.why);' '' --replace 'if (!reads.runs.ended) return held(reads.runs.why);' '' --replace 'return { owed: true, method: reads.method.method };' 'return { owed: true, method: "merge" };' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request-owed.test.ts --bail=1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (5.3s)
```

For `pull-request-watch.ts#mergeTurn`, three breaks; the one that survived, `!owed.owed` for `owed.owed === false`, is equivalent, since `owed` is `false` there alone.

```
agentic mutate apps/desktop/src/daemon/pull-request-watch.ts --replace 'if (owed.owed === false) return { holds: owed.why };' 'if (!owed.owed) return { holds: owed.why };' --replace 'return { reads: asks };' 'return { reads: "" };' --replace 'if (earlier?.asked === asks) return { holds: earlier.held };' '' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request-watch.test.ts --bail=1"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (3.4s)
```

For `merge-method.ts#readMergeMethod` and `repositoryMethods`, eight breaks, all red: the rules' path, the repository's methods given to `mergeMethodOf`, the call's failure in the sentence, each allowance's check, the check of a record, and the default.

```
agentic mutate apps/desktop/src/daemon/merge-method.ts --replace 'rules = rulesAllow(parsed(await read("api", `repos/{owner}/{repo}/rules/branches/${branchPath(base)}`, [])));' 'rules = rulesAllow(parsed(await read("api", `repos/{owner}/{repo}/rules/branches/${base}x`, [])));' --replace 'return mergeMethodOf(base, repository, rules);' 'return mergeMethodOf(base, { allowed: ["squash", "merge", "rebase"], preferred: repository.preferred }, rules);' --replace 'return unreadable(base, said(error));' 'return unreadable(base, "");' --replace 'typeof squashMergeAllowed !== "boolean" || ' '' --replace 'typeof mergeCommitAllowed !== "boolean" || ' '' --replace ' || typeof rebaseMergeAllowed !== "boolean"' '' --replace 'if (!isRecord(value)) return null;' '' --replace 'preferred: preferred ?? null' 'preferred: "merge"' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/merge-method.test.ts --bail=1"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

For `github.ts#repositoryFacts`, two breaks, both red: the fields it asks of `gh repo view`, and the refusal of an answer whose methods do not read.

```
agentic mutate apps/desktop/src/daemon/github.ts --replace '["--json", `defaultBranchRef,${METHOD_FIELDS}`]' '["--json", "defaultBranchRef"]' --replace '|| methods === null) throw' ') throw' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request.test.ts --bail=1 -t \"merge methods it allows\""
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (8.7s)
```

**The seams the diff touches**, broken by the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* under the cases of `test/watch-merge.test.ts`. In `daemon-pull-request.ts`: the turns taken as the watch's turn starts (`PullRequestSubject.scheduleWatch`) and their order by id, the wait for a turn and its end in `mergeRead`, the end of a turn of another base, the reads of `mergeReads`, and a turn taken again where one was given. Two survived the first run. The end of the turn `mergeRead` holds survived because the watch's turn ends the turn it gave once the read ends, so the case `ends the turn it took of the base GitHub names where the store named another` was written, which fails on it at the press's answer that never comes:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --timeout 600 --replace 'if (base !== undefined && owesMerge(item, this.watchReads)) turns.set(item.id, this.mergeTurns.take(repository.folder, base));' '' --replace 'mergeOrder(due, ({ item }) => item.id)' 'mergeOrder(due, ({ item }) => -item.id)' --replace '      await mine.ready;' '' --replace '      mine.end();' '' --replace '    if (mine !== turn) turn?.end();' '' --replace '<the three reads of mergeReads>' '<a method, runs and a tip that pass>' --replace 'const mine = turn?.base === viewed.base ? turn : this.mergeTurns.take(repository.folder, viewed.base);' 'const mine = this.mergeTurns.take(repository.folder, viewed.base);' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/watch-merge.test.ts --bail=1"
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (580.7s)
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --timeout 600 --replace '      mine.end();' '' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/watch-merge.test.ts --bail=1 -t \"a later press into that base\""
red: the cases failed against the mutation (exit 1) (48.1s)
```

The other survivor, `if (mine !== turn) turn?.end();` taken out, stays unheld by a case: it ends the turn of the base the store named once the read takes one of GitHub's base, and without it that turn ends only at the read's end. A case would need two pull requests each of whose stored base is the other's GitHub base, which no world of the suite makes. The line keeps two such reads from waiting on each other. Who reads it: the proofer.

In `daemon-merge-pull-request.ts`, the press: the wait for its turn, its end, the refusal where no method stands, and the base the rules are read for. The wait survived the first run, since no case pressed while the watch held the base, and the case `asks a person's press of Merge into a base after the watch's merge into it under way has ended` was written, which fails on it. A fifth break, the line that passed a refusal of `runnable` through the `catch` of the merge, survived too; the build then took `runnable` out of that `try`, so the refusal is thrown with no line to pass it, and the line is gone.

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --timeout 600 --replace '      await turn.ready;' '' --replace '      turn.end();' '' --replace '    if (method === null) throw new Refused(why);' '' --replace 'ghCall(cli, group, call, args, keepEnd), base, methods);' 'ghCall(cli, group, call, args, keepEnd), "main", methods);' --replace '      if (error instanceof Refused) throw error;' '' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/watch-merge.test.ts --bail=1"
agentic mutate: 5 mutants, 3 red, 2 SURVIVED, 0 with no verdict (292.0s)
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --timeout 600 --replace '      await turn.ready;' '' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/watch-merge.test.ts --bail=1 -t \"after the watch's merge into it\""
red: the cases failed against the mutation (exit 1) (25.6s)
```

**`apps/desktop/src/daemon/github.ts` grew** from 865 to 866 lines, past the guide of 800: its header names the reads a merge takes among the calls of `gh`, and the map of methods it held moved to `merge-method.ts`. `daemon-pull-request.ts` grew from 707 to 751 lines, by the merge's turn and its reads, which are the watch's own merge. The proofer judges both by `node scripts/file-sizes-notice.mjs --grew`.

**Not run.** A merge on GitHub, which `frame/questions.md` Q2 leaves to a person (`gaps.md` *Not verified*).
