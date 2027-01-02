# Phase 8: 1798715304-what-owlery-reads-is-read-as-it-is-written

## What this phase found

**Departures from the frame.** Each was judged against H11, S42 and *Alternatives considered* of the frame.

- *When a shell is given up.* H11 has the end given right after SIGKILL and S42 half a second after the limit. It is given two seconds after SIGKILL, so two and a half seconds after the limit. The system tells a shell's end only some time after that signal, so at the signal itself no shell has ended yet. A zsh that can be ended would then be told as one that could not, and H11 keeps today's sentence for it. In ten runs a zsh's end was told 0.7 to 8.3 ms after the signal. Two seconds leave room for a machine under load. Where they do not suffice the sentence is wrong for that ask alone, and the next ask after the end starts a shell.
- *H11's last words.* The sentence says that Owlery asks again only once that shell has ended, as it does once the folder answers. "Owlery asks again once that shell has ended" reads as if Owlery asked by itself, and it asks at the next session.

**Choices the frame left open.** No row of *Alternatives considered* names a reader for them.

- *Which asks H11 answers with no start.* The record is kept by the path of the login shell, so the lookup of `claude` and the read of the `PATH` share it. It is kept from the moment the shell is given up. An ask that began before then has a shell of its own.
- *The words on keeping another shell.* They began "To keep that other shell", which named `exec fish` and would now follow the line on tmux. They name another shell that such a line starts.
- *The example in other shells.* The line `[ -z "$TMUX" ] && exec tmux` is shown for each login shell, also for tcsh and csh, which write it otherwise. H12 gives the way to keep it for zsh and bash alone.

**S43's last sentence.** A daemon that is told to end does so while such a shell stands, since `apps/desktop/src/daemon/stop-limit.ts` ends the process and waits for no child. No case holds it, since the unit is not this phase's. A probe over a bundle of the built modules had one such shell stand and called `stopWithin`: the process ended with the code 0 in 1 ms.

**The run on the real path.** The shells had homes of their own in the scratch folder, whose `PATH` named a stand-in tmux first and then the folder of the person's own `claude`, which was not run. The lookup is `findClaude`, bundled from the branch, with zsh and then with bash.

| Line in the shell's file | What the lookup gave | The sentence's command, with `TMUX` set |
|---|---|---|
| `[ -z "$TMUX" ] && exec tmux` | The sentence, with the exit code 1 and H12's line for that shell. The stand-in was started once | `ok` |
| H12's line for that shell | The person's own `claude`. The stand-in was not started | `ok` |

With signals that reach nothing, the lookup gave H11's sentence 3.5 seconds after it began with a limit of one second, and a read of the `PATH` after it was answered in 0.1 ms.

**The mutants.** On the sentence of a refused line:

```
agentic mutate apps/desktop/src/daemon/claude-in-shell.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/claude-in-shell-reads.test.ts --bail 1'" --replace 'zsh: "$ZSH_EXECUTION_STRING"' 'zsh: "$ZSH_NAME"' --replace 'bash: "$BASH_EXECUTION_STRING"' 'bash: "$BASH"' --replace 'given === undefined ? "" :' 'true ? "" :' --replace ' Where it prints ok all the same, look for such a line that asks for a variable your terminal sets, as \`[ -z "$TMUX" ] && exec tmux\` does, and take it out${kept}.' ''
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (19.1s)
```

**The cases that start a process, seen red.** Each run takes the machine's turn, so one run read a copy of the cases for each break, beside a copy of the two modules that held it. The copies are gone. The breaks, by the copy: `test-tmp0` and `test-tmp-pane` the two modules as `7fef113a0` holds them; `test-tmp1` an ask that starts a shell although one stands; `test-tmp2` one that is refused for a shell of another login shell; `test-tmp3` a record that no end takes out; `test-tmp4` a shell given up at SIGKILL itself. The case of S42 and S43 failed in the first four, that of S44 in `test-tmp-pane`, and that of a shell which is ended in `test-tmp4`.

```
node scripts/test-in-electron.mjs test/test-tmp0.test.ts test/test-tmp1.test.ts test/test-tmp2.test.ts test/test-tmp3.test.ts test/test-tmp4.test.ts test/test-tmp-pane.test.ts -t '#2236|ends a shell that does not answer'
      Tests  6 failed | 5 passed | 44 skipped (55)
```

**The test files that ran.** The last run passed all of them, at the commit the plan's Status cell names: `added-sentences`, `citations`, `claude-adapter`, `claude-in-shell`, `claude-in-shell-reads`, `daemon-creation-issues`, `file-sizes`, `gate`, `hooks-commands`, `login-shell`, `login-shell-pane` and `ready-setup-run`. `tests-reading.mjs` prints the other files that read the phase's paths.

**The search for each changed fact.** The facts are that an ask of the login shell ends with that shell, and that the sentence's command prints `ok` only where the shell runs a line.

```
git grep -n -P 'did not answer where claude is|is waited for ten seconds|should print ok|It prints .ok. where' -- docs apps/desktop/src apps/desktop/test
git grep -n -P 'is still waited for|is waited for until|SIGKILL.*login shell|login shell.*SIGKILL|keep that other shell' -- docs README.md README.ko.md apps/desktop/src apps/desktop/test
```

- `apps/desktop/test/claude-adapter.test.ts` and the case of `apps/desktop/test/claude-in-shell.test.ts` on a shell that is ended: they speak of a shell that ended at the limit.

Cases that drive another program:

- `apps/desktop/test/claude-in-shell.test.ts` "gives up a shell that no signal ends": the reads of the first two answers and of the `PATH` stand on the shell not having ended, which the replaced signals hold until the case ends it; the shell's end stands on the shell having written its number, shown reached by the wait for the file at line 160; the read of the last answer stands on the system having told that end, shown reached by the wait at line 164. It passed with the shell's first line five seconds late.
- `apps/desktop/test/claude-in-shell.test.ts` "ends a shell that does not answer within the wait": the read of the sentence stands on the system having told the shell's end before the lookup gave up, shown reached by the wait at line 134, which asks again where it had not.
- `apps/desktop/test/login-shell-pane.test.ts` "keeps the lookup and a pane from claude": the read of what the pane started stands on that program having written it whole, shown reached by the wait for the file at line 51; the lookup and the command are read at their own end. It passed with the shell's file, the stand-in tmux and the stand-in `claude` each two seconds late.
- none in `apps/desktop/test/claude-in-shell-reads.test.ts`: units called with values.
