# Review round 10: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 26e5c8fa3 against 43a972a84
```

This round reads phase 3 whole, the first code of a new pull request: `git diff origin/release/next...HEAD`. `<root>` is the repository's worktree, `<clone>` a clone at the target, and `<scratch>` in a probe's row the round's scratch directory.

## Findings

### 1. The crafter's rule on the listed test files lets it leave out files that no run since its last change read

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/verify/SKILL.md:264`
evidence: read `apps/desktop/role-bundle/skills/verify/SKILL.md:264` to `:270` with `agentory/config.json`, whose `Heavy commands` names `test`, the run of every test file of the suite
```

Why it matters: the paragraph names two files to leave out, and each can be read so that a change goes untested to the broad gate.

- "that no other run of your set ran" counts a run taken before a later commit. A crafter runs the listed files, then its last read of the comments or the repair of `Fast checks` has it commit a change of code. The next sentence has it run the line again. The list is the same, each file on it "ran", and it runs none over the new code. The section opens by saying that a run followed by an edit was spent, and this sentence says otherwise.
- "or an entry of `Heavy commands`, gives to another run" holds of every test file in a repository that names its whole suite there, as this one does under `test` for the runner's turn. Read as written, the crafter leaves out the whole list.

The first broad gate runs every file, so a failure is found there, one gate and one pass later than it was meant to be. Before this phase the prompt had the crafter "run each test file named", with neither exception. The repository's own document already takes the built-app files out, so the second exception is not needed for them.

```markdown
apps/desktop/role-bundle/skills/verify/SKILL.md:264, from "Then run each test file it lists" to "run the line again.":
Then run each test
file it lists that the worktree holds, under the suite that owns it, but for
one that a run of yours has run since the last commit that changed a path it
reads. Leave out a file that the repository's document on its tests gives to
another run. An entry of `Heavy commands` that runs the whole suite takes no
file off the list. Where you commit again after the line ran, run the line
again, and run once more each file the command lists for the paths of that
commit.
```

```aicd
verdict: fixed 6231035b0
answer: The paragraph takes the record's text: a file is left out where a run of the session has run it since the last commit that changed a path it reads, an entry of `Heavy commands` that runs the whole suite takes no file off the list, and a commit after the line has the session run each file listed for its paths once more. The nit on *Operational impact* is taken too.
```

## Confirmations

What matched: the cause is gone. The daemon starts a command of the repository at two places, `daemon-gate.ts:432` and `chain-command-stages.ts:736`, both a check of the inspector module, which phases 4 to 6 hold. No prompt starts one. `Fast checks`, `Heavy commands` and the listing of the merge's pass are named in a prompt alone. The setup of a new worktree is the main checkout's or the person's. In a pane, `owed` starts nothing for a crafter's prompt, and the pane's session runs the line with its own permissions, as `gaps.md` and the changelog say.

What matched: the ready line hands the command the paths the daemon handed it (`## Probes`): a space, both quotes, a dollar and a backtick, a leading dash, Korean, a line break, `*`, a removed file, and a moved one by both of its paths, under sh, bash and zsh, in a worktree and a work item's folder whose own names hold a space and a quote. No path changed gives the code 0 and an empty list, and starts no command. A failure of git, of the command, of a missing tool and of one of two batches of 6,000 paths each ends with another code than 0. A command with arguments of its own, a variable before it, `&&` or a pipe runs as it ran before. For this phase's own change the line lists 591 files, the same as the command by hand.

What matched: the prompt, `agents/crafter.md`, `fix-pass.md` and the verify skill give one order: the line once the last commit stands, the listed files, and the search with a row of `gaps.md` where it fails. The crafter commits no record, so the counts it writes in the phase's record call for no second run of the line. With #2185's rule they agree: `docs/testing.md` says that the listing makes no built-app file owed, and the verify skill leaves to that document which files another run takes.

What matched: the merge of the base kept both sides of the two paragraphs in both editions of `docs/testing.md`. Each sentence either side added stands, each one either side dropped is gone, and the merge wrote none of its own.

What matched: the changelog's second part, its corrected sentence on the checks, `docs/architecture.md:159` and `:624`, `docs/aicd.md:56`, `docs/testing.md:183` and the Korean twins say what the code does.

What matched: of the removed cases, the two on `runListing` and the one on the daemon's close during the listing held a run that is gone. What the last one also held, that no session starts once the daemon closed, stands in `daemon-chain-stage.ts#ChainStageSubject.runStage`, which refuses at line 319 before it starts one. That was read, and no break of it was run. The quoting of each path is held by the case that runs the ready line. That the listing named only files the worktree holds is now a sentence of the verify skill.

What matched: `case-candidates.mjs --new origin/release/next` prints one line, `gated`, the case of the real CLI in `role-session.test.ts`. It stands: a person or an agent that names the run starts it, and the orchestrator's run on the real path takes it.

One subject: `prompts.ts` (893 lines), `build-stages.test.ts` (955), `chain-command-stages.test.ts` (998), `chain-prompts.test.ts` (898), `role-bundle-texts.test.ts` (983) and `role-session.test.ts` (928) each grew by the words of the prompt or by the case on it, and each holds its one subject. The run of the listing went to a module of its own, `role-session-listing.ts`.

Cases that drive another program:

- `apps/desktop/test/build-stages.test.ts` "runs no command of `Tests reading paths` and gives the session": the reads of the arguments and of the list stand on the shell's exit, shown reached by `execFileSync` in `ran`
- `apps/desktop/test/chain-build.test.ts` "names the command of `Tests reading paths` to the crafter": the read of the mark's absence stands on the end of the chain's run, shown reached by `c.chain(a.id, "rested")` before it
- `apps/desktop/test/comment-stages.test.ts` "hands one crafter every open comment of the batch in one prompt": the read of the mark's absence stands on the end of the chain's run, shown reached by the wait for "rested" before it
- `apps/desktop/test/chain-command-stages.test.ts` "hands a pane's fix pass the prompt that names the heavy runs": the read of the mark's absence stands on the exit of `owed`, shown reached by `on.said` before it
- `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model", through `apps/desktop/test/role-session-listing.ts`: the read of the listing stands on the session's end, shown reached by the wait for it before the reads
- none in `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: they read text; none in `apps/desktop/test/gate-failure-stages.test.ts`, `apps/desktop/test/chain-command-shared-commits.test.ts`: git each case waits for; none in `apps/desktop/test/gate.test.ts`, which lost cases alone; none in `apps/desktop/test/tests-reading.test.ts`, `apps/desktop/test/role-session-cases.ts`: a title, comments and a command's text

## Nits

| What differs | Location |
|---|---|
| The entry on `Tests reading paths` leaves out that a write outside the worktree and the session's scratch folder is refused too, which the changelog says, and that a pane's session has no such sandbox. In its place, after "no read of other processes": ", and no write outside the worktree and the session's scratch folder. In a pane it runs with the pane's own permissions." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this repository's command runs under Claude Code's sandbox (Q3). | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, unverified 4 | the orchestrator's run on the real path |
| The whole suite, the lint, the type check and the documents' check. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, unverified 5 | the broad run |

## Probes

| Command | Result |
|---|---|
| `test_tmp_line.mjs` in `<clone>/apps/desktop`, on `prompts.ts#listingLine` and `commit-reads.ts#pathsBetween`: the line run by `/bin/sh`, `/bin/bash` and `/bin/zsh` over the paths and the commands named in `## Confirmations` | each list equal to `pathsBetween`'s; code 1 for a command that exits 3 or 255 or is missing, 128 for an unknown commit, 1 where the scratch folder does not stand |
| the line over this phase's change in `<clone>`, compared with `node apps/desktop/scripts/tests-reading.mjs` given the same paths by hand | code 0, 591 files, no difference |
