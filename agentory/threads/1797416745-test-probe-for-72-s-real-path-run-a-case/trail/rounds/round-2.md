# Review round 2: 1797416745-test-probe-for-72-s-real-path-run-a-case

```iadd
target: 1f3ecc6f3b0a0611057b4bb75b7f9abcc3e4e589, fixes 1d1a7c17c7516eddba0fb40932147e20d8b39b00..1f3ecc6f3b0a0611057b4bb75b7f9abcc3e4e589
```

## Findings

### 1. The frame still promises the documents' leg's refusal under `GITHUB_ACTIONS`, which the target no longer holds

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:24`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:28`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:40`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:41`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:48`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:53`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/design.md:58`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:21`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:23`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:25`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:32`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:44`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/questions.md:8`
evidence: executed git grep -n -e 'refus' HEAD -- agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/changelog.md agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/gaps.md at the target; executed GITHUB_ACTIONS=true node scripts/documents-check.mjs and GITHUB_ACTIONS= node scripts/documents-check.mjs in a clone at the target (both exit 0); executed git diff --stat origin/release/v0.9.0...HEAD -- . ':(exclude)agentory/threads/'; read `scripts/documents-check.mjs:41`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/trail/comments/batch-1.md:24`
```

Why it matters: commit `74199ea87` removes the refusal from `scripts/documents-check.mjs`. At the target, `documentsCheck(root)` (`scripts/documents-check.mjs:41`) no longer reads `GITHUB_ACTIONS`. In a clone at the target, the leg printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 with `GITHUB_ACTIONS=true` and with `GITHUB_ACTIONS=` (`## Probes`). The branch's net diff against `origin/release/v0.9.0`, outside the work item's directory, now holds `apps/desktop/test/github-runner-probe.test.ts` alone. Several frame sentences still describe the refusal as part of the work. They are in sections that a later step reads against the tree:

- `frame/design.md:24`, *Scope* In item 2: under the variable, the leg "fails with exit 1", in `changes` and in `node scripts/gate.mjs` alike. The rows *The documents' leg under the variable* (`:40`, "it exits 1 and its line states H2") and *The pull request into the release branch* (`:41`, "`check` fails") hold that item. H2 (`:48`) is the handover the refusal's line states. At the target the leg exits 0 under the variable, so none of these holds.
- `frame/design.md:28`, *Scope* Out item 1: the gate's other test files "meet the refusal of *Scope* item 2" under the variable. At the target they meet none. `gaps.md` *Not done* already states this.
- `frame/design.md:53` and `:58`, the `why:` of *Rule changes* and *Removes*: the work "adds" a refusal in the documents' leg. That `why:` is what the settle reads. At the target the work adds no refusal.
- `frame/plan.md:21`, `:23` and `:25`: the refusal's `chosen` rows. `frame/plan.md:32` is *Phases* row 1: it Delivers *Scope* item 2 and H2, and its *Verified by* cell expects exit 1 under the variable. `frame/plan.md:44` is *Operational impact*: the work "makes the documents' leg refuse any run that defines `GITHUB_ACTIONS` ..., the broad gate's run of the leg among them".
- `frame/questions.md:8`: the leg's refusal "also reaches the broad gate's run of the leg: it does".

The next reader of these sentences is the inspector, which must clear a new inspection before the pull request is ready (`gaps.md` `## Not verified` row 2). The inspector holds *Scope*, the acceptance rows and the handovers against the tree. Here the frame describes a tree that no longer exists. Acting on these sentences, the inspector would refuse clearance over a broken promise, or ask for the refusal back. *Operational impact* and the `why:` of *Removes* would tell the settle and the person that the work changes the broad gate's leg. It does not. The frame does say that the fix pass of #72's run "takes the refusal out" (`frame/design.md:28`, `:58`, `frame/plan.md:44`). However, the In item, the acceptance rows and H2 state what the work does, in the present tense, and the target contradicts them.

The fix pass made this claim: "Departures in lines this pass does not write, each stating a refusal HEAD no longer holds: frame/design.md Scope In item 2, ... Operational impact" (`trail/comments/batch-1.md:24`). It left those lines and named no reader to answer them. This finding hands them to the frame's owner. The grep printed every line above except `frame/plan.md:32`, which states the fact as "exit 1" and "H2" and was found by reading *Phases*. The grep is a sample. Other sentences of the frame may state the refusal in other words, and the fix owes those too. The *Grounding* rows G1 to G5 (`frame/design.md:13-17`) describe the commit the framer read and stay. In Q1's option text (`frame/questions.md:12`), the person was offered the refusal as a question, and that text stays.

```markdown
frame/design.md, Scope, In item 2:
2. A refusal in the documents' leg, `scripts/documents-check.mjs`, for the probe's run alone: from the phase commit `f481cc9f8` until the fix pass of #72's run, a run of the leg whose environment defined `GITHUB_ACTIONS`, whatever its value, failed with exit 1, and its line stated H2. The person chose it in answer to `frame/questions.md` Q1. By G1 a test file cannot fail `check` on the pull request into `release/v0.9.0`, and by G5 this refusal did. The fix pass that the failed `check` is handed to takes the refusal and its case out. So at the end of the work, `scripts/documents-check.mjs` and `apps/desktop/test/documents-check.test.ts` hold their text at the base, and the leg reads the documents alone under any environment. The rows *The documents' leg, no variable*, *The documents' leg under the variable* and *The pull request into the release branch* of *User scenarios & acceptance* hold it.

frame/design.md, Scope, Out item 1: drop the sentence "Under `GITHUB_ACTIONS` they meet the refusal of *Scope* item 2.", or write it in the past tense, bounded to the probe's commits.

frame/design.md, row "The documents' leg under the variable":
| The documents' leg under the variable | Given a run whose environment defines `GITHUB_ACTIONS`, as `true` or as the empty string: at the probe's commits, the leg exits 1 and its line states H2; once the fix pass has taken the refusal out, the leg exits 0 and reads the documents as before. | at `f481cc9f8`, a case of the leg for each value; at the fix pass's head, `GITHUB_ACTIONS=true node scripts/documents-check.mjs` at the repository's top |

frame/design.md, row "The pull request into the release branch":
| The pull request into the release branch | Given the work item's pull request into `release/v0.9.0`, when `check` runs on GitHub's runner at the probe's head, then the step `the documents' leg` of the job `changes` fails with the line of H2, and `check` fails (G5); at the head after the fix pass, `check` succeeds. | the person's reading of `check` in #72's run, at each head (`gaps.md` *Not verified*) |

frame/design.md, H2, Handover: Where the documents' leg refused a run under the variable at the probe's commits, it printed one line that named the variable `GITHUB_ACTIONS` and the value it read, and exited 1.

frame/design.md, Rule changes and Removes, `why:`: name the refusal as one that the probe added and the fix pass removed, and say that the work, at its end, adds the one test file.

frame/plan.md, the three refusal rows of Alternatives considered, Phases row 1 (Delivers and Verified by) and Operational impact: bound each statement of the refusal to the probe's commits, and add that the fix pass took it out. Operational impact: None: the work adds one test file. The documents' leg refused runs under `GITHUB_ACTIONS` only between the probe's commit and the fix pass.

frame/questions.md:8: Whether the documents' leg's refusal also reached the broad gate's run of the leg, while it stood: it did, by `frame/plan.md` *Alternatives considered*.
```

```iadd
verdict: fixed 98afe049cf096a02e880c0fa475b05da14f0a41e
answer: The framer's reframe at 98afe049c rewrote each frame line the finding names, plus plan.md lines 10 and 22, so the refusal is stated only for f481cc9f8 until 74199ea87 and the end of the work holds none; this pass read the whole frame, routing.md, gaps.md and changelog.md against HEAD 98afe049c and made no further change, and at HEAD `node scripts/documents-check.mjs` exited 0 with no variable, with GITHUB_ACTIONS=true and with GITHUB_ACTIONS= (executed), and test/documents-check.test.ts passed 7 of 7 with and without GITHUB_ACTIONS=true (executed); the sample search `git grep -n -e 'refus' -e 'exit 1' -e 'exits 1' -e 'H2' -e 'fails with' HEAD -- <thread>/frame <thread>/changelog.md <thread>/gaps.md <thread>/routing.md` printed no present-tense statement of the refusal beyond Q1's option text, which the round said stays, and this sample does not reach sentences in other words, which only the whole read covers; the round's nit, decisions.md step 2 still reading `state: left`, is a file this pass does not write.
location: `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:10`, `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/frame/plan.md:22`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the reframe at `57f5ecdc2` states the person's answer to Q1 everywhere finding 1 named. `frame/questions.md:12` reads answered, and the frame keeps no default `case as asked`. The finding's evidence grep, run again at the target, printed `frame/design.md:10` and `:13` (*Grounding*, dated to `22f3c281c`), `frame/plan.md:44`, `frame/questions.md:12` and `gaps.md:8`. None of them states the build as `case as asked` (executed). This finding is not a mechanism replacement or a race, so no class list is owed beyond the sample the close names. The frame has since drifted the other way, after the comments' fix pass. That is finding 1 of this round, a new defect in sentences the reframe wrote correctly for its own target.

What holds, for the person's comment 1 of `trail/comments/batch-1.md` ("The check changes failed", closed `fixed 74199ea87`): the failure was the one the probe planned. The frame gives its removal to the fix pass (`frame/design.md:58`, `frame/plan.md:21`), and so does Q1's option the person took. `git diff --quiet f481cc9f8^ HEAD -- scripts apps/desktop/test/documents-check.test.ts` exited 0. `git diff --stat origin/release/v0.9.0...HEAD` outside the work item's directory lists only `apps/desktop/test/github-runner-probe.test.ts` (executed). So the fix does not weaken the documents' rule or its input. It puts the leg and its cases back exactly as they stood before the probe, and the case it removes is the one that held the refusal. The close's `location:` names `changelog.md` and `gaps.md`, which `1f3ecc6f3` changed. Its `fixed` commit `74199ea87` changed the code. The comment's `location:` is `.`, which covers both.

What matched: whether the change does what the issue asks. The issue's run lets `check` fail on the pull request, hands the failure back, and reads the way back to a cleared inspection. At the target the cause of that failure is gone: the leg exits 0 under `GITHUB_ACTIONS=true` and `GITHUB_ACTIONS=` (executed, `## Probes`). The case the issue asks for stays at `apps/desktop/test/github-runner-probe.test.ts:10-12`. No job of `check` runs a test file on a pull request into a release branch (`.github/workflows/check.yml:114`, `:188`, `:243`, each conditioned on `github.base_ref == 'main'`; read). The leg is still the step that `changes` runs (`.github/workflows/check.yml:72`; read). This round carried round 1's probe of the `check` job's `case` statement (`success suite release skipped skipped` exits 0) and did not run it again, because `git diff --quiet` on `.github` showed the workflow unchanged since then.

What matched: whether what worked before still works. Without the variable, the leg prints the same pass line and exits 0 (executed). `scripts/documents-check.mjs` and `apps/desktop/test/documents-check.test.ts` equal their text at `f481cc9f8^`. The branch's diff against the base does not touch them (executed). `git grep` at the target finds no caller passing a second argument to `documentsCheck`. The only call is at `scripts/documents-check.mjs:78`, so the parameter's removal breaks no caller (executed).

What matched: whether the tests protect the change. The fix diff splits no module. It removes one case, the refusal's, together with the behaviour that case held. It returns `check()` of `apps/desktop/test/documents-check.test.ts` to its form at the base, where it passes the run's own environment. With no refusal left, a runner's `GITHUB_ACTIONS` changes nothing those cases assert. No seam of the fix diff is left without a case (read).

## Nits

| What differs | Location |
|---|---|
| Step 2 still reads `state: left` and asks the person to confirm that `changes` failed. `gaps.md` row 1 has closed that same item on run 49780201536. | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/decisions.md:19` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What run 49780201536 printed at `e1da281ac`: the refusal line naming `"true"` and exit code 1. The closed row cites it "as the prompt of the fix pass of batch 1 gave it", and no commit holds the log. | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/gaps.md:7` | the person, who reads `check` on the pull request |
| Whether `check` succeeds on GitHub's runner at the head that holds `74199ea87` | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/gaps.md:8` | the person, who reads `check` on the head Owlery pushes |
| The fix pass's runs: `Tests 112 passed (112)` over the listed files, the leg's cases under `GITHUB_ACTIONS=true` (7 passed), and `pnpm run typecheck` exit 0. The scratch clone holds no installed dependency, so this round could not run vitest or the typecheck. | `agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case/trail/comments/batch-1.md:24` | the broad gate, which Owlery runs |

Finding 1 is the only open item. The broad gate's input has changed since the run at `9ffb6bb34`, because `scripts/documents-check.mjs` and its test changed. Once finding 1 is answered, Owlery's run of the broad gate comes due, then the inspector's stage.

## Probes

| Command | Result |
|---|---|
| `env -u GITHUB_ACTIONS node scripts/documents-check.mjs` in a clone at the target | printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 |
| `GITHUB_ACTIONS=true node scripts/documents-check.mjs` in the same clone | printed the same pass line and exited 0 |
| `GITHUB_ACTIONS= node scripts/documents-check.mjs` in the same clone | printed the same pass line and exited 0 |