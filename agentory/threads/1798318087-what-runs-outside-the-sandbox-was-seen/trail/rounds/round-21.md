# Review round 21: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 52407ae3b against origin/release/next
```

The round reads phases 12 and 6, `0184b4562..547e86ae3`, and the merge `52407ae3b` with the four records it resolves by hand. Phase 13 is not built at the target and is not judged. Carried from the earlier rounds: where the daemon keeps a work item's branch, and that a rename is refused while its chain runs.

## Findings

### 1. The crafter who mends a failed check is told that the failure is the committed tree's, while the person is told that a file git ignores can be the cause

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-failure-stages.ts:153`, `apps/desktop/role-bundle/agents/crafter.md:374`, `docs/architecture.md:586`, `docs/architecture.ko.md:586`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_pass_on_ignored.test.ts`
```

Why it matters: the change writes at `docs/architecture.md:586` "So whoever asks why a check passed or failed knows that such a file can be why". The crafter's pass on a failed check is the first party that asks why, and `failurePrompt` still tells it "so the failure is the tree's at that commit". The probe is a chain whose check fails only by a script that git ignores. The chain's sentence says where the check ran. The one prompt the crafter got holds the old sentence and does not name an ignored file anywhere. A crafter that believes the prompt looks for the cause in the committed code and may change right code to get past a wrong installed file, and that change then reaches the pull request. The prompt's one example of a `rejected` close is a case that fails at the base too, which is not this case. S28 of `frame/design.md` gives the prompt such a sentence only for the checkout of #2212, so the frame leaves this release's prompt out.

In `apps/desktop/src/daemon/gate-failure-stages.ts`, and the same words in the expected lines of `apps/desktop/test/gate-failure-pass.test.ts`:

```text
line 153, in place of "…or in a run alone, so the failure is the tree's at that commit. What the run printed…":
The check's command exited by itself with that code, with the machine not over its load or in a run alone, so neither the load nor a stop is why. The check ran in the work item's worktree, on that commit and with the files there that git ignores, such as an installed package or a build's output. No commit holds such a file and no diff shows it, so where nothing in the tree explains the failure, read whether one of them does. What the run printed…

line 163, in place of "such as a case that fails at the base too:":
such as a case that fails at the base too, or a file git ignores that is the cause and that no commit can mend, which the line then names:
```

In `apps/desktop/role-bundle/agents/crafter.md`, in the paragraph on the check Owlery's daemon hands over:

```text
in place of "failure, such as a case that fails at the base too. Owlery commits the":
failure, such as a case that fails at the base too, or a file git ignores
that the check loaded in the worktree and that no commit can mend: name that
file. Owlery commits the
```

The two documents need no change once the prompt agrees with them.

```aicd
verdict: fixed 91cc2b6f7
answer: The prompt of a failed check says that it ran in the work item's worktree, that a file git ignores can be the cause, and what the crafter does then, and `crafter.md` says the same. From 1d954850c on it names the files that changed too.
```

### 2. The pull request's body would tell people that the record names a setup command as the way to a checkout, which this release neither says nor does

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:104`
evidence: read `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:104`
```

Why it matters: `agentic pr-body` copies *Operational impact* into the body. The entry on a repository with no setup says that the record and the view "now say … that a setup command makes the gate run in a checkout of its own". `apps/desktop/src/daemon/gate-where.ts` holds no such words, and H5 of `frame/design.md` gives them to #2212. In this release a repository with a setup has its check run in the worktree too. A reader of the body would write a `.worktreesetup` and expect a clean checkout. Line 102 gives this entry to phases 12, 6 and 13, so it ships with them.

```markdown
- **Every repository, with a setup or without one.** Its check runs in the work item's worktree as before, and nothing stops. The gate's record now says that the check loaded what stands there where git ignores it, and the sentence of a failed check says that it ran there. Phase 13 adds which of those files changed while a session wrote. From #2212 on, a repository in whose new worktrees a setup runs has its checks run in a checkout of their own.
```

```aicd
verdict: deferred #2006
answer: No fix pass took it, since a chain of findings had reached its third. The sentence is phase 13's own too, since that phase names the changed files, and I wrote it anew in 42e25e2b9, which round 22 reads. Nothing is left for an issue. *Operational impact* says what every repository's check does in this release, and gives the checkout of its own to #2212.
```

### 3. The inspector's rule on the new line can be lost with no case failing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:412`, `apps/desktop/test/role-bundle-review.test.ts:237`
evidence: executed `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/role-bundle-texts.test.ts test/role-bundle.test.ts test/chain-prompts.test.ts`
```

Why it matters: with the sentence "Above every passing run's block stands one line more …" taken out of the definition, all 124 cases of these four files pass. This is a probe of the files that read the definition, and no proof for the whole suite. The case at `role-bundle-review.test.ts:237` holds every other sentence of that paragraph. Without the new sentence an inspector meets a line it has no rule for above every run block, and by the rule on notes it owes that line a row or a `withheld` reason. The opening the definition quotes is also tied to `RAN_IN_WORKTREE` by nothing, and phase 13 rewrites that line next.

In `apps/desktop/test/role-bundle-review.test.ts`, in the list of that case, after the sentence on the paragraph of the processes a run left, with the import of `RAN_IN_WORKTREE` from `../src/daemon/gate-where`:

```ts
      "Above every passing run's block stands one line more, which Owlery writes in the same words each time and which opens `This check ran in the work item's worktree`: it says where the check ran, so it is no note, needs no row and is no reason.",
    ]) expect(definition, named).toContain(named);
    // The opening the definition quotes is the one the record's line has.
    expect(RAN_IN_WORKTREE.startsWith("This check ran in the work item's worktree")).toBe(true);
```

```aicd
verdict: deferred #2006
answer: No fix pass took it, since a chain of findings had reached its third. H5 gives the sentence to phase 13, whose 1d954850c round 22 reads. Nothing is left for an issue. Phase 13 rewrote the sentence of `inspector.md`, since the line is not in the same words each time any more, and the case of `role-bundle-review.test.ts` holds it.
```

### 4. The screenshots show a failed gate in words the daemon no longer writes

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-scene.ts:228`
evidence: read `apps/desktop/test/screenshots-scene.ts:227`
```

Why it matters: the constant's comment says "as the daemon writes it", and the shots of the inbox, the list and the work item's view show "The broad gate failed: the command exited with code 1". Since phase 6 the daemon puts where the check ran in front. The new sentence is more than twice as long, and the inbox's line cuts a long sentence at its end, so the shots are where a person would see what is left of it. They now hide that.

```ts
export const GATE_FAILURE = `${FAILED_IN_WORKTREE}the command exited with code 1`;
```

It takes `import { FAILED_IN_WORKTREE } from "../src/daemon/gate-where";` beside the scene's other imports from `src/daemon`.

```aicd
verdict: deferred #2006
answer: No fix pass is owed, since a chain of findings had reached its third. I had handed it to phase 13's build before I read that, and the build's own pictures then showed a regression of phase 6 against release 0.22.0: the inbox cut off the exit code. So 77c793cfa stands and is not reverted, and round 22 reads it. Nothing is left for an issue. The scene of the screenshot run writes the sentence the daemon writes. The inbox did cut the exit code, so the sentence says how the command ended before where it ran.
```

## Confirmations

What matched: whether the two phases do what the issue asks of them. Part of it, as the plan says: the person and the inspection are told that a check loads files git ignores. The second *Done when* item also asks which files a session changed, and that is phase 13's.

What matched: whether the paragraph is true in each state it stands in. `inspection-records.ts#gateText` writes it for a passed run alone, and it speaks of "any file it loaded", so it holds for a check that loaded none, for a repository that ignores nothing, and in a pane as in the daemon. By itself it tells one run from no other. Its use at this target is to whoever opens `trail/gate.md`, and as the line phase 13 fills.

What matched: whether each reader of `trail/gate.md` still reads it. The readers of the installed plugin 0.69.9 and of `pr-check` give the same block, with no refusal and no notice, for a record with the line, without it, and with an older run above it. Both `chain_check.py` scripts print the same output with the line and without it. `scripts/gate-course.mjs` takes its own lines alone, and `github.ts` copies the fenced block alone into the pull request's body. `holdsNotes` passes the line over, so the inspection's prompt names the rule on notes as before.

What matched: whether the sentence of a failure is right for the person. It opens with where the check ran at an exit code, at the time limit and at a signal that is not Owlery's, and says nothing of it for a command that did not start or that was stopped. The readers of a stage's failure that match whole words match `DAEMON_ENDED`, which gets no such opening.

What matched: whom `OWLERY_GATE_BRANCH` reaches. The daemon's gate and a pane's chain command add it to the check's command alone, so no role session and no pane holds it. `scripts/gate-course.mjs` takes it out of the environment of the typecheck and of both runs of test files, so the suite under this repository's gate never sees it.

What matched: what `node scripts/gate.mjs` does by hand. Unset and empty read `HEAD`'s branch, and on a detached `HEAD` the gate runs every file and says that the records were not checked, as before. A stale value makes it judge the branch the value names.

What matched: whether the check of the records can pass a branch it refused before. Not in the daemon and not in a pane, where the variable names `HEAD`'s branch: its output with the variable is the output without it, byte for byte. On a detached `HEAD` with the variable it is again the same output, a refusal included. By hand with a stale value, a branch whose commits carry the routing trailer or change a work item's records is still judged and refused. A branch of code commits with no trailer is then said to be "declared neither way", and nothing of it is examined. The check on GitHub reads the pull request's own branch, so no pull request passes by a stale value.

What matched: whether the documents and the release note are true. `docs/architecture.md`, `docs/aicd.md` and `docs/testing.md` say in both editions the same, and what the code does. Each new sentence of `changelog.md`, titles included, was read against the code and holds.

What matched: the merge's resolution. Each line of the four records was compared with both parents. No row and no paragraph of either side is lost that should stand, and the rows of `gaps.md` that both sides numbered alike have numbers of their own.

What matched: whether the tests protect the change. The breaks that the two phase records name cover the paragraph, the three places the failure's words pass through, which ends get them, the variable's removal from each command and its hand-over to the check of the records. Finding 3 is the one place found with none.

What matched: what the phase records chose where the frame was silent: that the line is no note, which failures say where they ran, and that an empty variable reads as an unset one. Each fits H3, H5 and S18 as they stand now.

What matched: the three lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each a pair of like titles:

- `apps/desktop/test/inspection-records.test.ts` at 126 and 335: one holds the writer of the gate's record and the other the writer of the inspection's. Both stand.
- `apps/desktop/test/chain-command-gate-leftovers.test.ts:119` and `apps/desktop/test/chain-gate-leftovers.test.ts:140`: a pane's chain command and the daemon's chain, two callers that can each lose the paragraph alone. Both stand.
- `apps/desktop/test/chain-command-stages.test.ts:510` and `apps/desktop/test/chain-gate.test.ts:564`: the same two callers, for the notes of a passed run. Both stand.

Cases that drive another program:

- `apps/desktop/test/chain-gate-where.test.ts` "commits a passed run with one line": the reads of the record stand on the chain's rest, shown reached by the wait for `rested`, and the read of the failure's sentence on the wait for `stopped`
- `apps/desktop/test/daemon-gate.test.ts` "runs the command in the work item's worktree": the read of what the command printed stands on the chain's rest, shown reached by the wait for `rested`
- none in the other changed test files: `gate-course.test.ts`, `gate-reruns.test.ts`, `repository-gate.test.ts` and `chain-command-gate-folders.test.ts` run a command to its end and read what it left, and the rest change an expected text alone

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the stages of a pane's chain command; the change is the variable and the words of where a check ran, at the two calls that run a check.

One subject: `apps/desktop/test/chain-command-stages.test.ts` the same stages, by one import and expected texts.

One subject: `apps/desktop/test/chain-gate.test.ts` the daemon's gate stage, by one import and expected texts.

One subject: `apps/desktop/test/chain-judgments.test.ts` the judgments a chain asks for, by one import and one expected text.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| How much of the longer sentence the inbox's line still shows | `apps/desktop/src/renderer/view/line.ts:373` | the shots, once finding 4 is fixed |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_pass_on_ignored.test.ts`, a daemon's chain whose check fails only by `vendor/check.sh`, which git ignores | The gate fails with "in the work item's worktree, with the files there that git ignores, the command exited with code 3". One prompt goes to the crafter, with "so the failure is the tree's at that commit" and no mention of an ignored file. |
| the four files of finding 3, with the sentence taken out of `apps/desktop/role-bundle/agents/inspector.md` | 124 passed |
| `chain_check.py --baseline ce19a4626 --inspecting` of `pr-check`, on the branch, with `GITHUB_HEAD_REF` its name, and on a detached `HEAD` with that name | exit 1 each time, the same output byte for byte |
| the same with `GITHUB_HEAD_REF=some/other`, and once more with every commit's trailer gone | exit 1 each time, the same output as under the branch's own name |
| the same over one code commit with no trailer, `--baseline 52407ae3b` | exit 0 under both names; under `some/other` it says "declared neither way, so the review-chain check examined nothing" |
| `lib/fields.py` of the installed plugin and of `pr-check` over a gate's record without the line, with it, and with an older run above it | the same run blocks, no refusal, no notice |
| `chain_check.py` of the installed plugin and of `pr-check` over the branch, its `trail/gate.md` with the line and without it | exit 0 each time, the same output |
| `OWLERY_GATE_BRANCH=some/branch node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/chain-gate-where.test.ts` | 33 failed, 40 passed: the three files of the gate take the variable from the environment they are started in |
| the first three of those files with the variable unset | 72 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the four files named under *One subject* |
