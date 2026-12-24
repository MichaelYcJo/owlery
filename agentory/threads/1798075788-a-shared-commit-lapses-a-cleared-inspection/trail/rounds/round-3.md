# Review round 3: 1798075788-a-shared-commit-lapses-a-cleared-inspection

```aicd
target: af3f78918, fixes 597a2c7b3..af3f78918
```

`<scratch>` is this round's scratch directory. The range holds the merge `75a7fd268` of the base, which `git show --remerge-diff` prints no resolution for. The issue, the frame and the records this range did not change are carried from the earlier rounds' reading.

## Findings

### 1. A comment calls the walks' read of the base's commit the only one of its standing, and a standing asks git for the base's name again

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/standing.ts:278`
evidence: executed `node scripts/test-in-electron.mjs test/pr-check-shared-commits.test.ts -t "tmp trace"` in the clone, a case that reads one standing under `GIT_TRACE`
regression: round-2
```

Why it matters: `standingOf` gained this comment in `f2f8285bb`, the answer to the withheld inspection. The frame asks for walks that leave out what the base holds, and says nothing of when the base is read. The fix gave the walks one read, and its comment claims that read for the whole standing.

The traced standing had a cleared inspection. After the `git cat-file --batch` that gave `baseHead`, git was given the name `main` in five more commands: four `git merge-base --all <commit> main`, and one `git rev-list` that ends in `^main`. They come from the calls that take `against`: `pathsSinceCleared` (`standing.ts:384`) and the tree comparison in `inputSince` (`gate-checks.ts:146`). So where the base moves during the read, those calls can read another commit than `baseHead`. A person who changes this function by the comment would take the two for one moment.

The behaviour needs no change. The head stays fixed, the cleared inspection's reading takes the base by its name throughout, and the next step reads a new standing. The docstring of `Standing.baseHead` in `chain/step.ts:180` names only the reads that do share the moment, and holds.

```ts
  // The base's commit for each read below that takes `baseHead`: the read of the key above gave it, and git is asked for it by a process of its own only where that read did not ask the base's name, as where the caller stores another base before it or git failed. A read below that takes `against` gives git the base's name again.
```

```aicd
verdict: fixed 783e1e4f5
answer: the comment names the reads that take the commit once, and those that give git the name again.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `shared-state.ts:81` now says which reads a setting changes. In a repository with a `git replace --graft`, `core.useReplaceRefs=false` in the person's configuration changed what `git merge-base --all` printed. Under the two variables of `RESOLUTION_ENV` that take that configuration away, the answer stayed. With the setting in the repository's own configuration both changed, which the comment's "can then differ" allows.

What matched: `Standing.baseHead` is the commit the base's name gives. The probe read a standing for 22 forms of a base's name, each with seven lists of stored bases, and compared it with `git rev-parse --verify <name>^{commit}`. All 154 agreed. The forms and the lists hold:

- a remote's branch, and a local branch of that same name;
- a tag and a branch of one name, an annotated tag, and a tag of a file;
- a base with no `config.json`, with a folder or a submodule there, and with one of 40 MB;
- a replaced commit, a shortened commit, and names that give no commit;
- another stored base that answers first, and one at which git fails before the base is asked.

What matched: where the name gives no commit, the walks leave out none, so the review reads more and never less.

What matched: no standing outlives its step. The daemon's chain reads a new one at each turn (`daemon-chain-run.ts:378`), and the prompts of a round and of an inspection are composed from it before the role starts (`daemon-chain-run.ts:600`, `:986`). A base that gains commits meanwhile leaves the old, smaller set out, so the prompt names more commits. A base moved back within that one turn is the one order that could leave out a commit it no longer holds, and the next standing reads it again.

What matched: nothing #1951 or #1954 brought to `apps/desktop/src/daemon` reads a standing's base, the shared state or a cleared inspection's paths. `merged-of-branch.ts` asks git which commits of a merged pull request the head and the start hold, by commit ids.

What matched: the other three grounds of the withheld inspection are answered. The two failing cases fail again where the standing asks for the base's commit by a process of its own. `changelog.md` and `pr.md` now name the walks that changed, the merges read without the person's attributes file, and the clean-merge test that still runs under it. Their sentences on #1948 hold: with the base's commit as the newer of two, the old reading compared with a state that lacked the line, and git's merge of the two holds it. The sentences the range adds hold but for finding 1.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so neither leaves one to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the typecheck and the lint pass at the target, since the last recorded run failed | `agentory/threads/1798075788-a-shared-commit-lapses-a-cleared-inspection/trail/gate.md` | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_base.test.ts` in the clone, 22 names by seven lists | `baseHead` equals `rev-parse` in all 154 |
| `python3 brk.py`, breaks of `standing.ts` one at a time: the first base asked whatever its name; a process of its own for the commit; null where the read did not ask the name; no commit left out for the gate, for another check, and for a failure record | each failed a case: the first and third in `pr-check-shared-commits.test.ts`, the second in `chain-command.test.ts` and `chain-start.test.ts`, the last three in `gate-checks.test.ts` |
| `python3 brk.py`, breaks that ask git for the base again in `build-stages.ts#roundStage` and in `stage-records.ts#roundsUnread` | each failed the case of `pr-check-shared-commits.test.ts` on one moment |
| `bash rep.sh`, `git merge-base --all` with `core.useReplaceRefs` in the person's and in the repository's configuration | as the confirmation says |
| the traced standing of finding 1 | five commands after the first read take the name `main` |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root "$PWD"` | exit 0 with no pull request to judge; it lists the owed verifying round, the missing passed gate run and the withheld inspection |
