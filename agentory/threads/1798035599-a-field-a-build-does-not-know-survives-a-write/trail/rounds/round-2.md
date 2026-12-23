# Review round 2: 1798035599-a-field-a-build-does-not-know-survives-a-write

```aicd
target: 9b48b5c60, fixes f9d860729..9b48b5c60
```

Both closes hold, and the round leaves no finding open. The range changes documents and records alone. The facts of the code are those round 1 ran at `f9d860729`, and no source or test file has changed since.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `docs/architecture.md:343` and `docs/architecture.ko.md:343` name both kinds of usage value, the last one of a window and those kept since its last reset, with System default's. `apps/desktop/src/daemon/accounts.ts:66` drops an unknown field in all four lists. The search of the finding prints no statement of the narrower wording outside `trail/rounds/round-1.md`: what it prints in `frame/design.md` *Out* names both kinds, and `docs/architecture.ko.md:337` says what the file holds. The changelog's second bullet says "a usage value of an account", and its last bullet names the four things a field may be added to.

```aicd
confirms: round-1#2
```
What holds: both editions say that the rule is of fields and not of values, what becomes of a value the build does not read, and that a new value goes under a new name. That agrees with the probe of round 1 on `waits`, `signedIn`, `loginEndsAt` and `keyed`, and with the guards in `apps/desktop/src/daemon/repositories.ts:149`, which refuse the whole file for a value such as an unknown route. An unread value beside an unknown field in an entry, as in an account, is lost, and the sentence does not promise otherwise: it speaks of a value the daemon replaces whole, which the paragraph sets apart from an entry. The changelog's bold sentence now speaks of fields.

What matched: the Korean edition says what the English one does, sentence by sentence. The rule and its `check:` line stand word for word in `frame/design.md` `## Rule changes` in both editions.

What matched: `pr.md` says what the change does, but for the clause under `## Nits`. Its limits, a field in a usage value and a new value under a known name, are the two the rule states. #1306 does hold the other files, in a comment that names them and says when that part is done.

What matched: the diff touches no seam of the code, so the round broke none.

## Nits

| What differs | Location |
|---|---|
| "the two files that Owlery also writes with no act of the person" is not true of these two alone: `ready-worktrees.json`, a file of settings, is written by its keeper too (`apps/desktop/src/daemon/ready-worktree.ts:417`). The wording that holds: "This work takes the two lists, which Owlery also writes with no act of the person and which hold what the person entered, and #1306 holds the others." | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/pr.md:7` |
| "A key added by hand to [...] now stays there" lacks the changelog's two conditions: the daemon does not run at the edit, and Owlery does not know the key's name. A running daemon writes the file from memory and removes the key. The wording that holds: "A key that the build does not know, added by hand while the daemon does not run to a repository, a group, a work item, an account or the top of one of the two files, now stays there." | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the work stays with the two files or narrows to `repositories.json` | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/questions.md` Q1 | the person |
| Whether the whole suite, the lint and the typecheck hold over the change | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/gaps.md` | the orchestrator, at the broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F -e 'usage limit value' -e '사용 한도 값' -- docs/architecture.md docs/architecture.ko.md agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write` | `frame/design.md:34`, `docs/architecture.ko.md:337` and lines of `trail/rounds/round-1.md` |
