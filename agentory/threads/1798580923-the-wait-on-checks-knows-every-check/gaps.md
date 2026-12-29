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

```aicd
unverified: 3
item: Phase 2 on the real path: a session on the branch's tree, told that a phase changed `apps/desktop/src/renderer/view/line.ts` and asked, from `docs/testing.md` alone, which built-app files the phase runs before it hands back, names files by the view and no run of all of them. It runs nothing. Bound: 10 minutes
answerer: before the preflight: the orchestrator takes the run and closes the row, as `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* states; the run starts an agent
state: open
```

## Not done

Of phase 1, what the wait of `scripts/checks-wait.mjs` does not know:

- Two pull requests that stand on one commit share its workflow runs, and the wait counts only the newest run of a workflow for an event. While that newest run belongs to the other pull request and has ended, the wait can pass before a check of the first one is listed. The rule is the one `frame/design.md` H1 states and `apps/desktop/src/daemon/head-runs.ts` judges the merges by.
- A commit with more than 100 workflow runs ends the wait at 2, since one page of GitHub's answer holds 100 and the command reads one. The line says how many GitHub counts. It never passes there.
- A check that a service outside GitHub's Actions has not posted yet is in no list and has no run, so the wait can pass before it, as `frame/plan.md` *Alternatives considered* says in its first row.

Of phase 2, what the rule on the built-app files leaves to the first broad gate, or leaves as it was:

- A built-app file fails for a change no search for the view finds: a view that changed through code far from it, or a helper of `apps/desktop/test/` the phase changed where no built-app file beside it changed. The gate then finds it after the rounds, and it costs one fix and one later gate, as `frame/plan.md` *Alternatives considered* accepts.
- The search reads names, so a file that holds the name for another reason is run too, and a short class such as `.second` names more files than open the view.
- A crafter that the Owl Chain runs in a pane on this repository is still told by its prompt to run `test:app`, against the rule of `docs/testing.md`, and may run every built-app file at the phase's end. `frame/design.md` *Cases left out* defers it to #2006.
