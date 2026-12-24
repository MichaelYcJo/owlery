# Phase 1: 1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second

## What this phase found

**Departures from the frame.**

- `apps/desktop/test/open-pull-request-view.test.ts` changes, a file of `test:app`, where the plan expected none to. It lists the calls of `gh` a press makes, and there is one more.
- `apps/desktop/src/shared/protocol-github.ts` changes in one comment, on what `PullRequest.pushed` holds, since a merge found before a create is one more way to the empty string. The path stands under `screenshots` of `Check inputs`, where the plan expected none, so `gaps.md` holds a row for that run.
- The sentence of `## Rule changes` on the merge commit reads "has no merge commit that the head holds", which also holds for a pull request GitHub names no merge commit of. The paragraph also names the branch the upstream named, in both editions. Judged against S6 and S7 of `frame/design.md`.

**A gap of the frame filled.** S5 lets the retry of a failed stage ask again, and S6 asks for the name the upstream gives. The push wrote the upstream over, so a stage that failed after its push left the retry without that name. Where the upstream names another branch than the one pushed to, `pull-request-send.ts#sendHead` now writes it only right before it creates or ties a pull request. The proofer reads this.

**Choices of the rows `left to the build`.**

- The sentences: "the branch's pull request #N merged, so Owlery opens no other"; "the branch's pull request #N merged and was not read, so Owlery opens no other: <why>"; "Owlery could not tell whether a pull request of the branch merged already, so it opens none: <why>".
- `sendHead` gives `beforeCreate` the head and the names, and `merged-meanwhile.ts` takes the start from the store. Git is asked with `rev-list --ignore-missing`, since it exits 128 on an id the clone has no object of.
- The stand-in for `gh` answers the list of merged pull requests by a kind of its own, `merged` in `GH_CALLS`.
- Further cases that count the calls: those of `chain-merged-meanwhile`, `chain-pull-request`, `chain-pull-request-fork`, `daemon-open-pull-request`, `daemon-stage-turn`, `open-pull-request-view`, `pull-request-send` and `daemon-role-sessions-stopped`. The comments changed beyond those the frame names stand in `daemon-pull-request.ts`, `daemon-open-pull-request.ts` and `protocol-github.ts`.

**The run on the real path.** A probe, run once and not committed, started a daemon on a temporary clone whose `origin` pushed to a bare local remote, with the machine's own `gh` behind a wrapper that let `pr list` and `pr view` through and refused every other call. It refused the `gh api` of the commit's status that follows a view too, and the merge was stored without that answer.

- On #1914's branch name, at a head that holds #1914's head commit, the stage stopped with "the branch's pull request #1914 merged, so Owlery opens no other", and the work item stored #1914 as merged with its merge commit.
- On #1813's branch name, at a head that holds #1818's head commit, the stage reached `gh pr create`, which the wrapper refused, and the work item stored nothing.

**Suites.** The files ran under `node scripts/test-in-electron.mjs` in `apps/desktop`, in groups of up to 15: 64 files that send a head, count the calls of `gh` or read the changed files, of the 423 `tests-reading.mjs` prints. At `b58542794` one case failed, of `pull-request-send.test.ts`, which took the body of the first create by its place among the calls. `68ea6619f` finds it by its call there and in `daemon-role-sessions-stopped.test.ts`, and each of the 64 files passed in its last run.

The three cases of S1 and S2 were seen red against the code before the change, by this command. They load no module the change adds: S1's two ran out their wait for the list, and S2's press opened a pull request. This run and each `agentic mutate` below were also given `--timeout 1500`, and the mutation runs an `--out` folder in scratch.

```
agentic red --from 3b664fcfd --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts -t \"\\(S[12]\\)\" </dev/null'" apps/desktop/src/daemon apps/desktop/src/shared/protocol-github.ts
agentic red: red (exit 1 with the paths as 3b664fcfd holds them, exit 0 at HEAD b58542794; 0 of 2 paths did not stand at 3b664fcfd, and 1 files of HEAD's were taken out; 74.3s): a file HEAD holds under the paths did not stand at 3b664fcfd, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The three marks are the first three mutants of this command, in the order fork, start and merge commit.

```
agentic mutate apps/desktop/src/daemon/merged-of-branch.ts \
 --replace 'listed.filter(({ fromFork }) => !fromFork)' 'listed.filter(() => true)' \
 --replace 'held.has(commit) && outsideStart.has(commit)' 'held.has(commit)' \
 --replace '(mergeCommit === null || !held.has(mergeCommit))' 'true' \
 --replace 'held.has(commit) && outsideStart.has(commit)' 'outsideStart.has(commit)' \
 --replace '"rev-list", "--ignore-missing",' '"rev-list",' \
 --replace '[...commits.map(oidOf), oidOf(headRefOid)]' 'commits.map(oidOf)' \
 --replace '/^[0-9a-f]{40,64}$/u.test(oid)' 'true' \
 --replace 'of ask.names)' 'of ask.names.slice(0, 1))' \
 --replace 'start === null ? here' 'start === null ? []' \
 --replace 'if (found !== null) return found;' '' \
 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/merged-of-branch.test.ts --bail 1 </dev/null'"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (50.2s)
```

The read and the store of the one found:

```
agentic mutate apps/desktop/src/daemon/merged-meanwhile.ts \
 --replace 'if (this.uses.isClosed()) throw new Error("the daemon closed");
    if (found === null) return;' 'if (found === null) return;' \
 --replace 'if (viewed.state !== "merged") throw new Error(`gh pr view gave it ${viewed.state}`);' '' \
 --replace 'item?.archivedAt !== null || current?.url !== began' 'item === undefined || current?.url !== began' \
 --replace 'current?.url !== began || ' '' \
 --replace 'began || current?.state === "merged") return' 'began) return' \
 --replace 'current?.url === url ? current.pushed : ""' '""' \
 --replace 'current?.url === url ? current.pushed : ""' 'viewed.head' \
 --replace 'if (held === undefined) throw new Error("the daemon no longer keeps the work item");' 'if (held === undefined) return;' \
 --replace 'start: baseCommit' 'start: null' \
 --replace 'names: sent.names' 'names: sent.names.slice(0, 1)' \
 --replace 'readAt: this.uses.now(), failure: null });
    this.uses.broadcastInbox();
  }
}' 'readAt: this.uses.now(), failure: null });
  }
}' \
 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts --bail 1 </dev/null'"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (801.6s)
```

The read of the stored pull request before the list:

```
agentic mutate apps/desktop/src/daemon/merged-meanwhile.ts --replace 'await this.storedUnmerged(workItemId);
    const held' 'const held' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-meanwhile.test.ts --bail 1 </dev/null'"
red: the cases failed against the mutation (exit 1) (109.9s)
```

The names the sending asks for, and the upstream it writes late:

```
agentic mutate apps/desktop/src/daemon/pull-request-send.ts \
 --replace 'renames ? [sentTo, upstream] : [sentTo]' '[sentTo]' \
 --replace 'if (renames) await pushCommit(cli, target.remote, head, sentTo);
  else await' 'await' \
 --replace 'if (renames) await writeUpstream(cli, target.remote, branch, sentTo);
    url' 'url' \
 --replace 'if (renames) await writeUpstream(cli, target.remote, branch, sentTo);
    if (body' 'if (body' \
 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail 1 </dev/null'"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (1363.0s)
```

The stage and the press that ask:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace '(sent) => this.mergedMeanwhile.beforeCreate(item.id, sent)' '() => Promise.resolve()' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts --bail 1 </dev/null'"
red: the cases failed against the mutation (exit 1) (94.4s)
agentic mutate apps/desktop/src/daemon/daemon-open-pull-request.ts --replace '(sent) => this.pullRequest.mergedMeanwhile.beforeCreate(item.id, sent)' '() => Promise.resolve()' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-merged-by-hand.test.ts --bail 1 </dev/null'"
red: the cases failed against the mutation (exit 1) (27.0s)
```
