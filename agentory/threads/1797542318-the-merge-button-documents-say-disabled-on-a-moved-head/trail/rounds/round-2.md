# Review round 2: 1797542318-the-merge-button-documents-say-disabled-on-a-moved-head

```iadd
target: 4eedb7b03, fixes 50016a8db..4eedb7b03
```

This round read the diff `50016a8db..4eedb7b03`. That range holds fix pass 1 (`3f570c4a2`), the close of round 1 (`a01c5be35`) and the orchestrator's record of the phase's status and of the item it took (`4eedb7b03`). The round read the new clause in `docs/product.md:112` and `docs/product.ko.md:112` against the refusal at `apps/desktop/src/daemon/daemon-merge-pull-request.ts:176` and against each other. It also asked whether `docs/design.md:477` and `docs/design.ko.md:477` now owe the same clause. Then it read the work item's records whole at the target.

Carried from round 1, not established again: the state of `frame/design.md` G4, and what `mergeOffer` and `mergeShown` give in that state, by round 1's probe at `9fef0d291`. The fix diff changes no code, so the probe's result still describes the code at this target.

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `changelog.md` stands at the target. It carries round 1's paste-ready entry, and its second bullet has the clause of *What the daemon could do beyond the issue* item 2 added. That clause matches the press's refusal at `daemon-merge-pull-request.ts:176` and the rewritten sentence of `docs/product.md:112`. The sentence of `gaps.md` that rested the omission on *Operational impact* is gone, and `## Not done` opens with "Nothing of the frame's scope." Read at the target. The finding replaced no mechanism, was no race and named no mutation run or `recurs:` line, so the close owed none of the lists of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate*.

What matched: whether the change does what the issue asks. Both *Done when* items still hold in all four lines at the target. The fix diff changes one sentence in each edition of `docs/product.md` and nothing in `docs/design.md` or its Korean edition. G5's search, run with its commit left out, printed no line (exit 1), executed. The new clause says the press "refuses, naming both heads and telling the person to push the branch, or bring GitHub's head into it". The refusal at `daemon-merge-pull-request.ts:176` reads "The head of pull request #N on GitHub is X, and the branch's head is Y, so Owlery does not merge it. Push the branch, or bring GitHub's head into it.", read. That refusal is thrown only where GitHub's head, read again at the press, is not the branch's head. This is the state the sentence names. The Korean clause "누름은 두 head를 대며 거절되고, 브랜치를 push하거나 GitHub의 head를 브랜치에 가져오라고 알립니다" says the same facts in the same sentence of the paragraph, read pair by pair. The Korean edition spells the verb "push하" here and "푸시하" at `docs/product.ko.md:109`. The edition already used both spellings, at `:85` and `:151`, so this is wording and no finding.

What matched: whether `docs/design.md:477` and `docs/design.ko.md:477` now owe the same clause for the two documents to agree. They do not. The row says "the press refuses", and that where the daemon refused a press, "the refusal stands under the button in `--state-failed`". It quotes no refusal of the press for a head that moved, and it did not say "naming both heads" at round 1 either. So nothing in the row contradicts the longer clause of `docs/product.md`. `docs/design.md` states the window's forms, its tokens and the voice of its words (its opening paragraph, *The voice of the window's words*). It quotes some sentences of the daemon, such as the lapse's, and not every one. The words of this refusal have one home, the code at `daemon-merge-pull-request.ts:176`. The case at `apps/desktop/test/daemon-merge-pull-request.test.ts:273` pins them by exact equality, and the `check:` line under `docs/product.md:112` names that file. A copy in the design row would be a second statement of the same words, and nothing in the row would pin it. The frame scopes item 2 to "one clause in each edition of `docs/product.md`", and the build kept to that. Read.

What matched: whether what worked before still works. The fix diff changes one line in each edition of `docs/product.md` and the work item's records, and no code. Each changed line stays one line, so no edition's count of lines opening with `#` or `|` moves, read in the diff.

What matched: whether the tests protect the change. The fix diff touches no code and no seam, so no break is owed. The clause states what the press already says, and the case at `daemon-merge-pull-request.test.ts:273` pins that sentence word for word, read. `node apps/desktop/scripts/tests-reading.mjs docs/product.md docs/product.ko.md` printed no test file (exit 0), executed, so no case reads the changed paragraph's text.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed nothing (exit 0), executed. A search of the fix diff for a machine path, a user name or a scratch directory printed nothing (exit 1), executed. The diff names no other product.

## Nits

| What differs | Location |
|---|---|
| The fix pass took two rows out of `## Not verified`: the probe of G2, and the screenshot run. It wrote their results as bullets under `## Not done`. `skills/implement/SKILL.md` *4. The closing memo holds only what the diff cannot show* closes a row in place, with its Item cell opening with `closed` and its second cell naming the command and the commit it ran at. `## Not done` holds what was deliberately not taken. Each bullet still carries its item, so no row left unaccounted. The screenshot bullet names no commit it ran at. | `agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| `node scripts/documents-check.mjs` at the target, after the fix pass changed both editions of `docs/product.md`. The close names no run of it, and this round took none, since it is the documents' leg of the broad run | `docs/product.md:112`, `docs/product.ko.md:112` | the orchestrator, at the broad run |
| The suite, the lint and the typecheck at the target, `unverified` (contract rule 2) | the broad run | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git grep --no-color -n -o -P '<the pattern of frame/design.md G5>' -- docs ':!agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head'` | no line, exit 1 |
| `node apps/desktop/scripts/tests-reading.mjs docs/product.md docs/product.ko.md` | no test file, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | names no file, exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | printed nothing, exit 0 |

No finding stays open. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.
