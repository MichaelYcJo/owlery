# Review round 17: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 4e65442ca99121842be24de9176332481307f9e0, fixes cacc93661ac1df00d94d2147321d9a5112d57ec2..4e65442ca99121842be24de9176332481307f9e0
```

The round answers round 16's four closes, and reads once more each sentence phase 3 wrote in the architecture, the changelog, the window and the comments of the route's four files. The fixes changed no code that runs. The four closes hold. Two comments stand that say something false, in files the round was asked to read again, and round 16 passed over both.

## Findings

### 1. Two comments of the route's commit say what holds of every asker or line, where it does not hold of one

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-route.ts:123`, `apps/desktop/src/daemon/turn-socket.ts:470`
evidence: read `apps/desktop/src/daemon/daemon-route.ts:123`, `apps/desktop/src/daemon/daemon-work-items.ts:807`, `apps/desktop/test/daemon-route-commit-asked.test.ts:94`, `apps/desktop/src/daemon/turn-socket.ts:470`, `apps/desktop/src/daemon/chain-command-setup.ts:202`
```

The comment of `Asker` says that neither its own work nor the stage its pane told holds the commit a pane's session asks for, "`pane` being null where the asker named none". With `pane` null both hold it. The comment of `runsBeside` says so ("With no pane given it is what `whatRuns` reads"), and the case at `daemon-route-commit-asked.test.ts:94` holds it.

The comment of `ROUTE_LINE_WAIT_MS` says that the command goes on without the answer to a `keep-route` line. `choose-route --answer` refuses there with `NO_DAEMON_ROUTE_SAYS`, since the person's answer would be kept nowhere.

Both are `must` because another sentence of the tree says otherwise. No person who uses the app meets either.

```text
apps/desktop/src/daemon/daemon-route.ts:123
- or the session of a pane that waits for the answer, which neither its own work nor the stage its pane told holds, `pane` being null where the asker named none. */
+ or the session of a pane that waits for the answer, which neither its own work nor the stage its pane told holds, but where the asker named no pane and `pane` is null, which everything that runs holds. */

apps/desktop/src/daemon/turn-socket.ts:470
- /** How long the chain command waits, at most, for the daemon's answer to a `route` or a `keep-route` line that it goes on without. */
+ /** How long the chain command waits, at most, for the daemon's answer to a route line it asks through `askRoute`. */
```

```aicd
verdict: fixed a9ee1406f
answer: Both comments take the round's words.
location: `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/turn-socket.ts`
```

## Confirmations

```aicd
confirms: round-16#1
```

What holds: both lines, in both editions. Line 631 was tested as the builder's would be. The pass commits nothing while the session's turn runs, and where that turn ended beside an agent in the background, the agent holds the commit, so "only once that session stopped" is true in both. It promises no commit at that moment, which a stage that still stands would put off. Line 547 ends at the three values, which `apps/desktop/src/daemon/chain-command-stages.ts` `destinationHere` reads from the head's routing.

```aicd
confirms: round-16#2
```

What holds: `changelog.md:9` says what the session did until it stopped, and no more.

```aicd
confirms: round-16#3
```

What holds: `apps/desktop/src/shared/protocol.ts:162` gives the condition `apps/desktop/src/daemon/route-change.ts:146` reads, that no change waits, for the routing alone, and the stored route without it where no directory stands.

```aicd
confirms: round-16#4
```

What holds: `start` refuses whichever direct route stands, and writes today's rows only where `routeStanding` gives none.

What matched: every other sentence the phase wrote in `docs/architecture.md` and `docs/architecture.ko.md` at lines 279, 547, 550 and 631, in the #2200 bullets of `changelog.md`, in `routeOwedSays` of `apps/desktop/src/renderer/view/decisions.ts`, and in the comments and the sentences for the session of `route-change.ts`, `daemon-route.ts`, `turn-socket.ts` and `chain-command-route.ts`, each against the code it names. The two editions say the same. Four were weighed and stand:

- Line 631, "The call goes on at the new route": a change to the direct route ends the call with a refusal that says that no step is owed there. Such a change is taken only while no record of the work item stands, and the sentence leaves that state out.
- Line 631, "a pane's session asked for the commit, which runs those steps itself": it says who runs the steps in a pane, as line 547 does, and is the reason why no chain starts beside it.
- Line 631, "A daemon of an earlier build commits no change at such an ask": that daemon says nothing of a waiting change, so the command goes on, as the sentence says.
- `decisions.ts`, "and nothing else holds the commit": what is not "else" is the session that asks, and each other thing that runs holds the commit.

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
| `git diff --word-diff=porcelain -U0 cacc93661 4e65442ca -- docs apps` | the words of round 16's four fixes and no line of code |
