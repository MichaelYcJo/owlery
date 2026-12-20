# Phase 2: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

## What this phase found

**The frame holds for this phase, as its correction row corrects it.** The one correction row of `frame/plan.md` *Judgments of the run* moved the operation on item 7's `check:` line of `docs/aicd.md` to phase 1, and phase 1's `323f7cd6f` holds it. Phase 2 wrote the other operations its Delivers cell names: on item 7 of `docs/aicd.md` the settle's sentence and the sentence of the merges into a branch the person merges, on the settle's rule of `docs/architecture.md` its sentence of who merges the pull request and its check line, each with its Korean edition. After the build, the search of each operation's `from` and `to` in its file printed no `from` and one `to` for every operation phases 1 and 2 own. The operations on `docs/design.md` and its Korean edition are phase 3's. At `0c21fe876`, `apps/desktop/src/daemon/release-merge.ts` gave `delegatedMerge` as `trail/phases/phase-1.md` states, and this phase calls it as that record gives it (`frame/plan.md` *Alternatives considered* row 11).

**Where each part stands.** These follow `frame/design.md` *Scope* item 4 and row 5 of *Alternatives considered*:

- `release-settle.ts#settleMergeOwed` judges H3 and the reads of the turn. It has the shape of `release-close.ts#closeMergeOwed` and returns that function's type, so its judgment goes to `delegatedMerge` as the close's does.
- `release-settle.ts#settleStep` takes `owlery`, which is `protocol-release.ts#releaseMergeOf` read as Owlery's. Where the settle's pull request of the tip is open and `owlery` holds, it gives the step `merge`.
- `release-settle-github.ts#readSettleHead` reads H2 after a fetch of the settle's branch. It shares the reading of parents and tree with `pushSettle`, which this phase moved into one function, `holdsSettle`.
- `daemon-release-settle.ts#mergeSettle` reads the view, reads the head, judges, and calls `delegatedMerge` in the turn of the release branch. The close hands the settle the daemon's turns.

**The order of H3's first two conditions is the settle step's order as it stood.** H3 reads the release's answer first and the other open pull requests second. `settleStep` reads the other open pull requests first, as it did before this work. So a release whose merge the person kept, with another pull request open into its branch beside the settle's, keeps the sentence it gave before: the close names each open pull request. A2 asks for "as before this work", and A16 asks that an earlier daemon and this one say the same. The two orders differ only in that case, and in that case no merge is owed under either order. Judged against `frame/design.md` A2 and A16.

**What H2 reads as a head.** A head is read only where GitHub's name for it is a full commit id of 40 or 64 hexadecimal characters. A shorter name of the settle's commit reads as not the settle's. The check keeps a value GitHub sent from reaching git as an option. A fetch of the settle's branch that fails throws, and the close keeps its sentence of a read that failed. A head whose objects the clone lacks after the fetch reads as not the settle's, as H2 states. Judged against H2.

**A failure of the settle's merge reads is the close's sentence of a read that failed.** A call that throws in the merge, such as the view of the pull request, the fetch, `gh repo view` or the view after the merge, leaves `startSettle`. The close then keeps "Owlery could not read the close of release …" with the call's words. The settle's own sentence of a failed call says that the settle did not start, which is false once its pull request is open. A finding, the opening or the push that fails keeps that sentence as before. Judged against `frame/design.md` A6 and A14, which say the next read tries again, and the close's rule that a call which fails keeps its words.

**The `left to the build` row on going on after the merge (`frame/plan.md` *Alternatives considered* row 10).** The read that merged the settle's pull request does not go on with the close. It keeps the sentence "Owlery merged the settle's pull request #N into `<branch>`, and the close goes on at its next read." The next read fetches the tip the merge made. Going on in the same read would judge the release's pull request from a view read before the settle's merge moved its head, in a closing release's read, so that read would say something of a head that no longer stands. A1 and A9 hold either way. The framer and the round read this choice here.

**The read that opens the settle's pull request where Owlery holds the merge says that Owlery merges it.** Before this phase that read said that the pull request waits for the person's merge. Under A9 that sentence is false where Owlery merges. The new sentence is `release-settle.ts#settleSays.opened`. This is a gap of the frame filled: H3 and the scenarios name no sentence for the read that opens the pull request. The round reads it here.

**GitHub may take a merge and not read the pull request merged after it, as where it queues the merge.** The read then keeps `settleSays.unmerged`, and the next read judges the pull request again. A view of the settle's pull request that GitHub no longer reads as open is judged as an open one. GitHub refuses the merge of a pull request that has merged or closed, and that refusal is A8's sentence. The next read finds the pull request as it then stands (A10). Judged against A8 and A10.

**The count of requests in the comment on `RELEASE_CLOSE_EVERY_MS` (*Scope* item 6, G13).** While the settle's pull request is open and Owlery holds the merge, a read asks two more requests: the list that finds the settle's pull request and its view. Where the settle's merge is owed on every other condition, the read also asks the five reads of the merge's turn. A closing release then asks one view of the release's pull request, one page of the pull requests into its branch, those two and those five: nine at a read, 270 an hour at a read every two minutes. The comment now says under 300 of the 5,000 requests an hour. Judged against G13.

**The `left to the build` row on further places (`frame/plan.md` *Alternatives considered* row 12).** The build ran `git grep -n -i -e "merges no settle" -e "person merges it" -e "settle's pull request" -e "settle PR" -e "one merge into a branch the person merges" -e "waits for your merge into" -- apps/desktop/src apps/desktop/role-bundle docs README.md README.ko.md scripts CLAUDE.md` after the change. It printed the places this phase wrote and these others:

- `release-close.ts#closeSays.personMerges`, the release's pull request's own sentence. It names no settle.
- The settle's rule of `docs/architecture.md` and item 7 of `docs/aicd.md`, which this phase changed.

The build also read the words of the answer "Owlery merges it into main and tags it …" in `protocol-release.ts#releaseMergeWords`, which the dialog "Open a release" shows. They name the release's merge and not the settle's, and this phase leaves them as they are. `releaseMergeOf` grants the merge only under words its list holds, so new words would read every kept answer as asked again (G6). The sentence under the settings' box says who merges the settle's pull request in phase 3 (*Scope* item 5). The proofer reads this row's result here.

**Q2 is built on its default.** A pattern of "Branches you merge" does not hold the settle's merge, since `mergeSettle` reads no pattern. `frame/questions.md` Q2 stays open for a person, as the frame gives it.

**The cases.** `apps/desktop/test/release-settle.test.ts` holds the step `merge`, each condition of `settleMergeOwed` in order, and the new sentences. `apps/desktop/test/release-settle-github.test.ts` holds `readSettleHead` on a repository with a bare remote and no stand-in for git. In `apps/desktop/test/daemon-release-settle.test.ts`, the stand-in for `gh` gained the reads and the merge of the close's stand-in: a pull request's base, a check that runs, the base read again, the methods, the rules, the runs, the comparison, the reviews and `pr merge`. Its merge refuses a head that is not the branch's tip and lists the pull request as merged. Its new cases are, in order:

- A1, A9 and H1: an open release through to closed.
- A3 to A6, A8 and A10: each hold in turn, then the person's merge.
- A11: the turn of the release branch.
- A2: an answer whose words do not grant the merge.
- A12: a closing release.

The first case of the file now also asserts that no read judged Owlery's merge where the person kept it (A2).

The new cases of the daemon were seen red against the code before the change, with the four source paths as `0c21fe876` holds them. `<scratch>` is the crafter's scratch folder of this phase. At `0c21fe876` four of the five cases failed at their wait for the release's sentence. The A2 case passed there, since it asserts that no merge is asked. Its guard is the reading of who holds the release's merge, which mutant 1 of `daemon-release-settle.ts` below removes. That run stopped at the first case it failed, the file's first case, so the same break ran once more under the A2 case alone. The A2 case was seen red there, at its wait for the sentence that the pull request waits for the person's merge.

```
agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --replace 'const owlery = releaseMergeOf(release) === "owlery";' 'const owlery = true;' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts -t \"words that do not grant it\"'" --out "<scratch>/mutants-a2" --timeout 900
red: the cases failed against the mutation (exit 1) (35.1s)
```

```
agentic red --from 0c21fe876 --timeout 1800 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts -t \"Owlery.s merge of the settle\" >> <scratch>/red-out.txt 2>&1'" apps/desktop/src/daemon/daemon-release-settle.ts apps/desktop/src/daemon/daemon-release-close.ts apps/desktop/src/daemon/release-settle.ts apps/desktop/src/daemon/release-settle-github.ts
agentic red: red (exit 1 with the paths as 0c21fe876 holds them, exit 0 at HEAD 491b238ec; 0 of 4 paths did not stand at 0c21fe876, and 0 files of HEAD's were taken out; 135.0s)
```

The mutants of `release-settle.ts`, the units `settleMergeOwed` and the step `merge` of `settleStep`, each failed a case of `apps/desktop/test/release-settle.test.ts`:

1. The hold of another base taken out.
2. The hold of a draft taken out.
3. The hold of a check that runs taken out.
4. The hold of a check that failed taken out.
5. The read of the check `inspection` taken out.
6. The hold of a head that is no settle's commit taken out.
7. The hold of the reviews taken out.
8. The settle's sentence of a request for changes replaced by the read's own.
9. The hold of no method taken out.
10. The hold of a head that lacks the base's tip taken out.
11. The hold of runs that have not ended taken out.
12. The step `merge` never given.

```
agentic mutate apps/desktop/src/daemon/release-settle.ts --replace 'if (pullRequest.base !== branch) return' 'if (false) return' --replace 'if (pullRequest.draft) return' 'if (false) return' --replace 'if (pullRequest.checks === "pending") return' 'if (false) return' --replace 'if (pullRequest.checks === "failed") return' 'if (false) return' --replace '|| !pullRequest.inspected) return' ') return' --replace 'if (!settle) return' 'if (false) return' --replace 'if (reads.reviews.holds) return' 'if (false) return' --replace 'reads.reviews.changes.length > 0 ? settleSays.changesHeld' 'false ? settleSays.changesHeld' --replace 'if (reads.method.method === null) return held(reads.method.why);' '' --replace 'if (!reads.tip.holds) return held(reads.tip.why);' '' --replace 'if (!reads.runs.ended) return held(reads.runs.why);' '' --replace 'return owlery ? { does: "merge", found }' 'return false ? { does: "merge", found }' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle.test.ts --bail=1'" --out "<scratch>/mutants-release-settle" --timeout 900
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (27.7s)
```

The mutants of `release-settle-github.ts#readSettleHead` each failed its case in `apps/desktop/test/release-settle-github.test.ts`: the fetch of the settle's branch taken out, the check of a full id taken out, the check that the clone holds the head taken out, and that check made to read no head as held.

```
agentic mutate apps/desktop/src/daemon/release-settle-github.ts --replace '  await fetchTip(git, remote, branch);' '' --replace '  if (!/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/u.test(head)) return false;' '' --replace 'return held && holdsSettle' 'return holdsSettle' --replace '() => true,' '() => false,' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle-github.test.ts --bail=1'" --out "<scratch>/mutants-release-settle-github" --timeout 900
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (20.5s)
```

The mutants of `daemon-release-settle.ts`, the units `mergeSettle` and the reading of who holds the merge in `startSettle`, each failed a case of `apps/desktop/test/daemon-release-settle.test.ts`:

1. The release's answer read as Owlery's whatever it holds. It failed "pushes the settle's branch and opens its pull request", at its wait for the sentence that the pull request waits for the person's merge.
2. The sentence of the opening read made the person's. It failed "merges the settle's pull request at the settle's commit", at its list of sentences.
3. The judgment before the turn taken out. It failed "asks no merge while a check runs", at its list of the merge's reads.
4. The head read in place of GitHub's head being the tip. It failed "merges the settle's pull request at the settle's commit".
5. The sentence of a merge GitHub took read as merged always. It failed "asks no merge while a check runs", at its wait for the sentence that GitHub does not read it merged.
6. A merge not asked read as asked. It failed "asks no merge while a check runs".
7. The judgment of the turn's reads replaced by one that always owes the merge. It failed "asks no merge while a check runs", at its wait for the sentence of dana's request.

```
agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --replace 'const owlery = releaseMergeOf(release) === "owlery";' 'const owlery = true;' --replace '? settleSays.opened(opened.number, release.branch)' '? settleSays.waits(opened.number, release.branch)' --replace 'if (first.owed === false) return first.says;' '' --replace 'head: viewed.head' 'head: given.tip' --replace 'end.after.state === "merged" ?' 'true ?' --replace 'if (!end.asked) return end.says;' '' --replace 'judge: (reads) => settleMergeOwed({ ...judged, reads })' 'judge: () => ({ owed: true as const, method: "merge" as const })' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts --bail=1'" --out "<scratch>/mutants-daemon-release-settle" --timeout 1800
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (249.1s)
```

The mutants of `daemon-release-settle.ts` above also break the seams inside it: `startSettle`'s call of `mergeSettle` (mutant 1 and the step `merge` of `settleStep`), and `mergeSettle`'s calls of `release-settle-github.ts#readSettleHead` (mutant 4) and of `release-merge.ts#delegatedMerge` (mutants 6 and 7). The seam in `daemon-release-close.ts` is the close's hand-over of the daemon's turns to `startSettle`. The run broke it with turns that are always ready. It failed "merges the settle's pull request only in its turn of the merges into the release's branch", at its wait for the daemon to take a turn of the release branch.

```
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --replace 'turns: this.uses.mergeTurns }' 'turns: { take: (_: string, base: string) => ({ base, ready: Promise.resolve(), end: () => undefined }) } }' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts --bail=1'" --out "<scratch>/mutants-close-seam" --timeout 1800
red: the cases failed against the mutation (exit 1) (693.5s)
```

The change removes, moves and narrows no behaviour a case held. `holdsSettle` is the reading `pushSettle` already made, moved into a function of its own. The cases of `pushSettle` in `apps/desktop/test/release-settle-github.test.ts` hold it at its new place, and they passed in the runs below.

**The run on the real path of H2.** The case "reads the settle's commit the settle pushed as the settle's …" of `apps/desktop/test/release-settle-github.test.ts` is that run. It works on a repository with a bare remote, through the real git and no stand-in for git. It pushes the settle's commit with `pushSettle`, and `readSettleHead` reads that commit as the settle's. It reads as not the settle's a commit with one more commit on it, a commit with the tip as its one parent and another tree, a shorter id and an id the clone does not hold. A settle that another daemon made on the remote alone reads as the settle's after the fetch. The case passed in each run below. No merge on GitHub was asked by any run of this phase. The settle's merge on GitHub is `frame/questions.md` Q1's, and `gaps.md` holds its row.

The runs of the phase, each in `apps/desktop` unless the line says otherwise:

- `pnpm run typecheck` exited 0 at `d4de420cd`'s tree.
- `node apps/desktop/scripts/tests-reading.mjs` over the phase's eleven paths, from the repository's top, printed 203 test files: 138 of the layers `logic`, `process`, `daemon` and `pty`, and 65 built-app files. The 138 hold `daemon-release-close.test.ts` and `release-merge.test.ts`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` with those 138 files, at `d4de420cd`, printed `Test Files  138 passed (138)` and exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, owed since the phase changed `apps/desktop/src/`, at `d4de420cd`, printed `Test Files  58 passed | 7 skipped (65)` and exited 0. The seven skipped whole run only under their own scripts: `editor-measurement.test.ts`, `editor-typed.test.ts`, `launch.test.ts`, `memory.test.ts`, `pane-session.test.ts`, `screenshots.test.ts` and `role-session.test.ts`. What each of them reaches stays unrun by this phase.
- `node scripts/documents-check.mjs` from the repository's top printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.
- `agentory/config.json` declares no `Fast checks` key, so no fast check ran.
