# Closing memo: 1798715303-the-machine-figures-and-ends-hold

## Not verified

```aicd
unverified: 1
item: The whole suite and the repository-wide lint over phase 1
answerer: the broad run: the narrow runs of the phase stand in `trail/phases/phase-1.md`
state: closed
closure: ran `agentic gate` at `2e5cb0823a08a2ea1c5383f436af2a3f7c14cae1`: exit 0, as `trail/gate.md` says, which names the 18 files it skipped whole, each with the command that runs it
```

```aicd
unverified: 2
item: The whole suite, the repository-wide lint and the built-app files over phase 2
answerer: the broad run: the narrow runs of the phase stand in `trail/phases/phase-2.md`
state: closed
closure: ran `agentic gate` at `2e5cb0823a08a2ea1c5383f436af2a3f7c14cae1`: exit 0, as `trail/gate.md` says, which names the 18 files it skipped whole, each with the command that runs it
```

```aicd
unverified: 3
item: The screenshots of the Machine dialog, whose sample runs carry the renamed field
answerer: before the preflight: the orchestrator, by `pnpm --filter @owlery/desktop run screenshots`, since the phase changes `apps/desktop/test/screenshots-app.ts` and `docs/design.md`
state: closed
closure: ran `node scripts/test-in-electron.mjs test/screenshots.test.ts` at `054f1d49ec3d8586adb8f060d30187452d7a0220`: with OWLERY_SCREENSHOTS=1 and OWLERY_SCREENSHOT_THEMES=all: exit 0, 5 of 5 cases, 696 shots. The orchestrator opened the Machine dialog in two themes, at its top and scrolled: each kind of command shows its most memory, and the one with no reading says "most memory not read". The merge of #2246 after it brings no change of the dialog
```

```aicd
unverified: 4
item: The whole suite, the repository-wide lint and the built-app files over phase 5
answerer: the broad run: the narrow runs of the phase stand in `trail/phases/phase-5.md`
state: closed
closure: ran `agentic gate` at `c95facaf4fc6f0d91fa557e4c0f544a533971922`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 5
item: S11 on the real path: what a real Claude Code session does once the process of its daemon alone was killed
answerer: before the preflight: the orchestrator, by `pnpm --filter @owlery/desktop run role:run:left` within 15 minutes, before phase 4 is spawned, as `trail/phases/phase-3.md` says and `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* has it; the line it prints is H5
state: closed
closure: ran `pnpm --filter @owlery/desktop run role:run:left` at `b2f858b84ee77c33be6b00d15ea54978b3b36665`: on 2027-01-02, with Claude Code 2.1.358, exit 0 after 45 s. H5: {"stoodMs":35648,"commandEnded":true,"startedAnother":true,"askedAgain":true}. The command ran to its end 31.2 s after the kill. The session then asked the stand-in model 13 more times and started 6 more commands until the model gave it no more work, 33.6 s after the kill, and its process ended by itself at 35.6 s. 6 further commands did not start: each was one Claude Code asks its host about, and it told the model "Tool permission request failed: AbortError: Stream closed". Nothing the run had started still ran then
```

```aicd
unverified: 6
item: The whole suite, the repository-wide lint and the built-app files over phase 3
answerer: the broad run: the narrow runs of the phase stand in `trail/phases/phase-3.md`
state: closed
closure: ran `agentic gate` at `bc8993ed6e7030a547824d59059cf86f1cbb266c`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 7
item: The whole suite, the repository-wide lint and the built-app files over phase 4
answerer: the broad run: the narrow runs of the phase stand in `trail/phases/phase-4.md`
state: closed
closure: ran `agentic gate` at `bc8993ed6e7030a547824d59059cf86f1cbb266c`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 8
item: The shots of the dialog before the daemon ends, `daemon-silent` and the new view `daemon-unlisted`, in both appearances of each theme, none of which a run has drawn since the phase
answerer: before the preflight: the orchestrator, by `pnpm --filter @owlery/desktop run screenshots`, who opens them and commits them in `screenshots/` of the work item
state: closed
closure: ran `pnpm --filter @owlery/desktop run screenshots` at `6208a009d157b01fcc222f21c84ffaffda71c16b`: exit 0. The orchestrator opened `daemon-silent` and `daemon-unlisted` in both appearances of Night watch: each sentence stands whole and no button is covered. The four shots are in `screenshots/`. No view draws a sentence that a later commit of this part changed
```

```aicd
unverified: 9
item: S11's run on Claude Code itself since round 8's fix changed how it counts a command as ended
answerer: before the preflight: the orchestrator, by `pnpm --filter @owlery/desktop run role:run:left` within 15 minutes, as `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* has it; H5 does not stand on the changed count
state: closed
closure: ran `pnpm --filter @owlery/desktop run role:run:left` at `4996377437de467e563be5cff8dd1cb76bdfbe68`: on 2027-01-02, with Claude Code 2.1.358, exit 0 after 50 s: {"stoodMs":35759,"commandEnded":true,"startedAnother":true,"askedAgain":true}. The command ran to its end 31.3 s after the kill, the session started 6 more commands and asked the stand-in model 13 more times, and nothing the run had started still ran then. It is what H5 says. Ran again at `9711bdbe4ccaee084a75e6c096f1395582d0d545`, whose helper names the worktree before the session starts: exit 0 after 52 s, {"stoodMs":37521,"commandEnded":true,"startedAnother":true,"askedAgain":true}, and nothing still ran
```

## Not done

Phase 1: no run started the chain command under the sandbox setting of Claude Code itself. The real path the frame gives S1 is a sandbox that forbids nothing, which refuses `/bin/ps` too, and a run under Claude Code would start an agent.

Phase 1, a cut stage: a stage that an earlier build of Owlery started, or for which macOS gave no mark of its start, stores none. Where the Mac then restarts, and another program's process group stands under the stage's id while the process that led it has ended or `/bin/ps` is refused, that group still counts as the stage's. The sentence says that nothing there is the stage's after a restart, which is true, and the start it asks for is refused until that group has ended. Within one run of the Mac, an id can also go to another program's group once the stage's own group has ended and the ids have gone round; no reading tells such a group from the stage's where its leader has ended too.

Phase 1, a cut stage: no run restarted the Mac with a stage at work. The Mac's own log names another mark before its last restart than after it, and the mark after it is the one `kern.bootsessionuuid` gives now, past a sleep of the Mac. The cases play an earlier start by another mark in the store.

Phase 2: no run started a heavy command through the runner, `owl-chain run`, in a sandbox. `footprint` was run by hand in one that forbids nothing, and gave the figure there. A program another user's rights run, and one whose parent ended, are not counted in a command's memory: macOS lets root alone read the first, and `footprint` finds what a command started by the parent of each process.

Phase 5, the limit of a gate: what no line tells of yet counts as work, so a limit that comes due while a wait is under way can stop the command up to 2 s early where the suite's launcher waits, and up to 10 s early where another program writes as seldom as the form allows.

Phase 5: a command that runs two programs at once, one that waits and one that works, has the whole of that time left out, since the lines name no program. This repository's gate runs its programs one after another. Where the second of the two hangs rather than works, the gate is not stopped for as long as the first goes on telling of its wait.

Phase 5: Owlery sets no limit over the waits themselves, as `frame/plan.md` *Alternatives considered* decides. A gate that stands behind a run of the suite that hangs, and that still answers for its slots, goes on and keeps its turn among the heavy commands until a person stops it. Before, it ended after 60 minutes.

Phase 5: what a sleep of the Mac during a wait does to the limit is `unverified`, since no run put the Mac to sleep. The line that spans the sleep is longer than 30 seconds and counts for nothing, so where the clock the limit reads goes on through the sleep, the gate can be stopped early. A person answers it, by a gate that waits while their Mac sleeps.

Phase 5: a role session's 60 minutes still count the time its commands wait for the machine, as `frame/design.md` *What the daemon could do beyond the issue* leaves it, and so does the limit of `agentic red` and `agentic mutate`, which are no commands of Owlery's.

Phase 3: the run shows a session whose command is under way at the kill. One cut while it waits for the model, and one whose own agents are at work, are not shown, and neither is another version of Claude Code than the one installed.

Phase 3: the crash cases of `pnpm run role:stopped` start through the helper this phase made, and were run with a stand-in for `claude` alone, as far as the read of Claude Code's own log. The next run of that command on Claude Code itself shows the rest.

Phase 4: no run made a Mac too busy to list its programs. The cases put an empty list, a refused start or a late answer in the place of `/bin/ps`.

Phase 4: a stop that a call holds, and for which the Mac gives no list, can last ten and a half minutes where it ended after about 13 seconds. A person cannot end that process from the dialog meanwhile: it has begun its stop, so a press waits 15 seconds and says that the process did not stop, that an agent can go on with no window that shows it, and that a restart of the Mac ends them all. Then it is ended alone. The sentence comes before that end, whether or not the list comes later.

Phase 4: where a held stop ended the process alone, the daemon's log says so, and so does a window that was waiting for that process. An Owlery that is opened later, or whose next daemon has started by then, says nothing of it: that would take a fact the daemon hands the window at its start and a rule for how long it stands, since only a restart of the Mac is sure to end what goes on. A stop that no window asked for, as by a signal from a terminal, is told in the log alone. So is one the process did not hear at the press and began once its thread came free, where the person had chosen "Cancel": a window that was connected to the process does not follow it then.

Phase 4: at the first restart after the update, the process that stops is still the earlier version's. Where a call holds it during that stop and the Mac gives no list, it ends alone after about 13 seconds as before. That is within the 15 seconds the app waits, so nobody is told.

Phase 4: the run of S11 covered a role session, which Owlery starts with no terminal. What a Claude Code session in a pane does once the background process alone is killed was not run.

Phase 4: after a crash of the background process, a session outside a chain's stage can go on with no window that shows it, as the run of phase 3 showed. That is issue #2291.

Phase 4: a daemon whose own thread still runs at ten and a half minutes, since a git that removes a worktree has not ended, is read once then, for 2 seconds, and ended alone where that reading gives nothing. Its stop had told its sessions to end long before.

Phase 4: where `/bin/ps` does not say within 2 seconds, at the first ask, whose the process is, the dialog says that Owlery cannot tell which process it is and ended nothing, and offers no end by force. That is as before, and the sentence names a disk or a network folder and not the Mac's load.
