# Review round 3: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: de8dd87b6, fixes 6cd8d0ede..de8dd87b6
```

The round judges the move of the typecheck from the first shard of `unit` into the job `app`, and the records' commits since round 2. The merge of the base in the range resolved nothing by hand.

## Findings

### 1. The records still say that phase 1 waits for the tag of 0.23.0, that no workflow changes, and that shard 1 runs the typecheck

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/routing.md:24`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:42`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:54`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md:9`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md:33`
evidence: executed `git grep -n -E "0\.23\.0|typecheck|no workflow" -- agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/routing.md agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame`
```

Why it matters: the new row of `frame/plan.md` *Judgments of the run* puts phase 1 into release 0.23.0. `routing.md` says "Nothing of this work merges before `v0.23.0` is tagged", and *Overlap with the release* that phase 1 merges "as soon as `v0.23.0` is tagged". Whoever merges, or takes the work over, by either sentence holds phase 1 back from the release it is to help, or merges it against the record. The row on the title's prefix rests on a diff with "no workflow", and the diff now changes `check.yml`. The prefix itself stays right. In the design, *Scope* does not name the move, and *What the sum has to fall to* takes 180 s of file time off shard 1's room for a typecheck it no longer runs, which is the figure phase 4 reads its run against.

The command finds the sentences by their words and is a sample of the fact's statements.

```
routing.md:24, in place of "Nothing of this work merges before `v0.23.0` is tagged."
Phase 1 merges into release 0.23.0, whose check it takes time off (`frame/plan.md` *Judgments of the run*). Phases 2 to 4 merge after `v0.23.0` is tagged.

frame/plan.md:42, in place of the first sentence
Phase 1 merges on its own before `v0.23.0` is tagged (*Judgments of the run*), and phases 2 to 4 form a second part after it.

frame/plan.md:54, the grounds
The diff changes `apps/desktop/src/daemon/`, which is what a person notices. The one workflow it changes, `check.yml`, runs the same checks in another job

frame/design.md:9, after "This work lowers the time those files take in all."
It also moves the typecheck out of the first shard into the job `app`.

frame/design.md:33, in place of the sentence that opens "Shard 1 also runs the typecheck"
The typecheck, which took shard 1 up to about 90 s on 3 cores, runs in `app` from phase 1 on, so the four shards have the same room.
```

```aicd
verdict: fixed 37f8ed7ae
answer: Each of the five sentences stands as the round gives it. The plan's new row says by how much each shard fell short and what the typecheck took in each attempt.
```

### 2. The workflow and both editions say that each shard takes nearly all of its limit, and two of four do not

```aicd
severity: should
kind: unforeseen defect
location: `.github/workflows/check.yml:227`, `docs/testing.md:254`, `docs/testing.ko.md:254`, `apps/desktop/test/check-workflow.test.ts:156`
evidence: executed `git grep -n -E "nearly all of|거의 다 쓰므로" -- docs .github apps/desktop/test`, and the jobs of each attempt of runs 52478716764, 52954191084 and 52996508655 as GitHub lists them
```

Why it matters: the documents state it with no date, as what holds. In run 52996508655 the second shard ended in 14.3 minutes and the third in 21.6, and in run 52954191084 the first in 15.0 and the third in 23.7. Phases 1 to 3 are there to make the sentence false of the others too, and phase 4 rewrites the rule of the deal and not this row, so nobody is sent to it then. The person who next asks where a step belongs reads these sentences. A dated one stays true. It has no wrong effect on the check today, so it can go with the fix of finding 1 or be put off.

```
docs/testing.md:254, the third cell
the install, the typecheck and `pnpm --filter @owlery/desktop run test:app`. The typecheck stands here and not in a shard of `unit`, since in the runs of release 0.23.0's pull request of 2026-12-31 this job ended in 14 and 17 minutes of its 30, and three of the four shards ran out theirs (issue #2073)

docs/testing.ko.md:254, the third cell
설치, 타입 검사, `pnpm --filter @owlery/desktop run test:app`. 타입 검사를 `unit` 샤드가 아니라 여기서 돌리는 까닭은, 2026-12-31에 릴리스 0.23.0의 PR을 돌린 실행들에서 이 작업은 제한 30분 가운데 14분과 17분에 끝났고 샤드 넷 가운데 셋은 제한을 넘겼기 때문입니다(이슈 #2073)

.github/workflows/check.yml:226-227
      # The typecheck stands here and not in a shard of `unit`: in release
      # 0.23.0's runs of 2026-12-31 this job took about half its limit, and
      # three of the four shards ran out theirs (issue #2073).

apps/desktop/test/check-workflow.test.ts:156, the end of the title
and no shard of unit does (#2073)
```

```aicd
verdict: fixed 37f8ed7ae
answer: The dated text stands in both editions and in the workflow, and the case's title names no reason.
```

## Confirmations

Round 2 closed no finding, so there is no close to confirm. Its two nits on `trail/phases/phase-1.md` are corrected, and both sentences are true of `commit-files.ts` and of the stand-in of `daemon-record-reads.test.ts`.

What matched: whether anything else counts on the typecheck in shard 1. Nothing does. `rerun-unstarted.mjs` reads the step `install` alone. `shards.mjs` deals by the files' times and gave the first shard no smaller share for its typecheck. `slowdowns.mjs` reads times records. The typecheck in `rerun-unstarted`'s fixture is a kept answer of GitHub's. No other sentence of either edition or of the workflows places it in `unit`.

What matched: whether a type error is still a red check. The step fails the job `app`, and `check` passes a change into `main` only where `unit` and `app` both succeeded. What changes is what else such a run tells: the built-app files do not run after a type error, where before it was a quarter of the other files.

What matched: whether both editions say what the workflow does, but for finding 2. The jobs that allow Node 4 GB, the row of `unit` and the row of `app` agree with the steps, and with each other.

What matched: whether the typecheck's memory can stand beside the built-app files. It cannot. `tsc --noEmit` watches nothing and leaves no process, and GitHub starts a step only once the one before it has ended. `NODE_OPTIONS` is set on the typecheck's step alone, so the app under test does not run with it.

What matched: whether `app` has the room. It ran 14.1 to 16.8 minutes in the three runs, and the typecheck took 26 to 72 s, so it ends near 18 of its 30 minutes, and near 24 on a runner 1.34 times as slow.

Cases that drive another program: none in `apps/desktop/test/check-workflow.test.ts`: the new case reads the workflow's text

## Nits

| What differs | Location |
|---|---|
| "Each one to two minutes short" holds of the fourth shard, which had 166 s to 239 s of files left at two at once. The first had 27 s, 100 s and 367 s left in attempts 2, 3 and 4, which is from a quarter of a minute to three minutes, by the times of earlier runs | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:55` |
| "The typecheck took 54 s of the first shard" is attempt 3 alone. The three attempts took 37 s, 54 s and 66 s | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:55` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether phase 1 with this move ends the shards in time. The move gives the first shard its 26 s to 72 s and the fourth nothing, so the fourth's one to two minutes rest on what the daemon no longer asks git | `.github/workflows/check.yml` | the orchestrator, by the next run of release 0.23.0's check |
| Whether every test file passes at this commit | `apps/desktop/test` | the broad run of the orchestrator, already an open row of `gaps.md` |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/check-workflow.test.ts test/check-workflow-result.test.ts test/rerun-unstarted.test.ts test/shards.test.ts test/slowdowns.test.ts test/limits.test.ts test/citations.test.ts`, from `apps/desktop` in a clone | 102 cases passed |
| `test/check-workflow.test.ts` with the step put back into `unit` | the new case alone of 14 failed |
| The jobs of each attempt of the three runs, from GitHub's list, a job carried over counted once | `app`: 14.6, 16.8 and 14.1 minutes. In attempts 2, 3 and 4 of run 52996508655 `unit (1)` and `unit (4)` were cancelled at 30 minutes |
| The logs of those six cancelled jobs | no case failed; 8, 28 and 77 files of the first shard and 46, 36 and 45 of the fourth had not ended |
