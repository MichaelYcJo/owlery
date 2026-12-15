# Review round 5: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

```iadd
target: ed35217cc, fixes 40fd19b93..ed35217cc
```

This is a verifying round. It read round 4's record first, then the range `40fd19b93..ed35217cc`. The range holds four kinds of commit. `ffa517056` records round 4. `c2311b297`, `4a33f4377`, `52e86b65a`, `be8180994` and `2d4244e70` are fix pass 4, the close of round 4's finding 1. `53c777495` merges the release branch at `65097712d`. `ed35217cc` writes the close and rewrites H5 in place. The range holds a merge of the base, so the round reviewed as `skills/code-review/merge-round.md` states: the branch's own commits, the merge's resolution with `git show --cc 53c777495` against both parents, and the work item against the merged tree.

The facts carried from rounds 1 to 4, and not established again, are coordinates only. The keeper lives in `apps/desktop/src/daemon/ready-worktree.ts` and its file in `ready-worktrees-file.ts`. A ready worktree's removal is `ReadyKeeper.removeReady`, and git's removal is `worktree-loss.ts#removeWorktree`. Every verdict below was reached at `ed35217cc`. `<root>` is the branch's worktree. `<clone>` is a `git clone --no-local` of `<root>` at `ed35217cc` in the round's scratch folder. The worktree's `node_modules` and `apps/desktop/node_modules` were copied into it, since `pnpm-lock.yaml` is the same at the target and at `53c777495`.

## Findings

### 1. The daemon's start forgets a ready worktree of a repository Owlery no longer keeps where git refuses its removal or a stop cuts it after the unlock, so no later start removes it

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/ready-worktree.ts:295-337`, `apps/desktop/src/daemon/ready-worktree.ts:151`, `apps/desktop/src/daemon/ready-worktree.ts:284-294`, `apps/desktop/src/daemon/ready-worktree.ts:460`, `apps/desktop/test/ready-worktree.test.ts`, `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md:32`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts` in `<clone>/apps/desktop`; executed `git grep -n -F -e 'no longer keeps' -e 'locked worktree stays' -- apps/desktop/src/daemon/ready-worktree.ts apps/desktop/src/daemon/ready-worktrees-file.ts agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` at `<root>`; read `apps/desktop/src/daemon/ready-worktree.ts:477-490`, `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md:96`
reopens: round-4#1
recurs: round-4#1
```

Why it matters: round 4's close does not hold for its class. Its fix commit `c2311b297` names two defects: a repository added again had keeping turned back on, and "a stop that left that worktree unlocked left it on the disk". The first holds fixed: round 4's probe, written again, read `shown null`, no ready worktree and one start of the command after the next start (`## Probes`). The second is fixed only on the turn-off's path. The unit is `ReadyKeeper.start`, the method round 4's finding 1 named at `:294-332` of its target. H5, as `ed35217cc` rewrote it, has the file list "each ready worktree of a repository Owlery no longer keeps until git has removed it". The start breaks that for a repository whose keeping the file holds while the store no longer keeps it.

The start forgets that keeping at its step's first line (`ready-worktree.ts:301`). Then `keeping` is undefined for the rest of the step. So the start never reaches the branch that removes the keeping's worktree by its folder (`:322-327`), nor the branch that clears a cut take (`:328-334`). It removes only what git lists locked with H1's reason (`:310-312`). `removeReady` unlocks before git's removal (`:481`). A refusal therefore leaves the worktree unlocked, and so does a stop after the unlock. The start then writes the file without the keeping and lists nothing (`:336`). No later start visits the repository, since the store does not keep it and the file names it nowhere. Where the person adds the repository again, the start's loop finds no lock, and leaves the worktree too. For this repository that worktree holds 435 MB (G10).

The probe showed both paths. In case A, the file held the keeping, the store did not keep the repository, and the worktree stood unlocked, as a stop after the unlock leaves it. After the first start and again after a second, the worktree stood, git listed it, and the file held no keeping and listed nothing as leaving. In case B, git refused the start's removal ("validation failed, cannot remove working tree"), with the worktree's `.git` file moved away. After the file was moved back and a second start ran, the worktree stood with no lock, and the file listed nothing. Case C took the turn-off's path with the same unlocked worktree, and its next start removed it. So the defect is the start's own path.

This is how a keeping of a repository the store no longer keeps comes to stand in the file. A repository's removal forgets it in the store first, then queues the turn-off in the repository's step (`daemon-repositories.ts#removeRepository`). That step waits for the step under way, and `drop` waits for a ready setup's end before its first write. A daemon stopped in that wait leaves the keeping in the file.

The fix lists, in the start's step of a repository the store no longer keeps, each ready worktree the step would remove, before any removal runs. It writes the file once, and the start's loop over the list removes each one and ends its listing as it stands. The replaced lines of the step handle three kinds of input. A worktree git lists locked with H1's reason is removed at once; the fix keeps it for a repository the store keeps, and lists it for one it does not. The worktree the forgotten keeping names is ignored today; the fix lists it. The folders of a take the forgotten keeping names are ignored today; the fix lists each one no work item holds, as the branch at `:328-334` does for a keeping that stays. A step whose listing of the repository's worktrees fails lists the forgotten keeping's worktree, so a later start tries again. The snippet has no precondition at an OS boundary: every removal still goes through `removeWorktree`.

The search above printed the statements the fix reaches: the field's docstring at `ready-worktree.ts:151` ("a turn-off of a repository the store no longer keeps ended its keeping"), the start's docstring at `:289`, the comment at `:460`, and `gaps.md:32`. `gaps.md:32` says the start's path is not done, and that "the locked worktree stays on the disk", where case B read it unlocked. The fix pass removes that paragraph once the start lists the worktree. `ready-worktree.ts:213` (`turnOff`) and H5 at `frame/design.md:96` state other facts, and H5 then holds as written. The search is a sample of the fact's wordings.

```ts
// apps/desktop/src/daemon/ready-worktree.ts, ReadyKeeper.start: the step of each repository, from its first line to the start's loop over the list
      await this.step(repo, async () => {
        // A keeping of a repository the store no longer keeps is forgotten, and each ready worktree the step removes for it is listed as leaving first (H5), so a refusal or a stop leaves it listed for the next start.
        const forgotten = kept.has(repo) ? undefined : this.keepings.get(repo);
        if (forgotten !== undefined) {
          this.keepings.delete(repo);
          altered = true;
        }
        const keeping = this.keepings.get(repo);
        const own = keeping?.state === "ready" && keeping.worktree !== null ? placeOf(keeping.worktree.folder) : null;
        const listing: string[] = forgotten?.worktree ? [forgotten.worktree.folder] : [];
        if (forgotten?.taking) {
          const held = new Set(this.uses.store.workItems().map(({ item }) => placeOf(item.worktree)));
          for (const folder of [forgotten.taking.from, forgotten.taking.to]) if (!held.has(placeOf(folder))) listing.push(folder);
        }
        let listed: string;
        try {
          listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES);
        } catch {
          // The file is written after the steps, and lists what the forgotten keeping named.
          for (const folder of listing) this.leaving.set(folder, repo);
          return;
        }
        for (const { folder } of listedWorktrees(listed).slice(1).filter(({ lockReason }) => lockReason === READY_REASON)) {
          if (placeOf(folder) === own) continue;
          if (kept.has(repo)) await this.removeReady(repo, folder);
          else listing.push(folder);
        }
        if (listing.length > 0) {
          for (const folder of listing) this.leaving.set(folder, repo);
          // Written before any of these removals runs.
          this.changed();
        }
        for (const [folder, of] of [...this.leaving]) {
          // the start's loop over the list, as it stands
```

```ts
// apps/desktop/src/daemon/ready-worktree.ts:151, the field's docstring
  /** The ready worktrees leaving, by their folder, each with its repository's main checkout's folder: ready worktrees of a repository the store no longer keeps that git has not yet removed, listed by a turn-off that ended the keeping while the worktree stood, or by a start before it removed the worktree. The file lists them apart from the keepings, so a start visits each one's repository with keeping off, whether or not the store keeps the repository again by then, and removes the worktree whether or not git still lists it locked. */

// apps/desktop/src/daemon/ready-worktree.ts:289, the start's docstring: the sentence on a repository the store no longer keeps
   * A repository the store no longer keeps has its keeping turned off, and
   * each ready worktree the start removes for it, the one its keeping names
   * and each git lists locked, is listed as leaving before the removal runs.

// apps/desktop/test/ready-worktree.test.ts, a case of "the keeper of ready worktrees"
it("lists as leaving, before it removes it, the ready worktree of a repository the daemon no longer keeps whose keeping its file holds, so a refusal or a stop after git's unlock leaves it for the next start", async () => {
  const k = await readyOne();
  const ready = linked(k.repo)[0]!.folder;
  await k.keeper.close();
  k.repos.length = 0;
  // The stop also took the worktree's `.git` file, and git's unlock had run, so git refuses the next start's removal and lists the worktree unlocked.
  git(k.repo, "worktree", "unlock", ready);
  renameSync(join(ready, ".git"), join(ready, ".git-away"));
  const refused = k.again();
  await refused.start();
  await refused.close();
  expect([existsSync(ready), readKeepings(k.runDir)]).toEqual([true, { keepings: new Map(), leaving: new Map([[ready, k.repo]]) }]);
  renameSync(join(ready, ".git-away"), join(ready, ".git"));
  const next = k.again();
  await next.start();
  expect([existsSync(ready), linked(k.repo), readKeepings(k.runDir)]).toEqual([false, [], { keepings: new Map(), leaving: new Map() }]);
});
```

```iadd
verdict: deferred #1327
answer: the third finding of the chain round-3#1 → round-4#1; CLAUDE.md *Review* defers a should there to a follow-up issue, which holds the path and links this record.
```

### 2. A ready worktree of a repository Owlery keeps is left on the disk, unlocked and named by no record, where git refuses its removal or a stop cuts it after the unlock

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/ready-worktree.ts:451-476`, `apps/desktop/src/daemon/ready-worktree.ts:477-490`, `apps/desktop/src/daemon/ready-worktree.ts:322-334`, `apps/desktop/src/daemon/ready-worktree.ts:265-273`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round5b.test.ts` in `<clone>/apps/desktop`; read `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md:80`, `:83`, `:92`, `:96`
reopens: round-4#1
recurs: round-4#1
```

Why it matters: round 4's close does not hold for its class here either. Its `answer:` lists each path out of `ReadyKeeper.drop`, since round 4's finding carried a `recurs:` line. It names a refused removal and a stop after the unlock only where `kept` is false, the case the list covers. It lacks those two paths where `kept` is true: the switch's turn-off, a hold and a remake. The unit is `drop`, which round 4's finding named at `:456` of its target, with `removeReady`, which `drop` calls.

`removeReady` unlocks the worktree, then asks git to remove it (`ready-worktree.ts:481-482`). Where git refuses, or a stop comes between the two, the worktree stands with no lock. `drop` has already set `keeping.worktree` to null (`:458`) and written the file. A start then finds no lock with H1's reason, and the file names no worktree. Row *A ready worktree no record names* has a worktree with no lock never touched. The same holds in three other places that unlock before git's removal: the start's removal of a keeping's worktree whose setup had not ended (`:322-327`), the start's clearing of a cut take (`:328-334`), and a take git refused (`:265-273`).

The probe showed three paths. In case D, the switch turned keeping off while git refused the removal: git listed the worktree with no lock, and after the next start it still stood, with keeping off and nothing listed. In case E, the switch's turn-off was cut by a stop after the unlock: after the next start the worktree stood with no lock. In case F, a change of the command held the ready worktree while git refused its removal: the state read `held`, and after the next start the worktree stood with no lock.

The frame does not decide this. Row *Keeping turned off* has the daemon unlock the worktree and remove it with git. H1 has the daemon know a ready worktree by its lock alone. H5 lists a worktree as leaving only for a repository Owlery no longer keeps. None says what the daemon does with a ready worktree whose removal git refused or a stop cut after the unlock. The daemon's next start breaks on it, since it cannot find that worktree again. So does the person: the window shows no ready worktree, and 435 MB stays on the disk (G10).

```text
The choice the frame leaves open: what the daemon does with a ready worktree of a repository it keeps
whose removal git refused, or a stop cut after `git worktree unlock`.

- List it as leaving, whatever the store keeps, from before the unlock until git has removed it. H5
  then lists ready worktrees of kept repositories too, and the start removes them as it removes those
  of a repository it no longer keeps.
- Remove a locked ready worktree with git's double force and no unlock first. A refusal or a cut then
  leaves the worktree locked, and H1's lock finds it at the next start. Row *Keeping turned off* then
  does not unlock first, and `worktree-loss.ts#removeWorktree` gains a way to force twice.
- Leave it, and say in `README.md` how a person finds a worktree whose folder starts with
  `.owlery-ready-` and that git lists with no lock.
```

```iadd
verdict: deferred #1327
answer: the third finding of the same chain; deferred to the same issue, with the three ways the frame could decide it.
```

## Confirmations

What matched: the change does what issue #135 asks, and the range narrows none of it. Fix pass 4 changes how the keeper's file holds a repository Owlery no longer keeps, and the merge brings in other work. Each item of the issue's *Done when* stands where rounds 1 to 4 read it.

What matched: what worked before the merge still works after it. `git show --cc 53c777495` shows three resolved conflicts, and each keeps both sides. In `agentory/config.json`, the `screenshots` entry holds this work's `screenshots-ready.ts` beside the base's `screenshots-check.ts`, `screenshots-adoptions.ts` and `fixtures/sample-gh/`. In `apps/desktop/test/screenshots.ts`, `VIEWS` is the base's list with `check-failed`, since this work adds no view name, and the docstring keeps this work's sentences with the base's last one. In `apps/desktop/test/screenshots-views.ts`, the imports drop the names the base moved to `screenshots-adoptions.ts`, and keep this work's `screenshots-ready` and `TAKEN_READY_SAYS`. `git grep` at `53c777495` finds no `dropGateOutput` in `daemon-creation.ts` and none of the moved names in `screenshots-views.ts`. The auto-merged `daemon.ts`, `daemon-creation.ts`, `protocol.ts`, `facts.ts`, `renderer.ts` and `index.html` each join the two sides' hunks, which touch different lines. Each was read against both parents with `git diff 30c08b5f5 2d4244e70` and `git diff 30c08b5f5 65097712d`.

What matched: the tests protect the fix diff where the fix reaches. The seam the diff touches is the file's module against the keeper: `readKeepings` now returns the keepings and the list, and `writeKeepings` takes the list. Fix pass 4's mutation run holds both sides of it, with the constructor's read, `changed()`'s write and the file's reads and write of the list among its 19 red mutants. This round read that claim against the cases, and broke no unit of its own. The two findings above are paths no case reaches.

The new cases of `ready-worktree.test.ts` were read against the cases of the turn-off and the start. "finds keeping off at its next start for a repository added again" alone holds the added-again path. "removes at its start the ready worktree its file lists as leaving where a stop during git's removal left it unlocked" alone holds an unlocked listed worktree. "removes at its start each ready worktree its file lists as leaving in the visit of that worktree's own repository" alone holds a listing that names another repository and a start that cannot list it. None repeats a case of its group.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed no line, so no case this change adds or changes is a candidate to judge.

One subject: `apps/desktop/src/daemon/daemon.ts` the root still builds and wires each subject, and the merge added only the base's wiring of the failed checks' texts beside this work's keeper.

One subject: `apps/desktop/src/renderer/index.html` the file is the window's one page of markup and styles, and the merge added only the base's markup beside this work's.

One subject: `apps/desktop/src/renderer/renderer.ts` the file is the renderer's entry that wires the window's modules and draws the lists, and the merge added only the base's wiring beside this work's.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the file holds the built app's dialogs that the menus open, and this round's range does not change it.

Findings 1 and 2 each stand at a chain's third finding. Each carries `recurs: round-4#1` and `reopens: round-4#1`. Round 4's finding 1 carries `recurs: round-3#1`, so the chain is `round-3#1`, `round-4#1`, then finding 1 and finding 2 of this round. Both are `should`.

## Nits

| What differs | Location |
|---|---|
| H5 says "a start visits that repository with keeping off". Where the person added the repository again and turned keeping on before the stop, the start visits it with keeping on and refreshes it (`ready-worktree.ts:295-337`). What the sentence means is that the list holds no keeping, so the list turns no keeping on. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md:96` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this pull request owes the operations of `## Rule changes` written into `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md`. Carried from round 1 as its question. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md` `## Rule changes` | the orchestrator |
| The run on the real path of fix passes 3 and 4, through the daemon bundled into `dist/`. The row of `gaps.md` *Not verified* names the orchestrator for it, so the open row is no finding. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator |
| The suite of `apps/desktop`, its typecheck and the documents' leg over the whole tree, at the merged tree among them. `gaps.md` *Not verified* labels them for the broad gate, and that label is honest. The round took no run whose only question was whether the build's cases pass. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator, in its runs on the real path and then its broad run, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* orders them |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | Named `apps/desktop/src/daemon/daemon.ts` (994 lines, 990 at the merge base), `apps/desktop/src/renderer/index.html` (1868, 1857), `apps/desktop/src/renderer/renderer.ts` (872, 871) and `apps/desktop/test/menu-dialogs.test.ts` (811, 758), each past the guide of 800, and exited 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Printed no line and exited 0. |
| Probe `test/test_tmp_round5.test.ts`, written in `<clone>` alone with the helpers of `ready-worktree.test.ts`. Case A: a ready keeping in the file, the store emptied, the worktree unlocked by hand, then two starts. Case B: the same with the lock kept and the worktree's `.git` moved away during the first start, then moved back before a second. Case C: the turn-off's path, held in the queue, the worktree unlocked by hand and the queue closed, then a start. Run with `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts` in `<clone>/apps/desktop` | A after each start: `{"stands":true,"linked":1,"file":{"keepings":[],"leaving":[]}}`. B logged "validation failed, cannot remove working tree", and after the second start: `{"stands":true,"linked":[null],"file":{"keepings":[],"leaving":[]}}`. C after the start: `{"stands":false,"linked":0,"leaving":[]}`. |
| Probe `test/test_tmp_round5b.test.ts`, written in `<clone>` alone the same way. Case D: the switch's turn-off with the worktree's `.git` moved away, then a start. Case E: the switch's turn-off held in the queue, the worktree unlocked by hand and the queue closed, then a start. Case F: `.worktreesetup` changed with the worktree's `.git` moved away, a refresh, then a start. Run with `node scripts/test-in-electron.mjs test/test_tmp_round5b.test.ts` in `<clone>/apps/desktop` | D: git listed the worktree with lock `null` after the turn-off, and after the start: `{"stands":true,"locks":[null],"shown":null,"file":[],"leaving":[]}`. E after the start: `{"stands":true,"locks":[null],"shown":null,"leaving":[]}`. F after the hold: `{"state":"held","locks":[null]}`, and after the start: `{"stands":true,"locks":[null],"state":"held"}`. |
| Round 4's probe written again from its row, as `test/test_tmp_round4.test.ts` in `<clone>`, reading the file's keepings and its list; then `node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts` in `<clone>/apps/desktop` | Before the stop: "shown null; file names the repository true; ready worktrees git lists 1; starts of the command 1". After the next start: "shown null; file names the repository false; ready worktrees git lists 0; starts of the command 1". |
