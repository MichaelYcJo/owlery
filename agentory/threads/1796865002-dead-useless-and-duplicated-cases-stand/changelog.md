# Changelog: dead, useless and duplicated cases stand in the suite

Issue #1156, part 5 of issue #1045. The suite's cases had never each been compared against every other, and no rule said what a case owes. A lister now prints the candidates, the suite's cases were read against it, and review reads its lines for each new case. No file under `apps/desktop/src` changed.

- **One command lists the candidates.** `node apps/desktop/scripts/case-candidates.mjs`, run at the repository's top, prints from the text of every test file and helper the cases a gate holds (`gated`), the exports no file imports and the test files that reach nothing outside the suite (`unreached`), the cases with no assertion (`unasserted`), and the groups of cases with equal bodies and the pairs with like titles (`paired`). It decides nothing and blocks no run.
- **`--new <base>` prints the candidates a change adds.** It prints only the lines that name a case, a gated site, an export or a test file that does not stand at the merge base of `HEAD` and the ref, in the same file with the same title or name and the same text. A line added above a case moves nothing, and a case copied within its file is a case of its own. Each step that can fail gets its own error naming the ref: a ref git does not know, a ref that names no commit, no merge base shared with `HEAD`, and a read of the merge base's files that failed.
- **One case is removed, two kept.** One case that another case of its file fails beside under every mutant it fails under is removed, in `apps/desktop/test/launch-measurement.test.ts`. The sweep read the gated cases, the unreached exports, the cases with no assertion, the groups and the pairs, and took nothing else. Two cases whose fact no other case holds stay, and issues #1191 and #1192 hold them.
- **Review reads the lines of each new case.** `CLAUDE.md` *Review* gains the bullet that has each proofer's spawn prompt name the command with `--new` and ask the proofer to judge each line.
- **The policy documents change at the settle.** `frame/design.md` `## Rule changes` states, in `docs/testing.md` *The layers* and its Korean edition, what a case owes and what the command prints.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-11 | `CLAUDE.md` *Review* gains a bullet: each proofer's spawn prompt names `node apps/desktop/scripts/case-candidates.mjs --new <base>` and asks the proofer to judge each line it prints. | A case's duplicate or dead state is meaning, so a command lists and the proofer judges, as it does for a file's size. | issue #1156; `frame/design.md` H4 |
