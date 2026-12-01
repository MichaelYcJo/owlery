# Review round 1: 1796016630-the-role-bundles-texts-hold-what-it-ships

```iadd
target: 32026be1 against origin/release/v0.3.0
```

The round read the branch against its base at `ec673461`, the merge base. It weighed what the owner scoped: whether each *Scope* item of `frame/design.md` is kept by the bundle's texts and prompts as they ship and held by a case that can fail, and whether a role session that reads the rewritten texts is led wrong. It did not compare the texts with the frame's sentences line by line. Round 1 has no earlier record, so nothing was carried.

## Findings

### 1. Two texts cite *The route, before the first edit* for "whatever needs a person is asked once, in one batch, before the first edit", and that section tells the pane's session to ask nothing but the route and the models

```iadd
severity: should
location: `apps/desktop/role-bundle/skills/core/SKILL.md:90-95`, `apps/desktop/role-bundle/skills/implement/SKILL.md:150-153`, `apps/desktop/role-bundle/skills/implement/SKILL.md:243-248`
evidence: executed `git grep -n -F 'batch' 32026be1 -- apps/desktop/role-bundle`; read `apps/desktop/role-bundle/skills/inspection/SKILL.md:28-57`, `apps/desktop/role-bundle/agents/orchestrator.md:94-97`, `apps/desktop/role-bundle/agents/orchestrator.md:205-214`, `apps/desktop/role-bundle/agents/orchestrator.md:267-293`
```

Why it matters: every role loads `skills/core/SKILL.md`, and a pane's session that runs the Owl Chain loads both it and `skills/inspection/SKILL.md`. The rewritten citation sends the batch rule to a section that states another rule. A pane's session that reads both is told two different things about what it asks before its first edit.

Grounds. Phase 3 rewrote the citations of AgenticSeal's `skills/implement/orchestration.md` *Orchestrator: what needs a person is asked in one batch, before the first edit* to `skills/inspection/SKILL.md` *The route, before the first edit*, at three places:

- `skills/core/SKILL.md:92-95`: "Whatever needs a person is asked once, together, before the first edit of the person's request, for every issue it names, as `skills/inspection/SKILL.md` *The route, before the first edit* states."
- `skills/implement/SKILL.md:150-153`: "What needs a person is asked once, in one batch, before the first edit of the person's request, whatever number of issues the request names: `skills/inspection/SKILL.md` *The route, before the first edit* says how a pane's session asks it."
- `skills/implement/SKILL.md:243-245`: "`questions.md` ... starts with the batch collected before the first edit (`skills/inspection/SKILL.md` *The route, before the first edit*)".

The cited section (`skills/inspection/SKILL.md:28-57`) has the session run `choose-route`, put the route's questions in one `AskUserQuestion` call, add the one question of the models, and then says at `:51`: "Ask nothing else at the start but the one question of the models". It collects no batch for `frame/questions.md`, and it names nothing of the issues a request hands over. So the citing sentences claim it states a rule that it in fact narrows and forbids. A pane's session with a question about the issue's content follows core and asks it before the first edit, or follows the cited section and asks nothing. The case of *Scope* item 10 passes all three citations, because the heading stands in the file (kind F reads that the words stand, not what the section says).

In Owlery the batch is the work item's batch that Owlery asks (`agents/orchestrator.md:94-97` and `:213`, "Owlery asks the person each recommendation in the work item's batch"). A question that arises after it is first decided from the code and the policy (`agents/orchestrator.md:267`, **A question is first decided from the code and the policy.**), and under `Automation` `yes` it becomes a row of `frame/questions.md` with its default (`skills/inspection/SKILL.md:207-213`).

The search `git grep -n -F 'batch' 32026be1 -- apps/desktop/role-bundle` also prints `skills/implement/SKILL.md:248` ("the batch is what keeps it from being the only way they arrive"), `:269` (the `routing.md` row, "from the batch it asked") and `:272` (the `frame/questions.md` row, "one batch before the first edit"). Those three cite nothing. The snippet below covers `:248`. The fix pass owes `:269` and `:272` a read against the rewritten sentences, and says in its answer whether each stands. A search on one word is a sample under contract rules 12 and 19: a statement of the batch in other words escapes it.

```markdown
<!-- skills/core/SKILL.md, the last sentence of **Asking a person is the most expensive step.** -->
Whatever needs a person is asked once, together, in the work item's batch
that Owlery asks before the first edit. A pane's session asks the route
there and nothing else (`skills/inspection/SKILL.md` *The route, before the
first edit*), and a question that arises later is first decided from the
code and the policy (`agents/orchestrator.md` *A question is first decided
from the code and the policy*).

<!-- skills/implement/SKILL.md, the paragraph after the list of section 1 -->
What needs a person is asked once, in the work item's batch, before the
first edit of the person's request, whatever number of issues the request
names. A pane's session asks the route there and nothing else
(`skills/inspection/SKILL.md` *The route, before the first edit*). A
question that arises later is first decided from the code and the policy,
as `agents/orchestrator.md` *A question is first decided from the code and
the policy* states.

<!-- skills/implement/SKILL.md, section 3, the paragraph on `questions.md` -->
`questions.md` is not the route's: it holds each decision only a human can
make, and gains a row whenever one appears, at any size. Under `Automation`
`yes` a question the run meets is written there with its default
(`skills/inspection/SKILL.md` *A run under `Automation` `yes`*). A question
is a row there and never a sentence of `frame/design.md`, because an
unanswered question in prose reads as decided.
```

```iadd
verdict: fixed 6b613448
location: `apps/desktop/test/role-bundle.test.ts:183-198`
answer: `skills/core/SKILL.md:92-100` now states the rule in the words of the route's section: whatever needs a person is asked once in the work item's batch that Owlery asks before the first edit, for every work item the request hands over; a pane's session asks at its start only what `skills/inspection/SKILL.md` *The route, before the first edit* names, the route where none stands and the question of the stages' models; a later question is first decided from the code and the policy (`agents/orchestrator.md`). The pass wrote this in its own words: the snippet's "asks the route there and nothing else" would forbid the models question the section adds, and a pane's call is not Owlery's batch. `skills/implement/SKILL.md:150-151` cites core's paragraph instead of restating it, so the rule has one statement. `:241-245` (`questions.md`) starts from no batch and names a pane's run under `Automation` `yes`, as the snippet has it. `:269`, the `frame/questions.md` row, did not stand: its When cell read "one batch before the first edit" and now reads "with the frame, then as they arise". `:266`, the `routing.md` row, stands: Owlery writes the file from the route asked before the first edit, in the work item's batch or in a pane's call through `choose-route`. The new case at `test/role-bundle.test.ts:183-198` pins the three sentences and refuses the old ones in every Markdown file of the bundle. Each pin was seen red by fixing the sentences one at a time, and the refusal by planting an old clause in `skills/inspection/SKILL.md` and undoing it (`git diff --quiet` exit 0). `git grep -n -F 'batch' f23bdb04 -- apps/desktop/role-bundle` prints core `:93` and `:98` (the new sentences), implement `:266` (stands, above), and `README.md:37`, `agents/crafter.md:133`, `agents/orchestrator.md:29`, `:94`, `:96`, `:213` and the contract's rule 10, which name Owlery's batch, the routing asked before a spawn, or batched reads, and stand. Both test files exit 0 at `f23bdb04` (executed).
```

### 2. The build and fix-pass prompts and the verify scope table owe a project-wide typecheck from every checker, where rule 2 owes a checker that takes files only a run over each commit's files

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:1426`, `apps/desktop/src/daemon/chain.ts:1853`, `apps/desktop/src/daemon/chain.ts:1411-1413`, `apps/desktop/src/daemon/chain.ts:1825-1828`, `apps/desktop/role-bundle/skills/verify/SKILL.md:212`, `apps/desktop/test/chain.test.ts:638`, `apps/desktop/test/chain.test.ts:707`, `apps/desktop/test/role-bundle.test.ts:176`
evidence: executed `git grep -n -F 'typecheck of each project' 32026be1 -- apps/desktop agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships`; read `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:37-41`, `apps/desktop/role-bundle/skills/implement/SKILL.md:200-206`
```

Why it matters: the stage's prompt is the sentence a crafter acts on first, and it now states the typecheck differently from the rule it cites. In a repository whose checker takes files, such as mypy run over named modules, the prompt has the crafter type-check whole projects before it hands back and "fix what it finds in this phase". There a project-wide run commonly reports errors in files the phase never touched, and the prompt sends the crafter to fix them, outside the phase's scope.

Grounds. Rule 2 sorts the typecheck by what the checker reads (`skills/agent-contract/SKILL.md:37-41`): "Where the checker takes files, run it over the files a commit changes, before that commit. Where it reads a project, as TypeScript's does, run it once before you hand back a phase or a fix pass, over each project a file you changed belongs to". `skills/implement/SKILL.md:202-205` keeps the same two kinds. The prompts state only the second kind, for every checker: `chain.ts:1853`, "Before you hand back, run the typecheck of each project a file you changed belongs to, as contract rule 2 states, and fix what it finds in this phase", and `chain.ts:1426`, the same before a close block. The verify scope table's new row says the same (`skills/verify/SKILL.md:212`): "the typecheck of each project it changed (contract rule 2)". The clause "as contract rule 2 states" names the rule. But the sentence before it already says what to run, so a reader gets two answers for a checker that takes files, and the frame's kinds C6 and C7 are held apart only in rule 2.

The search printed the two prompt lines, the fix pass's docstring at `chain.ts:1412`, the verify row, the three pinning lines of the tests, and `frame/design.md:141`, `:142` and `:168`. The build prompt's docstring at `chain.ts:1825-1828` splits "the typecheck of each" and "project" across a line break, so the search missed it; it is in `location:` all the same. The search is a sample under contract rules 12 and 19. The fix pass owes the three frame lines too, since they state what the work ships.

```ts
// apps/desktop/src/daemon/chain.ts, buildPrompt (:1853), the sentence after the phase's record
`Before you hand back, run the typecheck that contract rule 2 owes this phase, over each project a file you changed belongs to where the checker reads a project, and fix what it finds in this phase.`
// apps/desktop/src/daemon/chain.ts, fixPassPrompt (:1426), the sentence before the close blocks
`Before you append a close block, run the typecheck that contract rule 2 owes this pass, over each project a file you changed belongs to where the checker reads a project, and fix what it finds in this pass.`
// Both docstrings (:1411-1413, :1825-1828) say "the typecheck contract rule 2 owes it, over each
// project a file it changed belongs to where the checker reads a project", and the expected lines of
// test/chain.test.ts:638 and :707 take the two sentences above word for word.
```

```markdown
<!-- apps/desktop/role-bundle/skills/verify/SKILL.md:212, with the pin at test/role-bundle.test.ts:176 moved with it -->
| **Before a phase or a fix pass hands back** | the typecheck contract rule 2 owes it: over each project it changed, where the checker reads a project | `executed`, by the party that commits |
```

```iadd
verdict: fixed 9b8c265c
location: `agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships/changelog.md:9`, `agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships/changelog.md:17`
answer: `chain.ts#buildPrompt` (`:1857`) and `#fixPassPrompt` (`:1428`) now say "Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back [before you append a close block], over each project a file you changed belongs to. Fix what it finds in this phase [pass]." Their docstrings say the same; `55296808` rewraps the build prompt's. The verify row (`skills/verify/SKILL.md:212`) reads "the typecheck contract rule 2 owes: where its checker takes files, over the files each commit changed, before that commit; where it reads a project, over each project a file the phase or the pass changed belongs to". The pass wrote these in its own words: the snippets state only the project kind, under a condition, and leave a checker that takes files to the reader's recall of rule 2. The pins at `test/chain.test.ts:638`, `:707` and `test/role-bundle.test.ts:176` moved to the new words and were seen red before the code changed (3 failed, executed); the two prompt cases' titles name C6 and C7. The same class stood in `changelog.md:9` (the bullet's heading) and `:17` (the *Process changes* row), which `f23bdb04` rewrites to name both kinds. `git grep -n -F 'typecheck of each project' f23bdb04 -- apps/desktop agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships` prints `frame/design.md:141`, `:142` and `:168`, which are the orchestrator's to fold (the crafter writes no frame line, and its hand-back gives the sentences), and this record's own grounds and probe row, which are the proofer's and stand. `frame/design.md` *Scope* item 14 and `frame/plan.md` *Operational impact* state the run as the project's typecheck before the hand-back, and go to the same fold. That list is a sample: a search on the flattened text of each tracked file that names the typecheck, outside the work item's records, found no other place. Both test files exit 0 at `f23bdb04` (executed).
```

## Confirmations

What matched: *Scope* items 1 to 3. `agents/framer.md:162-172` holds the paragraph on a rule that sorts its inputs, after **Replacing a structure is weighed with keeping it**. `chain.ts#framePrompt` gives the ask as its own paragraph at `chain.ts:1701`, with and without an issue. `test/role-bundle.test.ts:127-144` and `test/chain.test.ts:589` and `:603` hold them. Executed: both files ran green in a clone at `32026be1` (see `## Probes`). The phase 1 record's account of why the sentence follows the whole paragraph, so that "them" keeps its referent, holds at `chain.ts:1699-1701`.

What matched: *Scope* items 4, 5, 7 and 9. Rule 2 at `skills/agent-contract/SKILL.md:31-58` no longer lists the typecheck in the broad gate and gives the frame's second paragraph. `skills/implement/SKILL.md:200-206` sends the typecheck to rule 2. `agents/framer.md:105-107` names it among the repository's checks. `agentory/config.json` is unchanged in the range. The case at `test/role-bundle.test.ts:146-181` pins each sentence and refuses the old list in every Markdown file of the bundle. Read, and executed as part of that file's run. Only one place states the typecheck differently, which is finding 2.

What matched: a typecheck a role session cannot run. Rule 2's row for it (`skills/agent-contract/SKILL.md:48-51`) agrees with the crafter's sandbox paragraph (`agents/crafter.md:205-227`): one `gaps.md` *Not verified* row that quotes the refusal and names the broad gate. `src/daemon/role-grants.ts:43` and `:45` grant the crafter's build and fix pass commands that write in the worktree, so the daemon's grant refuses no typecheck command. Read. Whether the operating system's sandbox lets `pnpm run typecheck` run is `frame/questions.md` Q3 (see `## Not judged`).

What matched: *Scope* items 10 to 13. The citation case at `test/role-bundle.test.ts:257-340` reads every Markdown file of the bundle by the kinds A to M and passed. The phase 3 keep command, run from the worktree's top at `32026be1`, printed nothing against `frame/keep-3.txt` and exited 0. The marker is stated as its line at `skills/core/SKILL.md:24-26`, and the case compares it with `MARKER`. Executed. Each rewritten citation this round opened names a file or a section that stands. Finding 1 is the one whose section does not say what the citing sentence says. The rest were read against their sections: the inspector's gate rule, *The language the records are written in*, *3. The SDD file set*, `docs/forms/the-rule-changes.md` *Rule changes* and the orchestrator's route rule.

What matched: the phase 3 crafter's open point, the indented `check:` line at `docs/forms/the-rule-changes.md:36`. It stands inside the fenced example of an `add` operation, as the continuation of the `to` value. It shows the shape of the field that `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test* tells a framer to write for the person's own repository. It is not a rule of the bundle held by a test of AgenticSeal's. Its path is an example path, kind J. Leaving it is right, and the case's reading of kind I at a line's start leaves it. Read. The same reading also leaves an indented `check:` line outside any fence, such as one under a list item. No text holds one at `32026be1` (executed: `git grep -n -E '^[[:space:]]*check:' 32026be1 -- apps/desktop/role-bundle` prints only `:36`), so the release ships no such line. The case would refuse such a line, and still pass the example, if kind I read `^\s*check:` outside fenced blocks. The fix pass may weigh that change.

What matched: *Scope* item 14. `changelog.md` holds one row under `### Process changes` for the typecheck rule, sourced at `0714162e`. Read.

The test groups. The three new cases of `test/role-bundle.test.ts` each hold sentences no other case of the file holds. The framer case's own loop over the paths `agents/framer.md` cites now holds less than the citation case. It is not a test this diff adds, and `gaps.md` *Not done* names it. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the operating system's sandbox of a role session lets the project's typecheck run, so that the prompts' sentence of finding 2 can be acted on, or meets kind C9's row. The round ran no typecheck (contract rule 2, and the caller's instruction) | `frame/questions.md` Q3 | the first build stage a role session runs with the new bundle, as Q3 states |
| How long the typecheck takes on a person's machine beside another work item's `test` | `frame/questions.md` Q2 | the orchestrator's run of the broad gate |
| Whether the bundle holds rules for a pull request's body, a reply to another team and a conversation; the build took Q1's default (a) | `frame/questions.md` Q1, `apps/desktop/role-bundle/skills/writing-style/SKILL.md:39-41` | a person |
| The whole suite, the repository's typecheck and the broad gate at `32026be1`: `unverified`. The crafter's `gaps.md` rows label them so, which is honest under the rules this build ran by (`frame/plan.md`, the sentence under *Phases*) | `gaps.md` *Not verified* | the orchestrator's broad gate |
| Whether anything now moves the closing memo's open rows before the broad run. Phase 3 removed the paragraph that had the orchestrator do it (`skills/implement/SKILL.md` *5. Incorporate review* at the base). The round found no text of the bundle and no code under `src/daemon/` that does it, by reading the inspector's and the orchestrator's definitions and the inspection skill. It weighed no issue | `apps/desktop/role-bundle/skills/implement/SKILL.md:382-388` | the orchestrator, for the issue that builds the inspection stage |
| The stand-in role-session cases the phase records name (`role:refusal`, `role:refusal:crafter`, `role:refusal:crafter:build`, `role:refusal:framer`, `role:refusal:inspector`), and `test:app` as a whole. The round did not run them again | `trail/phases/phase-1.md`, `phase-2.md`, `phase-3.md` | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| In `apps/desktop` of a clone of the branch at `32026be1` in the round's scratch folder: `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/role-bundle.test.ts` | exit 0; 1 file, 37 passed |
| The same, `test/chain.test.ts` | exit 0; 1 file, 189 passed |
| From the worktree's top: the phase 3 keep command of `frame/plan.md` at `32026be1`, its output compared with `frame/keep-3.txt` by `diff` | exit 0, no line differs |
| `git grep -n -F 'batch' 32026be1 -- apps/desktop/role-bundle` | 12 lines; the three of finding 1, `skills/implement/SKILL.md:248`, `:269` and `:272`, and lines of `README.md`, `agents/crafter.md`, `agents/orchestrator.md` and the contract's rule 10 that name Owlery's batch or another kind of batching |
| `git grep -n -F 'typecheck of each project' 32026be1 -- apps/desktop agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships` | 10 lines, listed in finding 2's grounds |
| `git grep -n -E '^[[:space:]]*check:' 32026be1 -- apps/desktop/role-bundle` | 1 line, `docs/forms/the-rule-changes.md:36` |
