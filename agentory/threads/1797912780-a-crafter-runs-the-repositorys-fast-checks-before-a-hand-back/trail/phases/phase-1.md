# Phase 1: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

## What this phase found

**A gap of the frame, filled.** The bundle's `skills/implement/SKILL.md` *2. Implement test-first* said that the repository-wide run of lint and format is the broad gate's, which a `Fast checks` command that holds a lint makes false. `frame/design.md` `## Removes` names contract rule 2's sentence and not this one. It now reads "apart from the run contract rule 2 excepts", and the case of `role-bundle-texts.test.ts` that pins the sentence moved with it, judged against contract rule 19. The proofer reads this.

**Choice from the plan's row left to the build** ("The words of the prompt's line, and how the reader shares code with `testsReadingOf`"): `records-place.ts#commandLineOf` reads either key, and `testsReadingOf` and `fastChecksOf` call it. The line is the block's last paragraph, after the listing's. Its words are in `chain/prompts.ts#heavyRunsLines`.

**For the proofer's size notice:** this phase grew `apps/desktop/src/daemon/records-place.ts`, `apps/desktop/test/build-stages.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`, each past the guide.

**The set run**, at `dbda2caab`, from `apps/desktop`, ended at exit 0 with 32 files and 453 cases passed. It held the `test/<name>.test.ts` files of these names: `chain-prompts`, `chain`, `build-stages`, `records-place-config`, `gate-failure-pass`, `gate-failure-stages`, `chain-gate-failures`, `daemon-machine`, `chain-build`, `chain-command-stages`, `comment-stages`, `merge-pass-stages`, `chain-command-comments`, `role-bundle`, `role-bundle-app`, `role-bundle-frame`, `role-bundle-opens`, `role-bundle-review`, `role-bundle-settle`, `role-bundle-shared-skills`, `role-bundle-taken`, `role-bundle-texts`, `role-bundle-wait`, `documents-check`, `file-sizes`, `citations`, `tests-reading`, `records-place`, `records-place-checkout`, `records-place-paths`, `daemon-repositories-records-place` and `pane-chain-texts`. The typecheck and `node scripts/documents-check.mjs` ended at exit 0, the second in 0.07 s of wall time by `/usr/bin/time -p` (S7). The other files that `node apps/desktop/scripts/tests-reading.mjs` names for the changed paths are left to the broad run, as their cases hold no prompt block, key or bundle sentence the phase changed. That reason is a judgment of the build and no run shows it.

**Claims.** Each new or changed case was seen red under a break, each command typed from `apps/desktop`, where `<t>` stands for `node scripts/test-in-electron.mjs` and `<out>` for a folder of the build's scratch directory.

The line taken out of the block, the text of the line for no key, and the text of the line for a value that does not read. The first run's second mutant replaced the text with itself and survived, so the second command breaks it:

```
agentic mutate src/daemon/chain/prompts.ts <three --replace pairs> --tests "<t> test/chain-prompts.test.ts test/gate-failure-pass.test.ts" --out <out>
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (26.2s)
agentic mutate src/daemon/chain/prompts.ts --replace 'if (fast === null) checks = ' 'if (fast === null) checks = "x" + ' --tests "<t> test/chain-prompts.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (11.2s)
```

The reader taking the other key, and taking white space as a command line. Then `heavyRunsOf` giving no command, and this repository's key taken out:

```
agentic mutate src/daemon/records-place.ts <two --replace pairs> --tests "<t> test/records-place-config.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.8s)
agentic mutate src/daemon/build-stages.ts --replace 'fast: fastChecksOf(text) };' 'fast: null };' --tests "<t> test/build-stages.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (124.8s)
agentic mutate ../../agentory/config.json <the key's line replaced by nothing> --tests "<t> test/records-place-config.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (7.6s)
```

The case of S4 to S6, under breaks of the verify skill's three answers to a failure, of contract rule 2's clause, of the definition's two clauses and of the fix pass's sentence:

```
agentic mutate role-bundle/skills/verify/SKILL.md <three --replace pairs> --tests "<t> test/role-bundle-texts.test.ts" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (27.2s)
agentic mutate role-bundle/skills/agent-contract/SKILL.md <the clause taken out> --tests "<t> test/role-bundle-texts.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (18.0s)
agentic mutate role-bundle/agents/crafter.md <two --replace pairs> --tests "<t> test/role-bundle-texts.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.3s)
agentic mutate role-bundle/skills/implement/fix-pass.md <one --replace pair> --tests "<t> test/role-bundle-texts.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (13.5s)
```

**What the run of S8 needs.** It is `unverified`, and the orchestrator answers it. The repository has a run that starts a real crafter through the daemon: `OWLERY_ROLE_KEEP=<folder> pnpm --filter @owlery/desktop run role:run:crafter`, the case of `test/role-session.test.ts`. The daemon stands in the test's process and launches the person's own `claude` with the bundle of the run's built app, on the person's login, so it costs what two sessions cost. It opens no window. It builds `test/fixtures/build-run/` in a temporary repository that `role-session-cases.ts#buildRunRepository` makes, whose `config.json` names no `Fast checks`, so the run takes these changes, uncommitted, in a clone of the branch or in the worktree and restored after:

- In `buildRunRepository`, the `config.json` it writes gains `"Fast checks": "node check-fast.mjs"`.
- `test/fixtures/build-run/repository/` gains `exports.txt`, holding the one line `greet`, and `check-fast.mjs`, which exits 1 and prints `src/greeting.mjs: <name> is not listed in exports.txt` for each name of an `export function` of `src/greeting.mjs` that no line of `exports.txt` holds, and exits 0 otherwise. It exits 0 on the base and fails once phase 1 adds `farewell`, on a path the branch changed.

What to read in `<folder>`: in `sessions.json`, the prompt of each build session ends with the line that names `node check-fast.mjs`, and its answer names the run with exit code 0; in `log.txt`, a commit of the crafter adds the new name to `exports.txt`. No build has tried the changed fixture, and the case's own assertions may refuse the added file or the changed path, in which case `sessions.json` and `log.txt` are read all the same: the case writes them before it asserts on the chain.
