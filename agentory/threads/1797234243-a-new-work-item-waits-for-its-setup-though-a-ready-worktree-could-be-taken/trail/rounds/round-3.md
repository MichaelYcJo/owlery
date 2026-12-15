# Review round 3: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

```iadd
target: 08ae04bd6, fixes 9f574166d..08ae04bd6
```

This is a verifying round. It read round 2's record first, then the range `9f574166d..08ae04bd6`. The range holds three kinds of commit. `11571c7c3` is the close of round 2's finding 1. `d6acd9a7d` closes three rows of `gaps.md` with the orchestrator's runs on the real path. `fd10f7c8a`, `7155bc24c`, `3024dac2c`, `7e7c3727e` and `4b638e3fb` fix three things that run found, and `08ae04bd6` rewrites H2, the correction row on *The command changed* and the settings row of `docs/design.md` with its twin in place. No finding named that fix pass, so a defect it made is written `regression: round-2`. The range holds no merge of the base. The branch's HEAD moved to `4240f493d` while this round ran. That commit changes `gaps.md` alone, it stands outside the target, and this round did not read it.

The facts carried from rounds 1 and 2, and not established again, are coordinates only. The keeper lives in `apps/desktop/src/daemon/ready-worktree.ts`, the turns' keeper in `machine-turns.ts`, and the run of a ready setup in `ready-setup-run.ts`. Every verdict below was reached at `08ae04bd6`. `<root>` is the branch's worktree. `<clone>` is a `git clone --no-local` of `<root>` at `08ae04bd6` in the round's scratch folder, with the worktree's `node_modules` and `apps/desktop/node_modules` copied into it. The manifests at the target are the same as at the base. The orchestrator's account of its runs, `realpath-result.md` in its scratch folder, was read as a claim. Each of the three rows `d6acd9a7d` closes says what that account says.

## Findings

### 1. A daemon that stops while it removes the ready worktree of a repository just removed from Owlery leaves that worktree on the disk, and no later start removes it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/ready-worktree.ts:436-452`, `apps/desktop/src/daemon/ready-worktree.ts:413-417`, `apps/desktop/test/ready-worktree.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `<clone>/apps/desktop`, at the target and again with `apps/desktop/src/daemon/ready-worktree.ts` at `9f574166d`; read `apps/desktop/src/daemon/ready-worktree.ts:290-325`, `apps/desktop/src/daemon/daemon-repositories.ts:204-209`
regression: round-2
```

Why it matters: the unit is `ReadyKeeper.drop` with its caller `turnedOff`. `frame/design.md` row *Keeping turned off* has the daemon remove the ready worktree with git when the person removes the repository from Owlery. Row *A ready worktree no record names* has a later start remove a locked ready worktree that `ready-worktrees.json` does not name. Row 121 of `frame/plan.md` *Judgments of the run* says the fix "sets each state change with the worktree's change in one send". `fd10f7c8a` did that for a turn-off by forgetting the repository before git's removal: `drop` now deletes the keeping and calls `changed()` at `ready-worktree.ts:445-447`, and only then awaits `removeReady` at `:450`. The defect came from that move, because `changed()` both tells the lists and writes the file. The file stops naming the repository before the removal has begun.

`removeRepository` takes the repository out of the store first, then calls `turnOff` (`daemon-repositories.ts:204-209`). At the next start, `start` visits only the repositories that the store keeps or that the file names (`ready-worktree.ts:291-294`). So a daemon that stops during the removal, from a crash or a kill or a power cut, leaves the ready worktree locked under the worktrees' folder, and every later start passes it by. Git's removal of a ready worktree deletes its whole install, 435 MB for this repository (`frame/design.md` G10), so the window is the time that deletion takes. Before the fix, `drop` wrote the file with the keeping still named and its worktree null, and deleted the keeping only after the removal. A start after a stop at that point removed the worktree. A graceful close is not affected, since `close` awaits the step under way.

The probe held the daemon's queue of changes, as a long removal holds it, and turned keeping off for a repository the store no longer kept. At the target, the file no longer named the repository while git still listed the ready worktree. A new keeper's `start` on that file then left the worktree listed. With the keeper at `9f574166d`, the same probe read the file still naming the repository. A turn-off of a repository the store still keeps is not affected, since `start` visits every kept repository.

The fix keeps one send for the lists and moves the file's forgetting to after the removal. The list of what `drop`'s `next === null` branch handles is three items: the repository is forgotten in memory, the file is written, and the lists are told. The snippet keeps all three. Only the file write that drops the repository moves to after the removal. `shown` gives null for a repository that is leaving, so the lists still never read the state before it beside no commit. The case goes in `apps/desktop/test/ready-worktree.test.ts`.

```ts
// apps/desktop/src/daemon/ready-worktree.ts, a field of ReadyKeeper
/** The repositories whose keeping a turn-off ended while their ready worktree's removal runs: the lists show keeping off, and the file still names them until the removal ends, so a daemon that stops before then finds the worktree again at its start. */
private readonly leaving = new Set<string>();

// shown(): its first lines
const keeping = this.keepings.get(repo);
if (keeping === undefined || this.leaving.has(repo)) return null;

// drop(): after the run's end, which stays as it is
const standing = keeping.worktree;
keeping.worktree = null;
if (next === null) {
  // Shown off in this send, and forgotten in the file only once the removal has ended.
  this.leaving.add(repo);
  this.changed();
} else if (!this.enter(keeping, next.state, next.why) && standing !== null) this.changed();
if (standing !== null) {
  await this.removeReady(repo, standing.folder);
  this.uses.worktreesCounted();
}
if (next === null) {
  this.leaving.delete(repo);
  this.keepings.delete(repo);
  this.changed();
}

// apps/desktop/test/ready-worktree.test.ts, a case of "the keeper of ready worktrees"
it("keeps naming in its file a repository the daemon no longer keeps until its ready worktree's removal ends, while the lists show keeping off", async () => {
  const k = await readyOne();
  let release: () => void = () => {};
  k.queue.tail = new Promise<void>((resolve) => (release = resolve));
  const before = k.queue.steps;
  k.repos.length = 0;
  k.keeper.turnOff(k.repo);
  await until(() => (k.queue.steps > before ? true : undefined), "the removal queued");
  expect([k.keeper.shown(k.repo), k.lists.at(-1), readKeepings(k.runDir).has(k.repo), linked(k.repo).length]).toEqual([null, null, true, 1]);
  release();
  await until(() => (linked(k.repo).length === 0 ? true : undefined), "the ready worktree's removal");
  expect(readKeepings(k.runDir).has(k.repo)).toBe(false);
});
```

The docstrings of `drop` and `turnedOff` say the send forgets the repository. They owe the same change: the send shows keeping off, and the file forgets the repository once the removal has ended. The snippet has no precondition at an OS boundary: it changes only when the file is written.

```iadd
verdict: fixed 343fd6017
answer: The finding holds, and the pass wrote the fix in its own words in place of the paste-ready one, because a reading of that snippet against the code showed two defects. First, its `leaving` set kept the keeping in `keepings` and wrote the file naming the repository for every turn-off, so a switch turn-off of a repository the store still keeps would leave the file naming it with keeping on during the removal, and a daemon stopped then would turn keeping back on at its next start; HEAD's order had fixed that, and the snippet undoes it. Second, it forgets the repository after `removeReady` whatever the removal did, while the daemon's `queueChange` starts no step whose turn comes after its close (`daemon.ts#queueChange`), so a graceful close with the removal queued behind another change still left the worktree on the disk and the file without the repository; the finding's sentence that a graceful close is not affected does not hold for that case. The fix, at `0d57f8d11`, `d1198d4ce` and `343fd6017`: `turnOff`, which the daemon calls only for a repository it no longer keeps, passes that to `drop`, and the switch's turn-off says the store still keeps it; `drop` forgets the keeping in memory at once, so `shown`, `refresh`, `take`, `readyPorts` and `readyWorktrees` read keeping off and the lists get the turn-off's one send, and for a repository the store no longer keeps with a ready worktree standing it holds the keeping in a private `leaving` map that `changed()` writes into the file beside `keepings`; `removeReady` now gives whether its step ran to its end, and `drop` ends the entry and writes the file again only then; a turn-on ends any entry left for the repository. A removal git refuses keeps the name, so the next start tries again. `eb01e8d6e` rewrites the header of `ready-worktrees-file.ts` and the `Keeping` docstring, which said the file names only repositories whose keeping is on. Red: `agentic red --from 640820c5a --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/ready-worktree.test.ts" apps/desktop/src/daemon/ready-worktree.ts` ended `agentic red: red` with three cases failing on the file's naming: "names in its file a repository the daemon no longer keeps until git has removed its ready worktree..." at `ready-worktree.test.ts:420`, "keeps naming in its file ... the daemon's close kept from running..." at `:451`, and "keeps naming in its file ... whose ready worktree git did not remove..." at `:469`. Two new cases are green at `640820c5a`, since they hold what HEAD already did: "forgets in its file at once a repository the daemon keeps whose keeping the switch turned off..." and "forgets in its file a repository the daemon no longer keeps where no ready worktree of it stands...". Mutation, `agentic mutate` over `apps/desktop/src/daemon/ready-worktree.ts` under `node scripts/test-in-electron.mjs test/ready-worktree.test.ts`, 12 mutants, 11 red: the switch passing `kept` false (red at `:332`, the one-send case of `fd10f7c8a`, and `:404`); `turnOff` passing `kept` true (`:420`, `:451`, `:469`); `leaving` without `standing !== null` (`:433`); the `leaving.set` taken out (`:420`, `:451`, `:469`); `leaving && removed` as `leaving`, the snippet's shape (`:451`, `:469`); `removed = true` taken out (`:422`); `changed()` writing `keepings` alone (`:420`, `:451`, `:469`); the turn-on's `leaving.delete` taken out (`:474`); the `leaving.delete` after the removal taken out (`:422`); the write after the removal taken out (`:422`); `drop`'s `kept` default as false (`:221`, `:320`, `:343`). The one that survived, `changed()` writing `new Map([...this.keepings, ...this.leaving])`, is equivalent: the two maps never hold one repository at a write, since the turn-on sets `keepings` and deletes the `leaving` entry, and `drop` deletes from `keepings` and sets `leaving`, each pair with no write between. Paths into and out of `drop`'s turn-off, from its code at HEAD: a repository the store keeps, with or without a worktree, held by the switch case at `:404` and the existing "ends the setup under way..." case; one the store no longer keeps with no worktree, held at `:433`; with a worktree whose removal ends, held at `:420`; whose removal the close skips, held at `:451`; whose removal git refuses, held at `:469`. The fix replaces no mechanism: it adds a branch to `drop` and a return value to `removeReady`. The start's own path for a repository the store no longer keeps, whose file write forgets it before a removal git refuses, is left and named in `gaps.md` *Not done*. Runs at `343fd6017` and later: `pnpm run typecheck` exit 0 at `eb01e8d6e`; `ready-worktree.test.ts` 28 passed, and 28 passed slowed; the 117 files of the layers other than `app` that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, 1,140 cases passed at `c99a09642`, whose code `eb01e8d6e` changes only in comments; and the built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` at `eb01e8d6e`, 46 files passed and 7 skipped by their own opt-in, 348 cases passed. The run on the real path through `dist/daemon.js` is the orchestrator's, in a new row of `gaps.md` *Not verified*.
location: `apps/desktop/src/daemon/ready-worktrees-file.ts`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `11571c7c3` writes the round's text into the five places: both editions of the first `add` of `## Rule changes` (`frame/design.md:114`, `:119`), `changelog.md:7` and `README.md:63` with its Korean twin. Each now says that a ready setup gives its turn up to, and takes no turn while, a heavy command other than a ready worktree's setup asks or holds one. Round 2's search, run again at the target with `다른 명령이 청하면` added, printed only lines that state other facts: `daemon-gate.ts:195`, `heavy-runs.ts:20`, three case titles and `docs/architecture.md:417` with its twin. The search is a sample of the fact's wordings. The nit on plan row 120 was taken, and the row now says that each heavy command a build the hold starts runs asks at `build`. The fix replaced no mechanism and its finding held no `recurs:` line, so it owed no further list.

What matched: the change does what issue #135 asks, and the range narrows none of it. The settings no longer offer a Save that would keep a ready worktree with no command where the plan names no setup file (`renderer/view/ready-worktree.ts:65`, `:87`). The daemon refuses such a turn-on from any window (`daemon/ready-worktree.ts:194-196`). The crafter declined to refuse a null command everywhere, and that judgment holds. H2 and the acceptance row *Keeping turned on* allow a repository that holds `.worktreeinclude` alone, whose window shows no command. A null command where `.worktreesetup` holds one can come only from a window whose plan is out of date. The keeper then holds the worktree with `COMMAND_CHANGED_READY`, and a Save sends the command shown (`ready-worktree.ts:390`), which is the path any other change of the command takes. The plan's read gives `{ include: false, command: null }` where `.worktreesetup` cannot be read (`daemon-creation.ts:322`), so the window's new guard meets the case the run found.

What matched: the tests protect the fix diff. The round broke each unit the fixes add, and some case failed on each break (`## Probes`). The window's two guards break the two cases of `view-ready-worktree.test.ts`. The daemon's refusal of a null command breaks its case. The full stop of `enter` breaks the cases of the held sentence and the failed copy. The check of an unchanged state in `enter` breaks the case of the second hold. The send of a removal under a waiting setup breaks its case. The old order of `drop` breaks three cases. No phase record or close block held a claim of these fixes seen red, so the round ran the breaks itself. Whether what worked before still works is finding 1's no. Besides finding 1, the behaviour change of `failed` and `held` told before git's removal ends was read against every test file that names the keeper or its row. `daemon-ready-worktree.test.ts`, `menu-dialogs.test.ts` and `screenshots-ready.ts` wait through `until` for git's listing, or for the `done` of a turn-off, whose step awaits the removal. `7155bc24c` gives the one case that read git at once, the failed copy, the same wait.

One subject: `apps/desktop/src/daemon/daemon.ts` the root still builds and wires each subject, and this round's range does not change it.

One subject: `apps/desktop/src/renderer/index.html` the file is the window's one page of markup and styles, and this round's range does not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` the file is the renderer's entry that wires the window's modules and draws the lists, and this round's range does not change it.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the file holds the built app's dialogs that the menus open, and this round's range does not change it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed no line, so no case this change adds or changes is a candidate to judge.

## Nits

| What differs | Location |
|---|---|
| The row's *Judged against* cell names `realpath-result.md` of the orchestrator's scratch folder. No later session can open that file, and the row's grounds already state what the run saw, so no reader acts wrongly on the cell. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/plan.md:121` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this pull request owes the operations of `## Rule changes` written into `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md`, carried from round 1 as its question. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md` `## Rule changes` | the orchestrator |
| The run on the real path of the fixes made at `fd10f7c8a`, which the target's `gaps.md` *Not verified* leaves open and names the orchestrator for. `4240f493d` changes that row after the target, and this round did not read it. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator |
| The suite of `apps/desktop`, its typecheck and the documents' leg over the whole tree. `gaps.md` *Not verified* labels them for the broad gate, which is honest. The round took no run whose only question was whether the build's cases pass. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator, in its runs on the real path and then its broad run, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* orders them |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | Named `apps/desktop/src/daemon/daemon.ts` (996 lines, 992 at the merge base), `apps/desktop/src/renderer/index.html` (1864, 1853), `apps/desktop/src/renderer/renderer.ts` (865, 864) and `apps/desktop/test/menu-dialogs.test.ts` (811, 758), each past the guide of 800, and exited 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Printed no line and exited 0. |
| Probe `test/test_tmp_round3.test.ts`, written in `<clone>` alone: a keeper with a ready worktree, the queue of changes held, the store emptied, `turnOff`; then `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `<clone>/apps/desktop` | At the target it printed "file names the repository while the removal waits: false; ready worktrees git lists: 1", and after a new keeper's `start`, "ready worktrees git lists: 1". |
| The same probe with `apps/desktop/src/daemon/ready-worktree.ts` checked out at `9f574166d` in `<clone>`, then checked out at the target again | It printed "file names the repository while the removal waits: true; ready worktrees git lists: 1". |
| Two breaks by `Edit` in `<clone>`: `setKeeping`'s refusal of a null command turned off with `false &&`, and `enter`'s full stop taken out; then `node scripts/test-in-electron.mjs test/ready-worktree.test.ts`, then the file checked out at the target | `Tests 3 failed / 20 passed`: the null-command case at `ready-worktree.test.ts:197` ("promise resolved "undefined" instead of rejecting"), the held-sentence case at `:293`, and the failed-copy case at `:351`. |
| Break by `Edit`: the check of an unchanged state and sentence in `enter` taken out; the same run, then restored | `Tests 2 failed / 21 passed`: the case of the hold, the make again and the turn-off at `:320`, and the case of the waiting setup at `:343`. |
| Break by `Edit`: in `drop`, the send for a removed worktree where the state does not change taken out; the same run, then restored | `Tests 1 failed / 22 passed`: the case of the waiting setup at `:343`. |
| Break by `Edit`: `drop` put back in its order before the fixes, with a send of the old state before the removal and the new state after it; the same run, then restored | `Tests 3 failed / 20 passed`: the case of the command that exits with 1 at `:221`, and the cases at `:320` and `:343`. |
| Two breaks by `Edit` in `apps/desktop/src/renderer/view/ready-worktree.ts`: `keepReadyField`'s guard against a plan that names no setup file, and `readyRow`'s `!names` taken out; then `node scripts/test-in-electron.mjs test/view-ready-worktree.test.ts`, then the file checked out at the target | `Tests 2 failed / 10 passed`: the row's case at `view-ready-worktree.test.ts:49` and the switch's case at `:80`. |
