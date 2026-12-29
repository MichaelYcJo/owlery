# Implementation Plan: a stop ends the daemon while a git read hangs (#2156)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The stop has a bound of its own, and the process ends there | Something the daemon still held in memory at that moment is lost, as at a crash | chosen: the wait with no bound is what keeps the process alive (`frame/grounding.md` F4), and no list of repaired reads rules out the next thing that hangs. The bound is 10 seconds, the sum of the 3 for acts that write, 2 for a healthy read, 2 to the SIGKILL and 3 for the acts to end |
| The reads that still run are ended before the bound, and each act ends as one whose git failed | A healthy read of a very large repository, still at work 5 seconds after the stop, is refused. The person presses again after the start | chosen: the acts then take back or keep what they do at every failure of git, and no git is left behind. The acts own that path already (`frame/grounding.md` F9) |
| A git that deletes a worktree's files puts the bound off, within its own limit | A removal that hangs keeps the process for up to 10 minutes. It is a row of *Cases left out* | chosen: a removal cut in the middle leaves a folder that no git command removes, and the rule of `docs/architecture.md` *Overall layout* keeps git from being ended there. Its limit bounds the wait |
| The bound stands in `apps/desktop/src/daemon/stop-limit.ts`, and `apps/desktop/src/daemon/main.ts` calls it for every stop | None found | chosen: every way a stop comes passes there, and the subject is a new one |
| The app waits 15 seconds for the process to be gone | A person who quits completely while something hangs waits up to 10 seconds, where the app said after 5 that it had failed | chosen: the app's wait has to outlast the bound, or it reports a failure that is none. The 5 seconds between them hold the time a loaded Mac takes to see a process gone |
| `ensureDaemon` keeps its wait of 10 seconds | A person who opens Owlery just as an idle exit begins, with something in it that takes the whole bound, reads that the background process does not answer. Opening Owlery again works | chosen: a stop with only reads to end leaves the folder within 7 seconds. A longer wait would delay the sentence for each daemon that does not answer for another reason |
| One start of git for every read of an act, with the limit of ten minutes | A read that a repository needs longer for is refused. None is known, and the reads that have the limit already are the longer ones | chosen: a read that hangs with no stop holds its worktree's turn until the daemon ends, and the class is the issue's own (`frame/grounding.md` F3) |
| The settle's reads wait for git, for the daemon and for the command alike | A caller that is not changed reads a promise as a value. The typecheck finds it in `apps/desktop/src`, and the cases of the settle in what the type check does not cover | chosen: while a read holds the thread no bound inside the daemon can act (`frame/grounding.md` F8) |
| `/bin/ps` keeps no limit of its own | A `ps` that hangs with no stop holds the act that asked | chosen: it reads no folder of a repository, and the bound ends the process over it |
| How the process ends itself where `process.exit` does not end it | `frame/grounding.md` F5 | left to the build: S12 holds the result, and nothing reads the way the process ended (`frame/grounding.md` F10) |
| How the bound learns which git and which `gh` still run, and which of the gits deletes | An end that leaves one behind, or cuts a removal | left to the build: S10 and S13 hold both results, and no other program and no later phase reads how |
| The words of the log's line | None | left to the build: S15 holds what it says, and no program reads the line |
| Whether the copying of a creation's paths is ended as a process or between two paths | A copy of one large folder outlasts the stop's bound and leaves a part of it in the staging folder | left to the build: S7 holds the result, and a later setup clears a staging folder that an ended daemon left |
| The interface of `apps/desktop/src/daemon/stop-limit.ts` and the options by which a case shortens its times | A case waits the full bound | left to the build: phase 2 and phase 3 start git through H2 and do not call the module |

## Phases

Phase 1 is a part that can merge by itself: it holds the issue's case and every read that does not hold the daemon's thread. Phases 2 and 3 are the second part. The issue closes with the second part, because a settle's read is a git read of an act too.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A stop ends Owlery's background process within ten seconds while a git hangs, and Owlery opens again. *Scope* items 1, 2 and 3, and their part of item 6. H1, S1 to S17. The first, second, fourth and fifth row of `## Rule changes`. R1 and R2. The first row of `## Removes`. `user-flow.md`, and the release note's entry. | `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; in `apps/desktop`, `node scripts/test-in-electron.mjs <files>` with the files the phase changes and those `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, its new and changed cases of the layers `process`, `daemon`, `pty` and `app` once more under `OWLERY_TEST_SLOW=1`. On the real path, for both *Done when* items: the case of S1, which starts the built daemon through the app's own `ensureDaemon`, hangs the real git on a named pipe, stops the daemon through the app's own `stopDaemon`, and starts the next one on the same run folder. It is red at the commit read (`frame/grounding.md` F1, the run `pipe`). It needs no agent and no other platform, so the build runs it | 1061cca0d |
| 2 | H1, H2, and the merge of #314's first pull request | A git read that hangs while Owlery runs is ended at its limit, and the act that waited is refused with git's words in place of waiting for good. *Scope* item 4 but for `apps/desktop/src/daemon/earlier-releases.ts` and the starts of `apps/desktop/src/daemon/settle.ts` that hold the thread, and its part of item 6. S18. The third row of `## Rule changes` but for its words on the thread. R3. | The commands of phase 1 over this phase's paths. On the real path: a case that pushes with the real git hanging as in S1 and a shortened limit, reads the refusal, takes the pipe away and pushes again. The build runs it | |
| 3 | H1, H2, and phase 2 | A settle, or a release that closes, whose git hangs holds up nothing else, and a stop ends the background process then too. *Scope* item 5, the rest of items 4 and 6. S19 and S20. The rest of the third row of `## Rule changes`. R4. The second row of `## Removes`. | The commands of phase 1 over this phase's paths, `apps/desktop/test/settle.test.ts` and `apps/desktop/test/settle-removal.test.ts` among them. On the real path, for both *Done when* items where the read is a settle's: the case of S19, with the built daemon and the real git, red at the commit read as the run `shallow` of `frame/grounding.md` F2 shows; and `pnpm run settle` of `apps/desktop` with its reading flags in a clone of this repository, whose print is compared with the base's. The build runs both | |

## Overlap with the release

Read on 2026-12-30, from the branches on `origin`, the committed frames and the hand-over of the release on #314.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #314, its first pull request (phases 1 and 2 of its frame; phase 1 is built on its branch) | The starts of git in `apps/desktop/src/daemon/bounded-git.ts`, `apps/desktop/src/daemon/worktree-snapshot.ts` and the modules of *Scope* item 4, to which it adds what keeps the repository's hooks from running; other rules of `docs/architecture.md` *Overall layout* | #314 | It changes the arguments of those starts and this work changes how they are started, so the later of the two writes each start once more. #314's is built. Phase 1 of this work can be built beside it, and meets it in the two modules named first alone. Phases 2 and 3 start from its merge |
| #2049, its second pull request (phases 2, 4 and 5) | The rule of `docs/architecture.md` *Overall layout* that opens "A daemon that is not at work stays while a check runs", in both editions. It writes the waits for a merge and a release, and this work the sentences on the stop | #2049 | It is being built. Neither reads the other's code: it decides when a stop begins, and this work how long one takes. Where phase 1 of this work is cleared earlier it merges first, and the other takes one merge of a paragraph |
| #2048, its second pull request (phases 1 to 3) | `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/daemon/settle-removal.ts`, whose words on a decision's states it changes | #2048, before phase 3 of this work | Phase 3 changes how nearly every read of `apps/desktop/src/daemon/settle.ts` is called. The words are easier to keep in a change made after them. Phases 1 and 2 do not wait for it |

#2037 (its phases 3 and 4), #2028, #1469 (#2167) and #2109 with #620 and #2170 were read too. None changes a file of *Scope* items 1 to 5. #2028's phases 4 to 6 add a checkout that Owlery makes and removes. A `git worktree remove` of it is a git that deletes, as H1's (d) has it.

## Operational impact

- The first start after the update can still meet a daemon of the earlier build, whose stop has no bound (*Cases left out*).
- No setting, no dependency and no stored format changes.
- The version move of the release is not carried here.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-30 | What did the reading of the frame against the issue propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame as its first commit holds it; `frame/grounding.md` F1 to F8 | the plugin's `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-30 | How is each case left out decided? The removal of a worktree and the daemon of an earlier build are deferred, as their cells say. The folder that does not answer the daemon itself stays `open` for the finding round, since the issue names a network folder that is gone; #2173 holds it with the quit that says nothing of such a daemon | the cells on the base and on the built work; no mechanism inside the process ends it, and no run has shown whether a signal does | the same document, *Each case left out is decided before the build* |
| 2026-12-30 | In which parts does the work merge? Phase 1 in a pull request of its own, then phases 2 and 3, which finish #2156 | `frame/plan.md` *Phases* | `CLAUDE.md`, *A unit of work stays small enough to finish* |
