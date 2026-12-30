# Review round 3: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 34553159a, fixes 1bec4edbb..34553159a
```

A verifying round over texts alone: the range changes no code and no test. `<scratch>` in this record is the round's scratch directory, and `<clone>` is a clone of `1bec4edbb`, whose code is the target's.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `docs/architecture.md:159` and `:165`, their Korean twins, `changelog.md:18` and `gaps.md:27` name the same five kinds of program: the ones that sign, change a file, merge, watch the files and reach a remote. Round 2's search prints `core.fsmonitor` in both editions of line 165. The two editions say one thing in lines 159, 165 and 467. "Can do so before any round reads it" is the right claim, since the push of a pull request's branch comes after the rounds, and a push by hand can come before them. "At a push" holds for the kind the fix added: `github.ts#pushCommit`, `#pushBranch` and `#remoteBranchHead` each ran a rewritten `core.sshCommand` and a rewritten `credential.helper` in a linked worktree, and the fetch of the base runs in the main checkout, `worktree-bases.ts#askRemote`. Line 467 speaks of a commit alone, so it names the watching program and not the one that reaches a remote.

```aicd
confirms: round-2#2
```
What holds: `frame/plan.md:77` names the six settings known, has the framer list every such setting that Owlery's git in a worktree reads, and gives for each the run that showed it. *Scope* of `frame/design.md` agrees with it: it counts four kinds of program, gives a program of git's configuration as the fourth, says that `frame/grounding.md` shows the first three, and sends the fourth to the phase of that row.

Cases that drive another program: `none`

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the type check and the documents' check at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node --experimental-transform-types --import <scratch>/reg.mjs test_tmp_remote.mjs` in `<clone>/apps/desktop`: a linked worktree whose configuration names tracked scripts as `core.sshCommand` and `credential.helper`, each rewritten in the worktree, with an ssh remote that does not resolve and a local HTTP remote that asks for a login | `pushCommit`, `pushBranch` and `remoteBranchHead` each ran the rewritten ssh command at the first remote and the rewritten credential helper at the second |
