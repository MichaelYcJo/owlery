# Review round 1: 1797542336-the-records-root-marker-names-iadd

```iadd
target: f99d1c242 against origin/release/v0.10.2
```

This is the first round, so it carried no fact from an earlier record. Every verdict below was reached at the target. The issue was read with `gh issue view 1448`, the diff with `git diff origin/release/v0.10.2...HEAD`, and the records of the work item only after the three questions of stage 1 had answers.

## Findings

### 1. The acceptance row S4 promises that the setup's plan reads no difference between an IADD line in the commit and an AICD line in the working tree, and the plan blocks on that difference

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797542336-the-records-root-marker-names-iadd/frame/design.md:91`, `agentory/threads/1797542336-the-records-root-marker-names-iadd/frame/plan.md:56`
evidence: read `agentory/threads/1797542336-the-records-root-marker-names-iadd/frame/design.md:91`, `apps/desktop/src/daemon/records-place.ts:581`, `apps/desktop/src/daemon/records-place.ts:608`, `apps/desktop/src/daemon/records-place.ts:616`, `apps/desktop/src/daemon/records-place.ts:663`, `agentory/threads/1797542336-the-records-root-marker-names-iadd/trail/phases/phase-1.md:9`, `agentory/threads/1797542336-the-records-root-marker-names-iadd/frame/plan.md:56`
```

Why it matters: S4 is a row of *User scenarios & acceptance*, and the inspector holds the build to each row of it. A framer of the follow-up #1480, which moves the written line, reads it as how a setup meets a root whose line a person changed. Its second sentence reads: "A `README.md` whose line is the IADD one in the commit and the AICD one in the working tree, or the other way, is a root's in both, and the plan reads no difference between them."

The target does otherwise. `planRecords` keeps a committed root's `README.md` where its first line is either line (`records-place.ts:581`). A kept file goes into `keptFiles` (`:608`), and its text in the checkout is hashed against the commit's (`:616`). A changed first line changes that hash, so the path goes into `apart`. The plan is then blocked with "This checkout does not hold agentory/README.md as the commit it stands at does" (`:663`). The block is the plan's design for every kept file, and it held before this change for any edit of the kept `README.md`. The build is right and the sentence is wrong. The phase record says so (`phase-1.md:9`). A phase record is no record a later step acts on, though, and *Judgments of the run* (`plan.md:56`) holds no correction row. Each reader of the frame therefore still holds the sentence. An inspector that reads it finds a promise the code does not keep. A framer of #1480 that reads it builds on a tolerance the plan does not have.

The fix is a correction row, which the orchestrator writes. No script reads S4, so no other part of the frame is rewritten.

```markdown
| 2026-12-18 | Which frame statement this corrects: `frame/design.md` *User scenarios & acceptance*, row S4, its second sentence ("A `README.md` whose line is the IADD one in the commit and the AICD one in the working tree, or the other way, is a root's in both, and the plan reads no difference between them."). In its place: a `README.md` whose first line is either line of H1, in the commit, in the working tree and in the index, is a root's in each. The plan of a setup keeps a committed root's `README.md` and compares its text in the checkout with the commit's by hash, as it compares every kept file. So a working tree whose `README.md` holds the other line than the commit's, or any other edit of it, differs from the commit, and the plan is blocked until that edit is committed or put back. S4's first sentence stands. | The build found the plan's hash comparison of a kept file (`apps/desktop/src/daemon/records-place.ts#planRecords`), which held before this work for any edit of a kept `README.md` (`trail/phases/phase-1.md` *Departures from the frame*); round 1 read it at f99d1c242. | `skills/implement/SKILL.md` *Document layout*, the paragraph opening **A correction row is what the frame states.** |
```

```iadd
verdict: fixed 978923e0f
answer: The correction row the record drafts stands in frame/plan.md *Judgments of the run*, word for word; S4 is no part a script reads, so nothing else of the frame changes.
```

## Confirmations

What matched: the change does what the issue asks of this repository. The daemon reads a root whose `README.md` opens with either line through one list, `ROOT_MARKERS` (`apps/desktop/src/shared/protocol-repository.ts:15`), in `opensWithMarker` (`apps/desktop/src/daemon/records-place.ts:189`). The plan of the move from the earlier form now calls that function too (`apps/desktop/src/daemon/records-migration.ts:449`). The check reads them through `MARKERS` (`pr-check/lib/optin.py:65`) in its one comparison (`:227`), for the working tree, for a commit and for a local root. Each *Done when* reader has a case: `pr-check-records.test.ts` (S1, S6), `daemon-repositories-records-place.test.ts` (S2), `chain-command.test.ts` (S3), `records-place.test.ts` (S4, S6) and `records-migration.test.ts` (S5). Read, and the enumeration was executed: `git grep -n -E 'MARKER|keeps in agentory|opensWithMarker|_opens_with_marker|marked\('` over `apps/desktop/src`, `pr-check`, `apps/desktop/scripts`, `scripts` and `.github`, then `git grep -n -E 'rootOf\(|opensWithMarker\('` over `apps/desktop/src`. Each reader the daemon and the chain command use, `chain-command-here.ts`, `chain-command-setup.ts`, `daemon-creation.ts`, `daemon-repositories.ts`, `decision-record.ts`, `records-migration.ts`, `settle.ts` and `stages-before-build.ts`, reaches the root through `rootOf` or `opensWithMarker`. Every caller in `pr-check` goes through `optin.home_at` or `optin.home_name_in`. No other comparison of the line stands. The issue's second *Done when* item is the plugin's and stands outside this repository (see `## Not judged`). Its third goes to #1480, which carries the setup dialog's sentence for a workflow pinned to an older release.

What matched: what worked before still works. `ROOT_MARKERS` and `MARKERS` both hold the IADD line. Every writer still writes `MARKER`, the IADD line: `readmeText` at `records-place.ts:41` and `readmeMoved` at `records-migration.ts:276`. `opensWithMarker` gives false for null and for an empty first line as it did before. The check's bounded read is `max(len(m) for m in MARKERS) + 2` at `optin.py:217`. Both lines are 30 characters, so the bound is the 32 characters it was before. Read. One case of older builds is worth naming. A connected repository whose root opens with the AICD line, and whose workflow pins an earlier release, has a check that finds no root and passes its pull requests unjudged. The daemon now runs chains there, where before it refused the root. No writer of Owlery writes that line, and the issue leaves the case open. S9, the rejected row of a first-version constant in *Alternatives considered*, and #1480's second *Done when* item decide it. So this is no finding.

What matched: the tests protect the change, with the seams the diff touches broken. The build's mutation runs break `opensWithMarker` under `records-place.test.ts`, the move's comparison under `records-migration.test.ts`, and the check's comparison and its bound under `pr-check-records.test.ts` (`trail/phases/phase-1.md`, *Seen red and mutation claims*). None of those runs covered the cases of the chain command and of the daemon's inbox, which stand on `opensWithMarker` through `rootOf`. This round broke that seam against those two cases (`## Probes`). The pins that the check's list equals the daemon's, S8, compare the literal line `MARKERS = (...)` of `optin.py` with `ROOT_MARKERS` (`pr-check-folder.test.ts:31`, `records-place-workflow-text.test.ts:55`). A list that drops or adds a line on either side fails them. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file needs a one-subject line. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed one line, `unreached export apps/desktop/test/pr-check-cases.ts:50 commitRoot`. The case stands. `commitRoot` is a helper and no case. It was exported and imported by no file before this change (`git show origin/release/v0.10.2:apps/desktop/test/pr-check-cases.ts`, line 48). The change gave it a `marker` argument that its one caller, `rootedBuild` in the same file, passes. The surplus `export` is older than this work, and the diff did not add it. Executed and read.

What matched: the two `## Rule changes` operations match the tree. Each `to:` line of `frame/design.md` stands whole in `docs/aicd.md` and `docs/aicd.ko.md`, read by a script that looks for each `to:` text in its file. Executed. No correction row stands, so no script-read part of the frame differs from a decision. The records name no path or name of this machine (`git grep -n -E '/Users/|/private/|/tmp/'` over the work item's directory printed nothing). No other product is named in the diff. Executed.

One case of the group rule is worth naming, and it is no finding. `pr-check-folder.test.ts:31-32` and `records-place-workflow-text.test.ts:55-56` assert the same two facts, the `MARKERS` line of `optin.py` and `ROOT_MARKERS` holding `MARKER`. The two files paired that fact before this change, under the one line, and the diff rewrote both alike and added neither case.

## Nits

| What differs | Location |
|---|---|
| `## Removes` reads `nothing`, and its `why:` says the work "takes nothing out of the tree". The build took the constant `MARKER` out of `pr-check/lib/optin.py` and put `MARKERS` in its place (`trail/phases/phase-1.md`, "The old `MARKER` of `optin.py` is gone"). No module of the tree read that constant, so no reader builds or merges otherwise. `agentic pr-body` copies this section into the body, so the orchestrator may want the `why:` to name the rename. | `agentory/threads/1797542336-the-records-root-marker-names-iadd/frame/design.md` *Removes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's second *Done when* item: the plugin's readers take both lines from its release 0.63.0. This round did not open the plugin's code at that tag, and whether every session of this repository runs that release is unknown (`gaps.md` `## Not verified`, its first row). | `frame/design.md` *Grounding* G4 and G5 | the orchestrator |
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round. The broad run is the orchestrator's, after its runs on the real path, and the inspector's spawn comes after both. | the whole tree at f99d1c242 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/records-place.ts --replace 'return first !== undefined && ROOT_MARKERS.includes(first);' 'return first !== undefined && first === MARKER;' --timeout 540 --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts -t 1448" --out <scratch>/b1`, where `<scratch>` is this round's scratch directory | red, exit 1, after 281 s waiting for the machine's slots: the mutant failed both cases it ran. In `chain-command.test.ts`, "finds the root of a worktree whose `README.md` opens with the AICD line, as for the IADD line, and refuses one whose first line is neither (S3 and S6 of #1448)" failed at its first `owed`, refused with "The worktree holds no place for work records". In `daemon-repositories-records-place.test.ts`, "reads the records place of a repository whose working tree holds a root that opens with the AICD line, as the daemon does one that opens with the IADD line (S2 of #1448)" failed with `root: null` where `agentory` was expected. The file was restored, and `git status --porcelain` then listed only this record. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | exit 0; named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | exit 0; one line, `unreached export apps/desktop/test/pr-check-cases.ts:50 commitRoot` |
