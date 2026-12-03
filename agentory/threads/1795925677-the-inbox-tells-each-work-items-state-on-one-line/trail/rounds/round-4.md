# Review round 4: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

```iadd
target: c7387d4e, fixes 20f879c6..c7387d4e
```

The round verifies round 3's closes. Its range holds round 3's record (`5962a48a`), the framer's fold of finding 3 (`f63b0777`), the fix of finding 1 (`a893c7f8`), the links of finding 2 (`a935ac4b`) and the closes (`c7387d4e`). The range holds no merge of the base. The code the round reviews is the fix diff: `apps/desktop/src/renderer/view/summary.ts` and `apps/desktop/test/view-summary.test.ts`.

Carried from round 3, not established again: what the look's copy keeps (`apps/desktop/src/daemon/last-look.ts#lookOf`: no `request`, `paneStage`, `took` or `reviewed`), what the daemon sends before it reads a branch (`apps/desktop/src/daemon/daemon-work-items.ts#workItemOf`: no `inspection`, `took` or `reviewed`, with the pull request), and that `changedSet` fixes the summary's list at `ready`. The fix changed none of those files. Every verdict below is this round's own.

Finding 1's fix applied round 3's paste-ready snippet as written. The new finding below is a defect in that snippet, so round 3's own fix proposal is where it came from.

## Findings

### 1. Just after the daemon starts, a work item kept as waiting on a taken commit stays "waiting" though its pull request merged, so the summary misses that it finished

```iadd
severity: should
kind: decision changed
location: `apps/desktop/src/renderer/view/summary.ts:151`, `apps/desktop/src/renderer/view/summary.ts:141-145`, `apps/desktop/test/view-summary.test.ts:490`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round4_took.test.ts` from `apps/desktop` (see `## Probes`); read `apps/desktop/src/renderer/view/summary.ts:135-155`, `apps/desktop/src/shared/line-state.ts:34-36`, `:146`, `apps/desktop/src/shared/work-item-reads.ts:46-48`
regression: round-3#1
recurs: round-3#1
```

Why it matters: `stateNow` is the unit `a893c7f8` changed, the function round 3's finding 1 named. Where the present work item carries no branch reading and the look kept row 5, `took`, the line `if (before.state?.why === "took") return "waiting";` (`summary.ts:151`) returns "waiting" whatever the present work item holds. Row 5 holds only while the work item's pull request has not merged (`line-state.ts:34-36`, `tookUnmerged`). The daemon sends the pull request before it reads the branch, since GitHub's answer is not part of the branch's reading. So a work item whose pull request merged since the look now finishes, row 15 `merged`. The rule over the present work item gives "finished" (`summary.ts:150`), and the line above overrides it. The work item is not listed, and the summary does not say "Finished." for it. The probe shows it. A look keeps `waiting`, `took` with an open pull request. The present work item has no `inspection`, a merged pull request and the sent state `finished`, `merged`. `changesSince` gives no change, where "Finished." is due.

The frame's H2 `chosen` row (`frame/plan.md:28`) compares what the daemon sent at the look with what it sends now. The fix holds a kept row 5 as "waiting" so a reading the present work item lacks, `took`, does not turn into a change. Row 5's other condition, the pull request, is one the present work item does carry. Round 3's snippet took row 5 as a row of the branch's reading alone and did not see that. The code before the fix missed the same work item for another reason, since both sides went through the rule and each read "finished". The miss in the code at the target comes from the new line.

Method: the class was enumerated by taking the two new lines' rows apart into their conditions. Row 5 reads `took` and the pull request (`tookUnmerged`). Row 19 reads `reviewed` alone (`line-state.ts:162`). The `reviewed` line stands only where the rule finds no row, and every row before 19 that reads the pull request is read from the present work item, so it holds. Only the `took` line's pull request condition is missing. The case at `view-summary.test.ts:490` gives the kept `took` state a present work item with no pull request, so it does not hold this path.

```ts
// apps/desktop/src/renderer/view/summary.ts, stateNow's docstring, the last two sentences
 * stage are read as the look's kept state read them. Rows 5 and 19 read the
 * branch's reading, `took` and `reviewed`, which such a work item does not
 * carry: a state the look kept from row 5 stands while the present pull
 * request has not merged, since row 5 holds only then and rows 1 to 4 before
 * it wait as it does, and one kept from row 19 stands where the rule finds no
 * row, since only row 20, which finishes as it does, and row 21 come after it.

// apps/desktop/src/renderer/view/summary.ts, stateNow; mergedWorkItem is already imported (summary.ts:14)
  if (before.state?.why === "took" && !mergedWorkItem(workItem)) return "waiting";
```

```ts
// apps/desktop/test/view-summary.test.ts, in "keeps a state the look kept from the rows only the branch's reading gives, …"; MERGED stands at :140 in another describe, so the case writes its own
    const merged: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "merged", head: "3f2a9c1", pushed: "3f2a9c1", checks: "passed", list: [], listCount: 0, readAt: 10, failure: null };
    const tookOpen = { ...looked(6, took), pullRequest: { ...merged, state: "open" as const } };
    expect(changesSince(look([tookOpen]), [unread(6, { pullRequest: merged, state: { is: "finished", why: "merged", since: null } })], [], KINDS).map((change) => change.sentence)).toEqual(["Finished."]);
```

The case's name gains "while its pull request has not merged", and it goes red at the target.

```iadd
verdict: fixed 0155bb1c
answer: `stateNow` in `apps/desktop/src/renderer/view/summary.ts` holds a kept row 5 as waiting only while the present pull request has not merged (`before.state?.why === "took" && !mergedWorkItem(workItem)`), and its docstring takes the record's sentences, after reading them against `line-state.ts#tookUnmerged` and H2's `chosen` row. The fix adds a condition to the guard and replaces no mechanism. Paths into and out of the unit's two kept-row lines: a kept `took` with a pull request still open or none returns waiting, held by the first assertion of the case at `apps/desktop/test/view-summary.test.ts:490`; a kept `took` whose pull request merged since the look falls to the rule, held by the case's new assertion (the record's case, its name gaining "while its pull request has not merged"); a kept `reviewed` where the rule finds no row returns finished, held by the case's last assertion; every other present work item with no inspection returns the rule's state, held by the request and pane-stage case beside it. The new assertion went red against the line as it stood (`expected [] to deeply equal [ 'Finished.' ]`), and green after `0155bb1c`. `agentic mutate` restoring the old guard and removing the line read red, 2 of 2. Runs at `0155bb1c`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-summary.test.ts test/last-look.test.ts` passed, 67 tests; `pnpm run typecheck` exited 0.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: just after the daemon starts, an unchanged work item of a request or of a pane's stage is no longer listed. `stateThen` (`apps/desktop/src/renderer/view/summary.ts:130-133`) reads the look's kept state wherever the look carries an `inspection`. `stateNow` (`:147-155`) reads the present work item through the rule with the look's inspection where the present carries none, so `request` and `paneStage` are read on the present side as they were when the kept state was composed. The close's three inputs were read against the diff, and each holds. Both sides with an `inspection` still read the kept state and the line's (`:132`, `:149`), held by the scenario 13 case at `test/view-summary.test.ts:458-465`. A look without an `inspection` still reads both sides through the rule, the look's side with the present inspection (`:131`, `:148`). The case at `:195-209` holds it with `look([LOGIN]), [cleared]`. The present without one is the changed input. The same case's `look([cleared]), [LOGIN]` holds that an inspection only the look read changes no state, through the borrowed inspection. The new case at `:480-488` fails against `20f879c6`'s code: the look's copy, which holds no `request`, reads asleep where the present work item reads `waiting`, `request`, which is what round 3's probe printed (read). The case at `:490-496` passes against that code, and the close names it red against the mutants that remove each of the two new lines. Read: with the `reviewed` line removed, the present gives null against the kept "finished". With the `took` line removed, it gives null against the kept "waiting". The close's four mutants were read as a claim and not run again. The one item the replaced lines did not handle either, a kept `took` whose pull request merged, is finding 1, located in the new line.

```iadd
confirms: round-3#2
```
What holds: `gaps.md` `## Not done` holds 28 links in the form `docs/design.md:547` gives, at `7669a389`. The links reach a body the check accepts. The round ran `agentic pr-body` in a scratch clone at `c7387d4e`, with a placeholder `pr.md`, since the orchestrator has not written that file yet. The composed body, 31477 bytes, holds the 28 links under `## Not done`. The daemon's own count, `shot-links.ts#unlinkedShots` over that body at the clone's HEAD, refused no file. `linksOf` found 28 paths under the work item's `screenshots/` (executed, `## Probes`). The body also carries round 3's finding 2 heading and answer, whose `raw=true` mentions are the form and not links, and the count does not read them as links.

```iadd
confirms: round-3#3
```
What holds: scenario 14 (`frame/design.md:95`) now promises the groups above the inbox's fold with the sidebar's places beside them, and the summary's sentence counting the five states *Scope* item 6 counts, with each asleep line saying "Asleep.". The shots opened in round 3 hold both. *Scope* item 10 (`:65`) and the plan's row (`frame/plan.md:76`) say the same. The finding's evidence command prints nothing at the target, exit 1 (executed). No code, case or `## Rule changes` text changed with it.

What matched: `changeOf`'s docstring (`summary.ts:95-99`) states the two readings the fix gives, and `changelog.md`'s sentence on comparing the state the look kept is true at the target, except for finding 1's path (read).

New tests against their group: the two cases under "just after the daemon starts" are the first of the summary's cases whose present work items carry no reading while the look kept a state. They cover what the case at `:195-209`, whose look kept none, does not. Neither is a `should`.

No file the fix grew stands near the 800-line guide: `summary.ts` 292 lines, `view-summary.test.ts` 497 (executed, `wc -l`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the full suite and `test:app` at the target. The close labels the typecheck and `test/decisions-and-questions.test.ts` executed at `a893c7f8`. This round ran neither (contract rule 2) | `apps/desktop` | the orchestrator, at its broad run |
| The close's four mutants of `agentic mutate`, read and not run again | `apps/desktop/src/renderer/view/summary.ts` | the orchestrator, should it want them re-run |
| `pr.md`, which the orchestrator writes before the gate. The round composed the body with a placeholder in a scratch clone, so the part above `## From the records` was not judged | `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/pr.md` | the orchestrator, then the inspector |
| Done when 4 and 6 with a real Claude Code pane | `gaps.md` `## Not verified` | the orchestrator, by its run on the real path |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round4_took.test.ts`, from `apps/desktop`, a probe whose look keeps `waiting`, `took` with an open pull request and whose present work item carries no `inspection` and a merged pull request | 1 test, 1 failed, exit 1: `changesSince` gave `[]` where `[[1, "Finished."]]` was expected. The probe file was removed after the run |
| `agentic pr-body --body <scratch>/body.md --base origin/release/v0.3.3 agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line`, in a `git clone --no-local` at `c7387d4e` with a placeholder `pr.md` | exit 0; the body holds the 28 links under `## Not done` |
| `ROUND_REPO=<scratch clone> ROUND_BODY=<scratch>/body.md OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round4_links.test.ts`, from `apps/desktop`, a probe that runs `shot-links.ts#linksOf` and `#unlinkedShots` over that body at the clone's HEAD | 1 test passed, exit 0: 28 linked paths under `screenshots/`, and no file refused. The probe file was removed after the run |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-summary.test.ts test/last-look.test.ts`, from `apps/desktop` | 2 files, 67 tests passed, exit 0 |
| `git grep -n -e "counting all six" -e "counts every one of the six" -e "all six counted" -e "sidebar's places in" -- agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame` | nothing, exit 1 |
