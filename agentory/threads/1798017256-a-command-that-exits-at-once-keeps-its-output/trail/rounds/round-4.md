# Review round 4: 1798017256-a-command-that-exits-at-once-keeps-its-output

```aicd
target: 194125a19, fixes 26c9d02f9..194125a19
```

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: the sentence on a key typed just before a kill stands in both editions at `docs/architecture.md:53` and `docs/architecture.ko.md:53`, right after the one that says a closed pane's process ends where it takes the hangup. It says what `apps/desktop/src/daemon/pty.ts:108` and `:129` do, a key written later and a Control-Q written within the call. It names issue #1876, whose *Done when* holds the repair. The sentence after it, on a program that sets its terminal, still follows.

What matched: whether what worked before still works, and whether the tests protect the change. The range changes the two documents and the work item's records, no code and no seam.

The numbers of `pr.md` hold. 43 of 600 is the row of `frame/grounding.md` *Facts* for the library as the repository patched it, and 0 of 400 is the count S1 of `trail/phases/phase-1.md`. Both count starts of `/bin/echo` under the same kind of load. The 0.6 seconds and the close that waited are the grounding's. The sentences of `pr.md` that the table below does not name hold too.

## Nits

| What differs | Location |
|---|---|
| "closing a pane resumes the output first": `kill` signals the process and then writes Control-Q (`pty.ts:130`, `:135`). It reads right as "so closing a pane also resumes the output" | `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/pr.md:5` |
| "A pane closed while a person had stopped its output with Control-S would never end that way": only where output is left unread, as round 1 found, and it would end with the daemon. It reads right as "A pane closed while a person had stopped its output with Control-S, with more to show, would then stay until Owlery's background process ended" | `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/pr.md:5` |
| "which #1876 repairs": that issue is open. It reads right as "which #1876 is to repair" | `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/pr.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck | `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
