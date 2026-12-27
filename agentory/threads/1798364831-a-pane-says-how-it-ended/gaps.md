# Closing memo: 1798364831-a-pane-says-how-it-ended

## Not verified

```aicd
unverified: 1
item: The full suite, the built-app files among it, the repository-wide lint and the typecheck over the work item's tree
answerer: the broad run: the broad gate, after the review rounds
state: open
```

```aicd
unverified: 2
item: S7 on the real path: an agent that a session of Claude Code left in the background asks for a permission, the pane waits with what it asks, and takes back its state once the agent goes on. No recording holds such an ask, so its form is the hooks reference's
answerer: before the preflight: the orchestrator, beside phase 4's run on the real path, by skills/implement/before-the-preflight.md Orchestrator: the runs on the real path
state: open
```

```aicd
unverified: 3
item: S1, S3, S4, S5 and S9 on the real path, and S13 or S15 of an archived pane: with a session of Claude Code that leaves an agent in the background, the line, the tab, the count and the notification read it, the close asks, the window's close and return change nothing, and the archived pane's last line says how it ended
answerer: before the preflight: the orchestrator, by phase 4's run on the real path, by skills/implement/before-the-preflight.md Orchestrator: the runs on the real path
state: open
```

## Not done

- **A program that a signal ended inside a shell pane.** The pane's last line gives the shell's own exit code, such as 137. `frame/design.md` *Cases left out* defers it with nothing owed: the pane's process is the shell, which ended by itself with that code.
- **A program that ended by itself just before Owlery ended its pane.** Where the terminal had not told of the end yet, the line gives the program's code and says "after Owlery ended it". The terminal does not tell which came first.
- **The daemon's own runs of git that another program ended by a signal, with nothing printed,** still say "exited with code null". `frame/grounding.md` *Every place that reads how a program ended* leaves them out: they give no false code.
- **An agent's ask ends at the next event of that agent, and a call that ran beside the asked one gives such an event.** The pane then reads at work while the agent still waits for its answer. Claude Code's `PermissionRequest` names no id of the call it asks for, so the daemon cannot tell the two calls apart. The session's own asks end the same way, before this work and after it.
- **An agent whose permission was given and whose tool runs long keeps the pane waiting until that tool ends.** `frame/plan.md` *Alternatives considered* takes this with the rule that an agent moves the state only while it asks: no event tells that the person answered.
- **A pane whose session waits for the person keeps that wait while an agent it started works.** Where the person allowed the session's own `Agent` call and no event told it, the pane says that it asks to use `Agent` until the agent hands back. S6 of `frame/design.md` gives this.
- **An agent the turn's end does not name by its id, such as one a workflow runs, asks no longer once the session's turn ends.** The list Claude Code gives then names the workflow alone. A notification of the ask, which Claude Code sends without an agent's id, makes the pane wait again. Read in the code, with no recording of such an agent.
- **Where an agent asks the person while its session's own turn runs too, the dialogs name the agent alone.** The lists give one state, and it is the ask's. The close still asks first, and still ends both.
- **A tab grows by the mark's width when its pane starts to work, and shrinks when the pane stops.** The tabs after it move aside. No draw comes between a press and its release (`docs/architecture.md` *Screen framework: Electron*), so a click lands on the tab it was pressed on.
- **An agent left behind in a pane that is not the work item's newest shows on that pane's tab and not on the line.** The line follows the newest pane that reports a state, before this work and after it.
- **The tooltips of the close items in a tab's menu stand in no case.** A mutant that cut one of them down survived. No case held their words before this work either.
