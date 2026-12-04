# Review round 1: 1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate

```iadd
target: 21f47820 against 373dddb7
```

The round reviews the branch's own work, `git diff 373dddb7..21f47820`: phases 1 and 2 against the frame, and the orchestrator's fold `5aba0de0`. `373dddb7` is the branch's last merge of the release branch, which holds #348's work item as `b092afeb`. The release branch has moved since then, and a later round reads that merge. This is the first round, so no earlier round's coordinate or verdict was carried. Every verdict below was reached at `21f47820`.

## Findings

### 1. The inspection's prompt tells the inspector that a check ran on a commit before the target when it ran on a commit after it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/prompts.ts:204-206`, `apps/desktop/src/daemon/stage-records.ts:139`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_check_after_target.test.ts` in a clone at `21f47820`, and `git grep -n -F "a commit before your target" -- apps pr-check docs`; read `apps/desktop/src/daemon/chain/standing.ts:301`
```

Why it matters: the inspector reads this line to learn which commit each check's run vouches for, so a false order sends it to judge the wrong history. A module may name the broad gate before another check: the rule change on `docs/iadd.md` *A workflow as data* allows other commands "before or after it", and `apps/desktop/test/gate-line-view.test.ts` uses that order. In that order the broad gate runs on the settled head `H` and commits its block as `G1`, and `lint` then runs on `G1` and commits its block as `G2`. `apps/desktop/src/daemon/chain/standing.ts:301` sets the commit the inspection is owed on to the broad gate's commit, `H`, since only closing records changed after it. `apps/desktop/src/daemon/stage-records.ts:139` passes `lint`'s commit `G1` on, because it is not the target. Then `checkLines` at `apps/desktop/src/daemon/chain/prompts.ts:205` writes "its newest run passed on `G1`, a commit before your target". `G1` is a child of the target, not an ancestor.

The probe ran the chain command on a module whose checks are the broad gate and then `lint`. The target was `44ab25b`. `lint`'s run named `97060e8`, whose parent is `44ab25b`. The prompt said "its newest run passed on `97060e82…`, a commit before your target". Phase 1's real path and both cases of `apps/desktop/test/chain-command-workflows.test.ts` put `lint` first, so `lint` always ran before the broad gate there and the order never showed. The broad gate's own line at `apps/desktop/src/daemon/chain/prompts.ts:294` is not affected. `gateCommit` is where the walk to the target starts, so it is never after the target.

H5 asks for the commit "where that commit is not the target", so a run after the target is still named. The commit after the target differs from it in closing records alone. That holds because `newestCommitOutside` picks the target as the newest commit outside the closing records. So the line can say that.

`git grep -n -F "a commit before your target"` printed `prompts.ts:205` and `:294`, and cases at `chain-command-stages.test.ts:97`, `chain-command-workflows.test.ts:163` and `:188`, `chain-inspection.test.ts:228` and `chain-prompts.test.ts:399` and `:444`. Only `prompts.ts:205` and its case `chain-prompts.test.ts:399` speak of a check beyond the broad gate. The two cases of `chain-command-workflows.test.ts` hold the "before" order and stay as they are. A search on these words is a sample: a sentence that states the order in other words would not show in it. The fix also owes the docstrings of `checkLines` and of `inspectionPrompt`, and a case of the "after" order in `apps/desktop/test/chain-prompts.test.ts` and in `apps/desktop/test/chain-command-workflows.test.ts`.

```ts
// apps/desktop/src/daemon/stage-records.ts, in inspectionStage, replacing line 139.
// `holdsCommit(worktree, holder, held)` is true where `held` is `holder` or an ancestor of it (`commit-reads.ts#holdsCommit`).
const checks = await Promise.all(standing.beyond.map(async ({ name, commit }) => ({ name, commit: commit === step.commit ? null : commit, after: commit !== null && commit !== step.commit && (await holdsCommit(worktree, commit, step.commit)) })));

// apps/desktop/src/daemon/chain/prompts.ts, checkLines.
function checkLines(checks: readonly { name: string; commit: string | null; after?: boolean }[]): string[] {
  return checks.map(({ name, commit, after }) => {
    const head = `- The check \`${name}\` of the work item's inspector module, whose runs are the blocks of the gate's record with the line \`check: ${name}\``;
    if (commit === null) return head;
    return after === true
      ? `${head}: its newest run passed on \`${commit}\`, a commit after your target that differs from it in the work item's closing records alone`
      : `${head}: its newest run passed on \`${commit}\`, a commit before your target, and no path of its input differs between that commit and your target`;
  });
}
// The `checks` field of inspectionPrompt's `given` takes `after?: boolean` in the same shape.
```

```iadd
verdict: fixed 28d9170d
answer: Applied the paste-ready fix as written, after reading it against H5 and `standing.ts`: it adds a branch and a field and replaces no mechanism, so no list of replaced handling is owed. `inspectionStage` tells before from after with `holdsCommit(worktree, commit, step.commit)`, and `checkLines` says, for a run after the target, that the commit differs from it in the closing records alone; the claim holds because `standing.ts` takes the target as the newest commit outside the closing records. The class, listed by what consumes `Standing.beyond[].commit` (`git grep -n "beyond"` over `apps/desktop/src`) and by the sentences of the inspector's prompt, the role bundle and `docs/` that state a check's commit against the target (`git grep -n -i "before your target\|newest run\|beyond the broad gate"`): the only consumer that states the order is `stage-records.ts#inspectionStage` into `prompts.ts#checkLines`; `daemon-gate.ts:225` reads `inputUnread` alone, `step.ts#checkOwed` reads `holds`, and the broad gate's line at `prompts.ts:294` stays "before" because `gateCommit` is where the walk to the target starts. The docstrings of `checkLines`, of `inspectionPrompt` and of `inspectionStage` now say the commit may follow the target, and the work item's `changelog.md` says so in the line on the inspection's prompt. Not changed: `docs/iadd.md` *What holds for every workflow* item 5 says a run holds where it ran "at an earlier commit", and speaks of the Owl Chain's one check, so it states no order of a second check; a rule change there is the framer's, not this pass's. Cases: `chain-prompts.test.ts` "says of a check whose newest run passed on a commit after the target..." and `chain-command-workflows.test.ts` "tells, in the inspection's prompt, a check the module orders after the broad gate...", the second on the real path of the finding's probe; the two existing "before" cases of `chain-command-workflows.test.ts` and `chain-prompts.test.ts:399` pass unchanged. Both new cases were seen red against `ad40a46c`'s `src/` (the two failing lines are the `toContain` and the `toBe` on the lint line, which then read "a commit before your target"). `agentic mutate` over `stage-records.ts`: dropping `holdsCommit` red, swapping its arguments red, and one survived, `commit !== null && commit !== step.commit && (await ...)` to `commit !== null && (await ...)`; it is equivalent, since where `commit === step.commit` the field `commit` is already null and `checkLines` returns before it reads `after`. Over `prompts.ts`, `after === true` to `!== true`, to `=== false`, `commit === null` to `commit === undefined`, and "after" to "before" in the new sentence: 4 of 4 red. The read of the range: `agentic range agentory/threads/1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate --from 21f47820 --out <scratch>/range.txt --fix-pass` at `fe871df9` wrote 613 lines, read to line 613, and found one long line in the docstring of `inspectionStage` and the changelog line, both corrected in `28d9170d`; the same command at `28d9170d` wrote `range2.txt` of 630 lines, and I read only the three lines that `grep -n "told as before\|says whether that commit"` printed (14, 340 and 628), not the file whole. The sentence of `trail/phases/phase-2.md` or `gaps.md` that this fix makes false of HEAD: none, since neither speaks of the order of a check's run against the target. The files of the narrow set are `node apps/desktop/scripts/tests-reading.mjs` over the changed paths, 97 files, run through the heavy runner: 95 passed, 2 skipped, 1588 cases passed, 7 skipped; `pnpm run typecheck` exit 0. The *Verified by* cell's real-path run of the inspection of a real `claude` session stays `unverified`, as `gaps.md` `## Not verified` has it.
```

### 2. The inbox line and the approval line say "Broad gate" while another check of the module runs

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/renderer/view/stages.ts:28-29`, `apps/desktop/src/renderer/view/stages.ts:54`
evidence: read `apps/desktop/src/renderer/view/stages.ts:54`, `apps/desktop/src/renderer/view/line.ts:259-260`, `apps/desktop/src/renderer/view/approval-line.ts:136-138`; executed `git grep -n -i "broad gate" -- apps/desktop/src/renderer`
```

Why it matters: while `lint` runs, the view's foot says "lint", as phase 2 built it. In the same window, the work item's line in the inbox and the inspector's place on the approval line both say "Broad gate". The entry `gate: { short: () => GATE_HEAD, marks: { note: () => GATE_HEAD, label: () => GATE_HEAD, … } }` at `stages.ts:54` gives those words to every stage of the kind `gate`. `line.ts:260` draws the inbox line from `short`. While the stage waits for the machine, the inbox line says "Waiting for the machine" instead (`line.ts:258`). A person who reads the inbox is told that the broad gate runs when `lint` runs. That is a tool telling a person something wrong, and the release would ship it.

The frame neither decides nor leaves these words. *Scope* item 8, acceptance row 13 and H6 name the gate's line at the view's foot alone. `## Rule changes` rewrites only the row of `docs/design.md` *Components and their states* for that line. That document still gives "Broad gate" for the inbox line and for the approval line, and no `left to the build` row covers them. The build chose to leave both as they were, and said so in `gaps.md` *Not done* and `trail/phases/phase-2.md`, since changing words a person reads needs a rule change first. The reader who breaks is the person who reads the inbox and the approval line while a check beyond the broad gate runs. A failed `lint` shows "Gate failed" there, which is true of any check, so only the words shown while the check runs are wrong.

```text
The choice the frame leaves open: what the inbox line and the approval
line's inspector place say while a gate stage runs, or waits for the
machine, for a check of the module other than the broad gate. The stage
holds the check's name (H6, `GateRun.check`). The words could be the
check's name, the generic word the failure already uses ("Gate"), or
"Broad gate" kept with a stated reason. Whichever is chosen, the rows of
`docs/design.md` for the inbox line and the approval line state it, and
a case of `apps/desktop/test/view-facts.test.ts` or of the approval
line's cases holds it.
```

```iadd
verdict: deferred #836
answer: The orchestrator files the two places as #836 (milestone `workflows: a person's own, and shared`), which asks that the inbox line and the approval line name a check as the gate line does, with the rows of `docs/design.md`. The frame set the gate line alone (H6); naming the check in two more places needs a rule change this work item does not carry.
```

## Confirmations

What matched: H1, the form of `checks`, at `apps/desktop/src/daemon/workflow.ts#checksForm`. It holds every refusal of acceptance row 5. A refused module refuses at the first defect, which the `left to the build` row on refusal order leaves to the build. The Owl Chain's module refuses a second check at `workflow.ts#owlChainModule`. The `## Removes` rows are gone: no case pins the old sentence "this version runs one check". Read, and executed through `apps/desktop/test/workflow.test.ts` in the suite run below.

What matched: H2 at `apps/desktop/src/daemon/gate-checks.ts#checkCommandOf`, `#checkInputOf` and `#inputSince`. The command comes from `Broad gate` or from the check's entry of `Heavy commands`. The input comes from the check's entry of `Check inputs`, with `config.json` always counted and closing records never. A `config` that names a key of `Object.prototype`, such as `constructor`, reads as no command, because `heavyCommandsFrom` keeps text values alone. `gateInputOf` now tests the entry with `Object.hasOwn`. Read.

What matched: H3 in both readers and the writer. `apps/desktop/src/daemon/record-blocks.ts#RUN_BLOCK` and `pr-check/lib/fields.py#RUN_BLOCK` take one `check:` line with the same grammar. `stage-records.ts#recordGate` writes none for the broad gate. Every reader of the broad gate's newest run takes the newest block with no `check:` line: `chain/standing.ts`, `chain-records.ts#lastRun`, which the approval line, the commit marks and the inspection sheet use, `github.ts#bodyRecords` and `chain_check.py#broad_gate`. The method was `git grep -n "readGate(\|RUN_BLOCK\|GATE_FILE\|gate\.md"` over `apps/desktop/src` and `pr-check`, which builds the list from what reads the record, not from wording. No reader is left on `runs.at(-1)`. A hand-written `check: broad gate` block is skipped by the daemon and by the pull request check alike, so the two cannot disagree. Executed.

What matched: H4 at `apps/desktop/src/daemon/chain/step.ts#checkOwed` and `#stepOwed`, and at `chain/standing.ts:306`. Each check holds by its own newest run and its own input. The first check of the list that does not hold is owed. The broad gate is owed whenever it does not hold. The inspection is owed on the same commit as before this work. In both launches the turn is asked in the place `gate` under the check's `config` name: `daemon-gate.ts:251` and `chain-command-stages.ts:481`. The phase record names one equivalent mutant, `standing.inspected === null` in `stepOwed`. That is right: `inspected` is null only where `gateCommit` is null, and then `checkOwed` already owes the broad gate. Read.

What matched: H5 at `gate-checks.ts#checkChanges`. It compares the command and the `Check inputs` entry at the target and at the commit the target last shared with `base.reads`, for every module, the Owl Chain's included. Finding 1 is about the commit line beside it, not about this list. Read, and executed through `apps/desktop/test/gate-checks.test.ts` and `apps/desktop/test/chain-prompts.test.ts`.

What matched: H6 at `apps/desktop/src/shared/protocol-chain.ts#GateRun.check`, `chain/store.ts#chainOf` and `renderer/view/facts.ts#gateLine`. A stored stage with no name, or with a name that is not text, is drawn as the broad gate's. Read.

What matched: the fold `5aba0de0` moved the `check:` line of the two `add` operations of *A workflow as data* to `apps/desktop/test/chain-command-workflows.test.ts`. That file holds the chain command's cases of the two-check module, so each file a `check:` line names holds cases of its rule. Read.

The build left five choices to this round. My judgment of each:

- No shot is committed. `docs/design.md` *A pull request that changes the window carries its screenshots* asks for a shot of each view the change changed. The scene's chains run the broad gate alone, so every view of the list draws as before, and phase 2's screenshot run shows it (`trail/phases/phase-2.md`). A shot of a check's line would need a scene that paragraph does not describe. The line's words for a check are held by `view-facts.test.ts` and by the built-app case `gate-line-view.test.ts`. I accept the choice.
- The button titles "Stop the command of the check lint" and "Show what the command of the check lint printed" are judged as code, since no document holds them. They say what the button does, and they name the check that the line names. I accept them.
- A non-string `check` is read as absent in `chain/store.ts#chainOf`, as `atEnd`, `waits` and `pid` already are, so the whole file still reads. I accept it.
- The turn on the machine before the commands are read. The phase records and `gaps.md` *Not done* claim that this holds "in both launches". The code shows it holds in the chain command alone (`chain-command-stages.ts:481`, then `:491`). The daemon reads every check's command at `daemon-gate.ts:228` before it asks its turn at `:251`. H4 requires the commands to be read "before its command starts", and both launches do that, so neither order breaks the frame. In the chain command the order was already the broad gate's before this work. I accept the choice. `gaps.md` *Not done* is not a record a later step acts on, so its wrong "both launches" is no finding.
- The stop's message "No broad gate of work item <id> is running." is sent only where no check of the work item runs or waits (`daemon-gate.ts#stopAtRequest`). So it is never false, and a person who reads it does nothing wrong. I accept it.

`gaps.md` `## Not verified` names this round as the answerer of acceptance row 9's time limit and daemon's end for a check beyond the broad gate. In `daemon-gate.ts#runGate` the check's name enters the stop's sentence through `gateStoppedSays(check, …)`, whatever stopped the run. A request, the time limit and the daemon's close differ only in the `why` that `stopGate` passes. The daemon's end goes through `daemon-chain-start.ts#resumeCut`, which starts the chain again from the records, and `checkOwed` then owes the same check. The request's case of `lint` in `chain-gate.test.ts`, and the broad gate's cases of the time limit and the cut, hold those paths. I judge that they suffice, and I ask for no case of each. Read.

Some comments in units the diff changed still call the gate's step "the broad gate": `apps/desktop/src/daemon/daemon-chain-run.ts:5`, `:91` and `:179` (the docstring of `runGate`, whose call now passes `step.check`), and `apps/desktop/src/daemon/github.ts:467` (the `gate` field of `BodyRecords`, which now holds the broad gate's newest block and not the newest block). No step acts on a comment, so this is no finding. A fix pass that touches these files can correct them.

No file was named by `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0`, which printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0." So no file needs a line on whether it holds one subject. The new subject has its own module, `apps/desktop/src/daemon/gate-checks.ts`, as *Scope* item 2 places it. `chain/standing.ts`, `stage-records.ts` and `daemon-gate.ts` only call it, which is wiring.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the full suite, the repository-wide lint and the typecheck. This round ran the test files `tests-reading.mjs` names, and the suite stays `unverified`. | the branch at `21f47820` | the orchestrator |
| The inspection of a real `claude` role session after `lint` and the broad gate. | `gaps.md` `## Not verified`, first row | the owner |
| The newer release branch, which holds #653 and #801 and conflicts in `chain/step.ts` and `chain/prompts.ts`. | the next merge of the base | the round that reads that merge |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_check_after_target.test.ts`, in `apps/desktop` of a clone at `21f47820`. The case runs the chain command on a module whose checks are the broad gate and then `lint`, and reads the inspection's prompt. | 1 case passed. It asserted, and printed, that the target is the settled head `44ab25b`, that `lint`'s run named `97060e8`, whose parent is `44ab25b`, and that the prompt says "its newest run passed on `97060e82…`, a commit before your target". |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | Exit 0: no file grew past the guide. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop` of the branch worktree at `21f47820`, through the session's heavy runner, over the 143 files `node apps/desktop/scripts/tests-reading.mjs` named for the paths `git diff --name-only 373dddb7..21f47820 -- apps pr-check` lists | Exit 0. 138 files passed and 5 were skipped. 2407 cases passed and 13 were skipped. The skipped files are `pane-first-start.test.ts`, `pane-memory.test.ts`, `screenshots.test.ts`, `pane-session.test.ts` and `role-session.test.ts`, which start only where a variable of their own is set. Among the files that passed are `gate-checks.test.ts`, `chain-gate.test.ts`, `pr-check-gate.test.ts` and `gate-line-view.test.ts`. The last passed in 1.7 seconds against the app under `apps/desktop/dist`, whose folder this run's window left dated during the run. |
