# Inspection: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

## Claims re-run

Each break ran in a clone of the audited commit, in `apps/desktop`, with `agentic mutate <file> --timeout 0 --tests "node scripts/test-in-electron.mjs <test file> --bail 1"`. The command cell names the break and the test file. Every row was run at c5c24a149. The claims of `trail/phases/` name their breaks in words, so each pair of `--replace` was chosen from those words.

| Claim | Source | Command | Result |
|---|---|---|---|
| The setting's part of the close's sentence is held (A13) | `trail/phases/phase-4.md`, the run of A13 | `apps/desktop/src/daemon/release-close.ts`, `const waits = settles` to `const waits = false`; `test/release-close.test.ts` | holds: red |
| The sentence of directories no settle removes is held (A12) | `trail/phases/phase-4.md`, the run over `release-close.ts` | the same file, `removed.length === 0` to `removed.length < 0`; `test/release-close.test.ts` | holds: red |
| The call of `withOwnWork` in the daemon's read is held | `trail/phases/phase-4.md`, the seams in the daemon's read | `apps/desktop/src/daemon/daemon-release-close.ts`, the call taken out; `test/daemon-release-settle.test.ts` with `-t '#139'` | holds: red in the case of the release branch's own work |
| A checkout with no identity to commit with blocks a carry | `trail/phases/phase-2.md`, the run over `decision-carry-checkout.ts` | `apps/desktop/src/daemon/decision-carry-checkout.ts`, `return NO_IDENTITY_SAYS;` to `continue;`; `test/decision-carry-checkout.test.ts` | holds: red |
| A state git made no commit of is said, and the record put back | `trail/phases/phase-1.md`, the run over `decision-carry-checkout.ts` | the same file, the throw of `NOT_COMMITTED_SAYS` taken out; `test/decision-carry-checkout.test.ts` | holds: red |
| Each text of the record stands in a fence longer than its own backticks (A2) | `trail/phases/phase-1.md`, the run over `decision-carry.ts` | `apps/desktop/src/daemon/decision-carry.ts`, `fenced` to a fence of three backticks; `test/decision-carry.test.ts` | holds: red |
| A closed issue's number is refused (A4) | `trail/phases/phase-2.md`, the run over `issues.ts` | `apps/desktop/src/daemon/issues.ts`, the refusal of a closed issue off; `test/issues.test.ts` | holds: red |
| The mutant that survived, the end of the line of an opened issue's address, is held since | `trail/phases/phase-2.md`, the run over `issue-opening.ts` | `apps/desktop/src/daemon/issue-opening.ts`, `\s*$` taken off the address's form; `test/issue-opening.test.ts` | holds: red |
| A reversed decision's row names its decision (H1) | `trail/phases/phase-3.md`, the run over `view/settle.ts` | `apps/desktop/src/renderer/view/settle.ts`, `row.decision ?? null` to `null`; `test/view-settle.test.ts` | holds: red |
| A text that is no number opens no issue | `trail/phases/phase-3.md`, the run over `view/carry.ts` | `apps/desktop/src/renderer/view/carry.ts`, `if (issue === undefined) return null;` taken out; `test/view-carry.test.ts` | holds: red |
| The number of an opened and unwritten issue stands in the field (A8) | `trail/phases/phase-3.md`, the run over `carry.ts` | `apps/desktop/src/renderer/carry.ts`, `String(message.issue)` to `held.fields.issue`; `test/carry-dialog.test.ts` in the built app | holds: red in the case of A8 |
| A press refuses where `origin` names another repository, and a carry that waited behind one that opened its issue is refused | `trail/rounds/round-3.md` *Confirmations*, `round-2#1` and the text on round 2's second finding | `apps/desktop/src/daemon/daemon-carry.ts`, the comparison to `false`, and the throw of `own.refused` taken out; `test/daemon-carry.test.ts` with `-t` naming the three cases of these facts | holds: red for each |
| A carry that waited behind one that opened an issue is not told of it where the checkout moved meanwhile, and its next press opens a second one | `trail/rounds/round-3.md`, finding 1 | its two cases, with a new draft and a press added, in the clone's `test/daemon-carry.test.ts` | holds: both times the second carry was told only that the checkout moved, with no `mayStand`, and `issue create` was called twice |
| The run on the real GitHub opened #1858 with the draft's body | `gaps.md` *Not verified* | `gh issue view 1858` | holds for what GitHub keeps: the issue stands there, is no longer open, and its body has the draft's parts, a commit's id and the block. The commit in the checkout and the plan after it were not re-run |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: Owlery settles a connected repository itself with its own reader, and keeps and names the rest, without the plugin | `apps/desktop/src/daemon/settle-removal.ts#planSettle` and `#settleRecords`, which stood at the base | holds, and the diff leaves the removal as it was |
| *Done when* 2: the view shows, before a release, what a settle would keep and why: each reversed decision, open question and open gaps row | `apps/desktop/src/daemon/settle-removal.ts#readRemoval`, whose rows hold the record's and the closing memo's, and `apps/desktop/src/renderer/view/settle.ts#settleDialog` | holds for the commit the main checkout stands at |
| *Done when* 3: a reversed decision is carried to an issue: Owlery drafts it from the block, the person opens it, and the state becomes `carried <issue>` | `apps/desktop/src/daemon/decision-carry.ts#carryDraft`, `apps/desktop/src/daemon/daemon-carry.ts`, `apps/desktop/src/daemon/decision-carry-checkout.ts#writeCarried`, `apps/desktop/src/renderer/carry.ts` | holds |
| The comment of 2026-12-19: the close's sentence names "Settle the records…" while it waits for a settle | `apps/desktop/src/daemon/release-close.ts#closeSays`, `settleWaits` | holds |
| The comments of 2026-12-17 and 2026-12-19: a released design's rule changes are written into the policy documents | #1633, whose release has shipped | holds outside this diff, which writes none |

The diff names no removal, in `frame/design.md` *Removes* or in `changelog.md`.

The first block's two reasons, read at c5c24a149:

- `changelog.md` names the second window's case under "Two cases are not covered", its bullet on that window points there, and the header of `apps/desktop/src/daemon/daemon-carry.ts` says the exception, as the re-run of `trail/rounds/round-3.md` finding 1 shows it.
- The header of `apps/desktop/src/daemon/github.ts` names the read of the repository of `origin`, at the draft and at the press, with `daemon-carry.ts` as its home, as `goesTo` makes it.

The comments on `mayStand` in `apps/desktop/src/shared/protocol-carry.ts` and above `carryDecision` in `apps/desktop/src/daemon/daemon-carry.ts` leave out the same exception. Round 4 named them, finding 1, and #1859 names both, so they are no reason here.

## Notes

No note.

```aicd
target: 19729eb0e against 26a9644ed
Verdict: withheld reason: (1) `changelog.md`, the bullet that opens "Where GitHub may hold an issue", says that a dialog in another window, whose carry waited behind one that opened the issue and made no commit, names that issue each time, and the header of `apps/desktop/src/daemon/daemon-carry.ts` says that each carry that waited behind such a one "is told of it"; at HEAD neither is true where the checkout moved meanwhile, since `CarrySubject.carry` calls `checkCarry` before it throws `own.refused`, so that window hears only that the checkout moved and its next press opens a second issue, and `changelog.md` names another case as the one not covered; #1859 defers the code, not these two sentences. (2) the header of `apps/desktop/src/daemon/github.ts`, which the diff rewrites, says that Owlery calls `gh` for nothing else but the calls it lists, and the list lacks the call the diff adds in `apps/desktop/src/daemon/daemon-carry.ts#goesTo`, `gh repo view <origin> --json url,hasIssuesEnabled`
```

```aicd
target: c5c24a149 against 26a9644ed
Verdict: cleared
```
