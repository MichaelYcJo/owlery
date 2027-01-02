# Closing memo: 1798715304-what-owlery-reads-is-read-as-it-is-written

## Not verified

```aicd
unverified: 1
item: The whole suite, the repository-wide checks and the lint over the tree of phase 3
answerer: the broad run: the files run in their place stand in trail/phases/phase-3.md
state: closed
closure: ran `agentic gate` at `a4867022d4d9266035ccdf3793edd56d17c91d09`: exit 0, as `trail/gate.md` says
```

## Not done

Phase 3:

- **A right pattern can be named as matching nothing** where GitHub holds its branch and the clone has not fetched it. Owlery reads the clone and asks no remote, as `frame/design.md` *Cases left out* has it. The text says to leave such a pattern, and the pattern holds the merge all the same.
- **A mistyped pattern that still matches some branch is not told.** `releas*` beside a branch `releases` reads as one that does its work. Owlery cannot know which branch was meant.
- **A remote whose name holds a slash is read wrongly.** `team/origin/release/1.4` is taken as the branch `origin/release/1.4`, so `release/*` can be named although that remote holds a match, and `origin/release/*`, which holds no merge there, is not named. A person who changes the first to the second then loses the hold. The hold of a merge into such a base has read names this way since before this phase (`protocol-route.ts#mergesInto`), and a pull request's merge judges by GitHub's own name.
- **A Save that sets such patterns waits on git with no word in the dialog.** The settings are stored first. Then git lists the branches, for up to ten minutes (`bounded-git.ts#GIT_LIMIT_MS`), and "Save" stays off with nothing said meanwhile. "Cancel" works, and the answer is then said in the status line. With 30,000 remote-tracking branches git's list took 1.1 to 1.6 s in round 1's probe.
- **After a refused Save the text under the field stays away until the settings open again.** The refusal stands in the dialog then, and the pattern is named at the next opening.
- **The answer to a Save stands at the foot of the settings**, where the answers to every Save stand, so a person scrolls up to the field to correct the pattern. At the next opening the pattern is named under the field itself.
