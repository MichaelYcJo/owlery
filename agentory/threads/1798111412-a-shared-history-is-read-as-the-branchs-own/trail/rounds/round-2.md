# Review round 2: 1798111412-a-shared-history-is-read-as-the-branchs-own

```aicd
target: a2844da2ba1ed90d22c8afc6460ac59ae39dcd99, fixes 345cc68108691a015b1f9231e763e0225c176fdd..a2844da2ba1ed90d22c8afc6460ac59ae39dcd99
```

## Findings

### 1. The architecture still says that work the base gained never lapses an inspection before the branch merges it

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:401`, `docs/architecture.ko.md:401`, `apps/desktop/src/daemon/records-place.ts:74`, `docs/architecture.md:343`, `docs/architecture.ko.md:343`
evidence: executed `git grep -n -F 'lapses neither'`; read `docs/architecture.md:343`, `docs/aicd.md:156`, `apps/desktop/src/daemon/daemon-reads.ts:347`
reopens: round-1#2
```

Why it matters: line 401 is the rule on the pull request check. It says that "a change the base gained after the branch's newest gate run, which the branch has not merged, lapses neither that run nor the inspection". Since this work that is false for work the inspected commit had taken back, which is the history of #1948. `docs/aicd.md:156`, `docs/aicd.md:263` and `README.md:71` say the opposite. An agent that works from the architecture would read the new lapse in the check as a defect. The command prints four places. `README.md:71` and `pr-check/README.md:5` hold the exception. Line 401 and the comment on `workflowText` do not, nor does the Korean edition.

Round 1 named the policy's statements of the old fact and missed this one, and the fix pass took the round's list. Line 343 is a smaller case of the same finding. It says the commit marks are read "with the inspection at each move of the branch's head". They are now read with it also when the base gains a commit the branch already held (`daemon-reads.ts#inspectedOf`), as line 419 says of the inspection since the fix.

The comment in the workflow's own text (`records-place.ts:115`) speaks of the gate's run alone and stays true, so no workflow a repository holds changes.

The four edits of `docs/architecture.md` and its Korean edition are four items of `## Rule changes`.

```text
docs/architecture.md:401
  from: lapses neither that run nor the inspection.
  to: lapses neither that run nor the inspection, unless the inspected commit had taken that change back, which lapses the inspection alone.

docs/architecture.ko.md:401
  from: 브랜치가 아직 머지하지 않은 변경은 그 실행도 검수도 무효로 만들지 않습니다.
  to: 브랜치가 아직 머지하지 않은 변경은 그 실행도 검수도 무효로 만들지 않습니다. 다만 검수한 커밋이 그 변경을 되돌려 두었으면 검수만 효력을 잃습니다.

docs/architecture.md:343
  from: read with the inspection at each move of the branch's head (
  to: read with the inspection each time the daemon reads it (

docs/architecture.ko.md:343
  from: 데몬은 브랜치의 head가 움직일 때마다 검수와 함께 읽으며(
  to: 데몬은 검수를 읽을 때마다 함께 읽으며(

apps/desktop/src/daemon/records-place.ts:75, in the comment on workflowText
  from: merged lapses neither the gate's run nor the inspection.
  to: merged lapses neither the gate's run nor, unless the inspected commit had
      taken that change back, the inspection.
```

### 2. An inspection also stands where the branch took out a part of the other work's lines and wrote none of its own, and the corrected sentence says it lapses

```aicd
severity: should
kind: unforeseen defect
location: `docs/aicd.md:156`, `docs/aicd.ko.md:156`, `pr-check/README.md:5`, `apps/desktop/src/daemon/base-gained.ts:72`, `pr-check/lib/base_gained.py:141`, `apps/desktop/test/pr-check-base-gained.test.ts:143`
evidence: executed `python3 -B test_tmp_own.py`, the histories "the added block taken out in part", "the added file cut to its first line", "the edited line deleted" and "the edited file deleted"
reopens: round-1#4
recurs: round-1#4
```

Why it matters: the corrected sentence keeps an inspection only where "the branch wrote lines of its own" over the change or beside it. Everywhere else the sentence before it holds: the inspection lapses "at each path where the head does not hold that change". In four histories the branch writes no line at all, and both readers let the inspection stand:

| What the other work did | What the branch did | The inspected diff | What the pull request removes once the base holds the work |
|---|---|---|---|
| added four lines to a file | took three of them out | one line added | those three lines |
| added a file of four lines | cut it to its first line | a new file of one line | three lines |
| edited one line | deleted that line | the line deleted | that line |
| edited one line of a file | deleted the file | the file deleted | the whole file |

In the last two the inspector saw the removal, and the inspection rightly stands. In the first two the inspected diff shows no removal, as in round 1's finding 4, and that finding's proposed sentence, which the fix took, did not cover them. Taking out part of a block is a commoner act than writing a line in its place. A person who reads the policy is told that the inspection lapses there. The two findings share the functions `lacksChange` and `_lacks_change`, which merge with `--ours`.

This round again proposes no change of the rule. The orchestrator decided in `frame/plan.md` *Judgments of the run* that the rule stands, and S10 keeps an inspection where the branch "edited a file X added", which the second history is. The text has to say what the rule does. What the rule tells is whether a place is back as it was before the change, so the sentence below is given in those words. The two `to:` texts of `## Rule changes` change with it, and the changelog's sentence on the same place may follow. The case of S10 takes one more file, a block taken out in part.

```text
docs/aicd.md:156, in place of "A place where the branch wrote lines of its own over that change or right beside it is read as the branch's own change, and lapses nothing, also where the branch took lines of that work out there.":
  A place the branch did not put back as it was before that change is read as the branch's own change, and lapses nothing: where it wrote lines of its own over the change or right beside it, kept a part of the lines that work added, or deleted the lines or the file that work edited.

docs/aicd.ko.md:156, in place of "브랜치가 그 변경 위나 바로 옆에 자기 줄을 쓴 곳은 브랜치 자신의 변경으로 읽으므로, 그곳에서 그 일의 줄을 지웠더라도 검수는 효력을 잃지 않습니다.":
  브랜치가 그 변경 전의 모습으로 되돌려 놓지 않은 곳은 브랜치 자신의 변경으로 읽으므로 검수가 효력을 잃지 않습니다. 그 변경 위나 바로 옆에 자기 줄을 쓴 곳, 그 일이 더한 줄을 일부만 남긴 곳, 그 일이 고친 줄이나 파일을 지운 곳이 그렇습니다.

pr-check/README.md:5, in place of "a place where the branch wrote lines of its own over that change or right beside it counts as its own change, also where it took lines of that work out there":
  a place the branch did not put back as it was before that change counts as its own change: where it wrote lines of its own over the change or right beside it, kept a part of the lines that work added, or deleted the lines or the file that work edited

apps/desktop/test/pr-check-base-gained.test.ts, beside `beside.txt` in the file list, in the other work's commit and in the case of S10:
  write(repo, "part.txt", nine("one\nguard 1\nguard 2\nguard 3", "nine"));   // the other work
  write(repo, "part.txt", nine("one\nguard 1", "nine"));                     // the branch
```

## Confirmations

```aicd
confirms: round-1#1
```

What holds: both titles read "the branch or its base changed after" and the inspected commit, in the check, in both README rows and in each case that quotes one. `git grep -n -F 'a commit landed after' -- . ':!agentory/threads'` prints nothing. The title is true of a commit, of a merge, of the base alone and of a gate run left behind the head, and stands well inside the 140 characters of a status. No code of the app compares it. The changelog names it.

```aicd
confirms: round-1#3
```

What holds: the form and both README files say that GitHub runs no check again when a base moves and that the earlier status stands until the pull request's next event. `owlery-inspection.yml` starts from `synchronize` and `edited`, the push and the body's edit the README names. The app reads the lapse after its fetch and refuses the merge. `docs/architecture.md:601` states the same fact of GitHub.

```aicd
confirms: round-1#5
```

What holds: with one shared commit and with two, `runsSince` names the same paths, the base's and the other branch's among them. The case of S4 pins the parent and the paths in both orders. The field `merged` had one reader, the removed line. The other callers of `branchedAt`, which are the start of a first phase, round 1's start and the checks' values, read `commit` and `shared`. The rule of `docs/architecture.md:529`, that a merge of the base since the stage's end is read, now holds with two shared commits too.

```aicd
confirms: round-1#6
```

What holds: the new case fails with the recorded base replaced by `null`, and it alone of the file's 31 cases does.

What matched: of round 1's finding 2, the rows and sentences it named hold its texts in both editions. Each of the 14 items of `## Rule changes` has its `from:` once at the base and its `to:` once at the target. Of every other sentence of `docs/`, both README files, `pr-check/README.md`, the role bundle and the app's source that speaks of a lapse, finding 1 names the ones that say otherwise. Sentences such as "it lapses if any commit lands after it" in `docs/product.md` and the window's rules page say one cause and deny no other.

What matched: who reads the lapse. The policy, the architecture's line 419, the head comment of `inspection-state.ts` and `daemon-reads.ts#readBranch` name the same three moments: the head moves, the base gains a commit the branch held, and the daemon starts.

What matched: the daemon and the check answer alike. Neither reader's code changed in the fix pass, only the comments. Over 148 built histories, 120 of them random, both named the same first path or none and gave the same list of paths, the four of finding 2 among them.

What matched: S4, *Scope* item 1 and R3's last row of the frame say what the code does. The correction row of `frame/plan.md` gives the grounds.

What matched: the pair `case-candidates.mjs` prints, `chain-command-shared-commits.test.ts:235` and `pr-check-shared-commits.test.ts:510`, stands. The first holds the daemon's fallback in TypeScript and the second the check's in Python, and neither runs the other's code.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` holds what Owlery hands each stage's session, and the fix pass did not touch it.

One subject: `apps/desktop/src/daemon/commit-reads.ts` holds the reads of commits and paths a chain makes in a worktree, and lost one line in the fix pass.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the run of a work item's chain, and gained one line of a comment in the build.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite's other files, the lint and the typecheck of the whole repository | `gaps.md`, rows 1, 3 and 4 | the broad run |
| One real inspection through a pane, whose verdict holds the new target line | `gaps.md`, row 2 | the orchestrator, whose run was under way during this round |
| How the Changes tab draws the new sentence | `gaps.md`, row 5 | the orchestrator, before the preflight |

## Probes

`<clone>` is a clone of the branch at the target in this round's scratch folder, and `<scratch>` is that folder.

| Command | Result |
|---|---|
| `python3 -B test_tmp_build.py 60` and `python3 -B test_tmp_build2.py 60` in `<scratch>`: round 1's two sets of histories, each read by `chain_check.py#since_cleared` and `base_gained.py#read` | exit 0 both times, no exception. The 20 named histories answer as in round 1, and 1 and 10 of the random ones gave a path of the new rule |
| `python3 -B test_tmp_own.py` in `<scratch>`: eight histories in which the branch only takes lines or a file out | exit 0. The four of finding 2 stand. The other work's edit taken back beside one the branch keeps, its block taken out whole, its file emptied and its file removed each lapse |
| `node scripts/test-in-electron.mjs test/test_tmp_lapse.test.ts` in `<clone>/apps/desktop`: `pathsSinceCleared` and `takenFromGained` beside the check's answers over the three sets, and `runsSince` with one shared commit and with two | exit 0: 148 histories read and none answered differently. `runsSince` gave `base-heavy-input.txt`, `own.txt` and `x.txt` in both |
| `inspection-state.ts:179` with the recorded base replaced by `null`, then `node scripts/test-in-electron.mjs test/inspection-state.test.ts` | 1 of 31 cases failed, the new one |
| `git grep -n -E 'later commit lapsed\|commit after the inspection lapsed\|it reads them again when\|after it changed more than the closing records' -- docs README.md` | `docs/aicd.md:153`, `docs/architecture.md:419` and `docs/design.md:592`, as the close of round 1's finding 2 says |
| `git grep -n -F 'check fails until that run clears'` | the form, its case and round 1's record |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three files: `chain/prompts.ts` 831 lines, `commit-reads.ts` 803, `daemon-chain-run.ts` 959 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line of the branch, the pair judged above |
| `node scripts/documents-check.mjs` | exit 0 |
