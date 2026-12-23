# Review round 2: 1798021898-an-archived-issue-is-not-offered-again

```aicd
target: 5f931618d, fixes 44cf44cf5..5f931618d
```

The range holds a merge of the base at 633f055f8, which git made with no resolution of its own. This round reviewed the branch's own commits and read the work item against the merged tree. The words **store**, **earlier store** and **stored branch** are those of `trail/rounds/round-1.md`.

## Findings

### 1. The equal shares read a repository with many earlier stores up to six times slower once other repositories have one, so the limit cuts it sooner

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/archived-issue.ts:30`, `apps/desktop/src/daemon/archived-issue.ts:172`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md:54`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`
regression: round-1#2
recurs: round-1#2
```

Why it matters: the unit is `archivedIssues`, which both findings share. H2 of `frame/design.md` gives git five seconds for all earlier stores together. The fix split sixteen readers equally between the repositories for the whole read, so that one that hangs holds up no other. The defect comes from that split: a reader whose own repository is done early ends, and its place is given to nobody. A person with many stores in one repository and one store in each of a few others then reads the many with two readers, or with one from nine repositories on, where the replaced code gave them eight.

The probe read the same stores with the code at 44cf44cf5 and at the target, each twice in turn, at a load average of 6 on 12 cores:

| Stores of one repository, and others with one each | 44cf44cf5 | The target |
|---|---|---|
| 300, and none | 993 and 745 ms | 682 and 660 ms |
| 300, and 1 | 1,027 and 757 ms | 990 and 717 ms |
| 300, and 4 | 856 and 865 ms | 1,541 and 1,513 ms |
| 300, and 7 | 710 and 721 ms | 2,334 and 2,044 ms |
| 150, and 15 | 424 and 330 ms | 2,203 and 1,894 ms |

None was cut on that machine. The start after an update or a restart of the Mac is a loaded one: round 1 measured the 300 at 3,935 ms with eight readers at a load of 22, and `frame/grounding.md` F7 measured 50 stores one after another at 2,262 ms at a load of 12. At F7's figure one reader passes the limit at about 110 stores. The stores past it are the same ones at each start, and their rows offer "Hand over" again.

The sentence of H2 that a repository whose git does not answer "holds up the reads of its own stores alone" is false for the same reason: it takes half the readers of a second one for the whole read. The comment on `AT_ONCE` says "holds up no store of another", which is false in the same way.

The snippet keeps what the shares handle: each repository keeps its own readers until its own queue is empty, so one that hangs takes none of them. It adds that a reader with nothing left of its own helps the repository that has answered most. One that goes to a repository that hangs is lost, and costs no other its share. The fix owes a case with one repository of many stores beside several of one, which counts the gits that run at once for the first after the others are done.

```ts
/** How many stores are read at once over all repositories, each with one git at a time. Each repository has an equal share of the readers, and one where there are more repositories than this, and keeps it while it has a store no reader took. A reader whose repository has none left then helps another. So a repository whose git does not answer keeps no other from its own share. */
const AT_ONCE = 16;

  // in `archivedIssues`, in place of `reader` and the `Promise.all`:
  /** How many stores of each repository were read to their end. */
  const answered = new Map<string, number>();
  /** The repository a reader with nothing left of its own helps: of those with a store no reader took, the one that has answered most. */
  const toHelp = (): string | undefined => [...queues].filter(([, queue]) => queue.length > 0).sort(([a], [b]) => (answered.get(b) ?? 0) - (answered.get(a) ?? 0))[0]?.[0];
  const reader = async (own: string): Promise<void> => {
    for (let repo: string | undefined = own; repo !== undefined; repo = queues.get(own)?.length ? own : toHelp()) {
      const at = queues.get(repo)?.shift();
      if (at === undefined) continue;
      issues[at] = await issueOf(stores[at] as EarlierStore, signal).catch(() => {
        if (signal.aborted) cut += 1;
        return null;
      });
      if (!signal.aborted) answered.set(repo, (answered.get(repo) ?? 0) + 1);
    }
  };
  await Promise.all([...queues].flatMap(([repo, queue]) => Array.from({ length: Math.min(share, queue.length) }, () => reader(repo))));
```

```text
frame/design.md, H2: A repository whose git does not answer keeps no other repository from its own share of the reads.
```

```aicd
verdict: fixed 1a0f0d815
answer: The rule: each repository keeps its share, filled first, and a place the shares leave free goes to the stores left of the repository that answered last, up to sixteen reads at once. The snippet does not spin, since nothing waits between the choice of a queue and the take from it, but it was not taken: before any repository with stores left has answered, its helpers go to the first one in order, and to the one with the most answers after that one stopped answering, so all of them can be lost to a hanging one. Here a place goes to no repository that has answered nothing, and stays free until one answers. Helpers can still be lost to a repository that hangs just after it was the last to answer, and each other one keeps its share. The replaced lines handled the shares, their refill, more repositories than places, the place of each issue and the count of the cut reads; each is kept. The paths of `archivedIssues`, each with its case: no store, a git that fails at the folder or the commit, and each issue in its place (A8); a git that fails on the files, not counted as cut (new); the limit at each of three git commands; a share beside a hanging repository, one store in each of more repositories than places, and a share refilled while more hang than there are places ("is read for each repository beside one whose git does not answer"); the free places, one repository of many stores beside four of one and one that hangs (new, "is read for the many stores of one repository in the places the others leave free"), which counts 14 reads and 2. The last is red against e74fc7987, and seven breaks of the choice, the shares, the bound, the refill, the count and the wait are red.
location: `apps/desktop/src/daemon/archived-issue.ts`, `apps/desktop/test/archived-issue.test.ts`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md`
```

### 2. In two states an earlier store hides an issue that has no work item, and the changelog names neither

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/archived-issue.ts:126`, `apps/desktop/src/daemon/archived-issue.ts:159`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md:54`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md:6`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, executed `git grep -n -e "in these states" -e "earlier name again" -- apps/desktop/src/daemon/archived-issue.ts docs agentory`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `issueOf`, which both findings share. H2 lets the stored branch find the directory first. The fix does so, and with it a state that the replaced code read rightly now reads wrongly. A person renames the archived work item of #7 with its branch, to a name an earlier work item bore. Owlery gives that name, since it numbers a name only while a branch bears it, and the earlier work item's branch is deleted. The archived commit still holds that work item's directory, whose `routing.md` names the branch and whose issue is #8. The probe read #7 with the code at 44cf44cf5 and reads #8 at the target.

The second state is the one H2 names: the worktree stood on another work item's branch, which was deleted since. The probe read #8 there too, for a work item made from no such issue. H2 and the docstring name it. The close of round 1's finding 1 claimed that the changelog states both cases left; `changelog.md:6` states the rename whose earlier name stands again, and not this one.

In both states the row shows no "Hand over" for #8 and Owlery refuses a press for it, though no work item of the release was made from it. A build that waits for #8 also takes the archived work item for #8's, so it can start on that work item's merged pull request. The changelog tells the person only of states in which the row still offers a press, so nothing says why #8 is missing or what helps. Deleting the archived work item does.

No reading of the store tells the first state from a worktree that stood on another branch whose commit holds both directories, so the snippet changes no code. It names the state and gives the person the remedy. The command on the `evidence:` line printed the docstring, H2 and the changelog; a search on words is a sample. "In these states" also reads as a whole list and leaves out a renamed work item whose repository git cannot say anything of, which H2 names a sentence earlier.

```text
archived-issue.ts, docstring of archivedIssues, in place of its last paragraph:
 * Beside the stores above that have none, the issue can differ from the one the
 * lists named at the archive. A work item renamed after its archive gives none
 * where a branch has its earlier branch name again or git cannot say, and
 * gives another work item's issue where the archived commit or the store
 * holds a directory that names the new branch, as one of an earlier work
 * item that bore the name. A worktree that stood on another work item's
 * branch, which a person deleted since, gives that work item's issue where
 * its commit holds no directory of the stored branch.
frame/design.md, H2: the same three states, in place of the sentence that opens "So the issue is not the one the lists named".
changelog.md, after the sentence on a renamed work item: In two rare cases it can leave out "Hand over" for an issue that has no work item: where the archived folder stood on another work item's branch that is deleted since, and where you renamed the archived work item to a name another work item had before. Deleting the archived work item brings "Hand over" back.
```

```aicd
verdict: fixed 1a0f0d815
answer: The docstring names the three states of H2, and the changelog the two that hide a press, with the remedy and what it costs, since a deleted work item can no longer be restored. The remedy holds by reading: a delete removes the store and the work item, which the lists and `daemon-releases.ts#workItemsOf` both read, and neither reads the branch or the commit, so what gave the wrong issue no longer matters; the case of A12 in `daemon-archived-issue.test.ts` runs that delete. The paths of `issueOf`, each with its case: no stored branch, and a directory of the stored branch whatever `head` names (the first case); `head` read where its branch is gone, none where it stands or git cannot say, and the two states with another work item's issue, now pinned (the second case); kept and deleted files (A6); no directory, more than one, and an `issue.md` that is missing or does not read (A7); a commit, a repository or an object git lacks (A8); the limit; and a git that fails on the files. The two pinned states are red against a break of the order of the branches and of the read of `head`. The evidence's `git grep` still prints H2, which names all three states, the changelog's sentence on the row that still offers a press, which holds, and round-2.md.
location: `apps/desktop/src/daemon/archived-issue.ts`, `apps/desktop/test/archived-issue.test.ts`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the stored branch finds the directory first, and `head` only where no directory names the stored one and `git show-ref --verify --quiet` exits 1. Read over each pair: the two names equal, `head` naming none, a `git branch -m` before the archive, and a checkout whose commit holds this work item's directory give the issue the lists named. A checkout of a branch that stands gives none, as the lists did. A rename after the archive gives the issue while its earlier name is free. No stored branch gives none, as the lists read it. A git that exits with another code, or cannot start, leaves the branch standing, and the limit's cut is counted. Finding 2 is the pair this leaves wrong.

```aicd
confirms: round-1#2
```
What holds: a repository whose git does not answer no longer keeps the stores of another unread, up to and past sixteen repositories, since each has a reader of its own. The sentences on "a later start" stand in both editions, the log line, the module, H2 and the changelog. A repository named by two paths has two queues and two shares, which costs the others no reader of their own. Finding 1 is what the shares cost.

```aicd
confirms: round-1#3
```
What holds: where the branch names the same issue the hold reads its records, where it names another the lists' issue stands and none of the branch's records is read, and where it gives no issue the lists' stands. Where the lists carry none, the branch answers, as *Scope* item 3 and the changelog say. One state is left, which starts no build: where the branch was given to work made from no issue, the hold keeps that work's directory for the archived work item, so its plan could add a ring to a sentence the build waits with anyway.

```aicd
confirms: round-1#4
```
What holds: the three opening comments name the issue, and the one of `repository-file.ts` no longer reads as a whole list. What each now says of who reads what was held against its callers.

What matched: whether git started with `-C` and no `cwd` behaves as before. `-C` takes the next word whatever it opens with. The folder is the one a store and its repository both name, which is never empty, and a relative one would resolve against the daemon's folder as `cwd` did. A folder that is gone has git exit 128, which the case of A8 holds. The environment is the one the reads had before, and no step into the repository's folder is left on the daemon's thread in this module, which answers the first row of round 1's `## Not judged` for this read.

What matched: whether the merged tree contradicts the work item. The base brought no reader of an archived work item's issue, and its changes of `docs/architecture.md` stand in other paragraphs. Applied in turn to both editions at 633f055f8, the items of `## Rule changes` give the editions at the target byte for byte.

What matched: whether the tests protect the fixes. The close blocks hold a break of each seam the fixes touch, the branch, the shares and the two assignments of the hold, and the cases read as failing on them, so this round broke none again.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0. The two nits of round 1 are corrected.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the built-app files among it, the lint and the typecheck | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `apps/desktop` of a clone, with the module at 44cf44cf5 beside the target's: a store whose `head` names `work` and whose commit holds a directory for `work` (#7) and one for `other` (#8), its work item renamed to `other`, then to a free name | 44cf44cf5: 7 and 7; the target: 8 and 7 |
| the same file: a store of the stored branch `work` whose `head` names `other` and whose commit holds the directory for `other` alone | none while the branch `other` stands, 8 once it is deleted |
| the same file: 300 or 150 stores of one small repository beside 0 to 15 repositories of one store, with the limit of 5,000 ms | the times of finding 1's table, each store read |
