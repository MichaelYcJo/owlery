# Review round 9: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 24fda6ee99dd2ea7b274d111cbaaa84928338e34, fixes ad19028d3af3a56f3cd5c84bcdfa99cc8cd30317..24fda6ee99dd2ea7b274d111cbaaa84928338e34
```

Both closes of round 8 hold, and the fixes brought no new defect. The round leaves nothing open.

## Findings

None.

## Confirmations

```aicd
confirms: round-8#1
```
What holds: `docs/architecture.md:162` and its Korean twin say that the daemon's git runs the repository's hooks in a worktree only at three acts of the person's and at the making of a worktree. Each `hooks: "kept"` under `apps/desktop/src/daemon` was read against it: the person's commit, save and push and the making of a worktree start one in a worktree, and Owlery's push starts elsewhere. Line 168 says the same, so the crafter's departure from the record's text is right, and the record's text would have been wrong there. No sentence of `docs` gives the push a review's word any more but "whatever a review read", which states the rule.

```aicd
confirms: round-8#2
```
What holds: `withHooks` reads git's configuration by `apartFrom` as its first step, at `pull-request-push.ts:90`, from the environment of the work item's own `gh` and not from the place's. `place.cli` is used by the two asks alone, at `pull-request-send.ts:202` and `:349`. So the order is the place, the configuration, the ask, the look at the branch, the configuration again, the hooks folder, the look before the write, and git. Nothing between the second read and git waits on the remote. Round 8's case is red with the read taken out, for the head and for marks.

What matched, each changed sentence against each path:

- "Owlery reads git's configuration right before each of the two", in both editions: it holds for the head and for marks. Where the remote has the head already, there is no second git and no second read.
- The refusal of the head's push ends in ", and then have Owlery go on", and the one of a person's marks without it. `unsent-marks.ts#sendFailedSays` goes on there with "Owlery tries again by itself", or after a second failure with what the person does and that Owlery goes on trying, so both are true.
- The changelog's "Owlery goes on by itself" for marked steps and decisions: `pull-request-follow.ts#send` tries again after its rest, and has nothing to send once the person pushed.
- The reason where git cannot name its hooks folder stands on one line.
- `gaps.md` and the changelog on a worktree's own settings: a remote that the worktree alone knows was not found from the main checkout, in git's words. A push address by `includeIf "gitdir:"` held in the worktree alone, as round 8 saw of `config.worktree` and `onbranch:`.
- Round 8's two nits stand as it gave them.

What matched, does a test protect it: each change was taken out alone, and the cases that hold it failed, as *Probes* shows. The break that survived in round 8, `beforePush` taken from around `withHooks`, fails three cases now.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the four lines of round 8 and none of a case these fixes add. Each stands for the reason given there.

Cases that drive another program: none in `apps/desktop/test/pull-request-push.test.ts`, whose added cases await the sending; the stand-in writes the settings file before the ask it serves ends, so the next read of the configuration comes after it.

`node scripts/file-sizes-notice.mjs --grew ad19028d3` names no file.

## Nits

| What differs | Location |
|---|---|
| S10 has S8 hold for a person's marks, and S8's way on ends "and has Owlery go on". A refusal of marks leaves that out, since the watch goes on by itself. For S10's "Then S7 to S9 hold": "Then S7 to S9 hold, and the reason of S8 leaves out that the person has Owlery go on, since it does so by itself" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md:61` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this tree are `unverified`, as `gaps.md` labels them | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| Whether a repository may lose its push hook's check of the branch's files at Owlery's push. The build stands on the row's default, and the row is open | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/questions.md` Q2 | a person |

## Probes

Each of the first five ran `node scripts/test-in-electron.mjs test/pull-request-push.test.ts` in `<clone>/apps/desktop`, a clone at the target, with one change taken out.

| Command | Result |
|---|---|
| `withHooks` given the environment of the ask, `place.cli.env`, in place of its own read | 2 failed, 28 passed: "gives its first setting while the remote is asked", for the head and for marks |
| `trimEnd()` taken out of `beforePush` | 1 failed, 29 passed: "gives git's words on one line" |
| `beforePush` taken from around `withHooks` | 3 failed, 27 passed: the three cases above |
| The ending of the head's refusal taken out of `sendHead` | 1 failed, 29 passed: "opens no pull request where the hook refuses" |
| The same ending given to `sendMarks` | 1 failed, 29 passed: "names the person's push alone as the way on" |
| `git ls-remote` of a remote that stands in a worktree's `config.worktree` alone, in a scratch repository | from the main checkout: "does not appear to be a git repository", exit 128; from the worktree: exit 0 |
| `git remote get-url --push origin` there, with a push address by `includeIf "gitdir:"` for the worktree's git directory | from the main checkout the remote's own address, from the worktree the included one |
