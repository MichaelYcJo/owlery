# Review round 64: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 214907a8b3cbb395ea6989098e4826a813173ecf, fixes ccac0800e..214907a8b3cbb395ea6989098e4826a813173ecf
```

The join holds: the code is git's own merge of the two parts, and phase 4 does on it what it did before. The fixes of round 60 are taken out whole. No `must` stands. One `should` stands, in a record: the sentence that the put-off of round 60 added to the changelog takes the warnings on #2088 out of the release's note.

## Findings

### 1. The changelog names a finding as an example, so the release's note loses every warning on #2088

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:137`
evidence: executed `blockOf` of `apps/desktop/src/daemon/release-note.ts` over this file as the target and as `025a2e43a` hold it (*Probes*, first row)
regression: round-60#1
```

Commit e2fdee482 wrote "It knows a finding by the name its own records give it, as `round-2#1`." under "What to know" of #2088. The note of a release takes out each part that names any finding, and the example is such a name. An Owlery that holds this change then publishes this in the place of the whole part:

```text
This part tells of a finding that the person reads in Owlery.
```

Five warnings go with it. Among them are that the finding still stands in the branch's records for everyone, that a finding with no cost said stands in the pull request with its words, and that "finding 1 of round 2" stands too. The sentence left is untrue, since no finding is told of. The file as round 60 read it loses no part.

It is the case `round-60#2` names, met by the first changelog that can meet it. The code may wait for #2088, and the sentence can be written without the name. With the one below the note keeps the part whole:

```diff
-It knows a finding by the name its own records give it, as `round-2#1`. Where an agent wrote
+It knows a finding by the name its own records give it, the word `round-2` with `#` and the number of the finding after it. Where an agent wrote
```

```aicd
verdict: deferred #2088
answer: the chain that round 53 ended stops the fixes of a `should` in this work item. The Owlery that publishes v0.24.1's note is an earlier one, which leaves no part out, and the orchestrator composes the draft's note and reads it there. The issue names the sentence
```

## Confirmations

What matched, the join:

- Outside `agentory/` the tree at the target is the one `git merge-tree` makes of 7a0468a5a and db562815d, to the byte. Git named a conflict in `changelog.md`, `gaps.md` and `routing.md` alone. No row or section of either part is missing from the three.
- Phase 10 and phase 4 change no source file both. They meet in both editions of `docs/architecture.md`, in different rules.
- #2290 meets phase 4 in `git-hooks.ts` by one helper that moved to `read-steps.ts`. It keeps the way to a folder between two starts of git, and asks the disk again for each thing that way stood on. What a `.git` file holds is read at each start. So a worktree that is archived and restored at one path in one process is read as it stands, and so is a submodule that changed in between.
- #2163 writes a record anew only before a commit of Owlery's, and an archive, a delete and a restore make none.

What matched, by running rounds 61 to 63's probes again at the target: the reads before an archive and a delete in each state, both reads over 10,000 flagged files in 0.5 s, the restores, and the hooks that ran against the ones named. The installer's six forms and the filter's ten gave the lines of round 63. So did the scripts under odd folder names, another text and the person's own variables. The filter's effects stand as `gaps.md` says, for #2297.

What matched, the put-off of round 60: between `025a2e43a`, which round 60 read, and 7a0468a5a nothing differs outside `changelog.md`, `gaps.md`, `frame/plan.md` and `round-60.md`, so no document, comment or case holds a word of the work taken out. What the changelog and `gaps.md` now say of the prose spellings, of a mended finding in the note and of the composers' case is what the code does, as round 60 ran it. The commits that were taken out stand on the branch that `frame/plan.md` names.

What matched, where the phases meet by meaning: no public text takes a hook's name or an archive's words from the code. What `hook-stands.ts` gives goes to the restore's dialog and to the view of Owlery's push.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. Of the files `node scripts/file-sizes-notice.mjs --grew origin/release/next` names, `apps/desktop/test/worktree-archive.test.ts` grew by the cases round 61 read, and `apps/desktop/test/settle.test.ts` by 21 lines of phase 10.

Cases that drive another program: none in the range that no round read: the join changed no test file beyond git's merge, and the commits before it put back the cases round 60 read

## Nits

| What differs | Location |
|---|---|
| The bullet on a filter does not say that a hook of the main checkout that refuses the other repository fails the making, nor that an include does the same as a hooks folder. `gaps.md` says both | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:77` |
| "A kept answer would save part of it, and would be wrong once a folder changes, so none was built": #2290 built one that asks whether a folder changed | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:149` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #2088 is given the three findings of round 60. Its body, read at this round, holds none of them, it has no comment, and its *Done when* is met once this merges. So nobody who opens it learns what it stays open for | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/rounds/round-60.md` | the orchestrator, before the pull request opens |
| Whether the whole suite passes at the joined tree: `unverified` | `apps/desktop/test/` | the orchestrator, by the broad run |
| Whether the drawn restore dialog holds a long hook path and several hooks without a cut or an overlap | `apps/desktop/src/renderer/index.html` | the orchestrator, by the screenshot run |

## Probes

Each probe is a file in the round's clone, run in `apps/desktop` by `node scripts/test-in-electron.mjs`.

| Command | Result |
|---|---|
| `blockOf` over this work item's `changelog.md` at the target, at `025a2e43a`, and with the sentence of finding 1 | At the target "What to know" of #2088 is gone, with the sentence in its place. In the two others nothing but the title's line differs |
| the probes of rounds 61 to 63 at the target | As `## Confirmations` gives them, 34 passed |
| `test/git-hooks.test.ts` and `test/worktree-archive.test.ts`, where #2290 meets phase 4 | 73 passed |
