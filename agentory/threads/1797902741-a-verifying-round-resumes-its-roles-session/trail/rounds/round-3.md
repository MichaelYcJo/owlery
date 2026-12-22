# Review round 3: 1797902741-a-verifying-round-resumes-its-roles-session

```aicd
target: 1ff92ea714f4fd023526e72591908467be6ccf9a against release/next
```

The round reads phase 3, the second of the two pull requests `frame/plan.md` *Where the work is cut* names, against `9ba280f65`. Phases 1 and 2 stand in that base. The facts carried from rounds 1 and 2 are what Claude Code reports of a resumed conversation and when it writes its last line. Every verdict on phase 3 is this round's own. `<scratch>` is the round's scratch folder.

## Findings

### 1. The architecture document says that every inspection after a round audits the branch as a first one does, and the inspection after a lapsed `cleared` verdict does not

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:463`, `docs/architecture.ko.md:463`, `apps/desktop/src/daemon/session-resume.ts:118`, `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md:90`, `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md:100`
evidence: executed `git grep -n -E "audits (the branch )?as a first|첫 검수처럼" -- docs apps/desktop/src apps/desktop/role-bundle agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session`, read `apps/desktop/src/daemon/stage-records.ts:186`, `apps/desktop/role-bundle/agents/inspector.md:529`, `apps/desktop/test/stage-records.test.ts:376`
```

Why it matters: the new rule says that where a round record's target names a later commit, the inspection starts a new session, "since it then audits the branch as a first one does". That holds after a `withheld` verdict and after an `undecided` one. It does not hold after a `cleared` verdict that a later commit lapsed.

In that case `inspectionStage` takes `earlier` from the cleared commit and asks nothing about a round. The prompt then hands the new session the paths and the diff since that commit alone. *A run that follows a lapsed inspection is handed the part that changed* in the inspector's definition has it stand on the earlier run for the rest. The existing case at `apps/desktop/test/stage-records.test.ts:376` shows it: round 2 read the branch after the cleared commit, the prompt names run 1, and `feature.txt` is in neither the paths nor the diff.

A person who reads the policy document learns that a whole audit follows each round, and it does not. The daemon's behaviour is right and unchanged by this work, and `trail/phases/phase-3.md` states the difference correctly under H4 (a). Only the reason in the sentence is wrong. The inspector reads each sentence the diff adds against the code, so the sentence would likely come back there.

The command prints the two documents, the two `to` texts of `## Rule changes` that quote them, the docstring of `earlierInspection`, and two lines of `inspector.md`. Those two lines speak of a `withheld` verdict and are right. The search is on the words, so it is a sample.

```text
docs/architecture.md, and the `to` of the same rule in frame/design.md, in place of the sentence that opens
"Where a round record's target names a later commit":

Where a round record's target names a later commit, a round read the branch since, and the inspection starts a new session. It starts a new one too where the branch no longer holds the inspected commit.

docs/architecture.ko.md, and the `to` of the same rule in frame/design.md, in place of the two sentences from
"어느 회차 기록의 target이" to "첫 검수처럼 브랜치를 읽기 때문입니다.":

어느 회차 기록의 target이 그보다 뒤의 커밋을 말하면 그 뒤로 회차가 브랜치를 읽은 것이므로 검수는 새 세션으로 시작합니다. 검수한 커밋을 브랜치가 더는 갖고 있지 않을 때도 새 세션으로 시작합니다.

apps/desktop/src/daemon/session-resume.ts, the end of the docstring of `earlierInspection`, in place of
"and where a review round read the branch after it: the inspector then audits as a first run does.":

and where a review round read the branch after it. What the new session is handed is `stage-records.ts#inspectionStage`'s.
```

```aicd
verdict: fixed d8c2840e9
answer: the finding holds, and its text stands in the five places it names. One further place gave the same reason in other words: the lead of the second bullet of `changelog.md` said that a new session starts wherever the audit asks for it, over a list that holds an inspection after a round, and it now gives no such reason. The command of `evidence:`, run again at the fix, still prints two lines of `apps/desktop/role-bundle/agents/inspector.md`, 524 and 526, which speak of an earlier section with no row and of a `withheld` verdict and are right, and the lines of this record that quote the old text. `frame/grounding.md:90` gives the reason in general too, that the rule of #1793 has an inspection after a round audit as a first one does. That rule says it after `withheld` alone. The fix pass leaves that line, which is the framer's, and the hand-back names it. The behaviour is unchanged.
location: `docs/architecture.md:463`, `docs/architecture.ko.md:463`, `apps/desktop/src/daemon/session-resume.ts:118`, `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md:90`, `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md:100`, `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/changelog.md:6`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the case that runs under two accounts still notes each folder the listing is asked of and expects the one account's folder, in `apps/desktop/test/chain-resume.test.ts`. Phase 3 leaves that case's assertions as they were, and an inspection takes the same look through the same method.

```aicd
confirms: round-2#2
```
What holds: *The reading that shows the saving* of `frame/design.md` counts the reopened closes beside the medians, and says what a smaller share decides.

What matched: whether the change does what the issue asks. An inspection after a verdict goes on from the session that gave it under the bound of a verifying round, and a first inspection has no verdict block to go on from. Read at `apps/desktop/src/daemon/session-resume.ts:120`, `apps/desktop/src/daemon/stage-records.ts:200` and `apps/desktop/src/daemon/daemon-chain-run.ts:969`. With phases 1 and 2 in the base, each *Done when* item of the issue is built.

What matched: whether the inspector stays independent. Four guards hold it, and each turned a case red when the round broke it:

- A first inspection never resumes, since no verdict stands.
- The conversation is looked for among the entries of the kind `inspection` alone, by the session the verdict names. No entry of a build, a fix pass or a round matches. `recordVerdict` also refuses a verdict whose session is one of the builders.
- A round whose target follows the verdict's commit gives a new session after every verdict.
- Nothing is carried over by the daemon. The definition has the resumed inspector take each read and each command the rule gives again at the audited commit, and stand on the committed section only where a new session does.

What matched: whether the ledger entry that gave the verdict is found rightly. `recordVerdict` commits only where the head is still the one the step was read at, so the parent of the verdict's commit is the head the session started on. Where that does not hold, the comparison fails and the inspection starts new, so a wrong guess costs one saving and no independence:

- A merge of the base after the verdict changes nothing of `inspection.md` on the branch's own line, so the verdict's commit is still found and the inspection resumes.
- A person's commit between the session's start and its verdict makes `recordVerdict` refuse, so no verdict stands.
- A person's later commit that edits `inspection.md` becomes the newest one that changed the file, its parent is another commit, and the inspection starts new.
- A rebase changes the hashes and takes the inspected commit off the branch, so the inspection starts new.
- An inspection in a pane leaves no session in its ledger entry, so an inspection the daemon runs after it starts new. The chain command ignores what the later inspection may go on from.
- An inspection that finished in the same session and wrote no verdict is the newest entry and has another head, so the next one starts new.

What matched: whether the four choices the crafter names hold. The first two, that the resumed inspector stands on the committed section as a new session does and that the rule speaks of reads and commands, follow the definition #1793 wrote. The third, a new session after a round whatever the verdict, is the stricter reading, and finding 1 is about the reason given for it alone. The fourth holds as well: after `undecided` the prompt carries only what changed, and the definition says where the rest stands. The line above the paths names the commit the run read, and says nothing of a lapse that did not happen.

What matched: whether the merge of the base fits. Git made the resolution itself, and the merged tree equals its own merge of the two parents. The sentences of #1790 in `inspector.md` on a weighed finding, on a follow-up step and on not running a passed case again stand in steps and rules a resumed run reads as a new one does. "Take each read and each command that they give again" does not ask for a passed case again, since no rule gives that run. #1790 changed the prompt of the fix pass and not the inspection's, and in `docs/architecture.md` it speaks of the weighing alone.

What matched: whether what worked before still works. The prompt of a new session is built as before, a pane's chain takes that prompt, and a stage given nothing to go on from is unchanged.

What matched: whether the changed wait of two cases in `apps/desktop/test/chain-resume.test.ts` hides a failure. It does not. Each start must still come within the same bound, the chain must still rest, and every assertion after it is unchanged. A chain that stops early now fails at the wait for the start that never came, and that wait names the round.

What matched: whether the changelog misleads by holding both parts. It does not. The second part leads, the first stands under a heading that says it merged as #1813, and no bullet of either part contradicts the other. The release's note is built from this one fragment, so taking the first part out would lose it there.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the file runs the steps of a work item's chain, and it gained one argument of the inspection's step and its docstring, while the decision stands in `session-resume.ts`.

One subject: `apps/desktop/test/chain-prompts.test.ts` the file holds what the prompts of the chain say, and it gained one assertion on the inspection's prompt.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, `gated`: `apps/desktop/test/role-session-resume.test.ts:50` stands. It alone shows that the installed CLI goes on under a conversation's own id for an inspection too, and that the entry holds that inspection's part alone. `role:refusal:resume` runs it.

## Nits

| What differs | Location |
|---|---|
| The pull request's body will carry "Every inspection starts a new session until phase 3 merges" and "A repository whose verifying rounds resume shows two stages with one session id", and this pull request is phase 3. What holds after it: the first verifying round and the first later inspection after an update start fresh, and a repository whose rounds or inspections resume shows one session id in several entries | `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/plan.md` *Operational impact* |
| H4 (b) names an inspection's conversation by `inspected-by:` alone, and the build also holds its entry to the head the session started on | `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md` *Data & interfaces* |
| H6 says that no row of the earlier section is a result at the audited commit, and speaks of each run the rule gives. The definition has the run stand on the committed section for the rest, and speaks of each command | `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a resumed inspector on a login follows the rule: reads at the new commit, and carries no verdict and no result over | the open row of `gaps.md` | the orchestrator, by the run on a login that row names |
| Whether a resumed inspection costs less than a new one. Q1 measured a verifying round alone | `frame/design.md` *The reading that shows the saving* | the orchestrator who takes that reading, once five resumed inspections stand |
| Whether a resumed inspector withholds as readily as a new one. The reading counts reopened closes for rounds, and names no such count for inspections | `frame/design.md` *The reading that shows the saving* | the orchestrator who takes that reading |
| The run of `role:refusal:resume` on the installed CLI, which the phase record claims and this round did not take | `apps/desktop/test/role-session-resume.test.ts` | the inspector, or the orchestrator's run on a login |
| Whether the pull request check takes the closes of rounds 1 and 2. Their `fixed` commits stand on the first part's branch, which merged by squash, so this branch does not descend from them, and `chain_check.py` prints a line for each when it reads this worktree. It exited 0 with no pull request open, so the round cannot say what it does on one | `trail/rounds/round-1.md`, `trail/rounds/round-2.md` | the orchestrator, before the pull request opens |
| The whole suite, the repository-wide lint and the typecheck | the merged tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/session-resume.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/session-resume.test.ts --bail=1'"`, in a clone of the target. Its breaks: in `earlierInspection`, each of the conditions on the session, on `startedOn`, on `held` and on `roundAfter` out, and the oldest verdict in place of the newest; in `resumeOf`, any session, any kind, the condition on the head out, the one on the newest entry out, the one on `finished` out, and `resumed` not read | `11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (14.1s)` |
| The same for `apps/desktop/src/daemon/stage-records.ts` on `test/stage-records.test.ts`. Its breaks: the verdict's commit in place of its parent, `held` always true, `roundAfter` always false, `roundAfter` without the condition that a round stands, the first round in place of the last, `mayResume` null, and the whole diff in the resumed prompt | `7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (91.0s)` |
| The same for `apps/desktop/src/daemon/daemon-chain-run.ts` on `test/chain-resume.test.ts`, with `}, undefined, mayResume);` made `});` | red, on the new case of S7, S9 and S16 alone |
| `node scripts/test-in-electron.mjs test/test_tmp_verdict_entry.test.ts`: the world of `test/stage-records.test.ts` with a withheld run 1, a changelog commit, and then in turn nothing, a merge of the base with the gate's run after it, a person's commit that edits `inspection.md`, and a rebase. It compares the head the build works out with the parent of the verdict's commit. The merge's case was run a second time, since the first lacked the gate's run it owed | the same head after nothing and after the merge, whose paths then hold what the merge brought; another head after the person's commit; after the rebase the records owe a round first |
| `git merge-tree --write-tree 1ff92ea71^1 1ff92ea71^2` against `git rev-parse 1ff92ea71^{tree}` | one tree, `24303a077` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, two files, each named under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, one line, answered under `## Confirmations` |
