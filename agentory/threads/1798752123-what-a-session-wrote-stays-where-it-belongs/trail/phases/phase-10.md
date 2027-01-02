# Phase 10: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

The phase puts off a finding with the cost `exposes` and takes its words out of the texts that Owlery composes and that can be public. `apps/desktop/src/daemon/withheld-findings.ts` decides which findings, and `public-records.ts` and `settle.ts` read the records for it. *The composers of the texts others can read* below names each text and where its records come from.

**Gaps of the frame, filled.** The proofer reads each.

- **The ledger a person copies out.** *Scope* 11 and the rule change name the body and the list of a release's decisions. `docs/architecture.md` says that the document of "Copy ledger as Markdown" is written as the body writes the sheet, and that it is written to be published. So it withholds the same findings. Judged against that rule.
- **A finding that the orchestrator defers had no mark.** The prompt of a settlement asked no cost for `defer`, so a `must` that nobody settled, the gravest kind, could not say `exposes`. The prompt now asks its `costs:` line under `defer` too, and the decision's grounds keep the word as they keep a `follow-up`'s. An answer without the word is not refused. No step changes: a deferred finding still leaves none.
- **What a mark is that is missing, misspelled or changed.** H6 states none of the three. A mark nobody gave leaves the finding with its words, as the frame's own row in *Alternatives considered* has it. A `costs:` line that holds `expos` in any spelling, beside another word or line, in one of two blocks or in a block the reader refuses, reads `exposes`. Every other word that does not read stays one nobody said, as #2015 has it, because a wrong guess there only sorts a step. A mark that a later decision changes still counts: a cost is a judgment, and the two errors do not weigh the same. Where the end of a decision's grounds does not read, each finding the decision put off is withheld, and so is a finding closed to a decision that `decisions.md` does not hold.
- **The same hole under another number.** A finding that reopens a withheld one, and one that it reopens, are withheld with it whatever their close says, since `reopens:` says it is the same defect. `recurs:` says only that the unit is the same, so it joins two findings where neither is fixed.
- **When a marked finding counts as fixed (S33).** Where its own close reads `fixed` and no finding that stands reopens it, or where each finding that reopens it is fixed in the same sense. A rejected reopening undoes nothing.
- **Grounds that name the finding outside its own part.** H6 gives the part of a settlement's or a weighing's grounds. Where another finding's part names a withheld one, that part gives way too. Where the parts cannot be told apart, or the decision is of another kind, such as one on convergence, the grounds give way whole, to one sentence that says they tell of a finding put off to the person.
- **A withheld finding whose own close put nothing off**, such as a fix that a later finding reopened, reads "This finding tells of one that is put off to the person, who reads it in Owlery.", since H6's words would be false of it. Its line names no commit either, because the commit of a fix that did not hold leads to the place.

**The composers of the texts others can read**, as the fix pass over round 59 found them: each call of the daemon that hands GitHub a text, and each text made to be published. `public-text-composers.test.ts` names the modules, and fails where another one hands a text out, or where a composer reads a record itself.

| Text | Composer | Where its records come from |
|---|---|---|
| A pull request's body, opened: "Read before merging", the inspection's section, the inspection sheet, "What changed", "Broad gate", "Decided without asking" | `pull-request-send.ts#clearedBody`, `github.ts#pullRequestBody` | `public-records.ts#PublicRecords`. The links of the screenshots are paths, and no record |
| The drawing of the work's path in it | `path-section.ts#pathSectionOf` | `PublicRecords.path` |
| The same body, rewritten at a later head | `github.ts#withSections` | the same records, by `clearedBody` |
| The file the chain command's `body` writes | `chain-command-stages.ts#bodyAtRoute` | the same records |
| A hotfix's body, and the commits that close an issue | `pull-request-send.ts#hotfixBody`, `closing-commits.ts` | no record: the prefix, and the closing words of the commits' messages |
| The ledger a person copies out | `daemon-ledger-export.ts`, `ledger-export.ts` | `PublicRecords.back` |
| The list of a release's decisions, `settle --list` | `settle.ts#listMarkdown` | `settle.ts#readSettle`, through `withheld-findings.ts#recordTold`. It reads a working tree and runs with none of the native modules `public-records.ts` loads, so it tells the records itself, in the one place it reads them |
| The body of a settle's pull request | `release-settle.ts#settleBody`, `release-settle-judgment.ts#judgedBody` | the rows by `settle.ts#rowsOf` and `#memoRows`, and the settler's account. No rounds are read there, so each row and each part that names any finding gives way (`ANY_FINDING`) |
| The note of a release | `release-note.ts#composeNote` | the changelog fragments of every work item of the release, each told against the findings that `release-note-findings.ts` reads from the records beside it |
| The body of a release's pull request, and its milestone's line on the number | `release-close.ts#pullRequestBody`, `release-number.ts` | the grounds an orchestrator gave for the number, told against `ANY_FINDING`; the titles are GitHub's own |
| The message of a merge and of a tag | `merge-message.ts`, `release-close.ts#releaseTagOf` | no record: GitHub's own texts, and the version |
| An issue a person opens by a press | `issue-opening.ts` | the draft holds the record's own words. It is left whole by name: the person reads it, changes it and presses, and the step that asks for it warns of a public repository first |
| The commits Owlery makes | `chain/record-names.ts` and the writers of subjects | no record's words: fixed sentences with numbers |
| The status and the summary of the check `inspection` | `pr-check/skills/code-review/scripts/chain_check.py` | not through `public-records.ts`: it runs in Python on GitHub over the pushed files. The status holds a fixed title. The summary holds the verdict's block, which holds no word on a finding where it clears, and each line the check refuses, which quotes the record. It is a run's page of a branch that holds the record itself |
| A comment | none | Owlery posts none |

**Departure from the frame.** None of H6's words changed. The rule change stands in its own paragraph after the one that opens "A review that does not converge" in both editions, and names the ledger beside the two texts of the frame's row.

**R5.** `github.ts`, `settle.ts` and `chain/costs-told.ts` are rewritten. The `stands` row of `chain/put-off-costs.ts` stated that a pull request's body holds the finding's grounds, which is false of a withheld one, so the sentence is rewritten: a *no* of the frame. The other rows stand. These statements the searches did not print were rewritten too: the head of `chain/put-off-costs.ts`, the comment on `Settled` in `chain/step.ts` and the one on `SETTLEMENT_BLOCK` in `record-blocks.ts`, which gave a cost to a `follow-up` alone; `ledger-export.ts` on a section's records; and in both editions of `docs/architecture.md` the sentence that the body shows the sheet "as the app's sheet shows them".

**Cases changed.** `settle.test.ts` and `pull-request.test.ts` pinned that the grounds of an `exposes` finding stand in the list and in the body without the word. The first now pins it with `loses`, and the second pins H6's words.

**Where this phase meets the parts on their way.** `git merge-tree` over `origin/fix/2163-a-record-names-no-path-of-the-machine` and over `origin/fix/2086-what-a-stage-wrote-runs-at-no-archive` gives conflicts in this work item's own records alone. The first changes both editions of `docs/architecture.md` in another paragraph, and `role-bundle-texts.test.ts` in another case. That part writes a record's text before the commit, and this one reads the committed text, so neither changes what the other reads.

**The real path.** The case of S30, S31 and S33 in `pull-request-send-head.test.ts` commits a round's record and a `decisions.md` that Owlery's own writers made into a repository, sends the head through `sendHead`, and reads the file the stand-in for `gh` was given with `--body-file`; then it does so for the rewrite of an open pull request through `followCleared`, and again once a later round fixed the finding.

Each new case was seen red with its part taken out, in one or the other of these runs, each typed with `--cwd apps/desktop` and `--bail 1` in its `--tests`:

```
agentic mutate apps/desktop/src/daemon/withheld-findings.ts <22 pairs> --tests "node scripts/test-in-electron.mjs test/withheld-findings.test.ts --bail 1"
agentic mutate: 22 mutants, 20 red, 2 SURVIVED, 0 with no verdict (80.3s)
```

The two that survived were the names the unread end holds, and words before the first finding's part. Two lines of the cases hold them now:

```
agentic mutate apps/desktop/src/daemon/withheld-findings.ts <those 2 pairs> --tests "node scripts/test-in-electron.mjs test/withheld-findings.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.1s)
agentic mutate apps/desktop/src/daemon/chain/put-off-costs.ts <5 pairs> --tests "node scripts/test-in-electron.mjs test/put-off-costs.test.ts test/should-weighing.test.ts --bail 1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (26.1s)
agentic mutate apps/desktop/src/daemon/chain/settlement.ts <5 pairs> --tests "node scripts/test-in-electron.mjs test/chain-settlement.test.ts --bail 1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (28.2s)
agentic mutate apps/desktop/src/daemon/github.ts <2 pairs, the set and the grounds> --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts -t S31 --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (29.7s)
agentic mutate apps/desktop/src/daemon/settle.ts <2 pairs, the grounds and the rounds> --tests "node scripts/test-in-electron.mjs test/settle.test.ts -t S33 --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.1s)
```

One pair each was red in `chain/should-weighing.ts` (the prompt's clause), `role-bundle/agents/orchestrator.md`, `pull-request-send.ts`, `inspection-sheet-records.ts`, `chain-command-stages.ts`, `daemon-ledger-export.ts` and the heavy decisions of `github.ts`.

The files the phase touches and those that read its units, two to a run of `node scripts/test-in-electron.mjs`, each run exit 0 at its last: `withheld-findings`, `put-off-costs`, `should-weighing`, `chain-settlement`, `settle`, `pull-request`, `pull-request-sections`, `pull-request-send-head`, `chain-command-route`, `chain-command-stages`, `daemon-ledger-export`, `ledger-export`, `chain-pull-request`, `pull-request-watch`, `test-runner-merge`, `chain-judgments`, `chain-judgment-cut`, `judgment-left`, `judgment-records`, `chain-standing`, `chain-prompts`, `shot-links`, `inspection-sheet-records`, `daemon-reads-records`, `role-bundle-texts`, `role-bundle-findings`, `role-bundle-review`, `record-blocks-text`, `layers`, `waits-calls`, `file-sizes`, `citations`. `pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs` passed.

`node apps/desktop/scripts/tests-reading.mjs` names most of the suite for these paths, since `github.ts` and `record-blocks.ts` are read by nearly every daemon file. The list above is the files that name an exported unit the phase changed, and the files of the texts.

Cases that drive another program:

- `apps/desktop/test/pull-request-send-head.test.ts` "gives gh a body that names a finding put off as `exposes`": each read of the body stands on the end of `gh`, shown reached by the promise of `sendHead` and of `followCleared`, which the case awaits
- `apps/desktop/test/chain-command-route.test.ts` "gives no word in the file `body` writes": the read of the file stands on the command's end, shown reached by `on.said`
- `apps/desktop/test/daemon-ledger-export.test.ts` "gives no word of a finding put off as `exposes`": the read of the document stands on the daemon's answer, shown reached by `c.asked`
- `apps/desktop/test/settle.test.ts` "gives no word of a finding put off as `exposes`": each read stands on the command's end, shown reached by `run`
- none in `apps/desktop/test/withheld-findings.test.ts`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/should-weighing.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: texts; `apps/desktop/test/pull-request.test.ts`: the expected grounds of a case that stood; `apps/desktop/test/put-off-findings.ts`: commits of records by git
