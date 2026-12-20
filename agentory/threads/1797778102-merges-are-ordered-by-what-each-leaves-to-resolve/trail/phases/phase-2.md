# Phase 2: 1797778102-merges-are-ordered-by-what-each-leaves-to-resolve

## What this phase found

**The frame holds for phase 2, as its correction row corrects it.** The paths stand as the frame states them at `293642ff7`, and `apps/desktop/src/daemon/daemon-merge-leaves.ts` and `apps/desktop/test/daemon-merge-leaves.test.ts` did not exist before this phase. The subject gives the listing the two acts the correction row of `frame/plan.md` *Judgments of the run* names, `holds` and `merges`, with the names `trail/phases/phase-1.md` gives. Judged against `frame/design.md` *Scope* items 2 to 4, H2, H3 and that correction row.

**Row 19 of `frame/plan.md` *Alternatives considered*, how the subject reads a candidate's head and its inspection there.** The head is `branch-since-base.ts#branchHead` in the repository's folder, the read the watch's merge makes before it asks the bring-up. The inspection is the one the daemon's last reading of the branch holds where that reading stands at the head, and otherwise `daemon-reads.ts#ReadsSubject.inspectionOf` at the head. The reading is what the watch's rewrite of a body already trusts at its head (`pull-request-watch.ts#rewriteOf`), and it spares each read of a candidate the git runs of an inspection's read. A work item whose head reads null, or whose inspection reads null, is no candidate, as A9 says. Nobody else breaks on the choice, as row 19 says. Judged against `frame/design.md` A9.

**Row 21, the further places outside the policy documents that state what `held` carries for a merge held on the tip.** Two searches, a sample: `git grep -n "tip's sentence\|sentence the pull request carries\|carries the tip\|pull request carries" -- apps/desktop/src docs`, and `git grep -n "base's tip\|behindSays\|brings one work item" -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/architecture*.md'`. They printed the module comment and `onTip`'s comment of `apps/desktop/src/daemon/daemon-bring-up.ts`, which now say that the listing's sentence follows in each case that read the base's commit, and the comment of `apps/desktop/src/daemon/daemon-wiring-pull-request.ts`, which now names the listing. The lines of `apps/desktop/src/daemon/base-bring-up.ts` state what its judgment gives, which this work does not change, as *Grounding* fact 10 says. `daemon-pull-request.ts#PullRequestSubject.mergeRead` says the hold stored is the one the bring-up gives, and `daemon-parts.ts#Wiring`'s `bringUp` member names the bring-up's acts, and both still hold. The paragraph of `docs/architecture.md` on the bring-up still holds, and the rule this phase adds follows it.

**Row 22, the cases of the tree whose world holds a count above 0.** None of the tree's cases before this phase holds one. Of the test files that reach the bring-up's hold, the search `git grep -ln "onTip\|BringUpSubject\|lacks 1 commit of\|behindSays" -- apps/desktop/test` and `git grep -ln "lacks [0-9]* commits\? of" -- apps/desktop/test` printed `base-bring-up.test.ts`, `base-tip.test.ts` and `pull-request-owed.test.ts`, which are of the layer `logic` and start no bring-up, `daemon-release-close.test.ts`, whose hold is the close's and not the bring-up's, and `daemon-bring-up.test.ts`. The worlds of `daemon-bring-up.test.ts` hold one work item, or two whose branches write the same `feature.txt` and records of their own directories, so git merges the two heads and the count is 0. Its cases keep every expectation, and they passed (below). That file's subject now gives the bring-up a listing that says nothing, which the file's comment says.

**A departure in the tests' places: the world of the bring-up moved into `apps/desktop/test/bring-up-world.ts`.** H3 places the cases of *Scope* items 2 and 3 in `apps/desktop/test/daemon-merge-leaves.test.ts`, and A1's case of the layer `daemon` needs the world `daemon-bring-up.test.ts` built for its daemon cases: `broughtCleared`, `routingOf`, `baseMoved`, `turnGh`, `urlOf` and the constants `STORED_BASE`, `BASE`, `GATE_INPUT` and `TIP`. They moved with their bodies unchanged, and `daemon-bring-up.test.ts` imports them. `broughtCleared` gained one parameter, `files`, which commits files on a work item's branch before its chain runs, so A1's three branches conflict where the case needs. A test file imports no other test file, since its cases would run twice. The census of the old spellings: `git grep -n "function broughtCleared\|function turnGh\|function baseMoved\|function routingOf\|const TIP = \|const urlOf\|const STORED_BASE\|const GATE_INPUT" -- apps/desktop/test` printed each name only in `bring-up-world.ts`, and the same names in other files that define their own (`base-bring-up.test.ts`, `release-settle.test.ts` and `view-hand-git.test.ts` each a `TIP` of its own, and `daemon-release-close.test.ts`, `daemon-release-settle.test.ts` and `watch-merge.test.ts` each a `urlOf` of its own). The cases of `daemon-bring-up.test.ts` at the new place passed (below). Who reads this: the round. Judged against `frame/design.md` H3 and `docs/testing.md` *One world per file*.

**Decisions made while writing the code.**

- The bring-up asks the listing in each case that read the base's commit, as *Scope* item 3 states: the four cases A10 names, and also where the start of the chain is refused, where the clone's ref of the base holds no commit the head lacks, and where git gave the bring-up's own test no answer. A base of the clone and a fetch that failed read no commit, and ask nothing. Judged against `frame/design.md` *Scope* items 3 and 7.
- The bring-up asks the listing once, before it judges the base's turn or starts the chain, so each of its answers adds the one sentence. The start then waits for the listing's tests in the same turn of the base, which *Grounding* fact 8 measured at 0.01 s to 0.04 s a test. Judged against `frame/design.md` A12.
- The subject asks the listing for every base with fewer than two candidates too, and the listing asks git nothing there (`merge-leaves.ts#listingOf`, phase 1), so the subject holds no guard of its own for A7. A mutant that would have broken such a guard could make no case fail.
- The answers kept for a base are cut, before each listing, to those whose two commits are both heads of that listing's candidates or the base's commit, as row 6 states. An answer of `merges` that is no answer is not kept, and a `holds` that throws ends the listing and keeps nothing.
- H2 leaves the sentence's wording to the build. It reads, for A1's world: "The order of merges into release/x that leaves the fewest merges of the base by hand is Second work, Third work, First work, which leaves 1 merge by hand: First work at `x.txt`, `y.txt`. Merged in the order they were made, they would leave 2 merges by hand." Where a test gave no answer it reads "Owlery could not list the order of merges into release/x, as git gave a test no answer: " and git's line. A work item git named no path for is named by its title alone.

**The world of A1's case builds under a hook limit of its own.** The world runs three chains, and built slowed with `OWLERY_TEST_SLOW=1` it took 10.5 s, past Vitest's own limit of 10 s a hook, where it took 4.8 s at full speed. The world of two work items of `daemon-bring-up.test.ts` took 3.6 s and 8.0 s. The build waits for its daemon's ready message, and for each work item for its chain's start and its stop, each wait under the bound for a state of `apps/desktop/test/waits.ts`. So the group sets the hook's limit to the sum of those bounds, seven times `STATE_MS`, as `docs/testing.md` *Waits* states of a limit that encloses steps with bounds of their own, and the comment beside it names the measured times. These times were read from the `OWLERY_CASE_TIMES` records of a run of the two changed files at full speed and of one slowed, on the owner's Mac on 2026-12-21.

**A13's second daemon.** The case closes the first daemon once the first work item's chain has rested, sets that work item's check failing in the stand-in for `gh` so the second daemon merges no pull request, and starts a second daemon on the same store. The third pull request's hold then names the second work item as ahead of it, with the same order, and the trace of the git the second daemon ran holds the test of the second's and the third's heads, which the first daemon had answered. Judged against `frame/design.md` A13.

**A2's case.** The subject's case "says nothing and asks git no test for one candidate (A7), and says nothing for candidates of which no two conflict (A2)" holds A2 at the subject. A daemon end to end holds it too: the case of `daemon-bring-up.test.ts` "merges the base into the work item made first alone, holds the other with the sentence that names it" expects the second work item's `held` whole, with no sentence added, in a world of two cleared work items that do not conflict.

**Seen red by `agentic red`.** The cases of A1 and A10 hold the bring-up and its wiring, which stood before this phase, so they were shown red against those two files as `49f2c76d9` holds them, run in `apps/desktop`. A1's case failed at its wait for the sentence on the second and the third pull requests, which never came, and A10's case at its first `held`, "The start is refused." with no sentence after it.

```
agentic red --from 49f2c76d9 --timeout 0 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts" src/daemon/daemon-bring-up.ts src/daemon/daemon-wiring-pull-request.ts
agentic red: red (exit 1 with the paths as 49f2c76d9 holds them, exit 0 at HEAD 925b890b0; 0 of 2 paths did not stand at 49f2c76d9, and 0 files of HEAD's were taken out; 318.9s)
```

**Seen red by `agentic mutate`, the subject.** Each case of the subject is new and holds `apps/desktop/src/daemon/daemon-merge-leaves.ts`, which this phase adds. In each call below `<scratch>` is the crafter's scratch folder for this phase. Each mutant went red on the case named here, as its output file shows: 1 keeping every answer whatever its commits, 2 and 3 not reading or not keeping an answer of `holds`, and 4 not reading a kept answer of `merges`, on A8's case; 5 keeping an answer that is no answer, and 6 dropping git's line, on A6's case; 7 saying a sentence where nothing is left, on the case of A7 and A2; 8 saying the count of the order they were made in where it is not more, on A9's case; 9 dropping the title alone for a work item with no path, on the sentence's case; 10 to 18 dropping each condition of a candidate in turn (the repository's folder, not archived, the pull request open, its base, the merge owed, a head read, the reading's inspection at the head, the inspection read where the reading stands elsewhere, the inspection cleared), on A9's case.

```
agentic mutate src/daemon/daemon-merge-leaves.ts --timeout 3000 --out "<scratch>/mutants-subject" --replace <18 pairs, in the order above> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts --bail=1 --testNamePattern=listing.s"
agentic mutate: 18 mutants, 18 red, 0 SURVIVED, 0 with no verdict (234.9s)
```

The test `if (item.branch === null) return null;` was not mutated: without it `branchHead` reads `refs/heads/null`, which reads null for the same work item, so no case can tell the two apart, and the line stands for the type of `branchHead`'s argument.

**Seen red by `agentic mutate`, the bring-up.** Each place the bring-up adds the sentence was taken out in turn: where nothing is merged, where another work item holds the turn, where a start was already made at the head and the commit, where the start is refused, and where the chain starts. Each went red on A10's case.

```
agentic mutate src/daemon/daemon-bring-up.ts --timeout 3000 --out "<scratch>/mutants-bring-up-a10" --replace <5 pairs, in the order above> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts --bail=1 --testNamePattern=adds.it.after"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (51.6s)
```

Adding the listing's answer where it says none went red on the case of `daemon-bring-up.test.ts` "starts the chain of one work item of a base at a time", whose subject's listing says nothing.

```
agentic mutate src/daemon/daemon-bring-up.ts --timeout 3000 --out "<scratch>/mutants-bring-up-null" --replace "said === null ? held : " "false ? held : " --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts --bail=1 --testNamePattern=what.the.bring-up.reads"
red: the cases failed against the mutation (exit 1) (39.7s)
```

**The seam this phase touches, broken.** The root's call that gives the bring-up the subject's sentence, `daemon-wiring-pull-request.ts#wirePullRequest`, is the one place that wires the new subject in. Breaking it to a listing that says nothing went red on A1's case, at its wait for the sentence, at line 67 of `apps/desktop/test/daemon-merge-leaves.test.ts`.

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --timeout 3000 --out "<scratch>/mutants-wiring" --replace "listing: (folder, base, commit) => mergeLeaves.says(folder, base, commit)" "listing: () => Promise.resolve(null)" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts --bail=1 --testNamePattern=ends.the.hold"
red: the cases failed against the mutation (exit 1) (66.2s)
```

The parameter `files` that `bring-up-world.ts#broughtCleared` gained, broken to give no file, went red on A1's case at the same wait.

```
agentic mutate test/bring-up-world.ts --timeout 3000 --out "<scratch>/mutants-world-files" --replace "const given = files[index] ?? {};" "const given: Record<string, string> = {};" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts --bail=1 --testNamePattern=ends.the.hold"
red: the cases failed against the mutation (exit 1) (179.4s)
```

The mutation calls ran at `a85abe768`. The commit after it, `55c86a540`, changes only the hook limit of A1's group, which no mutant reads.

**The suite commands of the phase**, run in `apps/desktop` at `55c86a540`. The set is the test files the phase changed, `daemon-merge-leaves.test.ts` and `daemon-bring-up.test.ts`, with the tree-wide files `citations.test.ts` and `file-sizes.test.ts`, which read the citations and the sizes this phase writes. The other test files that `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths are the broad run's, since the phase is the plan's last (`gaps.md`).

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts test/daemon-bring-up.test.ts test/citations.test.ts test/file-sizes.test.ts
Tests  50 passed (50), in 4 files, exit 0
```

The files of the layer `daemon` that the phase adds or changes, run slowed once:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts test/daemon-bring-up.test.ts
Tests  26 passed (26), in 2 files, exit 0
```

A slowed run of the same two files at `a85abe768`, before the hook limit, failed the group of A1's case at its world's build, "Hook timed out in 10000ms.", which the paragraph on the hook limit above answers.

The documents' leg of the broad gate, which compares each policy document with its Korean edition:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

```
pnpm run typecheck
> tsc --noEmit, exit 0
```

`agentory/config.json` declares no `Fast checks` key, so no fast check was run.

`daemon-bring-up.test.ts` ran 63.0 s, past its layer's budget of 60.0 s, in a run of the two changed files before the first commit of this phase, 49.5 s at `a85abe768` and 42.8 s at `55c86a540`, beside other work items' runs. The budget blocks nothing, and the file's time stands in its daemon cases, whose steps this phase does not change.
