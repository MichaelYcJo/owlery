# Phase 3: 1798349686-a-roles-words-close-no-issue

## What this phase found

### What the message of a merge is, by who makes the commit

Read 2026-12-28 from GitHub's schema (`gh api graphql`, `__type` of `MergePullRequestInput`, `EnablePullRequestAutoMergeInput` and `MergeQueueConfiguration`) and from `gh pr merge --help` of version 2.100.0.

- **A merge the call makes at once**, by squash or by a merge commit: the commit takes the subject and the body the call gives, and without them "a default message", which `viewerMergeHeadlineText` and `viewerMergeBodyText` give before the merge for the method asked.
- **A rebase**: GitHub writes no message. The two fields give an empty text, each commit keeps its own message, and nothing is read or handed.
- **A base with a merge queue**: `gh pr merge` turns on auto-merge or adds the pull request to the queue. The queue makes the commit later by its own configuration's method. Of the subject and the body the schema says "when merging with a merge queue any input value for commit message is ignored", and it says the same of the method. So GitHub's own message stands there, and Owlery cannot hand another.
- **Auto-merge without a queue**: Owlery never asks for it, as it passes no `--auto`. Where a person turned it on, the merge and its message are the person's.

### Gaps of the frame filled

- **A merge queue's commit is left as GitHub writes it, and the merge is not held.** The frame did not name the queue. A hold would wait for the person on a message that no act of theirs changes, which `frame/plan.md` *Alternatives considered* refuses for a commit's message. `frame/design.md` *Cases left out*, both documents, `gaps.md` and `changelog.md` name it.
- **What the description closes is read in every repository.** S10 leaves a message alone where the description closes the issue, and `Closes other/place#5` closes one that `closingIssues` leaves out by H3. `closing-issues.ts#issuesClosed` gives them by name, and `closingIssues` keeps its result.
- **The subject and the body are quieted as one text**, since a closing word that ends the subject reaches a reference that opens the body.

### Choices the frame did not settle

- **The body goes to `gh` on its standard input** (`--body-file -`), as the note of a release does, since the message of a squash can hold every commit's message. The subject is an argument.
- **The end `unread` of `merge-ask.ts#MergeEnd`** stands for the base and for the message, so the watch counts both as a read that failed, up to the hour after which the hold is the person's.
- **In the work item's merge, the hold by what the daemon holds, a moved head and a moved base are said before a message that was not read**, since each of them stands whether the message is read or not.
- **The sentence of S11:** "Owlery could not read the message GitHub would write into the merge's commit, so it does not merge the pull request: <why>."

### What the merge decides by, and what the step after it decides by

The message, the description and the base are read in the worktree's turn, right before the call, and the branch's head and what the daemon holds of the work item after them. The call names the head, so GitHub refuses another. Nothing names the description: an edit between its read and the call is not seen, and `gaps.md` says so.

### The case the inspection of the first part asked for

`apps/desktop/test/merge-message.test.ts` holds a message that is the pull request's body, with a closing word in a code span, in a fence and in a comment, and `apps/desktop/test/merge-ask.test.ts` holds what the watch and a press hand to `gh` for one.

### The real path

The module's bundle, run with Node on four merged pull requests of this repository, `#2152` and `#2151` by squash and `#2091` and `#2035` by a merge commit. The read gave the subject and the body of each merge commit whole, compared with the commit's message from GitHub, and handed none, as none closes an issue. It wrote nothing on GitHub.

`unverified`: that GitHub takes a handed message as it stands, its `Co-authored-by` lines among it, into the commit. The first merge whose message Owlery changes shows it, and the person who hands it over reads the commit (`gaps.md`).

### The search for what still states the old fact

What a merge hands to `gh`, and what stands between the judgment and the merge:

```
git grep -nE "Merges a pull request by its address|(calls|merges with) .gh pr merge|.gh pr merge.를 부릅니다" -- apps/desktop/src docs
git grep -nE "last read of GitHub|two calls of .gh|match-head-commit|base again" -- apps/desktop/src docs
git grep -nE "merge.s message|message of a (merge|squash)|GitHub writes (it|the)|writes the message" -- apps/desktop/src docs
git grep -nE "closingIssues|quietTitle|closingsOf|MergeEnd" -- apps/desktop/src docs
```

- `docs/architecture.md` and its Korean edition, the rule that opens "After a cleared inspection the daemon pushes", "It merges with `gh pr merge` only where `chain/pull-request.ts#mergeOwed` owes the merge": it says when a merge is made (R2).
- The same two documents, the rule on the release's close and the one on its settle, and `docs/aicd.md` with its Korean edition, item 7 of *What holds for every workflow*: the base is still the last read of GitHub before the merge.
- `apps/desktop/src/daemon/base-again.ts` and `daemon-release-settle.ts`: the same.
- `apps/desktop/src/daemon/issue-done.ts` and `release-close.ts`: `closingIssues` keeps its name, arguments and result.
- `apps/desktop/src/daemon/closing-commits.ts`: what it says of a squash that repeats a commit's message holds where GitHub writes the message, and the sentence of the body says that GitHub can close the issue.

### The files that read the change

The phase ran the files that name a changed module or unit, a merge call, or a stand-in for `gh` that it changed: `base-adds-nothing`, `base-turn-reads`, `built-app-gh`, `chain-cut-files`, `chain-pull-request-merge`, `chain-stage-questions`, `closing-commits`, `closing-issues`, `cut-files-merge`, `daemon-branch-follow`, `daemon-bring-up`, `daemon-merge-leaves`, `daemon-merge-pass`, `daemon-merge-pass-left`, `daemon-merge-pass-limit`, `daemon-merge-pull-request`, `daemon-merge-pull-request-pane`, `daemon-notices-merge`, `daemon-odd-base`, `daemon-open-pull-request`, `daemon-release-close`, `daemon-release-hold`, `daemon-release-left-out`, `daemon-release-number`, `daemon-release-settle`, `daemon-release-settle-judgment`, `daemon-shared-commit`, `daemon-stage-turn`, `gh-stand-in`, `heavy-merge-head`, `heavy-reads-merge`, `inspection-apart`, `merge-ask`, `merge-end`, `merge-left-view`, `merge-pull-request`, `merge-pull-request-view`, `merge-pull-request-way-back-view`, `merge-queue`, `pull-request`, `pull-request-sections`, `pull-request-watch`, `quiet-text`, `release-close`, `release-close-github`, `release-hold`, `release-members`, `release-merge`, `release-number`, `role-bundle-texts`, `screenshots`, `test-runner-merge`, `test-runner-press`, `view-merge-pull-request`, `wait-merge`, `watch-merge`, `watch-merge-end`, `watch-merge-persons`, `watch-merge-unread`, `watch-merge-waits`. It ran `citations`, `file-sizes`, `layers` and `issue-done` beside them. It ran the window's files that merge or answer `gh` through a changed helper too: `heavy-decision-view`, `kept-findings-view`, `pull-request-comments-view` and `release-dialog`. `role-session-merge` and `role-session-settle` name one as well and are skipped but where a person asks for them, since they start a paid agent. The screenshot run passed, taken outside the tree, since its stand-in for `gh` answers the new read; no view changes, so no shot is committed. The change adds no call of git, so no case that counts git's processes is touched. Four cases that list the calls of a merge one by one, in `chain-pull-request-merge`, `daemon-merge-pull-request` and `watch-merge`, failed on the new read and now list it.

### The cases shown able to fail

The message's quieting, the issues a description closes and the read of the message, each with one part taken out, seen red:

```
agentic mutate src/daemon/quiet-text.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-message.test.ts test/quiet-text.test.ts test/closing-issues.test.ts" <2 pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.6s)
```

```
agentic mutate src/daemon/closing-issues.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-message.test.ts test/quiet-text.test.ts test/closing-issues.test.ts" --replace 'repository: named ?? of ?? repository' 'repository: repository'
red: the cases failed against the mutation (exit 1) (4.7s)
```

```
agentic mutate src/daemon/merge-message.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-message.test.ts test/quiet-text.test.ts test/closing-issues.test.ts" <5 pairs>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (10.9s)
```

The seams, seen red: the message and its body in `github.ts#mergePullRequest`; the message handed on and the end `unread`, in `merge-ask.ts#askMerge` and in `release-merge.ts#delegatedMerge`; and that end as the watch and the press take it.

```
agentic mutate src/daemon/github.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/pull-request.test.ts" <2 pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (407.6s)
```

```
agentic mutate src/daemon/release-merge.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/release-merge.test.ts" <2 pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (41.3s)
```

```
agentic mutate src/daemon/merge-ask.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-ask.test.ts -t #2063" <2 pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1307.9s)
```

```
agentic mutate src/daemon/daemon-pull-request.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-ask.test.ts -t #2063" --replace 'return end.is === "unread" ? failedAs(read, { why: end.why }, "all") : ' 'return '
red: the cases failed against the mutation (exit 1) (797.8s)
```

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-ask.test.ts -t #2063" --replace 'if (end.is === "base" || end.is === "unread")' 'if (end.is === "base")'
red: the cases failed against the mutation (exit 1) (22.3s)
```

The two added cases of `merge-ask.test.ts` passed with each call of `gh` in their stand-in answered 2 s later.

Cases that drive another program:

- none in `apps/desktop/test/merge-message.test.ts`, `quiet-text.test.ts` and `closing-issues.test.ts`, which hand their values in.
- none in `apps/desktop/test/pull-request.test.ts`, `release-merge.test.ts` and `merge-ask.test.ts`, whose cases drive a stand-in for `gh` they wrote and a daemon and a git of their own.
- none in `apps/desktop/test/chain-pull-request-merge.test.ts`, `daemon-merge-pull-request.test.ts`, `watch-merge.test.ts` and `daemon-release-close.test.ts`, whose changed lines are the calls that stand-in noted and what it answers.
- none in the helpers `apps/desktop/test/merge-message-answer.ts`, `chain-run.ts`, `watch-merge-cases.ts`, `bring-up-world.ts`, `release-settle-world.ts`, `screenshots-comments.ts` and `fixtures/sample-gh/gh`, which answer the new read.
