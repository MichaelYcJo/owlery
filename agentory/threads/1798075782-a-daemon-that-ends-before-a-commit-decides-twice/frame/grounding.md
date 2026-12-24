# Grounding: a daemon that ends before a commit decides twice

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that says where the chain reads a work item stands | The daemon keeps no position of its own, and a cut chain goes on from the records. So the link between a decision and its judgment stands in the record, and not in the daemon's state. |
| `docs/architecture.md` *Records are committed to the repository*, the paragraph on the person's word | The daemon finds an uncommitted word from the tree and commits the whole record with it. So a cut judgment's blocks can reach the head by a commit that is not the judgment's (S5, S7). |
| `docs/architecture.md` *Overall layout* | A new subject takes a module of its own, and no file under `apps/desktop/src` passes 1000 lines. |

## Facts

The probe of F1 to F5: executed on 2026-12-24 at the commit `frame/design.md` names, in a clone in the framer's scratch directory, as `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts`. A `commit-msg` hook copied the work item's directory and the daemon's store at the moment git ran it, and refused. The case closed the daemon, put the copies back and staged them, and started a second daemon on the same run folder, whose start resumed the chain.

- **F1, the defect stands.** executed, by the probe. After the restart the head held two decisions for one weighing, with two filing steps, and two decisions for one settlement, the first with `defer` and the second with `reject`. It held two decisions for one inspector's question. Each time a second session of the orchestrator was started.
- **F2, a person's word does not stop it.** executed, by the probe. With the filing step marked taken before the restart, the head held that step `taken` and a second one `left`, and two decisions.
- **F3, what produces it.** The daemon writes a judgment into the worktree's `decisions.md`, then waits for the worktree's turn, writes the round's record and commits both. The chain reads the record of decisions from the worktree, and the round records at the head. A settlement or a weighing stands only where the round's record at the head closes each finding it rejects, defers or sends on, so an uncommitted one does not stand, and one that leaves every finding to fix does. Whether an inspector's question is ruled on is read from the subjects of the branch's commits alone. (`apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/chain/settlement.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`)
- **F4, the writers of the class.** The list is every caller in `apps/desktop/src` of the writers of `decisions.md` in `apps/desktop/src/daemon/decision-record-text.ts` and `apps/desktop/src/daemon/decision-record.ts`, by `git grep -nwE "writeRecord|changedRecord|withDecision|withStep|withReversal|withApplied|withCarried|withAnswer|withStepTaken|withQuestion|withBatchQuestion|withNoBatch|withoutBlock" -- apps/desktop/src` (executed). What a cut leaves is executed where the row says so, and read otherwise.

  | Writer | What a cut before its commit leaves at the next start |
  |---|---|
  | a settlement or a weighing that rejects, defers or sends on a finding, the orchestrator's or Owlery's own | a second decision, and a second filing step where a finding is sent on (executed for the orchestrator's) |
  | a settlement or a weighing that leaves every finding to fix | nothing: it stands from the worktree, and the next commit of a record carries it |
  | the ruling on an inspector's question | a second decision (executed), or a second step |
  | the judgment of convergence | nothing: it is read from the worktree, and the next commit carries it (executed) |
  | Owlery's decision that the rounds are not converging, and the fold | nothing: they are read from the worktree as the judgment of convergence is |
  | the ruling on a build's, a round's or a pass's questions | nothing: it is not asked again, and the next commit carries it (executed for a round's) |
  | a stage's `leaves:` step, in the stage's own commit | a second step, since the stage runs again (executed for a fix pass) |
  | a stage's decision on an edited `.env` file | no second decision on that edit: the next stage's read of the files holds it already |
  | the judgment of the route, with its step or its batch | no second block: see F6 |
  | the batch a frame writes, and `batch: none` | nothing: a record that holds its batch takes no second one |
  | a fix pass's `applied` on a reversed decision | nothing: it changes the block that stands |
  | the person's words: a reversal, an answer, a step taken | nothing: each changes the block that stands, and the daemon commits it later from the tree |
  | the carry of a reversed decision to an issue | nothing: it changes the block that stands |
  | the record made with an issue's work item | outside a chain: the creation itself was cut |

- **F5, a stage's own step.** executed, by the probe: a fix pass cut in its record's commit ran again, and the head held the step of its first answer and the step of its second, in other words.
- **F6, the judgment of the route.** Read, not run: it writes `routing.md` and then the record, and the next judgment refuses to write where the worktree's routing differs from the head's (`apps/desktop/src/daemon/stages-before-build.ts`).
- **F7, a settlement and a weighing can be read back whole.** The decision's sentence names the round and each finding with its value, and its grounds hold each finding's own under its name. The readers of both exist, and the cases of `apps/desktop/test/chain-settlement.test.ts` and `apps/desktop/test/should-weighing.test.ts` hold them. Grounds that together pass 2000 characters are kept cut to an even share, so the close blocks of a judgment that is found then hold the cut grounds.
- **F8, a filing step can be told.** A step by `owlery` whose text opens in one fixed wording, and which names the round's findings (`apps/desktop/src/shared/filing-step.ts`, `apps/desktop/src/daemon/chain/settlement.ts`).
- **F9, nothing in a ruling says which question it answers.** Its block holds the orchestrator's own words. A ruling carried to the person holds the question's text, and no other kind does (`apps/desktop/src/daemon/judgment-records.ts`, `apps/desktop/src/daemon/chain/carried.ts`).
- **F10, a commit of paths the head already holds makes no commit.** Git's own commit is skipped where the index equals the head (`apps/desktop/src/daemon/worktree-stands.ts`). So a ruling the head holds cannot be given its commit afterwards, and *Scope* item 4 reads it from the record. Without it the chain would find that ruling at each turn and never go on.
- **F11, a person can write on an uncommitted block.** A word waits for the commits of a record that are under way and is then written into the worktree's file, whoever wrote the block. Where no chain runs and no session works, the word's commit carries the whole record (`apps/desktop/src/daemon/daemon-word.ts`).
- **F12, the bound on a file.** `apps/desktop/src/daemon/daemon-chain-run.ts` holds 994 lines, and `apps/desktop/test/file-sizes.test.ts` refuses a file past 1000 (`scripts/file-sizes.mjs`). executed, `wc -l`.
- **F13, no other reader of the ruling's form.** executed, `git grep -n "unruled\|INSPECTION_RULING_SUBJECT\|judgment on the inspector" -- .`: the lines stand under `apps/desktop/src/daemon` and `apps/desktop/test`, and none under `pr-check`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The next start takes the uncommitted blocks out and asks again | A person filed the issues and marked the step taken: taking the block out loses the mark, and leaving it gives a second step. The orchestrator is paid twice for one question. Convergence, a fold and a ruling on a round's question are uncommitted too and must stay, and nothing in the record tells them from a ruling on an inspector's. | It cannot give both of #1807's *Done when* items. |
| The window is closed by the order of the write and the commit: the record is written in the commit's own turn | The hooks of the repository run between `git add` and the commit, for seconds or minutes, and a daemon that ends there leaves the same blocks. | It makes the window shorter and does not end the defect. |
| The commit is built outside the worktree, with git's own object commands, and the worktree follows it | The repository's `pre-commit` and `commit-msg` hooks do not run for that commit. | Every commit of a record runs them today, and a repository relies on it. |
| The daemon keeps the ids of the blocks in its store before it writes them | The store and the tree part where another commit, a pane or a person moves the branch, and the daemon then judges by the store. | The policy has a cut chain go on from the records alone. |
| A ruling is found as the uncommitted block by `orchestrator` that stands beside an unruled question | A ruling on the questions of a pass over a person's line comments, cut while an inspector's question also waited, would be taken for the inspector's. | It is a guess, and H1 makes it a reading. |
| A new field of the block names the judgment | Each reader of the blocks, the pull request check's among them, takes a new field, and an earlier build refuses the block. | The judgments already read sentences back from the record, and grounds are free text for every reader. |
| The failed commit's take-back goes, since the next run would find the blocks | The change touches each case of a failed commit, and no issue asks for it. | Kept to the smallest change that ends the defect. |
| The reading stands in `apps/desktop/src/daemon/judgment-records.ts` | That module says what a judgment writes, reads nothing, and would answer for two subjects. | A new subject takes its own module. |
| A stage's `leaves:` steps are found or taken out here too | The stage's second answer words its steps otherwise, so nothing says which first step it replaces, and a step taken out may be the one that is still true. | It is the stage's answer that is lost, which is another defect than a judgment made twice. |
