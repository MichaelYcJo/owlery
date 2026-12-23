# Review round 1: 1798021898-an-archived-issue-is-not-offered-again

```aicd
target: 44cf44cf5 against 8d525a3ee
```

Words used below. A **store** is what an archive that removed a work item's folder keeps in the daemon's run folder, and an **earlier store** is one whose manifest names no issue, as `frame/design.md` uses both words. The **stored branch** is the branch the daemon keeps with the work item.

## Findings

### 1. An earlier store whose worktree stood on another branch than the stored one gives no issue, or the issue of another work item

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/archived-issue.ts:105`, `apps/desktop/src/daemon/archived-issue.ts:131`, `apps/desktop/test/archived-issue.test.ts:72`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md:54`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, executed `git grep -n -e "manifest's .head. names" -e "manifest's head names" -e "head names none" -- apps/desktop docs agentory`
```

Why it matters: while the folder stands, the lists, the refusal of a press and the issue a new archive writes all find the work item's directory by the stored branch (`apps/desktop/src/daemon/daemon-record.ts:217`, `apps/desktop/src/daemon/daemon-releases.ts:488`). The read of an earlier store takes the branch the manifest's `head` names first, and the stored branch only where `head` names none. The two branches differ in two states a person makes, and the probe ran both over the client's own messages, with the manifest's field `issue` taken out before the restart:

| Before the archive | A press while the folder stands | The issue a new archive writes | The issue of the same store as an earlier one |
|---|---|---|---|
| the person ran `git branch -m` in the worktree | #7 is refused | #7 | none, and #7 is offered again |
| the person checked out a branch that holds another work item's records, of #8 | neither #7 nor #8 is refused | none | #8, and a press for #8 is refused |

The first row is the defect issue #1706 reports, left standing for these stores: a second work item can be made beside one that can be restored. The issue's first *Done when* item asks that such a work item count as one whose folder stands does. The second row hides an issue that has no work item. `frame/design.md` H2 told the build to read `head` first, and that sentence contradicts H2's own first one, that the issue is the one the worktree named at the archive.

The stored branch alone does not suffice either. The daemon takes a rename of an archived work item with its branch (`apps/desktop/src/daemon/work-item-setting.ts:109` refuses none), which changes the stored branch while the store and the archived commit go on naming the old one. In that state the branch `head` names stands no longer. So the fix keeps `head` for that state alone. What it still gets wrong is the second row where the person also deleted the branch they had checked out.

The replaced line decides four kinds of input, and the fix keeps each: `head` and the stored branch are one name; `head` names none; the branch was renamed after the archive; and neither names a branch. The command on the `evidence:` line printed H2, the docstring of `archivedIssues` and the title of the case at `apps/desktop/test/archived-issue.test.ts:72`. The comment on `EarlierStore` at `apps/desktop/src/daemon/archived-issue.ts:35` holds. A search on words is a sample. The case's third store, whose `head` names `owlery/other` beside the stored `owlery/work`, expects 8 and has to expect 7. The fix owes a case for each row of the table and one for a rename after the archive.

```ts
  const { repo, head } = manifest;
  if (stored === null) return null;
  // ... `deleted`, `committed`, `texts`, `names` and `routings` as they stand ...
  const naming = (branch: string): string[] => names.filter((_, at) => declaredBranch(routings[at] ?? "") === branch);
  // The stored branch is the one the lists found the directory by while the folder stood. A rename of the work item after the archive changes it and not the files, and the branch `head` names then stands no longer.
  let found = naming(stored);
  if (found.length === 0 && head.branch !== null && head.branch !== stored && !(await branchStands(repo, head.branch, signal))) found = naming(head.branch); // NAME NOT IN TREE: branchStands, a `git show-ref --verify --quiet refs/heads/<branch>` run through `printed`, so that the limit ends it; it answers true where git could not say
  const [only] = found;
  if (found.length !== 1 || only === undefined) return null;
```

```aicd
verdict: fixed 8dffbf206
answer: The stored branch finds the directory, and the branch `head` names does so only where no directory names the stored one and `git show-ref` exits 1 for it. Where git cannot say, the branch is taken to stand and the store has no issue, since no issue leaves a press offered while a wrong one refuses a press for an issue with no work item. The snippet's helper `branchStands` stands inside `issueOf`, as the frame names no such unit. The replaced line handled: one name for both, `head` naming none, and a `git branch -m` or a checkout before the archive (the case "is the one the archived commit names under the work item's stored branch"); a rename after the archive, a checkout of another work item's branch, and a git that cannot say (the case "is the one under the branch the manifest's head names"); neither naming a branch, which now reads as the daemon keeping no branch, as the lists read it. `agentic red --from 386021749` shows both cases red, and six breaks with `agentic mutate` are red. The evidence's `git grep` names the frame's H2 and the docstring, which state the new rule, and round-1.md. H2, the docstring and the changelog state the cases left: a work item renamed after its archive whose earlier branch name stands again, and a checkout of another work item's branch, deleted since.
location: `apps/desktop/src/daemon/archived-issue.ts`, `apps/desktop/test/archived-issue.test.ts`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md`
```

### 2. Eight earlier stores of one repository whose git does not answer keep every other repository's issues unread, at each start

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/archived-issue.ts:28`, `apps/desktop/src/daemon/archived-issue.ts:142`, `apps/desktop/src/daemon/archived-issue.ts:12`, `docs/architecture.md:352`, `docs/architecture.ko.md:352`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md:6`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md:54`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, executed `git grep -n -e "until the next start" -e "next start reads it" -e "다음에 시작할 때까지" -e "tries them again" -- apps/desktop/src/daemon/archived-issue.ts apps/desktop/test/archived-issue.test.ts docs/architecture.md docs/architecture.ko.md agentory`
```

Why it matters: eight readers share one queue of all stores, and a reader that waits for a git keeps its place until the limit. With seven stores of a repository whose git hangs before three healthy ones, the probe read all three. With eight, it read none of the three and took 5,012 ms. The stores are read in one order at every start (`apps/desktop/src/daemon/worktree-archive.ts:437`), so the same healthy stores are cut again each time while that repository does not answer. Their rows offer "Hand over" again, and a press makes the second work item the issue reports.

The same order holds for a person with very many earlier stores. On a machine loaded to 22 on 12 cores, the probe read 300 healthy stores in 3,935 ms and 600 in 7,730 ms. Past the limit it is always the last ones that are cut.

So these sentences are false in both cases: the store "has none until the next start". The next start can cut it again. The command on the `evidence:` line printed each statement, in the module's opening comment, its log line and the case that pins that line, both editions, the changelog fragment, H2, and the two items of `## Rule changes` that copy the editions. A search on words is a sample. The changelog also leaves out what a person sees meanwhile.

The snippet gives each repository its own readers, so one that hangs holds only its own stores. It starts at most eight gits for each repository with earlier stores. The fix owes a case with eight stores of a repository whose git is held and one store of another.

```ts
/** How many stores of one repository are read at once, each with one git at a time. A repository whose git does not answer then holds up no other's. */
const AT_ONCE = 8;

  // in `archivedIssues`, in place of `next`, `reader` and their `Promise.all`:
  const queues = new Map<string, number[]>();
  for (const [at, { manifest }] of stores.entries()) queues.set(manifest.repo, [...(queues.get(manifest.repo) ?? []), at]);
  const reader = async (queue: number[]): Promise<void> => {
    for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
      const place = at;
      issues[place] = await issueOf(stores[place] as EarlierStore, signal).catch(() => {
        if (signal.aborted) cut += 1;
        return null;
      });
    }
  };
  await Promise.all([...queues.values()].flatMap((queue) => Array.from({ length: Math.min(AT_ONCE, queue.length) }, () => reader(queue))));
```

The sentences that hold:

```text
archived-issue.ts, opening comment: and a store whose read was cut has no issue until a later start reads it.
archived-issue.ts, docstring of archivedIssues: and where its read had not ended `limitMs` after the first read began, which the log then says.
archived-issue.ts, log line, and the case that pins it: so those work items name none until a later start of the daemon reads them
docs/architecture.md: After five seconds the daemon ends a git it still waits for there, and a store whose issue it has not read by then has none until a later start reads it.
docs/architecture.ko.md: 5초가 지나면 데몬은 이 읽기에서 아직 기다리는 git을 끝내고, 그때까지 이슈를 읽지 못한 보관 장소는 이후의 시작에서 읽을 때까지 이슈가 없습니다.
changelog.md: Where git takes longer than five seconds over these reads, Owlery starts without the issues it has not read, and the row offers "Hand over" for them until a later start reads them.
frame/design.md, H2: and a store not read has no issue until a later start reads it.
```

```aicd
verdict: fixed 8dffbf206
answer: Each repository has its own queue and an equal share of sixteen readers, at least one, and gives none of it to another. So one repository has at most sixteen gits, two have eight each, and past sixteen repositories there is one git for each, which is the bound: a lower one would let hanging repositories hold the others' places. The replaced lines handled several stores at once, each issue in its store's place and the count of the reads the limit cut, which the cases of A8 and of the limit hold. The case "is read for each repository beside one whose git does not answer" holds twenty stores of a held git beside one of another repository and beside twenty other repositories, and bounds the gits started; it is red against 386021749 and against breaks of the queue, the share and its minimum. The sentences stand as the record words them, but for the changelog's, whose row "can offer" the press. The evidence's `git grep` still prints `gaps.md`, on a delete that failed, which the next start does end; round-1.md; and `trail/phases/phase-1.md`, whose "until the next start" and "8, each with one git at a time" held at its commit.
location: `apps/desktop/src/daemon/archived-issue.ts`, `apps/desktop/test/archived-issue.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md`
```

### 3. The hold on a build takes an archived work item for the work item of whatever issue its old branch name holds now

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:300`, `apps/desktop/src/daemon/daemon-prerequisites.ts:310`, `apps/desktop/test/daemon-prerequisites.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-prerequisites.ts:288`, read `apps/desktop/src/daemon/prerequisite-hold.ts:50`, read `apps/desktop/src/daemon/worktrees.ts:323`
```

Why it matters: for a work item whose folder an archive removed, `issueOf` reads the branch of the stored name first and takes the store's issue only where that branch gives none. A person deletes a branch once its work merged, and a new work item with a similar title then takes the same name, since `numberedBranch` numbers a name only while a branch bears it. The branch then holds the records of the new work item, say of #9. The archived work item of #7 is read as one of #9, and its pull request reads `merged`. `chosen` prefers a merged one, so a build whose plan names #9 starts before #9 merged.

This stood before the change, and the change makes it no worse. It is reported because the change now gives the answer: the lists' record carries the store's issue, so the row and the refusal say #7 where the hold says #9. *Scope* item 3 of `frame/design.md` states the opposite, that while a store stands its issue is the work item's for every reader, and then lets the branch answer first. This round read the path and did not run it.

The replaced line handles a branch that gives no issue and lists that carry none, and the snippet keeps both. It adds the branch whose issue is another than the one the lists carry. The docstring of `issueOf` owes the same sentence, and the fix owes a case in `apps/desktop/test/daemon-prerequisites.test.ts`.

```ts
      const text = inside === null ? null : await fileAt(repository.folder, branch, `${inside}/${ISSUE_FILE}`);
      issue = text === null ? null : readIssueRecord(text);
      // A branch that names another issue than the lists carry was given to other work since, as after a delete of the branch and a new work item of the same title, so its records are not this work item's.
      const carried = this.recordsRead.get(item.id)?.issue ?? null;
      if (carried !== null && issue !== null && issue.number !== carried.number) {
        issue = carried;
        inside = null;
      }
```

```aicd
verdict: fixed 8dffbf206
answer: Where the branch names another issue than the lists carry, the lists' issue stands and none of the branch's records is read, by the record's snippet. The case "takes an archived work item for the one of the issue its store names" starts the daemon with the archived work item's pull request unmerged, where the branch's plan makes no ring, and with it merged, where the build goes on waiting for #9. It is red against 386021749 and against a break of each of the two assignments. *Scope* item 3, the docstring of `issueOf` and the changelog say so, and that the branch still answers where the lists carry no issue.
location: `apps/desktop/src/daemon/daemon-prerequisites.ts`, `apps/desktop/test/daemon-prerequisites.test.ts`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md`, `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md`
```

### 4. Three opening comments list what their module does or holds and leave the issue out

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-archive.ts:1`, `apps/desktop/src/daemon/worktree-archive.ts:10`, `apps/desktop/src/daemon/repository-file.ts:2`
evidence: read `apps/desktop/src/daemon/daemon-archive.ts:1`, read `apps/desktop/src/daemon/worktree-archive.ts:1`, read `apps/desktop/src/daemon/repository-file.ts:1`
```

Why it matters: each comment is a list a reader takes as whole, and an agent that looks for where a removed work item's issue stands, or for what may pass the bounded read, does not find it there. `daemon-archive.ts` now answers for the issue of a store. `worktree-archive.ts` says what "the store holds" and names no manifest, which now holds the issue alone. `repository-file.ts` says "These files are read through it", and the store's copies of `routing.md` and `issue.md` are now read through it too. It already left out the `issue.md` of a worktree. The list of comments is a sample: it comes from reading the opening comment of each source file the diff changes and of each module `archived-issue.ts` calls.

```text
daemon-archive.ts: ... the stores a daemon finds in its run folder at its start, the issue such a store gives the daemon's readers while it stands, and the work item's ports across them: ...
worktree-archive.ts: The store holds the kept files as plain files, what the index staged, a git bundle of the commits no other branch, no remote and no tag holds, and a manifest that names them and the work item's issue, so nothing is written into the person's repository but ...
repository-file.ts: These files are read through it: a work item's `decisions.md`, its `issue.md`, its `trail/gate.md` and its `inspection.md` (`chain-records.ts`), ... and, in the store of an archive that removed a work item's folder, the kept `routing.md` and `issue.md` (`archived-issue.ts`).
```

```aicd
verdict: fixed 8dffbf206
answer: The three comments name the issue as the record words them. `repository-file.ts` now says "Among the files read through it are", since a search for its callers shows further files the list leaves out, and it says that a start reads the store's files and not the pass. The opening comment of each other source file the work changes was read by the round.
```

## Confirmations

What matched: whether what worked before still works. Every reader of the lists' `issue` and of `issue.md` was read. The field of issues in the form "New work item" and the archived view show after a restart what they showed before it. A pane reads the issue only where it opens, and none opens in an archived work item. The close, the settle and the number of a release pass over an archived work item. The hold on a build now finds an archived work item whose branch is gone, as A10 asks, and its sentence names the archive.

What matched: whether the tests protect the change. The build's claims hold a break of each reader, and this round broke the wiring that hands the store's issue to the lists, as `## Probes` lists. The wiring that hands it to the release's reads was read: the build's break of `workItemsOf`, which is its one reader, is a claim that the same case fails without it.

A restore, a delete and a cut of either were read step by step. While the store's manifest stands, the lists and the refusal both take its issue. A restore drops the store and reads the worktree in one turn of the queue of changes. A restore that is cut leaves the manifest, and the next start takes the store's issue again. A delete removes the store and then the work item in one turn of the queue of changes. The one state in which the lists and the refusal answer apart is the second item of `gaps.md` *Not done*.

Neither item of `gaps.md` *Not done* that concerns the merge or the delete is a defect this work adds or makes worse. The watch followed no archived work item before the change, and the build it leaves at rest was at rest before with a sentence that named no work item. A delete that failed after the manifest went left the same lists before the change, and the refusal read no removed work item at all then.

A git that never answers does not hold the start past the limit, a repository folder that is gone fails at once, and a manifest that does not parse or lacks a field the reader checks is left as it is and named in the log. Finding 2 is what the limit still costs.

Each item of `## Rule changes` says what the diff of `docs/` did: applied in turn to both editions at 8d525a3ee, the items give the editions at the target byte for byte, and each names the section its text stands in.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so neither leaves a line to judge.

## Nits

| What differs | Location |
|---|---|
| The cell says the sentences that name the exception land in "the first two items of `## Rule changes`". Since the items took the check's form they are the third and the seventh, and the first two change the Korean edition's paragraph on the store. | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md` *Removes* |
| The row on the reading of the frame names "the first two items of `## Rule changes`" for the same sentences. | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a repository on a network drive that stopped answering, rather than one that is gone, holds the daemon's own thread while it starts a git there. The limit ends a git that runs, and could not act while the start of the process itself waits for the folder. The probe held a git that had started, and this machine has no such drive. | `apps/desktop/src/daemon/archived-issue.ts:43` | the orchestrator |
| The whole suite, the built-app files among it, the lint and the typecheck | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `apps/desktop` of a clone: a release's work item of #7 archived with its folder removed after `git branch -m`, after a checkout of a branch with another work item's records of #8, and after a detached checkout, then the field `issue` taken out of the manifest and the daemon started again | the renamed one gave none for a live #7, the other checkout gave #8 for a live none, and the detached one gave #7 for a live #7 |
| the same file: `archivedIssues` with the limit of 5,000 ms over stores of a repository whose git is held, then three stores of a healthy one | seven held: the three read, in 5,004 ms; eight held: none of the three read, in 5,012 ms |
| the same file: `archivedIssues` over healthy stores of one small repository, at a load average of 22 on 12 cores | 100 in 1,296 ms, 300 in 3,935 ms, 600 in 7,730 ms, each store read |
| `node scripts/test-in-electron.mjs test/daemon-archived-issue.test.ts test/daemon-releases.test.ts` with `storedIssue` of `apps/desktop/src/daemon/daemon-wiring-word.ts` answering undefined | the three cases of `test/daemon-archived-issue.test.ts` failed |
| the same command with `storedIssue` of `apps/desktop/src/daemon/daemon-wiring-work-items.ts` answering undefined | no result: the run waited more than 20 minutes for its slots of the machine and was stopped |
