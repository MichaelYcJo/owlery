# Phase 1: 1797457420-stopped-pull-request-stage-restart

## What this phase found

**The frame holds for phase 1, as written.** `frame/plan.md` *Judgments of the run* holds no correction row. The coordinates of `frame/design.md` *Grounding* that phase 1 builds on, G2, G3, G4, G5, G6, G7 and G11, hold at `f61859ae9` as they state. One coordinate does not, below.

**A frame coordinate the tree does not hold: *Scope* item 5's "comment of the client messages in `apps/desktop/src/shared/protocol.ts` that names the presses which start a chain".** No comment of that file names the presses that start a chain, at `f61859ae9` or at this phase's commit: `git grep -n "presses\b.*start\|start.*a chain" -- apps/desktop/src/shared/protocol.ts` prints the comment of `changeRoute` alone, and the comment of `startInspection` names one press and no other. The phase wrote what the item asks of that file where it stands: the comment of the new member `startPullRequestStage`, and the list of modules at the file's head, which gains `pull-request-retry.ts`. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*: the build keeps the part that holds and names the part that does not.

**Decision: the run's mode is one value, `chain-turn.ts#Alone`, in place of the boolean `routeOnly`.** `ActGiven.alone`, `daemon-chain-run.ts#ChainRunSubject.runChain` and `daemon-chain-start.ts#ChainStartSubject.beginChain` take `"route"`, `"pull request"` or null. Grounds: a run for the route alone and a run for the pull request stage alone exclude each other, and two booleans would let a run hold both; `frame/plan.md` *Phases* row 1 and G9 call the change "a mode" of the run. `judgedAct` keeps its boolean, which the run gives as `alone === "route"`, and `startAfterCreation` keeps its boolean `routeOnly`, which it turns into the mode. Judged against `frame/design.md` *Scope* item 3 and G6.

**Decision: the offer names a running chain before it reads the stopped stage**, so a second press after a first that started the chain is refused with "The work item's chain is running already.", the sentence the way back gives (`shared/new-inspection.ts`). H2 orders no refusal, and S4 names that second press. The offer reads, in order: archived, no branch, no reading of the branch, a merged pull request, a running chain, a chain not stopped at a failed pull request stage (`NO_STAGE_TO_RETRY`), and an inspection not cleared. Judged against `frame/design.md` H2 and S4.

**Choice from the `left to the build` row "Each further place outside the policy root that states, cites or reads what the work changes".** Reader: the proofer of the round that reads phase 1. The method was a search over `docs`, `apps/desktop/src`, `apps/desktop/test`, `apps/desktop/role-bundle` and `scripts` for each name and word the changed facts carry: `routeOnly`, `startInspection`, `new-inspection.ts`, `ROUTE_NOT_OWED`, `judgment of the route alone`, `run for the judgment`, `ran no stage`, `Daemon#startChain` and `presses`. This is a sample by words, as contract rule 12 calls such a list. Beyond the places *Scope* item 5 names, phase 1 changed the head comment of `apps/desktop/src/daemon/daemon-chain-start.ts`, which lists the presses the chain's start answers; the head comment and `stepAct`'s docstring of `apps/desktop/src/daemon/chain-turn.ts`; the docstring of `runChain` in `apps/desktop/src/daemon/daemon-chain-run.ts`; the docstring of the `Chain` interface in `apps/desktop/src/shared/protocol-chain.ts`, which names the starts that reach the chain; and the comment of the chain's start's handlers in `apps/desktop/src/daemon/daemon-handlers.ts`. It left `apps/desktop/src/shared/pull-request-offer.ts` and the window's modules as they stand, since the yield of "Open pull request" and the control are phase 2's (*Scope* items 4 and 6).

**For phase 2.** `shared/pull-request-retry.ts#pullRequestRetry` gives `{ commit }` or `{ refused }`, and exports `NO_STAGE_TO_RETRY`; it carries no failure of the stage, so the control's sentence reads the failure from the newest member of `chain.stages`. The daemon answers H1 with `done`, as H1 states, and the press's refusals with `error`. A daemon of an earlier build answers with `unknown` (G7), which phase 1 did not change.

**How the daemon cases arrange their states.** S6 runs through the watch itself: the case lets GitHub's view name the worktree's head, so the watch's read rewrites the body and stores the head as pushed (G5), and the press then runs no `gh`. S5 holds the start at the count of the branch's commits, `git rev-list --count <base>..refs/heads/<branch>`, which only the start's check reads, as the case of #705 in `apps/desktop/test/chain-pull-request.test.ts` holds it, and lands a hand commit there, after the offer was judged at the press's turn. S2's push failure moves the bare remote away for the first stage.

**Each new case is shown able to fail by `agentic mutate`, since each unit it holds is new.** Every run below ran in `apps/desktop` under the strip of the session's variables that the crafters' common prompt gives; `<scratch>` is the phase's scratch directory, and a text a `--replace` took that ran over several lines is named in angle brackets, or written with `\n` where it ended in one newline. The offer's cases in `apps/desktop/test/pull-request-retry.test.ts`, the opening words "offers the stage again" and "offers nothing, with a sentence", turned red on each of its ten guards broken, `apps/desktop/src/shared/pull-request-retry.ts#pullRequestRetry`:

```
agentic mutate src/shared/pull-request-retry.ts --cwd "$PWD" --out "<scratch>/mutants-offer" --tests "node scripts/test-in-electron.mjs test/pull-request-retry.test.ts --bail=1" --replace "if (archivedAt !== null) return" "if (false) return" --replace "if (branch === null) return" "if (false) return" --replace "if (inspection === undefined) return" "if (false) return" --replace "if (pullRequest?.state === \"merged\") return" "if (false) return" --replace "if (chain?.state === \"running\") return" "if (false) return" --replace "chain?.state === \"stopped\" ? chain.stages.at(-1)" "chain !== null ? chain.stages.at(-1)" --replace "newest?.kind !== \"pull-request\" ||" "" --replace "|| newest.state !== \"failed\")" ")" --replace "if (inspection?.state !== \"cleared\") return" "if (false) return" --replace "return { commit: inspection.commit };" "return { commit: \"\" };"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (10.3s)
```

The cases of `apps/desktop/test/chain-turn.test.ts` that open "rests a run for the pull request stage alone" and "owes at `cleared` the pull request stage in a run for that stage alone" turned red on the rest of `apps/desktop/src/daemon/chain-turn.ts#stepAct` for the stage alone, taken out and widened to every step, and on the rest for the route alone widened to every mode:

```
agentic mutate src/daemon/chain-turn.ts --cwd "$PWD" --out "<scratch>/mutants-turn" --tests "node scripts/test-in-electron.mjs test/chain-turn.test.ts --bail=1" --replace "if (given.alone === \"pull request\" && step.is !== \"cleared\") return" "if (false) return" --replace "given.alone === \"pull request\" && step.is !== \"cleared\"" "given.alone === \"pull request\"" --replace "if (given.alone === \"route\" && step.is !== \"route\")" "if (given.alone !== null && step.is !== \"route\")"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.6s)
```

**Each seam the change touches was broken.** The cases of `apps/desktop/test/daemon-pull-request-retry.test.ts` turned red on the start of the stage alone given no mode, `daemon-chain-start.ts#ChainStartSubject.startPullRequestStage`'s call of `beginChain` (the case opening "starts no stage, no role session and no gh", which then read `'Pull request #1 is open.'` where it expects the sentence of the stage not owed), on the answer `done` taken out (the case opening "runs the pull request stage alone on a press"), and on the mode not handed from `beginChain` to `runChain`. The first mutant of this call ran out its 300 s waiting for the machine's slots, with no verdict, and is the first mutant of the call after it:

```
agentic mutate src/daemon/daemon-chain-start.ts --cwd "$PWD" --out "<scratch>/mutants-start" --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-retry.test.ts --bail=1" --replace "<the offer's refusal and the call of beginChain>" "<the call of beginChain alone>" --replace "await this.beginChain(workItemId, held.item.worktree, true, \"pull request\");" "await this.beginChain(workItemId, held.item.worktree, true, null);" --replace "<the send of done, the broadcast and the catch>" "<the broadcast and the catch>" --replace "this.runChain(workItemId, byPerson, alone)" "this.runChain(workItemId, byPerson, null)"
agentic mutate: 4 mutants, 3 red, 0 SURVIVED, 1 with no verdict (590.3s)
```

The offer's refusal taken out of `startPullRequestStage` turned the case opening "runs the pull request stage alone on a press" red, at its press of an unknown work item. The second mutant of this call, the mode of `startAfterCreation` given as none, survived under this file, which runs no creation, and is held by `apps/desktop/test/daemon-creation-issues.test.ts` in the call after it:

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 1200 --cwd "$PWD" --out "<scratch>/mutants-start-1" --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-retry.test.ts --bail=1" --replace "<the offer's refusal and the call of beginChain>" "<the call of beginChain alone>" --replace "await this.beginChain(workItemId, held.item.worktree, false, routeOnly ? \"route\" : null);" "await this.beginChain(workItemId, held.item.worktree, false, null);"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (338.8s)
```

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 1200 --cwd "$PWD" --out "<scratch>/mutants-start-route" --tests "node scripts/test-in-electron.mjs test/daemon-creation-issues.test.ts --bail=1" --replace "await this.beginChain(workItemId, held.item.worktree, false, routeOnly ? \"route\" : null);" "await this.beginChain(workItemId, held.item.worktree, false, null);"
red: the cases failed against the mutation (exit 1) (131.8s)
```

The mode not handed to `stepAct` in `daemon-chain-run.ts#ChainRunSubject.runChain` turned the case opening "starts no stage, no role session and no gh" red. The mode not handed to `judgedAct` survived, under this file and under the files of the route's judgment in the daemon below:

```
agentic mutate src/daemon/daemon-chain-run.ts --timeout 1200 --cwd "$PWD" --out "<scratch>/mutants-run" --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-retry.test.ts --bail=1" --replace "const act = await stepAct(read, { alone, released" "const act = await stepAct(read, { alone: null, released" --replace "judgedAct(judged, act.step.built, standing.planning, alone === \"route\")" "judgedAct(judged, act.step.built, standing.planning, false)"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (37.6s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts --timeout 1500 --cwd "$PWD" --out "<scratch>/mutants-run-route-2" --tests "node scripts/test-in-electron.mjs test/chain-judgments-route.test.ts test/chain-orchestrator.test.ts test/chain-route-change.test.ts test/chain-handover.test.ts --bail=1" --replace "judgedAct(judged, act.step.built, standing.planning, alone === \"route\")" "judgedAct(judged, act.step.built, standing.planning, false)"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (86.5s)
```

That argument is no seam of this change by the row of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*: the change renames the value `judgedAct` reads, `routeOnly` to `alone === "route"`, and removes, moves or narrows no behaviour a case held, since no case of the route's judgment in the daemon fails on the break. Its arm, a run for the route alone on a built branch whose judgment asks nothing, is reached only where the work item's record holds its batch before the judgment (`stages-before-build.ts#recordRouteJudgment`); `judgedAct`'s own cases in `apps/desktop/test/chain-turn.test.ts` hold the rest. A case drafted for that arm in `apps/desktop/test/daemon-creation-issues.test.ts` timed out waiting for the answer to the creation of a picked branch whose directory already held a record, and was not committed. The arm stood unheld at the base too; it is named in the hand-back as a follow-up.

The dispatch of `startPullRequestStage` taken out of `daemon-handlers.ts#handlerTable` turned the case opening "runs the pull request stage alone on a press" red:

```
agentic mutate src/daemon/daemon-handlers.ts --timeout 1200 --cwd "$PWD" --out "<scratch>/mutants-handlers" --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-retry.test.ts --bail=1" --replace "    startPullRequestStage: (socket, message) => chainStart.startPullRequestStage(socket, message),\n" ""
red: the cases failed against the mutation (exit 1) (19.3s)
```

**The phase's runs**, each in `apps/desktop` under the strip of the session's variables, at `f5a17690b`. `node apps/desktop/scripts/tests-reading.mjs` over the 16 paths that commit changed against `f61859ae9` printed 316 test files; the 259 of them that are no built-app file ran in one call of the launcher, from a list in the scratch directory:

```
node scripts/test-in-electron.mjs $(cat "<scratch>/unit-files.txt")
      Tests  1 failed | 3310 passed | 5 skipped (3316)
```

The one file that failed, `test/daemon-work-items-archive-panes.test.ts` of the layer `pty`, failed in its case of a pane's replay after an archive and a restore, which reads none of what the phase changed but through the daemon's root; it passed when run again alone, so it is a file failing in one run of two, named in the hand-back and not chased:

```
node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts
      Tests  8 passed (8)
```

The one file of the layers `process`, `daemon` and `pty` the phase added or changed ran slowed, and the built-app files, 57 of which the listing named, ran in their batch:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-pull-request-retry.test.ts
      Tests  4 passed (4)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  371 passed | 13 skipped (384)
```

`pnpm run typecheck` exited 0. The run on the real path that phase 1's *Verified by* cell gives is the case opening "runs the pull request stage alone on a press" in `test/daemon-pull-request-retry.test.ts`, which passed in the first and the slowed run above. The records root's `config.json` declares no `Fast checks` key, so no fast check ran.
