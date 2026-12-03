# Inspection: 1796252739-the-slow-reload-case-runs-past-its-timeout-on-the-hosted-runner

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at `9695f8f6`, and only the gate record follows it | `trail/gate.md` | `git log --ignore-submodules=none --no-merges --name-only 9695f8f6..HEAD ^652d060a` | holds (executed): one commit, `3e28450a`, touching `trail/gate.md` alone |
| The body is `pr.md` above the records' own text | pull request body file | `agentic pr-body <item> --body <file> --base 652d060a --check` | holds (executed): exit 0 |
| `pr.md` holds `Part of #671` and no `Closes`; the issue's second *Done when* (ten hosted passes) stays open | `pr.md`, issue #671 | read against the issue | holds (read): the issue is not closed by this pull request, as its ten hosted passes are unverified |
| Vitest runs hooks in `stack` order, so the file's `afterEach` runs before `startApp`'s | `phase-1.md` | `grep -n "hooks" apps/desktop/vitest.config.mts`; `grep -rn 'sequence.hooks ??=' node_modules/vitest/dist`; `grep -n afterEach test/terminal-pane.ts` | holds (executed): no override in the config, default `"stack"`, and `startApp` registers its `afterEach` earlier (terminal-pane.ts:95, 103) |
| The case ends within its timeout and the file passes at HEAD (phase record: 4 cases, slow case about 24 s) | `phase-1.md` | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` in `apps/desktop` | holds (executed): 4 passed, the slow case 30.1 s, file 33.1 s against the 100 s budget |
| The stop at `signal.aborted` was removed and nothing of it stands | `phase-1.md`, `33ee9832` | `grep -n signal apps/desktop/test/built-app-navigation.test.ts` | holds (executed): no match |
| The change stays in `built-app-navigation.test.ts`; `src/` and the harness do not change | `phase-1.md`, `changelog.md` | `git diff --stat 652d060a...HEAD` | holds (executed): one path outside `agentory/threads/<item>/` |
| The guards were seen red (the 60 s bound, the hook's wait) by `agentic mutate` on a throttled probe copy | `phase-1.md` table | not re-run: the probe copies stand in the crafter's scratch and take several runs of 2 minutes each | unverified, read only: the table is consistent with the code (the bound `Date.now() < deadline` and the `await slowReloads` line are the two guards the mutants name); the survived `signal.aborted` mutant led to its removal, which the diff shows |
| `failing in one run of two` lines in `trail/gate.md` | `trail/gate.md` | read the file | none stands: the file holds the `run:` line alone |
| `## Removes` rows and removals the changelog names | no `frame/design.md`; `changelog.md` | read | none owed; no removal is named |
| The ten hosted `app` passes | `gaps.md` *Not verified* | none | unverified; the orchestrator answers on the pull request, as `gaps.md` names |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design | none: no frame stands, `routing.md` takes the issue's *Done when* as the plan | the issue and `routing.md` | none |
| The build (`phase-1.md`, the diff) | two causes by runs (load-grown time, a timed-out body running on); the 60 s `RELOADING_MS` bound and an `afterEach` waiting up to 30 s for the body; one file changed; the class filed apart | the diff (bound at `reloadSlowly`, hook at the describe), the issue's first *Done when* and its first alternative of the second, the re-run above | none |
| The last round | none: straight to the PR, no round | `routing.md` | none |
| The changelog | the case starts no reload after 60 s; a timed-out run leaves no reload or throttle under later cases | the diff and the phase record | none |
| The orchestrator's part of the pull request body (`pr.md`) | `Part of #671` | the issue (the ten hosted passes stay open) and `gaps.md` | none |

`routing.md` *Why this way* grounds the straight route on a change expected in a test file; the diff changes one test file, so the grounds describe it. `gaps.md` *Not verified* holds the gate (answered by this record's gate) and the hosted passes (the orchestrator after the pull request); neither is an open run on a real path. `agentory/parity.json` does not exist, so no parity comparison is owed.

```iadd
target: 3e28450a against 652d060a
Verdict: cleared
```
