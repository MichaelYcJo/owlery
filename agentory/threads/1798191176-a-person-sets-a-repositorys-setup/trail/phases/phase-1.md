# Phase 1: 1798191176-a-person-sets-a-repositorys-setup

## What this phase found

### Departures and gaps filled

- **A sentence of `docs/product.md` that the frame did not list.** The paragraph on the ready worktree listed what sends a creation back to a setup of its own and left out the person's setup. It names it now, in both editions, and `## Rule changes` of `frame/design.md` gained the two items. Judged against row S6.
- **`worktree-setup.ts#readSetup` answers `unread` where it threw before.** A person's command runs whatever stands in `.worktreesetup` (row S1), so a file that cannot be read has to reach the place that decides between the two commands. `person-setup.ts#newSetup` gives the reason on only where the person set no command.

### Choices taken from `left to the build` rows

- *How the daemon hands git the person's patterns*: in a file that only the person can read, made in the system's temporary folder for the one call of git and removed after it. Git reads it as a second pattern file after `.worktreeinclude`, and nothing is written in the repository. Judged against `docs/architecture.md` *State lives in three places*.
- *How `ready-worktrees.json` names the person's setup*: the reading a ready worktree was made from gains the key `own`, in the form the store keeps, and the key is absent where the person set none. An earlier build's file reads as none.
- *The words of the keeper's sentences*: `COMMAND_CHANGED_READY` names no file, since either command can be the one that changed.
- *Code past the guide*: `repositories.ts` grew past the guide of `scripts/file-sizes.mjs` with one field and its validation. What the field means stands in `person-setup.ts`. The helpers of the approval's cases moved to `test/daemon-setup-cases.ts`, which both files of cases read.

### Decisions the next reader needs

- The person's setup is read again after the copy and before the command starts, with the approval. So a command saved or cleared while the files are copied meets the compare with the shown text (row S7).
- A Save that turns keeping on and changes the person's command keeps the command the Save leaves, and not the one the message carries (H2). `ready-worktree.ts#KeepingSave` hands the keeper the store's write, so nothing is written where the switch is refused.
- A take of the ready worktree reads the person's setup before and after it reads the main checkout, and gives none where the two differ.

### The cases shown able to fail

Each unit adds behaviour, so each was `seen red` by a mutant that takes it out. The runs of `ready-worktree.ts` and `ready-made-from.ts` each left one standing. Two cases were added for them, and the last two blocks are the runs of those two mutants again.

```
agentic mutate apps/desktop/src/daemon/person-setup.ts --cwd apps/desktop --replace 'own.command ?? files.command' 'files.command ?? own.command' --replace 'files.include || own.patterns !== null' files.include --replace 'if (own.command === null && files.unread !== null)' 'if (files.unread !== null)' --replace 'asked === undefined ? now : textOrNone(asked)' 'textOrNone(asked)' --replace '(typeof text === "string" && text.trim() !== "" ? text : null)' '(typeof text === "string" ? text : null)' --tests 'node scripts/test-in-electron.mjs --bail 1 test/person-setup.test.ts' --out <scratch>/m1
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (18.8s)
```

```
agentic mutate apps/desktop/src/daemon/setup-command.ts --cwd apps/desktop --replace 'if (own.command !== null) return command === own.command;' '' --replace 'if (command === own.command) return { setupCommandFrom: "person" };' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/person-setup.test.ts' --out <scratch>/m2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.6s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-setup.ts --cwd apps/desktop --replace '[include, file] : [file]' '[file, include] : [file]' --replace 'own.command === null ? approvalOf(named.command, approved) : "approved"' 'approvalOf(named.command, approved)' --replace 'const { approved, own } = kept();' 'const { approved } = kept(); const own = first;' --replace 'copyIncluded(repo, worktree, CLONE, first.patterns)' 'copyIncluded(repo, worktree, CLONE)' --tests 'node scripts/test-in-electron.mjs --bail 1 test/worktree-setup.test.ts' --out <scratch>/m3
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (116.7s)
```

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --cwd apps/desktop --replace '!samePersonSetup(own, personSetupIn(this.uses.store, repo)) || ' '' --replace '      keeping.command = named.command;' '' --replace 'await copyIncluded(repo, folder, CLONE, own)' 'await copyIncluded(repo, folder, CLONE)' --replace 'own.command !== before.command && named.unread === null ? named.command : value.setupCommand' value.setupCommand --replace 'madeFromNow(repo, this.uses.chosenBase, own)' 'madeFromNow(repo, this.uses.chosenBase, { command: null, patterns: null })' --tests 'node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts' --out <scratch>/m4
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (44.5s)
```

```
agentic mutate apps/desktop/src/daemon/ready-made-from.ts --cwd apps/desktop --replace ' && samePersonSetup(personSetupOf(a.own), personSetupOf(b.own))' '' --replace 'include !== null || own.patterns !== null' 'include !== null' --tests 'node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts test/ready-worktree-decisions.test.ts' --out <scratch>/m5
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (7.0s)
```

```
agentic mutate apps/desktop/src/daemon/repositories.ts --cwd apps/desktop --replace '    this.unknown.keepValue(repository.setupOwn, written.setupOwn, SETUP_OWN_FIELDS);' '' --replace ' && samePersonSetup(own, ownNow)) return false' ') return false' --replace $' && \n    (value.setupOwn === undefined || isStoredPersonSetup(value.setupOwn))' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/repositories.test.ts' --out <scratch>/m6
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --cwd apps/desktop --replace 'this.ready.followPerson(repository.folder);' 'void this.ready.refresh(repository.folder);' --replace ' || settings.setupOwn !== undefined' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts' --out <scratch>/m7
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (84.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-creation.ts --cwd apps/desktop --replace 'repo === null ? { command: null, patterns: null } : personSetupIn(this.store, repo)' '{ command: null, patterns: null }' --replace 'repositorySetup: { command: files.command, patterns: files.patterns }' 'repositorySetup: { command: named.command, patterns: files.patterns }' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts' --out <scratch>/m8
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-archive.ts --cwd apps/desktop --replace 'const planned = await planRestore(store, manifest, personSetupIn(this.store, held.repository.folder));' 'const planned = await planRestore(store, manifest);' --replace 'restorePlanChecked(await planRestore(store, manifest, personSetupIn(this.store, held.repository.folder)), stamp)' 'restorePlanChecked(await planRestore(store, manifest), stamp)' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts' --out <scratch>/m9
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-releases.ts --cwd apps/desktop --replace 'personSetupIn(this.uses.store, folder)' '{ command: null, patterns: null }' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-releases.test.ts' --out <scratch>/m10
red: the cases failed against the mutation (exit 1) (58.8s)
```

```
agentic mutate apps/desktop/src/daemon/repository-settings.ts --cwd apps/desktop --replace 'const setupOwn = setupOwnSetting(message.setupOwn);' 'const setupOwn = undefined;' --replace 'typeof value !== "object" || value === null || Array.isArray(value)' false --tests 'node scripts/test-in-electron.mjs --bail 1 test/repository-settings.test.ts' --out <scratch>/m11
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --cwd apps/desktop --replace '!samePersonSetup(own, personSetupIn(this.uses.store, repo)) || ' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts' --out <scratch>/m4b
red: the cases failed against the mutation (exit 1) (4.6s)
```

```
agentic mutate apps/desktop/src/daemon/ready-made-from.ts --cwd apps/desktop --replace 'include !== null || own.patterns !== null' 'include !== null' --tests 'node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts' --out <scratch>/m5b
red: the cases failed against the mutation (exit 1) (4.7s)
```
