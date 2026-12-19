# Phase 1: 1797704552-the-daemon-merges-the-base-into-open-work-items

## What this phase found

**The frame holds.** It was read against the tree at `a3d3de470`, whose code is the code of `3ae66377c`, the commit the frame names. These hold as stated: the coordinates of `frame/plan.md` *Technical context*, G2's search, G4's merge and take-back in `apps/desktop/src/daemon/take-base.ts`, G5's answers of `git merge-tree --write-tree` on git 2.54.0, G6's order in `apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead`, G11's local base and G13's world. `frame/plan.md` *Judgments of the run* holds no correction row. Its one row places #918 before this work. This phase does not build on #918's branch. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**What the next phase needs: the bring-up gives the merge it owes.** `apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip` gives `base-bring-up.ts#BringUp`, which is `{ merges, held }`. The watch stores `held`. Phase 2 reads `merges`, which is true only where the clone's ref of the base holds a commit the head lacks and git can merge it. In that case `held` is the tip's sentence, as H2's eighth case gives it. The subject is built in `apps/desktop/src/daemon/daemon-wiring-pull-request.ts` and stands as `parts.bringUp`. It is given the daemon's keeper of fetches and nothing else. The watch calls it inside the turn of the base its merge read took, so phase 3's turn of a base can stand beside that call. `apps/desktop/test/daemon-bring-up.test.ts` holds a world whose base is `origin/release/x` on a bare remote, `broughtWork`, with a cleared chain and the merge delegated. Its helper `baseMoved` moves the remote's base from a clone of its own, so only the daemon's fetch brings the commit in. Reader: phase 2's builder.

**A gap of the frame, filled: which hold on the tip asks the bring-up.** H2 reads "a hold on the base's tip". `apps/desktop/src/daemon/base-tip.ts` gives a hold on the tip in two shapes: the head lacks a count of commits, or the comparison was not read. `chain/pull-request.ts#mergeOwed` marks `tip: true` on the first shape alone. A comparison that was not read says nothing of what the head lacks. So such a hold keeps its sentence, and the daemon fetches and tests nothing for it. Judged against `frame/design.md` H2 and *Scope* item 4. Reader: the round, and phase 2's builder.

**A gap of the frame, filled: the test is not asked where H2's fourth or fifth case already holds.** H2 lists the conflict (2) and the missing answer (3) before the local base and the failed fetch (4). The bring-up tests a merge only where the base is a remote's branch, its fetch went through, and the head lacks the commit the clone's ref then holds. A failed fetch leaves the ref as it was, so a test there would test an old commit of the base. A6 says a failed fetch carries the tip's sentence and H2's fourth sentence. With the test unasked, H2's order and A6 give one answer. `base-bring-up.ts#bringUpOf` still takes H2's order where every value is given, which `apps/desktop/test/base-bring-up.test.ts` holds. Judged against `frame/design.md` H2 and A6. Reader: the round.

**Further gaps of the frame, filled.** Each was judged against `frame/design.md` H2. Reader: the round.

- A work item whose stored base the clone holds under no ref is H2's fourth case, with the reason `the clone has no branch <base>`. The keeper of fetches would refuse it with a sentence that names the repository's folder, and H2 says no sentence names a path of the machine.
- A read of git that fails before the test is H2's third case, with git's words. Such a read asks the commit the ref holds or whether the head holds it.
- A work item that stores no base owes no merge and carries the tip's sentence alone. The watch holds such a merge before the tip, since it reads no base the person chose, so this guard holds only a direct call.
- H2 says no sentence names a path of the machine, and that the fetch's sentence carries git's reason. Git's reason for a remote that is a folder of the machine names that folder. Owlery's own words name none, and the bring-up passes git's first line as it stands. This was not changed, since H2 asks for git's reason.

**The sentences of H2's cases 2 to 4**, in `apps/desktop/src/daemon/base-bring-up.ts`, name the base as GitHub names it, as the tip's sentence does. Each ends with one full stop, whatever git's line ended with. Reader: the person, under the pull request in the work item's view.

- Case 2, `conflictSays`: "Git cannot merge <base> into the branch alone, as it stops in conflict at \`<path>\`, …, so Owlery merged nothing and the merge of the base is yours."
- Case 3, `untestedSays`: "Owlery could not test whether git can merge <base> into the branch, so it merged nothing: <git's line>."
- Case 4, after the tip's sentence, `localBaseSays`: "The work item's base <base> is a branch of this clone, which Owlery does not move, so Owlery merges nothing into the branch."
- Case 4, after the tip's sentence, `fetchFailedSays`: "Owlery merges nothing into the branch, since its fetch of <base> failed: <git's reason>."

**A choice from the `left to the build` row 19 of `frame/plan.md` *Alternatives considered*, the call of `git merge-tree`.** `apps/desktop/src/daemon/merge-tree.ts#testMerge` runs `git merge-tree --write-tree --name-only -z --no-messages <head> <commit>` in the work item's worktree, with the daemon's environment, as `take-base.ts#mergeBase` runs its merge. With `-z` the output is fields ended by NUL. H1's "first line" is therefore read as the first field, and each later field is a path in conflict, kept once in git's order. `--no-messages` leaves git's informational messages out of the fields. The call is bounded by `worktree-stands.ts#COMMIT_LIMIT_MS`, and a run past the bound is no answer. The answer from what git gave is the pure function `merge-tree.ts#mergeTestOf`. No reader is named by the row.

**A choice from the `left to the build` row 21, whether the test is asked again at each read.** It is asked again at each read of the watch that finds the hold on the tip, with no memory of an earlier answer. The fetch is asked at each such read too, with `reuse: false`, as `take-base.ts#fetchForHold` asks it for the hold of a build. So the hold follows a base that moved since the last read. No reader is named by the row.

**A choice from the `left to the build` row 22, which case of H2 each world of `apps/desktop/test/watch-merge.test.ts` meets.** Every case of that file whose pull request lacks the base's tip meets H2's fourth case for a local base. The world's base `release/x` is a branch of the clone (`git branch release/x main`), and each work item stores `release/x` as its base. That holds in the two cases where a pull request's stored base, or the base GitHub names for it, is `release/old`. So the file's helper `lacks` gives the tip's sentence followed by `localBaseSays("release/x")`. Every case that waits on `lacks` waits on that pair. Reader: the proofer.

**A choice from the `left to the build` row 23, the further places that state that a merge held on the tip waits with no act of Owlery's.** The search is `grep -rn "base's tip\|once the head holds" src test --include=*.ts` in `apps/desktop` at `8bdd17e3e`, which printed 54 lines. It is a sample, as contract rule 12 names one, since a sentence in other words escapes it. It printed the places G12 names, and these places of the units this phase changes: the docstrings of `chain/pull-request.ts#MergeOwed` and `#mergeOwed`, and of `daemon-pull-request.ts#mergeRead`. Each of those three now says that a hold on the tip is marked and asks the bring-up. The sentence of `base-tip.ts`, "so Owlery merges once the head holds them", still holds, since the merge waits until the head holds the tip. `merge-turns.ts` and `daemon-release-close.ts` read the tip and do not say the daemon does nothing. Reader: the proofer.

**A4's last sentence carries no case of its own in this phase.** A4 says the hold is gone at the next read once the person has merged the base by hand and pushed. Each read drops the stored hold and writes the hold it reads again (`daemon-pull-request.ts#readPullRequest`). The case of `watch-merge.test.ts` that opens "holds the merge while the head lacks commits of the base" shows a hold on the tip gone at the first read after the head holds the tip. Reader: the round.

**Each new or changed case was seen red.** The cases of `apps/desktop/test/pull-request-owed.test.ts` and `apps/desktop/test/watch-merge.test.ts` whose expectations changed were run against the code before the change with `agentic red`. `<scratch>` is the phase's scratch folder, whose `in-desktop.sh` runs `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `<root>/apps/desktop` with the arguments given.

The case of `pull-request-owed.test.ts` that opens "holds the merge with the read's sentence where no method stands", seen red:

```
agentic red --from a3d3de470 --tests "<scratch>/in-desktop.sh test/pull-request-owed.test.ts -t 'marked as the tip'" apps/desktop/src/daemon/chain/pull-request.ts
agentic red: red (exit 1 with the paths as a3d3de470 holds them, exit 0 at HEAD dbcf7999d; 0 of 1 paths did not stand at a3d3de470, and 0 files of HEAD's were taken out; 38.0s)
```

The case of `watch-merge.test.ts` that opens "holds the merge while the head lacks commits of the base", seen red:

```
agentic red --from a3d3de470 --tests "<scratch>/in-desktop.sh test/watch-merge.test.ts -t 'holds the merge while the head lacks commits of the base'" apps/desktop/src/daemon/chain/pull-request.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/daemon-wiring-pull-request.ts apps/desktop/src/daemon/daemon-parts.ts
agentic red: red (exit 1 with the paths as a3d3de470 holds them, exit 0 at HEAD dbcf7999d; 0 of 4 paths did not stand at a3d3de470, and 0 files of HEAD's were taken out; 48.2s)
```

**Each unit the phase adds was broken with `agentic mutate`.** In `merge-tree.ts#mergeTestOf` and `#testMerge`, the run broke the exit 0, the tree's id, the paths kept once, the order of the reasons, `--no-messages`, the sentence of a run past the bound, the bound itself and the exit code's sentence. Each mutant failed `apps/desktop/test/merge-tree.test.ts`:

```
agentic mutate apps/desktop/src/daemon/merge-tree.ts --replace … (8 pairs) --tests "<scratch>/in-desktop.sh test/merge-tree.test.ts --bail=1" --out <scratch>/mutants-merge-tree
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (20.3s)
```

In `base-bring-up.ts#bringUpOf` and its sentences, the run broke each case of H2's order, the head's lack, the full stop of cases 3 and 4, the paths' clause and the tip's sentence before case 4. The mutant `merges: test?.merges === true` survived, since no case gave a test that merges where the head lacks nothing:

```
agentic mutate apps/desktop/src/daemon/base-bring-up.ts --replace … (9 pairs) --tests "<scratch>/in-desktop.sh test/base-bring-up.test.ts --bail=1" --out <scratch>/mutants-base-bring-up
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (13.0s)
```

So the case of `base-bring-up.test.ts` that opens "gives the tip's sentence alone where the clone's ref of the base holds no commit the head lacks" gained that input, in `95bb06ff5`. The same mutant is seen red after it. The call printed its verdict as its first line, which is quoted here, since its last line names a file of the machine:

```
agentic mutate apps/desktop/src/daemon/base-bring-up.ts --replace 'merges: reads.lacks && test?.merges === true' 'merges: test?.merges === true' --tests "<scratch>/in-desktop.sh test/base-bring-up.test.ts --bail=1" --out <scratch>/mutants-base-bring-up-2
red: the cases failed against the mutation (exit 1) (2.3s)
```

In `chain/pull-request.ts#mergeOwed`, the run broke the mark's guard on a comparison that was not read, and the mark itself, against `apps/desktop/test/pull-request-owed.test.ts`:

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace 'reads.tip.behind === null ? held(reads.tip.why)' 'false ? held(reads.tip.why)' --replace '{ owed: false, why: reads.tip.why, tip: true }' 'held(reads.tip.why)' --tests "<scratch>/in-desktop.sh test/pull-request-owed.test.ts --bail=1" --out <scratch>/mutants-owed
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.7s)
```

In `daemon-bring-up.ts#BringUpSubject.onTip`, the run broke the test's call, the local base's read, the fetch, the head's lack and the guard on a work item that stores no base. The last mutant survived:

```
agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts --replace … (5 pairs) --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts test/watch-merge.test.ts -t 'conflict|lacks commits of the base|reads of the clone' --bail=1" --timeout 600 --out <scratch>/mutants-daemon-bring-up-2
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (127.2s)
```

So the case of `daemon-bring-up.test.ts` that opens "owes no merge, with the tip's sentence alone" gained a call with no stored base, in `8bdd17e3e`. The same mutant is seen red after it:

```
agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts --replace 'if (stored === null) return { merges: false, held: tipSays };' 'if (stored === null) return { merges: true, held: tipSays };' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'reads of the clone' --bail=1" --out <scratch>/mutants-daemon-bring-up-3
red: the cases failed against the mutation (exit 1) (13.1s)
```

An earlier version of the A4 case waited for any hold that named the base. The daemon that `standing` starts first stored a hold of its own, and the case read that hold. The case now writes the pull request after that daemon closed, and waits for the first hold the case's daemon stores.

**Each seam the change touches was broken.** The seams are the watch's call of the bring-up, `apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead`, and its wiring, `apps/desktop/src/daemon/daemon-wiring-pull-request.ts#wirePullRequest`. With the call taken out, the case of `daemon-bring-up.test.ts` that opens "fetches the base, names the base and each path in conflict" failed with the tip's sentence in place of the conflict's:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace '      if (owing.owed === false && owing.tip === true) return { ...read, held: (await this.bringUp.onTip({ repository, item }, head, viewed.base, owing.why)).held };' '' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts test/watch-merge.test.ts -t 'conflict|lacks commits of the base' --bail=1" --timeout 600 --out <scratch>/mutants-seam-watch
red: the cases failed against the mutation (exit 1) (9.8s)
```

With the wiring taken out, the same case failed, since the read failed with "Cannot read properties of undefined (reading 'onTip')":

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-pull-request.ts --replace '    bringUp: parts.bringUp,' '' --tests "<scratch>/in-desktop.sh test/daemon-bring-up.test.ts -t 'conflict' --bail=1" --timeout 600 --out <scratch>/mutants-seam-wiring
red: the cases failed against the mutation (exit 1) (38.3s)
```

**The phase's runs, at `8bdd17e3e`, from `<root>/apps/desktop`.** `node apps/desktop/scripts/tests-reading.mjs` over the twelve paths of `git diff --name-only a3d3de470 8bdd17e3e`, run from `<root>`, printed 256 test files: 191 of the layers `logic`, `process`, `daemon` and `pty`, and 65 built-app files. Every changed test file is among the 191.

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 191 files>`: exit 1. 2,501 cases passed and one failed. The failed case is `test/daemon-accounts.test.ts` > the daemon's accounts > names an account handed over by the email of the login its folder holds and keeps it signed in, and one whose folder holds none, or whose login the CLI could not say of, by the folder's last name, changing nothing in the folder (scenario G and scope item 6). Its message was "AssertionError: expected undefined to match object { id: 4, name: 'Slashed', …(1) }". The file passed alone at once, 18 of 18 cases, so it fails in one run of two. This phase does not change the accounts' code. The file reads `daemon-parts.ts`, as every file that starts a daemon does.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: exit 0. 58 files passed and 7 were skipped whole, with 428 cases passed and 13 skipped. The phase changed `apps/desktop/src/`, which the `test:app` entry of `Check inputs` selects.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-tree.test.ts test/daemon-bring-up.test.ts test/watch-merge.test.ts`: exit 0, 19 of 19 cases passed. These are the files of the layers `process` and `daemon` whose cases the phase added or changed.
- `pnpm run typecheck`: exit 0.
- `agentory/config.json` declares no `Fast checks` key, so no such run was made.
