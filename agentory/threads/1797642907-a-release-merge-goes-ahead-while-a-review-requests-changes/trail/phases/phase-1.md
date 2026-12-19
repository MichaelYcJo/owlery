# Phase 1: 1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes

## What this phase found

`<root>` below is the repository's top, and `<scratch>` the crafter's scratch directory of this phase.

**The frame holds, with one departure.** The build read the *Grounding* facts it builds on, G1, G2, G3, G7 and G11, in the files they name at `4a9dcc752`, and found each as the frame states it. The frame's *Judgments of the run* holds no correction row.

**Departure: A9's *Verifiable how* cell does not hold, so the phase wrote a case for it.** The cell gives A9 to "the standing `daemon` case of a call ended at the daemon's close", the case of `apps/desktop/test/daemon-release-close.test.ts` that opens "ends the call of gh under way at the daemon's close". That case sets the stand-in's `hold` before the daemon starts, so the first call of the close is the one held and ended, and the read never reaches the reviews read. A mutant that keeps the reviews read uncut by the daemon's close (mutant 5 of the batch below) left that case green, and only the new case that opens "ends the reviews read under way at the daemon's close" turned red. The stand-in gained a file `hold-reviews`, which holds the reviews read alone, and the new case holds that read, closes the daemon, and reads the process ended, the stored close as the read before it left it, and no `pr merge`. Judged against `frame/design.md` A9 and contract rule 15.

**A3's claim was held to a run, and it holds.** A3 gives the release at a dismissal to the standing cases of the rule and of the reviews read. The close reads the reviews through `apps/desktop/src/daemon/merge-reviews.ts#readMergeReviews` whole, so a dismissal reaches the close only through that read. A mutant that counts a review GitHub reads as `DISMISSED` as a request for changes turned the case of `apps/desktop/test/merge-reviews.test.ts` that opens "releases the merge over a request GitHub reads as dismissed" red:

```
agentic mutate src/daemon/merge-reviews.ts --replace '{ APPROVED: "approved", CHANGES_REQUESTED: "changes-requested" }' '{ APPROVED: "approved", CHANGES_REQUESTED: "changes-requested", DISMISSED: "changes-requested" }' --tests "node scripts/test-in-electron.mjs test/merge-reviews.test.ts test/changes-requested.test.ts" --cwd <root>/apps/desktop --out <scratch>/mutants-a3
red: the cases failed against the mutation (exit 1) (2.4s)
```

**Choice from the `left to the build` row on the reads' type and unit: one type, two callers.** `MergeReads` of `apps/desktop/src/daemon/chain/pull-request.ts` gained `reviews`, and `WatchMergeReads` is gone, so the watch's decision (`mergeOwed`) and the close's (`apps/desktop/src/daemon/release-close.ts#closeMergeOwed`) take one type. A read added to that type later fails the typecheck at both callers until both make it, which is the failure the plan's row on keeping the two decisions apart names: "A condition added later to one decision does not reach the other". The reads stay made in two places, `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.mergeReads` and `apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.merge`, since a unit shared by both would need a module of its own, and `frame/design.md` *Scope* says this work adds no subject. The reader is the proofer, as the row names.

**The rename of `WatchMergeReads` to `MergeReads` is a rename.** Its census: `grep -rn "WatchMergeReads" apps docs --exclude-dir=node_modules` from `<root>` printed nothing at `351d30c3f`. `pnpm run typecheck` in `apps/desktop` exited 0, and the existing cases of `apps/desktop/test/pull-request-owed.test.ts` passed at the new name (the suite runs below). `apps/desktop/test/watch-merge.test.ts` reads the type's other user and is the broad run's.

**Choice from the `left to the build` row on the further places that state which merges read the reviews.** The method: `grep -rln` for `readMergeReviews`, `merge-reviews`, `changesRequested`, `request for changes` and `requests changes` over `apps/desktop/src`, `apps/desktop/test` and `apps/desktop/role-bundle`, each hit read for a sentence about the release's merge, and `grep -rn -i` for `release` beside `review` or `request for changes` over `docs/*.md` and the close's files. It is a sample, since it finds the words searched and not a sentence that says the same in other words. The places the phase changed, beyond those *Scope* item 3 names: the header comment of `apps/desktop/test/daemon-release-close.test.ts` and its stand-in's docstring, and the comment of `RELEASE_CLOSE_EVERY_MS` in `apps/desktop/src/daemon/daemon-release-close.ts`, whose count of calls now holds the reviews read on one page. The rows of `docs/roadmap.md` that name #1436 are dated history of earlier releases, and the phase left them. The reader is the proofer, as the row names.

**Decision: the words of who asked and what releases the merge stand once.** `apps/desktop/src/daemon/merge-reviews.ts#changesStandSays` gives them, and both `changesHeldSays`, the sentence of a work item's merge, and `closeSays.changesHeld` of `apps/desktop/src/daemon/release-close.ts` compose from it. The plan's chosen row on the close's own sentence names the failure "a change of the rule's words is made in two places", and this keeps the change of those words to one place, while each sentence keeps what goes over the request in its own words. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*: a fact has one source. The output of `changesHeldSays` is unchanged, and its standing cases of `apps/desktop/test/merge-reviews.test.ts` passed.

**Decision: the stand-in fails and holds the reviews read apart from the other calls.** It gained `fail-reviews`, which fails the next reviews read once, and `hold-reviews`. The stand-in's `fail` fails the first call of a read, which is the pull requests' list and not the reviews read, so A5's case needs a failure of that read alone.

**`user-flow.md` is not drawn in this phase.** The plan's Delivers cell names it, and `agents/crafter.md` *Job* names that write for a spawn or a resume after the rounds end, drawn from the code at HEAD then, in a commit that changes no other path. The drawing waits for that spawn.

The new cases were seen red against the code at `4a9dcc752`, the commit before the change, through `agentic red`, run from `<root>/apps/desktop`. The cases are the two of `apps/desktop/test/release-close.test.ts` that open "waits for a request for changes before the method" and "says whose requests for changes hold the release's merge", and the three of `apps/desktop/test/daemon-release-close.test.ts` that open "holds the merge where the reviews do not read", "asks for no merge over dana's request" and "ends the reviews read under way at the daemon's close":

```
agentic red --from 4a9dcc752 --tests "node scripts/test-in-electron.mjs test/release-close.test.ts test/daemon-release-close.test.ts -t '#1436'" --timeout 580 src/daemon/release-close.ts src/daemon/daemon-release-close.ts src/daemon/merge-reviews.ts src/daemon/chain/pull-request.ts src/daemon/daemon-pull-request.ts src/daemon/pull-request-watch.ts src/shared/changes-requested.ts
agentic red: red (exit 1 with the paths as 4a9dcc752 holds them, exit 0 at HEAD 351d30c3f; 0 of 7 paths did not stand at 4a9dcc752, and 0 files of HEAD's were taken out; 99.3s)
```

Each mutation run below ran with `OWLERY_BACKGROUND=1` set and from `<root>/apps/desktop`. The units of `apps/desktop/src/daemon/release-close.ts` the phase adds, `closeMergeOwed`'s hold on the reviews, its order before the method, its sentence of a read that failed, and `closeSays.changesHeld`, were broken one at a time, and each mutant turned a case of the two new logic cases red:

```
agentic mutate src/daemon/release-close.ts --replace '  if (reads.reviews.holds) return held(reads.reviews.changes.length > 0 ? closeSays.changesHeld(pullRequest.number, reads.reviews.changes) : reads.reviews.why);
' '' --replace 'reads.reviews.changes.length > 0 ?' 'reads.reviews.changes.length >= 0 ?' --replace 'if (reads.reviews.holds) return' 'if (reads.reviews.holds && reads.method.method !== null) return' --replace 'authors.length > 1 ? "them" : "it"' '"it"' --tests "node scripts/test-in-electron.mjs test/release-close.test.ts" --cwd <root>/apps/desktop --out <scratch>/mutants-release-close
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

The unit `apps/desktop/src/daemon/merge-reviews.ts#changesStandSays` was broken in what releases the merge and in who is named, under the cases of both sentences that compose from it:

```
agentic mutate src/daemon/merge-reviews.ts --replace 'authors.length > 1 ? "each of them approves' 'authors.length > 2 ? "each of them approves' --replace 'return `while the changes ${authorsSaid(authors)} requested stand' 'return `while the changes ${authorsSaid(authors.slice(0, 1))} requested stand' --tests "node scripts/test-in-electron.mjs test/release-close.test.ts test/merge-reviews.test.ts" --cwd <root>/apps/desktop --out <scratch>/mutants-merge-reviews
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.5s)
```

The seams the change touches were broken under `apps/desktop/test/daemon-release-close.test.ts`, the cases on the close's side, since the cases of the reviews read on the other side hold only the read. The run broke the call `apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.merge` makes of `readMergeReviews` (mutant 1, the call replaced by an answer that holds nothing), the reviews that call gives to `closeMergeOwed` (mutant 2), the order that makes the reviews read only in the merge's turn after a check that still runs (mutant 3, the read made before the first decision, which the extended filter of the case that opens "keeps the words of a call that failed" turned red on the reviews call), the merge the person kept (mutant 4, the read made before `followClose` leaves the merge to the person) and the end of the reviews read at the daemon's close (mutant 5). Mutant 4 had no verdict in this batch, because its run waited for another worktree's turn of the machine past the 300 s bound:

```
agentic mutate src/daemon/daemon-release-close.ts --replace 'readMergeReviews(ask, viewed.url, number)' 'Promise.resolve({ holds: false as const, why: null })' --replace 'reads: { reviews, method, runs, tip }' 'reads: { reviews: { holds: false as const, why: null }, method, runs, tip }' --replace '    const first = closeMergeOwed({ ...given, reads: null });' '    await readMergeReviews((g, c, a) => ghCall(cli, g, c, a), viewed.url, number);
    const first = closeMergeOwed({ ...given, reads: null });' --replace '      if (!owlery) return this.keep(' '      await readMergeReviews((g, c, a) => ghCall(cli, g, c, a), stored.url, stored.number);
      if (!owlery) return this.keep(' --replace 'const ask: GhRead = (group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd);' 'const ask: GhRead = (group, call, args, keepEnd) => ghCall({ ...cli, ended: undefined }, group, call, args, keepEnd);' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts" --cwd <root>/apps/desktop --out <scratch>/mutants-daemon-release-close
agentic mutate: 5 mutants, 4 red, 0 SURVIVED, 1 with no verdict (683.8s)
```

Mutant 4 ran again alone under the case that opens "waits for its settle and opens nothing", whose filter of the stand-in's calls now holds `api graphql`, and that case turned red on the reviews call:

```
agentic mutate src/daemon/daemon-release-close.ts --replace '      if (!owlery) return this.keep(' '      await readMergeReviews((g, c, a) => ghCall(cli, g, c, a), stored.url, stored.number);
      if (!owlery) return this.keep(' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts -t 'waits for its settle and opens nothing'" --timeout 580 --cwd <root>/apps/desktop --out <scratch>/mutants-daemon-release-close-2
red: the cases failed against the mutation (exit 1) (23.3s)
```

**The suite runs of the phase**, each from `<root>/apps/desktop` at `351d30c3f`'s code, each exit 0:

- `pnpm run typecheck`
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-close.test.ts test/pull-request-owed.test.ts test/merge-reviews.test.ts test/changes-requested.test.ts`, 62 cases passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts`, 16 cases passed, among them the case of A1 and A2 that the *Verified by* cell names for the issue's second *Done when* item.
- `OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts`, 16 cases passed.

The test files that `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths, beyond those above, are the broad run's, as `gaps.md` `## Not verified` names. `agentory/config.json` declares no `Fast checks` key, so the phase ran no fast check.
