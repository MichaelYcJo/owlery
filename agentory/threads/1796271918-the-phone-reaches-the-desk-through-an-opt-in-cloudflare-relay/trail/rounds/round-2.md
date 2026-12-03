# Review round 2: 1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay

```iadd
target: 677fd088, fixes 2ae1495a..677fd088
```

This round verifies round 1. The fix range holds:
- `971de3fd`, the framer's fold of both findings;
- `2de8177b`, the closes;
- `d9727319` and `bfca0dcb`, `changelog.md` and `gaps.md` following the fold;
- `677fd088`, `pr.md` and the plan's row on the title's prefix.

The base has not moved since the branch was cut. `git log 2a6b3bf8..origin/release/v0.3.3` printed nothing after a fetch (executed), so no merge is in the range.

Carried from round 1 and not re-established: the Cloudflare pages' wording, which round 1 opened on 2026-12-03. The fold quotes only that wording, and the rows-read, rows-written and footnote-2 quotes match round 1's `curl` of the pricing page. Round 1's read of the 18 Korean pairs is also carried, for the operations the fold left untouched.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the stage-2 sentences now state the owner's sequence, and none offers the paid plan and the move as a choice.
- The English bullet at `frame/design.md:120` opens "takes Cloudflare's paid plan with Owlery's own caps, and at the same time moves the relay to a server of Owlery's". It ends "The paid plan carries the relay while it moves to a general WebSocket relay on a small server (Fly.io)". The Korean twin at `:134` says the same: "유료 요금제로 넘어가고, 그와 동시에 중계를 Owlery의 서버로 옮깁니다", and "유료 요금제가 중계를 싣는 동안 중계는 … 옮겨 갑니다".
- The *Open decisions* row at `:235`, with its Korean twin at `:240`, now leaves open only whether the paid plan is left once the move is done.
- The record bullet at `:119`, with its twin at `:133`, ends "the second stage begins", and no longer sends the reader to a weighing.
- The rest of the class follows: *Scope* item 3, the scenario *Stage 2*, the *Grounding*'s outcome and its paid-plan row, `plan.md`'s rows on Fly.io from the start and on the count that starts stage 2, Q3, `changelog.md:7` and the `gaps.md` row of Q3 (read).
- A search over the work item outside `trail/rounds/` printed no stage-2 "other choice", "다른 길은", "함께 따" or "weighs at once" (executed). In the drafted documents, `git grep -n -E 'other choice|다른 길은|at once' -- docs` printed no line of the relay's sections (executed). A search of words is a sample.
- The close's `answer:` names this class and the commands that found it. The fix replaces text and no mechanism, and no `recurs:` line stands, so it owes no further list.

```iadd
confirms: round-1#2
```
What holds: the stage-1 rule now names the free plan's storage limits in its hard cap. The English bullet at `frame/design.md:117`, with its Korean twin at `:131`, says the following:
- "5 million rows read and 100,000 rows written a day, a key-value `put()` among them" ("행 읽기 500만 개와 행 쓰기 100,000개", "키-값 `put()`도 행 쓰기로 셉니다");
- "Past any of them" ("어느 하나라도 넘으면");
- the core keeps its counts in memory and saves them seldom.

The rest of the class follows (read):
- The measurement at `:217`, with its twin at `:222`, reads the requests and the rows written, and asks which free limit the relay reaches first.
- The *Grounding* rows at `:30` and `:35` hold the storage limits. The arithmetic at `:35` holds: at twenty to one, 100,000 messages are 5,000 requests and 100,000 rows written when a count is saved with each message.
- So do the outcome's third change, *Scope* items 2 and 4, the scenarios *Stage 1* and *Measurements*, Q1's figures (now conditioned on counts saved seldom) and `changelog.md:6`.

A search for the old statements ("Past either", "daily limit is", "two changes", "어느 쪽이든 넘", "그 하루 한도가") printed only `:35`'s new conditional sentence and two generic phrases at `:118` and `:273`, each of which still holds (executed).

What matched: the fold's new sentence on lost counts holds (read). It reads "a count an idle object loses when it leaves memory is at most what came since its last save", and in Korean "한가한 객체가 메모리에서 내려갈 때 잃는 수는 마지막 저장 뒤에 온 만큼입니다". A hibernating object leaves memory with what it held, and the hibernation bullet at `:116` already says so. The sentence states the trade honestly. A pairing's share and the day's message count can run behind by that much, and how often the core saves stays milestone 6's choice under *Scope* Out.

What matched: the draft still places every operation. On a fresh `git clone --no-local` of the branch at `677fd088`, the following ran (executed):
- `agentic settle --released-at HEAD` exited 0.
- `agentic settle --draft --released-at HEAD` printed `placed 194 of 194 operations in docs/` and no `not placed` line.
- `frame/plan.md`'s absence search printed nothing and exited 1.
- `node scripts/documents-check.mjs` printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0.

The drafted bullets at `docs/architecture.md:492`, `:494`, `:495` and `:607`, and the row at `:623`, are the `to` texts this round read whole. The same holds for their Korean twins at the same lines of `docs/architecture.ko.md`.

What matched: each changed operation's English and Korean say the same, read line by line (read). This covers the stage-1 bullet, the record bullet, the stage-2 bullet, the measurement and the *Open decisions* row. The figures, the conditions, the order of bridge and destination, and "Node first, Elixir only where connection counts demand it" match. The Korean loss sentence drops "at most", and it still bounds the loss by the last save.

What matched: the records agree with the folded frame (read).
- `changelog.md` names the four storage-and-request limits, the counts saved seldom, and the paid plan as a bridge while the relay moves.
- `gaps.md`'s row on Q3 names the owner as accountable for paying and moving.
- `plan.md` *Judgments of the run* holds the orchestrator's prefix row, with a `Judgment` cell that names its question.

Q3's default, three cap-hit days in any seven, now starts the paid plan and the move rather than a weighing. Its stake is a $5-a-month minimum and a move the core's module keeps small, and it stays a question at the top of the pull request body for the owner.

What matched: `pr.md` holds only the form's lines (read; quotes executed). It holds:
- `Closes #715`;
- the prefix row's `Judgment` and `Grounds` cells;
- the `Question` and `Default until answered` cells of Q1, Q2 and Q3, the three rows whose `Who can answer` reads `a person`;
- the attribution line.

A script matched each quote's words, with whitespace collapsed, in the file its path names, and all eight stood there (executed). No sentence of the orchestrator's own stands in it. Both language keys read English, and no *Alternatives considered* row is held against the orchestrator, so no other line is owed. `skills/code-review/orchestration.md` leaves `pr.md` to the inspector and to no round, so this read was made at the caller's request and grounds no finding.

The `gaps.md` row "The Korean sections beyond the first six operations of *Connecting from outside*" still names the proofer and is not marked `closed`. Round 1 read all 18 Korean pairs, and this round read the five pairs the fold changed. That row's answer now stands in these two records, for whoever closes it.

Nothing is left open. What comes due is the orchestrator's runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the head; this round ran none of it (contract rule 2) | the branch at `677fd088` | the orchestrator |
| Q1 to Q3 themselves, open with their defaults | `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/questions.md:13-15` | a person: the owner |

## Probes

| Command | Result |
|---|---|
| `agentic settle --released-at HEAD`, in a fresh clone at `677fd088` | exit 0 |
| `agentic settle --draft --released-at HEAD`, same clone | `placed 194 of 194 operations in docs/`; no `not placed` line; exit 0 |
| `frame/plan.md`'s absence search over the drafted `docs` | no line; exit 1 |
| `node scripts/documents-check.mjs`, drafted clone | `The documents' leg passed: 8 documents, each with its Korean twin.`; exit 0 |
| a Python check of each `pr.md` quote against the file its path names | 8 of 8 found |
| `git log 2a6b3bf8..origin/release/v0.3.3`, after `git fetch` | no commit |
