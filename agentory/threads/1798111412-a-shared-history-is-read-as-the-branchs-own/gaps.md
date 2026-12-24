# Closing memo: 1798111412-a-shared-history-is-read-as-the-branchs-own

## Not verified

```aicd
unverified: 1
item: The desktop suite's other files, the repository-wide lint and the typecheck of the whole repository at phase 1's head
answerer: the broad run
state: closed
closure: recorded in `trail/gate.md`: the gate's newest run passed at the head that merged
```

```aicd
unverified: 2
item: S6 on the real path: one real inspection through a pane's chain command, in a scratch clone of the branch, whose verdict block holds H1's target line. Bound: 30 minutes
answerer: before the preflight: the orchestrator, by `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path*, with the commands of `trail/phases/phase-2.md`
state: closed
closure: ran `node apps/desktop/dist/chain.js inspect` at `a2844da2ba1ed90d22c8afc6460ac59ae39dcd99`: in a scratch clone, the chain command handed the inspection, a real session of the inspector answered it, and `inspect` recorded the line `target: <commit> against probe-base@<the whole id of probe-base's commit>` with `Verdict: cleared`. The clone's own check then exited 0. The app is built with `pnpm run build`, and the prompt stands before `--add-dir`, unlike in the phase's commands
```

```aicd
unverified: 3
item: The desktop suite's other files, the repository-wide lint and the typecheck of the whole repository at phase 2's head
answerer: the broad run
state: closed
closure: recorded in `trail/gate.md`: the gate's newest run passed at the head that merged
```

```aicd
unverified: 4
item: The desktop suite's other files, the repository-wide lint and the typecheck of the whole repository at phase 3's head
answerer: the broad run
state: closed
closure: recorded in `trail/gate.md`: the gate's newest run passed at the head that merged
```

```aicd
unverified: 5
item: The screenshots of the Changes tab of a work item whose inspection lapsed, whose sentence this phase changed
answerer: before the preflight: the orchestrator, by `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path*, takes the screenshot run and opens the views that show the sentence
state: closed
closure: ran `pnpm --dir apps/desktop run screenshots` at `a2844da2ba1ed90d22c8afc6460ac59ae39dcd99`: 3 cases passed and 202 shots were drawn. The view of the changes not staged of a lapsed work item reads "The inspection that cleared d6b14f6 lapsed." beside "New inspection". A run before it at the same commit failed in one case, where a press of "Open file" on a finding got no click, which is issue #1971
```

## Not done

Nothing.
