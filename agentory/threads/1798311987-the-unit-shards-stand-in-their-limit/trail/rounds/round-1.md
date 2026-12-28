# Review round 1: 1798311987-the-unit-shards-stand-in-their-limit

```aicd
target: 664b66ee9 against origin/release/next
```

## Findings

### 1. The suite's measurements still say the count of shards stays three

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/measurements/suite-times.md:329`, `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/frame/design.md:48`
evidence: executed `git grep -n -F "count stays three" -- .`; executed `git grep -n -i -E "three shards|3 shards|count=3|샤드 셋" -- . ':!agentory'`
```

Why it matters: the paragraph under *Issue #1030's hosted runs* ends "and the count stays three, inside GitHub's five macOS jobs at once with the `app` job, by the owner's answer of 2026-12-09". It is in the present tense and names the owner's answer as its ground, so it says otherwise than the sentence this change wrote in `docs/testing.md:236`, "The count went to 4". `docs/testing.md:3` sends its reader to this file for the times of each whole run, so a person or an agent who reads both meets two counts, and takes the older one for a standing decision of the owner's. The first command prints this one place. The search of `frame/design.md` *Statements of a rewritten fact* missed it, since its paths leave out `apps/desktop/measurements`. The second command prints no other statement of three as the present count: the rows of release 0.2.2 in `docs/roadmap.md` and `docs/roadmap.ko.md` say what that release brought, and `apps/desktop/test/shards.test.ts` holds a case's own input. A search on words is a sample.

```text
apps/desktop/measurements/suite-times.md:329, the end of the paragraph:
The same deal would give two shards 1,492.4 s each and four shards 746.2 s each, and the count stayed three then, inside GitHub's five macOS jobs at once with the `app` job, by the owner's answer of 2026-12-09. `docs/testing.md` *`check` on GitHub* holds what has moved the count since.

frame/design.md, the command of R1: add `apps/desktop/measurements` to its paths and `stays three` to its words, and add the row:
| `apps/desktop/measurements/suite-times.md`, "the count stays three" | rewritten in the past tense |
```

```aicd
verdict: fixed 58cb6fadc
answer: The paragraph now says the count stayed three then, and names the section that holds what moved it since. The frame's search takes `apps/desktop/measurements` and the words, and its list holds the row. The search, run again, prints no other statement of three as the present count.
```

### 2. The third shard's time in release 0.20.0 is one second off its source

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:236`, `docs/testing.ko.md:236`, `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/frame/grounding.md:7`
evidence: executed `gh run view 51793841100 --json jobs`; executed `git grep -l -F -e "24 min 46" -e "24분 46" -- .`
```

Why it matters: both editions of the policy document state 24 min 46 s. GitHub's record of `unit (3)` in run 51793841100 runs from 13:56:28Z to 14:21:13Z, which is 1,485 s, 24 min 45 s. The figure came from the issue's body. No decision turns on the second, but the document states a measurement a reader can open, and it does not match. The search prints the three files the `location:` line names. The issue's body holds the same figure outside the tree.

```text
docs/testing.md: "ran 27 min 43 s, 24 min 8 s and 24 min 45 s"
docs/testing.ko.md: "27분 43초, 24분 8초, 24분 45초 돌았습니다"
frame/grounding.md, the row of run 51793841100: "24 min 45 s"
```

```aicd
verdict: fixed 58cb6fadc
answer: GitHub's record of the job reads 13:56:28Z to 14:21:13Z, which is 24 min 45 s. Both editions and the frame's grounding say it.
```

### 3. The bound of the run on the real path is shorter than the last release's run took

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/frame/plan.md:18`
evidence: executed `gh api repos/MichaelYcJo/owlery/actions/runs/<run>/attempts/<n>/jobs` for attempts 1 to 5 of 51793841100 and 1 to 2 of 51985530521; read `.github/scripts/rerun-unstarted.mjs:46`
```

Why it matters: the cell bounds the run at 60 minutes from the start of its first macOS job, "within GitHub's five macOS jobs at once". GitHub did not place that many in either run the frame reads. In run 51793841100 each of the four macOS jobs of attempt 1 was cancelled with no runner after 15 minutes, attempts 2 and 3 each placed one job, and the last job ended 125 minutes after the first one's start, or 109 minutes after the first that got a runner. In run 51985530521 `unit (3)` got no runner in attempt 1, while the other three macOS jobs ran and no other run of this repository asked for one, and the run ended 58 minutes after its first macOS job with a single such rerun. This work adds a fifth job to place. The orchestrator stops at the bound (`CLAUDE.md` *Work items across sessions and machines*, the bullet on a run's bound), so at 60 minutes it would probably close the memo's row 1 with no answer, on a run that still advances. The cell also names five jobs at once as the outside limit, and not the one that set these times: GitHub cancels a job it cannot place in about 15 minutes, and `rerun-unstarted.yml` starts the next attempt only once the whole attempt has ended, up to five attempts.

```text
frame/plan.md, *Phases*, the end of the *Verified by* cell:
the run of `check` on the release's pull request, which the orchestrator reads, bound 150 minutes from the start of its first macOS job. Its stages are the shards and `app`, up to 30 minutes each, after the attempts in which GitHub places no runner for a job: it cancels such a job after about 15 minutes, `rerun-unstarted.yml` reruns it once the attempt has ended, up to five attempts, and release 0.20.0's run took 125 minutes this way
```

```aicd
verdict: fixed 58cb6fadc
answer: The cell states 150 minutes, the stages, the cancel after 15 minutes without a runner and the attempts, as the finding's text has them, and the frame's grounding names the runners GitHub did not place.
```

## Confirmations

What matched: the change does what the issue asks, in the matrix, the deal's `--count`, the fallback's `--shard`, the step's name and the two editions of `docs/testing.md`, which say one thing: when the limit moves the count, and that a full five macOS jobs are answered by less work, no fifth shard and no longer limit. The issue's third item is the release's own run, and `gaps.md` row 1 holds it. By the figures of run 51985530521 the runner of its first shard spent 3,324 s on files the deal weighed at about 2,994 s, so a shard of 2,330 s on that runner takes about 23 minutes with the setup and the typecheck, under the rule's 25.

What matched: what worked before still works. `shards.mjs --deal --count=4` run against the live repository read run 51793841100, whose records are of three shards, and dealt the tree's 769 files into 2,323.1 s, 2,323.1 s, 2,330.0 s and 2,320.0 s, each file once; `--pick` gave each of the four shards its list. `newestRecords` counts the shards from the earlier run's own jobs and not from `--count`, and `slowdowns.mjs`, `artifact-runs.mjs` and `rerun-unstarted.mjs` read no count.

What matched: a test protects each seam the diff touches. `apps/desktop/test/check-workflow.test.ts` fails with the fallback alone at `/3` and with a fifth shard in the matrix, and the build's claim holds the deal's `--count`. That no case fails with every figure at 3 is stated in `routing.md`, and a count is a setting the rule chooses.

What matched: the documents' other figures stand in their sources: 27 min 43 s, 24 min 8 s, 20 min 3 s and 21 min 17 s, the cancel at 30 minutes, 3,099 s dealt, 3,324 s of files run and 2,257 s in the second shard by vitest's lines, and about 2,320 s for each of four.

Cases that drive another program: none

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so neither leaves a line to judge.

## Nits

| What differs | Location |
|---|---|
| "held 9,296 s in the records the run dealt from": the records hold 8,614 s for 731 of the 769 files, and the deal weighed the other 38 at their layer's mean. "9,296 s as the run weighed them, by the records it dealt from and a layer's mean time for a new file" says it | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/frame/grounding.md:3` |
| The title says the release's check runs its tests in four parts, where the built-app files are a fifth job; the body says it right. "the release's check runs the tests that need no window in four parts" says it | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/changelog.md:1` |
| The frame cites the section *The CI* of `docs/testing.md`, which has no such heading: the paragraph stands under *`check` on GitHub*, "`check` on GitHub" in the heading's words | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/frame/design.md` *Scope* item 2 and *Rule changes* |
| "ran out its 30 minutes on a slow machine of GitHub's": the runner of the cancelled shard ran the files at about the speed of release 0.20.0's runners (`## Probes`, last row), so the suite's growth with an ordinary runner reaches the limit. "one of them ran out its 30 minutes" without the machine says it | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/changelog.md:3` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether each of the four `unit` jobs ends within 30 minutes on GitHub's runners, and whether GitHub places five macOS jobs of one run | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/gaps.md` row 1 | the orchestrator, on the release's pull request |

## Probes

`<scratch>` is the round's scratch directory, and the breaks ran in a clone of the target there.

| Command | Result |
|---|---|
| `node apps/desktop/scripts/shards.mjs --deal --count=4 --records=<scratch>/rec --out=<scratch>/out.txt --root=apps/desktop --repo=MichaelYcJo/owlery --run=99999999999` | exit 0; read run 51793841100, downloaded its three shards' records, dealt 188, 189, 188 and 204 files, 769 in all and none twice |
| `shards.mjs --pick=<1 to 4>` with that output as `SHARDS` | 188, 189, 188 and 204 lines |
| The fallback's `/4` set to `/3`, then `node scripts/test-in-electron.mjs --project logic test/check-workflow.test.ts --bail=1` | exit 1; the case "changes deals the files at the matrix's count ..." failed on the fallback's line |
| The matrix set to `[1, 2, 3, 4, 5]`, then the same command | exit 1; the same case failed, "the macOS jobs of one run of check: expected 6 to be less than or equal to 5" |
| `test_tmp_figures.py`, a sum of vitest's line for each file in the three `unit` logs of run 51985530521 beside the times records of run 51793841100 | 3,324.7 s in 247 files of the first shard, 2,257.0 s in the second, 2,394.4 s in the third; each file the first shard ran to its end is in the sum, and none hung. Among the files that took 5 s or more in release 0.20.0's run, the median ratio to that run is 1.03 in the first shard, 0.73 in the second and 0.77 in the third, so the runners did differ in speed; the first shard's was no slower than release 0.20.0's, and `daemon-bring-up.test.ts` alone took 264.8 s there against 135.3 s |
