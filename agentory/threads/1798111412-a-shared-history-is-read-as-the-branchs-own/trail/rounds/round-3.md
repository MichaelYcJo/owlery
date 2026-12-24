# Review round 3: 1798111412-a-shared-history-is-read-as-the-branchs-own

```aicd
target: 66f16ecf40caf5ca2c81b796e07f4753dda7ceb1, fixes a2844da2ba1ed90d22c8afc6460ac59ae39dcd99..66f16ecf40caf5ca2c81b796e07f4753dda7ceb1
```

## Findings

None. The texts on when an inspection lapses leave no third finding, so this round proposes no other shape for the documents.

## Confirmations

```aicd
confirms: round-2#1
```

What holds: `docs/architecture.md:401`, its Korean edition and the comment on `workflowText` hold the exception, and each place `git grep -n -F 'lapses neither'` prints outside the records holds it. The other corrected sentences were held against the code:

- `docs/architecture.md:343` names the three moments at which `daemon-reads.ts#inspectedOf` reads the marks with the inspection: the head moved, the count of commits ahead changed, and the daemon started. My text of round 2 said more than that, since a press of the merge and the sheet read the inspection by other ways, so the crafter's words are the truer ones.
- `docs/aicd.md:156`, last sentence: a merge git made that brings work the cleared commit had taken back lapses the inspection in both readers.
- `docs/product.md:27` cites the section and no longer counts its cases.
- `docs/product.md:116`, `docs/design.md:486` and `docs/design.md:529`: `inspection-sheet-records.ts#lapsedByOf` gives no commit where only closing records follow the cleared one, and the sheet then draws neither the line "Lapsed by" nor a cost from it.
- `docs/product.md:114`: where the inspection lapsed with the base, the inspector's prompt names those paths and carries their diff. A lapse with the base alone leaves no commit for a round to read, which the paragraph's next sentence on small commits covers.

The sentences the close leaves were read again on the merged tree, by the word "lapse" and by the words a sentence can use in its place, such as a new inspection, one that stands, holds or is owed. Each is true for the reason the close gives, and none denies the new cause.

```aicd
confirms: round-2#2
```

What holds: the new sentence says what both readers do. Over 900 random changes in one place of a file, `_lacks_change` named each place taken back whole and none that was kept, taken back in part or given a line of the branch's own. The four histories of round 2's finding stand, and its four controls lapse. The sentence on a deleted file follows from the first line of `tookBack` and `_took_back`: the head holds the first state's mode and the shared state holds none, so the path is named whatever the file's text. The case of S10 holds a block taken out in part, a line and a file deleted, and a deleted file held again with other lines and another mode.

What matched: the daemon and the check answer alike over 58 histories, 30 of them random. The fix pass changed comments alone in both readers, and the merge touched neither.

What matched: the sentences #1979 brought agree with this work's. They say that the commit of a branch's new name lapses a cleared inspection, which it does, since `routing.md` is no closing record. They say that no inspection starts at a head whose routing names the old branch, and that on a hotfix branch the next press opens the pull request. The window's sentence on the press says the same of that commit. None says what else lapses an inspection.

What matched: the merge. git made it but for one import line of `commit-reads.test.ts`, whose resolution holds the names of both sides, `heldCommit` and `fileReadAt`. Both are exported and used. In `commit-reads.ts` and `daemon-chain-run.ts`, which both sides changed, this work's part stands beside the other. The chain now commits a waiting name before it reads the head, so the inspection's target and its base are read after that commit.

What matched: each of the 28 items of `## Rule changes` has its `from:` once at the base and its `to:` once at the target.

What matched: the pair `case-candidates.mjs` prints, `chain-command-shared-commits.test.ts:235` and `pr-check-shared-commits.test.ts:510`, stands. The first holds the daemon's fallback in TypeScript and the second the check's in Python, and neither runs the other's code.

Left as it is, and no finding: `docs/product.md:114` says that each prompt names the commits that lapsed the inspection. The round's prompt lists them, and the inspector's says that a commit after the cleared one did, with the paths and the diff since it. The sentence and the prompt both read so before this work, and it says nothing of when an inspection lapses.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` holds what Owlery hands each stage's session, and nothing in this round's range touched it.

One subject: `apps/desktop/src/daemon/commit-reads.ts` holds the reads of commits, paths and files a chain makes in a worktree. The merge brought one more such read, and this round's fixes did not touch it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the run of a work item's chain, and this work adds one line of a comment to it.

One subject: `apps/desktop/src/daemon/records-place.ts` holds what a setup writes into a repository and the reading of its settings, and gained one line of the comment finding 1 of round 2 corrected.

## Nits

| What differs | Location |
|---|---|
| The changelog excepts a restored file whose mode the branch changed too. That holds where the branch also edited the file. Where the text is the old one, both readers name it whatever its mode, as the first condition of `tookBack` says | `agentory/threads/1798111412-a-shared-history-is-read-as-the-branchs-own/changelog.md:10` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite's other files, the lint and the typecheck of the whole repository, on the merged tree | `gaps.md`, rows 1, 3 and 4 | the broad run |

## Probes

`<clone>` is a clone of the branch at the target in this round's scratch folder, and `<scratch>` is that folder.

| Command | Result |
|---|---|
| `python3 -B test_tmp_shapes.py` in `<scratch>`: 900 random changes of one place in a file, the policy's sentence as a model beside `base_gained.py#_lacks_change` | exit 0. 323 taken back whole, 241 in part, 225 with a line of the branch's own and 111 kept, and none answered otherwise than the sentence |
| `python3 -B test_tmp_own.py` in `<scratch>`: round 2's eight histories | exit 0. The four of its finding 2 stand and the four controls lapse |
| `python3 -B test_tmp_build.py 15` and `python3 -B test_tmp_build2.py 15` in `<scratch>` | exit 0 both times, no exception |
| `node scripts/test-in-electron.mjs test/test_tmp_lapse.test.ts` in `<clone>/apps/desktop`: the daemon's reading beside the check's over the three sets, and `runsSince` with one shared commit and with two | exit 0: 58 histories read and none answered differently. `runsSince` gave the same three paths in both |
| `git grep -n -F 'lapses neither'` | outside the records, `README.md:71`, `pr-check/README.md:5`, `docs/architecture.md:401` and `records-place.ts:76`, each with the exception |
| `git show --remerge-diff 66f16ecf4` | one file, the import line of `commit-reads.test.ts` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | four files: `chain/prompts.ts` 831 lines, `commit-reads.ts` 809, `daemon-chain-run.ts` 967, `records-place.ts` 822 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, the pair judged above |
| `node scripts/documents-check.mjs` | exit 0 |
