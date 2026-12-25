# Review round 1: 1798136107-one-repositorys-change-holds-no-other

```aicd
target: 8f3d089b6 against origin/release/next
```

## Findings

### 1. A release a person opens, continues or takes issues on in one repository still waits for another repository's hook

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-releases.ts:500`, `apps/desktop/src/daemon/daemon-releases.ts:143`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_openings.test.ts`; executed `git grep -nE "presses|turn of the presses" -- apps/desktop/src/daemon/daemon-releases.ts`; read `apps/desktop/src/daemon/daemon-releases.ts:340`
```

Why it matters: `openings` is one promise for every repository, and each press of "Open a release", of its continue and of the hand-over of further issues waits for the press before it (`daemon-releases.ts:257`, `:292`, `:341`). A press holds it through its hand-over, which makes each work item's worktree and runs the repository's hooks. The probe opened a release in repository `one`, whose `post-checkout` hook hung, and then one in repository `two`. Ten seconds later the press in `two` had made no call of `gh` and had no answer, while a plain creation in `two` was answered at once. The press in `two` was answered once the hook of `one` was ended. The hold lasts up to ten minutes for each git of the hand-over.

What the person asks for in `two` makes work items and their folders. The issue's first *Done when* item has a creation in another repository begin at once, and the rule this work adds to `docs/architecture.md` *Overall layout* says that a change of one repository does not wait for another's. The first bullet of `changelog.md` tells the person the same of a work item they create. The step the hand-over queues does wait for its own repository alone, but the press never reaches that step. Nothing in the records names this hold: `trail/phases/phase-2.md` counts the release files among those that "speak of other queues". `frame/design.md` *Scope* defines a change as a step passed to `queueChange`, so its search does not find it.

The turn itself has to stay for one repository. It keeps a second press from opening a release while the first one still reads GitHub, and from handing one issue over twice (the cases A10, O10 and T6 of `daemon-releases.test.ts`). The replaced lines handle four things, and the fix keeps each: presses of one repository run in the order they came, a press that failed holds back none after it, a press whose turn comes after the close is refused with the closing sentence, and the close waits for each press through `watch`. A press whose repository cannot be read shares one order with the others of its kind, and is refused by its own reads as today. `daemon-publish-draft.ts#inTurn` already keeps such a turn for each repository.

The statements the search printed that the fix rewrites are the module comment at `:29` to `:31` ("whichever repository they name"), and the comments at `:142`, `:238`, `:290`, `:325` and `:498`, each of which then means the presses of the same repository. The search on these words is a sample. The case owed stands in `daemon-releases.test.ts` or `daemon-two-repositories.test.ts`: two repositories with a remote each, a hook that hangs in the first one's hand-over, and an opening in the second that is answered with `releaseOpened` meanwhile.

```ts
  // The tail of the presses of each repository that open or continue a release or take issues on, by the repository's id, and of those that name none the daemon keeps, under null: they run one after the other.
  private readonly openings = new Map<number | null, Promise<void>>();
  // Settles once every press asked for so far stands in its repository's turn.
  private placing: Promise<void> = Promise.resolve();

  /** Runs a press in the turn of its repository's presses, in the order they came, and answers the request with an `error` where it throws. The close waits for it, and a press whose turn comes after the close is answered with the sentence that the daemon is closing, so `stopped`. */
  private inTurn(socket: WebSocket, requestId: number, repository: () => Promise<number | null>, work: () => Promise<void>, stopped = "the release was not opened"): void {
    const of = repository().catch(() => null);
    const placed = this.placing.then(async () => {
      const id = await of;
      const turn = (this.openings.get(id) ?? Promise.resolve()).then(() => (this.closing.signal.aborted ? Promise.reject(new Error(`The daemon is closing, so ${stopped}`)) : work()));
      this.openings.set(id, turn.catch(() => undefined));
      // Wrapped, so the presses after it wait for its place and not for its end.
      return { turn };
    });
    this.placing = placed.then(() => undefined);
    this.watch(socket, requestId, placed.then(({ turn }) => turn));
  }

  // openRelease passes:
  async () => {
    const folder = await this.checkout(message.repo);
    return this.uses.store.repositories().find((kept) => kept.folder === folder)?.id ?? null;
  }
  // continueRelease and takeOnIssues pass:
  async () => {
    const { release } = message as { release?: unknown };
    return typeof release === "number" ? (this.releases.release(release)?.repositoryId ?? null) : null;
  }
```

```aicd
verdict: fixed 26c201236
answer: The presses stand in a `ChangeQueue` of their own, `daemon-releases.ts#presses`, in place of the paste-ready map: an order for each repository, apart from the changes a press's hand-over waits among. The round's case stands in `daemon-releases.test.ts`: while a hook hangs in one repository's hand-over, another repository's opening, continue and take-on are answered, the hung repository's own next press waits, and it is taken once the hook ended. It is red with one order for all. What the replaced turn handled, each kept with its case: the order of one repository's presses (A10, O10, T6, and the new case for a continue); a failed press holds back none after it (the new case, and S8 of `change-queue.test.ts`); a press whose turn comes after the close is refused with the closing sentence (T7); the close waits for each press (A11, A12, T7). Across repositories the turn also protected these without saying so. The store of releases needs no turn, since each write is whole and made with no wait and the next id is counted with none. The daemon's start continues no opening. One thing is dropped: two clones of one GitHub repository, kept as two repositories whose folders differ in name, no longer take turns to read a milestone's description and write it back, so one write can lose the line the other added, as a write by another machine already could. Two repositories whose folders bear one name still share an order. A press whose folder git could not say is refused with why, and one that names no release kept is refused by its own reads; neither waits. `68bedc3f8` adds the case of the first. Seven mutants are red: one order for all, no repository named by the opening, by the continue and by the take-on, the unread guard, the refusal after the close, and the place not taken after the close. The last survived at first, and `429bffe79` adds its assertion to T7. The finding's search, run again, prints the module comment, the field, the comments of the three users and `inTurn`; each now speaks of one repository's presses.
location: `apps/desktop/src/daemon/change-queue.ts`, `apps/desktop/test/daemon-releases.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798136107-one-repositorys-change-holds-no-other/frame/design.md`, `agentory/threads/1798136107-one-repositorys-change-holds-no-other/changelog.md`
```

### 2. An archive, a restore, a repository's setup, an adoption, a carry and a setup run again can stop waiting for their own repository, and no case fails

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-archive.ts:323`, `apps/desktop/src/daemon/daemon-archive.ts:397`, `apps/desktop/src/daemon/daemon-repositories.ts:309`, `apps/desktop/src/daemon/daemon-adoptions.ts:137`, `apps/desktop/src/daemon/carry-place.ts:67`, `apps/desktop/src/daemon/daemon-panes.ts:278`, `apps/desktop/src/daemon/daemon-chain-start.ts:211`, `apps/desktop/test/daemon-two-repositories.test.ts`
evidence: executed `agentic mutate src/daemon/daemon-archive.ts --cwd . --replace '{ workItem: message.id }, archive)' '{ workItem: -1 }, archive)' --replace '{ workItem: message.id }, () => this.restoreRemoved' '{ workItem: -1 }, () => this.restoreRemoved' --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-two-repositories.test.ts test/daemon-archive.test.ts"`; executed the further breaks of `## Probes`
```

Why it matters: since this work, each caller says which repository its step changes, and a step that names none the store holds waits in no order. A wrong name therefore lets an archive's removal or a restore run beside a creation or a delete of the same repository, which is what the one queue made impossible. The code names each repository rightly today. But with the name taken away, an archive and a restore still passed `daemon-two-repositories.test.ts` and `daemon-archive.test.ts`. The setup of a repository's records, an adoption, a carry in the main checkout, a setup run again and three chain starts each passed the files of their subject too.

S2 of `frame/design.md` promises that a repository's changes run one after another. `trail/phases/phase-2.md` says that an archive and a restore waiting in their own repository is held "by the seams the mutants below broke", and its table has no such mutant.

The case below was run in the round's clone. It passed at the target, and it failed with the name taken from the archive and from the restore. It covers the messages a client sends. The chain starts the daemon queues itself (`startChain`, `startAfterCreation`, `resumeCuts`) and a carry stand outside it, and the fix pass owes each of these a line in it or a case of its subject. Three files were run against the chain starts, so another file may hold one of them.

```ts
// In daemon-two-repositories.test.ts, over one repository. It also imports `pause` of `./waits`.
it("wait in one repository for the change under way in it, whichever message asks for them (S2)", async () => {
  const { base, one, c, creates, created, answered } = await twoRepositories();
  const { id: stands } = await created(creates(one, "Stands"));
  const { id: removed } = await created(creates(one, "Removed"));
  expect(await archiveRemoving(c, removed)).toMatchObject({ type: "done" });
  const { stamp } = await restorePlanOf(c, removed);
  const [begun, goes] = [join(base, "begun"), join(base, "goes")];
  cleanups.push(() => writeFileSync(goes, ""));
  standIn(hookOf(one), `case "$PWD" in */held) touch '${begun}'; while [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.02; done ;; esac`);
  creates(one, "Held");
  await until(() => (existsSync(begun) ? true : undefined), "the hook of the creation under way");
  // Each is refused or carried out at its turn, so an answer before the creation ends says that it did not wait.
  const asked = [
    { type: "archiveWorkItem", id: stands, running: NONE_RUNNING, removeFolder: { stamp: "another", keep: [] } },
    { type: "restoreWorkItem", id: removed, stamp, setupCommand: null },
    { type: "renameWorkItem", id: stands, title: "Stands", branch: true },
    { type: "runSetup", workItemId: stands, setupCommand: null, cols: 80, rows: 24 },
    { type: "startInspection", workItemId: stands },
    { type: "startPullRequestStage", workItemId: stands },
    { type: "startPastHold", workItemId: stands },
    { type: "setUpRecords", id: 1, broadGate: "", stamp: "another" },
    { type: "settleRecords", id: 1, stamp: "another" },
    { type: "adopt", id: 1, stamp: "another" },
    { type: "removeRepository", id: 1, workItems: [], running: NONE_RUNNING },
  ];
  asked.forEach((message, at) => c.send({ ...message, requestId: 100 + at }));
  await lossOf(c, stands);
  // A wait that measures time on purpose: a step that waits for nothing is answered within it, after its reads of git.
  await pause(1500, "a step that waited for no change is answered within it");
  const early = () => asked.filter((_, at) => answered(100 + at)).map(({ type }) => type);
  expect(early()).toEqual([]);
  writeFileSync(goes, "");
  await until(() => (early().length === asked.length ? true : undefined), "the answer of each change");
});
```

```aicd
verdict: fixed c86fefa5b
answer: The code cannot refuse a wrong name in one place. An id the store does not hold is also what a client's stale press names, which its own reads refuse with their sentence (S5), and a chain's start changes no folder a check could compare. So a table in `changes-named.test.ts` asks for 20 steps in the second of two repositories and reads the order each is placed in, with no step run and no wait that measures time. It holds the finding's messages, `startChain`, `startAfterCreation`, a request's turn, the hand-over, the carry and the turns of both holds; a second case holds `resumeCuts` and a removal with no manifest at a daemon's start. The starts after an answer and after a taken step are read in `chain-no-request.test.ts` and `chain-pull-request.test.ts`. Each name was broken by a mutant and each is red. One survived at first, the step of the hold on earlier work that starts the chain (`daemon-prerequisites.ts`); `ddea461bf` adds its case to `prerequisites-turn.test.ts`, red with the name taken, and `3395cfe6a` closes a race in that case, which had failed once. `phase-2.md` now says that no case or mutant of the phase held these names, says which removal its archive mutant broke, and that its search missed the turn of the presses.
location: `apps/desktop/test/changes-named.test.ts`, `apps/desktop/test/chain-no-request.test.ts`, `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/prerequisites-turn.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798136107-one-repositorys-change-holds-no-other/trail/phases/phase-2.md`
```

## Confirmations

What matched: what worked before still works, and the state two repositories' steps share across a wait holds. Read were each caller of `queueChange` to its end and the stores they write. The ids of work items and requests are counted up with no wait (`apps/desktop/src/daemon/repositories.ts:556`, `:564`). A block is held from its choice to its store, and the taken ready worktree's from the same turn of the event loop (`apps/desktop/src/daemon/port-claims.ts:41`, `apps/desktop/src/daemon/ready-worktree.ts:299`). The caps on agents and heavy commands are counted outside the order. A chain's hold on other work reads its own repository alone (`apps/desktop/src/daemon/daemon-prerequisites.ts:330`).

What matched: no wait closes on itself. The callers that wait for a step they queued are a release's hand-over, the keeper of ready worktrees, the turn of `daemon-prerequisites.ts` and a send of line comments, and each stands outside every order while it waits. No step asks for the order of another repository. A creation that takes a ready worktree tries the failed removal in its own step.

What matched: #705 and this work meet without harm. A merge asks for a worktree's turn while it holds its base's, and refuses to wait for it (`apps/desktop/src/daemon/daemon-word.ts:841`), so a chain's start that holds its repository's order and waits for that turn waits only for the merge's calls, which end at their limit. `apps/desktop/src/daemon/merge-ask.ts` asks for no order of changes. The two rules in both editions of `docs/architecture.md` do not contradict each other.

What matched: the start and the close. No step takes its place before the read of the archives' stores has ended (`apps/desktop/src/daemon/change-queue.ts:63`), and the removals that read leaves queue behind it. The close waits for the placing and for each order, before and after its signal (`apps/desktop/src/daemon/daemon.ts:451`, `:459`).

What matched: the rules of `frame/design.md` `## Rule changes` stand in both editions of `docs/architecture.md` as given, and the two editions say one thing.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the starts of a chain and what refuses them; its new lines name the repository of each start.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` still holds the panes; the change is one import and one argument.

One subject: `apps/desktop/src/daemon/daemon-word.ts` still holds the person's words and the worktree's turn they are written in; the change is one import and two arguments.

The one pair `case-candidates.mjs` prints stands: `prerequisites-turn.test.ts:156` and `usage-hold-turns.test.ts:83` hold the same promise of two subjects, the hold on earlier work and the hold on the usage limit, each with a queueing of its own that can break alone.

The choices the build took from the `left to the build` rows hold as code: a step names its repository by a typed value, the hold on a taken block stands in `port-claims.ts`, and a step whose folder's repository is unread waits in no order and makes nothing.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at this tree | `gaps.md` `## Not verified` | the orchestrator, by the broad run |

## Probes

Each command ran in `apps/desktop` of the round's clone at the target. The breaks named a work item or a repository `-1`, which the store does not hold, so the step waits in no order.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_openings.test.ts`: an opening of a release in `one`, whose `post-checkout` hook hangs, then an opening and a plain creation in `two` | after 10 s the creation was answered and the opening in `two` was not, with no new call of `gh`; it was answered once the hook was ended |
| `agentic mutate src/daemon/daemon-archive.ts`, the archive and the restore, against `daemon-two-repositories.test.ts` and `daemon-archive.test.ts` | both survived |
| The same on `daemon-chain-start.ts`, for `startChain`, `startAfterCreation` and `resumeCuts`, against `daemon-stage-turn.test.ts`, `chain-handover-pane.test.ts` and `chain-no-request.test.ts` | all three survived |
| The same on `daemon-repositories.ts`, against its three files `daemon-repositories*.test.ts` | the removal of a repository red, the setup of its records survived |
| The same on `daemon-adoptions.ts`, `carry-place.ts` and `daemon-panes.ts`, against `daemon-adoptions.test.ts`, `daemon-late-reversals.test.ts` and `daemon-panes-setup.test.ts` | each survived |
| The same on `daemon-work-items.ts` (the rename), `daemon-reads.ts`, `daemon-settle.ts` and `daemon-route.ts`, against `daemon-work-items.test.ts`, `daemon-settle.test.ts` and `chain-route-change.test.ts` | each red |
| The same on `ready-worktree.ts`, its making and its removal, against `ready-worktree.test.ts`, `ready-worktree-removal.test.ts` and `daemon-ready-worktree.test.ts` | both red |
| `node scripts/test-in-electron.mjs --bail=1 test/test_tmp_own_order.test.ts`, the case of finding 2 | passed |
| `agentic mutate src/daemon/daemon-archive.ts`, the archive and the restore, against that case | both red |
