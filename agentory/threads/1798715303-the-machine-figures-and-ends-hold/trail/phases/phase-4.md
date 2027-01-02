# Phase 4: 1798715303-the-machine-figures-and-ends-hold

## What this phase found

**The frame, judged.** It held, with two gaps that the build filled.

- **The reading before the list.** A press first asks `/bin/ps` whose the process is, for 2 seconds at most, and on a Mac too busy to list its programs that reading fails first. The person then read that Owlery cannot tell which process it is, which is not S8's sentence. At the press that reading now has 10 seconds too, and where it says nothing of the process the person read of, the answer is S8's sentence. Judged against S8 of `frame/design.md`; the reader is the round. So a press can take about 21 seconds before it says that it ended nothing.
- **Two more rules stated the old fact.** R2 and *Rule changes* of `frame/design.md` name one rule of `docs/architecture.md` *Overall layout*. The rule on a stop that leaves no git at work, and the one on a daemon that is not at work, also said that the list has 2 seconds and the process is then ended alone. Both are rewritten, in both editions; the reader is the settle.

**Choices the frame left open** (`frame/plan.md` *Alternatives considered*, the rows on limits and words).

- A held stop keeps 2 seconds for each reading and takes the next one half a second later. The app waits 15 seconds for a stop, which has room for one such reading and not for one of 10.
- S8's sentence is `apps/desktop/src/main/held-daemon.ts#unlistedSays`. It reads the same in the status line, where a person who closed the dialog finds it, so it names no button. It says "the Mac gave it no list" and not that the Mac was too slow, since a refused start gives none either.
- The view `daemon-unlisted` of the screenshot run is new, and stands after `daemon-silent`. Each shows the dialog of a complete quit.

**R4's sentences** say what H5 shows and no more: one session, cut while a command of it ran, on Claude Code 2.1.358 against a stand-in model. The rules say that a session can go on, and not that it does.

**What the act decides by, and the step after it.** The press lists the programs first, and then looks at the log for the line of a stop and at the hold, with no wait between that look and the signal. Where no list came it looks at the hold again too, so a process that is gone by then is told as done.

**The runs**, each exit 0. At `6d2af2c53`: `stop-limit`, `citations`: 42 passed; `daemon-client`, `daemon-look`: 38; the typecheck of `apps/desktop`. At `c6fac223a`, which that commit changes in one comment: `held-dialogs`: 12; `citations`, `file-sizes`: 24; `reader-rows`, `launcher-list`: 7; `node scripts/documents-check.mjs`. At `e65c150c0`, which the two commits after it change in documents and that comment: `held-daemon-app`, `window-without-daemon-app`: 4; `view-removal`, `screenshot-command`: 63; `held-stop`, `held-daemon`: 32. `held-daemon-guards` and `stop-limit`, 52 passed, ran on the tree that `ff8063b8a` holds. The real path of S8 is the first case of `held-daemon-app`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed three lines. Two are phase 3's run (`trail/phases/phase-3.md`), and the third names the list `VIEWS` of `apps/desktop/test/screenshots.ts`, which the screenshot run reads.

**Seen red.** The cases of S8, S9 and S10 against the sources before the phase, 6 failed of 9 run. The three that passed hold what stands: another daemon that took the folder, a stop begun meanwhile, and a case whose name the filter also matched.

```
agentic red --timeout 1200 --from d831bd1ac --tests "<scratch>/suite.sh -t 'S8|S9|S10 of #2227|no list|no reading' test/held-daemon-guards.test.ts test/stop-limit.test.ts test/view-removal.test.ts" apps/desktop/src/main/held-daemon.ts apps/desktop/src/daemon/held-stop.ts apps/desktop/src/renderer/view/removal.ts
agentic red: red (exit 1 with the paths as d831bd1ac holds them, exit 0 at HEAD e65c150c0; 0 of 3 paths did not stand at d831bd1ac, and 0 files of HEAD's were taken out; 18.4s)
```

The case in the built app, where the press ended the process before the change:

```
agentic red --timeout 1200 --from d831bd1ac --tests "<scratch>/suite.sh -t 'S8 of #2227' test/held-daemon-app.test.ts" apps/desktop/src/main/held-daemon.ts apps/desktop/src/daemon/held-stop.ts apps/desktop/src/renderer/view/removal.ts
agentic red: red (exit 1 with the paths as d831bd1ac holds them, exit 0 at HEAD e65c150c0; 0 of 3 paths did not stand at d831bd1ac, and 0 files of HEAD's were taken out; 81.8s)
```

`<scratch>` is the builder's scratch directory, and `suite.sh` starts the suite's launcher with its arguments. In `held-daemon.ts` the pairs broke the refusal without a list, the look at the hold before it, each of the two limits of 10 seconds, a reading that says nothing told from one that says no, and the process the sentence is given for. In `held-stop.ts` they broke the reading again and the end at the latest time.

```
agentic mutate apps/desktop/src/main/held-daemon.ts --timeout 1200 <6 pairs of --replace> --tests "<scratch>/suite.sh -t 'S8|no list' test/held-daemon-guards.test.ts --bail 1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (50.7s)
agentic mutate apps/desktop/src/daemon/held-stop.ts --timeout 600 <2 pairs of --replace> --tests "<scratch>/suite.sh test/stop-limit.test.ts -t 'S9|S23|no reading' --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (66.6s)
```

**The search for the old facts**: that a process is ended alone where the list does not come, that the list has 2 seconds, and that no run showed what a session does after a crash.

```
git grep -nE "list its programs|no window that shows|can leave running|process alone|had started not read|every running session" -- docs apps/desktop/src
git grep -nE "whether (a role session|it) ends when (its|the) daemon crashes" -- docs apps/desktop/src
git grep -niE "LIST_LIMIT_MS|unseen|ended alone|IDENTITY_MS|2227|lists it in time|second thread|HELD_TIMES|childrenOf" -- apps/desktop/src README.md apps/desktop/role-bundle
git grep -noiE ".{80}(unseen|2227|by force|second thread|ended alone).{100}" -- docs ':!*.ko.md' ':!docs/roadmap.md'
git grep -noE ".{0,40}(2227|보이지 않은 채|강제로).{0,60}" -- 'docs/*.ko.md' ':!docs/roadmap.ko.md'
```

- `apps/desktop/src/daemon/daemon-children.ts` stands: 2 seconds is still the limit of a reading whose caller names none.
- `apps/desktop/src/daemon/stop-limit.ts` stands: a second thread still ends the process later than the stop's own limit.

The other lines they print speak of other subjects.

Cases that drive another program:

- `apps/desktop/test/held-daemon-app.test.ts` "is named at "Restart Daemon…"": the press without a list stands on the dialog's offer, shown reached by the wait for its head in `asked`; the reads of the dialog and of the two processes stand on the answer to that press, shown reached by the wait for the words of `daemon-error`; the press after it stands on the button that takes a press again, which the page sets in the same turn as those words.
- `apps/desktop/test/held-daemon-guards.test.ts` "signals nobody, and says that nothing was ended", "signals nobody, and says the same", "signals nobody and is done where another daemon takes the folder" and "signals nobody where the daemon began its stop": the act stands on the stand-in's hold of the folder, shown reached by the wait in `held-daemon-process.ts#heldDaemon`; the reads stand on the act's own end, which each case awaits.
- none in `apps/desktop/test/stop-limit.test.ts`, `apps/desktop/test/view-removal.test.ts`, `apps/desktop/test/screenshot-command.test.ts`: values and the case's own readings, and no process; `apps/desktop/test/screenshots.ts`: a list; `apps/desktop/test/screenshots-daemon.ts`: the screenshot run's view, whose second press stands on the dialog's offer, shown reached by the wait for its head.
