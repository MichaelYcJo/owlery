# Review round 1: 1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay

```iadd
target: 2ae1495a against origin/release/v0.3.3
```

This is the first round, so no fact is carried from an earlier one. The work changes policy documents only, through the 36 operations of `frame/design.md` `## Rule changes`. The round read each `to` text against #715's body, the owner's words quoted in `routing.md` and #707's comments of 2026-12-03. It ran the settle's draft on its own `git clone --no-local` of the branch at `2ae1495a` and read the drafted sections whole in both editions. It opened six of the Cloudflare pages the *Grounding* cites. It reads the frame's promises and not its wording, as the owner set on 2026-11-30.

## Findings

### 1. Stage 2 is written as a choice between the paid plan and the move to a server, where the owner's words take the paid plan while moving

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:119`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:133`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:234`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:239`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:57`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:84`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/questions.md:15`
evidence: read `routing.md:17-18`, #715's body (`gh issue view 715`), `frame/design.md:42-49`, `frame/design.md:119`, `frame/design.md:234`; executed `git grep -n -E 'at once|other choice|함께 따|다른 길은' -- agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay`
```

Why it matters: the settle writes these `to` texts into `docs/architecture.md`, and whoever decides stage 2 acts on that sentence. The sentence lets them stay on Cloudflare's paid plan and never move, which the owner's words do not leave open.

- The owner's first sentence names a sequence: "일단 Cloudflare Durable Objects 이걸로 하고, 그뒤에 Fly.io + xlixir을 도입하는게 나으려나?" Durable Objects come first, and Fly.io comes after them.
- The second sentence says what happens when cap-hit days grow: "기존 방식에서 요금제 상한을 고려하면서 동시에 옮기는걸로". On the current host, the paid plan's caps are weighed, and at the same time the relay moves. The paid plan carries the relay while the move is made.
- #715 words it as "the next step weighs two things at once". That wording does not make the two exclusive.
- The `to` at `frame/design.md:119` says the second stage "weighs, at once" the two. It then calls the server "The other choice". The *Open decisions* row at `frame/design.md:234` lists them as options split by `/`, the table's form for alternatives. The Korean twins at `:133` and `:239` say the same ("다른 길은", "/").
- The *Grounding*'s outcome at `frame/design.md:42-47` names two changes and two residues to the owner's plan. Turning the move into an alternative is not among them. So the frame changes the owner's plan without saying so.

The `git grep` listed `frame/design.md:57`, `:84`, `:119`, `:133`, `:234`, `:239` and `changelog.md:7`. A search on these words is a sample (contract rules 12 and 19), so a statement in other words may escape it. `changelog.md:7` says "the second stage is weighed: Cloudflare's paid plan ... and a move to a server of Owlery's". It does not call them alternatives, so it needs no change unless the fix below changes what stage 2 is.

Where the framer cannot settle the reading from the words, it is a value the owner is accountable for, like Q3. In that case it goes to `frame/questions.md` as a row with a default, and the `to` texts state the default.

```markdown
<!-- frame/design.md:119, last two sentences of the English bullet; the Korean twin at :133 owes the same change -->
- **The relay's second stage takes Cloudflare's paid plan with Owlery's own caps, and at the same time moves the relay to a server of Owlery's.** ... So on the paid plan the relay's core keeps Owlery's own caps, for each device, for each pairing and for the whole relay in a day, with a switch that stops the relay, and Cloudflare's spending limit and its budget alerts stand beside them. The paid plan carries the relay while it moves to a general WebSocket relay on a small server (Fly.io), on Node first and on Elixir only where connection counts demand it, which the core's module makes a move and not a rewrite.

<!-- frame/design.md:234, the row's `to`; the Korean twin at :239 owes the same change -->
| The relay's second stage | When the move to a general WebSocket relay on a small server (Fly.io) is finished and the paid plan left / the paid plan kept beside the server | Weighed when cap-hit days reach the count [Connecting from outside](#connecting-from-outside-phones-and-other-machines) states, the paid plan with Owlery's own caps, Cloudflare's spending limit and its budget alerts carrying the relay meanwhile: each one's monthly cost at the measured messages per hour and at the hours of phone use the relay's record shows, the work and the watching a server asks of one maintainer, and the dependence on one company. Paseo, one developer's project, runs an Elixir relay on Fly.io behind a Cloudflare Worker (#707) |

<!-- or, where the reading is left to the owner: a row of frame/questions.md after Q3 -->
| Q4 | Does stage 2 take the paid plan while moving to a server ("요금제 상한을 고려하면서 동시에 옮기는걸로"), or choose one of the two? | a person | Both: the paid plan bridges a move that is made. One of two: the relay may stay on Cloudflare | Both, as the owner's words of 2026-12-03 read; *Scope* item 3 and the scenario *Stage 2* follow the answer | open |
```

```iadd
verdict: fixed 971de3fd
answer: Taken as the record's first form, with no Q4, since the owner's words read as a sequence. The stage 2 bullet (`frame/design.md:120`) now opens "**The relay's second stage takes Cloudflare's paid plan with Owlery's own caps, and at the same time moves the relay to a server of Owlery's.**" and ends "The paid plan carries the relay while it moves to a general WebSocket relay on a small server (Fly.io), on Node first and on Elixir only where connection counts demand it, ..."; its Korean twin (`:134`) says the same ("유료 요금제로 넘어가고, 그와 동시에 중계를 Owlery의 서버로 옮깁니다", "유료 요금제가 중계를 싣는 동안 중계는 ... 옮겨 가고"). The *Open decisions* row (`:235`, Korean `:240`) now asks whether, once the move is done, the paid plan is left or kept beside the server, weighed from the day the cap-hit count is reached while the paid plan carries the relay. The class, found with `git grep -n -E 'at once|other choice|함께 따|다른 길|weigh|따집'` over the frame and read whole: the record bullet's "the second stage is weighed, as the row of Open decisions on it states" (`:119`, Korean `:133`) now reads "the second stage begins"; *Scope* item 3 (`:58`), the scenario *Stage 2* (`:85`), the *Grounding*'s outcome (`:48`, and a new paragraph sentence at `:50` quoting the owner's two phrases), its paid-plan row (`:37`, "the paid plan as stage 2's bridge"), the *Removes* paragraph's last sentence, `plan.md`'s rows on Fly.io from the start and on the count that starts stage 2, and Q3's question (`frame/questions.md:15`, "start stage 2", "starts paying Cloudflare and moving the relay") follow. Two records the framer does not write still say stage 2 is weighed: `changelog.md:7` and `gaps.md:9`. The settle's draft on `git clone --no-local` of the branch at `971de3fd` placed 194 of 194 operations with no `not placed` line, phase 1's absence search printed nothing (exit 1), and the twins' counts of lines opening with `#` and `|` stay equal (executed).
```

### 2. The stage-1 rule and the weighing leave out the free plan's daily storage limits, which the relay's counting can reach before its requests

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:116`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:130`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:216`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:221`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:30`, `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:35`
evidence: executed `curl -sL https://developers.cloudflare.com/durable-objects/platform/pricing/index.md` and `grep -n -i -E 'rows (read|written)|/ day|exceed' ` on it, which printed lines 33, 44, 45, 89-92 and 105; read `frame/design.md:30`, `:35`, `:115-116`, `:118`, `:216`
```

Why it matters: the rule the settle writes tells milestone 6 which limits are the relay's hard cap. A builder who reads it counts and caps requests only, and the relay stops for everyone on a limit the rule never named.

- The Durable Objects pricing page lists, for the Workers Free plan, "Rows reads | 5 million / day" and "Rows written | 100,000 / day" (lines 91-92). Its footnote 2 says "Key-value methods like `get()`, `put()`, `delete()`, or `list()` ... are billed as rows read and rows written" (line 105). Its line 33 says "If you exceed any one of the free tier limits, further operations of that type will fail with an error."
- The `to` at `frame/design.md:116` says "The plan gives Durable Objects 100,000 requests and 13,000 GB-seconds of duration a day. Past either, further operations of that kind fail". The Korean twin at `:130` says the same. Neither names the storage limits.
- The same rule section asks the core for work that writes to storage. It "counts each pairing's messages and keeps its limits" (`:115`) and gives each pairing a daily share (`:116`). The relay records each cap-hit day and "keeps each day's count of incoming messages" (`:118`). A count kept in the object's storage costs one row written each time it is saved.
- The *Grounding*'s row on which limit binds first (`:35`) weighs requests against duration only, and concludes "the request limit binds first". If the free limit counts incoming messages twenty to one (Q1), a request counts twenty messages. A count saved for each message then reaches 100,000 rows written while requests stand near 5,000.
- The measurement at `:216` reads "the requests the account counts", so it would not show that the storage limit binds first.

The fix names the storage limits in the rule and in the measurement. How often the core saves its counts stays milestone 6's choice.

```markdown
<!-- frame/design.md:116, the second and third sentences of the English bullet; the Korean twin at :130 owes the same change -->
The plan gives Durable Objects 100,000 requests and 13,000 GB-seconds of duration a day, and its SQLite storage 5 million rows read and 100,000 rows written a day, a key-value `put()` among them. Past any of them, further operations of that kind fail until the limits reset at 00:00 UTC, so the relay costs Owlery nothing ([Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), read on 2026-12-03). The core keeps its counts in memory and saves them seldom, so its own record does not spend the day's rows written.

<!-- frame/design.md:216, the second sentence of the English bullet's `to`; the Korean twin at :221 owes the same change -->
Send a known number of incoming messages to a pairing's object on a Workers Free account, and read the requests and the rows written the account counts, to learn whether the free daily limit counts the messages twenty to one or one to one, and which of the free limits the relay reaches first.
```

`frame/design.md:30` and `:35`, the *Grounding*'s rows, owe the storage limits too. Q1's figures at `frame/questions.md:13` stand on the request limit alone and hold only once the core saves its counts seldom.

```iadd
verdict: fixed 971de3fd
answer: Taken as the record proposes. The stage 1 bullet (`frame/design.md:117`, Korean `:131`) now reads "whose daily limits are its hard cap", names "5 million rows read and 100,000 rows written a day, a key-value `put()` among them", says "Past any of them", and ends "The core keeps its counts in memory and saves them seldom, so its own record does not spend the day's rows written; a count an idle object loses when it leaves memory is at most what came since its last save", because a hibernating object leaves memory with what it held. The measurement (`:217`, Korean `:222`) now reads "the requests and the rows written the account counts ... and which of the free limits the relay reaches first". The *Grounding*'s row on what the plan gives (`:30`) quotes "Rows reads" "5 million / day", "Rows written" "100,000 / day" and footnote 2 on key-value methods, read again with `curl` of the page's `index.md` on 2026-12-03 (executed); the row on which limit binds first (`:35`) now says duration does not bind first, that a count saved per message at 20:1 reaches rows written near 5,000 requests, and that the request limit binds first only with the counts saved seldom. The outcome gains a third change on the storage limits (`:46`). *Scope* items 2 and 4, the scenarios *Stage 1* and *Measurements*, the questions head and Q1 (`frame/questions.md:13`, the figures holding only while the core saves its counts seldom) follow; the class was found with `git grep -n -E 'binds first|request limit|daily limit|하루 한도가|rows|13,000'` over the frame. `changelog.md:6` still says "whose daily limit is its hard cap" and names no storage limit; it is not the framer's file. The draft and search of finding 1's close ran on the same commit.
```

## Confirmations

What matched: the draft places every operation. In `git clone --no-local` of the branch at `2ae1495a`, `agentic settle --released-at HEAD` exited 0, and `agentic settle --draft --released-at HEAD` printed `placed 194 of 194 operations in docs/` and no `not placed` line (executed). `## Rule changes` holds 36 operations, counted with `grep -c -E '^- (change|add|remove)$'` over the section (executed). This matches phase 1's claim.

What matched: in the drafted clone, `frame/plan.md`'s absence search printed nothing and exited 1, and `node scripts/documents-check.mjs` printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 (executed). This matches phase 1's claims.

What matched: the Korean `to` texts say what their English twins say, read line by line for all 18 pairs. These include the pairs `gaps.md` left to this round, beyond the first six operations of *Connecting from outside* (read). Each number, name, quotation, condition and link matches. Examples are "연이은 이레 가운데 사흘" for three in any seven days in a row, the caps "기기마다, 짝짓기마다, 중계 전체의 하루마다", the reset at 00:00 UTC shown "그 사람의 시간으로", and the owner's two sentences quoted verbatim.

What matched: the drafted sections read whole, `docs/architecture.md` *Connecting from outside*, *Measure before building* and *Open decisions* and `docs/roadmap.md` *Milestones* row 6 and *After the first version*, with their twins, contradict none of #707's rules left unchanged (read).
- The bullet on one end-to-end encrypted protocol on every path already says "a relay passes bytes it cannot read", and the new bullet on Durable Objects says the object "cannot read" a message.
- Device identity and revocation stand. The QR code's new contents, the daemon's addresses and the pairing's place on the relay, sit beside the one-time secret, and "The relay and Tailscale carry bytes" keeps the pairing as the only authority.
- Hole punching now names "Tailscale, where the person runs it".
- The APNs gateway keeps its key, its quota per daemon and its hidden body. It now runs beside the relay, and the *Open decisions* row on a notification's body stands.
- `docs/product.md`'s "works locally without an account" agrees with a relay that needs no account. `git grep` over the other drafted documents found no other statement of the outside path (executed).

What matched: the *Grounding*'s Cloudflare claims hold on the pages opened on 2026-12-03 (read).
- The Durable Objects pricing page (dateModified 2026-11-13) holds 100,000 requests and 13,000 GB-s a day, the reset at 00:00 UTC, "further operations of that type will fail", and "For compute requests billing-only, a 20:1 ratio is applied to incoming WebSocket messages". It says nothing on the free limit's count, which is what Q1 asks. It also holds no charge for outgoing messages, "A request is needed to create a WebSocket connection", no duration billed for a hibernating object, the paid plan's "1 million / month, + $0.15/million", and Example 4's "$20.65 per month".
- The Workers pricing page (2026-11-18) holds "a minimum charge of $5 USD per month for an account".
- The WebSockets best practices page (2026-11-18) holds "Billable Duration (GB-s) charges do not accrue during hibernation".
- The Durable Objects spend management page (2026-11-13) holds "Messages on WebSocket connections that are already open are not blocked by the limit" and "Changes can take a few minutes to apply".
- The billing spend management page (2026-11-13) holds "Blocking is not instantaneous" and "Metering delays, operations already in progress, and enforcement failures can allow spend to exceed a limit".
- The budget alerts page (2026-11-13) holds "informational only" and "available to Pay-as-you-go accounts only".
- The one gap in the *Grounding*'s reading is finding 2.

What matched: Q1 to Q3's defaults are safe (read). Q1's default stands every figure on one to one, the lower of the two counts, so no share is set too high before the measurement. Q2's default promises no same-day return, so the notice at pairing does not promise what an upgrade may not give. Q3's default only starts a weighing that decides nothing alone. A wrong default costs a week's lateness or one weighing too many, and no money.

What matched: each other `to` states what #715 and the owner's words say (read). These are the relay offered at pairing by QR code with no account, Tailscale installed by the person with no node and no Go program, one object per pairing with hibernation, the core apart from Cloudflare, the address a setting, the free plan as the hard cap, and the notice at pairing. "Node first, Elixir only where connection counts demand it" is #715's own wording. The frame's additions beyond the issue are each named in the *Grounding*'s outcome with a source: the daily share in stage 1, Cloudflare's spending limit beside Owlery's caps, and the relay as the one that records the cap-hit days.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a store exists on Cloudflare's free plan that the refused limit does not stop, for the cap-hit record. The rule asks for one and leaves its choice to milestone 6 | `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/design.md:118` | milestone 6's framer |
| The broad gate at the head; this round ran none of it (contract rule 2) | the branch at `2ae1495a` | the orchestrator |
| Q1 to Q3 themselves, open with their defaults | `agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay/frame/questions.md:13-15` | a person: the owner |

## Probes

| Command | Result |
|---|---|
| `agentic settle --released-at HEAD`, in the round's clone at `2ae1495a` | exit 0; this design's operations read `from not found, to not found` before the draft |
| `agentic settle --draft --released-at HEAD`, same clone | `placed 194 of 194 operations in docs/`; no `not placed` line; exit 0 |
| `frame/plan.md`'s absence search over the drafted `docs` | no line; exit 1 |
| `node scripts/documents-check.mjs`, drafted clone | `The documents' leg passed: 8 documents, each with its Korean twin.`; exit 0 |
| `curl -sL https://developers.cloudflare.com/durable-objects/platform/pricing/index.md` then `grep -n -i -E 'rows (read|written)|/ day|exceed'` | lines 33, 44-45 and 91-92: the free plan's requests, duration, rows read and rows written a day, and the failure past any one |
