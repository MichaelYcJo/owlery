# Review round 3: 1797364915-lapsed-inspection-fix-and-new-one-as-one

```iadd
target: 3746a5370, fixes a3da79a4a..3746a5370
```

This is a verifying round over fix pass 2 and the merge of the release branch that came before it. The range holds the merge `ad987d947`, so the round reviewed the branch's own commits since round 2 (`8287159b3`, `dbde9f87a`, `63f0ca156` and the three commits of records) and the merge's resolution, and held them against the merged tree. #74's code that the merge brought in is another work item's, and the round reviewed none of it. The round read round 2's record first, then issue #72 and `routing.md`, then the range and the code it calls. After stage 1 it read the correction rows of `frame/plan.md` *Judgments of the run*, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/base-merge-2.md` and round 1's record, each whole at the target. Carried from rounds 1 and 2 as coordinates and not established again: where each earlier finding stood, and the phase records of phases 1 to 3, which the range does not change. Round 1's finding 1 named an end told "before any check ran on the new head". Its close tells the first end and keeps the rest from being told again, and round 2 confirmed that. This round carries that verdict and does not judge it again. Every other verdict below was reached at the target.

The two findings stand in one unit, `over` in `lineText`, which fix pass 2 added. Finding 1 is what `over` does wrong: it reads the old head's passed checks as the end, before the push. Finding 2 is what no case holds: two of the ends `over` reads. The same fix pass closes both.

## Findings

### 1. On a way back from a comment, the line stops naming what came back once the inspector clears, and names it again after the push

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/line.ts:300`, `apps/desktop/src/renderer/view/line.ts:277-281`, `apps/desktop/src/renderer/view/line.ts:295-297`, `apps/desktop/test/view-line.test.ts:384`, `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/frame/plan.md:74`, `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/changelog.md:7`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `apps/desktop` of the round's clone (the first row of `## Probes`), and `git grep -n -i -E 'no pull request (was )?read|way back end|way back ended|once the way back|until the way back ends' -- apps docs agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one ':!*/trail/*'` at the target; read `apps/desktop/src/daemon/daemon-pull-request.ts:266-283`, `apps/desktop/src/shared/line-state.ts:92-98`, `docs/product.md:85`, `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/frame/design.md:35`, `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/frame/design.md:95`
regression: round-2#1
recurs: round-2#1
```

Why it matters: a colleague comments on a pull request whose checks passed, and the person hands the comment to the crafter. The line names "lee's comment came back" through the pass, the round, the gate and the inspector. Then it drops those words while the pull request stage pushes the fix, and shows them again once the new head's checks run. During the push the line reads as if no way back were running, at the step the person waits on for the fix to reach the pull request.

The unit is `lineText` of `apps/desktop/src/renderer/view/line.ts`, which round 2's finding 1 also named. `frame/design.md` W6, in the words of the fourth correction row (`frame/plan.md:74`), ends the way back where H4 names a `cleared` commit and the pull request's row is finished. Fix pass 2 built that end as `over` (`line.ts:300`). The defect comes from what that end reads before the push. Until the pull request stage stores what its push gave (`daemon-pull-request.ts:278`), the stored pull request is the old head. On a way back that a comment started, the old head's checks passed, so `pullRequestRow` reads it as finished (`line-state.ts:97`). That makes `over` true from the inspector's verdict on. `docs/product.md:85` says the hand runs the way back "to its end: the pass, one review round over the fix, the broad gate, the inspector, and the push of the new head to the pull request". G4 (`frame/design.md:35`) says "the way back ends with the push", and W11 (`frame/design.md:95`) has a stage after the pass that stops name what came back. So the push, and every row the line takes before it, is a state of the way back.

The probe gave a work item with one comment come back and fixed, its inspection cleared again at the new commit, and its pull request open at the old head with its checks passed. The line said "owlery/fix-the-login-bug" between the inspector's stage and the push, and "Pull request" while the pull request stage ran. Once the chain finished it said "lee's comment came back · Cleared again". With the checks running on the new head it said "lee's comment came back · Checks running on the new head". Before `dbde9f87a` the first two rows said "lee's comment came back · Between stages" and "lee's comment came back · Pull request". The same `over` takes the words off every row `told` serves in that window (`line.ts:302-308`): a stopped chain or a rest on the usage limit, as where the pull request stage fails or rests, the machine's wait, a pane's stage and a pane. That was read, not run.

The class, read from what `over` reads: a way back's end read from a pull request whose head does not hold the cleared commit. `wayBackEnds` (`view/came-back.ts`) is not in the class. In that window the line's row is `stage` or `between`, which `ENDS_ON` does not name, and after the store the head is the new one. The other end choices of the fix hold. A merged or closed pull request ends the way. A way back with no pull request read cannot come from a hand, since the hand reads its events from the stored pull request (H3), so no person meets that choice. Claimed in round 2's close: `came-back.ts#wayBackEnds` reads the row `cleared` with no pull request as an end, so the notification tells it. Found: `pullRequestNotifications` returns nothing for a work item with no pull request before it reads `wayBackEnds` (`notifications.ts:162-163`). The choice changes nothing a person sees, so it is no finding.

The fix reads the end only where an open pull request's head holds the cleared commit. The window can read that from `WorkItem.commits`, the branch's commits newest first. Its precondition: `commits` holds at most 20 commits, by git's short hash. A head the list does not hold, as a commit GitHub holds that the branch does not, reads as not holding the cleared commit. A cleared commit below the 20 listed, with the head listed, reads as held. The round tried this snippet in its clone: the probe then gave "lee's comment came back · Between stages" and "lee's comment came back · Pull request" before the push, and the stage's words alone once the new head's checks passed. The 84 cases of `view-line.test.ts` and `view-line-state.test.ts` passed with it (the fourth row of `## Probes`). The search on `evidence:` printed the statements of the line's end: the docstring at `line.ts:277-281`, the comment at `line.ts:295-297`, the case title at `view-line.test.ts:384`, W6 as the fourth correction row states it, and `changelog.md:7`. That search matches words, so it is a sample. The snippet covers the code, the docstring, the comment and the case. The correction row is the orchestrator's: it writes a new correction row for W6's end, and that row also drops the words "as `came-back.ts#wayBackEnds` reads it" (see `## Nits`). The changelog's bullet is the builder's, and the fix pass owes it too.

```ts
// apps/desktop/src/renderer/view/line.ts, before `lineText`
/** Whether the pull request's head holds the cleared commit: it is that commit, or it stands above it among the branch's commits, newest first (`WorkItem.commits`, 20 at most, by git's short hash). A head the list does not hold reads as not holding it, and a cleared commit below the list's last, with the head listed, as held. */
function headHolds(workItem: WorkItem, head: string, cleared: string): boolean {
  if (head === cleared) return true;
  const placeOf = (commit: string): number => (workItem.commits ?? []).findIndex(({ hash }) => commit.startsWith(hash));
  const at = placeOf(head);
  const was = placeOf(cleared);
  return at !== -1 && (was === -1 || at <= was);
}

// in `lineText`, the comment and `over`:
  // What came back on a way back goes before the words of the row it passes through (`came-back.ts#wayBackLine`), until the
  // way back ends: its inspection cleared again and its pull request merged, closed, or open at a head that holds the cleared
  // commit with its checks passed or none listed, or no pull request read. Before the push the stored head is the old one,
  // whose checks are not the fix's. Only the row `cleared` names what came back after the end.
  const over = back !== null && back.cleared !== null && (pulled === null || (pullRequestRow(pulled).is === "finished" && (pulled.state !== "open" || headHolds(workItem, pulled.head, back.cleared))));

// the docstring of `lineText`, the sentence of the end:
//   Once the way back ended, which is once what came back names that cleared commit and the work item's pull request merged,
//   closed, or is open at a head that holds that commit with its checks passed or none listed, or no pull request was read,
//   only the row `cleared` names what came back, and every other row says what it says otherwise.

// apps/desktop/test/view-line.test.ts, in "a work item on its way back (#72, W6 and W11)": the case at :384 gains the rows of
// the push, and its title names them ("... and still names it before the push, while the pull request holds the old head ...")
    const OLD = "1111111111111111111111111111111111111111";
    const atOld: PullRequest = { ...pullRequest("passed"), head: OLD, pushed: OLD };
    const beforePush = on({ inspection: cleared, cameBack: back(AT), pullRequest: atOld });
    expect(secondRow({ ...beforePush, chain: chain("running", [{ ...STAGE, kind: "inspection", state: "finished", endedAt: NOW }]) }, undefined, false)).toEqual({ says: "stage", text: "Check records came back (and 1 more) · Between stages" });
    expect(secondRow({ ...beforePush, chain: chain("running", [{ ...STAGE, kind: "pull-request" }]) }, undefined, false)).toEqual({ says: "stage", text: "Check records came back (and 1 more) · Pull request" });
    expect(secondRow({ ...beforePush, chain: chain("stopped", [{ ...STAGE, kind: "pull-request" }], "The push failed.") }, undefined, false)).toEqual({ says: "chain", text: "Check records came back (and 1 more) · The push failed." });
```

The changelog's bullet at `changelog.md:7` reads, once fixed: "Once the inspection cleared again, the fix was pushed and the pull request's checks passed on the new head, or the pull request merged or closed, only "Cleared again" still names what came back, ...".

```iadd
verdict: deferred #1368
answer: Round 3's finding 1 closes a chain of findings at its third (round-1#3, round-2#1, round-3#1), so by `CLAUDE.md` *Review* each fix pass from this round takes the open `must` findings alone, and this `should` is filed as #1368 with the round's paste-ready fix named there.
location: `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/trail/rounds/round-3.md`
```

### 2. No case holds the way back's end where the pull request lists no check, or where it closed

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/line.ts:300`, `apps/desktop/test/view-line.test.ts:384`
evidence: executed `node scripts/test-in-electron.mjs test/view-line.test.ts test/view-line-state.test.ts` in `apps/desktop` of the round's clone against each of two breaks of `line.ts:300` (the second and third rows of `## Probes`); read `apps/desktop/src/shared/line-state.ts:92-98`
regression: round-2#1
recurs: round-2#1
```

Why it matters: W6, in the words of the fourth correction row, ends the way back where the pull request's row is finished. `pullRequestRow` finishes a pull request that merged, that closed, whose checks passed, and that lists no check (`line-state.ts:92-98`). The case at `view-line.test.ts:384` holds the end with checks passed, merged, and with no pull request read. A later edit that drops the closed end or the end with no check listed passes every case. A person whose pull request closed, or whose repository runs no check, would then see the way back's words on every later row.

The unit is `lineText`, whose `over` fix pass 2 added, and round 2's finding 1 named it too. Round 2's fix took the finished row whole, and the case added rows for three of its five ends. The seam the fix added is the call into `line-state.ts#pullRequestRow`, and the round broke it twice. Appending `&& pulled.checks !== "none"` to the finished read passed 84 of 84 cases, and so did appending `&& pulled.state !== "closed"`. Claimed in the close: `agentic mutate` broke "the merged and closed end (`.why === "pull-request"`)", red. That mutant drops merged and closed together, so the merged row alone turns it red, and nothing holds closed apart from merged.

```ts
// apps/desktop/test/view-line.test.ts, the case at :384: two more ends, beside "checks passed", "merged" and "no pull request"
    const ends: [string, WorkItem][] = [
      ["checks passed", on({ inspection: cleared, cameBack: back(AT), pullRequest: pullRequest("passed") })],
      ["no check listed", on({ inspection: cleared, cameBack: back(AT), pullRequest: pullRequest("none") })],
      ["merged", on({ inspection: cleared, cameBack: back(AT), pullRequest: { ...pullRequest("passed"), state: "merged" } })],
      ["closed", on({ inspection: cleared, cameBack: back(AT), pullRequest: { ...pullRequest("failed"), state: "closed" } })],
      ["no pull request", on({ inspection: cleared, cameBack: back(AT), pullRequest: null })],
    ];
```

The closed row's checks failed, so it reads closed apart from a pull request whose checks passed. Where finding 1's fix lands, the "no check listed" row holds a head that holds the cleared commit, as `pullRequest` gives it (`head: AT`).

```iadd
verdict: deferred #1369
answer: Round 3's finding 2 closes the same chain at its third finding, so by `CLAUDE.md` *Review* this `should` is filed as #1369.
location: `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/trail/rounds/round-3.md`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: after a way back ends with the pull request open at the cleared head and its checks passed, merged, or with none read, the rows of a working pane, a waiting pane, a pane's stage, the machine's wait, a running stage, the chain between stages, a stopped chain and the row `usage` say their own words alone, and the row `cleared` keeps "Check records came back (and 1 more) · Cleared again" (`line.ts:300-309`; the case at `view-line.test.ts:384`), read. The close's mutants are read as claims. The fix adds a guard and replaces no way of deciding, and it fixes no race. The paths into and out of `lineText` that the close lists read right at the target. Fix pass 2's `over` reads the end before the push, which is finding 1, and it reads two ends no case holds, which is finding 2.

What matched: whether each resolution of the merge keeps both works. The four conflicts are `line.ts`, `summary.ts`, `test/screenshots.ts` and `agentory/config.json`. In `line.ts`, `(why === "stopped" || why === "usage") && chain` returns `told(chain.says)`, and `told` gives `chain.says` alone where nothing came back, as #74's line did (`line.ts:301-302`). In `summary.ts`, the docstring of `inspectionSinceLook` keeps #74's rows 13 and 17 and this work's clause on the hand's lapse. `VIEWS` holds #74's `held` and `machine-hold` and this work's `way-back` and `came-back-sheet`, 84 views with no duplicate, executed by reading the array. #74 changed no sentence of the docstring of `VIEWS` (`git diff 28943e6eb d37f987c6 -- apps/desktop/test/screenshots.ts` changes the array alone, executed). The `screenshots` entry holds every `apps/desktop/test/screenshots*.ts` file and `batch-closes.ts`, executed by a loop over the files. `screenshot-command.test.ts` counts 504 shots of three themes, which is 84 views in two appearances and three themes, and the last index is 503.

What matched: whether the rows of the rule of a line's state cited in the code read right after #74's insert of row 9. `came-back.ts:55` names rows 19 and 20, `cleared` and `pull-request`. `summary.ts:54` names rows 13 and 17, `lapsed` and `merged`. `notifications.ts:86` names rows 15 to 20, and `line-state.ts:85` names rows 15 to 18 and 20. `summary.ts:149-154` names rows 1 to 5 and 21 to 23. Each was read against the list at `line-state.ts:121-143`, from `git grep -n -E 'rows? [0-9]+'` over `apps/desktop/src`, `apps/desktop/test`, `docs` and the work item's directory, executed. That search matches words, so it is a sample. In `frame/design.md`, G1's "row 14 (`check`)" states the commit the framer read. W6 and W7 cite the rows by name since `3746a5370`.

What matched: the shots retaken after the merge. `night-watch-dark-way-back.png` at the target draws the scene with #74's work item "Compress the exported history" and 23 work items, and the line "Check records came back · Inspection lapsed" under "Inspection lapsed", as `trail/phases/base-merge-2.md` records. The other seven shots were not opened, and the record's account of them is read as a claim.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` its opening comment names the pull request with its stage, its watch and its merge, and the range does not change it.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, markup and style with no logic, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and its growth in the range is #74's style rules alone, which the merge brought in.

One subject: `apps/desktop/test/screenshots-views.ts` it brings each view of the screenshot run to the front, and its growth in the range is #74's import and views, which the merge brought in beside this work's.

One subject: `apps/desktop/test/view-line.test.ts` it holds the cases of the inbox line of `view/line.ts`, and the range grew it from 814 to 858 lines with #74's cases of the row `usage` and fix pass 2's case of the way back's end, each a case of that line.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, executed:

- `paired` `apps/desktop/test/check-failures.test.ts:112` and `apps/desktop/test/comment-events.test.ts:103`: both cases stand. The titles match, but the cases hold two units, `check-failures.ts#checksHandedIn` over failed-check events and `comment-events.ts#handedIn` over comment events, and a break of either unit fails its own case and not the other. The range changes neither.
- `unreached` `apps/desktop/test/screenshots.ts:12` `VIEWS`: it stands. `shots` in the same file reads the list, and the `export` that no file imports was there before this work.

## Nits

| What differs | Location |
|---|---|
| The row of W10's cut still names "the proofer of the round that reads phase 1" as its answerer, and it stands open with no `closed`, though round 1 answered it under its `## Confirmations`. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/gaps.md` *Not verified* |
| The fourth correction row gives the end "as `came-back.ts#wayBackEnds` reads it". `wayBackEnds` ends on the rows `cleared` and `pull-request` alone, so a merged or closed pull request is no end there (`came-back.ts:55-59`). The notification also tells no end where no pull request is read (`notifications.ts:162-163`). The line's `over` reads all three as ends. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/frame/plan.md:74` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Done when 1, 2, 3, 4 and 6 on the real path, and W13. Each is an open row of `gaps.md` *Not verified* that names the orchestrator, as `frame/plan.md` *Phases* row 3 gives it, so the open rows are no finding. The run beside this round drives an app built from an earlier commit of the branch. Unless that commit holds `dbde9f87a`, the run shows the line as fix pass 1 left it, and finding 1's window shows only on a way back that a comment started on a pull request whose checks passed. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/gaps.md` *Not verified* | the orchestrator |
| The suite at the target. The fix pass labels it by its narrow runs, and the round took no whole run. | the target | the orchestrator's broad run |
| Seven of the eight shots `cf1f2c403` retook. The round opened `night-watch-dark-way-back.png` alone. | `agentory/threads/1797364915-lapsed-inspection-fix-and-new-one-as-one/screenshots/` | the inspector |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `apps/desktop` of the round's clone at `3746a5370`, a probe file of the layer `logic` that stays in the round's scratch directory | exit 0. A way back whose one comment came back and was fixed, with its pull request open at the old head and its checks passed, gave "lee's comment came back · Inspector, verdict" while the inspector judged and the inspection still stood lapsed. Once the inspection cleared again it gave "owlery/fix-the-login-bug" between the inspector's stage and the push, and "Pull request" while the pull request stage ran. With the chain finished it gave "lee's comment came back · Cleared again", and with the checks pending at the new head "lee's comment came back · Checks running on the new head". The lists through those states, then the checks passed at the new head, told "Inspection cleared again after lee's comment came back" once. A work item with no pull request read told nothing between a lapsed and a cleared list. |
| `line.ts:300` with `&& pulled.checks !== "none"` after the finished read, through the `Edit` tool in the clone, then `node scripts/test-in-electron.mjs test/view-line.test.ts test/view-line-state.test.ts`, restored after | exit 0, 84 of 84 cases passed: no case failed |
| `line.ts:300` with `&& pulled.state !== "closed"` after the finished read, the same way | exit 0, 84 of 84 cases passed: no case failed |
| finding 1's snippet applied to `line.ts` in the clone, then `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts test/view-line.test.ts test/view-line-state.test.ts`, restored after with `git restore` | exit 0, 85 cases passed. The probe gave "lee's comment came back · Between stages" and "lee's comment came back · Pull request" before the push, and "Proofer, round 1" for a later stage once the new head, listed above the cleared commit in `commits`, had its checks passed. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | exit 0. Four files are named: `apps/desktop/src/daemon/daemon-pull-request.ts` 805 lines (799 at the merge base), `apps/desktop/src/renderer/index.html` 1949 (1942), `apps/desktop/test/screenshots-views.ts` 872 (869) and `apps/desktop/test/view-line.test.ts` 858 (776). Each is judged under `## Confirmations`. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | exit 0. It prints two lines, one `paired` and one `unreached`, each judged under `## Confirmations`. |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, the script the plugin's root holds, `<root>` the branch's worktree | exit 0, before the record and after it. Before it, the check owed a verifying round on round 2's finding 1 and on the merge `ad987d947`. After it, the check refuses this record's findings 1 and 2 as open, which a fix pass's close blocks answer. It says each finding is the third of a chain joined by `recurs:` lines: `round-1#3`, `round-2#1` and `round-3#1`, and `round-1#3`, `round-2#1` and `round-3#2`. Both times it named no gate record and no inspection file, which the orchestrator's steps write, and it printed no notice at the frame and no line for the `File length` key. |
