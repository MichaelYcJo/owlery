# Phase 2: 1798111402-a-judgments-commit-that-is-cut-or-refused

## What this phase found

For the changelog fragment, which phase 3 writes: where Owlery's daemon ended before it committed the orchestrator's judgment of a work item's route, or a git hook refused that commit, the chain asked the orchestrator again, paid for the session, and then stopped, because it took its own uncommitted file for a person's edit. The next run now commits that judgment as it stands and asks nothing again. A person's own edit of `routing.md` still stops the chain, and now does so before a session is paid for. A chain that the daemon's end cut while its questions are open now waits for the answers, which start it, where it used to stop.

For phase 3, the names taken for the first `left to the build` row of `frame/plan.md`:

- `apps/desktop/src/daemon/stages-before-build.ts#leftRoute(place, standing)` reads and writes nothing. It gives `{ judgment, text }`, or null where the worktree's routing is the head's, and it throws the `ChainStop` of a person's change. `owed` can call it.
- `apps/desktop/src/daemon/stages-before-build.ts#commitLeftRoute(place, standing, skeleton, inTurn)` commits the judgment and gives `{ route, asked }`, or null where none is left. `asked` says that this commit wrote the batch's questions. `route` can call it.
- `apps/desktop/src/daemon/route-left.ts#routingLeft(head, worktree)` compares the two texts, and `#lookOwed(judgment, record)` gives the step to look at the change where the record lacks it.

The chain calls `commitLeftRoute` once, in `apps/desktop/src/daemon/daemon-chain-run.ts`, where the records owe the step `route` and before `runRoute`. That is after the commits at the top of the turn, so the calls of #1940 and #1959 come before it whichever merges first.

The `add` items of `## Rule changes` stand in both editions of the architecture document without their last sentence, on a pane, and their `check:` lines leave out `apps/desktop/test/role-bundle-texts.test.ts`, which holds that sentence alone. Phase 3 adds both.

Choices the frame left open:

- The wording of the look step, which H4 leaves to the build: it says to read what the branch changes against its base, and that the orchestrator's own words for how to look were lost.
- The cases of S5, S7 and S9 stand in `apps/desktop/test/stages-before-build.test.ts`, beside the writer they exercise.
- `apps/desktop/src/daemon/chain-restart.ts#restartStopped` rests a cut chain `parked` only where the refusal is one of the two sentences on the work item's own open questions. Any other refusal still stores `stopped`. It is judged against item 4 of *Scope* in `frame/design.md`.
- The case of `apps/desktop/test/chain-judgment-cut.test.ts` that ends a daemon with `SIGKILL` gave its body to `apps/desktop/test/killed-commit.ts`, so S2 ends a process the same way.

Two limits a reader should know:

- S1 and S6 build the cut by closing the daemon and putting back the store it held at the commit. S2 alone ends a process.
- Where the end came between the writes of the two files and the person then has Owlery commit a word of theirs before the chain runs, that commit can carry the routing to the head without the questions or the look step, and nothing adds them afterwards. No case holds this. It is the shape that `frame/plan.md` *Overlap with the release* describes for #1959.

The cases of `apps/desktop/test/chain-route-left.test.ts` were seen red, all five, with the source files as the commit before the phase holds them. `<scratch>/red.sh` runs `node scripts/test-in-electron.mjs test/chain-route-left.test.ts` in `apps/desktop`:

```
agentic red --from 0886ceff5 --timeout 550 --tests "sh <scratch>/red.sh" apps/desktop/src/daemon/chain-restart.ts apps/desktop/src/daemon/chain-start-refusal.ts apps/desktop/src/daemon/daemon-chain-run.ts apps/desktop/src/daemon/daemon-chain-start.ts apps/desktop/src/daemon/request-hold.ts apps/desktop/src/daemon/route-left.ts apps/desktop/src/daemon/stages-before-build.ts
agentic red: red (exit 1 with the paths as 0886ceff5 holds them, exit 0 at HEAD 3f8d85795; 1 of 7 paths did not stand at 0886ceff5, and 1 files of HEAD's were taken out; 400.1s): a file HEAD holds under the paths did not stand at 0886ceff5, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The file loads none of the new module itself. The call in `apps/desktop/src/daemon/daemon-chain-run.ts` was then taken out alone, and S1, S2, S3 and S4 failed:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --timeout 2400 --replace "(await commitLeftRoute(this.placeOf(held.item, directory), standing, skeleton, this.turnOf(held.item))) ??" "null ??" --tests "sh <scratch>/red.sh"
red: the cases failed against the mutation (exit 1) (117.7s)
```

S6 fails where a cut chain is not told from a parked one, with the word `"cut"` that `apps/desktop/src/daemon/daemon-chain-start.ts` passes to `restartStopped` made `"parked"`:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace "restartStopped(this.store.workItem(workItemId)?.item.chain, \"cut\"," "restartStopped(this.store.workItem(workItemId)?.item.chain, \"parked\"," --tests "sh <scratch>/red.sh"
red: the cases failed against the mutation (exit 1) (220.8s)
```

The commit's own parts, one at a time: the second read in the turn, the refusal of an edit, the look step, the questions, the check for a batch that stands, and the framer's exception. `<scratch>/mwriter.sh` runs `node scripts/test-in-electron.mjs test/stages-before-build.test.ts -t "one an earlier run left"` in `apps/desktop`:

```
agentic mutate apps/desktop/src/daemon/stages-before-build.ts --timeout 2400 --replace "    if (repositoryFileText(file) !== left.text) throw new Error(overEditSays(worktree, file));" "" --replace "left.is === \"edit\" || text === null" "text === null" --replace "asks, (record) => lookOwed(left.judgment, record)" "asks, () => null" --replace "routeOwes(directory, asks, (record)" "routeOwes(directory, [], (record)" --replace "asks.length > 0 && !holdsBatch(readDecisionRecord(held))" "asks.length > 0" --replace "standing.planning === \"framer\" || " "" --tests "sh <scratch>/mwriter.sh"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (245.8s)
```

The three parts of the condition that rests a cut chain `parked`. `<scratch>/mlogic.sh` runs `node scripts/test-in-electron.mjs test/route-left.test.ts test/chain-restart.test.ts` in `apps/desktop`:

```
agentic mutate apps/desktop/src/daemon/chain-restart.ts --replace "from === \"cut\" && (" "(" --replace "why === BATCH_WAITS || " "" --replace " || why === QUESTIONS_WAIT" "" --tests "sh <scratch>/mlogic.sh"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (13.3s)
```

The comparison and the look step, in `apps/desktop/src/daemon/route-left.ts`. An earlier run of these left one mutant alive, a condition that decided nothing, and `5fc22b5ad` took it out. The fifth mutant below names a function that does not exist, so its red proves nothing, and the run after it breaks the same place:

```
agentic mutate apps/desktop/src/daemon/route-left.ts --timeout 2400 --replace "judgment, judged.day) === worktree ?" "judgment, judged.day) !== null ?" --replace "!routed.has(stage) && " "" --replace " && named.has(stage)" "" --replace "[...kept, ...chosen]" "chosen" --replace "models?.reads === true ? models.choice : new Map()" "chosenOrThrow(models)" --replace "    modelQuestions(text);" "" --replace "route !== \"direct\" || read === null" "route !== \"direct\"" --replace "route !== \"direct\" || read === null" "read === null" --replace "each.by === step.by && " "" --replace " && each.grounds === oneLine(step.grounds)" "" --replace "each.does === step.does && " "" --tests "sh <scratch>/mlogic.sh"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (25.6s)
```

```
agentic mutate apps/desktop/src/daemon/route-left.ts --timeout 2400 --replace "  return models?.reads === true ?" "  if (models?.reads === false) throw new Error(); return models?.reads === true ?" --tests "sh <scratch>/mlogic.sh"
red: the cases failed against the mutation (exit 1) (12.0s)
```

`<scratch>` is the builder's scratch directory of this phase.
