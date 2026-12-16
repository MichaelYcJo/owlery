# Phase 2: 1797363379-zip-takes-its-folders-permissions

## What this phase found

**The frame holds as written, and H2 was built as stated.** G4 to G9 of `frame/design.md` read true at `63379c4a5`. `frame/plan.md` *Judgments of the run* holds no correction row. Each `chosen` row of *Alternatives considered* was built as it stands. Judged against `frame/design.md` *Grounding*, *Scope* items 2 to 5, H2 and `## Rule changes`.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- *One unit that reads an error's code, or one in each module:* one unit. `codeOf` stands in `apps/desktop/src/main/update-trust.ts`, and `apps/desktop/src/main/update-source.ts` imports it. H2's grammar then has one source, which both modules say. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against* ("A fact has one source").
- *`chmod -R` before every removal, or only after a removal that left the folder:* before every removal. `systemTrust`'s `remove` runs `/bin/chmod -R u+rwx <folder>` and then `rm`, and reads no exit of `chmod`. One course has no branch for a case to miss.
- *How a case writes a zip that holds an entry `./` of a chosen mode:* `apps/desktop/test/update-trust-system.test.ts#zipOf` writes the zip's bytes itself. It stores each entry uncompressed, with the mode and the kind in its external attributes, and takes the checksum from `crc32` of `node:zlib`. No dependency is added. The Mac's own `ditto` unpacks each such zip, so S2, S3 and S6 run on the real tool.
- *Further places outside the policy root that state that a reason says a message's first line:* none. The search for this row ran at `a7475dd49`, and it printed only the files the phase changed and lines of other subjects, which hold as they stand: `git grep -n -i -e 'could not be checked' -e 'with no reason' -e 'reasonOf' -e "failure's message" -e 'by its first line' -e 'its message' -- apps/desktop/src apps/desktop/test docs README.md README.ko.md`. A second search for a mention of an update's message or first line across `apps/desktop/src`, `apps/desktop/test`, `docs`, the READMEs and `apps/desktop/measurements` printed no line on this subject.

**The fixed sentences of the update source.** "The look failed", "The download failed" and "The install failed" take the place of the three sentences "... with no reason". Each is followed by ` (<code>)` where `codeOf` reads a code. The dialog puts the reason before ". The releases page holds the newest release." or ". Nothing was installed, ..." (`apps/desktop/src/renderer/view/update.ts`), so each sentence still reads as the dialog's first sentence. A load of the library that fails now reads as "The look failed (MODULE_NOT_FOUND)" where Node set that code, and no longer as its message. A thrown value that is no `Error` now reads as the fixed sentence. Judged against *Scope* item 4 and the `chosen` row opening "A reason reads a value".

**Where the docstrings name the sources.** `reasonOf`'s docstring lists each source a reason reads, in the order it reads them. `failedLook`, `failedDownload` and `failedInstall` name the codes they read themselves and cite `reasonOf` for the rest, so the list stands in one place. Judged against *Scope* item 4.

**The cases were shown red against `63379c4a5`.** In the logic files, the red run failed the S5 case of `update-trust.test.ts` and the six rewritten cases of `update-source.test.ts`, and nothing else:

```
agentic red --from 63379c4a5 --timeout 0 --tests 'node scripts/test-in-electron.mjs test/update-trust.test.ts test/update-source.test.ts' src/main/update-trust.ts src/main/update-source.ts
agentic red: red (exit 1 with the paths as 63379c4a5 holds them, exit 0 at HEAD a7475dd49; 0 of 2 paths did not stand at 63379c4a5, and 0 files of HEAD's were taken out; 2.5s)
```

In the system file, the cases of S2 and S3, S3, and S6 were seen red, and nothing else:

```
agentic red --from 63379c4a5 --timeout 0 --tests 'node scripts/test-in-electron.mjs test/update-trust-system.test.ts' src/main/update-trust.ts
agentic red: red (exit 1 with the paths as 63379c4a5 holds them, exit 0 at HEAD 1eeaa60f9; 0 of 1 paths did not stand at 63379c4a5, and 0 files of HEAD's were taken out; 45.5s)
```

The S6 case fails at `63379c4a5` on the folder left behind, not on the guard it names: no change of a mode outside the folder. Its guard was seen red by the mutant below that adds `-L` to `chmod`, which follows the zip's link. The failing line then read `expected 448 to be 320`, mode 700 against the 500 the outside folder was made with.

**A first red run of the system file left folders, and the case now gives the rights back with the system's tool.** The case's `afterAll` gave back the rights of a folder left behind through the module's `CHMOD`, which `63379c4a5` does not export, so that run failed in `afterAll` and left its own four folders in the system's temporary folder. They were removed after the rights were given back. Commit `1eeaa60f9` has the `afterAll` call `/bin/chmod` by its path, and the second red run above left none.

**Mutation, `apps/desktop/src/main/update-trust.ts`.** It broke the anchors of `codeOf`'s grammar, the arm that keeps a message's first line before the folder exists, the code in a reason after it, the call of `chmod` in `systemTrust#remove`, and `chmod` with `-L`. The seam that keeps the first line before the folder exists is held by `update-trust.test.ts`, the case opening "answers an act that threw as an app that could not be checked". Each mutant was red:

```
agentic mutate src/main/update-trust.ts --timeout 0 --replace '/^[A-Z][A-Z0-9_]*$/u' '/[A-Z][A-Z0-9_]*/u' --replace '/^[A-Z][A-Z0-9_]*$/u' '/^[A-Z][A-Z0-9_]*/u' --replace 'folder === null ?' 'folder !== null ?' --replace ': (codeOf(error) ?? "");' ': "";' --replace 'await run(CHMOD, ["-R", "u+rwx", folder]);' '' --replace '["-R", "u+rwx", folder]' '["-R", "-L", "u+rwx", folder]' --tests 'node scripts/test-in-electron.mjs test/update-trust.test.ts test/update-trust-system.test.ts' --out <scratch>/mutants-update-trust
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

**Mutation, `apps/desktop/src/main/update-source.ts`.** It broke the condition that reads a status or a network error inside the message of `ERR_UPDATER_LATEST_VERSION_NOT_FOUND` alone, made both ways, the anchors of a message that is the network error whole, and the code after the fixed sentence. It also broke the calls of `update-trust.ts#codeOf` that the change wires into `update-source.ts#reasonOf`, `#failedLook` and `#failedDownload`, each taken out. Each mutant was red:

```
agentic mutate src/main/update-source.ts --timeout 0 --replace 'const wrapped = code === "ERR_UPDATER_LATEST_VERSION_NOT_FOUND";' 'const wrapped = true;' --replace 'const wrapped = code === "ERR_UPDATER_LATEST_VERSION_NOT_FOUND";' 'const wrapped = false;' --replace '/^net::(ERR_[A-Z_]+)$/u' '/\bnet::(ERR_[A-Z_]+)/u' --replace 'return code === null ? failed : `${failed} (${code})`;' 'return failed;' --replace '<the call of codeOf in reasonOf>' 'const code = null;' --replace 'if (codeOf(error) === "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND")' 'if (false)' --replace '<the call of codeOf in failedDownload>' 'const code = null as string | null;' --tests 'node scripts/test-in-electron.mjs test/update-source.test.ts' --out <scratch>/mutants-update-source
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (6.0s)
```

`<scratch>` is the crafter's scratch directory outside the repository. The two `<the call of codeOf in ...>` placeholders stand for the two-line text `const code = codeOf(error);` with the line after it, which made each of those replacements occur once.

**The suite's runs, under the commands of the *Verified by* cell, in `apps/desktop`.** `node apps/desktop/scripts/tests-reading.mjs` with the paths `git diff --name-only 63379c4a5 HEAD` printed listed 61 files: 54 of the layer `app`, and `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/role-bundle-shared-skills.test.ts`, `test/update-source.test.ts`, `test/update-trust.test.ts`, `test/tests-reading.test.ts` and `test/update-trust-system.test.ts`. The seven ran as `node scripts/test-in-electron.mjs <files>` and passed, 81 cases. `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/update-trust-system.test.ts` passed, 11 cases. `pnpm run typecheck` exited 0. The 54 built-app files ran in one batch as `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs every file of the layer `app`. It exited 0: 47 files passed and 7 were skipped by their own gates, among them `test/screenshots.test.ts`, and `test/update-app.test.ts` passed its 5 cases. The screenshot run `Check inputs` owes ran at the root as `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots` and exited 0. Its shot `night-watch-light-update-failed.png` draws the reason "macOS does not accept the downloaded app as notarized", which this work does not change (G8), so no shot is committed.

**The `Fast checks` key.** `agentory/config.json` holds no `Fast checks` key, so no command ran over the tree for it.
