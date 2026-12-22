# Implementation Plan: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Whether a run still runs is told by its folder's maker, and by the maker's own knowledge of its runs, as H1 states | A maker's id is given to another process, and what that run left goes unnamed until the id is free. | chosen: a wrong answer leaves a process running and never ends one. #1759 needs the same answer. |
| The parent still says which process an earlier run left, once the maker has said that the run ended | A leftover whose parent is another program that names no folder is not counted, as today. | chosen: #1760 takes the parent out of the question whether the run runs. Whether somebody still holds the process is another question, and without it a person's own reader of the folder is counted as a leftover. |
| A process is ended only where the group or the environment shows that the run started it | A `/bin/sh` that a run detached into a group of its own is named and goes on. | chosen: the owner's answer keeps a person's process and an untold one running, and the arguments do not tell either from a leftover. |
| Everything is read again directly before each signal, and each signal goes to one id | The ending costs up to three readings more, before each signal and after `SIGKILL`, and at most four seconds, once at a run's end and once before a second run. | chosen: the cost falls only on a run that left something. It is also what fixes #1801. |
| `SIGTERM`, the wait a stop already has, then `SIGKILL` to the same process | A leftover that starts new processes as it ends leaves those. | chosen: they are named at a later run, or ended with it where H2 shows them. |
| The ending never changes whether a run passed | A leftover that will not end stands under a passed gate. | chosen: the check's exit decides the run, and the record names the process. |
| The words of a run again keep the count and the cores of the first reading | The sentence says that processes ran which no longer do. | chosen: it explains the load the first run met, and names what was ended since. |
| How the two modules, the reading and the callers are factored, and how a case hands them readings and signals | One of two callers copies a step. | left to the build: H1 to H4 state what crosses a phase, and a round reads a copy. |
| The exact arguments of `/bin/ps` for the start and the environment, and the locale of the start | A platform prints no environment. | left to the build: such a process is then named and left, so no reader breaks on either way. |
| The bound of each program of *Scope* item 4, and a further program of the suite that the search missed | A case waits less long than it needs. | left to the build: a case that breaks fails in the phase's own runs, and #1759 reads none of the bounds. |
| A further comment or docstring of the code that states the old behaviour | A reader takes the old rule from it. | left to the build: the reader is the proofer, and the record is `trail/phases/phase-N.md` under `## What this phase found`. |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. In a case, a process whose environment is read is started with `node`, since macOS shows none for its own programs. Every case ends the processes it starts by their ids.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A run again for the machine's load counts only what ended runs left, and the documents name both kinds of run folder. *Scope* items 1 to 4, and item 9 for what they touch; H1; S1 to S3; of `## Rule changes`, the items that name `owlery-heavy-` and `run-makers.test.ts`, in both editions. | The narrow runs, files of `test:unit`. For #1760's two *Done when* items, a run on the real path: the built chain command's `gate`, against a running daemon over its load, in a temporary repository, with one real detached process of a second `gate` that still runs and one of a `gate` that was killed. The line of the run again names the second alone. For #1781's: a case that reads both sentences in the two documents of the tree. | ae214a088 |
| 2 | H1 | Owlery ends what a check's run left once the run has ended, and the record or the failure says of each process whether it was ended. *Scope* items 5, 6 and 8, and the rest of item 9; H2 and H3; S4 to S8 and S10 to S13; of `## Rule changes`, the items on the reading of the processes, on what Owlery ends and on `leftover-ends.test.ts`, in both editions; `user-flow.md`. | The narrow runs, files of `test:unit`. For #1761's second and third *Done when* items at a run's end, a run on the real path: the built chain command's `gate` in a temporary repository whose command leaves a background process and a detached `node` that names the run's folder, while a `tail` started beside it reads the run's folder. The committed record names two as ended and the third as not, and the third still runs. Then `git grep -c -e 'ends none of them' -e 'It ends no process' -e 'It ends none of them' -- apps/desktop docs` prints nothing. | 9df57ceae |
| 3 | H1, H2 | Before a check runs again because of the load, Owlery ends what earlier runs left, and the sentences of the run again name each process it ended. A leftover that a live run stands on is ended nowhere, at a run's end neither. *Scope* item 7; H4; S9, S14 and S15; of `## Rule changes`, the item on the ids of the five, in both editions. | The narrow runs, files of `test:unit`. For #1761's second *Done when* item before a second run, a run on the real path: phase 1's, with a killed `gate` that left a spinning `node`. The line of the run again and the committed record name its id as ended, and the process of the live `gate` still runs. | 7c784c7fa |

Phase 1 can merge alone and closes `#1760` and #1781. Phases 1 and 2 can merge without phase 3, and #1761 then stays open for it. No phase spawns an agent. Where the changed paths are inputs of `test:app` (`agentory/config.json`, `Check inputs`), that suite's files run too, and the screenshot run is owed by none, as long as `apps/desktop/src/daemon/chain/says.ts` stays as it is.

## Overlap with the release

Read on 2026-12-22: the six issues below, the frame of #1786 on its branch, and #1739's `frame/design.md`, which was being written.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1786 | *Code runs the order, the orchestrator judges* of `docs/architecture.md` and its Korean twin, in other paragraphs. It leaves `apps/desktop/role-bundle/agents/inspector.md` alone, and this work leaves `apps/desktop/src/daemon/chain/prompts.ts` alone. | #1786 | Its frame says the same, and its one phase is likelier to clear first. |
| #1739 | The same section, where it adds a rule and this work rewrites sentences of another | either | They meet in text alone, and the later merge keeps both. |
| #1759 | `apps/desktop/src/daemon/gate-folders-left.ts` and the reading of a maker | #1760 | It builds on H1. A folder it removes can hold processes of a killed run, and H1 reads that run as ended before and after the removal. |
| #1773 | The leftovers in `apps/desktop/src/daemon/chain-command-stages.ts`, at a signal | #1760 | It says the clause that H3 changes. Whether a signal's path also ends what it names is its own decision, on H2. |
| #1774 | None in the code: it adds a case of the same path | #1760 | It holds the path as #1773 leaves it. |
| #1801 | The reading at a stopped run's end | #1760 | Phase 2 fixes it with nothing added. Its case is S7, so the pull request that carries phase 2 can close it. |

## Operational impact

From this work on, Owlery ends processes on the machine it runs on. A command that starts a helper in its own group and means it to outlive the check, such as a local server, loses it at the check's end. A helper that puts itself into a group of its own is ended where its arguments name the run's folder and its environment shows the run, or where it descends from a process that is ended. Before a check runs again because of the load, the same holds for a helper that an earlier check or a heavy command left, once that run has ended. The record names each process that was ended. No setting turns this off, no migration is owed, and no dependency is added. The version is not moved by this work item.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | What did the reading of the frame against the issues propose? 1 proposal: 1 agree, 0 agree with a change, 0 reject. #1760 says that the maker's id tells a run "in place of the process's parent", and the frame keeps the parent for whether anybody still holds the process. The issue now says so. | The frame as the framer handed it back, in the commit that holds this row; `## Alternatives considered` | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-22 | Does the owner's answer allow ending a process that only names the run's folder in its arguments? No: it is named and keeps running, since the arguments do not show who started it. | The comment of 2026-12-22 on #1761; `frame/grounding.md` *Facts* | the owner's answer |
| 2026-12-22 | Which prefix the pull request's title takes: `feat:`, since Owlery ends processes it only named before. | #1761's *Done when* | the titles merged into the release branch |
| 2026-12-22 | Is a leftover of an ended run ended where it runs another check itself, as a daemon the command detached? No. H2 said yes in its letter. Ending it would end a live run, which the owner's answer spares, and in doubt nothing is signalled. Phase 3 builds it for both ends (S14). | `trail/phases/phase-2.md`, *What H2 leaves as it reads* | the owner's answer on #1761 of 2026-12-22, `routing.md` |
| 2026-12-22 | Do the four gaps phase 2 filled hold? Yes, and H2 now states them: the environment of a live run spares, the origin is not asked again at `SIGKILL`, a variable that stands twice shows nothing, no id below 2 is signalled. | `trail/phases/phase-2.md`, *Gaps of the frame, filled* | the same |
| 2026-12-22 | Does the run again say why a spared leftover was not ended? No. S14 asked for it and H4 has no words for it. The sentence of the run again counts the process, and the end of the run that left it had the place for a why. S14 now says so. | `trail/phases/phase-3.md` | H4 |
| 2026-12-22 | Do the five gaps phase 3 filled hold? Yes. Each spares more than the frame did, or keeps a word of what was ended, and H2 now states the first four. The fifth keeps H4's words in a first run's failure where a signal was sent or refused. | `trail/phases/phase-3.md` | the owner's answer on #1761 of 2026-12-22 |
| 2026-12-22 | Is what Owlery ended said where the daemon closes or a signal ends a pane's `gate` meanwhile? Yes, both here and not in #1773: the owner asked for a record of each one ended, and S10 had left that out. The daemon says it in its log, the pane on its error output before the signal is raised. #1773 then rewrites the pane's half with the rest of the signal's path. | `trail/rounds/round-1.md`, findings 1 and 2 | the owner's answer on #1761 of 2026-12-22 |
| 2026-12-22 | Does the new word for a process that outlived a wait Owlery cut short hold? Yes, H3 lists it. `ended by Owlery` would be false of it. | `trail/rounds/round-1.md`, the closes | H3 |
| 2026-12-22 | Is a signal during the commit of a passed run's record answered here? No, by #1773, whose frame takes it: the whole path of a signal is built there. | the fix pass of round 1 | #1773 and S10 |
