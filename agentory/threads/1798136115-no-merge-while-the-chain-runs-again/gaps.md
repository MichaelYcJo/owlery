# Closing memo: 1798136115-no-merge-while-the-chain-runs-again

## Not verified

```aicd
unverified: 1
item: The desktop suite's other files, the repository-wide lint and the typecheck of the whole repository at the branch's head
answerer: the broad run
state: closed
closure: recorded in `trail/gate.md`: the broad gate passed at the commit it names, and it runs the suite, the lint and the typecheck
```

```aicd
unverified: 2
item: T3: ten hosted unit jobs in a row pass chain-pull-request.test.ts
answerer: before the preflight: the orchestrator, which pushes the probe branch as the Verified by cell of phase 2 in frame/plan.md states, once the rounds have settled (skills/implement/before-the-preflight.md, Orchestrator: the runs on the real path)
state: closed
closure: ran `pnpm --filter @owlery/desktop run test:unit --shard=1/3` at `e167b8e497b4996df4b7a69a160573bafbedb5a2`: ten jobs of GitHub's macOS runner, in run 51673395098 of a probe branch that adds one workflow file to this commit; each job's log shows the file's 31 cases passed, and no job that ran failed. GitHub gave ten starts no runner, and those jobs were started again
```

## Not done

- The watch reads a pull request whose merge met a busy worktree at its next timed read, five minutes later where the checks have passed, and is not told when the act ends. `frame/design.md` *What the daemon could do beyond the issue* leaves this out.
- No new limit was put on the one git of the last look. It runs under the limit of every git of the daemon's.
