# Review round 2: 1797389208-finders-read-the-artifact-list

```iadd
target: 39ae12fa6, fixes cac1d9e31..baefc08fa
```

This is a verifying round. It opened `trail/rounds/round-1.md` and `inspection.md` first, then reviewed the diff of the fixes, `apps/desktop/scripts/slowdowns.mjs` and `apps/desktop/test/slowdowns.test.ts`, with the code they call. It worked in a clone of its own, `<scratch>/clone`, where `<scratch>` is the round's scratch directory, with the worktree's `node_modules` folders copied in. Carried, not re-derived: the coordinates of round 1 (the module `apps/desktop/scripts/artifact-runs.mjs`, where `slowdowns.mjs` calls it) and the inspector's rows of `inspection.md` on the real path of A7 and A8. Every verdict below was read or run at `39ae12fa6`.

## Findings

No finding. Each of round 1's two closes holds, and the case `baefc08fa` added holds the part of finding 2's close that the inspector named.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the case "gives each page of the list of artifacts the time left before the deadline, and makes no call of a page once none is left (A8)" stands at `apps/desktop/test/slowdowns.test.ts:351`. The fix is a test and nothing else, and the page call was already bounded at `apps/desktop/scripts/slowdowns.mjs:271`. The inspector broke that guard at `efbf45534` and got exactly this case red (`inspection.md`, *Claims re-run*). This round read the case: its clock moves 50 s a page, it expects limits `[60_000, 60_000, 20_000]` and no fourth call, so it opens the window the finding named. The fix replaced no mechanism and the finding has no `recurs:` line, so no list is owed.

```iadd
confirms: round-1#2
```
What holds: the close holds, now with the part the inspector withheld. At `apps/desktop/scripts/slowdowns.mjs:282` and `:285` `earlierRuns` returns `cut` on both returns, and `main` prints the line "The list of artifacts holds more than 10 pages, and only the first 10 were read." (`:376`) between the runs' own lines and the line of `ended`. `ended` is `null` unless a call ran out its time, so the false reason of round 1 is gone (executed: `git grep -n -F 'pages of the list of artifacts and stopped'` prints only records, none of code or a test). The case `baefc08fa`, "says both that the list was cut and why the reading ended, where a download after a cut list runs out its limit (A10)", at `apps/desktop/test/slowdowns.test.ts:368`, holds the timeout return. Executed in `<scratch>/clone/apps/desktop`: with `return { found, cut, ended: limit` replaced by `return { found, cut: false, ended: limit` in `slowdowns.mjs`, `node scripts/test-in-electron.mjs test/slowdowns.test.ts` exited 1 and only that case failed (1 of 20). Its failing line reads the first line of the summary, where the cut line was expected and the deadline's line stood first, so it fails for the guard it names. Restored, the 20 cases pass. The class of the fix is `earlierRuns`'s two returns and the two lines `main` joins; the first return is held by A10's case and the second by the case at `:348`, the cut where no deadline fell.

What matched: the change since round 1 does what issue #1338 asks and takes back nothing that worked. The fix diff changes the summary's sentences and the return shape of `earlierRuns`, which is not exported and which no other module imports (read: `apps/desktop/scripts/slowdowns.mjs:245-285`). A person now reads the line that says the list was cut in every case where it was, and the reason for a stop only where a call ran out its time. The line is the one `shards.mjs` prints for the same cut.

What matched: the seams of the fix diff were broken. The diff touches one seam, the cut handed from `earlierRuns` to `main`, on its two returns. The timeout return was broken as the probe row below gives, and the case `baefc08fa` failed. The other return, the break of `cut` there, is held by the case at `apps/desktop/test/slowdowns.test.ts:348`, which the inspector broke at `efbf45534` as the mutation `cut = listed.cut;` removed (`inspection.md`, *Claims re-run*, 1 case failed).

What matched: the case candidates. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`, run from the worktree's top, printed no line and exited 0, so no case of the change is a candidate to judge. Each new case of the fixes stands beside its group by what it holds: the page deadline case holds the clock and the limits, A10's case holds the two lines at once, and neither duplicates the cases at `:303` and `:332`.

What matched: the file lengths. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, run from the worktree's top, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.9.0." and exited 0, so no file is named to judge.

What matched: the records the commits after round 1 changed, read as their reader acts on them. The prefix row of `frame/plan.md` *Judgments of the run* opens with a date and states a judgment and its grounds, and the title's `fix:` agrees with the issue's. `pr.md` holds `Closes #1338` and the attribution line. The *Verified by* cell of phase 1 now says `slowdowns` names the count of the earlier runs, as the real run printed it, which closes round 1's nit. The phase record's correction of run 49692072911 holds (executed: `gh run view 49692072911 --json headBranch,event,displayTitle` read the head branch `chore/1334-macos-suite-on-the-release-pull-request`, event `pull_request`, titled "chore: draft into main to read #1334's hosted run, not to merge"; `gh pr view 1340` read the same branch as a draft into `main`). No fact is carried from the inspector's verdict, which reads the broad gate at `efbf45534`; the gate record at `39ae12fa6` stands in the worktree, uncommitted, and this round does not read it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck over the tree: `unverified`. The round ran only the one narrow file and the break above (contract rule 2). | the broad gate | the orchestrator |
| How long a page of the list takes on GitHub's runner (G8) | `agentory/threads/1797389208-finders-read-the-artifact-list/gaps.md` `## Not verified` | the orchestrator, on the release's pull request into `main` |
| The uncommitted change to `trail/gate.md` in the worktree (a gate block at `39ae12fa6`) was not read as a claim and is not part of the target. | `agentory/threads/1797389208-finders-read-the-artifact-list/trail/gate.md` | the orchestrator, who commits it |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/slowdowns.test.ts` in `<scratch>/clone/apps/desktop`, with `apps/desktop/scripts/slowdowns.mjs` returning `cut: false` on the timeout return | exit 1, 1 of 20 failed: the case of A10 at `test/slowdowns.test.ts:379`, whose first expected line, the cut line, was missing |
| the same command, with the file restored | exit 0, 20 of 20 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` | exit 0, no line |
