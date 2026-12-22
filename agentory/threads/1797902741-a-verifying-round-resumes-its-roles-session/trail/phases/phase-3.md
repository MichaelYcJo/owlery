# Phase 3: 1797902741-a-verifying-round-resumes-its-roles-session

## What this phase found

`<scratch>` below is the crafter's scratch folder of this phase, and each command ran from the repository's top.

**Where the frame's words and the inspector's rule differ, and what was taken.** #1793 wrote the rule on a later run in `apps/desktop/role-bundle/agents/inspector.md` after the frame was drawn. Judged against that definition and `docs/architecture.md` *Code runs the order, the orchestrator judges*.

- H6 says that no row of the earlier section is a result at the audited commit. The rule has a later run stand on the earlier run's section for what no commit touched, on a new session too. Taken: the resumed inspector takes each read the rule gives again at the audited commit, carries nothing over from its conversation, and stands on the committed section for the rest exactly where a new session does.
- H6 speaks of each run the rule gives. The rule gives reads, and a command that reads git, and has the inspector run no case. Taken: "each read and each command that they give".
- H4 (a) has every later inspection start fresh where a round's target follows the verdict's commit. The rule says it for `withheld` alone, and after a lapsed `cleared` hands a new session the part that changed although a round read it. Taken: H4 (a) for the start, after every verdict, and the prompt of today unchanged.
- H4 (a) lets an inspection after `undecided` resume, and the rule has that run audit as a first run does. The prompt carries what changed since the verdict's commit alone, so the definition says that the rest of the branch's diff stands in the conversation, and that git gives what the conversation was never handed.

**Gaps of the frame filled, for the round.**

- H4 (c) asks for the entry of the inspection that gave the verdict, and the frame does not say how it is known. Inspections after one round share a round number, and an inspection that finished and wrote no verdict, because the head moved for example, leaves a finished entry in the same session. The decision holds an inspection's entry to the head its session started on. `recordVerdict` commits a verdict only on that head, so it is the parent of the newest commit that changed `inspection.md` (`stage-records.ts#verdictReads`). An entry with another head starts the next inspection fresh.
- The prompt after a `withheld` or `undecided` verdict names the commit the run read in the line above the paths, and no line that a commit lapsed it, since the rule on a lapsed inspection reads that line.

**What is reused from phase 2, with no second copy.** The session's own definition, the wait for the machine, the look at who wrote to or runs the conversation under the session's own account, the transcript that cannot be read, and a crash before the session was named are the code of `daemon-role-sessions.ts#beginHeadless`, `#startAnewWhereTaken` and `session-resume.ts#resumeOf`, which take either kind of stage. Their cases stand in `chain-resume.test.ts` and `session-resume.test.ts` over a round. The new daemon case shows the look at the conversation over an inspection too.

**An edge that stays.** After a merge of the base, the paths and the diff since the verdict's commit hold what the merge brought, as they already do after a lapsed `cleared`. The rule has the inspector read a merge by its resolution alone.

**The bound for an inspection is not measured.** Q1 measured a verifying round. The formula of `frame/grounding.md` gives the bound for a stage of a round's length, and *The reading that shows the saving* of `frame/design.md` reads the inspections apart once five resumed ones stand.

**The run on a login, for the open row of `gaps.md`, as cheaply as this phase can see.** The built app runs with a user-data folder of its own on a throwaway repository.

1. The work item is one source file of a few lines, its `config.json` names `true` under `Broad gate`, and its route is review `straight to the PR` with the destination `stop`, so no round and no fix pass runs.
2. Its `changelog.md` says one thing the source contradicts, which is a ground of the first inspection to withhold.
3. After the chain stops, one commit corrects that sentence and touches `changelog.md` alone, so it owes no gate.
4. The chain is started again within the hour the provider keeps the context. The run is then two sessions, and one of them is the resumed one.
5. Read from `ledger.jsonl`: the second inspection's entry names the first one's session in `session` and in `resumed`, and its `usage.costUsd` is less than the first one's. Read from `inspection.md`: one session in both `inspected-by:` lines, the second `target:` at the new commit, a row for the reason read again there, and a row that names run 1 for the rest.

It does not show an inspection after `undecided`, nor what a large context costs.

**The run on the real path.** `pnpm --filter @owlery/desktop run role:refusal:resume` at `5f04fd6b2` exited 0: the installed Claude Code against the stand-in model, which costs nothing. The chain ran on from round 2 to an inspection that withheld, the case committed a changelog, and the next inspection cleared. Both inspections' entries name one session, and the second's `resumed` names it too. The first one's usage is 30,000 tokens written to the cache at 0.240028 US dollars, and the second's is 30,000 read and 500 written at 0.010028. The tokens are the stand-in's own figures, so the run shows whose part each entry holds and not what a real inspection saves.

**Runs.** The files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths changed since `8371f81c3`, the ones of the layer `app` left out, ran in one run of the launcher at a 1-minute load of up to 95, which exited 1:

```
Test Files  7 failed | 185 passed (192)
Tests  6 failed | 2388 passed | 2 skipped (2396)
```

The seven files, `daemon-merge-pull-request-pane`, `daemon-open-pull-request-pane`, `inspection-state`, `pr-check-gate`, `daemon-release-close`, `daemon-inbox` and `daemon-panes-alive`, then ran again at `2e050ac88`, which exited 0 with 80 cases passed. The first run held five time limits reached and three cases that act on a pane or a close, and no failure names a line this phase wrote.

The two changed files of the layers `process` and `daemon` ran under `OWLERY_TEST_SLOW=1`. `stage-records.test.ts` passed. In `chain-resume.test.ts` two cases of phase 2, which run a chain of five and of six rounds, reached the one 30 s wait they held for the whole chain, in the first run, and the six-round case in the two after it. The new case passed. Each of the two now waits for each round's start in turn, and the file passed slowed at `52ffb38db` in 139.8 s, exit 0, with the machine calmer by then, so that run does not show alone that the change is what turned them green.

**Mutation claims.** The new cases of `test/session-resume.test.ts`, `test/stage-records.test.ts`, `test/chain-prompts.test.ts`, `test/chain-resume.test.ts`, `test/role-bundle-review.test.ts` and `test/role-session-resume.test.ts` were each seen red under the breaks below, and the breaks in `daemon-chain-run.ts` and `daemon-role-sessions.ts` are the two seams the change touches: the inspection's start handed what it may go on from, and the look at the conversation.

```
agentic mutate apps/desktop/src/daemon/session-resume.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/session-resume.test.ts --bail=1'" --out "<scratch>/m-resume" --replace "if (session === null || reads === null" "if (reads === null" --replace " || reads.startedOn === null" "" --replace " || !reads.held" "" --replace " || reads.roundAfter) return null" ") return null" --replace "standing.verdicts.at(-1)?.inspectedBy" "standing.verdicts.at(0)?.inspectedBy" --replace "session === earlier.session));" "true));" --replace "chain?.kind === earlier.kind && (earlier.kind" "(earlier.kind" --replace " || ran.head !== earlier.commit" "" --replace "newest !== ran || " "" --replace "chain?.kind === earlier.kind && session == null" "chain?.kind === \"round\" && session == null" --replace "return resuming(earlier, prompt, RESUMED_INSPECTION_LINE);" "return { earlier, prompt };"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (16.3s)
agentic mutate apps/desktop/src/daemon/stage-records.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/stage-records.test.ts --bail=1'" --out "<scratch>/m-records2" --replace 'commitNamed(worktree, `${recorded}^`)' 'commitNamed(worktree, recorded)' --replace "held: await holdsCommit(worktree, inspected, verdictCommit)" "held: true" --replace "last !== undefined && !(await holdsCommit(worktree, verdictCommit, last.target.commit))" "false" --replace "paths: since.paths, diff: since.text }" "}" --replace "run: step.run - 1, commit: standing.verdictCommit }" "run: step.run, commit: standing.verdictCommit }"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (48.8s)
agentic mutate apps/desktop/src/daemon/stage-records.ts --timeout 160 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/stage-records.test.ts --bail=1'" --out "<scratch>/m-records3" --replace "roundAfter: last !== undefined && !(" "roundAfter: last === undefined || !(" --replace "held: await holdsCommit(worktree, inspected, verdictCommit)" "held: true"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (118.4s)
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail=1'" --out "<scratch>/m-prompts" --replace ' : read !== null ? `since \`${read.commit}\`, the commit run ${String(read.run)} read`' ''
red: the cases failed against the mutation (exit 1) (2.4s)
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts -t withheld --bail=1'" --out "<scratch>/m-run" --replace "}, undefined, mayResume);" "});"
red: the cases failed against the mutation (exit 1) (9.3s)
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts -t withheld --bail=1'" --out "<scratch>/m-roles" --replace "resumed.endedAt + LAST_WRITE_MS) === true) return;" "resumed.endedAt + LAST_WRITE_MS) !== null) return;"
red: the cases failed against the mutation (exit 1) (11.0s)
agentic mutate apps/desktop/role-bundle/agents/inspector.md --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail=1'" --out "<scratch>/m-inspector" --replace "**A resumed inspection reads what changed.**" "**A resumed inspection reads all.**" --replace "carry no verdict, no
confirmation and no row" "carry the verdict, each
confirmation and each row" --replace "or says that this session
ran the newest one, " ""
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.7s)
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && pnpm run role:refusal:resume'" --out "<scratch>/m-real" --replace "}, undefined, mayResume);" "});"
red: the cases failed against the mutation (exit 1) (28.4s)
```
