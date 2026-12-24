# Review round 1: 1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second

```aicd
target: 06530364c against origin/release/next
```

`<scratch>` below is the round's scratch directory, and `<scratch>/clone` a clone of the target.

## Findings

### 1. A new work item on an existing branch never opens the pull request of its next part, where the earlier part merged by a squash or a rebase before the work item was made

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/merged-of-branch.ts:78`, `apps/desktop/src/daemon/merged-meanwhile.ts:96`, `apps/desktop/test/merged-of-branch.test.ts:79`, `docs/architecture.md:502`, `docs/architecture.ko.md:502`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1899.test.ts` (case A of `## Probes`); read `apps/desktop/src/daemon/worktrees.ts:313-315`, `apps/desktop/src/shared/protocol-work-item.ts:212`
```

Why it matters: the second *Done when* item of the issue is that a work merged in parts can still open its next pull request. This is such a work, and Owlery opened its pull request before the change.

A person can make a work item on a branch that exists. `createWorktree` then records as the start the commit the branch shares with the base. After a squash or a rebase merge the base holds none of the branch's commits, so that start lies before the first part. The branch's head therefore holds commits of the merged pull request that the start does not hold, and it does not hold the merge commit unless the person took the base in. All three marks say "the branch's own", about a pull request that merged before the work item existed.

The probe made that work item with `createWorktree` after each of GitHub's three merges, committed a second part, and asked `beforeCreate`. After a squash and after a rebase the answer was "the branch's pull request #7 merged, so Owlery opens no other". After a merge commit the create was let through, since the start is then the first part's head. The refusal comes at the last stage, after the round, the gate and the inspection were paid for, and it stores the earlier pull request as merged, which refuses every later start (finding 2).

The cases of S3 give the start by hand, and none gives the start Owlery records for such a branch.

One fact tells this case apart exactly: a pull request that merged before the work item was made is not that work item's. This is not the comparison `frame/grounding.md` *Alternatives dropped* sets aside, which compares the merge with the start of the chain and fails on restarts, on a press and on a merge between two looks. A merge of the work item's own work comes after the work item was made in each of those. The two clocks matter only for a merge within their difference of the creation. The second *chosen* row of `frame/plan.md` *Alternatives considered* and *Scope* item 2 of `frame/design.md` state the marks, so the orchestrator rewrites them with the fix.

```ts
// merged-of-branch.ts: the list asks for one field more.
export const MERGED_FIELDS = "number,url,isCrossRepository,headRefOid,commits,mergeCommit,mergedAt";

// ListedMerged gains, beside `mergeCommit`:
  /** When it merged, in milliseconds. */
  mergedAt: number;

// listedMerged: read `mergedAt` with the other fields, refuse an entry whose time does not read, and return it.
    const at = typeof mergedAt === "string" ? Date.parse(mergedAt) : Number.NaN;
    // add `|| Number.isNaN(at)` to the refusal, and `mergedAt: at` to what is returned

// MergedAsk gains `made: number`, when the work item was made; `ownMerged` takes it with the head and the start.
  const own = listed.filter(({ fromFork, mergedAt }) => !fromFork && mergedAt >= made);

// merged-meanwhile.ts, beforeCreate:
    const { worktree, baseCommit, pullRequest, createdAt } = held.item;
    // ... start: baseCommit, made: createdAt
```

The fix also owes these: a case in `apps/desktop/test/merged-of-branch.test.ts` that takes its start from `createWorktree` on an existing branch after each of the three merges; the stand-in answers that print a merged pull request, which gain the field; the call pinned in `apps/desktop/test/chain-pull-request.test.ts`; the comments of `apps/desktop/src/daemon/merged-of-branch.ts` on the fields and the marks; and the sentence on the marks in both editions of the architecture document, in `## Rule changes`, in `changelog.md` and in `pr.md`. The document's sentence can read: "It takes one for the branch's own merged work where the pull request is this repository's, merged after the work item was made, holds a commit that the branch's head holds and the commit the work item starts from does not, and has no merge commit that the head holds."

```aicd
verdict: fixed 9c786ba48
answer: a merged pull request counts as the work item's own only where it merged after the work item was made, with a case after each of the three kinds of merge.
```

### 2. Where a branch goes on after a merge without the base taken in, the stop names no way on, and taking the base in afterwards does not help

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merged-meanwhile.ts:108`, `apps/desktop/test/chain-merged-by-hand.test.ts:41`, `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/gaps.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1899.test.ts` (case A of `## Probes`, `again` against `baseTakenBeforeFirstTry`); read `apps/desktop/src/daemon/merged-meanwhile.ts:119-133`, `apps/desktop/src/daemon/chain-start-refusal.ts:151`, `apps/desktop/src/daemon/pull-request-find.ts:55-62`
```

Why it matters: a pull request can merge by hand while the work item stands, and the person can then build on in the same branch. The same holds after a revert of the merge and a second try, and after a base whose history was rewritten without the merge. By the frame's marks these read as the branch's own merged work, and finding 1's fix does not reach them, since the merge came after the work item was made.

Whether Owlery opens the next pull request then turns on an act the person is never told of. With the base taken in before the first try, the create is let through. With the first try made before it, the merge is stored, and the same branch with the base taken in is refused with "the work item's pull request #7 merged, so Owlery opens no other". The next start is refused as "no step of its route is left to run", and the look no longer looks for a pull request of the work item. So the one way on is a pull request the person opens on GitHub or with `gh`. The sentence does not say so, and it reads as if nothing were left to open.

The two sentences for a list or a read that failed are sound: "Retry pull request" is offered beside them and asks again, as S5's case shows.

```ts
    throw new Error(`the branch's pull request #${String(found.number)} merged, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand`);
```

`OPENS_NO_OTHER` in `apps/desktop/test/chain-merged-by-hand.test.ts` changes with it. The sentence of a stored pull request at `apps/desktop/src/daemon/merged-meanwhile.ts:131` has the same end state and can take the same words. `gaps.md` *Not done* owes a row, which can read: "A branch that goes on after its pull request merged by a squash or a rebase, and that has not taken the base in, reads as merged work. Owlery stores that merge, so taking the base in afterwards does not let the work item open another."

```aicd
verdict: fixed 65ab02b81
answer: both sentences say that a pull request of commits made after that merge is one to open by hand.
```

### 3. After a stage that failed once it had pushed, the look never finds the pull request a person opens from the branch Owlery pushed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-send.ts:146`, `apps/desktop/src/daemon/pull-request-find.ts:278`, `apps/desktop/test/pull-request-send-head.test.ts:149`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1899.test.ts` (case B of `## Probes`); read `apps/desktop/src/daemon/pull-request-find.ts:95-99`, `apps/desktop/src/daemon/pull-request-find.ts:278-288`
```

Why it matters: this is a regression of what worked before. Where the upstream names another branch, the sending now pushes the local name and leaves the upstream as it was until right before the create. Where the list of the merged ones then fails, the remote holds the head under the local name, and the upstream still names the other branch. The look reads the branch's name on the remote from the upstream first (`pushedAs`), so it searches the open pull requests for the other name.

A person who meets the failed stage and opens the pull request by hand, from the branch Owlery just pushed, has it found by nothing: the work item shows none, its checks and its merge are not followed, and it stays so until another sending gets through. Before the change the upstream was written at the push, and the look found it. The probe shows both: with `beforeCreate` refusing, `pushedAs` gives `person-named` and an open pull request of the local name belongs to no work item. With the create itself failing, which comes after the upstream is written, the same pull request is found.

The late write keeps a name for the retry, and the fix leaves it. The look has to take the second name too. For a branch whose upstream names another, and whose own name also stands as a remote-tracking branch, it asks for the upstream's name first and then for the local one.

```ts
// pull-request-find.ts, beside `pushedAs`: every name the remote holds the branch under, the upstream's first.
export function pushedNames(branch: string, refs: BranchRefs, base: string | null): string[] {
  const own = refs.remotes.some((each) => refs.lines.some((line) => line.split("\t")[0] === `refs/remotes/${each}/${branch}`)) ? [branch] : [];
  const upstream = upstreamOf(branch, refs, base);
  return upstream === null ? own : [...new Set([upstream.name, ...own])];
}

// lookIn:
      const pushed = held.flatMap((each) => {
        const names = pushedNames(each.item.branch ?? "", refs, each.item.baseBranch);
        return names.length === 0 ? [] : [{ each, names }];
      });
      // ...
      const adopted = await Promise.all(pushed.map(({ each, names }) => {
        const one = names.map((name) => belonging(listed, name)).find((found) => found !== null) ?? null;
        return one === null ? false : this.uses.adopt(each, one.url);
      }));
```

`pushedAs` can be written as the first of these names or null, so the rule stands once, and `followHead` in `apps/desktop/src/daemon/daemon-pull-request.ts` keeps reading it. A read of a pull request adopted under the local name goes through `followHead`, which would then rewrite the body by the upstream's name: the fix pass gives it the name the pull request stands on. A case in `apps/desktop/test/pull-request-send-head.test.ts` holds that the name pushed to is found after a refused create, and one in `apps/desktop/test/pull-request-find.test.ts` the order of the two.

```aicd
verdict: fixed d04812d13
answer: the look for a person's pull request takes the upstream's name and then the branch's own, and the body is rewritten by the name the pull request stands on.
```

### 4. The release note, the pull request's text and the plan state things that do not hold in every case

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/changelog.md:10`, `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/changelog.md:12`, `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/pr.md:3`, `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/pr.md:9`, `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/pr.md:11`, `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/frame/plan.md:44`
evidence: executed `git grep -n -F "Each pull request Owlery opens"` and `node scripts/test-in-electron.mjs test/test_tmp_1899.test.ts` (cases B and C of `## Probes`); read `apps/desktop/src/daemon/hand-push.ts:107`, `apps/desktop/src/daemon/pull-request-send.ts:163-165`
```

Why it matters: these sentences become the release note and the pull request's body, and a person decides by them what Owlery still misses.

- `changelog.md:12` says "Two cases stay as they were" and names two. `gaps.md` *Not done* holds more: a push from the Changes tab writes the upstream over, so the pull request that merged from the earlier name is not asked for, and another opens. Case C shows it: after such a push the names asked for are the local one alone. A merged pull request past the 30 newest is another.
- `pr.md:9` says that a push to another name than the upstream's "now writes the upstream later". The push of the Changes tab still writes it at once. It also says "so a retry still knows the first name". Where the create itself fails, the upstream was already written, and the retry asks for the local name alone (case B).
- `pr.md:3`, `pr.md:11`, `changelog.md:10` and `frame/plan.md:44` say "a pull request" or "each pull request Owlery opens". The close of a release opens its own, by no list (`frame/grounding.md` G10).
- `pr.md:11` and `changelog.md:12` say that another opens after a pull request whose merge commit is among the branch's own commits. That holds only where the branch has a commit the base lacks, since GitHub opens no pull request without one.
- `frame/plan.md:44`, which the body copies, says that no path the work is expected to change stands under `screenshots`. `apps/desktop/src/shared/protocol-github.ts` does, and `gaps.md` holds the row for that run.

The search on the words is a sample: a statement of the same facts in other words escapes it. The sentences on the next part, `changelog.md:6` and `pr.md:5`, are finding 1's.

```md
changelog.md:10
Each pull request Owlery opens for a work item costs one more call of the person's `gh`, or two more where the branch's upstream names another branch.

changelog.md:12
These cases stay as they were, and another pull request can open in each. A pull request merges between that question and the opening. Its merge commit is among the branch's own commits, and the branch goes on after it. It is not among the 30 newest merged ones of the branch's name. Or a push from the Changes tab wrote the branch's upstream over, so the name it merged from is no longer known.

pr.md:3, its first sentence
Right before Owlery opens a work item's pull request, it now asks GitHub for the merged pull requests of the branch's name.

pr.md:9
A branch pushed under another name is asked for under both names, as long as its upstream names the other one. Where the chain's stage or "Open pull request" pushes to another name than the upstream's, it now writes the upstream later, right before the pull request is opened or updated. So a retry after a failed push or a failed question still asks for both names. A push from the Changes tab writes the upstream at once, as before, and the other name is then not asked for.

pr.md:11, its first and last sentences
Each pull request Owlery opens for a work item costs one more call of the person's `gh`, or two where the names differ.
One whose merge commit is among the branch's own commits reads as an earlier part, so another opens where the branch goes on after it.

frame/plan.md:44, its second and fourth sentences
Each pull request Owlery opens for a work item costs one more call of the person's `gh`, or two more where the branch was pushed under another name.
One comment of `apps/desktop/src/shared/protocol-github.ts` changes, which stands under `screenshots` of `Check inputs` in `agentory/config.json`, so that run is owed once, and the work item commits no shot.
```

```aicd
verdict: fixed a8b37d7c0
answer: `changelog.md` and the plan's sentences say what the code does.
```

### 5. Three comments name one list of merged pull requests where the sending asks for two

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-open-pull-request.ts:156`, `apps/desktop/src/daemon/daemon-pull-request.ts:268`, `apps/desktop/src/daemon/merged-meanwhile.ts:11`
evidence: executed `git grep -n -E "merged pull requests of the( branch's name|$)" -- apps/desktop/src docs`; read `apps/desktop/src/daemon/pull-request-send.ts:163`
```

Why it matters: *Scope* item 6 has the work state in these comments what is asked before a create, and the next change of the sending is made by them. Each says "the merged pull requests of the branch's name". Where the upstream names another branch, that branch's are listed too, as both editions of the architecture document and `apps/desktop/src/daemon/merged-meanwhile.ts:81` say. The comment in `daemon-pull-request.ts` also lacks a comma, so "where it stores one and lists" reads as if the list were asked only where a pull request is stored, which is the defect the work ends. The command prints a sample, since it searches for the words.

```ts
// daemon-open-pull-request.ts
   * the work item stores one, it reads the stored one again first, and, whether
   * or not it stores one, it then lists the merged pull requests of the
   * branch's name, and of the branch its upstream names where that is another.
   * A merge of the branch's own it finds refuses the press, as
   * a read or a list that fails does

// daemon-pull-request.ts
   * (`shot-links.ts#refuseUnlinked`), and right before it opens one it reads
   * the pull request the work item stores again, where it stores one, and
   * then, whether or not it stores one, lists the merged pull requests of the
   * branch's name, and of the branch its upstream names where that is another,
   * for the branch's own (`merged-meanwhile.ts#MergedMeanwhile.beforeCreate`). It then reads the pull request

// merged-meanwhile.ts
// That last one also lists the merged pull requests of the branch's name, and
// of the branch its upstream names where that is another, and
// which of them is the branch's own is `merged-of-branch.ts`'s to say.
```

`apps/desktop/src/daemon/daemon-pull-request.ts` stands at 990 lines against the limit of 1000, so its comment is rewritten in place.

```aicd
verdict: fixed 53d37e8ed
answer: the three comments are corrected.
```

## Confirmations

What matched: the first *Done when* item holds for a merge during the run. The stage and the press both reach `beforeCreate` as the last call before `gh pr create` (`apps/desktop/src/daemon/pull-request-send.ts:163`), and S1's case makes the push and the merge from inside the round on real git.

What matched: the tests protect the seams the diff touches, the two callers, the names handed over and the late write of the upstream. The build's mutation claims in `trail/phases/phase-1.md` break each of them and run the modules on both sides, so the round broke none again.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` is the work item's pull request as the daemon stores and follows it, and the line it grew by is part of a comment on that.

One subject: `apps/desktop/test/chain-pull-request.test.ts` is the pull request stage of a chain on a running daemon, and the line it grew by pins the arguments of the new list.

The two lines of `case-candidates.mjs --new origin/release/next`:

- `paired`, `chain-merged-by-hand.test.ts:237` with `chain-merged-meanwhile.test.ts:361`: both stand. The first holds the store of a pull request the list found (`readFound`), the second that of the stored one read again (`read`). They are two methods with two guards, and the build's mutants of the first fail in the first file.
- `unreached`, the export `GH_CALLS` of `chain-run.ts`: it stands. The change adds one member to it, and the types `GhKind` and `callKind` in the same file are built from it. That no other file imports it was so before.

The limits of the list hold for a name shared by many pull requests. On this repository the name `release/next` gave nine merged pull requests and 50 kB in under a second. A branch's own first commits are among the 100 listed of each, so a longer pull request is still told.

A pull request that merged into another base than the work item's counts as the branch's own. The third *chosen* row of `frame/plan.md` decides that, and it agrees with how the look takes an open one.

## Nits

| What differs | Location |
|---|---|
| The plan says that no file of `test:app` is expected to change, and `apps/desktop/test/open-pull-request-view.test.ts` changed, as the phase record says | `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| The screenshots of the window after the comment in `apps/desktop/src/shared/protocol-github.ts` | `gaps.md` *Not verified* | the orchestrator, by `pnpm run screenshots` |
| What `gh pr list` gives as the merge commit of a pull request that GitHub marks merged after a push straight onto the base; no such pull request was read | `gaps.md` *Not done*, the second item | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1899.test.ts` in `<scratch>/clone/apps/desktop`, case A: `createWorktree` with `branch: "feat"` and `base: "main"` after `feat`'s two commits merged as #7, a further commit, then `MergedMeanwhile.beforeCreate` | After a squash and after a rebase: refused, "the branch's pull request #7 merged, so Owlery opens no other"; asked again with the base merged in: refused for the stored one; with the base merged in before the first try: let through. After a merge commit: let through each time |
| The same run, case B: `sendHead` on a branch whose upstream names `person-named` and holds the records, with `beforeCreate` refusing, then with `gh pr create` failing; after each, `pushedAs` and `belonging` with one open pull request listed on the local name | After the refusal the head stood on the remote under the local name, `pushedAs` gave `person-named` and no pull request belonged. After the failed create `pushedAs` gave the local name and the pull request belonged |
| The same run, case C: `sendHead` refused, then `pushWorkItem`, then `sendHead` again, on such a branch | The names asked for were the local one and `person-named`, and after the push the local one alone |
| `gh pr list --head release/next --state merged --json number,url,isCrossRepository,headRefOid,commits,mergeCommit` | Exit 0 in 0.8 s, nine pull requests, 49,816 bytes |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root "$PWD"` on the committed tree, before this record | Exit 0. It named this round's record, the gate record and the inspection as not yet there |
