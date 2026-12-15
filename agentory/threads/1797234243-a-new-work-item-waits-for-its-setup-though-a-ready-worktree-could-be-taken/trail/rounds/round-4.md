# Review round 4: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

```iadd
target: 40fd19b93, fixes 08ae04bd6..40fd19b93
```

This is a verifying round. It read round 3's record first, then the range `08ae04bd6..40fd19b93`. The range holds three kinds of commit. `640820c5a` records round 3. `4240f493d` closes the real-path row of the held row's fixes. `0d57f8d11`, `d1198d4ce`, `343fd6017` and `eb01e8d6e` are fix pass 3, the close of round 3's finding 1. `c99a09642` adds a row to `gaps.md` *Not verified* and a paragraph to *Not done*, and `40fd19b93` writes the close, rewrites H5 in place and takes round 3's nit on plan row 121. The range holds no merge of the base. The base has moved to `65097712d` since the branch last merged it, and this round reviews no part of that move.

The facts carried from rounds 1 to 3, and not established again, are coordinates only. The keeper lives in `apps/desktop/src/daemon/ready-worktree.ts` and its file in `ready-worktrees-file.ts`. The daemon's queue of changes is `apps/desktop/src/daemon/daemon.ts#queueChange`, and the removal of a repository is `daemon-repositories.ts#removeRepository`. Every verdict below was reached at `40fd19b93`. `<root>` is the branch's worktree. `<clone>` is a `git clone --no-local` of `<root>` at `40fd19b93` in the round's scratch folder. The worktree's `node_modules` and `apps/desktop/node_modules` were copied into it, since the manifests at the target are the same as at `08ae04bd6` and at the base.

## Findings

### 1. A repository removed from Owlery and added again, whose ready worktree git refused to remove, has keeping turned back on at the daemon's next start, though the person never turned it on

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/ready-worktree.ts:456`, `apps/desktop/src/daemon/ready-worktree.ts:348-353`, `apps/desktop/src/daemon/ready-worktree.ts:294-332`, `apps/desktop/src/daemon/ready-worktrees-file.ts:70-96`, `apps/desktop/test/ready-worktree.test.ts`, `apps/desktop/test/ready-worktree-decisions.test.ts`, `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md:96`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts` in `<clone>/apps/desktop`, at the target and again with `apps/desktop/src/daemon/ready-worktree.ts` at `08ae04bd6`; executed `git grep -n -F -e 'no longer keeps' -e 'one leaving' -- apps/desktop/src/daemon/ready-worktree.ts apps/desktop/src/daemon/ready-worktrees-file.ts agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` at `<root>`; read `apps/desktop/src/daemon/daemon-repositories.ts:120-130`, `apps/desktop/src/daemon/ready-worktree.ts:157`
regression: round-3#1
recurs: round-3#1
```

Why it matters: the unit is `ReadyKeeper.drop`, with the `leaving` map it fills and `changed()`, which writes that map into the file. It is the method round 3's finding 1 named. `frame/design.md` row *Keeping turned off* has keeping end when the person removes the repository from Owlery, and row *Keeping turned on* has it begin when the person ticks the box. H5 at `40fd19b93` has the file hold a repository Owlery no longer keeps until git has removed its ready worktree. Fix pass 3 wrote that repository into the file in the shape of a keeping that is on (`ready-worktree.ts:456`, `:350`). The defect comes from that shape. The file then carries no mark that tells a repository leaving from one whose keeping is on, and the start reads it by the store alone.

The fix rests on one condition: a name kept in `leaving` belongs to a repository the store no longer keeps. A turn-on ends the entry (`ready-worktree.ts:207`), and the removal ends it where git removed the worktree (`:462-464`). Nothing ends it where git refused the removal and the person then adds the repository again. `addRepository` (`daemon-repositories.ts:124`) tells the keeper nothing. The window then shows keeping off, since `shown` reads `keepings` alone. At the daemon's next start, the constructor reads the entry into `keepings` (`:157`). The store keeps the repository, so `start` keeps that entry as keeping on (`:298-299`). It removes the ready worktree git had refused to remove, and then refreshes the repository, which makes a new ready worktree and runs the setup command with no tick. For this repository that command is `pnpm install`, which holds 435 MB of disk (G10).

The probe removed the repository with a ready worktree standing and moved `.git` away during the removal, as the case at `ready-worktree.test.ts:458` does. It then added the repository back, left keeping off, closed the keeper and started a new one on the same file. At the target the window's state read null before the stop. After the next start it read `setting up` with the kept command, and the command had started a second time. With the keeper at `08ae04bd6`, the same probe read null after the start, and git listed no ready worktree. The keeper at `08ae04bd6` forgot the repository in the file at once, so its start visited the repository only because the store kept it, and removed the worktree with keeping off.

The fix keeps the name and drops the keeping. The file names each leaving repository in a list of its own, as the main checkout's folder alone, and its start visits it with keeping off. Each part of the current fix stays. The turn-off still forgets the keeping in memory at once and tells the lists in one send. The file still names the repository until git's removal ends, through a close that skips that removal and a removal git refuses. A turn-on still ends the name. The shape of the file's entries is the build's (`frame/plan.md` *Alternatives considered*, the row "The spelling of `ready-worktrees.json`'s entries"). An older file holds no `leaving` field and reads as no repository leaving.

The search above printed the statements the fix reaches: H5 at `frame/design.md:96`; the header of `ready-worktrees-file.ts:7` and the `Keeping` docstring at `:33`; and in `ready-worktree.ts` the field's docstring at `:151`, the docstring of `changed()` at `:347`, the docstring of `drop` at `:439` and its comment at `:452`. Its other lines, `ready-worktree.ts:213` and `:287` and `gaps.md:32`, state other facts. The search is a sample of the fact's wordings. The snippet covers the code and the docstrings. The fix pass owes H5 in its own words too: H5 is to say that the file holds, beside the keepings, the main checkout's folder of each repository Owlery no longer keeps until git has removed its ready worktree, and that a start visits each such folder with keeping off. The snippet has no precondition at an OS boundary, since it changes only what the file holds.

```ts
// apps/desktop/src/daemon/ready-worktrees-file.ts: in the header, the sentence on a repository the daemon no longer keeps
// ended, its measured size, and the folders of a take under way. Apart from
// those, it lists by its main checkout's folder each repository the daemon no
// longer keeps until git has removed its ready worktree, so a start visits that
// repository with keeping off and removes the worktree where the daemon stopped
// first. It is written whole, readable by the user

// the `Keeping` docstring, back to the keepings alone
/** What the keeper keeps for one repository whose keeping is on. */

/** The main checkouts' folders the file lists as leaving: repositories the daemon no longer keeps whose ready worktree git has not yet removed. None where no run folder is given, or where the file is absent or does not read. */
export function readLeaving(runDir: string | undefined): string[] {
  if (runDir === undefined) return [];
  try {
    const leaving = (JSON.parse(readFileSync(join(runDir, READY_FILE), "utf8")) as { leaving?: unknown } | null)?.leaving;
    return Array.isArray(leaving) ? leaving.filter((folder): folder is string => typeof folder === "string") : [];
  } catch {
    return [];
  }
}

/** Writes the keepings and the folders leaving whole to the file in `runDir`, and nothing where no run folder is given. A write that fails throws what refused it. */
export function writeKeepings(runDir: string | undefined, keepings: ReadonlyMap<string, Keeping>, leaving: readonly string[] = []): void {
  if (runDir === undefined) return;
  const repositories = Object.fromEntries([...keepings].map(([repo, keeping]) => [repo, keepingOf(keeping)]));
  writeWholeFile(join(runDir, READY_FILE), JSON.stringify({ repositories, leaving }));
}

// apps/desktop/src/daemon/ready-worktree.ts
import { type Keeping, readKeepings, readLeaving, writeKeepings } from "./ready-worktrees-file";

  /** The repositories the store no longer keeps whose ready worktree git has not yet removed, by the main checkout's folder. The file lists them apart from the keepings, so a start visits each with keeping off, whether or not the store keeps it again by then. A turn-on for the repository ends its name. */
  private readonly leaving: Set<string>;

  constructor(private readonly options: ReadyOptions, private readonly uses: ReadyUses) {
    this.keepings = readKeepings(options.runDir);
    this.leaving = new Set(readLeaving(options.runDir));
  }

  // start(): the repositories it visits, and the name of each forgotten at its visit, as a keeping of a repository the store no longer keeps is
    for (const repo of new Set([...kept, ...this.keepings.keys(), ...this.leaving])) {
      await this.step(repo, async () => {
        if (!kept.has(repo)) altered = this.keepings.delete(repo) || altered;
        altered = this.leaving.delete(repo) || altered;
        // the rest of the step as it stands

  /** Writes the file, which holds each repository whose keeping is on and lists each one leaving, and sends every client the lists. A write that fails is logged, and the keeper holds its state in memory. */
  private changed(): void {
    try {
      writeKeepings(this.options.runDir, this.keepings, [...this.leaving]);
    } catch (error) {
      console.error(`the ready worktrees were not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.uses.broadcastInbox();
  }

  // drop(): the docstring's last sentence, the comment and the turn-off's branch
   * and the state does not change. A repository forgotten while its ready
   * worktree stands, where `kept` says the store no longer keeps it, is
   * leaving: the file lists its folder until git has removed that worktree,
   * and a second send then writes the file without it.
    // A start visits each repository the store keeps and removes the ready worktree the file does not name, so a turn-off of a repository the store keeps lists no name, and its keeping stays off after a stop. One the store no longer keeps a start visits only where the file lists it, and the list holds no keeping, so the start finds keeping off there even where the store keeps the repository again by then.
    const leaving = !kept && standing !== null;
    if (next === null) {
      this.keepings.delete(repo);
      if (leaving) this.leaving.add(repo);
      this.changed();
    } else if (!this.enter(keeping, next.state, next.why) && standing !== null) this.changed();

// apps/desktop/test/ready-worktree.test.ts, a case of "the keeper of ready worktrees", after the case at :458
it("finds keeping off at its next start for a repository added again after git refused to remove its ready worktree, and that start removes the worktree", async () => {
  const k = await readyOne();
  const gitDir = join(k.repo, ".git");
  k.repos.length = 0;
  // The main checkout's repository is away while the removal runs, so git refuses it.
  renameSync(gitDir, `${gitDir}-away`);
  k.keeper.turnOff(k.repo);
  // A refresh asked now is a step behind the turn-off's, so its end is after the turn-off's.
  await k.keeper.refresh(k.repo);
  renameSync(`${gitDir}-away`, gitDir);
  // The person adds the repository again, and leaves keeping off.
  k.repos.push(k.repo);
  await k.keeper.close();
  const next = k.again();
  await next.start();
  expect([next.shown(k.repo), linked(k.repo), [...readKeepings(k.runDir).keys()], k.started.length]).toEqual([null, [], [], 1]);
});

// apps/desktop/test/ready-worktree-decisions.test.ts, the case at :87: its write and its reads, with the map they hold as it stands, and the folders leaving beside it
//   NAME NOT IN TREE: readLeaving, which the fix adds to ready-worktrees-file.ts
writeKeepings(runDir, new Map([["/r/project", KEEPING], ["/r/other", { ...KEEPING, state: "held", why: "held", made: null, worktree: null, kilobytes: null }], ["/r/taking", TAKING]]), ["/r/leaving"]);
expect(readKeepings(runDir)).toEqual(new Map([["/r/project", KEEPING], ["/r/other", { ...KEEPING, state: "held", why: "held", made: null, worktree: null, kilobytes: null }], ["/r/taking", TAKING]]));
expect(readLeaving(runDir)).toEqual(["/r/leaving"]);
```

The fix replaces no mechanism. It changes where the file holds a leaving repository and leaves each way the keeper reaches a decision as it stands. The cases of the leaving name read it through `readKeepings`: `ready-worktree.test.ts:420`, `:451` and `:469` through its keys, and `:422` and `:433` through `has`. Under the fix, `readKeepings` never holds a leaving repository. So the wait at `:422` would end before the removal, and `:433` would pass without reading the name. The fix pass changes each of these reads to read `readLeaving(k.runDir)`, and keeps each case's other reads as they stand. The reads at `:392`, `:404`, `:455` and `:474` expect no keeping, and stay.

```iadd
verdict: fixed c2311b297
answer: Fixed in c2311b297, with the case 4a33f4377 adds, two docstring corrections in be8180994 and 2d4244e70, and gaps.md's rows in 52e86b65a. The file now lists each ready worktree leaving apart from the keepings, as `"leaving": { <ready worktree's folder>: <main checkout's folder> }`, and holds no keeping for it (`ready-worktrees-file.ts#readKeepings`, `#writeKeepings`; `ReadyKeeper.leaving` is a map from folder to repository). A start visits each listed worktree's repository with keeping off, removes the listed worktree whether or not git still lists it locked, and lists it until git has removed it. This fix departs from the paste-ready fix in four ways. (1) It adds no `readLeaving`. `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* stops a new module-level name that neither the frame nor the phase-2 row holds. So `readKeepings`, a name the tree already holds, now returns `{ keepings, leaving }` from one read of the file, and the reads the round named (`ready-worktree.test.ts:420`, `:422`, `:433`, `:451`, `:469`) read `readKeepings(k.runDir).leaving`. (2) The list keeps each worktree's folder and not the repository alone. The orchestrator's real-path run at 40fd19b93 SIGKILLed the daemon's process group 335 ms after the unlock and killed `git worktree remove` with it. That left the worktree unlocked, and the next start forgot the repository and left the worktree on the disk, because a start removes only worktrees locked with READY_REASON or the one a keeping names. H1 has the daemon know a ready worktree by its lock and never by its folder's name, so the list names the folder rather than matching the `.owlery-ready-` prefix. (3) A turn-on no longer ends the listing. The listing holds no keeping now, so the start cannot read it as keeping on, and ending it would lose the folder of a worktree git left unlocked. (4) A start that cannot list the repository's worktrees, or whose removal git refuses, keeps the listing, as H5 has the file hold it until git has removed the worktree. This fix replaces no way the keeper reaches a decision. It changes what the file holds for a leaving repository and adds a branch to `start`. The one line it removes, setKeeping's `this.leaving.delete(repo)`, handled one kind of input: a turn-on for a repository whose name was listed. That handling is dropped, because the listing holds no keeping now. The case "keeps listing in its file as leaving the ready worktree of a repository the daemon no longer keeps that git did not remove, while keeping is turned on and off for the repository again, and the next start removes that worktree" holds what replaces it. The finding has a `recurs:` line, so here is each path into and out of `ReadyKeeper.drop`, read at HEAD, with its case. In: a setup run under way, "ends the setup under way, removes the ready worktree, frees its block and forgets the repository once keeping is turned off". `next` null with `kept` true and a worktree standing, "forgets in its file at once a repository the daemon keeps whose keeping the switch turned off, before git's removal of its ready worktree ends", which now also reads that nothing is listed as leaving. `next` null with `kept` false and a worktree standing, "lists in its file the ready worktree of a repository the daemon no longer keeps as leaving until git has removed it, while the lists show keeping off from the turn-off's send". `next` null with no worktree standing, "forgets in its file a repository the daemon no longer keeps where no ready worktree of it stands, once keeping is turned off", which now also reads an empty list. A `next` state from a hold, a remake or a failed setup, "holds the ready worktree where the worktrees that stand would pass the cap or the disk would fall under what is kept free, removing the one that stands, and makes it once the limit lets it" and "fails where the command exits with another code, removes the worktree and frees its block, makes no new one while nothing it was made from changes, and makes one again once an included path changes, or once keeping is turned on again". Out: no worktree stood, the two cases of no worktree above. Git removed the worktree, so the listing ends with a second send, the leaving case above, whose wait reads the list empty. Git refused, so the listing stays, "keeps listing ... that git did not remove ..." and the new "finds keeping off at its next start for a repository added again after git refused to remove its ready worktree, and that start removes the worktree and runs no setup". The daemon's close kept the removal from running, so the listing stays, "keeps listing in its file as leaving the ready worktree of a repository the daemon no longer keeps whose removal the daemon's close kept from running, and the next start removes that worktree". The daemon stopped after the unlock, so the worktree is unlocked, the new "removes at its start the ready worktree its file lists as leaving where a stop during git's removal left it unlocked, and keeps listing it after a start whose removal git refused". The start's own paths for the list: removal ran, the cases just named. Git refused the removal, the second half of that case, which also takes the worktree's `.git` file away. The repository's worktrees could not be listed, plus the visit of a repository the store does not keep, the new "removes at its start each ready worktree its file lists as leaving in the visit of that worktree's own repository, and keeps listing it after a start that could not list that repository's worktrees". Red against ffa517056 with `agentic red --from ffa517056` over `src/daemon/ready-worktree.ts` and `src/daemon/ready-worktrees-file.ts`: a probe holding the three new cases' guard reads without the file's reads went red on each guard's line. The added-again case read `setting up` with the kept command and the setup's second start. The unlocked case read the worktree still standing with `lock: null`. The two-repository case read the other repository's worktree still listed. The two cases of `ready-worktree-decisions.test.ts` "the keeper's file" went red on the file's shape. Mutation: `agentic mutate` ran 5 mutants of `ready-worktrees-file.ts` (the string check, the array check, the null check, the write of the list and the read of the list) and 14 of `ready-worktree.ts` (the start's set of repositories, the repository check, the removal's result, the write and the forget after the start's removal, `!kept`, the listing at the turn-off, `removed`, the forget and the second send after it, the constructor's read, `changed()`'s write, a turn-on that clears the list, and a start that forgets the list where git cannot list the worktrees). All 19 were red and none survived. The finding's evidence command, `git grep -n -F -e 'no longer keeps' -e 'one leaving' -- <the four paths>`, run again at 2d4244e70, prints six places. `frame/design.md:96` is H5, which this pass does not write; the new sentence goes to the orchestrator. `gaps.md:32` states the start's path for a keeping, which stands, rewritten with the round's nit 1 corrected. `ready-worktree.ts:151` and `:460` are the new docstring and comment of the list. `ready-worktree.ts:213` (`turnOff`) and the start's docstring at `:289` state other facts. `trail/phases/phase-2.md:11` says the file holds `{ "repositories": ... }`. It stays as it reads, and HEAD's file also holds `leaving`. Runs at 53c777495, the merge of the base after the fix: `node scripts/test-in-electron.mjs` over the 128 files of the layers logic, process, daemon and pty that `node apps/desktop/scripts/tests-reading.mjs` prints for the fix's paths and the paths both sides of the merge changed. 127 passed. `test/chain-pull-request.test.ts` failed one case on a 1,500 ms wait under that load and passed alone, so it fails in one run of two. `OWLERY_BACKGROUND=1` over the 53 built-app files it prints gave 46 passed and 7 skipped by their own switches. `tsc --noEmit` in `apps/desktop` exited 0.
location: `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md`, `apps/desktop/test/daemon-ready-worktree.test.ts`
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the fix holds for the path round 3 found. Round 3's probe, written again from its row of `## Probes`, held the queue of changes and turned keeping off for a repository the store no longer kept. The file still named the repository while the removal waited, and a new keeper's start removed the ready worktree, then wrote the file without the repository (`## Probes`). The close's lists hold. The fix replaces no mechanism: it adds a branch to `drop` and a return value to `removeReady`, and keeps each decision of the code it changes. The defect is a window between the file's write and git's removal, and the cases at `ready-worktree.test.ts:420` and `:451` hold the queue of changes and read the file inside that window. One mutant survived. It reverses the spread order of `changed()`, and it is equivalent: `setKeeping` sets `keepings` and deletes from `leaving` with no write between, and `drop` deletes from `keepings` and sets `leaving` with no write between, so no write sees one repository in both maps. The order changes only the order of the file's entries, and no reader acts on that order. Finding 1 above is a path the close's list does not name: a repository added again after git refused the removal.

The two defects the fix pass found in round 3's snippet hold, by reading. The snippet kept the keeping in `keepings` with keeping on during every turn-off, the switch's among them. So a daemon stopped then would have found the file naming a repository the store keeps, and turned keeping back on at its next start. The snippet also forgot the repository after `removeReady` whatever the removal did. `daemon.ts#queueChange` (`daemon.ts:890-893`) starts no step whose turn comes after the close, so a close with the removal queued behind another change would have left the worktree on the disk and the file without the repository. Round 3's sentence "A graceful close is not affected, since `close` awaits the step under way" does not hold for that case, as the fix pass says. The keeper's close awaits the step, and that step awaits a queued removal that never runs.

What matched: the change does what issue #135 asks, and the range narrows none of it. Fix pass 3 changes only the turn-off of a repository the store no longer keeps and the file's naming of it. Each item of the issue's *Done when* stands where rounds 1 to 3 read it.

What matched: the tests protect the fix diff. The diff adds units to `ready-worktree.ts` alone and touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* that names a split or a held behaviour that a change narrows. Fix pass 3's mutation run covers its units, and this round read that claim against the cases. The cases named for each red mutant read the line the mutant changes. The round broke no unit of its own.

One subject: `apps/desktop/src/daemon/daemon.ts` the root still builds and wires each subject, and this round's range does not change it.

One subject: `apps/desktop/src/renderer/index.html` the file is the window's one page of markup and styles, and this round's range does not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` the file is the renderer's entry that wires the window's modules and draws the lists, and this round's range does not change it.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the file holds the built app's dialogs that the menus open, and this round's range does not change it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed no line, so no case this change adds or changes is a candidate to judge. The new cases of `ready-worktree.test.ts` were read against the cases of the turn-off. The case at `:433` alone holds the path where no ready worktree stands, and the case at `:404` alone holds the window of a switch's turn-off, so none of them repeats a case of its group.

No finding of this round stands at a chain's third finding. Finding 1's `recurs:` line names round 3's finding 1. That finding carries neither a `recurs:` line nor a `reopens:` line, and its `regression:` line names round 2's fix pass and no finding. So the chain runs back two findings.

## Nits

| What differs | Location |
|---|---|
| The paragraph says "A stop during that removal leaves the file as it was, since the start writes it only after the steps." The start forgets the repository in memory at its step's first line (`ready-worktree.ts:298`). Any `changed()` that runs before the start's last step writes the file from memory without it, for instance a client's `setKeeping` or another repository's `enter`. The orchestrator has attached the paragraph to issue #1258, whose text states the path without this sentence. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not done* |
| The row's *Judged against* cell now names the closed row of `gaps.md` "which quotes the run". That row quotes the orchestrator's run at `08ae04bd6`, after the fixes. The row's grounds cite the run at `9f574166d`: the missing full stop and the lists reading `ready` with no commit for 27 ms. No record quotes that run now. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/plan.md:121` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this pull request owes the operations of `## Rule changes` written into `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md`. Carried from round 1 as its question. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md` `## Rule changes` | the orchestrator |
| The run on the real path of fix pass 3, through the daemon bundled into `dist/`. The row `c99a09642` adds to `gaps.md` *Not verified* names the orchestrator for it, so the open row is no finding. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator |
| The suite of `apps/desktop`, its typecheck and the documents' leg over the whole tree. `gaps.md` *Not verified* labels them for the broad gate, and that label is honest. The round took no run whose only question was whether the build's cases pass. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator, in its runs on the real path and then its broad run, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* orders them |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | Named `apps/desktop/src/daemon/daemon.ts` (996 lines, 992 at the merge base), `apps/desktop/src/renderer/index.html` (1864, 1853), `apps/desktop/src/renderer/renderer.ts` (865, 864) and `apps/desktop/test/menu-dialogs.test.ts` (811, 758), each past the guide of 800, and exited 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Printed no line and exited 0. |
| Probe `test/test_tmp_round4.test.ts`, written in `<clone>` alone: a keeper with a ready worktree, the store emptied, `.git` moved away during `turnOff`'s removal and moved back, the repository added to the store again with keeping left off, the keeper closed, and a new keeper's `start`; then `node scripts/test-in-electron.mjs test/test_tmp_round4.test.ts` in `<clone>/apps/desktop` | Before the stop it printed "shown null; file names the repository true; ready worktrees git lists 1; starts of the command 1". After the next start it printed "shown {"command":"pnpm install\n","state":"setting up",...}; file names the repository true; ready worktrees git lists 1; starts of the command 2". |
| The same probe with `apps/desktop/src/daemon/ready-worktree.ts` checked out at `08ae04bd6` in `<clone>`, then checked out at the target again | Before the stop it printed "shown null; file names the repository false; ready worktrees git lists 1; starts of the command 1". After the next start it printed "shown null; file names the repository false; ready worktrees git lists 0; starts of the command 1". |
| Round 3's probe written again from its row, as `test/test_tmp_round4_r3.test.ts` in `<clone>`: a keeper with a ready worktree, the queue of changes held, the store emptied, `turnOff`, then a new keeper with a queue of its own and its `start`; then `node scripts/test-in-electron.mjs test/test_tmp_round4_r3.test.ts` in `<clone>/apps/desktop` | It printed "file names the repository while the removal waits: true; ready worktrees git lists: 1", then "after a new keeper's start: ready worktrees git lists: 0; file names the repository: false". |
