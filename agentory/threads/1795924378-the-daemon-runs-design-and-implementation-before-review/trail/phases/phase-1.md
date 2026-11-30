# Phase 1: 1795924378-the-daemon-runs-design-and-implementation-before-review

## What this phase found

### The frame read against the commit the phase began at

The phase began at `5c849d5a`. `git diff --stat c5efdf53 5c849d5a -- apps docs` prints nothing (executed), so the code the frame read at `c5efdf53` is the code the phase began on, and the coordinates of `frame/design.md` *Grounding* that this phase opened hold there: `daemon.ts:1359`, the refusal of an issue on the direct route; `daemon.ts:2836#handOver` and its `judgeRoute` call; `chain.ts:1089#routingText` with its two rows of `the session`; `view.ts:4085#pickedForm`; and the rest after a judgment made with nothing built in `runChain`.

Two statements of the frame do not hold against the tree, and neither stands in a file this phase writes, so the hand-back names both for the fold:

1. *Data & interfaces* says "`RouteAnswer` gains `handOver?: true`, which `Daemon#recordPicked` passes" (and *Scope* item 2 says the same). A hand-over can carry no route: the form sends none where the plan says the repository is not on the owl chain (`view.ts#routeFields`, `routeOf`), as in `test/work-item-form.test.ts`, whose clone holds no workflow, and `recordPicked` then writes the routing with no answer. A flag inside the answer would leave such a hand-over with `the session` in both rows, and its chain would then owe round 1 on a branch that holds the records alone. So the flag is a parameter of its own, `routingText`'s `handedOver`, passed by `stage-records.ts#recordIssue` and `Daemon#recordPicked`, and the routing names the framer and the crafter with or without an answer. Judged against *Scope* item 2, which says every hand-over's routing names them, and `skills/core/SKILL.md` *The rule a mechanism is kept against*.
2. *User scenarios* row 2 says that under a route left to the orchestrator the chain "runs `route`, the frame and the build with no rest between them". The frame's commit writes the route question into the batch wherever the routing holds a judgment of a route left to the orchestrator (`stage-records.ts#batchAtFrame`), so after the frame the chain parks on its batch, as row 1 says for every hand-over, and the build follows only once the batch is answered and the chain starts again. That start is *Scope* item 4, phase 2's. The route and the frame do run with no rest between them. The case of row 2 answers the batch with `answerBatch` and then starts the chain through `Daemon#startChain`, as a person's word does; phase 2's `startRequest` makes that call needless.

*Scope* item 1 says the daemon refuses `handOver` "with "Register the repository only"". That choice sends `addRepository`, a message with no `handOver` field (`renderer.ts#registerRepository`), so the daemon has nothing to refuse there; the form counts no issue while the choice is taken (`renderer.ts#formPick`), so it sends no `handOver` under it. The daemon refuses `handOver` with no issue and with any value but `true`.

### Decisions settled while building

- **A creation of two issues or more sends `handOver: true` too.** The form sends it wherever `pickedForm` says the issues are handed over, and the daemon reads two numbers or more as a hand-over with or without it, as #53 built it. Judged against *Scope* item 1, which leaves #53's hand-over as it is.
- **A hand-over still names a kind of pane.** `ClientMessage`'s `kind` is required, and the daemon reads none for a hand-over, so the form sends the first kind it offers where "Open" holds the hand-over.
- **"Open" chooses the hand-over at every pick that leaves one issue picked**, the removal of the second of two among them, under `frame/questions.md` Q1's default (a). A pane the person chooses afterwards stands until the next pick. Under the direct route the option goes, and "Open" falls back to the pane the form prefers; on another route it is offered again and not chosen.
- **`Daemon#judgeRoute` and the new `Daemon#startHandedOver` share one start through the queue of changes**, `startAfterCreation`, which differs only in `routeOnly`. `judgeRoute` keeps its name, which `docs/architecture.md` and `chain.ts#ROUTE_NOT_OWED_SAYS`'s docstring cite.
- **The case of two issues in `test/daemon-work-items.test.ts` changed with the routing**: the creation's commit now holds `issue.md` and `routing.md` and no batch, since the routing names a framer (`stage-records.ts#recordIssue` writes no batch then), and the routing names the framer and the crafter. The request is read from the lists before `done`, since the chain the hand-over now starts can stop before its batch, and #53's rule then gives the work item a request of its own.

### What the next phase needs

- A hand-over in a repository whose `config.json` names no `Broad gate` command, or whose start `whyNoChain` refuses for any other reason, stops its chain at once with the reason, before its batch, and #53's leave (`daemon.ts`, the paragraph of a chain that stops before its batch) then gives each work item a request of its own. So a hand-over of several issues in such a repository splits its request at once. Phase 2's `startRequest` reads the request; it may need to keep a refused start's work item in its request.
- `test/chain-handover.test.ts` holds a helper, `handing`, that closes the daemon `standing` started and starts another on the same run folder with a stand-in for `gh` that reads the issue, since the stand-in stands in the world's copy. Phase 2's and phase 4's cases can take it.

### Seen red, and each unit broken

Each new case was run against the tree before its code, and failed (executed):

- `test/chain.test.ts`'s case of the routing of a hand-over, before `routingText` took `handedOver`: it failed on its first assertion, "none: expected [ 'the session', 'the session' ] to deeply equal [ 'framer', 'crafter' ]".
- `test/chain.test.ts`'s case that goes on from a judgment to the frame, before the rest changed: the chain rested with "The orchestrator judged the route: the inspection alone. The chain goes on once the work is built." and one stage, `route`. The case first expected the rest `framed` after the frame, and the run showed the frame's batch parks the chain (the second statement above); the case now expects `parked` with the route question in the batch, which the old rest fails at the same point, since no frame runs.
- `test/daemon-work-items.test.ts`: the case of one issue handed over timed out with the old daemon's `workItemCreated` and a pane, and no `done`; the case of two issues failed on its new list of committed files; the refusal case failed at request 13, which the old daemon answered with a work item and a pane.
- `test/view.test.ts`: both `pickedForm` cases failed, "expected { several: false, create: 'Create' } to deeply equal { several: false, offers: false, …(2) }" and `HAND_OVER_OPTION` undefined.
- `test/chain-handover.test.ts`, written after the daemon's code, was run against the source of `5c849d5a` with this phase's `apps/desktop/src` stashed and the cases in place (`git stash push -- apps/desktop/src`): its four cases failed, each timing out where the old daemon answered the hand-over with `workItemCreated` and no `done`. That line names the creation and not each route's stages, so each case's own guards were shown red by the breaks below.

`agentic mutate` was run on each unit that adds behaviour, with the phase committed at `6b583e4e` (executed):

| Unit | Break | Cases | Verdict |
|---|---|---|---|
| `chain.ts#routingText`, `Planning` row | always `the session` | `test/chain.test.ts -t "routing of a hand-over"` | red |
| `routingText`, `Implementation` row | always `the session` | the same | red |
| `routingText`, the sentence of a hand-over under an answer | the session's sentence | the same | red |
| `routingText`, the sentence of a hand-over with no answer | the session's sentence | the same | red |
| `daemon.ts#handsOver`, the refusal of no issue | removed | `test/daemon-work-items.test.ts -t "hands over\|refuses an issue that is no whole number"` | red |
| `handsOver`, the refusal of a value but `true` | removed | the same | red |
| `createWorkItem`'s `handing` | two issues or more alone | the same | red |
| `Daemon#handOver`'s routing of a hand-over | `recordPicked(…, false)` | the same | red |
| `handOver`'s start of each chain | removed | the same | red |
| the refusal of an issue on the direct route | one issue let through | the same | red |
| `stage-records.ts#recordIssue`'s `handedOver` | `false` | `test/daemon-work-items.test.ts -t "hands over"` | red |
| `runChain`'s rest after a judgment made with nothing built | rests whatever `Planning` names | `test/chain-handover.test.ts test/chain.test.ts -t "a hand-over\|goes on from the orchestrator"` | red |
| `handOver`'s start of each chain | removed | the same | red |
| `view.ts#pickedForm`, `offers` | the direct route not read | `test/view.test.ts -t "hand-over that opens no pane\|picks the highlighted"` | red |
| `pickedForm`, `offers` | the count not read | the same | red |
| `pickedForm`, `handsOver` of one issue | `offers` not read | the same | red |
| `pickedForm`, `handsOver` of one issue | "Open" not read | the same | red |
| `pickedForm`, `handsOver` of two issues | `false` | the same | red |

The renderer's units are held by `test/work-item-form.test.ts`, a built-app file. With the app case committed at `310ca31d`, each break below ran as `sh app-run.sh` from the scratch directory, which runs `pnpm run build` and then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts`, under the machine's lock and `caffeinate -s -i`, the lid open, and the app was built again from the restored file after the last (executed):

| Unit | Break | Verdict |
|---|---|---|
| `renderer.ts`, the choice of the hand-over at a pick of one issue | `showFormMode()` | red |
| `showFormMode`, "Name" hidden under a hand-over | hidden for two issues alone | red |
| `showPlan`, "Branch" hidden under a hand-over | hidden for two issues alone | red |
| `showOpen`, the hint under "Open" | never written | red |
| `createWorkItem`'s `handOver: true` | not sent | red |
| `showOpen`, the option offered | never offered | red |

The new app case was written after the renderer's code, and these breaks are its red: each removes one guard it names.

### The runs of the phase's set

Each by the command the *Verified by* cell names, from `apps/desktop` (executed):

| Command | At | Result |
|---|---|---|
| `node scripts/test-in-electron.mjs test/chain-handover.test.ts` | `6b583e4e` | 4 passed |
| `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts` | `6b583e4e` | 145 passed |
| `node scripts/test-in-electron.mjs test/chain.test.ts` | `6b583e4e` | 186 passed |
| `node scripts/test-in-electron.mjs test/view.test.ts` | `6b583e4e` | 692 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts`, after `pnpm run build` | `6b583e4e`, and again at `310ca31d` | 21 passed each time |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, after the same build | `6b583e4e` | 283 passed, 9 skipped, 20 files |

The built-app runs took the shared lock and ran under `caffeinate -s -i` with the lid open. `310ca31d` changed only `test/work-item-form.test.ts` after the layer's run, and that file ran again at it. The files outside the cell that read a path the phase changed were not run, under the spawn's narrowing of the runs to the cell's files; `gaps.md` names them for the broad gate.
