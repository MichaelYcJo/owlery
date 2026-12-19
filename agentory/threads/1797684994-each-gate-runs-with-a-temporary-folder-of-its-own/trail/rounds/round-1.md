# Review round 1: 1797684994-each-gate-runs-with-a-temporary-folder-of-its-own

```aicd
target: cc4a74d1e against origin/release/v0.12.0
```

This round read issue #604 through `gh issue view 604`, with its parent #1303 and the sibling parts #602, #603 and #615 for where the issue's ask stops. It read `routing.md` and then the diff against `origin/release/v0.12.0` with the code it calls. It reached its stage 1 answers before it opened the frame, `gaps.md`, `changelog.md` and the phase record. No earlier round stands, so no fact was carried from one. `agentory/parity.json` is not declared, so no parity review applies.

## Findings

### 1. The changelog tells the release's reader a wrong length for the run's `TMPDIR`, and a narrower case than H2 for when a folder stays

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/changelog.md:7`, `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/changelog.md:9`
evidence: executed `node -e "const f=require('fs').realpathSync('/tmp')+'/owlery-gate-XXXXXX/tmp';console.log(f, Buffer.byteLength(f))"`, which printed `/private/tmp/owlery-gate-XXXXXX/tmp 35`; executed `git grep -n -E '36 bytes|20 bytes shorter|36바이트' cc4a74d1e -- .`, which printed `changelog.md:9`, `frame/design.md:68` and `frame/plan.md:19` of this work item; read `apps/desktop/test/gate-folder.test.ts:310`, `apps/desktop/src/daemon/gate-folder.ts:60`
```

Why it matters: `changelog.md` is the record the release's notes are written from, so its sentences reach a person as what the release does. Line 9 says the real path of a run's `TMPDIR` is 36 bytes. The path `gate-folder.ts:60` hands on is `/private/tmp/` (13 bytes), `owlery-gate-` (12), six characters and `/tmp` (4), which is 35 bytes. The probe above printed 35. The build's own case asserts the same length at `gate-folder.test.ts:310`, as the length of `/private/tmp` plus 1, the prefix, 6 and 4. Line 7 says a folder stays only where the daemon or the chain command was killed first. H2 of `frame/design.md` and the sentence the change writes into `docs/architecture.md` *Code runs the order, the orchestrator judges* both say a folder stays wherever the process that made it ended before the removal did. That includes a daemon that closes normally during a run and exits before the removal ends, which is no kill. The `git grep` above is a sample of the 36-byte fact's statements, since a statement in other words escapes it. It printed two more statements, in `frame/design.md` S6 and in the `chosen` row of `frame/plan.md` *Alternatives considered*. Those two are nits of the frame, which the orchestrator corrects by a correction row, so this fix leaves them.

```markdown
- **The folder goes when the run ends.** Owlery removes it with all it holds once the run has ended, whether the run passed, failed, was stopped or reached its time limit. A run the daemon's close ended removes its folder once its command has ended, and the close does not wait for that. A folder stays only where the daemon or the chain command ended before the removal did, as when one is killed during a run.
- **A folder that cannot be made.** The stage fails before its command starts, with a sentence that says the run's folder was not made and why.
- **A path is no longer.** The real path of a run's `TMPDIR`, `/private/tmp/owlery-gate-` followed by six characters and `/tmp`, is 35 bytes, shorter than the person's temporary folder on macOS, so a socket a program reaches by its full path stays within macOS's limit wherever it did before.
```

```aicd
verdict: fixed 9515ba4ec
answer: Took the round's wording for both lines of `changelog.md`: line 7 now keeps a folder only where the daemon or the chain command ended before the removal did, as when one is killed during a run, which is H2's case and the `docs/architecture.md` sentence's; line 9 gives the real path of a run's `TMPDIR` as `/private/tmp/owlery-gate-` followed by six characters and `/tmp`, 35 bytes. No other path changed, so no suite reads the fix and no mutant applies. The evidence's `git grep -n -E '36 bytes|20 bytes shorter|36바이트' -- .`, run again at 9515ba4ec, prints no line of `changelog.md`; it still prints `frame/design.md:68` and `frame/plan.md:19`, which stand because the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-19 corrects both, and lines of `trail/rounds/round-1.md`, which quote the old figure as the finding's grounds.
```

## Confirmations

What matched: whether the change does what the issue asks. Each run of a check gets a folder of its own made by `apps/desktop/src/daemon/gate-folder.ts:246`, and its `TMPDIR` is that folder's `tmp`. The daemon's chain hands both variables at `apps/desktop/src/daemon/daemon-gate.ts:376`, and the pane's chain command does so at `apps/desktop/src/daemon/chain-command-stages.ts:552`. The second run for load passes through the same `gateRun` and `runGate`, so it gets its own folder. Listing, naming and ending the leftovers stay with #602, #603 and #615, which #1303 lists as separate parts. Read.

What matched: whether what worked before still works. The notes file keeps its variable name and its reading, now `folder.notes()`, at both callers, and `scripts/gate-record.mjs` reads the variable by name alone. `runListing` at `apps/desktop/src/daemon/gate.ts:178` keeps the person's environment, as before. Every program the repository's gate runs makes its temporary folders anew for each run, as `apps/desktop/scripts/test-in-electron.mjs:205` and `scripts/gate-course.mjs:497` do. The gate keeps its times under the git common directory (`scripts/gate-course.mjs:454`), so emptying `TMPDIR` for each run loses nothing the gate reads across runs. The launcher's slots are loopback ports (`apps/desktop/scripts/suite-turn.mjs:6`), so a run with its own `TMPDIR` still sees every other run's slots. The new `TMPDIR` is 35 bytes against the 56 of this machine's temporary folder, so no socket path a case makes under it gets longer. Read and executed, the byte counts by `node -e`.

What matched: whether the tests protect the change. The round broke two seams of the four the diff wires, one at a time in its clone. Dropping `TMPDIR` from the daemon's variables failed six cases of `apps/desktop/test/chain-gate.test.ts`. Dropping the chain command's removal failed four cases of `apps/desktop/test/chain-command-stages.test.ts`. Both are rows of `## Probes`. The build's mutation runs in `trail/phases/phase-1.md` claim the other seams, the parent handed to the maker and the notes read at each caller, and the round read those claims against the replaced text, which is the seam each time.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stage subcommands of `src/daemon/chain-command-stages.ts` alone, and the change's 44 lines are three more cases of its `gate` subcommand.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed one `paired` line, for `apps/desktop/test/chain-command-stages.test.ts:503` beside `apps/desktop/test/chain-gate.test.ts:530`. The two cases stand: one drives the pane's chain command and the other the daemon's chain, each through its own wiring of `gateFolder`, and the break of the daemon's `TMPDIR` above failed the second and could not reach the first.

## Nits

| What differs | Location |
|---|---|
| S6 says the run's `TMPDIR` is 36 bytes and 20 bytes shorter than the person's temporary folder; it is 35 bytes, 21 shorter than the 56 the frame measured | `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/frame/design.md` *User scenarios & acceptance* |
| The `chosen` row on the folder under `/tmp` says the real path is 36 bytes; it is 35 | `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/frame/plan.md` *Alternatives considered* |
| The row on macOS's limit gives the person's temporary folder as `/private/var/folders/<two characters>/<28 characters>/T` at 56 bytes; that length holds with a component of 30 characters, as this machine's has | `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/frame/design.md` *Grounding* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file passes under a `TMPDIR` of the run folder's shape, the second half of S6. The phase ran the socket cases of `hooks.test.ts` and `machine-dialog.test.ts` alone under such a folder, and the suite is labelled `unverified` | `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/gaps.md` *Not verified* | the orchestrator's broad run, with `TMPDIR` set as that row says |

## Probes

| Command | Result |
|---|---|
| In `apps/desktop` of the round's clone, with `daemon-gate.ts:376` edited to hand `OWLERY_GATE_NOTES` alone: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-gate.test.ts` | Six cases failed: the case of `stopGate`, the two of the machine's turn, the time limit, the case of S1 and the daemon's close. The edit was restored |
| In `apps/desktop` of the round's clone, with `await folder?.remove();` taken out of `chain-command-stages.ts`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-command-stages.test.ts` | Four cases failed: the gate that fails, the case of `OWLERY_GATE_NOTES`, the case of S2 and the signal and time limit. The edit was restored, and the run folders the break left under `/tmp` were removed by name |
| `node -e "const f=require('fs').realpathSync('/tmp')+'/owlery-gate-XXXXXX/tmp';console.log(f, Buffer.byteLength(f))"` | `/private/tmp/owlery-gate-XXXXXX/tmp 35` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | One line: `apps/desktop/test/chain-command-stages.test.ts: 962 lines, past the guide of 800, and 918 at the merge base with origin/release/v0.12.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | One `paired` line, for `chain-command-stages.test.ts:503` and `chain-gate.test.ts:530` |
