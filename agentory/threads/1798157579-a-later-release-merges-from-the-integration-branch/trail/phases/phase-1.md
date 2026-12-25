# Phase 1: 1798157579-a-later-release-merges-from-the-integration-branch

## What this phase found

The frame holds against the tree. Every `chosen` row is built as stated.

Choices taken from the `left to the build` rows:

- **How the judgment reaches the merge.** `apps/desktop/src/daemon/release-merge.ts#delegatedMerge` takes an optional read, `lacked`, which the release's close gives and the settle's merge does not. It runs in the turn right after GitHub's comparison, beside the turn's other reads, and is waited for with them before the turn ends. It is asked only where that comparison reads and counts a commit the head lacks.
- **The sentences.** A held release names three of the files the default branch changed, and counts the rest.

A decision the frame names nowhere: `git rev-parse <head>...<tip>` reads the shared commits in place of `git merge-base --all`. Both name the same commits, and where the two share none, the first exits with 0, so that state (S5) is told from a git that failed (S7) by the output and not by words.

A gap of the frame, filled, for the proofer to read: `docs/aicd.md` *What holds for every workflow* 7 and its Korean edition said that a pull request whose head lacks the base's tip waits, right after a sentence on a release's pull request. No item of `## Rule changes` names them. The sentence now excepts a release's pull request that lacks only commits that change nothing.

The stand-in for `gh` in `apps/desktop/test/daemon-release-close.test.ts` now makes its merge from git's own merge of the two commits, where it gave the merge commit the head's tree whatever `main` held. S1's claim on the merge commit's tree could not fail before.

The release's cases were seen red against the code before the change, each on the old sentence that the head lacks commits of `main`:

```
agentic red --from 5bdd911096bb814320aadced507dcee2692eff40 --timeout 0 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-release-close.test.ts -t 1696.s" apps/desktop/src/daemon/base-adds-nothing.ts apps/desktop/src/daemon/release-merge.ts apps/desktop/src/daemon/daemon-release-close.ts apps/desktop/src/daemon/release-close.ts apps/desktop/src/daemon/chain/pull-request.ts
agentic red: red (exit 1 with the paths as 5bdd91109 holds them, exit 0 at HEAD 63246ac82; 1 of 5 paths did not stand at 5bdd91109, and 1 files of HEAD's were taken out; 25.7s): a file HEAD holds under the paths did not stand at 5bdd91109, so a case that loads one fails at its import whatever the change did; read the failing line above
```

In the claims below `<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs`. Breaks of the judgment, in order: no merge ever goes on, every merge goes on, more than one shared commit passes, no shared commit passes, one file more is named, and the tip is read with no fetch:

```
agentic mutate apps/desktop/src/daemon/base-adds-nothing.ts --timeout 0 --tests "<run> test/base-adds-nothing.test.ts --bail 1" --replace 'if (tipTree === sharedTree) return null;' '' --replace 'tipTree === sharedTree' 'true' --replace 'from === undefined || shared.length > 1' 'from === undefined' --replace 'from === undefined || shared.length > 1' 'shared.length > 1' --replace 'FILES_NAMED = 3' 'FILES_NAMED = 4' --replace 'await fetchTip(git, remote, base)' '(await git(["rev-parse", `refs/remotes/${remote}/${base}`])).trim()'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (326.0s)
```

A read that throws in place of giving its sentence, against the case of S8:

```
agentic mutate apps/desktop/src/daemon/base-adds-nothing.ts --replace '  } catch (error) {' '  } catch (error) { throw error;' --timeout 0 --tests "<run> test/base-adds-nothing.test.ts -t S8"
red: the cases failed against the mutation (exit 1) (4.7s)
```

The seam in `apps/desktop/src/daemon/release-merge.ts#delegatedMerge`, held by the case "asks what the commits of the base the head lacks change only where" of `apps/desktop/test/release-merge.test.ts`:

```
agentic mutate apps/desktop/src/daemon/release-merge.ts --timeout 0 --tests "<run> test/release-merge.test.ts --bail 1" --replace 'tip.behind === null || ' '' --replace 'if (tip.holds || ' 'if (' --replace 'why === null ? { holds' 'why !== null ? { holds' --replace 'readHeadRuns(ask, head), readTip()]' 'readHeadRuns(ask, head), readBaseTip(ask, base, head)]'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (120.9s)
```

The seam in `apps/desktop/src/daemon/daemon-release-close.ts#merge`, which gives the read to the merge:

```
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --timeout 0 --tests "<run> test/daemon-release-close.test.ts -t 1696.s --bail 1" --replace 'closeMergeOwed({ ...given, reads }), lacked });' 'closeMergeOwed({ ...given, reads }) });'
red: the cases failed against the mutation (exit 1) (21.2s)
```

The run on the real path the plan's row gives the crafter: a scratch clone of this repository from GitHub, the person's `gh`, and the branch's own `readBaseTip` and `baseChangeSays` as `1a47fd422` holds them, for the head `fefd26a747f5a1c7ea6badad95fa4b8de10e85e9` of `release/next` and the default branch `main` at `925e3e32714a02f7dd0282fe1fa77f02e0df9a34`. A bundle of the two printed:

| GitHub's `behind_by` | `git rev-list --count <head>..<main>` | The judgment |
|---|---|---|
| 13 | 13 | nothing holds the merge (`null`) |

In that clone `git merge-tree --write-tree origin/main origin/release/next` and `git rev-parse 'origin/release/next^{tree}'` printed the same tree, `8eb0a8745786f32ab047f31216f0aba4db2158a6`.

The last phase runs the files it changed. `node apps/desktop/scripts/tests-reading.mjs` over the changed paths names most of the suite, since many files read `docs/architecture.md` or the daemon, so the rest is the broad run's.

The search for the facts the change changed: that a release's merge needs a head that holds the default branch's tip, and what the merge says where it lacks some.

```
git grep -n -i -e "holds the base's tip" -e "holds the default branch's tip" -e "holds the first's merge" -e "기본 브랜치의 끝 커밋을 품고" -- apps docs
git grep -l -e "head lacks" -e "once the head holds them" -e "lacks .* commits of" -e "품지 않은 PR" -- apps docs CLAUDE.md
```

Places left standing that the frame's table does not name:

- `apps/desktop/src/daemon/base-bring-up.ts` and `apps/desktop/src/daemon/daemon-bring-up.ts`: about a work item's merge.
- `apps/desktop/src/daemon/cut-commit.ts` and `apps/desktop/src/daemon/frame-questions.ts`: the words stand there for another fact.
- `apps/desktop/test/base-bring-up.test.ts`, `apps/desktop/test/base-tip.test.ts` and `apps/desktop/test/bring-up-world.ts`: the comparison's own sentence, which a work item's and a settle's merge still give.
- `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/gate-checks.test.ts` and `apps/desktop/test/release-settle-world.ts`: no statement on a release's own merge.
