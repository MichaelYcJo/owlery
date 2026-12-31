# Review round 1: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: f0d32028eead126de13aee884fbaac2a277ed18f against origin/release/next
```

The round covers phase 1 alone, issue #2194. The base is `origin/release/next` at ce19a4626, which the target has merged in.

## Findings

### 1. The removal's answer says something false of a release whose pull request was closed, and of one GitHub is about to merge after a restart

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/release-removal.ts:43`, `apps/desktop/src/daemon/daemon-release-close.ts:308`, `apps/desktop/test/release-removal.test.ts:50`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md:21`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_publish.test.ts test/test_tmp_removal.test.ts -t PROBE`
```

Why it matters: the answer is the last thing Owlery says of that release, and the person decides by it whether `main` still moves. H1 gives the sentence "does not know whether it merged" to a release whose merge GitHub was asked for "with no answer read yet", and the sentence with the number to one "with an open pull request". The target breaks both.

- **A pull request closed without a merge.** GitHub took Owlery's merge, and the person then closed the pull request to stop it. Owlery read that: the row says "The release's pull request #91 was closed without a merge, so the close stopped". The removal pressed then answers "Owlery asked GitHub to merge release 0.8.0 into main and does not know whether GitHub did. [...] close it there to stop that." `MergeCalls.mayMerge` (`apps/desktop/src/daemon/merge-end.ts:140`) still counts the call GitHub took, since a read that finds the pull request closed drops only the unread end. Where no merge was asked, a closed pull request gets "To publish the release, merge it there", which GitHub refuses until it is reopened (read, `release-removal.ts:44`).
- **A merge GitHub took before the daemon started again.** The stored sentence, which the row still shows, says "GitHub took Owlery's merge and holds the pull request open, as where a merge queue merges it later". The removal pressed before the next daemon's first read answers "Owlery does not merge or tag release 0.8.0 any more. Its pull request #91 into main stays on GitHub". GitHub may then merge it into `main`, and nothing told the person to close it. `gaps.md` *Not done* leaves this because keeping it "changes the form of `releases.json`". It does not: `close.says` is stored already, and `merge-end.ts#askedBefore` reads exactly those sentences.

The fix reads what the store holds. `liftedBy` reads `release` only while the last read found the release's pull request closed (`daemon-release-close.ts:690`; `hold` and `reopened` replace it). What the fix leaves is a daemon that ended during the call itself, or whose later read failed and put another sentence in its place: no sentence of the merge stands then, and the row of `gaps.md` narrows to that.

```ts
// apps/desktop/src/daemon/daemon-release-close.ts, in `dropped`; `askedBefore` joins the import from "./merge-end"
return this.uses.releases.releases().flatMap((release) => (release.repositoryId === repositoryId && release.state !== "closed" ? [leftSays(release, this.calls.mayMerge(release.close?.pullRequest?.url ?? "") || askedBefore(release.close?.says ?? ""))] : []));

// apps/desktop/src/daemon/release-removal.ts, in `leftSays`, between the line of `merged` and the line of `mayMerge`
if (pull !== null && close?.liftedBy === "release") return `Owlery does not merge or tag release ${version} any more. Its pull request #${String(pull.number)} into ${defaultBranch} was closed without a merge: ${pull.url}. To publish the release, reopen it and merge it there, and push the tag ${tag} on its merge commit.`;

// apps/desktop/test/release-removal.test.ts, in "what a removal says of a release it leaves"
it("says of one whose pull request was closed that it was, also where GitHub had taken its merge", () => {
  const closed = left("closing", { liftedBy: "release" });
  expect(closed).toContain("#92 into main was closed without a merge");
  expect(left("closing", { liftedBy: "release" }, true)).toBe(closed);
});
// and in apps/desktop/test/daemon-release-removal.test.ts a case beside the one of H1: the daemon closes once the
// release says TOOK_SAYS, `hold-view` holds the next daemon's first read, and the removal gives the sentence of H1.
```

```aicd
verdict: fixed 475f1bcd1
answer: `leftSays` reads the release's stored close. Where the last read found the pull request closed (`liftedBy` reads `release`), the answer says that it was closed without a merge and that the person reopens it, whatever was asked before. Where the stored sentence is one of a merge Owlery asked for (`merge-end.ts#askedBefore`), the answer is the one of an unknown merge, also in a daemon that started again. The paste-ready fix was not taken as it stood in one point: the same stored sentences can also be of a merge of the release's settle, so the answer no longer says that Owlery asked GitHub to merge the release, only that it does not know whether GitHub did. H1 of the frame, the changelog and the row of `gaps.md` *Not done* follow; the row's reason about `releases.json` is gone. Two breaks of the fix, `liftedBy` unread and `askedBefore` left out, each turned its cases red. What stays: a pull request closed during Owlery's own call of the merge reads as open until the next read of the close, two minutes later at most. Cases that drive another program: `apps/desktop/test/daemon-release-removal.test.ts` "says that it does not know whether GitHub merged the release": the press stands on the stored sentence, shown reached by the wait on the release's `says`; "says so too where the daemon started again since": the first daemon's close stands on the stored sentence, shown reached by the same wait; the press stands on the next daemon's first read of the pull request being held, shown reached by `w.held("view")`; the read of the calls stands on the read's end, shown reached by `readEnded`; "says that the pull request was closed where the person closed it": the press stands on the daemon having read it closed, shown reached by the wait on `liftedBy`; none in `apps/desktop/test/release-removal.test.ts`: units called in the case's process.
```

### 2. The changelog and the rule say that Owlery writes nothing for a release after the removal, and a draft release is published after it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md:5`, `docs/architecture.md:700`, `docs/architecture.ko.md:700`, `apps/desktop/src/shared/protocol.ts:119`, `apps/desktop/src/daemon/daemon-publish-draft.ts:126`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_publish.test.ts test/test_tmp_removal.test.ts -t PROBE`, `git grep -n -o -E "makes no write for a release of a repository it no longer keeps|each thing it does on GitHub for a release|starts no other write for one" -- docs apps/desktop/src agentory/threads/1798667263-a-persons-act-holds-while-owlery-works`
```

Why it matters: the changelog says "Now Owlery looks right before each thing it does on GitHub for a release, and does nothing more from the moment you press "Remove"". The rule opens "Owlery makes no write for a release of a repository it no longer keeps or whose removal has begun", and the protocol says that from the press on it "starts no other write for one". A person who pressed "Publish" on a draft release and then "Remove" gets the answer that the repository is removed, and `gh release edit v0.7.0 --draft=false --latest` starts after that answer. `daemon-publish-draft.ts:126` runs it with no `starts`. A published release has told its watchers and started the workflows that wait for it, so it cannot be taken back whole.

`frame/grounding.md` *The class, act by act* leaves this pairing on purpose: "both are the person's words, and the earlier one is carried out". That ground holds for the act, so this finding is of the sentences. They claim the act is held. The body of the rule names the writes it covers and does not say that this one is not among them. The search is a sample: a statement in other words escapes it, and the printed line of `frame/design.md:76` quotes the rule and follows it.

The other way is to hold the publish: give the `runProcess` at line 126 a `starts` that refuses where `ReleaseRemovals.stands` does not hold. Then the three sentences are true as they stand, and the pairing's row in the grounding changes. The orchestrator chooses.

```md
<!-- changelog.md, in place of the sentence "Now Owlery looks right before each thing ..." -->
Now Owlery looks right before each step of opening, settling and closing a release, and starts no further one from the moment you press "Remove". A draft release you told it to publish before that is still published.

<!-- docs/architecture.md, after "... and a hand-over for a release looks once its turn has come." -->
The publish of a draft release that a person pressed before the removal is that person's own act, and goes on.

<!-- docs/architecture.ko.md, after "... 릴리스의 작업을 넘기는 일은 제 차례가 왔을 때 봅니다." -->
제거하기 전에 사람이 누른 초안 릴리스의 공개는 그 사람 자신의 행위라서 그대로 이어집니다.

<!-- apps/desktop/src/shared/protocol.ts:119, in place of "it starts no other write for one" -->
it starts no other write of its opening, its settle or its close
```

```aicd
verdict: fixed 8054cc1b2
answer: The act stays and the sentences change, as the orchestrator chose. The rule now opens with what is held, that Owlery opens, settles, merges and tags no release of such a repository, and says that it does not hold the publish of a draft release the person pressed before; both editions, the statement in the frame's `## Rule changes`, the changelog and `protocol.ts` say the same. The words are "can still be carried out" and not "goes on", since a press whose turn comes only after the removal is refused (`daemon-publish-draft.ts#readRelease`). The heads of `release-removal.ts` and `daemon-repositories.ts#removeRepository` claimed the same and are corrected. The changelog's title and issue line named two issues that phase 1 does not deliver, and now name this one. The removal's answer does not name such a publish, since that takes a read of the presses under way and not a clause. The command of the evidence line prints only this record.
```

### 3. The case of a signing program that hangs fails where the program starts two seconds late

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-release-removal.test.ts:211`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_publish.test.ts test/test_tmp_removal.test.ts -t PROBE`
```

Why it matters: the case "is refused while the person's signing program holds the tag" gives the signature a limit of 2 seconds, counted from before git starts, and waits for the file the program writes when it starts. The program has to start, and the removal has to arrive, within those 2 seconds. With `sleep 2` before the `touch`, the limit kills the program before it wrote the file, the next try is not due while the case's clock stands still, and the case runs out after 30 s. That is a failure of the machine's speed and not of the change, on a suite that runs beside others. The phase record's "The waits hold on a slow machine" slowed the held `gh` and `git`, and not this program.

The merge that hangs, in the case before it, has 4 seconds for the same two steps, so it keeps about 2 with a call of `gh` that is 2 seconds late. The phase record reports that run as passed.

```ts
    // The limit holds from before git starts, so it leaves the program and the press the time they take on a loaded machine.
    const run = await w.start({ commitLimitMs: 6000 });
```

```aicd
verdict: fixed 086578a22
answer: The limit is 6,000 ms, with the reason beside it. A copy of the case with `sleep 2` before the program's `touch` passed, together with the hanging merge and the two new cases of finding 1. The one other limit my cases set is the hanging merge's 4,000 ms, which each call of `gh` gets for itself, so a call 2 s late keeps the other 2; it stays. The three nits of the frame are set in 919e9df8d. Cases that drive another program: `apps/desktop/test/daemon-release-removal.test.ts` "is refused while the person's signing program holds the tag": the press stands on the program having started, shown reached by the wait on the file it writes, within a limit of 6 s from before git starts; the press again stands on the signature's end, shown reached by `removedAtLast`, which presses until it is carried out; the reads of the tag stand on that answer.
```

## Confirmations

What matched: whether the change does what the issue asks. The round listed the writes of a release from the code and not from the phase record, and read what each asks right before its process starts. The merge of the release's and of the settle's pull request asks `begins` after its last read of GitHub (`release-merge.ts:123`), and the note stands over the read of the environment, the call and the read after it. The making and the push of the tag ask `begins` once for both (`release-close-github.ts:237`). The push of the settle's branch, the opening of the settle's and of the release's pull request, the rename of the milestone, and in an opening and a take-on the push of the branch, the make and the change of a milestone, and the move of an issue ask `starts` in `github.ts:197`, one line before the spawn with nothing awaited between. The hand-over asks once its turn has come. No retry, queue or second process stands between a look and a start. The round looked at a removal before the merge, with the settle setting on and off; between the merge and the tag; behind another change of the daemon; twice at once; and followed at once by an addition of the same folder, which takes id 2 while the read of id 1 merges nothing. The publish of a draft is the one write of a release that asks nothing, which finding 2 takes.

What matched: whether what worked before still works. Each note is taken away in a `finally` (`release-merge.ts:140`, `release-close-github.ts:246`), and `removal` ends in the `finally` of the queue's step, also where the daemon closed. Each process under a note has a limit that ends its group: a merge ends within about 4 minutes, its call and up to three reads of 60 s each, and a tag within about 7, a read of the setting, the signature's 5 minutes and the push. So the ten minutes the refusal names hold, and no removal stays refused. A removal refused on its own ground leaves the release going on. The marks live in memory alone. A daemon that ends takes the removal it had queued with it, the repository stays, and the next daemon's close reads only releases of a repository it keeps.

What matched: whether the tests protect the change. The phase record claims a break for each seam but two, and the round read those claims against the diff. The round ran those two: the mark set at the removal's turn and not at its press, and the note of a merge ended before the read after it. Each turned a case red.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is named to be judged.

`apps/desktop/test/daemon-releases.test.ts` stands at 981 lines of the 1,000 that `scripts/file-sizes.mjs` allows. The next case of an opening or a take-on needs the file cut first, for which the take-on's `describe` stands on a helper of its own.

One subject: `apps/desktop/src/daemon/daemon-release-close.ts` holds the read of a release's close and the look each of its writes asks; which writes and removals exclude each other, and the sentences, went to `release-removal.ts`.

One subject: `apps/desktop/src/daemon/github.ts` holds the run of a command for GitHub and the calls of `gh`, and the five lines the change added are one option of that run.

One subject: `apps/desktop/test/daemon-releases.test.ts` holds the presses that open a release or give it more issues, and the cases added are a removal during those presses.

Cases that drive another program:

- `apps/desktop/test/daemon-release-removal.test.ts` "has Owlery ask for no merge of the release and make no tag", "has Owlery ask for no merge from the press on", "leaves the close going on": the press at the held read of the base stands on that call having come, shown reached by the wait on `w.held("again")`; the reads of the calls and of the remote stand on the end of the close's read, shown reached by `readEnded` or by the release read `closed`; in the second, the let-go stands on the daemon having the press, shown reached by the answer to the `setRepository` sent after it.
- `apps/desktop/test/daemon-release-removal.test.ts` "makes and pushes no tag of a release it had merged", "before the push of the settle's branch" and "during the push of the settle's branch", "opens no pull request of the release", "goes for the setting that settles releases too": the press stands on the held git or the held list, shown reached by `held.waiting()` or `w.held("list")`; the reads after it stand on the end of the read, shown reached by `readEnded`.
- `apps/desktop/test/daemon-release-removal.test.ts` "is refused during the merge of", "is refused during the push of the tag", "is carried out once the limit of a merge that hangs has ended it": the press stands on the held call, shown reached by `w.held("merge")` or `held.waiting()`; the press again stands on the write's end, shown reached by the release read `closed` or by `removedAtLast`, which presses until it is carried out.
- `apps/desktop/test/daemon-release-removal.test.ts` "is refused while the person's signing program holds the tag": the press stands on the program having started within the limit of 2 s, shown reached by nothing: finding 3.
- `apps/desktop/test/daemon-release-removal.test.ts` "says that it does not know whether GitHub merged the release", "stops the settler's session and removes its worktree", "begins no judgment at a read that was under way": the press stands on the stored sentence, on the adapter's start or on the held list, shown reached by the wait on each; the reads after it stand on the worktree's removal or the read's end, shown reached by the wait on the count and by `readEnded`.
- `apps/desktop/test/daemon-releases.test.ts` "opens no release where it came while the press was read", "pushes no branch where it came while the opening fetched", "runs no step after the push", "hands no issue over where it was pressed", and the two of a take-on: the removal stands on the gated list, the held fetch, the push the remote's hook holds, the call of the hand-over or the gated read, shown reached by the wait on each; the reads after it stand on the answers, which each case waits for. The held fetch is told by `fetch --no-tags` as its first two words, which the opening's fetch alone starts with in that daemon: a base's fetch starts with `fetch --quiet`, and the world's own sets no such option.
- `apps/desktop/test/daemon-release-number.test.ts` "renames nothing where the person removed the repository": the removal stands on the held read of the milestone, shown reached by `gh.held()`; the reads after it stand on the close's read, which the case awaits.
- `apps/desktop/test/release-gh.ts` and `apps/desktop/test/release-settle-world.ts`: a held or gated call notes itself before it waits, and the case reads that note.
- none in `apps/desktop/test/release-removal.test.ts`, `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/release-signature-tries.test.ts`, `apps/desktop/test/changes-named.test.ts`, `apps/desktop/test/daemon-release-close.test.ts`: units called in the case's process; `apps/desktop/test/release-merge.test.ts`, `apps/desktop/test/release-close-github.test.ts`: calls that return once the stand-in for `gh` or git has ended.

## Nits

| What differs | Location |
|---|---|
| S1, S3, S4 and S6 name `daemon-release-close.test.ts`, `daemon-release-settle.test.ts`, `daemon-release-settle-judgment.test.ts` and a pane that outlives the wait; the cases stand in `daemon-release-removal.test.ts`, and S4's refuses over a work item the message does not name | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md` *User scenarios & acceptance* |
| The row "null where the merge waits, what the store held at the read's start" reads `stands`, and the build rewrote that sentence | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md` *R2 What a release's close looks at before it writes* |
| *Scope* item 1 lists the writes that take the look and leaves out a take-on of issues, which the build and the rule hold too | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a removal during the close of a release holds against GitHub itself, whose merge queue and tag workflows no run of the round reached | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator, at the next release Owlery closes |
| The suite, the lint and the typecheck at the target: `unverified`, as `gaps.md` says | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |
| When `user-flow.md` is owed: the frame's *User flow* names the removal of a repository whose release closes, phase 1 is a pull request of its own, and no such file stands at the target | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md` *User flow* | the orchestrator, before the inspector |

## Probes

`-t PROBE` below runs the round's own cases, appended to copies of `daemon-publish-draft.test.ts` and `daemon-release-removal.test.ts` named `test_tmp_publish.test.ts` and `test_tmp_removal.test.ts` in the clone. All ran in one call of `node scripts/test-in-electron.mjs`, in `apps/desktop`.

| Command | Result |
|---|---|
| `-t PROBE`, a publish of the draft `v0.7.0` held at its read of the releases, the repository removed, the read let go | The removal answered `done` with no repository kept and no call of `gh release`; then `gh release edit v0.7.0 --draft=false --latest --notes-file -` ran, answered `draftReleasePublished` |
| `-t PROBE`, `accept-91`, then `closed-91`, then the removal | The row: "closed without a merge, so the close stopped". The removal: "does not know whether GitHub did [...] close it there to stop that" |
| `-t PROBE`, `accept-91`, the daemon closed, the next one held at its first `pr view`, then the removal | The row: "GitHub took Owlery's merge and holds the pull request open". The removal: "does not merge or tag release 0.8.0 any more. Its pull request #91 into main stays on GitHub" |
| `-t PROBE`, the signing case with `sleep 2` before the program's `touch` | Failed: timed out after 30000 ms waiting for the program's file |
| `-t PROBE`, the removal at the last read before the merge, the same folder added at once, the read let go | Repository id 2, no `pr merge`, `main` unmoved, no tag, the release still `closing` under id 1 |
| `-t PROBE`, the case the frame leaves out: GitHub took the merge, the removal, GitHub merges, the next daemon starts | No tag on the remote or in the clone |
| `-t PROBE`, two removals at once behind a held change, each naming no work item | Both refused with their own ground, `stands(1)` true after them, and the release closed |
| `node scripts/test-in-electron.mjs test/daemon-release-removal.test.ts` with `removal` begun at the step's turn in `daemon-repositories.ts` and not at the press | 1 failed, 16 passed: "has Owlery ask for no merge from the press on, while the removal still waits for its turn of the daemon's changes (S1)" |
| `node scripts/test-in-electron.mjs test/release-merge.test.ts test/daemon-release-removal.test.ts` with the note of the merge ended right after its call in `release-merge.ts` and not after the read that follows | 1 failed, 35 passed: "ends what it began for the merge once the read after the call has answered, and also where the merge or that read failed (#2194)" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `daemon-release-close.ts` (811), `github.ts` (970) and `daemon-releases.test.ts` (981) |
