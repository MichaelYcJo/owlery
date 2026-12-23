# Grounding: a merge a limit held goes back to the crafter

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Where git cannot merge the base into the branch of a work item" | It says that a limit rests the chain, or stops it where it names no reset, and that the merge is tried again as after any pass that made no merge. The first part decides *Scope*, Out 1. The second is the defect. |
| the same section, the rule that opens "Where a work item's merge that Owlery owes waits only for the head to hold the base's tip" | One work item of a base is brought up at a time, and nothing is merged into a work item whose merge the person keeps. The hand-over after the rest therefore goes through the watch's read, which judges both again. |
| `docs/architecture.md` *Reading usage limits*, the rule that opens "Before each stage of the daemon's chain that runs a session" | The hold's turn starts a resting chain, and "Start now" lasts one run: *Scope* items 2 and 3. |
| `docs/architecture.md` *Overall layout* | A file holds 1000 lines at most: where the decision of H2 stands. |

## Facts

- **F1. The defect stands, and what produces it is the attempt.** Executed at `8d525a3ee`: a probe on the daemon with the world of `apps/desktop/test/merge-pass-world.ts`, the 5-hour window at 95%. The chain rested on the limit. The next read stored the conflict sentence. The share was then raised so that nothing held the chain. The chain started, came to rest at the end of its route with "Pull request #1 is open.", and two more reads handed nothing to the crafter. `apps/desktop/src/daemon/daemon-bring-up.ts` keeps the attempt at each start it makes, and only a person's start of the chain clears it. A pass the limit stopped and a pass that failed leave the same attempt.
- **F2. The store already tells the two apart.** `apps/desktop/src/daemon/daemon-chain-run.ts` stores `rested` with `waits` as `usage` for a stage a limit held or ended, and `stopped` for every other end. The bring-up is already given the stored chain of a work item. The mark is kept across a daemon's restart.
- **F3. To forget the attempt is not enough.** Executed: the same probe with the attempt never kept. While the limit held, each read of the watch started the chain, merged, took the merge back and rested again: four runs in all by the end of two reads the probe asked for. The watch passes over a work item only while its chain runs.
- **F4. A daemon that starts during the rest makes such a run today.** Executed: the chain read `running`, then `rested`, before any reset, since the attempt stands in memory alone.
- **F5. "Start now" does not reach the merge, and forgetting the attempt does not change that.** Executed, with the attempt kept and with it never kept. The press started a run that found the records cleared and ended. The read after it handed over nothing in the first probe. In the second it started another run, which the limit held again.
- **F6. The plan holds together.** Executed: a sketch of *Scope* items 1 to 3 in a clone. No run started during the rest, and none after a restart. After the hold went, one read handed the merge over once, and after a "Start now" at 95% too. A pass that then failed kept its attempt, and the conflict sentence came back.
- **F7. A file the ended pass left stops the second pass.** Executed on the same sketch: the first pass wrote `meeting.txt` and the limit ended it. The take-back of the merge left the file. The start allowed it as a draft, and the second pass resolved the conflict and committed the merge. The chain then stopped, since "the worktree holds a change no commit holds outside the work item's directory, at meeting.txt". The prompt had named no file. The prompts of the fix pass and of the build name such drafts already (`apps/desktop/src/daemon/chain/prompts.ts`).
- **F8. Git refuses to take back a merge in which a staged file was edited again.** Executed: `git merge --abort` exits 128 with "Entry 'f' not uptodate". `apps/desktop/src/daemon/take-base.ts` then refuses the chain's next start with git's words. No limit is needed for it: *Scope*, Out 3.
- **F9. The two docstrings of the issue's comment are false as it says**, and the docstring of `runChain` says the same a second time, where it lists what ends a run. `apps/desktop/src/daemon/daemon-chain-stage.ts` stops the chain where the limit names no reset time.
- **F10. Sizes.** Executed, `wc -l`: `apps/desktop/src/daemon/daemon-chain-run.ts` 979, `apps/desktop/src/daemon/daemon-pull-request.ts` 957, `apps/desktop/src/daemon/daemon-chain-start.ts` 704, `apps/desktop/src/daemon/merge-pass-stages.ts` 283, `apps/desktop/src/daemon/daemon-bring-up.ts` 210, `apps/desktop/src/daemon/base-bring-up.ts` 201, `apps/desktop/src/daemon/usage-hold.ts` 141. The limit is 1000 (`scripts/file-sizes.mjs`). The work needs no line of `daemon-pull-request.ts`, which takes `held` from the bring-up as it is given.
- **F11. The watch waits 30 seconds, or 5 minutes for a pull request at rest, between two reads** (`apps/desktop/src/daemon/github.ts`). That bounds how long H1 can stand after the chain has started.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Forget the attempt where the pass ends on the hold, and nothing more, as the issue proposes | The watch starts the chain at each read until the reset. | F3. |
| Forget the attempt at the end of the run | The same result as at the next start, once item 1 holds the watch back. | It needs a new act passed into `apps/desktop/src/daemon/daemon-chain-run.ts`, which stands 21 lines under its limit. |
| The chain's start after the rest takes the base itself, with no read of the watch between | The base moved during the hours of the rest, another work item took the turn, or the person took the merge back, and the old base is merged all the same. | The watch's read judges all three again. |
| A new mark in the stored chain that a merge waits | An earlier build does not know the mark, and it can disagree with the state beside it. | F2: the store holds the fact. |
| The conflict sentence of today, with the time of the reset added | It still says that the merge is the person's. | False while the merge goes back by itself. |
| "Start now" keeps its one run | The person presses, the chain runs and ends, and the merge waits for the reset all the same. | F5. |
| "Start now" lasts until a session has run, over any number of runs | A press whose run found nothing to do lets a run days later pass the limit. | One further run is what the merge needs. |
| Owlery removes the files an ended pass left | A case or a resolution the crafter wrote is lost. | Owlery deletes no work, and the other passes are told of such files. |
