# Phase 1: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

## What this phase found

**The frame holds for this phase.** `frame/plan.md` *Judgments of the run* holds no correction row. At `ef4215359`, the statements of `frame/design.md` *Grounding* that this phase stood on held: `apps/desktop/src/daemon/daemon-release-close.ts` held 379 lines and `apps/desktop/test/daemon-release-close.test.ts` 463 (G12), and `git grep -n readBaseAgain ef4215359 -- apps/desktop/src` named `base-again.ts`, `daemon-merge-pull-request.ts` and `daemon-pull-request.ts` alone (G2).

**What phase 2 takes from `apps/desktop/src/daemon/release-merge.ts` (`frame/plan.md` *Alternatives considered* row 11, read by phase 2).** The module gives one function and two types:

- `delegatedMerge({ folder, cli, turns, pullRequest, judge })`. `folder` is the repository's folder, which keys the turns. `cli` is the person's `gh` in that folder, with the daemon's close as its `ended` signal. `turns` is the daemon's `MergeTurns`, the object the watch and the press take turns from. `pullRequest` holds `url`, `number`, `base` and `head` as the caller's view read them. The base is the one the caller judged, and the head is the one the merge names.
- `judge(reads: MergeReads): MergeJudged` is the caller's judgment of the turn's reads, a request for changes first. `MergeJudged` has the shape of `release-close.ts#CloseMergeOwed`: `{ owed: true, method }`, `{ owed: false, says }` or `{ owed: "read" }`. The close passes `(reads) => closeMergeOwed({ ...given, reads })`. Phase 2's settle passes its own judgment of H3.
- `DelegatedMergeEnd` is `{ asked: true, after }`, where `after` is the pull request as `gh pr view` read it after the merge went through, or `{ asked: false, says }`. `says` is the sentence of the hold, of the base read again, or of GitHub's refusal. It is null where the daemon's close fired during the wait for the turn, or where the judgment gave `read`.
- A `gh repo view` that fails, or the read of the pull request after the merge that fails, throws out of `delegatedMerge` after the turn has ended. The close's `read` keeps that as its sentence of a read that failed, as it did before the move.

The caller judges H1's step 1 before it calls the function, as the close does with `closeMergeOwed({ ...given, reads: null })`.

**`gh repo view` now runs inside the merge's turn (H1, steps 2 and 3).** Before this phase, the close read the repository's merge methods before it waited for its turn. H1's step 2 says the merge asks nothing of GitHub before the turn is ready. Its step 3 lists the method the repository and the base's rules allow among the turn's reads. So the module starts `gh repo view` in the turn, chained to the read of the base's rules, at once with the reviews, the runs and the comparison. The case "merges into main only in its turn of the merges into main, after a merge that took its turn before it has ended (A16)" of `apps/desktop/test/daemon-release-close.test.ts` waited for that `gh repo view` call as its sign that the close had reached the turn. Under this phase that call never comes while the turn is held. The case now waits until the daemon takes a turn of `main` from its `MergeTurns`, by a wrapper of `take` it puts on the daemon's object. It asserts that no `gh repo view`, comparison, base read and merge was asked while the case held the turn. The case still ends with the release closed once the case ends its turn. Judged against H1 and `docs/testing.md` *Waits*.

**The base the read again compares with is `viewed.base`, as the close's `gh pr view` named it.** `closeMergeOwed` judged that base against the release's default branch, and the turn was taken for it. Judged against H1's step 4.

**The sentence of `docs/aicd.md` item 7 on the base names the settle's merge before phase 2 builds it.** The operation of `## Rule changes` on that sentence writes "and before it merges the pull request of the release's settle". `frame/plan.md` *Phases* row 1 says this `to` names the settle's merge, which phase 2 builds. Until phase 2 lands, item 7 also still says that the person merges the settle's pull request and that the release's pull request is Owlery's one merge into a branch the person merges. Those are phase 2's operations. Both phases are one pull request, so no build that ships holds that state.

**The check line of `docs/aicd.md` item 7 is written in this phase.** The operation that adds `apps/desktop/test/release-merge.test.ts` and `apps/desktop/test/daemon-release-settle.test.ts` to item 7's `check:` line, and its Korean edition, are not named in phase 1's Delivers cell. Phase 2's cell takes the operations on item 7 "that phase 1 did not write". The base sentence that phase 1 writes is held by `apps/desktop/test/release-merge.test.ts`, which the line did not name, so the build wrote the whole operation as the design states it. `daemon-release-settle.test.ts` already holds item 7's sentences on the settle's pull request. Judged against `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test*. Phase 2 has that operation left as written.

**The `left to the build` row on further places (`frame/plan.md` *Alternatives considered* row 12).** The build ran `git grep -n -i -e "base again" -e "reads no base" -e "baseAgain" -e "readBaseAgain" -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle docs README.md README.ko.md scripts CLAUDE.md`, and `git grep -n "daemon-release-close" -- apps/desktop/src`, at `13b3c2085`. The first search printed the read's own module, the watch's and the press's calls, and item 7. The second printed each comment that names the close's subject. The build rewrote these places:

- The opening comment of `apps/desktop/src/daemon/base-again.ts`, which said the read runs in a work item's worktree. It now names the repository's folder for a release's merge.
- The opening comment of `apps/desktop/src/daemon/daemon-release-close.ts` and the docstring of its `merge`, which name `release-merge.ts#delegatedMerge` and the base read again.
- The comment on `RELEASE_CLOSE_EVERY_MS`, which counts one more request for the base read where the merge is owed on every other condition. At a read every two minutes, a closing release that asks about six times, one page of reviews and one base read asks 240 of the 5,000 requests an hour, so "under 250" still holds. Phase 2 rewrites the comment again for the settle (*Scope* item 6).
- The opening comment of `apps/desktop/src/daemon/merge-reviews.ts`, which placed the close's reviews read in `daemon-release-close.ts`. It now names `release-merge.ts`, in `323f7cd6f`.

These places stay as they were:

- The opening comment of `apps/desktop/src/daemon/merge-turns.ts`, which names the watch's merges and the press as the takers of turns. The close took turns before this phase too, so the comment's list is no statement this phase made false.
- The changelog of #918's work item, which says the close does not read its pull request's base again. It is a record of that release.

The proofer reads this row's result here.

**The cases.** `apps/desktop/test/release-merge.test.ts` is of the layer `process`. It calls `delegatedMerge` with a stand-in `gh` of its own and the turns of a `MergeTurns`. It holds these cases:

- H1's order of calls, with a turn taken before it.
- A hold of the judgment, which reads no base.
- A base that moved (A13).
- A base read that fails (A14).
- GitHub's refusal.
- A `gh repo view` that fails.
- The daemon's close during the wait for the turn.

In `apps/desktop/test/daemon-release-close.test.ts`, the stand-in gained the flags `base-again-<number>` and `base-again-fails-<number>`, which act on a `gh pr view <address> --json baseRefName` alone. The first case of the file now asserts that the base read is the call right before `gh pr merge` and comes after each of the turn's reads. A new case holds A13 and A14 through the daemon: the read fails, then GitHub names another base, then the merge goes through once GitHub names `main` again.

The cases of the close that changed or were added were seen red against the code before the change, with the three source paths as `b7c4d0ffa` holds them. `<scratch>` is the crafter's scratch folder of this phase. The run at `b7c4d0ffa` failed three cases and no other. The first case failed on its line that reads the call before the merge, which received the read of the base's rules. The case of the turn failed on its list of calls asked while the turn was held, which received `gh repo view`. The new case of A13 and A14 failed at its wait for the sentence of a base read that failed, and the release had closed. `apps/desktop/test/daemon-release-close.test.ts` does not import `release-merge.ts`, so no case failed at an import, whatever the tool's last words say of a path that did not stand.

```
agentic red --from b7c4d0ffa --timeout 600 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts >> <scratch>/red-out.txt 2>&1'" apps/desktop/src/daemon/daemon-release-close.ts apps/desktop/src/daemon/release-merge.ts apps/desktop/src/daemon/base-again.ts
agentic red: red (exit 1 with the paths as b7c4d0ffa holds them, exit 0 at HEAD 13b3c2085; 1 of 3 paths did not stand at b7c4d0ffa, and 1 files of HEAD's were taken out; 67.8s): a file HEAD holds under the paths did not stand at b7c4d0ffa, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The mutants of the new unit `apps/desktop/src/daemon/release-merge.ts` each failed a case of `apps/desktop/test/release-merge.test.ts`. They are, in order:

1. The wait for the turn taken out. It failed the case of H1's order.
2. The check of the daemon's close after the wait taken out. It failed the case of the daemon's close.
3. The base read replaced by a base that stands. It failed the case of H1's order.
4. The hold of a base that moved taken out. It failed the case of A13.
5. The base read judged against the head. It failed the case of H1's order.
6. The end of the turn taken out. It failed the case of H1's order at its read that the turn ended.
7. The judgment's sentence dropped. It failed the case of a hold of the judgment.
8. GitHub's words dropped from a refusal. It failed the case of the refusal.
9. The merge naming the base in place of the head. It failed the case of H1's order.
10. The runs given to the judgment as the comparison. It failed the case of H1's order.
11. A `gh repo view` started before the turn. It failed the case of H1's order.

```
agentic mutate apps/desktop/src/daemon/release-merge.ts --replace '    await turn.ready;' '' --replace 'if (cli.ended?.aborted === true) return { asked: false, says: null };' '' --replace 'const again = await readBaseAgain((args) => ghCall(cli, "pr", "view", args), url, base);' 'const again = { stands: true as const, why: null };' --replace 'if (!again.stands) return { asked: false, says: again.why };' '' --replace 'url, base);' 'url, head);' --replace '    turn.end();' '' --replace 'owing.owed === false ? owing.says : null' 'null' --replace 'return { asked: false, says: mergeRefusedSays(error) };' 'return { asked: false, says: null };' --replace 'mergePullRequest(cli, url, owing.method, head)' 'mergePullRequest(cli, url, owing.method, base)' --replace 'judge({ reviews, method, runs, tip })' 'judge({ reviews, method, runs: tip, tip } as never)' --replace 'const turn = turns.take(folder, base);' 'void repositoryFacts(cli).catch(() => null); const turn = turns.take(folder, base);' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-merge.test.ts --bail=1'" --out "<scratch>/mutants-release-merge"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (20.6s)
```

The seam this phase touches is the close's call of `release-merge.ts#delegatedMerge` in `daemon-release-close.ts#ReleaseCloseSubject.merge`. The run broke it four ways, under `apps/desktop/test/daemon-release-close.test.ts`:

1. The sentence of a merge not asked never kept. It failed "keeps the words of a call that failed and reads again".
2. The pull request handed over with the release branch as its base. It failed "opens the release's pull request once its work merged".
3. The close's judgment replaced by one that always owes the merge. It failed "merges two releases of one repository into main one at a time".
4. The daemon's turns replaced by turns that are always ready. It failed "merges into main only in its turn of the merges into main".

```
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --replace '      this.keep(release.id, { says: end.says });' '' --replace 'pullRequest: viewed, judge' 'pullRequest: { ...viewed, base: release.branch }, judge' --replace 'judge: (reads) => closeMergeOwed({ ...given, reads })' 'judge: () => ({ owed: true as const, method: "merge" as const })' --replace 'turns: this.uses.mergeTurns,' 'turns: { take: (_: string, base: string) => ({ base, ready: Promise.resolve(), end: () => undefined }) },' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail=1'" --out "<scratch>/mutants-close" --timeout 600
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (167.5s)
```

The change removes, moves and narrows no behaviour a case held.

**The run on the real path of the read (A13, H1's step 4).** A probe `test_tmp_release_base.mts` under `<scratch>` imported `base-again.ts#readBaseAgain` and `github.ts#ghCall` from the worktree. It made the read `release-merge.ts` makes, `readBaseAgain((args) => ghCall(cli, "pr", "view", args), url, base)`, with a `GitHubCli` whose folder is the repository's, as the close's is. It ran through the person's `gh`, read-only, on 2026-12-20, against pull request #1648 of this repository, the newest from a release branch (`release/v0.12.0`) into `main` that `gh pr list --state all --base main` listed. The probe was bundled with esbuild, with a stand-in for node-pty, and printed three lines:

- Judged as `main`, the read printed `{"stands":true,"why":null}`, so it read the default branch's name.
- Judged as `release/v0.12.0`, it printed the sentence that the base on GitHub is now `main`.
- Against pull request 999999, which does not exist, it printed the sentence that Owlery could not read the base again, with `gh`'s line `GraphQL: Could not resolve to a PullRequest with the number of 999999. (repository.pullRequest).`

No merge was asked.

The runs of the phase, each in `apps/desktop` unless the line says otherwise:

- `pnpm run typecheck` exited 0 at `323f7cd6f`'s tree.
- `node apps/desktop/scripts/tests-reading.mjs` over the phase's nine paths, from the repository's top, printed 203 test files: 138 of the layers `logic`, `process`, `daemon` and `pty`, and 65 built-app files.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` with those 138 files, at `13b3c2085`, printed `Test Files  138 passed (138)` and exited 0.
- The listing for `apps/desktop/src/daemon/merge-reviews.ts`, the path `323f7cd6f` changed, printed five files beyond the 203. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-reviews.test.ts test/release-close-github.test.ts test/release-close.test.ts test/release-settle-github.test.ts test/release-settle.test.ts test/citations.test.ts test/file-sizes.test.ts`, at `323f7cd6f`, printed `Test Files  7 passed (7)` and exited 0. The last two read `apps/desktop/src` as text.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-merge.test.ts test/daemon-release-close.test.ts`, the files of the layers `process` and `daemon` the phase changed, run slowed once (`docs/testing.md` *The runs of a work item*), at `323f7cd6f`, printed `Test Files  2 passed (2)` and exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, owed since the phase changed `apps/desktop/src/`, which the `test:app` entry of `Check inputs` selects, at `323f7cd6f`, printed `Test Files  58 passed | 7 skipped (65)` and exited 0. The 65 files are the built-app files the listing printed. The seven skipped whole run only under their own scripts: `role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`, `editor-typed.test.ts`, `editor-measurement.test.ts`, `launch.test.ts` and `memory.test.ts`. What each of them reaches stays unrun by this phase.
- `node scripts/documents-check.mjs` from the repository's top printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 after the edit of the four documents.
- `agentory/config.json` declares no `Fast checks` key, so no fast check ran.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.
