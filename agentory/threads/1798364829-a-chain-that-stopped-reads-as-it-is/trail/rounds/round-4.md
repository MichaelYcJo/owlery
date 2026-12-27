# Review round 4: 1798364829-a-chain-that-stopped-reads-as-it-is

```aicd
target: 21fcfbaca62bcfdaa6db9cf186d2c52e52dae5ca, fixes f503ff7db09583469945b42c40f20251eb3b5203..21fcfbaca62bcfdaa6db9cf186d2c52e52dae5ca
```

The one commit outside the records, `40267a1f7`, changes four sentences of `docs/architecture.md` and their Korean twins. No code and no case moved.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `docs/architecture.md:170`, `:519`, `:549` and `:555` say that the line gives a stopped chain's reason until the work item's pull request merges, and `docs/architecture.ko.md` says the same at the same lines. Each agrees with `docs/product.md:79`. The search of round 3, whose patterns end where the old sentences ended, prints none of the four old wordings.

What matched: whether another sentence of `docs/architecture.md` states the old fact in other words. Its sentences on the lists, the inbox, the bell, a notification, "Needs you", a work item that waits for the person, and a chain's or a wait's sentence were printed by a word search and read beside merged work whose chain stopped or rests. None says that such work asks for the person or shows its chain's reason on its line. Three come near and stand:

- `docs/architecture.md:555`, "the work item waits for the person", speaks of a pull request that is still open.
- `docs/architecture.md:838` and `:841`, what the line says while a session waits for the machine or for disk space, speak of a chain that runs, which holds the line of merged work too.
- `docs/architecture.md:654` says what a waiting chain's sentence names, and not where it is shown.

The search is a sample of the statements, since a sentence can say it in words the search does not hold.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole at the head that merges. The row in the closing memo is open and says so. | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -nE "the work item's line says why\.\|with the reason on the work item's line,\|with the reason on the work item's line\.\|which the work item's line shows\." -- docs/architecture.md` | nothing printed |
