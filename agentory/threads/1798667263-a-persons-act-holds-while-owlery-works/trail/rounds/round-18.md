# Review round 18: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: f8a0aab256f1cd532407160d443506c6f013cdae, fixes 4e65442ca99121842be24de9176332481307f9e0..f8a0aab256f1cd532407160d443506c6f013cdae
```

The round answers round 17's one close. Outside the work item's records the fixes changed two comments and no code.

## Findings

None.

## Confirmations

```aicd
confirms: round-17#1
```

What holds: both comments. That of `Asker` (`apps/desktop/src/daemon/daemon-route.ts:123`) says that everything that runs holds an ask with no pane, as `runsBeside` reads it where `pane` is null. That of `ROUTE_LINE_WAIT_MS` (`apps/desktop/src/daemon/turn-socket.ts:470`) names the lines asked through `askRoute`, whose default the constant is, and both calls of `askRoute` in `chain-command-setup.ts` take that default.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the type check at the target | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md:29` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git diff 4e65442ca f8a0aab25 -- apps docs` | one comment line changed in each of the two files |
