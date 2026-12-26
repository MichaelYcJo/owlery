# Phase 1: 1798182931-a-person-starts-work-that-waits

## What this phase found

**The frame was held against the merged base before the build.** The commit "docs: hold the frame against the merged base (#1248)" folds it: the scene now holds 28 work items and the work makes 29, "Continue chain" is the way on of a stopped chain, and *Overlap with the release* names #2031 and #2017. The row of 2026-12-26 in `frame/plan.md` *Judgments of the run* says so.

**Gaps of the frame this phase filled.** The frame's S5 and H3, in `frame/design.md`, are what each was judged against, and the round reads each.

- A word that names an issue the block holds and the chain no longer waits for, as one that merged since the person read the list, is refused: "the build does not wait for #9". Without that, `routing.md` would say the build started without work it holds. A chain with no list, as one an earlier build of the daemon stored, is read by its block alone (`apps/desktop/src/daemon/wait-word.ts#wordWritten`).
- A file edited while git answered is refused as one that holds a change no commit holds, since `git status` was read before the edit.
- `routing.md` whose text above the new line opens a comment that never closes cannot take the line, since a renderer would hide it (`apps/desktop/src/daemon/routing-declaration.ts#withWordInView`).
- Two words sent together take the worktree's turn one after another. The second is refused, since the block no longer names the issue.
- A chain stored `rested` with no list gets one at the hold's next turn, which writes the chain where the sentence or the list differs.

**What the next phase needs.**

- `apps/desktop/src/daemon/prerequisite-hold.ts#restsOnWork` is the one test of a chain that rests on the work, which the hold's turn and the word share. The stop also takes a chain that rests on its request's hold, so it needs that second test beside it.
- `apps/desktop/src/daemon/chain-restart.ts#restartStopped` takes `waitsFor` off and leaves `waits`, as it did before. H4 asks a stop to take both off.
- `apps/desktop/src/daemon/wait-word.ts#startWithoutTurn` refuses while a session works in the work item. H4 names no such refusal for the stop.
- A git the daemon runs carries an option after its command, as `git show --ignore-submodules=none <commit>:<path>`, so a case that holds one with `heldGit` matches the whole of `$*`.

**A path outside the plan's row.** `scripts/suite-reads.mjs` gained `apps/desktop/test/wait-word.test.ts` as a reader of the role bundle, since `ownPath` refuses a reader the list does not name.

**S7 and S8 by which cases.** S7's merge after the word is a pull request the watch reads merged at the stand-in for `gh`. S8 closes the daemon while the read of the wait after the commit is held, and the next daemon starts the chain.

**Mutations.** Each new unit and each seam was broken with `agentic mutate`, run in `apps/desktop`. Two mutants survived at first: the word run outside the worktree's turn, and the list left out of what the hold's turn compares. A case holds each now, and the last two blocks show both seen red. The first two blocks leave out the `--replace` pairs.

```
agentic mutate src/daemon/wait-word.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/wait-word.test.ts"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (19.5s)
```

```
agentic mutate src/daemon/daemon-wait-word.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-wait-word.test.ts"
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (120.4s)
```

```
agentic mutate src/daemon/daemon-wait-word.ts --replace 'this.uses.inWorktree(asked.item.worktree, () => this.committed(word))' '(() => this.committed(word))()' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-wait-word.test.ts"
red: the cases failed against the mutation (exit 1) (22.5s)
```

```
agentic mutate src/daemon/daemon-prerequisites.ts --replace ' || JSON.stringify(hold.waitsFor) !== JSON.stringify(resting.waitsFor)' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-wait-word.test.ts"
red: the cases failed against the mutation (exit 1) (46.8s)
```

The pairs of `prerequisites-record.ts`, `chain/store.ts`, `prerequisite-hold.ts`, `routing-declaration.ts`, `chain-turn.ts`, `chain-restart.ts` and `chain/record-names.ts` were each red too.
