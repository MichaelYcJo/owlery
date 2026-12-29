# Closing memo: 1798311987-the-unit-shards-stand-in-their-limit

## Not verified

```aicd
unverified: 1
item: that each of the four `unit` jobs of a pull request into `main` ends within its 30 minutes. The jobs run on no pull request into a release branch, so the first run is the release's own pull request
answerer: a later act, phase 1: the orchestrator reads the jobs' times on the release's pull request before it merges it into `main`
state: closed
closure: ran `gh pr checks 2091`: on release 0.21.0's pull request into `main` the four `unit` jobs passed in 23 min 50 s, 22 min 3 s, 24 min 35 s and 20 min 7 s
```

```aicd
unverified: 2
item: the whole desktop suite, the lint and the typecheck, beyond the files the session ran, which are `test/check-workflow.test.ts`, `test/shards.test.ts` and `test/check-workflow-result.test.ts`, with `node scripts/documents-check.mjs`
answerer: the broad run: the orchestrator's `node scripts/gate.mjs`, the `Broad gate` of `agentory/config.json`
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `bdf6977af3f9`, passed
```

## Not done

nothing
