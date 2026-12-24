# Grounding: a work item merged in parts keeps its rounds

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `apps/desktop/role-bundle/skills/core/SKILL.md` *The first value: efficient development through the AICD process*, the rows "No review without a build" and "No fix that no round reads" | H1: a close is excused from the branch only where a base that was judged already holds it, and the later part's own changes still owe their reader |
| `docs/roadmap.md` *Releases and the tracker*, on the squash merge into the integration branch | a squash is the normal merge of a part, so the check has to read a later part after one |
| `docs/roadmap.md` *Releases and the tracker*, on a defect of the review chain filed in both repositories | the plugin's own check is out of *Scope*, and the orchestrator files its issue |
| `pr-check/README.md` *Where the files come from* | the check's files are Owlery's own since they were taken, follow no release of the plugin and are held to none of its bytes, so the check may differ from the plugin's; the cases of `apps/desktop/test/` run with each change of it |
| `docs/aicd.md` *The inspection and its check*, "The window and the check then give one answer on such a work item" | *Scope* item 2: the daemon and the check read a later part by one rule |
| `docs/architecture.md` *Overall layout* | a new subject's code stands in a module of its own, and a file under `apps/desktop/src` and `apps/desktop/test` stays within the counts of `scripts/file-sizes.mjs` |

## Facts

**What produces the symptom.** The arm of the check that reads the rounds asks of each `fixed` commit in every record whether the head descends from it, and a squash puts none of those commits on the base (`pr-check/skills/code-review/scripts/chain_check.py`). The producer stands in this repository and is what the issue asks to change.

- executed: the second part of #1794 (pull request #1818), at the commit before its session joined the first part's commits, judged against `9ba280f65`, the base it then stood on. The check of `c81c330f1` refused eight closes of rounds 1 and 2, each with "HEAD does not descend from". The command was `python3 pr-check/skills/code-review/scripts/chain_check.py --root <scratch clone> --baseline 9ba280f65`, with `GITHUB_HEAD_REF` naming the branch.
- executed: a prototype of H1 in a scratch copy of the check refused none of the eight, in that clone and in one that holds none of the first part's commits. What it still refused was owed at that commit: round 3's open finding, the gate and the inspection of the later part.
- executed: the same prototype at the branch's commit before its own round said that a verifying round is owed, with the count of the later part's commits. The check of `c81c330f1` said there that the last round's target is off the branch.
- executed: the installed plugin's check, release 0.69.2, refused the same later part with the same words. The plugin's `agentic gate` runs that arm (read: the invariant table of the plugin's `skills/core/SKILL.md`), so a session under it needs the join until the plugin changes.
- executed: the join #1794's session made has the squash's tree, the squash and the first branch's head as its parents, and `git show --remerge-diff --name-only` prints no path for it. With it the later branch held 41 commits the base did not, and 8 without it (`git rev-list --count`).
- executed: between round 2's target and that later commit, `git diff --name-only` names 143 files, and the later part's own commits name 22. The daemon prompts a round with no merge after the target by the first kind of diff (`apps/desktop/src/daemon/build-stages.ts`), which is S11.
- The daemon stops where the newest record's target names no commit of the repository (`apps/desktop/src/daemon/chain/standing.ts`), as on a machine that never fetched the earlier branch.
- The daemon reads the commits after an earlier part's target as the check does under H1 where it holds that target, since it leaves out the base's commits, so for a small later part it owes the inspection while the check of `c81c330f1` refuses the target.
- A gate run or a verdict whose commit the head does not hold reads as owed again in the check and in `scripts/gate-course.mjs`, and refuses nothing. The daemon read a gate run so only where the gate's input had changed or the repository no longer held the commit, until phase 2 gave it the check's reading (`trail/phases/phase-2.md`).
- `apps/desktop/src/daemon/chain/finding-chains.ts` reads the records' numbers and references and no commit.
- `ROUNDS_CEILING` of `apps/desktop/src/daemon/chain/step.ts` is 6 and is compared with the round's number.
- `scripts/file-sizes.mjs` holds a file under `apps/desktop/src` and `apps/desktop/test` to 1,000 lines and names one past 800. `apps/desktop/test/pr-check-records.test.ts` holds 821 at `c81c330f1`, so the new cases stand in a file of their own. The bound does not reach `pr-check/`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Owlery joins the earlier branch's head to its squash when a later branch is cut | A session under the plugin cuts its later branch itself, so no code of Owlery's runs there; the commits are gone once the earlier branch is deleted and its clone is another machine's; and the pull request then lists every commit of the earlier part | it mends only the branches Owlery cuts, and Owlery cuts no later part today |
| The document alone, naming the join | Each session makes by hand a commit whose one purpose is to satisfy the check, and a clone without the earlier commits cannot | the symptom's fix alone: what refuses the later part stays |
| Read the record at the base's tip | The base may have gained the record after the branch left it, and the branch then holds neither the fix nor a commit that holds it | the check would excuse a fix the pull request's head does not contain |
| Excuse every `fixed` commit of a record older than the branch | A close edited on the later branch, or one the base never judged, passes with a commit nobody can open | "No fix that no round reads" would rest on the branch's own word |
| Ask that the whole record equals the base's | A later part that closes one finding the earlier part deferred would lose every other close of that record | the finding is what a commit answers for, so the finding is compared |
| Ask a round of every later part, whatever its size | The daemon owes none for a small one today, so it and the check would differ, and a records-only later part would pay for a round | one branch's rule after its last round already says who reads such commits |
| The reading inside `chain_check.py` and `standing.ts` | Two files that answer for another subject grow by it | `docs/architecture.md` *Overall layout* gives a subject its module |
