# Review round 2: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

```iadd
target: 9bd035457, fixes 8ab3a534a..9bd035457
```

This round verifies the fixes made after round 1. It read round 1's record first, then issue #1079 and issue #1136 with their comments, and issue #1528, which round 1's first finding was deferred to. The fix range holds three commits of the branch's own and one merge of the base. The first, `26f24919c`, adds two rows to `frame/plan.md` *Judgments of the run* and the deferral of round 1's first finding. The second, `ed217b647`, changes `.github/scripts/rerun-unstarted.mjs`, its case, `gaps.md` and `changelog.md`. The third, `6b6b8a46c`, adds the close of round 1's second finding. The merge `9bd035457` took `origin/release/v0.10.3` at `faf69ca9c`. Stage 1 read the fix diff and the code it calls (`rerun-unstarted.mjs` `main`, `gh`, `failed`, and the cases of `apps/desktop/test/rerun-unstarted.test.ts` that call the two reruns). It also read the jobs of `.github/workflows/check.yml` that need the jobs a rerun runs, and the jobs of two runs of `check` on GitHub. Stage 2 then read the work item's records whole at the target.

The round carried these facts from the frame without running them again: G3 (GitHub refuses a second job's rerun with `The workflow run containing this job is already running (HTTP 403)`), G6 and G8. It re-derived the part of G4 that says a rerun of a run's failed jobs runs again "the jobs that need them", from GitHub's record of two runs (`## Probes`), because finding 1 stands on it.

Round 1's first finding stands deferred to #1528, which is open in the milestone `backlog: later`. The third row of *Judgments of the run* (`frame/plan.md:69`) is that finding's correction row. It holds against the target: `scripts/checks-wait.mjs:194` still ends the wait at exit 1 at a check in gh's bucket `cancel`, and `frame/plan.md:55` is read as the row corrects it. The merge `9bd035457` resolved nothing (`git show 9bd035457` prints no combined diff). It brought `apps/desktop/src/daemon/daemon-record.ts`, `apps/desktop/src/daemon/daemon-wiring-word.ts`, three test files and the records of other work items. None of them is a file this work changes, and none of them reads or writes a pull request's checks or the rerun workflow.

## Findings

### 1. The judgment row that answers #1136 says a job that passed is never rerun, and `slowdowns`, which passes, runs again in every rerun

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/plan.md:70`, `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/plan.md:18`, `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/design.md:102`, `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/design.md:112`, `docs/roadmap.md:139`, `docs/roadmap.ko.md:139`, `.github/workflows/rerun-unstarted.yml:7-12`
evidence: executed `gh api 'repos/MichaelYcJo/owlery/actions/runs/49578268084/attempts/<n>/jobs?per_page=100'` for attempts 1 to 5, the same for run 49617068492 attempts 1 to 3, and `git grep -n -i -o -E '.{0,80}(reruns no (other )?job|no job that (ran|passed)|job that passed|nothing that ran|never rerun|실제로 실행된 job).{0,60}' 9bd035457 -- .github docs agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took ':!agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/trail/rounds'` from `<root>`; read `.github/workflows/check.yml:241-270`, `frame/design.md:25` (G4), `.github/scripts/rerun-unstarted.mjs:24-30` and `:198-203`
```

Why it matters: the fourth row of *Judgments of the run* (`frame/plan.md:70`) reads #1136's first *Done when* clause, "the command still reruns no job that ran", as "reruns no job that passed". It grounds that reading on the sentence "a job that passed is never rerun". The orchestrator closes #1136 by this work's merge on that row, and its comment on #1136 of 2026-12-18 tells the owner the same: "a job that passed is never rerun". At the target the sentence is false, so #1136 would close on a reading that does not hold either.

GitHub reruns each job that needs a job it reruns, whatever that job concluded. The frame's G4 says so: a rerun of a run's failed jobs runs them "with the jobs that need them", and `gh run rerun --help` calls it "including dependencies". In this repository that job is `slowdowns` (`check.yml:241-243`). It needs `unit` and `app`, runs under `if: always()`, and its two steps continue on error, so it passes whatever `unit` and `app` gave. GitHub's record of two runs shows it run again after it passed:

- Run 49578268084: in attempt 3, `slowdowns` passed on runner 1000031586. Attempt 4 started `app`, `unit (1)` and `unit (3)` anew, which is the call for the run's failed jobs, and it ran `slowdowns` again on runner 1000031595.
- Run 49617068492: in attempt 1, `slowdowns` passed on runner 1000031640. Attempt 2 started `app` alone, which is the one job's rerun, and it ran `slowdowns` again on runner 1000031646.

So both calls the command makes rerun a job that passed. The command's line does not name `slowdowns` (`rerun-unstarted.mjs:200` names a job beside those owed only where it failed, was cancelled or timed out). *Scope* item 1 asks only for those, so the line is not part of this finding.

The search on the evidence line printed these statements of the fact. It also printed lines that do not state it: `frame/design.md:12`, `:35`, `:101`, `:111` and `:147`, which quote or name the roadmap's text as it stood at `d0c815568` or G9's search, and `frame/design.md:23` and `frame/plan.md:21`, which say a job carried into a later attempt is never rerun.

- `frame/plan.md:70`, the row above.
- `frame/plan.md:18`, the `chosen` row, says "with one job owed nothing that ran runs again, as at `d0c815568`". The jobs that need the one job run again, `slowdowns` among them.
- `docs/roadmap.md:139` and `docs/roadmap.ko.md:139` say that a call for two or more jobs "runs again every other job of the attempt that failed or was cancelled", and then "Outside that, it reruns no job that ran". The sentence for one job names "the jobs that need it". The sentence for two or more names no such jobs, so `slowdowns` falls under "reruns no job that ran".
- `frame/design.md:102` and `:112` are the `to:` lines of `## Rule changes` that hold those roadmap sentences. A check reads them against the roadmap, so they change with it.
- `.github/workflows/rerun-unstarted.yml:7-12` says "Where the attempt holds one job to rerun it reruns that job" and "It reruns no other job that ran".

The search is a sample (contract rules 12 and 19): a statement of the fact in other words escapes it. The header of `rerun-unstarted.mjs` was read whole for that reason. It names the jobs that need the one job at `:26`, and its sentence on the call for two or more jobs at `:28-30` names failed and cancelled jobs as what the call runs again "beside those owed". That is not false, so the snippet leaves it. The comment on #1136 is the orchestrator's to correct. The round posts nothing.

```markdown
<!-- frame/plan.md:70, the row's Judgment cell, its sentences from "The work takes the one call" to the end, rewritten in place -->
The work takes the one call where two or more jobs are owed. That call runs again each job of the attempt that failed or was cancelled. Each of the two calls also runs again each job that needs a job it reruns, whatever that job concluded, as GitHub does (G4): `slowdowns`, which passes whatever `unit` and `app` gave, ran again in attempt 4 of run 49578268084 and in attempt 2 of run 49617068492. No call reruns a job that passed and needs no job the call reruns. The clause is read as "reruns no job that passed, except one that needs a job the command reruns", and the orchestrator says so on #1136 in a comment that corrects its comment of 2026-12-18, before #1136 closes by this merge.

<!-- frame/plan.md, a row appended to *Judgments of the run* -->
| 2026-12-18 | Which frame statement this corrects: the `chosen` row of *Alternatives considered* that opens "Where an attempt holds two or more jobs owed" said that with one job owed nothing that ran runs again. The jobs that need the one job run again with it, as GitHub reruns a job's dependents, and `slowdowns`, which passes, is one (G4; attempt 2 of run 49617068492). The `to:` lines of `## Rule changes` on `docs/roadmap.md` and `docs/roadmap.ko.md` that name the call for two or more jobs are rewritten in place to name the jobs that need them, with the roadmap. | `trail/rounds/round-2.md` finding 1 | `frame/design.md` G4 |
```

```markdown
<!-- docs/roadmap.md:139, and frame/design.md:102's `to:` line, the same words in both -->
Where it holds two or more, it asks GitHub once to rerun the run's failed jobs, since GitHub refuses a second job's rerun while the first runs, and that call runs again every other job of the attempt that failed or was cancelled, which the workflow's line names, and each job that needs one of them, whatever it concluded.

<!-- docs/roadmap.ko.md:139, and frame/design.md:112's `to:` line, the same words in both -->
그 요청은 그 시도에서 실패했거나 취소된 다른 job도 모두 다시 실행하고, 워크플로의 줄이 그 job을 하나씩 밝힙니다. 그 job들을 기다리는 job도 결과와 상관없이 함께 다시 실행됩니다.
```

```yaml
# .github/workflows/rerun-unstarted.yml:7-12
# on each job of the attempt. Where the attempt holds one job to rerun it reruns
# that job, with the jobs that need it. Where it holds two or more it asks GitHub
# once to rerun the run's failed jobs, since GitHub refuses a second job's rerun
# while the first runs (#1079), and that call runs again each other job of the
# attempt that failed or was cancelled, which the command's line names, and the
# jobs that need them. It reruns no other job that ran
```

```iadd
verdict: fixed 7c00a7074
answer: The roadmap sentence for two or more jobs and its two to: lines now name each job that needs a rerun job, whatever it concluded; the workflow header says the same for both calls; the fourth row of Judgments of the run is rewritten in place to read the clause as reruns no job that passed except one that needs a job the command reruns, and a correction row names the chosen row. The comment on #1136 is corrected by the orchestrator.
```

### 2. No case holds that a refusal of the call for the run's failed jobs, other than the run already running, still ends the command at 1

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/rerun-unstarted.test.ts:349-367`, `.github/scripts/rerun-unstarted.mjs:194-198`, `apps/desktop/test/rerun-unstarted.test.ts:443`
evidence: executed `node scripts/test-in-electron.mjs test/rerun-unstarted.test.ts` in `<root>/apps/desktop`, with `rerun-unstarted.mjs:194` changed from `if (alreadyRunning(ran)) {` to `if (ran.status !== 0) {` and restored after; read `apps/desktop/test/rerun-unstarted.test.ts:349-367` and `:433-449`, `trail/phases/phase-1.md:15`
regression: round-1#2
recurs: round-1#2
```

Why it matters: the unit is the branch of `main` in `rerun-unstarted.mjs` that handles a refused call for the run's failed jobs (`:194-198`), and the case at `rerun-unstarted.test.ts:349`, which `ed217b647` changed. The frame holds no scenario for a refused call. S9 to S11 name none, and `trail/phases/phase-1.md:15` says the build kept the command's existing behaviour for one. Round 1's second finding asked for #1136's second *Done when* item. The fix turned the case's refusal assertion from exit 1 to exit 0, and so took out the one case that held a refusal of that call ending at 1. The defect comes from that change and not from the frame. The fix replaced the command's decision on a refused rerun, where every refusal used to end it at 1. The replaced code handled two kinds of refusal: the run already running, and every other refusal. The fix keeps the second at exit 1 (`:198`), and the close's `answer:` says "any other failure still exits 1". No case holds that for this call. The round's break made `:194` read every refusal as the run already running, and all 27 cases of the file passed. A later edit that widens the test would then report a refusal for a missing permission as a rerun under way, exit 0, and leave the jobs unrun with nothing failed. For the one job's rerun, the case at `:434` holds a refusal for another reason at exit 1, and the round's break that dropped the `already running` test failed on it.

The new case's name at `:443` claims "a 403 for another reason still ends it at 1", but its body asserts only the refusal because the run already runs again. The case at `:434` holds that claim, so the name changes. The round's break that dropped the `HTTP 403` test from `alreadyRunning` also passed every case. That would take a refusal that says "already running" with another status as the run running again. The round asks for no case of it, since GitHub's answers read so far carry 403.

```ts
// apps/desktop/test/rerun-unstarted.test.ts:349, the case's name
  it("is rerun by the call for the run's failed jobs with the job a newer push cancelled named beside it, and a refusal because the run already runs again is said and ends the command at 0, where a refusal for another reason ends it at 1", () => {

// apps/desktop/test/rerun-unstarted.test.ts, after :366, inside the same case
    const denied = command(NEVER_STARTED, { ...answers, [rerunFailed(NEVER_STARTED.RUN_ID)]: { stderr: "gh: Resource not accessible by integration (HTTP 403)\n", status: 1 } });
    expect(denied.status).toBe(1);
    expect(denied.stderr).toBe(`gh ${rerunFailed(NEVER_STARTED.RUN_ID)} exited 1: gh: Resource not accessible by integration (HTTP 403)\n`);

// apps/desktop/test/rerun-unstarted.test.ts:443, the case's name, whose other clause the case at :434 holds
  it("of the one job's rerun because the run already runs again is said and ends the command at 0", () => {
```

```iadd
verdict: fixed 2814122c1
answer: The case at rerun-unstarted.test.ts:349 now also answers the call for the run's failed jobs with a 403 that says Resource not accessible and asserts exit 1 and the line of the call and what gh wrote; its name says so, and the name at :443 no longer claims the 403 clause the case at :434 holds. Shown red with rerun-unstarted.mjs:194 reading every refusal as the run already running, green after restoring it.
```

## Confirmations

What matched: the change does what #1136's second *Done when* item asks (executed and read). Where GitHub refuses either rerun with `HTTP 403` and `already running`, `rerun-unstarted.mjs:182-185` and `:194-197` print a line that says the job or the jobs are left to the attempt that runs, and the command exits 0. The two cases at `rerun-unstarted.test.ts:363-366` and `:443-449` hold both calls. The close of round 1's second finding claims no `seen red`, so the round broke `alreadyRunning` to answer false, and both cases failed (`## Probes`). The wording GitHub gives the call for a run's failed jobs is `## Not judged`.

What matched: what worked before still works for the one job's rerun (executed). A refusal for another reason still ends the command at 1 with the call and what gh wrote, and the case at `rerun-unstarted.test.ts:434` fails where `alreadyRunning` reads every 403 as the run running again. For the call for the run's failed jobs the same holds by reading `:198`, and finding 2 is that no case holds it.

What matched: the merge of the base meets this work in no file and no unit (read). `git show 9bd035457` prints no resolution, and the files it brought in are listed above. None of them is in `git diff --name-only origin/release/v0.10.3...6b6b8a46c`.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file, so no file of the change grew past the guide. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to remove or merge.

The suite's label is honest. The close of round 1's second finding claims no run of the suite, and the round ran the one test file only against its breaks. Findings 1 and 2 are open, so a fix pass comes due next. After the rounds settle, the orchestrator's runs on the real path come due, then its broad run, then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub answers to the call for a run's failed jobs while the run already runs. G3 read only the one job's call. The round found no GitHub document that states it. The public code of other repositories that call the same endpoint quotes the answer as 403 `This workflow is already running`, which `alreadyRunning` matches. That code is no statement of GitHub's, and the changelog states the wording for both calls (`changelog.md:5`). The row of `gaps.md` `## Not verified` on the call names the orchestrator of the release whose pull request into `main` first meets an attempt with two or more such jobs, and a refusal is a rarer event than that row's. | `.github/scripts/rerun-unstarted.mjs:84`, `:194` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/rerun-unstarted.test.ts` in `<root>/apps/desktop`, with `rerun-unstarted.mjs:194` reading `if (ran.status !== 0) {`, restored after | exit 0; 27 of 27 cases passed, so no case holds a refusal of the call for the run's failed jobs for another reason at exit 1 |
| the same command, with `alreadyRunning` at `rerun-unstarted.mjs:84` dropping its `/HTTP 403/` test, restored after | exit 0; 27 of 27 cases passed |
| the same command, with `alreadyRunning` testing `/HTTP 403/` alone and not `/already running/`, restored after | exit 1; the case "of the rerun ends the command non-zero, with the call and what gh wrote" under "a refusal" (`:434`) failed, 26 passed |
| the same command, with `alreadyRunning` answering false, restored after | exit 1; the cases at `:349` and `:443` failed, 25 passed |
| `gh api 'repos/MichaelYcJo/owlery/actions/runs/49578268084/attempts/<n>/jobs?per_page=100'` for attempts 1 to 5 | `slowdowns` concluded `success` in every attempt, each time on a new runner. Attempt 4 started `app`, `unit (1)` and `unit (3)` anew after attempt 3 held `app` failed and the other two cancelled |
| `gh api 'repos/MichaelYcJo/owlery/actions/runs/49617068492/attempts/<n>/jobs?per_page=100'` for attempts 1 to 3 | `slowdowns` concluded `success` in attempt 1 on runner 1000031640. Attempt 2 started `app` alone and ran `slowdowns` again on runner 1000031646 |
| `gh search code` for GitHub's answer to a rerun while the run runs, by the phrases `"This workflow is already running"` and `"rerun-failed-jobs" "already running"` | the first found other repositories' code that quotes a 403 `This workflow is already running` for a rerun asked while a run is in progress. The second found nothing |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` from `<root>` | exit 0; no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` from `<root>` | exit 0; no line printed |
| `git -C <root> status --porcelain` after the four breaks were restored | printed only this record, untracked |
