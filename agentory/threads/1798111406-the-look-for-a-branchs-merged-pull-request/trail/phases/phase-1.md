# Phase 1: 1798111406-the-look-for-a-branchs-merged-pull-request

## What this phase found

### What phase 2 reads

- H1 stands in two answers of `apps/desktop/src/daemon/pull-request-find.ts`: `pushedAs` gives today's names, and `BranchRefs.pruned` gives, by the local branch, the name of a pruned upstream. `branchRefs` fills it, so the look's own read of the refs holds it already. A branch in neither has no name to ask for. The map holds an entry only where the caller gave `branchRefs` the work item's directory, and `pushedAs` gives none of that name, so the open pull requests pass over it.
- H2 is `ownMerged` of `apps/desktop/src/daemon/merged-of-branch.ts`. Its last argument is the work item's directory from the repository's top for a pull request of a pruned upstream's name, and null for one of any other name. A look that finds one of each kind asks it once for each kind.
- `ownMerged` takes the base as GitHub names it, which `github.ts#pushTarget` gives. The sending passes the base that `gh pr create` opens against, which for the chain is the base the chain reads the branch against, and that can differ from the stored `baseBranch`. The look has the stored one alone.
- `ListedMerged` holds `base`, and `MERGED_FIELDS` asks for `baseRefName`. A list without the field does not read, so each stand-in's answer for a merged pull request gives it.
- `merged-meanwhile.ts#mergedSays` spells a merged pull request with the branch it merged into, for the sentences of this phase.
- The changelog fragment is phase 2's. What this phase changes for a person: Owlery opens the pull request into the work item's base although an earlier one of the branch merged into another branch; it opens no second one where the first merged under another name and that branch was deleted on GitHub and pruned from the clone; and a message that says a merged pull request keeps Owlery from opening another also names the branch it merged into.

### Choices the frame left to the build

- The sentences (S5) read "#7 merged into `main`, so Owlery opens no other". The base is left out where a store an earlier build wrote gives none. The sentence for a merged pull request that was found and then not read names the base too, since *Scope* item 6 asks it of each sentence that says a merged one keeps Owlery from opening another, and the list gives the base there.
- The record's mark is asked last, after the marks the list and one read of git's commits answer, with one `git ls-tree` for each commit of the pull request that the head holds and the start does not, from the newest until one holds the record. `git ls-tree` prints nothing for a file that does not stand and fails where git fails, so a failure throws as H2 states, where `git cat-file -e` gives both alike.
- Whether the clone holds a remote-tracking branch is read with `git show-ref`, and a read of it that fails reads as a branch that does not stand, as `branchRefs` reads a record it cannot read. The name is then asked for once too often, and the record's mark still decides.

### Comments rewritten beyond the lists of R2 and R3

The doc comments of `BranchRefs`, `branchRefs`, `MergedAsk`, `PushName`, `pushName`, `Sending` and `sendHead`, each for the pruned name or the base it now holds.

### Cases shown able to fail

The two cases of #1953 on a running daemon in `apps/desktop/test/chain-merged-by-hand.test.ts` were each seen red at the frame's commit, whose code is the base's: "opens the work item's pull request into its base where the person merged one of the branch's into another branch", and the row "was deleted on GitHub and pruned" of "finds the merged pull request of the branch the upstream names", whose first start opened a pull request there. `<root>` is the worktree.

```
agentic red --from 7f0fb679d --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts -t \"into another branch: the merged one\"'" apps/desktop/src/daemon/merged-of-branch.ts apps/desktop/src/daemon/merged-meanwhile.ts apps/desktop/src/daemon/pull-request-find.ts apps/desktop/src/daemon/push-name.ts apps/desktop/src/daemon/pull-request-send.ts
agentic red: red (exit 1 with the paths as 7f0fb679d holds them, exit 0 at HEAD 66e271a9f; 0 of 5 paths did not stand at 7f0fb679d, and 0 files of HEAD's were taken out; 43.2s)
```

```
agentic red --from 7f0fb679d --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts -t \"deleted on GitHub and pruned\"'" apps/desktop/src/daemon/merged-of-branch.ts apps/desktop/src/daemon/merged-meanwhile.ts apps/desktop/src/daemon/pull-request-find.ts apps/desktop/src/daemon/push-name.ts apps/desktop/src/daemon/pull-request-send.ts
agentic red: red (exit 1 with the paths as 7f0fb679d holds them, exit 0 at HEAD 66e271a9f; 0 of 5 paths did not stand at 7f0fb679d, and 0 files of HEAD's were taken out; 45.4s)
```

The mutation run of `merged-of-branch.ts#ownMerged`, `#mergedOfBranch` and `#listedMerged`, under `apps/desktop/test/merged-of-branch.test.ts`. The first two replacements take the base's mark and its null arm out, the third takes the record's mark out, which is S7's red, and the others break which commits it reads, from which folder, and the asking of the pruned name:

```
agentic mutate apps/desktop/src/daemon/merged-of-branch.ts --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/merged-of-branch.test.ts --bail 1'" --replace ' && (base === null || into === base));' ');' --replace '(base === null || into === base)' '(into === base)' --replace 'if (directory === null || (await recorded(worktree, past, directory))) return each;' 'return each;' --replace 'recorded(worktree, past, directory)' 'recorded(worktree, each.commits, directory)' --replace 'held.has(commit) && outsideStart.has(commit));' 'held.has(commit));' --replace '"--full-tree", ' '' --replace '...(ask.pruned === null ? [] : [ask.pruned])' '' --replace '])), ask, directory);' '])), ask, null);' --replace ' || typeof baseRefName !== "string"' ''
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (96.5s)
```

The mutation run of `pull-request-find.ts#branchRefs`, for the base, the branch that stands, the pruned name and the remote pushed to, under the cases of #1953 in `apps/desktop/test/pull-request-send-head.test.ts`:

```
agentic mutate apps/desktop/src/daemon/pull-request-find.ts --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail 1 -t \"#1953\"'" --replace 'isBase(remote, name, baseBranch) || ' '' --replace ' || !(await gitIn(folder, ["show-ref", "--verify", "--quiet", tracking])).failed)' ')' --replace 'if (!recorded) return { ...none, pruned: name };' 'if (!recorded) return none;' --replace '() => null)) !== remote) return none;' '() => null)) === "x") return none;'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (31.1s)
```

The mutation run of `pull-request-send.ts#sendHead`, for the upstream kept until the asking, and the pruned name and the base it hands on, under "asks before a create" in the same file:

```
agentic mutate apps/desktop/src/daemon/pull-request-send.ts --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail 1 -t \"#1953|asks before\"'" --replace ' || pruned !== null' '' --replace 'pruned, base: target.base }' 'pruned: null, base: target.base }' --replace 'base: target.base });\n    if' 'base: sending.baseBranch });\n    if'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (45.9s)
```

The mutation run of `push-name.ts#pushName`, for the name it tells:

```
agentic mutate apps/desktop/src/daemon/push-name.ts --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail 1 -t \"#1953\"'" --replace 'pruned = name === undefined || directory === null ? null : { name, directory };' 'pruned = null;'
red: the cases failed against the mutation (exit 1) (323.2s)
```

The mutation run of `merged-meanwhile.ts#beforeCreate`, `#storedUnmerged` and `#mergedSays`, for what is handed to the test and for the sentences:

```
agentic mutate apps/desktop/src/daemon/merged-meanwhile.ts --tests "sh -c 'cd <root>/apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts test/chain-merged-meanwhile.test.ts --bail 1 -t \"deleted on GitHub and pruned|into another branch|asks for no merged|stored as merged, with no call\"'" --replace 'pruned: sent.pruned,' 'pruned: null,' --replace 'base: sent.base }' 'base: null }' --replace 'base === undefined ? "" :' 'base === undefined ? " x" :' --replace ' into \`${base}\`' '' --replace 'pull request ${mergedSays(merged)}, so' 'pull request #${String(merged.number)} merged, so'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (268.1s)
```

### The run on the real path

The probe bundled `mergedOfBranch` and `branchRefs` of `66e271a9f` and ran them with the machine's own `gh`, which made `gh pr list` calls alone, in a clone of this repository whose one work branch, `work-under-another-name`, stands at the head of #1954 and starts from its merge base with `release/next`. The clone had fetched with `--prune`, GitHub holds #1954's branch no more, and the last three lines read the refs with that name configured as the branch's upstream.

```
node test_tmp_real.cjs <clone> gh
base release/next: 1954
base main: null
pruned upstream read: true | pushed as [] | pushed to work-under-another-name
own name alone: null
own name and the pruned one: 1954
the pruned one, for another work item's directory: null
```

### The narrow runs

`pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs` exit 0. The files that send a head, look for a pull request or count the calls of `gh` ran in one command, `node scripts/test-in-electron.mjs` with the files below, at `66e271a9f`. One case failed, in `test/chain-pull-request.test.ts`, which pins the fields of the list and which `23db69b4b` brings up to date. That file then ran whole at `23db69b4b` and passed. `test/late-reversal-carry.test.ts` belongs to `test:app`, which the launcher runs it under, and the cell's narrow runs name no such file.

- `test/archived-pull-request.test.ts`
- `test/chain-handover.test.ts`
- `test/chain-merged-by-hand.test.ts`
- `test/chain-merged-meanwhile.test.ts`
- `test/chain-pull-request-fork.test.ts`
- `test/chain-pull-request.test.ts`
- `test/chain-workflow.test.ts`
- `test/daemon-bring-up.test.ts`
- `test/daemon-carry.test.ts`
- `test/daemon-late-reversals.test.ts`
- `test/daemon-line-comments.test.ts`
- `test/daemon-merge-pass.test.ts`
- `test/daemon-merge-pull-request-pane.test.ts`
- `test/daemon-merge-pull-request.test.ts`
- `test/daemon-new-inspection.test.ts`
- `test/daemon-open-pull-request-pane.test.ts`
- `test/daemon-open-pull-request.test.ts`
- `test/daemon-prerequisites.test.ts`
- `test/daemon-pull-request-chain-run.test.ts`
- `test/daemon-pull-request-comments.test.ts`
- `test/daemon-pull-request-retry.test.ts`
- `test/daemon-pull-request.test.ts`
- `test/daemon-release-close.test.ts`
- `test/daemon-releases.test.ts`
- `test/daemon-role-sessions-stopped.test.ts`
- `test/daemon-shared-commit.test.ts`
- `test/daemon-shared-github.test.ts`
- `test/daemon-stage-turn.test.ts`
- `test/gh-stand-in.test.ts`
- `test/hand-push.test.ts`
- `test/late-reversal-carry.test.ts`
- `test/merged-of-branch.test.ts`
- `test/pr-check-body.test.ts`
- `test/pull-request-find.test.ts`
- `test/pull-request-send-head.test.ts`
- `test/pull-request-send.test.ts`
- `test/shot-links-stage.test.ts`
- `test/stand-in-answers.test.ts`
- `test/test-runner-merge.test.ts`
- `test/test-runner-press.test.ts`
- `test/watch-merge.test.ts`
- `test/documents-check.test.ts`
- `test/file-sizes.test.ts`
