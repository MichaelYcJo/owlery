# Implementation Plan: a reopened pull request starts its failed checks over (#1346)

## Technical context

The tree as read at `59a1f079e`.

- `apps/desktop/src/daemon/daemon-pull-request.ts`: the chain's pull request stage and the look's adoption, two of the three places that store a newly read pull request (`frame/design.md` *Grounding* G1), and the file the one store path stands in (*Scope* item 2). It stands past the guide on a file's size (G7).
- `apps/desktop/src/daemon/daemon-open-pull-request.ts`: the person's open press, the third place (G1).
- `apps/desktop/src/daemon/check-failures.ts`: which failed-check events stand after a read, where the judgment of *Scope* item 1 stands.
- `apps/desktop/src/daemon/comment-events.ts`: the carry of the comment events, which does not change (G4).
- `apps/desktop/src/daemon/check-output.ts`: the texts kept of the events in the run folder, whose removal the store path calls as the adoption does (G1).
- The cases of the comment carry at the three places (G9), beside which the failed-check carry is held.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. A pull request stored again at its own address keeps its failed-check events, each judged against the read, with its `since`, its `output` and its `taken` | A failure GitHub runs again at the reopen could stand carried while the run is pending. | chosen: the read that stores judges the carried events as a watch read does, so a check listed pending or passed at the head stands no more (G6, row R5). `docs/architecture.md` *Code runs the order, the orchestrator judges* says that the daemon reads a failure once and that the window raises one notification for each event, and an event is the same while its check's name and its head are (G3). A reopened pull request at its own address with the same check failed at the same head is the same event by that definition. #71 decided the same for the comment events of the same address, and the three places carry them already (G1). |
| A2. A pull request stored again starts its failed-check events over at all three places, the stage and the press as now and the adoption as now | The daemon reads the failure from GitHub a second time; the view says the text was not read until it is; a check handed in batch N can be handed again in another batch; through the stage and the press the window raises "Check failed:" a second time for the same failure (G3). | rejected: the first and the last break the two sentences of `docs/architecture.md` that A1 cites, and the third hands the crafter one failure twice. |
| A3. Carry the stored events as they are, without judging them against the read, as the comment events are carried | Where the stage pushes a new head, the store holds events of the old head until the next watch read, and a client that asks for a failure's text by the check's name is answered with the old head's text. | rejected: the events would no longer be "one for each check the last read listed failed at the head", as the stored pull request's format states them. |
| A4. Keep the three places as they stand, each adding the failed-check carry beside its comment carry | A later field of the daemon's own on the stored pull request is carried in some of the three places and not in the others, which is how this defect came: #71 carried the comment events in all three, and #70's failed-check events in none (G2). | rejected: it keeps the structure that produced the defect. |
| A5. The three places store a newly read pull request through one path of the pull request subject, which carries both kinds of events, stores, and settles the texts and the owed reads | `daemon-pull-request.ts` already stands past the guide of 800 lines (G7) and grows by the path, though the stage's and the adoption's own lines shrink. | chosen: the premise of A4, that each place knows what to carry, is what failed, and one path holds the carry in one place for the three. The judgment stays in `check-failures.ts` (A6), so the file grows by the store path alone; the proofer judges the file as `CLAUDE.md` *Review* states. |
| A6. The judgment of which stored failed-check events a store keeps stands in `check-failures.ts` | None found: the file's subject is which failed-check events stand, after a read and beside a store made meanwhile. | chosen: it is that subject's judgment, so it takes no module of its own. |
| A7. The judgment stands in a module of its own that carries both kinds of events | The rule of an event's identity and its carry stand in two files for each kind, and a change of one misses the other. | rejected: each kind's carry stands with its identity in `check-failures.ts` and `comment-events.ts`. |
| The names and the arguments of the store path and of the judgment, and whether the stage and the press settle the texts in the path or after it | No other program, person or later phase reads either. The store's format and the messages are unchanged (row R12), and the build has one phase. | left to the build: no reader breaks on either way. |
| Further places outside the policy root that state the carry, beyond those G8's search printed and *Scope* item 3 names | The search is a sample of the words the carry is stated in. | left to the build: the proofer reads each further place the build rewrites in `trail/phases/phase-1.md` under `## What this phase found`. |
| Which open pull request, and which run folder, the run on the real path of phase 1 reads | The run needs an open pull request with a check failed at its head that the person's `gh` can read, which the frame cannot name before the build. | left to the build: the inspector reads the pull request, the commit and what the run printed in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A pull request that a person reopened on GitHub, or that the stage or the press ties again at its own address, keeps the failed checks it held: each keeps when it was first read failed, its text and whether it was handed to the crafter, and the person is not told of it a second time. *Scope* items 1 to 4. | From the repository's top, `node apps/desktop/scripts/tests-reading.mjs <changed paths>`, and in `apps/desktop` each file it prints with `node scripts/test-in-electron.mjs test/<file>`; in `apps/desktop`, each file of the layer `daemon` whose cases the phase adds or changes, once with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`; `pnpm run typecheck`; and `OWLERY_BACKGROUND=1 pnpm run test:app`, since the change is under `apps/desktop/src/`. The issue's first *Done when* item on the real path, taken by the build: a daemon built from the branch's tree, started as `docs/architecture.md` *Measure before building* says an agent starts the app, with a run folder under the build's scratch directory whose store holds a work item for the branch of an open pull request with a check failed at its head, that pull request stored `closed` at its address with that check's event at an earlier `since` and its output `kept`; the look, through the person's `gh`, stores it open with the event's `since` and `output` kept and makes no read of that failure. The stage's and the press's runs on the real path push to and edit a pull request on GitHub, an act that leaves the machine, so they wait on `frame/questions.md` Q1 and are not the build's. The issue's second *Done when* item: the round's reading of the comments *Scope* item 3 names against the code, since no case reads what a comment means. | a2ab81efc |

## Overlap with the release

Read on 2026-12-17. No other work item of the release had a frame committed on its branch that day, so each row stands on the item's issue and, for #1374, on its branch's diff against the release branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1383, a neutral check reads as passed | Its issue changes `apps/desktop/src/daemon/pull-request-checks.ts`, which gives the checks' states a read lists; this work's judgment reads the state `failed` of that list and no other state, and changes no file of #1383's. | #1383 | It carries the release's version move (milestone #38's description and the framer brief, read 2026-12-17), which the release's first pull request carries. This work's build merges the release branch after it. |
| #1374, a stopped pull request stage can never start again | Its restart runs the chain's pull request stage again, whose store this work changes. Its branch's diff against the release branch (executed, `git diff --stat`) changes none of the files of *Technical context*. | #1374 | Its build, rounds and broad gate stand, so it is the likelier to clear first, and this work's build merges it with the release branch without a conflict in a shared file. |
| #1350, a new failed-check event shows an earlier refusal | The window keeps a refused read of a failure's text under the event's identity, which #1350 changes, and this work keeps an event's identity and its `since` across a reopen. Its issue names a file of the window, which this work does not change. | #1346 | The track's order puts this work first. With the carry merged, #1350's cases are written over events that keep their `since` across a reopen. The other order costs a merge of the release branch and no conflict. |

#1342 (the merge press's write, `daemon-merge-pull-request.ts`), #1359 (a delegated merge over a review that requests changes, which reads the comment events this work carries as before), #1388 (the view's merge offer while the stage stopped), #1395 (a release's merge answer), #1407 (a case of `daemon-merge-pull-request.test.ts`), #1408 (the inspection sheet's width) and #1416 (a dialog's foot on the hosted runner) were read by their issues on 2026-12-17, and none names a file of *Technical context* or reads the failed-check events this work changes.

## Operational impact

None: the store's format, the messages between the daemon and the window, and the run folder's files are unchanged (`frame/design.md` row R12).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-17 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-17, committed in the work item's first commit. The issue's first *Done when* item is chosen row A1 (a reopened pull request carries its failed-check events) with A5 (the three places store through one path); its second is *Scope*'s comment item. Q1 of `frame/questions.md` leaves the stage's and the press's run on a reopened probe pull request to a person, with its default taken. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
