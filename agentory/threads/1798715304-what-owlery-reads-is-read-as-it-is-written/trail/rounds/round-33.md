# Review round 33: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 23b594cc8 against 7fef113a0
```

Phase 8 alone (#2236), on phase 1 as round 32 left it. Both of the issue's *Done when* hold. Two findings are open, each a `should` of a few lines, and no `must`.

The orchestrator has this round open a new chain, so no finding holds a `recurs:` line. Finding 1 stands in `askShell`, as finding 1 of round 32 did, and finding 2 in `findClaude`, as finding 1 of round 31 did.

## Findings

### 1. Where the shell answered with `claude` and then stands, Owlery says that it gave no `PATH`, though it printed one, and gates run without it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/login-shell.ts:130`, `apps/desktop/src/daemon/login-shell.ts:176`
evidence: executed `node <probe>` with a zsh whose `.zlogout` hangs and signals that reach nothing, at the target and with the change below (rows 1 and 4 of Probes); read `apps/desktop/src/daemon/claude-in-shell.ts:180`, `apps/desktop/src/daemon/daemon-gate.ts:388`, `apps/desktop/src/daemon/chain/failed-gate.ts:50`
```

Why it matters: the lookup's own script prints the `PATH` beside `claude`, and `findClaude` takes both from what the shell printed before its limit. The record of the given-up shell drops that text. So the next read of the `PATH` is answered with nothing for as long as the shell stands. In the probe the lookup found `claude`, and the read gave null.

A person is misled there. They read "the login shell gave Owlery no PATH, and no gh stands on the PATH Owlery was started with", while sessions start through that same shell. The sentence that names the folder never comes, since the lookup succeeded and is kept for the daemon's life.

It costs money too. The sessions run, so a chain reaches its broad gate, and `gateEnvironment` then keeps the `PATH` the app was opened with. A command such as `pnpm` ends with 127, `failedAlone` reads that as a failure of the work, and a crafter is paid to mend it.

It is no `must`. It takes a file that hangs only as the shell ends, and a `PATH` that no earlier read had asked for. With the change below the same probe gave the `PATH`, and each other moment of the probe answered as at the target.

If this is not taken, `gaps.md` owes a row for it. The builder's hand-back names the limit, and no record does.

```ts
// login-shell.ts
/** The shells given up while they still ran, each by its login shell's path with what it had printed by its limit, until the system tells its end. */
const standing = new Set<{ shell: string; stdout: string }>();

// askShell, in place of the line that answers for a standing shell
const held = [...standing].filter((one) => one.shell === shell);
if (held.length > 0) return Promise.resolve({ stdout: held.map((one) => one.stdout).join("\n"), code: null, signal: null, overdue: true, standing: true, unstarted: null });

// givenUp
const one = { shell, stdout };

// A case beside S42's, with the signals that reach nothing: a stand-in shell
// that prints both marked lines and then `exec sleep 600`. `findClaude` finds
// `claude`, `loginPath` then gives the PATH, and one shell was started.
```

```aicd
verdict: fixed 8f8274f0b44c5dd1d9b45519b8bc88dfda117b88
answer: The record keeps the whole lines the shell had printed by its limit, and each ask while it stands is answered from them, the lookup and the read of the `PATH` alike. Half an answer is never taken for a whole one, which the round's change left open: of a shell that ran past its limit `askShell` gives no line that the limit cut, and `findClaude` takes a lookup only where the last line its script prints stands, since a missing config folder would read as none. Both hold for the first answer too. The case "answers from what a shell that stands had printed whole" of `apps/desktop/test/claude-in-shell.test.ts` holds the three, with the lookup's own script run whole, with two lines alone and with a line cut. It failed in a copy of the modules for each of three breaks: a record without the text, the cut line kept, and the last line not asked for. No sentence of `trail/phases/phase-8.md` states what the record drops. Cases that drive another program: `apps/desktop/test/claude-in-shell.test.ts` "answers from what a shell that stands had printed whole": the reads of each answer stand on the shell having printed its lines before its limit, shown reached by the ask of a new shell with twice the limit until the answer or the file it writes shows them; `apps/desktop/test/claude-in-shell.test.ts` "gives up a shell that no signal ends": as the record of round 33 states it, its helpers moved out of the case.
```

### 2. The sentence on a shell that cannot be ended names no act, though ejecting the folder ends the wait

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/claude-in-shell.ts:181`, `apps/desktop/test/claude-in-shell.test.ts:150`
evidence: executed `gh issue view 2236`; read `apps/desktop/src/daemon/claude-in-shell.ts:181`, `apps/desktop/src/main/held-daemon.ts:53`, row H11 of `frame/design.md`
```

Why it matters: the issue is about a person "left with no way on". It says that the wait goes on "once the folder answers or is ejected, and nothing tells the person so". The sentence tells the first half alone: "as it does once the folder answers". A folder of a server that is gone never answers. That person reads that Owlery will not ask again, and finds nothing to do. Owlery's own sentence on a background process held in this way does say it: "Eject or disconnect that one".

```ts
if (end.standing) throw new Error(`the login shell (${shell}) did not answer where claude is and could not be ended. A file of that shell may read a disk or a network folder that does not answer. Eject or disconnect that one. Owlery asks again only once that shell has ended, as it does once the folder answers or is gone`);
```

The text the case pins changes with it, and so do H11's words.

```aicd
verdict: fixed 8f8274f0b44c5dd1d9b45519b8bc88dfda117b88
answer: The sentence says to eject or disconnect the folder, and that the shell ends once the folder answers or is gone, in the round's words. H11, S42 and S43 of `frame/design.md`, both editions of `docs/architecture.md`, `changelog.md` and `gaps.md` follow. `trail/phases/phase-8.md` gives H11's last words as they stood at its commit. The changelog also says that a Claude Code pane and a setup still wait in such a shell. Cases that drive another program: none in `apps/desktop/test/claude-in-shell.test.ts`: the text alone changed for this finding.
```

## Confirmations

What matched: whether the change does what the issue asks. A shell that no signal ends was given up 2.5 seconds after its limit with a sentence of its own, where round 32 saw no answer. The sentence on a refused line now says what to look for where its command prints `ok`, with the tmux line as the example. So what finding 1 and finding 2 of round 32 were put off for is built.

What matched: whether a lookup can wait for good, or be answered from the record of a shell that has ended. Neither was seen:

- The shell was ended at eight moments, from 0.3 s before the limit to 4 s after it. Each ask made 0.1 s after the shell's end found `claude`. One made in the same instant was refused where the system had not told the end yet.
- Of 60 shells ended within 30 ms of the give-up on either side, each first ask settled, and each ask 0.1 s after the end found `claude`.
- With the process held past the give-up, as by a Mac that sleeps, the answer was the one on a shell that was ended, and the next ask found `claude`.
- Two shells given up together each keep a record. Ten further asks were answered within 1 ms and started none. After the end of one of the two the lookup was still refused, and after the second it found `claude`.

The record is made and taken out by the same end the system tells Node (`apps/desktop/src/daemon/login-shell.ts:173`), so neither can come without the other. A read of the `PATH` that gave none stands for its minute, as before, also where the shell has ended by then.

What matched: whether the lines the sentence gives work. In zsh, from `.zshrc`, `.zprofile` and `.zshenv`, and in bash, from `.bash_profile` and `.bashrc`, the tmux line fails the lookup, opens tmux in a pane, and has the command print `ok` inside tmux. The line to keep gives the lookup and the pane `claude`, and a terminal still opens tmux. It holds in two other forms people write it in, with `[[ ]]` and with `tmux; exit`. In fish and tcsh the line in the shell's own words fails in the same way, and taking it out mends it. There the sentence shows the example in the words of zsh and bash and gives no line to keep. Fish 4 ran the example as it is shown.

What matched: whether the sentence can send a person to a line that is not the cause. It says "look for such a line", and it says so only where the command prints `ok`. Where the cause has passed meanwhile, as with a shell mended since, they look and find none, and the next session starts.

What matched: whether the tests protect the change. The seams are the timer after SIGKILL, the record that `findClaude` and `loginPath` share, and the sentence's two lines. A case holds each, at `apps/desktop/test/claude-in-shell.test.ts:138` and `apps/desktop/test/login-shell-pane.test.ts:100` (read; the suite was not run). What no case holds is in finding 1.

**The changelog does not tell that panes and setups still wait.** It says "a stage no longer waits", which is true, so it is no finding. `gaps.md` holds the limit. A person sees such a pane stay empty as their own terminal would. If a line is wanted: "A Claude Code pane and a setup still wait in such a shell, as a terminal does."

Carried from round 32: what `askShell` does up to SIGKILL, which the range leaves as it was.

Cases that drive another program:

- `apps/desktop/test/claude-in-shell.test.ts` "gives up a shell that no signal ends": the first answers stand on the shell still running, shown reached by the signals the case replaces; the shell's end stands on its number being written, shown reached by the wait for the first start; the last answer stands on the system having told that end, shown reached by the wait that asks until the sentence is gone.
- `apps/desktop/test/claude-in-shell.test.ts` "ends a shell that does not answer within the wait": the sentence stands on the end told before the give-up, shown reached by the wait that asks again where it was not.
- `apps/desktop/test/login-shell-pane.test.ts` "keeps the lookup and a pane from claude": the read of what the pane started stands on that program having written it whole, shown reached by the wait for the file it renames into place.
- none in `apps/desktop/test/claude-in-shell-reads.test.ts`: units called with values.

`case-candidates.mjs` prints no line for the phase.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether macOS keeps a shell past SIGKILL on a real folder that does not answer, and lets it go when the folder is ejected | `apps/desktop/src/daemon/login-shell.ts:122` | a person whose folder goes away, after the release. `gaps.md` holds the first half. For the second, finding 2 rests on the issue and on `held-daemon.ts` |

## Probes

Each shell ran with a home of its own. `<probe>` is a script of the round's scratch folder, over a bundle of the target's own modules. The tmux is a stand-in that refuses where no terminal is open.

| Command | Result |
|---|---|
| `node <probe>`: the end of the shell at each moment, with signals that reach nothing | as the second `What matched:` line says; the shell that answers and then stands gives `claude`, and null for the `PATH` |
| `node <probe>`: 25 pairs of a shell's file and a line, each with the lookup, the sentence's command inside tmux, a terminal and a Claude Code pane | as the third `What matched:` line says |
| `[ -z "$TMUX" ] && tmux` with no `exec`, in the same probe | the lookup finds `claude`, and a pane opens tmux, as a terminal does |
| the first probe with the change of finding 1 | the `PATH` is given; the rest as at the target |
| `node scripts/file-sizes-notice.mjs --grew 7fef113a0` | no file |
| `node apps/desktop/scripts/case-candidates.mjs --new 7fef113a0` | no line |
