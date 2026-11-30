# Inspection: 1795966756-the-question-rule-names-the-policy-root

Audited `a33cd230` against the base `origin/release/v0.3.0`, resolved to `8f2e6882`. The work item has no frame, no phase record and no round record (`routing.md`: `Planning` and `Implementation` `the session`, `Review` `straight to the PR`), so the build's claims are the orchestrator's, given in the spawn prompt, and the inspector is the one reader of the diff against issue #463. Every test run below took the machine's lock and ran in the clone `<scratchpad>/1795966756-the-question-rule-names-the-policy-root/at-base/`, never in the tree under audit.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate ran at a commit that only the work item's records follow | `trail/gate.md`, last `iadd` block, `run: f39baaec against 8f2e6882` | `git -C <root> log --ignore-submodules=none --no-merges --name-only f39baaec..HEAD ^8f2e6882` | holds (executed): `f39baaec` resolves and is an ancestor of HEAD; the one commit after it, `a33cd230`, touches only `trail/gate.md` of this work item |
| The body file is `pr.md` above the records' heading and the records' text below it | the spawn prompt: `agentic pr-body … --base origin/release/v0.3.0`, exit 0 | `agentic pr-body agentory/threads/1795966756-the-question-rule-names-the-policy-root --body <scratchpad>/1795966756-the-question-rule-names-the-policy-root/pr-body.md --base 8f2e6882fbe2eb97779e341afcd9fb4201893c24 --check` | holds (executed): exit 0, "matches" |
| The merge of the base resolved nothing by hand | the spawn prompt, on `f39baaec` | `git show --cc f39baaec` | holds (executed): the combined diff is empty; `8f2e6882..f39baaec` changes only this work item's paths |
| `apps/desktop/test/role-bundle.test.ts` passes 31 of 31 at HEAD | the spawn prompt (the orchestrator's executed claim) | `node scripts/test-in-electron.mjs test/role-bundle.test.ts`, in the clone's `apps/desktop` at `a33cd230` | holds (executed): 31 passed (31), exit 0 |
| The new case was seen red at `role-bundle.test.ts:395` against the old rule | the spawn prompt (the orchestrator's `seen red` claim) | in the clone, `git checkout 8f2e6882 -- apps/desktop/role-bundle/agents/orchestrator.md`, then `node scripts/test-in-electron.mjs test/role-bundle.test.ts -t "holds the orchestrator's definition for its three judgments"` | holds (executed): exit 1, `AssertionError` on the new sentence, `❯ test/role-bundle.test.ts:395:27`; the file was restored to HEAD after |
| The case's `not.toContain` pins the removal of the old wording | `apps/desktop/test/role-bundle.test.ts:396` (a guard that something is not named, rule 15) | in the clone, HEAD's `orchestrator.md` with the old phrase "the repository's policy documents under `docs/`" appended alone, then the same `-t` run | holds (executed): exit 1, "expected … not to contain 'the repository's policy documents un…'", `❯ test/role-bundle.test.ts:396:22`; the file was restored to HEAD after |
| The old wording no longer stands in the tree | `changelog.md` *Changed*, "Before, its rule … named the policy documents under `docs/`" | `git grep -n -E "under \`docs/\`\|policy documents\|Policy root" -- apps/ docs/ CLAUDE.md` at HEAD | holds (executed, a sample under rule 12): no other statement of the question rule names `docs/` as the policy; `CLAUDE.md:3` names this repository's own `docs/`, and `role-bundle/skills/implement/SKILL.md:72` already names the policy root as `docs/` unless `Policy root` names another. `apps/desktop/src/daemon/chain.ts:1211`, the prompt the daemon gives the orchestrator for questions, names no folder |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | no frame; `routing.md` *Why this way* is the orchestrator's account: the rule named the policy as `docs/`, the change is "one sentence of an agent's definition and one case that pins it", cut from `cfaf1490` | the diff: `orchestrator.md:239-245` rewrites that one sentence and `role-bundle.test.ts:393-396` adds the case; `9a9b454e^` is `cfaf1490`; the issue's *Done when* | none |
| the build | `orchestrator.md`'s rule now reads `config.json` first, then "the repository's policy documents in its policy root, the folder that file's `Policy root` names, or `docs/` where it names none"; the case pins the new words and the absence of the old | issue #463 *Done when*, both items; the re-runs above | none |
| the last round | no round record; `Review` is `straight to the PR` | `chain_check`'s rounds arm has no record to read; the gate printed `rounds 0` | none |
| the changelog | the orchestrator's definition reads the policy root `config.json`'s `Policy root` names, `docs/` where it names none, before it rules on a question | the diff and the issue | none |
| the orchestrator's part of the pull request body | `Closes #463` and two quotes of `routing.md` *Why this way* | `routing.md` at HEAD, by `agentic pr-body --check`; the issue | none |

`gaps.md` *Not verified* defers the whole suite, the typecheck and the broad gate to the orchestrator; the newest run of `trail/gate.md`, at `f39baaec`, is that answer (read, from the gate's own log of the run: `BROAD GATE PASSED … @ f39baaec against origin/release/v0.3.0 @ 8f2e6882`). Its second row, whether a model on a real login reads the folder, stays the owner's, by #51's measurement, and no re-run here can answer it. `agentory/parity.json` is not in the tree, so no comparison with an original is owed.

```iadd
target: a33cd23008c6a06fa91c1bf07c98d7fe840c526f against 8f2e6882fbe2eb97779e341afcd9fb4201893c24
Verdict: cleared
```
