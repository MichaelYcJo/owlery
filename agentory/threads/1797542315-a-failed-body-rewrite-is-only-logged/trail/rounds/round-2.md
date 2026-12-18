# Review round 2: 1797542315-a-failed-body-rewrite-is-only-logged

```iadd
target: 468b72a4e, fixes 0a48b9e5b..468b72a4e
```

This round is a verifying round. It reviewed the fix pass's own commits, `45088b184`, `4b9cd7f47`, `57da3e37c`, `f8d564ce9` and `b8cf53fbc`, and the merge of the release branch, `3bdf50c5f`, whose combined diff prints no line, so the merge resolved nothing. It also read the records' commits `76e96a1ce` and `468b72a4e`. It held the work item against the tree as merged, which brings in #1507 and #1508. Carried from round 1 and not re-established here: breaks 1 to 5 of round 1's `## Probes`, which hold seams of phase 1's code that the fix range does not touch, and the `One subject:` line of `apps/desktop/src/renderer/index.html`, which the fix range does not change.

## Findings

### 1. Where a fork's pull request bears the name the person pushed the branch under, the watch never rewrites the body of the pull request the look adopted, and the view counts the fork's pull request as the branch's

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/github.ts:354-369`, `apps/desktop/src/daemon/pull-request-send.ts:162-165`, `apps/desktop/src/daemon/daemon-pull-request.ts:531`, `apps/desktop/test/daemon-pull-request.test.ts:842-848`, `apps/desktop/test/chain-pull-request.test.ts:150`
evidence: read `apps/desktop/src/daemon/pull-request-find.ts:104-107`, `apps/desktop/src/daemon/pull-request-find.ts:181-183`, `apps/desktop/src/daemon/github.ts:362-369`, `apps/desktop/src/daemon/pull-request-send.ts:162-167`, `apps/desktop/src/daemon/daemon-pull-request.ts:529-532`, `apps/desktop/test/daemon-pull-request.test.ts:842-848`; executed `git grep -n "number,url,headRefOid,body" -- apps`
recurs: round-1#1
```

Why it matters: the look adopts a work item's pull request only where one listed pull request of the same repository bears the branch's name on the remote. It sets a fork's pull request of the same name aside (`pull-request-find.ts#belonging`, lines 104-107). The watch's rewrite of that pull request's body then lists the open pull requests of that name with `gh pr list --head` (`github.ts#openPullRequests`), and `followCleared` counts every one it lists (`pull-request-send.ts:163-165`). A fork's pull request of the same name counts, so the watch lists two and rewrites none. The fix pass's own case states this: "the look sets it aside, and the list of the branch's open pull requests counts it" (`daemon-pull-request.test.ts:842`), and it asserts the stored sentence "GitHub lists 2 open pull requests of the branch `cleared-elsewhere`". This round did not ask GitHub whether `gh pr list --head` lists a fork's pull request; the case's comment says it does, and the stand-in cannot show it.

The fix of round 1's finding 1 makes the case reachable. Since `45088b184` the watch lists under the name the person pushed the branch under (`daemon-pull-request.ts:530-531`). A person picks that name, and short names such as `patch-1` are the names forks' pull requests bear most often. Owlery's own local names rarely collide. While a stranger's fork keeps such a pull request open, the body is never rewritten and "Merge" stays refused. The sentence the view shows is literally true, but the only act it points at is closing a pull request the person may not own. The round's judgment is that this is a defect of the unit round 1's finding 1 named (`followCleared` and `followHead`), with a cause of its own: the list does not set a fork aside as the look does. So the finding carries `recurs: round-1#1`, and round 1's close of finding 1 is confirmed below.

A filter of forks alone in `openPullRequests` would break a person who works from a fork. Their own pull request, which the stage or the press opened, is cross-repository too, and `sendHead` and the watch would then list none. So the fix sets aside a fork's pull request other than the one the watch follows, by its address. It leaves `sendHead`'s list as it is, and `sendHead`'s refusal over a fork's pull request of the same name stays. That refusal is rarer because the stage pushes under Owlery's local name. The fix pass owes the case's comment, its title and its two answers, and the exact arguments `chain-pull-request.test.ts:150` asserts. S3 of `frame/design.md` then counts this repository's pull requests and the one the watch follows. The orchestrator corrects S3 by a row. The command on `evidence:` printed `github.ts:364` and `chain-pull-request.test.ts:150`. It searches one wording, so it is a sample (contract rule 19).

```ts
// apps/desktop/src/daemon/github.ts
/** An open pull request of the branch, as `gh pr list` gives it, with whether its branch stands in another repository, as a fork's does. */
export interface Listed {
  number: number;
  url: string;
  head: string;
  body: string;
  fromFork: boolean;
}

/** The open pull requests whose head is the branch, through `gh pr list`, a fork's pull request of the same branch name among them. It throws where the call fails or its answer does not read. */
export async function openPullRequests(cli: GitHubCli, branch: string): Promise<Listed[]> {
  const value = json(await pr(cli, "list", ["--head", branch, "--state", "open", "--json", "number,url,headRefOid,body,isCrossRepository"]));
  // ... as it stands, and the entry gains:
  //   fromFork: entry.isCrossRepository === true
}

// apps/desktop/src/daemon/pull-request-send.ts, followCleared: `given` gains `url: string`, the pull request the watch read
  // A fork's pull request of the same branch name is not the work item's, as the look sets it aside (`pull-request-find.ts#belonging`), unless it is the pull request the watch follows, as a person's who works from a fork is.
  const listed = (await openPullRequests(given.cli, given.branch)).filter((each) => !each.fromFork || each.url === given.url);
// and its docstring says the list sets such a pull request aside.

// apps/desktop/src/daemon/daemon-pull-request.ts:531
      const listed = await followCleared({ cli, worktree: item.worktree, branch: remote, url: read.url, head: read.head, bodyFile: body.file, body: () => clearedBody(item.worktree, directory, read.head, this.ledger.read(item.id, item.createdAt)) });
// and the `followHead` docstring's sentence on the list says the same.

// apps/desktop/test/chain-pull-request.test.ts:150
    expect(calls[0]).toEqual(["pr", "list", "--head", a.branch, "--state", "open", "--json", "number,url,headRefOid,body,isCrossRepository"]);

// apps/desktop/test/daemon-pull-request.test.ts, the case at 838: the fork's pull request stands beside the work item's
// in every answer and is set aside. The first answer lists two of the same repository, listed(1, false) at
// PULL_REQUEST_URL and listed(2, false), beside listed(3, true), so the sentence says 2. The second lists
// listed(1, false) and listed(3, true), and the body is sent. The comment at 842 says the list sets the fork aside.
```

```iadd
verdict: fixed 023c143e3
answer: Fixed as the paste-ready fix states, read first against `followCleared`'s two callers' inputs (023c143e3): `github.ts#openPullRequests` asks `gh pr list` for `isCrossRepository` as well and gives each entry `fromFork`, true only where GitHub sends `true`; `followCleared` takes `url`, the address of the pull request the watch read, and keeps an entry unless it is a fork's and stands at another address, so the look and the watch now set the same fork's pull request aside, and a person who works from a fork keeps their own; `followHead` passes `read.url`; `sendHead`'s list and its refusal of more than one stay as they were. The ground the round left unverified was read on GitHub (executed, reads only): `gh pr list --head patch-1 --state all --json number,isCrossRepository,headRepositoryOwner,headRefName` on a public repository with many forks' pull requests listed five, every one `isCrossRepository: true` from five other owners, so `--head` does list a fork's pull request of the name; the same read on this repository's `release/v0.10.1` gave `isCrossRepository: false`; and `gh pr view` of one fork's pull request gave the same `url` as `gh pr list`, so the address the watch reads is the one the list gives. The fix adds a branch to the list and replaces no mechanism. The class of the unit (`recurs: round-1#1`), read from `followCleared` and its call in `followHead` at 023c143e3, with the case that holds each path: an entry of this repository is kept (the S3 case "stores how many open pull requests GitHub lists for the branch where it lists two" of `daemon-open-pull-request.test.ts`, whose answers carry no `isCrossRepository`, so an absent field reads as no fork); a fork's entry at another address is set aside (the rewritten adoption case of `daemon-pull-request.test.ts`, "lists the branch's open pull requests under the name the remote holds the branch under ... (#1435 round 1 finding 1, round 2 finding 1)", which now holds the look's view until a second pull request of the repository stands, so its first answer lists 1 and 2 of the repository beside 3 of a fork and the sentence says 2, and its second lists 1 beside 3 and the body is sent); a fork's entry at the followed address is kept (the new case "rewrites the body of the pull request it follows where that pull request's branch stands in a fork ..." of `daemon-open-pull-request.test.ts`, whose list gives the press's pull request and a stranger's both as a fork's); none left ends in the sentence "GitHub lists no open pull request of the branch" (the screenshot run's view `rewrite-failed`, and `pull-request-watch.test.ts` for the words); more than one left ends in the sentence with the count (the adoption case and the S3 case); one left sends the body and stores the head as sent (the adoption case's second answer, the new fork case, and the press's rewrite case "has the watch rewrite the body of a pull request the press opened once the person pushes a later cleared head"); a step that throws, the list, the body or the edit, ends in the failed sentence and the rest wait (the case "stores why the watch's rewrite did not go where gh pr edit refused it"). The filter is one rule over an open set of entries: keep an entry unless GitHub marks it cross-repository and its address is not the followed pull request's. Red: `agentic red --from HEAD~1` over the three source files ran both new cases red against 2e39faf3b and green at 023c143e3; the adoption case failed at its sentence, "lists 3", and the fork case timed out with "lists 2" stored. Mutants, each with `agentic mutate`, none survived: in `followCleared` the filter removed (red, both cases), `!each.fromFork` alone (red, the fork case, "lists no open pull request"), `each.url === given.url` alone (red, the adoption case, no sentence stored); in `followHead` `url: ""` (red, the fork case); in `openPullRequests` `fromFork: false` (red, both cases), `fromFork: true` (red, the adoption case) and the old `--json` fields (red, the stage case at `chain-pull-request.test.ts:150`). The `evidence:` command, `git grep -n "number,url,headRefOid,body" -- apps`, run again at 023c143e3, prints `github.ts:365` and `chain-pull-request.test.ts:150`, each now reading `number,url,headRefOid,body,isCrossRepository`, which is the fix. The statements of the fact outside the code stand as they read: `docs/architecture.md` *Records are committed to the repository* with its Korean edition, `changelog.md`'s first item and `pull-request-watch.ts#rewriteFailureSays`'s docstring say GitHub lists other than one open pull request "of the branch", which a fork's branch of the same name is not; S3 of `frame/design.md` is the orchestrator's to correct, as the round says. Runs at 023c143e3 (executed): the 169 files that are no built-app file of the 229 `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, under `node scripts/test-in-electron.mjs`, passed; the built-app files, under `OWLERY_BACKGROUND=1 pnpm run test:app`, 53 passed and 7 skipped by their own gates; the three changed `daemon` files under `OWLERY_TEST_SLOW=1` passed; `pnpm run typecheck` exited 0; the suite is the broad gate's and stands unverified. `changelog.md`'s second item gains the sentence that a fork's pull request of the same name other than the one followed is set aside.
location: `apps/desktop/test/daemon-open-pull-request.test.ts`, `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/changelog.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `followHead` lists under the name `pull-request-find.ts#pushedAs` gives, read with `#branchRefs` and the work item's base, and under the local name where it gives null (`daemon-pull-request.ts:530-531`). The sentence names that branch (`pull-request-watch.ts:141`). The cases hold both paths: the adoption case in `daemon-pull-request.test.ts` asserts the sentence names `cleared-elsewhere` and that every `--head` names it, and the fallback case in `daemon-open-pull-request.test.ts` asserts `--head owlery/cleared-work` twice. The close's mutants were read as claims. Break 1 under `## Probes` ran its third mutant again, and the fallback case failed on `--head main`, as the close says. The close departs from round 1's paste-ready fix where `pushedAs` gives null: it lists under the local name in place of storing no sentence. The departure is right. A pull request stored open at a cleared head the branch stands at still owes its body, and silence there is #1435's symptom. The local name is also what the code listed under before, so a branch pushed under its own name whose upstream is its base and whose remote-tracking branch is gone keeps its rewrite. The close's list of what the replaced `--head <local name>` handled holds, and each kept item has its case. The class was listed by `git grep -n '"--head"' -- apps/desktop/src` (executed). It prints `github.ts:364`, `github.ts:374` and `release-close-github.ts:101`. `openPullRequests` and `createPullRequest` are called by `sendHead` after `pushBranch` pushes `<commit>:refs/heads/<branch>` and sets the upstream to it (`github.ts:320-334`), so the local name is the remote's there. `findReleasePullRequest` lists a release branch that `daemon-releases.ts:326` pushes under its own name. Read and executed.

```iadd
confirms: round-1#2
```
What holds: the clause is gone from `rewriteFailureSays` (`pull-request-watch.ts:142`) and from each test statement round 1 named. The evidence command of round 1's finding 2, run again at the target, printed `merge-offer.ts:33` and `merge-offer.test.ts:70` alone, both #1463's `bodyStaleSays`. This round opened both retaken shots. In each, the sentence under the pull request reads "Owlery did not rewrite the pull request's body for its head on GitHub, `9b63fc2`: GitHub lists no open pull request of the branch `owlery/send-the-export-s-changelog`, and Owlery rewrites the body only where it lists one." It stands above `bodyStaleSays` and "Merge" disabled. Only test files and records follow `b8cf53fbc`, so the shots show the code at the target. Executed and read.

What matched: whether the change still does what the issue asks. The fix range keeps each outcome's stored sentence and its place in the view. It changes only the name the list asks under and the words of the sentence. Read.

What matched: whether what worked before still works. A branch pushed by the stage or the press has its upstream set to its local name by `pushBranch`, so `pushedAs` gives the local name and the list is the one before the fix. The existing cases of the press's rewrite stand unchanged in the fix range. The new read of git, `branchRefs`, stands inside the rewrite's `try`. A failure of git there is stored as a failed step and rests, as any step's failure does (S1). No call of `gh` is added (S7). Read.

What matched: whether the tests protect the fix. The seams the fix diff touches are `followHead` into `pushedAs` and `branchRefs`, `followHead` into `followCleared`'s branch, `followHead` into `rewriteFailureSays`'s branch, and the screenshot view into `rewriteFailureSays`. The close's mutants claim a break of each of the first three, each red. This round read them and ran one again (break 1). The fourth is the screenshot run's wait on the sentence, which the retaken shots show passing at the code of the target. Executed and read.

What matched: the merge of the release branch. `git show --cc 3bdf50c5f` prints no line of diff. The merged `docs/architecture.md` and `docs/design.md` still hold each `to:` text of `## Rule changes` once (`git grep -c -F` of four of them, executed). #1508 changed other rows and paragraphs of the same files. Round 1's `## Not judged` row on this merge is answered. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. It is no case: `VIEWS` is read in its own file and was exported at the merge base, and the change adds only the view `rewrite-failed` to it, as round 1 found. Executed.

What matched: the new cases against their groups. The adoption case in `daemon-pull-request.test.ts` is the one case of the watch's rewrite of a pull request the look found under a name other than the local one. The fallback case in `daemon-open-pull-request.test.ts` is the one case of a branch git holds no remote name of. Neither repeats a case of `pull-request-find.test.ts`, which holds `pushedAs` alone and not the watch's list. Read.

What matched: the suite label. The close of finding 1 names narrow runs and `agentic red` and `agentic mutate` runs alone, and no record says the whole suite passed. Read.

What matched: the release brief's items 3, 4 and 6. Round 1's search of the work item's directory for a path of the machine, run again at the target, printed only round 1's own quote of its search words. The diff names no other product. The correction row of `468b72a4e` rewrote S3, and the fix keeps the script-read parts: no `to:` line of `## Rule changes` states the name the watch lists under, the `why:` of `## Removes` still holds because no case that stood before this work changed what it asserts, and the *Phases* cells name the same runs. Executed and read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the one subject of a work item's pull request, and the fix range grew it by the read of the name the remote holds the branch under, inside the watch's rewrite.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of the daemon's watch and its look, and the fix range grew it by one case of the watch's rewrite of a pull request the look found.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the screenshot run's views, and the fix range changed one view's expected sentence and its comment.

One subject: `apps/desktop/test/view-line.test.ts` still holds the cases of the words a work item's line and its view give, and the fix range changed one literal of the sentence.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a person's push from the Changes tab, and the pull request stage, should push to the name the remote holds the branch under where the look adopted a pull request found by another name. Both push `<commit>:refs/heads/<local name>` (`hand-push.ts:73`, `github.ts:321`), so such a push would leave the adopted pull request's branch where it stood and make a second branch on the remote. It predates this work, and it is outside #1435's ask. Listed by `git grep -n 'heads/\${' -- apps/desktop/src` (executed). | `apps/desktop/src/daemon/hand-push.ts`, `apps/desktop/src/daemon/pull-request-send.ts#sendHead` | the orchestrator, which weighs filing it as an issue |
| The run on the real path of the plan's *Phases* row 1, which `gaps.md` `## Not verified` gives the orchestrator. | `gaps.md` `## Not verified` | the orchestrator |
| The broad gate, which this round did not run (contract rule 2). The suite stands `unverified`. | the work item's branch at the round's target | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, from the repository's top | Named `daemon-pull-request.ts` (868 lines, 849 at the merge base), `index.html` (1983, 1982), `daemon-pull-request.test.ts` (854, 829), `screenshots-views.ts` (905, 892) and `view-line.test.ts` (914, 908). Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, from the repository's top | Printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. Exit 0. |
| Break 1: `item.baseBranch` replaced with `null` in the call of `pushedAs` at `daemon-pull-request.ts:530`, then `node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts test/daemon-pull-request.test.ts -t "round 1 finding 1"` in `apps/desktop`, restored after | 1 failed: the fallback case of `daemon-open-pull-request.test.ts`, at its `--head` assertion, `[ 'owlery/cleared-work', 'main' ]`. The adoption case of `daemon-pull-request.test.ts` passed, since its upstream is not the base. |
| `git status --porcelain` after the restore | Printed nothing. |
