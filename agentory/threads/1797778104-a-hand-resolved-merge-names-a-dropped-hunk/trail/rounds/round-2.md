# Review round 2: 1797778104-a-hand-resolved-merge-names-a-dropped-hunk

```aicd
target: 684730bb46801b50e4e42d406de6004a21809ef4, fixes ff25cc38a16ecea7c555494a0dd6828dc520908f..684730bb46801b50e4e42d406de6004a21809ef4
```

This round is a verifying round. It opened round 1's record first, then read issue #825, `routing.md` and the diff `ff25cc38a..684730bb4`, with the code that diff calls: `merge-resolution.ts#mergeResolution`, `merge-drops.ts#readPaths`, and the callers that `round-commits.ts#mergesAfter` and `commit-reads.ts` make of `mergeResolution`. It read the work item's records only after that. The range holds no merge commit. In this record, `<scratch>` stands for the round's scratch directory outside the repository.

The round carried these facts from round 1 and did not establish them again. The callers of `mergeDrops` are the chain command's `drops` and the round's stage in `build-stages.ts`. The seams of phases 2 and 3, with the breaks their phase records claim, are as round 1 read them. The three files `file-sizes-notice.mjs` names and the `paired` line of `case-candidates.mjs` are judged in round 1's record. Every verdict below is this round's own.

`origin/release/next` stands at `981dbb11e`, a commit the target does not hold. That is context for the orchestrator's next merge of the base and nothing this round reviews.

The fix makes `commitDrops` read the commit twice through `git show --remerge-diff`: once inside `mergeResolution`, to learn why a commit cannot be read, and once for its own listing with no rename paired. Each read makes git merge the two parents again. This costs time for each resolved merge each time a round's prompt is built, and it changes no result, so it is no finding. A later edit could read the parent count with `git rev-list --no-walk --parents` alone.

`apps/desktop/src/daemon/merge-resolution.ts#COMMAND` lists a moved file only at the path it went to. This work does not change that file. The probe of the second `## Probes` row showed that a resolution that moves a code file into a work item's directory is listed at the record path alone, so `round-commits.ts#owingRound` would read such a merge as one that changed the records alone. Round 1 kept that listing as it is for the order, the check and the round's diff. The defect is outside this work's diff and outside what issue #825 asks, and it is named under `## Not judged`.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/merge-drops.ts:220` lists the commit's paths with `--no-renames --ignore-submodules=none`, and `:248` lists the paths of a merge under way with the same two flags. A path the resolution moved a file away from is therefore read in both listings. The first probe of `## Probes` showed that `--no-renames` changes only the listing and not git's own merge again: a merge git made alone across a rename the merged side made listed no path, with the flag and without it, both under way and after the commit. A resolution that cut the merged side's inserted lines from the renamed file listed `b.txt` in both readings. The close replaced a mechanism, since the commit's paths no longer come from `mergeResolution`. Its `answer:` lists what the replaced listing handled, and this round read each item against a case. A merge git made alone is held by the case at `merge-drops.test.ts:182`. A path resolved by hand, one the resolution removed, one it added, and a binary path are held by the case at `:153`, whose commit read must equal its read under way. A submodule's pointer is held by the case at `:226`. A commit of one parent is held by the case at `:238`: without the guard at `:218`, `rev-parse <merge>^2` fails and gives git's words instead of `parentCountSays(1)`. A failure of the new listing is held by the entry at `:302`. The `answer:` reports no surviving mutant, and the finding holds no `recurs:` line. The new case at `:209` holds the finding's fact. Round 1's case could not fail, and this case can, because it moves a file the merged side added, whole. Git pairs that rename at 100% similarity. Without `--no-renames`, both listings give only `moved added.txt`, and the runs lose `added.txt` 1 to 2. That is the defect round 1 probed, by the same cause, and the guard the finding names is the only thing that makes the case pass. The `seen red` claim (`agentic red`, failing at `:216`) and the mutants that took the flag off each listing (red at `:216` and `:223`) agree with that reading, and they were read as claims. Read.

```aicd
confirms: round-1#2
```
What holds: `docs/aicd.md:150` opens with **A pane's session that resolved a merge names, before its commit, ...** and says that a role session of the daemon's chain and a person in a terminal run no `drops` and get the dropped runs in the next round's prompt. `docs/aicd.ko.md:150` says the same. The two `to`s at `frame/design.md:98` and `:103` are the two paragraphs byte for byte: a comparison of each document's line with its `to` exited equal. The correction row at the foot of `frame/plan.md` *Judgments of the run* opens with the correction row's words and names both `to`s. Executed.

```aicd
confirms: round-1#3
```
What holds: the head comment of `apps/desktop/src/daemon/chain-command.ts:25-30` says that `drops` reads a worktree in which a merge is under way, which `chain-command-here.ts#here` refuses, and it no longer calls `drops` the one subcommand that runs then. `here` stands at `chain-command-here.ts:142`, and the head of that file still lists the five subcommands that skip it. Read.

What matched: Whether the fix diff still does what issue #825 asks. Yes. Before the commit, `drops` reads the paths of a merge under way with no rename paired. After the commit, the round's prompt reads the same paths through `commitDrops`. A merge git made alone across a rename still lists no path (the first probe of `## Probes`). Executed.

What matched: Whether what worked before still works. Yes. The commit's listing still refuses what `mergeResolution` refused, with the same reason (`merge-drops.ts:217-218`). The listing now adds only the path a moved file left. Where neither side held that path, it is named as not read, which `docs/aicd.md:150` already covers with "a path of the resolution that neither the shared commit nor the merged commit holds". Read.

What matched: Whether the tests protect the fix at the seams it touches. Yes. The fix diff touches one seam, the call from `commitDrops` into `merge-resolution.ts#mergeResolution`. Two breaks of it are held by the fix pass's mutants, which were read as claims: reading `resolution.paths` in place of the listing (red at `:223`), and removing the listing's refusal (red at `:308`). A third break, dropping the guard on `resolution.why`, is held by the case at `:238`, as the first confirmation reads it. The fix moves no other call. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` print at the target exactly the lines round 1 judged at `ff25cc38a`: the same three files, with the same line counts, and the same `paired` line. No line is new for this round to judge. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the app's typecheck and the documents' check over the target, which the memo's row hands to the broad run and labels `unverified`, with the fix pass's paths beyond `merge-drops.test.ts` among them | `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/gaps.md` *Not verified* | the orchestrator, by its broad run `node scripts/gate.mjs` |
| The eight built-app files that phase 2's `test:app` run skipped whole, which round 1 left open; the fix diff does not change what they read | `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/gaps.md` *Not verified* | the orchestrator |
| Whether to file an issue: the listing of a merge's resolution pairs renames, so a resolution that moves a file from outside a work item's directory into it lists only the path inside. `owingRound` then reads that merge as one that owes no verifying round. The code stands outside this work's diff and outside issue #825, and the pull request check reads the same command | `apps/desktop/src/daemon/merge-resolution.ts:29`, `apps/desktop/src/daemon/round-commits.ts` *owingRound*, `docs/aicd.md:147` | the orchestrator, as `CLAUDE.md` *Framing and research* has a defect outside the issue filed |

## Probes

| Command | Result |
|---|---|
| `sh <scratch>/test_tmp_825_round2.sh`, once, under `GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1`, with git 2.54.0. In a repository under `<scratch>`, the merged side renamed `a.txt` to `b.txt` and appended two lines, and the branch edited `a.txt`. It listed `git diff --cached --name-only --no-relative <tree of git merge-tree --write-tree HEAD main>` with and without `--no-renames`, and, after the commit, `git show --remerge-diff --ignore-submodules=none --format= --name-only HEAD` with and without `--no-renames`. It then cut the appended lines from `b.txt` in the resolution and listed both again with `--no-renames` | With the merge git made alone, all four listings printed nothing. With the cut lines, both listings printed `b.txt`. `--no-renames` changes the listing and not git's own merge again (confirmation of round-1#1). |
| `sh <scratch>/test_tmp_825_round2_into_records.sh`, once, under the same environment. A merge git made alone was left uncommitted, `git mv code.txt agentory/threads/item/code.txt` ran, and the merge was committed; then `git show --remerge-diff --ignore-submodules=none --format= --name-only HEAD` ran with and without `--no-renames` | Without the flag the listing printed `agentory/threads/item/code.txt` alone. With it, the listing printed that path and `code.txt` (the third row of `## Not judged`). |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at the repository's top | Named `daemon-chain-run.ts` (931, from 930), `chain-command-stages.test.ts` (976, from 962) and `role-bundle-texts.test.ts` (833, from 823), as at round 1's target |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at the repository's top | One `paired` line, `chain-command-stages.test.ts:231` with `chain-start.test.ts:290`, as at round 1's target |
