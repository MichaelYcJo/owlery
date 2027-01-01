# Review round 19: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 5be04075a44889eebd38cfb5d8274a2d6608c956, fixes b87bba9e0..5be04075a44889eebd38cfb5d8274a2d6608c956
```

The round reads the merge 5be04075a alone, which takes the drawing of a work item's path in a pull request's body into this branch. Git merged every file by itself but the two editions of `docs/architecture.md`, where one line each was resolved by hand.

## Findings

None.

## Confirmations

What matched: the hand-made resolution. In each edition, the words the merge changed against this branch are the words the base changed since 410bfa073, and the words it changed against the base are the words this branch changed since then, compared word for word over the whole file. So nothing of either side is lost and nothing is added. The sentence on `body` (`docs/architecture.md:552`, `docs/architecture.ko.md:552`) names the same four sections in both languages, with the screenshots' links only where the work item committed screenshots, and the sentence on what `body` refuses and prints follows it in both.

What matched: `apps/desktop/src/daemon/chain-command-stages.ts:878`, `body`, does both, in this order. `atRoute` has a change that waits committed. Then the head is read, a step other than `cleared` is refused, and the sections and the path's section below them are composed at that head (`:900`). Before it prints the file's path it looks once more for a change, and reads its step again where one came. A change committed in the call itself moves the head past the inspection, so that call writes no body. The `body` after the next inspection draws the path at the head that holds the change.

What matched: the rule on the path in a body (`docs/architecture.md:477`) with phase 3. It says that a body is written for a commit whose inspection cleared, and `body` in a pane now refuses any other.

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
| `git show --remerge-diff 5be04075a` | two files, one conflict each, at the paragraph on a pane's session and the chain command |
| `git diff --word-diff=porcelain -U0` of each edition, from 410bfa073 to each parent and from each parent to the merge, compared with `cmp` | each pair is the same, in both editions |
| `node scripts/test-in-electron.mjs` over `test/chain-command-route.test.ts`, `test/chain-command-stages.test.ts`, `test/chain-command-workflows.test.ts`, `test/chain-command.test.ts` and the probe `test/test_tmp_r19.test.ts`, in the clone | exit 0, 81 cases passed in 62 s |
| the probe in that run: a cleared branch, a change to "Stop at the branch" that waits, `body`, the inspection it owes, `body` again | the first `body` had the change committed, was refused with the inspection owed and wrote no file. The second wrote the body, its path's section last and the same as `pathSectionAt` gives at the new head, with both inspections drawn, and said to open no pull request |
