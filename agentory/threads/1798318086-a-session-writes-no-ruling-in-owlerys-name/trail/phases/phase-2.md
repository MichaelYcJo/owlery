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

**Who reads the head between the session's commit and Owlery's next one, as read in the code.** The watch asks no merge while the chain runs, and the presses that merge or open the pull request are refused then. After the stage, the chain finishes a kept commit before it reads the head, and a merge waits for it. The inspection sheet and the Changes tab show the head as it stands. A hand push made while a kept commit waits sends the session's commit. The chain command in a pane reads the head and no kept commit.

**What phase 4 meets.** `KeptCommit.back` in the kept commit's file holds the records a cut commit gives back, and an earlier build leaves the field unread. The daemon that starts after a cut knows nothing of a session's commit where the daemon ended before that stage's commit was kept. `session-commits.ts#committedEdits` takes the texts held at the start through `HeldTexts`, which the file of row 12 can give it.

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
