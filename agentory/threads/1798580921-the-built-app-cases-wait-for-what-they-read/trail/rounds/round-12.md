# Review round 12: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: 2267e6fbc9de52f94feff279affc2429bfaa70e2 against origin/release/next
```

This round reads phase 7: the launcher's line on a locked screen (#496) and the mended case on refused lines (#2087). It also reads the merge of the base and the records written since round 11's target. The line can say "locked" where the screen in use is open, and one row of the frame leaves three issues out of this pull request. The rest holds.

## Findings

### 1. The launcher says that the screen is locked where another person's session is the locked one

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/screen-lock.mjs:35`, `apps/desktop/test/screen-lock.test.ts:50`
evidence: executed `node lock.mjs`, a script that hands `lockedIn` two made texts, which gave `true` for both; read Apple's published kernel source, `iokit/Kernel/IOService.cpp` of `apple-oss-distributions/xnu`, `IOService::updateConsoleUsers`; executed the cases of the fix below against the reading as it stands, which failed "says locked for the text of a locked screen, and for no other"
```

Why it matters: the line tells the reader to unlock the screen and run the file again. A reader who believes it takes a real failure for the lock's. The kernel sets `IOConsoleLocked` to `Yes` in more states than the comment names. It takes the time of a lock from the first session that holds one, and that may be the session of a person who is off the console. So with two people logged in, the one at the Mac has an open screen, their session stands on the console with its login done, and the reading says "locked". The kernel sets it also as the system goes to sleep, as when a lid closes, whether or not a screen is locked.

No text of either state was read from a Mac. That the kernel sets the key so was read, and what the reading answers was run. On a Mac with one person logged in, only the second state can come.

The session on the console says itself whether its screen is locked, under `CGSSessionScreenIsLocked`. The kernel reads that key too. With it the reading is right in each state, and it still says "locked" for a locked screen. The fix below passed the four cases of the file:

```diff
--- a/apps/desktop/scripts/screen-lock.mjs
+++ b/apps/desktop/scripts/screen-lock.mjs
@@
- * login window too, where nobody's screen is locked, so a session that stands
- * on the console with its login done has to be listed beside it.
+ * login window too, as the system goes to sleep, and where a person who is off
+ * the console locked theirs, so the session that stands on the console with
+ * its login done has to say itself that its screen is locked.
@@
-  return sessions.split("},{").some((session) => session.includes('"kCGSSessionOnConsoleKey"=Yes') && session.includes('"kCGSessionLoginDoneKey"=Yes'));
+  return sessions.split("},{").some((session) => session.includes('"kCGSSessionOnConsoleKey"=Yes') && session.includes('"kCGSessionLoginDoneKey"=Yes') && session.includes('"CGSSessionScreenIsLocked"=Yes'));
--- a/apps/desktop/test/screen-lock.test.ts
+++ b/apps/desktop/test/screen-lock.test.ts
@@
+      "an open screen, beside the session of a person off the console whose screen is locked": printed("Yes", [session('"CGSSessionScreenIsLocked"=Yes,"kCGSSessionOnConsoleKey"=No,"kCGSessionLoginDoneKey"=Yes,'), session(ON_CONSOLE)]),
+      "an open screen as the system goes to sleep": printed("Yes", [session(ON_CONSOLE)]),
       "a system that lists neither": '+-o Root  <class IORegistryEntry>\n    {\n      "IOKitBuildVersion" = "Darwin"\n    }\n',
```

```aicd
verdict: fixed 1cedcea69
answer: The session on the console with its login done now has to say itself that its screen is locked, under `CGSSessionScreenIsLocked`, beside `IOConsoleLocked`. The case of the texts failed before the fix on the finding's two states and on no other. It gained two texts more, since each of the two older conditions would otherwise be held by no text: a session whose login is not done though it says that it is locked, and a lock whose time has not come, where the published kernel source leaves `IOConsoleLocked` at `No`. `agentic mutate` took out each of the four conditions: 4 red, 0 survived. `docs/testing.md`, its twin, S14, H3 and the changelog fragment say whose screen counts, the two records in 03ad03ee8. Two sentences of `trail/phases/phase-7.md` *What counts as locked* are of its own commit and stand: "takes two things", where HEAD also takes the session's own key, and that the first key alone would name the login window, where it would also name the finding's two states. Cases that drive another program: none in `apps/desktop/test/screen-lock.test.ts`, whose changed case reads texts alone
```

### 2. *Operational impact* leaves #879, #1614 and #512 out of what this pull request finishes

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md:57`
evidence: read `frame/plan.md:57` beside `frame/plan.md:72` and row Q2 of `frame/questions.md`; executed `gh api` over both attempts of the run 52842981406
```

Why it matters: `agentic pr-body` copies this section into the pull request's body. The sentence gives the fourth pull request #2060 and #1681 alone, and leaves #879, #1614 and #512 as `Part of` "until Q2's run has passed". The row of *Judgments of the run* says that the run has answered and that the three close with this pull request. By the body the three would stay open after the merge.

The row is the one that holds. The run's jobs are ten that passed and one that failed, and the log of the failed one names one case, the one of `changes-place.test.ts`. In its place:

```
The first pull request finishes `#305`. The second finishes `#2067`, `#2093`, `#2094`, `#2137` and `#1219`. The third finishes `#2187` and `#1636`. The fourth finishes `#2060` and `#1681`, and `#879`, `#1614` and `#512`, whose cases held in each of the eleven runs of Q2. It is `Part of` `#496` until Q1's.
```

```aicd
verdict: fixed 8f719f2be
answer: *Operational impact* gives the fourth pull request #879, #1614 and #512 too, in the words of the round, and the third #2187 and #1636 alone.
```

## Confirmations

What matched: a reading that hangs, fails or prints another form starts the run as before. The wait ends by the launcher's own timer after two seconds, also where the program goes on. A missing program, a failed one and a text without the two keys each give "not locked". The launcher ends itself once vitest has, so an `ioreg` that never ends holds nothing open. Outside macOS nothing is started.

What matched: the line comes neither at the login window nor in a run over the network while nobody is logged in at the Mac. With a lid closed and a second display on, the kernel sets the key by the lock and not by the lid. Over the network with the screen locked it says so, which is right, since the app opens on that same session.

What matched: the line reaches who has to act. It stands on the error stream directly before vitest's first line, after a wait for the slots and not before it. The broad gate hands its own output to the launcher, so the gate shows it. A file that failed runs once more through the launcher, which says the line again beside that run. It says what can fail, why, and what to do. The app's own cases of a menu no longer need macOS's, so on a locked Mac fewer files need the line than before.

What matched: no reader of the launcher's output trips over it. The gate reads its failures from the file the reporter writes and no text of the error stream. This round ran the cases that compare what a launcher says with a made text of a locked screen first on PATH: `launcher-list`, `suite-turn`, `suite-turn-slots`, `suite-ended-runs`, `test-failures`, `gate-course` and `suite-environment-reads`, beside `screen-lock` and `changes-place`. All 109 cases passed, and the line stood before the run.

What matched: the mended case can still fail for what #2087 is about. The builder broke it twice. This round took a third fault: a list that asks for refused lines again a turn later, outside the call the case counts in. The case turned red at the wait before the count, since the asks then never end. A page that asks again at the refusal itself keeps an ask on its way and fails at the same wait. The late ask the case now passes over is a file's first one, and the end of the case still has every refusal gone once the folder is back.

What matched: each file that reads the new module runs where it changes. `tests-reading.mjs` names the same thirteen files for `screen-lock.mjs` as for the launcher, `screen-lock.test.ts` among them. The two rows `scripts/suite-reads.mjs` gained name the readers its neighbours have.

What matched: `docs/testing.md`, its Korean twin and the release note say what the launcher does, and what it leaves out. The merge of the base met no conflict, and the merge commit holds nothing of its own. The three nits of round 11 are taken in. The rows on the runs on GitHub hold: #2214 passed three times with 687 cases, at a commit that is round 11's target with the workflows changed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed three files.

One subject: `apps/desktop/test/built-app.ts`, `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/workflow-edit.test.ts` The commits since round 11 did not change them, and round 11 judged each.

Cases that drive another program:

- `apps/desktop/test/changes-place.test.ts` "reads again the lines of each file that were refused while the work item's folder was gone, once a list says that it is back, with no press and no read of the list": the folder moved away stands on the asks held back, shown reached by the wait at line 490; the count at line 499 stands on every refusal drawn and a list that says the folder is gone, shown reached by the wait at line 497, and it counts within one call of the page
- `apps/desktop/test/screen-lock.test.ts` "reads the text of the first `ioreg` on PATH": each read stands on the end of the stand-in or of the reading's limit, shown reached by the call's return; the read of the ended stand-in stands on its process gone, shown reached by the wait at line 79
- `apps/desktop/test/screen-lock.test.ts` "says the lock in one line before vitest starts" and "says nothing where no built-app file runs": what the launcher said is read once the launcher ended and its output closed, shown reached by the wait at line 104
- none in `apps/desktop/test/suite-turn.test.ts`, whose helper hands its launchers one more stand-in and whose cases did not change

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified` | `gaps.md` rows 7 and 9 | the orchestrator, by the broad gate |
| Whether the line comes on a Mac whose screen is locked, and whether every built-app file passes there | `frame/questions.md` Q1 | a person, who closes the lid or locks the screen |

## Probes

| Command | Result |
|---|---|
| `lockedIn` over the text of another person's locked session beside an open one on the console, and over the text of an open screen as the system goes to sleep | `true` for both |
| `lockedIn` over what `ioreg` prints on this Mac, unlocked | `false` |
| The nine files named above, with an `ioreg` first on PATH that turns this Mac's own text into a locked one | `Tests  109 passed (109)`, with the line before the run |
| `screen-lock` with finding 1's fix and its two texts | `Tests  4 passed (4)` |
| `screen-lock` with the two texts alone, and `changes-place` with each list asking for refused lines again a turn later in `diff-view.ts` | The case of the texts failed on both. "reads again the lines of each file that were refused" failed at `the window never showed the lines refused again once a list said that the folder is gone`, and so did the case of a file's refusal, A2 and A5 |
| `git show --remerge-diff 2267e6fbc` | No difference |
| `npx --no-install tsc --noEmit`, `node scripts/documents-check.mjs` | Exit 0 |
