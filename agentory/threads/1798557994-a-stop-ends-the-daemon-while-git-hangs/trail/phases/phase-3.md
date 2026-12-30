# Phase 3: 1798557994-a-stop-ends-the-daemon-while-git-hangs

## What this phase found

**What phase 4 stands on.** `docs/architecture.md` *Overall layout* names no place for #2156 now, in both editions. #2173 stands at one, in the rule that opens "A daemon that is not at work stays while a check runs". The one git the daemon still waits for on its thread is that of `apps/desktop/src/daemon/worktree-repository.ts#repositoryOfSync`, which runs before the daemon listens.

**Decisions.** Each is judged against H1, H2, S18, S19 and S20 of `frame/design.md`.

- *One start for the two modules.* `apps/desktop/src/daemon/earlier-releases.ts#gitPrinted` waits for `apps/desktop/src/daemon/bounded-git.ts#execGit`, and `apps/desktop/src/daemon/settle.ts` calls it in place of a start of its own. The two differed in the error of a git that did not start, which `settle.ts` gave with no reason; it says the reason now.
- *A read that came to its limit is no answer.* `readCommit` read each object alone wherever its one `git cat-file --batch` failed, and took each failure of such a read as that object's own. With a git that hangs, one plan would have waited ten minutes for each record, and named each as one git cannot read. An error of `execGit` now says by `ended` that the limit or the stop ended git, and the reading then fails at that git. A git another signal ended reads as before (#1605).
- *What decides after such a read.* The plan throws in place of the sentences "holds no records root" and "No branch is checked out", which `apps/desktop/src/daemon/records-place.ts#git` already gave for a git with no exit code. The settle's commit reads the plan again and compares its stamp before it removes a file, so it removes and commits nothing. A press on a kept directory's row and its carry read the same plan. The close of a release and its settle read by `readSettledAt` and `readRemoval`, whose error the read of the close keeps as its sentence; it asks for no pull request, merge or tag on it, and reads again.
- *The command.* Its gits lead groups of their own now, so the signal of Ctrl-C reaches the command alone. `apps/desktop/src/daemon/settle-main.ts` kills the git it waits for and then ends by that signal, as at the commit read, where one signal reached both.
- *S21 with the built daemon.* No git of a settle holds the thread any more, so that case holds it by a pipe in the place of `daemon.json`, which the stop reads on the thread as its first step.

**What holds the daemon while git hangs at a release's close, after a quit (#2049).** Read in the code, and run in no case for its hours. The wait `release` of `apps/desktop/src/daemon/stay.ts` keeps the daemon while the close goes on without the person. Each git of the read ends at ten minutes and the read with it. The next one follows within two minutes. `apps/desktop/src/daemon/read-failures.ts` counts thirteen failed reads, and the close then stops for the person as `unread`, which ends the wait, about two and a half hours after the first. The reads of the closes follow one another, so with several such releases it takes longer, and the six hours of the stay end it at the latest. At the commit read the first such git held the thread, no timer ran, and the daemon stood for good.

**Limits this phase leaves.**

- The reads of the closes of a daemon's releases run one after another, so a repository that does not answer puts off the close of another repository's release by ten minutes at each read.
- A settle's commit whose git hangs holds the queue of its repository's changes until the limit, as a creation's git does.
- Where the put-back of a settle's removal hangs too, its error is passed over (`apps/desktop/src/daemon/settle-removal.ts#settleRecords`), and the files stay removed in the checkout and staged so. The next plan is blocked and names them.
- The daemon's read of its repositories' commits goes on to its next git after one the stop ended, each with two seconds. With `.git/shallow` as a pipe, the stop ended by its limit of ten seconds in the case of S19 and not by its steps.

**`pnpm run settle` before and after**, in two clones of this repository, one with the sources of `f10a00b90`: no flag, `--list`, `--since v0.21.0`, both, `--since v9.9.9` and `--apply` print the same bytes on both streams and exit with the same code (S20).

```
bash <scratch>/cmp.sh <scratch>
apply.code same        7 exit 2
```

**The runs.**

The files that read the phase's paths, in a clone at `ed11932e4`. The one failure is a case phase 2 wrote, "is named to the daemon's stop too" of `apps/desktop/test/read-limits.test.ts`: it held that the size of the file left out was known by the time the reads were ended, which a loaded machine does not give. The fix pass of round 3 repairs it. The skipped case is the settler's run on a person's login, `apps/desktop/test/role-session-settle.test.ts`, which only `pnpm run role:run:settle` takes.

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the files>
 Test Files  1 failed | 49 passed | 1 skipped (51)
      Tests  1 failed | 725 passed | 1 skipped (727)
```

`<the files>`, under `apps/desktop/test/`: `answer-dialog`, `carry-dialog`, `changes-named`, `daemon-carry`, `daemon-read-limits`, `daemon-release-close-stops`, `daemon-release-close`, `daemon-release-hold`, `daemon-release-left-out`, `daemon-release-number`, `daemon-release-settle-judgment`, `daemon-release-settle`, `daemon-release-signature`, `daemon-settle`, `daemon-stay-acts`, `daemon-stay-calls`, `daemon-stay-release`, `daemon-stop-hangs`, `daemon-stop-reads`, `daemon-unruled-questions`, `decision-carry-checkout`, `decision-carry`, `git-hooks`, `git-past-settings`, `kept-row-act`, `late-reversal-carry`, `planted-gitlinks`, `records-check`, `release-close-stops`, `release-dialog`, `release-hold`, `release-settle-github`, `release-settle-judgment-git`, `release-settle-judgment`, `release-settle-worktree`, `release-settle`, `release-stop-app`, `role-session-settle`, `settle-dialog`, `settle-removal`, `settle`, `tests-reading`, `view-settle`, `bounded-git`, `stop-reads`, `read-limits`, `citations`, `file-sizes`, `reader-rows`, `case-candidates`, `layers`, each with `.test.ts` after it.

**Seen red.**

The two cases of S19 with the built daemon, in a clone whose sources stood at `f10a00b90`. In the first the pane gave nothing back while the plan's git hung. In the second the log said "was cut 12.1 s after it began, since a call held the daemon's thread".

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stop-hangs.test.ts -t "a settle's plan in the built daemon"
      Tests  2 failed | 5 skipped (7)
```

Each of the other new cases against a break of its own. Each break stood in a copy of the sources beside the whole ones, and a test file that reads that copy, so one run took them all, with the breaks of round 3's fix pass beside them. The same cases passed there against a copy with no break. The breaks of this phase:

- `ended` left out of the error of `execGit` at the limit, an ended batch of `readCommit` read as a failed one, and an ended lone read taken as the object's own: each let the plan resolve where the case holds that it is refused ("promise resolved" in place of the rejection)
- `gitPrinted` giving nothing for a git that came to its limit: the refusal of the settle in the daemon named another git, and the release never said that its close could not be read
- the kill of the git under way left out of `settle-main.ts`, and the end by the signal left out: with the first the git ran on past the case's wait, and with the second the script ended with the code 2 in place of the signal

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the copies' test files> -t "came to (its|git's) limit|hangs at the limit|ends the git it waits for|<the fix pass's cases>"
      Tests  10 failed | 25 passed | 344 skipped (379)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the copies' test files> -t "ends the git it waits for"
      Tests  2 failed | 1 passed | 135 skipped (138)
```

The two breaks of `settle-main.ts` passed in the first of these runs, since the script bundles the sources by a path of its own and so read the whole ones. The second run gave each a script that reads its copy.

**The changed files again with every program they start slowed** (`OWLERY_TEST_SLOW=1`), at `ed11932e4` with the fix pass's changes on it:

```
cd apps/desktop && OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle.test.ts test/settle-removal.test.ts test/git-hooks.test.ts test/daemon-read-limits.test.ts test/daemon-release-close.test.ts test/daemon-stop-hangs.test.ts test/held-stop.test.ts test/read-limits.test.ts
      Tests  161 passed (161)
```

Cases that drive another program:

- `apps/desktop/test/daemon-stop-hangs.test.ts` "whose real git waits for good on a file": the pane's input at line 194 and the plan of the other repository at line 196 stand on the plan's git that hangs, shown reached by the wait at line 191; the stop at line 199 stands on both answers, awaited at 195 and 197; the reads at 200 and 202 stand on the daemon's end, awaited at 199
- `apps/desktop/test/daemon-stop-hangs.test.ts` "whose gits each take seconds": the plan at line 226 stands on the push that hangs, shown reached by `pushHangs` at line 222; the stop at line 230 stands on the plan's first git, shown reached by the wait at line 228; the reads at 232 to 235 stand on the daemon's end, awaited at 230
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process where the stop's own first step holds": the signal at line 249 stands on the push that hangs, shown reached by `pushHangs` at line 243, and on the pipe the command at line 247 made; the reads at 252 and 253 stand on the daemon's end, shown reached by the wait at line 250
- `apps/desktop/test/daemon-read-limits.test.ts` "refuses a settle's plan and its commit": the read at line 74 stands on the other repository's answer, awaited at 73; the read at line 78 stands on both refusals, awaited at 75 and 76, and the one at 81 on the settle's answer, awaited at 80
- `apps/desktop/test/daemon-release-close.test.ts` "opens, merges and tags nothing on a read": the ask at line 443 and the read at 445 stand on the git that hangs, shown reached by the wait at line 442; the reads at 447 and 448 stand on the refusal, awaited at 446, and the last wait on the file whose removal at 449 lets git answer
- `apps/desktop/test/settle.test.ts` "run by the package's script, ends the git": the signal at line 128 stands on the git that hangs, shown reached by the wait at line 127; the reads stand on the script's end, awaited at 129
- `apps/desktop/test/settle-removal.test.ts` "reads nothing out of a git that came to its limit": each read stands on the refusal of the act before it, awaited at line 254
- none in `apps/desktop/test/git-hooks.test.ts`, and in the other cases of `apps/desktop/test/settle.test.ts`: they wait for a reading they had without a wait before
