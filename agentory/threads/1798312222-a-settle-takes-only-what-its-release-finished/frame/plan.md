# Plan: a settle takes only what its release finished

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Read the earlier releases from what the commit shares with the release tags (H1) | A hotfix tagged on the default branch that ships a directory still on the release's branch takes that directory out of the release | `chosen`: such a directory did ship in that tag, and every merge method and a cut branch read right (`grounding.md` *Facts*) |
| Replace the reader `newestTag` by a module of its own, against changing its git command in place | Two readers of tags could stand beside each other | `chosen`: the rule has three git reads and a set of trees, `settle.ts` answers for rows and directories, and the old unit goes (`## Removes` of `design.md`) |
| Keep a directory by the plan's `Status` cells (H2) | A finished phase whose cell nobody filled, or filled with other words than H2 takes, keeps finished work at each settle, with words that say how to end it | `chosen`: the plan names a part before its branch stands, and keeping too much loses nothing, so a cell closes a phase only by a commit's id, `deferred #<issue>` or an opening `done` |
| Name a part no phase names by an open row of the closing memo with an opening of its own (H6) | A builder who writes no row merges the first part on a route that has neither a round nor an inspection, and a settle removes the directory | `chosen`: an open row keeps the directory at the base already, the builder of every route writes the memo, and the opening lets code tell such a row, so a settler is not handed work under way and the release that finishes it judges it |
| The inspector withholds where a part is named nowhere, and does not write a record note | An inspection is spent again after a one-line mend of the memo | `chosen`: the settle removes the record otherwise, and the inspector is the one party that stands before each merge the chain makes |
| Add H3's row in the reader that gives a directory its other rows | A caller that wants the rows of `decisions.md` alone would get one more | `chosen`: the removal and the close must read one rule |
| The release that finishes a work item judges it (H4) | A first part's rules reach the policy documents a release or more late | `chosen`: `grounding.md` *Alternatives dropped*, the row on each part's rules |
| The part's ceiling as a number of the record (H5) | A reader of the prompt sees a ceiling of 10 and looks for the 6 of the documents | `chosen`: the round and the ceiling a sentence names are then of one count, and a pane's session reads both from one step |
| Take the settlements and the rulings of an earlier part out of the count with the rounds | None found | `chosen`: they are the same fault, and `standingOf` already reads the base |
| Leave a chain of findings running across parts | A later part's first round can end the rounds where a finding of the earlier part comes back a third time | `chosen`: a finding that came back is the same finding, and a fix that failed twice is what the rule is for |
| Leave the judgment of convergence asked from round 2 of the record | A later part's first round is judged, which costs one session of the orchestrator | `chosen`: the judge reads the earlier rounds too, and the judgment stops nothing by itself |
| The wording of H3's row past what H3 fixes, and the test files a case stands in where `design.md` names none | None | `left to the build`: a person and #2023 read the facts H3 names, whatever the words around them |
| How a plan's table is read beside `readPhases` | None | `left to the build`: H2 fixes the answer, and no other program reads the way to it |
| How the count of H5 travels from the standing to its readers | None | `left to the build`: H5 fixes the count, and it stays inside the daemon |

## Phases

A phase ends within one spawn of the crafter. Phases 1 and 3 share `settle.ts`, and phase 3 reads what phases 1 and 2 leave, so it comes after both. Phase 4 shares no file of code with the others and can be built beside them or merged alone.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* item 1: H1, S1 to S6, the rows of R1, the first row of *Rule changes* and the removal | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, with `TMPDIR` as `docs/testing.md` *The runs of a work item* gives it, the files of a layer the sandbox refuses left to the broad gate as rows of `gaps.md`; `pnpm run typecheck`; from the top, `node scripts/documents-check.mjs`. The promise is #1744's first *Done when* item, and its real path is the daemon: the case of S1 in `apps/desktop/test/daemon-release-settle-judgment.test.ts` starts the daemon on a clone git made and reads what the settler is handed. No run is left to the orchestrator | 2d40721bc |
| 2 | nothing | *Scope* item 5: H6, S23 to S25, the rows of R4, and the rules of *Rule changes* on naming a later part, on its opening and on the inspector | The commands of phase 1 for this phase's paths, the files on the role bundle's texts among them. The row's way through the chain is held on the real path by the case of S23 in `apps/desktop/test/chain-memo.test.ts`, which runs the daemon's chain on a memo that holds it. What a role does under the new sentences is held by the cases on the texts alone: a run that starts a role would show one model's one answer | 7308e0525 |
| 3 | H1, H6 | *Scope* items 2 and 3: H2, H3, H4, S7 to S14, S21 and S22, the rows of R2, and the rules of *Rule changes* on what a settle keeps, on which release judges a work item in parts and on the settle command | The commands of phase 1 for this phase's paths. The promise is #2010's first *Done when* item, on the real path by the cases of S7 and S8 that start the daemon and read the commit it makes. No run is left to the orchestrator | 9203e718f |
| 4 | nothing | *Scope* item 4: H5, S15 to S20, the rows of R3, and the rules of *Rule changes* on the ceilings | The commands of phase 1 for this phase's paths. The promise is #2010's second *Done when* item, on the real path by the case of S15 that runs the chain command, as a pane's session calls it, on a history of two parts, and by the case that runs the daemon's settlement. No run is left to the orchestrator | efe25a5d9 |

## Overlap with the release

Read on 2026-12-27 in the frames of the release's other work items, uncommitted in their worktrees, and for a work item with no frame of its own in the words of its issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2054, #2055, #2050 | `apps/desktop/src/daemon/chain/standing.ts`, `chain/step.ts` and `daemon-chain-run.ts` of the folder above: that work changes which base each reader of the standing takes, and phase 4 adds one reader of it | #2055, where both are ready together | H5 reads the base's commit the standing names, so it takes that work's correction with no change; the other way round, that work has one reader more to find. `daemon-chain-run.ts` has few lines left under the limit, and both works put their new subjects in modules of their own |
| #2015, second part | `apps/desktop/src/daemon/chain/settlement.ts`, in other units: that work changes what a `follow-up` answer holds, and phase 4 which rounds are settled. `apps/desktop/role-bundle/agents/inspector.md`, in another rule | either | Its record is the real instance of S7 between its parts and of S13 after them |
| #2021, #2022 | `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* and `apps/desktop/role-bundle/skills/code-review/SKILL.md` *Two stages, in order*: that work rewrites the clauses on a pane where no step is written, one of them in the item on the opening `the person`, and phase 2 adds an item and a sentence beside them. No file of code | either | The clauses are apart, and the later of the two merges the base |
| #2013 | `apps/desktop/src/daemon/settle.ts` reads the questions and steps it carries into the base, and it changes nothing there | either | No line is shared |
| #2017, #2044 with #2053 | none found | either | Nothing shared |
| #2016 with #996 | none found in its frame as it stood, which was not whole; its issue names a release's stopped merge, so `docs/architecture.md`, the rule that opens "Once every work item of a release", may be both works' | either | One paragraph, and another sentence of it |
| #2023, no frame yet | H3's row, the open row of H6 and `apps/desktop/src/daemon/settle-removal.ts` | this work | It offers the act that ends a kept directory, and this work adds the kind that no act ends |
| #2065, no frame yet | `apps/desktop/src/daemon/daemon-release-settle.ts`, which makes the settle's commit from what phases 1 and 3 read | either | It changes how the commit is signed, and this work what the commit holds |

## Operational impact

None on stored state: no file of a person's changes form, no protocol field is added, and an older client shows H3's row. The closing memo's form gains one opening, and a memo written before it reads as it did. The first settle after the update may keep a directory it would have removed, and hands a settler fewer directories.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame as the framer first handed it back, before its first commit; this commit holds it with the fold of the row below | "`skills/implement/frame-reading.md` *The frame is read against the issue at the spawn*" |
| 2026-12-27 | Which cases left out are built? One: a later part that no phase of the plan names | a settle would remove the directory of work not finished, which is the harm #2010 names; the framer folded it as a row of gaps.md with an opening of its own, H6 and S22 to S25 | "`skills/implement/frame-reading.md` *Each case left out is decided before the build*" |
| 2026-12-27 | Does S25's limit stand, that on a route with neither a round nor an inspection only the text tells the builder? | yes: no record says there that a part was left out, so no program can read it, and such a route is chosen for work small enough to have no parts | the issue's first *Done when* item |
| 2026-12-27 | Do the gaps phase 2 filled stand as folded into the frame? | yes: `trail/phases/phase-2.md` states each with its grounds, and four of them bind phase 3. Each part of a partly closed plan that no open phase brings owes a row; an item the issue itself leaves to a later pull request owes none by ground (a); what went to an issue of its own owes none; and the case of `apps/desktop/test/build-stages.test.ts` that quotes the openings is rewritten, which R4 had as standing | H6, S22 to S25 and R4 of `frame/design.md` |
| 2026-12-27 | Which prefix the pull request's title takes: `fix:`. A settle removed the records of work whose last part had not merged, and judged another release's directories as its own | `git diff --stat origin/release/next...HEAD`: the settle, the close of a release and the count of a later part's rounds | the plugin's `skills/commit-pr-convention/SKILL.md` |
