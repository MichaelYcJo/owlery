# Review round 5: 1797364916-expected-spend-past-a-limit

```iadd
target: 16d61c8ba, fixes 7debad242..16d61c8ba
```

This is a verifying round after the inspection at `2efed0567` withheld on the last sentence of this work's rule in `docs/architecture.md` and `docs/architecture.ko.md` *State lives in three places*. Round 4 closed with no finding, so no close of a finding is answered. The round judges four things: that both documents' sentence states what the code and the same section's ledger paragraph say, that each `to` and `check:` of `## Rule changes` stands once in its file, that no other sentence of the diff or the records still says as a present fact that the ledger holds no window share, and that the three rewritten frame statements and the two correction rows are true. The fix diff is `15573248d`, `d3509c423` and `16d61c8ba`: two documents' one sentence, two `to` lines of `frame/design.md`, three statements of the frame and two correction rows. No code changed, so the round breaks no seam and reviews no unit.

The coordinates of round 4's confirmations, that the two merges kept both sides and that each `to` stood once at `7debad242`, were carried and not established again, except the count of each `to`, which the fix touched and which was run again below.

## Findings

### 1. The rule says each entry of the ledger keeps a window's rise, which the ledger's own paragraph says is false of the entries it names

```iadd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:337`, `docs/architecture.ko.md:337`, `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:114`, `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:119`
evidence: read `apps/desktop/src/shared/protocol-ledger.ts:59`, read `docs/architecture.md:194`, read `docs/architecture.md:337`
```

Why it matters: the last sentence now reads "each entry of the ledger keeps how far each window of its account's limits rose while its stage ran" (Korean: "장부의 항목마다 단계가 도는 동안 그 계정의 한도의 창이 얼마나 올랐는지가 있지만"). `LedgerEntry.windows` is `null` for an entry the daemon reads no stream of, which `protocol-ledger.ts:59` names as a broad gate's, a pane's stage's, a stage a crash cut and a line written before the field. It also lists one item for each window a value with a used share and a reset time named, so a window no value named has none, and a window that reset or whose share fell has none. The ledger paragraph of the same section, `docs/architecture.md:194`, says the same at its end: "No share shows where the session handed over no value ...". So "each entry" and "each window" are universals the same section contradicts, in the sentence that the inspection withheld on and that was corrected for being false. A person or an agent that reads the rule to learn what the ledger keeps for a limit would take every entry to carry a rise, and the entries of the work items the expectation counts include pane stages and gate entries that carry none. The claim the sentence exists to make, that the expectation reads only what a stage spent, is true and stands. The fix owes the statements of the fact: the two documents, the two `to` lines of `## Rule changes` that the documents were written to, and a correction row, since the frame's `to` is what the rule's build is held to. A search on the fact's words is a sample under contract rules 12 and 19, and `git grep -n -F "each entry of the ledger keeps how far each window" -- docs agentory/threads/1797364916-expected-spend-past-a-limit` lists the English places, and `git grep -n -F "장부의 항목마다 단계가 도는 동안" -- docs agentory/threads/1797364916-expected-spend-past-a-limit` the Korean ones; a statement of the fact in other words escapes both, and the round found none by reading the diff.

```text
The expectation covers no usage limit of an account: an entry of the ledger keeps, where its stage's session handed over limit values, how far each window those values named rose while the stage ran, and the expectation reads only what a stage spent.

이 예상은 계정의 사용 한도를 다루지 않습니다. 단계의 세션이 한도의 값을 알린 항목에는 그 값이 가리킨 창마다 단계가 도는 동안 얼마나 올랐는지가 있지만, 예상은 단계가 쓴 것만 읽습니다.
```

```iadd
verdict: fixed 9b074f602
answer: The last sentence of the rule in docs/architecture.md and docs/architecture.ko.md is now the frame's `to` word for word: an entry keeps a window's rise where its stage's session handed over limit values. Each `to` stands once in its file.
```

## Confirmations

What holds for the code the sentence is about: the daemon files of the expectation read no window. `git grep -n "windows" -- apps/desktop/src/daemon/expected-spend.ts apps/desktop/src/daemon/daemon-expected-spend.ts apps/desktop/src/renderer/view/expected-spend.ts` printed nothing (executed), so the clause "the expectation reads only what a stage spent" and the correction rows' "which no expectation of this work reads" hold at `16d61c8ba`. The field is `LedgerEntry.windows` at `apps/desktop/src/shared/protocol-ledger.ts:60`, and the commit `e8252a35b`, which `f2abc3c3c` merged as its second parent, is #1101's squash (executed, `git log -1 --format=%s e8252a35b`).

What holds for `## Rule changes`: a script of the round's scratch read the `add` operations of `frame/design.md` and counted each `to` and each `check:` line in its file at HEAD. For `docs/architecture.md` and for `docs/architecture.ko.md` the `to` printed 1 and the `check:` line printed 1, and the line follows the paragraph directly. The `to` of each is the sentence now in the document, word for word (executed: the count of a `to` as a substring of its file is 1 only where the two are equal). The two `change`-free `add` operations on `docs/design.md` and `docs/design.ko.md` were not touched by the fix and printed 1 as well.

What holds for the two correction rows of `frame/plan.md` *Judgments of the run* (lines 148 and 149): each opens with `Which frame statement this corrects:`, the first names the last sentence of the two `to` lines, and its "which said" is the sentence `2efed0567` held (executed, `git show 2efed0567:agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md`), and its "in its place" is the sentence in the two `to` lines now, so the row and the sentence agree. The second names G5, the bullet *An account's usage limit* of *Scope* Out and row 6b, and each of the three now says the ledger held none when the frame was drawn (G5 at `frame/design.md:26`, the bullet at `frame/design.md:67`, row 6b at `frame/plan.md:35`). The second row's "which said the ledger holds no share of a window" matches what the three held before (`git diff 2efed0567 HEAD`). Each cell of the Grounds and *Judged against* columns names a place that exists: `apps/desktop/src/shared/protocol-ledger.ts` and `LedgerEntry.windows`, the squash `e8252a35b`, the merge `f2abc3c3c`. The choice of budgets over limits stands in the frame on the grounds that the ledger's rise is the account's and no expectation of a window's rise exists, which the code agrees with. The point a reader should keep is nit 1 below.

What holds for the rest of the diff and records: `git grep -n -E "ledger (holds|has|keeps|carries|knows)[^.]{0,60}(share|window)|no share|ledger held" -- agentory/threads/1797364916-expected-spend-past-a-limit docs/design.md docs/design.ko.md` and the same words over the three expectation files printed no sentence that says the ledger holds no window share as a present fact apart from the finding above's sentence and the places the rows rewrote. The earlier statements that remain, `frame/design.md:11` and `:26` ("no run has measured what share one stage takes", "when this frame was drawn"), are dated to the commit the framer read and state it. Round 1's sentence that "the ledger has no window share, because #1101 has not merged" is a record of that round's target and was true there. The `inspection.md` sentences that quote the old sentence are the inspector's record of the withhold. The search is a sample (contract rules 12 and 19): the round also read each sentence of `frame/design.md` and `frame/plan.md` that names #1101 (listed by `git grep -n -o -E ".{0,160}(1101|stage's share|share of a window).{0,200}"` over the frame, `changelog.md`, `gaps.md`, `pr.md`, the phase records and `routing.md`) and found only the three statements the commit rewrote, the two nits below and statements dated to what was read.

What matched: whether the change still does what the issue asks. Neither the fix pass nor the correction commit touches code, so the code reviewed in rounds 1 and 2 stands, and the diff touches no seam of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, so no break is owed.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` printed one line, for `apps/desktop/src/renderer/index.html`: 1971 lines, and 1968 at the merge base. One subject: `apps/desktop/src/renderer/index.html` is the window's one page, markup and styles together, and this work's three lines are the style of a part of the inbox's line, as round 4 read and no commit since has changed (`git diff --stat 7debad242 HEAD` lists no file under `apps/desktop`).

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed two lines, the same two as round 4, and the fix diff changes no test. The `gated` line at `apps/desktop/test/expected-spend-line.test.ts:63` stands, since the platform skips the built-app cases as the repository's other built-app files do. The `unreached` line, the export `CLEARED_BEFORE` at `apps/desktop/test/screenshots-scene.ts:377`, stands as round 4 read it: the scene file's other exports are read the same way, by the screenshot app that the platform runs.

## Nits

| What differs | Location |
|---|---|
| G5, the correction row of `16d61c8ba` and the correction row of `15573248d` write that #1101's squash "merged at" or "merged (`f2abc3c3c`)", where `f2abc3c3c` is the merge of the release into this branch, whose second parent is the squash `e8252a35b`. The squash merged into the release at `e8252a35b`, and this branch took it at `f2abc3c3c`. No reader builds or answers wrongly on it, since both commits are on the branch and the claim that the field exists at HEAD is true. | `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:26` |
| The bullet *Expect a share of the usage limit* says "Once a ledger entry holds the share of a window its stage spent, as #1101's issue asks" and "A follow-up issue, after #1101 and #1257 merge", where #1101 has merged and each entry keeps a rise of the account's windows, which is the account's and not a stage's share. The bullet says what the daemon could do and is not a statement the build acts on. The orchestrator's follow-up issue reads the merged field. | `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:107` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round, since the broad gate is not a proofer's (contract rule 2). The fix touches two documents and the records, and a test that pins a document's words is the broad gate's to run. | `agentory/threads/1797364916-expected-spend-past-a-limit/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| A script of the round's scratch (`chk.py`) read each `add` of `## Rule changes` in `frame/design.md` and counted its `to` and `check:` in its file at HEAD | `docs/architecture.md` and `docs/architecture.ko.md`: `to` 1, `check:` line 1, followed by the `check:` line of the expectation; `docs/design.md` and `docs/design.ko.md`: `to` 1 |
| `git grep -c -F "each entry of the ledger keeps how far"` over the two architecture documents, and `git grep -c -F "장부의 항목마다 단계가 도는 동안"` | 1 in `docs/architecture.md` and 0 in the Korean one; 1 in `docs/architecture.ko.md` and 0 in the English one |
| `git grep -n "windows" -- apps/desktop/src/daemon/expected-spend.ts apps/desktop/src/daemon/daemon-expected-spend.ts apps/desktop/src/renderer/view/expected-spend.ts` | no line |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` | Exit 0 each; one line, and two lines, judged above |
