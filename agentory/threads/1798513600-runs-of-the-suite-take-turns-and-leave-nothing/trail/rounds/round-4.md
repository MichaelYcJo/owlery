# Review round 4: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: 80710cf69, fixes 9737c19b8..80710cf69
```

A verifying round by the proofer of rounds 1 to 3, over the repair of the sentences the inspection withheld on. No code and no case changed since round 3. The probe started each run in a process of its own, on turn's ports of the round's own, and called the base's `suite-turn.mjs` from a copy beside the target's.

## Findings

### 1. Behind a suspended run that holds a slot, the texts give each later run its slots where enough are free, and it starts without them where the suspended run holds a lower slot

```aicd
severity: must
kind: unforeseen defect
location: `docs/testing.md:188`, `docs/testing.ko.md:188`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md:15`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md:15`
evidence: executed the probe of `## Probes`, at the target and at the base; executed `git grep -n -E "where enough are free|where too few are free|넉넉할 때는" -- docs apps/desktop/scripts agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing`; read `apps/desktop/scripts/suite-turn.mjs:262-303`
regression: round-2#1
```

Why it matters: the repair is right for a suspended holder of the turn, and leaves the other half of the sentence false. A run tries the slots one by one from the lowest port up. At the first one whose holder never gave it a line and is silent for 2 s, it starts without its slots at once, and tries none above. In the probe the suspended run held the lowest of 4 slots. Of two later runs that asked 1 slot each, both started with none while slots above were free. They got theirs only where the suspended run held the highest slot. A run takes the lowest free slots, so a run that started on a quiet machine holds the lowest, and that is the usual case.

So a person who reads the rule expects the later runs to be counted while one run is suspended, and they are not. The rule also contradicts its own later sentence, by which a run starts without its slots where whoever holds a slot's port "gives no line within 2 seconds of the first question". That makes it a `must` by the plugin's `skills/code-review/SKILL.md` *The record*: a sentence the change wrote says otherwise than another sentence the tree holds outside the work item's records. The sentence came in with the fix of `round-2#1`, and round 3 read it and did not see this.

The base behaves the same, so the repair is of the sentences. The search printed the four places of `location:`. It is a sample, since it reads the words. This round also read each sentence on a suspended run in the frame and in the comments of the three modules, and found none that says otherwise than the code.

```markdown
<!-- docs/testing.md, in place of "Where the suspended run holds slots, each has its slots where enough are free and otherwise starts without them in the same way." -->
Where the suspended run holds slots, each tries the slots from the lowest port up, and has its slots only where it finds enough free ones before it comes to a slot of the suspended run. Otherwise it starts without them, also where slots above that one are free.

<!-- docs/testing.ko.md, in place of "멈춰 세워진 실행이 자리를 가지고 있으면, 저마다 빈 자리가 넉넉할 때는 자리를 잡고 그렇지 않으면 같은 방식으로 자리 없이 시작합니다." -->
멈춰 세워진 실행이 자리를 가지고 있으면, 저마다 가장 낮은 포트의 자리부터 차례로 잡아 보고, 멈춰 세워진 실행의 자리에 닿기 전에 빈 자리를 넉넉히 찾을 때만 자리를 잡습니다. 그렇지 않으면 그보다 높은 자리가 비어 있어도 자리 없이 시작합니다.

<!-- changelog.md, in place of "Behind a suspended run that holds slots, each starts without its slots only where too few are free." -->
Behind a suspended run that holds slots, each has its slots only where it finds enough free ones before it comes to a slot of that run, and starts without them otherwise.

<!-- gaps.md, in place of "Behind a suspended run that holds slots, each starts so only where too few are free." -->
Behind a suspended run that holds slots, each tries the slots from the lowest port up and starts so where it comes to a slot of that run before it has enough, also where slots above it are free, as before this work.
```

```aicd
verdict: fixed bac153c61
answer: `9ab26f278` and `bac153c61` put one sentence in place of the two on a holder of slots and of the turn, in all four places: while the suspended run holds the turn or a slot, each later run can start without its slots too, also where enough are free. The round's four sentences are true of a holder that never gave the later run its line, but not of one that gave it and fell silent later, since the run has then tried the slots above it, so they were not taken. The same read bound the 20 seconds to the wait for a suspended run and not to the suspension, named the run that waits as the next one, and tied the 2 seconds to a port a run comes to. The search still prints `docs/testing.md:188` and `changelog.md:15`, on the new words "also where enough are free", and three lines of `inspection.md` that quote the old ones. No code and no case changed, and no test file reads the four documents
```

## Confirmations

What matched: behind a run that is suspended while it holds the turn, each run starts without its slots, however many are free, until that run goes on or ends. Read at `apps/desktop/scripts/suite-turn.mjs:226-250`: no run reaches the slots before it has bound the turn's port. The inspection's probe showed the same.

What matched: the two editions of `docs/testing.md` say the same in the repaired sentences, the false one included.

What matched: `gaps.md` names the case `round-3#1` was deferred with, and the 2 s that a holder of the turn has where it ran out its 10 s before, both as the code does it. #2170 is open and holds the first of the two.

Cases that drive another program: `none`

The range changes no test file, so `case-candidates.mjs` was not run again, and rounds 1 to 3 judged each line it prints for these files.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a run of one file may pass a waiting run of many slots, as in rounds 1 to 3 | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| Four slots: one run holds one and another the other three, C and D wait for one slot each, `SIGSTOP` to the first and `SIGKILL` to the second, then E asks one. The suspended run holds the lowest slot | `at the base:` C held a slot, D and E each started with none after 2 s, `at the target:` the same |
| The same with the suspended run on the highest slot | `at the base:` C, D and E each held a slot at once, `at the target:` the same |
