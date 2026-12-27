# Closing memo: 1798364831-a-pane-says-how-it-ended

## Not verified

```aicd
unverified: 1
item: The full suite, the built-app files among it, the repository-wide lint and the typecheck over the work item's tree
answerer: the broad run: the broad gate, after the review rounds
state: open
```

## Not done

- **A program that a signal ended inside a shell pane.** The pane's last line gives the shell's own exit code, such as 137. `frame/design.md` *Cases left out* defers it with nothing owed: the pane's process is the shell, which ended by itself with that code.
- **A program that ended by itself just before Owlery ended its pane.** Where the terminal had not told of the end yet, the line gives the program's code and says "after Owlery ended it". The terminal does not tell which came first.
- **The daemon's own runs of git that another program ended by a signal, with nothing printed,** still say "exited with code null". `frame/grounding.md` *Every place that reads how a program ended* leaves them out: they give no false code.
