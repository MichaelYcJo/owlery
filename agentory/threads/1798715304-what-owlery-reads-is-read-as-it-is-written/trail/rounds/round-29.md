# Review round 29: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 120ba821d, fixes 3dac77c1a..120ba821d
```

This round reads the repair of the two sentences over which `inspection.md` withheld the clearance, in line 549 of `docs/design.md` and `docs/design.ko.md`, issue #2080. Round 28 left no finding to answer. This round opens none. It was taken by reading alone: the range changes no code, and the code settles each path.

## Findings

## Confirmations

What matched: whether the change says what a person gets. The new sentences are "While the settings wait on that answer, they alone say it. Where they closed before it came, the status line says it, also where the settings are open again by then.", and "so the same words never stand twice in the settings". They were read against each path the code has:

- The answer comes while the settings wait on it: `done` in `apps/desktop/src/renderer/renderer.ts:663` tells the status line, `dialog.ts#answered` shows the text in the settings, and `untell` takes it back in the same turn, before the page draws. The settings alone say it, then and once they close.
- It comes after they closed: `answered` finds the dialog closed and gives false, so the status line keeps the text.
- It comes after they closed and opened again, of the same repository or another: `dialog.ts#opened` has forgotten the request, whatever the repository, so `answered` gives false and the status line keeps the text while the settings are open. Of the same repository, the settings name the pattern under the hint by their own plan, once, and nothing of the answer stands in them.
- The same, with another "Save" pressed since: the settings wait on that later answer and not on the earlier one, which the status line says until the later one arrives. Where the later "Save" changed the patterns, the daemon says nothing of the earlier ones.
- Git could not list the branches: the why comes as the same `said` by the same way, so each path above holds for it. Under the hint nothing stands then, since the plan is refused or names no pattern.
- The window loaded again: the connection the "Save" came by is closed, so the answer never comes to the window, and neither sentence speaks of it. The patterns are stored, and the settings name them at the next opening.

The text under the hint is drawn by `repository-dialogs.ts#showIdleMerges` alone. It is empty while a "Save" waits and while any answer stands in the settings, also where the plan arrives after the answer. So the same words do not stand twice in the settings on any of these paths.

What matched: whether the two editions say the same. They do, sentence for sentence.

What matched: whether another sentence still says what the two said. Each sentence of `docs/`, of the sources and of the cases that speaks of the status line beside the settings or a "Save" was read, and no sentence a person or an agent works from does. One comment of a test helper does, which the next paragraph names. Line 553 of `docs/design.md`, on the person's own setup, says where the answer stands and nothing of the status line. The comments of `done` in `apps/desktop/src/shared/protocol.ts` and `renderer.ts` say "where they are open and wait on it". The comment of `showIdleMerges` speaks of the dialog alone. `changelog.md`, `gaps.md` and `user-flow.md` give the line at the sidebar's foot the answer where the settings closed before it. H9 of `frame/design.md` says "never stand twice" of the time the answer stands in the dialog, which is true. The search goes by words, so it is a sample.

The comment at `apps/desktop/test/screenshots-ready.ts:96`, in `ownNone`, still says that "the status line drops what it said of the save at the refresh's answer". Since the fix of round 25's first finding the status line says nothing of that save, as the settings were open and waited on it. It is no finding: the helper does the same without that half, the refresh is still owed for the fields, and no document, no case and no step stands on the comment. Where the file is next edited, the line reads: `// The window's settings fill their fields from the lists the window holds, which the refresh brings.`

What matched: whether what worked before still works, and whether the tests protect the change. The range changes no code and no test, and it touches no seam, so it owes no break.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the repository's checks over the merged tree | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git diff --stat 3dac77c1a 120ba821d` | outside the records, one line of each edition of `docs/design.md` |
