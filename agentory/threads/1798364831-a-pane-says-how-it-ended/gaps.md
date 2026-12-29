# Closing memo: 1798364831-a-pane-says-how-it-ended

## Not verified

```aicd
unverified: 1
item: The full suite, the built-app files among it, the repository-wide lint and the typecheck over the work item's tree
answerer: the broad run: the broad gate, after the review rounds
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `7099067ddc36`, passed
```

```aicd
unverified: 2
item: S7 on the real path: an agent that a session of Claude Code left in the background asks for a permission, the pane waits with what it asks, and takes back its state once the agent goes on. No recording holds such an ask, so its form is the hooks reference's
answerer: before the preflight: the orchestrator, beside phase 4's run on the real path, by skills/implement/before-the-preflight.md Orchestrator: the runs on the real path
state: closed
closure: ran `zsh run.sh` at `7ba753e449748deb0c81a0c7a477efc60ebfec62`: exit 0. The script drives the built app with a session of Claude Code on Haiku, in a repository made for the run. An agent asked to run a command, the pane read `waiting` with the tool `Bash` and its line "Needs you", the command ran once it was allowed, and the pane left its wait at the agent's next event. An ask of the session's own to start an agent ended at that agent's start.
```

```aicd
unverified: 3
item: S1, S3, S4, S5 and S9 on the real path, and S13 or S15 of an archived pane: with a session of Claude Code that leaves an agent in the background, the line, the tab, the count and the notification read it, the close asks, the window's close and return change nothing, and the archived pane's last line says how it ended
answerer: before the preflight: the orchestrator, by phase 4's run on the real path, by skills/implement/before-the-preflight.md Orchestrator: the runs on the real path
state: closed
closure: ran `zsh run.sh` at `7ba753e449748deb0c81a0c7a477efc60ebfec62`: exit 0. It is the run above. With an agent left behind, the line and the tab read "Working", the close and "Restart Daemon…" named the agent, a page that came back read the same, and the pane read finished once, after the turn on the agent's report. The archive's dialog named the pane with its agent, and the archived pane's last line was `[process exited with code 129 after Owlery ended it]`. A second run left two agents that ended 3 s apart, and the pane read finished once too. The window was drawn anew by a reload of the page, not closed. The run read neither the count nor the notification, which cases of the suite hold.
```

## Not done

- **A program that a signal ended inside a shell pane.** The pane's last line gives the shell's own exit code, such as 137. `frame/design.md` *Cases left out* defers it with nothing owed: the pane's process is the shell, which ended by itself with that code.
- **A program that ended by itself just before Owlery ended its pane.** Where the terminal had not told of the end yet, the line gives the program's code and says "after Owlery ended it". The terminal does not tell which came first.
- **The daemon's own runs of git that another program ended by a signal, with nothing printed,** still say "exited with code null". `frame/grounding.md` *Every place that reads how a program ended* leaves them out: they give no false code.
- **An agent's ask ends at the next event of that agent, and a call that ran beside the asked one gives such an event.** The pane then reads at work while the agent still waits for its answer. Where Claude Code then sends its notification of the ask, the pane waits again until the next event of the session or of an agent. Claude Code's `PermissionRequest` names no id of the call it asks for, so the daemon cannot tell the two calls apart. The session's own asks end the same way, before this work and after it.
- **An agent whose permission was given and whose tool runs long keeps the pane waiting until that tool ends.** `frame/plan.md` *Alternatives considered* takes this with the rule that an agent moves the state only while it asks: no event tells that the person answered.
- **A pane whose session asked to use a tool waits until that call ends, also after the person allowed it and while an agent works beside it.** No event tells that the person allowed the call. A call that starts an agent is the exception: that agent's start ends the wait. S6 of `frame/design.md` gives both.
- **The start of an agent is read as the answer to the session's own ask to start one, whichever agent it is.** Where an agent of the session starts an agent of its own while the person still has that ask before them, the pane reads at work, and waits again at Claude Code's notification of the ask until the next event. `SubagentStart` names no call and no parent.
- **Two calls of the session's own that ask at once share one wait, as before this work.** The end of the first ends it, and the second shows again at its notification alone, until the next event of the session or of an agent. The run on the real path met it with two calls of `Agent` that both ask, and it is #2136. The end of an agent takes that wait away too, while the session's own turn runs, which the state before this work did not do.
- **Where a session takes no report of an agent that ended, the pane reads at work for 5 seconds past that end,** and what is held back beside an agent stays held for them. No event says that no turn follows. A pane whose process ends in that time is offered as one whose work was cut.
- **The dialogs call an agent that asks the person "still working".** The line and the pane say what it asks, and the close asks first all the same.
- **An agent the turn's end does not name by its id, such as one a workflow runs, asks no longer once the session's turn ends.** The list Claude Code gives then names the workflow alone. A notification of the ask, which Claude Code sends without an agent's id, makes the pane wait again until the next event of the session or of an agent. Read in the code, with no recording of such an agent.
- **Where an agent asks the person while its session's own turn runs too, the dialogs name the agent alone.** The lists give one state, and it is the ask's. The close still asks first, and still ends both.
- **A tab grows by the mark's width when its pane starts to work, and shrinks when the pane stops.** The tabs after it move aside. No draw comes between a press and its release (`docs/architecture.md` *Screen framework: Electron*), so a click lands on the tab it was pressed on.
- **An agent left behind in a pane that is not the work item's newest shows on that pane's tab and not on the line.** The line follows the newest pane that reports a state, before this work and after it.
- **The tooltips of the close items in a tab's menu stand in no case.** A mutant that cut one of them down survived. No case held their words before this work either.
