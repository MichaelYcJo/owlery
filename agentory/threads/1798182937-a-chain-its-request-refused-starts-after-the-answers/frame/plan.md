# Implementation Plan: a chain its request refused starts after the answers

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A refused start carries which wait refused it, given where the refusal is decided | A refusal that carries none, such as a failed read, is stored `stopped` as today | chosen: the request's sentence names other work items, so its words cannot be compared, and a wait whose wording changes keeps its meaning |
| One decision for each way Owlery starts a chain again, in `apps/desktop/src/daemon/chain-restart.ts`; the way only words a stop | A new way that does not ask it stops its chain on a wait | chosen: the wait is the same whatever started the chain. `docs/architecture.md` *Code runs the order, the orchestrator judges* has the answers start the request's work items, with no exception for a way |
| A chain the request refuses rests on the request in the form the chain's own run stores | A mark kept from the earlier rest would say the route ended | chosen: the request's turn, the lists and the store read that form already, so nothing else changes |
| The form in which the refusal carries its wait, and the names of the units | None: the refusal passes inside the daemon | left to the build: no other person, no other program and no later phase reads it |
| Which marks a chain that is stored `stopped` keeps from its rest | None: the marks are read on a chain that rests | left to the build: no reader breaks on either way |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | After the answers, a chain that waited for its request starts by itself, also where Owlery had tried to start it too early. *Scope* items 1 to 3, S1 to S8, R1, the items of `## Rule changes` and of `## Removes` | `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs <files>`, the files being those `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the change. The issue's *Done when* is the cases of S1 and S2: a real daemon, real git and two work items in one request, with the fake adapter, each shown red against the code before the change. The run on the real path is the orchestrator's, since it starts an agent. The built app runs in the background on a run folder and a repository of its own, whose store holds two requests of two work items on a route that ends with nothing sent. In one, the first work item is parked with a question outside the batch. In the other, the first's chain is stored `running`, as a killed daemon leaves it. In each, the second has an open question of the batch. The run answers them in S1's and S2's order, and ends once each first work item's chain lists its next stage; it then stops both chains. Its bound is 20 minutes: the build and start of the app, the answers, and the start of two sessions. The limits outside the repository are the usage limit of the account the sessions run under and the machine's other heavy commands | aa37b07a9 |

## Overlap with the release

Read on 2026-12-25. The frames of #927 and #1248 stood as skeletons, so their rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #927 | what `stopped` means, in `apps/desktop/src/shared/protocol-chain.ts` and `docs/architecture.md` *Code runs the order, the orchestrator judges*, and likely `apps/desktop/src/daemon/daemon-chain-start.ts` | #1987 | this work is one phase, and it takes a chain that only waits out of the stopped ones, so #927 offers a way on for real stops alone. Left to #927: the chains an earlier build stored `stopped` by this fault, a stop for any reason but a wait, and what a person may press |
| #1248 | the hold's turn in `apps/desktop/src/daemon/daemon-prerequisites.ts`, which starts a chain once the work it is built after merged or was taken out of the plan | #1987 | this work changes only what a refused start there stores. Left to #1248: the hold itself, its sentence and the control. A chain its control frees while the request still waits then rests on the request, with nothing more to build |

#1641, #1266, #2004, and #879 with #1681 change no file or rule of this work, by their issues. Of release 0.20.0, which merges before this release, #1094, #1258 and #703 change other rules of `docs/architecture.md`, and #1258's hold for disk space keeps a session waiting inside a running chain, so it refuses no start.

## Operational impact

No migration, no new dependency, no new setting and no new field of the protocol or the store. The version's move is not carried here. The change of a comment under `apps/desktop/src/shared/` selects the screenshot run by `Check inputs`, and no view changes, so the work commits no shot.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. Both halves of the issue's *Done when* have a case, the parked chain and the chain the daemon's end cut, and the frame's probe met the second at 0.19.7. The build may start on the base as it stands, and merges after the tag v0.20.0 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | The issue is a defect of the chain: work that stays stopped. No capability is added | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
