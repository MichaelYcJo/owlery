# Grounding: a verifying round and a later inspection resume their role's session

`<root>` is the worktree's top, `<clone>` a clone of AgenticSeal at `v0.67.0`, and `<scratch>` the framer's scratch folder. The prices are list prices in US dollars for a million tokens.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The daemon reads where a work item stands from its committed records and keeps no position of its own. So H4 is decided at each start from the records and the ledger, and nothing is stored to say "resume next" |
| `docs/architecture.md` *State lives in three places* | An entry of the ledger is appended once and never rewritten, and an older entry reads null for a later field. So H1 and H2 are optional fields, and a conversation's earlier use is summed at the start |
| `docs/architecture.md` *Rules that keep it portable* | The daemon knows no vendor's option. So the resume, the digest of the rules and the cache lifetime are the adapter's to give (H1, H3) |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own, and a file holds at most 1,000 lines. So *Scope* item 3 names a module |
| `docs/product.md` *The inspection belongs to the product and looks the same everywhere* | The session that built the work cannot clear it. A resume of the inspector's own session keeps this; the sentence that a judging session starts fresh changes |
| `apps/desktop/role-bundle/skills/core/SKILL.md` *The first value: efficient development through the AICD process* | Each agent reaches its result without leaning on another's verdict. So a finding round and a first inspection start fresh, and no resumed session carries a verdict (H6) |
| `CLAUDE.md` *Work items across sessions and machines* | A mechanism's saving is measured by a probe before it is built. So phases 2 and 3 wait for Q1 |

## Facts

**What produces the symptom.** No role launch of `apps/desktop/src/daemon/adapters/claude.ts` passes an argument that names an earlier conversation, so every stage opens the bundle's documents, the records and the code again. An inspection after a `withheld` verdict is also handed the branch's whole diff, because `apps/desktop/src/daemon/stage-records.ts` hands the shorter diff only after a verdict that cleared. The first is what the issue asks to change.

**Structural assumptions of the plan.**

- The issue says the daemon can already resume a conversation. `apps/desktop/src/daemon/daemon-resume.ts` resumes a pane's conversation alone.
- `apps/desktop/src/daemon/daemon-chain-run.ts` starts each round and each inspection through one call of `apps/desktop/src/daemon/daemon-chain-stage.ts`, so both stages can be handed a conversation at one place.
- A role launch keeps its transcript: only the usage refresh passes `--no-session-persistence`.
- `apps/desktop/src/daemon/adapters/adapter.ts` already lets an adapter say whether a config folder keeps a conversation.
- The ledger's reader takes the fields it knows and drops the others, so a build before this one reads a line that holds `kept` and `resumed`.
- A verdict block names its inspecting session. A round record names no session, so a round's session is found by the ledger's round and head (H4 b).
- No reader of the ledger in the daemon or the window looks an entry up by its session except to leave the conversation out of a person's list (executed: `git grep -nE '\.session\b' -- apps/desktop/src`, read for entries). Two entries with one session change no such reader.
- `pr-check/` reads that an inspection's block has an `inspected-by:` line, and compares it with no earlier block's (executed: `git grep -nE 'inspected.by' -- pr-check`). Two blocks may name one session.
- A scratch folder is made for each session and removed when its process ends, so a resumed session's earlier clone is gone (H6).

**What Claude Code does on a resume** (executed: 2.1.354 in print mode with a role launch's options, against a stand-in model on the loopback address, with no login and a config folder of the probe's own; `node <scratch>/probe/test_tmp_resume.mjs <scratch>/probe <claude>`, exit 0).

- `--resume <id>` keeps the id, and the request carries the earlier messages.
- `total_cost_usd` and `modelUsage` of the result line are those of the whole conversation: 0.02518 at the first start and 0.07536 after the second. `usage` of that line is the start's own. Without H3 the ledger would count the first start twice.
- The system prompt stays the first start's, though the resume named another rules file. The help of `--system-prompt-snapshot` says it holds until the conversation is compacted. So a changed rules text needs a new session (H4 e).
- `--model` on a resume changes the model. `--max-budget-usd` counts the resumed start alone.
- An unknown id ends with exit code 1 and `No conversation found with session ID`, before any line that names a session. So the entry has to name the conversation itself (H2).
- The help says a session started under another account needs `--allow-account-switch` to be resumed.

**What the provider's cache costs and how long it holds.** Input 4, output 20, a read from the cache 0.2, a write kept one hour 8, a write kept five minutes 5, as the figures of the recorded streams and of the probe give them for Opus. `apps/desktop/test/fixtures/claude-role-stream.jsonl`, a role session on a subscription login, wrote its cache for one hour throughout. The probe, under an API key, asked for no lifetime, which is five minutes.

**What a round costs, and where the bound comes from.** With F the tokens a fresh round loads, D those a resumed round adds, C the context it goes on from, and each round's calls spread evenly:

- a fresh round of n calls costs about 8F + 0.2 x n x F/2;
- a warm resumed round of m calls costs about 8D + 0.2 x m x (C + D/2);
- a resumed round whose cache has passed adds 8C.

With F 150,000, n 50, D 60,000 and m 30, the warm resume is cheaper up to a C of about 215,000 tokens, and the cold one up to about 92,000. The bound is 200,000, below the first. F lies within what AgenticSeal measured, largest contexts of proofers and inspectors from 89,277 to 283,694 tokens (read in the change `edbd5818`). D, n and m were estimates, and the next paragraph gives what the measurement of Q1 put in their place.

**What the measurement of Q1 showed** (executed 2026-12-22, on a login and on the role launch's options, over one merged work item of this repository; the prices are those above). Round 1 took 7 calls and its context ended at 166,482 tokens.

| Run of the verifying round | Cost in US dollars | Calls | First context | Largest context | Written to the cache |
|---|---|---|---|---|---|
| resumed, first | 0.85 | 3 | 216,034 | 232,244 | 65,762 |
| resumed, second | 0.86 | 3 | 216,030 | 236,615 | 66,044 |
| fresh, first | 1.45 | 5 | 75,272 | 168,774 | 139,633 |
| fresh, second | 1.41 | 5 | 75,273 | 161,442 | 132,301 |

Each write was kept one hour, and each call's `message_start` named it. All four runs found the work item's main defect. One of the two fresh runs reopened a second finding that both resumed runs and the other fresh one confirmed, so a resumed round may read a close less strictly, and two runs an arm do not settle it. The runs took far fewer calls than the estimate, and at 3 calls the resume pays up to a C of about 1,000,000 tokens. With the measured F and D and the estimated n and m, 50 and 30 calls, it pays up to about 200,000. The bound stays at 200,000, the figure a long round still pays under.

A merged work item of this repository shows the size of the sessions involved (executed: `agentic cost --work-item` on the item of issue #1751). Its eight agent transcripts reached contexts of 62,557 to 336,289 tokens. The reading does not name each agent's role, so it is no measure of a round.

**AgenticSeal's own measure is mixed.** Its change `edbd5818` gives cache-read tokens: fresh verifying rounds of 3,678,651 and 7,645,039, and 5,923,820 for three resumed rounds together. A later inspection read 1,520,756 fresh, and two runs with a resume 5,663,207 together. Its threshold of 806,241 tokens was measured on implementers.

**Limits outside the repository that bound the number.**

- The model's context window: the probe's result line named 1,000,000 for Opus 5.6 and Sonnet 5.6. A model with a smaller window compacts the conversation earlier, which loses detail and starts the cache again. The point at which Claude Code compacts was not measured: `unverified`, answered by the run on a login of Q1.
- The ratios of the list prices above. A change of them moves both break-even points.
- The cache's lifetime. That a role session on the current Claude Code still writes for one hour is `unverified`, answered by Q1, whose script prints it.

**Limits a check of the tree holds.** `scripts/file-sizes.mjs` refuses a file of `apps/desktop/src` or `apps/desktop/test` over 1,000 lines. At the commit read, `daemon-chain-run.ts` held 940, `adapters/claude.ts` 766, `chain/prompts.ts` 763 and `daemon-role-sessions.ts` 734 (executed: `wc -l`).

**Which places call a round or an inspection fresh** (executed: `git grep -n -iE 'fresh (proofer|inspector|session)|resumes no' -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle docs`). The lines on a round and on the inspection are the docstrings of *Scope* item 6 and the sentence `## Rule changes` rewrites. The others hold as they stand: they speak of a build's phases, of a pane, and of an adapter that cannot tell whether a conversation is kept. `docs/architecture.md` *Measure before building* keeps its row on a resume's time and tokens, which is about panes (#894).

**No release in `taken.json` moves** (executed: `node scripts/agenticseal-changes.mjs --repo <clone> --to 0.67.0`). The three texts this work changes each list `fc2cfed0` and `49dd3153`, which no issue of the release names, beside the changes #1790 to #1793 weigh.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| AgenticSeal's threshold of 806,241 tokens | A round resumed at 500,000 tokens pays 0.1 dollars a call for its context alone, 3 dollars over 30 calls, more than a fresh round's whole cost by the estimate above | It was measured on implementers, whose fresh start costs more to rebuild |
| Resume past the cache's time under a second bound of about 90,000 tokens | At its break-even the resume saves nothing, and most sessions stand past it | Two bounds to keep for a saving near zero |
| Resume by the context alone, whatever the cache holds | A chain a person starts again the next day writes the whole context again at twice the input price | The cache's time decides more of the cost than the size does |
| `--fork-session`, a new id for each start | The cost is still the whole conversation's, and the entries of one conversation no longer share an id, so what it used before cannot be summed by it | The same id is what panes use, and H3 needs it |
| Compute a resumed start's cost from its own calls and a price table | Owlery would keep a table of prices beside the tree, stale at the next change | The adapter's figure less the earlier entries needs none |
| Keep a `resume next` mark in the work item's state | A daemon that ended leaves a mark that no longer holds | The records and the ledger already say it |
| Fall back to a new session inside the same stage where a resume fails | One stage would hold two sessions, two entries and one round | The next start is fresh by H4 (c), and H4 (f) catches the case before the start |
| Resume the inspection after a round read the repair | The session goes on from a reading of the tree the round has since replaced, and after a `withheld` verdict #1793's rule has that run audit as a first one does | A new session is what that rule asks for after a `withheld` verdict, and what an independent reading asks for after any other |
| Put the decision in `daemon-chain-run.ts` | The file nears its limit and gains a second subject | A module of its own can be tested on values |
| Only shorten a later inspection's prompt, with no resume | The inspector still opens its definition's documents, the records and the code again | It answers a part of what the issue asks |
