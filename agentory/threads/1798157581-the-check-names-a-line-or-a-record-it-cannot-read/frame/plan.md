# Implementation Plan: the pull request check names a line or a record it cannot read

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The copy of the check the workflow names judges every record, and learns a writer's new form | A form is refused until a change to `pr-check/` reaches the ref the workflow names | chosen: it is the one reader that knows both writers' forms and Owlery's rules, and the refusal says what to do |
| Each refusal of a line the check does not know names the releases of H1, whether or not they differ | A plain mistake carries a sentence about versions too | chosen: a release of the plugin cannot be ordered against one of Owlery, so the two names are the fact and the reader judges |
| A `## Rule changes` with no operation is named and refused for nothing | Owlery's own framer writes prose where it owed operations, and only the notice and the proofer say so | chosen: release 0.69.2 writes a table or a sentence there, and one line that opens an operation still brings every refusal of today |
| A line of `pr.md` outside H2 is refused | A later release of the plugin adds a kind of line, and its pull requests are refused until the check learns it | chosen: no party clears the file, and the refusal names the gap. The session of the plugin writes the line, and release 0.69.2's form holds none that H2 refuses |
| A missing prefix row is refused by its exact spelling, only where H2 has `pr.md` read and a `frame/plan.md` stands | A session under the plugin misspells the row | chosen: the plugin's own command refuses that plan before a body is composed, so no record it lets through is refused |
| An open row beside a `Closes` is a notice | A session closes an issue that a row keeps open | chosen: code reads that both stand, and a party judges whether they belong together |
| Whether the plugin wrote `pr.md` is read from the newest verdict block's `rules:` line | A verdict written by hand with no such line is read as the plugin's | chosen: the daemon writes the line into every verdict, and the plugin writes none |
| The words of the sentence and of each notice, and the names inside the two new modules | none: a reader needs the two releases, the file, the line and the form, which the scenarios state | left to the build: no program matches the words |
| How `records-check.mjs` takes the one more file into its copy | none: H1 states which file | left to the build: only the check reads that copy |
| Each further statement of R1 to R3 outside `docs/` that the searches do not print | a comment that says the old fact stays beside the new one | left to the build: the proofer reads it, in the phase record under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The check says which release wrote a line it does not know and which release it is itself, and takes a design's rule changes as the plugin writes them. *Scope* items 1, 2, 3 and their part of 5; V1 to V5, F1 to F5; H1; the two items of `## Rule changes` on `docs/architecture.md` and its Korean edition; R1 and R3. The cases of V1 to V5 stand in `apps/desktop/test/pr-check-writer.test.ts`, which the document's check line names | `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs <files>`, the files being those `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the change, `apps/desktop/test/pr-check-writer.test.ts` and `apps/desktop/test/records-check.test.ts` among them, and `node scripts/documents-check.mjs`. On the real path, for #735's first item, the case that reads the rule in the tree by its check line, and that command. For its second item, the crafter's run in a clone in its scratch directory: it fetches `refs/pull/1966/head`, checks out the newest commit whose `frame/design.md` holds the table, and runs this branch's `chain_check.py` there, which no longer refuses the table; then it commits a run block with an unknown key and `plugin: 0.70.0` there, and the refusal names both releases. F5's reading is a case over the two texts; the later act that first applies it is the settle of a release that holds such a design, which Owlery's daemon starts | |
| 2 | H1 | The check refuses a sentence of a session's own in `pr.md` and a plan with no reason for the title's prefix, and names the open rows beside a `Closes`. *Scope* item 4 and its part of 5; P1 to P7; H2; the two items of `## Rule changes` on `docs/aicd.md` and its Korean edition; R2. The cases of P1 to P6 stand in `apps/desktop/test/pr-check-first-part.test.ts` | the launcher of phase 1 over the files the listing prints for this change, `apps/desktop/test/pr-check-first-part.test.ts` among them, and `node scripts/documents-check.mjs`. On the real path, for #703's three items, the crafter's run in a clone in its scratch directory with this branch's `chain_check.py`, each against the first parent of the pull request's squash: at the head of #1992 (`refs/pull/1992/head`), which release 0.69.2 wrote, no refusal names `pr.md` or the prefix row; at the head of #1956, whose `pr.md` holds paragraphs, each is refused with its line. P7 is that first run over each work item the grounding's probe counted | |

## Overlap with the release

Read on 2026-12-25. Of release 0.20.0, the frames of #1094, #285, #469 and #1258 stood as skeletons and #1696 had none, so their files are judged from their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1977 | `pr-check/lib/fields.py`, `pr-check/skills/code-review/scripts/chain_check.py`, `pr-check/README.md`, `scripts/suite-reads.mjs`, `docs/aicd.md` *A work item's directory* and `docs/architecture.md` with their Korean editions | #1977 | it closes the release before this one. Both add an entry to the check's list of modules and a paragraph after "The closing records are", and both stay |
| #1969, #705 | `docs/aicd.md` and `docs/architecture.md` with their Korean editions, in other paragraphs | #1969, #705 | they close the release before this one |
| #1094, #285, #469, #1258, #1696 | `docs/architecture.md` and its Korean edition, each a paragraph of its own | either | none is seen to change `pr-check/`, `scripts/records-check.mjs` or the role bundle's form of rule changes; the later one merges the base |

#1981 changes no file of this work. This work reads no content another item adds: its refusals fall on the `pr.md` of each of them, which release 0.69.2 writes in H2's form. The first item whose pull request opens after this one merges is the first judged by it.

## Operational impact

No migration, no environment variable and no dependency. This repository's pull requests are judged by the new check once this work stands on `release/next`. A connected repository gets it once its inspection workflow names a version that holds it, and a `pr.md` with a sentence of the session's own is refused there from then on. The release's version move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issues proposed: 0 proposals. The item that the daemon refuses a line of pr.md outside the form is met by the tree: the daemon refuses every save of the file, writes none and copies none into a body. What is left is the check's half, and an older form's version gap. The build waits for #1977, which changes the same files of the check. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | The check passes a line it should refuse, and refuses a record with a sentence that hides why; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
