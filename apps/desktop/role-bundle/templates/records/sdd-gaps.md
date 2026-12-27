# Closing memo: <work item>

## Scope confirmation

<only where the work item has no `plan.md`: the one line that replaces it; delete otherwise>

## Not verified

<one block for each row, the ids counted from 1, an open row as the first block below and a closed row as the second, each opening its `answerer:` or its `closure:` as `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* gives, with neither block kept as an example; or, where nothing went out unverified and that section has the memo name no later part, the one block `unverified: none` with its `grounds:`>

```aicd
unverified: 1
item: <what was not verified>
answerer: the broad gate: <what its run shows of the item>
state: open
```

```aicd
unverified: 2
item: <what was not verified>
answerer: before the inspection: <the stage that closes the row>
state: closed
closure: ran `<command>` at `<commit>`: <what the run showed of the item, in the terms its output gave>
```

## Not done

<what was within reach and deliberately not taken, with its grounds; for a fix pass that hands back no close block, also the account of its read and each gap of the frame it filled; or "nothing">
