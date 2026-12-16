# Review round 1: 1797416745-test-probe-for-72-s-real-path-run-a-case

```iadd
target: 1d1a7c17c7516eddba0fb40932147e20d8b39b00 against origin/release/v0.9.0
```

## Findings

### 1. The frame still describes the build as `case as asked` after the person answered `documents-leg refusal too`

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:26`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:37`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:48`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:53`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:20`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:27`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:39`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/questions.md:11`
evidence: executed git grep -n -e 'one test file' -e 'check` succeeds' -e 'rejected for the frame' -e '| open |' -e 'case as asked' 1d1a7c17c7516eddba0fb40932147e20d8b39b00 -- agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/gaps.md agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/changelog.md; executed GITHUB_ACTIONS=true node scripts/documents-check.mjs in a clone at the target (exit 1); read `scripts/documents-check.mjs:48`, `.github/workflows/check.yml:72`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/decisions.md:5`
```

Why it matters: `decisions.md` records Q1 as `state: answered` and `answer: documents-leg refusal too`. The target builds that answer: `scripts/documents-check.mjs:48` refuses any run that defines `GITHUB_ACTIONS`, and `.github/workflows/check.yml:72` runs that leg in the job `changes` on every pull request. A run in a scratch clone at the target exited 1 with the variable set, and exited 0 without it. The frame, written before the answer, still says the opposite in the sections a later step acts on:

- `frame/design.md:26`, *Scope* Out, lists "A change that makes `check` fail on the pull request into `release/v0.9.0`" as out of scope. The target holds such a change.
- `frame/design.md:37`, the acceptance row *The pull request into the release branch*, says `check` succeeds there. With `changes` failing, the job `check` reads `failure suite release skipped skipped`. Its `case` statement, run in `sh` with that word, exited 1 (`## Probes`). The person reading `check` in #72's run would take a failure there for a fault rather than for the result this row should promise.
- `frame/design.md:48` (*Rule changes*) and `frame/design.md:53` (*Removes*) say the work adds one test file and no mechanism. The fix pass of #72's run is named as their reader. Acting on these lines, it could remove `apps/desktop/test/github-runner-probe.test.ts` and leave the refusal in `scripts/documents-check.mjs`. Then `check` and every later broad gate run under the variable would still fail.
- `frame/plan.md:20` rejects the refusal. `frame/plan.md:27`, the *Phases* row 1 Delivers cell, names *Scope* item 1 and H1 alone. `frame/plan.md:39`, *Operational impact*, says the work adds one test file.
- `frame/questions.md:11` keeps Q1 at `open` with the default `case as asked`. A reader of that row would hold the build to the default the person turned down.

The grep printed each line above except `design.md:26` and `design.md:48`, which state the same fact in other words and were found by reading *Scope* and *Rule changes*. A search on the fact's words is a sample. The fix pass also owes any other sentence of the frame that says the work adds the case alone. The *Grounding* rows and G1 (`frame/design.md:10`, `frame/design.md:13`) describe the commit the framer read, and they stay. `changelog.md` and `gaps.md` already state the refusal and need no change. The phase record lists these same lines for the framer (`trail/phases/phase-1.md`, its first section), and no commit up to the target has corrected them.

```markdown
frame/design.md, Scope, In, a second item:
2. In `scripts/documents-check.mjs`, `documentsCheck` refuses a run whose environment defines `GITHUB_ACTIONS`, whatever its value. It prints one line that names the variable and the value it read, and the leg exits 1. The person chose this answer to Q1 (`decisions.md` question 1). The job `changes` of `check` runs the leg on every pull request, so `check` fails on the pull request into `release/v0.9.0`. The broad gate runs the leg too, and passes where the variable is not defined.

frame/design.md, Scope, Out: remove the first item, which says the change that fails `check` is out of scope.

frame/design.md, row "The pull request into the release branch":
| The pull request into the release branch | Given the work item's pull request into `release/v0.9.0`, when `check` runs on GitHub's runner, then the step `the documents' leg` of the job `changes` fails with the line that names `GITHUB_ACTIONS` and its value, and `check` fails. | the person's reading of `check` in #72's run (`gaps.md` *Not verified*) |

frame/design.md, Rule changes, why: the work adds a probe that is not to merge: one test file and a refusal in the documents' leg. It changes no rule of the policy root.

frame/design.md, Removes, why: the work adds one test file and the documents' leg's refusal under `GITHUB_ACTIONS`. The fix pass of #72's run takes out the refusal in `scripts/documents-check.mjs`, with its case in `apps/desktop/test/documents-check.test.ts`, and decides what becomes of the test file.

frame/plan.md, the row of the refusal in Alternatives considered, Verdict: chosen by the person's answer to Q1 (`decisions.md` question 1): it is the one way `check` fails on the pull request into `release/v0.9.0` (G1).

frame/plan.md, Phases row 1, Delivers: *Scope* items 1 and 2; H1

frame/plan.md, Operational impact: None for the product. The work adds one test file and makes the documents' leg refuse any run that defines `GITHUB_ACTIONS`, on GitHub's runner and on any machine. The fix pass of #72's run takes the refusal out.

frame/questions.md, Q1, Status cell: answered: documents-leg refusal too (`decisions.md` question 1)
```

```iadd
verdict: fixed 57f5ecdc220973d6d610be42494d71b3c38fd154
answer: The framer's reframe at 57f5ecdc2 (after the target; merge-base --is-ancestor exited 0 against HEAD and 1 against the target) makes each place of the finding's location match the person's answer: design.md Scope gains In item 2 and loses its first Out item, the row The pull request into the release branch says check fails, Rule changes and Removes name the refusal; plan.md makes the refusal's row chosen, the Delivers cell reads Scope items 1 and 2; H1, H2, and Operational impact names the refusal; questions.md Q1 reads answered 2026-12-16 by the person: **documents-leg refusal too**, in the skill's status form rather than the paste-ready fix's wording. This pass made no commit. Its read of routing.md, the frame files, gaps.md and changelog.md at HEAD 57f5ecdc2 found nothing else HEAD contradicts. The finding's evidence grep, run again at HEAD, prints design.md:10 and :13 (Grounding, dated to 22f3c281c, which stay), plan.md:44 and questions.md:12, all correct. The sample git grep -n -e 'case as asked' -e 'documents-leg refusal' -e 'one test file' -e 'check` succeeds' -e 'adds the case alone' HEAD -- . found no other place to correct; a statement in other words outside this work item's records is not reached. trail/phases/phase-1.md lines 5-11 still list these frame statements as disagreeing with HEAD, and say Q1 reads open; at HEAD the frame holds the answer and Q1 is answered, and the phase record stays as written.
```

## Confirmations

What matched: whether the change does what the issue asks. `apps/desktop/test/github-runner-probe.test.ts:11` reads the case's own `process.env.GITHUB_ACTIONS` and fails on any defined value. Its message names the variable and the value it read (H1). The launcher passes its own environment through to vitest (`apps/desktop/scripts/test-in-electron.mjs:84`, the `...env` spread in `suiteEnvironment`). The vitest config sets only `OWLERY_TEST_LAYER` (`apps/desktop/vitest.config.mts`, the `logic` project). The person's answer to Q1 adds the refusal at `scripts/documents-check.mjs:48`, which the job `changes` runs (`.github/workflows/check.yml:72`). The leg exited 1 with `GITHUB_ACTIONS=true` and with `GITHUB_ACTIONS=` set, and exited 0 without the variable. `check`'s `case` statement exits 1 when `changes` has failed (executed, `## Probes`; read for the code).

What matched: whether what worked before still works. Without the variable, `documentsCheck` (`scripts/documents-check.mjs:46-50`) adds no refusal and goes on as before. In a clone at the target, the leg printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 (executed). The `check()` helper of `apps/desktop/test/documents-check.test.ts:42-46` now removes the run's own `GITHUB_ACTIONS` before it adds the case's variables, so the existing cases assert what they asserted before on any runner (read). `scripts/gate.mjs:71` calls `runDocumentsCheck`, which reads `process.env`. So `node scripts/gate.mjs` refuses under the variable, which the phase record states (executed, gate exit 1 with `GITHUB_ACTIONS=true`). Other cases spawn the gate with the run's own environment: `apps/desktop/test/repository-gate.test.ts`, `apps/desktop/test/gate-course.test.ts` and `apps/desktop/test/gate-reruns.test.ts`. They would meet the refusal only where the suite runs under the variable. No job runs the suite on a pull request into a release branch (`.github/workflows/check.yml`, the `if:` of `unit` and `app`), and `gaps.md` `## Not done` names this (read). No other reader of the variable imports the leg. `git grep` for `GITHUB_ACTIONS`, `documentsCheck` and `runDocumentsCheck` lists `scripts/gate.mjs` as the leg's one importer (executed).

What matched: whether the tests protect the change. `apps/desktop/test/documents-check.test.ts:86-91` holds the refusal for `"true"` and `""`, with the exact line and exit 1. The probe file's one case is its own test. The diff splits no module, and it removes, moves or narrows no case's assertion: the helper's change drops only the run's variable from what the cases spawn. So it touches no seam that a case owes (read).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The launcher runs the phase record claims: the probe case red with `GITHUB_ACTIONS=true` and with `GITHUB_ACTIONS=`, the documents-leg case seen red against the break `runner === "never"`, and the green set of 124 cases. The scratch clone holds no installed dependency, so this round could not run vitest. | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/trail/phases/phase-1.md` | the broad gate, which Owlery runs |
| Whether the typecheck accepts the new `env` parameter, typed `NodeJS.ProcessEnv` in JSDoc, of `documentsCheck` | `scripts/documents-check.mjs:47` | the broad gate, which Owlery runs |
| Whether the owner's Mac runs the broad gate without `GITHUB_ACTIONS` defined, so that the gate's leg and the probe case pass there | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/gaps.md`, `## Not verified` row 2 | the broad gate, which Owlery runs |
| Whether `check` fails on GitHub's runner at the step `the documents' leg` with the line that names the variable and its value | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/gaps.md`, `## Not verified` row 1 | the person, who reads `check` on the pull request in #72's run |

Round 1 carried no fact from an earlier round. A note for whoever next edits the leg: the new `env` parameter of `documentsCheck` (`scripts/documents-check.mjs:47`) is never passed by any caller, and `runDocumentsCheck` uses its default. Nothing ships wrong because of it. Nothing is left open but finding 1. After the fix pass, Owlery's run of the broad gate comes due, then the inspector's stage.

## Probes

| Command | Result |
|---|---|
| `env -u GITHUB_ACTIONS node scripts/documents-check.mjs` in a clone at the target | printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 |
| `GITHUB_ACTIONS=true node scripts/documents-check.mjs` in the same clone | printed the refusal naming `"true"` and exited 1 |
| `GITHUB_ACTIONS= node scripts/documents-check.mjs` in the same clone | printed the refusal naming `""` and exited 1 |
| `GITHUB_ACTIONS=true node scripts/gate.mjs` in the same clone | printed the leg's refusal and exited 1 before the notice and the course |
| the `case` statement of the job `check`, run in `sh` with `failure suite release skipped skipped`, then with `success suite release skipped skipped` | the first fell to the catch-all and exited 1; the second matched the release branch's line and exited 0 |