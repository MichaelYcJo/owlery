# Phase 3: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The frame's account of the listing holds on the tree the build started from**, commit `63038ab54`. The daemon ran the command of `Tests reading paths` in the worktree with a check's environment and in no sandbox (`gate.ts#runListing`), for a build, a fix pass, the pass of a batch of line comments and the pass on a failure of a check, and the chain command ran it for a pane's session. The last of the four is not in the Given of S13, which names a build, a fix pass and a pass of line comments. It reads the same block, so it changed with them.

**Two statements of the frame differ from HEAD in a name alone.** The third row of `## Removes` and the row of `chain-command-stages.ts` under R2 name the unit `lists`; it was `listsHere`. The rows of the listing under `## Statements of a rewritten fact` leave out `apps/desktop/scripts/tests-reading.mjs`, whose head comment and whose comment on its error said that the daemon runs it and quotes its line, and *Agent adapters* of `docs/architecture.md`, whose sentence on what runs outside the sandbox named the command. Both are rewritten here.

**Choices the frame left open.** Each is for the round to read.

- **The prompt gives one ready line and not the command with its paths written after it** (`chain/prompts.ts#listingLine`). The line has git name the paths that changed outside the work item's directory between the newest building stage's end and HEAD as it stands when the line runs. So it takes the session's own commits, which the old prompt had the crafter list by a second run, and no path is typed, quoted or cut at the prompt's bound of 20. The paths changed before the stage stand in the prompt too, as H2 asks. Judged against `frame/design.md` H2.
- **The paths go through a file of the scratch folder, not through a pipe.** A pipe gives the last command's code, so a `git` that failed would read as a listing that names no file. The list goes to a file as well, and the line prints its exit code, so a long list costs the session no context. The command takes a few seconds in this repository.
- **What a crafter does with the line stands once, in the role bundle's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once***, beside the rule on `Fast checks`, and the prompt, `agents/crafter.md` and `skills/implement/fix-pass.md` cite it. Where the command's words name a file the branch changed, as at an import `tests-reading.mjs` cannot read, the crafter changes that file and runs the line again. Where they name anything else, it makes the list by `git grep`, runs those files and writes a row of `gaps.md` *Not verified* that the broad gate answers.
- **A build says in its phase record the line's exit code, how many files it listed, how many ran and what took the rest.** So a skipped or refused listing is seen: by the proofer, which reads the phase record and the open rows of `gaps.md`, and by the inspector. Nothing refuses such a build. The first broad gate runs every test file. Judged against `frame/plan.md` *Alternatives considered*, "Nothing gates on the listing".
- **A file that the repository's document on its tests gives to another run is left to that run**, so the paragraph holds with the rule of `docs/testing.md` on built-app files as it stands, and as #2185 would change it.

**Removed beside what `## Removes` names**: the type `build-stages.ts#Lists` and the parameter of that type in `buildStage`, `fixPassStage`, `commentsStage`, `failureStage` and `heavyRunsOf`; `build-stages.ts#isFileIn`, which only the listing's output used; and the members `ending` and `commandEnvironment` that `ChainStageSubject` took for the listing alone. The case of the daemon's close during the listing went with them: `ChainStageSubject.runStage` still refuses to start a session once the daemon closed.

**What decides what.** The command's text and the paths named in the prompt are read at the order's head, `standing.head`, in one reading (`build-stages.ts#heavyRunsOf`). The line reads HEAD again when the session runs it, so its paths can be more than the prompt names, and fewer only where the session undid a change. The commit it starts from is written in the line. The script the command starts is the worktree's as it stands then. A session that rewrites the `config.json` runs the command its prompt named.

**The statements of R2.** The command of R2 in `frame/design.md` was run after the change. It prints the rows marked `stands`, which hold, and the rewritten ones. These searches found the statements it does not print:

```
git grep -n -iE "Tests reading paths|runListing|\blisting\b|LISTING_LIMIT|tests-reading|test files? (that|which) reads?|names? no test file" -- . ':!agentory' ':!CHANGELOG*'
git grep -n -iE "listing'?s? (time|takes|can take)|the listing|a listing" -- apps/desktop/src docs scripts apps/desktop/test apps/desktop/role-bundle
```

They are the two named above, the comments of `daemon-chain-run.ts#runBuild`, of the head of `daemon-chain-stage.ts` and of `daemon-parts.ts`, and three comments of `apps/desktop/test/tests-reading.test.ts`. `apps/desktop/src/daemon/merge-pass-stages.ts` tells its session to run the command itself, and stands.

**Seen red and broken**, in `apps/desktop` of clones of the branch at `2bc91bc00`. In the first block the paths are the ten files of `apps/desktop/src` the phase changed. It names the cases of S13, S14 and S15 as failed, with the pass of line comments and the exact text of `chain-prompts.test.ts`, each at the words of the prompt.

```
agentic red --from 63038ab54 --timeout 0 --tests 'node scripts/test-in-electron.mjs test/build-stages.test.ts test/chain-build.test.ts test/chain-command-stages.test.ts test/comment-stages.test.ts test/chain-prompts.test.ts -t "#314|batch in one prompt"' $(git diff --name-only 63038ab54 HEAD -- src | sed 's#apps/desktop/##')
agentic red: red (exit 1 with the paths as 63038ab54 holds them, exit 0 at HEAD 2bc91bc00; 0 of 10 paths did not stand at 63038ab54, and 0 files of HEAD's were taken out; 2524.4s)
```

```
agentic red --from 63038ab54 --timeout 0 --tests 'node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts' role-bundle/agents/crafter.md role-bundle/skills/verify/SKILL.md role-bundle/skills/implement/fix-pass.md
agentic red: red (exit 1 with the paths as 63038ab54 holds them, exit 0 at HEAD 2bc91bc00; 0 of 3 paths did not stand at 63038ab54, and 0 files of HEAD's were taken out; 5.4s)
```

The next leaves the prompt as it is and has `heavyRunsOf` start the command, so the four cases of S13 and S15 fail at the mark the command leaves, and at nothing else. The `\n` stands for a line break.

```
agentic mutate src/daemon/build-stages.ts --timeout 0 --out <scratch>/mut-run --tests 'node scripts/test-in-electron.mjs test/build-stages.test.ts test/chain-build.test.ts test/chain-command-stages.test.ts test/comment-stages.test.ts -t "#314|batch in one prompt"' --replace '  const reading = testsReadingOf(text);' '  const reading = testsReadingOf(text);\n  if (reading !== null && "command" in reading) process.getBuiltinModule("node:child_process").spawnSync("/bin/sh", ["-c", `${reading.command} src/part.ts`], { cwd: worktree });'
red: the cases failed against the mutation (exit 1) (2524.1s)
```

The last breaks the ready line in four places and the sentence on the changed paths in one.

```
agentic mutate src/daemon/chain/prompts.ts --timeout 0 --out <scratch>/mut-prompts --tests 'node scripts/test-in-electron.mjs test/chain-prompts.test.ts' --replace 'git diff --no-renames --name-only' 'git diff --name-only' --replace ' HEAD -- ${defaultGateInput(directory).map(shellQuote).join(" ")} >' ' HEAD >' --replace '"<scratch>/changed-paths" && xargs' '"<scratch>/changed-paths"; xargs' --replace '`${command} "$@"`' '`${command} $@`' --replace 'tests.changed.length === 0 ? "no path' 'tests.changed.length !== 0 ? "no path'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (11.9s)
```

The pass on a failure of a check has no case of its own on the daemon that no command starts: it takes the block from the same function, and `gate-failure-stages.test.ts` and `gate-failure-pass.test.ts` hold its prompt.

**Q3 of `frame/questions.md` stays open**: the run on the real path answers it, and row 4 of `gaps.md` holds that run. The build adds the command to it in `apps/desktop/test/role-session-listing.ts`: the session runs the prompt's own words over one path, at the top of the checkout the suite runs in. That checkout stands outside the places the session may write, which is stricter than a crafter's own worktree. One early sign, which is no answer: the same shell line under `sandbox-exec`, with a profile of this build's own that refuses writes outside a scratch folder, hosts but the loopback, a new terminal and the reading of other processes, ended with the code 0 and listed `apps/desktop/test/tests-reading.test.ts`.

**The set the phase ran**, under `node scripts/test-in-electron.mjs` in `apps/desktop`, which is the plan row's command given files. `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed, before the two repairs named below, lists 591 test files, since most cases load the daemon's modules. The phase ran 341 of them, and the rest are the first broad gate's, row 5 of `gaps.md`:

- each file the phase changed, at `1e91b875b`. Twelve of the fourteen passed, and two failed for the build's own reasons, which `2bc91bc00` repaired: the new case of `chain-build` wrote no `feature.txt` for the fix pass to change, and a row of `scripts/suite-reads.mjs` had the listing name two built-app files at each change of that file.
- at `2bc91bc00`, `chain-build`, `tests-reading`, `reader-rows`, `citations`, `role-session` and the files that start a chain, the gate, a role's session, the chain command or the repository's scripts, 120 files, exit 0. Beside the five, by their names without `.test.ts`: `added-sentences`, `case-candidates-new`, `chain-branch-name`, `chain-build-cut`, `chain-command-base-gained`, `chain-command-comments`, `chain-command-drops`, `chain-command-gate-folders`, `chain-command-gate-leftovers`, `chain-command-inspection-reads`, `chain-command-left`, `chain-command-loose-records`, `chain-command-memo`, `chain-command-own-ends`, `chain-command-reversals`, `chain-command-ruling`, `chain-command-setup`, `chain-command-workflows`, `chain-command`, `chain-cut-files`, `chain-failed-questions`, `chain-failed-steps`, `chain-frame-cut`, `chain-frame`, `chain-gate-closed`, `chain-gate-failures`, `chain-gate-leftovers`, `chain-gate`, `chain-handover-cut`, `chain-handover-models`, `chain-handover-pane`, `chain-handover`, `chain-inspection-cut`, `chain-inspection`, `chain-judgment-cut`, `chain-judgments-route`, `chain-judgments`, `chain-left-steps`, `chain-memo`, `chain-merge-cut`, `chain-merged-by-hand`, `chain-merged-meanwhile`, `chain-met-findings`, `chain-no-request`, `chain-odd-base`, `chain-pane`, `chain-planted-gitlinks`, `chain-pull-request-fork`, `chain-pull-request-merge`, `chain-pull-request`, `chain-resume`, `chain-reversal-answers`, `chain-role-signing`, `chain-route-change`, `chain-route-left`, `chain-run-files-live`, `chain-run-files`, `chain-run`, `chain-session-away`, `chain-session-commits`, `chain-session-records`, `chain-stage-cut-worktree`, `chain-stage-cut`, `chain-stage-questions`, `chain-stage-recorded`, `chain-stage-refused`, `chain-standing`, `chain-start-beside`, `chain-start-stopped`, `chain-start`, `chain-test-runner`, `chain-usage-hold`, `chain-word-during-build`, `chain-workflow`, `claude-role-launch`, `claude-roles`, `cut-commit`, `cut-files-merge`, `cut-reversals`, `cut-stage-files`, `daemon-gate`, `daemon-merge-pass-left`, `daemon-merge-pass-limit`, `daemon-merge-pass`, `daemon-role-sessions-end`, `daemon-role-sessions-grants`, `daemon-role-sessions-ledger`, `daemon-role-sessions-panes`, `daemon-role-sessions-repository`, `daemon-role-sessions-stopped`, `daemon-role-sessions`, `daemon-stage-turn`, `daemon-stop-reads`, `daemon`, `gate-checks`, `gate-course`, `gate-reruns`, `heavy-run-command`, `heavy-run-killed`, `heavy-run`, `inspector-repository`, `leftover-ends`, `merge-pass-stages`, `planted-gitlinks`, `records-place-config`, `repository-gate`, `role-bundle-wait`, `role-bundle`, `role-session-resume`, `role-session-stopped`, `role-signing`, `stage-records`, `stages-before-build`, `suite-turn`, `test-runner`. The case of the real CLI in `role-session` skips there.
- at `2bc91bc00`, the 118 listed files of the layer `logic`, exit 0.
- at `2bc91bc00`, `pnpm run test:app`, the built-app files in one batch, exit 0: `docs/testing.md` *The runs of a work item* owes that run where a phase changed what the built app is built from.

The files that count git, by `git grep -l "traced(\|watchedGit" -- apps/desktop/test`, need no change: the phase took no git out of a stage and added none, and `chain-start`, `chain-command` and `daemon-role-sessions-end` among them ran.

Cases that drive another program:

- `apps/desktop/test/chain-build.test.ts` "names the command of `Tests reading paths` to the crafter": the reads of the prompts and of the mark's absence stand on the end of the chain's run, shown reached by `chain` with "rested" at 191
- `apps/desktop/test/comment-stages.test.ts` "hands one crafter every open comment of the batch in one prompt": the reads of the prompt, of the mark's absence and of the commits stand on the end of the chain's run, shown reached by `chain` with "rested" at 94
- `apps/desktop/test/chain-command-stages.test.ts` "hands a pane's fix pass the prompt that names the heavy runs": the read of the prompt and of the mark's absence stand on the exit of `owed`, shown reached by `said` at 287
- `apps/desktop/test/build-stages.test.ts` "runs no command of `Tests reading paths` and gives the session": the reads of the command's arguments and of its list stand on the shell's exit, shown reached by `execFileSync` in `ran` at 470
- `apps/desktop/test/role-session-listing.ts`, a helper of `role-session.test.ts` "runs the real CLI against a stand-in model": `expectListed` reads what the session told the model, which stands on the session's end, shown reached by `launched` at 780
- none in `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: they read text; none in `apps/desktop/test/gate-failure-stages.test.ts` and `apps/desktop/test/chain-command-shared-commits.test.ts`: git each case waits for; none in `apps/desktop/test/tests-reading.test.ts`, whose changed title and comments name a command each case waits for; `apps/desktop/test/gate.test.ts` lost cases and changed none
