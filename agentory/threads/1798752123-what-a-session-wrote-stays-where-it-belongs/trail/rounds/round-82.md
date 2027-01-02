# Review round 82: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 392131cf9d5f6f0520c4f845ccbc347e54cd6ac3, fixes f0e94d75a..392131cf9
```

This is a verifying round over the fixes of findings 1 and 2 of round 81. Findings 3 and 4 stand deferred to #2298, 5 to #2006 and 6 to #2299. Every home named in the probes is made up, and each probe ran in a clone at the target.

## Findings

None.

## Confirmations

```aicd
confirms: round-81#1
```
What holds: the chain whose crafter resolved a conflict in a record with a published folder now ends at rest with nothing listed as changed, and the record that a merge brought in and the session edited stands on the disk as its commit holds it. `session-commits.ts#asHeadHolds` compares the disk with the head alone, and takes a line only where it is the head's already or becomes the head's by the rule.

A person's own edit survives it. Seventeen texts were laid on the disk beside the session's commit. The head's text was written over the one the session wrote, and over no other. These stayed byte for byte, listed as changed: a line added above or below, with and without the home in it; two lines swapped; a shorter file and an empty one; a last line emptied; the last newline gone; a trailing space; a byte order mark; a line changed to another that names the home; and a published folder taken out of its line, alone, with the rest or by another spelling. Where the person had turned the line ends to CRLF, in one line or in all, the ends stayed and the home gave way. A text is rewritten so only where no word of it differs from the commit. The answer of the close lists what the replaced comparison handled, and each item it says is kept has its case.

```aicd
confirms: round-81#2
```
What holds: the commit that the window pushed during the session is named, the chain stops, and the sentence says that it is on the remote already. `--first-parent` bounds which commits are listed, and leaves the base's commits out whole, also those that came into the base by a merge.

Which commits are named, each state run over `foldersCommitted`:

- **None** after a merge of a base with 30 commits that name the home, also where the work item holds no base; after a rebase on a moved base, also where the base's local branch is gone, and where only a remote whose own name holds a `/` has it.
- **None of another work item's** in a stack on a pushed branch that waits for its merge, with that branch as the base, also once it moved and was merged in again, and with `main` as the base. None after that branch was squashed into the base, and deleted, and a later stage took the base in.
- **The branch's own older commit, after a rebase.** A rebase makes it anew, so it was named before this fix too.
- **Another work item's commits, in three states that stay.** Merged from a branch that is neither the base nor on a remote: named before this fix too. Merged from a pushed branch whose remote ref went within the same stage: named before too. The branch moved by a rebase onto a pushed branch that is not the base: new with this fix, and `gaps.md` says it. The text the crafter follows forbids a rebase (`apps/desktop/role-bundle/skills/implement/SKILL.md:228`), and Owlery takes the base in by a merge, so the chain's own way reaches none of the three.

What matched, the time: in this repository, with 387 refs and 6,244 commits, each of the two lists took 18 to 22 ms, over 5 and over 200 commits of the branch. A stage that merged 600 records of 9.4 MB spent 87 ms on the look and 95 ms on the disk, and held the daemon's thread for 35 ms at most.

What matched, the sentence of the stop: in each of its forms, for one commit and for more, pushed, not pushed and mixed, it is true and gives a way on.

What matched, the changed sentences: those of `gaps.md` and of both editions of `docs/architecture.md` hold, and the two editions say one thing. The changelog's hold but for the nits below.

What matched, whether the tests protect the change: the fix diff touches no seam beside the two functions. The close blocks claim a red break for each part of them, over the new cases, which were read.

Carried from round 81 and not run again: the filter itself, git beside it, a filter that fails, and phase 12 beside this phase. The fix diff touches none of them.

The two lines of `case-candidates.mjs --new origin/release/next`, `gated` for `apps/desktop/test/daemon-files-starts.test.ts:128` and for `apps/desktop/test/role-session-records.test.ts:37`, stand as round 81 has them. So do the two files that `file-sizes-notice.mjs --grew` names, which the fixes did not change.

Cases that drive another program: none in `apps/desktop/test/session-folders.test.ts`: the changed cases run git commands and the read at a stage's end, each waited for to its exit

## Nits

| What differs | Location |
|---|---|
| "The chain stops after that push too" can be read as a stop after every push made while the agent works. Better: "Where such a commit went out with that push, the chain stops after it all the same, and says that the commit is on the remote already." | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md` *What to know* of the section on #2163 |
| "your push sends the file to that store": Owlery's own push, for the pull request, sends it as well. Better: "the next push, yours or Owlery's, sends the file to that store" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md` *What to know* of the section on #2163 |
| The row on what the stop names leaves out one source. To add after "counts as well": "So does a commit that the session merged from a branch that is not the base and that no remote holds, such as another work item's that was not pushed yet." | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done*, `Phase 9:` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at this tree, row 15 of `gaps.md` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` | the orchestrator |

## Probes

Each ran in `apps/desktop` of a clone at the target unless the row says otherwise.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe3.test.ts test/test_tmp_probe2.test.ts -t "a push during\|conflict in a record\|edited\|outside"`, the probes of round 81 | the conflict: the chain `rested`, git lists nothing; the merged record: as its commit holds it; the push: `stopped`, the commit named as on the remote already |
| `node scripts/test-in-electron.mjs test/test_tmp_probe82.test.ts`, "edits" and "names" | the 17 texts and the states above |
| `node scripts/test-in-electron.mjs test/test_tmp_time82.test.ts`, 600 records merged in one stage | 87 ms, 95 ms, the thread held for 35 ms |
| the two `git rev-list` commands of `foldersCommitted`, three times each, in this repository | 18 to 22 ms each |
