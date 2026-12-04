# Review round 1: 1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow

```iadd
target: 8d5f3bb9 against origin/release/v0.4.0
```

The round reviewed the branch against `origin/release/v0.4.0` at `097bf26c`, the merge base: phase 1 (`dde33630`, `768b8d2f`, `dbbb144f`, `787208bc`, records `836f4ed1`), the orchestrator's row `68ace0f6`, phase 2 (`b18e1a43`, records `63e5d634`) and the clean merge of the base `8d5f3bb9`. It read `routing.md`, the frame's three files, `gaps.md`, `changelog.md` and both phase records whole, and issue #756 as `gh issue view 756` printed it. No earlier round record stands, so nothing is carried from one. The merge brought in #822's work, whose pane stage entries carry `given: null` (`apps/desktop/src/daemon/pane-stage-entries.ts`), so it meets this work's `given.agent` only in a role session's entry, which this work writes and #822 does not.

## Findings

### 1. The stage agent's body tells a role session to read a rules file that its prompt never names

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/adapters/claude-stage-agents.ts:33`, `apps/desktop/test/claude-stage-agents.test.ts:40`
evidence: read `apps/desktop/src/daemon/adapters/claude-stage-agents.ts:33`, `apps/desktop/src/daemon/adapters/claude.ts:118`, `apps/desktop/src/daemon/adapters/claude.ts:545-549`, `apps/desktop/src/daemon/adapters/claude-roles.ts:142`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:157-171`; executed `grep -n -i "rules file\|system prompt" apps/desktop/src/daemon/chain/prompts.ts apps/desktop/src/daemon/daemon-role-sessions.ts` (no line), `git grep -n -F "The definition of the stage you run" HEAD -- apps` (the two locations)
```

Why it matters: one stage agent body serves both launches, and H4 asks it to say that the session's definition is the one its rules file carries after the head. The build's body says more than that: "The definition of the stage you run is in the rules file that your prompt names, after the file's head, and the stage's documents follow it. Read the rules file whole, then the prompt, and do what they say." That holds in a pane, where the session tells the subagent to read the file at `rules` (`skills/inspection/SKILL.md` *A role is a subagent of the bundle*). It does not hold in a role session. There the daemon hands the rules file with `--append-system-prompt-file` (`claude.ts:118`), so its text follows the stage agent's body in the system prompt, and the stage's prompt names no rules file (the search over `chain/prompts.ts` and `daemon-role-sessions.ts` printed nothing). The rules head of a role session then says the opposite: "Each is in your context already, so do not open it again" (`claude-roles.ts:142`). A role session under a person's definition therefore opens with an instruction to find and read a file that no prompt names, followed by a head that forbids opening it. A session that acts on the first sentence spends turns looking for a file, or reports that its prompt named none. The plan leaves the body's text to the build (*Alternatives considered*, the row on the text of a stage agent's body), so this is judged as code: a wrong sentence an agent reads and acts on. The fix reaches each statement `git grep -n -F "The definition of the stage you run" HEAD -- apps` printed, the body and the case that pins it. That search is a sample by wording. `apps/desktop/role-bundle/README.md` *The two launches* and the `## Rule changes` paragraphs say only that the definition is in the rules file, which still holds after the fix.

```ts
// apps/desktop/src/daemon/adapters/claude-stage-agents.ts, the body's sentence:
    "This agent states no rule of a role. The definition of the stage you run is in your rules file, after the file's head, and the stage's documents follow it. Where Owlery launched your session, the rules file is in your context already, after this text. Where a session started you as its subagent, its message names the rules file: read it whole first. Then do what your prompt says.",

// apps/desktop/test/claude-stage-agents.test.ts:40
      expect(body, pair.stage).toContain("The definition of the stage you run is in your rules file, after the file's head");
      expect(body, pair.stage).toContain("Where Owlery launched your session, the rules file is in your context already");
```

```iadd
verdict: fixed 96959e5c
answer: Took the paste-ready body sentence as written after reading it against both launches: a role session has the rules file in its system prompt after the body (`claude.ts:118`), a pane's session names the file in its message. `git grep -n -F "The definition of the stage you run" HEAD -- apps` still prints the body (`claude-stage-agents.ts:33`) and the case (`claude-stage-agents.test.ts:40`), both now the new text; no other statement stands. The case pins both new sentences, and was not run against the old body, so no red is shown for it. The narrow run passed.
```

### 2. The check lines of the rules name a test file that holds no case of them, and leave out the file that holds the daemon's cases

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow/frame/design.md:118`, `agentory/threads/1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow/frame/design.md:123`, `agentory/threads/1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow/frame/design.md:158`, `agentory/threads/1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow/frame/design.md:163`
evidence: executed `grep -n -c "definition" apps/desktop/test/daemon-role-sessions.test.ts` (0), `git diff --stat origin/release/v0.4.0...HEAD -- apps/desktop/test/daemon-role-sessions.test.ts` (no change), `git grep -n -F "daemon-role-sessions.test.ts" HEAD -- agentory/threads/1796340994-a-stages-agent-is-the-bundles-definition-in-every-workflow` (lines 158 and 163); read `apps/desktop/test/chain-workflow.test.ts:184-237`
```

Why it matters: H6 states that the cases holding each rule of `## Rule changes` stand in the test files its `check:` line names, and the settle writes these lines into the policy documents, where a later change to the rule runs them. The `docs/architecture.md` and `docs/architecture.ko.md` paragraphs end with `apps/desktop/test/daemon-role-sessions.test.ts`. That file holds no case of a definition of a workflow's own: the word `definition` is absent from it, and the branch does not change it. The case that holds the paragraph's sentence "A role session's ledger entry names the same path" is phase 2's case in `apps/desktop/test/chain-workflow.test.ts:184`, which no check line names. The `docs/iadd.md` and `docs/iadd.ko.md` paragraphs say the grant holds "in a role session of the daemon" and that "a definition that is refused refuses its workflow". Their daemon-side cases are the same file's two cases (`chain-workflow.test.ts:184` and `:217`), which their check lines leave out too. A reader who changes either rule and runs its check files runs no case of the daemon's chain under a person's definition, and no case of the ledger's path. `agentic rules --check` reads only that each named file exists, so it does not catch this. Phase 1's record and phase 2's record do not mention the check lines.

```text
frame/design.md, lines 118 and 123 (docs/iadd.md and docs/iadd.ko.md):
    check: apps/desktop/test/agent-definition.test.ts apps/desktop/test/workflow-repository.test.ts apps/desktop/test/claude-stage-agents.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-workflow.test.ts

frame/design.md, lines 158 and 163 (docs/architecture.md and docs/architecture.ko.md):
    check: apps/desktop/test/claude-stage-agents.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-workflow.test.ts
```

```iadd
verdict: fixed 6f834a95
answer: The orchestrator folded the frame, which the crafter does not write: the `docs/iadd.md` and `docs/iadd.ko.md` check lines gain `apps/desktop/test/chain-workflow.test.ts`, and the `docs/architecture.md` and `docs/architecture.ko.md` check lines name it in place of `apps/desktop/test/daemon-role-sessions.test.ts`, as the round's paste-ready lines give them. `agentic rules --check` printed "all 306 check lines in 15 rule files hold".
```

### 3. The chain command's refusal case claims to stop a stage that names the bundle's definition, and hands none

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-command-stages.test.ts:204-226`
evidence: read `apps/desktop/test/chain-command-stages.test.ts:157-166`, `apps/desktop/test/chain-command-stages.test.ts:204-226`, `apps/desktop/test/chain-workflow.test.ts:217-237`
```

Why it matters: acceptance row 6 promises that where any stage's definition is refused, every stage of the work item is refused, "and no stage runs on the bundle's definition in its place". The case's name says the chain command "stops every stage of the work item, one that names the bundle's definition among them". The workflow `mineOn` commits names a definition of its own for the round, the fix pass and the judgment (`:159`). The only stage the case hands after the refusal is round 1, whose `agent` is `./agents/reviewer.md`, so no stage that names the bundle's definition is ever handed under a refused workflow. The daemon's case (`chain-workflow.test.ts:217`) refuses the round's own definition and stops at that same round, so it does not show this either. The code keeps the promise, since `repositoryWorkflowOf` throws for the whole file. The case's name tells the next person who edits it that this is pinned, and it is not. The fix makes the case show what its name says: the round names the Owl Chain's definition while the fix pass's definition is refused.

```ts
// apps/desktop/test/chain-command-stages.test.ts, in the refusal case, after the two refusals and before the other work item:
      // The round names the bundle's definition again, and the fix pass's definition is refused: the round is refused with it.
      const owlRound = (JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as { stages: { round: { agent: string } } }).stages.round.agent;
      const mineFile = JSON.parse(read(join(on.repo, "agentory/workflows/mine.json"))) as { stages: Record<string, object> };
      write(on.repo, "agentory/workflows/mine.json", JSON.stringify({ ...mineFile, stages: { ...mineFile.stages, round: { ...mineFile.stages.round, agent: owlRound } } }));
      write(on.repo, FIXER, `---\nname: crafter\ntools: Read\n---\nFix.\n`);
      commitAll(on.repo, "docs: run the bundle's reviewer, and let the fixer name a tool");
      const bundleRound = await on.run(["owed"]);
      expect([bundleRound.code, bundleRound.out]).toEqual([1, ""]);
      expect(bundleRound.err).toContain("is refused at `stages.fix-pass.agent`");
      expect(read(prompt)).toBe("stale\n");
```

```iadd
verdict: fixed 96959e5c
answer: Took the paste-ready lines. The round of the case now names the bundle's definition (read from `owl-chain.json`) while the fix pass's definition names a tool, and the case expects the refusal at `stages.fix-pass.agent`, exit 1, no output and the stale prompt kept. The case passes against the code, which already keeps the promise. Its red was not shown: a mutant that lets the fix pass's definition through when it names only `Read` was started, and the shared heavy lock stayed held by another work item's gate for over 35 minutes, so I stopped the run and restored the file; `apps/desktop/src/daemon/workflow-repository.ts` is unchanged from HEAD. The red is owed by the orchestrator or a later pass.
```

## Confirmations

What matched: *Scope* item 1 and H2. `apps/desktop/src/daemon/agent-definition.ts#definitionOf` reads the frontmatter as H2 gives it: a first line `---`, the next `---` closing it, key lines of letters, digits, `-` and `_`, continuation lines that open with white space, empty lines passed over, `name` required and equal to the role, `description` optional, and no other key. The body after the frontmatter is the stage's prompt. Each refusal of acceptance row 5 that the text gives has a case in `apps/desktop/test/agent-definition.test.ts:27-59`, executed in the narrow run below.

What matched: *Scope* item 2, H1 and H3. `apps/desktop/src/daemon/workflow-repository.ts#repositoryReads` reads a `./` agent through the same `own` closure as a document, so the `..` part, the plain-file test and the bound of `repository-file.ts` refuse at `stages.<kind>.agent` (`workflow-repository.test.ts:104-119`). A definition's refusal is thrown through `refuse` with the key, so the sentence names the workflow file, the key, the definition and its key, and refuses the whole file (`workflow-repository.test.ts:81-102`). Executed in the narrow run. Phase 1 claimed it moved the bundle's reading unchanged into `workflow.ts#bundleAgent`. The diff's removed lines of `workflow.ts#stageAt` and the added `bundleAgent` match line for line, apart from the key passed in, so a stage that names the bundle's definition is read as before (acceptance row 7). The `./` reading itself stands in `workflow-repository.ts`, where *Scope* item 2 places it.

What matched: phase 1's claim that `ownPathsNamed` now names a stage's `agent`. `workflow-repository.ts:156-169` reads `agent` beside `documents`, `heldAt` joins both with `posix.join`, as `repositoryReads` does, and the case at `workflow-repository.test.ts:200-208` reads the committed text and not the edit no commit holds (acceptance row 9).

What matched: *Scope* item 3 and H4. `apps/desktop/src/daemon/adapters/claude-stage-agents.ts#stageAgentText` writes `tools:` from `claude-roles.ts#toolsOf`, the same function the role launch's `--tools` reads (`claude.ts:549`). It writes no `model:` line and a name, `stage-<stage>`, that is no role's. `apps/desktop/build.mjs:86-89` calls `writeStageAgents` after `writeDefinitionModels`. The tree's bundle holds no `stage-*.md` (`claude-stage-agents.test.ts:55-67`), and a workflow that names a stage agent's path is refused at its `name:` line (acceptance row 8, `claude-stage-agents.test.ts:69-83`). Executed in the narrow run. The built-app case at `role-bundle-app.test.ts:51` was read, not run, in this round.

What matched: H5 and acceptance rows 3 and 4. `claude-roles.ts#agentOf` names `owlery:stage-<stage>` where `Stage.definition` is set. `claude.ts:549` takes `tools` from `toolsOf(role)` and never from the definition. `daemon-role-sessions.ts:513` writes `given.agent` from `Stage.agent`, which is the definition's path from the repository's top. The cases at `claude-role-launch.test.ts:306-356` and `chain-workflow.test.ts:184-214` hold each, executed in the narrow run. Phase 2 claimed it changed no behaviour of the source, and its commit `b18e1a43` changes two doc comments and two test files, which holds.

What matched: *Scope* item 4 for a pane. `chain-command-stages.ts#handed` prints `agentOf(stage)` and writes `rulesText(..., "pane")`, and the cases at `chain-command-stages.test.ts:169-202` hold the agent printed, the model and the definition's place after the head and before the core. Executed.

What matched: the `from` value of each `## Rule changes` operation. `git grep -c -F` found the four values on `docs/iadd.md` and `docs/architecture.md` sentences in `docs/` at HEAD. It found the four values that quote #347's text in the `to` lines of #347's `frame/design.md` at HEAD, so the settle finds each in merge order.

What matched: `changelog.md`'s claim that the window's inspection sheet shows the definition's path. `apps/desktop/src/renderer/view/inspection.ts:106-107` prints `given.agent` beside the documents, whatever the path's root.

What matched: `gaps.md` `## Not verified`. Its rows name the orchestrator for the broad gate and the owner for `frame/questions.md` Q1 and the real-`claude` test files, so the suite stands labelled `unverified` with its answerer.

What matched: each new case was read against the cases of the function it covers. The new cases of `claude-roles.test.ts:143-167` and `claude-stage-agents.test.ts:31-83` overlap only in the assertion that a stage agent's name is no role's, and each holds facts the other does not. No new case covers nothing its group already covers.

One subject: `apps/desktop/test/chain-command-stages.test.ts` (856 lines, 779 at the merge base) holds the chain command's stage subcommands alone, and the cases this work adds are `owed` for a stage that runs a definition of the workflow's own, inside that subject.

Placement of subjects: `agent-definition.ts` and `claude-stage-agents.ts` are new modules, as *Scope* items 1 and 3 place them. `stageAgentName` stands in `claude-roles.ts`, which *Scope* item 4 names as the home of the agent's name. `workflow.ts` gains only `StageReads.agent`, `AgentRead` and `bundleAgent`, the bundle's own reading.

The broad gate and the typecheck were not run by this round: rule 2 gives them to the orchestrator after the rounds settle, and `gaps.md` names the orchestrator. The phase records' `agentic mutate` batches and seen-red claims were read and not re-run. They agree with the guards each case holds, as far as reading shows.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a pane's subagent of `owlery:stage-<stage>` and a role session launched with it hold the grant's tools and no other, and follow the definition's body, on a real `claude` login | `frame/questions.md` Q1 | The owner, with Q1's run on a build of this branch |
| The built-app suite at `8d5f3bb9`, after the merge of the base brought in changes to `apps/desktop/role-bundle/` | `apps/desktop/test/role-bundle-app.test.ts` | The orchestrator, in its broad run |
| The broad gate, the repository-wide lint and the typecheck | `node scripts/gate.mjs` | The orchestrator, once the rounds settle |

## Probes

| Command | Result |
|---|---|
| `sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/agent-definition.test.ts test/workflow-repository.test.ts test/claude-stage-agents.test.ts test/claude-roles.test.ts test/claude-role-launch.test.ts test/chain-command-stages.test.ts test/chain-workflow.test.ts`, in `apps/desktop` at `8d5f3bb9` | 7 files and 109 cases passed, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | named `apps/desktop/test/chain-command-stages.test.ts` alone: 856 lines, 779 at the merge base |
| `grep -n -c "definition" apps/desktop/test/daemon-role-sessions.test.ts` | 0 |
| `grep -n -i "rules file\|system prompt" apps/desktop/src/daemon/chain/prompts.ts apps/desktop/src/daemon/daemon-role-sessions.ts` | no line |
