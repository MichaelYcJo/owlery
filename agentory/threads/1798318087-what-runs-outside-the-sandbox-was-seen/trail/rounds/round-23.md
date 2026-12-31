# Review round 23: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 748118c9f, fixes 62ede51c6..748118c9f
```

The round answers round 22's closes. The one change of code in the range is `3d4d279f0`. Carried from round 22: each axis of phase 13 that the fix does not touch.

## Findings

### 1. The architecture document still says that a line about nothing changed speaks for every ignored file

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:586`, `docs/architecture.ko.md:586`
evidence: read `docs/architecture.md:586`
recurs: round-22#2
```

Why it matters: the document says of the files at paths git ignores that "the daemon reads them before and after each session", and that the line "says so where nothing changed". The release note and `gaps.md` now say that nothing inside a submodule is read, also where the line says that nothing changed, and that a file git only began to ignore is named as new. Neither edition says either. The cost is small: whoever takes a "nothing changed" on this document's word, in a repository with a submodule, believes more than was read. Nobody acts on the sentence in this release, and the first item of #2220 changes what it describes, so it can go there with that item.

In `docs/architecture.md`, after "and it names nothing that changed between two such stages.":

```markdown
It reads nothing inside a submodule, also where the line says that nothing changed (#2220), and it names as new a file that stood there before and that git began to ignore during such a stage.
```

In `docs/architecture.ko.md`, after "그런 두 단계 사이에 바뀐 것은 밝히지 않습니다.":

```markdown
서브모듈 안의 파일은 읽지 않으며, 바뀐 것이 없다고 적은 줄도 마찬가지입니다(#2220). 전부터 있던 파일을 그런 단계에서 git이 무시하기 시작했으면 새로 생긴 파일로 적습니다.
```

```aicd
verdict: deferred #2220
answer: A chain of findings had reached its third. The first item of #2220 changes what the sentence describes, and its *Done when* names both editions now. The release note and `gaps.md` name the submodule until then.
```

## Confirmations

```aicd
confirms: round-22#1
```
What holds: `apps/desktop/src/daemon/ignored-files.ts:81` reads what stands below a listed folder with the outermost such folder alone. Round 22's probe was run again: the chain whose sessions touched no ignored file now records that none was new, changed or gone, commits no decision, and names no rule on notes to the inspector. A probe of this round's own, over 150 random trees with real git, found no file missed, none read twice and none named without a write, and named the one file it then wrote in each tree as changed. The new cases hold the folder's two listings and a folder whose listing changes between two reads, and `ignored-reads.test.ts` now has git itself list such a folder.

What matched: whether the one kind left may stand. A file that git began to ignore during a stage is named as new because the earlier read could not hold it. It takes a change of an ignore rule or of what git tracks, which is seldom, and where that change is in the tree the diff shows it. Calling it new errs toward a look at the file. The release note and `gaps.md` say it.

What matched: whether round 22's findings 2 to 5 stand deferred. #2220 is open in the milestone of release 0.25.0, holds the four with their cost and place, and asks for each under *Done when*. The answer of each close is true of the tree.

What matched: whether the release note and `gaps.md` say no more than the tree does. The note's two new sentences hold, and "The line also says where nothing changed" is bounded by the one on submodules right behind it. The two new entries of `gaps.md` hold. The sentences of `docs/aicd.md`, `docs/testing.md` and `docs/architecture.md:159` claim nothing of a submodule. Finding 1 is the one place left.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: the four of round 22, and the reasons it gives for each still hold.

Cases that drive another program: none in `apps/desktop/test/ignored-files.test.ts`, whose cases read a temporary folder; none in `apps/desktop/test/ignored-reads.test.ts`, whose change is one more file written before any read.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/chain-command-stages.test.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/chain-gate.test.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/chain-judgments.test.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/role-bundle-review.test.ts` as round 22 states; the range does not touch it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_listed_twice.test.ts`, round 22's probe of its finding 1 | the chain rested, the line says that none was new, changed or gone, no decision stands, and the inspection's prompt names no rule on notes |
| `node test_tmp_random.cjs`, 150 random trees and ignore rules, 238 ignored files, each read held against git's list of single files | none missed, none twice or extra, none named with nothing written, and each file written once named alone as changed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the five files named under *One subject* |
