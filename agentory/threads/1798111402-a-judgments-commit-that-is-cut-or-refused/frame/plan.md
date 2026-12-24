# Implementation Plan: a judgment whose commit is cut or refused stands, with what a person wrote on it

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Owlery's own uncommitted routing is told by its whole text, made again from the head's routing and the block (H1) | An edit that gives the very text Owlery would write is committed as Owlery's; the text committed is still the person's | chosen: nothing is kept beside the tree, one changed byte makes the file the person's, and what is found is never rewritten (`frame/grounding.md` F7) |
| The left judgment is committed as it stands, whatever was built since | A judgment made before the build reaches the head after it | chosen: the order already owes a second judgment on the built diff where one is due (S9) |
| The file is read again in the worktree's turn before the commit | One read more | chosen: an edit saved while the commit waited is the person's (S5) |
| What the record lacks is written with the commit, the look step with a fixed sentence | The orchestrator's words for how to look are lost in a cut between the two files | chosen: without the step, a change that takes no review would reach the person with nothing to say so. The words stand nowhere else |
| The routing is read before the orchestrator is asked, and an edit of a person's stops the chain there | An edit that the person takes back while the session works no longer lets the answer be written | chosen: an edit committed in that time moves the head, and the answer is refused then too (`frame/grounding.md` F12), so the session is paid for in vain in every other case |
| The pane's `owed` names a left judgment, and `route` commits it with no file | An earlier text a session holds names a file to hand over | chosen: no judgment is paid for that nobody reads, and `says` tells the session what to run (H3) |
| The pane's `route` commits a left judgment in place of a file it was given | The session's answer goes unused | chosen: it is the rule of the daemon's chain, and it is met only where the session held a prompt from before; the command says so (H3) |
| A cut chain whose start is refused over open questions rests `parked` | A person reads a park where today a stop stands | chosen: it is the state the same chain has when nothing cuts it, and the only one the answers start (F4, F9) |
| The take-back on a failed commit goes for every judgment | A person who rebased the branch meanwhile finds a decision in the worktree that no commit holds, as the judgment of convergence already leaves one | chosen: the word stays, one rule holds for a cut and a refusal, and a refused commit costs no second session (F6, F8) |
| The chain goes on after a refused commit from a judgment that leaves every finding to fix | With the hook still refusing, a fix pass is paid for before the next refusal, where today a judgment is | chosen: such a judgment stands from the worktree after a cut today, and the stop before it told the person why git refused |
| The commit of a left judgment of the route stands beside the writer, in `apps/desktop/src/daemon/stages-before-build.ts` | That file grows by one act | chosen: the act shares the writer's checks, turn and subject, so it is no new subject; the reading of the text is, and has its module |
| The names and arguments of the new functions, and how the chain and the command share them | none | left to the build: both callers belong to this work, and phase 3 reads what phase 2 took in `trail/phases/phase-2.md` under `## What this phase found` |
| The wording of the look step and of the sentences of H3 | none | left to the build: no program reads them, and H3 and H4 state what each says |
| Which existing file holds the cases of S5, S7, S8, S9 and S14 | A case stands where a reader looks later | left to the build: the listing of the files that read a change finds them by their imports |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. In the runs on the real path git, its hooks and the daemon are real. The orchestrator's session is the suite's stand-in, since what is held is the daemon's act after the answer.

Each phase is one crafter's spawn, and the work could merge after any of them. They stay in one pull request, since they change the same rule and the same section of `docs/architecture.md`. No run is left to the orchestrator, so no bound is stated.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A person's word on a judgment whose commit fails is kept, and the judgment is not asked again (#1942). *Scope* item 5; R1; the rows of `## Removes`; the two `change` items of `## Rule changes` | The narrow runs. On the real path: S10, a word given while a hook's refusal is still to come, and S11, both with a real hook and a next run. S12 by today's cases | 839ee737b |
| 2 | H1, H2, H4 | A judgment of the route that was cut or refused before its commit is committed at the daemon's next start, with no hand of a person, and a person's edit still stands and costs no session (#1941). *Scope* items 1 to 4 and 6; R2 and R3; the two `add` items of `## Rule changes` but for their last sentence, on a pane | The narrow runs, with the case of S4 in `apps/desktop/test/stages-before-build.test.ts` unchanged. On the real path: S2, a daemon's process ended with `SIGKILL` in the commit; S1, S3, S4 and S6 by a next daemon or a next start. S5, S7, S9 and S13 beside them | 5fc22b5ad |
| 3 | H1, H3, and the commit of a left judgment from phase 2 | A pane goes on from a left judgment with no second session, and is told of a person's edit before it starts one. *Scope* item 7; R4; the last sentence of the two `add` items | The narrow runs, with `apps/desktop/test/role-bundle-texts.test.ts`. On the real path: S8 by the chain command itself on a real repository with a hook that refuses once; S14 beside it | 837db0923 |

## Overlap with the release

Read on 2026-12-24. The frames of #1959, #1943, #1952 and #1148 were committed. Those of #1940, #1938, #1935 and #1645 stood uncommitted in their worktrees.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940 | The top of the chain's turn in `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/chain-restart.ts`, and the same section of `docs/architecture.md` in both editions | #1941 | Its frame states the same order, and this change is the smaller one. The rule on a person's word is one: no failed commit takes out a block that carries a word. The rest differs, because what the next run can find differs. A judgment's blocks stay after a refusal, since the next run finds them by their round, their findings or the inspection's run. A stage's blocks with no word go, since nothing in them says which stage wrote them and that stage runs again (H4 of that frame). That take-back names only the blocks its own commit wrote, so it leaves a left judgment's. Its finishing of a kept commit comes before this work's look for a left judgment. Its wait for a git that a killed daemon left stands where a kept commit is finished; as the later one, it also takes that wait before the commit of a left judgment, or says why not |
| #1959, with #1936 | The routing with a change no commit holds. That work commits the whole file at the top of the chain's turn where a branch's new name waits | #1941 | Its frame states the same order and writes the joint case. A name that waits makes H1 fail, since the `Branch` row differs from the head's, so the name's commit comes before this work's look, and it hides nothing that has to be taken up first: it carries the left judgment to the head, and none is asked again. What the judgment wrote into `decisions.md` stays for the next commit that carries the record. Only a cut between the two files with a name that waits loses the questions or the look step, and that work's second phase writes them, whichever commit took the judgment to the head |
| #1943, with #1953 | Other paragraphs of the same section of `docs/architecture.md` | whichever is cleared first | Its frame names no source file and no rule of this work |
| #1938, with #1948 | `apps/desktop/src/daemon/stages-before-build.ts`, where that work changes which paths the prompt of the judgment is told | whichever is cleared first | The lines differ, and no rule of one reads the other's |
| #1935, with #269 | None found. That work bounds the git the daemon starts that can run a hook, a commit among them, and gives each repository its own queue of changes | whichever is cleared first | A commit that its limit ends is a refused commit, and S3 holds for it |
| #1952 with #1961, #1645, #1148 | None found. #1148 has the broad gate read the form of `## Rule changes` above | whichever is cleared first, #1148 before its reader is wanted | Their frames name other files |

## Operational impact

None: no migration, no new setting, no new dependency and no new field. A record or a routing that an earlier build left uncommitted is read by the same rules (S13), and an earlier build reads what this one leaves as it reads its own. A pane's session that holds an earlier text of the chain reads in `says` what to run (H3).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | What the reading of the frame against the issue proposed: 2 proposals, 1 agreed, 1 agreed with a change, 0 rejected. They brought the stop before a session is paid for over a person's uncommitted change, and the pane's command `owed` that names a left judgment, into the work, which made it three phases. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-24 | Round 1's findings 1 and 3 are fixed here and read by a verifying round, and finding 2 is put off to #1959. Finding 1 takes the exception in the texts and no change of the block's form. | Finding 1: the texts this work wrote say that any change of a person's stops the chain, and one does not; the route that then runs is the person's own, so nothing is lost that a new form of the block would save. Finding 3 is a promise of S5 that no case holds at the chain's call. Finding 2: the loss needs another commit to take the judgment to the branch between two writes, the base has it too, and #1959's commit of a branch's new name is such a commit, so its second phase writes the missing questions and the look step there. | `trail/rounds/round-1.md`; the plugin's `skills/code-review/orchestration.md` |
| 2026-12-24 | Which prefix the pull request's title takes: `fix:` | A judgment that is cut or refused before its commit is no longer asked for again or lost; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
