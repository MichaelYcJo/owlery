# Review round 3: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

```aicd
target: 0867e6a4a, fixes 32f1b789d..0867e6a4a
```

The round found no new defect. Findings 3 and 4 of round 2 stay open and are not raised again: the change of `frame/design.md` they ask for waits for the owner's decision, as the orchestrator says. *Not judged* lists the further places of the frame that the fixes leave false.

Each probe and break below ran in a clone outside the repository, which is gone.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `chain-command-signals.ts#signalEnds` takes off only the handlers of an interrupt and `SIGTERM` at the first signal, and that of `SIGHUP` once every end has settled. The probes of round 2 ran again with a daemon that gives the turn and with none. In all ten runs under zsh or bash where nothing else was sent, the processes were ended, the folder was gone and `gate` ended in 2.4 to 2.5 s. Under zsh, round 2 had all seven such runs leave everything. The fix goes past the change round 2 gave in three places, and each is right:

- **A `SIGHUP` after an interrupt or a `SIGTERM` cuts nothing.** A person who interrupts and then closes the window loses nothing by it, and nobody asks for speed by a hang-up. In four runs with an interrupt typed 30 ms before the close, under zsh and with `gate` as the terminal's own program, everything was ended. Where no shell stood between, the command ended by the interrupt.
- **The first handler of `SIGHUP` stays on.** No moment lies between two handlers, and `release` leaves it on once a signal came. With that condition taken out, a case is red.
- **A reading runs `/bin/ps` again up to three times.** Three is the first signal and the two hang-ups, and no fourth can reach a command that goes on, since an interrupt or a `SIGTERM` that follows ends it. Only a signal from outside asks for another run. The limit of 10 s holds for each run and asks for none, so a reading has an upper bound of its own.

The round found no sequence and no state in which the fix keeps an interrupt from ending `gate`. After the first signal, an interrupt and `SIGTERM` have the system's default action, so they end the command even where its main thread waits. In four runs an interrupt 0.6 s after the close ended it in under 0.1 s, and left the folder and the process that ignores `SIGTERM`, as the documents say. What is new is that a program that sends `SIGHUP` alone can no longer cut the wait, which is the fix's purpose. Before the first signal nothing changed.

```aicd
confirms: round-2#2
```
What holds: `chain-main.ts` opens the standard output before any handler stands. All 18 runs with `gate` as the terminal's own program and a close alone ended by the hang-up in about 2.4 s. Six of them had both outputs on the terminal, six the error output alone and six the standard output alone, half of each with a daemon that gave the turn. None waited.

The claim on the error output holds too. A script under the same Electron listed its open terminal descriptors. Where the error output is a terminal, a second descriptor of it stands before the script's first line, and the first use of `process.stderr` opens none, whether or not the standard output is a terminal. Where only the standard output is one, nothing stands early, the first use of `process.stdout` opens it, and the error output has no terminal to open. So the one line covers both ways round. The case with a terminal of its own is red without that line.

What matched: the paragraph of the broad gate, `docs/architecture.md:469` and `docs/architecture.ko.md:469`, as the merge 9bfc66772 joined it. Both editions say the same. The base's sentences on a folder whose maker ended hold in `gate-folders-left.ts#removeLeftFolders`: it reads the owner, a link, the whole name and the maker, and the daemon's start and each making of a run's folder call it. This work's sentences on the signal, the second hang-up, the naming before `SIGTERM` and the closed error output hold in `chain-command-signals.ts`, `chain-command-run-end.ts` and `chain-main.ts`. No sentence of either side was lost or stands twice. The merge's one change of code text, the docstring in `chain-command-here.ts`, is right as well.

What matched: `user-flow.md` and `changelog.md` say what the target does, the hang-up among it.

What matched: the owner's limit on #1761 still holds. The fixes send no signal to any process and change no judgment of which one may get one.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `paired`, for the case at `apps/desktop/test/chain-command-signals.test.ts:92`. It stands: it alone holds the words of the line said at the signal, and the cases it is paired with share the shape of its body and no fact.

What matched: each new case holds a fact that its group did not. Of the eight breaks in *Probes*, none survived.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The fixes leave more of the frame false: a second signal no longer ends the command at once where it is a `SIGHUP`. These are *Scope* item 4, the bullet on a second signal under *Out of scope*, S7c, S10, *User flow*, and the `to:` text of both editions in `## Rule changes`. They belong to the same rewrite as findings 3 and 4 of round 2, so they are listed here and not raised. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:14`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:22`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:35`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:39`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:43`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:63`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:68` | the orchestrator, with the owner's decision on findings 3 and 4 |
| The same fact in the plan: the second row of *Alternatives considered*, *Operational impact*, and the row of *Judgments of the run* on S7c. `agentic pr-body` copies *Operational impact* into the pull request, so "A second one ends the command at once" has to change before that body is composed. The two rows that findings 3 and 4 name do not hold the new sentence on the hang-up either. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:8`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:44`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:53`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:55`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:56` | the orchestrator, with the owner's decision on findings 3 and 4 |
| The whole suite and the repository-wide lint. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| Probe E: the built `gate`, whose command left three processes, one of which ignores `SIGTERM`, over a terminal that closes, with a daemon that gives the turn. 18 runs: as the terminal's own program, under zsh and under bash, with each output on or off the terminal, with an interrupt before or after the close. | The 16 runs with no interrupt after the close left no process and no folder, and ended in 2.4 to 2.5 s. The two with one ended in 0.68 s and left the folder and the process that ignores `SIGTERM`. |
| Probe D: the same 18 runs with no daemon | The same results. |
| A script under the app's Electron that lists its terminal descriptors before and after the first use of each output, with both, only the error output and only the standard output on a terminal | The error output is open before the script runs wherever it is a terminal. The standard output opens at its first use. |
| Breaks of `chain-command-signals.ts`, run over `test/chain-command-signals.test.ts` and `test/chain-command-real-signals.test.ts`: a later signal runs the ends again; all handlers off at the first signal; none off; none off before the raise; the handler of `SIGHUP` off at a release | Each red, by 2, 5, 3, 6 and 1 cases. |
| Break of `chain-main.ts`: the open of the standard output taken out, over `test/chain-command-real-signals.test.ts` | Red: the case with a terminal of its own. |
| Breaks of `gate-leftovers.ts`: two further runs in place of three, and a further run after the reading's own limit, over `test/leftover-ends.test.ts`, which stands in for the machine and sends no signal to a process it did not start | Each red, by 2 cases and 1. |
