# Inspection: 1798364830-a-question-for-the-person-is-not-dropped

## Claims re-run

`<scratch>` is the inspector's scratch directory. Each suite command ran in a clone there, in `apps/desktop`, at `8f7d85f84`, and the probes over that clone's source bundled. Since then the work's own commits change comments, documents and records alone, and the merge `0d6530c4f` touches no reader of an answer (`git diff 8f7d85f84 cc0325aa9 -- apps`, and the paths the merge and the work both change, which are the two editions of `docs/architecture.md`).

| Claim | Source | Command | Result |
|---|---|---|---|
| The new row "one of a block with no closing fence" is red on the code before the fix | `trail/rounds/round-4.md`, the close of finding 1 | `node scripts/test-in-electron.mjs test/unread-blocks.test.ts` with `answer-blocks.ts` of `d52c87618^`, then of `8f7d85f84` | holds: that case alone fails of 50, then 50 pass |
| An example in a fence that quotes it leaves nothing, below one that shows a block with no closing fence | the same | `node <scratch>/p4.cjs head`, then `before`: 864 answers, a close, a step and a question, in three outer fences, in a list and out of one, LF and CRLF | holds: none hands anything over; 288 do on the code before the fix |
| Each break of `shownOf` is red | the same | `agentic mutate src/daemon/chain/answer-blocks.ts`, five pairs, over `test/unread-blocks.test.ts` | holds: 5 red |
| The merges `59b157104` and `0d6530c4f` resolve nothing by hand | `trail/rounds/round-5.md` *Confirmations* | `git merge-tree --write-tree <merge>^1 <merge>^2` for each | holds: each tree is the commit's own |
| What stands below a block that was never closed: a step under a bare pair is told, and a step or a close shown in a bare longer fence is read as real | `changelog.md`, `docs/architecture.md`, `gaps.md` *Not done* | `node <scratch>/p6.cjs`, `node <scratch>/p10.cjs` | holds |
| Which forms leave nothing, and which are told in lines indented as code | `changelog.md`, the head of `answer-forms.ts` | `node <scratch>/p3.cjs`, `node <scratch>/p5.cjs` | holds |
| The record of a round or of an inspection inside an answer is refused in a list, with its line | `changelog.md`, `docs/architecture.md` | `node <scratch>/p3.cjs`, `node <scratch>/p8.cjs` | holds |
| `fix-pass` and `comments` print `asks` | `trail/phases/phase-3.md`, the seams | `agentic mutate` on each file with `asks` taken out, over `test/chain-command-ruling.test.ts` | holds: red both |
| A plan's block its reader passes by is refused | `trail/phases/phase-2.md` | `agentic mutate src/daemon/prerequisites-record.ts`, two pairs, over `test/prerequisites-record.test.ts`; `node <scratch>/p2.cjs` over 24 plans | holds: 2 red. A list, `<details>`, `<pre>`, tildes, a missing closer and a capital are refused with the line; a comment, a longer fence and `none` are not |
| An answer whose blocks all close gives each block what it should | `trail/rounds/round-3.md`, the close of finding 1 | `node <scratch>/fz.cjs head 60000 <seed> 0`, four seeds, containers nested up to four deep | holds: 616,541 blocks, 7 off, and each kind opened is one the made-up text itself places wrongly (`* * ***`) |
| S13 on the real path | `gaps.md`, `unverified: 4` | the three sessions' logs read | holds: one asked after the gate, before `745dfc505`; one asked the person before the next call; one took the default and wrote the row |
| A long answer holds nothing up | `frame/design.md` S10 | `node <scratch>/p5.cjs` | holds: 500,032 characters in 0.07 s, 14,000 blocks in 0.13 s |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2059: a question or an action in one of the places reaches the person, or the line is named | `node <scratch>/p7.cjs`, each place of the issue's table, both kinds, base and audited commit | holds: 0 at the base and 1 at the audited commit, in each |
| #2059: a block an answer only quotes, in a comment or a longer fence, leaves nothing | the same; `answer-blocks.ts` `collect`, `shownOf` | holds. Below a block of a list that was never closed, a bare longer fence is taken for the closing line that lacks, so an example in it is read as real: the release note, the documents and `gaps.md` name it |
| #2059: a case holds each place, for both kinds | `apps/desktop/test/answer-blocks.test.ts` S1 to S3 | holds |
| #2059: the line a refusal names is the answer's | `node <scratch>/p7.cjs`, a `met:` block above a refused `leaves:` | holds: line 1 at the base, line 8, where the block stands, at the audited commit |
| #2079: both commands print the questions, and the pane's instructions have the session decide each | `chain-command-stages.ts` `fixPass`, `chain-command-comments.ts` `comments`, `role-bundle/skills/inspection/SKILL.md` | holds |
| #2079: a case holds each, red without the change | `apps/desktop/test/chain-command-ruling.test.ts` | holds |

## Notes

No note.

```aicd
target: 514abe3da83c782d72cee7426a51868cf6c96693 against 042d8f0d172ac7745277b29b7b46dac1eacd3184
Verdict: cleared
```
