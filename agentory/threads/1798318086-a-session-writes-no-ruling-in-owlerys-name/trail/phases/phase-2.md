# Phase 2: 1798318086-a-session-writes-no-ruling-in-owlerys-name

## What this phase found

**What the words of H1 add (row 10 of `frame/plan.md` *Alternatives considered*).** A record that a commit changed reads "changed in a commit of the stage", and one that the worktree and a commit hold alike reads "changed in the worktree and in a commit of the stage", with its blocks said once. A change that stood with no commit before the session gets a clause of its own: "the change of `routing.md` that stood in the worktree before the stage with no commit stands there again". The grounds now name the branch's head and a person who committed by hand. The text of a commit is copied nowhere, since the commit stays on the branch.

**A record is given back as git's entry of it, through the index and never through the worktree.** What the head is given back need not be what the worktree holds (S14), and a `git commit` that names a path takes the worktree's text. So `worktree-stands.ts#commitPaths` commits an index of its own where it gives records back, and stays as it was where it gives none.

**Which text is given back.** `decisions.md`, `trail/refusals.md`, a `questions.md` that holds the person's answers alone, and in a pass on a merge of the base each record but the person's drafts are given back as Owlery holds them. Every other record is given back as the head held it before the session. Judged against S4, S14 and `docs/architecture.md` *Records are committed to the repository*.

**Departures from the frame.**

- S15 has a start refused over the loose record until the commit of the failed stage stands. The commit that git refused is kept instead, and the next start makes it before it reads the head. The start stops with git's words where git refuses it again. Judged against the rule of `docs/architecture.md` on a commit git refused, which every stage's record follows.
- *Removes* names the refusal of a later stage alone. The start of a phase needed one change with it. A session's own commit of `frame/plan.md` alone would otherwise become the phase's start, and the code an earlier stage committed before it would leave the phase. `build-stages.ts#phaseCommits` takes no such commit as the start once a commit of a failed stage gave the plan back.

- One more case met the removed refusal, which *Removes* does not name: `apps/desktop/test/chain-failed-questions.test.ts`, "stand in the worktree's record where a hook refuses their commit". The person commits the record of decisions there before a build's next start. That build was refused over the person's commit, unseen by the case, and now it runs and its record is committed, which the case holds.

**Gaps of the frame filled.**

- A stage that the usage limit ended keeps its refused commit where it gives a record back. The reset starts the chain with no person at it, and the chain would read the session's commit at the head.
- Before a merge Owlery asks, `cut-stage-files.ts` commits what the head still owes of a kept commit, since the merge would take the session's text.
- A change the session staged and did not commit is taken out of the index with the put-back, but for one while a merge is under way.
- Where git cannot say what the session committed, the stage fails with why, commits nothing and stops the chain, as where a record cannot be put back.
- A change of a record's executable bit alone is no change of the record.

**What tells the neighbouring states apart.** Nothing tells a commit the session made from one a person made by hand in the worktree meanwhile, so that person's commit is given back too and told (`frame/design.md` *Cases left out*). A merge of the base that the session makes changes no record of the work item's directory unless the base does, and what it changed there is given back. A pass on a merge of the base is known by the paths git listed in conflict before the session, whose resolution stays.

**Who reads the head or the records between the session's commit and Owlery's next one** (rewritten after the inspection, which found the press that opens the pull request). Read in the code from every push of Owlery's, every call of `gh` that changes something, every commit Owlery makes and every start of a session. States 1, 3, 4 and 6 are the rows of the table below.

| Reader | Reached in those states | What holds there |
|---|---|---|
| Every stage of the chain, the pull request stage and its retry among them, the bring-up to the base, the passes on a failure, comments and a merge, the judgments, the declaration of the records and the commits of a route and of a name inside the run | no | Each turn of `daemon-chain-run.ts#runChain` first finishes the kept commit or stops (`cut-commit.ts#finishCut`), and stops over state 6 before it reads the step. The commit of a route, of a name or of a declaration made before that stop is Owlery's, and does not end it |
| An agent's fold of the frame | no | It is a stage of the chain. Its session reads the worktree after that turn's check |
| A merge Owlery asks, by the watch or a press of "Merge" | yes | `cut-stage-files.ts#beforeTaking` makes the commit owed or gives why the merge waits |
| The press "Open the pull request" at a cleared head, and on a hotfix branch | yes, and it went through | It asks the same `beforeTaking` in a turn of its own before it pushes. It is refused with what to do, and a later press opens the pull request where the head still offers one |
| The watch's rewrite of the body for a head a person pushed (`daemon-pull-request.ts#followHead`, `pull-request-send.ts#followCleared`) | yes, and it went through | It asks the same `beforeTaking`, and stores why it waits where the view shows a rewrite that failed |
| A word, a change of the route, and the commit of a new name | yes | Refused or waiting (rows 1, 4 and 5). In state 3 the worktree holds Owlery's text, and the word's commit takes that |
| "Start without waiting" | no | A chain rests on prerequisites only after `finishCut` has ended the states |
| The send of line comments | yes | It commits its own new record alone, and then starts the chain, which finishes the kept commit first |
| The hold of a request, which reads the record of another work item of the request | yes, in the worktree | A batch the session marked answered lets the others start, as that work item leaving the request would. Nothing of the record is taken along |
| What Owlery writes once a person has merged by hand | yes | `afterMerge` gives the worktree and the head Owlery's text back first |
| The settle of a repository's records, and the carry of a row to an issue | no | They read the main checkout, the release's branch or merged work, and no head of a work item that has not merged |
| The close, the number and the proposal of a release | no | As the settle. The close asks a merge through its own release branch |
| Archive and restore, the inspection sheet, the Changes tab, the lists and the notifications | yes | They copy or show what stands and send nothing. The start after a restore looks first |
| A push or a commit by hand, and the chain command in a pane | yes | The person's own act, and out of this work (`gaps.md` *Not done*) |

A stage other than a build that the daemon's end cut is no such state: until phase 4 nothing knows of its session's commit, and each reader above follows it (row 7).

**What phase 4 meets.** `KeptCommit.back` in the kept commit's file holds the records a cut commit gives back, and an earlier build leaves the field unread. The daemon that starts after a cut knows nothing of a session's commit where the daemon ended before that stage's commit was kept. `session-commits.ts#committedEdits` takes the texts held at the start through `HeldTexts`, which the file of row 12 can give it.

**The states the first pull request adds that stop the person or hold a text back, and the act that ends each** (written in the fix pass over round 2). Each state is read again from the store, the run folder and git at the next start, so a daemon that ends half way leaves it as the row says. The files of the last column are in `apps/desktop/test/`.

| # | State | What sets it | What the person reads | The act that ends it | A daemon that ends half way | The case |
|---|---|---|---|---|---|---|
| 1 | **Held back**: nothing was put back of the newest stage's session, `ChainStage.recordsLeft` | The worktree stood on another branch or in a rebase as the session ended, or a record could not be written back | The stage's failure, which names the branch or the record and why. A word given now is refused: start the chain again, and then send it. A word written before and a change of the route say that they wait for that start, and a merge that Owlery asks, a press that opens the pull request and a rewrite of its body say so too | The chain's next start, once the worktree is on the branch and nothing of row 2 stands. A pull request merged by hand, after which no chain starts. An archived work item refuses words itself, and the start after its restore ends the state | It is stored on the working stage before anything else of the stage, so the next daemon reads it. A daemon that ends before that leaves a cut stage (row 7) | `chain-session-away.test.ts`, "has neither a step marked while the stage ran" and "refuses a word given after the way back"; `cut-commit.test.ts`, "is looked at first where Owlery put nothing back"; `session-left.test.ts`; `chain-store.test.ts`, "keeps that a stage's session left the records"; `cut-stage-files.test.ts`, "writes and commits nothing before a merge"; `pull-request-left.test.ts`, "while Owlery put nothing back" and "sends no body at a head it put nothing back at" |
| 2 | **Stopped over a record**: the start of row 1 finds a change no commit holds, or no one directory that names the branch | The session's loose text, a word written during the stage, the person's own edit, or a session that took the branch's name out of `routing.md` | The stop names each record and says to commit what is theirs, take back the rest and start again, or to put `routing.md` right. Where the name of the branch is gone, the start itself is refused with that, before the reads that would take the work item's own commits for another's | A commit or a checkout by hand, and the next start | Nothing is written before the check has passed, so the next start asks the same | `chain-session-away.test.ts`, "holds nothing of the stage's own commit" and "has neither a step marked"; `chain-session-records.test.ts`, "stops the chain with why where the record cannot be written back" |
| 3 | **Put back elsewhere**: the head still holds the session's commit, and a kept commit gives the record back | A commit Owlery kept, after row 1 or because git refused it | The stop's words, or git's. A merge, a press that opens the pull request and a rewrite of its body say that they wait, and what was recorded | The chain's next start, or the turn of one of those acts, makes the commit. A later commit that changed the record settles it | The commit stays kept until it stands | `chain-session-away.test.ts`, "is written into by nobody where"; `cut-commit.test.ts`; `cut-stage-files.test.ts`, "gives the head back, before a merge"; `pull-request-left.test.ts`, the cases that name that commit |
| 4 | **Put back elsewhere, and the worktree holds the session's text again** | As row 3, and the person took out the text that Owlery had given the worktree, or a daemon ended between the start's check and that commit | A word is refused, a change of the route waits, and a merge, a press that opens the pull request and a rewrite of its body wait, each naming the record and saying to start the chain | The chain's next start, which gives the worktree the text and makes the commit. Once the work merged, the act that tells what a stage left does both | Read from the kept commit and git, so it stands at the next daemon too | `chain-session-away.test.ts`, "takes no word and commits no change of the route over a record that stands as the session committed it"; `cut-commit.test.ts`, the cases of "a worktree that holds a record as the session committed it"; `cut-stage-files.test.ts`, "gives the worktree and the head back, once the work merged" |
| 5 | **Refused**: a word that is not written | Rows 1 and 4 | The refusal, which says that nothing was written, and what to do before sending it again | Sending it again after that start | Nothing was written, so nothing is lost but the press | `chain-session-away.test.ts`, "refuses a word given after the way back" |
| 6 | **Stopped over a cut build**: the head holds a record as a build's session committed it | A daemon that ended while a build's session worked, after that session's commit | The stop, and the refusal of a merge or of a press that opens the pull request, name the record and say to put it right in a commit and start again | A commit that is not Owlery's and that comes after the head of the first stop, or after the head the session left where that is known, and changes the record; or a head that holds the record as before. A pull request merged by hand ends it too | The head of the first stop is kept with the reads. A daemon that ends before it is written judges at the next start again, and keeps the later head | `cut-stage-files.test.ts`, "tells nothing and stops the chain while the head holds", "goes on after a cut build once" and "tells what a cut build left once the work merged" |
| 7 | **A stage that the daemon's end cut**, with a loose change of the session's | The daemon's end | Nothing of the records, but where the next start stops: a build over a decision with no commit in `decisions.md` (`build-stages.ts#buildStage`), and any chain over an `inspection.md` or a `trail/gate.md` with no commit (`loose-records.ts#looseRecords`), each with the name of the file | None is owed: no state of this pull request holds it, and phase 4 puts the change back. Where the start stops, the person takes the change back or commits it | As before the work | none here; `gaps.md` *Not done* names it |

What the table changed: rows 1 and 4 held a chain's start alone, and a word went over them. Row 2 did not see a `routing.md` without the branch's name, and the start then told the person to rebuild the branch. Row 6 had no act that ended it once a word of the person's stood in the same record, did not hold a merge, and did not say what to do. The words of a stage's failure no longer carry the state: the stored field does. A stage whose record could not be written back had the same hole as one that ended elsewhere, so both set the field. The merge's own exception for a cut build went, so a start and a merge ask one question.

**The claims that a case fails with the change taken out.**

The refusal over an earlier stage's commit, seen red with `build-stages.ts` as it stood before this phase:

```
agentic red --from 38657058b --timeout 0 --tests "node scripts/test-in-electron.mjs test/build-stages.test.ts" src/daemon/build-stages.ts
agentic red: red (exit 1 with the paths as 38657058b holds them, exit 0 at HEAD aeb5a9216; 0 of 1 paths did not stand at 38657058b, and 0 files of HEAD's were taken out; 64.4s)
```

Mutations of the units, each `--cwd apps/desktop`, with the pairs left out of the command:

```
agentic mutate apps/desktop/src/daemon/session-record.ts <3 pairs> --tests "node scripts/test-in-electron.mjs test/session-record.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.5s)
```

```
agentic mutate apps/desktop/src/daemon/given-back.ts <3 pairs> --tests "node scripts/test-in-electron.mjs test/session-commits.test.ts"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (18.0s)
```

```
agentic mutate apps/desktop/src/daemon/session-commits.ts <12 pairs> --tests "node scripts/test-in-electron.mjs test/session-commits.test.ts"
agentic mutate: 12 mutants, 8 red, 4 SURVIVED, 0 with no verdict (53.9s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-stands.ts <5 pairs> --tests "node scripts/test-in-electron.mjs test/session-commits.test.ts"
agentic mutate: 5 mutants, 3 red, 2 SURVIVED, 0 with no verdict (26.0s)
```

```
agentic mutate apps/desktop/src/daemon/stage-commit-kept.ts <2 pairs> --tests "node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.4s)
```

```
agentic mutate apps/desktop/src/daemon/cut-commit.ts <6 pairs> --tests "node scripts/test-in-electron.mjs test/cut-commit.test.ts"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (235.4s)
```

```
agentic mutate apps/desktop/src/daemon/cut-stage-files.ts <3 pairs> --tests "node scripts/test-in-electron.mjs test/cut-stage-files.test.ts"
agentic mutate: 3 mutants, 1 red, 2 SURVIVED, 0 with no verdict (42.3s)
```

```
agentic mutate apps/desktop/src/daemon/build-stages.ts <3 pairs> --tests "node scripts/test-in-electron.mjs test/build-stages.test.ts"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (112.3s)
```

Each that survived met no case, so cases were added, and each is red now:

```
agentic mutate apps/desktop/src/daemon/given-back.ts <the pair of a moved record> --tests "node scripts/test-in-electron.mjs test/session-commits.test.ts"
red: the cases failed against the mutation (exit 1) (27.0s)
```

```
agentic mutate apps/desktop/src/daemon/session-commits.ts <the 4 pairs that survived> --tests "node scripts/test-in-electron.mjs test/session-commits.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (90.2s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-stands.ts <the 2 pairs that survived> --tests "node scripts/test-in-electron.mjs test/session-commits.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (22.7s)
```

```
agentic mutate apps/desktop/src/daemon/cut-commit.ts <the pair of a record the session committed> --tests "node scripts/test-in-electron.mjs test/cut-commit.test.ts"
red: the cases failed against the mutation (exit 1) (331.4s)
```

```
agentic mutate apps/desktop/src/daemon/cut-stage-files.ts <the 2 pairs that survived> --tests "node scripts/test-in-electron.mjs test/cut-stage-files.test.ts"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (635.0s)
```

```
agentic mutate apps/desktop/src/daemon/cut-stage-files.ts <the pair that survived again> --tests "node scripts/test-in-electron.mjs test/cut-stage-files.test.ts"
red: the cases failed against the mutation (exit 1) (62.4s)
```

```
agentic mutate apps/desktop/src/daemon/build-stages.ts <the pair that survived> --tests "node scripts/test-in-electron.mjs test/build-stages.test.ts"
red: the cases failed against the mutation (exit 1) (446.4s)
```

The seams of the stage. The one that survived makes the commit of a stage whose own commit could be neither made nor kept, and its case was added:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts <6 pairs> --tests "node scripts/test-in-electron.mjs test/chain-session-commits.test.ts"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (352.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts <the pair that survived> --tests "node scripts/test-in-electron.mjs test/chain-session-commits.test.ts"
red: the cases failed against the mutation (exit 1) (92.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pass.ts --replace 'drafts: begun.drafts }' 'drafts: [] }' --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts"
red: the cases failed against the mutation (exit 1) (117.7s)
```

The cases of the daemon hold with the stand-in session 2 s slower, which no case is meant to notice:

```
agentic mutate apps/desktop/test/chain-roles.ts --replace <a wait of 2000 ms before the stand-in's work> --timeout 0 --tests "node scripts/test-in-electron.mjs test/chain-session-commits.test.ts"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (220.9s)
```

Cases that drive another program:

- `apps/desktop/test/chain-session-commits.test.ts` "stands at the head as Owlery holds it once the pass's record is committed": the reads stand on the chain at rest, shown reached by the wait at line 88
- `apps/desktop/test/chain-session-commits.test.ts` "holds the close that stood where it is the record of an earlier round": the reads stand on the chain at rest, shown reached by the wait at line 120
- `apps/desktop/test/chain-session-commits.test.ts` "changes nothing where the commit holds the record as Owlery had written it": each press stands on the session running, which makes it from its own work, and the commit between them on the press's answer, shown reached by line 130; the reads stand on the chain at rest, shown reached by the wait at line 139
- `apps/desktop/test/chain-session-commits.test.ts` "is given back by the commit of the failed stage where git refused the pass's own commit": the reads stand on the chain stopped, shown reached by the wait at line 148
- `apps/desktop/test/chain-session-commits.test.ts` "is given back by the commit of the failed stage where %s": the reads and the press of "Start now" stand on the chain at rest over the limit, shown reached by the wait at line 162; the reads after it stand on the commit of the pass that ran again and the chain at rest, shown reached by the waits at lines 166 and 167
- `apps/desktop/test/chain-session-commits.test.ts` "fails the stage with the sentence that names it": the reads, the revert and the second start stand on the chain stopped, shown reached by the wait at line 188; the reads after it stand on the chain at rest, shown reached by the wait at line 196
- `apps/desktop/test/chain-session-commits.test.ts` "is refused over nothing where the commit holds the record": the press stands on the session running, which makes it from its own work; the reads stand on the chain at rest, shown reached by the wait at line 213
- `apps/desktop/test/daemon-merge-pass.test.ts` "gives the head back what the pass's own commit took": the reads stand on the commit of the pass's record and the chain at rest, shown reached by the waits at lines 129 and 130
- `apps/desktop/test/chain-failed-questions.test.ts` "stand in the worktree's record where a hook refuses their commit": the removal and the second start stand on the chain stopped, shown reached by the wait at line 137; the person's commit and the third start stand on the refusal, shown reached by the wait at line 146; the reads after it stand on the chain at rest, shown reached by the wait at line 152
- none in `apps/desktop/test/session-commits.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`: their changed cases call the modules on a repository of their own and wait for each call; `apps/desktop/test/session-record.test.ts`, `apps/desktop/test/stage-commit-kept.test.ts`: they call the modules on texts and files of their own

**The breaks of the repair after the inspection**, each with `agentic mutate <file> --timeout 0 --cwd apps/desktop --replace <pair> --tests "node scripts/test-in-electron.mjs <test files>"`, the pair described:

| File | Break | Test files | Result |
|---|---|---|---|
| `apps/desktop/src/daemon/daemon-open-pull-request.ts` | the press asks nothing of what a stage left; the press goes on past the reason to wait | `test/pull-request-left.test.ts` | red, both |
| `apps/desktop/src/daemon/cut-stage-files.ts` | `holdsTaking` without the records nothing put back; without the kept commit; the words of the rewrite taken for a merge's | `test/cut-stage-files.test.ts`, `test/pull-request-left.test.ts` | red, all three |
| `apps/desktop/src/daemon/cut-stage-files.ts` | the press asks for a free turn as a merge does | `test/cut-stage-files.test.ts` | survived first, since the case freed the turn too early. Red with the case corrected |
| `apps/desktop/src/daemon/daemon-pull-request.ts` | the rewrite goes on past the reason to wait; the wait is not the person's | `test/pull-request-left.test.ts` | red, both |
| `apps/desktop/src/daemon/daemon-pull-request.ts` | the sentence of a wait that ended stands over a later failed try | `test/pull-request-left.test.ts` | survived first, since no try failed in the case. Red with the case corrected |
| `apps/desktop/src/daemon/planted-gitlinks.ts` | the wait over a planted repository names the merge at a press | `test/cut-stage-files.test.ts` | red |
