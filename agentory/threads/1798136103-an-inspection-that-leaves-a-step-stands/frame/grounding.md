# Grounding: 1798136103-an-inspection-that-leaves-a-step-stands

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *A work item's directory* | The daemon and the check read one list of closing records. *Scope* items 2 and 3 keep them on one rule |
| `docs/aicd.md` *The three states, as Owlery reads them* | A commit of the branch's own that changes more than the closing records lapses the inspection. *Scope* item 1 adds one exception and leaves the rest |
| `docs/architecture.md` *Records are committed to the repository* | Whether an inspection stands is read from commits alone, so H1 reads commits and no stored state |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own, and a file has a guide and a limit of lines. It places H1's two readers |
| `docs/architecture.md` *Measure before building* | The probe below ran before the frame chose |
| `docs/roadmap.md` *Releases and the tracker* | Which part of *What the daemon could do beyond the issue* is filed |

## Facts

**What produces the symptom.** Owlery itself does, in the repository. The commit of the inspector's verdict writes the steps of its answer into `decisions.md`, the commit of a person's mark changes a step there, and neither reader tells either from any other change of the file. The issue asks to change exactly this, so no wait, retry or cheaper second inspection is framed.

- `read`: `apps/desktop/src/daemon/stage-records.ts` gives the steps of the inspector's answer to the commit of its verdict, and `apps/desktop/src/daemon/stage-commit.ts` writes them into `decisions.md` in that same commit. `apps/desktop/src/daemon/decision-record-text.ts` appends each as a block at the end of the file, with `by:` naming the role and `state: left`, and changes no line above it.
- `executed`: a probe built such histories in scratch repositories from a clone at #1940's branch, and asked the daemon's own reading and the check's script, each history once. The results are the five items that follow.
  - A cleared verdict with no step: the daemon owes nothing more, and the check exits 0.
  - A cleared verdict with one step of the inspector's: the daemon owes another inspection and names the verdict's own commit as the one that lapsed it. The check exits 1 and says that `decisions.md` changed after the cleared commit. Both readers stop, so a fix of one alone moves the stop.
  - The same with `Check inputs` selecting every path for `Broad gate`: the daemon owes the broad gate, and the check refuses the gate and the inspection.
  - A withheld verdict with no step: the commit an inspection is owed on is the gate's.
  - A withheld verdict with a step: that commit is the verdict's own, so the step changes the order there too.
- `read`: a review round reads the changes outside the work item's directory alone, in `apps/desktop/src/daemon/chain/step.ts` and in `pr-check/skills/code-review/scripts/chain_check.py`. No round lapses over `decisions.md`.
- `read`: the default input of the broad gate is every path outside the work item's directory, in `apps/desktop/src/daemon/records-place.ts` and `pr-check/lib/config.py`.
- `read`: `apps/desktop/src/daemon/stage-commit.ts` carries `decisions.md` as the worktree holds it, so the verdict's commit can hold a decision or a person's word that no commit held before. H1 (b) stands on this.
- `read`: "Mark taken" (`apps/desktop/src/daemon/daemon-word.ts`) rewrites `decisions.md` alone, and its commit carries the routing or `frame/questions.md` only where another word or a new name is owed with it. Words that wait are committed together, so one commit can hold a mark and a reversal. H1 (b) stands on this.
- `executed`: a probe marked a step left by each role, and one with no `by:`, through the daemon's own writer. In each the one line that differed read `state: left` before and `state: taken` after.
- `read`: `apps/desktop/src/daemon/pull-request-watch.ts` holds a delegated merge while a step stands `left`, a step that files follow-up issues aside, and while a mark is not committed. Once it is, `daemon-word.ts` starts the chain again, which today runs an inspection and then the push. With the inspection standing, the chain owes the push alone.
- `read`: on #1940's branch, a stage leaves no step that already stands `left` in the same words, and leaves one anew where the earlier one stands `taken`. So today each mark can bring the same step back through the next inspector, with no end. This is the second producer of the symptom, and it too stands in the repository.
- `read`: what an inspector could read in a mark is that the person did an act outside the branch. The branch shows no trace of it, so no inspector can confirm or refute it. The inspection and the check protect that what merges is the code and the grounds that were inspected, and a mark changes neither. An act that changes the branch arrives in a commit that changes other paths, which lapses the inspection as today. An inspector who holds the act to be a condition of the work withholds, and leaves no step.
- `read`: what is lost where an agent writes a mark after the verdict: one more inspector session, which reads the same bytes and is not told who wrote them. The hold on a delegated merge would let go on that false mark, and it already does so today for a mark written before the verdict. No role of the daemon's chain writes after a cleared verdict, the inspector having no call that writes a file, so the writer would be a session in a pane or a person's own commit. A commit's author, subject and trailers are as free to write as the mark, so reading them would prove nothing.
- `read`: the places that leave out the closing records are, in the daemon, `chain/standing.ts`, `chain/step.ts`, `build-stages.ts`, `inspection-sheet-records.ts`, `inspection-state.ts` and `gate-checks.ts` under `apps/desktop/src/daemon`, and `hand-save.ts`, which stays by path. In the check they stand in `pr-check/skills/code-review/scripts/chain_check.py`.
- `read`: `apps/desktop/src/daemon/commit-reads.ts` is already past its guide of lines, by `scripts/file-sizes.mjs`. It takes no second subject.
- `read`: a connected repository's workflow names the version of the check it runs. An older version keeps today's answer until the workflow moves.
- `unverified`: that a real inspector, asked by an issue, leaves a step in the form Owlery reads. The run on the real path of phase 2 shows it.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Make `decisions.md` a closing record | A person reverses a decision after the verdict, and the branch merges on an inspection that read the old one | It breaks the issue's promise that any other change is judged as today |
| Know the inspector's step by its words alone, `by: inspector` and `state: left` | An agent or a person writes such a block in a later commit, and it passes as the inspector's | The words are free to write. The commit of a verdict is not, short of forging the verdict itself |
| Two rules, one for the inspector's step and one for the mark | A commit that holds both, as a verdict's commit that carries a waiting mark, passes neither | One rule on what a commit does to the file answers both and is read once |
| Leave the mark as a lapse | A delegated merge waits for a mark, the mark buys an inspection, the inspector leaves the same step, and the merge waits again | It moves the defect one act later and gives it no end, as the issue's comment says |
| Leave no step anew where the same one stands taken | The mark still buys a second inspection, and an act that has to be done again is never asked for | It ends the round and not the cost, and it takes back what #1940 decided |
| Take a mark only from the commit "Mark taken" makes, by its subject or its trailer | A person who edits the file pays for an inspection, and an agent who copies the subject does not | The words of a commit prove no author |
| Know the inspector's step by its commit alone | The verdict's commit carries a person's uncommitted word, and no inspector ever reads it | `decisions.md` is committed as the worktree holds it |
| Keep the step in `inspection.md` or another closing record | The work item's view, the pull request's body, the mark of a step and the settle each read a second place | Every reader of a step reads `decisions.md` |
| Commit the step before the verdict | The step's commit still follows the inspected commit, and lapses it | It changes nothing for either reader |
| Name the steps in the verdict block | A check of an earlier version refuses a line it does not know | It changes a record's form to say what the commit already shows |
| Teach the daemon alone | The chain opens the pull request and the check fails there | The stop moves to a later and costlier place |
| Make the second inspection cheaper | Every such work item still pays for a session that reads nothing new | It fixes the symptom, and what produces it stands in this repository |
| Add the daemon's reading of H1 to `commit-reads.ts` | A file past its guide gains a second subject | A new subject stands in a module of its own |
