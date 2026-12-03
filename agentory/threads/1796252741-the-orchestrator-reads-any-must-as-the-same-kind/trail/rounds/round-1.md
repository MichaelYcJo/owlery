# Review round 1: 1796252741-the-orchestrator-reads-any-must-as-the-same-kind

```iadd
target: 7556873a against origin/release/v0.3.3
```

## Findings

### 1. The definition's own example `grounds:` line names no earlier work item and no shared file, and uses "same kind" for work items with no `must` finding

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/orchestrator.md:87`
evidence: read `apps/desktop/role-bundle/agents/orchestrator.md:87`
```

Why it matters: the build's third condition (`apps/desktop/role-bundle/agents/orchestrator.md:227`) says an earlier work item is of the same kind where a `must` finding of one of its rounds names a file the change changes, and that the `grounds:` line names the earlier work item by directory and the shared file, or says that none shares one. The `route: inspection` example at line 87 says "the two earlier work items of the same kind each closed after one round with no `must` finding, at $0.60 and $0.45". By the new text a work item with no `must` finding is never of the same kind, and the example names no directory and no shared file. The frame (`frame/design.md` *Grounding*) read this sentence as an example that "says nothing of what makes a kind; it stands". An agent copies the example's shape, so the line it writes is the one the new condition refuses. The test pins the example only up to "protocol reads;" (`apps/desktop/test/role-bundle.test.ts`, the entry before `**How large and how well specified the work is.**`), so the tail can change without touching a pin. This is not a promise of scenarios 1 or 4; it is a contradiction inside the one definition, in a sentence the agent reads as its model answer.

```
grounds: How large and how well specified: the issue names the one change, a guard in `src/import.ts` that skips a blank line of the file it reads, which `test/import.test.ts` holds and no other part, check, record form or protocol reads; no earlier `must` finding names `src/import.ts`, and the cost of the two latest work items, $0.60 and $0.45, shows one pass held a change of this size.
```

```iadd
verdict: fixed 3e0ee7fc
answer: The `route: inspection` example's `grounds:` line now names an earlier work item by directory (`agentory/threads/1795000000-trim-header`) and says its `must` finding names `src/header.ts` and not `src/import.ts`, and keeps the cost of the two latest work items, so it no longer calls a work item with no `must` finding of the same kind. The case in `apps/desktop/test/role-bundle.test.ts` pins the example to its end, with the tail that phase 1 left unpinned; each of its two new clauses was shown red alone by deleting it from the definition.
```

## Confirmations

What holds: the third condition says what scenario 1 promises. `apps/desktop/role-bundle/agents/orchestrator.md:227-238` states the kind by a `must` finding naming, on its own or its close block's `location:` line, a file the change changes or the issue names; it states that a `must` naming no such file is of another kind; and it states what the `grounds:` line names. Read.

What holds: an agent can apply it from the records. A finding's block carries `severity:` and `location:`, and a close block carries a `location:` line where the fix went to a path the finding does not name (`apps/desktop/role-bundle/docs/forms/the-round-record.md:14` and `:50`), so "a `location:` line of the finding or of its close block" names fields the form has. The change's paths come in the judgment's prompt (`apps/desktop/src/daemon/chain/judgments.ts#routePrompt`), and the issue is read where nothing is built. Read.

What holds: scenario 4. The last sentence of the condition, "Where you cannot tell which files the change changes, this condition does not hold on a guess: the rule below, *Where you cannot tell*, stands", points to the paragraph's last rule, which is still in the text at `apps/desktop/role-bundle/agents/orchestrator.md:263`, and no other sentence of the third ground says otherwise. Read.

What holds: no contradiction with `docs/architecture.md` *Code runs the order, the orchestrator judges* or `docs/iadd.md` *A work item's route*. Both leave the weighing to the definition (`frame/design.md` *Grounding*), and the three grounds and their order stand. Read.

What holds: the case can fail. It is one `toContain` per sentence over the definition as shipped, and the phase record shows each new entry red alone. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` from `apps/desktop` exited 0 at the target. Executed.

What matched: the phase record's claim that the unit is held by the presence of its four sentences. `apps/desktop/test/role-bundle.test.ts` holds the four entries beside the third ground's other sentences, with no copy elsewhere. Read.

What matched: scope. The diff changes the definition and the one test file, plus the work item's records; no policy document, no reference root, and no `File length` key entry changes. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Scenarios 2 and 3: whether a real agent applies the new condition, naming the earlier work item and the shared file, and keeps `inspection` out where a `must` names a shared file | `agentory/threads/1796252741-the-orchestrator-reads-any-must-as-the-same-kind/frame/design.md` *User scenarios & acceptance* rows 2 and 3 | the orchestrator, by its real-login run beside this round |
| The suite at the head and the broad gate | `apps/desktop` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` in `apps/desktop` | exit 0 |
