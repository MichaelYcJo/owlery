# Phase 3: 1798715303-the-machine-figures-and-ends-hold

## What this phase found

**How the orchestrator takes the run.** From the repository's top, once:

```
pnpm --filter @owlery/desktop run role:run:left
```

- **The stages.** The wait for one of the machine's slots. The bundle of the background process, `apps/desktop/test/cut-daemon.ts`, and its start, 60 s at most to its port. The look at `claude`, the start of a crafter's session and its first command, 60 s at most together. The kill of the background process alone. Up to 180 s of looking, less where the session and its commands have all ended. The end of everything the run had started, 10 s at most, and the removal of its folder.
- **The bound** is 15 minutes, as `frame/plan.md` gives it. Without the wait for the slots the run ends by itself after 9 minutes at the latest, and with a stand-in for `claude` that stood through the whole looking it took 190 s. Outside the repository its time stands within the start of `claude` on a loaded Mac and the runs that hold the slots before it.
- **The cost** is none. The session is the person's own `claude`, pointed at the suite's stand-in model on the loopback address with a key that is no key, a config folder and a home of the run's own. It reads no login and uses none of the owner's usage.
- **What it touches.** A repository, a run folder, a config folder, a home and a folder for Claude Code's temporary files, all in one folder of the run's own, and a background process on a port the system gives. It reads no run folder of an Owlery that is installed or at work, and ends only processes that hold that one folder's path or descend from one that does.
- **What it leaves** is nothing where it ends by itself, passes, fails or is interrupted. Where the launcher itself is killed with `SIGKILL`, the rest of the run goes on and ends the same way, and the next run that takes slots ends what is left of a run whose launcher was killed (`apps/desktop/scripts/suite-ends.mjs`). One thing rests on Claude Code: its temporary files go into the run's folder by `CLAUDE_CODE_TMPDIR`. Where it keeps none there, the run says so in a line.
- **Its end.** It exits 0 whatever the session did, and 1 where it did not come to the kill, naming what it waited for and what the session had told the model, or where something it started could not be ended.

**What it prints.** First the version of Claude Code, the date and the commit. Then a line for each fact, each time in seconds after the kill: how long the session's process stood; whether the command under way ran to its end; how many more commands the session started, and when; how many did not start, with what the session told the model of the first; how often it asked the model again, and when; from when the model gave it no more work; and how many processes of the run still ran then. Last stands the line of JSON of H2. No environment, token or credential is printed.

**What the session is given to do.** Its first command prints a line each second and ends 30 s after the kill. Then the stand-in model asks for 12 more, whatever became of each, and ends the turn. Of these, each second one prints one word, which Claude Code runs unasked, and each other one runs for 5 s and writes a file, which Claude Code asks its host about first. So the run tells a session that starts nothing after the kill from one that starts only what it need not ask about.

**What each result means for phase 4.** Phase 4 is built in every case (`frame/plan.md` *Alternatives considered*). The result decides what R4's sentences in `docs/architecture.md` say.

| The run says | What R4's sentences say |
|---|---|
| The session ended, and its command was ended before its end | A role session ends by itself within that time of its background process's crash, with the command under way |
| The session ended, and its command ran to its end | The session ends by itself within that time, and the command under way goes on to its end with no window that shows it |
| The session ended only after it started other commands or asked the model again | The session goes on for that long with no window that shows it, writing and asking the model, and then ends. Where it ended right after the line that the model gave it no more work, it ends with its turn, and a longer turn goes on longer |
| The session still stood, and started other commands or asked the model again | The session goes on to the end of its turn with no window that shows it, and stands on after it. The next start ends its process group, as today |
| The session still stood, and neither started a command nor asked | It does no more work, and its process stands until the next start ends it |
| Commands did not start | The line names what the session told the model. Where only those Claude Code asks about did not start, a session without its background process runs nothing that needs an answer, and still reads and asks the model |

The run shows one version of Claude Code, in one state, with a command of the `Bash` tool under way. It does not show a session cut while it waits for the model, nor one that had its own agents at work.

**An addition to H2.** The line of JSON holds a fourth field, `askedAgain`, whether the session asked the model again after the kill. The orchestrator's order asks for that fact, and H2's three fields stand as they were. The reader is the orchestrator, who writes H5.

**The frame, judged.** It held. The row of *Alternatives considered* on how the run is built was left to the build: it is a case of `apps/desktop/test/role-session-stopped.test.ts`, its steps stand in `apps/desktop/test/role-session-left.ts`, and `apps/desktop/test/role-session-left.test.ts` holds the steps in every run of the suite with a program in the place of `claude`. Judged against `docs/testing.md` *Stand-ins*: the program is a stand-in of the suite's, and no case starts Claude Code.

**What changed beside it.** The crash cases of `pnpm run role:stopped` start their background process through the same helper now, which also ends what such a case leaves by the folder's path, and gives the session the case's own home. With a stand-in for `claude`, each of the three came as far as the read of Claude Code's own log, which a stand-in does not write. A run of them on Claude Code itself has not been taken since.

**The runs**, over `884b12b17` unless a line says otherwise. `<scratch>` is the builder's scratch directory, `<scratch>/claude` a program that stands for `claude`, and `<scratch>/suite.sh` starts the suite's launcher with its arguments.

- `pnpm --filter @owlery/desktop run test test/role-session-left.test.ts`: 5 passed, exit 0. With the stand-in hearing of the kill 2 s late and starting its turn 2 s late: 5 passed, exit 0.
- Two files in each, exit 0, one commit before the last two, which change a type's export and the stand-in alone: `role-session-left`, `reader-rows`: 9 passed; `claude-program`, `role-session-stopped`: 18 passed, and the 7 cases of `role-session-stopped` passed over, which is the phase's own *Verified by*; `citations`, `file-sizes`: 24; `launcher-words`, `tests-reading`: 18; `case-candidates`, `process-list`: 29; `case-candidates-new`, `gate-course`: 28.
- The command of the run itself with `OWLERY_ROLE_CLI=<scratch>/claude` and `OWLERY_CLAUDE_SIGNATURE='identifier "node"'`, before the first commit: exit 0 after 190 s, each line printed, and no process of it left. So its steps, its figures and its 180 s of looking have run, and Claude Code has not.
- The same with no signature, so the background process refused the program: exit 1 with that sentence, before the kill.
- The same with the launcher ended by `SIGTERM` a few seconds after the kill, while the session stood: exit 143, and neither a process nor the folder of the run was left.
- `node scripts/documents-check.mjs`, and the typecheck of `apps/desktop`: exit 0.
- `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` names the run's own case as `gated` and `unasserted`. Both are what the run is: the orchestrator alone takes it, and it prints and judges nothing of the session.

**Seen red.** The steps broken one at a time, the kill of the process alone among them, which the first pair turns into an end in order:

```
agentic mutate apps/desktop/test/role-session-left.ts --timeout 1200 <14 pairs of --replace> --tests "<scratch>/suite.sh test/role-session-left.test.ts --bail 1"
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (342.1s)
```

The pairs broke the kill, the read of the session's end, of a command's end and of one cut short, the end of the looking, the run's mark of the kill, the two ways a later command is counted, the count of the calls, the requests counted from the kill, the count of what still ran, both ends of what the run had started, the home and the folder of temporary files. The one that survived took the run's own home from the session. The case was mended, and the break is red since:

```
agentic mutate apps/desktop/test/role-session-left.ts --timeout 1200 --replace "const env = { ...process.env, HOME: home," "const env = { ...process.env," --tests "<scratch>/suite.sh test/role-session-left.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (24.7s)
agentic mutate apps/desktop/test/cut-daemon.ts --timeout 1200 --replace "const signature = takeSignature(process.env);" "const signature = takeSignature({});" --tests "<scratch>/suite.sh test/role-session-left.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (25.5s)
```

Cases that drive another program:

- `apps/desktop/test/role-session-left.test.ts` "follows a session that goes on", "looks on after a session that ended at once" and "tells a command that was ended with its session": the kill stands on the session's first command at work, shown reached by the wait for the stage with its process's id and that command's mark, in `role-session-left.ts#buildApart`; that command cannot end before the kill, since it waits for the mark the run leaves after it; the read of what the session did stands on the session's and its commands' end, or on the request the model answered with no more work, shown reached by the wait in `role-session-left.ts#leftAfterKill`, whose bound is the suite's own.
- `apps/desktop/test/role-session-left.test.ts` "leaves no process and no folder where it fails": the failure stands on the session at work, shown reached by the same wait for the stage; the last reads stand on the cleanups, which the case awaits.
- `apps/desktop/test/role-session-stopped.test.ts` "is printed: how long the session stood": the same kill and the same looking, whose bound of 180 s is the time the run looks on purpose.
- `apps/desktop/test/role-session-stopped.test.ts` the three cases of the crash, by their helper alone: the cut stands on the stage's process, its session and the third call, shown reached by the wait in `role-session-left.ts#buildApart`.
- none in `apps/desktop/test/claude-program.test.ts`, `apps/desktop/test/claude-look-cases.ts`: a constant moved into a helper; `apps/desktop/test/cut-daemon.ts`: the program a case starts.
