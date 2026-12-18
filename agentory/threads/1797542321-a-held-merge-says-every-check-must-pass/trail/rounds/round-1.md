# Review round 1: 1797542321-a-held-merge-says-every-check-must-pass

```iadd
target: c66066e5c against origin/release/v0.10.2
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `c66066e5c`.

The diff changes three string literals of the daemon, one docstring and the seven case lines that pin the strings. It changes no condition, no order of the holds and no data. The round read the issue, the diff and the code each sentence describes before it opened the frame, and found no defect.

## Findings

## Confirmations

What matched: the change does what the issue asks. Each of the three held sentences now names the conditions rather than passed checks: `apps/desktop/src/daemon/release-close.ts:208`, `apps/desktop/src/daemon/chain/pull-request.ts:144` and `apps/desktop/src/daemon/head-runs.ts:67`. The docstring of `closeMergeOwed` (`apps/desktop/src/daemon/release-close.ts:192`) says that a neutral or a skipped check lets the merge go. Each sentence was read against what the merges decide. `apps/desktop/src/daemon/pull-request-checks.ts#checksOf` gives `pending` only where no check failed, and counts a neutral or a skipped check with the passed ones. `inspectedIn` asks for the check `inspection` concluded `SUCCESS`, and `head-runs.ts:14` lets a run concluded `success`, `neutral` or `skipped` go. So "Owlery's inspection has passed and no other check has failed or is still running" is the condition both merges apply. The words list no state, so they stay true for a `neutral` check, as the issue's first *Done when* item asks. Read.

What matched: the word "failed" in H1 and H2 means what the window shows. `pull-request-checks.ts#checkOf` reads every conclusion other than `SUCCESS`, `NEUTRAL` and `SKIPPED` as failed, a cancelled or timed-out run among them. The window labels such a check "Failed" (`apps/desktop/src/renderer/view/facts.ts:222`). For a workflow run that ends cancelled after H3 stood, the next read replaces H3 with the sentence that names the conclusion (`head-runs.ts:68`). The person is therefore told about a cancelled run at the next read, and H3 makes no lasting promise about it. Read.

What matched: no other place states the old words. The search on both old phrases over the tree outside the work item's records printed no line. A wider search for "every check has passed", "ended and passed" and "merges once" printed `apps/desktop/src/renderer/view/route.ts:48` and the `docs/architecture.md` paragraph on the release's merge. Both already say "passed, concluded neutral or was skipped". It also printed the comments of `head-runs.ts`, `chain/pull-request.ts:47` and `:108`, and the last clause of the `closeMergeOwed` docstring, which say a run "ended and passed". `head-runs.ts:13` and `:45` define that phrase as completed and concluded `success`, `neutral` or `skipped`, so those comments hold as they stand. The search works on words and is a sample by contract rules 12 and 19. The list of the units that compose a hold for a running check or run, which are the three modules above, is what makes it whole. Executed (`## Probes`).

What matched: what worked before still works. The diff touches only the right-hand side of three `return held(...)` and `why:` expressions and one comment. No condition, no order of the holds and no field changed, and no code parses the held text: a search of `apps/desktop/src` for a reader of "still runs" or of a sentence's opening printed no such reader. Executed (`## Probes`), and read in `git diff origin/release/v0.10.2...c66066e5c -- apps/`.

What matched: the tests protect the change. Each new sentence is pinned whole by a `toEqual` or `toBe`. H1 is pinned at `apps/desktop/test/release-close.test.ts:163` and `apps/desktop/test/daemon-release-close.test.ts:283`, H2 at `apps/desktop/test/pull-request-owed.test.ts:97` and `:138`, and H3 at `apps/desktop/test/head-runs.test.ts:36` and `apps/desktop/test/watch-merge.test.ts:226`. Any edit of a sentence fails its case. The phase record's `seen red` run with `agentic red`, which restored the three source files and ran three of those files, agrees. Read.

What matched: the diff touches no seam. It changes no call, import, wiring or decision between modules, only the text the holds return, so the round owed no break (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*). Read.

What matched: the change does not reach the two files that failed in the crafter's run of 202 files. `apps/desktop/test/chain-pull-request.test.ts` and `apps/desktop/test/daemon-work-items-archive-panes.test.ts` hold neither the old nor the new words of H1, H2 or H3. The one case that waits on `pullRequest.held` in `chain-pull-request.test.ts` (`:570` to `:584`) compares it with `mergeRefusedSays`, a sentence the diff does not change, and with `undefined`. The diff changes no condition that decides whether a hold stands or when, so the change cannot change the timing either file waits on. Their failure under another session's load is outside this change. The release's milestone lists #1351, a case of `chain-pull-request.test.ts` that fails under load, and closed issue #1407 reports a merge case that failed in one broad run of two, though no change reached it. Executed (`## Probes`) and read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line and exited 0, so no case is a candidate to judge. Executed.

What matched: the records name no machine, user, scratch or worktree path, and no other product. A search of the work item's directory for a home path, a temporary path or the user's name printed nothing. Executed.

Stage 2 found no difference between the build and the frame. H1 to H3 of `frame/design.md` *Data & interfaces* match the three sentences word for word, with `${named}` and `${run.name}`, `${run.status}` standing where `<N>`, `<name>` and `<status>` stand. The `closeMergeOwed` comment states what *Scope* item 5 asks, with `INSPECTION_CHECK` where the item writes `inspection`. Both `chosen` rows of *Alternatives considered* are kept: the conditions are named, and each sentence is rewritten in its own module. *Overlap with the release* still holds at the target. No branch of another issue that milestone 39 lists touches the changed files (`## Probes`). The `gaps.md` row of `## Not verified` names the person for the run on the real path, as the phase's *Verified by* cell and `frame/questions.md` Q1 do. The phase record claims no run of the broad gate.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the daemon of this build shows H1 to H3 to a person while a merge the person gave Owlery waits on a check or a workflow that runs on GitHub. That run ends in a real merge, so it is outside the round. | `frame/questions.md` Q1; `gaps.md` *Not verified* | the person, at the next held merge after this build is installed |
| The broad gate: the full suite, the repository-wide lint and the typecheck at the audited commit, `unverified` in this round. The crafter's account of its run of the 202 files is a claim this round did not run again (contract rule 2). | `trail/phases/phase-1.md` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -i -e "every check has passed" -e "ended and passed" -e "every check passed" -e "merges once" -- . ':!agentory'` | Printed the new H1 to H3 lines and their pins, `route.ts:48` and its pins in `view-route.test.ts`, the "ended and passed" comments of `head-runs.ts` and `chain/pull-request.ts`, test comments of `chain-pull-request.test.ts` that describe a passing head, and the unrelated holds of `base-tip.ts` and `merge-reviews.ts`. No line holds the old held words. |
| `git grep -n -i -e "every check has passed" -e "check has passed" -e "skipped check" -e "check GitHub skipped" -- docs README.md` | Printed `docs/architecture.md:507` and `docs/roadmap.md:81`. The first already says "passed, concluded neutral or was skipped", and the second is a release row. |
| `git grep -n -e 'startsWith("A check' -e "still runs\b" -e 'includes("every' -- apps/desktop/src` | Printed the two H1 and H2 lines, the `closeMergeOwed` comment, and unrelated sentences of other modules. No code reads a held sentence. |
| `grep -n -e "still runs" -e "has passed" -e "skipped" -e "A check" -e "The workflow" -e "merges once" chain-pull-request.test.ts daemon-work-items-archive-panes.test.ts`, then `grep -rln -e "still runs, and Owlery" -e "ended and passed\." -e "every check has passed\." .`, both in `apps/desktop/test` | The first printed two unrelated lines of `chain-pull-request.test.ts` (`:360`, `:710`) and nothing of `daemon-work-items-archive-panes.test.ts`. The second listed `daemon-release-close.test.ts`, `pull-request-owed.test.ts` and `release-close.test.ts`, each for the new words. |
| `git diff --name-only origin/release/v0.10.2...<branch>` over the three source files and the five test files, for each remote branch the proofer brief's pattern lists | Only branches of issues outside milestone 39 (#1107, #1359, #1405, #1375, #1383, #1395, #1043) touch them. No branch of another issue the milestone lists (#1463, #1435, #1466, #1441, #1189, #1034, #1146, #1448, #1453, #1444, #1335, #1351, #1082) does. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | Exit 0: no file grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | Exit 0, no line printed. |
| `grep -rn -i -e "/Users/" -e "/private/" -e "/tmp/" -e "<the user's name>" -e "scratchpad" agentory/threads/1797542321-a-held-merge-says-every-check-must-pass` | Exit 1, no line printed. |
