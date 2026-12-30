# Review round 1: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: 0b47a31d72284e93fb333c5976bbcbb2c29410fb against origin/release/next
```

The round reviews phases 1 and 2. Phase 3 comes in a later pull request, and that it is not built is no finding.

## Findings

### 1. The wait ends at 0 where the workflow `check` never ran on the commit

```aicd
severity: must
kind: unforeseen defect
location: `scripts/checks-wait.mjs:255`, `scripts/checks-wait.mjs:79`, `CLAUDE.md:25`, `apps/desktop/test/checks-wait.test.ts`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md:23`
evidence: executed `node scripts/checks-wait.mjs 1505 a5930cc3881d76fa3521df43e0e6de42ecc31a22 --until 2026-12-29T00:00:00Z --repo MichaelYcJo/owlery`; the same on #1511 and #1512 at d2e910875634eebea28438980295e91626ebff46; probe 1, scenario 1
```

Why it matters: the second *Done when* item of #2128 reads "the wait passes only once the list holds `check` and `inspection`, or the names a repository gives it". The command asks for neither. On the three real pull requests of the evidence line GitHub ran `inspection` alone, and the command printed "every check passed" and ended at 0 with no line for `check`.

How one comes to it: `.github/workflows/check.yml` starts on `opened`, `synchronize` and `reopened`, for a base of `main` or `release/**`. `.github/workflows/owlery-inspection.yml` starts on `edited` too, for any base. So a pull request that was opened onto another work item's branch, and then given the base `release/next`, holds a run of `inspection` and none of `check` until its next push. A merge that stands on the wait then goes in on checks that never ran, which is the harm the issue names. The frame says that the ruleset of the release branches requires `inspection` alone. No pull request of this repository has had its base changed so far (probe 4), so the state is open and has not been met.

The frame dropped the names because somebody has to keep the list (`frame/grounding.md` *Alternatives dropped*, first row). That is no ground against a *Done when* item. The names can stand in the one command `CLAUDE.md` gives, and a name that no longer exists ends the wait at its bound with a line that says so. The rows of `frame/design.md` *Cases left out* quote the issue as "The wait passes only once the list holds the checks of the workflows that run on the pull request". The issue holds no such sentence and was never edited (probe 4), so whoever reads the item from the frame reads another one.

The fix below was tried in the round's clone: scenario 1 then ends at 3 with "GitHub listed no check check", #1505 the same, #2177 still ends at 0, and the standing 57 cases pass. The alternative to the fix is an answer of the owner's that takes the item as the workflow runs answer it, quoted in `routing.md` or `frame/questions.md`.

```js
// parse(): beside `let repo;`
/** @type {string[]} */
const awaited = [];
// the options' branch
if (arg === "--until" || arg === "--repo" || arg === "--check") {
  const value = argv[at + 1];
  if (value === undefined || value.startsWith("--")) throw new Refusal(`${arg} needs a value.`);
  if (arg === "--until") until = value;
  else if (arg === "--check") awaited.push(value);
  else repo = value;
  at += 1;
}
// what parse() returns gains `awaited`

/** The checks the arguments name that the read did not list. @param {Check[]} listed @param {string[]} awaited */
const unlisted = (listed, awaited) => awaited.filter((name) => !listed.some((check) => check.name === name));

// decide(listed, runs, awaited), after the line that asks for a pending check
if (unlisted(listed, awaited).length > 0) return null;

// stoodOn(listed, runs, awaited), before its return
const missing = unlisted(listed, awaited);
if (listed.length > 0 && missing.length > 0) said.push(`GitHub listed no check ${missing.join(" and none ")}`);

// main() gives given.awaited to both.
// CLAUDE.md:25, the command:
//   node scripts/checks-wait.mjs <pull request> <commit> --until <the run's end> --check check --check inspection
//   and, after its end at 0: "and each check `--check` names is listed. A wait on a pull request whose base is
//   neither `main` nor a release branch names `inspection` alone, since GitHub runs `check` for no other base."
// The usage line and the paragraph on the exits at the top of the script, and H1 of frame/design.md, say the same.
// Cases: a green list without a named check goes on, and ends at 3 naming it; with it, the wait ends at 0;
// --check with no value ends at 2.
```

```aicd
verdict: fixed d6ee9cb55
answer: `--check <name>` is repeatable and each name is a check the wait passes only with a pass of. Without one the command ends at 2 and says what to give, since its only standing caller is the command `CLAUDE.md` gives. A name GitHub does not list holds the wait to its bound, and the first line names it. A name listed and skipped, with nothing left to run, ends the wait at 1, since a skipped check judged nothing and the daemon's merges hold for one too. The paste-ready fix had neither of the last two. `CLAUDE.md` gives both names, and `inspection` alone for a base that `check` does not run for. The frame's *Cases left out*, *Scope* item 1, H1, A6, A7 and the new A23, the rows of `frame/plan.md` *Alternatives considered* and the dropped alternative of `frame/grounding.md` follow in 4d7e0c414. Run again on the real answers: #1505, #1511 and #1512 end at 3, "GitHub did not list on the commit: check", and #2177 ends at 0. Each unit was broken alone, and a case was red on it: the hold on a name that is not listed, the end at 1, another check of the same name that passed, the refusal, and the line that names what is missing. No mutant survived. Cases that drive another program: none in `apps/desktop/test/checks-wait.test.ts`: the command, run to its end by `spawnSync` before any read, and its stand-in for `gh`
location: `scripts/checks-wait.mjs`, `CLAUDE.md:25`, `apps/desktop/test/checks-wait.test.ts`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md`
```

### 2. The wait ends at 0 while a workflow run of the commit is still going, where another pull request stands on the same commit

```aicd
severity: should
kind: unforeseen defect
location: `scripts/checks-wait.mjs:191`, `CLAUDE.md:25`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md:30`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md:61`
evidence: executed probe 1, scenario 4, at the target and over the fix; `git grep -n -F 'only the newest' -- scripts agentory/threads/1798580923-the-wait-on-checks-knows-every-check`
```

Why it matters: `workflowRuns` keeps one run for each workflow and event, the newest. Two pull requests on one commit have a run of `check` each, and `check.yml` puts them in two concurrency groups, so neither cancels the other. Where the other pull request's run began later and has passed, this one's run is dropped while it still goes, and the wait ends at 0 before its last check is listed. That is the harm of #2128. `gaps.md` names the state as a limit, and `CLAUDE.md` now says that at exit 0 "no workflow run of the commit has still to end", which is false there. It has happened here with probe pull requests: #1511 and #1512 stood on one commit. No commit of the newest 1000 runs on pull requests holds two runs of `check` (probe 3), so it is rare.

The fix keeps each run that has not ended, whichever attempt or pull request it is of, as `apps/desktop/src/daemon/head-runs.ts#runUnended` already reads them. An older run that a newer one replaces is cancelled by the workflow's concurrency group, so it holds the wait for seconds. The fix was tried in the clone: scenario 4 ends at 3 naming the run, and the standing 57 cases pass. A failed run that the other pull request's newer run hides (scenario 5) stays hidden: GitHub's answer does not say which pull request started a run, and gh's list hides the check too. That part stays a limit of `gaps.md`, whose row names the check still to come and not this failure.

```js
// workflowRuns(), beside `const newest = new Map();`
/** @type {Run[]} The runs that have not ended, an older one of a workflow among them, since it may be another pull request's of the commit. */
const going = [];
// in the loop, once `run` is made
if (unended(run)) going.push(run);
// the return
return [...new Set([...newest.values(), ...going])];

// The function's comment, the last paragraph of the file's top comment, H1 of frame/design.md ("only the newest
// counts"), the row of gaps.md and the two sentences of changelog.md then say: of the runs that ended, only the newest
// of a workflow for an event counts, and each run that has not ended holds the wait.
// Case: the older run in_progress, the newer one passed, a green list: exit 3 at the bound, naming the older run.
```

```aicd
verdict: fixed d6ee9cb55
answer: `scripts/checks-wait.mjs#workflowRuns` keeps each older run that still runs beside the newest of its workflow and event, as the paste-ready fix has it. An older run that waits for an approval behind a newer one does not count, as before. What GitHub's answer cannot tell, a failed run behind the other pull request's newer passed one, is the first row of `gaps.md` *Not done*, and `CLAUDE.md` says "no workflow run the command counts". The finding's search for 'only the newest' prints `frame/plan.md`, the row on a run that ended without passing, which now speaks of ended runs alone. The daemon's merges still judge by the newest run alone, which this work item leaves as framed. The case of the older run that goes on was red without the line that keeps it, and other cases where every older run was kept or a run stood twice. No mutant survived. Cases that drive another program: none in `apps/desktop/test/checks-wait.test.ts`: the command, run to its end by `spawnSync` before any read, and its stand-in for `gh`
location: `scripts/checks-wait.mjs`, `CLAUDE.md:25`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md`
```

### 3. The rule on a phase's built-app files leaves out the one standing file whose failure a first gate found

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:181`, `docs/testing.ko.md:181`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/trail/phases/phase-2.md:8`
evidence: executed probe 5; `git show 5ef761397 -- apps/desktop/src/renderer apps/desktop/test/settings-budgets.test.ts`
```

Why it matters: `frame/grounding.md` F12 counts two first gates that found a failure of the work's own in a built-app file. One was in a file that the work had added. The other was `settings-budgets.test.ts`, in the work of #1898. That work changed no element of the Settings dialog: its diff of the window's code is comments, and the daemon began to say in the status line that it had kept `budgets.json` aside, and to write the file again. A phase that follows the rule's text searches what the view draws. The words of that notice find `role-bundle-app` alone, and `could not read|storeNotice` finds three files. The status line's id finds 29, and the rule sends a phase away from such a name to the part that changed. None of the narrow searches names `settings-budgets.test.ts`.

`trail/phases/phase-2.md` says the rule finds that file, by `app-settings-dialog|app-settings-budget`. Those are the names the failing case opens the dialog by, and not a name of what the change touched, so the trial started from the answer.

What it costs: a defect of this kind is found after the rounds, with one fix, one later gate and the round that reads it. The plan accepts that for "a view through code far from it". Here a short search closes it: the case writes the data file itself, so the file's name or its constant finds it. `budgets\.json|BUDGETS_FILE` at that commit gives two built-app files, `settings-budgets.test.ts` one of them. The names of seven of the daemon's data files together, with every constant that ends in `_FILE`, give 31 of the 76 files that stood then, so the addition stays a narrowing in that wide use too.

```text
docs/testing.md:181, after the sentence that ends "and the name of each constant that holds such words.":

Where the change stands in what the daemon reads, keeps or sends, and a view shows it, the search takes the name of the data file or the message too, and of the constant that holds it, such as `budgets\.json|BUDGETS_FILE`, since a case writes the file that the view is drawn from.

docs/testing.ko.md:181, after the sentence that ends "그 이름도 넣습니다.":

데몬이 읽거나 간직하거나 보내는 것을 바꾸었고 그것을 화면이 보여 주면, 그 데이터 파일이나 메시지의 이름과 그것을 담은 상수의 이름도 넣습니다. 이를테면 `budgets\.json|BUDGETS_FILE`입니다. 테스트가 화면이 그릴 파일을 직접 쓰기 때문입니다.
```

```aicd
verdict: fixed eb6cdec74
answer: One sentence in both editions of `docs/testing.md`: for a change in what the daemon reads, keeps or sends that a view shows, the search also takes the name of the data file or the message and of its constant. At the parent of 5ef761397 `git grep -lE 'budgets\.json|BUDGETS_FILE' -- apps/desktop/test` finds two built-app files, `apps/desktop/test/settings-budgets.test.ts` among them. `trail/phases/phase-2.md:8` now says that its search used the names of the failed case, and which names find the file from the change.
```

### 4. Two cases of the wait fail where the stand-in for `gh` answers 2 s late

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/checks-wait.test.ts:283`, `apps/desktop/test/checks-wait.test.ts:315`
evidence: executed probe 6
```

Why it matters: "ends at the bound with 3 and lists each check of its last read" needs four starts of the stand-in within 4 s, and "ends at the bound with the call of the workflow runs still out" needs one within 3 s. With each answer 2 s late both fail: the first reads "no read completed", the second notes the call for the head alone. The comment of the first says that 4 s leaves the room `docs/testing.md` *Waits* records. That room is 8.57 times the largest reading. Four calls took up to 835 ms on this machine beside other work, so the room asks for about 7 s. A case that fails on a loaded machine alone costs a rerun of the gate, and the second is new. The base's form of the first gave 3 s for three calls.

The first case needs no race: with a bound already past, the command gives its first read 20 s and then ends at 3 with the read's lines. That a call still out ends with the wait is the fact of the case below it. The mended case was tried in the clone with the 2 s delay and passes. The second case's change below was not run.

```ts
// line 283, in place of the bound 4 s away and the call that hangs; the comment above it goes
const ran = wait(on(PAST()), reads(listing(check("pass", "changes"), check("pending", "app", ""))));
// line 287, the calls
expect(ran.calls).toEqual(READ);

// line 317, in place of the exact calls: a machine that starts one program in 3 s or more never reaches the second call,
// and the wait must end the same way there. A deadline that the call does not take still fails the case, at the limit of `wait`.
expect(ran.calls[0]).toBe(VIEW);
```

```aicd
verdict: fixed d6ee9cb55
answer: The first case takes a bound a minute gone and one whole read, so it races nothing. The second keeps its bound of 3 s, since the bound is its fact, and says only that no call after the runs was made, which holds however late an answer comes. With each call of the stand-in 2 s late the seven cases of the bound pass. The file had 56.4 s of its 60 s in the round. The stand-in for `gh` started Node at each call, four times a read, and it is a shell script alone now: 21.7 s for the file on the busy machine, 20.0 s with the starts slowed, where it had taken 50.0 s just before with the same 59 cases and the old stand-in. Cases that shared one read of the command were joined, and what the old stand-in handled stands: an answer or a list taken in turn with the last one repeating (the cases of two reads), an answer on stderr and an exit code (#329's cases), a call that never answers (the two cases above), a call with no answer, which exits 97 (the case of the other repository, whose calls are named one by one), and the note of each call (each case that compares `calls`). A bound that does not end the call of the runs is red in the second case. No mutant survived. Cases that drive another program: none in `apps/desktop/test/checks-wait.test.ts`: the command, run to its end by `spawnSync` before any read, and its stand-in for `gh`
location: `apps/desktop/test/checks-wait.test.ts`, `apps/desktop/test/fixtures/checks-wait/gh`
```

## Confirmations

What matched: whether the change does what the issues ask, in these cases. A green list beside a run that is `queued`, `in_progress`, `waiting` or `pending`, for the same event and for another, goes on (probe 1 and the standing cases). A run that ended as `stale` ends the wait at 1. GitHub makes the job `check` only once the jobs it needs have ended, read from the jobs of the five attempts of run 52478716764, which answers the first *Done when* item of #2128. The second item is finding 1. The third has its case. For #2025 the count is read, the rule is narrowed and both editions say why.

What matched: whether what worked before still works. The command ends at 0 on the heads of 19 merged pull requests, #2168 into `main` with a run of five attempts among them. Every one lists `check` and `inspection` as passed. A head that lists no check goes on as before. Two runs of `inspection` that began within a second of each other, one cancelled, are told apart by the later id. In the newest 1000 runs on pull requests no older run outlived a newer cancelled one (probe 3).

What matched: whether the tests protect the change. The build's 33 breaks cover the seams of the diff: the order of the runs and the checks, the host and the repository, the count against the list, and each hold of `decide`. The round read each replaced text as the seam it names and ran none again. No case protects finding 1 or finding 2.

What matched: the rule of #2025 on three phases of past work items, by its text alone (probe 5). #1972, the settings and the records dialogs: 11 built-app files, with `menu-dialogs` and `settle-dialog`, whose cases the change broke. #1916, the text of an open file: 8, with `korean-file-edit`, whose failure the phase's own run found. #2140, a pane's tab and the dialog at its close: 2 by the dialog and 18 by the tab strip, with `pane-tabs` in both. Of the 76 to 97 built-app files that stood at those commits, none is nearly all. A bare class such as `.label` gives 34, which the rule's word on the part that changed answers. An agent can follow the text without a question but for the state of finding 3. The rule that a listing owes no built-app file, and the sentence of `CLAUDE.md` that points to it, leave no second reading. The comment of `apps/desktop/scripts/tests-reading.mjs` says the same as the rule.

What matched: both editions of `docs/testing.md` say one thing in each changed sentence.

The round judged the choices the plan left to the build. The call through `gh api` with the host and the repository from the pull request's address serves a number, an address and `--repo`. One page with a refusal past it is honest: the most runs one commit held was four. A run with no time is refused where the daemon takes it as the oldest, which is the stricter reading and no other party depends on it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program: each changed case of `apps/desktop/test/checks-wait.test.ts` starts the command and waits for its end, through `wait` at line 86, before it reads what the command printed.

- `apps/desktop/test/checks-wait.test.ts` "ends at the bound with 3 and lists each check of its last read": the reads at lines 285 to 287 stand on the command's first read being whole before its bound of 4 s, shown reached by nothing: finding 4
- `apps/desktop/test/checks-wait.test.ts` "ends at the bound with the call of the workflow runs still out": the read at line 317 stands on the call for the head having answered before the bound of 3 s, shown reached by nothing: finding 4
- none in `apps/desktop/test/checks-wait.test.ts` for its other changed cases: each reads after the command ended, and the ones with a bound already past have the command's 20 s for one read

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether GitHub's list still holds the failed `check` of an earlier attempt while a rerun of the run goes on. If it does, the wait ends at 1 at once for as long as the rerun takes, as at the base. In run 52478716764 the fifth attempt's `check` was made 32 minutes after that attempt began. It needs a rerun that is under way, and the round writes nothing to GitHub | `scripts/checks-wait.mjs:255` | the orchestrator, at the next rerun of a release's pull request |
| The full suite, the lint and the typecheck over the tree | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md`, row 2 | the orchestrator's broad gate |

## Probes

`<scratch>` is the round's scratch directory, and the clone stands in it at the target.

| Command | Result |
|---|---|
| 1. `node <scratch>/test_tmp_probe.mjs`: the command over the stand-in of `apps/desktop/test/fixtures/checks-wait/`, one read each, at the target | (1) `inspection` ran and passed, no run of `check`: exit 0. (2) a rerun under way beside a listed failed `check`: exit 1. (3) a cancelled `records` listed beside a newer queued run: exit 1. (4) two pull requests on the commit, the other's newer run passed, ours `in_progress`: exit 0. (5) the same with ours failed: exit 0. (6) all present: exit 0. (7) a run that ended `stale`: exit 1. (8) a `pending` run of a push: exit 3 |
| 2. The same with the fixes of findings 1 and 2 and `--check check --check inspection`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/checks-wait.test.ts` in the clone | (1) and (4) exit 3, (6) exit 0, each naming what is missing. 57 passed, 56.4 s beside other work, of a budget of 60 s a file |
| 3. `gh api repos/{owner}/{repo}/actions/runs?event=pull_request` over ten pages of 100, read by commit | at most four runs on one commit; none with two runs of `check`; twelve commits with `inspection` and no `check`, each of a probe whose base is no release branch; no older run that outlived a newer cancelled one |
| 4. `gh api graphql` for the base changes of every pull request, and for the edits of issue #2128 | no pull request had its base changed; the issue was never edited |
| 5. `git grep -lE <pattern> <parent of the change> -- apps/desktop/test`, the files whose first line is `// layer: app` counted | #1898 by `could not read all\|kept the file as\|storeNotice`: 1; by `could not read\|storeNotice`: 3; by `"status"\|#status`: 29; by `budgets\.json\|BUDGETS_FILE`: 2. `settings-budgets` stands in the last two alone. #1972, #1916 and #2140 as *Confirmations* gives them |
| 6. `-t "ends at the bound"` over `apps/desktop/test/checks-wait.test.ts`, with `await` of 2 s at the top of the clone's stand-in | 2 failed, 3 passed, at lines 285 and 317. With the first case's bound past, as finding 4 has it, that case passed in 8.5 s |
| 7. The command with the real `gh` on the heads of #2147, #2149 to #2155, #2157 to #2160, #2162, #2164, #2166 to #2168, #2177 and #2178, and on the closed probes #1505, #1511, #1512, #1520 and #1525 | exit 0 on each merged one and on #1505, #1511 and #1512; exit 1 on #1520 and #1525, each naming its failed check |
