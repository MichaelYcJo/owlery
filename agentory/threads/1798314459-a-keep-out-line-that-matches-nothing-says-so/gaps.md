# Closing memo: 1798314459-a-keep-out-line-that-matches-nothing-says-so

## Not verified

```aicd
unverified: 1
item: The full suite, the repository-wide lint and the typecheck over the work item's tree
answerer: the broad run: the broad gate, after the review rounds
state: open
```

## Not done

- **A line with a space before its `!` that an earlier build stored** and no Save has changed since. A new worktree gets the file, and nothing names the line until the next Save that changes the patterns, which names it. `frame/design.md` *Cases left out* defers it with nothing owed: only an entry of an earlier build leads there.
- **A line that keeps out some file and not the one the person meant.** The settings close and the file is copied. `frame/design.md` *Cases left out* defers it to #2006: the line did something, and what the person meant instead stands nowhere Owlery can read.
- **A line whose match stands in a folder nobody can read now** is told of as one that does nothing, and the copy of that folder fails and says so. `frame/plan.md` *Alternatives considered* leaves the choice to the build.
- **A line that is idle for white space at its end, such as a tab,** stands in the work item's view without that white space, because the view shows it as it shows a setup's text. The Save's answer shows the line as written.
- **The lines of a creation for which git fails after the paths were read.** The files are copied, the view names no line, and the daemon's log alone says why. The next Save that changes the patterns judges the lines again.
- **The status line of a second Save that is answered before the first.** Where a person closes the settings on one Save and makes another, the first one's answer, which holds no text by then, clears the second one's text from the status line. The settings that wait on the second Save still show it.
