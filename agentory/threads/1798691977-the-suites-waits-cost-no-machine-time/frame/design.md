# Design: the suite's waits cost no machine time

The tree as read at `e0c95e242`.

## Scope

Issues #2221 and #2223, in two pull requests, #2221 first. Items 1 to 3 are #2221's, items 4 to 8 are #2223's.

1. **A wait of the chain client that names no bound of its own counts its 30 s anew at each step of a chain.** The client is `apps/desktop/test/chain-run.ts`'s, and its `chain`, `until`, `message`, `asked` and `startChain` all wait through one function, which this item changes. A step is the begin or the end of a stage, or another state of the chain, as `apps/desktop/test/chain-stages.ts` counts it for `chainEnds`; that module holds the one statement of a step and of the loop over steps, and `chainEnds` and the client both use it. The item mends every call of `c.chain`, those of the 48 files #2221 counts among them, and the waits #2221 names in its nine other files that go through the same client. No test file is edited for those; the ones that call `until` directly are item 2's.
2. **The two waits of `apps/desktop/test/chain-stage-refused.test.ts` that call `waits.ts#until` directly over several stages of a chain wait through the client instead, and so does each other wait of the suite that a count of the steps found over more than one stage of a chain.** F4 of `frame/grounding.md` names the two alone, since it parsed the direct waits that read a chain, and a wait can stand over a chain and read something else, such as the daemon's exit or a file. Round 1 found four more by a count of the steps each wait saw pass, and its fix pass counted the other files (`trail/rounds/round-1.md`, the close of finding 1). A case with no client connected waits through `chain-stages.ts#untilStored`, which reads the steps in the daemon's store, and `daemon-run.ts`'s client counts as the chain client does. A wait of the built app's page keeps one wait for each stage, as `docs/testing.md` asks.
3. **A wait of `apps/desktop/test/waits.ts` rests after a read at least four times as long as that read held the thread, and never less than its interval.** What is measured is the part of the read that runs before it gives the thread back, so a read of the built app's page, which only sends a message, rests as it does today. The item mends the five files #2221 names and every other wait that starts a process in its own thread, 177 in all (F5), with no edit of a test file.
4. **The run that holds the turn names the slots it does not need, and a run that waits takes what it asks from those.** The handovers are H1 and H2. The order in which runs get the turn stays #2105's.
5. **The rule on the spare slots is a subject of its own, in `apps/desktop/scripts/suite-spare.mjs`,** with its cases in `apps/desktop/test/suite-spare.test.ts` and a row in `PATH_READERS` of `scripts/suite-reads.mjs`, as each module the launcher imports has one.
6. **The wait of a one-file run beside a wide run is measured before and after on one mix of runs,** with the base's modules and the branch's, and the figures stand in the phase's record.
7. **What a run that waits in the line opens to the other runs no longer grows with the line at each reading.** Today it asks every place each 10 s and again each time a run before it leaves, so a line of 40 runs can use up the ports the Mac gives out, and every program's connections then fail (`frame/grounding.md` F14 to F16). The change stands in `apps/desktop/scripts/suite-line.mjs`, which answers for the line.
8. **A run that cannot ask who holds a port waits for it, and never reads it as free.** Where the Mac's ports are used up, any failed connection reads as nobody there today, so a run can start beside one that holds the whole machine. Only a refused, a reset or an unanswered closed connection says that nobody is there. Any other error leaves the place held for at most 2 minutes, and the run says the error once. A port that cannot be bound for want of the system's memory or open files (`ENOBUFS`, `ENOMEM`, `ENFILE`) is tried again in the same way, for 2 minutes over all ports together; phase 3 brings that part. The change stands in `apps/desktop/scripts/suite-port.mjs` and its callers.

Out:

- **A turn that spans a set of runs, and a limit that does not count the wait for the machine.** They are #2224's.
- **Every bound and limit of the suite.** `STATE_MS`, `CASE_MS` and a bound a caller names stay as they are. A chain that takes steps without end is ended by the case's limit of 60 s, which names the wait (`docs/testing.md`, the rule opening "A case that Vitest ends at its limit names each call").

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| #2223: "A run that fits the free slots no longer waits for a wide run that cannot start yet" | The waiting wide run asks every slot of the machine, as a run that measures does (`OWLERY_TEST_ALONE=1`) | The later run waits until the wide one has taken its slots; a probe of the base's module gave a one-slot run 7.0 s behind a run of 10 slots that waited 5.6 s | The same; the prototype gave 7.0 s | Such a run needs every slot, so each slot a later run takes can delay it, and the issue's other half asks that its wait keep a bound | An estimate of how long the later run takes, and a bound on what such runs may add together | `open`: it goes with Q1 of `frame/questions.md` |
| #2223: the same words | The later run asks more slots than are spare, though as many are free, because the wide run keeps free slots for itself: 5 slots, where a run of 7 waits on a machine of 10 | It waits (the rule's words in `docs/testing.md`, "a run that waits for many slots takes them before a later run takes one") | It waits | The slots it would take are the ones the wide run waits with, so the same bound would go. In the replay all waits of runs of one and two slots together fell from 83.0 h to 0.1 h, so what this case leaves is with runs of four files and more | The same as the row above | `open`: it goes with Q1 of `frame/questions.md` |
| #2223: the same words | The run that holds the turn was started from a worktree cut before this work | It names no spare slot, since its launcher knows none | Every later run waits as today until that run has its slots. The prototype showed it: 7.7 s behind the base's module, 0.0 s behind the new one | A launcher that is already on a branch cannot be changed from here, and guessing its spare slots from outside would take the bound from it | Nothing in this work: it ends as each worktree merges its base | left out: it ends as each worktree takes the base (2026-12-31) |
| #2223: "Each run of one test file waits behind a wide run of the suite while slots of the machine stand free" | The run is a `Heavy commands` command run through the runner in a pane, and the daemon's limit of heavy commands is full | It waits for the daemon's turn before its launcher starts (`docs/architecture.md`, "A repository names its heavy commands, and the daemon lets as many of them run at once as the machine's limit says") | The same | The limit is the person's setting for the whole machine, for commands of every repository, and the issue places the cost in `suite-turn.mjs` | A command that says how much of the machine it takes, in the daemon's protocol and its order | left out: the limit is a person's setting for every repository's commands (2026-12-31) |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A chain longer than one bound | Given a chain whose steps come in less than 30 s each and which takes longer in all, when a case waits once for its end with `c.chain(id, state)` or `c.until(find)`, then the wait ends at the state | A case of the client on the clock of the case, for each of the two |
| S2 A step that does not come | Given a chain that stopped taking steps, when 30 s pass after its last one, then the wait fails with the message it has today up to what it waited for, and names the last step the chain took, after which nothing came | The same case, with a chain that takes two steps and no third |
| S3 A wait no chain moves under | Given a client whose lists hold no chain, or a wait for something else, when 30 s pass, then it fails with today's message | `chain-run-bounds.test.ts`, whose expectations stay as they are |
| S4 A bound the case names | Given a wait whose caller names a bound, when the chain takes steps, then the bound holds the whole wait | A case of the client beside S1 |
| S5 A read that holds the thread | Given a wait whose find blocks the thread for a time T, when the state has not come, then the next read begins no sooner than 4 T after, and the wait still fails no later than its bound and one read | A case of `waits.ts` with a find that blocks for a set time, held as an order of reads and a rest at least as long, never as an upper bound on the clock |
| S6 A read that costs nothing | Given a find that reads a value in memory or the built app's page, when the state has not come, then the wait reads again at its interval | The cases of `waits-calls.test.ts` as they stand |
| S7 The case that reads git | Given the files #2221 names in its item 3, when they run slowed beside other work, then each passes | The slowed run of phase 2 |
| S8 A small run beside a wide run that waits | Given a run that holds 7 of 10 slots and a second that asks 7 and has the turn, when a run of one file comes, then it starts at once, and says that it took a slot the waiting run does not need | A case with launchers, and one on the module |
| S9 The wide run's bound | Given a run that has the turn, when later runs keep coming, then it starts no later than the end of the last run that held a slot when it got the turn, however many later runs passed it | A case that keeps small runs coming for longer than the holders run and reads that the wide one started before every one of the later runs has gone |
| S10 A run that measures | Given a waiting run that asks every slot, when a run of one file comes, then nothing is spare and it waits behind it | A case on the module |
| S11 Two runs that would pass at once | Given fewer spare slots than two such runs ask together, when both try, then neither keeps a part of what it asks, and no slot is held by two runs | A case on the module |
| S12 A suspended run | Given a run suspended with slots in its hand, or suspended while it holds the turn, then the runs behind it go on as today. At the base: a holder of slots that gives no line keeps those slots alone, and the first of the line goes past a suspended holder of the turn (`docs/testing.md`, "A run that is suspended while it holds the turn or slots keeps from the runs that wait the slots it holds, and no others"). A suspended holder of the turn gives no line, so nobody reads spare slots from it | The cases of #2170 as they stand, and one in which the suspended run's slots are the ones the holder of the turn does not wait for |
| S13 A run ended while it passes | Given a run that is killed at any moment of taking spare slots, then the system frees what it held and its place, as today for every port of the launcher | The launcher's case on ended runs, beside a run that passed |
| S14 Launchers of two builds | Given launchers from before and after this work on one machine, then no slot is taken twice, and a later run waits as today wherever either the holder of the turn or itself is the older one | A case that gives the holder's line without the field; the prototype ran both builds together (F12) |
| S15 A long line | Given a run that waits in the line with several before it, and that has read the whole line once, when a run that is not the nearest one before it leaves, or 10 s pass, then it opens no connection to a run of the line in the first case and one in the second, to the nearest run before it; it reads every place again only once no run it knows of is left before it, or a place that gave no line gives one | A case whose own servers hold the places and count the connections they are given |
| S16 A suspended run in the line | Given a run suspended in the line at any place before another, then the other passes it within 15 s of the time nobody else stands before it, and stands behind it again once it goes on. At the base: a run that is suspended in the line is passed within 15 seconds and stands in its place again (`docs/testing.md`, "A run that ended while it waited frees its place with its process") | The cases of `suite-line.test.ts` on a suspended run as they stand, and one with two suspended runs one after the other |

## User flow

The work changes no flow a user of Owlery follows: it changes the suite's waits and the launcher that starts the suite.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The line of the holder of the turn gains the optional field `spare`: an array of slot ports, in the order a run tries them. The holder writes it at each connection to the turn's port, once it has the turn and has read who holds the slots, and until it lets the turn go. The holder chooses once, and names every slot of the machine but as many as it asks. The slots it keeps for itself are first those of each run it cannot start without, then those of the runs that hold the fewest, the one that began first before the others, then free ones, and a slot whose holder gives no line is never kept while the rest are enough. For each kept slot whose holder is found suspended later it names one slot less, and waits for either of the two; a slot it once kept is never named afterwards. The holder holds none of the slots it names, and takes them itself only where they are free and make up all it lacks. A run that asks one slot, or every slot, writes an empty array. A line without the field, or whose field is no array of slot ports of the machine, names no spare slot | The launcher of every run that waits, from this build on; a launcher of an earlier build passes the field by (`suite-turn.mjs#holderOf`) |
| H2 | What a run that waits for the turn does with H1: as it arrives, and at each reading of the line, at most 10 s apart (`READ_AGAIN_MS`), it reads the field from the holder of the turn. Where the field names at least as many slots as it asks, it binds them in the order named; where it gets all it asks it leaves the line and starts, and where it gets fewer it frees what it bound and waits on. A run that waits at the turn's own port, with no run before it, does the same. Before it keeps them it asks the turn's port once more, and frees them where the list no longer holds them. It binds none while a run before it in the line may ask every slot by H3, nor while a place of the line is held and cannot be asked. It says on its error output, once, that it took slots the waiting run does not need | The other launchers of the machine, by the ports; the person or the agent who reads the run's output |
| H3 | The line of a run that waits in the line, given at each connection to its place, gains the optional field `asked`: how many slots the run asks. A line without the field, as a launcher of an earlier build gives, is one of a run that may ask every slot | The launcher of every run behind it, from this build on, for H2; a launcher of an earlier build passes the field by |

## Rule changes

| Rule | Document |
|---|---|
| A wait of the chain client that names no bound takes its bound for each step of the chain, so a case that waits once for a chain's end needs no wait for each stage; the client of `daemon-run.ts` and `chain-stages.ts#untilStored`, for a case with no client, do the same, and `until` stands over one stage alone; `chainPasses` and `chainEnds` stay for a case that names the stages or reads another source than the client | `docs/testing.md` and `docs/testing.ko.md`, *Waits*, the rule opening "A wait on a course of several stages waits for each stage" |
| A wait rests after each read at least four times as long as the read held the thread, so a wait that reads git does not slow what it waits for | `docs/testing.md` and `docs/testing.ko.md`, *Waits*, the rule opening "Every wait of a test file or a helper goes through" |
| A run that waits takes the slots that the run with the turn does not need, and the run with the turn starts at the latest when the runs that held slots as it got the turn have ended | `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, the rule opening "A run of the launcher takes as many of the machine's slots" |
| A run that cannot ask who holds a port waits for it for at most 2 minutes, says why, and does not take it for free. One that cannot bind a port for want of the system's memory or open files waits too, 2 minutes in all | `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, the rule opening "A run of the launcher takes as many of the machine's slots" |

## Statements of a rewritten fact

### R1 What bound a wait over a chain's stages has

*Scope* item 1 changes it.

```
git grep -nE 'chain client|client of a chain|Each wait below takes|One wait over the whole|과정 전체를 한 번에|chain once it is in the state|Each wait here has the bound|Each wait is for the chain' -- docs scripts CLAUDE.md apps/desktop
```

| Statement | The build |
|---|---|
| `docs/testing.md`, *Waits*, "A wait on a course of several stages waits for each stage." | `rewritten` |
| `docs/testing.ko.md`, the same rule, "여러 단계를 지나는 과정을 기다리는 테스트는" | `rewritten` |
| `apps/desktop/test/chain-run.ts`, "Each wait below takes the bound its caller names" | `rewritten` |
| `apps/desktop/test/chain-run.ts`, "The work item's chain once it is in the state" | `rewritten` |
| `apps/desktop/test/chain-stages.ts`, the head, "One wait over the whole chain has one bound" and "Each wait here has the bound of a single wait" | `rewritten`, since the module now also holds the loop the client uses |
| `apps/desktop/test/chain-stages.ts`, "Each wait is for the chain's next step alone" | `stands`: it says what `chainEnds` does, which stays |
| `apps/desktop/test/chain-run-bounds.test.ts` and `apps/desktop/test/chain-run.test.ts`, "the bound of each wait of the chain client" | `stands`: both titles name the subject, and each case under them waits where no chain takes a step |

### R2 How long a wait lets pass between two reads

*Scope* item 3 changes it.

```
git grep -nE '`POLL_MS`|every `poll`|The time between two reads, in|between two reads of a state|no longer than it needs|필요한 만큼만' -- docs/testing.md docs/testing.ko.md apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/test/waits.ts`, "How long a wait for a state lets pass between two reads of a state the case's own process holds" | `rewritten` |
| `apps/desktop/test/waits.ts`, "The time between two reads, in milliseconds" | `rewritten` |
| `apps/desktop/test/waits.ts`, "reads `find` at once and then every `poll`" | `rewritten` |
| `apps/desktop/test/waits-calls.test.ts`, "gives the find's value once it gives one", and its comment "A find that never gives a value, read for 300 ms" | `stands`: its finds hold the thread for no time that counts |
| `apps/desktop/test/waits.test.ts`, "The wait polled while its case ran, every `POLL_MS` at most" | `stands`: the rest is never shorter than the interval |
| `docs/testing.md`, *Waits*, "A case waits on a state it can read", with "a fast run no longer than it needs", and `docs/testing.ko.md`, the same rule | `stands`: the wait still ends at the state, one rest later at most |

### R3 Which of the runs that wait goes first, and what the run with the turn holds

*Scope* item 4 changes it.

```
git grep -nE 'later run that would|later run that asks|later run of one file|before a later run|behind each run that began|order they began|turn while it waits|먼저 기다리기 시작한|기다리기 시작한 순서' -- docs scripts CLAUDE.md agentory/config.json apps/desktop
```

| Statement | The build |
|---|---|
| `docs/testing.md`, *The runs of a work item*, "A run of the launcher takes as many of the machine's slots", in its bold sentence and in "so a run that waits for many slots takes them before a later run takes one" | `rewritten` |
| `docs/testing.ko.md`, the same rule, "실행기는 vitest를 띄우기 전에" | `rewritten` |
| `apps/desktop/scripts/suite-turn.mjs`, the head, "for many slots holds the turn meanwhile, so a later run that would fit does not pass it" | `rewritten` |
| `apps/desktop/scripts/suite-line.mjs`, the head, "served in the order they began to wait" | `rewritten`: the turn is still served so, and a run can leave the line without it |
| `apps/desktop/test/suite-turn-slots.test.ts`, "holds the turn while it waits for many slots, so a later run that asks fewer waits" | `rewritten`: the later run passes where a slot is spare and waits where none is |
| `apps/desktop/test/suite-turn.test.ts`, "holds the turn while it waits for many slots, so a later run of one file waits" | `rewritten`: it becomes S8 |
| `apps/desktop/test/suite-turn.test.ts`, "starts the runs that wait in the order they began to", with its comment | `stands`: each of its runs asks more than the first leaves spare, which the case's own condition holds |
| `apps/desktop/test/suite-line.test.ts`, "starts them in the order they began to wait" | `stands`: its holder is a program of the case's whose line names no spare slot |
| `apps/desktop/test/suite-ended-runs.test.ts`, "It holds the turn while it waits for its slot" | `stands`: the run it speaks of still does |

### R4 Which runs of the line a waiting run asks, and when

*Scope* item 7 changes it.

```
git grep -nE 'is asked again every|asks no place|passed within 15|15초 안에|asks it again|Asks every place' -- docs/testing.md docs/testing.ko.md apps/desktop/scripts 'apps/desktop/test/suite-*'
```

| Statement | The build |
|---|---|
| `apps/desktop/scripts/suite-line.mjs`, the comment of `joinLine`, "A run that stands before this one is asked again every `readAgainMs`" and "so once `first` has settled it asks no place again" | `rewritten`: the nearest one is asked |
| `apps/desktop/scripts/suite-line.mjs`, "How long a run waits behind another", with "before it asks it again" | `stands`: it gives the time between two questions, which stays |
| `apps/desktop/scripts/suite-line.mjs`, the comment on the reading, "Asks every place but those that gave no line yet" | `stands`: a whole reading still does |
| `docs/testing.md`, *The runs of a work item*, "a run that is suspended in the line is passed within 15 seconds", and `docs/testing.ko.md`, the same rule | `stands`: S16 |
| `apps/desktop/test/suite-line.test.ts`, "has its places after the machine's last slot", with "lets a suspended run be passed within 15 s" | `stands`: the times it holds stay |

## Removes

- nothing
  why: the work replaces a bound over a whole chain and an order without exceptions, each in the unit that holds it, and leaves no unit, case or rule without use; the texts that change are R1 to R4's and those *Scope* item 8 and *Rule changes* name.

## What the daemon could do beyond the issue

None of these is taken.

- **Keep how long each run of the suite waited for the machine.** The launcher keeps a run's record only where it failed or was a whole run, and the wait for slots only in a whole run's, so how much the machine's order costs had to be replayed from the runs that failed. The daemon could keep the wait of each command it runs through the runner.
- **Show the suite's line in the Machine dialog.** Each launcher tells whoever asks what it holds, since when and what it waits for, so the daemon could name the run that holds the machine and the runs behind it, also those started outside a pane.
- **Let a command say how much of the machine it takes.** The daemon's turn counts commands, so a run of one file in a pane waits for another pane's whole gate where the limit is one, though the slots have room for both.

Framed 2026-12-31 by framer, before the build.
