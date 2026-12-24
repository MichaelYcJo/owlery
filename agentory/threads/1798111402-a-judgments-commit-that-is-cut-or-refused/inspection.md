# Inspection: 1798111402-a-judgments-commit-that-is-cut-or-refused

## Claims re-run

Each run below was `node scripts/test-in-electron.mjs <files>` in `apps/desktop` of a clone of its own at the audited commit. The clone's `git status --porcelain` was empty before the first run and after the last.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of S10 and S11 (#1942) are red on the code before the change | `trail/phases/phase-1.md` *What this phase found* | `apps/desktop/src/daemon` as the base holds it, over `test/chain-judgment-cut.test.ts` and `test/chain-judgments.test.ts` | holds: both S10 cases and each S11 case fail, on the blocks the refused commit took out, on a second ruling, or on the missing decision that the rounds do not converge |
| The cases of `chain-route-left.test.ts` are red on the code before the change | `trail/phases/phase-2.md` *What this phase found* | the same run, over `test/chain-route-left.test.ts` and `test/stages-before-build.test.ts` | holds: S1 to S6, S8 and S14 fail, and so do the cases of a judgment an earlier run left |
| Without the call of `commitLeftRoute` in the chain, S1, S2, S3 and S4 fail | `trail/phases/phase-2.md` *What this phase found* | `(await commitLeftRoute(...)) ??` made `null ??` in `daemon-chain-run.ts`, over `test/chain-route-left.test.ts` | holds: S1, S2 and S3 time out on the chain's rest, and S5, which a later commit added, fails too; 5 of the 8 cases fail |
| S6 fails where a cut chain is not told from a parked one | `trail/phases/phase-2.md` *What this phase found* | `"cut"` made `"parked"` in `daemon-chain-start.ts`, `-t S6` | holds: the chain never rests `parked` |
| The second read in the turn, the refusal of an edit and the look step are each held | `trail/phases/phase-2.md` *What this phase found* | each taken out of `stages-before-build.ts` alone, over `test/stages-before-build.test.ts -t "one an earlier run left"` | holds: one case fails for each, on the edit committed or on the step missing |
| The comparison of the bytes and the lines of the head's judgment that are kept are each held | `trail/phases/phase-2.md` *What this phase found* | `=== worktree` made `!== null`, and `[...kept, ...chosen]` made `chosen`, in `route-left.ts`, over `test/route-left.test.ts` | holds: a person's edit reads as a judgment under the first, and a judgment made again reads as an edit under the second |
| Only a cut chain rests `parked` on its open questions | `trail/phases/phase-2.md` *What this phase found* | `from === "cut" && (` made `(` in `chain-restart.ts`, over `test/chain-restart.test.ts` | holds: the case fails with `parked` where `stopped` is expected |
| The take-back of a decision whose step was not written is held (S12) | `trail/phases/phase-1.md` *What this phase found* | `if (write.withdraws)` made `if (false)` in `record-judgment.ts`, over `test/judgment-records.test.ts` | holds: the S12 case fails, with nothing taken back |
| `owed` in a pane names a left judgment, and refuses over a person's edit | `trail/phases/phase-3.md` *What this phase found* | the return of `left` taken out, and the refusal of `leftRoute` caught, in `chain-command-stages.ts`, over `test/chain-route-left.test.ts -t "in a pane"` | holds: S8 fails under the first and S14 under the second |
| The new sentences of the pane's document are held | `trail/phases/phase-3.md` *What this phase found* | `holds none of them, since it hands you no role` made `holds them` in `role-bundle/skills/inspection/SKILL.md`, over `test/role-bundle-texts.test.ts` | holds: the bundle's case fails on that sentence |
| Each row of `## Removes` is gone | `frame/design.md` *Removes* | `git grep` for `takesBack`, and for the words on a failed commit that takes a judgment back or asks it again, over `apps/desktop`, `docs` and `scripts` | holds: `takesBack` stands only as the parameter for a merge handed to the crafter, and no sentence the search reached states the removed rule; the search on the rule's words is a sample |
| Round 2's finding 1 is fixed: the wait opens with the comment `docs/testing.md` *Waits* asks for | `trail/rounds/round-2.md` *Findings*, finding 1 | `git show f747b272b`, and `test/chain-route-left.test.ts` at the audited commit | holds: the comment opens with the words the paragraph gives and says what would land within the wait; the file passes |
| First judged clause of a small change, for `f747b272b`: a case holds what the comment says of the wait | `trail/rounds/round-2.md` *Findings*, finding 1 | `, this.turnOf(held.item)` taken out of the call in `daemon-chain-run.ts`, `-t S5` | holds: the case fails with "a commit beside the push". The commit adds a comment and changes no behaviour. The case sends the push only once the chain stands at its read, and saves the edit while the push holds the turn |
| Second judged clause of a small change, for `f747b272b`: no format another program reads changes | `trail/rounds/round-2.md` *Findings*, finding 1 | `git show --stat f747b272b` | holds: outside the records it adds one comment line to a test file |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1941: a chain cut there goes on at the next start with no hand of a person, held by a case | `apps/desktop/src/daemon/stages-before-build.ts#commitLeftRoute`, its call in `apps/desktop/src/daemon/daemon-chain-run.ts`, and S1 and S2 of `apps/desktop/test/chain-route-left.test.ts` | holds: the next daemon commits the judgment once and starts no session of the orchestrator. Where the judgment asked the person its batch's questions, the chain rests `parked` and the answer starts it (S6) |
| #1941: an uncommitted change of `routing.md` that a person made is still not overwritten | `apps/desktop/src/daemon/route-left.ts#routingLeft`, the second read in `#commitLeftRoute`, and S4, S5 and S14 | holds: the commit of a left judgment never writes the routing. A change that reads as a person's stops the chain, and an edit of a judgment's own values is committed as the person left it, which both editions of `docs/architecture.md` and the changelog state |
| #1942: a word given on a block whose commit then fails is kept, or the person reads that it was not taken, held by a case | `apps/desktop/src/daemon/record-judgment.ts#recordJudgment`, and the two S10 cases of `apps/desktop/test/chain-judgment-cut.test.ts` | holds: the blocks stay with the reversal or the mark, and the next run commits them and asks nothing again |

## Notes

No note.

```aicd
target: d41eb61b78f0087453c45f1dd1ef1e88da613234 against 82dc3c8a2d046c41c93974daf3644eeca329eb9c
confirms: round-2#1
Verdict: cleared
```
