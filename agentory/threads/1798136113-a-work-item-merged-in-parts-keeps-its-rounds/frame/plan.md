# Implementation Plan: a work item merged in parts keeps its rounds

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The check reads an earlier part's close from the round record at the commit the branch last shared with its base | A base whose own check was bypassed holds a close nobody judged, and a later part inherits it | chosen: the base is what the pull request is already judged against, the head descends from that commit and so contains the fix, and no commit has to be made or fetched |
| A held close is compared by its finding's number, its commit and its places | The finding's words are edited on the later branch and the close still stands | chosen: those three are what the check holds of a close on one branch too |
| The later part's own commits owe what commits after a last round owe | A small later part is read by its inspector and by no round | chosen: it is the rule for a small last fix pass, and it is the step the daemon already owes there |
| A module of its own for the reading, in the check and in the daemon | The two drift apart | chosen: H1 is one text, and the cases of both sides hold the same scenarios |
| The daemon's part in this work item, beside the check's | The check passes a later part whose round read other work's changes, or whose chain stops on another machine | chosen: the issue's defect is that a later part cannot go through the chain, and a check mended alone leaves the daemon apart from it |
| The names of the units, and how the standing holds H2's commit | none that a later phase or a reader outside meets | left to the build: phase 2 reads H1's rule and no name of phase 1's code |
| Each further statement of R1 and R2 outside `docs/` that the searches do not print | a comment that speaks of the target alone stays beside the new rule | left to the build: the proofer reads it, in the phase record under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The pull request check passes the later pull request of a work item merged in parts, and still refuses a close the base does not hold. *Scope* item 1, S1 to S9, H1. Of *Scope* item 3, `pr-check/README.md` with its list of case files, and the two texts of the role bundle. R1, and R2's rows under `pr-check/`. | `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs <files>`, the files being those `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the change, `apps/desktop/test/pr-check-merged-parts.test.ts` among them. On the real path for the issue's first item, the crafter's run: in a clone in its scratch directory it fetches `refs/pull/1818/head`, checks out the first parent of the merge whose subject opens "chore: the branch holds the first part's own commits", and runs this branch's check there against `9ba280f65`, once with the first part's commits and once in a clone without them. No line names a close of round 1 or 2, and the lines left are the ones `frame/grounding.md` *Facts* names. The run waits on GitHub for one fetch. | 4d8a5e3f6 |
| 2 | H1 | Owlery's daemon and its chain command take a later part through the chain as the check asks, on a machine that never held the earlier branch too, and `docs/` says how such a work item keeps its rounds. *Scope* items 2 and 3, S10 to S13, H2, the items of `## Rule changes`, R2. | `pnpm --filter @owlery/desktop run typecheck`, and the launcher of phase 1 over the files the listing prints for this change, `apps/desktop/test/merged-rounds.test.ts` and `apps/desktop/test/chain-standing.test.ts` among them. On the real path, a case of `merged-rounds.test.ts` runs the chain command's `owed` in a repository real git squashed a part in, and the check on the same head, and holds that they name one step. For the issue's second item, `node scripts/documents-check.mjs`, and `git grep -n -F -e 'A work item merged in parts keeps its rounds' -e 'Where one work item merges in more than one pull request' -- docs`, which prints one line of `docs/aicd.md` and one of `docs/roadmap.md`, each read beside its Korean twin. | 2917e1c57 |

## Overlap with the release

Read on 2026-12-25. The frames of #1981, #1204 and #705 stood as skeletons, and #1971, #1977 and #1978 had none.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940 | `apps/desktop/src/daemon/chain/step.ts`, `build-stages.ts` and `stage-records.ts`, which phase 2 changes | #1940 | it closes the release before this one; phase 1 meets none of its files, so it may be built before that merge, and phase 2 after it |
| #1977 | which commit of an inspection lapses it, read in `chain/step.ts` and possibly in `chain_check.py` and `docs/aicd.md` *The inspection and its check*, where this work adds a rule | #1824 | its frame starts after #1940 has merged, so this work is likely cleared first; the two change different arms of the check, and the later one keeps both |
| #1978, #1969, #1982 | the order of the steps in `chain/step.ts` | #1824 | the same grounds; this work changes from which commit a round is read and no order of the steps |
| #1204, #783 | the daemon's reads of a branch's diff, which the round of S11 is prompted through | #1824 | this work calls those reads and changes none of their arguments, so either order holds; the later one merges the base |

#1981, #1971 and #705 are not seen to meet a file or a rule of this work, from their issues.

## Operational impact

No migration, no environment variable and no dependency. A connected repository gets the new reading once its inspection workflow names a version that holds it. The release's version move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. Both items of the issue's *Done when* stand in a scenario. The ceiling of rounds, which counts an earlier part's rounds, stays out, since it refuses no later part. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | The check refuses a pull request whose rounds stand; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
