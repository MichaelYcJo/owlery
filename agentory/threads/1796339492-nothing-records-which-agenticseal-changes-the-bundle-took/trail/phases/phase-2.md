# Phase 2: 1796339492-nothing-records-which-agenticseal-changes-the-bundle-took

## What this phase found

**The frame held, with the gaps filled below.** Every coordinate this phase built on was opened: H1's `taken.json` as phase 1 left it, `scripts/suite-reads.mjs`'s `PATH_READERS`, `apps/desktop/test/file-sizes-notice.test.ts` as the nearest case of a command under the top-level `scripts/`, the inspection workflow's step and `apps/desktop/package.json` beside #495's move at `2ee83eb0`. `git grep -n '0\.3\.4' -- ':!agentory' ':!docs/roadmap*.md'` printed those two files alone before the move and nothing after it, as H4 states. `agentory/follow-up.md` does not exist in this tree.

**Gaps of the frame, each filled and read by the settle's session and #700's framer, who read the list.**

- A text whose release precedes `--to` and whose paths no commit of the range changed. H2 gives the line of S8 to a text recorded at `--to` or after it, and one line per commit otherwise. The build gives such a text the same line, `Nothing to weigh up to <release>.`, since nothing in the range is left to weigh for it.
- A file of S15 that only a merge commit added. H2 names each such file with the oldest commit that added it, and lists no merge commit. The build names the file with the line `which no commit of the range that is no merge added`.
- A removal's added paths. S7 names each path the same commit added in the same folder. The build counts a path the commit added outright, and not a rename's new path, which the commit's line already names as a rename of another path.
- A `--repo` that is no folder. Node starts git in a folder that does not stand with the same error it gives where git is missing, so the build reads the folder first and refuses it with its own line, `--repo <path> is no folder.`, apart from S10's `is no git repository`.

**Choices of the `left to the build` rows.**

- Row 12 asked nothing new of this phase: the command reads `taken.json` by key, and sorts the texts by bundle path itself.
- Row 13: the heading reads `# The AgenticSeal changes up to <release> that the role bundle's taken texts have not weighed`. Each text is a section `## <bundle path>` with the line `Weighed up to <release>, from <paths>.`, then its commit lines, each `` - `<hash>` <date>, <what changed>: <subject> ``, the date the committer's. The added files stand under `## Files AgenticSeal added that no taken text records`, after a sentence that defines them, with `None stands.` where none does. Each refusal is one sentence on the error output.
- Row 14: one module, `scripts/agenticseal-changes.mjs`, holding the reading of the arguments and the record, the calls of git, the walk and the rendering. It imports Node's modules alone, as `scripts/suite-reads.mjs` asks of a module the gate's Node-only job could import.

**Decisions taken while writing the code, each held by a case and a mutant.**

- The log is read in date order (`--date-order`), reversed. A commit whose date is older than its parent's, as a rebased branch carries, comes before its parent in git's default order once reversed, so the walk would read a change of a renamed path before the rename and miss it. The world holds such a child of its rename, and the mutant that drops `--date-order` is red.
- The walk passes `-M` itself. A clone whose configuration sets `diff.renames` to `false` detects no rename in `git log`, and the world's stand-in sets it so. The mutant that drops `-M` is red. `-M` also overrides a configuration of `copies`, so no copy line reaches the parser (`git -c diff.renames=copies log -M --name-status v0.38.4..v0.50.2` printed no `C` line in the clone).
- Releases compare by their numbers (`localeCompare` with `numeric`). A comparison of text puts `1.0.10` before `1.0.5`, and the refusal case of missing tags holds the order of its lines by those two releases.
- The added files are read from the two tags' trees, as S15 defines them. On the real path the section names 28 files. *Grounding*'s count of 24 came from `git diff --diff-filter=A`, whose rename pairing hides a file that a rename brought into the folders, such as `skills/verify/scripts/stamp.py`.
- No call of git the command makes writes or takes a lock: `rev-parse`, `ls-tree` and `log` read alone. The case of S12 compares the size and the time of every entry of the clone, its `.git` among them, and of the tree before and after two runs at once.

**Seen red.** The case file was written with the command absent from the tree: the run failed at the world's build on `ENOENT` for the command's copy, and its 8 cases were skipped. The cases added after the first commit were seen red through `agentic mutate`, each mutant with its one guard broken.

**Mutation.** `agentic mutate scripts/agenticseal-changes.mjs` ran three calls with `--tests "node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts --bail=1"` in `apps/desktop`.

- The first, 30 mutants, at `7f410701`: 28 red, among them `--reverse`, `--date-order`, `--no-merges` and `-M` each dropped, the rename's new path not followed, a removed path followed on, the folder test of a removal, the exclusion of a path a rename reached, each refusal and each argument guard. Two survived, both on the old comparison of releases: a comparator that sorted wrongly, which no record of the cases could tell apart, and the arm for two equal releases. The comparison became `compare` at `68987ef6`, with the case of numeric order.
- The second, 5 mutants on `compare` and its uses, at `68987ef6`: 3 red. `.sort()` with no comparator survived, and the refusal case took `1.0.10` at `cdf668c5`, after which the third call's 2 mutants on the sort were red. `compare(release, to) < 0` written `<= 0` survives, and stays: a range from a tag to itself holds no commit, so the walk and the added files are the same either way.

**The run on the real path.** `node scripts/agenticseal-changes.mjs --repo <the clone> --to 0.50.2` from the repository's top, in a clone of AgenticSeal made in the crafter's scratch folder, at the tag `v0.50.2`, which is the clone's newest tag and its head, `b4a449b6`. It exited 0 with nothing on the error output and 301 lines kept in the scratch folder.

- S6: under `agents/inspector.md`, `801465cb` renames `agents/sealer.md` to `agents/inspector.md`, after 3 commits that change `agents/sealer.md` and before 13 that change `agents/inspector.md`. Those 17 hashes equal `git log --no-merges --follow v0.38.4..v0.50.2 -- agents/inspector.md`, reversed.
- S7: under `docs/forms/the-inspection.md`, `801465cb` removes `docs/forms/the-guarantee.md`, with `docs/forms/the-inspection.md` added in its folder, and nothing follows.
- S15: `skills/implement/framing.md`, added at `72e6ffd0`.
- For a text with no rename, `agents/crafter.md`, the 12 hashes equal `git log --no-merges --reverse --date-order v0.38.4..v0.50.2 -- agents/crafter.md`.
- Two texts, `templates/records/sdd-phase.md` and `templates/records/sdd-questions.md`, have nothing to weigh up to 0.50.2.

**Other facts.**

- `node apps/desktop/scripts/tests-reading.mjs` for the paths this phase changed names 236 files, since `scripts/suite-reads.mjs` is imported through `apps/desktop/test/own-repository.ts` by every case that reaches a path. The 208 of them that are no built-app file ran in one run of `node scripts/test-in-electron.mjs <files>` in `apps/desktop` at `49bc3cc9`: 206 passed and 2 were skipped whole, `test/pane-memory.test.ts` and `test/pane-first-start.test.ts`, which run only where a variable of their own is set (3595 cases passed, 5 skipped). `apps/desktop/test/agenticseal-changes.test.ts` and `apps/desktop/test/records-place-workflow.test.ts` were among them. The typecheck, `pnpm run typecheck` in `apps/desktop`, passed. `pnpm install --frozen-lockfile` passed, owed because `apps/desktop/package.json` is in the `install` entry of `Check inputs`.
- The built-app files ran as `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at `49bc3cc9`: 24 files passed and 3 were skipped whole, and one case of `test/work-item-form.test.ts` failed, the case whose title opens "names the repository's setup before the creation", where the window never showed the new work item's view within its wait. The run took 113.6 s, and that file 54.9 s against a budget of 100 s. The file run alone at the same commit, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts`, passed its 21 cases. This phase changed no path the case reads but the version in `apps/desktop/package.json`, so the build reads the failure as one of load, failing in one run of two, and does not chase it.
- The version move changed `apps/desktop/package.json` and the inspection workflow in the commit that adds `changelog.md`, `49bc3cc9`.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names no file.
