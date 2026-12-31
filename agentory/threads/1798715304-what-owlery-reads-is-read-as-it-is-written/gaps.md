# Closing memo: 1798715304-what-owlery-reads-is-read-as-it-is-written

## Not verified

```aicd
unverified: 1
item: The whole suite, the repository-wide checks and the lint over the tree of phase 3
answerer: the broad run: the files run in their place stand in trail/phases/phase-3.md
state: open
```

## Not done

Phase 3:

- **A right pattern can be named as matching nothing** where GitHub holds its branch and the clone has not fetched it. Owlery reads the clone and asks no remote, as `frame/design.md` *Cases left out* has it. The text says that such a pattern can stay, and the pattern holds the merge all the same.
- **A mistyped pattern that still matches some branch is not told.** `releas*` beside a branch `releases` reads as one that does its work. Owlery cannot know which branch was meant.
- **A remote whose name holds a slash is read wrongly.** `team/origin/release/1.4` is taken as the branch `origin/release/1.4`, so `release/*` can be named although that remote holds a match. The hold of a merge into such a base has read names this way since before this phase (`protocol-route.ts#mergesInto`), and a pull request's merge judges by GitHub's own name.
- **After a refused Save the text under the field stays away until the settings open again.** The refusal stands in the dialog then, and the pattern is named at the next opening.
- **The answer to a Save stands at the foot of the settings**, where the answers to every Save stand, so a person scrolls up to the field to correct the pattern. At the next opening the pattern is named under the field itself.
