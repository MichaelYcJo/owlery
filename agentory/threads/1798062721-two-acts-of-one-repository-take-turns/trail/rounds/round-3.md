# Review round 3: 1798062721-two-acts-of-one-repository-take-turns

```aicd
target: 495a16717, fixes 3aca73457..495a16717
```

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: both editions now except the start that brings a branch up to its base and give it its base's turn. `ChainStartSubject.startBringUp` is the one caller of `beginChain` outside a step of the queue (`daemon-chain-start.ts:482`), and it runs in the read's turn of the base (`daemon-pull-request.ts:722`). The builder made one sentence of the two the record gave. It says the same: "that one" can only be the start the sentence excepts, and the Korean sentence names each start with what it holds. The comment of the press says that it asks for none of the three turns, which its calls bear out.

```aicd
confirms: round-2#2
```
What holds: each rewritten sentence, read against the uses of the close's signal.

- **The sentence left out of the comment of `close`.** The builder is right to leave it out. `github.ts#writeUpstream` runs its read of the config with `ended`, for the press and for the Changes tab's push, so round 2's sentence that such a read takes no signal was false. "The git that writes" states the limit, and the comment at `daemon.ts:433` says that the close waits for a press's end whatever it runs.
- **`daemon-parts.ts:163` with no list.** The comment names the acts of the Changes tab and saves, which are what `HandGitSubject` takes, and leaves nothing out.
- **The rest.** `daemon.ts:359`, `daemon.ts:427` and `daemon-word.ts:33` claim no more than the signal reaches: `commitRunner` for the index, the commit and the save, and the push, its upstream and its calls of `gh`. `daemon.ts:168` says that an act begins once those before it have ended, as `WordSubject.inWorktree` queues it. The rule on the close in both editions sets the acts the close waits for apart from what it ends at once.

What matched: the range changes no code. Each changed line under `apps/desktop/src` is a comment, and no test changed, so it touches no seam and owes no break.

What matched: each `from` of `## Rule changes` stands in the base's document and each `to` in the target's, read by a script over the fourteen items.

One subject: `apps/desktop/src/daemon/github.ts` holds the daemon's push with the person's git and its calls of `gh` for one pull request, and the range did not touch it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0.

## Nits

| What differs | Location |
|---|---|
| P5 says the press reads "its worktree" by the git that takes no signal. It reads the branch's head in the repository's folder too (`daemon-open-pull-request.ts`, `branchHead(repository.folder, branch)`), also with no signal. The wording that holds: "waits for the git by which the press reads the repository and its worktree, which takes no signal". | `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:39` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the typecheck and the repository-wide checks at the target | `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | one line, `apps/desktop/src/daemon/github.ts`, 887 lines and 870 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| a script that compares each `from` and `to` of `## Rule changes` with the document at the base and at the target | all fourteen items hold |
| `git diff -U0 3aca73457..HEAD -- apps/desktop/src`, its changed lines less those that are comments | no line left |
