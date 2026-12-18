# Review round 1: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

```iadd
target: 65aed2cd2 against origin/release/v0.10.3
```

Stage 1 read issue #1079 with its comments, issue #1136, which this work closes, and the diff of `origin/release/v0.10.3...65aed2cd2` outside the work item's records. It also read the code that diff calls: `pull-request-checks.ts#newestRuns`, `checkOf` and `readCheckEvents`, `check-output.ts#repositoryOf`, `github.ts#ghCall`, the readers of the pull request's one state (`daemon-pull-request.ts:457` and `:702`, `chain/pull-request.ts:150`, `release-close.ts:208`, `shared/line-state.ts:95`), the jobs of `.github/workflows/check.yml`, and `scripts/checks-wait.mjs`, which the merge of the release branch at `3387aa780` brought into the branch. Stage 2 read the frame, `gaps.md`, `changelog.md` and both phase records after that. This is the first round, so no earlier round's coordinates were carried. The round carried four facts from the frame without running them again: `frame/design.md` G1 (the cancellation is GitHub's capacity), G3 (GitHub refuses a second job's rerun while the first runs), G4 (GitHub's call for a run's failed jobs runs cancelled jobs again too) and G6 (the seven reruns began 16 to 32 seconds after their run ended).

## Findings

### 1. This repository's own wait on a pull request's checks still ends at a job no runner took, and the plan's overlap row says it will not

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/plan.md:55`, `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/design.md:52`, `scripts/checks-wait.mjs:194`
evidence: executed `PATH=<scratch>/test_tmp_bin:$PATH node scripts/checks-wait.mjs 1 aaaaaaa --until <two minutes later>` from `<root>`, with `<scratch>` the round's scratch directory holding a stand-in `gh` that lists a `cancel` check for a job no runner took; `git merge-base --is-ancestor 6e27af6bf 65aed2cd2`; `git log --oneline d0c815568..origin/release/v0.10.3`; read `scripts/checks-wait.mjs:1-27` and `:193-201`, `CLAUDE.md:23`
```

Why it matters: the issue's first *Done when* item asks that "a wait on a pull request's checks treats a job cancelled with no runner as still pending". The frame was read at `d0c815568`, when the only such wait was the plugin's `agentic pr-wait`, and *Scope* puts that command out (`frame/design.md:52`). Since then #1371 merged into the release branch as `6e27af6bf`, and this branch took it in its merge `3387aa780`. So the target now holds `scripts/checks-wait.mjs`, the repository's own wait, which `CLAUDE.md:23` makes the orchestrator's wait for every run on the real path. That wait ends at exit 1 at the first check in gh's `cancel` bucket (`scripts/checks-wait.mjs:194`). Its header says it "keeps no table of states and no rule for a rerun check of its own". The probe gave it a head whose `unit (1)` GitHub cancelled for want of a runner. It ended at its first read with exit 1 and `a check was cancelled: check / unit (1), cancel`. This is the symptom the issue reports for `agentic pr-wait`.

The plan's *Overlap with the release* row for #1371 (`frame/plan.md:55`) says #1079 merges first, so that "#1371's wait then reads H1's states from its first build". At the target both parts are false. #1371 merged first, and its wait reads gh's buckets, not the daemon's checks. The orchestrator settles the merge order and the follow-ups from this row. It would close #1079 believing that every wait the repository owns waits through a job no runner took, and it would file no follow-up for `scripts/checks-wait.mjs`. A run on the real path whose probe pull request targets `main` gets macOS jobs (`frame/design.md` G8), so its wait can end at such a job as #1073's did.

The fix below corrects the frame by a correction row and files the wait's change apart. That follows `CLAUDE.md` *Work items across sessions and machines*, which cuts a unit that grows where it stands. The orchestrator may instead frame a third phase that changes `scripts/checks-wait.mjs`. In that case the row's last sentence changes to name that phase, and the draft issue is not filed.

```markdown
<!-- frame/plan.md, a row appended to *Judgments of the run* -->
| 2026-12-18 | Which frame statement this corrects: the *Overlap with the release* row of #1371 said #1079 merges first and #1371's wait reads H1's states. #1371 merged into the release branch first (`6e27af6bf`), and this branch took it at `3387aa780`. Its wait, `scripts/checks-wait.mjs`, reads gh's buckets and ends at exit 1 at a job no runner took, which GitHub puts in the bucket `cancel`. *Scope* Out also names that wait beside `agentic pr-wait`: this work leaves it as it stands, and the issue filed for it carries the first *Done when* item of #1079 for the repository's own wait. | `scripts/checks-wait.mjs:194`; the round 1 probe | `CLAUDE.md` *Work items across sessions and machines*, the bullet on a unit that grows |
```

```markdown
<!-- a draft issue for the orchestrator to file in this repository -->
fix: the wait of a run on the real path ends at a job no runner took, which this repository reruns

`scripts/checks-wait.mjs` ends at exit 1 at the first check in gh's bucket `cancel`. GitHub cancels a macOS job that no hosted runner took after about 15 minutes and annotates it `The job was not acquired by Runner of type hosted even after multiple attempts`, and `rerun-unstarted.yml` reruns it within a minute of the run's end. A run on the real path whose probe pull request targets `main` gets macOS jobs, so its wait ends at a job that is about to run again. Owlery's daemon reads such a job as running for ten minutes after its run ended (#1079, `apps/desktop/src/daemon/unplaced-checks.ts`).

Done when: the wait reads a check cancelled with that annotation, and each failed check of its workflow run, as pending while a rerun may still begin, with the bound #1079 set, and still ends at exit 1 at any other cancelled check.
```

```iadd
verdict: deferred #1528
answer: The repository's own wait came in with #1371 after the frame was read, and the work is cut where it stands: #1528 carries the first *Done when* item of #1079 for that wait, and the correction row of *Judgments of the run* rewrites the overlap with #1371.
```

### 2. The rerun workflow still fails its own run where GitHub answers that the run already runs again, which #1136 asks it not to do

```iadd
severity: should
kind: unforeseen defect
location: `.github/scripts/rerun-unstarted.mjs:178`, `.github/scripts/rerun-unstarted.mjs:186`, `.github/scripts/rerun-unstarted.mjs:33-35`, `apps/desktop/test/rerun-unstarted.test.ts:363-365`
evidence: executed `gh issue view 1136 --json title,state,body`; read `.github/scripts/rerun-unstarted.mjs:78-80` and `:174-192`, `apps/desktop/test/rerun-unstarted.test.ts:349-366` and `:434-438`, `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/gaps.md:12`, `frame/plan.md:67`
```

Why it matters: the orchestrator's first row of *Judgments of the run* closes #1136 by this work's merge. #1136's second *Done when* item reads: "Where GitHub refuses a job's rerun because the run already runs again, the command says so and does not fail its run." At the target both of the command's rerun calls still end it at 1 on that refusal (`rerun-unstarted.mjs:178` and `:186`, through `failed` at `:78-80`). The new case pins the opposite of the issue's item: it hands the call for the run's failed jobs the answer `gh: The workflow run containing this job is already running (HTTP 403)` and expects exit 1 (`rerun-unstarted.test.ts:363-365`).

The one call removes the refusal the command used to cause itself. The refusal still comes where an attempt of the run already began before the command's call. The issue's comment of 2026-12-15 shows the way: three times a person ran `gh run rerun <id> --failed` by hand, and the command's job waits for an `ubuntu-latest` runner before it calls GitHub (G6). Then `rerun-unstarted` shows a failed run for a rerun that is under way, which is #1136's title. `gaps.md:12` names the item as not done, and `trail/phases/phase-1.md` says the build kept the old behaviour. That account is the build's own. The issue asks for the other behaviour, so the account is no ground for the choice.

The snippet matches the message that G3 read from GitHub's call for one job. What GitHub answers to the call for a run's failed jobs while the run runs was not read, as `trail/phases/phase-1.md` says. The fix pass reads it, or widens the pattern to the words `already running`. A refusal for any other reason keeps exit 1, as the existing case at `rerun-unstarted.test.ts:434-438` holds for `Resource not accessible by integration (HTTP 403)`. The header sentence at `:33-35` states which calls end the command at 1, so it changes with the code.

```js
// .github/scripts/rerun-unstarted.mjs, beside `failed`
/** Whether gh's refusal of a rerun says the run already runs again, as GitHub answers a rerun asked while another attempt of the run runs (#1136). */
const alreadyRunning = (ran) => ran.status !== 0 && /already running \(HTTP 403\)/.test(ran.stderr);

// .github/scripts/rerun-unstarted.mjs:177-178, the one job owed
    const ran = gh(args);
    if (alreadyRunning(ran)) {
      say(`GitHub did not rerun ${named(job)}, ${why}, because run ${run} already runs again, so the job is left to that attempt.`);
      return;
    }
    if (ran.status !== 0) throw failed(args, ran);

// .github/scripts/rerun-unstarted.mjs:185-186, two or more jobs owed
  const ran = gh(args);
  if (alreadyRunning(ran)) {
    say(`GitHub did not rerun the failed jobs of run ${run}, for ${owed.map(({ job, why }) => `${named(job)}, ${why}`).join("; ")}, because the run already runs again, so the jobs are left to that attempt.`);
    return;
  }
  if (ran.status !== 0) throw failed(args, ran);

// .github/scripts/rerun-unstarted.mjs:33-35, the header
// Each decision that ends the command prints one line and exits 0, a rerun GitHub
// refuses because the run already runs again among them (#1136). A call of gh that
// fails, other than the read of a branch that no longer exists and that refusal, ends

// apps/desktop/test/rerun-unstarted.test.ts:363-365
    const refused = command(NEVER_STARTED, { ...answers, [rerunFailed(NEVER_STARTED.RUN_ID)]: { stderr: "gh: The workflow run containing this job is already running (HTTP 403)\n", status: 1 } });
    expect(refused.status).toBe(0);
    expect(refused.stdout).toContain(`GitHub did not rerun the failed jobs of run 45855610271, for job check (${NEVER_STARTED_JOB}), which no runner took in attempt 2 of run 45855610271; job app (${second.id}), which no runner took in attempt 2 of run 45855610271, because the run already runs again, so the jobs are left to that attempt.`);
```

The case's name at `rerun-unstarted.test.ts:349` says "a refusal of that call ends the command non-zero", and it changes to "a refusal because the run already runs again is said and ends the command at 0". A case for the one-job call's refusal belongs beside the existing refusal case at `:434`, and `gaps.md:12` loses its first item under `## Not done`.

```iadd
verdict: fixed ed217b647
answer: Both rerun calls of rerun-unstarted.mjs now read a refusal with HTTP 403 and "already running" as the run already running again, say so in a line and exit 0; any other failure still exits 1. The header, the changed case, a case for the one-job call and gaps.md are corrected.
```

## Confirmations

What matched: the change does what the issue asks of Owlery's daemon, its second *Done when* item (read, and executed by the breaks under `## Probes`). `github.ts#viewPullRequestUpdated` (`github.ts:442-446`) reads the annotations of each cancelled job whose workflow run may still wait for a rerun, and `checksOf` (`pull-request-checks.ts:122-128`) reads the job and each failed check of its run as pending. Every reader of a pull request's checks goes through that one read, and none of them changed: the line, the failed-check events, the watch's merge, the release's close and the watch's next read. The first *Done when* item is the plugin's for `agentic pr-wait`, which *Scope* puts out, and the repository's own wait is finding 1.

What matched: what worked before still works (read). A pull request with no cancelled check makes no call beyond `gh pr view` and the events' read, as the case at `apps/desktop/test/pull-request.test.ts:209-211` holds. A cancelled job without the annotation, a check of another workflow run and a status context read as GitHub concluded them (`unplaced-checks.ts:108-115`). An attempt with one job owed is rerun by the same call as at the base (`rerun-unstarted.mjs:174-181`). The store gains no field.

What matched: the tests protect the change (executed). The round broke the two seams the diff adds into existing files, one at a time in the worktree, and restored each: `github.ts:446` handing `checksOf` no unplaced jobs, and `pull-request-checks.ts:127` reading no entry as waiting. A case failed on each, as `## Probes` records. The build's mutation runs in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` cover the units the diff adds, and the round read them as claims: the units and the replaced text they name stand at the target.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file, so no file of the change grew past the guide. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to remove or merge.

The suite is labelled honestly: both phase records name the narrow runs they took and leave the broad run to the orchestrator. Findings 1 and 2 are open, so a fix pass comes due next. After the rounds settle, the orchestrator's runs on the real path come due, then its broad run, then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|
| H1 says the checks read pending "while some check of that run is not completed, and while the read's time is less than ten minutes past" the run's last end. The build reads either condition as enough (`unplaced-checks.ts:45-57`), as the `to` of the operation on `docs/architecture.md` words it: "while a check of that run still runs and for ten minutes after the last of them ended". The two frame sentences read two ways. | `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/design.md:82` |
| The second item of `## Not done` says the annotation calls "stop once the ten minutes pass". `annotationsOwed` also owes them for as long as any check of the run still runs (`unplaced-checks.ts:52`, `:66-72`), so a job a person cancelled beside a long job is read again at each read until that run ends. | `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/gaps.md:13` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| #1136's first *Done when* item asks that "the command still reruns no job that ran". Where an attempt holds two or more jobs owed beside a job that ran and failed, the one call for the run's failed jobs runs that job again, and `## Rule changes` rewrites the roadmap's rule to allow it. GitHub offers no call that reruns two chosen jobs (G3), so the item's two clauses cannot both hold there. The frame weighed the choice, but the issue asks for the other side. Whether #1136 closes on the rewritten rule, or keeps that clause open for the owner, is not the round's to settle. | `.github/scripts/rerun-unstarted.mjs:183-192`, `docs/roadmap.md:139`, `frame/plan.md:18` | the orchestrator, which closes #1136 by this work's merge (`frame/plan.md:67`) |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/pull-request.test.ts -t "for want of a runner"` in `apps/desktop`, with `github.ts:446` changed to `...checksOf(rollup, events),` and restored after | the case that opens "reads a job GitHub cancelled for want of a runner" failed on `expected { number: 3, …(9) } to match object { checks: 'pending', …(1) }`; 1 failed, 26 skipped |
| `node scripts/test-in-electron.mjs test/unplaced-checks.test.ts` in `apps/desktop`, with `pull-request-checks.ts:127` reading `waiting.has(entry) && false` and restored after | 3 of 9 cases failed: "reads a job no runner took, and each check of its workflow run that failed, as running…", "reads them as running while a check of their run has not completed…" and "reads a cancelled job without the annotation failed…" |
| `PATH=<scratch>/test_tmp_bin:$PATH node scripts/checks-wait.mjs 1 aaaaaaa --until <two minutes later>` from `<root>`, the stand-in `gh` listing `check / unit (1)` in `cancel`, `check / check` in `fail` and `check / typecheck` in `pass` | exit 1 at the first read: `a check was cancelled: check / unit (1), cancel https://github.com/o/p/actions/runs/1/job/12.` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` from `<root>` | exit 0; no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` from `<root>` | exit 0; no line printed |
| `git -C <root> status --porcelain` after the two breaks were restored | printed nothing |
