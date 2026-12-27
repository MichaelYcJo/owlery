# Phase 2: 1798312223-a-step-for-the-person-is-not-lost

## What this phase found

The frame held where this phase stands on it, but for the gaps below.

**Choices the frame leaves open.**

- The pane's side of H2 and H3 stands in one module, `apps/desktop/src/daemon/chain-command-left.ts`. Its `recordingSteps(context, role, read, record)` runs each of the five subcommands, reads the answer's file through H2, gives the recorder's place its `left`, prints H3 and names the steps where the call is refused. With the five each doing this, the sentence of a refusal would stand five times.
- S14's words: `No commit holds what the answer leaves for the person: "<does>", "<does>". The same call with the file records them once the cause is mended.` They stand on a line of their own after the sentence of the refusal, which keeps its words.
- H3 is read from the text the commit's change wrote, not from git after the commit, so nothing can fail between the commit and what the call prints.

**Gaps of the frame filled.**

- S14 speaks of a refusal of the stage. The steps are named at every refusal of a call whose file reads: one that lacks an option, one that records another step than the records owe, and one over a record that does not read, too. The session loses the file as easily there. Judged against S14 and `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "In a pane the session runs each stage".
- S16 has the session tell the person each step a refusal names where the call is not made again. The text says each step a refusal named that no later call prints under `left`. After a hook refused `route`, the second call commits the judgment and the step the first one left in the worktree, uses no file and prints an empty `left` (S15), so the frame's words would leave that step untold.
- A pass the session made itself (`--by the session`) and a pass of `comments` leave their steps `by: crafter`, as the daemon's chain writes those of the same stages. Judged against S11.
- `scripts/suite-reads.mjs` names `apps/desktop/test/chain-command-left.test.ts` among the readers of `pr-check`, since S13's case runs the check.

**What stays as it is.** Where the daemon counts the lines of an answer in a refusal, it counts them without the answer's `met:` blocks. A pane's refusal now does the same, since both read an answer through H2.

**Departures from the frame.** None.

**Red at the base.** The ten cases of `apps/desktop/test/chain-command-left.test.ts`, S11's five among them, were seen red, each by its own failure and none at an import, since the file loads no module the phase adds:

```
agentic red --timeout 1500 --from 9cf2b33b6 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-left.test.ts >> <scratch>/red/out.txt 2>&1'" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 9cf2b33b6 holds them, exit 0 at HEAD 6a583e808; 0 of 1 paths did not stand at 9cf2b33b6, and 1 files of HEAD's were taken out; 35.7s): a file HEAD holds under the paths did not stand at 9cf2b33b6, so a case that loads one fails at its import whatever the change did; read the failing line above
```

**Mutation claims.** `<scratch>` is a directory outside the repository, and each `<runner> <file>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/<file>.test.ts --bail 1'`.

```
agentic mutate apps/desktop/src/daemon/chain-command-left.ts --timeout 3600 --replace 'if (refused !== null) throw refused;' '' --replace 'left = doneBy(changed, steps);' '' --replace 'if (passed) throw error;' '' --replace 'answer ??= answerStepsOf(read(), role);' 'if (answer === null) throw error;' --replace 'stepsOwed(await committedRecord(context), answer.steps)' '[...answer.steps]' --replace 'state === "left" && steps.some' 'steps.some' --replace ' && steps.some((step) => oneLine(step.does) === does && oneLine(step.how) === how)' '' --replace 'change(text, owed)' 'change(text, false)' --replace '(error instanceof Refusal ? message : chainStoppedSays(message))' 'message' --tests "<runner> chain-command-left" --out <scratch>/m-left
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (125.1s)
```

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --timeout 3600 --replace 'answer.at(placeOf(at), "route", 0)' 'placeOf(at)' --replace 'if ((await leftRoute(placeOf(at), standing)) !== null) handed.passOver();' '' --replace 'recordRound(answer.at(placeOf(at), "round", step.round), standing, step, answer.rest)' 'recordRound(placeOf(at), standing, step, answer.rest)' --replace 'answer.at(await passPlaceOf(at, join(ROUNDS_FOLDER, roundFile(step.round))), "fix-pass", step.round)' 'await passPlaceOf(at, join(ROUNDS_FOLDER, roundFile(step.round)))' --replace 'answer.at(placeOf(at), "inspection", step.round)' 'placeOf(at)' --replace 'recordingSteps(context, ROLE_OF.inspection.role' 'recordingSteps(context, ROLE_OF.round.role' --replace 'recordingSteps(context, ROLE_OF["fix-pass"].role' 'recordingSteps(context, ROLE_OF.round.role' --tests "<runner> chain-command-left" --out <scratch>/m-stages
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (76.1s)
```

```
agentic mutate apps/desktop/src/daemon/chain-command-comments.ts --timeout 3600 --replace 'answer.at(await passPlaceOf(at, join(COMMENTS_FOLDER, batchFile(step.batch))), "fix-pass", commentsRound(standing))' 'await passPlaceOf(at, join(COMMENTS_FOLDER, batchFile(step.batch)))' --replace 'answer: answer.rest' 'answer: answer.rest.slice(1)' --tests "<runner> chain-command-left" --out <scratch>/m-comments
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (32.9s)
```

```
agentic mutate apps/desktop/role-bundle/agents/crafter.md --timeout 3600 --replace 'Give no `leaves:` block for' 'Give a `leaves:` block for' --replace 'Only a build that a' 'A build that a' --tests "<runner> role-bundle-texts" --out <scratch>/t-crafter
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.3s)
```

```
agentic mutate apps/desktop/role-bundle/skills/code-review/SKILL.md --timeout 3600 --replace 'in a pane too, whose chain command writes the step, and' 'and' --tests "<runner> role-bundle-review" --out <scratch>/t-review
red: the cases failed against the mutation (exit 1) (3.5s)
```

```
agentic mutate apps/desktop/role-bundle/skills/implement/SKILL.md --timeout 3600 --replace 'Only in a build that a' 'In a build that a' --tests "<runner> role-bundle-frame" --out <scratch>/t-implement
red: the cases failed against the mutation (exit 1) (2.9s)
```

```
agentic mutate apps/desktop/role-bundle/skills/implement/framing.md --timeout 3600 --replace 'Only a build that a' 'A build that a' --tests "<runner> role-bundle-frame" --out <scratch>/t-framing
red: the cases failed against the mutation (exit 1) (2.9s)
```

```
agentic mutate apps/desktop/role-bundle/skills/inspection/SKILL.md --timeout 3600 --replace 'Tell the person each of them,' 'Keep each of them,' --replace 'Keep the file, mend' 'Mend' --tests "<runner> role-bundle-findings" --out <scratch>/t-inspection
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.1s)
```

**The run on the real path.** After `node build.mjs`, the built `dist/chain.js` ran with Electron's Node in a scratch repository on a branch of one commit, with `main` as its base: `start`, `owed`, then `round` with an answer that held a `leaves:` block above the record and a `met:` block under it.

- With a `pre-commit` hook that refuses, `round` exited 1, moved no head, and named both steps after the stage's sentence.
- With the hook taken out, the same call exited 0. The commit it printed holds `decisions.md` with the two steps, each `by: proofer` and `left`, and the round's record without the `met:` block. `left` held the `does:` text of both, in the record's order.

**The account of the search.** The two reads cover the work item's commits of both phases and `changelog.md`. The searches of R1 and R2 as the frame types them print no statement of an old fact. Beyond them:

```
git grep -n -E "metFindingsOf|leftStepsOf|answerStepsOf" -- apps/desktop docs
git grep -n -i -E "pane.{0,80}(leaves:|met:|step left|finding outside)|(leaves:|met:).{0,120}pane" -- apps/desktop docs
git grep -n -E 'recorded: "(route|round|fix-pass|comments|inspection)"|commits and tells nothing|commits nothing' -- apps/desktop/src apps/desktop/role-bundle docs
git grep -n -i "chain command" -- docs/*.md apps/desktop/role-bundle
```

- `apps/desktop/src/daemon/chain/judgments.ts` and `apps/desktop/src/shared/finding-step.ts`, which name `leftStepsOf`: it still reads an answer's `leaves:` blocks.
- `apps/desktop/role-bundle/skills/implement/fix-pass.md` and `apps/desktop/role-bundle/skills/inspection/SKILL.md`, on a refused pass that commits nothing of the record: it still does not.
- `docs/architecture.md`, the rule that opens "A step a stage's answer leaves for the person outlives the run that left it": it speaks of the daemon's chain, and the rule on a pane says the pane's part.
- The other places the last two searches print state no fact this work changed.

Cases that drive another program:

- none in `apps/desktop/test/chain-command-left.test.ts`: the chain command in the case's own process, with git and the pull request check in a repository of the case, each act awaited before the next
- none in `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-command-comments.test.ts`, `apps/desktop/test/added-sentences.test.ts` and `apps/desktop/test/chain-route-left.test.ts`: the same, and only an expected value changed
- none in `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle-review.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`: files of the tree read
