# Review round 2: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

```aicd
target: c5cb2ccfe, fixes 169506935..c5cb2ccfe
```

Each probe and break below ran in a clone outside the repository, while a whole suite ran in another worktree.

## Findings

### 1. A terminal that closes over a `gate` run from zsh leaves every process of the run and its folder, because the hang-up comes twice

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/chain-command-signals.ts:66`, `apps/desktop/test/chain-command-signals.test.ts:63`, `apps/desktop/test/chain-command-signals.test.ts:90`, `docs/architecture.md:469`, `docs/architecture.ko.md:469`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/changelog.md:7`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/user-flow.md:5`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_signals.test.ts` in the clone's `apps/desktop`, probes D and E of *Probes*
```

Why it matters: this is the question the builder left open, and the answer depends on the shell. `docs/architecture.md` says that the chain command does all of it where nobody reads its error output any more. The changelog says that a closed pane holds nothing up and that the processes are ended. With `gate` in the foreground of an interactive `/bin/zsh`, neither holds.

zsh sends `SIGHUP` to its job, and the system sends it to the foreground group once the shell has gone. A recorder in the place of `gate` got both, 0.6 to 0.8 ms apart, in each of four tries. That was so whether the terminal closed or the shell alone got the hang-up, which is what `node-pty` sends when Owlery closes a pane. The first hang-up takes the handlers off, and the second ends `gate` by the system's default action. In all seven such runs of `gate` it was gone within 0.1 s, the three processes kept running and the folder stood. Nobody is there to read of it.

Under `/bin/bash`, and with `gate` as the terminal's own program, one hang-up came, and what the run left was ended. zsh is the default interactive shell of macOS, so this is the usual pane.

S7c gives a second signal to a person who does not want to wait. A second hang-up is no such act. With the change below in the clone, all three runs under zsh ended the processes, removed the folder and took about 2.4 s. An interrupt or a `SIGTERM` after a hang-up still ends the command at once.

The fix also owes these:

- Two cases of `apps/desktop/test/chain-command-signals.test.ts` hold that no handler stands after the first signal, and turn red at `SIGHUP`: the one that opens `at each signal while runs hold what it ends`, and the one that opens `sets no handler again`. Their fact becomes the new one.
- A case that sends `SIGHUP` twice to the built `gate`.
- The sentence on a second signal in both editions of `docs/architecture.md`, and the docstring of `signalEnds`, which say that any second signal ends the command.

A second hang-up that comes while `/bin/ps` runs was not measured.

```ts
  const ending = (signal: EndSignal): void => {
    caught = signal;
    off();
    // A terminal that closes can send its hang-up twice, by the shell and by the system.
    const again = (): void => undefined;
    if (signal === "SIGHUP") target.on("SIGHUP", again);
    const held = [...holds];
    for (const hold of held) hold.signal = signal;
    say(signalEndSays(signal));
    void Promise.allSettled(held.map((hold) => hold.end())).then(() => {
      if (signal === "SIGHUP") target.off("SIGHUP", again);
      target.raise(signal);
    });
  };
```

```aicd
verdict: fixed 45e88147f
answer: A `SIGHUP` that follows cuts nothing, whichever signal came first, and an interrupt or `SIGTERM` that follows ends the command at once. The record's change let a hang-up cut the ending after an interrupt; a person who interrupts and then closes the window did not choose that, so the rule is one for each first signal. The first handler of `SIGHUP` stands on in place of a second one, so no moment lies between the two, and a run that releases its hold meanwhile does not take it off. A second hang-up can meet the next run of `/bin/ps`, so a reading runs it again up to three times: for the first signal and for the two hang-ups. The race's window is held open by the case "...an interrupt or its hang-up, and then a hang-up, while the ending reads the processes...", which holds each reading and the run after it. The line said at the signal now names an interrupt or SIGTERM in place of a second signal. The nits on `user-flow.md` are answered in 3f07ddd45.
location: `apps/desktop/src/daemon/chain-command-signals.ts`, `apps/desktop/src/daemon/gate-leftovers.ts`, `apps/desktop/test/chain-command-real-signals.test.ts`, `apps/desktop/test/leftover-ends.test.ts`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/user-flow.md`
```

### 2. A `gate` that is its terminal's own program can stay for ever once that terminal has closed

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/chain-main.ts:36`, `apps/desktop/src/daemon/chain-main.ts:57`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_signals.test.ts` in the clone's `apps/desktop`, probes D and E of *Probes*
```

Why it matters: S9 promises that `gate` ends by the signal where the reader of its error output is gone. With `gate` started as the program of a terminal, and that terminal closed, it ended what the run left and removed the folder, and then did not end. That happened in 4 of 5 runs with a daemon that gave the turn. It also happened in some runs with no daemon. Three such programs still stood after 10 to 23 minutes, until the round ended them.

A sample of five of them shows the main thread in `uv_tty_init`, waiting in `open`. Node opens an output at its first use. The run's own refusal reaches `process.stdout.write` in `chain-main.ts` before the signal is raised, and the open of a closed terminal waits. So the signal is never raised. Where it is raised first, the command ends, which is why it is not every run. `process.stderr` has the same first use in `sayAtSignal` where nothing was said before, as with a daemon that gives the turn at once. No run showed it wait there.

Under a shell this was not seen in the runs that reached the end. It needs `gate` to lead the terminal's session, as after `exec`, or in a terminal opened with `gate` as its command. The case of S9 closes a pipe, where an open cannot wait.

With the change below, and the one of finding 1, all twelve runs of probe E ended by the signal in about 2.5 s. The fix owes a case with a terminal of its own, or a stated reason why none can hold it.

```ts
const sayAtSignal = (line: string): void => {
  for (const stream of [process.stdout, process.stderr]) stream.on("error", () => undefined);
  say(line);
};

// Node opens each output at its first use, and the open of a terminal that has closed can wait for ever, so both are opened while it stands.
void process.stdout;
void process.stderr;
```

```aicd
verdict: fixed 45e88147f
answer: The entry opens the standard output before any handler of `SIGHUP` stands, so for `run` too. The record's line for the error output was taken and then removed in d365a6fa7, since its mutant survived: Electron's Node has that output open before the script runs, and in twelve tries its first use after the close never waited, where that of the standard output waited in six of six. The case "...where `gate` is its terminal's own program, had printed nothing and that terminal closes" has a terminal of its own, and holds the program's own signal back so that the refusal always reaches the output first. It is red without the open, and it would be red too where a later Node opened the error output late.
location: `apps/desktop/src/daemon/chain-main.ts`, `apps/desktop/test/chain-command-real-signals.test.ts`
```

### 3. The frame still promises one line on the error output, and a row of *Judgments of the run* corrects it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:55`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:50`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:34`
evidence: read `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:55`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:50`
reopens: round-1#2
```

Why it matters: the close left the defect where it stood. H2 of `frame/design.md` still gives one line, and the target prints up to three. The row in `frame/plan.md` states the facts rightly. But nothing in `frame/design.md` points to it, and the plugin's `skills/implement/decisions-after-the-frame.md` says that no row of *Judgments of the run* is written as a correction of the frame and that no reader reads one as such. So the inspector, who holds the change to H2 as the head holds it, is still misled, and two statements of the frame now disagree.

```text
Rewrite H2, S7, S7b and S7c of frame/design.md in place with the facts the row
of frame/plan.md states, and take the row out. Git keeps the text as framed.
```

```aicd
verdict: fixed efd2a0475
answer: H2, S7, S7b and S7c of `frame/design.md` now state what the build does, with *Scope*, S9, S10 and the user flow, and the row of `frame/plan.md` is gone. The owner agreed to the rewrite on 2026-12-23.
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md`
```

### 4. `## Removes`, `## Rule changes` and *Scope* item 2 still leave out what the build changed

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:56`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:12`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:57`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:84`
evidence: read `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md:56`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:84`
reopens: round-1#3
```

Why it matters: as in finding 3, the facts stand in a row of `frame/plan.md` alone. `agentic pr-body` copies `## Removes`, so the pull request will list one removed case of the two, and will not say that the second one's promise was reversed. The close says that `pr.md` says it, and no `pr.md` stands at the target. A reader of `## Rule changes` who compares it with the documents finds sentences the frame does not name.

```text
Rewrite the three places of frame/design.md in place with the facts the row of
frame/plan.md states, with the document sentences finding 1 changes among them,
and take the row out.
```

```aicd
verdict: fixed efd2a0475
answer: `## Removes` names the second case and that its promise is reversed, `## Rule changes` holds each changed sentence of both editions as the documents have it, *Scope* item 2 names the new file, and the row of `frame/plan.md` is gone.
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `gate-leftovers.ts#ps` reads once more where a signal that is not its own limit ended it. Probe A ran again, ten runs as before, and all three processes were ended and named in each. The case that holds the window open does so at each of the five readings, and the lines on the start that failed, the exit code and the limits give what they gave. The choice against a process group of its own is right. A child stands in its parent's group until it has made its own, so that way narrows the window and does not close it. The 126 of 400 came from a signal sent without pause, so one press meets it far less often, but the retry covers that moment too, wherever in the life of `/bin/ps` the signal lands.

```aicd
confirms: round-1#4
```
What holds: the case stands in `apps/desktop/test/chain-command-run-end.test.ts`, and each of the two breaks that survived round 1 turns it red.

What matched: the owner's limit on #1761 still holds. The fix repeats a reading and signals nothing on one that failed, and the judgment before each signal is unchanged. The new case that signals a process group signals only the one its own program leads, after it has read that the program still runs.

What matched: the tests protect the seams the fix diff touches. The close claims the retry red when taken out, and the round's own runs show the reading and the end of a run.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the one line round 1 judged and none for a case the fix adds.

The changed sentences of the changelog say what the code does. Its bullet on a closed pane does not, by finding 1.

## Nits

| What differs | Location |
|---|---|
| The flow leads from `The pane says that they were not read, and why` to `Nothing is left to do`. The processes may still run then, and the person has to look for them. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/user-flow.md:9` |
| The flow shows the second interrupt only during the wait. It ends the gate at once from the first line on. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/user-flow.md:19` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a hang-up reaches `gate` twice where a Claude Code session in the pane started it. The round opened a terminal with zsh, with bash and with `gate` alone, and started no agent. | `apps/desktop/src/daemon/chain-command-signals.ts#signalEnds` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_signals.test.ts` in the clone's `apps/desktop`, probe A of round 1: `SIGINT` to the group of the built `gate` at the same ten points | All three processes ended and named in each of the ten runs. |
| The same file, probe D: a terminal of the probe's own, closed, or its shell alone sent `SIGHUP`, over a program that records its signals and then over the built `gate`, whose command left three processes and goes on. No daemon answers. Earlier starts of this probe did not reach the shells, since the probe did not read the terminal's output. | zsh, four tries: two `SIGHUP` 0.6 to 0.8 ms apart; `gate` gone within 0.1 s, all three running, the folder standing. bash, three tries: one `SIGHUP`; `gate` ended after 2.4 s with nothing left. `gate` as the terminal's own program, six tries: one `SIGHUP`; nothing left, and one of them never ended. In the earlier starts, two of six closes never ended either. |
| The same file, probe E: probe D's `gate` with a turn socket that gives the turn at once and answers its end, twelve runs | zsh, three runs: as in probe D. bash, four runs: ended after 2.5 s, nothing left. `gate` as the terminal's own program, five runs: nothing left; four never ended, each waiting in `open` under `uv_tty_init`. |
| Probe E again with the changes of findings 1 and 2 in the clone | All twelve ended after 2.4 to 2.5 s, with no process and no folder left. |
| `node scripts/test-in-electron.mjs test/chain-command-signals.test.ts test/chain-command-gate-folders.test.ts` with those changes | The two cases finding 1 names are red at `SIGHUP`; the others pass. |
| `agentic mutate apps/desktop/src/daemon/chain-command-run-end.ts --cwd apps/desktop`, round 1's breaks 1 and 4, `--tests "node scripts/test-in-electron.mjs test/chain-command-run-end.test.ts"` | 2 red, 0 survived |
