# Review round 2: 1798314456-the-persons-git-configuration-is-met

```aicd
target: 3eff8e2f101cab90fbe9200cec7aa95ecdb61010, fixes 73f56709af8047683bd0747cbe1e2edf17b23e2d..3eff8e2f101cab90fbe9200cec7aa95ecdb61010
```

The range holds the fix pass `a27acb8af`, which changed the records alone, the commit that closed round 1, the merge of the base `17c705a81`, which brought #2147, and three commits the inspector asked for: `8af555546` and `0a3ed1ecd` on A1's case and `3eff8e2f1` on `phase-1.md`.

## Findings

### 1. A1's case says it holds every reader of a log or a show, and it calls all of them but `pushedWhile`

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/git-past-settings.test.ts:324`, `apps/desktop/test/git-past-settings.test.ts:246`
evidence: executed `python3 -B test_tmp_push.py` (`## Probes`); read `apps/desktop/src/daemon/renamed-branch.ts:188`, `apps/desktop/src/daemon/pull-request-find.ts:228`
```

Why it matters: A1 of `frame/design.md` promises any reading the daemon makes with `git log` or `git show`, held by a case that calls each such reader, and the case's title says it does. A run that noted each command the case has the daemon start was set beside each `"log"` and `"show"` in `apps/desktop/src/daemon`. One start was missing, the log of `renamed-branch.ts#pushedWhile`, by which a pull request is found under a branch's earlier name. With `--encoding=UTF-8` taken from that log alone the whole file still passes, and with the addition below it fails, since the daemon then finds no push. The code itself is right, since the log starts through `bounded-git.ts#start`. The addition below makes the title true, and `phase-1.md` states nothing it would change.

```ts
import { branchBecame, holds, namesBefore, pushedWhile } from "../src/daemon/renamed-branch";

// After `renamesHalf`:
/** Has the log of a remote's branch tell of a push of `at`, as git logs one, and gives the commit the daemon reads there. It leaves no such branch. The branch's name is outside ASCII, so git's log of it prints otherwise in another encoding. */
async function readsPush(repo: string, at: string): Promise<string | null> {
  const ref = "refs/remotes/origin/보낸-가지";
  git(repo, "update-ref", "--create-reflog", "-m", "update by push", ref, at);
  try {
    return await pushedWhile(repo, ref, { name: "보낸-가지", from: 0, until: Infinity });
  } finally {
    git(repo, "update-ref", "-d", ref);
  }
}

// In `readings`, after `renameBranch`:
    pushedWhile: () => readsPush(repo, head),

// In the case, after the assertion on `before.renameBranch`:
    expect(before.pushedWhile).toBe(w.head);
```

```aicd
verdict: fixed 105ab2737
answer: the addition of the record, taken as it stands: `readings` calls `pushedWhile` over the log of a remote's branch whose name is outside ASCII, so the title is true of each reader of a log or a show. The file passes with it, and round 2 saw it fail with `--encoding=UTF-8` taken from that log. Cases that drive another program: none in `apps/desktop/test/git-past-settings.test.ts`: git alone, each run to its end
location: `apps/desktop/test/git-past-settings.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `changelog.md:9` to `changelog.md:13` say what the tree does. A commit's move owes the round unless the commits since the last round are small (`apps/desktop/src/daemon/chain/step.ts:547`), and a merge's move owes it at any size. The new line 13 holds too: a probe of the check named the moved file at its new path as what lapses the inspection, for a commit and for a merge, with `--no-renames` and without it, so it lapsed before this work. `commit-reads.ts#movedSinceCleared` reads the same in the daemon.

```aicd
confirms: round-1#2
```
What holds: `frame/plan.md:55` and `frame/design.md:67` say what each of the two pull requests brings. The search of the finding, run again, prints those two sentences and the row that cut the work. The crafter was right to leave out round 1's sentence that phase 1 changes nothing for a person whose git signs commits, since phase 1 changes how such commits are read.

What matched: the four nits of round 1 are gone. *Scope* items 3 and 9, R1, R4 and `## Removes` name what the build did, and the row of 2026-12-28 holds no count.

What matched: the merge's resolution loses nothing of either side. `git show --remerge-diff 17c705a81` holds three files. `decision-carry-checkout.ts` takes the base's call of `record-in-checkout.ts#recordDiffers`, which asks what this branch's own lines there asked. That unit's `--no-renames` went, and the rule gives it back, since its `git` is `records-place.ts#git`, which starts through `bounded-git.ts#start`. `settle.ts` keeps both imports, and `settle.ts#git` still applies the rule. The diff of `docs` and `pr-check` against the base is the same patch before and after the merge.

What matched: each start of git that #2147 brought passes through the rule where its output is parsed. `record-in-checkout.ts` runs `ls-tree`, `cat-file`, `status`, `var`, `reset` and `add` through `records-place.ts#git`. `kept-row-act.ts` reads git through that module and `settle-removal.ts`, and `kept-row-draft.ts` and `kept-row-ends.ts` start none. The direct starts in `settle.ts` and `settle-removal.ts` run `cat-file`, and the change of `origin-repository.ts` is a sentence. No sentence of the frame or the changelog is false against the merged tree.

What matched: the tests protect the change, now run, but for the one reader of finding 1. Each break of the rule, of a start of git and of the check's command that `## Probes` lists at `17c705a81` turned a case red on an assertion that names the broken unit's effect. The three commits after it change no source.

What matched: the three readers A1's case gained each hold their log or show. A break of `roundStage`'s log, of `renameBranch`'s log and of `fileReadAt`'s show each turned the case red at that reader.

What matched: the claim that `renameBranch` without `--no-show-signature` is equivalent holds. `branch-rename.ts:173` asks whether one printed line equals git's line of the rename. Git prints the check on lines of its own before each entry, with a good signature and with no list of signers, and nothing for a branch with no log, so neither side of that line changes. `phase-1.md` says so, and its corrected line on `rev-list` holds: `submodule-look.ts#commitsHeld` is the reader that prints subjects.

Cases that drive another program: none in `apps/desktop/test/git-past-settings.test.ts`: git and functions of the daemon, each read after it returned. The lock file `renamesHalf` lays is written before the rename starts and taken away after it returned, and no other process waits on it

One subject: `apps/desktop/src/daemon/github.ts` holds the daemon's calls of `gh` and the git beside them, and the one line it gained is the import of the rule.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the head, labelled `unverified` in the closing memo | `agentory/threads/1798314456-the-persons-git-configuration-is-met/gaps.md` *Not verified* | the orchestrator, at the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/git-past-settings.test.ts`, unbroken, at `3eff8e2f1` | 5 passed |
| the same file, with `--no-show-signature` taken from the log of a merge's message, which `roundStage` quotes | 1 failed, A1's case: the prompt opens the message with the signature's check |
| the same file, with `--encoding=UTF-8` taken from the log `renameBranch` reads | 1 failed, A1's case |
| the same file, with `--no-show-signature` taken from the log `renameBranch` reads | 5 passed; equivalent, as `## Confirmations` says |
| the same file, with `--textconv` on the show of `fileReadAt` | 1 failed, A1's case, at `fileReadAt` |
| `git log --walk-reflogs --format=%gs` of a renamed branch over a commit an SSH key signed, `log.showSignature` on, with and without `--no-show-signature`, with a list of signers and with none, and of a branch with no log | the line of the rename stands whole in all four, the check on lines before it; nothing for the branch with no log |
| `python3 -B test_tmp_push.py`, which notes each command A1's case has the daemon start, takes `--encoding=UTF-8` from the log `pushedWhile` reads, and does so again with the case of finding 1 | every log and show of the daemon's source was started but `pushedWhile`'s; without the encoding the file as it stands passes, 5 of 5; with the case added it passes unbroken and fails under the break, at `pushedWhile` |
| `node scripts/test-in-electron.mjs test/git-past-settings.test.ts test/pr-check-moved-files.test.ts`, unbroken, at `17c705a81`, where the rows below ran too | 9 passed |
| the same command, with `--no-renames` out of `pr-check/lib/merge_resolution.py#COMMAND` | 1 failed: "owes the same round where a merge of the base moved it in its own commit" |
| the same command, with `git-past-settings.ts#pastSettings` giving nothing | 6 failed, in both files |
| the same command, with `--no-show-signature` out of the rule | 3 failed, the readers over signed commits among them |
| the same command, with a list told `--find-renames` | 4 failed, in both files |
| the same command, with `status` told nothing | 2 failed |
| the same command, with no `trailer.separators` given | 2 failed |
| the same command, with `settle.ts#git` past the rule | 1 failed: the readers under each setting |
| the same command, with `bounded-git.ts#start` past the rule | 3 failed, in both files |
| `python3 -B test_tmp_lapse.py`, which moves a source file into the records after an inspected commit, by a commit and by a merge's own commit, and asks `chain_check.py#moved_since` with and without `--no-renames` in the command | the inspection lapses in all four, at the file's new path |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/src/daemon/github.ts` alone, 897 lines, 896 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
