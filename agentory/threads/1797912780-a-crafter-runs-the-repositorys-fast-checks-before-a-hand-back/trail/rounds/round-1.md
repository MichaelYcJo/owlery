# Review round 1: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

```aicd
target: 7826a9b5b against origin/release/next
```

`<clone>` in this record is the round's depth-1 clone of the branch at the target, in the round's scratch folder.

## Findings

### 1. A build that repairs a failure on a record of its own work item, as the rule tells it to, has its phase refused

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/verify/SKILL.md:220`, `apps/desktop/test/role-bundle-texts.test.ts:161`, `docs/architecture.md:498`, `docs/architecture.ko.md:498`, `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/frame/design.md:28`
evidence: read `apps/desktop/role-bundle/skills/verify/SKILL.md:220`, `apps/desktop/src/daemon/build-stages.ts:171`, `apps/desktop/src/daemon/build-stages.ts:237`, `apps/desktop/test/build-stages.test.ts:174`, `apps/desktop/src/daemon/chain/answers.ts:329`; executed `git grep -n -c -E 'on a path the branch changed|브랜치가 바꾼 경로에서 실패하면' 7826a9b5b -- .`
```

Why it matters: the rule reads "Where it fails on a path the branch changed, repair that path, commit the repair, and run the command again until it exits 0." The work item's own records are paths the branch changed, because Owlery commits them there: `issue.md`, `routing.md`, the frame, the phase records and the round records. A format check over the tree, which the issue names as an example, reads them.

A build that follows the sentence on one of these stops its phase. `phaseCommits` throws "a commit of the phase changed a record the build does not write" for `routing.md`, `decisions.md`, `issue.md`, the frame's files, `inspection.md` and each file under `trail/` but the phase's own record. The case at `build-stages.test.ts:174` holds that refusal for `frame/plan.md`. In a fix pass, an edit of the round record is refused by `passedRecord`. The sentence also contradicts the build's prompt and step 4 of `agents/crafter.md`, which say to commit no file of the work item's directory.

A later phase can meet this on an earlier phase's record. Step 7 runs the command before step 8 writes the phase record, so the first run that reads phase 1's record is phase 2's, and phase 2 may not write it.

This repository's value does not reach the defect: `scripts/documents-check.mjs` reads no path under `agentory/`. A repository whose command does read there reaches it.

The search prints the statements in `docs/architecture.md`, `docs/architecture.ko.md`, the test, the frame (row S4 and the two items of `## Rule changes`), `changelog.md` and the phase record. It misses the sentence of `skills/verify/SKILL.md` itself, which wraps across two lines, so the search is a sample. The phase record is history and owes no change. The replacement for the bundle's sentence:

```text
Where it fails on a path the branch changed outside the work item's
directory, repair that path, commit the repair, and run the command again
until it names no such path. In the work item's directory, correct only a
record your definition's *Job* lets you write, and leave it uncommitted,
since Owlery commits it. Name a failure on any other record there as a
failure on another path, and repair nothing in it.
```

`docs/architecture.md` then says "It repairs a failure on a path the branch changed outside the work item's directory, commits the repair and runs the command again, corrects a record it writes without committing it, names a failure on any other path without repairing it, and records ...". The Korean edition, the frame's two `to:` texts, row S4, the changelog and the pinned sentence at `role-bundle-texts.test.ts:161` follow.

```aicd
verdict: fixed a620a68a6
answer: The repair and commit now hold to a path the branch changed outside the work item's directory; a record there that the crafter's Job lets it write is corrected uncommitted, and any other is named as a failure on another path. The pinned sentence was seen red with `agentic red --from 93d310051` over the verify skill. `git grep -n -c -E 'on a path the branch changed|브랜치가 바꾼 경로에서 실패하면'` at ee1b7a814 still prints changelog.md, frame/design.md, role-bundle-texts.test.ts and docs/architecture.md, each with the new words that go on to "outside the work item's directory", and phase-1.md and this record, which are history; a search, so a sample. The range 7826a9b5b..ee1b7a814 was read to line 460 of 460 and showed no statement HEAD contradicts.
location: `apps/desktop/role-bundle/skills/verify/SKILL.md`, `apps/desktop/test/role-bundle-texts.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/frame/design.md`, `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/changelog.md`
```

### 2. No case holds that the prompt of a pass on line comments names the command

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain/comments-prompt.ts:165`, `apps/desktop/test/chain-prompts.test.ts:382`
evidence: executed `node scripts/test-in-electron.mjs test/chain-prompts.test.ts test/comment-stages.test.ts test/chain-command-comments.test.ts` in `<clone>/apps/desktop`, with the line `...heavyRunsLines(given.runs),` taken out of `comments-prompt.ts`
```

Why it matters: S1 of `frame/design.md` promises the command in each of the four prompts. It asks for a case over each one, or over the one function "where the prompt's own case already holds that it ends with it". Three prompts have such a case: the build's (`chain-prompts.test.ts:269`), the fix pass's (`chain-prompts.test.ts:348`) and the failed check's (`gate-failure-pass.test.ts:69`). The prompt for line comments has none. With the whole block taken out of it, all 57 cases of the three files that run this pass stayed green.

The code keeps the promise today: a probe that gave the prompt a command found it at the end. The missing assertion fits the existing case on the batch's `closes:` form, where `lines` is already the prompt split at its line ends:

```ts
    // The prompt ends with the heavy runs, the line on the fast checks last (S1 of #1796).
    expect(lines.slice(-NO_RUNS_LINES.length)).toEqual(NO_RUNS_LINES);
```

```aicd
verdict: fixed ee1b7a814
answer: The case on the line comments pass now holds that the prompt ends with the heavy runs. It was seen red with `...heavyRunsLines(given.runs),` taken out of comments-prompt.ts by `agentic mutate`.
```

### 3. `records-place.ts` grew past the guide with a reader that belongs to its second subject

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/records-place.ts:418`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/next`; read `apps/desktop/src/daemon/records-place.ts:1`, `apps/desktop/src/daemon/records-place.ts:291`, `apps/desktop/src/daemon/records-place.ts:440`
```

Why it matters: the notice reads "apps/desktop/src/daemon/records-place.ts: 821 lines, past the guide of 800, and 808 at the merge base with origin/release/next." The file holds two subjects. Its header names one, the place for work records with the pull request check beside it, and the setup that commits both. The lines from `readHeavyCommands` to `fastChecksOf` are the other: what `config.json` declares for the chain's gate and for a crafter's runs. The lines this change adds are all of the second subject.

The split is already an open issue, #1682 in `backlog: later`, which names the same cut up to `testsReadingOf`. The cut moves calls in modules this change does not touch, so a deferral to #1682 is an answer this round would accept.

```text
Move `readHeavyCommands`, `heavyCommandsIn`, `heavyCommandsFrom`, the keys
`CHECK_INPUTS_KEY`, `GATE_INPUT_KEY`, `TESTS_READING_KEY` and `FAST_CHECKS_KEY`,
`defaultGateInput`, `gateInputOf`, `heavyInputsOf`, `commandLineOf`,
`testsReadingOf` and `fastChecksOf`, with their types and private helpers, into
`apps/desktop/src/daemon/check-inputs.ts` (NAME NOT IN TREE: #1682 proposes it).
The new module imports `configFrom`, `configTextOf` and `rootOf` from
`records-place.ts`. Each import and each comment that cites a moved name as
`records-place.ts#<name>` points at the new module.
```

```aicd
verdict: deferred #1682
answer: The split of records-place.ts is that open issue's, and it moves calls in modules this change does not touch. The orchestrator posts the comment there.
```

## Confirmations

What matched: whether the change does what the issue asks. `fastChecksOf` reads the key at the branch's head through `heavyRunsOf`, and `heavyRunsLines` ends the four prompts the issue lists (`prompts.ts:297`, `prompts.ts:773`, `comments-prompt.ts:165`, `gate-failure-stages.ts:166`). The frame names the ledger's reading. The pass that resolves a merge is handed no such line; the issue's list of who runs the command leaves it out too, and the frame's *Scope* says so.

What matched: what a crafter opens at each step reaches the rule. Its launch carries contract rule 2 with the exception. A build opens *Scope: cheap and often, broad and once* at step 5, before step 7 sends it there, and a fix pass opens the same section because step 5 holds for each fix. `fix-pass.md` names the section in the sentence before "that section", and the prompt's own line cites it in all four stages.

What matched: the clause the build added to `apps/desktop/role-bundle/skills/implement/SKILL.md`, "apart from the run contract rule 2 excepts", is right and has one reading. Without it the sentence would deny a `Fast checks` command that holds a lint. Rule 2 excepts one run, and it stands in the crafter's context from its launch, so the pointer costs no further read.

What matched: whether what worked before still works. A repository with no key gains one line in the prompt. `testsReadingOf` gives the result it gave before, through `commandLineOf`. `node scripts/documents-check.mjs` exits 0 at the target.

What matched: whether the tests protect the change, but for finding 2. The seams the diff touches are the reader's call in `heavyRunsOf`, the line in the block and the key in this repository's `config.json`. The phase record holds a red break of each.

What matched: whether the change can reach the test files the build left unrun. The listing names 354 files for the changed paths, and 323 of them were not run. Those that open a changed document or this repository's `config.json` are `pr-check-test-runner`, `records-place-workflow-text`, `usage-forecast`, `usage-hold`, `test-runner` and `version-files`, and each asserts on a sentence or a key the diff leaves as it was. `claude-roles`, `claude-role-launch`, `claude-role-decisions` and `workflow` read the bundle for its file names, its lists of documents and its frontmatter, none of which changed. `role-session` is the run of S8. The search for the rest was by the names of the changed files and of the block, so it is a sample, and the broad run answers what it missed.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, a `paired` candidate of `records-place-config.test.ts:95` and `records-place-config.test.ts:101`. The new case stands: the two hold different facts, since each fails where its own reader takes the other's key, and the build's break of that key turned the new one red.

One subject: `apps/desktop/test/build-stages.test.ts` holds the functions of `build-stages.ts` called with no daemon, and this change adds one assertion on the block that module reads.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` holds what the bundle's texts tell each role, read from the files in the tree, and the new case is one more such text.

## Nits

| What differs | Location |
|---|---|
| The table lacks a row for the third sentence the build changed, that the repository-wide run of lint and format is the broad gate's, in `apps/desktop/role-bundle/skills/implement/SKILL.md`. The phase record names it as a gap | `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/frame/design.md` *Removes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| S8: whether a real crafter runs the command, repairs its own path and hands back with the last exit 0 | `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/gaps.md` *Not verified* | the orchestrator, whose run is under way |
| The desktop app's whole suite at the target | `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-prompts.test.ts test/comment-stages.test.ts test/chain-command-comments.test.ts` in `<clone>/apps/desktop`, with `...heavyRunsLines(given.runs),` taken out of `src/daemon/chain/comments-prompt.ts` | exit 0, 3 files and 57 cases passed: no case failed on the break |
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, one case that `commentsPrompt` given a `fast` command ends with the lines of `heavyRunsLines` | exit 0, 1 case passed |
| `node apps/desktop/scripts/tests-reading.mjs <the changed paths outside agentory/threads>` | exit 0, 354 files, 31 of them in the phase record's set |
| `node scripts/documents-check.mjs` | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin." |
