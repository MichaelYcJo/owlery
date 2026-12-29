# Closing memo: 1798580923-the-wait-on-checks-knows-every-check

## Not verified

```aicd
unverified: 1
item: Phase 1 on the real path: `scripts/checks-wait.mjs`, started within a minute of the opening or the push of another open pull request of this repository, ends at 0 with a line for `check` and one for the workflow `inspection`, or at 1 for a check that failed. Bound: 20 minutes
answerer: before the preflight: the orchestrator takes the run and closes the row, as `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* states; the run needs a pull request that opens during it
state: open
```

```aicd
unverified: 2
item: The full suite over the work item's tree, the repository-wide lint and the typecheck of the broad gate
answerer: the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`
state: open
```

## Not done

Of phase 1, what the wait of `scripts/checks-wait.mjs` does not know:

- Two pull requests that stand on one commit share its workflow runs, and the wait counts only the newest run of a workflow for an event. While that newest run belongs to the other pull request and has ended, the wait can pass before a check of the first one is listed. The rule is the one `frame/design.md` H1 states and `apps/desktop/src/daemon/head-runs.ts` judges the merges by.
- A commit with more than 100 workflow runs ends the wait at 2, since one page of GitHub's answer holds 100 and the command reads one. The line says how many GitHub counts. It never passes there.
- A check that a service outside GitHub's Actions has not posted yet is in no list and has no run, so the wait can pass before it, as `frame/plan.md` *Alternatives considered* says in its first row.
