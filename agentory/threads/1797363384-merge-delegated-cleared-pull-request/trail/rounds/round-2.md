# Review round 2: 1797363384-merge-delegated-cleared-pull-request

```iadd
target: c9352a5e5, fixes af8bdd8d6..c9352a5e5
```

This is a verifying round. It opened `trail/rounds/round-1.md` first. Then it read issue #918 with `gh issue view 918` and `gh issue view 918 --comments`, and `routing.md`. It reviewed the fix diff `cb31c5e15..c9352a5e5` and the code that diff calls, and reached its stage 1 answers before it opened the frame and the other records at `c9352a5e5`.

The base moved after round 1. `git fetch origin` reads `origin/release/v0.9.0` at `439300dd4` (#1331), and the branch's merge base is still `a8777687`. #1331 changes how an update's zip is unpacked (`update-source.ts`, `update-trust.ts` and their cases), the release that `.github/workflows/owlery-inspection.yml` fetches the check from, and the paragraph on updates at `docs/architecture.md:567` and its Korean page. That change does not touch what this work reads. No file of this work imports `update-source.ts` or `update-trust.ts`. The one file both change, `docs/architecture.md` and its Korean page, is changed at line 567 by the base and at lines 426 and 480 by this work. `git merge-tree --write-tree HEAD origin/release/v0.9.0` exits 0. The workflow's change moves only the release it fetches, and the check still posts `inspection` on the head.

Carried, not re-established: fix pass 1's seam breaks of `viewPullRequest` into `checksOf` and into `inspectedIn`, and its ten mutants of `github.ts`. The round read each as a claim against the case it names. It re-ran the `evidence: executed` lines of round 1's findings 1 and 2 (see `## Probes`), and its searches for finding 3.

## Findings

### 1. Where the event of a run of `inspection` is not read, an earlier `SUCCESS` beside a later `NEUTRAL` or `SKIPPED` reads the head as inspected, and the merge goes on

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/github.ts:427`, `apps/desktop/src/daemon/github.ts:557`, `apps/desktop/src/daemon/github.ts:463`, `apps/desktop/test/pull-request-checks.test.ts:121`, `docs/iadd.md:244`, `docs/iadd.ko.md:244`, `docs/architecture.md:426`, `docs/architecture.ko.md:426`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_918_round2.test.ts` in apps/desktop of the round's clone (see `## Probes`); executed `gh pr view <n> --json statusCheckRollup` for #1326, #1328, #1329, #1330, #1331 and #1196; executed `git grep -n -F "for the same event" -- docs apps/desktop/src README.md README.ko.md`; read `apps/desktop/src/daemon/github.ts:427-432`, `:442-470`, `:548-575`, `apps/desktop/src/daemon/chain/pull-request.ts:130-136`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `inspectedIn` (`github.ts:427`) with the `unread` set of `newestRuns` (`github.ts:557`). Fix pass 1 made `newestRuns` keep every run of a check where the event of one of its runs is not read. `inspectedIn` reads the head as inspected where any run that `newestRuns` keeps is a `SUCCESS` of `inspection`. So where the event is not read, an earlier `SUCCESS` and a later `NEUTRAL` both stay, and the head reads inspected.

The event is not read in these cases: the `gh api graphql` call fails, for example on a rate limit; its answer does not read (`github.ts:463`); an entry's address ends in no check run id; or a run falls past the first 100 suites or the first 100 check runs of a suite.

The probe shows it. `inspectedIn` answers `false` for an earlier `SUCCESS` and a later `NEUTRAL` or `SKIPPED` with both events read. It answers `true` with no event read, and `true` with one of the two events read. `checksOf` reads both lists `passed`, since `NEUTRAL` and `SKIPPED` pass. Through `viewPullRequest`, with a stand-in `gh` whose `api` call exits 1, the same rollup reads `{"checks":"passed","listCount":2,"inspected":true}`. With the call answered, it reads `{"checks":"passed","listCount":1,"inspected":false}`.

`mergeOwed` then passes its line on the check (`chain/pull-request.ts:136`): the checks read `passed` and the head reads inspected. That breaks A4 ("Then the head reads not inspected, and the merge holds") and `docs/iadd.md` item 7 ("an `inspection` concluded `NEUTRAL` or `SKIPPED` judged nothing and does not pass"). At round 1's target `inspectedIn` read the newest run by name and workflow alone, so it held. The check posts `NEUTRAL` for a draft and for a hotfix branch with no cleared inspection (`apps/desktop/test/pr-check-hotfix.test.ts:77`, `:87`). `mergeOwed` also needs the records' inspection cleared at the head and no draft. So the merge goes through only where those hold too, and this is `should` and not `must`.

The fix set beside the frame: the correction rows of `frame/plan.md` *Judgments of the run* on H2 (rows 2 and 4) say that no entry of a check whose event cannot be read is dropped, and that whether the head is inspected is read from those runs. A4 says a later `NEUTRAL` leaves the head not inspected. The fix applied the keep-every-run rule to `inspectedIn` as well as to `checksOf`. That rule first stood in round 1's own paste-ready text for finding 1. It keeps the checks on the safe side, because a kept failure holds the merge, and it lets the inspection through, because a kept `SUCCESS` counts. The close's `answer:` lists "the newest `inspection`" among the items it kept. No case holds that item on the path where the event is not read: every call in the A4 case (`pull-request-checks.test.ts:121`) passes `EVENTS`.

The same class has a second producer, which stood at round 1's target. The check posts `inspection` itself, and GitHub files the posted run under the check suite of one of the head's workflow runs. The rollups read `workflowName` `inspection` for it on #1326 and #1328, and `check` on #1329, #1330, #1331 and #1196. So two posts at one head can stand under two workflow names. `newestRuns` then keeps both even with every event read, and an earlier `SUCCESS` under one name counts beside a later `NEUTRAL` under the other. The fix below closes both, because it reads `inspection` by its name alone.

What the replaced comparison handles, each kept by the snippet: no `inspection` entry reads false; one completed `SUCCESS` run reads true; a later `NEUTRAL`, `SKIPPED`, `FAILURE` or still-running run reads false, in either order of the list; a cancelled run followed by a later `SUCCESS` reads true; two runs that began together read by the one listed later; a run that has not begun is newer than every run that has; a status context `inspection` reads true at `SUCCESS` and false otherwise; other names are ignored.

Item 7 and the paragraph of `docs/architecture.md` on failed-check events also state that a replaced run "is read nowhere". `checksOf` reads every run of a check whose event it did not read, as the changelog states. The search for "for the same event" printed `docs/iadd.md:244`, `docs/architecture.md:426`, their Korean pages at the same lines, `github.ts:539` and `protocol-github.ts:50`. The last two name the unread case in their own unit, or need not. The search is a sample, and a sentence that states the rule in other words escapes it.

```ts
// apps/desktop/src/daemon/github.ts, in place of inspectedIn at line 427.
/**
 * Whether the newest run of the check `INSPECTION_CHECK` in a
 * `statusCheckRollup`, by its name alone, completed as `SUCCESS`, or a status
 * context of that name is `SUCCESS`. Owlery's check posts `inspection`
 * itself, and GitHub files the posted run under the check suite of one of the
 * head's workflow runs, so two posts at one head can stand under two workflow
 * names and two events, and where `viewPullRequest` reads no event
 * `newestRuns` keeps every run. The newest post is the verdict. A run that
 * concluded `NEUTRAL`, `SKIPPED` or `FAILURE` after an earlier one concluded
 * `SUCCESS` leaves the head not inspected.
 */
export function inspectedIn(rollup: readonly unknown[]): boolean {
  const runs = rollup.flatMap((entry) => (isRecord(entry) && entry.__typename === "CheckRun" && entry.name === INSPECTION_CHECK ? [entry] : []));
  const newest = runs.reduce<Record<string, unknown> | undefined>((kept, run) => (kept === undefined || startedAt(run) >= startedAt(kept) ? run : kept), undefined);
  return (newest !== undefined && newest.status === "COMPLETED" && newest.conclusion === "SUCCESS") || rollup.some((entry) => isRecord(entry) && entry.__typename === "StatusContext" && entry.context === INSPECTION_CHECK && entry.state === "SUCCESS");
}

// In viewPullRequest: const inspected = inspectedIn(rollup);
```

```ts
// apps/desktop/test/pull-request-checks.test.ts, in the case at line 121: drop the `EVENTS` argument from each inspectedIn call, and add:
// The newest post reads, where no event is read and where GitHub filed the two posts under two workflows' suites.
const filed = (conclusion: string, startedAt: string, job: number, workflowName: string) => ({ ...inspection(conclusion, startedAt, job), workflowName });
for (const later of ["NEUTRAL", "SKIPPED"]) {
  expect(inspectedIn([earlier, inspection(later, "2026-12-15T15:00:00Z", 2)]), `${later}, no event read`).toBe(false);
  expect(inspectedIn([filed("SUCCESS", "2026-12-15T14:00:00Z", 1, "check"), filed(later, "2026-12-15T15:00:00Z", 2, "inspection")]), `${later}, two workflows`).toBe(false);
}
```

```markdown
<!-- docs/iadd.md:244, the clause "and a run of a check that a later run of the same check by the same workflow for the same event on that head replaced is read nowhere" becomes: -->
and a run of a check that a later run of the same check by the same workflow for the same event on that head replaced is read nowhere, except where Owlery cannot read the event of a run, where every run of that check is read and the newest run of `inspection` by its name decides
<!-- docs/iadd.ko.md:244, after the sentence that ends "어디에서도 읽지 않습니다.": -->
다만 Owlery가 실행의 이벤트를 읽지 못한 검사는 그 실행을 모두 읽고, 검사 `inspection`은 이름으로 가장 새 실행이 정합니다.
```

`docs/architecture.md:426` and its Korean page state the same rule again, and finding 3 has them cite item 7, so they take no clause. Where finding 3 is not fixed, the clause goes into their sentence too.

The H2 correction rows say "whether the head is inspected, are read from those runs alone". The orchestrator owes a correction row that reads `inspection` by its newest post. The fix's cases are seen red as contract rule 15 has them: the snippet's cases fail against `c9352a5e5`.

```iadd
verdict: fixed 35f904604
answer: `inspectedIn` in `apps/desktop/src/daemon/github.ts` now reads the newest run of `inspection` by its name alone over the whole rollup, takes no events, and `viewPullRequest` calls `inspectedIn(rollup)`; so where the GraphQL read fails, where GitHub files two posts under two workflows' suites, and where it files them for two events, a later `NEUTRAL` or `SKIPPED` leaves the head not inspected. The paste-ready snippet was read against H2 as row 5 of *Judgments of the run* corrects it and applied in my own form: one `reduce` keeps the newest `CheckRun` named `inspection`, and the status context is read as before. Its cases went in my own form too: since `inspectedIn` takes no events, "no event read" and "two events" are held through `viewPullRequest` in `apps/desktop/test/pull-request.test.ts` "reads the newest run of each check GitHub lists" (a GraphQL call that exits 1, and an answer of `push` and `pull_request`), and "two workflows" in `apps/desktop/test/pull-request-checks.test.ts` "reads the newest post of inspection by its name alone". Seen red: the logic cases, written first with the events passed and run against the code of `615e1d87b`, failed six times (`NEUTRAL, no event read: expected true to be false`, and the same for two workflows and two events, for `NEUTRAL` and `SKIPPED`); `agentic red --from 615e1d87b --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pull-request.test.ts -t 'reads the newest run of each check GitHub lists'" apps/desktop/src/daemon/github.ts` ended `agentic red: red (exit 1 with the paths as 615e1d87b holds them, exit 0 at HEAD 35f904604; 0 of 1 paths did not stand at 615e1d87b, and 0 files of HEAD's were taken out; 256.4s)` on `no event read: expected [ 2, true ] to deeply equal [ 2, false ]`. What the replaced comparison handled, read from its lines and from `newestRuns`, each kept but the defect: no `inspection` entry reads false (case "reads the head as inspected only where the newest run", its `build` line); one completed `SUCCESS` reads true, a later `NEUTRAL`, `SKIPPED`, `FAILURE` or running run reads false in either order, and a cancelled run then a later `SUCCESS` reads true (the same case); a run not begun, by no `startedAt` or by the zero date, is newer than every run that began, and of two that began together the one listed later counts (new case "reads a run of inspection that has not begun"); a status context `inspection` reads true at `SUCCESS` alone, also beside a newer `NEUTRAL` run, a context of another name is ignored, and an entry that is no record is passed over (new case "reads a status context inspection"). The new cases of kept items passed against the code of `615e1d87b` and went red there by a break of the old lines' handling of each item alone, `agentic mutate apps/desktop/src/daemon/github.ts` under `-t 'began together|status context inspection|newest run of the check inspection'` in two batches, 7 red and 0 SURVIVED: `POSITIVE_INFINITY` made `NEGATIVE_INFINITY` ("no start"), the zero-date bound removed ("the zero date"), `>=` made `>` in `newestRuns` ("SUCCESS listed later"), the context's state test removed ("PENDING"), the context's name test removed, the context arm made `false`, and `isRecord` removed (`TypeError`). Dropped, with why: a run of `inspection` kept beside a newer one because the two differ in workflow or event, or because an event went unread, counted toward inspected; that is the defect, and row 5 of *Judgments of the run* reads `inspection` by its newest post whatever workflow or event. The class of the unit (`recurs: round-1#1`), each path into and out of `inspectedIn` at HEAD with the case that holds it: in, an entry that is no record (status-context case, last line), a `CheckRun` of another name (A4 case, `build` line), a `CheckRun` named `inspection` that stands alone (A4 case, first line), that began later (A4 case, its loop), that has not begun (not-begun case, first two lines), or that began together and is listed later (not-begun case, last two lines), a `StatusContext` named `inspection` at `SUCCESS` or another state, and of another name (status-context case); out, true from a newest run completed `SUCCESS` (A4 case), false from a newest run not completed whatever its conclusion (A4 case, `IN_PROGRESS SUCCESS`, commit 2a1f4140a), false from a newest run completed but not `SUCCESS` (A4 case, its loop), false with no run and no context (A4 case, `build` line), and true from a context alone (status-context case). Mutation of the new `inspectedIn`, `agentic mutate apps/desktop/src/daemon/github.ts` under `test/pull-request-checks.test.ts`: six breaks, five red; `newest?.status === "COMPLETED" && ` made `newest !== undefined && ` survived, commit 2a1f4140a adds a run still `IN_PROGRESS` that carries `SUCCESS` to the A4 case, and the rerun ended `red: the cases failed against the mutation (exit 1)` on `IN_PROGRESS SUCCESS: expected true to be false`. The seam `viewPullRequest` into `inspectedIn`, broken as `const inspected = true;` and as `const inspected = false;` under `test/pull-request.test.ts -t 'reads the newest run of each check GitHub lists'`: `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict`. `docs/iadd.md` item 7 and `docs/iadd.ko.md` item 7 now say that where Owlery cannot read the event of a run every run of that check is read, and that Owlery reads `inspection` by its newest run under that name alone, whatever workflow and event GitHub files it under; the wording is mine and not the snippet's, because the snippet tied the newest post to an unread event while the code reads it so on every read. `docs/architecture.md:426` and its Korean page take no clause, since finding 3 has them cite item 7. Beyond the finding's locations the fix changed `apps/desktop/test/pull-request.test.ts`, `apps/desktop/src/shared/protocol-github.ts` (the `listCount` comment now says a replaced run is not counted where Owlery read the event of each run of that check), `changelog.md` (one sentence on the newest `inspection`) and, in commit bb27a51bd, `gaps.md` (its open row on `startedAt` names `inspectedIn` beside `checksOf`). Rerun at HEAD of `git grep -n -F "for the same event" -- docs apps/desktop/src README.md README.ko.md` prints `apps/desktop/src/daemon/github.ts:553`, the docstring of `newestRuns`, which states its own unit's rule with the unread case beside it; `apps/desktop/src/shared/protocol-github.ts:50`, which now names the unread case; and `docs/iadd.md:244`, the rule's home. The frame's `## Rule changes` `to:` texts at `frame/design.md:117` and `:132` no longer stand verbatim in `docs/iadd.md` and `docs/iadd.ko.md`, and the orchestrator rewrites them. The run on the real path of phase 1's promise A3, read-only with the person's `gh` through `viewPullRequest` bundled into a probe under the pass's scratch directory, at HEAD's code: #1326 read `{"checks":"passed","listCount":9,"inspected":true}`, and #1331 and #1329, whose `inspection` GitHub filed under the workflow `check`, read the same.
location: `apps/desktop/test/pull-request.test.ts`, `apps/desktop/src/shared/protocol-github.ts`, `agentory/threads/1797363384-merge-delegated-cleared-pull-request/changelog.md`, `agentory/threads/1797363384-merge-delegated-cleared-pull-request/gaps.md`
```

### 2. `github.ts` stands at 917 lines and holds the reading of a pull request's checks beside the body composed from the records; the reading of the checks is cut out

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/github.ts:427`, `apps/desktop/src/daemon/github.ts:442`, `apps/desktop/src/daemon/github.ts:493`, `apps/desktop/src/daemon/github.ts:594`, `apps/desktop/src/daemon/pull-request-checks.ts`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at `<root>`; read `apps/desktop/src/daemon/github.ts:1-20`, `:427-594`, `:619-884`; read `apps/desktop/test/pull-request-checks.test.ts:1-8`
```

Why it matters: the command printed "apps/desktop/src/daemon/github.ts: 917 lines, past the guide of 800, and 823 at the merge base with origin/release/v0.9.0." Round 1 read 866 lines at `af8bdd8d6`. Fix pass 1 added the read of the events through `gh api graphql` (`github.ts:446-465`) and the event key of `newestRuns`.

The file holds more than one subject. The first is the person's `gh` and the calls it makes for a pull request: the process, the push, list, create, edit, view, merge and `repo view`. The second is the reading of a `statusCheckRollup` into checks: `PASSING_CONCLUSIONS`, `PENDING_CONTEXTS`, `checkOf`, `startedAt`, `newestRuns`, `LISTED_FIRST`, `checksOf`, `inspectedIn`, and now the event read and its matching. The third is the body composed from the records, which stood at the base: `bodyRecords` through `withShotsSection`.

The second subject has a test file of its own already, `apps/desktop/test/pull-request-checks.test.ts`, whose header names `github.ts` as the file its cases read. `docs/architecture.md` *Overall layout* places a test file beside the source file its cases read, and has a file that holds two subjects split. The plan's `chosen` row *Change `checksOf` and the read of `inspection` in `github.ts`, where they stand* gives this file's growth to the proofer's judgment by this command. The cut falls on the reading of the checks, which holds this work's growth. It takes about 150 lines out and leaves `github.ts` under the guide. The body's composition stood past the guide at the base, and this work does not owe its cut.

```text
Move to a new module apps/desktop/src/daemon/pull-request-checks.ts, beside apps/desktop/test/pull-request-checks.test.ts:
- PASSING_CONCLUSIONS, PENDING_CONTEXTS, checkOf, startedAt, newestRuns, LISTED_FIRST, checksOf and inspectedIn, with their comments;
- the read of the events that viewPullRequest makes today (github.ts:446-465), as one exported function, for example
  `readCheckEvents(cli: GitHubCli, url: string, head: string, rollup: readonly unknown[]): Promise<ReadonlyMap<string, string>>`,
  which calls ghCall from github.ts.
viewPullRequest in github.ts calls readCheckEvents, checksOf and inspectedIn from the new module. That call is wiring.
Each importer of checksOf, inspectedIn, newestRuns or CHECKS_KEPT from "../src/daemon/github" imports from the new module:
`git grep -n -E "checksOf|inspectedIn|newestRuns" -- apps/desktop` lists them.
Rewrite the header comment of github.ts so it no longer names the reading of the checks, and the header of
pull-request-checks.test.ts so it names src/daemon/pull-request-checks.ts.
The docs' `check:` lines name test files and no source file, so none of them moves.
```

```iadd
verdict: fixed 08623f301
answer: The reading of a pull request's checks is cut out of `github.ts` into `apps/desktop/src/daemon/pull-request-checks.ts` as *Scope* item 10 names it: `CHECKS_KEPT`, `PASSING_CONCLUSIONS`, `PENDING_CONTEXTS`, `checkOf`, `startedAt`, `newestRuns`, `LISTED_FIRST`, `checksOf`, `inspectedIn` and the event read as `readCheckEvents`. Behaviour is kept. Two shapes differ from the finding's snippet. `readCheckEvents` takes the call that runs `gh api graphql` as its first parameter in place of `cli`, and `viewPullRequest` passes `(args) => ghCall(cli, "api", "graphql", args)`, so the new module imports nothing from `github.ts` and the two files do not import each other. `isRecord` and `json` moved from `github.ts` to the new `apps/desktop/src/daemon/json-values.ts`, which both files import. The header of `github.ts` no longer names the reading of the checks. Citations moved with the names: the cite of `CHECKS_KEPT` in `daemon-pull-request.ts`, the cite of `newestRuns` in `protocol-github.ts`, and the import and header of `pull-request-checks.test.ts`; `git grep` of the moved names outside the work item's records finds no cite of `github.ts#` for them. `node apps/desktop/scripts/tests-reading.mjs` over the changed paths listed 215 files; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over them ended `208 passed | 7 skipped (215)`, `2013 passed | 13 skipped`, and `pnpm run typecheck` in `apps/desktop` exited 0. The repository declares no lint script and no `Fast checks` key, so no lint run was made. Seam `viewPullRequest` into the new module, broken by `agentic mutate apps/desktop/src/daemon/github.ts` under `test/pull-request.test.ts`: `inspected` made `true`, `inspected` made `false`, `checksOf(rollup, events)` made `checksOf([], events)`, and the event read replaced by an empty map; `4 mutants, 4 red, 0 SURVIVED, 0 with no verdict`. No case is new: the moved units keep the cases of `pull-request-checks.test.ts` and `pull-request.test.ts`, and the frame's signature `readCheckEvents(cli, url, head, rollup)` of *Scope* item 10 is now `readCheckEvents(graphql, url, head, rollup)`, which the orchestrator rewrites in the frame.
location: `apps/desktop/src/daemon/pull-request-checks.ts`, `apps/desktop/src/daemon/json-values.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/test/pull-request-checks.test.ts`
```

### 3. The rule of which run of a check counts stands written twice, in `docs/iadd.md` item 7 and in `docs/architecture.md`, and the frame's two operations write both copies

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:157`, `agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:182`, `docs/architecture.md:426`, `docs/architecture.ko.md:426`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, `<plugin>` being the AgenticSeal plugin's root; executed `git grep -n -F "for the same event" -- docs apps/desktop/src README.md README.ko.md`; read `docs/iadd.md:244`, `docs/architecture.md:426`
```

Why it matters: the chain check printed two notices at the frame. One reads "agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:117  this `to` repeats a passage of `docs/architecture.md`: 2 of its runs of 15 words stand there, one of them "that a later run of the same check by the same workflow for the same"". The other reads "agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:157  this `to` repeats a passage of `docs/iadd.md`: 2 of its runs of 15 words stand there, one of them "that a later run of the same check by the same workflow for the same"". Round 1 printed neither. Fix pass 1 added "for the same event" to both `to` texts, which made the shared run long enough to be named.

Item 7 of `docs/iadd.md` is the home of the conditions of the merge, which run of a check counts among them. The `to` at line 157, applied at `docs/architecture.md:426`, states that rule a second time for the failed-check events, and its Korean pair at line 182 does the same at `docs/architecture.ko.md:426`. The next change of the rule then has two copies to find. Finding 1 is such a change: its clause on an event that is not read has to reach both copies. A person who reads one copy after a change reaches only the other reads the rule wrongly. The search printed `docs/iadd.md:244`, `docs/architecture.md:426` and their Korean pages as the places that state the rule. It is a sample, since a sentence that states the rule in other words escapes it.

The fix keeps item 7 as the one statement and has the paragraph of `docs/architecture.md` cite it. The `to` texts at lines 157 and 182 of `frame/design.md` are the frame's, and the orchestrator rewrites them by a correction row.

```markdown
<!-- docs/architecture.md:426, in place of "A check whose newest run at the pull request's head failed is an event of the work item, and a run that a later run of the same check by the same workflow for the same event replaced is none, which the daemon stores with the pull request:" -->
A check whose newest run at the pull request's head failed is an event of the work item, the newest run read as [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) item 7 reads it, which the daemon stores with the pull request:
```

```markdown
<!-- docs/architecture.ko.md:426, in place of "PR의 head에서 가장 새 실행이 실패한 검사는 작업의 사건이고, 같은 이벤트로 돈 같은 워크플로의 더 늦은 실행이 대신한 같은 검사의 실행은 사건이 아니며, 데몬은 그것을 PR과 함께 저장합니다." -->
PR의 head에서 가장 새 실행이 실패한 검사는 작업의 사건이고, 가장 새 실행은 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 항목 7이 읽는 대로 읽으며, 데몬은 그것을 PR과 함께 저장합니다.
```

```iadd
verdict: fixed 7d979f4ae
answer: The paragraph on failed-check events at `docs/architecture.md:426` now reads the runs of a check as `docs/iadd.md` *What holds for every workflow* item 7 reads them, by a link to it, in place of restating which run counts, and `docs/architecture.ko.md:426` cites the Korean item the same way. The paste-ready wording was read and changed: its clause "which the daemon stores with the pull request" would have followed "item 7 reads it" and hung on the item, so the citation stands inside the subject and the event stays what the daemon stores. Rerun at HEAD of `git grep -n -F "for the same event" -- docs apps/desktop/src README.md README.ko.md` prints no line of `docs/architecture.md`; the lines it prints are named in the close of finding 1. The chain check was not rerun: the notices it printed compare the frame's `to:` texts at `frame/design.md:117` and `:157` with the documents, and those texts, with `:132` and `:182`, are the orchestrator's to rewrite, as the hand-back gives them. The narrow set of the pass: `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 615e1d87b HEAD` printed listed 215 files; in `apps/desktop`, `node scripts/test-in-electron.mjs` ran the 161 files of the layers `logic`, `process`, `daemon` and `pty` (161 passed, 1660 cases), `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` the 54 built-app files (47 passed, 7 skipped by their own gates, 353 cases passed and 13 skipped), `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/pull-request.test.ts`, the one changed file of those layers, passed its 26 cases, and `pnpm run typecheck` exited 0. `OWLERY_TEST_ALONE=1 pnpm --filter @owlery/desktop run screenshots`, owed by the paths of `Check inputs` since the pass changed a comment of `apps/desktop/src/shared/protocol-github.ts`, passed with its shots written to the pass's scratch directory; the change is a comment, so no view changed and no shot is committed. The repository declares no `Fast checks` key, so no such run was made.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a failed `push` run beside a later passing `pull_request` run of one check of one workflow now reads `failed`, with two checks and one failed-check event. Re-running round 1's probe with the events read printed `{"checks":"failed","listCount":2,"events":["test"],...}` (executed). `newestRuns` keys a check by name, workflow name and event (`github.ts:559-562`). The GraphQL read gives the events on a real head: `gh api graphql` with the query of `github.ts:454` against #1331's head listed every check run id of its rollup under a suite whose `workflowRun.event` reads `pull_request`, the posted `inspection` (`.../runs/<id>`) among them (executed). The same close also changed `inspectedIn`, and finding 1 of this round is the regression that change made.

```iadd
confirms: round-1#2
```
What holds: with `if (mine !== turn) turn?.end();` removed from `apps/desktop/src/daemon/daemon-pull-request.ts:544` in the round's clone, the three files of round 1's evidence ran 48 cases, and one failed. That case is the new case at `apps/desktop/test/watch-merge.test.ts:272`, which timed out after 30000 ms waiting for the answer to the press (executed). The line was put back, and `git status` of the clone listed only the probe file.

```iadd
confirms: round-1#3
```
What holds: `README.md:97` and `README.ko.md:97` cite `docs/iadd.md` *What holds for every workflow* item 7, and its Korean page, in place of restating the conditions. Both anchors resolve to the heading at line 234 of each page (read). Round 1's searches, `git grep -n -i "every check GitHub lists" -- README.md README.ko.md` and `grep -n "검사가 모두 통과" README.ko.md`, print nothing (executed). The paragraph names two conditions as examples, both of which item 7 states.

What matched: whether the fix diff does what the issue asks. With finding 1 aside, a failed check of a workflow that runs for two events now holds the merge, stands on the line and returns to the work item as an event. That is the issue's third line, "A failed check stops the merge and returns to the work item". Executed by the probe; read at `github.ts:548-575` and `check-failures.ts`.

What matched: whether what worked before still works, apart from finding 1. The event read is made only where two check runs share a name (`github.ts:448-449`), so a rollup with no repeated name makes no new call (`pull-request.test.ts:163-166`, read). A call that fails is caught and reads no event (`github.ts:462-464`), so `viewPullRequest` throws on nothing new. `readCheckOutput` picks a failed run by its link before its name (`check-output.ts:100-102`), so where two runs of one name both stand, the failed run's output is the one read (read). The new `base-<n>` and `running-<n>` files of `mergeGh` change only what the stand-in answers in the cases that write them (read).

What matched: whether the tests protect the fix. The seams the fix diff touches are `viewPullRequest` into `checksOf` and into `inspectedIn` (the events passed), `viewPullRequest` into `ghCall` for `gh api graphql`, and its call of `repositoryOf` in `check-output.ts`, a file the diff does not change. Fix pass 1 claims a break of each of the first two, red in the case of `pull-request.test.ts:153`. The case at `pull-request.test.ts:162` asserts the call's `--hostname`, owner and name, which `repositoryOf` gives. The round re-ran round 1's break of the turn's end (executed).

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed the three lines round 1 judged. The fix diff changes none of these cases, and the round judged each again:

- `paired bodies` groups `apps/desktop/test/merge-method.test.ts:90` with seven cases of other files. The case stands: it alone pins `branchPath`'s path for a branch with a slash and for characters a path would read otherwise. The group shares only the shape of two short assertions.
- `paired titles equal` pairs `apps/desktop/test/base-tip.test.ts:49` with `apps/desktop/test/head-runs.test.ts:86`. Both stand: each holds the failure path of its own module's read, `readBaseTip` and `readHeadRuns`, with a different sentence, and a break of either module fails only its own case.
- `unreached export` names `GH_CALLS` in `apps/desktop/test/chain-run.ts:145`. It stands: the export was there at the base, and the file's own `callKind` takes its type.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` named `apps/desktop/src/daemon/github.ts` alone, and finding 2 is the round's line for it. `apps/desktop/src/daemon/daemon-pull-request.ts` stays at 751 lines.

## Nits

| What differs | Location |
|---|---|
| H2, G16, *Operational impact* and the correction row of H2 on the GraphQL call say the call is made where two entries hold one name and one workflow. `viewPullRequest` makes it where two check runs share a name, whatever their workflows (`github.ts:448-449`). The changelog says "two runs of one name", as the code does. The extra calls change no result. | `agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:106` |
| The same difference in *Operational impact*. | `agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified` here. The round ran only its probe and the break of round 1's finding 2. The broad gate is owed after the rounds settle. | `agentory/config.json` `Broad gate` | the orchestrator |
| Whether GitHub files the check run `inspection` that a workflow posts under a check suite whose workflow run's event reads `pull_request` on every head, as on #1331. A suite with no workflow run gives its check runs no event, and finding 1's path is then reached with the call answered. | `apps/desktop/src/daemon/github.ts:456-461` | the orchestrator |

## Probes

`<clone>` below is the round's `git clone --no-local` of the worktree at `c9352a5e5`, under the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in. The runner reaches vitest by its path in `node_modules` and not through a script of `.bin`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_918_round2.test.ts` in `<clone>/apps/desktop`, a probe with three cases: round 1's probe again with the events `push` and `pull_request` read; `inspectedIn` and `checksOf` on an earlier `SUCCESS` and a later `NEUTRAL` or `SKIPPED` of `inspection`, with both events read, none, and one; and `viewPullRequest` on that rollup with a stand-in `gh` whose `api` call exits 1, and one whose call answers | first run: exit 1. The first two cases printed `PROBE finding1 {"checks":"failed","listCount":2,"events":["test"],"runs":{"ended":false,"reason":"failed",...}}` and `PROBE inspectedIn {"NEUTRAL read":{"inspected":false,"checks":"passed"},"NEUTRAL unread":{"inspected":true,"checks":"passed"},"NEUTRAL one unread":{"inspected":true,"checks":"passed"},"SKIPPED read":{"inspected":false,"checks":"passed"},"SKIPPED unread":{"inspected":true,"checks":"passed"},"SKIPPED one unread":{"inspected":true,"checks":"passed"}}`. The third case failed on the file's `// layer: logic` header, which refuses a case that starts a process. |
| the same command with `-t "viewPullRequest"`, after the probe's header was changed to `// layer: process` through the `Edit` tool | exit 0; printed `PROBE view {"callFails":{"checks":"passed","listCount":2,"inspected":true},"callAnswers":{"checks":"passed","listCount":1,"inspected":false}}` |
| `node scripts/test-in-electron.mjs test/watch-merge.test.ts test/chain-pull-request.test.ts test/daemon-merge-pull-request.test.ts` in `<clone>/apps/desktop`, with `if (mine !== turn) turn?.end();` removed from `src/daemon/daemon-pull-request.ts` through the `Edit` tool and put back after the run | exit 1; 3 files, 48 cases, 47 passed; the one failure is `watch-merge.test.ts` "ends the turn of the base the store named once the read takes the base GitHub names, ...", "timed out after 30000 ms waiting for the answer to the request 1, a `mergePullRequest`" |
| `gh pr view <n> --json statusCheckRollup` for #1326, #1328, #1329, #1330, #1331 and #1196, the entries named `inspection` | one each, `SUCCESS`; `workflowName` `inspection` on #1326 and #1328, `check` on #1329, #1330, #1331 and #1196 |
| `gh api graphql` with `owner`, `name`, `oid` set to #1331's head and the query of `github.ts:454` | two suites, each `workflowRun.event` `pull_request`; their check run ids are the ids every `detailsUrl` of #1331's rollup ends in, the posted `inspection`'s `152974251411` among them |
| `git merge-tree --write-tree HEAD origin/release/v0.9.0` in `<root>` | exit 0 |
