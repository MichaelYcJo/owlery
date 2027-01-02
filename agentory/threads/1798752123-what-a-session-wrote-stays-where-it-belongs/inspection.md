# Inspection: 1798752123-what-a-session-wrote-stays-where-it-belongs

The tables are the audit of phase 8 (#2163, first part) and phase 11 (#2075). Phases 1 and 2 (#2201), phase 7 (#2107) and phase 3 (#2086, first part) were audited by the earlier blocks below and merged on their own. `D` stands for `apps/desktop/src/daemon`, `R` for `apps/desktop/src/renderer`, and `T <files>` for `node scripts/test-in-electron.mjs <files> --bail 1` in `apps/desktop`, each file below `test/`. `M <file>` stands for `agentic mutate <file>`, with one `--replace` for each break and `--tests` as the row gives it. The commands ran in a clone of the repository. Those on `machine-paths.ts` and `index.html` ran at 719bedf66, or at 38ce6e284, which only records follow. The others ran at 3374456ba, and no later commit changed a file they break or the cases they name.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Each part of the rule on the machine's folders has a case: the other spelling of the data disk, the project's name of Claude Code, the longest folder first, a path of an address, and the lines the head holds | `trail/phases/phase-8.md`, commit b53f57612 | `M D/machine-paths.ts`, 5 breaks, `T machine-paths.test.ts` | holds: 5 red |
| The home gives way beside a Korean or Japanese word and before the signs of a sentence, and a checkout ends as it did | commits bc3f01197 and 69144aaa2, `trail/rounds/round-57.md` | the same file and cases, 4 breaks: the old end, no beginning after a word of another script, the home's end given to a checkout, and any letter taken as what parts a path | holds: 4 red |
| The same through a real commit | `changelog.md:62` to `changelog.md:85` | a probe through `writeRecord`, `commitPaths` and `commitSwept`, whose texts put the home before a Korean particle, in a Korean sentence and before signs | holds: every text was committed with `~`. At 3374456ba the home before a particle had stayed, which bc3f01197 repairs |
| The look over the records reads the records root alone, tells a text from bytes, writes a new blob and keeps the head's lines | `trail/phases/phase-8.md` | `M D/respelled-records.ts`, 4 breaks, `T respelled-records.test.ts` | holds: 4 red |
| The look reads a file git's attributes call binary | `trail/rounds/round-51.md` finding 1 | the same file and cases, `"-a"` of the `git grep` to `"-I"` | holds: red. The cases pass with `"-a"` only taken out, which the close does not claim |
| The commit after a writing stage takes the whole directory, a commit of named paths and a kept change are written without the folders too | `trail/phases/phase-8.md` | `M D/stage-commit.ts`, 3 breaks, and `M D/worktree-stands.ts` with its `respellNamed` taken out, `T respelled-records.test.ts` | holds: 4 red |
| A record whose change fails halfway holds the text that stood, and a file with a second name is not written in place | commit e68aaf88f | `M D/record-writer.ts`, 2 breaks, `T record-writer.test.ts` | holds: 2 red |
| The settle's judgment, the record of an issue and the record of a command left running hold no folder of the machine | `trail/phases/phase-8.md`, commit 984ec5d8c | `M` on `D/release-settle-worktree.ts`, `D/issue-record.ts` (2 breaks) and `D/chain-command-left.ts`, `T` with `release-settle-worktree.test.ts`, `issue-record.test.ts` and `machine-paths-commit.test.ts` | holds: 4 red |
| S26 is red without the change | `trail/phases/phase-8.md` | `agentic red` with `D` from 23cbe4525, `T chain-machine-paths.test.ts -t S26` | holds: 6 of 6 cases red |
| A record's reader and the inspection's binding read what the agent wrote | `trail/phases/phase-8.md` | `T machine-paths-readers.test.ts respelled-records.test.ts` at 38ce6e284 | holds: 19 passed |
| The cases of the signs are red without the change, but the one of the copy | `trail/phases/phase-11.md` | `agentic red` with `R` from 23cbe4525, `T unseen-signs.test.ts -t S3` | holds |
| Each part of the signs fails its case once it is taken out | commit 2b1771dcf | `M R/unseen-signs.ts` (2 breaks), `M R/diff-editor.ts` and `M R/index.html`, `T unseen-signs.test.ts` | holds: 4 red |
| An edit at a sign takes the sign alone, and a selection is replaced whole | `trail/rounds/round-55.md` finding 1, commits e0b7e9daa and 90acbd9ad | `M R/unseen-signs.ts`, 5 breaks, `T unseen-edits.test.ts` | holds: 5 red, each in its own case |
| The Files tab saves the text the person typed and sees | `changelog.md:87` to `changelog.md:100` | a probe in the built app: 15 sequences of keys at 5 kinds of sign, each against the same line with `#` in the sign's place, a double click with typing, and a text the page inserts | holds: no character was lost, and each saved file is the text on the screen |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2163 *Done when* 1: no path under the home, a worktree or Owlery's own folders reaches a commit of the records Owlery makes | `D/machine-paths.ts`, `D/respelled-records.ts`, `D/stage-commit.ts` `commitSwept`, `D/worktree-stands.ts` `commitPaths`, `D/release-settle-worktree.ts` and each other place of `D` that commits a record | holds for the commits Owlery makes. What a crafter commits itself is phase 9's, and the pull request says `Part of #2163`. The spellings that stay are named in `changelog.md:76` to `changelog.md:85` and `gaps.md` |
| #2163 *Done when* 2: no reader of a record and no binding of the inspection reads another thing | `apps/desktop/test/machine-paths-readers.test.ts` and `apps/desktop/test/machine-paths-commit.test.ts`, and the order of writing, hashing and committing in `D` | holds |
| #2075 *Done when* 1: a sign with the code at each such character in both tabs, and a copy is the file's text | `R/unseen-signs.ts`, `R/diff-editor.ts`, `R/diff-view.ts` and `R/file-tree.ts` | holds: the sign is drawn over the character and the text of the editor stays the file's |
| #2075 *Done when* 2: emoji and scripts that join letters stay readable, by #2044's rule | `apps/desktop/src/shared/unseen-text.ts`, which the dialogs and the two tabs share | holds |
| #2075 *Done when* 3: a case in the built app, red without the change | `apps/desktop/test/unseen-signs.test.ts` | holds |
| The release note | `changelog.md:62` to `changelog.md:100`, against HEAD and both issues | holds. The sections before them are as they were |
| The documents | both editions of `docs/architecture.md` (lines 476 and 482 to 484), `docs/design.md` (lines 512, 513 and 729 to 731), `docs/aicd.md` (line 107) and `docs/product.md` (line 78), and the three texts of `apps/desktop/role-bundle` | holds: each says what the code does, and the two editions agree |
| The merges of the base and of phase 11 | ef8d1a1fc, 73efe50bb, 1a070ab0e and 38ce6e284 | holds: the resolutions touch two imports of `D/release-settle-worktree.ts` and records, and both sides' changes stand |
| The commit after the broad run | 719bedf66 | holds: it changes `changelog.md`, `gaps.md` and `trail/gate.md` alone, and its sentence on a word that ends in a digit is what the rule does |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `routing.md` *Why this way*, which reads the mode for release 0.25.0 | #2163 and #2075 stand in the milestone of release 0.24.1 |

```aicd
target: 489b85d9bce6c4cf6aee9f7e91cbf87ec620c12f against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: no broad run at HEAD, since none has started at 489b85d9b; changelog.md:17 says that a person who puts Claude Code's own program first on the login shell's PATH to skip the look has it in the next session with no restart, and adapters/claude.ts#claudeAdapter keeps the shell's first answer until a refusal, so where the look works every later session still takes the old one until Owlery's daemon starts anew; changelog.md:18 says that the program gets the variables the person's script gave it, and adapters/claude.ts gives the session's own value to each name both set and puts the script's folders of PATH last
```

```aicd
target: f1830cbc416a018ffdd671be70ba03db91ab4a65 against bdb47fad29eb005c2a41eefdc5ea531f6adadf30
Verdict: cleared
```

```aicd
target: 05de4ddb11d0c4fd9dd0ad7f7af6bc6aba1b57ac against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```

```aicd
target: 87b25bb5634e8ca47196d5ff044c3d7003f04b9a against de0ca23b4ab7f1a163550407d5d60efc5c62785a
Verdict: cleared
```

```aicd
target: cf6ca5b39fb372e115af7511d7dfb72ecd590293 against 23cbe452513269d7fb8c901c0e24049c8f95e074
Verdict: cleared
```

```aicd
target: 719bedf6666921c2839d33cdb1524d6a317db71f against f1585f8ac1df4d6430625aa66f82891793cf93e6
Verdict: cleared
```
