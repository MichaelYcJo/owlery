# Grounding: a shared history is read as the branch's own

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *The three states, as Owlery reads them* | The daemon and the check read a lapse alike, and read more than one shared commit through git's merge of them. *Scope* items 1, 2 and 4 stand on it |
| `docs/aicd.md` *What holds for every workflow* | "The answer is read from the head's committed records alone." So the base's commit at the inspection is written into the verdict (H1), and not into the daemon's store |
| `docs/aicd.md` *The record blocks* | The inspection's block is appended and never edited, and the target's `<base>` is a field of it. H1 fills that field and rewrites no block that stands |
| `docs/architecture.md` *Overall layout* | A new subject has a module of its own: the two modules of *Scope* item 4 |
| `docs/testing.md` *The layers* | A decision over a repository is a case of `process`, and one case end to end holds each arm: the *Verified by* cells |

## Facts

| # | Fact | How it is known |
|---|---|---|
| F1 | **What produces #1938.** Each reader of *Scope* items 1 and 2 takes one commit: `git diff <base>...<head>` and `git merge-base` print one of the shared commits where there are two, in the histories run the newer by date. What only the other one holds then reads as the branch's | executed: `test_tmp_two.py` and `test_tmp_two2.py` in `<scratch>/frame`, over real repositories, with the daemon's readers bundled from a clone at `84223f721` and the check's own functions, on git 2.54.0 |
| F2 | With the base's commit the older, round 1's diff names the base's files and another work item's `routing.md`. With X the older, it names X's files and X's value of `Heavy commands`. With the base's commit the newer, a file in which the branch took X back is missing from the diff. The diff from the shared state names the branch's own files alone, and that file | executed: the same runs |
| F3 | The check, run as a process of its own, takes X's work item for one the pull request declares, and refuses it, in every history of two shared commits that was run. It does not once one shared commit is left | executed: the same runs |
| F4 | **What produces #1948.** Both readers take what the cleared commit shares with the base at the base now. That state holds X already, so nothing seems to have changed since the inspection. The verdict of the daemon names the base by its name, which moves | executed: `test_tmp_hist.py`, over the histories of S9: both readers let the inspection stand in each; read: `apps/desktop/src/daemon/stage-records.ts`, `apps/desktop/src/daemon/commit-reads.ts`, and the check's inspection arm |
| F5 | The rule of H2 lapses each history of S9 at the path taken back, before and after the base is merged, and none of S10's. With two shared commits and nothing taken back it lapses nothing | executed: a model of the rule in the same scripts |
| F6 | A fast-forward of the base to X leaves a graph in which no commit says when the base gained X. So no walk of the history gives the base at the inspection | executed: the histories by fast-forward in `test_tmp_hist.py` |
| F7 | Both readers of the target line take any one word after `against`, and a line with an unknown key is refused by the check | read: `apps/desktop/src/daemon/record-blocks.ts`, `pr-check/lib/fields.py`. That a released check passes a real record with H1's word is S7's run |
| F8 | The verdicts the AgenticSeal plugin's inspector wrote for #1956, #1960 and #1951 name the base's commit there, and the ones Owlery's daemon writes name its name | read: those records in git's history |
| F9 | A pane's chain command works the target out again when the verdict is recorded, and refuses a section whose line is another | read: `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/inspection-records.ts` |
| F10 | `git merge-file` refuses a binary file, with exit code 255 | executed: git 2.54.0 |
| F11 | A file of `apps/desktop/src` and `apps/desktop/test` holds at most 1,000 lines, and 800 is the guide. `chain/prompts.ts` holds 812 and `commit-reads.ts` 716. `chain-command-stages.test.ts` holds 996, so no case is added there. `pr-check/` has no limit | read: `scripts/file-sizes.mjs`; executed: `wc -l` |
| F12 | Two cases count git's processes: "asks git each question about the base once for a command" in `chain-command.test.ts`, and "reads where the worktree stands with one git process at its start and before each stage" in `chain-start.test.ts`. The first inspection of #1956 was withheld over them | read |
| F13 | The shared state is a commit no ref names. git's cleanup keeps an unreachable object for two weeks by default, and a later reading writes it again | read: `apps/desktop/src/daemon/shared-state.ts`; the two weeks are git's documented default, not run |

What a reading under H2 can miss or ask for too much: a line taken back beside lines the branch itself rewrote reads as the branch's own place and stands, and the inspector saw that place changed. Lines that repeat in a file, or a base that later takes X back itself, can cost one inspection more. Neither stands an inspection that no party read.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Compare the pull request's diff at the inspection with its diff at the head | The diff at the inspection needs the base at the inspection, which no record names (F6) | It needs H1 all the same, and a comparison of two diffs lapses on each line the base moves |
| Lapse on any content of the base that moved between the inspection and now, at a path the branch differs at | A stacked branch that refined X's lines lapses once X merges | It takes back what #1907 fixed |
| Work out the base at the inspection from the history or from dates | A fast-forward leaves no trace, and a date is what a machine's clock said | Wrong without a sign (F6) |
| Take the base's commit from the gate record's `run:` line | Absent where `Test runner` names a check, and the gate can have run at another commit of the base than the inspection read | A second source for one fact |
| A new line `base:` in the verdict block | A workflow that pins an earlier check refuses the record | An app newer than a repository's pin is the usual state (S7) |
| The base's commit alone in the target line | The sheet and the reader of the record lose the branch's name | The name is what a person knows |
| Keep the base's commit in the daemon's store | The check on GitHub cannot read it, so the two differ | The answer is read from the committed records alone |
| Lapse every inspection that names no commit of the base | Each open work item owes one inspection more on the day of the update, almost all for nothing | It costs money for a history that is rare, and says something false about the others |
| Fix the symptom of #1938 alone: tell each prompt's reader that paths of the base may be among the changed ones | The check still refuses the pull request (F3), and each round still pays for the diff | The producer stands in this repository |
| Diff against each shared commit and keep the paths that differ from all | It names the paths, and gives no one diff to read, and a file both shared commits changed is in it though the branch did not touch it | git's merge answers both, and is what the lapse reads already |
| A shared state for the Changes and Files tabs too | The window and GitHub's page show different files for one pull request | A choice of the window's design that neither issue asks for |
| Extend `commit-reads.ts` with the rule of H2 | The file passes the guide of 800 lines and answers for two subjects | A new subject has a module of its own |
