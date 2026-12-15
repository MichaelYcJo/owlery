# Phase 1: 1797234241-nothing-shows-at-a-glance-which-account-has-room

## What this phase found

### The frame holds

The frame was read against the tree at `41ee78201` before the build. `frame/plan.md` *Judgments of the run* holds no correction row, so the frame is read as its sections state. Each coordinate of *Technical context* that phase 1 builds on stands as G2, G3, G5 and G7 of `frame/design.md` describe it: `RoleFeature` in `apps/desktop/src/daemon/adapters/adapter.ts` held four features, the Claude adapter and the fake adapter declared all four, `Usage.converted` is set by the Claude adapter from the stream's `init` line, and the limit values reach the store at `daemon-role-sessions.ts#startHeadless` and at `daemon-accounts.ts#refreshUsage`. H1 to H4 were built as stated.

`frame/plan.md` *Overlap with the release* says #917 may change `apps/desktop/src/daemon/daemon-role-sessions.ts`. `git diff --stat origin/release/v0.8.0...origin/feat/917-the-daemon-starts-a-work-item-when-a-place-frees -- apps/desktop/src`, run on 2026-12-15, names five files under `apps/desktop/src/daemon/` and not that one.

### What phase 2 reads

- `Account.keyed` (`apps/desktop/src/shared/protocol-accounts.ts`): true, false or null as H2 states. The daemon sends it on every account, System default's among them, with `null` where no turn reported a usage. A daemon of an earlier build sends no field.
- `handsLimits` on `ready` and on `accounts` (`apps/desktop/src/shared/protocol.ts`): the daemon of this build always sends it. Reading its absence as `refreshesUsage` (H4) is the window's, in phase 2.
- `apps/desktop/test/accounts-cases.ts#SYSTEM_DEFAULT` now carries `keyed: null`, since every listing of the daemon carries the field.
- The store's new method is `AccountStore.setKeyed(id, keyed)`. It answers whether the word changed, and the daemon sends the accounts only then, as `setLimit` is answered and acted on.

### Decisions

- **The word on a billed cost is kept at every result that carries a usage, whatever became of the session.** `frame/design.md` *Scope* item 2 says "at each `result` event that carries a usage". In `startHeadless`, the result of a session whose state is no longer `working` is not read for its answer, so the new line stands before that check, beside the line that keeps the limit values, which is kept "whenever it says it". A refresh whose turn ended with an error and still reported a usage keeps the word too, for the same reason. Judged against `frame/design.md` *Scope* item 2 and H2.
- **The daemon sends the accounts only where the word changed.** Most turns repeat the word of the turn before, and an `accounts` message to every client at every turn would draw the window again for nothing. A refresh's word goes out with the `accounts` that its end already sends. Judged against `apps/desktop/src/daemon/accounts.ts#setLimit`, whose answer the daemon acts on the same way.
- **`limits` stands last in each adapter's list of features.** Two cases compare the list with `toEqual`, so the order is read. Last keeps the four earlier features where they stood.

### A gap of the frame, filled

`frame/plan.md` *Phases* names no phase that writes the operations of `frame/design.md` `## Rule changes` into `docs/`. Phase 1 writes none of them. Each `to` states the meter, the panel or the screenshot view, which phase 1 does not build, and the `check:` line of the two `add` operations on *Reading usage limits* names `apps/desktop/test/view-usage.test.ts`, which phase 2 writes. Writing them now would state in the policy root a window that does not stand. The readers are phase 2's builder, who writes the operations that state the meter and the panel, phase 4's builder, who writes those of *A pull request that changes the window carries its screenshots*, and the proofer, who reads whether every operation stands by the last phase.

### A unit shown red, and the mutation claims

No case of this phase holds code that stood before the change, since each one asserts `keyed`, `setKeyed` or `handsLimits`, which the change adds. So each new or changed case was shown red with `agentic mutate`, a break of the unit it holds. Each mutant's failing case and line were read from its file under the scratch directory: each failed on the case that names the unit it broke, except mutant 5 of `daemon-role-sessions.ts`, noted below.

The mutation run of `apps/desktop/src/daemon/accounts.ts#setKeyed`, `#keyedOf`, the reading of `keyed` and `systemKeyed` in the constructor, `#listed` and the `keyed: null` of `#addHanded` and `#keepMade`, under `apps/desktop/test/accounts.test.ts` and its case opening "keeps whether the latest turn under an account reported a cost billed to it" (twelve `--replace` pairs):

```
agentic mutate src/daemon/accounts.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/accounts.test.ts --bail=1" --out "<scratch>/mutants-accounts" --replace ... (12 pairs)
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (37.2s)
```

The mutation run of `apps/desktop/src/daemon/daemon-accounts.ts#accountsMessage` (`handsLimits`) and the word kept at a refresh's result, under `apps/desktop/test/daemon-accounts.test.ts`, its cases opening "tells every client whether the role adapter's sessions hand over limit values" and "starts on the press one session under the account's folder":

```
agentic mutate src/daemon/daemon-accounts.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-accounts.test.ts --bail=1" --out "<scratch>/mutants-daemon-accounts" --replace ... (3 pairs)
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (46.8s)
```

The mutation run of the word kept at a headless session's result in `apps/desktop/src/daemon/daemon-role-sessions.ts#startHeadless`: the line removed, the word inverted, the account taken as System default's, the broadcast removed and the guard on a null usage removed, under `apps/desktop/test/daemon-accounts.test.ts`, its cases opening "keeps under the session's account whether its turn reported a cost billed to the login" and "gives the folder only to an adapter that declares accounts". Mutant 5, the guard on a null usage removed, failed first on the case opening "launches each work item's session with the folder of its repository's account", whose fake adapter reports no usage: the handler throws on the null usage and the session never ends. That is the guard's absence, met by the first case that runs a turn with no usage.

```
agentic mutate src/daemon/daemon-role-sessions.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-accounts.test.ts --bail=1" --out "<scratch>/mutants-role-sessions" --replace ... (5 pairs)
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (157.2s)
```

The `limits` feature of each adapter, its list without it, under `apps/desktop/test/claude-adapter-reads.test.ts` and `apps/desktop/test/fake-adapter.test.ts`, each case opening "declares its name". A run of one mutant prints its verdict first and then the cases' output, so the line below is that verdict line:

```
agentic mutate src/daemon/adapters/claude.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/claude-adapter-reads.test.ts --bail=1" --out "<scratch>/mutants-claude-2" --replace '"limit-refresh", "limits"],' '"limit-refresh"],'
red: the cases failed against the mutation (exit 1) (2.8s)
```

```
agentic mutate src/daemon/adapters/fake.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/fake-adapter.test.ts --bail=1" --out "<scratch>/mutants-fake-2" --replace '"limit-refresh", "limits"],' '"limit-refresh"],'
red: the cases failed against the mutation (exit 1) (3.6s)
```

`<scratch>` is the crafter's scratch directory of this phase, outside the repository. The change touches no seam of the row that `skills/verify/SKILL.md` *The narrow command still has to be able to fail* gives. It splits no module, and it removes, moves or narrows no behaviour a case held. The existing cases it changed gained `keyed: null` or `handsLimits` in a list they compare whole.

### The suite commands

The phase's set is each file that `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only 41ee78201 1326c950e)` printed, 211 files, `apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts` among them. The 159 files of the layers `logic`, `process`, `daemon` and `pty` ran under `node scripts/test-in-electron.mjs <files>` in `apps/desktop`. The 52 built-app files ran under `OWLERY_BACKGROUND=1 pnpm run test:app`.

The first run of the 159 files at `1326c950e` failed in two files that compare the keys of `ready` whole: `apps/desktop/test/daemon-machine-awake.test.ts` and `apps/desktop/test/daemon-creation-panes.test.ts`. Their lists gained `handsLimits` in `43b8581fc`.

The runs and the last summary line each printed, in `apps/desktop`:

- `xargs node scripts/test-in-electron.mjs < <scratch>/nonapp.txt` at `1326c950e`, the 159 files, exit 1: `Test Files  2 failed | 155 passed | 2 skipped (159)`. The two files failed as the paragraph above states.
- `node scripts/test-in-electron.mjs test/daemon-machine-awake.test.ts test/daemon-creation-panes.test.ts` at `43b8581fc`, exit 0: `Test Files  2 passed (2)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app` at `43b8581fc`, exit 0: `Test Files  45 passed | 7 skipped (52)`.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-accounts.test.ts test/daemon-made-accounts.test.ts test/daemon-machine-awake.test.ts test/daemon-creation-panes.test.ts` at `43b8581fc`, the files of the layers `daemon` and `pty` whose cases the phase added or changed, run slowed as `docs/testing.md` *The runs of a work item* asks, exit 0: `Test Files  4 passed (4)`.
- `pnpm run typecheck` at `43b8581fc`, exit 0.

The real path of the daemon's part of S5, as the *Verified by* cell names it, is the case of `apps/desktop/test/daemon-accounts.test.ts` opening "keeps under the session's account whether its turn reported a cost billed to the login". It drives a role session through the fake adapter reporting a cost not converted, and reads `keyed` true from the `accounts` message and from `accounts.json`. It passed in the 159 files' run and in the slowed run. The run under a real API key login is Q4's, and `gaps.md` holds it.

`agentory/config.json` holds no `Fast checks` key, so no fast check ran at this phase's close.
