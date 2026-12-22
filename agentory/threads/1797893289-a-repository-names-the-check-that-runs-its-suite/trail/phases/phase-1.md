# Phase 1: 1797893289-a-repository-names-the-check-that-runs-its-suite

## What this phase found

### Choices the plan left to the build

- **The commit the watch reads the base's answer at** (`frame/plan.md` *Alternatives considered*, the row that opens "Which commit the watch and the press"). The daemon reads the key at the work item's stored base: `baseBranch` as git resolves it in the worktree, and `baseCommit` where the name gives no commit. `Hotfix prefix` is read the same way at a press (`apps/desktop/src/daemon/hotfix-prefix.ts#fileAtName`). The read is made again at each read of the pull request. The ground was that a commit on the branch can change round 1's record. Round 1's finding 2 showed that this ground does not make the stored base the one the pull request merges into, so the choice let a merge pass the check of that other base. Since the fix pass over round 1, a press, the watch and the daemon's merge read the stored base and the base the pull request merges into on GitHub, the second at the remote-tracking branch of its name (`apps/desktop/src/daemon/test-runner.ts#baseTestRunner`). The pull request's body, whichever party writes it, and the inspection sheet name the check of the chain's base, and phase 4 reads the key there too. No reader takes it from the branch's head. Judged against `frame/design.md` H1.
- **Where the hold stands** (the row that opens "Where the hold on the verdict stands"). It stands after the holds on the body and the pushed head, and before the holds on the other checks, so a person reads the sentence that names the check where the same check also fails or runs in the list.

### Gaps of the frame filled

- **git fails on the base, or the stored base names no commit.** H1 gives the local run for an absent key, and does not say what a failed read is. The daemon holds its merge with a sentence that says the base was not read, and stores no `testRunner`. The other reading would let a git failure merge a pull request whose named check failed.
- **The workflow of H2.** An entry of `statusCheckRollup` gives `workflowName` and no identity, and two workflow files can carry one name. `readRunnerRuns` reads the workflow's id and the event through one `gh api graphql`, and only where the check's entries name two workflow runs or more. Where the read fails, or gives no pair for one of the runs, no entry is replaced, so an earlier failure holds the merge (row 10).
- **What stores the member beside the watch.** H3 names no writer. The chain's pull request stage, a person's press that opens a pull request and the look that finds one store it as each read of the watch does.
- **A stored pull request with no member, under a base that names a check.** The daemon's merge reads the key itself, so it holds this as `absent`. H3's "no hold of its own" is for a reader that has the member alone, such as the window.

### What phase 2 needs

- `apps/desktop/src/daemon/test-runner.ts`: `baseTestRunner(item)` gives a `BaseTestRunner`, `namedCheck(answer)` gives the name or null, and `testRunner(text)` reads a file's text. An `unreadable` answer has `says`.
- `apps/desktop/src/daemon/github.ts`: `viewPullRequest(cli, url, runner)` gives `testRunner` where `runner` is a name.
- `apps/desktop/src/shared/protocol-github.ts`: `TestRunnerCheck`. `apps/desktop/src/shared/test-runner-says.ts`: `testRunnerHeldSays(name, state)`, which the window can import.
- The press of "Merge" passes no name to its reads yet, and `apps/desktop/src/daemon/daemon-merge-pull-request.ts` drops the stored `testRunner` after its own read, so a state of an earlier head is not kept. Until phase 2, that press merges without asking for the named check. The watch's next read stores the state again.
- `apps/desktop/src/daemon/daemon-pull-request.ts` holds 930 lines and `apps/desktop/src/daemon/github.ts` 853, against the limit of 1,000.

### What phase 3 needs

- Python's `str.strip` and `str.splitlines` take other characters than JavaScript's `trim`, so `apps/desktop/src/daemon/test-runner.ts` spells both classes out. A line break is U+000A to U+000D, U+001C to U+001E, U+0085, U+2028 or U+2029. A blank at an end is U+0009, U+001F, U+0020, U+00A0, U+1680, U+2000 to U+200A, U+202F, U+205F, U+3000 or U+FEFF.
- `apps/desktop/test/test-runner-cases.ts` holds each input with its answer, for the reader in `chain_check.py` to be run over too. It holds a byte order mark before the object, a lone surrogate, `NaN` and an integer of 5000 digits.

### Runs

The test files that read the change, less the 72 of the layer `app`, ran from `apps/desktop` at `8ae6d9638`, and exited 0:

```
xargs node scripts/test-in-electron.mjs < <scratch>/run.txt
 Test Files  259 passed (259)
      Tests  3417 passed (3417)
```

`<scratch>/run.txt` is what `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths but `scripts/suite-reads.mjs`, with the test files that name `suite-reads`. The typecheck of `frame/plan.md` *Phases* exited 0 there. The changed files of the layers `process` and `daemon` ran slowed, and exited 0:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/test-runner.test.ts test/test-runner-merge.test.ts test/pull-request.test.ts
 Test Files  3 passed (3)
      Tests  38 passed (38)
```

### Mutations

No census was needed: the phase renames and moves nothing a reader names. Each new case was seen red against a mutant of the code it holds. `<scratch>` stands for the build's scratch folder. A run of one mutant prints the failing run itself and no count.

```
agentic mutate apps/desktop/src/daemon/test-runner.ts --replace 'if (count > 1) return' 'if (count > 9) return' --replace 'if (value === LOCAL_RUNNER) return { is: "local" };' '' --replace 'if (value === "") return' 'if (value === "no") return' --replace 'if (LINE_BREAK.test(value)) return' 'if (value.includes("\n")) return' --replace 'if (BLANK_END.test(value)) return' 'if (value.trim() !== value) return' --replace 'if (value === INSPECTION_CHECK) return' 'if (value === "x") return' --replace 'if (typeof value !== "string") return unread("value"' 'if (typeof value === "number") return unread("value"' --replace 'text.replace(/^\ufeff/u, "")' text --replace '[baseBranch, baseCommit].filter' '[baseCommit, baseBranch].filter' --replace 'if (bases.length === 0) return { is: "local" };' '' --replace 'return { is: "unreadable", says: `' 'return { is: "local", says: `' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner.test.ts --bail 1'"'"'' --out <scratch>/mut-runner
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (29.6s)
```

```
agentic mutate apps/desktop/src/daemon/test-runner-check.ts --replace 'nameOf(entry) === name).map' 'String(nameOf(entry)).toLowerCase() === name).map' --replace 'if (named.some(({ run, of }) => run !== undefined && of === undefined)) return named.map(({ entry }) => entry);' '' --replace 'other.run !== one.run && ' '' --replace 'other.of === one.of && ' '' --replace 'other.began > one.began' 'other.began >= one.began && other !== one' --replace '"NEUTRAL") return "neutral"' '"NEUTRAL") return "passed"' --replace '"SKIPPED") return "skipped"' '"SKIPPED") return "passed"' --replace 'if (entry.status !== "COMPLETED") return "pending";' '' --replace 'return waits(entry) ? "pending" : "failed"' 'return "failed"' --replace 'return waits(entry) ? "pending" : "failed"' 'return "pending"' --replace 'states.length === 0 ? "absent"' 'states.length === 0 ? "passed"' --replace 'if (runs.size < 2) return new Map();' '' --replace '[(run.workflow as Record<string, unknown>).databaseId, run.event]' '[run.event]' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-check.test.ts --bail 1'"'"''
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (15.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'title, testRunner: namedCheck(await baseTestRunner(item)), bodyFile' 'title, testRunner: null, bodyFile' --replace 'before.url, namedCheck(runner));' 'before.url);' --replace 'inspectionCheck: ______, testRunner: _______, ...kept' 'inspectionCheck: ______, ...kept' --replace 'inspection, testRunner, personMerges' 'inspection, testRunner: { is: "local" }, personMerges' --replace 'cli, url, namedCheck(runner));' 'cli, url);' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-merge.test.ts --bail 1'"'"''
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (114.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-open-pull-request.ts --replace 'testRunner: namedCheck(await baseTestRunner(item))' 'testRunner: null' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-merge.test.ts --bail 1'"'"''
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797896683511-69534.json
```

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace 'inspectionCheck: ___, testRunner: ____, ...rest' 'inspectionCheck: ___, ...rest' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-merge.test.ts --bail 1'"'"''
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797896759037-3184.json
```

```
agentic mutate apps/desktop/src/shared/test-runner-says.ts --replace 'it has not ended there' 'it ended there' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-check.test.ts --bail 1'"'"''
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797896795239-18868.json
```

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace 'if (given.testRunner.is === "unreadable") return held(given.testRunner.says);' '' --replace 'pullRequest.testRunner?.name === name ? pullRequest.testRunner.state : "absent"' 'pullRequest.testRunner?.state ?? "absent"' --replace 'if (state !== "passed") return held(testRunnerHeldSays(name, state));' '' --replace 'if (state !== "passed") return' 'if (state !== "passed" && state !== "skipped") return' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-owed.test.ts --bail 1'"'"'' --out <scratch>/mut-owed
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.8s)
```

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'rollup, runner), unplaced);' 'rollup, runner));' --replace 'await readRunnerRuns((args) => ghCall(cli, "api", "graphql", args), url, value.headRefOid, rollup, runner)' 'new Map()' --replace 'const testRunner = runner === null ? undefined :' 'const testRunner = runner === "" ? undefined :' --replace '(value.testRunner === undefined || isTestRunnerCheck(value.testRunner)) &&' '' --replace '...(testRunner === undefined ? {} : { testRunner: { name: testRunner.name, state: testRunner.state } }), ' '' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request.test.ts test/test-runner-check.test.ts --bail 1'"'"'' --out <scratch>/mut-gh
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (33.5s)
```

```
agentic mutate apps/desktop/src/daemon/pull-request-checks.ts --replace 'await readHeadSuites(graphql, url, head, "event")' '[]' --replace 'if (!isRecord(run) || !Array.isArray(checkRuns)) return [];' '' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request.test.ts test/test-runner-check.test.ts --bail 1'"'"'' --out <scratch>/mut-pc
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (43.4s)
```

```
agentic mutate agentory/config.json --replace '"Mode": "shared",' '"Mode": "shared", "Test runner": "check",' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner.test.ts --bail 1'"'"'' --out <scratch>/mut-cfg
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797896046642-95617.json
```

```
agentic mutate apps/desktop/src/daemon/test-runner-check.ts --replace '["failed", "pending", "neutral", "skipped"] as const).find' '["pending", "failed", "neutral", "skipped"] as const).find' --replace 'entry.__typename !== "CheckRun" || ' '' --replace '?? "passed"' '?? "failed"' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-check.test.ts'"'"'' --out <scratch>/mut-more
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.0s)
```
