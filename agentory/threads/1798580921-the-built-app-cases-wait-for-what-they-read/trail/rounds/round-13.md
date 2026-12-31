# Review round 13: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: 7ad14d88f1a0ba0d35969c1d1c1f901e1d26027c, fixes 2267e6fbc..7ad14d88f
```

This round answers the two findings of round 12. Both closes hold. The range changes the reading of the lock, its case, the paragraph of `docs/testing.md` in both editions, and records, and nothing else. No finding is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-12#1
```

What holds: the session on the console with its login done now has to say itself that its screen is locked. The two texts of the finding, another person's lock behind an open screen and an open screen as the system goes to sleep, stand in the case and give "not locked". The case passes at the target, and round 12 saw it fail on both texts against the reading before.

```aicd
confirms: round-12#2
```

What holds: *Operational impact* gives #879, #1614 and #512 to the fourth pull request, beside #2060 and #1681, and says the same as the row of *Judgments of the run*.

What matched: the four conditions leave no lock of the screen in use unnamed that Apple's published kernel source knows. While a person at the Mac has the screen locked, their session is the one on the console, its login is done, and it says that its screen is locked. The orchestrator says that it has seen that last key on this Mac while the screen was locked. The kernel then sets `IOConsoleLocked` to `Yes` once the time of the lock has come, by a timer of its own where that time lies ahead. So the one span in which a session says "locked" and the line does not come is the time before the lock holds. With a second person locked behind, the one at the Mac is still named by their own session, and the case holds that text.

What matched: the kernel sets the key by the time of the lock, which it reads from the same list of sessions. That a real lock on this Mac writes that time was read nowhere, and `IOConsoleLocked` at `Yes` was seen on it by nobody the records name. Q1's run shows it. A lock without that time would leave the line out, and the run would go on as it did before this work.

What matched: the paragraph of `docs/testing.md` and its twin say one thing, and it is what the reading does. The release note's new sentence, S14 and H3 say the same.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line in round 12, and the range adds no case.

Cases that drive another program: none in `apps/desktop/test/screen-lock.test.ts`, whose changed case reads texts alone.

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
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screen-lock.test.ts` | `Tests  4 passed (4)` |
