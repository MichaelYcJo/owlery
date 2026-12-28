# Review round 4: 1798349686-a-roles-words-close-no-issue

```aicd
target: 56e98bd against release/next
```

A finding round of the work item's second pull request, phase 3. GitHub was only read, and only this repository. No merge was made and no text of the work was sent.

## Findings

None.

## Confirmations

What matched: the merge's half of the issue. Every call of `gh pr merge` goes through `apps/desktop/src/daemon/github.ts#mergePullRequest`, and its two callers, `merge-ask.ts#askMerge` (the watch and a press) and `release-merge.ts#delegatedMerge` (a release's close and its settle), read the message first. No third caller stands in `apps/desktop/src`.

What matched: the message changes in the marks alone. Fourteen messages were run through `messageOf`: trailers, a body that opens with `#8`, a cut subject, a title-only repository, CRLF, a body that opens with empty lines, a fence, a revert and others. Each comes back as GitHub gave it but for the backticks, and none keeps a closing word before an issue the description does not close. The real `gh` 2.100.0, run against a stand-in for GitHub's API on a local socket, sends the subject and the body whole as `commitHeadline` and `commitBody`: a line that opens with `#`, CRLF, trailers, an empty body, a subject that opens with `-`, and a body of 360,000 characters.

What matched: the read gives the message GitHub writes. For 147 of this repository's newest 150 merged pull requests, the two fields equal the merge's commit. The other three (#2014, #2007, #1970) were merged with a message handed to GitHub, and #2014's commit holds it with its two trailers and nothing added. None of the 150 is held or changed by either method, so no such merge that used to go stops.

What matched: a message that is not read. The watch says the sentence with "Owlery reads it again at its next read of the pull request.", and after an hour the hold is the person's and names the merge on GitHub (`pull-request-watch.ts#unreadHourSays`). A press answers with the sentence. A release's close shows it in the release's row, tries again at each read and does not mark it the person's, which is what `release-close.ts#closeMergeOwed` states for every read GitHub did not answer. GitHub's own words follow in each, a rate limit's among them. The four reads of the merge's turn and the base's last read go through the same `gh`, so a missing right or a spent limit stops those too, as before this work. What is new is a server that lacks the two fields alone.

What matched: what stands between the read and the merge. The head is named in the call, so GitHub refuses another. The base is read after the message. The method is the one the message was read by. The description can change in that moment, and `gaps.md` says what follows. In the worktree's turn no body of the work item is rewritten.

What matched: the four choices the frame left open.

- A base with a merge queue is not held: `gh` sends `enablePullRequestAutoMerge` there with the message, which GitHub's schema says it ignores, and no act of a person would end a hold. The documents, the changelog and `gaps.md` name the case.
- An issue the description closes in another repository is left alone: GitHub closes it by the description too, so quieting it would keep nothing open.
- The subject and the body are quieted as one text: `What closes` before a body that opens with `#8` closes over the empty line by H4, and the first empty line parts the two again, since a subject is one line.
- Where the message cannot be read, no merge is made: it is the frame's own row, and the sentence says so.

What matched: the sentence of S11 (`left to the build`) says that no merge was made and why, and claims no failed merge.

What matched: both editions of `docs/architecture.md` say one thing in the new rule, in the list of `gh` calls, in the press's paragraph and in the sentence changed at the merge of the base, "a squash merge carries one only where the repository writes the description into its message". That sentence speaks of a keyword of a pull request's description, and it holds. The merge with #2153 has no resolution of its own.

What matched: the changelog, its title among it, against the code. Each limit it names stands, and the line that a merge Owlery makes can still close an issue is gone.

What matched: no commit of the range holds a closing word before a reference.

The lines `case-candidates.mjs --new` prints:

- `merge-message.test.ts:18` beside `quiet-text.test.ts:113` and `:156` and `routing-declaration.test.ts:111`: they share a table's shape. The first holds that GitHub's message is left alone, the others hold the body's marks, the reader of a commit's message and the routing's rows.
- `chain-run.ts:153` `GH_CALLS`: it stood before, is the type of what a case answers, and gains one name.
- `chain-run.ts:183` `isMessageRead`: `callKind` beside it reads it, and through that every case that lists the calls of `gh`.

`daemon-release-close.test.ts:144` lets a case set the answer of the message by a file `message`, and no case does. The close's use of the message is held by `release-merge.test.ts`, so nothing is missing.

Cases that drive another program: none in `apps/desktop/test/merge-message.test.ts`, `apps/desktop/test/quiet-text.test.ts`, `apps/desktop/test/closing-issues.test.ts`: functions and texts, no program

- `apps/desktop/test/merge-ask.test.ts` "carries, at the watch's merge and at a person's press": `readLists` after `running-1` is taken away, line 196, stands on the message's answer set before it, shown reached by the wait for the stored state `merged`, line 197
- `apps/desktop/test/merge-ask.test.ts` "holds the merge where GitHub does not give it": the second `readLists`, line 214, stands on the watch's failed read, shown reached by the wait for its sentence in `held`, line 212
- `apps/desktop/test/release-merge.test.ts` "hands gh a message that closes no issue the body does not close": the second merge, line 221, stands on the first one's end, shown reached by its `await` and by the turn that has ended, lines 216 to 218
- none in `apps/desktop/test/pull-request.test.ts`: one call of a stand-in that ends before it is read
- none in `apps/desktop/test/chain-pull-request-merge.test.ts`, `apps/desktop/test/daemon-merge-pull-request.test.ts`, `apps/desktop/test/watch-merge.test.ts`, `apps/desktop/test/daemon-release-close.test.ts`: the list of calls expected and what the stand-in answers, no act or wait changed
- none in `apps/desktop/test/bring-up-world.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/watch-merge-cases.ts`, `apps/desktop/test/release-settle-world.ts`, `apps/desktop/test/merge-message-answer.ts`, `apps/desktop/test/screenshots-comments.ts`, `apps/desktop/test/fixtures/sample-gh/gh`: answers to the new read

One subject: `apps/desktop/src/daemon/github.ts` holds the calls of the person's `gh` and git, and the work adds an input to the one call and the message to the merge's.

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the daemon's close of a release, and the work adds one answer to its stand-in for `gh`.

## Nits

| What differs | Location |
|---|---|
| Rows 1 to 3 cite the files "`trail/gate.md` names", a record this branch removed and the next gate writes anew for another commit. In place of "those `trail/gate.md` names as skipped whole": "those the gate record of #2151 names as skipped whole" | `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md` *Not verified* |
| Row 6 leaves open that GitHub writes a handed message as it stands. Merges of this repository show that half: #2014's commit holds the message it was given. What is open is that an issue in backticks stays open | `agentory/threads/1798349686-a-roles-words-close-no-issue/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes: it is labelled `unverified`, and this round ran two cases of one file | the whole diff | the orchestrator's broad run |
| Whether GitHub leaves open an issue whose reference stands in backticks in a merge's commit: this round makes no merge | `gaps.md` row 6 | the first such merge a person hands to Owlery |

## Probes

| Command | Result |
|---|---|
| Fourteen messages through `messageOf` in a bundle of the target, each compared with what GitHub gave | only backticks added, no closing word left before an issue the description does not close |
| Four hostile bodies of 180,000 to 280,000 characters through `messageOf` | 19 ms at most |
| `gh pr merge` 2.100.0 against a stand-in for the API on a local socket, with a message and without, then on a base with a merge queue | the message whole in `mergePullRequest`, and in `enablePullRequestAutoMerge` on the queue |
| The head that S12 names "as it refuses it today", in what the same `gh` sends | `at the base:` the call with no message sends `expectedHeadOid`, `at the target:` the call with a message sends the same one |
| `gh api graphql`, the two fields of this repository's newest 150 merged pull requests by both methods, beside each merge's commit | 147 equal, three merged with a handed message; `messageOf` leaves all 300 to GitHub |
| The module's own query on #2151 by `SQUASH`, `MERGE` and `REBASE`, and on a number that names none | the subject and the body, both empty for `REBASE`; exit 1 with GitHub's words for the last |
| `node scripts/test-in-electron.mjs test/merge-ask.test.ts -t "#2063"` in the clone, the stand-in's read of the second pull request answered 3 s late | 2 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | two files, under `One subject` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | three lines, judged above |
