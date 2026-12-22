# Phase 2: 1797902741-a-verifying-round-resumes-its-roles-session

## What this phase found

`<scratch>` below is the crafter's scratch folder of this phase, and each command ran from the repository's top.

**The margin on `kept.until`: none.** The decision compares the time as the entry holds it with the daemon's clock. That time can stand late by as long as the last call took to answer, and the session's own start comes after the decision. A round that falls in that window writes its context to the cache once more, at most 200,000 tokens at twice the input price, and reads nothing wrong. A margin would turn resumes that save into fresh starts to avoid that rare cost, and no run measured how long the window is. Judged against H4 (d) and the row of `frame/plan.md` *Alternatives considered* on a stage that waits for the machine, which accepts the same cost.

**Gaps of the frame filled, for the builder of phase 3 and the round.**

- A round the daemon's crash cut gets an entry that names neither a session nor the conversation it went on with (`chain-restart.ts#cutEntry`), so H4 (c) cannot see that the conversation may hold a half-run round. The decision therefore starts fresh where such an entry of the same kind stands after the round before's. Judged against S4, which has the start after a stopped resume run fresh.
- After a daemon's start the adapter may not have found its agent yet, and the default login's folder is then unknown, so H4 (f) would read as not kept. A stage that may resume first waits for the adapter's look (`daemon-role-sessions.ts#RoleSessionsSubject.agentLooked`). Judged against S15.
- An adapter says that it cannot resume by lacking `rulesOf`, the method that gives the digest before a start (H3 leaves the form open). An adapter that has it is handed `resume` in its start.
- A `--resume` of a conversation the CLI does not find ends with a `result` line that holds `errors` and no `init` line before it. The adapter's check of a first line answered every such line with its own sentence, which would have hidden the agent's error S5 asks for. The check now gives the errors the line names.
- A model that the conversation's earlier starts ran on and this one did not is left out of the entry, since each of its figures comes to nothing.

**What the CLI does, probed on Claude Code 2.1.354 against a stand-in model.** A resumed start keeps the session's id and reports the cost and the tokens of the whole conversation, as H3 says. `--max-budget-usd` counts the resumed start's own spend alone, so the budget a stage is given needs no change. The dollar cap's comment in `adapters/claude.ts` says so.

**Choices taken from a `left to the build` row.**

- The units and how the decision reaches the launch: `daemon-chain-run.ts` gives a round the stage it may go on from and the prompt it would then have (`session-resume.ts#roundMayResume`), and `daemon-role-sessions.ts#RoleSessionsSubject.beginHeadless` decides once it knows the account, the model and the rules (`session-resume.ts#resumeOf`). `EarlierStage` names a kind of stage, so phase 3 gives it an inspection. The usage is added up and taken away in `usage-sums.ts`.
- Comments that call a round fresh: the docstring of the method that runs a round, and no other. The search `grep -rniE "fresh (proofer|session|round)|round[^.]{0,40}fresh|fresh[^.]{0,40}round"` over `apps/desktop/src`, `apps/desktop/role-bundle` and `docs` leaves only sentences on a build's crafter.

**Departures from the frame.** The `check:` line of the new paragraph of `docs/architecture.md`, in both editions, names `apps/desktop/test/chain-resume.test.ts` beside the file the frame names, since that file holds what a running daemon does. The run by hand is kept as a script, `role:refusal:resume`, beside the other runs of the installed CLI, so phase 3 can extend it to an inspection.

**An edge that stays.** Where a person goes on with a round's conversation in a pane of their own, what they spend there counts in the CLI's total and in no entry of a role session, so the next resumed round's entry would hold it too.

**The run on the real path.** `pnpm --filter @owlery/desktop run role:refusal:resume` at the tree of `50e00cd67` exited 0. The chain ran round 1, a fix pass and round 2, then the gate and an inspection. Both rounds' entries name one session, round 2's `resumed` names it too and round 1's reads null. Round 1's usage is 30,000 tokens written to the cache at 0.240028 US dollars, and round 2's is 30,000 read and 500 written at 0.010028. The tokens are the stand-in's own figures, so the run shows whose part each entry holds and not what a real round saves.

**Runs.** `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since `f564c4292` named the files, more than the phase's own code reaches because `package.json` and `scripts/suite-reads.mjs` changed. The ones outside the layer `app` ran in one run of the launcher at `50e00cd67`, which exited 0:

```
Test Files  584 passed | 4 skipped (588)
Tests  7323 passed | 8 skipped (7331)
```

The four files skipped whole wait for their variable, `test/role-session-resume.test.ts` among them. `b1dcd85fd` then changed one sentence of the proofer's definition, and the bundle's four files that read its text, `role-bundle-review`, `role-bundle-texts`, `role-bundle-taken` and `role-bundle-shared-skills`, passed on it.

The changed files of the layers `process` and `daemon` that a run of the suite takes ran once more under `OWLERY_TEST_SLOW=1`, which exited 0.

**Mutation claims.** The cases of `test/session-resume.test.ts`, `test/chain-resume.test.ts` and `test/role-session-resume.test.ts`, the ledger's case on `resumed`, the adapter's two cases and the bundle's case were each seen red under the breaks below. The run over `daemon-role-sessions.ts` left breaks 1, 4 and 5 with no verdict, since it waited for the machine past its bound, and the last command takes those three again.

```
agentic mutate apps/desktop/src/daemon/session-resume.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/session-resume.test.ts --bail=1'" --out "<scratch>/m-resume" --replace "kept.context > RESUME_CONTEXT" "kept.context >= RESUME_CONTEXT" --replace "kept.context > RESUME_CONTEXT || " "" --replace "kept.until <= start.now" "kept.until < start.now" --replace " || ran.head !== earlier.commit" "" --replace "newest !== ran || " "" --replace ' || ran.state !== "finished"' "" --replace " || entry.resumed === conversation" "" --replace ' && session == null && stopped === "daemon"' ' && session == null && stopped === "limit"' --replace "chain?.kind === earlier.kind && session == null" "session == null" --replace "(ran.account?.id ?? null) !== start.accountId || " "" --replace "(ran.model ?? null) !== start.model || " "" --replace " || kept.rules !== start.rules" "" --replace "if (!start.keeps(conversation)) return null;" "" --replace "standing.reframed.includes(before.round)" "standing.reframed.length > 0" --replace " || standing.reframed.includes(before.round)" "" --replace "step.round - 1" "step.round" --replace "chain.round === earlier.round" "chain.round > 0" --replace 'prompt.shown.replace("\n\n"' 'prompt.shown.replace("\n\n\n"' --replace "(session === conversation && usage !== null" "(usage !== null"
agentic mutate: 19 mutants, 19 red, 0 SURVIVED, 0 with no verdict (26.6s)
agentic mutate apps/desktop/src/daemon/usage-sums.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/session-resume.test.ts --bail=1'" --out "<scratch>/m-sums" --replace "own < 0 ? whole : own" "own" --replace "Math.round(figure * 1e10) / 1e10" "figure" --replace "if (earlier === null) return whole;" "if (earlier === null) return { ...whole, models: [] };" --replace "if (before === undefined) return [used];" "if (before === undefined) return [];" --replace "? [] : [own]" "? [own] : [own]" --replace "costUsd: less(whole.costUsd, earlier.costUsd)" "costUsd: whole.costUsd"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (7.5s)
agentic mutate apps/desktop/src/daemon/ledger.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/ledger.test.ts --bail=1'" --out "<scratch>/m-ledger" --replace " || resumed === undefined" "" --replace "windows, kept, resumed };" "windows, kept, resumed: null };"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.1s)
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/claude-role-launch.test.ts test/claude-role-decisions.test.ts --bail=1'" --out "<scratch>/m-claude" --replace '["--resume", launch.resume]' '["--resume", launch.resume, "--fork-session"]' --replace 'budgetUsd, resume?.conversation)' 'budgetUsd, undefined)' --replace 'usageLess(event.usage, resume.used)' 'event.usage' --replace 'errorsOf(record) ?? ' '' --replace 'record.is_error === true && Array.isArray' 'Array.isArray' --replace 'rulesAt(bundleDir, stage ?? stageFor(loadWorkflow(bundleDir), role)).rules' 'rulesAt(bundleDir, stageFor(loadWorkflow(bundleDir), role)).rules'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (33.3s)
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts --bail=1'" --out "<scratch>/m-roles" --replace '...(session.resumed === null ? {} : { resume: session.resumed })' '' --replace 'resumed: session.resumed?.conversation ?? null' 'resumed: null' --replace 'mayResume === null || resumed === null ? prompt :' 'mayResume === null || resumed !== null ? prompt :' --replace 'this.keeps(accountId, conversation)' 'true' --replace 'if ((this.options.roleAdapter.defaultLoginFolder?.() ?? null) === null) await this.options.roleAdapter.notice();' '' --replace 'rulesOf?.(role, stage ?? undefined) ?? null' 'rulesOf?.(role, stage ?? undefined) ?? "fake-rules"'
agentic mutate: 6 mutants, 3 red, 0 SURVIVED, 3 with no verdict (1199.1s)
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts --bail=1'" --out "<scratch>/m-stage" --replace "if (mayResume !== null) await this.roleSessions.agentLooked();" "" --replace "}, mayResume);" "});"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (128.3s)
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts --bail=1'" --out "<scratch>/m-run" --replace ", undefined, roundMayResume(step, standing, prompt));" ");"
red: the cases failed against the mutation (exit 1) (45.2s)
agentic mutate apps/desktop/role-bundle/agents/proofer.md --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail=1'" --out "<scratch>/m-proofer" --replace "**A resumed round reads what changed.**" "**A resumed round reads all.**" --replace "Carry no verdict of the earlier round" "Carry the verdicts of the earlier round"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.4s)
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && pnpm run role:refusal:resume'" --out "<scratch>/m-real" --replace 'usageLess(event.usage, resume.used)' 'event.usage' --replace 'budgetUsd, resume?.conversation)' 'budgetUsd, undefined)'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (41.3s)
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts --bail=1'" --out "<scratch>/m-roles2" --replace '...(session.resumed === null ? {} : { resume: session.resumed })' '' --replace 'this.keeps(accountId, conversation)' 'true' --replace 'if ((this.options.roleAdapter.defaultLoginFolder?.() ?? null) === null) await this.options.roleAdapter.notice();' ''
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (98.8s)
```
