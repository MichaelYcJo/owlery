# Closing memo: 1798312226-a-chains-start-keeps-what-stands

## Not verified

```aicd
unverified: 1
item: The whole suite, the repository-wide lint and the typecheck at the merged head, among them the test files that read phase 1's change and that the phase did not run: the built-app files but the ones `trail/phases/phase-1.md` names, and the files of the other layers that load the daemon and name none of its changed units
answerer: the broad run: the orchestrator, after the review rounds
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `88d761dc3049`, passed
```

```aicd
unverified: 2
item: The test files that read phase 2's change and that the phase did not run: the built-app files but the ones `trail/phases/phase-2.md` names, and the files of the other layers that load the daemon and name none of its changed units
answerer: the broad run: the orchestrator, after the review rounds
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `88d761dc3049`, passed
```

```aicd
unverified: 3
item: The test files that read phase 3's change and that the phase did not run: the built-app files but the ones `trail/phases/phase-3.md` names, and the files of the other layers that load the daemon and name none of its changed units
answerer: the broad run: the orchestrator, after the review rounds
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `88d761dc3049`, passed
```

```aicd
unverified: 4
item: A1 to A5 on the real path, the first two Done when items of #2050: the built app, a work item whose branch holds a build, and a Claude Code pane of it. (1) Ask the session to leave an agent in the background that runs one silent command of a minute and then ends; press the start the view offers during the silence: it is refused with the sentence that names the agent. The agent's tool call sets the pane to working, so to see the refusal beside a pane that reads finished, ask the session a short question during the silence and press once its answer ended. (2) After the agent's end and the turn that follows it, press again: the chain starts; stop it. (3) Leave another agent, stop it in the pane from /tasks, let the session's own turn end, and press: the chain starts; stop it. (4) Leave a third, close the pane and press: the chain starts; stop it. Bound: 30 minutes, with the build of the app
answerer: before the preflight: the orchestrator, by `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path*
state: closed
closure: ran `<scratch>/run.sh` at `4a676f15356ca8b07b5ad28f7e96938768b6a23e`: exit 0, every point held. The app was built at `4c493b42e`, after which only this work item's records changed, and the session was Claude Code 2.1.341. The start was refused beside a pane that read finished, with the sentence that names the agent, and it was taken once the agent had ended by itself, once it was stopped from /tasks, and once its pane was closed. Sending comments, staging and committing were held with the sentence that names the agent it started
```

```aicd
unverified: 5
item: The view `file-held` of the screenshot run, whose sentence the fix pass of round 1 changed. The broad run skips that run, and this work item commits no shot
answerer: before the preflight: the orchestrator, by `pnpm run screenshots`
state: closed
closure: ran `<scratch>/run.sh` at `e5a9f384ded03f0bf3d86919d6be5a65aef04329`: exit 0. The three cases passed, 214 shots. The view shows the file read-only under the sentence that a session of the work item, or an agent it started, is working
```

## Not done

Two cases of phase 1 are left out, as `frame/design.md` *Cases left out* decides them:

- A person changes a record while the chain already runs, before the stage that writes it ends. The stage writes over the change, as before. Deferred to #2006: the issue asks this of a start, and a refusal at the write would throw away the answer of a stage that is paid for.
- A person changes a record of the very stage that did not finish, such as `trail/gate.md` after a gate the daemon's end cut, and starts the chain. The next run writes over the change, as before. Deferred to #2006: Owlery's own text stands in that file then, and the gate keeps no copy that could tell the two apart. The same holds for the round, batch or failure record of a fix pass that did not finish, and for the round's record that a settlement or a weighing closes.

One case of phase 2 and two of phase 3 are left out by the same section:

- The base branch of an odd name was rewritten and no longer holds the commit that round 1's record names. The branch is read against that commit, as before. Deferred to #2006: it takes such a name and a forced push of the base.
- An agent of a `claude` session that a person typed into a pane of the kind terminal holds no start. Deferred to #2006: the daemon sees no session there at all.
- A command that the session left in the background and that itself runs an agent or changes files holds no start. Nothing is owed: no hook tells which command writes files, and a hold on every one would last as long as a development server runs.
