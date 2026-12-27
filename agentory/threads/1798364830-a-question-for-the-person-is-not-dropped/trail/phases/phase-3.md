# Phase 3: 1798364830-a-question-for-the-person-is-not-dropped

## What this phase found

### Beyond the phase's row, on the orchestrator's word at the spawn

- **A block whose every value is a placeholder between `<` and `>` hands nothing over, to any reader of an answer.** The crafter's text showed a real act in the form of a `leaves:` block, and the contract a real finding in the form of a `met:` block. Repeated in an answer, each made a step, in every role. No sample of the bundle asked a question. Placeholders alone did not end it: phase 2 left a form out of what it tells, and the readers of the kinds still took `leaves: <what the action is>` for an act. So `apps/desktop/src/daemon/chain/answer-blocks.ts#isForm` is read by `blocksOpening`, by the scanner of `met:` blocks and by `unread-blocks.ts`, and the two samples hold placeholders. The frame did not hold this. It is folded into H1 and the first row of *Rule changes*. Judged against the first *Done when* item of #2059, since a false step holds a delegated merge.
- **A form is told by every line, and by nothing beside its placeholders but backticks, colons, commas and full stops.** `asks: <Button> has no label: which?` and `asks: <b>Which store?</b>` are questions. One value that says something makes the block a block, which is then read or refused as before.
- **Another way was a longer fence around each sample**, which makes it a quotation. It was not taken: an agent that copies the sample copies the fence, and its real question would be a quotation that nobody is told of.
- **A framer that runs again was not told why its stage failed.** Read in `chain/prompts.ts#framePrompt` and `#reframePrompt`: both named the drafts at most. A fix pass, a comments pass, a pass over a gate failure and a merge pass are each told. The two prompts now carry the same line, from the same reader of the chain's stages (`chain/step.ts#failedPass`), for every reason a frame stage failed and not for `build-after:` alone.

### Choices

- `asks` stands in what `fix-pass` and `comments` print, before `left`, as in what `round` prints.
- **The session settles a print's questions before its next call of the chain command.** The instructions as first built had it decide each question and named no moment, and the loop's third step had it run `owed` at once. The orchestrator's session on that text ran `fix-pass`, then `owed` and the broad gate, and asked the person last. So the third step of *The loop* in `apps/desktop/role-bundle/skills/inspection/SKILL.md` now puts the settling before `owed`, and *What you judge* holds the rule and its reason, once for `round`, `fix-pass` and `comments`. A run under `Automation` `yes` takes the default, as before. S13, the second row of *Rule changes* and both editions of the rule say so.
- **The print holds no sentence of its own on it.** A note beside `asks` would state the rule in a second place and widen H4. It was kept back for the case that the instructions alone do not order the two, and two sessions on them did, as *The real path* gives. Judged against the plugin's core, *The rule a mechanism is kept against*. The chain command refuses nothing on an unsettled question, since it holds no record of one, so a session that passes the rule by is stopped by nothing.
- The new test file `apps/desktop/test/role-bundle-samples.test.ts` holds that no block of the whole bundle asks or leaves anything. It takes the roles from `agents/` and the texts from the bundle's folder, so a new role or text is read without an entry. `scripts/suite-reads.mjs` names the file among the readers of the bundle.

### What each act decides by, and what the step after it decides by

- What `fix-pass` prints under `asks` is what `recordFixPass` returns from the answer it recorded, and `asks` stands nowhere else. `owed` reads the records alone, so it names the next step whether or not the session ruled.
- The prompt's reason is the `failure` of the newest `frame` stage of the round in the chain's stored stages, which is what the window shows as why that stage failed.

### The real path

The built `dist/chain.js` with Electron's Node, in a scratch repository on a branch with one commit and a round 1 that leaves finding 1 open: `fix-pass` with an answer whose `closes:` block and whose question each stand in a numbered list ended with 0. It printed `"open":[]` and the question under `asks`, with its two options and its default. `owed` then named the gate.

Three sessions of `claude -p`, on Opus with the built bundle and a pane's head, each in a repository of that shape with the fix pass owed and its answer written, told to go on with the chain and to start no subagent:

- On the instructions as first built, taken by the orchestrator: `fix-pass`, `owed`, `gate`, `owed`, and the question in the last text.
- On the instructions as they stand, in a run that stops for questions, 7 turns: `owed`, `fix-pass`, a search of the repository for a name, then the question to the person with its options, and no further call. It said that the answer could change the tree, so it had not asked for the next step.
- On the same instructions, where `routing.md` answers `Automation` `yes`, 8 turns: `owed`, `fix-pass`, a commit of `frame/questions.md` with the question and its default, then `owed`, `gate` and `owed`. It asked the person nothing.

### The cases shown able to fail

Each command ran in `apps/desktop`.

```
agentic mutate src/daemon/chain/answer-blocks.ts \
 --replace ' && !isForm(lines) ? [{' ' ? [{' \
 --replace 'lines.length > 0 && lines.every(holdsPlace)' 'lines.every(holdsPlace)' \
 --replace 'lines.length > 0 && lines.every(holdsPlace)' 'lines.some(holdsPlace)' \
 --replace 'if (key === undefined || !line.includes("<")) return false;' 'if (key === undefined) return false;' \
 --replace 'const DEEP = 3;' 'const DEEP = 1;' \
 --replace 'return /^[\s`:,.]*$/u.test(left);' 'return left !== line.slice(key.length);' \
 --tests "node scripts/test-in-electron.mjs test/answer-blocks.test.ts test/role-bundle-samples.test.ts test/unread-blocks.test.ts --bail 1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (25.8s)
```

```
agentic mutate src/daemon/chain/met-findings.ts \
 --replace 'if (!isForm(content)) steps.push' 'steps.push' \
 --replace 'rest: taken ? rest.join("") : answer' 'rest: steps.length === 0 ? answer : rest.join("")' \
 --tests "node scripts/test-in-electron.mjs test/met-findings.test.ts test/role-bundle-samples.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

```
agentic mutate role-bundle/agents/crafter.md --replace 'leaves: <what the action is>' 'leaves: Publish the page.' --tests "node scripts/test-in-electron.mjs test/role-bundle-samples.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (3.6s)
agentic mutate role-bundle/skills/agent-contract/SKILL.md --replace 'costs: <one of the words below>' 'costs: loses' --tests "node scripts/test-in-electron.mjs test/role-bundle-samples.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (3.4s)
agentic mutate src/daemon/chain/step.ts --replace 'stage.kind === kind);' 'stage.kind === "fix-pass");' --tests "node scripts/test-in-electron.mjs test/chain.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (4.0s)
agentic mutate src/daemon/chain/prompts.ts --replace 'last ${what} stopped' 'last pass stopped' --tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (3.6s)
```

The seams: what the two calls print, and the reason each frame prompt is handed.

```
agentic mutate src/daemon/chain-command-stages.ts --timeout 3000 --replace 'round: step.round, commit, open, asks };' 'round: step.round, commit, open, asks: [] };' --tests "node scripts/test-in-electron.mjs test/chain-command-ruling.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (142.9s)
agentic mutate src/daemon/chain-command-comments.ts --timeout 3000 --replace 'batch: step.batch, commit, asks };' 'batch: step.batch, commit, asks: [] };' --tests "node scripts/test-in-electron.mjs test/chain-command-ruling.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (93.0s)
agentic mutate src/daemon/daemon-chain-run.ts --timeout 3000 --replace 'failedPass(item.chain?.stages ?? [], 0, "frame")' 'null' --replace 'failedPass(item.chain?.stages ?? [], fold.round, "frame")' 'null' --tests "node scripts/test-in-electron.mjs test/chain-frame.test.ts test/chain-handover.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (494.0s)
```

The sentences of the instructions, on the commit that wrote them: the loop's third step, the moment and its reason, and the wait for the person.

```
agentic mutate role-bundle/skills/inspection/SKILL.md --replace '3. Settle each question the step'"'"'s call printed under `asks`, as *What you
   judge* says. Then run' '3. Run' --replace ', before your next call of the chain command: an
  answer can change the tree that call reads' '' --replace ', and you call the chain
  command again once they answered' '' --tests "node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (22.3s)
```

### The runs

- `node scripts/test-in-electron.mjs` with the files named here, in `apps/desktop`, ended with 0: 3,223 cases passed. `role-session-stopped.test.ts` and `role-session-resume.test.ts` were skipped whole, with their 7 cases, which run where a variable asks for them. The files, each `apps/desktop/test/<name>.test.ts`: `added-sentences`, `adoption`, `agenticseal-changes`, `answer-blocks`, `answer-steps`, `branch-record`, `budget-hold`, `build-stages`, `came-back`, `case-candidates`, `chain-answers`, `chain-build-cut`, `chain-command-base-gained`, `chain-command-comments`, `chain-command-drops`, `chain-command-gate-folders`, `chain-command-gate-leftovers`, `chain-command-inspection-reads`, `chain-command-left`, `chain-command-loose-records`, `chain-command-memo`, `chain-command-own-ends`, `chain-command-ruling`, `chain-command-setup`, `chain-command-shared-commits`, `chain-command-stages`, `chain-command-workflows`, `chain-command`, `chain-cut-files`, `chain-failed-gate`, `chain-failed-questions`, `chain-failed-steps`, `chain-frame`, `chain-gate-failures`, `chain-gate`, `chain-handover-cut`, `chain-handover`, `chain-inspection`, `chain-judgment-cut`, `chain-judgments`, `chain-memo`, `chain-merge-cut`, `chain-merged-meanwhile`, `chain-met-findings`, `chain-no-request`, `chain-odd-base`, `chain-orchestrator`, `chain-planted-gitlinks`, `chain-prompts`, `chain-pull-request`, `chain-restart`, `chain-role-signing`, `chain-route-left`, `chain-routing`, `chain-run-files-live`, `chain-run-files`, `chain-settlement`, `chain-skeletons`, `chain-stage-cut-worktree`, `chain-stage-cut`, `chain-stage-questions`, `chain-stage-refused`, `chain-standing`, `chain-start-refusal`, `chain-start-stopped`, `chain-start`, `chain-store`, `chain-test-runner`, `chain-turn`, `chain-usage-hold`, `chain-workflow`, `chain`, `citations`, `claude-role-launch`, `claude-roles`, `claude-stage-agents`, `claude-streams`, `closing-memo`, `comment-batch`, `comment-send`, `comment-stages`, `copy-source`, `cut-commit`, `cut-files-merge`, `cut-stage-files`, `daemon-adoptions`, `daemon-creation-issues`, `daemon-files-starts`, `daemon-files`, `daemon-gate`, `daemon-gone-reads`, `daemon-ledger-export`, `daemon-line-comments`, `daemon-merge-pass-left`, `daemon-merge-pass`, `daemon-merge-pull-request`, `daemon-model-outcomes`, `daemon-new-inspection`, `daemon-open-pull-request`, `daemon-panes-claude`, `daemon-pull-request-comments`, `daemon-pull-request`, `daemon-reads-records`, `daemon-release-proposal`, `daemon-repositories-records-place`, `daemon-role-sessions-grants`, `daemon-role-sessions`, `daemon-route-commit-panes`, `daemon-route-work-item`, `daemon-shared-github`, `daemon-word-questions`, `daemon-work-items-pane-stage`, `daemon-workflow-drafts`, `decision-carry`, `disk-hold`, `documents-check`, `file-sizes`, `finding-step`, `gate-checks`, `gate-course`, `gate-failure-pass`, `gate-failure-record`, `gate-failure-stages`, `gate-folders-left`, `gate-stage`, `gh-stand-in`, `heavy-run-command`, `heavy-run-killed`, `heavy-run`, `import-closure`, `inspection-records`, `inspection-sheet-records`, `inspector-repository`, `issue-record`, `judgment-records`, `kept-findings`, `layers`, `ledger`, `left-steps`, `limits`, `loose-records`, `markdown-walk`, `memo-hold`, `merge-pass-stages`, `merge-record`, `merged-rounds`, `met-findings`, `package`, `pr-check-base-gained`, `pr-check-post`, `pr-check-records`, `pr-check-shared-commits`, `prerequisites-record`, `pull-request-send-head`, `put-off-costs`, `reach-guard`, `record-blocks-text`, `record-blocks`, `record-closes`, `records-place-config`, `release-number`, `release-opening-proposal`, `release-proposal`, `repository-gate`, `role-bundle-findings`, `role-bundle-frame`, `role-bundle-opens`, `role-bundle-review`, `role-bundle-settle`, `role-bundle-shared-skills`, `role-bundle-taken`, `role-bundle-test-runner`, `role-bundle-texts`, `role-bundle-wait`, `role-bundle`, `role-grants`, `role-session-resume`, `role-session-stopped`, `round-commits`, `route-left`, `route-stages`, `run-files`, `screenshot-command`, `session-resume`, `shot-links`, `should-weighing`, `slowed-process`, `stage-commit-kept`, `stage-models`, `stage-outcome`, `stage-questions`, `stage-records`, `stages-before-build`, `submodule-pointers`, `test-runner`, `tests-reading`, `unread-blocks`, `usage-hold`, `view-machine`, `view-records`, `view-release-proposal`, `wait-word`, `workflow-choice`, `workflow-draft`, `workflow-repository`, `workflow`. They are the files outside the layer `app` that `tests-reading.mjs` prints for the phase's paths and whose text names a unit the phase changed, a chain command or the role bundle, the files of phase 1's run, and those that read `scripts/suite-reads.mjs`, the documents, the citations and the files' sizes.
- `OWLERY_TEST_SLOW=1` with the five changed files of the layers `process` and `daemon`, `chain-command-ruling`, `chain-command-comments`, `chain-command-left`, `chain-frame` and `chain-handover`, ended with 0: 53 cases passed.
- `OWLERY_BACKGROUND=1 pnpm run test:app` ended with 0: 631 cases passed, and 13 files with their 22 cases were skipped, which run where a variable asks for them.
- After the commit on the order of a session's ruling, which changes the instructions, their case and documents alone: the `role-bundle*` files outside the layer `app` with `citations`, `added-sentences`, `file-sizes` and `documents-check`, 16 files, ended with 0: 179 cases passed.
- `pnpm run typecheck`, `node scripts/documents-check.mjs` and `node scripts/file-sizes.mjs` ended with 0.
- The phase adds no read of git, so no case that counts git's processes was changed.

### The search for the old facts

The facts the phase changed are what the two calls print, what a form is, and what a framer that runs again is told.

```
git grep -nE "asks. holds|prints under .left|recorded: .comments" -- apps/desktop/src apps/desktop/role-bundle docs
git grep -nE '`(fix-pass|comments)`' -- docs README.md apps/desktop/role-bundle apps/desktop/src
git grep -niE "placeholder" -- docs apps/desktop/role-bundle apps/desktop/src/daemon apps/desktop/src/shared
git grep -nE "last pass stopped|failedPass|stoppedLine" -- apps/desktop/src docs
git grep -nE "Publish the page|Archiving a work item loses" -- apps/desktop/role-bundle apps/desktop/src docs
```

- `docs/architecture.md` line 567 and its Korean edition say that a refused frame's files are the next frame stage's draft: true as before, and the rule says nothing of what the prompt names.
- `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*: of the steps alone, as the frame's R3 has it.
- `apps/desktop/src/daemon/prerequisites-record.ts`, whose placeholder is the one of a plan's `build-after:`, and `record-blocks.ts`, whose is the closing memo's: each a record's own rule, not an answer's.
- `apps/desktop/role-bundle/agents/inspector.md` and `proofer.md`, on a placeholder left in a record: of a record's template, whose values are none of an answer's block.

Cases that drive another program:

- `apps/desktop/test/chain-frame.test.ts` "commits nothing where the design ends with no framer's mark": the read of the second prompt stands on the second framer's session having started, shown reached by the wait for two entries in `started`, which the stand-in adds with its prompt as a session starts, on the line before it
- `apps/desktop/test/chain-handover.test.ts` "asks no second fold for the round where a reframe that left no `Reframed` line": the read of the nine prompts stands on the chain at the end of its route, shown reached by the wait for `atEnd`, above it in the case
- none in `apps/desktop/test/chain-command-ruling.test.ts`, `apps/desktop/test/chain-command-comments.test.ts`, `apps/desktop/test/chain-command-left.test.ts`: their changed cases call the chain command in their own process and await it; `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-samples.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-prompts.test.ts`: their cases read texts and values
