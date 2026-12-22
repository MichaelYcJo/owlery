# Review round 1: 1797897092-the-records-and-the-bundle-name-the-method-aicd

```aicd
target: 8a67d3fc5 against origin/release/next
```

## Findings

### 1. No record shows the run of `agentic mode` that the plan gives phase 1 for S6, nor the result of the typecheck that holds S4

```aicd
severity: should
kind: promise not shown
location: `agentory/threads/1797897092-the-records-and-the-bundle-name-the-method-aicd/trail/phases/phase-1.md:29`
evidence: executed `grep -rn -i "agentic mode\|typecheck\|passed" trail gaps.md` in the work item's directory, and `agentic mode` in the worktree; read `agentory/threads/1797897092-the-records-and-the-bundle-name-the-method-aicd/frame/plan.md` *Phases*
```

Why it matters: the *Verified by* cell of phase 1 in `frame/plan.md` names two runs that belong to the build. One is "S6, on the real path: `agentic mode` of the plugin the session runs, in the worktree". The other is the typecheck, which is the whole of what `frame/design.md` S4 rests on. The search printed three lines: the phase record's sentence that S4 "is held by the typecheck, as `frame/design.md` S4 says", the row of `gaps.md` on the crafter run, and the row that leaves the suite, the lint and the typecheck to the broad run. None names `agentic mode`, and none says that the typecheck ran in the phase. The commit messages of the branch do not say so either. S6 is the promise that a session still finds the records root after its first line moves, and no row of `gaps.md` hands it to anyone, so the records let the work go to its pull request with S6 shown by nobody. The last paragraph of the phase record has the same gap: it says the test files were run and gives no result.

The promise itself holds at the target. This round ran `agentic mode` at 0.67.0 in the worktree: it printed `folder: shared agentory/` and exited 0. The defect is the missing account, so the fix is in the record and changes no code. The fix pass runs both commands again and writes what they print. The snippet assumes that both exit 0.

```markdown
S6, on the real path: `agentic mode` of AgenticSeal 0.67.0, run in the worktree, printed `folder: shared agentory/` and exited 0. S4: `pnpm --filter @owlery/desktop run typecheck` exited 0.
```

The paragraph that lists the runs of the test files takes one more sentence, with the exit code of each of its two runs.

```aicd
verdict: fixed 0a8dc264f
answer: `trail/phases/phase-1.md` now states what `agentic mode` of AgenticSeal 0.67.0 and the typecheck gave at `b0842a250`, both exit 0, and what the two runs of the test files gave at `3afd35fce`, both exit 0, 69 files and 887 cases passed below `app`, and 4 files passed, 2 skipped, 11 cases passed and 7 skipped in `app`; the paste-ready sentence is written in the pass's own words, since it named no commit. The same commit corrects the two nits in `changelog.md` *Process changes*, the owner's answer to Q1 and the root lines the readers take, and no other sentence of that file stated either otherwise. The evidence command `grep -rn -i "agentic mode\|typecheck\|passed" trail gaps.md` now prints the phase record's lines on S4, on the test runs and on S6, the two rows of `gaps.md` and lines of this round record, each of which stands as the account or as the finding. No code, test or cell run changed, so no suite was run and no new row of `gaps.md` is owed. Account of the read, at HEAD `0a8dc264f`: `agentic range agentory/threads/1797897092-the-records-and-the-bundle-name-the-method-aicd --from 8a67d3fc5 --out <scratch>/fix-1/range.txt` printed `agentic range: 8a67d3fc5cfe80f34fa3bda355d14b371d7f91be..0a8dc264f36f1d18efbf24afd995cea59a4f6411`, `wrote: <scratch>/fix-1/range.txt, 137 lines`, `bytes: 17882 in the file, 14099 in its hunks, 3573 in its records`, `bound: 40 lines, printed hunks cut at it: 0` and one `not printed whole` line each for `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md`; the read reached line 137. The range rewords no rule, and the sample `git grep -n -E "no session or app|root line of each" -- .` printed only this round record's nit on the root lines; it is a sample by wording, and other wordings were not searched. One statement stands: the phase record says S3 and S4 stand in cases that were not run, which was so at the phase's commit, and the first row of `gaps.md` records the later run of S3 at `647f38267`.
```

## Confirmations

What matched: whether the change does what the issues ask. For #1522, `agentory/README.md:1` is the AICD line, `agentory/README.md:56` opens the paragraph that states it, and `apps/desktop/test/records-place-workflow-text.test.ts:29` holds the file to it. The condition of its first *Done when* item is the owner's answer in Q1. Its comment also asks for the rename in the bundle's texts: a search of `apps/desktop/role-bundle` for the old name printed four files, and each line says what a reader still takes or names an earlier form. For #1632, `apps/desktop/test/role-session.test.ts:456` reads the builder through `BUILT_BY_TRAILER`. The run the orchestrator kept exited 0 with 1 case passed, and its log holds two record commits with an `AICD-Built-By` line each, naming two sessions.

What matched: whether what worked before still works. The plugin's reader at 0.63.0 and at 0.67.0 and this tree's `pr-check/lib/optin.py` each find the root of this worktree, and 0.62.0 finds none, as `agentory/README.md:59` says. `apps/desktop/src/shared/protocol-repository.ts:15` reads both lines. In the core, a comparison word by word with the base found changes in the replaced sentences alone, and the rest of that hunk is line wrapping.

What matched: whether the tests protect the change. The cases of S1 and S2 read the file in the tree, and the case of S5 reads the core in the tree. Each compares with text that the base does not hold.

What matched: the diff touches no seam. It changes two documents and expectations of test files, and no wiring between two modules.

One subject: `apps/desktop/test/role-session.test.ts` holds the cases that start a real role session on the person's login, each under a script of its own, and the change adds one import line to it.

The two lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are both `gated`, and both cases stand:

- `apps/desktop/test/role-session.test.ts:307`, the framer's run, is gated because it spends a framer's session on the person's login. It holds what no fake session shows: that a real framer's frame is committed by the daemon.
- `apps/desktop/test/role-session.test.ts:385`, the crafter's run, is gated for the same reason. It ran for this work item and passed, and it alone holds two real builders under the trailer.

## Nits

| What differs | Location |
|---|---|
| The row on the root says the owner answered that no app of an older release uses this repository. Q1 of `frame/questions.md` records that the owner was told of an installed app of release 0.3.0, which has to be updated before it shows this repository again, and let the line move | `agentory/threads/1797897092-the-records-and-the-bundle-name-the-method-aicd/changelog.md` *Process changes* |
| The row on the core says the readers take the root line of each earlier name. They take the IADD line and the AICD line, and the root of `seal/` is read by the migration alone (`docs/aicd.md`) | `agentory/threads/1797897092-the-records-and-the-bundle-name-the-method-aicd/changelog.md` *Process changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the repository-wide lint and the typecheck pass at the target | the whole tree | the broad run |
| Whether `role:run:framer` passes with its new expectation. It starts an agent, and neither issue asks for the run | `apps/desktop/test/role-session.test.ts:376` | the next person who runs the script |
| Whether another machine or a session opened earlier still runs an older plugin or app. This round took the owner's answer to Q1 | `agentory/threads/1797897092-the-records-and-the-bundle-name-the-method-aicd/frame/questions.md` | the owner, who answered it on 2026-12-22 |

## Probes

| Command | Result |
|---|---|
| `python3 -I test_tmp_root_reader.py <reader> <root>`, which calls `optin.home_at` of the reader's `lib/` on the worktree, for the plugin at v0.62.0, v0.63.0 and v0.67.0 and for this tree's `pr-check/` | v0.62.0 found no root; the other three found `<root>/agentory` |
| `agentic mode` of the plugin at 0.67.0, in the worktree | `folder: shared agentory/`, exit 0 |
| A comparison of the blocks H2 and H3 of `frame/design.md` with the two files, whitespace folded | both stand word for word |
