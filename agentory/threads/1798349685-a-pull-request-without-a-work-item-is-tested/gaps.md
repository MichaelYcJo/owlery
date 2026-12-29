# Closing memo: 1798349685-a-pull-request-without-a-work-item-is-tested

## Not verified

```aicd
unverified: 1
item: the whole desktop suite, the repository-wide lint and the typecheck at the head that merges
answerer: the broad run
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `c35f1849a5fa`, passed
```

```aicd
unverified: 2
item: S9: test/running-case.test.ts passes ten runs of test:app in a row while a second worktree of release/next runs the same command again and again; bound 150 minutes
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, with the commands of trail/phases/phase-1.md
state: closed
closure: ran `<scratch>/run.sh` at `3879381c22ea51265ead2c407c6ae937e80881b8`: exit 0. `test/running-case.test.ts` passed in each of the ten runs, and so did every other file of each. Another worktree's runs of the suite stood beside each run from its start to its end, eight builds of this release in place of the one repeated command the item names, at a 1-minute load of 13 to 26 on 10 cores. The bound was 480 minutes, and the ten took 138
```

```aicd
unverified: 3
item: S10 and S11: a throwaway pull request into release/next that no work item names fails reading and check while records-place-workflow-text.test.ts fails, and passes both once the pin has moved; bound 120 minutes
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, with the commands of trail/phases/phase-2.md
state: closed
closure: ran `node scripts/checks-wait.mjs 2131 cb8314f2bccc075dc5a0fd186bdb5e64b42eee0f --until 2026-12-28T07:33:59+09:00` at `21b277f58a35bc90a9dfcc754315b1d1a0069381`: exit 0. The commit that ran holds that commit's change squashed on the release branch, without `58fab8205`, as phase 2's record says, and the version moved. The throwaway pull request #2131 is closed unmerged and its branch deleted. At its first commit, the version moved alone, `reading` failed after 22 min with `records-place-workflow-text.test.ts` and `version-files.test.ts`, in both runs of the files, and `check` failed. A third file failed there too, `check-workflow-result.test.ts`: its shell read the `~/.bashrc` of the runner. `21b277f58` mends it. At the second commit, with the pin moved and that fix in, `reading` passed after 19 min 31 s, `check` passed and `checks-wait` exited 0. `kept-findings-view.test.ts` failed in that run's first run of the files and passed in the second (#2137)
```

```aicd
unverified: 4
item: S12: on this phase's own pull request, which a work item names, reading is skipped, no job asks for a macOS runner and check passes
answerer: the pull request checks, `.github/workflows/check.yml`
state: closed
closure: ran `gh pr checks 2138`: `reading`, `unit`, `app` and `slowdowns` were skipped, and `changes` and `check` passed
```

## Not done

- A process that a daemon started before it took a signal by its own handler, or that a killed daemon leaves, is not waited for. The row of `frame/design.md` *Cases left out* on #1318 rejects a wait for every process that writes into the folder, and the removal then fails and names the path.
- A run of the suite whose launcher `SIGTERM` ends leaves the vitest worker, the app it holds and that app's daemon running, as round 1's probe shows. Ending them needs the launcher to find the processes of its run, which neither its own process group nor `built-app.ts`'s stop does. It is #2109.

Of phase 2 (#1651), whose suite, lint and typecheck the open row of the broad run above covers too:

- GitHub does not refuse the merge of a pull request whose `check` fails. The ruleset of the release branches requires `inspection` alone, as `frame/design.md` *Scope* says, and which checks it requires is the owner's setting.
- A test file that reaches a changed path in a way the listing does not see does not run. The row of `frame/design.md` *Cases left out* on #1651 rejects running every file for it, and the release's pull request into `main` runs every file.
- `reading` is one job and not shards. A change of the suite's harness with no work item then waits about an hour and a half or longer, and leaves four of the five macOS jobs to other pull requests.
- A pull request that changes no path takes a macOS runner that finds nothing to run, since `--decide` answers `suite` for an empty change, as it did before.
