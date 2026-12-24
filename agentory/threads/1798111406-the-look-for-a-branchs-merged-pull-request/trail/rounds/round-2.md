# Review round 2: 1798111406-the-look-for-a-branchs-merged-pull-request

```aicd
target: 97a4a42e2, fixes e5069d150..97a4a42e2
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: where the clone holds the local branch no more, `apps/desktop/src/daemon/merged-of-branch.ts:224` takes the head from the remote-tracking branch of its name, and line 229 then counts a pull request only by the work item's `routing.md`. The daemon's case that removes the folder and deletes the local branch, the history round 1 probed, now starts the waiting build. Another person's branch of the name, a pruned one, an unknown directory and remotes that tell none to push to each store nothing, each held by a case. The fix replaces no mechanism and is of no race. The one mutant its `answer:` names as survived is red since `6660819b1`, by that record's word and the case's remote named `theirs`.

What holds of the remote: taking it from `github.ts#pushTarget` is right, and narrower than round 1's text on purpose. It is the remote Owlery itself pushes the work to and the one the base's name is read from, so a branch tracked on another remote alone, such as a person's fork, is no ground to end the work by. Such a work item stays as it was before the change, and nothing false is stored.

What holds of the documents: line 502 of `docs/architecture.md` and of `docs/architecture.ko.md` say the same: which branch gives the head, that the `routing.md` mark then decides and why, and that nothing is found with no such remote-tracking branch or no known directory. "On the remote the daemon pushes to" covers the branch tracked on another remote alone. Line 592 sends the reader there with "as it does for a work item that is not archived", so it promises no more than the code does.

What matched: whether what worked before still works. A local branch that stands is read as before, with no record asked of its own name, and the base falls back to the stored name where no remote can be told, as before.

What matched: whether the tests protect the change. The round broke the choice of the record's mark both ways, the guard on an unknown directory and the directory the look hands over, and each break failed a case.

What matched: the base's newer commits `633a2eb4f` and `82dc3c8a2` merge into the target with no conflict (`git merge-tree --write-tree`). Of the files under `apps/desktop` this work changes, they change `apps/desktop/src/daemon/daemon-pull-request.ts` alone, in one comment line this work does not touch, so the file's count of lines stays. They are not merged into the branch, so this round reviewed no merge.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named `apps/desktop/src/daemon/daemon-pull-request.ts` alone, which the fix does not change and round 1 judged.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the merged tree | `agentory/threads/1798111406-the-look-for-a-branchs-merged-pull-request/gaps.md` | the broad run |
| The merge of the base into the branch, with the work of #1941 once it stands there | the release branch | the orchestrator, at the merge |

## Probes

`<scratch>` is the round's scratch directory, and each command ran in `apps/desktop` of a clone there at the target, `<clone>` being that folder.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t "round 1 finding 1"`, which holds the history of round 1's probe | exit 0: the build starts |
| `agentic mutate src/daemon/merged-of-branch.ts --timeout 1800 --out <scratch>/m1 --tests "sh -c 'cd <clone> && node scripts/test-in-electron.mjs test/merged-of-branch.test.ts --bail 1 -t \"round 1 finding 1\"'"`, replacing `local === null ? records : directory` with `directory` and with `records`, and `remote === null \|\| records === null ?` with `remote === null ?` | 3 mutants, 3 red |
| `agentic mutate src/daemon/pull-request-find.ts --timeout 1800 --out <scratch>/m2 --tests "sh -c 'cd <clone> && node scripts/test-in-electron.mjs test/pull-request-find.test.ts test/daemon-prerequisites.test.ts --bail 1 -t \"#1943\"'"`, replacing `made: createdAt, baseBranch, directory }` with `made: createdAt, baseBranch, directory: null }` | red: "gives what tells a branch's own merged work the commit the work item starts from, when it was made, its base and the directory of its records" |
