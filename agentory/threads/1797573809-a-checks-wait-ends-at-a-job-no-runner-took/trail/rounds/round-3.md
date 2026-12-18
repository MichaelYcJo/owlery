# Review round 3: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

```iadd
target: be460afab, fixes e7f635d94..be460afab
```

This round verifies the fixes made after round 2. It read round 2's record first, then issue #1079 and issue #1136 with their comments, and `routing.md`. The fix range holds four commits of the branch's own and one merge of the base. `7c00a7074` rewrites the rule of `docs/roadmap.md` and `docs/roadmap.ko.md` on the call for two or more jobs, its two `to:` lines in `frame/design.md`, the header of `.github/workflows/rerun-unstarted.yml`, the fourth row of `frame/plan.md` *Judgments of the run*, and adds a correction row. `e8c6becf1` and `5089d8bc9` add the closes of round 2's two findings. `2814122c1` adds to the case at `apps/desktop/test/rerun-unstarted.test.ts:349` a refusal of the call for the run's failed jobs for another reason, and renames the case at `:446`. The merge `be460afab` took `origin/release/v0.10.3` at `7f82dac4f`. Stage 1 read the fix diff and the code it calls (`rerun-unstarted.mjs` `main`, `alreadyRunning`, `failed`, and the case's stand-in answers), and the jobs of `.github/workflows/check.yml` that need `unit` and `app` (`:241-243`, `:277-279`). Stage 2 then read the work item's records whole at the target.

The round carried these facts without running them again: G3 (GitHub refuses a second job's rerun with `The workflow run containing this job is already running (HTTP 403)`), G8, and round 2's reading of GitHub's record of runs 49578268084 and 49617068492, in which `slowdowns` passed and then ran again, after the call for the run's failed jobs and after one job's rerun. Finding 1 stands on that reading. Round 1's first finding stands deferred to #1528. Its correction row (`frame/plan.md:69`) still holds against the target, since the fix range does not touch `scripts/checks-wait.mjs`.

The merge `be460afab` resolved nothing: `git merge-tree --write-tree 5089d8bc9 7f82dac4f` gives the merge's own tree, `917f38718`. It brought test files and helpers of the built-app layer, `docs/testing.md` and `docs/testing.ko.md`, and the records of other work items. None of them is a file this work changes (`git diff --name-only origin/release/v0.10.3...5089d8bc9` against `git diff --name-only 5089d8bc9 be460afab`). None of them imports `unplaced-checks`, `pull-request-checks` or `daemon/github`, or runs `rerun-unstarted.mjs` (`git grep` of those names over the merged files). The paragraphs of `docs/testing.md` that name `rerun-unstarted.yml` (`:220`, `:227`, `:229`, `:231`) are not ones the merge changed, and they say that a job no runner took is run again, which still holds.

Chains, by `apps/desktop/role-bundle/agents/orchestrator.md` *The rounds are converging where each round leaves less to do than the round before it*: no finding of this round stands at a chain's third finding. Finding 1 names `round-2#1` on its `reopens:` line, and `round-2#1` names no earlier finding, so that chain holds two findings. `round-2#2` names `round-1#2` on its `recurs:` line, and this round confirms `round-2#2` and opens no finding on its unit.

## Findings

### 1. The first sentence of the rerun rule still says that no job outside the owed ones runs again where an attempt holds one, and the jobs that need it do

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/design.md:97`, `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/design.md:107`, `docs/roadmap.md:139`, `docs/roadmap.ko.md:139`, `.github/scripts/rerun-unstarted.mjs:1-5`, `agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/frame/plan.md:71`
evidence: executed `git grep -n -i -o -E '.{0,100}(no other job|reruns no (other )?job|no job that (ran|passed)|job that passed|nothing that ran|never rerun|그 밖의 job|실제로 실행된 job|jobs that need|기다리는 job).{0,80}' HEAD -- .github docs apps/desktop/src scripts agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took ':!agentory/threads/1797573809-a-checks-wait-ends-at-a-job-no-runner-took/trail/rounds'` from `<root>` at `be460afab`; read `docs/roadmap.md:139`, `docs/roadmap.ko.md:139`, `frame/design.md:93-112`, `frame/plan.md:70-71`, `.github/scripts/rerun-unstarted.mjs:1-30`, `.github/workflows/check.yml:241-243`
reopens: round-2#1
```

Why it matters: round 2's first finding was that the records and the rule said no job runs again beyond those the command owes and the failed or cancelled ones beside them. GitHub reruns each job that needs a job it reruns, and `slowdowns`, which passes, ran again after both calls. The fix `7c00a7074` named those jobs in the rule's later sentences, in the workflow's header and in the fourth row of *Judgments of the run*. It left the rule's first sentence, the bold sentence that opens the bullet. A reader takes that sentence as the rule. It still reads "no other job is, except one of an attempt that holds two or more such jobs, which runs again with them" (`docs/roadmap.md:139`). So where an attempt holds one job owed, the sentence says no other job runs again. The same bullet then says the workflow reruns that job "with the jobs that need it", and `slowdowns` needs `unit` and `app` (`check.yml:242`). The work wrote that first sentence: at `d0c815568` it ended "no other job is." So the close's `answer:` covered the sentences the round's snippet named, and not the class of statements the fix owed. Round 2's grounds called its search a sample, and this sentence states the fact in other words.

Its reader acts on it. #1136 closes by this merge on the reading that the command "reruns no job that passed, except one that needs a job the command reruns" (`frame/plan.md:70`, and the orchestrator's comment on #1136 of 2026-12-18 10:32). The rule's first sentence ships beside that reading and says otherwise for an attempt with one job owed. The settle copies the `to:` line at `frame/design.md:97` into the rule as it stands. An orchestrator that reads a hosted run's attempts against the rule would read `slowdowns`' new run after one job's rerun as a run the rule says does not happen.

The search on the evidence line printed these statements of the fact that still stand:

- `docs/roadmap.md:139` and its `to:` line at `frame/design.md:97`, the first sentence above.
- `docs/roadmap.ko.md:139` and its `to:` line at `frame/design.md:107`: "그 밖의 job은 다시 실행하지 않습니다. 다만 그런 job이 둘 이상인 시도에서는 그 밖의 job도 함께 다시 실행됩니다." It says the same.
- `.github/scripts/rerun-unstarted.mjs:1-5`, the header's first sentence: "and no other job of the attempt but those a call that reruns the run's failed jobs takes with them". One job's rerun takes the jobs that need it too, as the same header says at `:25-26`.

It printed these too, which hold or which a correction row already corrects: `frame/design.md:12`, `:23`, `:35`, `:42`, `:101`, `:111` and `:147`, which state the tree at `d0c815568` or G9's search; `frame/design.md:102` and `:112`, `docs/roadmap.md:139`'s later sentences and `.github/workflows/rerun-unstarted.yml:8-12`, which the fix rewrote; `frame/plan.md:18`, which the row at `:71` corrects; and `frame/plan.md:21`, on a job carried into a later attempt. The search is a sample (contract rules 12 and 19): a statement of the fact in other words escapes it. The headers of the command and of the workflow were read whole for that reason.

The `to:` lines are rewritten in place with the rule, since a check reads each against the document, and the correction row of round 2's fix names the `to:` lines it rewrote, so its last sentence names these too.

```markdown
<!-- docs/roadmap.md:139, the bullet's bold first sentence, and frame/design.md:97's `to:` line, the same words in both (the `to:` line without the asterisks) -->
**A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository, and so is a job of the first attempt of a run of `check` whose step `install` failed or ran out the step's own timeout; no other job is, except one GitHub runs again with them: each job that needs a job the rerun runs, and, in an attempt that holds two or more such jobs, each other job of the attempt that failed or was cancelled.**

<!-- docs/roadmap.ko.md:139, the bullet's bold first sentences, and frame/design.md:107's `to:` line, the same words in both (the `to:` line without the asterisks) -->
**`check`와 `package` 워크플로의 job 가운데 GitHub이 호스팅 러너를 배정하지 못해 취소한 것과, `check` 실행의 첫 시도에서 `install` 단계가 실패했거나 그 단계의 제한 시간을 다 쓴 job은 저장소가 다시 실행하고, 그 밖의 job은 다시 실행하지 않습니다. 다만 GitHub이 그 job과 함께 다시 실행하는 job은 예외입니다. 다시 실행되는 job을 기다리는 job이 그렇고, 그런 job이 둘 이상인 시도에서는 그 시도에서 실패했거나 취소된 다른 job도 그렇습니다.**

<!-- frame/plan.md:71, the row's Judgment cell, its last sentence rewritten in place -->
The `to:` lines of `## Rule changes` on `docs/roadmap.md` and `docs/roadmap.ko.md` that name the call for two or more jobs, and the two that hold the rule's first sentence, are rewritten in place to name the jobs that need a rerun job, with the roadmap, and so is the fourth row of this table.
```

```js
// .github/scripts/rerun-unstarted.mjs:1-5
// Reruns each job of one completed workflow run attempt that GitHub cancelled
// because no hosted runner took it, and each job of the first attempt of a run
// of `check` whose step `install` failed or ran out its time, and no other job
// of the attempt but those GitHub's call runs again with them: each job that
// needs a job the call reruns, and, where the call reruns the run's failed jobs,
// each other job of the attempt that failed or was cancelled.
```

```iadd
verdict: fixed 9948d77a9
answer: The rule's bold first sentence in docs/roadmap.md and docs/roadmap.ko.md, its two to: lines, the header of rerun-unstarted.mjs and the correction row's last sentence now name the jobs GitHub runs again with a rerun job, with the round's paste-ready text.
```

## Confirmations

```iadd
confirms: round-2#2
```
What holds: the case at `apps/desktop/test/rerun-unstarted.test.ts:349` now answers the call for the run's failed jobs with `gh: Resource not accessible by integration (HTTP 403)` and asserts exit 1 and the line of the call with what gh wrote (`:367-369`). The round ran round 2's break again, `rerun-unstarted.mjs:194` changed from `if (alreadyRunning(ran)) {` to `if (ran.status !== 0) {`. That case failed at `:368`, expected 1 and received 0, and the other 26 cases passed (executed, `## Probes`). So the close's `seen red` holds. The name at `:446` no longer claims the refusal for another reason, which the case at `:437` holds for one job's rerun. The fix changed no code, so it replaced no mechanism and owes no list of what the replaced code handled.

What matched: the change does what #1136 asks, as far as the fix range touches it (read). The orchestrator's comment on #1136 of 2026-12-18 10:32 corrects its earlier comment. It reads the first *Done when* clause as "reruns no job that passed, except one that needs a job the command reruns", the same words as `frame/plan.md:70`. Finding 1 is the rule's first sentence that still says otherwise.

What matched: what worked before still works (read). The fix range changes no code: `7c00a7074` changes comments and documents, and `2814122c1` changes one case. Each `to:` line of `frame/design.md` `## Rule changes` stands word for word in its document at the target (executed, a read of each `to:` line against its file, `## Probes`).

What matched: the merge of the base meets this work in no file and no unit (read and executed, as the opening paragraphs say).

What matched: the fix diff touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* that names them, other than the case's own refusal branch, which the round broke again above. It owes no other break.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file, so no file of the change grew past the guide. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to remove or merge.

The suite's label is honest. The close of round 2's second finding claims a red run of the one test file and no run of the suite, and the round ran that file only against its break. Finding 1 is open, so a fix pass comes due next. After the rounds settle, the orchestrator's runs on the real path come due, then its broad run, then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub answers to the call for a run's failed jobs while the run already runs, carried from round 2. The fix range does not change it. `alreadyRunning` matches `already running` with `HTTP 403`, and only the one job's call was read on GitHub (G3). | `.github/scripts/rerun-unstarted.mjs:84`, `:194` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/rerun-unstarted.test.ts` in `<root>/apps/desktop`, with `rerun-unstarted.mjs:194` reading `if (ran.status !== 0) {`, restored after | exit 1; the case at `:349` failed at `:368`, expected 1 and received 0; 26 of 27 cases passed |
| a `python3` read of each `to:` line of `frame/design.md` `## Rule changes` against the file its `file:` line names, from `<root>` | each of the ten `to:` lines stands in its file |
| `git merge-tree --write-tree 5089d8bc9 7f82dac4f` from `<root>`, against `git rev-parse be460afab^{tree}` | the same tree, `917f38718`, so the merge resolved nothing |
| `git grep -n -E 'pull-request-checks\|unplaced-checks\|daemon/github\|rerun-unstarted' HEAD -- <the files the merge brought outside agentory/>` from `<root>` | lines naming the element `pull-request-checks` of the window and `rerun-unstarted.yml` in `docs/testing.md`; no import of the work's modules and no run of the command |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` from `<root>` | exit 0; no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` from `<root>` | exit 0; no line printed |
| `git -C <root> status --porcelain` after the break was restored | printed nothing before this record was written |
