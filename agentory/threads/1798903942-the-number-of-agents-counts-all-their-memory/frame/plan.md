# Implementation Plan: the number of agents Owlery proposes counts the memory macOS has compressed

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The agents' memory is read with `/usr/bin/footprint`, and no longer with `/bin/ps` | macOS changes what the program prints, and no agent is measured | `chosen`: resident memory lost more than a third of a working agent within half a minute, while its footprint rose (F1, F2). The published measurements and a heavy command's memory are `footprint`'s already. A reading that gives nothing keeps what was measured (S4) |
| One run reads every agent, each by its own line | A block two agents share counts for each | `chosen`: eight processes took 0.3 s in one run (F5). The cap asks for one agent's use, so a sum is not wanted, and Claude Code processes share next to nothing (F4) |
| A reading once a minute, as today | A peak between two readings is missed | `chosen`: eight agents cost about 0.7 s of one core's time each minute, a little over one hundredth of a core, and the processes read go on (F5, F7). A row of *Cases left out* holds the peak |
| The measures of an earlier build are left out, and measuring begins anew | The proposal takes 679 MB an agent until five agents are measured, so a Mac whose memory sets the number can be proposed another number for a while | `chosen`: an old figure can stand under or over the true one and nothing says which (F1, F2), and five of them alone would set the number. At 679 MB the memory sets it only where a Mac has under 1.4 GB for each performance core. #2226 took a heavy command's old figures the same way |
| `agent-memory.json` keeps its name, and its entries become objects | A program other than Owlery reads the list of numbers | `chosen`: an earlier build and this one each leave out the other's entries and say nothing, and no second file stays behind. No other reader stands in the tree |
| The word why stands in the agents' sentence of the Machine dialog, behind a field the daemon sends, and in the release note | An agent's sentence grows by one line | `chosen`: it is where the person reads the number, and a daemon of an earlier build goes on under a new window (`docs/architecture.md` *What a session survives*), for which the sentence would be false |
| A module of its own, `apps/desktop/src/daemon/footprint.ts`, for the run of the program and a process's line | A heavy command's reading, which its caller ends, loses that end | `chosen`: two subjects read the program now, as `/bin/ps` has one module for its callers. The cases of `watchMemory` hold its end |
| The comparison is published in `apps/desktop/measurements/` | The file ages | `chosen`: this record leaves the tree at the settle after the release, and the issue asks that the comparison be recorded. The file is dated, as each of that folder is |
| The names and arguments of the new module's functions and of the probe that replaces `ps`, and how long a reading of the agents may take | The limit is short on a loaded Mac, and a minute goes unread | `left to the build`: nobody outside the module's two callers reads a name, and any limit under the minute gives S4, since today's two are 5 s and 10 s and a reading takes under one |
| Each further place, outside the policy root, that says an agent's memory is resident or read with `ps` and that no search of `frame/design.md` *Statements of a rewritten fact* printed | A comment stays wrong | `left to the build`: the proofer reads which were found, in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The number of agents Owlery proposes rests on all the memory an agent holds, what macOS compressed among it, and the Machine dialog says so. *Scope* items 1 to 7, H1, H2, R1 to R4, the row of `## Rule changes` in both editions, S1 to S10. Where a new test file reaches a file of the repository by its path, its row of `scripts/suite-reads.mjs` too | `pnpm --filter @owlery/desktop run test test/machine.test.ts test/process-list.test.ts test/command-memory.test.ts test/heavy-run-memory.test.ts test/heavy-run.test.ts test/daemon-machine.test.ts test/daemon-machine-queue.test.ts test/state-file-stores.test.ts test/daemon-repositories.test.ts test/view-machine.test.ts` and each test file the phase adds; in `apps/desktop`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts` and `pnpm run typecheck`; `node scripts/documents-check.mjs`; `pnpm --filter @owlery/desktop run screenshots`, with the views `machine` and `machine-hold` opened in Night watch, dark and light, and committed. On the real path, for the first half of *Done when*: the build reads `apps/desktop/measurements/agent-memory.md` against `frame/grounding.md` F1 to F7. For the second half: the reader the daemon is given, `readMachine`, with no stand-in, over processes of the Mac that have compressed memory, beside what `footprint --swapped` gives for the same ids, each figure within a twentieth of the other. It starts no agent, reads only ids, program names and memory figures, puts no load on the Mac, and ends within a minute | 029df5d1b |

## Overlap with the release

Read on 2027-01-03: the branches of #2247, #2227, #2086, #2088 and #2163 on `origin`. None changes `apps/desktop/src/daemon/machine.ts`, `apps/desktop/src/daemon/command-memory.ts`, `apps/desktop/src/shared/machine.ts`, the Machine dialog or *Memory design* of `docs/architecture.md`, and none reads the figure, so none meets this work in a rule or a fact. Two change files in which this work rewrites a comment alone:

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2247 | `apps/desktop/src/daemon/adapters/claude.ts` and `apps/desktop/src/daemon/daemon.ts`, in other lines | either | This work changes one comment of the first and two of the second, which the later one keeps in its merge of the base |
| #2086 | `apps/desktop/src/daemon/adapters/claude.ts`, in other lines | either | As above |

`docs/architecture.md` and its Korean edition are changed by most of them too, in other paragraphs.

## Operational impact

`agent-memory.json` in the run folder takes a new form (H1). Nothing is to be done: the old measures are left out, and five agents later the proposal rests on new ones. No dependency and no setting is added. This pull request carries no move of the version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2027-01-03 | Does the frame hold what the issue asks? Yes, with nothing sent back to the framer: the comparison is recorded, the figure counts what is compressed, and the two cases left out are decided in their rows | `frame/design.md`; #2239, *Done when* | the plugin's `skills/implement/frame-reading.md` |
| 2027-01-03 | Which prefix the pull request's title takes: `fix:`. The number a person acts on rested on a figure that fell as the Mac filled | #2239 | the plugin's `skills/commit-pr-convention/SKILL.md` |
| 2027-01-03 | What does the proposal take until five agents are measured? 679 MB, or the highest measure where that is larger. Round 1 ran a Mac of large agents on which the update raises the number from 5 to 8 until an agent is read anew and, with fewer than five read, for as long. An agent that takes more than 679 MB sets the number at the first reading after it has grown that large, and no form for the old figures is kept. It departs from *Scope*, "Out, each unchanged: the 679 MB taken before five agents are measured" | round 1, finding 1, and its note on a large agent already measured | #2239, *Done when*; the core's *The rule a mechanism is kept against* |
| 2027-01-03 | Where does the dialog say that compressed memory counts? In the line that stands, "… MB an agent, compressed memory included", and in no sentence of its own, so the dialog keeps its height. H2's field stays and decides whether the words stand there | round 1, *Not judged* and its fourth answer | `docs/design.md` |
| 2027-01-03 | Do the words "compressed memory included" stand beside the 679 MB too? No, only beside a number measured here. No document says what was counted when 679 MB was measured on 2026-11-17, so beside it the words would state what nothing shows | round 1, *Not judged*; the fix pass's hand-back | `docs/design.md`; the plugin's `skills/verify/SKILL.md` |
| 2027-01-03 | Which lines of the frame does the fix pass of round 1 leave behind? *Scope* 4 and 7, "Out" on the 679 MB, S6, S8, the text of H2's sentence and the line of *User flow* on it, and in this plan the two `chosen` rows on the old measures and on the sentence. The three rows above say what stands in their place | the commits after round 1 | the order of this table |
| 2027-01-03 | Which prefix the pull request's title takes: `fix:`. Owlery proposed more agents the less memory a Mac had left | #2239; the changelog | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
