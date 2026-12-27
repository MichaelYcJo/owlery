# Closing memo: 1798312226-a-chains-start-keeps-what-stands

## Not verified

```aicd
unverified: 1
item: The whole suite, the repository-wide lint and the typecheck at the merged head, among them the test files that read phase 1's change and that the phase did not run: the built-app files but the ones `trail/phases/phase-1.md` names, and the files of the other layers that load the daemon and name none of its changed units
answerer: the broad run: the orchestrator, after the review rounds
state: open
```

```aicd
unverified: 2
item: The test files that read phase 2's change and that the phase did not run: the built-app files but the ones `trail/phases/phase-2.md` names, and the files of the other layers that load the daemon and name none of its changed units
answerer: the broad run: the orchestrator, after the review rounds
state: open
```

## Not done

Two cases of phase 1 are left out, as `frame/design.md` *Cases left out* decides them:

- A person changes a record while the chain already runs, before the stage that writes it ends. The stage writes over the change, as before. Deferred to #2006: the issue asks this of a start, and a refusal at the write would throw away the answer of a stage that is paid for.
- A person changes a record of the very stage that did not finish, such as `trail/gate.md` after a gate the daemon's end cut, and starts the chain. The next run writes over the change, as before. Deferred to #2006: Owlery's own text stands in that file then, and the gate keeps no copy that could tell the two apart. The same holds for the round, batch or failure record of a fix pass that did not finish, and for the round's record that a settlement or a weighing closes.
