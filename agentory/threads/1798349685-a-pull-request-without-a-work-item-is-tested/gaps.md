# Closing memo: 1798349685-a-pull-request-without-a-work-item-is-tested

## Not verified

```aicd
unverified: 1
item: the whole desktop suite, the repository-wide lint and the typecheck at the head that merges
answerer: the broad run
state: open
```

```aicd
unverified: 2
item: S9: test/running-case.test.ts passes ten runs of test:app in a row while a second worktree of release/next runs the same command again and again; bound 150 minutes
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, with the commands of trail/phases/phase-1.md
state: closed
closure: ran `<scratch>/run.sh` at `3879381c22ea51265ead2c407c6ae937e80881b8`: exit 0. `test/running-case.test.ts` passed in each of the ten runs, and so did every other file of each. Another worktree's runs of the suite stood beside each run from its start to its end, eight builds of this release in place of the one repeated command the item names, at a 1-minute load of 13 to 26 on 10 cores. The bound was 480 minutes, and the ten took 138
```

## Not done

- A process that a daemon started before it took a signal by its own handler, or that a killed daemon leaves, is not waited for. The row of `frame/design.md` *Cases left out* on #1318 rejects a wait for every process that writes into the folder, and the removal then fails and names the path.
- A run of the suite whose launcher `SIGTERM` ends leaves the vitest worker, the app it holds and that app's daemon running, as round 1's probe shows. Ending them needs the launcher to find the processes of its run, which neither its own process group nor `built-app.ts`'s stop does. It is #2109.
