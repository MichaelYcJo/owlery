# Review round 2: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: 74ee54ac58f9645549b2e7f59891c57b82492ca5, fixes 0b47a31d72284e93fb333c5976bbcbb2c29410fb..74ee54ac58f9645549b2e7f59891c57b82492ca5
```

A verifying round over the four fixes of round 1. The merge of the base at the target resolved nothing by hand: `git show --remerge-diff` names no path.

## Findings

### 1. For a change of the daemon's commonest data, the new sentence has a phase run up to nine tenths of the built-app files

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:181`, `docs/testing.ko.md:181`
evidence: executed probe 3; `git log origin/release/next --since=2026-12-24 --no-merges --format=%h -- apps/desktop/src/shared/protocol-work-item.ts apps/desktop/src/daemon/repositories.ts apps/desktop/src/shared/protocol.ts`
regression: round-1#3
```

Why it matters: the unit is the paragraph that opens "Of the built-app files, a phase and a fix pass run". The frame narrows a phase's run to the files whose cases open a view it changed. The fix added the name of the data file or the message, as round 1's own snippet had it, and that holds for a file of one subject alone.

The daemon keeps nearly everything it knows of a repository and a work item in `repositories.json`, and sends it in the messages `ready` and `inbox`. A phase that adds one field to a work item changes what the daemon keeps and sends, and a view shows it. By the sentence it searches `repositories\.json`, which names 34 of the 101 built-app files. The sentence's reason is that a case writes the file, so a helper that writes it counts as well, and with the helpers followed as the paragraph says the count is 90. `"inbox"` gives 21 and 46, `"ready"` 36 and 56. Of the 81 commits on `apps/desktop/src` since 2026-12-24, 39 touch one of the three files that hold that data, so this is the common case of a daemon phase and not a rare one. It costs the run that #2025 asked to spare: 2 to 5.5 minutes of the machine's slots at each such phase and fix pass.

The name of the changed field in place of the file's keeps the narrowing. Tried on each field of seven letters or more that the two protocol files of a work item and a repository gained since 2026-12-24, it names 0 or 1 built-app file, and 13 at most with every helper followed. `budgets.json` holds one subject, so #1898 still finds `settings-budgets.test.ts`.

```text
docs/testing.md:181, after the sentence that ends "since a case writes that file for the view to draw.":

Where the file or the message holds many things, as `repositories.json`, `ready` and `inbox` do, the search takes the name of each field the change touched in place of its name.

docs/testing.ko.md:181, after the sentence that ends "그 이름을 담은 상수도 넣습니다.":

`repositories.json`이나 `ready`, `inbox`처럼 그 파일이나 메시지에 여러 가지가 담기면, 그 이름 대신 변경이 건드린 필드의 이름을 넣습니다.
```

```aicd
verdict: fixed 0dd6ad647
answer: The sentence of the record stands in both editions. The two states the round read beside it stand in `gaps.md` *Not done*.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the wait passes only with a pass of each name `--check` gives (`scripts/checks-wait.mjs`, `decide`). On the real answers #1505, #1511 and #1512 end at 3 and name `check` as not listed. The command that `CLAUDE.md` gives ends at 0 on each of the 34 pull requests merged from #2124 to #2181, settles, moves of the version and the release into `main` among them (probe 1).

The three points where the build went past round 1's lines hold. A command with no `--check` ends at 2 before any call, so no caller passes by an old habit. A named check that was skipped ends the wait at 1 only once nothing runs, so a check that is made late is never cut off. That end does not come in ordinary work: the job `check` runs under `if: always()` and the workflow has no path filter, and Owlery's check posts its verdict as a commit status, which has no skipped state, a result that judged nothing being posted as passed. The four pull requests that end so are drafts from #1073 to #1584, whose verdict an earlier release posted as a check run. `--check inspection` alone, for a base that is neither `main` nor a release branch, is what `.github/workflows/check.yml` states: `branches: [main, "release/**"]`.

```aicd
confirms: round-1#2
```
What holds: `workflowRuns` keeps each older run that still runs, once each, and the new case reads the older run's address in the first line. What stays, a failed run behind the other pull request's newer one, is the first row of `gaps.md` *Not done*.

```aicd
confirms: round-1#3
```
What holds: at the parent of 5ef761397 the sentence's own example finds `settings-budgets.test.ts` and one file more. Both editions say one thing. What the sentence does to a file of many subjects is finding 1.

```aicd
confirms: round-1#4
```
What holds: with each answer of the stand-in 2 s late, the cases of the bound pass (probe 2). The second case asks only that no later call was made, and a deadline that the call does not take still fails it.

What matched: what replaced the Node stand-in keeps what it handled. Each of its behaviours was taken out alone and cases were red without it (probe 2): the answers taken in turn, the last one that repeats, the exit code, what goes to stderr, the call that never answers and the note of each call. The exit code 97 of a call that no answer was arranged for is the one part no case needs: with 0 in its place the answer is empty, which the command refuses at 2, so such a call still fails the case that made it. The cases that were joined keep each fact: every joined case names each of its runs in the line it asserts, so one that no longer counted would be missing from it.

What matched: the bullet of `CLAUDE.md`, clause by clause against the script and the workflow files. Each named end is the script's, and "no workflow run the command counts" is true of an older run that waits for an approval, which the command leaves out. The bullet grew by the two sentences the option needs, and each says what a caller has to give.

The round found no other exit 0 that is not true, but for the limits `gaps.md` names and two that need an act on GitHub just before the wait: a body edited or a draft made ready, whose new run of `inspection` is not made yet, and a base changed from a release branch to `main`, where the listed `check` judged the change for the former base.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program: none in `apps/desktop/test/checks-wait.test.ts` and its stand-in `apps/desktop/test/fixtures/checks-wait/gh`: each changed case runs the command to its end by `spawnSync` before it reads, and the ones with a bound a minute gone have the command's 20 s for one read

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the lint and the typecheck over the tree | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md`, row 2 | the orchestrator's broad gate |

## Probes

`<scratch>` is the round's scratch directory. The breaks ran in a clone at the target.

| Command | Result |
|---|---|
| 1. `node scripts/checks-wait.mjs <number> <head> --until 2026-12-29T00:00:00Z --check check --check inspection --repo MichaelYcJo/owlery` over the 34 merged pull requests from #2124 to #2181 and the 19 drafts of the repository, `--check inspection` alone where the base is neither `main` nor a release branch | the merged: 34 at exit 0. The drafts: 3 at exit 0, 4 at exit 3 with no check listed, 8 at exit 1 on a failed check, and 4 at exit 1 on a skipped `inspection` (#1073, #1340, #1394, #1584) |
| 2. One probe file in the clone that breaks one place at a time and runs `node scripts/test-in-electron.mjs test/checks-wait.test.ts` over each break; first the stand-in | the last answer does not repeat: 31 of 59 red. The exit code always 0: 6 red. Nothing to stderr: 6 red. A hanging call answers: 2 red, the two cases with a call still out. No turn taken, and no call noted: not ended after 200 s, the round's own bound, since each case that waits for a second answer runs to its limit of 30 s. The exit code 97 made 0: 59 passed. Each answer 2 s late, over the cases of the bound: 6 passed |
| 2, then `scripts/checks-wait.mjs` | no hold on a name that is not listed: 5 red. A skipped named check passes: 1 red. An older run that goes on is dropped: 1 red, the case of the two pull requests |
| 3. `python3 <scratch>/u.py <pattern>`: the files of `apps/desktop/test` that hold the pattern and whose first line is `// layer: app`, and the count with each helper that holds it followed through the imports | `budgets\.json\|BUDGETS_FILE`: 2, 3. `releases\.json`: 7, 12. `repositories\.json`: 34, 90. `"inbox"`: 21, 46. `"ready"`: 36, 56. Fourteen new fields, such as `branchOwed`, `setupApproved` and `submodules`: 0 or 1, and 13 at most. Of 101 |
