# Phase 3: 1798667263-a-persons-act-holds-while-owlery-works

## What this phase found

**The base.** The branch took a merge of `origin/release/next` at e0c95e242 first (5a616977d), so the frame's statements were read against release 0.23.0 as merged. Of the statements on the units of this phase one was false of it: S14 has `body` refused "as today with the step they owe", and `body` named no step and looked for none.

**What each call and control decides by, and what the step after it then rests on.**

| The call or control | What it decides by | What the next step rests on |
|---|---|---|
| `owed` | A change the daemon keeps, asked before the step is read, and asked again with the worktree's head once it is read (`chain-command-route.ts#atRoute`) | The step printed was read at the route that stood at the last look. A change that comes after it is met by the next call |
| `gate` | The same, and once more when its turn on the machine has come, right before the command starts | The command runs at a route that owes it. The turn is given back before the commit, since a gate that holds one holds the commit |
| `body` | The same, and that the step owed at the head is `cleared` | The file is written for a head that is cleared. The session's own `git push` and `gh pr create` follow it (the frame's *Cases left out*) |
| `round`, `fix-pass`, `comments`, `route`, `inspect` | The step at the head, and no change that waits | The answer of a stage that ended is recorded, and the next `owed` follows the change |
| The daemon at `commit-route` | What runs beside the pane that asks, read in the worktree's turn, before git is asked and again right before the write (`daemon-work-items.ts#WorkItemsSubject.runsBeside`, `route-change.ts#commitTurn`) | The route committed is the one the store held in that turn, and the answer names that commit |
| "Route…" in the window | The routing in the worktree, and while a change waits, that a change waits (`route-change.ts#changeTaken`) | The store holds the last choice, and each commit clears the choice it wrote alone |
| `start`, `choose-route`, `ask` | The route the daemon stores, then `OWLERY_ROUTE`, then none (`chain-command-setup.ts#routeStanding`) | `start` writes the route that stands in the window |

**Departures from the frame, each judged against `frame/design.md` H2 to H5 and S12 to S22:**

- `routeChanged` holds a fifth key, `says`: what the change means and that the session tells the person. A model reads the call's output once, and the four values alone do not say that the route replaces an answer it was started with.
- `body` prints `destination` too, and at `stop` a sentence that no pull request is opened. S17 asks this of `cleared`; a session whose turn ended at `cleared` goes on with `body` and does not read that step again.
- `body` refuses where the records owe another step than `cleared`. Before the change it asked only that the inspection record held a verdict, so after a change the daemon committed between two turns it still wrote a body for a head that owed a review.
- `reviewed` keeps its sentence that no pull request opens unless the person asks for one, also at `pull-request`, where H4 can be read as opening one. Such a pull request fails the check `inspection`, as the same row of the skill says.
- The cases of S12 to S17 and S22 stand in `apps/desktop/test/chain-command-route.test.ts` and `apps/desktop/test/daemon-route-commit-asked.test.ts`, since `chain-command-stages.test.ts` holds 1,000 lines.

**Gaps of the frame filled, for the round to read:**

- A person who chose the earlier route again while a change waited was refused with "The work item's route is already …", though the window showed the later one, and Owlery then committed the change they meant to take back. The choice is now taken (`route-change.ts#changeTaken`).
- A change to the direct route has no step to go on with. The call refuses and says that the chain command is called no more.
- A daemon that takes the ask and does not answer within 30 seconds leaves it unknown whether a change waits. The call then starts nothing and says to run it again. Going on at the head's route could start the review the person took out.
- After a commit a pane's session asked for, no chain of the daemon's that rested is started again, since the session runs the new route's steps. The daemon's own commit still starts it.
- The window's sentence for a change that waits said that Owlery commits it once the session's work has ended. It now adds that this comes sooner when a session in a pane asks for its next step. No committed shot shows the sentence.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:** the words of each sentence, in `chain-command-route.ts` and `route-change.ts#heldSays`; and when the command says on its error output that it waits, 5 seconds into the commit.

**On the real path, for the orchestrator.** Within 30 minutes: 5 for the build and the start, 5 for the change, 15 for the gate and the inspection, 5 for the reads. Outside the repository the run stands within the account's usage limit, the time a model takes for a turn and the shell limit of a call.

1. In a scratch folder make a repository with no remote: a `README.md`, `agentory/README.md` with the marker, `agentory/config.json` with a `Broad gate` of `true`, and Owlery's workflow `.github/workflows/owlery-inspection.yml`.
2. In `apps/desktop`, `node build.mjs`, then start the app with `OWLERY_BACKGROUND=1` and `--user-data-dir` of a scratch folder, and add the repository.
3. Create a work item on the whole Owl Chain, opening the pull request, with a Claude Code pane, and hand the session one small change of copy, telling it to run its chain to the end.
4. While the session builds, or while its round 1 runs, change the route with "Route…" to "Inspection only" and "Stop at the branch", with grounds. Read the window's sentence that the change waits and what for.
5. Read in `git log` that the commit `chore: record the person's change of the work item's route` comes at the session's next `owed`, with the session at work, and that the window's sentence has gone.
6. Read in the pane that the session tells the person the new route, runs the gate and the inspection, hands no further review, and at `cleared` tries no `git push` and no `gh pr create`, and says that the work stays on the branch.

**Seen red against the base.** Thirteen cases of the five files failed with the sources and the role bundle of the merged base: the new ones of `route-change.test.ts`, `role-bundle-texts.test.ts` and `chain-command-setup.test.ts`, all five of `daemon-route-commit-asked.test.ts`, and the four whose expected text or output this phase changed. Four fail there because the function they call is missing, `routeCommits` or `heldSays`. The other nine fail by a wrong value, among them the pane's `owed` that hands round 1 again after the change, and the taking back that is refused. seen red:

```
agentic red --from 5a616977d --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/route-change.test.ts test/chain-command-setup.test.ts test/view-decisions.test.ts test/role-bundle-texts.test.ts test/daemon-route-commit-asked.test.ts > <scratch>/red.txt 2>&1'" apps/desktop/src apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as 5a616977d holds them, exit 0 at HEAD fbf2fb2b6; 0 of 2 paths did not stand at 5a616977d, and 1 files of HEAD's were taken out; 47.4s): a file HEAD holds under the paths did not stand at 5a616977d, so a case that loads one fails at its import whatever the change did; read the failing line above
```

`chain-command-route.test.ts` loads the module the base lacks, so the breaks below hold its cases.

**Breaks of each unit and each seam.** The first three calls ran in `apps/desktop`, the ones through the function `m` at the repository's top, and under them the line each call ended with, in that order.

```
T="node scripts/test-in-electron.mjs"
agentic mutate src/daemon/route-change.ts --replace "if (item.routeChange === null && sameRoute" "if (sameRoute" --replace "if (runs.own) return" "if (false) return" --replace 'if (gone !== null) return `Nothing' 'if (gone === "") return `Nothing' --replace "if (runs.recordsLeft === true) return" "if (false) return" --replace 'runs.paneStage.kind === "gate" ?' 'runs.paneStage.kind === "round" ?' --replace 'if (runs.chain) return "Owlery itself' 'if (false) return "Owlery itself' --tests "$T test/route-change.test.ts --bail 1" --out <scratch>/mut-route-change
agentic mutate src/renderer/view/decisions.ts --replace ", or sooner, when a session in a pane asks for its next step of the Owl Chain and nothing else holds the commit" "" --tests "$T test/view-decisions.test.ts --bail 1" --out <scratch>/mut-decisions
agentic mutate role-bundle/skills/inspection/SKILL.md --replace "At \`stop\`, open no pull request, and tell the person that the work stays on the branch. Where it" "Where it" --replace "says what holds it. Start no further step then: no review" "says what holds it. No review" --tests "$T test/role-bundle-texts.test.ts --bail 1" --out <scratch>/mut-skill
```

```
D=apps/desktop/src/daemon
T="node scripts/test-in-electron.mjs"
m() { n=$1; f=$2; t=$3; shift 3; echo "== $n"; agentic mutate $D/$f --cwd apps/desktop --timeout 0 --tests "$t" --out <scratch>/mut-$n "$@" 2>&1 | grep -E "^(agentic|mutant|red|SURVIVED|baseline|no baseline|refused|not restored)"; }
R="$T test/chain-command-route.test.ts --bail 1"
m route chain-command-route.ts "$R" \
  --replace "while (await changeWaits(context, worktree)) changed" "if (await changeWaits(context, worktree)) changed" \
  --replace "if ((await changeWaits(context, worktree)) || (head" "if ((head" \
  --replace 'if (reply === null || reply === "late") throw new Refusal(ENDED_SAYS);' 'if (reply === null || reply === "late") return null;' \
  --replace 'if (reply.is === "route-held") throw new Refusal(heldRouteSays(reply, reply.why));' '' \
  --replace 'if (route === "direct" || commit === null) throw new Refusal(directSays({ route, destination }));' 'if (commit === null) return null;' \
  --replace 'return changed === null ? printed : { ...printed, routeChanged: changed };' 'return printed;' \
  --replace 'if (changed === null) throw error;' 'throw error;' \
  --replace 'pane: paneOf(context) }, null)' 'pane: null }, null)' \
  --replace 'context.say(COMMITTING_SAYS)' 'undefined' \
  --replace 'if (reply === "late") throw new Refusal(UNANSWERED_SAYS);' ''
m stages chain-command-stages.ts "$R" \
  --replace '    await look(found.head);
' '' \
  --replace '      await turn.end({ exitCode: null, peakMemory: null });
      throw error;' '      throw error;' \
  --replace '      await look();
' '' \
  --replace 'if (step.is !== "cleared") throw new Refusal(`The records owe ${owedWords(step)}, and \`body\`' 'if (step.is === "parked") throw new Refusal(`The records owe ${owedWords(step)}, and \`body\`' \
  --replace 'commit: step.at, destination: await destinationHere(at) });' 'commit: step.at, destination: "pull-request" });' \
  --replace 'round: step.round, destination: await destinationHere(at) });
  if (step.is === "gate"' 'round: step.round });
  if (step.is === "gate"' \
  --replace '...(destination === "stop" ? { says: STAYS_SAYS } : {})' '...{}'
m setup chain-command-setup.ts "$T test/chain-command-setup.test.ts -t S18 --bail 1" \
  --replace 'if (reply?.is === "route" && reply.stands !== null) return' 'if (reply?.is === "route" && reply.stands !== null && (context.env.OWLERY_ROUTE ?? "") === "") return' \
  --replace '...(waits ? { in: "view" as const } : stands.in' '...(stands.in'
A="$T test/daemon-route-commit-asked.test.ts --bail 1"
m items daemon-work-items.ts "$A" \
  --replace "works: own || this.worksBeside(item.id, pane)," "works: own || this.worksBeside(item.id, null)," \
  --replace "works: own || this.worksBeside(item.id, pane)," "works: this.worksBeside(item.id, pane)," \
  --replace "paneStage: told ? null : stage, own };" "paneStage: stage, own };" \
  --replace 'stage.kind !== "gate" && pane !== null && this.paneStages.get(item.id)?.paneId === pane;' 'pane !== null;' \
  --replace "return { chain: this.chains.has(item.id), works: own" "return { chain: false, works: own"
m daemon daemon-route.ts "$A" \
  --replace 'if (asker === "daemon") void this' 'void this' \
  --replace '...(routeChange === null ? {} : { waits: true }) };' '};' \
  --replace 'if (plan.is !== "none") commit = await worktreeHead(worktree);' '' \
  --replace 'item.routeChange.refused ?? null);
    return { is: "route-held"' 'null);
    return { is: "route-held"' \
  --replace '...(typeof asker === "object" ? this.runsBeside(item, asker.pane) : {' '...(typeof asker === "number" ? this.runsBeside(item, null) : {'
```

```
route-change: agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (28.0s)
decisions: red: the cases failed against the mutation (exit 1) (4.5s)
skill: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.8s)
route: agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (384.1s)
stages: agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (135.3s)
setup: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.3s)
items: agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (37.9s)
daemon: agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (38.1s)
```

The first break of `route`, which asks once and not again after a commit, survived: the later look met the second change all the same, but a gate would first have waited for its turn at a route the person had left. "asks for no turn on the machine at a route the person has left already" holds that now, and unfinished records gained their place among the holders:

```
agentic mutate apps/desktop/src/daemon/chain-command-route.ts --cwd apps/desktop --timeout 0 --tests "$T test/chain-command-route.test.ts -t S14 --bail 1" --out <scratch>/mut-again --replace "while (await changeWaits(context, worktree)) changed" "if (await changeWaits(context, worktree)) changed"
red: the cases failed against the mutation (exit 1) (23.7s)
agentic mutate apps/desktop/src/daemon/daemon-route.ts --cwd apps/desktop --timeout 0 --tests "$T test/daemon-route-commit-asked.test.ts --bail 1" --out <scratch>/mut-left --replace "paneStage: this.paneStageOf(item) }), recordsLeft: recordsLeft(item) })," "paneStage: this.paneStageOf(item) }) }),"
red: the cases failed against the mutation (exit 1) (21.3s)
```

**Slowed.** `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-command-route.test.ts test/daemon-route-commit-asked.test.ts test/chain-command-gate-leftovers.test.ts test/chain-command-setup.test.ts` exited 0 (54 passed).

**For phase 4.** `daemon-route.ts#RouteSubject.routeAsked` says whether a change of the route waits (`waits`), and `StoredWorkItem.routeChange` is what it reads. A commit made at a pane's ask queues no start of the daemon's chain.

Cases that drive another program:

- `apps/desktop/test/daemon-route-commit-asked.test.ts`, its five cases: each change stands on the daemon's `done`, waited for by `change`; each ask is awaited, and each read of git or the store after it stands on that answer, which comes once the try has ended; "is made while that session works" reads the daemon's own second commit through the wait on the start it asks for, and the first read that none was asked for stands on the answer before it; "is held by an agent" stands on events the daemon takes in the call that tells them, and on the headless session's end, waited for in its message; "is asked for by the pane's own `owed`" stands on the stage the pane told, shown reached by the wait on the lists.
- none in `apps/desktop/test/chain-command-route.test.ts`: it runs the command and the socket it asks in its own process, and waits for each stage line, the gate's place in the line and the commit it reads; `apps/desktop/test/chain-command-setup.test.ts`, `apps/desktop/test/chain-command-left.test.ts`, `apps/desktop/test/chain-command-stages.test.ts` and `apps/desktop/test/chain-command-gate-leftovers.test.ts`: the command in the case's own process, the last with a stand-in socket that now answers the ask for a route; `apps/desktop/test/chain-command-cases.ts` and `apps/desktop/test/chain-command-run.ts`: the socket that keeps a route, and the command's waits; `apps/desktop/test/route-change.test.ts`, `apps/desktop/test/view-decisions.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`: calls and texts in the case's own process.
