# Phase 1: 1797363384-merge-delegated-cleared-pull-request

## What this phase found

**The frame holds for this phase.** Each fact of `frame/design.md` G3, G6 and G7 that the phase reads read as the frame states it when the phase's own functions ran on them (below). No `chosen` row of `frame/plan.md` *Alternatives considered* and no handover H1 to H4 had to change. The frame's G16 states that the work adds at most three calls to a read of the watch, and the phase's read of H1 does not keep that, which the first gap below names.

**Names phase 2 imports, written here so they stay stable for #71 and #1107.** `merge-method.ts` exports `mergeMethodOf(base, repository, rules)`, `readMergeMethod(ask, base)`, `branchPath`, and the types `GhAsk` and `MergeMethodRead`, which is `{ method, why: null }` or `{ method: null, why }`. `head-runs.ts` exports `headRunsOf(answer)`, `readHeadRuns(read, head)` and the type `HeadRuns`, which is `{ ended: true, why: null }` or `{ ended: false, reason: "running" | "failed" | "unread", why }`. `base-tip.ts` exports `baseTipOf(base, answer)`, `readBaseTip(read, base, head)` and the type `BaseTip`, which is `{ holds: true, why: null }` or `{ holds: false, behind: number | null, why }`. `github.ts` exports `newestRuns(rollup)` and `inspectedIn(rollup)` beside `checksOf` and `viewPullRequest`, whose signatures did not change. Every read takes a function and never a `GitHubCli`, and none throws: a call that fails gives the hold and its sentence. `readMergeMethod` takes `GhAsk`, which has the groups `repo` and `api`; `readHeadRuns` and `readBaseTip` take `check-output.ts#GhRead`, which has the groups `api` and `run`. A function that calls `github.ts#ghCall(cli, group, call, args)` fits both. The caller names the base as GitHub names it, and the three reads are for a worktree whose `gh` resolves the repository, as `{owner}/{repo}` in their paths is.

**Choices taken from `left to the build` rows.**

- Which field tells the newest run of a check (H2): `startedAt` of the `CheckRun` entry. A run that has not begun, with no `startedAt` or the zero date `gh` prints for it, is newer than every run that has, and of two that began together the one listed later is newer. The grounds are the rollup of #1326's head, whose two `records` runs differ in `startedAt` and in nothing else that orders them, and the plan's row on this choice, read against `frame/design.md` H2. Who reads it: the proofer of each round, and phase 2, which changes no code of it.
- Which field tells the newest run of a workflow (H3): the later of `run_started_at` and, where it is absent, `created_at`; then the greater `id`. A rerun of an older run has the latest `run_started_at`, so it is the newest and the merge waits for it, which `frame/design.md` A5 asks. Who reads it: the proofer of each round.
- The reads of H1, H3 and H4 share no call. Each read is its own call, in the order H1, H3, H4 that phase 2 decides.
- `apps/desktop/test/fixtures/sample-gh/gh` is unchanged: no merge path calls the reads yet, and phase 2 decides what it answers.

**A gap of the frame, filled.** G16 counts at most three added calls for a read, and `readMergeMethod` makes its own `gh repo view` beside the rules call, so a read that owes the merge on every other condition makes four added calls, since the watch reads the same call for `repositoryFacts`. What I took: the read stays whole, with its own `gh repo view`, since folding the call into `repositoryFacts` changes that function's answer and its callers, which are phase 2's. Who reads it: phase 2's builder decides whether `repositoryFacts` gives the methods the repository allows, so that the watch makes one `gh repo view`; the proofer judges the count against G16. The limit of 5,000 calls an hour that G16 names is the limit the extra call spends against.

**`viewerDefaultMergeMethod` that names none of the three** is read as no default, and the first allowed method is taken. The frame's H1 says an answer that does not read gives no method; a default is the person's preference and not a fact the method rests on, so the read does not hold the merge for it. Who reads it: the proofer.

**A rule with `allowed_merge_methods` that is no list of the three methods' names** gives no method, as `frame/design.md` H1 says of an answer that does not read. A rule of a type other than `pull_request` is not read for its list, whatever parameters it holds.

**Places that state the checks, rewritten in this phase (G15).** The comments of `apps/desktop/src/daemon/chain/pull-request.ts` (the constant `INSPECTION_CHECK`, and `mergeOwed`'s sentence on the checks), of `apps/desktop/src/daemon/github.ts` (`Viewed`, `checksOf`), and of `apps/desktop/src/shared/protocol-github.ts` (`checks`, `listCount`). The places that state the method are left for phase 2, which changes what they state: the comment of `RepositoryFacts` and the sentence of `mergeOwed` on the default method in `chain/pull-request.ts`, `repositoryFacts` and the header of `github.ts`, the comment of the merge message in `apps/desktop/src/shared/protocol.ts`, and the docstring and a refusal's sentence in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`.

**The operations of `## Rule changes` are written in phase 2**, whose row of *Phases* assigns them; this phase writes none.

**`apps/desktop/src/daemon/github.ts` grew** from 823 to 865 lines, past the guide of 800 and under the limit of 1,000, by the change of `checksOf` and the read of `inspection` that the plan's row *Change `checksOf` and the read of `inspection` in `github.ts`* chose. `newestRuns`, `startedAt` and `inspectedIn` are the reading of one list's entries, as `checkOf` and `checksOf` are. The proofer judges it by `node scripts/file-sizes-notice.mjs --grew`.

**No `Fast checks` key stands in `agentory/config.json`**, so that run was not taken.

**The runs.** Each test file `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed ran under `node scripts/test-in-electron.mjs`: 191 files of the layers `logic`, `process`, `daemon` and `pty`, and 54 of the layer `app` with `OWLERY_BACKGROUND=1`. The first run found one case of this phase failing, which the second commit corrects, and the corrected file passed alone. `test/pull-request.test.ts`, the one changed file of the layer `process`, ran with `OWLERY_TEST_SLOW=1`. The one added file of each new module is of the layer `logic`, so no other file owed that run. `pnpm run typecheck` in `apps/desktop` exited 0.

**The run on the real path**, read-only, with the person's `gh` against this repository's GitHub, through `readMergeMethod`, `viewPullRequest`, `readHeadRuns` and `readBaseTip` bundled by esbuild into one script under the scratch directory, after which `gh api rate_limit` read 4,970 calls left of the 5,000 an hour:

```
A1 method release/v0.9.0 {"method":"squash","why":null}
A1 method main {"method":"merge","why":null}
A3 1326 checks {"checks":"passed","listCount":9,"inspected":true,"head":"893c77aaa3731511b3054941cfd18c33862ad5f8","records":[{"name":"records","state":"passed","link":"https://github.com/MichaelYcJo/owlery/actions/runs/49560670630/job/152602939224"}]}
A5 1326 runs {"ended":true,"why":null}
A7 1326 tip vs its base {"holds":false,"behind":3,"why":"The pull request's head lacks 3 commits of release/v0.8.0, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them."}
A7 base itself {"holds":true,"why":null}
```

The rollup of #1326's head lists 10 check runs, and the read counts 9: the cancelled `records` run is unread and the later `records` run is the one listed, with its link. #1326 reads `MERGED` now, and its base is the branch of the release before, so its head lacks the commits that release took after it; that reading shows H4 on a head that lacks a tip, and it is no promise of the phase.

**Seen red.** The six cases of `test/pull-request-checks.test.ts` that the phase adds, and the case of `test/pull-request.test.ts` that reads the newest run through `viewPullRequest`, are red against the code before the phase:

```
agentic red --from bb66474af --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request-checks.test.ts" apps/desktop/src/daemon/github.ts
agentic red: red (exit 1 with the paths as bb66474af holds them, exit 0 at HEAD 92a0e8571; 0 of 1 paths did not stand at bb66474af, and 0 files of HEAD's were taken out; 2.2s)
agentic red --from bb66474af --timeout 600 --tests 'pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request.test.ts -t "newest run of each check"' apps/desktop/src/daemon/github.ts
agentic red: red (exit 1 with the paths as bb66474af holds them, exit 0 at HEAD 9ece98194; 0 of 1 paths did not stand at bb66474af, and 0 files of HEAD's were taken out; 134.4s)
```

**Mutation.** The cases of the three new modules and of `newestRuns` and `inspectedIn` were run against breaks of each unit's behaviour, a batch for each file. For `merge-method.ts#mergeMethodOf`, `rulesAllow`, `repositoryMethods`, `branchPath` and `readMergeMethod`, nine breaks; one survived, the removal of the check that a rule is of the type `pull_request`, and the case `reads the list of methods of a pull request rule alone` of `test/merge-method.test.ts` was written, which fails on it:

```
agentic mutate apps/desktop/src/daemon/merge-method.ts --replace 'repository.preferred !== null && stays.includes(repository.preferred) ? repository.preferred : stays[0]' 'stays[0]' --replace 'left = left.filter((method) => listed.includes(method));' 'left = left;' --replace 'rule.type !== "pull_request" || !isRecord(rule.parameters)' '!isRecord(rule.parameters)' --replace 'repository.allowed.filter((method) => rules.includes(method))' 'repository.allowed' --replace '.map(encodeURIComponent)' '.map((part) => part)' --replace 'if (repository === null) return unreadable(base, "the merge methods of the repository", "gh repo view printed no methods Owlery reads");' '' --replace 'if (rules === null) return unreadable(base, "the rules", "gh api printed no rules Owlery reads");' '' --replace 'listed.every((name): name is MergeMethod => ORDER.includes(name as MergeMethod))' 'true' --replace 'typeof squashMergeAllowed !== "boolean" || ' '' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/merge-method.test.ts --bail=1"
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (9.3s)
agentic mutate apps/desktop/src/daemon/merge-method.ts --replace 'rule.type !== "pull_request" || !isRecord(rule.parameters)' '!isRecord(rule.parameters)' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/merge-method.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (2.6s)
```

For `head-runs.ts#headRunsOf`, `runOf` and `readHeadRuns`, eleven breaks, all red: the order of two runs by `run_started_at`, by `id`, and the fall back to `created_at`; the status test; the conclusion test and the three conclusions that pass; the count `total_count`; the key that joins `workflow_id` and `event`; and the name of a workflow of no name.

```
agentic mutate apps/desktop/src/daemon/head-runs.ts --replace 'run.at > kept.at || (run.at === kept.at && run.id > kept.id)' 'run.id > kept.id' --replace 'run.at > kept.at ||' 'false ||' --replace 'run.status !== "completed"' 'false' --replace '!PASSING.has(run.conclusion)' 'false' --replace 'answer.total_count > runs.length' 'false' --replace 'key: `${workflow} ${entry.event}`' 'key: `${workflow}`' --replace 'new Set(["success", "neutral", "skipped"])' 'new Set(["success", "skipped"])' --replace 'new Set(["success", "neutral", "skipped"])' 'new Set(["success", "neutral", "skipped", "failure"])' --replace '[entry.run_started_at, entry.created_at]' '[entry.created_at]' --replace 'run.at === kept.at && run.id > kept.id' 'false' --replace 'name: typeof entry.name === "string" && entry.name !== "" ? entry.name : `workflow ${workflow}`' 'name: `workflow ${workflow}`' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/head-runs.test.ts --bail=1"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (11.4s)
```

For `base-tip.ts#baseTipOf` and `readBaseTip`, six breaks, five red. The one that survived removes `typeof behind !== "number" ||`, and it is equivalent: `!Number.isInteger(behind)` that follows it refuses every value that is no number, so no input reads differently. The guard stays because the types need it before `behind < 0`.

```
agentic mutate apps/desktop/src/daemon/base-tip.ts --replace 'if (behind === 0) return' 'if (behind <= 1) return' --replace '!Number.isInteger(behind) || ' '' --replace 'behind < 0' 'false' --replace 'typeof behind !== "number" || ' '' --replace 'behind === 1 ? "commit" : "commits"' '"commits"' --replace '`repos/{owner}/{repo}/compare/${branchPath(base)}...${encodeURIComponent(head)}`' '`repos/{owner}/{repo}/compare/${head}...${branchPath(base)}`' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/base-tip.test.ts --bail=1"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (7.8s)
```

For `github.ts#newestRuns`, `startedAt`, `checksOf` and `inspectedIn`, ten breaks, nine red; the tenth, `const inspected = true;` in `viewPullRequest`, survived under `test/pull-request-checks.test.ts` because that file does not call `viewPullRequest`, which is the seam below.

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'startedAt(entry as Record<string, unknown>) >= startedAt(rollup[kept] as Record<string, unknown>)' 'startedAt(entry as Record<string, unknown>) > startedAt(rollup[kept] as Record<string, unknown>)' --replace 'startedAt(entry as Record<string, unknown>) >= startedAt(rollup[kept] as Record<string, unknown>)' 'startedAt(entry as Record<string, unknown>) <= startedAt(rollup[kept] as Record<string, unknown>)' --replace 'Number.isNaN(at) || at < Date.parse("2000-01-01T00:00:00Z") ? Number.POSITIVE_INFINITY : at' 'Number.isNaN(at) ? Number.POSITIVE_INFINITY : at' --replace 'Number.isNaN(at) || at < Date.parse("2000-01-01T00:00:00Z") ? Number.POSITIVE_INFINITY : at' 'at < Date.parse("2000-01-01T00:00:00Z") ? Number.POSITIVE_INFINITY : at' --replace 'typeof entry.workflowName === "string" ? entry.workflowName : ""]) : null);' '"x"]) : null);' --replace 'const all = newestRuns(rollup).map(({ entry, place }) => checkOf(entry, place));' 'const all = rollup.map((entry, index) => checkOf(entry, index + 1));' --replace 'const all = newestRuns(rollup).map(({ entry, place }) => checkOf(entry, place));' 'const all = newestRuns(rollup).map(({ entry }, index) => checkOf(entry, index + 1));' --replace 'return newestRuns(rollup).some(' 'return rollup.map((entry) => ({ entry })).some(' --replace 'key === null || newest.get(key) === index ? [{ entry, place: index + 1 }] : []' '[{ entry, place: index + 1 }]' --replace 'const inspected = inspectedIn(value.statusCheckRollup);' 'const inspected = true;' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request-checks.test.ts --bail=1"
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (14.3s)
```

**The seams the diff touches**, broken by the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*: the call of `inspectedIn` from `viewPullRequest`, taken out as `const inspected = true;` and as `inspectedIn([])`, and the call of `checksOf` from `viewPullRequest`, taken out as `checksOf([])`. Under the cases of `daemon-pull-request.test.ts` and `daemon-merge-pull-request.test.ts` the first two survived, so no case of those files holds the seam. The case `reads the newest run of each check GitHub lists` of `test/pull-request.test.ts` was written, which `agentic red` shows red against the code before the phase above, and all three breaks fail it. The call of `newestRuns` from `checksOf` is held by the cases of `test/pull-request-checks.test.ts` through the mutants of `github.ts` above, and the call of `failuresAfter` on a list `checksOf` gave by the case `gives no failed-check event for a run another run replaced`.

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'const inspected = inspectedIn(value.statusCheckRollup);' 'const inspected = true;' --replace 'const inspected = inspectedIn(value.statusCheckRollup);' 'const inspected = inspectedIn([]);' --replace '...checksOf(value.statusCheckRollup), ...(mergeState' '...checksOf([]), ...(mergeState' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pull-request.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (221.1s)
```

**Not run.** A real run of H3's hold on a head whose workflow runs, of A6 on a head with a failed run, and of the not-begun value of `startedAt` of a queued check: no head read stood in those states. Cases with the forms the probes printed hold them. The row in `gaps.md` names who answers the last.
