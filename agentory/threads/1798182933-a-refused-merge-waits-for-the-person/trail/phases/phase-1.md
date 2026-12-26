# Phase 1: 1798182933-a-refused-merge-waits-for-the-person

## What this phase found

**Gaps of the frame, and what the build took.**

- The settle of a release merges its own pull request through `delegatedMerge` too, and no scenario names it. It takes the same judgment and sentences as the release's merge, since `frame/design.md` calls a delegated merge one the person gave Owlery and *Scope* item 1 has `release-merge.ts` take the judgment. The settle's sentence of a pull request still open after a merge that ended with 0 is now M7's, so `settleSays.unmerged` and its assertion are gone, which R1 and R3 do not list. Where the read after the settle's merge fails, that sentence is kept only until the next read of the close: a read that fails again then says the close could not be read, with `gh`'s words. No merge is asked before the settle's pull request was read.
- M8 gives a release M2, whose words are "no further call at that head and those checks", and also "the close reads the pull request before each later call, as today". The build took the second. A release whose merge GitHub refused is asked again at a later read of the close, each time after its pull request was read open. The standing case of `test/daemon-release-close.test.ts` that R1 keeps pins it, and a release's row holds no "Merge" for a person to press. For the same reason the release's sentence does not say when Owlery asks again. After M7 the release asks no second merge at that head and those checks (`merge-end.ts#MergeCalls`, in memory).
- While Owlery does not know what became of a work item's merge, it reads the pull request again after the shorter wait (`prPollMs`) in place of the longer one, since M5 has other merges wait on that read.
- A release's pull request that GitHub reads closed after the merge has a sentence of its own in `release-merge.ts`. For a work item the pull request is stored closed, as that read gave it.

**Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- Which lines leave `daemon-pull-request.ts`: its private read of GitHub for a merge, now `apps/desktop/src/daemon/merge-reads.ts#readForMerge`.
- Further places that stated a fact of R1, which its searches did not print, rewritten: the comment of the merge's method in `daemon-pull-request.ts`, the comments of `followClose` and `read` in `daemon-release-close.ts`, of `mergeSettle` in `daemon-release-settle.ts`, and two cases whose stand-in kept reading a merged pull request open, in `test/chain-pull-request.test.ts` and `test/test-runner-merge.test.ts`: each now has the stand-in read it merged.

**For phase 2.** `mergeBecame` answers `unread` inside the base's turn in both callers. The watch keeps it in `MergeAsk.unread`, and a release in `MergeCalls`.

**For phase 3.** `personHold` is typed `"call"` alone in `protocol-github.ts`, `github.ts` drops any other stored value, and `merge-end.ts#OpenAfter` and `pull-request-watch.ts#MergeTurn` carry it.

**The run on the real path, for M3.** The branch's own `readMergeMethod` over the person's `gh`, against this repository, writing nothing on GitHub, printed for `release/next`:

```
{"method":"squash","why":null,"required":[{"context":"inspection","app":null}]}
```

and for `main`, whose rules require no check, `{"method":"merge","why":null}`. The branch's own judgment over the pull request #2014 as GitHub lists its checks named none missing, and over the same read with its list of checks emptied by the script it said "The rules on release/next require `inspection`, of which GitHub lists no passed run at the head."

**The cases, `seen red`.** Each unit was changed with `agentic mutate` from `apps/desktop`, after the commit, and the cases noticed.

The judgment and its sentences, `seen red` for M1 to M3 and M7: the head's check, the truncated list, a neutral and a skipped run, the app's checks, a call that ended with 0, `personHold`, merged whatever the call said, and the full stop.

```
agentic mutate src/daemon/merge-end.ts --timeout 0 --replace 'after.head !== head || ' '' --replace 'return after.listCount > after.list.length ? null : `' 'return `' --replace ' || state === "neutral"' '' --replace ' || state === "skipped"' '' --replace 'ofApp.length === 0 ? null : `' '`' --replace 'if (call.failed === null) return' 'if (call.head === "") return' --replace ', personHold: "call" };' ' };' --replace 'after.state === "merged" ? {' 'call.failed === null ? {' --replace '.replace(/\.+$/u, "")' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/merge-end.test.ts"
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (14.8s)
```

The required checks read from the rules, `seen red`. A third mutant of that batch survived, and the case was made to notice it:

```
agentic mutate src/daemon/merge-method.ts --timeout 0 --replace 'found.method === null || required.length === 0' 'required.length === 0' --tests "node scripts/test-in-electron.mjs --bail 1 test/merge-method.test.ts"
red: the cases failed against the mutation (exit 1) (3.7s)
```

The field as the store reads it, `seen red`:

```
agentic mutate src/daemon/github.ts --timeout 0 --replace '...(personHold === "call" ? { personHold } : {})' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/repositories.test.ts"
red: the cases failed against the mutation (exit 1) (3.7s)
```

`mergeTurn` passing the field on, `seen red`:

```
agentic mutate src/daemon/pull-request-watch.ts --timeout 0 --replace ', ...(earlier.personHold === undefined ? {} : { personHold: earlier.personHold })' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/pull-request-watch.test.ts"
red: the cases failed against the mutation (exit 1) (2.5s)
```

The release's merge, `seen red`: no second merge after M7, a refused merge not taken as one GitHub took, the answer that ends the unread sentence, and the required checks. The fifth mutant, the daemon's close before the read after, survived, and a case was added for it:

```
agentic mutate src/daemon/release-merge.ts --timeout 0 --replace $'    if (closed()) return { asked: false, says: null };\n    const became' '    const became' --tests "node scripts/test-in-electron.mjs --bail 1 test/release-merge.test.ts"
red: the cases failed against the mutation (exit 1) (6.1s)
```

The sentence a release keeps while its pull request is not read, `seen red`:

```
agentic mutate src/daemon/daemon-release-close.ts --timeout 0 --replace 'says: unread ?? closeSays' 'says: closeSays' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-release-close.test.ts"
red: the cases failed against the mutation (exit 1) (50.0s)
```

The watch's merge against a started daemon, `seen red` for the merged read stored, the unread call kept, the shorter wait, `personHold` dropped at the next read, and the required checks:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace 'if (became.is === "merged" || became.is === "closed") {' 'if (became.is === "closed") {' --replace ', ...(became.is === "unread" ? { unread: call } : {})' '' --replace 'return soon || this.mergeAsks.get(workItemId)?.unread !== undefined ?' 'return soon ?' --replace 'personHold: _________, ' '' --replace $'      if (this.closed) return read;\n      const call' '      const call' --replace 'required: reads.method.why === null ? (reads.method.required ?? []) : []' 'required: []' --tests "node scripts/test-in-electron.mjs --bail 1 test/watch-merge-end.test.ts"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (320.6s)
```

One mutant of the daemon's batch survived: without the check that the daemon has closed, between the merge and the read after it, the case of M15 still passes, because the store takes no read once the daemon closed. The check stays, since it spares a call of `gh` that the closing daemon would start and end.

**The runs.** The files are those of the layers `logic`, `process` and `daemon` that name a module the change touches. `tests-reading.mjs` prints nearly every file of those layers for this change, because the lists' protocol is read everywhere, so the rest is the broad run's.

The first run of the set failed in three cases, each of which the build corrected: two had a stand-in that went on reading a merged pull request open, and one a rule that allowed no merge commit.

```
node scripts/test-in-electron.mjs test/base-adds-nothing.test.ts test/base-bring-up.test.ts test/base-tip.test.ts test/base-turn-reads.test.ts test/chain-pull-request.test.ts test/check-failures.test.ts test/check-output.test.ts test/comment-events.test.ts test/comment-texts.test.ts test/daemon-bring-up.test.ts test/daemon-merge-leaves.test.ts test/daemon-merge-pass-left.test.ts test/daemon-merge-pass-limit.test.ts test/daemon-merge-pass.test.ts test/daemon-merge-pull-request.test.ts test/daemon-open-pull-request.test.ts test/daemon-prerequisites.test.ts test/daemon-pull-request-chain-run.test.ts test/daemon-pull-request-comments.test.ts test/daemon-pull-request.test.ts test/daemon-release-close.test.ts test/daemon-release-hold.test.ts test/daemon-release-left-out.test.ts test/daemon-release-number.test.ts test/daemon-release-settle-judgment.test.ts test/daemon-release-settle.test.ts test/daemon-stage-turn.test.ts test/gh-stand-in.test.ts test/inspection-apart.test.ts test/merge-ask.test.ts test/merge-end.test.ts test/merge-method.test.ts test/merge-pull-request.test.ts test/merge-reviews.test.ts test/merge-turns.test.ts test/pull-request-comments.test.ts test/pull-request-find.test.ts test/pull-request-owed.test.ts test/pull-request-watch.test.ts test/pull-request.test.ts test/release-close-github.test.ts test/release-close.test.ts test/release-hold.test.ts test/release-members.test.ts test/release-merge.test.ts test/release-number.test.ts test/release-settle-github.test.ts test/release-settle-judgment-git.test.ts test/release-settle-judgment.test.ts test/release-settle-worktree.test.ts test/release-settle.test.ts test/shot-links-stage.test.ts test/submodule-pointers.test.ts test/test-runner-merge.test.ts test/test-runner-press.test.ts test/view-merge-pull-request.test.ts test/watch-merge-end.test.ts test/watch-merge.test.ts test/citations.test.ts test/layers.test.ts test/repositories.test.ts test/repositories-file.test.ts test/chain-merged-by-hand.test.ts test/chain-merged-meanwhile.test.ts test/look-merged-by-hand.test.ts
      Tests  3 failed | 1139 passed (1142)
```

The corrected files, with the files of the change that the correction reads:

```
node scripts/test-in-electron.mjs test/release-merge.test.ts test/chain-pull-request.test.ts test/test-runner-merge.test.ts test/merge-method.test.ts test/watch-merge-end.test.ts test/repositories.test.ts
      Tests  107 passed (107)
```
