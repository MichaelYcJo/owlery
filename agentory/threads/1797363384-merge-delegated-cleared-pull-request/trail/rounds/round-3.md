# Review round 3: 1797363384-merge-delegated-cleared-pull-request

```iadd
target: 440aab807, fixes c9352a5e5..440aab807
```

This is a verifying round over fix passes 2 and 3. It opened `trail/rounds/round-2.md` first. Then it read issue #918 with `gh issue view 918` and `gh issue view 918 --comments`, and `routing.md`. It reviewed the fix diff `c9352a5e5..440aab807` under `apps/` and `docs/`, and the code that diff calls, and reached its stage 1 answers before it opened the frame and the other records at `440aab807`. `git fetch origin` reads `origin/release/v0.9.0` at `439300dd4`, as round 2 read it, and the range holds no merge of the base.

Carried, not re-established: fix pass 2's `agentic red` and `agentic mutate` runs of `inspectedIn` and of the seam `viewPullRequest` into it, and fix pass 3's four breaks of the seam `viewPullRequest` into `pull-request-checks.ts`. The round read each as a claim against the cases it names. It re-ran the `evidence: executed` lines of round 2's findings: the probe of finding 1, written again from its `## Probes` row against the new signatures, `file-sizes-notice` for finding 2, and the chain check and the search for finding 3.

## Findings

### 1. An earlier `FAILURE` of `inspection` beside its later `SUCCESS` reads the checks failed and raises a failed-check event, while the same read finds the head inspected

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-checks.ts:71-97`, `apps/desktop/src/shared/protocol-github.ts:50`, `apps/desktop/test/pull-request-checks.test.ts`, `apps/desktop/test/pull-request.test.ts:163`, `agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:107`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_918_round3.test.ts` in apps/desktop of the round's clone (see `## Probes`); executed `git grep -n -F 'under that name alone' -- docs apps README.md README.ko.md agentory/threads/1797363384-merge-delegated-cleared-pull-request`, `git grep -n -F '이름만으로' -- docs apps agentory/threads/1797363384-merge-delegated-cleared-pull-request` and `git grep -n -F 'by its name alone' -- docs apps`; read `apps/desktop/src/daemon/pull-request-checks.ts:71-97`, `:111-117`, `:134-137`, `docs/iadd.md:244`, `docs/architecture.md:426`
recurs: round-2#1
```

Why it matters: fix pass 2 wrote into `docs/iadd.md` item 7 that "Owlery reads the check `inspection` by its newest run under that name alone, whatever workflow and event GitHub files the run under". The same sentence stands in `docs/iadd.ko.md:244`, in the `to:` texts at `frame/design.md:118` and `:133`, and in the changelog. Fix pass 2 also has `docs/architecture.md:426` read a failed check's runs "as item 7 reads them". `inspectedIn` (`pull-request-checks.ts:134`) now reads `inspection` that way. `checksOf` does not: it reads the runs that `newestRuns` keeps (`:71`), and `newestRuns` keys `inspection` like any other check, by name, workflow name and event (`:73`, `:82-85`). It keeps every run of a check whose event it did not read.

So an earlier `FAILURE` of `inspection` stays beside a later `SUCCESS` in two cases. The first is where GitHub filed the two posts under two workflows' suites, with every event read. The second is where the event read failed. The probe shows both. `checksOf` reads `{"checks":"failed","listCount":2}`, `failuresAfter` raises the event `["inspection"]`, and `inspectedIn` reads `true`. Through `viewPullRequest` with the events answered, the first case reads `{"checks":"failed","listCount":2,"inspected":true}`. One read of one head then calls `inspection` both failed and passed. The line names `inspection` as failed. The window raises a notification for it. `mergeOwed` holds the merge although the newest run of every check passed, which item 7 says lets the merge go on. That lasts until the head moves, or, in the second case, until the event read answers again.

The check posts `FAILURE` and then `SUCCESS` at one head where its first run could not run (`chain_check.py#judged_outcome`, `COULD_NOT_RUN_TITLE`) and a rerun or an `edited` event posts again. The round did not see two posts at one head. Of the 60 newest pull requests, no head holds two check runs named `inspection` (see `## Probes`), so how often this happens is not measured. The probe shows the result where it happens.

The behaviour stood at round 2's target. There `inspectedIn` and `checksOf` both read `newestRuns`, and round 2's finding 1 named the two workflows' suites for `inspectedIn` alone. So this finding takes no `regression:` or `reopens:` line. It stands in `newestRuns`, which round 2's finding 1 also named (`github.ts:557` at `c9352a5e5`), so it takes `recurs: round-2#1`. The frame told the build to do this: H2 (`frame/design.md:107`, as the correction row of 2026-12-16 on round 2's finding 1 rewrote it) reads `checks`, `list` and `listCount` from runs keyed by name, workflow and event, and only "whether the head is inspected" by the name alone. The orchestrator owes a correction row for H2.

The other fix would narrow item 7's sentence to the inspected condition. That leaves the person a failed `inspection` and a notification while the daemon reads the head inspected, so the snippet changes the code. It changes how `newestRuns` keys one check, so the grounds list what the replaced lines handle for a `CheckRun` named `inspection`. They key it by name, workflow name and event. Where its event is read, they drop every run of that key but the one that began last, a run not begun being the newest and the one listed later winning a tie. Where the event of any run of that name and workflow is not read, they keep every run. The snippet keeps the ordering, the tie and the run not begun. It deliberately drops two items: the split by workflow or event, and the keep-everything rule where an event is unread, for `inspection` alone. Every other check, and every status context, is read as before.

The searches printed `docs/iadd.md:244`, `docs/iadd.ko.md:244`, `frame/design.md:107`, `:118`, `:133`, `frame/plan.md:79`, the changelog's line 6, `github.ts:387`, `pull-request-checks.ts:122` and the case title at `pull-request-checks.test.ts:136`. Each of them states the rule the snippet makes true of the checks too, so none changes. A search on wording is a sample, and a sentence that states the rule in other words escapes it. The fix pass owes the docstrings of `newestRuns` and `checksOf` and the comment at `protocol-github.ts:50`, which state the keying.

```ts
// apps/desktop/src/daemon/pull-request-checks.ts, in newestRuns, in place of checkOfRun and keyOf.
// Add to the docstring: "The runs of `INSPECTION_CHECK` are runs of one check by
// that name alone, whatever their workflow and event and whether or not
// `events` gives them one, as `inspectedIn` reads them, so the checks, the
// line and the failed-check events count its newest post alone."
/** The check a `CheckRun` entry is a run of, by its name and its workflow's, or by its name alone for `INSPECTION_CHECK`, or null for an entry that is none. */
const checkOfRun = (entry: unknown): string | null => (isRecord(entry) && entry.__typename === "CheckRun" && typeof entry.name === "string" ? JSON.stringify(entry.name === INSPECTION_CHECK ? [entry.name] : [entry.name, typeof entry.workflowName === "string" ? entry.workflowName : ""]) : null);
// eventOf and unread stay as they are.
/** The key of the runs of one check for one event, or of `INSPECTION_CHECK` whatever its event, or null for an entry that stays whatever stands beside it. */
const keyOf = (entry: unknown): string | null => {
  const check = checkOfRun(entry);
  if (check === null) return null;
  if (isRecord(entry) && entry.name === INSPECTION_CHECK) return check;
  return unread.has(check) ? null : JSON.stringify([check, eventOf(entry)]);
};
```

```ts
// apps/desktop/test/pull-request-checks.test.ts, after the case "reads the newest post of inspection by its name alone":
it("counts the check inspection in the checks by its newest post alone too, whichever workflow and event GitHub filed each post under, and whether or not the events were read (A4)", () => {
  const posts = [inspection("FAILURE", "2026-12-15T14:00:00Z", 1, "COMPLETED", "check"), inspection("SUCCESS", "2026-12-15T15:00:00Z", 2)];
  const read = checksOf(posts, new Map([["1", "pull_request"], ["2", "pull_request"]]));
  expect([read.checks, read.listCount], "two workflows").toEqual(["passed", 1]);
  expect([checksOf(posts, NONE).checks, checksOf(posts, NONE).listCount], "no event read").toEqual(["passed", 1]);
  expect(checksOf([inspection("SUCCESS", "2026-12-15T14:00:00Z", 1, "COMPLETED", "check"), inspection("FAILURE", "2026-12-15T15:00:00Z", 2)], NONE).checks, "a later FAILURE").toBe("failed");
});

// apps/desktop/test/pull-request.test.ts:163, the "no event read" line: the two posts of inspection count as one.
expect([unread.listCount, unread.inspected], "no event read").toEqual([1, false]);
```

```ts
// apps/desktop/src/shared/protocol-github.ts:50
/** How many checks GitHub listed in all, a run that a later run of the same check by the same workflow for the same event replaced not counted where Owlery read the event of each run of that check, and of the check `inspection` its newest run alone (`daemon/pull-request-checks.ts#newestRuns`). */
```

Shown red as contract rule 15 has it: the new case fails against `440aab807` on "two workflows", since the probe printed `"checks":"failed","listCount":2` there.

```iadd
verdict: deferred #1333
answer: The finding stands at the third finding of the chain round-1#1, round-2#1, round-3#1, so under CLAUDE.md *Review* the fix passes from this round take open `must` findings alone; the orchestrator filed #1333 with the probe's result, the cause in `newestRuns`, and the fix and case this round proposes.
location: `apps/desktop/src/daemon/pull-request-checks.ts`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `inspectedIn` (`pull-request-checks.ts:134-137`) reads the newest `CheckRun` named `inspection` over the whole rollup, by `startedAt`, the later-listed of two that began together, and a run not begun as the newest. It takes no events. The probe at the target printed `inspected: false` for an earlier `SUCCESS` beside a later `NEUTRAL` or `SKIPPED`, with the events read, with none read, and with the posts under two workflows (executed). Through `viewPullRequest` with a `gh api` that exits 1, the same rollup reads `{"checks":"passed","listCount":2,"inspected":false}`, where round 2 read `inspected: true` (executed). The class the close lists stands in cases: the A4 case with `IN_PROGRESS SUCCESS` (`pull-request-checks.test.ts:128`), the not-begun case (`:141-146`), the status-context case (`:148-154`), the two-workflows case (`:136-139`), and "no event read" and "two events" through `viewPullRequest` (`pull-request.test.ts:161-164`) (read). Finding 1 of this round stands in `newestRuns`, which `inspectedIn` no longer reads.

```iadd
confirms: round-2#2
```
What holds: the reading of the checks stands in `apps/desktop/src/daemon/pull-request-checks.ts`, as *Scope* item 10 places it, and `github.ts` holds 772 lines. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` names no file (executed). A `diff` of the moved lines from `PASSING_CONCLUSIONS` to `LISTED_FIRST`, `github.ts` at `c9352a5e5` against `pull-request-checks.ts` at the target, differs in one docstring word (executed). `checksOf` and `inspectedIn` are moved whole, and `readCheckEvents` differs only in its call of `gh`, now its `graphql` argument, and in `head`. No import cycle stands: `pull-request-checks.ts` imports `chain/pull-request.ts`, `check-output.ts` and `json-values.ts`, and none of them, nor `gate.ts`, `hooks.ts` or `pty.ts`, imports `github.ts` (read). `git grep -n -E 'github(\.ts)?#(checksOf|inspectedIn|newestRuns|CHECKS_KEPT|checkOf|startedAt|LISTED_FIRST|PASSING_CONCLUSIONS|PENDING_CONTEXTS|isRecord|json|readCheckEvents)'` finds a cite only in `trail/phases/phase-1.md`, a record of the build (executed). `github.ts` keeps the wiring alone in `viewPullRequest` (`github.ts:424-428`).

```iadd
confirms: round-2#3
```
What holds: `docs/architecture.md:426` and `docs/architecture.ko.md:426` read a failed check's runs as item 7 reads them, by a link to it, and state no rule of their own. `git grep -n -F "for the same event" -- docs apps/desktop/src README.md README.ko.md` prints `pull-request-checks.ts:62`, `protocol-github.ts:50` and `docs/iadd.md:244`, and the Korean search prints `docs/iadd.ko.md:244` alone (executed). The chain check names no `to` of `frame/design.md` as repeating a passage (executed), and each `to:` of `## Rule changes` stands verbatim in its file (executed, by `grep -F` of each).

What matched: whether the fix diff does what the issue asks. With finding 1 aside, a pull request whose newest `inspection` judged nothing reads not inspected, and its merge holds, whatever workflow or event GitHub filed it under and whether the event read answered. That is the second line of the issue's *Done when*, "once the inspection is cleared at its head". Executed by the probe; read at `pull-request-checks.ts:134-137` and `chain/pull-request.ts#mergeOwed`.

What matched: whether what worked before still works. Fix pass 3 is a move: the moved bodies are the lines `github.ts` held at `c9352a5e5`, as the diff above shows. `viewPullRequest` returns the same fields. Fix pass 2 changed `inspectedIn` alone among the units, and the docs. Read at `github.ts:419-429`, `pull-request-checks.ts`, `json-values.ts`.

What matched: whether the tests protect the fix. The seams the fix diff touches are these: `viewPullRequest` into `readCheckEvents`, `inspectedIn` and `checksOf`; `readCheckEvents` into `ghCall` through its `graphql` argument and into `check-output.ts#repositoryOf`; both modules into `json-values.ts`. Fix pass 3 claims a break of the first three, red. The case at `pull-request.test.ts:177-179` asserts the call's `api graphql`, `--hostname`, owner, name and `oid=<head>`, so a break of the argument or of `repositoryOf` fails there. `json-values.ts` is a move whose two units every case of both modules reads. The round ran no break of its own (read).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.9.0.", so no file takes a line here.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed the three lines round 2 judged. The fix diff changes none of their cases, and the round judged each again:

- `paired bodies` groups `apps/desktop/test/merge-method.test.ts:90` with six cases of five other files. The case stands. It alone pins `branchPath`'s path for a branch with a slash and for characters a path would read otherwise. The group shares only the shape of two short assertions.
- `paired titles equal` pairs `apps/desktop/test/base-tip.test.ts:49` with `apps/desktop/test/head-runs.test.ts:86`. Both stand. Each holds the failure path of its own module's read, `readBaseTip` and `readHeadRuns`, with a different sentence, and a break of either module fails only its own case.
- `unreached export` names `GH_CALLS` in `apps/desktop/test/chain-run.ts:145`. It stands. The export stood at the base, and the file's own `callKind` and the stand-in's `answer` and `release` take its type.

The cases fix pass 2 added were read against the cases of `inspectedIn` and of `viewPullRequest`. Each covers a path no earlier case did. The two-workflows case covers posts under two workflow names. The not-begun case covers `inspectedIn`'s own `startedAt` order, which the cases of `checksOf` do not reach. The status-context case covers a `FAILURE` context, a context of another name, a context beside a newer `NEUTRAL` run, and an entry that is no record. The added lines of the A3 and A4 case of `pull-request.test.ts` cover a failed event read and two events through `viewPullRequest`. Line 150 repeats for `PENDING` what `pull-request.test.ts:137` asserts through `viewPullRequest`, inside a case that holds more.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified` here. The round ran its probe alone, and no break. The broad gate is owed after the rounds settle. | `agentory/config.json` `Broad gate` | the orchestrator |
| Whether GitHub files two posts of `inspection` at one head under two workflows' suites. Round 2 inferred it from posts on different pull requests. No head of the newest 60 pull requests holds two posts, so the round saw no case of it. It decides how often finding 1's first case comes. | `apps/desktop/src/daemon/pull-request-checks.ts:73` | the orchestrator |
| Whether a status context named `inspection` at `SUCCESS` should read the head inspected beside a newer check run of `inspection` that concluded `NEUTRAL`. The code reads it so, and the case at `pull-request-checks.test.ts:152` pins it. Item 7's new sentence names the newest run and says nothing of a commit status, and Owlery's check posts check runs alone (`chain_check.py#post`). `mergeOwed` also needs the records' inspection cleared at the head. | `apps/desktop/src/daemon/pull-request-checks.ts:136` | the orchestrator |

## Probes

`<clone>` below is the round's `git clone --no-local` of the worktree, checked out at `440aab807` under the round's scratch directory. The worktree's `node_modules` and `apps/desktop/node_modules` were copied in, since the manifests do not differ between the target and the worktree's HEAD.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_918_round3.test.ts` in `<clone>/apps/desktop`, a probe with three cases: round 2's finding 1 probe with `inspectedIn` taking no events, for an earlier `SUCCESS` and a later `NEUTRAL` or `SKIPPED` with the events read, none read, and the posts under two workflows; `checksOf`, `failuresAfter` and `inspectedIn` on an earlier `FAILURE` under the workflow `check` and a later `SUCCESS` under `inspection` with the events read, and on the two under one workflow with no event read; and `viewPullRequest` on those rollups with a stand-in `gh` whose `api` call exits 1 or answers | exit 0, 3 cases passed. It printed `PROBE r2f1 {"NEUTRAL read":{"inspected":false,"checks":"passed"},"NEUTRAL unread":{"inspected":false,"checks":"passed"},"NEUTRAL two workflows":{"inspected":false,"checks":"passed"},"SKIPPED read":{...same...},...}`, `PROBE failure-then-success {"twoWorkflows":{"inspected":true,"checks":"failed","listCount":2,"events":["inspection"]},"unread":{"inspected":true,"checks":"failed","listCount":2,"events":["inspection"]}}` and `PROBE view {"callFails":{"checks":"passed","listCount":2,"inspected":false},"callAnswers":{"checks":"passed","listCount":1,"inspected":false},"failureThenSuccessTwoWorkflows":{"checks":"failed","listCount":2,"inspected":true}}` |
| For each of the 60 newest pull requests by `gh pr list --state all --limit 60`, `gh api 'repos/{owner}/{repo}/commits/<head>/check-runs?check_name=inspection'` | no head holds more than one check run named `inspection` |
| `gh api 'repos/{owner}/{repo}/commits/<head>/check-runs?check_name=inspection'` and `gh pr view <n> --json statusCheckRollup` for #1326, #1328, #1329, #1330, #1331 and #1332 | one post each, `success`. The rollup's `workflowName` is `inspection` on #1326 and #1328, and `check` on #1329, #1330, #1331 and #1332 |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, `<plugin>` being the AgenticSeal plugin's root, before this record | exit 0. It named round 2's three closes and the target as owing a verifying round, and the gate record and the inspection as absent. It printed no notice at `frame/design.md` and no `File length` line |
