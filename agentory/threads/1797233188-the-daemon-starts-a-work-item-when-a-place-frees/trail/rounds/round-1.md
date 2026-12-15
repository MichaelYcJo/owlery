# Review round 1: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

```iadd
target: 62d82e783 against origin/release/v0.8.0
```

This is the work item's first round, so no fact was carried from an earlier round: every coordinate below was opened at the target. The round read issue #917 through `gh issue view`, the diff of the branch against `origin/release/v0.8.0` and the code it calls, and only then the work item's records. Each probe and each break ran in a clone of the branch at the target under the round's scratch directory, written `<clone>` below, through the repository's launcher `apps/desktop/scripts/test-in-electron.mjs`.

## Findings

### 1. A build waits forever for a prerequisite that merged, once that work item was archived with its folder removed and the daemon started again

```iadd
severity: must
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:265-274`, `apps/desktop/src/daemon/daemon-prerequisites.ts:284-292`, `apps/desktop/test/daemon-prerequisites.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_archived.test.ts` in `<clone>/apps/desktop`, which printed `PROBE RESULT: rested | The build waits for the work it is built after: Owlery holds no work item for #7 on `main`. | frame`; read `apps/desktop/src/daemon/daemon-record.ts:66-68`, `apps/desktop/src/daemon/daemon-record.ts:177-203`, `apps/desktop/src/shared/protocol.ts:144`
```

Why it matters: H1 of `frame/design.md` makes the work item of a named issue "a work item of the same repository, archived or not, ... whose `issue.md` names that issue", and P4 starts the build once that work item's pull request merged and the base holds its merge commit. After a merge the window offers the archive (`apps/desktop/src/shared/merge-offer.ts:68`), and an archive may remove the work item's folder while its branch stays (`apps/desktop/src/shared/protocol.ts:144`).

`PrerequisitesSubject.issueOf` (`daemon-prerequisites.ts:265-274`) reads the other work item's issue from `issue.md` in its worktree's folder, and where the folder is gone, from `recordsRead`. That map holds the record read at the archive only until the daemon ends. At the next daemon's start, `RecordSubject`'s constructor reads each archived work item's record again (`daemon-record.ts:66-68`), and `readRecord` finds no directory for a removed folder, so it stores no issue (`daemon-record.ts:177-203`). From then on the hold cannot find the merged work item. The waiting build rests with "Owlery holds no work item for #7 on `main`", a person's start rests it again (P12), and only a commit that changes the plan's block frees it. The probe stored the first work item as archived, merged with a merge commit `main` holds, moved its folder away, and started the daemon again: the second rested with that sentence and no build.

The docstring of `prerequisiteOf` (`daemon-prerequisites.ts:284-287`) says the other work item's records "are read at its branch through the clone's git, whether or not its worktree stands". Its directory comes from `workItemDirectory(item.worktree, branch)` (`daemon-prerequisites.ts:291`), which lists the folder on disk, so with the folder gone nothing is read. The phase 2 record's decision on what the hold reads of another work item makes the same claim. The same cause holds every read of another work item whose folder is gone: its issue, its plan, which the ring's walk reads, and its routing. That list was made from the three reads `prerequisiteOf` and `issueOf` take.

The fix reads those records at the branch whether or not the folder stands. The directory is found at the branch through git, as `decision-record.ts#workItemDirectories` finds it on disk: the folder under the records root's `threads/` whose `routing.md` at that branch names the branch. A case of the daemon holds the archived and merged prerequisite across a start.

```ts
// commit-reads.ts or decision-record.ts: the directory of a work item's records as its branch holds them, found as workItemDirectories finds it on disk.
export async function directoryAtBranch(repo: string, branch: string): Promise<string | null> { // NAME NOT IN TREE
  const threads = `${ROOT}/threads`; // ROOT as records-migration.ts imports it
  const names = await foldersAt(repo, branch, threads); // NAME NOT IN TREE: `git ls-tree -z --name-only -d <branch> -- <threads>/`, as filesAt lists files
  const own: string[] = [];
  for (const name of names) {
    const routing = await fileAt(repo, branch, `${name}/${ROUTING_FILE}`);
    if (routing !== null && declaredBranch(routing) === branch) own.push(name);
  }
  return own.length === 1 ? (own[0] ?? null) : null;
}

// daemon-prerequisites.ts: issueOf and prerequisiteOf read the issue, the plan and the routing at the branch, in that directory.
private async issueOf({ item, repository }: Held): Promise<WorkItemIssue | null> {
  const folder = item.branch === null ? null : await directoryAtBranch(repository.folder, item.branch);
  const text = folder === null || item.branch === null ? null : await fileAt(repository.folder, item.branch, `${folder}/${ISSUE_FILE}`);
  return (text === null ? null : readIssueRecord(text)) ?? this.recordsRead.get(item.id)?.issue ?? null;
}
```

The case belongs in `apps/desktop/test/daemon-prerequisites.test.ts`: the first work item merges with a merge commit the base holds, is archived with its folder removed, and the daemon starts again; the second's build starts and takes the base. The `git` run's working folder is the repository's folder, which stands whatever happened to the work item's worktree.

### 2. A merged pull request stored with no merge commit starts the build on the branch as it stands, with no fetch and no merge of the base

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/prerequisite-hold.ts:50`, `apps/desktop/src/daemon/prerequisite-hold.ts:8-10`, `apps/desktop/src/daemon/daemon-prerequisites.ts:113-121`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:175-182`, `apps/desktop/test/prerequisite-hold.test.ts:84-89`, `agentory/threads/1797233188-the-daemon-starts-a-work-item-when-a-place-frees/changelog.md:16`
evidence: executed `git grep -n -F 'on its state alone' 62d82e783 -- apps` and `git grep -n -F 'passes the hold on its state alone' 62d82e783 -- apps docs agentory`; read `apps/desktop/src/daemon/daemon-merge-pull-request.ts:175-186`, `apps/desktop/src/daemon/pull-request-watch.ts:64-66`, `apps/desktop/src/daemon/daemon-prerequisites.ts:113-121`
```

Why it matters: `standingOf` reads a merged pull request with no merge commit as `merged` (`prerequisite-hold.ts:50`), so `prerequisiteHold` passes with no commit for it, and `builtAfterAt` (`daemon-prerequisites.ts:113-121`) owes no merge of the base. The build then starts on a branch cut before the prerequisite merged, which is the course the plan's own *Alternatives considered* rejects in row 4c ("The build cannot read the work it waited for, which is the conflict the issue reports") and, for a local base, in row 3d.

The orchestrator asked whether that is what P19, as the correction row of 2026-12-15 states it, owes a person. It is not: the person gets the defect the issue reports, with no sentence that says so. Nor is the case only an earlier build's store. A person's press of the merge in this build stores such a pull request too. After `mergePullRequest`, `MergePullRequestSubject` reads the pull request again, and where that read fails or GitHub still answers `OPEN`, it stores the earlier read with its state set to `merged` and no merge commit (`daemon-merge-pull-request.ts:175-182`). The watch then never reads it again, since it reads only open pull requests (`pull-request-watch.ts:64-66`).

The fix keeps P19's pass, so a work item from an earlier build still builds, and makes the branch take the base for such a prerequisite: where a named prerequisite merged with no merge commit, the hold fetches a remote's base, and the run merges the base where the head does not hold the base's commit as read. It covers both producers, the earlier build's store and the press whose second read failed, and an archived prerequisite, which the watch does not read. The statements it reaches are `prerequisite-hold.ts:8-10`, the case at `prerequisite-hold.test.ts:84-89`, and the bullet of `changelog.md:16`. P19 in `frame/design.md` and the plan's correction row on it are the orchestrator's to correct. The search is a sample of the fact's words.

```ts
// prerequisite-hold.ts: a pass names whether a merged prerequisite named no merge commit.
export type Hold = { waits: false; commits: string[]; unnamed: boolean } | { waits: true; says: string };
// in prerequisiteHold:
let unnamed = false;
for (const issue of named) {
  const found = chosen(held(issue));
  if (found?.standing === "merged") {
    const commit = found.item.pullRequest?.mergeCommit;
    if (commit !== undefined) commits.push(commit);
    else unnamed = true;
  } else holding.push({ issue, found });
}
if (holding.length === 0) return { waits: false, commits, unnamed };

// daemon-prerequisites.ts holdOf: fetch a remote's base once where the hold passed on a merge with no commit, before the base's commit is read.
if (!hold.waits && hold.unnamed && ref !== null && baseBranch !== null) await fetchForHold(this.fetches, repository.folder, baseBranch, ref);

// daemon-prerequisites.ts builtAfterAt: the branch takes the base where it does not hold the base's commit as read.
if (base !== null && hold.unnamed && !(await holdsCommit(item.worktree, head, base.commit).catch(() => false))) return { is: "takes", base };
```

A failed fetch there is no wait: the branch takes the base as the clone holds it, and the hold's sentence is unchanged.

### 3. A build that waits on a local base does not start once the person brings that branch up, though its sentence says it waits until then

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/prerequisite-hold.ts:74`, `apps/desktop/src/daemon/daemon-prerequisites.ts:138-150`, `apps/desktop/test/prerequisite-hold.test.ts:87`, `apps/desktop/test/daemon-prerequisites.test.ts:286-289`
evidence: executed `git grep -n -F 'so it waits until that branch is brought up to hold it' 62d82e783 -- apps docs agentory`; read `apps/desktop/src/daemon/daemon-prerequisites.ts:91-93`, `apps/desktop/src/daemon/daemon-prerequisites.ts:138-158`, `apps/desktop/test/daemon-prerequisites.test.ts:276-290`
```

Why it matters: P16 says the second "waits, with a sentence that says so, until that branch holds the first's merge commit", and P4 starts the build "with no person's act" once the base holds it. The sentence a person reads says the same: "Owlery fetches no local branch, so it waits until that branch is brought up to hold it" (`prerequisite-hold.ts:74`).

The hold is read again only at the daemon's start (`daemon-prerequisites.ts:91-93`), at a write of the store that changes the values `changed` compares (`daemon-prerequisites.ts:138-150`), and at a person's start. A move of the local branch writes nothing to the store, so a person who brings `main` up sees the chain keep resting. The case of P16 shows it: it brings the branch up while no daemon runs and needs the next daemon's start to see the build (`daemon-prerequisites.test.ts:276-290`). A failed fetch of a remote's base has the same cause, and its sentence says so honestly ("a start of the chain fetches it again"); `gaps.md` *Not done* gives the timer that would read it again to a follow-up issue, which is the right home.

The fix either reads the hold again when the local base's ref moves, or says what frees the wait, as the sentence of a failed fetch does, with a correction row on P16. The second is the paste-ready one; its statements are the sentence and the two cases the search printed, and the phase 1 record's copy, which no later step acts on.

```ts
// prerequisite-hold.ts:74
? `${named} merged as ${commit}, which the local branch \`${base.name}\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again`
```

### 4. The hold's turn fetches the base and reads git inside the daemon's queue of changes, so a person's creation, archive or delete waits behind it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:152-158`, `apps/desktop/src/daemon/daemon-prerequisites.ts:181-213`
evidence: read `apps/desktop/src/daemon/daemon-prerequisites.ts:152-158`, `apps/desktop/src/daemon/daemon-prerequisites.ts:191`, `apps/desktop/src/daemon/daemon-prerequisites.ts:249-260`, `apps/desktop/src/daemon/take-base.ts:54-66`, `apps/desktop/src/daemon/daemon.ts:258`, `apps/desktop/src/daemon/daemon.ts:878-882`, `apps/desktop/src/shared/protocol-repository.ts:114`
```

Why it matters: the queue of changes runs one step at a time, and its members are a person's creation, rename, archive, restore and delete (`daemon.ts:258`, `daemon.ts:878-882`). `turnSoon` queues the whole turn there (`daemon-prerequisites.ts:152-158`). For each chain that rests on the hold, the turn reads git for every other work item of the base and, where a merged prerequisite's commit is not in a remote's base, fetches that base with `reuse: false` (`daemon-prerequisites.ts:191`, `daemon-prerequisites.ts:249-260`, `take-base.ts:55-66`). Each fetch may wait up to `BASE_FETCH_MS`, 10 s (`protocol-repository.ts:114`). Each chain's read makes its own fetch, so N such chains fetch N times in one turn. While a remote does not answer, every write that changes what the hold compares queues another such turn, so a person's new work item or archive waits up to 10 s for each waiting chain, again and again. No frame sentence puts the reads in that queue: *Scope* item 5 names the turn and not where it runs.

The fix reads the holds outside the queue of changes and queues one step for the starts. That replaces how the turn is ordered, so it keeps what the queued turn now handles: one turn at a time, and no second turn queued while one waits; each start in a step of the queue, after the creations, archives and deletes queued before it; the check, inside that step, that the chain still rests as it was read, runs no chain and the daemon has not closed (`daemon-prerequisites.ts:198`); and the daemon's close, which waits for the queue's tail and which a turn outside it checks at each chain. The P20 case relies on a person's start waiting for a turn a write queued before it, and the check inside the queued step keeps that start from being taken twice. No snippet is given, since the order of the turns and the starts is the fix's to settle against those cases.

## Confirmations

What matched: the frame of a work item runs at once and only its build waits, since `stepAct` reads the hold of the work a build is built after at the step `build` alone (`apps/desktop/src/daemon/chain-turn.ts:239-241`); read, and held by the case at `apps/desktop/test/chain-turn.test.ts` that opens "reads the hold of the work a build is built after at no step but the build".

What matched: a prerequisite that stops holds the build with a sentence that names it, for a stopped chain (a withheld verdict stops the chain with `withheldSays`, `apps/desktop/src/daemon/daemon-chain-run.ts:902`), a closed pull request, an archive without a merge and a route that opens no pull request (`apps/desktop/src/daemon/prerequisite-hold.ts:48-87`); read.

What matched: the issue's case of two work items, the second built after the first, stands in `apps/desktop/test/daemon-prerequisites.test.ts` as the cases opening "rests each of two work items built after the first" and "builds the second of two work items handed over from a remote's base"; read.

What matched: what worked before still works for a plan with no block and a plan that reads `build-after: none`, which name no prerequisite (`apps/desktop/src/daemon/prerequisites-record.ts:47-62`), and for a store of an earlier build, which holds no `mergeCommit` and no `waits: "prerequisites"` (`apps/desktop/src/daemon/github.ts:798-810`, `apps/desktop/src/daemon/chain/store.ts:117-121`); read. The base gained #1317 after the branch's last merge of it, and `git merge-tree --write-tree HEAD origin/release/v0.8.0` exited 0, so the two merge with no conflict; executed.

What matched: the seams the diff touches are the root's wiring of the subject (`apps/desktop/src/daemon/daemon.ts:667`), the store's call of its listeners (`apps/desktop/src/daemon/repositories.ts:712-713`), the watch's read of the awaited pull requests (`apps/desktop/src/daemon/daemon-pull-request.ts:145`), the run's read of `builtAfterAt` and its merge (`apps/desktop/src/daemon/daemon-chain-run.ts:343`, `apps/desktop/src/daemon/daemon-chain-run.ts:365-369`), the frame's commit's read of the block (`apps/desktop/src/daemon/stages-before-build.ts:579-585`), the prompt's issue numbers (`apps/desktop/src/daemon/stages-before-build.ts:466-467`), the store's load of the mark and the merge commit, and `viewPullRequest`'s field. The round broke the watch's wiring and the store's listeners in the clone, and the daemon's cases failed on each (`## Probes`). The phase records' breaks of the other seams were read as claims and needed no run again.

What matched: each subject the frame placed in a module of its own stands there, the block's reader in `prerequisites-record.ts`, the judgment in `prerequisite-hold.ts`, the hold in the chain in `daemon-prerequisites.ts` and the fetch and the merge in `take-base.ts`, and each other file the diff touches calls into them or adds what its own subject owes, such as `chain-turn.ts#stepAct`'s act `takes base`; read.

What matched: each `from:` of `frame/design.md` `## Rule changes` stands once in its document at the target and at `origin/release/v0.8.0`, so each operation still applies; executed with `git grep -c -F` on each of the four sentences.

What matched: the case that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` names, `apps/desktop/test/prerequisite-hold.test.ts:109`, stands: it is the one case of `notStartedSays` and pins its whole sentence, and the other cases the line pairs it with pin other functions' sentences in a one-line body of the same shape.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by one line to 992 and still holds the root's wiring alone, as the hold's subject adds an import, a field and its construction and decides nothing there.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew to 904 lines and still holds the chain's run alone, since the hold's read and the merge it adds are one act of the run's loop that calls `daemon-prerequisites.ts` and `take-base.ts`, where their logic stands.

One subject: `apps/desktop/src/daemon/github.ts` grew to 810 lines and still holds the reads and writes of `gh` alone, since it adds one field to the read of a pull request and its keep in the store's form.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 lists the moments the hold's turn runs at, and the build runs it at each write of the store that changes what the hold compares, a superset no reader acts on otherwise. | `agentory/threads/1797233188-the-daemon-starts-a-work-item-when-a-place-frees/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the typecheck and the documents' leg at the target. The crafter's label of them is `unverified`, and `gaps.md` `## Not verified` names the orchestrator for each phase, which is honest. | `gaps.md` `## Not verified` | the orchestrator, at the broad run |
| The prompt names two removes that name sentences this work adds. `frame/design.md` `## Removes` reads `nothing`, and its `## Rule changes` holds `add` and `change` operations alone, so the round found no remove operation to read. | `agentory/threads/1797233188-the-daemon-starts-a-work-item-when-a-place-frees/frame/design.md` `## Rule changes` | the orchestrator |
| Whether the `ENOTEMPTY` failure of `apps/desktop/test/running-case.test.ts`, filed as #1318, reads anything this work changed. The diff does not change the file, and no run of the round ran it. | `apps/desktop/test/running-case.test.ts` | the orchestrator, at the broad run, and the inspector |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at the worktree's top | It named `daemon-chain-run.ts` at 904 lines, `daemon.ts` at 992 and `github.ts` at 810, each past the guide of 800. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at the worktree's top | It printed one `paired` line, of `apps/desktop/test/prerequisite-hold.test.ts:109` among sixteen one-line cases of other files. |
| The break of `awaited: (id) => uses.awaited(id)` to `awaited: (_id) => false` at `apps/desktop/src/daemon/daemon-pull-request.ts:145`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts` in `<clone>/apps/desktop` | Exit 1: the case that opens "rests each of two work items built after the first" failed and the other five passed. The break was restored. |
| The break of the store's call of its listeners at `apps/desktop/src/daemon/repositories.ts:713`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/repositories.test.ts` in `<clone>/apps/desktop` | Exit 1: five cases of `daemon-prerequisites.test.ts` failed, the one of another base passed, and the 33 cases of `repositories.test.ts` passed. The break was restored. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_archived.test.ts` in `<clone>/apps/desktop`: two issues handed over, the second built after the first, the first stored archived and merged with a merge commit `main` holds and its folder moved away while no daemon ran | Exit 0, and it printed `PROBE RESULT: rested | The build waits for the work it is built after: Owlery holds no work item for #7 on `main`. | frame`. |
| `git merge-tree --write-tree HEAD origin/release/v0.8.0` in the worktree | Exit 0. |
| `git grep -c -F` of each `from:` of `## Rule changes` at `HEAD` and at `origin/release/v0.8.0`, in `docs/architecture.md` and `docs/architecture.ko.md` | Each printed a count of 1. |
