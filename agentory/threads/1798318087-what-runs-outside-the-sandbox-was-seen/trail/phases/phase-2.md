# Phase 2: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**What F5 of `frame/grounding.md` says of the two files holds on the tree the build started from**, commit `3a492edba`. `apps/desktop/src/daemon/planted-gitlinks-kept.ts` stands as at the frame's commit. `apps/desktop/src/daemon/daemon-chain-start.ts` changed since, and still asks `whyStartStops` before it asks whether the chain can start.

**One statement of the frame does not hold, there or at the frame's own commit: the Given of S12, a merge that the start of a person's Continue takes back first.** A start takes a merge back only with `takesBack`, which the start after a rest and the start of a chain the daemon's end cut give, and neither is a person's word. A person's Continue leaves such a merge and is refused over it, with the sentence that says how to finish it or take it back. So no git of a person's start asks `whyNoGit`, and nothing was built that would let one pass it. The case for S12 holds the half that can happen: the pass on a merge planted a repository and the merge stands under way, the person continues, the start is refused, and the merge, the stop and the record stand. Judged against `frame/design.md` S12.

**Gaps of the frame filled.** Each is for the framer and the round to read.

- S10 and S11 name a start that is refused and one that goes through. A third stands between them: a "Continue chain" on a work item that its request alone holds is answered as taken, and the chain rests until the hold ends. Owlery then starts it by itself, and no start of its own passes the stop on a planted repository. With the record kept over that rest, the chain would stop a second time with a sentence the person had answered. So the record goes at that rest too (`daemon-chain-start.ts#ChainStartSubject.startInspection`). The `chosen` row of `frame/plan.md` *Alternatives considered* reads "where the chain is stored as running", which this widens. Its ground holds for the rest as well: the stop no longer stands, and no stage writes until the chain runs.
- S10 holds the commit in the window as every other git, so a person whose Continue is refused over an uncommitted change was sent from one refusal to the other: the start asked for a commit, and the commit asked for the chain to continue. The sentence of a held git (`planted-gitlinks.ts#noGitSays`) now says to commit such a change in a terminal once the stop is read. Judged against `CLAUDE.md` *Framing and research*, the rule on a flow a person uses.

**What decides what, for a person's Continue.** The offer is read from the lists at the press's turn. The start reads the stop kept with the record in memory (`whyStartStops`), then the worktree (`whyNoChain`), in one turn of the worktree that no act of the person's takes meanwhile. The record is let go in the same step of the daemon's thread as the write of the running chain, so no git starts between the two. A daemon that ends between the two writes leaves the record, and the next one's start of the chain names the repository again.

**The account of the search.** The facts are R4 of `frame/design.md`, which the first command prints, and the sentence of `noGitSays`.

```
git grep -n -E "whyStartStops|starts by a person's word alone" -- 'docs/*.md' apps/desktop/src
git grep -n -E "person continu|by continuing|continued the chain|until the person starts" -- docs apps/desktop CLAUDE.md
git grep -n -E "inner-repositories|dropsStood|repositories inside (a|the) worktree" -- docs apps/desktop scripts
git grep -n -i "planted" -- docs apps/desktop/src
git grep -n -E "and continue the chain|Owlery ran no git" -- docs apps/desktop
```

- `apps/desktop/src/daemon/stage-commit.ts`, "so the commit waits until the person starts the chain again": it speaks of the commit, which the next start that goes through makes.
- `apps/desktop/test/chain-planted-gitlinks.test.ts` and `apps/desktop/test/chain-role-signing.test.ts`, the titles with "once the person continued": each case's Continue goes through.
- `docs/architecture.md`, *Agent adapters*, "or keeps either by continuing the chain": it stands with the sentence after it, which says what a refused continue leaves. The Korean edition reads the same.

**Seen red and broken.** The first block is the `seen red` of S10, S11 and S12 and of the sentence of `noGitSays`, run in `apps/desktop` at `f04bb5601`. It names as failed the case of S10 and S11 in `chain-planted-gitlinks.test.ts`, that of S12 in `daemon-merge-pass-left.test.ts`, the one of the record in `planted-gitlinks.test.ts` "outlives the daemon", and `cut-stage-files.test.ts` "writes nothing and commits nothing while a repository a stage planted stands in the worktree".

```
agentic red --from HEAD~1 --timeout 0 --tests 'node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts test/chain-planted-gitlinks.test.ts test/daemon-merge-pass-left.test.ts test/cut-stage-files.test.ts -t "#314|#470"' src/daemon/planted-gitlinks-kept.ts src/daemon/daemon-chain-start.ts src/daemon/planted-gitlinks.ts
agentic red: red (exit 1 with the paths as 3a492edba holds them, exit 0 at HEAD f04bb5601; 0 of 3 paths did not stand at 3a492edba, and 0 files of HEAD's were taken out; 735.5s)
```

The last breaks the clause of the sentence alone, which the exact text in `cut-stage-files.test.ts` holds. In the second block each `\n` stands for a line break. The second breaks the two places that let go of the record, the rest on the request's hold first and the running chain second, and the third the one line of `whyStartStops` that tells a person's start from another, both ways. The case of the rest is `chain-planted-gitlinks.test.ts` "goes on by itself after a person's press", which passes on the code before the change, where the word let go of the record at once.

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 0 --tests 'node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts test/chain-planted-gitlinks.test.ts test/daemon-merge-pass-left.test.ts test/cut-stage-files.test.ts -t "#314|#470" --bail 1' --out <scratch>/mut-start --replace '        dropsStood(this.options.runDir, workItemId);\n      }' '      }' --replace '      dropsStood(this.options.runDir, workItemId);\n      this.chains.set(' '      this.chains.set('
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (335.0s)
```

```
agentic mutate src/daemon/planted-gitlinks-kept.ts --timeout 0 --tests 'node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts test/chain-planted-gitlinks.test.ts test/daemon-merge-pass-left.test.ts test/cut-stage-files.test.ts -t "#314|#470" --bail 1' --out <scratch>/mut-kept --replace 'return byPerson ? null : kept.stopped;' 'return null;' --replace 'return byPerson ? null : kept.stopped;' 'return kept.stopped;'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (69.5s)
```

```
agentic mutate src/daemon/planted-gitlinks.ts --timeout 0 --tests 'node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts test/chain-planted-gitlinks.test.ts test/daemon-merge-pass-left.test.ts test/cut-stage-files.test.ts -t "#314|#470" --bail 1' --out <scratch>/mut-says --replace ' commit in a terminal any change that keeps the chain from starting,' ''
red: the cases failed against the mutation (exit 1) (598.0s)
```

**The set the phase ran**, under `node scripts/test-in-electron.mjs` in `apps/desktop`, which is the plan row's command given files: each file the phase changed, each file `git grep -l` finds for the changed modules, the start of the chain, `startInspection` and the helper that plants a repository, the files of what those acts stand on, and the cases that read the citations and the sizes. By their names without `.test.ts`: `planted-gitlinks`, `cut-stage-files`, `chain-planted-gitlinks`, `daemon-merge-pass-left`, `chain-gate-failures`, `chain-handover`, `chain-no-request`, `chain-role-signing`, `chain-start-beside`, `chain-start-stopped`, `changes-named`, `cut-files-merge`, `daemon-creation-issues`, `daemon-issue-done`, `daemon-loose-records`, `daemon-new-inspection-pane`, `daemon-new-inspection`, `daemon-open-pull-request`, `daemon-pane-agents`, `daemon-request-without-folder`, `daemon-wait-stop`, `daemon-wait-word`, `role-signing`, `submodule-look`, `view-questions`, `daemon-merge-pass`, `chain-build-cut`, `chain-stage-cut`, `hand-commit`, `hand-push`, `citations`, `file-sizes`, `chain-start-refusal`, `request-hold`, `git-hooks`. Then `pnpm run test:app`, since the daemon is built into the app, and `node scripts/documents-check.mjs`. The other files that `apps/desktop/scripts/tests-reading.mjs` lists for the changed paths are the broad gate's.

Cases that drive another program:

- `apps/desktop/test/chain-planted-gitlinks.test.ts` "keeps the stop, the record and each git's wait where": the read of the record and the write of `new.txt` stand on the end of the chain, shown reached by `ended` at 166; the reads after the press on the daemon's answer, shown reached by `asked` at 169, 173, 174 and 175 and `changed` at 172; the removal of `new.txt` on the last of those answers; the reads after the start on the lists with the chain running, shown reached by `startChain` at 179; the last read on the end of the chain, shown reached by `ended` at 180
- `apps/desktop/test/chain-planted-gitlinks.test.ts` "goes on by itself after a person's press that rested": the removal of the repository stands on the end of the chain, shown reached by `ended` at 194; the write of the second work item's request on its creation, shown reached by `message` at 198; the read of the record on the chain at rest on the request, shown reached by `asked` at 200 and `until` at 201; the last read on a stage of the run after the hold and on the end of that run, shown reached by `until` at 205 and `ended` at 206
- `apps/desktop/test/daemon-merge-pass-left.test.ts` "leaves the merge, and the record of a repository the": the reads after the pass stand on the chain's stop, shown reached by `chain` at 127; the reads after the refused start and the abort on the daemon's answer, shown reached by `startChain` at 129; the read of the record on the lists with the chain running, shown reached by `startChain` at 133
- none in `apps/desktop/test/planted-gitlinks.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`: units of the daemon called in the case's own process, on real git
