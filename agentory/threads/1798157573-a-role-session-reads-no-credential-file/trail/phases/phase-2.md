# Phase 2: 1798157573-a-role-session-reads-no-credential-file

## What this phase found

**The bound of the runs with the real CLI: 30 minutes together, stated before the first of them, on 2026-12-25 09:53 KST.** They took 521 s from the first start to the last end, waits for the machine's slots among them. Each ran the person's CLI against the stand-in model, under a home the case made, with files and a keychain the case planted. None opened or listed a place of the machine's own home. The case runs `security list-keychains` twice for the person, before and after it makes its keychain, and compares the two answers without printing either.

**The versions.** The machine kept 2.1.333 as the oldest and 2.1.341 as the newest, which is the installed one. The minimum, 2.1.329, was not kept, so no run reached it.

| Script | 2.1.341 | 2.1.333 |
|---|---|---|
| `role:refusal` | 1 passed | 1 passed |
| `role:refusal:inspector` | 1 passed | 1 passed |
| `role:refusal:crafter` | 1 passed | 1 passed |
| `role:refusal:crafter:build` | 1 passed | 1 passed |
| `role:refusal:framer` | 1 passed | 1 passed |

The first run failed on 2.1.341, by a fault of the case: it compared the refused calls' ids sorted as text with ids in number order. The expected ids are sorted now, and the table holds the runs after that.

**What each version did, by the row of `frame/plan.md` *Alternatives considered* on the versions.**

- With a place that does not stand (F16): most places of the list stood in no run, and each session started and its commands ran.
- With a program that asks for the keychain (F17): `security find-generic-password` over the stand-in keychain ended with exit 44 and "The specified item could not be found in the keychain". The same call outside the sandbox gave the item.
- C6 held: the file tools read each stand-in file by its path, `.npmrc` through a link, and searched and listed `.ssh`. Claude Code asked the daemon before each, and the daemon refused each, the `.credentials.json` of the session's own config folder among them. No read went unasked, so F6 leaves no gap.
- C8 held in both crafter runs: the commit was made.

**The stand-ins, by the row that leaves them to the build.** `apps/desktop/test/role-session-credentials.ts` plants one in a place of each group: `.ssh`, `.npmrc`, a keychain in `Library/Keychains`, `.claude.json` and `.claude` of the home, the session's config folder, and another account's folder. A file of the home outside every place is read by the same command, so a refusal is the place's and not the home's.

**H1 was widened on the orchestrator's word, before this phase's runs.** Under an account, the config folder the login shell names is refused less its shell snapshots, which the adapter already held from its lookup. The folder of each account is refused whole, which the daemon's store already held in memory, so no read and no store was added. H1, H2, the R1 table and the two rows of *Alternatives considered* say so in place.

**C5's linked folder.** For one run on each version, two lines were added to the case that made the config folder's `shell-snapshots` a link into the home's `.claude/shell-snapshots`, which is refused now. The command started from the snapshot on both. With the link's target no longer given back, the same run failed on 2.1.341 at "the shell setup of the home ran". The lines were taken out, and no script repeats the run, as `docs/architecture.md` says.

The case of the real run was seen red against the launch before this work, at the command's read of the first stand-in:

```
agentic red --from 255103986 --tests "pnpm run role:refusal" src/daemon/adapters/claude.ts src/daemon/daemon-role-sessions.ts
agentic red: red (exit 1 with the paths as 255103986 holds them, exit 0 at HEAD 62c94392f; 0 of 2 paths did not stand at 255103986, and 0 files of HEAD's were taken out; 256.2s)
```

The cases of the widened H1 were seen red against phase 1's code:

```
agentic red --from a345fd810 --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-role-sessions.test.ts" src/daemon/daemon-role-sessions.ts
agentic red: red (exit 1 with the paths as a345fd810 holds them, exit 0 at HEAD 9ae3d87bc; 0 of 1 paths did not stand at a345fd810, and 0 files of HEAD's were taken out; 17.8s)
```

```
agentic red --from a345fd810 --tests "node scripts/test-in-electron.mjs --bail 1 test/claude-role-launch.test.ts -t login.shell.names" src/daemon/adapters/claude.ts src/daemon/adapters/claude-login-places.ts
agentic red: red (exit 1 with the paths as a345fd810 holds them, exit 0 at HEAD 9ae3d87bc; 0 of 2 paths did not stand at a345fd810, and 0 files of HEAD's were taken out; 3.5s)
```

The seams of the widening were broken at `claude.ts`'s call of `commandReads` and at the accounts' folders in `daemon-role-sessions.ts#RoleSessionsSubject.commandsOf`:

```
agentic mutate src/daemon/adapters/claude.ts --replace '[configDir, folder]' '[folder]' --tests "node scripts/test-in-electron.mjs --bail 1 test/claude-role-launch.test.ts"
red: the cases failed against the mutation (exit 1) (6.4s)
```

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace ', ...this.accounts.accounts().map(({ folder }) => realPlace(folder))' '' --replace '=> realPlace(folder))' '=> folder)' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-role-sessions.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.1s)
```

The case that reads both editions of `docs/architecture.md` was seen red against each edition as it stood before the rule was written:

```
agentic red --from 62c94392f --tests "node scripts/test-in-electron.mjs --bail 1 test/credential-places.test.ts" ../../docs/architecture.md
agentic red: red (exit 1 with the paths as 62c94392f holds them, exit 0 at HEAD 55ebf07bb; 0 of 1 paths did not stand at 62c94392f, and 0 files of HEAD's were taken out; 6.8s)
```

```
agentic red --from 62c94392f --tests "node scripts/test-in-electron.mjs --bail 1 test/credential-places.test.ts" ../../docs/architecture.ko.md
agentic red: red (exit 1 with the paths as 62c94392f holds them, exit 0 at HEAD 55ebf07bb; 0 of 1 paths did not stand at 62c94392f, and 0 files of HEAD's were taken out; 6.6s)
```

**The rule's account of the keychain says what no run showed.** The earlier text said that a refused read does not hold the Keychain, from a run that only reached its service. The run here shows a keychain file under the refused folder giving no item. The person's own login item was not asked for, so the rule says that whether the service hands an item over without a read of that folder is not known.

**The read of the sentences the change wrote** corrected one: both editions said that every other account's folder is refused whole. A folder an account shares with the home's `.claude` or with the login shell keeps its snapshots readable, and an account added after the session's start is not in its launch, so the rule says both.

**The search for each fact the change changed.** What a role session's commands are refused the reading of:

```
git grep -n -e 'denyRead' -e 'unread' -- apps/desktop/src/daemon apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-grants.test.ts
git grep -n -e 'other files, and reaches' -e 'stays refused' -e 'reads in the daemon' -e 'back nothing a command' -e '다른 파일을 여전히' -e '여전히 읽지 못합니다' -- docs apps/desktop/src/daemon/adapters/claude.ts
```

- `docs/architecture.md` *Role sessions run detached from the user's environment*, the row on reads in the run folder: it states what a run of 2026-11-27 showed.

Whether a command reaches a login in the Keychain:

```
git grep -n -i -e 'keychain' -e '키체인' -- docs/architecture.md docs/architecture.ko.md apps/desktop/src/daemon
```

- Every place it printed that the build left is one that R2 marks `stands`.

**The narrow runs.** `pnpm run typecheck` ended with exit 0. The test files of the launch, the roles, the accounts, the grants, the bundle and the documents' readers gave 50 files passed and 8 skipped, with 624 cases passed and 18 skipped. The skipped files are run by scripts of their own, the real run's among them. `test/credential-places.test.ts` ran again over the rule's last wording, 10 cases passed. The whole suite is the row of `gaps.md`.
