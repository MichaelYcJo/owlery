# Review round 5: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: f889f62cc, fixes 80710cf69..f889f62cc
```

A verifying round by the proofer of rounds 1 to 4, over the sentences that close `round-4#1`. The scripts and the cases are those of round 3's target. This round read the sentences against `takeSlots`, `watch` and `joinLine` and ran no probe, since the probes of rounds 3 and 4 and of the inspection ran the states where a run starts without slots.

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```

What holds: "while the suspended run holds the turn or a slot, each of them can start without its slots too, also where enough are free" is true in each state. Behind a holder of the turn, no run reaches the slots (`apps/desktop/scripts/suite-turn.mjs:226-250`). Behind a holder of a slot, a run that asks it for the first time stops there after 2 s (`:283-288`), one that had its line stops once a later question brings none (`:296-303`), and one that finds enough free slots first has them (`:268-282`). The fix pass was right not to take the four sentences of round 4: a run that had the holder's line passes that slot by and tries the ones above it, which those sentences denied.

What matched, in the other changed sentences:

- "waits about 20 seconds at most for a suspended run": `watch` asks after 10 s and gives 10 s for the line, and a first question gives 2 s. Bound to the wait, it also holds for a run that comes long after the suspension.
- "the run that is next asks it": a run further back that knows the holder of the turn asks it too, but none starts for that answer before it is next.
- "within 2 seconds of the first question there": it holds for the turn's port and for a slot's, and a later question has the 10 s of the sentence before. A place in the line sends no run off without its slots, and its own sentence, 15 seconds, stands as it was and is true (`apps/desktop/scripts/suite-line.mjs:137-150`).

What matched: the two editions of `docs/testing.md` say the same in each changed sentence, and `changelog.md` and `gaps.md` agree with them. #2170 holds the three states, the second and the third in its comments, so the citation in `gaps.md` holds.

Cases that drive another program: `none`

The range changes no test file, so `case-candidates.mjs` was not run again.

## Nits

| What differs | Location |
|---|---|
| H1 has a run start without its slots "about 20 s at most after that holder was suspended". A run that stood in the line meanwhile, and one that comes later, starts later than that. The 20 s bound the wait of the run that is next, as `docs/testing.md` now says | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:82` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a run of one file may pass a waiting run of many slots, as in rounds 1 to 4 | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
