# Review round 5: 1798312224-work-merged-by-hand-reads-as-it-is

```aicd
target: 3fdf8f075, fixes 88e2ca450..3fdf8f075
```

A verifying round by the proofer of round 4. The range holds the merge `0f6ddbdd3` of the base, so the code read is the branch's own commits, the merge's resolution, and this work's diff against the merged tree.

## Findings

### 1. A question still owed goes from the line with no word once the worktree and the branch are deleted and the daemon starts again, and the changelog says the step stays

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/changelog.md`, `docs/architecture.md`, `docs/architecture.ko.md`
evidence: executed probes R1, R3 of `## Probes`; read `apps/desktop/src/daemon/cut-stage-files.ts:409`
regression: round-4#1
```

Why it matters: the kept file now goes as soon as a commit of the branch holds its blocks. Nothing but the branch holds an owed step from then on. A person merges on GitHub, Owlery commits the step to the local branch, and the person tidies up with `git worktree remove` and `git branch -D`. The line goes on saying "3 steps for you" until the daemon starts again, as at an update, and then says nothing (R1). `git reset --hard` to what merged takes the refused question off at once (R3). Its own record's question is asked again there.

That limit is in `gaps.md` and is a fair price for no ghost step. The changelog tells a person otherwise: "You see the same step while the work item is archived or its worktree is gone." Its last "What to know" line names only the opposite outcome, that the step "can stay on the line". A reader who trusts these deletes the branch and loses the question, which is the harm the issue names. The rule in `docs/architecture.md` that opens "A question of a stage that nothing ruled on" says the same without the limit.

```text
changelog.md, the bullet "You see the same step while …", its bold opening:
**You see the same step while the work item is archived or its worktree is gone, as long as its branch stands.**

changelog.md, the last line of "What to know":
- Where you delete both the worktree and the branch after Owlery committed the step, the line keeps it only until Owlery's background part restarts, and then it goes, answered or not. Where you take Owlery's commit off the branch, as with `git reset --hard`, what a hook had refused goes with it. So answer the step first.
- Where you deleted both before Owlery had committed the step, the step can stay on the line instead. Archive or delete the work item to take it off.

docs/architecture.md, after "… under the ids the record would give them, and no file changes.":
Where the branch is gone too, a daemon that starts again shows only what the file of the kept commit still holds.

docs/architecture.ko.md, after "… 기록이 줄 id로 보이고 파일은 바꾸지 않습니다.":
브랜치까지 없으면, 다시 시작한 데몬은 간직한 커밋의 파일이 아직 담고 있는 것만 보입니다.
```

```aicd
verdict: fixed 3037b6e25
answer: By the record's texts, in the changelog and both editions of the rule.
```

### 2. The texts say a question answered at a settle before the step was written keeps its step, and it gets none

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/changelog.md`, `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/gaps.md`
evidence: executed probe R10 of `## Probes`; read `apps/desktop/src/daemon/unruled-questions.ts:203`, `apps/desktop/src/daemon/chain/stage-rulings.ts:32`
regression: round-4#2
```

Why it matters: the claim was that the step stays "over a question answered at a settle on another machine or before the step was written". Where the worktree can take the answer, `ended` writes it into the work item's own record whether or not a step stands there. The question then has its ruling and gets no step (R10). The rule says so itself two sentences earlier. What is left of the clause is covered by the two other causes, another machine and a worktree that could not take the answer. No person is harmed, but the sentence stands in a policy document and in the notes, and the tree does otherwise.

```text
docs/architecture.md:
The step then stays too, as it does over a question answered at a settle on another machine.

docs/architecture.ko.md:
그때도 단계는 남고, 다른 기기의 settle에서 답한 질문의 단계도 남습니다.

changelog.md:
- Where you answered in a settle on another machine, or while the worktree could not take the answer, the step still stands. It says that this record holds no ruling and that your answer stands. You mark it taken.

gaps.md, the row that opens "An archived work item whose folder was removed":
… and where the answer was given on another machine. The step then says …
```

```aicd
verdict: fixed 3037b6e25
answer: By the record's texts. The clause on an answer given before the step was written is gone from all four places.
```

### 3. The policy says Owlery never tells an ended block again, and before the merge the chain's next start does

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/daemon/stage-commit-kept.ts:65`
evidence: executed probes R7, R12 of `## Probes`; read `apps/desktop/src/daemon/cut-commit.ts:306`
regression: round-4#1
```

Why it matters: the fix writes "Owlery tells none of them again, also once the record, the worktree or the branch is gone". `finishCut` reads the kept blocks without looking at `ended`. So on work that has not merged, where a hook refused both the stage's commit and the commit of the mark, and the person then put the loose record back, the chain's next start commits the taken step as `left`, and the line counts it again (R12). The comment of `KeptCommit.blocks` says both things in one sentence: the next run "commits it as any other", and it "is told to the person no more, whatever becomes of that record". The case is rare, the person dropped their own uncommitted mark, and the base does the same. So the words are what is wrong.

```text
docs/architecture.md:
Once the work has merged, Owlery tells none of them again, also once the record, the worktree or the branch is gone. Before the merge, the chain's next start still commits each block the record lacks as the stage left it.

docs/architecture.ko.md:
작업이 머지된 뒤에는 기록이나 워크트리나 브랜치가 없어져도 Owlery가 그것을 다시 알리지 않습니다. 머지 전에는 체인의 다음 시작이 기록에 없는 블록을 단계가 남긴 그대로 커밋합니다.

stage-commit-kept.ts, the comment of `blocks`:
the chain's next run commits it as any other, and once the work merged it is told to the person no more, whatever becomes of that record.
```

```aicd
verdict: fixed 3037b6e25
answer: By the record's texts, in both editions and in the comment of `KeptCommit.blocks`. The code stays as the base has it.
```

## Confirmations

```aicd
confirms: round-4#1
```
What holds: a step the person ended comes back in none of the orders tried on merged work. They are the mark, then the worktree and the branch removed and a restart (the cases of `daemon-unruled-questions.test.ts`, and R6 with a kept file of the form before); a mark whose commit was refused and whose record was put back to an older state (R4); a mark before the merge was read (R7); and a daemon that ended between the record's write and the mark in the file, whose next daemon marks it at its first read (R5). What nobody ended stays through a refused commit, a restart, an archive with its folder removed and a restore (R2, R4). Finding 1 names the one order where it goes. The act's second look asks git once at each head: a pass at rest starts one git process with the file gone (R8) and one with it kept (R9). Mutants of the seams are red but one, in `## Probes`.

```aicd
confirms: round-4#2
```
What holds: the step says "this record holds no ruling on it" and "Where you answered it already, as at a settle, that answer stands", read in three states: merged with its worktree, merged and archived, and not merged with its folder gone, where neither is said of an answer (R11). The view's sentence names a merge or a rebase under way, and `docs/design.md` and its Korean edition say the same.

What matched: the merge `0f6ddbdd3` keeps both sides. `daemon-reads.ts` and `daemon-wiring-work-items.ts` carry `sinceMerge` beside `unruled`, each wired and called once. Phase 3's commit after the merge adds nothing to phase 2's count, which reads 1 for one commit of the person's beside it (R8, and the case the merge added).

What matched: the change of `daemon-prerequisites.test.ts` mends what it says. The case before it fails with "nothing to commit" from the second crafter. The new one, held open 4 s after the build starts, passes. What it asserts is unchanged.

What matched: the records of the range. `routing.md` names this branch, the row of the title's prefix agrees with `changelog.md`, and the title's three parts each hold. Every other new sentence of `changelog.md` was held against the code or a probe of this round or round 4 and stands.

`case-candidates.mjs --new` printed no line, so there is none to judge.

Cases that drive another program: none in `apps/desktop/test/daemon-unruled-questions.test.ts`: the daemon in the case's own process, each request awaited, git and its hooks run to their end; `apps/desktop/test/daemon-prerequisites.test.ts`: the same, with a stand-in for `gh`; `apps/desktop/test/cut-stage-files.test.ts`: the act awaited over git; `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/view-decisions.test.ts`: functions called with values

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the write of a person's word into a work item's record, and the lines this work adds are what that write takes along.

One subject: `apps/desktop/test/chain-prompts.test.ts` holds the texts of the chain's prompts, and this work adds one line to it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite and the lint over the merged tree | the branch's head | the orchestrator's broad run |
| How the closed finding of round 3 is named in the round after it. With the first pull request merged in, `chain_check.py` refuses `round-4.md`, which names `round-3#1` on no line, since round 4 read phase 3 before that record was in the tree. The mend stands at this target: `apps/desktop/src/daemon/merged-of-branch.ts:189` names the form and `apps/desktop/test/merged-of-branch.test.ts:360` sets the setting | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/trail/rounds/round-4.md` | the orchestrator |
| `pr.md`, `inspection.md` and `trail/gate.md`, which are the first pull request's and are written anew | the work item's directory | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `test_tmp_probe5.test.ts` R1, a real daemon and git: the steps committed, then the worktree and the branch removed | the kept file is gone after the commit; 3 steps on the line until the restart, none after it |
| R2: as R1, archived with its folder removed, restarted, restored | the same 3 steps under the same ids at each point |
| R3: committed, then `git reset --hard` to what merged | the record's own question is asked again and committed; the refused question and the refused step are gone |
| R4: every commit refused, a kept step and Owlery's step over the record's own question marked, the record put back to HEAD, a restart with no hook | the kept step does not come back; both questions stand as steps; the record's own is asked again, since no commit held its mark and it is in no kept file |
| R5: the kept file put back to before the mark, then a restart | the first read of the record marks it again |
| R6: a kept file of the form before, its question beside the blocks, marked, both gone, restart | the question stays ended; the step nobody ended is shown |
| R7: not merged, a kept step marked, the record put back, then merged | the step does not come back; both questions stand as steps |
| R8, R9: `GIT_TRACE2_EVENT` over one pass at rest after phase 3's commit and one commit of the person's; the same with a hook that refuses | `{ commits: 1 }`; one `git for-each-ref` in each |
| R10: answered in "Settle the records…" on this machine before a daemon read the merge | the answer is committed into the work item's record; no step comes after the merge |
| R11: the words in three states | as the confirmation of round-4#2 says |
| `test_tmp_probe6.test.ts` R12: not merged, a kept step carrying `ended`, the record put back, the chain started | the step stands `left` in the branch's record |
| `agentic mutate` over `cut-stage-files.ts` and `unruled-questions.ts`, 7 mutants, with their two test files | 6 red: the marks dropped at new ids, `ended` without the look for the block, the unread file never let go, the unread file let go untold, the log line of a look that failed, `looked` set where the worktree was busy. 1 survived: the index read in place of HEAD, which differs only where a person staged the record and did not commit it |
| the case of `daemon-prerequisites.test.ts` by its name, held open 4 s; then with the crafter of before | passes; exit 1 with git's "nothing to commit, working tree clean" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the two files of the `One subject:` lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | nothing printed, exit 0 |
