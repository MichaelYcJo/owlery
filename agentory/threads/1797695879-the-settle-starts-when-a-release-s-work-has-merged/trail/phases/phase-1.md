# Phase 1: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

## What this phase found

**The frame holds for this phase.** I read `frame/design.md` *Scope* items 1 and 2, H1, A1 and A3, and the two operations of `## Rule changes` on `docs/design.md` and `docs/design.ko.md`, against the tree at `8ae077ebb`. Each file, field and dialog part the frame names stands as G9 and G10 state it. `frame/plan.md` *Judgments of the run* holds no correction row. The build departs from the frame nowhere.

**Decisions taken while writing the code.** Each was judged against H1 of `frame/design.md` and the store's own conventions in `apps/desktop/src/daemon/repositories.ts`.

- The store keeps `settlesReleases: true` on a repository whose setting is on, and no such field where it is off, as H1 states. A file that holds `false` reads as off, and the field is gone from the file at its next write. A file whose `settlesReleases` is neither absent nor a boolean is refused whole and kept aside. That is what the store does with a file whose `personMerges` or `accountId` does not read (`repositories.ts#isStoredRepository`). H1 does not say what such a file does, and only a file edited by hand can hold one.
- A `setRepository` whose `settlesReleases` is no boolean is refused with its own sentence, `Whether Owlery settles a repository's releases is true or false.` (`repository-settings.ts#SETTLES_RELEASES_REFUSED`). The check stands after the check of the other fields' types and before the icon's, so the refusal reads no account. `repositorySettings` runs before the switch of the ready worktree in `daemon-repositories.ts#RepositoriesSubject.setRepository`, so the refusal sets nothing of the message, as H1 asks. I gave it a sentence of its own rather than widening the existing type sentence, because the daemon's case at `daemon-repositories.test.ts` pins that sentence and it names no setting of this kind.
- The daemon sends `settlesReleases` as `true` or `false` in every repository it lists (`daemon-repositories.ts#RepositoriesSubject.repositoryOf`), as H1 states. A window reads the field's absence as a daemon of an earlier build and draws no box (A3).
- The window's decisions stand in `apps/desktop/src/renderer/view/settings.ts`, as `settlesRow` and `settlesField`, beside `settingsFields`. I did not add a fifth positional parameter to `settingsFields`. `view/ready-worktree.ts#keepReadyField` stands apart from `settingsFields` in the same way, and `repository-dialogs.ts` spreads both into the one `setRepository` it sends.
- The sentence under the box is `view/settings.ts#SETTLES_SAYS`, worded from the row this phase wrote into `docs/design.md` *Components and their states*. It says that the person merges the pull request, because in this part Owlery does not merge it (`frame/design.md` *Scope*, out item 1). The work that builds part 2 of `frame/design.md` *The parts of the issue* rewrites the sentence, together with the sentence on the release's row.
- The screenshot run's scene leaves the setting off. So the shot of the view `settings` shows the box clear, with its sentence under it, and the run changes no other view.

**What phases 2 and 3 stand on.** The store's field is `StoredRepository.settlesReleases?: true` in `apps/desktop/src/daemon/repositories.ts`. A repository's setting reads on where `store.repository(id)?.settlesReleases === true`. The protocol's field is `Repository.settlesReleases?: boolean` in `apps/desktop/src/shared/protocol-repository.ts`, and the message field is `settlesReleases?: boolean` of `setRepository` in `apps/desktop/src/shared/protocol.ts`. Nothing reads the setting yet.

**Row 30 of `frame/plan.md` *Alternatives considered*, left to the build.** The comments that list what a person sets on a repository now name the setting: the head of `apps/desktop/src/daemon/repository-settings.ts`, `repositories.ts#RepositoryStore.setRepository`, `daemon-repositories.ts#RepositoriesSubject.setRepository`, the head of `apps/desktop/src/renderer/repository-dialogs.ts` and its `openSettings`, the head of `apps/desktop/src/renderer/view/settings.ts`, and the comment of `setRepository` in `apps/desktop/src/shared/protocol.ts`. The search was `git grep -n -i 'branches the person merges and\|whether it is hidden\|what a person sets on a repository\|repository.s settings' -- apps/desktop/src docs/architecture.md docs/design.md`, and it is a sample. It found no comment that says who starts a settle. That comment stands in `apps/desktop/src/daemon/settle.ts`, which phase 3 reads. The reader of this row is the proofer.

**Row 31, left to the build.** No file passed the limit of 1000 lines. `apps/desktop/test/menu-dialogs.test.ts` grew from 811 to 832 lines, past the guide of 800. Its new case reads the settings dialog in the one start of the app that the file's other cases of that dialog share, and its case of the ready worktree needs repository 2, which the file's first case registers.

**A case the change broke.** `apps/desktop/test/daemon-creation-panes.test.ts`, case "carries only the fields the protocol names, none of them a vendor's", lists the keys of a repository the daemon sends. It failed in the run below with `expected [ 'accountId', 'chain', …(12) ] to deeply equal [ 'accountId', 'chain', …(11) ]`, the extra key being `settlesReleases`. The list now holds that key (`c2b76e47e`).

**The runs.** The phase's paths are the 16 paths `git diff --name-only 8ae077ebb c965b7a83` printed. `node apps/desktop/scripts/tests-reading.mjs <those paths>` printed 376 test files: 64 of the layer `app`, and 312 of the other layers, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts` among them. Each run below was made in `apps/desktop` at `c965b7a83`, unless it names another commit.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 312 listed files of the layers before the built app>
      Tests  2 failed | 3947 passed | 7 skipped (3956)
```

The two failed cases were the fields case above, and `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, case "archives a work item whose pane runs only where the archive names the pane: it ends the pane, lists the work item in `archived` and not in `workItems`, and leaves the folder's files, the branch and its commit as they were; …", whose first message line was `AssertionError: expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`. Both files then passed in a second run, with the fields case's fix at `c2b76e47e`. So the archive file failed in one run of two, and I did not chase it.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-creation-panes.test.ts test/daemon-work-items-archive-panes.test.ts
      Tests  15 passed (15)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  1 failed | 426 passed | 13 skipped (440)
```

The failed case was `apps/desktop/test/draft-releases-view.test.ts`, case "opens the draft's page on GitHub at a press of its row, and at Return and Space with the keyboard on it, and selects no line", whose first message line was `Error: the key Enter of #inbox-lines button.draft[data-draft="https://github.com/case-owner/project/releases/tag/untagged-v0.7.0"] was not sent in 30 s: the keyboard is on body saying "⌘K Inbox1 Questions Summary History Repo"`. The file then passed alone, so it failed in one run of two, and I did not chase it. `apps/desktop/test/menu-dialogs.test.ts`, which holds the new built-app case, passed in this run.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts
      Tests  6 passed (6)
```

The files whose cases the phase added or changed in the layers `daemon`, `pty` and `app` ran slowed once, at `c2b76e47e`.

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-repositories.test.ts test/daemon-creation-panes.test.ts test/menu-dialogs.test.ts
      Tests  44 passed (44)
```

```
pnpm run typecheck
> tsc --noEmit
```

The typecheck exited 0 at `c2b76e47e`. The screenshot run was made at `c2b76e47e`, and the shots of the view `settings` in Night watch's dark and light appearances stand in this work item's `screenshots/`. `<scratch>` is my scratch directory of this phase.

```
OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots
      Tests  1 passed (1)
```

`agentory/config.json` declares no `Fast checks` key, so no run of it was made.

**The run on the real path of the issue's first *Done when* item (A1).** The case "settles a repository's releases from its settings" of `apps/desktop/test/menu-dialogs.test.ts` ticks the box in the built app's dialog, presses Save, and reads `repositories.json` in the run folder of the app's own daemon. It passed in the `test:app` run and in the slowed run above.

**Seen red.** Every new case holds a unit the change adds, so each was shown red with `agentic mutate`, by breaking the unit it names. Each mutant's failing line was read for the guard it removed. The mutation claims follow, one call for each file, each run in `apps/desktop` at `c2b76e47e`.

The settings decision, `repository-settings.ts#repositorySettings`: the refusal removed, the value dropped from the answer, and a `null` let through. The case of `repository-settings.test.ts` that takes the value as true or false failed under each.

```
agentic mutate src/daemon/repository-settings.ts --replace 'if (settlesReleases !== undefined && typeof settlesReleases !== "boolean") throw' 'if (false) throw' --replace 'settlesReleases: settlesReleases as boolean | undefined };' 'settlesReleases: undefined };' --replace 'typeof settlesReleases !== "boolean"' 'typeof settlesReleases !== "boolean" && settlesReleases !== null' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/repository-settings.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-settings-2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.4s)
```

The store, `repositories.ts#isStoredRepository`, the load and `RepositoryStore.setRepository`: the file's check, the load of the field, the comparison, the write of the field and its removal each broken. The case of `repositories.test.ts` that keeps whether Owlery settles a repository's releases failed under each.

```
agentic mutate src/daemon/repositories.ts --replace '(value.settlesReleases === undefined || typeof value.settlesReleases === "boolean")' 'true' --replace '...(settlesReleases === true ? { settlesReleases } : {}),' '' --replace 'sameMerges && settlesReleases === (repository.settlesReleases === true)) return false;' 'sameMerges) return false;' --replace '<the two lines that set and delete the field>' '' --replace '    else delete repository.settlesReleases;' '' --replace 'settlesReleases = repository.settlesReleases === true } = fields;' 'settlesReleases = false } = fields;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/repositories.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-store
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (9.5s)
```

The window's decisions, `view/settings.ts#settlesRow` and `#settlesField`. The cases of `view-settings.test.ts` under "the box that settles a repository's releases" failed under each.

```
agentic mutate src/renderer/view/settings.ts --replace 'return { shown: repository.settlesReleases !== undefined, on' 'return { shown: true, on' --replace 'on: repository.settlesReleases === true };' 'on: false };' --replace 'if (repository.settlesReleases === undefined || ticked === repository.settlesReleases) return {};' 'if (ticked === repository.settlesReleases) return {};' --replace '|| ticked === repository.settlesReleases) return {};' ') return {};' --replace 'return { settlesReleases: ticked };' 'return { settlesReleases: true };' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-settings.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-view
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (6.5s)
```

The daemon's list, `daemon-repositories.ts#RepositoriesSubject.repositoryOf`: the field left out, and sent false. The daemon's case of `daemon-repositories.test.ts` that turns the setting on and off failed under each.

```
agentic mutate src/daemon/daemon-repositories.ts --replace 'settlesReleases: settlesReleases === true, ...(' '...(' --replace 'settlesReleases: settlesReleases === true, ...(' 'settlesReleases: false, ...(' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-repositories.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-daemon
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (48.2s)
```

**Seams broken.** The seams this change touches are two calls that wire the new units in. The first is the daemon's hand of the decided settings to the store, the call `this.store.setRepository(message.id, settings)` in `daemon-repositories.ts#RepositoriesSubject.setRepository`. The daemon's case of `daemon-repositories.test.ts` that turns the setting on and off failed when the call dropped the field. The second is the dialog's use of `settlesRow`, `settlesField` and `SETTLES_SAYS` in `repository-dialogs.ts#openSettings` and `#saveSettings`. The built-app case of `menu-dialogs.test.ts` that "settles a repository's releases from its settings" failed under each break. The filter keeps the file's first case, which registers repository 2. No break survived, so no case was kept or written for one.

```
agentic mutate src/daemon/daemon-repositories.ts --replace 'const changed = this.store.setRepository(message.id, settings);' 'const changed = this.store.setRepository(message.id, { ...settings, settlesReleases: undefined });' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-repositories.test.ts -t settles" --cwd <root>/apps/desktop --out <scratch>/mut-seam-daemon
red: the cases failed against the mutation (exit 1) (34.3s)
```

```
agentic mutate src/renderer/repository-dialogs.ts --replace 'settingsSettlesField.hidden = !settles.shown;' 'settingsSettlesField.hidden = true;' --replace 'settingsSettles.checked = settles.on;' 'settingsSettles.checked = false;' --replace '...settlesField(repository, settingsSettles.checked), ' '' --replace 'byId("settings-settles-says").textContent = SETTLES_SAYS;' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/menu-dialogs.test.ts -t 'registers a repository alone|settles a repository'" --timeout 600 --cwd <root>/apps/desktop --out <scratch>/mut-seam-dialog-2
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (524.8s)
```

The first call of the dialog's breaks, with `-t settles` alone, gave no baseline. Its case failed against the file as it stood, because repository 2 stands only after the file's first case. That call wrote no break.

The settle's sentence of `SETTLES_SAYS` and the refusal's sentence are pinned by cases of `view-settings.test.ts` and `repository-settings.test.ts`, which compare each whole.
