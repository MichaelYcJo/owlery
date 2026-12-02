# Phase 1: 1796125335-importers-and-comments-still-name-the-old-paths

## What this phase found

**The frame holds, except for one handover.** H1 lists the places whose files are read, and a right citation names a file outside them. `apps/desktop/test/layers.test.ts` line 5 cites `vitest.config.mts#projectsOf`, and `apps/desktop/vitest.config.mts` declares `projectsOf`. With the places of H1 alone, the command named that citation with "no file read ends with vitest.config.mts", and printed 289 lines. The build added `apps/desktop/build.mjs` and `apps/desktop/vitest.config.mts`, the two files of code at the top of `apps/desktop` at `737fce4c`, to `CITING` and so to `CASE_READS` of `apps/desktop/scripts/citations.mjs`. Both are code, not documents, so the case may read them under `docs/testing.md` *A document the suite reads*. With them, the command names 288 citations at `737fce4c`, as G6 counted at `3f04d48e`: 244 under `apps/desktop/src/daemon`, 12 under the rest of `apps/desktop/src`, 17 under `apps/desktop/test`, 8 under `docs/`, 4 under `pr-check/`, 2 under `apps/desktop/measurements/` and 1 in `scripts/gate.mjs`. One of the 288 is `inspection-state.ts#inspectionOf`, as G6 says. Judged against `frame/design.md` H1 and G6. This is a handover the build could not keep as stated, so the framer reads it.

**The listing matches a place that is a file, as well as a folder.** Since `CASE_READS` now holds two files, `testsReading` of `apps/desktop/scripts/tests-reading.mjs` names a place's readers for a path that is the place or stands under it. Before, it matched a folder alone. H2 states what the listing prints, and the map's shape was left to the build (`frame/plan.md`, the last row of *Alternatives considered*). The map is built with both cases for the two folders of `FOLDERS` of `scripts/file-sizes.mjs`, which the citations case also reads.

**Gap of the frame: the rule that states what the listing names.** `docs/testing.md` *The runs of a work item*, and its Korean edition at the same place, list what `node apps/desktop/scripts/tests-reading.mjs` names: the test files its imports reach, the test files among the paths, the readers of `scripts/suite-reads.mjs`, and the size case for a path under a folder of `scripts/file-sizes.mjs`. After this phase the listing also names `apps/desktop/test/citations.test.ts` for a path at a place of `CASE_READS`. `frame/design.md` *Rule changes* holds no operation for that paragraph, and the work item's subject is the code, so the build leaves the policy text as it stands (`skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*). The framer reads it for a `change` operation in both editions.

**Gap of the frame: the case's own texts.** The case's given texts are citations in the form of H1, of units that do not stand. Written as plain text, they put 47 lines of `apps/desktop/test/citations.test.ts` among the command's lines, and phase 7's case on the tree would fail on its own file. No row of the frame decides it, and phase 7 breaks on it. The build writes `@` for `#` in each given citation, and the helper `judge` of the test file hands the judgment `#`. After that, the command prints no line for the test file. Phase 7's builder and the round read the result.

**Choices from rows left to the build** (`frame/plan.md` *Alternatives considered*):

- The walk: the module has its own walk, `treeTexts`. It does not use `treeCounts` of `scripts/file-sizes-notice.mjs`, which reads the folders of `FOLDERS` alone, keeps line counts and not texts, and throws `NoticeFailure`. A file that holds a NUL byte is not a text file, and a place that does not stand holds no file.
- The words of the lines: `<path>:<line>: <citation>: <why>`, where the reason is one of "no file read ends with <path>", "no file at <path> declares <name>" and "<name> at <path> holds no member <member>". Where none is named, the one line is "Each citation of a unit names a file that declares it."
- Where the listing puts the case's places: in the same map as the size case's folders, by place.

**Decisions on what H1 leaves open**, each judged against H1:

- A place the command cannot read ends it at 2, with one line on the error output. S8 gives 1 and 0 to what it names, and a failed read is neither.
- TypeScript's parser takes the language from the file's extension, so a `.mjs` file reads as JavaScript.
- A member counts as held only where the declaration itself holds it. A member a class or an interface inherits is not read, and a citation of it is named. At `737fce4c` no line of the 288 is such a citation.
- Where a name is declared more than once in one file, such as an interface written twice, its members are those of every declaration. Where one of the declarations does not hold members, such as `const X` beside `type X`, a member of `X` is not checked. A class's members include `constructor` and each parameter of the constructor that declares a property.
- A URL to a file, such as `https://github.com/o/r/blob/main/src/x.ts#L10`, is not read. Its path follows a `/`, and the grammar reads a path only where no path character comes before it.

**Seen red.** The cases were written after the module, so each was shown red by `agentic mutate` with the one guard it names removed. Each run is one command, and each was restored from the tool's copy. Over `apps/desktop/scripts/citations.mjs`, each run below went red, with the case named and the assertion read on that guard:

| Guard removed | Case run | Failing assertion |
|---|---|---|
| the check that a file declares the unit | names a unit the file does not declare (S3) | `expected [] to deeply equal [ Array(4) ]` |
| the same | names the unit and not the member (S4) | the reason differs |
| re-exports counted as declarations | names a unit the file does not declare (S3) | `expected [ Array(2) ] to deeply equal [ Array(4) ]` |
| imports counted as declarations | the same | `expected [ Array(3) ] …` |
| names a destructuring binds | reads each kind of declaration (S3) | five named in place of one |
| the enum, the function and the interface kinds, each in a run of its own | the same | more named than `a.ts#nested` |
| the sort by citing path | orders what it names | `z.md` first |
| the member held | names a member the class … does not hold (S4) | `expected [] …` |
| a constructor parameter counted only as a property | the same | five in place of six |
| an object type's members, and a class's members, each in a run of its own | the same | four or five in place of six |
| a member of another declaration not checked | does not check a member (S4) | six named |
| a type that is no object type not checked | the same | one named |
| a name whose declarations include one with no members not checked | the same | two named |
| members of a name declared twice | stands where the class … holds the member (S4) | one named |
| `constructor` as a member | the same | one named |
| a member named by an identifier | the same | eleven named |
| a path no file has | names a citation whose path no cited file has (S5) | the reason differs |
| a path ending after `/` | reads a path as the whole path (S5) | `main.ts` stands |
| the leading `./` and `../` dropped | drops a leading `./` or `../` (S5) | three named in place of one |
| any of several files | stands where any of several files … (S6) | two named in place of one |
| the lookbehind before a path | reads neither … nor a URL (S7) | the URL named |
| a name opening with a letter | the same | `x.ts#1` named |
| the three extensions | the same | four named |
| the members of a class | reads the declarations of a `.mjs` and of a `.ts` file | `K => null` |

Over `apps/desktop/scripts/tests-reading.mjs` and `CASE_READS`, against the case "names the case of the citations …" (S10) of `apps/desktop/test/tests-reading.test.ts`, each run went red: the match of a place that is a file (`apps/desktop/vitest.config.mts: expected [] to include …`), the citations case's entries in the map (`.github/workflows/check.yml: expected [] to include …`), and the filter of `docs` from `CASE_READS` (`expected [ Array(1) ] to not include …`). The size case's entries in the rebuilt map went red against "names the case of the bound on a file's size …" (S7 of #532).

**Not mutated in this phase**: `treeTexts`, `citable` and the command's own lines of `apps/desktop/scripts/citations.mjs`. No case of phase 1 reads the tree. `frame/plan.md` A14 puts the case on the tree in phase 7. This phase ran them on the real path, and `gaps.md` holds the row.

**For the next phases.** The command's lines are the list the sweeps of phases 2 to 6 read for their folders. The worktree had no `node_modules`, and this phase ran `pnpm install --frozen-lockfile` at its top. `apps/desktop/test/tests-reading.test.ts` gained a case that lists three paths, and the file took 28.6 s against its layer's budget of 60 s.
