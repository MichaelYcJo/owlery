# Review round 2: 1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow

```iadd
target: 582ff529, fixes 1705a7c1..582ff529
```

A verifying round. Its range is the fix pass `96959e5c`, the orchestrator's fold of the frame's check lines `6f834a95`, and the commit that closed round 1's findings `582ff529`. The range holds no merge of the base: `origin/release/v0.4.0` stands at `097bf26c`, the merge base round 1 read. The round read `routing.md`, the frame's three files, `gaps.md`, `changelog.md`, both phase records and round 1 whole at `582ff529`, and the fix diff `git diff 1705a7c1..582ff529`. It worked in a `git clone --no-local` of the branch at `582ff529` under its scratch directory, whose `node_modules` links to the worktree's.

Carried from round 1, not established again: where each subject lives (`agent-definition.ts`, `workflow-repository.ts#repositoryReads`, `claude-stage-agents.ts`, `claude-roles.ts#rulesHead` and `#rulesText`, `chain-command-stages.ts#handed`), and that a role session receives its rules file through `--append-system-prompt-file` (`claude.ts:118`). Every verdict below is this round's own.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: round 1 found that the stage agent's body told a role session to read a rules file "that your prompt names", which no prompt of a role session names. At `582ff529`, `apps/desktop/src/daemon/adapters/claude-stage-agents.ts:33` gives each launch its own sentence. A session Owlery launched has the rules file in its context after the body, which matches `claude.ts:118`, where the file is appended to the system prompt, and the role session's head at `claude-roles.ts:142`, which says not to open the documents again. A subagent is told that its starting session's message names the rules file, which matches `role-bundle/skills/inspection/SKILL.md:168-169`, where the pane's session tells the subagent to read the file at `rules`. The fix claimed that `git grep -n -F "The definition of the stage you run" HEAD -- apps` prints only the body and its case. The round ran that search at `582ff529` and it printed only those two places. `git grep -n -F "your prompt names" HEAD -- apps docs` prints no line about a rules file. `apps/desktop/role-bundle/README.md:12` says only that the stage agent's text puts the definition in its rules file, which still holds. The fix claimed it never ran the new assertions at `claude-stage-agents.test.ts:40-41` against the old body. By reading, the first assertion fails against that body: the old text reads "in the rules file that your prompt names, after the file's head", and that string does not contain "is in your rules file, after the file's head". The case passed in this round's run on the restored clone.

The sentence for a subagent, "Where a session started you as its subagent, its message names the rules file: read it whole first", has no assertion in `apps/desktop/test/claude-stage-agents.test.ts:31-48`. That is no finding. If the sentence were removed, a pane's subagent would still be told to read the file by the session's message (`skills/inspection/SKILL.md:168-169`), so no behaviour would change. The sentence "Where Owlery launched your session" can also be read as true in a pane, since Owlery's window starts the pane's `claude`. No wrong act follows from that reading: the next sentence tells a subagent to read the file, and the first sentence forbids nothing.

```iadd
confirms: round-1#2
```
What holds: round 1 found that the `## Rule changes` check lines left out the test file that holds the daemon's cases and named a file that holds none. At `582ff529`, `frame/design.md:118` and `:123` (the `docs/iadd.md` and `docs/iadd.ko.md` paragraphs) end with `apps/desktop/test/chain-workflow.test.ts`. `:158` and `:163` (the `docs/architecture.md` and `docs/architecture.ko.md` paragraphs) name it where `apps/desktop/test/daemon-role-sessions.test.ts` stood. `chain-workflow.test.ts:184` holds the ledger's `given.agent` path, and `:217` holds the daemon's refusal of a workflow whose definition is refused. These are the daemon-side sentences of the four paragraphs. Over the work item's directory, `git grep -n -F "daemon-role-sessions.test.ts" 582ff529` prints only lines of round 1's own record. `agentic rules --check`, run at the worktree's head, printed "all 306 check lines in 15 rule files hold", exit 0, which agrees with the fold's answer.

```iadd
confirms: round-1#3
```
What holds: round 1 found that the chain command's refusal case claimed to stop a stage that names the bundle's definition, and never handed such a stage. At `582ff529`, `apps/desktop/test/chain-command-stages.test.ts:222-231` sets the round back to the Owl Chain's own `agent`, read from `owl-chain.json`. It commits the fix pass's definition with a `tools` key, then expects `owed` to end with code 1, no output, a sentence at `stages.fix-pass.agent`, and the stale prompt kept. Once the round names the bundle's definition, no stage names `reviewer.md` (the judgment names `judge.md`). Its leftover `name: crafter` is therefore not read, and the refusal comes from the fix pass's definition alone.

The fix pass claimed the case was never seen red. The round showed it red with a mutant in the clone. The mutant keeps a definition's refusal in place of throwing it (`workflow-repository.ts#repositoryReads`). `chain-command-stages.ts#handed` then refuses only a stage that runs a definition of its own. The mutant keeps each earlier refusal of the case: the round's own definition, valid or refused, is still refused by the kept sentence. It lets a stage on the bundle's definition through. Run against the mutant, the case failed at `chain-command-stages.test.ts:229`, `expect([bundleRound.code, bundleRound.out]).toEqual([1, ""])`, which received code 0 and `owed`'s line for round 1 with `"agent":"owlery:proofer"`. Both earlier refusals in the same case passed before that line. So the new step separates the refusal of a stage on the bundle's definition from the refusal of a stage on a definition of its own, and the case before the fix did not separate them. The round restored both files with `git checkout --` and `git status --short` listed no source file. The case passed again on the restored clone.

The daemon has no such case. Its refusal case, `chain-workflow.test.ts:217-237`, refuses the round's own definition, and the round is the first stage it launches. The daemon reads the workflow through the same `workflow-choice.ts#workItemWorkflow` as the chain command (`workflow-choice.ts:152`, `chain-command-here.ts:197`), and that function refuses the whole file. The case's name claims nothing about a stage on the bundle's definition, and round 1 located its finding at the chain command's case alone. This round opens no finding for the daemon. It names the gap here so a later change to the daemon's handling of a refused workflow knows that no daemon case pins it.

What matched: the fold `6f834a95` changes only the four `check:` lines of `frame/design.md`, and the fix pass `96959e5c` changes only the stage agent's body sentence and the two cases. `git diff --stat 1705a7c1..582ff529` shows those files, plus round 1's close blocks. No other acted-on record changes in the range. Read at `582ff529`, `routing.md`, `gaps.md` `## Not verified`, `changelog.md` and `frame/plan.md` *Judgments of the run* still agree with the code. The changelog states nothing about the stage agent's body text.

One subject: `apps/desktop/test/chain-command-stages.test.ts` (866 lines, 779 at the merge base). It still holds the chain command's stage subcommands alone. The fix adds ten lines to an existing case of `owed` under a refused definition.

The broad gate, the repository-wide lint and the typecheck were not run by this round: rule 2 gives them to the orchestrator once the rounds settle, and `gaps.md` names the orchestrator. This round leaves nothing open. What comes due is the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a pane's subagent of `owlery:stage-<stage>` and a role session launched with it hold the grant's tools and no other, and follow the new body sentence and the definition, on a real `claude` login | `frame/questions.md` Q1 | The owner, with Q1's run on a build of this branch |
| The broad gate, the repository-wide lint and the typecheck at `582ff529` | `node scripts/gate.mjs` | The orchestrator, once the rounds settle |
| The built-app suite after the fix pass changed the stage agent's body, which the build writes into the built bundle | `apps/desktop/test/role-bundle-app.test.ts` | The orchestrator, in its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0`, at the repository's top of the worktree | named `apps/desktop/test/chain-command-stages.test.ts` alone: 866 lines, 779 at the merge base, exit 0 |
| `agentic rules --check`, in the worktree | "all 306 check lines in 15 rule files hold", exit 0 |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/chain-command-stages.test.ts -t "ends refused"`, in `apps/desktop` of the clone with the mutant of `workflow-repository.ts#repositoryReads` and `chain-command-stages.ts#handed` | 1 case failed at `test/chain-command-stages.test.ts:229`, received code 0 and round 1 handed as `owlery:proofer`; 36 skipped; exit 1 |
| `git checkout -- apps/desktop/src/daemon/workflow-repository.ts apps/desktop/src/daemon/chain-command-stages.ts`, then `git status --short`, in the clone | the two files restored; only the two `node_modules` links listed |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/chain-command-stages.test.ts test/claude-stage-agents.test.ts`, in `apps/desktop` of the restored clone at `582ff529` | 2 files and 40 cases passed, exit 0 |
| `git grep -n -F "The definition of the stage you run" HEAD -- apps` | `claude-stage-agents.ts:33` and `claude-stage-agents.test.ts:40` |
| `git grep -n -F "daemon-role-sessions.test.ts" 582ff529 -- agentory/threads/1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow` | lines of `trail/rounds/round-1.md` alone |
