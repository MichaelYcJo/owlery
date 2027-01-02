# Review round 34: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: b2f525419, fixes f25996587..b2f525419
```

Phase 8 alone (#2236). Both closes of round 33 hold, and nothing is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-33#1
```
What holds: a shell that stands is answered from the whole lines it had printed by its limit (`apps/desktop/src/daemon/login-shell.ts:131`). A zsh that answered and then hung in `.zlogout` gave `claude` and its `PATH`, to the first ask and to each later one, with one shell started.

The pass went further than the round's change, at two places, and both are right:

- **A lookup past its limit counts only with the last line of its script.** Without this, a limit that fell between two lines gave `claude` with no config folder. The probe set the limit at 24 moments of a printing slowed to 0.2 s a line. Before the fix, 3 of the 24 gave no config folder where the shell held one, and 3 more lacked the places of the credentials. At the target 16 were whole and 8 were no answer. The adapter keeps the first `claude` it finds for the daemon's life, so such a session would have run on another account until the daemon ended.
- **A line the limit cut is dropped.** It is dropped only of a shell that ran past its limit, and each line of the script ends in a line end, so no whole answer loses one.

No right answer is taken away. A shell that is slow but whole, and ends in time, is read as before. One that is slow, answers whole and then hangs gives its `claude`, its config folder, its names and its `PATH`, as it did before the fix. The answers now refused are the ones that lacked a line. The script prints its lines one after another with nothing between them, so a real limit seldom falls there, and the next ask starts a shell again.

A second ask, where the first one's shell printed half and stands, gets the sentence on a shell that stands. A read of the `PATH` gets the `PATH` where that line was whole, and none where it was not. No ask got a cut value in any of the 24.

```aicd
confirms: round-33#2
```
What holds: the sentence says to eject or disconnect the folder, and that the shell ends once the folder answers or is gone. Both editions of `docs/architecture.md` and `changelog.md` give the same act, and H11, S42 and S43 state what the build does. That macOS lets such a shell go once the folder is ejected was run by nobody, and `gaps.md` says so.

**The limit of an alias told whole by a shell that then stands costs one step more, and the order is right.** The person ejects the folder, the shell ends, and the next ask tells them of the alias. That was run. The other order would be worse: the record of that shell holds the alias until the shell ends, so a person who had mended it would read of it again. Nothing can be asked anew before that end, so the end is what the sentence should ask for first. It takes an alias or a function Owlery does not run, and a file that hangs only as the shell ends. Where that shell can be ended, the same person reads "did not answer where claude is" and never of the alias, as at the base. `gaps.md` owes no row for either.

**The row that starts the count at `round-33` reads as the plugin asks.** Its cell opens with the words that `skills/code-review/the-rounds.md` gives and names the round in their form. A new phase with a design of its own is one of the two kinds that start a count. The row says itself that it came after the fix pass. Nothing hung on that, since neither finding of round 33 carries a `recurs:` line.

What matched: whether what worked before still works. Each moment of round 33's probe answered as it did there: eight ends of the shell, 60 near the give-up, an asking process held past it, and two shells given up together. So did its 25 pairs of a shell's file and a line, in zsh, bash, fish and tcsh with a stand-in tmux.

What matched: whether the tests protect the change. The seam is what the first shell printed, on its way to each later ask. The case at `apps/desktop/test/claude-in-shell.test.ts:184` holds it whole, in part and cut in a line (read; the suite was not run).

Cases that drive another program:

- `apps/desktop/test/claude-in-shell.test.ts` "answers from what a shell that stands had printed whole": each read stands on the shell having done its lines before its limit, shown reached by the `PATH` it gave, or by the file it writes after the cut line, for which the case asks a new shell with twice the limit.
- `apps/desktop/test/claude-in-shell.test.ts` "gives up a shell that no signal ends": as round 33 states it, with its helpers moved out of the case.

Candidates: the command printed no line for the cases of the fix.

## Nits

| What differs | Location |
|---|---|
| The row on the chain's count calls phase 8 a design of its own that the framer wrote. `the-rounds.md` has a new phase start a count where the owner approved it, and the row does not say that the owner's words in `routing.md` give that approval | `frame/plan.md` *Judgments of the run*, last row |

## Not judged

None.

## Probes

Each shell ran with a home of its own. `<probe>` is a script of the round's scratch folder, over a bundle of the target's own modules, and of phase 8's as round 33 read it for "before the fix".

| Command | Result |
|---|---|
| `node <probe>`: a zsh whose `printf` waits 0.2 s after each line, the limit at 24 moments | before the fix: 16 whole, 3 with no names, 3 with neither config folder nor names, 2 no answer. At the target: 16 whole, 8 no answer |
| the same with signals that reach nothing, then the `PATH`, then the lookup again | 16 whole at each ask; 7 the sentence, the whole `PATH`, the sentence; 1 the sentence, no `PATH`, the sentence; one shell started in each |
| `node <probe>`: a slow file, alone and with a `.zlogout` that hangs or prints a line with no end | whole in each |
| `node <probe>`: an alias with an option and a `.zlogout` that hangs | stands: the sentence, also after the alias is taken out, and `claude` once the shell has ended; can be ended: "did not answer" |
| `node <probe>`: round 33's moments and its 25 pairs with tmux | as in round 33, but for the `PATH`, which is now given |
| `node apps/desktop/scripts/case-candidates.mjs --new f25996587` | exit 0, no line |
