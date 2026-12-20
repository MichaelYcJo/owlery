# Review round 1: 1797756601-a-release-branch-carries-its-number-from-the-cut

```aicd
target: 76fd172b7 against origin/release/next
```

This is the first round, so it carried nothing from an earlier round. It carried two facts of `frame/design.md` *Grounding* without opening them again: G6, the repository's rulesets as GitHub returns them, and G11, the times of the pull requests into `main`. It read again the trigger of `.github/workflows/check.yml` (`branches: [main, "release/**"]`), which takes `release/next`, and the remote's branches with `git ls-remote --heads origin 'release/*'`, which lists `release/next` and `release/v0.14.0` and no tag `v0.14.0`.

## Findings

### 1. The app reads no pin in a workflow of this build's spelling whose lines end in CR LF, while it reads the earlier spelling's pin in the same text

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/records-place.ts:156`, `apps/desktop/test/records-place-workflow-text.test.ts:70-99`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_pin.test.ts` in `<clone>/apps/desktop`, the probe of `## Probes`; read `apps/desktop/src/daemon/records-place.ts:155-160`, `apps/desktop/src/daemon/records-place.ts:213-215`
```

Why it matters: `pinnedVersion` now reads its lines in two ways. The tag's line and the numbered fallback line are read by a multiline pattern that ends in `\\$` (`records-place.ts:155`), and in JavaScript `$` under the `m` flag matches before a CR as well as before an LF. The new arm for the integration branch splits the text on `\n` alone and asks whether a line ends with `--branch release/next \` (`records-place.ts:156`). Under CR LF line ends, each such line still ends in `\r`, so the arm finds no fallback line and the function returns null.

The probe gave `{"nowLf":"0.14.0","nowCrlf":null,"earlierLf":"0.14.0","earlierCrlf":"0.14.0"}` for the text `workflowText("0.14.0")` writes and the text `earlierWorkflow("0.14.0")` writes, each with LF and with CR LF line ends. So a workflow that an earlier build wrote reads its pin with CR LF line ends, as every workflow did at `5db719b3c`, and a workflow this build writes does not. A workflow reaches the reader with CR LF where an editor saved it so or where git converts line ends on checkout. `readRecordsPlace` reads the working tree's text, so the window then offers no move of an older check. `planRecords` reads the committed text, so a workflow committed with CR LF is planned as one with no pin. The same file already takes a CR off the line it reads in `firstLine` (`records-place.ts:213-215`), so its other readers do not depend on the line end.

The fix reads the integration branch's line the way the tag's line is read, and a case holds both spellings with CR LF line ends:

```ts
// apps/desktop/src/daemon/records-place.ts, in pinnedVersion, in place of line 156
  const integration = new RegExp(`--branch ${INTEGRATION_BRANCH} \\\\$`, "mu").test(text);
```

```ts
// apps/desktop/test/records-place-workflow-text.test.ts, in the pin case, before `expect(pinnedVersion("name: inspection\n")).toBeNull();`
    // A workflow whose lines end in CR LF reads as the same workflow with LF line ends, in either spelling.
    for (const text of [workflowText("0.0.4"), earlierWorkflow("0.0.4")]) expect(pinnedVersion(text.replace(/\n/gu, "\r\n"))).toBe("0.0.4");
```

The pattern has no precondition beyond the constant's text: `INTEGRATION_BRANCH` holds no character a regular expression reads as syntax. The docstring of `pinnedVersion` states no line end, so the fix leaves it as it stands.

```aicd
verdict: fixed 75c06281a
answer: The paste-ready fix was read against H2 of `frame/design.md` and applied as written: `pinnedVersion` reads the integration branch's line by the multiline pattern `--branch release/next \\$` that the tag's line and the numbered line are read by, so the class, each line test of the reader that the line end decides, is three tests, the tag's line, the numbered fallback line and the integration line, and the case added to the pin case of `apps/desktop/test/records-place-workflow-text.test.ts` holds all three under CR LF: this build's text and the earlier spelling read `0.0.4`, and the texts whose numbered line names another version read as they do with LF; it was seen red against `1b489035c`, the code before the fix (`agentic red`, failing at `expected null to be '0.0.4'`). The fix replaces the comparison the line was decided by, so the pass listed what the replaced line handled: a line that ends with `--branch release/next \` before LF, kept and held by the first assertion of the pin case; text before `--branch` on the line, kept and held by the same assertion, whose line opens `|| git clone`; that line where it ends the text with no line end, kept and held by the new assertion on `ending`, seen red on the old line with its last line dropped (`agentic mutate`, `expected [ null, null ] to deeply equal [ '0.0.4', null ]`); a blank after the backslash, kept as no fallback and held by the new assertion beside it, seen red on the old line made to trim its end (`expected [ '0.0.4', '0.0.4' ] to deeply equal [ '0.0.4', null ]`); a CR before the line end, the defect, which the fix reads as a line end; and a lone CR or a Unicode line or paragraph separator as a line end, which the fix now reads as one where the old line did not, as the tag's pattern already did, so the three tests agree on what ends a line. Mutants of the new pattern under the two files: the `$` dropped and the `m` flag dropped each turned the pin case red; `\r?` added before the `$` survived and is equivalent, since under the `m` flag `$` already matches before a CR, so wherever the mutant matches with the CR taken the original matches before it, and `test` returns the same boolean for every text. The pass ran `pnpm run typecheck` (exit 0) and the file it changed, `node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts` (7 passed); the files that read `records-place.ts` are the broad run's, whose open row of `gaps.md` stands; the run on the real path A6 runs the clone step's text, which the fix leaves, and reads no pin, so it is not owed again.
```

### 2. `apps/desktop/src/daemon/records-place.ts`, grown past the guide, holds a second subject: the readers of the commands and the check inputs the root's `config.json` declares for the chain

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/records-place.ts:282-429`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/next`; executed `git grep -l -w -e readHeavyCommands -e heavyCommandsIn -e heavyCommandsFrom -e defaultGateInput -e gateInputOf -e heavyInputsOf -e testsReadingOf -e CHECK_INPUTS_KEY -e GATE_INPUT_KEY -e TESTS_READING_KEY -- apps/desktop/src apps/desktop/test`
```

Why it matters: the notice reads `apps/desktop/src/daemon/records-place.ts: 808 lines, past the guide of 800, and 796 at the merge base with origin/release/next.` By `docs/architecture.md` *Overall layout*, a file past the guide that holds two subjects is a finding to split. The file's header names its subject: the place for work records and the pull request check beside it, what a checkout holds of them, what a setup writes, the setup and the move of the check. The lines this change adds, the constant `INTEGRATION_BRANCH` and the second spelling of the pin, belong to that subject.

Lines 282 to 429 hold another subject. They are `readHeavyCommands`, `heavyCommandsIn`, `heavyCommandsFrom`, `CHECK_INPUTS_KEY`, `GATE_INPUT_KEY`, `GateInput`, `defaultGateInput`, `gateInputOf`, `pathspecList`, `HeavyInput`, `heavyInputsOf`, `TESTS_READING_KEY` and `testsReadingOf`, which read what `Heavy commands`, `Check inputs` and `Tests reading paths` declare for the chain's gate and its heavy runs. The search above lists their readers: `build-stages.ts`, `gate-checks.ts`, `chain/standing.ts`, `chain/step.ts`, `chain/prompts.ts` and `records-migration.ts`. No function of the setup, the plan or the move calls any of them. The suite already keeps their cases apart, in `apps/desktop/test/records-place-config.test.ts` and `apps/desktop/test/gate-outcome.test.ts`. The build's account in `trail/phases/phase-1.md` judged the lines it added, and not whether the file holds one subject.

The cut, described in sentences because it moves code and writes none:

```text
Move lines 282-429 of apps/desktop/src/daemon/records-place.ts, without configFrom (lines 302-311),
into a new module apps/desktop/src/daemon/check-inputs.ts, under a header comment that names its
subject: what a records root's config.json declares for the chain's commands and their inputs.
The new module imports configFrom, configTextOf and rootOf from records-place.ts; readHeavyCommands
and heavyCommandsIn read the text through configTextOf or rootOf in place of the private textOf.
Repoint each import the search above lists in apps/desktop/src and apps/desktop/test to the new
module, and repoint each comment that cites `records-place.ts#<name>` for a moved name.
records-place.ts keeps configFrom, configTextOf and proposedBroadGate, which the setup reads.
```

```aicd
verdict: deferred #1682
answer: Filed as #1682 in `backlog: later`: the cut moves the config readers, which this change did not touch, into a module of their own, and building it here would move calls between modules outside #1122's scope and take the item to three rounds. The lines this change added belong to the file's named subject, as the finding says.
```

## Confirmations

What matched: the change does what the issue asks of its first part, as the issue's section *Cut on 2026-12-20* narrows it. The workflow the app writes falls back to `release/next` (`records-place.ts:128`), this repository's own workflow does the same (`.github/workflows/owlery-inspection.yml:44`), and the reader takes both spellings (`records-place.ts:152-161`). `docs/roadmap.md` *Releases and the tracker* and its Korean edition state one unnumbered integration branch, the number taken at the cut from what merged since the last tag, the settle's commit that moves the version, the tag on the merge into `main`, the planned number on the milestone, the marker, and the freeze with no stabilization branch. Read in the diff `origin/release/next...76fd172b7` and in `gh issue view 1122`.

What matched: what worked before still works, apart from finding 1. A workflow in the numbered spelling still reads its pin, still reads none where its numbered line names another version, and is still moved, which break B showed: fourteen cases of the two files failed once the new arm was gone, and the case of the move from the earlier spelling at `apps/desktop/test/records-place-workflow.test.ts:88` passed without that arm. `check.yml` takes `release/next` by its pattern `release/**`. The other places that name `release/v<version>` in `apps/desktop/src` are `apps/desktop/src/shared/protocol-release.ts:232-234` and the daemon's release code, which name the branch the daemon cuts for a connected repository and which the issue moved to #1672 and #1673. Executed `git grep -n -F 'release/v' -- ':!agentory/threads'`.

What matched: the tests protect the change at the seams the diff touches. One seam joins this repository's own workflow and the app's text. Break A wrote the numbered fallback back into `.github/workflows/owlery-inspection.yml`, and the case "holds Owlery's own workflow to the one a setup writes" failed. The other seam joins the text `workflowText` writes and the reader `readRecordsPlace` and `planRecords` call. Break B removed the reader's arm for `release/next`, and the pin case and thirteen cases of `apps/desktop/test/records-place-workflow.test.ts` failed. Executed, as `## Probes` gives.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed nothing at `76fd172b7`, so no case of this change is a candidate for removal or merging. Executed.

Each operation of `frame/design.md` *Rule changes* stands in its document: a script read every `to` and every `from` and found each `to` in its file and no `from`, for the eleven operations on `docs/roadmap.md` and `docs/roadmap.ko.md` and the two on `docs/architecture.md` and `docs/architecture.ko.md`. Executed with `python3` over `frame/design.md` at `76fd172b7`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, the lint and the typecheck at the audited commit. The round ran only its probe and its two breaks, and `gaps.md` labels the suite `unverified` and names the broad run, which this round found honest. | `agentory/threads/1797756601-a-release-branch-carries-its-number-from-the-cut/gaps.md` *Not verified* | the orchestrator, by its broad run |
| The run on the real path of A6, the clone step against GitHub, which phase 1 records as executed on 2026-12-20. The round read that record and did not clone from GitHub again. | `agentory/threads/1797756601-a-release-branch-carries-its-number-from-the-cut/trail/phases/phase-1.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_pin.test.ts` in `<clone>/apps/desktop`, where `<clone>` is the round's clone of the repository at `76fd172b7` in its scratch directory; the probe read `pinnedVersion` of `workflowText("0.14.0")` and of `earlierWorkflow("0.14.0")`, each with LF and with CR LF line ends | exit 1; printed `{"nowLf":"0.14.0","nowCrlf":null,"earlierLf":"0.14.0","earlierCrlf":"0.14.0"}`, so only this build's spelling with CR LF line ends read no pin (finding 1) |
| Break A, in `<clone>`: `.github/workflows/owlery-inspection.yml:44` respelt `--branch release/v0.14.0 \`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts` in `<clone>/apps/desktop`, then the file restored with `git checkout` | exit 1; 1 failed, 6 passed: "holds Owlery's own workflow to the one a setup writes for the app's version" |
| Break B, in `<clone>`: `apps/desktop/src/daemon/records-place.ts:156` replaced by `const integration = false;`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/records-place-workflow.test.ts` in `<clone>/apps/desktop`, then the file restored with `git checkout` | exit 1; 14 failed, 10 passed across the two files: the pin case, "reads an older check from Owlery's workflow in the working tree", "offers the move of the check where the commit holds every part of the place", and the other cases of the move and of the read that plan with this build's text; the case of the move from the earlier spelling passed |
