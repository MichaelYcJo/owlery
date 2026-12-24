# Review round 2: 1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second

```aicd
target: 8ca74be8d, fixes 06530364c..8ca74be8d
```

`<scratch>` below is the round's scratch directory, and `<scratch>/clone` a clone of the target.

## Findings

### 1. The look follows a colleague's pull request as the work item's, where the colleague's branch has the work item's local name and the person pushed theirs under another

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-find.ts:97`, `apps/desktop/src/daemon/pull-request-find.ts:281`, `apps/desktop/test/pull-request-find.test.ts:200`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1899b.test.ts` (`## Probes`); read `apps/desktop/src/daemon/daemon-pull-request.ts:802-835`, `apps/desktop/src/daemon/chain-start-refusal.ts:151`
regression: round-1#3
recurs: round-1#3
```

Why it matters: the unit is `pushedAs`, with `lookIn` that calls it, which `bce972113` changed. The frame's *Scope* item 4 has the look take the upstream's name and then the branch's own. The fix takes the own name wherever the clone holds a remote-tracking branch of it, and nothing asks whose branch that is. The defect comes from the paste-ready fix of round 1, which had the same condition.

A person pushes a branch under another name most of all where its own name is taken on the remote. After a fetch the clone holds the colleague's branch of that name, so `pushedAs` now gives both names. Until the person opens their own pull request, the look finds the colleague's under the second name and adopts it. The probe shows it on real git: the names are `person-named` and `feat/greet`, and pull request #3, whose head is the colleague's commit, is adopted. Before the fix the upstream's name alone was read, and nothing was adopted.

The work item then shows the colleague's pull request with its checks and comments. The look stops, since an open one is stored, so the person's own is never found. Once the colleague's merges, every start of the work item is refused as merged work. The body is not rewritten and no merge is asked, since both ask for the branch's own head.

The mark that tells the two apart is the one the upstream's name is already held to (#1473): the remote-tracking branch holds the work item's own `routing.md`. A stage pushes the cleared head, which holds it, so round 1's case stays found. A branch with no upstream taken keeps today's reading.

```ts
// pull-request-find.ts, BranchRefs: beside `recorded`, stated in its comment.
  /** The branches among `recorded` whose own name's remote-tracking branch, on the upstream's remote, holds the work item's `routing.md` too, as a stage's push leaves it, and a stranger's branch of the name does not. */
  recordedOwn: ReadonlySet<string>;

// branchRefs: ask `cat-file -e` for `refs/remotes/<remote>/<branch>:<the routing.md's path>` as well, where the upstream's holds the record, and collect those branches.

// pushedAs:
  const upstream = upstreamOf(branch, refs, base);
  const own = refs.remotes.some((each) => refs.lines.some((line) => line.split("\t")[0] === `refs/remotes/${each}/${branch}`));
  if (upstream === null) return own ? [branch] : [];
  return upstream.name === branch || !refs.recordedOwn.has(branch) ? [upstream.name] : [upstream.name, branch];
```

The fix also owes: the comments of `pushedAs` and `branchRefs`, which count the reads of git; a case on real git with a stranger's branch of the local name, beside the case of the refused create in `apps/desktop/test/pull-request-send-head.test.ts`; the `BranchRefs` built by hand in `apps/desktop/test/pull-request-find.test.ts`; and the added sentence of both editions of the architecture document and of `## Rule changes`, which can read "Where the remote holds the branch under both names, and the branch of its own name holds the work item's `routing.md` too, the upstream's is looked for first, and then the branch's own where the first gave none."

```aicd
verdict: fixed 6dd2dbabe
answer: the look takes the branch's own name only where the remote's branch of that name holds the work item's `routing.md`.
```

### 2. The pull request's text still says that every next part opens its own pull request

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/pr.md:5`
evidence: executed `git grep -n -E "next part" -- agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/pr.md agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/changelog.md`; read `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/gaps.md` *Not done*
reopens: round-1#4
```

Why it matters: the close of round 1's finding 4 does not hold for this sentence. `pr.md:5` ends with "So the next part of a work merged in parts still opens its own pull request." A next part built in the same work item, on a branch that has not taken the merge in, does not: Owlery stops and leaves that pull request to the person. `pr.md:3` says as much in the paragraph before, and `gaps.md` has the row, so the body contradicts itself on the issue's second *Done when* item. `changelog.md:6` opens with the same words and then names the branches that do, so it holds with them.

```md
So the next part of a work merged in parts still opens its own pull request, where its branch took that merge in or its work item was made after it.
```

```aicd
verdict: fixed bc04b8da1
answer: the sentence names the two cases in which the next part opens its own pull request.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a pull request that merged before the work item was made is passed over (`apps/desktop/src/daemon/merged-of-branch.ts:76`), with the start `createWorktree` records after each of the three merges. The time compared does not move: `createdAt` is written once, when the store takes the work item (`apps/desktop/src/daemon/repositories.ts:557`), an archive and a restore keep it, and a store of an earlier build is read with its own (`apps/desktop/src/daemon/repositories.ts:760`). A change of the stored start does not reach it. A time that is missing, null or does not parse refuses the list, so nothing opens. A folder or a branch taken into a work item after its whole work merged opens one as before, which `gaps.md` and `changelog.md` say.

```aicd
confirms: round-1#2
```
What holds: both sentences name the pull request opened by hand as the way on, which works on GitHub whatever the store holds, and the cases pin them.

```aicd
confirms: round-1#3
```
What holds: after a refused create the look finds a pull request under either name. The one of the upstream's name goes first where both have one, a fork's is passed over under each (`belonging`), and a closed one is in no list. `followCleared` rewrites the body by the list that holds the pull request followed. What the second name lets in is finding 1.

```aicd
confirms: round-1#5
```
What holds: the three comments name both lists, and that of `daemon-pull-request.ts` says the lists are asked whether or not one is stored.

What matched: the order of the push, the upstream's write and the create holds where any of them fails. A failed push or question leaves the upstream, so both names are asked for again. A failed write comes before the create, so none opened. After a failed create the upstream names the branch pushed, whose open and merged pull requests the retry lists.

What matched: the tests hold the seams of the fix diff that the round broke, the work item's time handed to the test and the names handed to the rewrite.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` is the work item's pull request as the daemon stores and follows it, and the lines it grew by are comments on that.

One subject: `apps/desktop/test/chain-pull-request.test.ts` is the pull request stage of a chain on a running daemon, and it grew by the pinned arguments of the new list.

The two lines of `case-candidates.mjs --new origin/release/next` stand as in round 1: the `paired` cases hold two methods, `readFound` and `read`, each with its own guard, and `GH_CALLS` is read by the types of its own file.

The other sentences of `pr.md` and `changelog.md` hold against the code.

## Nits

| What differs | Location |
|---|---|
| The row on a branch that goes on after its merge names "a squash or a rebase" alone. For a work item made before the merge, a merge commit gives the same result, as the S1 case of `apps/desktop/test/merged-of-branch.test.ts` shows for each of the three. It can read "after its pull request merged, and that has not taken the base in" | `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | `gaps.md` *Not verified* | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1899b.test.ts` in `<scratch>/clone/apps/desktop`: a cleared branch `feat/greet` pushed as `person-named`, its upstream, with a stranger's commit pushed as `feat/greet` and fetched; then `PullRequestFind.look` with `branchRefs` and one open pull request, #3, listed on `feat/greet` | `pushedAs` gave `person-named` and `feat/greet`, and the look adopted #3 |
| `agentic mutate apps/desktop/src/daemon/merged-meanwhile.ts --replace 'made: createdAt' 'made: 0'`, with the case of S3, S4 and S9 in `chain-merged-by-hand.test.ts` | Red: that case failed |
| `agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'branches: [first, ...others]' 'branches: [first]'`, with the case of round 1's finding 3 in `chain-merged-by-hand.test.ts` | Red: that case failed |
