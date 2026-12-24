# Grounding: three cases that fail under load, and two of the same kind

`<scratch>` is the framer's scratch directory for this work item, outside the repository. Each probe ran one test file, or one case of it, through `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` of a clone of the commit `frame/design.md` names, on the owner's Mac on 2026-12-24, at 1-minute loads of 4 to 14 that other sessions made. No probe made a load of its own: a late answer of a stand-in stands in for one.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits*, the rule opening **A case waits on a state it can read** | *Scope* items 1 to 3: each case waits on, or holds, the state its next read needs |
| `docs/testing.md` *Waits*, the rule opening **A case that reads the daemon's record, its store or git after an act it sent** | *Scope* items 2 and 3: a case holds the stand-in until it has read, and then lets it go |
| `docs/testing.md` *Waits*, the rule opening **A limit or a bound of the suite stops a hang and names it** | *Scope* Out item 2: no limit moves |
| `docs/testing.md` *The layers*, the rule opening **A behaviour is tested at the lightest layer that can show it, once** | *Scope* item 4: a judgment of a name is a call |
| `docs/testing.md` *A case that only reads an input is a call* | *Scope* item 4: one end-to-end run for each arm, taken and refused |
| `docs/aicd.md` *A work item's directory*, the rule opening **The closing records are** | S5 and S6: the check and the daemon read one list, and `inspection-state.test.ts` is one of the files its `check:` line names |
| `docs/testing.md` *`check` on GitHub*, the rule opening **A case that fails on GitHub's runner and passes on the owner's Mac** | the `chosen` row of `frame/plan.md` on the hosted runner |

## Facts

**F1. #1707's cause, reproduced.** `executed`: a probe held the setup plan's list of the milestones in the stand-in before it noted its call, and let it go once the case had taken its count. The case failed with `expected 15 to be 14`, the count one too high, as in the issue. At its count the row still read "Asking what a hand-over's work item runs…". With a wait for the row's sentence of the setup put before the typing, the same delayed call made the case pass. The plan typed was never dropped, so the window is right.

**F2. The setup's plan is asked once at an opening of the dialog, where a row offers "Hand over"**, and its answer replaces the row's sentence. Read in `apps/desktop/src/renderer/release-dialog.ts` and `apps/desktop/src/renderer/view/release.ts`. #10 still offers it when the case runs, so the sentence comes.

**F3. #1772's cause, reproduced.** `executed`: with the stand-in's comparison for the second pull request answered 3 s late, the case A8 failed with the issue's message, `timed out after 30000 ms waiting for` the second pull request's hold. A log of the states in that run gave the order: the first chain ran at 217 ms and stopped at 771 ms, and the second work item's chain started at 3407 ms with no hold behind the first ever said. A stopped chain frees the base's turn (`apps/desktop/src/daemon/base-bring-up.ts`, and the case's own title), so the second read found the turn free. The daemon is right, and the state the case waits for had gone.

**F4. The room the case has when nothing is late.** `executed`: at full speed the hold came at 330 ms and the first chain stopped at 785 ms. Under `OWLERY_TEST_SLOW=1` they came at 1828 ms and 3899 ms and the case passed, since the slowing delays the daemon's own process and not one work item's calls against the other's. With the gate held until the case had read the hold, and the same comparison 3 s late, the case passed: the hold at 3325 ms, the stop at 3402 ms.

**F5. The watch case's cause, reproduced.** `executed`: with the second pull request's view held until the release's hold was stored, the case A10 failed at the assertion #1707's last comment names, `to include 'api repos/{owner}/{repo}/compare/rele…'`. The daemon judges a merge once before it asks GitHub about it and once after (`apps/desktop/src/daemon/daemon-pull-request.ts`). A second work item whose first judgment comes after the hold is held at once and compares nothing, which is right. The comment's run had noted three calls of the second work item and the probe's two, so the comment's run was one of the same order and not the same run.

**F6. No sign tells a case that the second work item has passed its first judgment.** Read in `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/merge-turns.ts`: after its last call of `gh` come reads of git, and then a wait for the first merge's turn to end, which the daemon tells nobody.

**F7. What #1808's case spends its time on.** `executed`, with a timer around each part: of 8.6 s, the 16 runs of the check took 5.2 s and the daemon's 16 readings 3.0 s, the copies of the world 0.1 s and the commits 0.3 s. By git's own trace, the check's runs started git 736 times, 46 a run, and one reading by the daemon started it 49 times, so the case starts about 1,500 processes one after another. Under `OWLERY_TEST_SLOW=1` the case took 22.7 s, 17.4 s of it in the daemon's readings. The issue's 31.8 s was not met again: at `887daeef4`, the commit the issue names, the case took 10.8 s here. Why that run took three times as long is `unverified`, and no run can answer it now, since the machine's state then is gone.

**F8. The same facts in less.** `executed`: a draft of S6's case, three heads each read by the check and by the daemon, took 2.7 s and, slowed, 5.8 s, beside 8.0 s and 22.7 s for the case as it stands. The draft of S5's call took 84 ms, and the check and the daemon gave one answer for each name of S5. The check's list and the daemon's are each a function of a path and the directory alone (`pr-check/skills/code-review/scripts/chain_check.py`, `apps/desktop/src/daemon/chain/step.ts`, `apps/desktop/src/daemon/chain/record-names.ts`).

**F9. The snapshot cleanup's gap.** Read in `apps/desktop/test/worktree-snapshot.test.ts`: the cleanup ends the started process first, and the filter's loop ends by itself once that process is gone. The filter can therefore end between the cleanup's question whether it runs and its signal, which then fails with `kill ESRCH`. The failure of 2026-12-24 was not reproduced.

**F10. The class, beyond the cases named.** Each case that waits for the hold behind another work item was read, found by `git grep -n behindSays -- apps/desktop/test`. In `daemon-bring-up.test.ts`, `daemon-stage-turn.test.ts` and `daemon-merge-leaves.test.ts`, the holder of the turn rests with its pull request open until the case acts, in every such case but A8. The search finds that one sentence, so it is a sample of the wider form, a state another party can end while a case waits for it.

**F11. The defects stand in the tree.** The probes of F1, F3 and F5 failed on the commit the design names, and F7 was measured on it.

**F12. Sizes.** `executed`, `wc -l`: the five files hold 386, 656, 581, 595 and 288 lines, under the guide of 800 lines of `scripts/file-sizes.mjs`.

**F13. The places that cite what changes.** `docs/aicd.md`, `docs/architecture.md` and `docs/product.md` with their Korean editions, and a comment of `apps/desktop/src/daemon/chain/record-names.ts`, name `inspection-state.test.ts` as holding the two lists to one answer. S5 keeps that true, so none of them changes.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A longer wait or case limit in any of the cases | In A8 the state has gone, so any wait runs out | It answers the symptom. What produces each failure is the case's own order (F1, F3, F5) or its count of processes (F7), which the work changes |
| #1707: count the setup's call out by its order among the calls | The plan of the version typed leaves no call of `gh`, since the daemon refuses it while another release holds the branch, so the count would show no plan the dialog dropped | What the window sends names the version of each plan it asks, so the asks for the version typed are counted there. (Amended 2026-12-24 by the orchestrator, from round 1's finding 1.) |
| A8: wait for the chain's stop alone, and drop the read of the hold | The case would pass where the second work item never waited behind the first | The title promises that the turn is freed for the other, which needs the wait seen |
| A10: wait until the second work item has passed its first judgment | There is no sign to wait for (F6), and a pause would measure time | The assertion's fact is held by S4's case, whose order the stand-in fixes |
| A10: a sign of the daemon's own for a merge that waits for its turn | Product code would exist for one case | The daemon is right as it stands |
| #1808: keep the case whole and make the check start git less often | The check is another party's script, and the daemon's half of the time stays | The count of whole readings is the case's, and each name is a judgment of a string |
| #1808: split the nine names over nine cases | Each case stays under its limit and the suite spends the same time | The machine's load comes from the processes, which stay |
| A module of its own for the new cases | A reader looks for one behaviour in two files | Each new case stands in the group of the case it was cut from, and each file has room (F12) |
| Change every cleanup of the suite that asks before it signals | A wider diff for failures nobody saw | *Scope* Out item 3 |
