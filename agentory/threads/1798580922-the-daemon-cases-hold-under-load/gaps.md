# Closing memo: 1798580922-the-daemon-cases-hold-under-load

## Not verified

```aicd
unverified: 1
item: The whole suite over phase 1's change
answerer: the broad run: the work's first broad gate, which the orchestrator runs, with the typecheck of the whole tree
state: closed
closure: ran `agentic gate` at `f2d1bed89eb12ed3bf39c566cc646f1372f87525`: exit 0, as `trail/gate.md` says, but for the 18 files a person runs, which it names
```

```aicd
unverified: 2
item: The time of `apps/desktop/test/tests-reading.test.ts` and of its longest case under a whole gate's load, for #1009
answerer: the broad run: the first broad gate's kept times, which the orchestrator reads, with `uptime` before and after
state: closed
closure: ran `agentic gate` at `f2d1bed89eb12ed3bf39c566cc646f1372f87525`: exit 0, with the 1-minute load at 36.08 at its start and 9.36 at its end on 10 cores. `tests-reading.test.ts` took 37.7 s in it, its longest case 9.6 s of its 60 s, and the case `#1009` names, S7 of #532, 0 ms, since it reads a listing that an earlier case of the file started. The inspector ran that case alone in 1.7 s. No limit was raised
```

```aicd
unverified: 3
item: The whole suite over phase 2's change: every test file loads the maps at run time
answerer: the broad run: the work's first broad gate, which the orchestrator runs
state: closed
closure: ran `agentic gate` at `f2d1bed89eb12ed3bf39c566cc646f1372f87525`: exit 0, as `trail/gate.md` says, but for the 18 files a person runs, which it names
```

```aicd
unverified: 4
item: The whole suite and the typecheck of the whole tree over phase 3's change, whose readings of a heavy command's memory each run of a daemon's check takes
answerer: the broad run: the first broad gate of this pull request, which the orchestrator runs
state: closed
closure: ran `agentic gate` at `f47945397f11835939e0c79080150ee2df1deab3`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 5
item: The built-app files (test:app of Heavy commands) over phase 3's change of apps/desktop/src, but for machine-dialog.test.ts and release-dialog.test.ts, which phase 3 ran
answerer: the broad run: the first broad gate of this pull request, which runs the layer app and which the orchestrator runs
state: closed
closure: ran `agentic gate` at `f47945397f11835939e0c79080150ee2df1deab3`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 6
item: The whole suite and the typecheck of the whole tree over phase 4's change of the test helper remove-folder.ts, which nearly every test file loads
answerer: the broad run: the first broad gate of this pull request, which the orchestrator runs
state: closed
closure: ran `agentic gate` at `f47945397f11835939e0c79080150ee2df1deab3`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 7
item: The whole suite and the typecheck of the whole tree over phase 5's change of apps/desktop/test/daemon-run.ts, which most test files of the daemon load, and of the cases it holds at work
answerer: the broad run: the first broad gate of this pull request, which the orchestrator runs
state: closed
closure: ran `agentic gate` at `43246b4d9033ff4e97290246d8d04f145cbbff6b`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 8
item: The whole suite and the typecheck of the whole tree over phase 6's change of the test helpers signals-sent.ts and cut-stages.ts, of the new commit-ids.ts, and of the cases that read them
answerer: the broad run: the first broad gate of this pull request over phase 6, which the orchestrator runs
state: open
```

## Not done

- A module the suite reaches only through an alias or a plugin that a later change adds to `apps/desktop/vitest.config.mts` is not followed by the listing. `frame/design.md` *Cases left out* defers it with nothing owed, and the first broad gate of each work item runs every file.
- A module a test file reaches only by a form of import that vitest follows and the listing does not, such as `import {} from` or a `file:` address, is not listed. `frame/design.md` *Cases left out* names the forms and defers them with nothing owed.
- A command that ends before any reading found its process keeps no memory. `frame/design.md` *Cases left out* defers it with nothing owed.
- What a heavy command held between two readings of its memory is not seen. After the first six seconds the readings stay five seconds apart, as `frame/design.md` S7 has it, since more of them would cost each long run a reading of the whole process list.
- One case still reads a session at work within 100 ms: `daemon-machine-awake.test.ts` "holds while a headless session works". One of its rows has the session fail, and the fake adapter fails before its `work`, which the other cases hold.
- Four cases need a session to end or to make its calls before a short time limit that the case gives the daemon, so a slow machine can reach the limit first: `daemon-role-sessions-end.test.ts` "stops at its limit a session whose adapter is still starting" (200 ms), `daemon-role-sessions-ledger.test.ts` "enters a session its limit or a request stopped after its model calls" (500 ms), `daemon-role-sessions-stopped.test.ts` "holds what the agent's own log says the session used" (1 s) and `daemon-release-proposal.test.ts` "answers with one sentence a session that does not start" (2 s). The daemon sets that limit itself, so no case can hold it back.
- `daemon-gate.test.ts` "starts no command in a daemon that closed" gives its stand-in for the login shell one second, within which the case closes the daemon or archives the work item. What a timer ends there is no session, so item 4i does not name it.
- Two cases of `daemon-merge-pass.test.ts` wait once, for at most 30 s, for a chain of five stages to end, and fail slowed beside other work: "takes back, at the next daemon's start, the merge a daemon that ended during the pass left under way" in two runs of two, and "has the orchestrator rule on a question the merge pass's answer asks" in one of two. `trail/phases/phase-6.md` has the runs. Phase 6 changed another case of the file, and *Scope* names neither, so they stand as they were. At plain speed on the same machine they took 9.4 s and 7.6 s.
- A timer that `signals-sent.ts` is to read has to be set through the global `setTimeout`. A wait of the code that `node:timers/promises` or the clock of another process measures is not seen, and none of the cases that read it has one.
