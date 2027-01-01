# Review round 30: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 61b5e5fa97af171552b778ac1f52ad0ef6bdef57, fixes aa550c8481b5baa8eee644f825e5330aa3dbf9ff..61b5e5fa97af171552b778ac1f52ad0ef6bdef57
```

The round answers the one finding of round 29, which `a39bdf2b0` fixes. The close holds and no finding is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-29#1
```
What holds: both editions of `docs/product.md` and the changelog say that the pull request, its checks and its merge open on GitHub, as `docs/design.md:504` and `path-live.ts` have it, and the changelog names the wait that opens another work item's view. The commit changes nothing else in the three lines.

Cases that drive another program: none. The range changes no test file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `git show a39bdf2b0`, and the three lines compared with `aa550c848` | the three sentences of round 29, and no other change |
