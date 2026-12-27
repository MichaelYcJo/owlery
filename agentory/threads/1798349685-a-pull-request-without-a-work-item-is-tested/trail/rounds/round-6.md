# Review round 6: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: 78a867fd8, fixes 3c1751af2..78a867fd8
```

A verifying round of phase 2 (#1651), by the proofer of round 5. The range holds a merge of the base at #2130, whose resolution changed nothing of its own. The run of S10 and S11 on GitHub is taken beside this round and is not read here. `<scratch>` is the round's scratch folder.

## Findings

### 1. Three texts still say that a change of documents alone runs no suite, and a fourth that the gate runs a settle without it

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:73`, `docs/architecture.ko.md:73`, `docs/roadmap.md:178`, `docs/roadmap.ko.md:178`, `apps/desktop/scripts/citations.mjs:27`, `apps/desktop/scripts/citing.mjs:25`
evidence: executed `git grep -n -F "documents alone runs no suite" 78a867fd8 -- . ':!agentory'`, `git grep -n -F "runs no suite" 78a867fd8 -- apps/desktop/scripts scripts docs .github`, `git grep -n -F "without the suite" 78a867fd8 -- docs`, `git grep -n -F "문서만 바꾼 변경은 테스트 묶음을" 78a867fd8 -- docs`; executed `node scripts/gate.mjs --decide --base origin/probe-base` over a change of `docs/architecture.md` alone (`suite`)
regression: round-5#1
```

The sentences stand outside the units the fix changed, and the unit is the map `SUITE_READERS`. The frame has the documents say what runs. The fix put `docs/architecture.md` in the map and rewrote `docs/testing.md` for it, and these statements of the same fact were left.

Why it matters: `docs/architecture.md:73` says "a change of documents alone runs no suite", and a change of that file alone now runs it. The place it cites names the exception. The fix pass names the comment at `citations.mjs:27` as left. It is one of a class of four texts, and the comment alone would be no finding, since it leaves a state out.

`docs/roadmap.md:178` says that a settle "stays a change of documents and records, which the broad gate runs without the suite", and cites *The runs of a work item*. The fix took "a settle among them" out of that very section, rightly: a settle moves the version by the bullet on the version of the same document, and its gate then runs every file. Whoever runs the settle by line 178 expects a gate of seconds.

The searches printed these places, and `docs/aicd.md:198` and `check.yml:5`, which are true. They are a sample. Each text below is shorter than the one it replaces or as long.

```md
<!-- docs/architecture.md:73, in place of "since a change of documents alone runs no suite ([docs/testing.md ...])," -->
since the suite would then run for a change of any document ([docs/testing.md *A document the suite reads*](testing.md#a-document-the-suite-reads)),

<!-- docs/architecture.ko.md:73, in place of "문서만 바꾼 변경은 테스트 묶음을 돌리지 않으므로 이 테스트는 `docs/` 아래의 문서를 열지 않고" -->
`docs/` 아래의 문서를 열면 어느 문서를 바꿔도 테스트 묶음이 돌게 되므로 이 테스트는 그 문서를 열지 않고

<!-- docs/roadmap.md:178, in place of "A work item weighs the changes and moves each text's release, so the settle stays ... (testing.md#the-runs-of-a-work-item))." -->
A work item weighs the changes and moves each text's release.

<!-- docs/roadmap.ko.md:178: take out the sentence that opens "그래서 settle은 문서와 기록만 바꾸는 변경으로 남고," -->

<!-- apps/desktop/scripts/citations.mjs, in place of "since a change of documents alone runs no suite" -->
since the suite would then run for a change of any document

<!-- apps/desktop/scripts/citing.mjs:25, in place of "every one but the documents a change of which alone runs no suite, so each is a folder or a file of code." -->
every one but the documents, so each is a folder or a file of code.
```

```aicd
verdict: fixed 4d7cf5078
answer: The record's texts stand in both editions and in the two comments, and the nit's two sentences of the frame with them.
```

## Confirmations

```aicd
confirms: round-5#1
```
What holds: over a change of `docs/architecture.md` alone `--decide` prints `suite` and `--reading` takes the typecheck and the eight readers, and over the Korean edition alone the five. `docs/product.md` stays `documents`. Neither `PATH_READERS` nor `WALK_READERS` holds a document or a folder of documents on the merged tree. The case at `apps/desktop/test/repository-gate.test.ts:623` asks the gate's own `isDocument` (`scripts/gate-course.mjs:181`), so the two cannot differ. It walks `PATH_READERS` alone, which is enough: `CASE_READS` filters the documents out, and `FOLDERS` holds two folders of code. The seven test files open the document through `ownFile`, which throws for a reader the map does not name.

```aicd
confirms: round-5#2
```
What holds: the texts stand in `check.yml` and in both editions, and the four searches of that finding print nothing. The rewritten comment of the job `check` is what its step does.

What matched: whether what worked before still works. The one new effect is on a work item's own gate, and `docs/testing.md:196` states it: a document the suite reads now brings the typecheck and its readers. `isDocument` is the old unit with an export.

What matched: whether the tests protect the change. The seam is the map to `--decide` and to the listing. The build's two breaks hold the guard, and a third, a row of `docs/design.md`, was run here.

What matched: that a pull request which changes `scripts/suite-reads.mjs` runs nearly every file. It is what the listing answers rightly, since the setup of the test files imports that module. It costs time and passes nothing falsely, and it stays inside the limit of 150 minutes. Leaving it for a later release is sound.

What matched: the commands of `trail/phases/phase-2.md` for S10 as they now stand. In a clone the squash, the revert of `58fab8205` and the restore of the records go through with no conflict, the branch is `none`, and `--reading` takes the typecheck and 139 files. The commit left out holds nothing that a move of the version or its readers use, so the run still shows S10 and S11.

What matched: part 2 of `changelog.md`, `docs/testing.md` and `docs/testing.ko.md` where the work changed them, the bullet of `docs/roadmap.md` on jobs that are run again with its twin, and the comments of `check.yml`, each sentence read against the tree. Each holds, and the editions say one thing.

Cases that drive another program: none in `apps/desktop/test/repository-gate.test.ts`: the maps of the repository, and the gate over a repository of the case's own waited for to its end; `apps/desktop/test/credential-places.test.ts`, `apps/desktop/test/gate-leftovers.test.ts`, `apps/desktop/test/role-signing.test.ts`, `apps/desktop/test/run-files.test.ts`, `apps/desktop/test/usage-forecast.test.ts`, `apps/desktop/test/usage-hold.test.ts`, `apps/desktop/test/view-new-inspection.test.ts`: a document's text.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 4 ("holds a path that is no document") and S13 ("documents alone") say that a change of documents skips `reading`, where a document the suite reads runs it | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| S10 and S11 on GitHub's runner | `gaps.md`, the open row of S10 and S11 | the orchestrator's run, before the preflight |

## Probes

| Command | Result |
|---|---|
| `bash <scratch>/test_tmp_closes.sh`, in a clone at the target: `--decide` and `--reading` with a stand-in for `pnpm`, over a change of one document at a time | `docs/architecture.md`: `suite`, eight files. `docs/architecture.ko.md`: `suite`, five files. `docs/product.md`: `documents` |
| the same script, S10's first commit by the commands of `trail/phases/phase-2.md`, up to the listing | no conflict; `0.21.1-next` to `0.21.2-next`; `none`; the typecheck and 139 test files |
| a row of `docs/design.md` put into `PATH_READERS`: `node scripts/test-in-electron.mjs test/repository-gate.test.ts -t "names in the three maps"` | red: "docs/design.md is a document, whose readers stand in SUITE_READERS" |
