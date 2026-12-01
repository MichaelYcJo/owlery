# Review round 3: 1796129245-a-pull-request-opens-without-its-shots-links

```iadd
target: 5676c412, fixes 45a6fb01..5676c412
```

The range holds two commits and no merge of the base: `4f9bdb75`, which rewrites the `Judgment` cell of the row on whether this pull request closes `#553` in `frame/plan.md` and its quote in `pr.md`, and `5676c412`, which appends the close block of round 2's finding 1. `git diff --stat f8173045 HEAD -- . ':!agentory/threads'` prints nothing, so no code, test or policy document changed since round 2, and the fix diff adds no unit of code to review. `origin/release/v0.3.2` stands at `5e71528b`, the base the branch was cut from and the merge base of HEAD (`git ls-remote origin`, `git merge-base`, executed), so no merged-in text meets this read.

## Findings

None.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the close claimed that `4f9bdb75` rewrites the row's `Judgment` cell with the round's text and the quote of `pr.md` line 5 with it, and changes no other line. `git diff 45a6fb01 HEAD` shows one line changed in `frame/plan.md`, line 74, one in `pr.md`, line 5, and six lines added to `trail/rounds/round-2.md`, the close block (executed). The new cell gives the first *Done when* item H5's refusal and its cases, and says of phase 2's run of the built `body` on #537's branch only that it wrote one link for each of its 18 files and exited 0. `trail/phases/phase-2.md:60-62` says the same. It gives the refusal of the body whose last link was taken out to the check, under the second item, and `trail/phases/phase-2.md:63` gives that refusal to `chain_check.py`, which exited 1 and refused `register-light-view.png` (read). The two items of the cell match the two items of `gh issue view 553` *Done when* (executed). The finding's search, `git grep -n -F "refused the body with one link removed" HEAD`, prints `trail/rounds/round-2.md` lines 17, 21 and 34 alone: the finding's `evidence:` line, its grounds and the close's `answer:`, each quoting the old clause (executed). A search for the class in other words over the work item's records outside `trail/rounds/`, `git grep -n -i -E "taken out|link removed|refused the body|one link"` and `git grep -n -E "built .body.|built chain command"`, printed no other line that gives a refusal to the daemon's built `body`: `gaps.md:8` and `frame/questions.md:14` name that run as what stands for Q2, and `frame/plan.md:46` asks of it the 18 links and no refusal of the count (executed). These searches are a sample under contract rules 12 and 19. The fix replaces no mechanism and is no race's, and the finding holds no `recurs:` line, so the close owes no list beyond the two statements it rewrote.

What matched: `pr.md` holds `Closes #553`, seven quotes and the attribution line. A `python3 -I` read matched the quoted text of each of lines 3 to 9 with a whole cell of the tables of `frame/plan.md` and `frame/questions.md`, and line 5's quote with the `Judgment` cell of line 74 its coordinate names (executed). The repository has no contribution guide and no pull request template under `.github/` (`ls`, executed).

What matched: the records a later step acts on, read to their end at `5676c412`: `routing.md`, `frame/design.md` *Scope*, *User scenarios & acceptance*, *Data & interfaces*, `## Rule changes` and `## Removes`, `frame/plan.md` *Alternatives considered*, *Phases*, *Overlap with the release*, *Operational impact* and *Judgments of the run*, `frame/questions.md`, `gaps.md` and `changelog.md`. Of these, the range changed only the row of line 74 and `pr.md`, and the target contradicts no sentence a reader acts on. The row of line 71, which says that Q1 and Q2 stand on their defaults, is dated to the reading at the spawn, and the rows of lines 74 and 75 say what changed since (read). `pr.<lang>.md` stands nowhere, since `Commit and pull request language` is English.

Carried, not re-derived: round 1's and round 2's confirmations of *Scope* items 1 to 6, H1 to H5, A4 to A7 and round 1's findings 1 to 3, and round 2's run of the check of `f8173045` at #518's and #537's heads, since the code they read is unchanged at the target (above). Phase 2's run of the built `body` at #537's head is carried as phase 2's record states it. The rule changes' `from:` sentences are carried from round 1, since no document under `docs/` changed in the ranges since.

No file under `apps/desktop/src` or `apps/desktop/test` changed in the range, so no notice of the file-size guide is weighed, and `agentory/config.json` holds no `File length` key.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`, over this tree: the round ran no test, suite, lint or typecheck, since the range changed no code, and the build labels the suite `unverified` | `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/gaps.md:7` | the orchestrator, at its runs on the real path and then its broad run after the rounds settle, before the inspector's spawn |
| Whether GitHub draws each image of the section the daemon writes, in a pull request the stage opens (`frame/questions.md` Q2) | `apps/desktop/src/daemon/shot-links.ts#shotsSection` | a person, at the first such pull request, as `gaps.md` *Not verified* names |

## Probes

| Command | Result |
|---|---|
| `git diff --stat f8173045 HEAD -- . ':!agentory/threads'`, from the worktree's top | printed nothing, exit 0 |
| `git grep -n -F "refused the body with one link removed" HEAD` | `trail/rounds/round-2.md` lines 17, 21 and 34 alone |
| `git grep -n -i -E "taken out\|link removed\|refused the body\|one link" HEAD` over the work item's directory outside `trail/rounds/` | `changelog.md:6`, `frame/design.md:9`, `:34`, `:52`, `:57`, `:88`, `:89`, `frame/plan.md:46`, `:74`, `pr.md:5`, `trail/phases/phase-2.md:27`, `:63`; none gives a refusal to the built `body` |
| a `python3 -I` read of `pr.md` that matches each quoted text with a whole cell of the tables of `frame/plan.md` and `frame/questions.md` | lines 3 to 9 each a whole cell; lines 1 and 11 `Closes #553` and the attribution line |
| `git ls-remote origin refs/heads/release/v0.3.2` and `git merge-base HEAD origin/release/v0.3.2` | both `5e71528b` |
