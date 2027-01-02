# Review round 13: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 1dfdea203cce1b0b50f2134bbfe238a0e1859da3, fixes 6147354d9e8cfa84395e7819e69894eb554a9db0..1dfdea203cce1b0b50f2134bbfe238a0e1859da3
```

The round reads the words that round 12 asked for. Outside the rounds the range changes two items of the changelog and one sentence of a rule in each edition of `docs/architecture.md`, and no code. Nothing was run.

## Findings

None.

## Confirmations

```aicd
confirms: round-12#1
```
What holds: the four texts stand in their places, and each says what the code does. A session's whole `PATH` goes through `git-hooks.ts#pathAt` (`adapters/claude.ts:716`). The `git` and the `gh` of Owlery's are given the same mapped `PATH` by `gitStart` (`bounded-git.ts:133-134`, `github.ts:187`), so a program they start by name is found by it too.

What matched, the changelog's items read together. The item on a folder of `PATH` and the one on a pick "by a file of that branch" now name one exception between them, the `PATH` itself. "The next folder on your `PATH` counts" does not reach `claude`: a session takes the one file the login shell names, and the item on a `claude` in a worktree says what happens where the main checkout has none. The last item, on a folder that holds a link, leaves that folder out whole, and the new item does not say otherwise.

What matched, rules 174, 177 and 322 read together in both editions. 174 gives how a folder of `PATH` in a linked worktree is read, 322 gives a role that `PATH`, and 177 no longer says otherwise. Its sentence keeps the case that a version manager makes: a shim on that `PATH` starts in the worktree, so it takes the worktree's pick, in the sandbox. The two editions say the same.

Cases that drive another program: none, since the range changes no test file.

The range changes no file under `apps/desktop`, so the `One subject:` lines of rounds 10 and 12 stand.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at this tree is `unverified`, as `gaps.md` labels it | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| The screenshot run and the cases of `machine-dialog.test.ts` in the built app, as round 12 left them | `apps/desktop/test/screenshots-app.ts:489` | the orchestrator, by the screenshot run and the broad run |

## Probes

None.
