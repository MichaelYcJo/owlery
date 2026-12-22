# Implementation Plan: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A signal's path ends what the run left, by the rule of a run's own end | A person who interrupts waits up to about four seconds more where a process stays. | chosen: the run has ended, so the owner's answer on #1761 allows it, and these are the processes likeliest to stay. It changes what leaves them (`frame/grounding.md` *Facts*). |
| A second signal ends the command at once, as today, and the first line says so | The person who presses twice reads no names, and the processes and the folder stay. | chosen: the person decides how long to wait, and a later run meets what stays. |
| The ending comes before the folder's removal, and H2 before the end by the signal | A `SIGKILL` that follows soon leaves the folder, which today is gone in a moment. | chosen: it is the order of every other end of a run, and #1759 and the gate's own removal take such a folder. |
| One run's leftovers are read and ended once, and a signal does not cut an ending under way | The signal's path and the run's own end each start one, and signal or name a process twice. | chosen: it replaces S10 of #1760's frame for a pane alone. |
| From the first signal on, a failed write of the error output ends nothing | A failure of the output goes unsaid. | chosen: nobody is left to read it, and the path's effects count. |
| S2 sends its signals while the runner waits for its turn | A fault in how signals go on to a running command is not seen here. | chosen: #1774 asks that the command ends by the signal, and only there it does. |
| S1 also reads that the check's command has ended | The case reads one more state. | chosen: another gate on the machine can remove the folder, and the case would pass with the hand taken out. |
| How the run's own end and the signal's path share the one ending, and where the line of H2 is composed | One of the two paths copies a step. | left to the build: S4 to S8 hold what a person sees on either way, and a round reads a copy. |
| The rest of the words of the line said at the signal | A person reads other words. | left to the build: S10 fixes the facts it states, and no program reads it. |
| The check's command, the leaving programs and the waits of the new cases | A case waits longer than it needs. | left to the build: S3 bounds what they may do, and the phase's own runs show a case that breaks. |
| A further comment or docstring that says what a signal does | A reader takes the old rule from it. | left to the build: the reader is the proofer, and the record is `trail/phases/phase-2.md` under `## What this phase found`. |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Real signals sent to the built chain command show that `gate` and `run` each remove their run's folder and end by the signal. *Scope* item 1; H1; S1 to S3. It changes no source and no document. | The narrow runs, with the file of H1 of `test:app`, which is itself the run on the real path for #1774's one *Done when* item. The case of S1 is seen red with `signals` taken out of the entry's hand in `apps/desktop/src/daemon/chain-main.ts`, and the case of S2 with `signalTarget` taken out, each by `agentic mutate` over that file. | d9752eaf5 |
| 2 | H1, and the merge of #1760's work item with the parts that close #1760 and #1761 at a run's end, taken by merging the base | A pane's gate ended by a signal ends what its run left and says what became of each process before it ends. *Scope* items 2 to 5; H2; S4 to S10, S7b and S7c among them; `## Rule changes`, both editions; `user-flow.md`. | The narrow runs, files of `test:unit` and `test:app`, with the cases of phase 1 unchanged and green. For #1773's two *Done when* items, a case in the file of H1: the built `gate` in a temporary repository, whose command leaves a process that ignores `SIGTERM` and a detached `node`, gets a real signal, and its error output holds H2 with both as ended before it ends by that signal. The same file holds the second signal of S10 and the closed error output of S9 with the built program. | 781f90a61 |

Phase 1 is built at once. It can merge alone and then closes #1774. Phase 2 closes #1773. No phase spawns an agent, and none needs a platform the build lacks. The inputs of `test:app` (`agentory/config.json`, `Check inputs`) change in phase 2.

## Overlap with the release

Read on 2026-12-22: the issues below, and the frame of each on its branch where one stood. #1759's was read as its framer was writing it.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1760, with #1781 and #1761 | `apps/desktop/src/daemon/chain-command-stages.ts`, the case that *Removes* of `frame/design.md` names, and the paragraph of the broad gate with its `check:` line in `docs/architecture.md` and its Korean edition | #1760, before phase 2 | Phase 2 calls what that work adds and says its items. Phase 1 meets none of it, so it leaves the `check:` line to phase 2. |
| #1759 | The docstring of `gate` in `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/chain-command-own-ends.ts`, which S2 reads, and the same section of `docs/architecture.md` | either | They meet in text, and the later one merges the base. That work also has other runs remove a dead runner's folder, which S2 allows for (`frame/grounding.md` *Facts*). |
| #1739 | The same section of `docs/architecture.md`, in other paragraphs | either | They meet in text alone. |

#1755's group and #1800 with #1816 do not meet this work: they change other cases, and #1800 changes another section of `docs/architecture.md`.

## Operational impact

An interrupt, a `SIGTERM` or a `SIGHUP` to a pane's gate takes up to about four seconds longer than before where the check's command left a process that does not end at `SIGTERM`. A second one ends the command at once. A program that a check's command starts and means to outlive an interrupted gate is ended with it, by the same rule as after a gate that ran to its end. No setting, migration or dependency is added. The version is not moved by this work item.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | What did the reading of the frame against the issues propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. #1773's *Done when* items stand in S4 to S6 and H2, #1774's one in S1 and S2. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-22 | Does phase 1 merge alone? No: one pull request takes both phases, titled `fix:`. | A second pull request of one work item is refused (#1824), and phase 2 waits for #1760 alone. | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-22 | What does #1760's review leave to phase 2? Its fix has a pane's `gate` say what Owlery ended before a signal ends it, by a small wait of its own, and leaves a signal during the commit of a passed run's record unanswered. Phase 2 rewrites that path and takes the rest in (S7b). | #1760's `trail/rounds/round-1.md`, finding 2 | the owner's answer on #1761 of 2026-12-22 |
| 2026-12-22 | Is what was ended said where a second signal cuts the ending? Yes (S7c). Phase 2 makes the wait up to four seconds and tells the person a second signal ends it, so the gap #1760 leaves for milliseconds would be met by hand here. | #1760's `trail/rounds/round-2.md` *Not judged* | the owner's answer on #1761 of 2026-12-22 |
| 2026-12-22 | Where does the rule on whom the count of earlier leftovers leaves out stand in full? Phase 2 writes it into both editions of the paragraph it edits: each process whose arguments name a path inside the folder of a run that still runs, each process that the maker of such a run started, and what descends from either. | #1760's inspection, which cleared "less the processes of a run that still runs" as true and short | `apps/desktop/src/daemon/gate-leftovers.ts` as merged in #1834 |
| 2026-12-23 | Where does the build depart from H2, S7, S7b and S7c of `frame/design.md`, whose text stays as it was framed? The pane prints up to three lines and not one. Before `SIGTERM` goes out, or at the signal where it had gone out by then, it says `Owlery sends SIGTERM to <n> processes the run left: <items>.`, and the same line with `earlier runs left`. H2's line then says what became of each. An ending of what earlier runs left that has begun goes on to its end and is said; one that has not begun does not begin. A signal during the commit of a pass waits for no commit, and names the processes also where the commit stands. Review judged the build right in each. | `trail/rounds/round-1.md`, finding 2 | S7c, and *Scope* item 3 |
| 2026-12-23 | What did the build change that `## Rule changes`, `## Removes` and *Scope* item 2 of `frame/design.md` do not name? In both editions of `docs/architecture.md`: the sentences on a signal while Owlery ends processes now speak of the daemon alone; each process is named before its `SIGTERM` or at the signal; an ending that has begun, and one that is over before the record is committed, are said; whom the count of earlier leftovers leaves out stands in full; and the `check:` line also names `apps/desktop/test/chain-command-run-end.test.ts`. Removed too: the case of `apps/desktop/test/chain-command-gate-leftovers.test.ts` "of earlier runs that Owlery ended are named too where a signal ends the command…", whose promise that no `SIGKILL` follows for what earlier runs left is reversed by the case in its place. The ending stands in `apps/desktop/src/daemon/chain-command-run-end.ts`, with a test file of its own. | `trail/rounds/round-1.md`, finding 3 | the documents and the code at `26d5415ca` |
