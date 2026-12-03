# Design: the phone reaches the desk through an opt-in Cloudflare relay (#715)

## Grounding

The tree as read at `a7a6c9d4`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Connecting from outside: phones and other machines*, *Measure before building*, *Open decisions*, and `docs/roadmap.md` *Milestones* and *After the first version*, with their `.ko.md` editions | The sections #715's *Done when* names, which *Scope* items 1 to 6 rewrite |
| `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md` *Rule changes* (#707, merged as #713 and not settled) | Every `from` below is the text #707's `to` leaves in the section, so the settle writes this design over #707's in merge order (*Scope* item 7) |
| `skills/settle/rule-changes.md` *Rule changes* (the plugin's) | Every change is an operation of `## Rule changes`, with one on each `.ko.md` edition in the same design |
| `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* (the plugin's) | The work's subject is the phone's connection, not the policy root's structure, so it writes `## Rule changes` and edits no document directly (`plan.md` *Alternatives considered*) |
| `docs/roadmap.md` *Open decisions*, row *Telemetry default* | Telemetry stays an open decision, so no rule here rests on the daemons reporting to Owlery: the relay keeps its own record of cap-hit days (*Scope* item 3) |

Facts the scope, the decisions and the phase stand on:

- **The settle's dry run and draft, run on this branch.** In `git clone --no-local` of this branch at `a7a6c9d4`, under the framer's scratch directory, `agentic settle --released-at HEAD` listed 14 released work items and 60 groups, and `agentic settle --draft --released-at HEAD` printed `placed 158 of 158 operations in docs/` (executed). In the dry run, the groups of every section this design changes hold #707's operations alone, each `from found` (groups 29, 30, 37, 38, 43, 44, 47 to 50; executed). The draft wrote #707's text into those sections, and each `from` below was copied from #707's `to` or read in the drafted section (read).
- **The draft places every operation of this design.** In `git clone --no-local` of this branch at `01231aae`, the commit that adds this design, the dry run counted 10 designs that state rule changes and none to read whole, and `agentic settle --draft --released-at HEAD` printed `placed 194 of 194 operations in docs/` and no `not placed` line. In that drafted clone the absence search of `plan.md` *Phases* printed nothing, and each pair of editions of `docs/architecture.md`, `docs/roadmap.md` and `docs/product.md` held equal counts of lines opening with `#` and with `|`, counted with `grep -c` (executed). The repository's own documents check was not run.
- **No other unsettled design changes these sections.** The same dry run groups *Agent adapters* with a design of `1796198833-a-role-sessions-file-tool-read-waits-for-a-real-run` beside #707, and no section of this design (executed).
- **No index stands in the policy root, and the twins are held by their counts.** `ls docs` lists seven documents and their `.ko.md` editions and no `README.md` (executed), so each `file:` is picked from that listing. `scripts/documents-check.mjs` holds every `docs/*.md` to its twin by the count of lines that open with `#` and with `|` (read). The operations below change no heading, and remove two table rows from *Open decisions* in each edition, so the counts stay equal after the settle.
- **No case of the suite reads these documents.** `scripts/suite-reads.mjs` names `docs/design.md` and its twin alone among `docs/` (read), and no section this design changes holds a `check:` line (read in the drafted sections).
- **What the settled documents would still say of the embedded node and the unopened relay.** In the drafted clone, `git grep -n -P 'tsnet|helper process|[Ee]mbedded Tailscale|Tailscale embedded|embedded node|embedding Tailscale|built and not opened|relay path|보조 프로세스|넣은 Tailscale|넣은 노드|Tailscale을 넣|중계 경로|#712' -- docs` printed lines of `docs/architecture.md` and `docs/architecture.ko.md` *Connecting from outside*, *Measure before building* and *Open decisions*, and of `docs/roadmap.md` and `docs/roadmap.ko.md` *Milestones* row 6 and *After the first version* (executed). Each printed line is changed or removed by an operation below (*Scope* items 1 to 6). No `to` below holds the pattern (executed on the operations). Outside `docs/`, the same pattern over `README.md`, `README.ko.md` and `CLAUDE.md` at `a7a6c9d4` printed nothing, and `git grep -i 'tailscale|tsnet|relay'` over `apps/`, `scripts/` and `packages/` printed only the hook relay of `apps/desktop/src/daemon/hooks.ts` and a sentence of the role bundle's core skill, neither of which is the phone's connection (executed).
- **Code cites these sections by heading.** No operation changes a heading, so no citation moves (#707's `## Grounding`, read; no heading changed here, read).
- **Orca's and Paseo's connections, and the relay's cost estimates for Paseo's scale,** are cited from #707's comments of 2026-12-03. The ignored research document behind them was skimmed for its headings, and nothing of it beyond those comments is carried here.

**The weighing of the owner's staged plan against Cloudflare's documents, 2026-12-03.** The owner asked for it ("검토해봐", quoted in `routing.md`). The framer opened each Cloudflare documentation page on 2026-12-03, and the date in each row is the page's `dateModified`; the one community thread is marked as not opened.

| Question | What the source says | Source | Bears on the plan |
|---|---|---|---|
| What the Workers Free plan gives Durable Objects | Requests "100,000 / day"; duration "13,000 GB-s / day"; "Rows reads" "5 million / day"; "Rows written" "100,000 / day"; SQLite stored data "5 GB (total)"; "Key-value methods like `get()`, `put()`, `delete()`, or `list()` store and query data in a hidden SQLite table and are billed as rows read and rows written"; "Daily free limits reset at 00:00 UTC" | developers.cloudflare.com/durable-objects/platform/pricing/ (2026-11-13; the storage rows read again with `curl` of its `index.md` on 2026-12-03, executed, after round 1 finding 2) | Supports stage 1, with the storage limits beside requests and duration in its hard cap (*Scope* item 2) |
| What happens past a free limit | "If you exceed any one of the free tier limits, further operations of that type will fail with an error." Workers themselves return "Error 1027" past their own 100,000 a day | the pricing page above; developers.cloudflare.com/workers/platform/limits/ (2026-11-25) | Supports the hard cap at $0: the relay fails, Owlery is not billed |
| How incoming WebSocket messages count | "For compute requests billing-only, a 20:1 ratio is applied to incoming WebSocket messages"; "100 WebSocket incoming messages would be charged as 5 requests for billing purposes"; "The 20:1 ratio does not affect Durable Object metrics and analytics, which reflect actual usage"; "There is no charge for outgoing WebSocket messages"; opening a connection is one request | the pricing page above | **Unsettled for the free plan.** The ratio is stated for billing, and the free plan is not billed; no page says whether the free daily limit counts 20:1 or 1:1. `frame/questions.md` Q1, and a measurement of *Measure before building* (*Scope* item 4) |
| Duration under hibernation | "Durable Objects that are idle and eligible for hibernation are not billed for duration"; with the Hibernation API "WebSocket clients remain connected to the Cloudflare network" and "Billable Duration (GB-s) charges do not accrue during hibernation" | the pricing page above; developers.cloudflare.com/durable-objects/best-practices/websockets/ (2026-11-18) | Supports holding the daemon's and the phone's connections at no duration cost |
| CPU | A Durable Object's CPU limit is "30 seconds (default)" of active CPU, reset by "each incoming HTTP request or WebSocket message"; a Worker on the Free plan has 10 ms of CPU per HTTP request | developers.cloudflare.com/durable-objects/platform/limits/ (2026-11-13); the Workers limits page above | No limit a relay that passes bytes is near |
| Which limit binds first | The framer's arithmetic on the rows above, not measured: 13,000 GB-s at 128 MB is 104,000 object-seconds a day, about 10 million messages at 10 ms each, so duration does not bind first. Requests or rows written do. At 1:1 the request limit holds about 100,000 incoming messages a day, at 20:1 about 2,000,000. A count saved to storage with each message spends one of the 100,000 rows written a day, so at 20:1 rows written would bind at about 100,000 messages while requests stand near 5,000; with the counts saved seldom, the request limit binds first. A session that sends one message a second while followed is 3,600 an hour, so a free day holds about 28 phone-hours at 1:1 and about 555 at 20:1, across every person | the rows above | Q1 changes the free plan's room twentyfold, and batching changes it as much again; both figures hold only while the core saves its counts seldom (*Scope* item 2). The measurement of *Scope* item 4 reads requests and rows written together |
| Whether upgrading lifts the free cap at once | The Paid column lists requests as "No limit"; no page says when an upgrade takes effect. A community thread reports an account whose Workers fell back to Free, where "the issue was resolved by upgrading the Workers onto the paid plan again" | the Workers limits page above; community.cloudflare.com, "Workers are giving a Error 1027", found by a web search on 2026-12-03 and not opened by the framer | Unsettled. `frame/questions.md` Q2: the documents promise no same-day return of the relay |
| The paid plan's price | Durable Objects on Workers Paid: "1 million / month, + $0.15/million" requests, "400,000 GB-s / month, + $12.50/million GB-s"; "a minimum charge of $5 USD per month for an account". At 20:1, the pricing page's own Example 4 (100 objects, 100 hibernating connections each, one message a minute) costs "$20.65/month" | developers.cloudflare.com/workers/platform/pricing/ (2026-11-18); the Durable Objects pricing page | Supports the paid plan as stage 2's bridge: billed at 20:1, messages cost little |
| Whether Cloudflare offers a spending stop | **Yes, since its pages of 2026-11-13, with limits that matter here.** "Set spending limits for Workers and Durable Objects"; for Durable Objects, past the limit "new requests through a Durable Object stub are rejected", but "Messages on WebSocket connections that are already open are not blocked by the limit"; "Blocking is not instantaneous"; "Metering delays, operations already in progress, and enforcement failures can allow spend to exceed a limit"; "Changes can take a few minutes to apply" | developers.cloudflare.com/billing/manage/spend-management/ (2026-11-13); developers.cloudflare.com/durable-objects/platform/spend-management/ (2026-11-13) | **Corrects the issue's premise** that the paid plan has no hard spending stop. The premise of the plan holds: Cloudflare's limit does not stop messages on held connections, which is the relay's traffic, so Owlery's own caps in the relay's core still carry stage 2, with Cloudflare's limit beside them (*Scope* item 3) |
| Notifications | "Budget alerts notify you by email when your account-wide usage-based spend crosses a dollar threshold"; "Budget alerts are informational only. They do not pause or limit usage"; "available to Pay-as-you-go accounts only" | developers.cloudflare.com/billing/manage/budget-alerts/ (2026-11-13) | Supports alerts beside the caps in stage 2 |
| Who can record a cap-hit day | No source: the relay's code, the daemons and Cloudflare's analytics are the candidates. Cloudflare's analytics "reflect actual usage" and do not show a refusal; daemons report nothing to Owlery while telemetry stays undecided (`docs/roadmap.md` *Open decisions*) | the pricing page; `docs/roadmap.md` | The relay records it (`plan.md` *Alternatives considered*) |

**Outcome of the weighing.** The staged plan holds, with three changes and two residues:

- **A change: each pairing has a daily share from stage 1.** The free limit is one account's, shared by every pairing, so without a share one person's session spends everyone's day. #707 already built request limits with the relay; this places one of the owner's stage 2 caps in stage 1.
- **A change: Cloudflare now has a spending limit, which does not replace Owlery's caps.** Stage 2 keeps the owner's caps in the relay's core and adds Cloudflare's limit and budget alerts beside them, because the limit leaves messages on open connections running and can overshoot.
- **A change: the free plan's storage limits stand beside its requests and duration in the hard cap.** The relay's own counting writes rows, and a count saved with each message would reach the 100,000 rows written a day before the requests at 20:1, so the core keeps its counts in memory and saves them seldom (round 1 finding 2).
- **A residue: how the free plan counts incoming messages** (Q1), measured before the relay is built. Every figure stands on 1:1 until then.
- **A residue: whether upgrading lifts the cap the same day** (Q2). Stage 2 starts from the cap-hit count, and the documents promise no same-day return.

A cap-hit day is a UTC day on which the free limit refused the relay. The measure that moves stage 1 to stage 2 is three cap-hit days in any seven days in a row, recorded by the relay (Q3 holds the count for the owner). Stage 2 is what the owner's words give, "요금제 상한을 고려하면서 동시에 옮기는걸로" after "일단 Cloudflare Durable Objects 이걸로 하고, 그뒤에 Fly.io + xlixir을 도입하는게 나으려나?": the paid plan, with Owlery's caps beside Cloudflare's spending limit and budget alerts, carries the relay while it moves at the same time to a general WebSocket relay on a small server (Fly.io, Node first). The two are a bridge and a destination, not a choice; what stays open is whether the paid plan is left once the move is done, the row of *Open decisions* (round 1 finding 1). The person is told at pairing and at a cap-hit in the desk and in the app, as *Scope* item 2 states. *Measure before building* owes the messages and bytes per hour of phone use and the free plan's count (*Scope* item 4).

## Scope

In. Items 1 to 6 are operations of `## Rule changes` below, in English and in the `.ko.md` edition. Item 7 is how they stand to #707's, and item 8 is an act of the orchestrator:

1. **`docs/architecture.md` *Connecting from outside*, its paths:** the same local network directly; from outside, Owlery's relay offered at pairing, turned on there by a QR code with no account; Tailscale the person installs, reached at a direct address, with no node in either app and no Go program beside the daemon; the relay on Cloudflare Durable Objects, one object per pairing, with WebSocket Hibernation, its core a module a general WebSocket server can carry, a case of the suite on that core, and its address a setting; pairing that carries the daemon's addresses and the pairing's place on the relay; the networks each path passes; the push gateway beside the relay (scenarios *Paths*, *Tailscale*, *Relay*).
2. **The same section, stage 1:** the Workers Free plan with its daily limits on requests, duration, rows read and rows written as the hard cap at $0; each pairing's daily share; the core's counts kept in memory and saved seldom, so they spend few rows written; what the person is told at pairing and at a refusal, in the desk and in the app, with their words left to milestone 6 under `docs/design.md` *The voice of the window's words* (scenarios *Stage 1*, *Told*).
3. **The same section, the measure and stage 2:** the cap-hit day, the relay's own record of it, the count of three in seven days that starts stage 2; stage 2 taking the paid plan, with Owlery's caps per device, per pairing and per day and a switch beside Cloudflare's spending limit and budget alerts, as the bridge while the relay moves at the same time to a general WebSocket relay on a small server, Node first and Elixir only where connection counts demand it; whether the paid plan is left once the move is done stays open (scenario *Stage 2*).
4. **`docs/architecture.md` *Measure before building*:** the relay's round trip in place of the embedded node's direct rate; the messages and bytes per hour of phone use, and the requests and rows written the free plan counts for them, with whether it counts incoming messages 20:1 or 1:1, in place of what embedding Tailscale costs (scenario *Measurements*).
5. **`docs/architecture.md` *Open decisions*:** the row on the relay's server goes, since the owner chose a WebSocket relay; the row on who runs and pays for a relay becomes the row on the relay's second stage; the row on whether the iOS app may carry the embedded node goes (scenario *Open decisions*).
6. **`docs/roadmap.md` *Milestones* row 6 and *After the first version*:** row 6 names the three paths, the relay away from home, and the notice at pairing; *After the first version* no longer names opening the relay, which opens with milestone 6 (scenario *Roadmap*).
7. **Each `from` is #707's `to`,** so the settle writes these operations over #707's, in the order its dry run gives (scenario *Settle order*).
8. **#712 is closed as moot once this work merges,** by the orchestrator (#715's *Done when*).

Out, and why:

- **Any code, case, server, account or deployment of the relay, the gateway or the app.** This work states the plan in the policy documents; milestone 6 builds it, the relay's account among it.
- **The words the desk and the app show.** The rule states what they say; their text is milestone 6's, under `docs/design.md` *The voice of the window's words*.
- **The store that keeps the cap-hit record, and the share each pairing gets.** Milestone 6 sets the share from the measurement of *Scope* item 4, and picks a store the refused limit does not stop.
- **The APNs gateway, device identity and revocation, the protocol's encryption and handshake, the local network permission, hole punching, a notification's body, the platforms and the rest of #707.** They stand as #707 wrote them, but for the words of *Scope* item 1 that named the embedded node, the unopened relay or the gateway as the one server.
- **#707's open row in its `gaps.md` on App Review and the embedded node.** It is #707's record, and the settle decides every open row; this work makes it moot.
- **A direct edit of `docs/`.** The settle writes these operations, on the grounds `plan.md` *Alternatives considered* gives.

## User scenarios & acceptance *(mandatory)*

No case of the suite reads these documents (`## Grounding`). Every row is held by the settle's draft run on a clone of this branch, which writes #707's operations and then these and names each one it did not place, by the absence search of `plan.md` phase 1 over the drafted documents, and by review, which reads each `to` against `## Grounding`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| Paths | Given the settle has written #707's design and then this one, when a person reads *Connecting from outside*, then it states the same local network directly, Owlery's relay from outside, offered at pairing and turned on there with a QR code and no account, the daemon holding the connection, and the owner's words of 2026-12-03 with their date; the `.ko.md` edition says the same | `agentic settle --draft --released-at HEAD` on a clone of this branch prints no `not placed` line for this design; review |
| Tailscale | Given the same, then Tailscale is a path the person installs, reached at the desk's Tailscale address, with no node in either app and no Go program beside the daemon; no sentence of the settled documents states `tsnet`, a helper process, an embedded node or #712 | The draft as above, then phase 1's absence search printing nothing |
| Relay | Given the same, then the relay runs on Durable Objects, one object per pairing, with WebSocket Hibernation, its core a module apart from Cloudflare's interfaces with a case of the suite, its address a setting with Owlery's relay by default; the QR code carries the pairing's place on the relay where the person turns it on; a network that blocks one outside path may leave the other; the push gateway runs beside the relay; and no sentence says the relay is built and not opened | The draft; the absence search; review |
| Stage 1 | Given the same, then the relay's first stage is the Workers Free plan at $0 with its daily limits on requests, duration, rows read and rows written named and their reset at 00:00 UTC, the core's counts saved seldom, the 20:1 billing of incoming messages with the free plan's count left to a measurement, the daemon's batching, and a daily share per pairing | The draft; review against `## Grounding`'s weighing |
| Told | Given the same, then at pairing the desk and the app say the relay is free, stops for everyone until 00:00 UTC in the person's own time once its free limit is reached, and that the same Wi-Fi and Tailscale keep working; at a refusal the app's connection line and the window's line of the paired device say whether the account's limit or the pairing's share refused, until when, and which paths remain | The draft; review |
| Stage 2 | Given the same, then a cap-hit day is defined, the relay records it with the time refusals began and rests on no report from the daemons, three in any seven days in a row start stage 2, and stage 2 takes the paid plan with Owlery's caps per device, per pairing and per day and a switch beside Cloudflare's spending limit and budget alerts, while the relay moves at the same time to a general WebSocket relay on Fly.io, Node first and Elixir where connection counts demand it; no sentence offers the two as a choice, and *Open decisions* holds, as its row on the relay's second stage, whether the paid plan is left once the move is done | The draft; review |
| Measurements | Given the same, then *Measure before building* names the relay's round trip on Korean LTE and 5G and office and café Wi-Fi, and the messages and bytes per hour of phone use per direction with batching on and off, with the requests and rows written the free plan counts and its 20:1 or 1:1 count, and no longer the embedded node's direct rate or what embedding Tailscale costs | The draft; the absence search; review |
| Open decisions | Given the same, then *Open decisions* of `docs/architecture.md` holds no row on the relay's server and none on the embedded node, and holds the row on the relay's second stage; the twins hold as many lines opening with `|` as each other | The draft; `node scripts/documents-check.mjs` in the drafted clone exits 0; review |
| Roadmap | Given the same, then milestone 6's row names the local network, Owlery's relay offered at pairing and the desk's Tailscale address, a person away from home reaching the desk through the relay, the notice at pairing, and the case of the relay's core; *After the first version* no longer names opening the relay | The draft; the absence search; review |
| Settle order | Given the settle runs after both designs merged into the same release, when its draft writes the operations in merge order, then #707's operations are placed first and each of this design's `from` is found in the text #707's left; an operation whose `from` is not found is printed `not placed` for the settling session to write by hand | The draft's `not placed` lines, per operation |

## Data & interfaces

The work has no handover. The settle reads `## Rule changes` by the grammar of `skills/settle/rule-changes.md`, which this design writes, and phase 1 leaves nothing a later phase, another program or a person reads.

## Rule changes

- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: The phone of the first version is the iPad and iPhone app of milestone 6 ([Platforms and their order](#platforms-and-their-order), [Milestones](roadmap.md#milestones)). This section states how it reaches the daemon, and another machine uses the same paths. The owner chose the two paths below on 2026-12-03, "LAN이나 Tailscale만 둔다면 어떨꺼같아?", then "대신 우리는 돈을 안내잖아", and asked that a relay be built and not opened: "relay도 구현은 해놓되 공개는 안하는걸 지향하면 필요할때 바로 오픈되지않을까싶은데". Orca's and Paseo's connections, read from their code on 2026-12-03, are summed up in issue #707's comments.
  to: The phone of the first version is the iPad and iPhone app of milestone 6 ([Platforms and their order](#platforms-and-their-order), [Milestones](roadmap.md#milestones)). This section states how it reaches the daemon, and another machine uses the same paths. The owner chose these paths on 2026-12-03, after weighing what a relay costs against Orca's and Paseo's connections in issue #707's comments: "그러면 우리도 일단 Cloudflare Durable Objects 이걸로 하고, 그뒤에 Fly.io + xlixir을 도입하는게 나으려나?", then "ㅇㅇ 진행하고 완전 무료 + 사람이 좀 찼을때로 나눠서 분류하게하는게 좋을거같고 우선은 무료에서도 무료 상한 다차면 되지않는걸 페어링할때 노티하게하면 좋을거같고 상한차는날이 많아지면 기존 방식에서 요금제 상한을 고려하면서 동시에 옮기는걸로 할까하는데 검토해봐". Issue #715 weighed the relay's stages against Cloudflare's documents, read on 2026-12-03.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: 첫 버전의 휴대폰은 마일스톤 6의 iPad·iPhone 앱입니다([플랫폼과 그 순서](#플랫폼과-그-순서), [마일스톤](roadmap.ko.md#마일스톤)). 이 절은 그 앱이 데몬에 닿는 방식을 적고, 다른 컴퓨터도 같은 경로를 씁니다. 저장소 소유자는 2026-12-03에 아래의 두 경로를 골랐습니다. "LAN이나 Tailscale만 둔다면 어떨꺼같아?", 그리고 "대신 우리는 돈을 안내잖아". 중계는 만들어 두되 열지 말자고도 했습니다. "relay도 구현은 해놓되 공개는 안하는걸 지향하면 필요할때 바로 오픈되지않을까싶은데". 2026-12-03에 코드로 읽은 Orca와 Paseo의 연결 방식은 이슈 #707의 댓글에 정리되어 있습니다.
  to: 첫 버전의 휴대폰은 마일스톤 6의 iPad·iPhone 앱입니다([플랫폼과 그 순서](#플랫폼과-그-순서), [마일스톤](roadmap.ko.md#마일스톤)). 이 절은 그 앱이 데몬에 닿는 방식을 적고, 다른 컴퓨터도 같은 경로를 씁니다. 저장소 소유자는 중계의 비용을 이슈 #707의 댓글에 있는 Orca와 Paseo의 연결 방식에 견준 뒤, 2026-12-03에 이 경로들을 골랐습니다. "그러면 우리도 일단 Cloudflare Durable Objects 이걸로 하고, 그뒤에 Fly.io + xlixir을 도입하는게 나으려나?", 그리고 "ㅇㅇ 진행하고 완전 무료 + 사람이 좀 찼을때로 나눠서 분류하게하는게 좋을거같고 우선은 무료에서도 무료 상한 다차면 되지않는걸 페어링할때 노티하게하면 좋을거같고 상한차는날이 많아지면 기존 방식에서 요금제 상한을 고려하면서 동시에 옮기는걸로 할까하는데 검토해봐". 이슈 #715가 중계의 단계를 2026-12-03에 읽은 Cloudflare의 문서에 견주었습니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: - **In the first version the phone reaches the daemon over the same local network, or over Tailscale embedded in both apps, and Owlery runs no relay.** On the same Wi-Fi the phone connects to the daemon's address. Away from it, the daemon and the app each run a Tailscale node of their own through Tailscale's `tsnet` library, which runs the node on a network stack inside the process, so the person installs no Tailscale app and turns on no VPN. The nodes try a direct path and otherwise pass through Tailscale's relays (DERP), at Tailscale's cost. Those relays limit throughput for fairness between their users ([Tailscale's guide](https://tailscale.com/kb/1638/poor-performance-tailnet)), and a chat's text is small. The daemon, and not the window, holds the phone's connection, so the phone stays connected when the window closes.
    - **A person logs in to their own Tailscale account once, in the app and on the desk, and Owlery shares no tailnet between people.** The node asks for a login and gives a web address for it, which the app opens. Each node is a device of the person's tailnet, which Tailscale's free Personal plan counts without a limit ("Unlimited user devices", read on 2026-12-03), and no node is made ephemeral, since the plan limits an ephemeral node's minutes. The one login costs the person what Orca's relay account costs its users (#707). One tailnet shared by Owlery's users would mix people's devices. Owlery stays within Tailscale's terms, which grant each account holder their own personal or internal business use: the path asks no payment, and the app names Tailscale only where it names the path and its login, never in its own name or icon. Owlery asks Tailscale for no permission, and weighs the path again if Tailscale writes to it or its terms change.
    - **The embedded nodes send Tailscale no logs.** `tsnet` uploads its logs to Tailscale's log service unless its build leaves the feature out (read in `tsnet/tsnet.go` on 2026-12-03). Nothing of a person's sessions or networks leaves the machine for a service the person did not choose.
    - **On the desk the node runs in a helper process the app ships, beside the daemon.** `tsnet` is a Go library and the daemon runs on Node, which no binding of Tailscale's reaches. The daemon starts and stops the helper, and the helper hands it the connections that come over the tailnet.
  to: - **The phone reaches the daemon directly on the same local network, and from outside through Owlery's relay, which the person turns on at pairing.** On the same Wi-Fi the phone connects to the daemon's address. Away from it, the phone and the daemon each hold a connection to Owlery's relay, which joins them. The desk offers the relay at pairing, and the person turns it on there: the QR code is all it takes, with no account. A pairing's relay stays off until the person turns it on, and the person turns it off again on the desk. The daemon, and not the window, holds the phone's connection, so the phone stays connected when the window closes.
    - **Tailscale is a path the person installs themselves, and the phone reaches the daemon over it at a direct address.** Where the person runs Tailscale on the desk and on the phone, the phone connects to the desk's Tailscale address as it does on the same Wi-Fi, and Tailscale finds the way between them. Owlery puts no Tailscale node in either app and ships no Go program beside the daemon. So the iOS app carries no network stack of its own for App Review to weigh, and Tailscale's terms bind only the person's own use of their account.
    - **The relay runs on Cloudflare Durable Objects, one object for each pairing, and holds its connections through WebSocket Hibernation.** The phone and the daemon each open a WebSocket to their pairing's object, which passes each message from one to the other and cannot read it. An object whose connections fall idle leaves memory while they stay open, and Cloudflare bills no duration for it then ([Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), read on 2026-12-03). The relay's core joins a pairing's two connections, refuses a connection the daemon did not pair, counts each pairing's messages and keeps its limits. The core is a small module apart from Cloudflare's interfaces, so a general WebSocket server can carry it later. A case of the suite runs the core on a local server and has the daemon and a stand-in phone pair and talk through it. The app's relay address is a setting, Owlery's relay by default, so a person may run their own.
    - **The relay's first stage is free: it runs on Cloudflare's Workers Free plan, whose daily limits are its hard cap.** The plan gives Durable Objects 100,000 requests and 13,000 GB-seconds of duration a day, and their SQLite storage 5 million rows read and 100,000 rows written a day, a key-value `put()` among them. Past any of them, further operations of that kind fail until the limits reset at 00:00 UTC, so the relay costs Owlery nothing ([Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), read on 2026-12-03). Opening a WebSocket is one request, and an outgoing message costs nothing. Cloudflare bills twenty incoming messages as one request, and does not say whether the free limit counts them the same way, which [Measure before building](#measure-before-building) measures. The daemon batches what it sends either way. The limit is the account's and every pairing shares it, so the relay's core gives each pairing a daily share, and one person's session cannot spend everyone's day. The core keeps its counts in memory and saves them seldom, so its own record does not spend the day's rows written; a count an idle object loses when it leaves memory is at most what came since its last save.
    - **The person is told at pairing that the free relay can stop for the rest of the day, and told again when it does.** At pairing the desk and the app say that the relay is free, that it stops for everyone once its free daily limit is reached, until 00:00 UTC shown in the person's own time, and that the same Wi-Fi and Tailscale keep working then. When the relay refuses a pairing for the account's limit or for the pairing's own share, the app's connection line and the paired device's line in the window say which of the two, that the relay is paused until that time, and which paths still reach the desk. Their words follow [The voice of the window's words](design.md#the-voice-of-the-windows-words).
    - **The relay records each day it reaches the free limit, and those days move it to its second stage.** A cap-hit day is a UTC day on which the free limit refused the relay. The relay records each one, with the time its refusals began, in a store the refused limit does not stop, and keeps each day's count of incoming messages beside Cloudflare's own analytics. The record is the relay's own, so it rests on no report from the daemons. When cap-hit days reach three in any seven days in a row, the second stage begins.
    - **The relay's second stage takes Cloudflare's paid plan with Owlery's own caps, and at the same time moves the relay to a server of Owlery's.** The Workers Paid plan costs at least $5 a month, and $0.15 for each million Durable Objects requests past the month's first million ([Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), read on 2026-12-03). Cloudflare's spending limit for Durable Objects blocks new requests through an object, but not messages on WebSocket connections already open, and its blocking is not instantaneous ([Durable Objects spend management](https://developers.cloudflare.com/durable-objects/platform/spend-management/), read on 2026-12-03). So on the paid plan the relay's core keeps Owlery's own caps, for each device, for each pairing and for the whole relay in a day, with a switch that stops the relay, and Cloudflare's spending limit and its budget alerts stand beside them. The paid plan carries the relay while it moves to a general WebSocket relay on a small server (Fly.io), on Node first and on Elixir only where connection counts demand it, which the core's module makes a move and not a rewrite.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: - **첫 버전에서 휴대폰은 같은 로컬 네트워크로, 또는 두 앱에 넣은 Tailscale로 데몬에 닿고, Owlery는 중계를 띄우지 않습니다.** 같은 와이파이에서는 휴대폰이 데몬의 주소로 바로 붙습니다. 밖에서는 데몬과 앱이 저마다 Tailscale의 `tsnet` 라이브러리로 자기 Tailscale 노드를 돌립니다. 이 라이브러리는 프로세스 안의 네트워크 스택 위에서 노드를 돌리므로, 사람은 Tailscale 앱을 설치하지도 VPN을 켜지도 않습니다. 노드는 직접 경로를 먼저 시도하고, 안 되면 Tailscale의 중계(DERP)를 거치며, 그 비용은 Tailscale이 냅니다. 그 중계는 쓰는 사람들 사이의 공정을 위해 처리량을 제한하고([Tailscale의 안내](https://tailscale.com/kb/1638/poor-performance-tailnet)), 채팅의 글은 작습니다. 휴대폰의 연결을 받는 것은 창이 아니라 데몬이므로, 창을 닫아도 휴대폰은 이어져 있습니다.
    - **사람은 자기 Tailscale 계정에 앱과 책상에서 한 번 로그인하고, Owlery는 사람들 사이에 tailnet을 나눠 쓰지 않습니다.** 노드가 로그인을 청하며 그 웹 주소를 주고, 앱이 그 주소를 엽니다. 노드마다 그 사람 tailnet의 기기 하나이고, Tailscale의 무료 Personal 요금제는 이 기기를 제한 없이 셉니다("Unlimited user devices", 2026-12-03에 읽음). 요금제가 임시(ephemeral) 노드의 시간을 제한하므로, 어느 노드도 임시 노드로 만들지 않습니다. 이 한 번의 로그인은 Orca의 중계 계정이 그 사용자에게 드는 만큼의 수고입니다(#707). Owlery 사용자들이 tailnet 하나를 나눠 쓰면 사람들의 기기가 섞입니다. Owlery는 Tailscale의 약관 안에 머뭅니다. 약관은 계정을 가진 사람 자신의 개인 용도나 내부 업무 용도를 허락하므로, 이 경로에는 결제를 걸지 않고, 앱은 경로와 그 로그인을 부르는 자리에서만 Tailscale의 이름을 쓰고 자기 이름이나 아이콘에는 쓰지 않습니다. Owlery는 Tailscale에 허락을 구하지 않고, Tailscale이 연락해 오거나 약관이 바뀌면 이 경로를 다시 따집니다.
    - **넣은 노드는 Tailscale에 로그를 보내지 않습니다.** `tsnet`은 빌드에서 그 기능을 빼지 않으면 로그를 Tailscale의 로그 서비스로 올립니다(2026-12-03에 `tsnet/tsnet.go`에서 읽음). 사람의 세션이나 네트워크에 관한 어떤 것도 그 사람이 고르지 않은 서비스로 나가지 않습니다.
    - **책상에서는 노드가, 앱이 함께 싣는 보조 프로세스 안에서 데몬 곁에 돕니다.** `tsnet`은 Go 라이브러리이고 데몬은 Node에서 돌며, Tailscale의 어느 바인딩도 Node에 닿지 않습니다. 데몬이 보조 프로세스를 띄우고 멈추며, 보조 프로세스는 tailnet으로 들어온 연결을 데몬에 넘깁니다.
  to: - **휴대폰은 같은 로컬 네트워크에서는 데몬에 바로 닿고, 밖에서는 사람이 짝지을 때 켜는 Owlery의 중계로 닿습니다.** 같은 와이파이에서는 휴대폰이 데몬의 주소로 바로 붙습니다. 밖에서는 휴대폰과 데몬이 저마다 Owlery의 중계에 연결을 쥐고, 중계가 둘을 잇습니다. 책상은 짝지을 때 중계를 권하고, 사람은 거기서 켭니다. QR 코드 하나면 되고 계정은 없습니다. 짝짓기의 중계는 사람이 켜기 전까지 꺼져 있고, 사람은 책상에서 다시 끕니다. 휴대폰의 연결을 받는 것은 창이 아니라 데몬이므로, 창을 닫아도 휴대폰은 이어져 있습니다.
    - **Tailscale은 사람이 직접 설치하는 경로이고, 휴대폰은 그 위에서 직접 주소로 데몬에 닿습니다.** 사람이 책상과 휴대폰에서 Tailscale을 돌리면, 휴대폰은 같은 와이파이에서처럼 책상의 Tailscale 주소로 붙고, 둘 사이의 길은 Tailscale이 찾습니다. Owlery는 어느 앱에도 Tailscale 노드를 싣지 않고, 데몬 곁에 Go 프로그램을 두지 않습니다. 그래서 iOS 앱에는 App Review가 따질 자기 네트워크 스택이 없고, Tailscale의 약관은 그 사람이 자기 계정을 쓰는 일만 묶습니다.
    - **중계는 Cloudflare Durable Objects 위에서 짝짓기마다 객체 하나로 돌고, WebSocket Hibernation으로 연결을 쥡니다.** 휴대폰과 데몬은 저마다 자기 짝짓기의 객체로 WebSocket을 열고, 객체는 읽지 못하는 메시지를 한쪽에서 다른 쪽으로 넘깁니다. 연결이 한가해진 객체는 연결을 연 채로 메모리에서 내려가고, Cloudflare는 그동안 실행 시간을 청구하지 않습니다([Durable Objects 요금](https://developers.cloudflare.com/durable-objects/platform/pricing/), 2026-12-03에 읽음). 중계의 핵심은 짝짓기의 두 연결을 잇고, 데몬이 짝짓지 않은 연결을 거절하고, 짝짓기마다 메시지를 세고, 그 한도를 지킵니다. 이 핵심은 Cloudflare의 인터페이스와 떨어진 작은 모듈이므로, 나중에 일반 WebSocket 서버가 실을 수 있습니다. 테스트 케이스 하나가 이 핵심을 로컬 서버에서 돌려, 데몬과 휴대폰 대역이 그 위에서 짝짓고 주고받게 합니다. 앱의 중계 주소는 설정이고 기본은 Owlery의 중계이므로, 사람이 자기 중계를 띄울 수도 있습니다.
    - **중계의 첫 단계는 무료입니다. Cloudflare의 Workers Free 요금제에서 돌고, 그 하루 한도들이 넘을 수 없는 상한입니다.** 이 요금제는 Durable Objects에 하루 요청 100,000개와 실행 시간 13,000 GB-초를 주고, 그 SQLite 저장소에 하루 행 읽기 500만 개와 행 쓰기 100,000개를 줍니다. 키-값 `put()`도 행 쓰기로 셉니다. 어느 하나라도 넘으면 그 종류의 작업은 한도가 00:00 UTC에 다시 차기까지 실패하므로, 중계는 Owlery에 돈을 들이지 않습니다([Durable Objects 요금](https://developers.cloudflare.com/durable-objects/platform/pricing/), 2026-12-03에 읽음). WebSocket을 하나 여는 것이 요청 하나이고, 나가는 메시지는 값이 없습니다. Cloudflare는 들어오는 메시지 스물을 요청 하나로 청구하지만, 무료 한도도 그렇게 세는지는 말하지 않고, 그것은 [만들기 전에 잴 것](#만들기-전에-잴-것)이 잽니다. 어느 쪽이든 데몬은 보내는 것을 묶어서 보냅니다. 한도는 계정의 것이고 모든 짝짓기가 나눠 쓰므로, 중계의 핵심은 짝짓기마다 하루 몫을 주고, 한 사람의 세션이 모두의 하루를 다 쓰지 못합니다. 중계의 핵심은 자기 수를 메모리에 두고 드물게 저장하므로, 자기 기록이 그날의 행 쓰기를 다 쓰지 않습니다. 한가한 객체가 메모리에서 내려갈 때 잃는 수는 마지막 저장 뒤에 온 만큼입니다.
    - **사람은 짝지을 때 무료 중계가 그날 남은 시간 동안 멈출 수 있다는 것을 듣고, 멈추면 다시 듣습니다.** 짝지을 때 책상과 앱은 중계가 무료이고, 무료 하루 한도에 닿으면 모두에게 00:00 UTC까지 멈추며(그 시각은 그 사람의 시간으로 보여 줍니다), 그동안에도 같은 와이파이와 Tailscale은 그대로 된다고 말합니다. 계정의 한도나 그 짝짓기의 몫 때문에 중계가 짝짓기를 거절하면, 앱의 연결 줄과 창에 있는 그 짝지은 기기의 줄이 둘 중 무엇 때문인지, 중계가 그 시각까지 멈췄다는 것, 그리고 아직 책상에 닿는 경로를 말합니다. 그 문구는 [창의 문구가 가진 말투](design.ko.md#창의-문구가-가진-말투)를 따릅니다.
    - **중계는 무료 한도에 닿은 날을 하루하루 적고, 그런 날이 중계를 둘째 단계로 옮깁니다.** 상한에 닿은 날은 무료 한도가 중계를 거절한 UTC 날입니다. 중계는 그런 날마다 거절이 시작된 시각과 함께, 거절된 한도가 막지 않는 저장소에 적고, 날마다 들어온 메시지 수를 Cloudflare 자신의 분석 곁에 둡니다. 이 기록은 중계 자신의 것이므로 데몬의 보고에 기대지 않습니다. 상한에 닿은 날이 연이은 이레 가운데 사흘에 이르면 둘째 단계가 시작됩니다.
    - **중계의 둘째 단계는 Owlery 자신의 상한을 둔 Cloudflare 유료 요금제로 넘어가고, 그와 동시에 중계를 Owlery의 서버로 옮깁니다.** Workers Paid 요금제는 한 달에 적어도 5달러이고, 그달의 첫 백만 개를 넘는 Durable Objects 요청 백만 개마다 0.15달러입니다([Workers 요금](https://developers.cloudflare.com/workers/platform/pricing/), 2026-12-03에 읽음). Cloudflare의 Durable Objects 지출 한도는 객체로 들어오는 새 요청을 막지만, 이미 열린 WebSocket 연결의 메시지는 막지 않고, 막는 것도 곧바로는 아닙니다([Durable Objects 지출 관리](https://developers.cloudflare.com/durable-objects/platform/spend-management/), 2026-12-03에 읽음). 그래서 유료 요금제에서는 중계의 핵심이 기기마다, 짝짓기마다, 중계 전체의 하루마다 Owlery 자신의 상한과 중계를 멈추는 스위치를 지키고, Cloudflare의 지출 한도와 예산 알림이 그 곁에 섭니다. 유료 요금제가 중계를 싣는 동안 중계는 작은 서버(Fly.io) 위의 일반 WebSocket 중계로 옮겨 가고, 먼저 Node로, 연결 수가 요구할 때만 Elixir로 띄웁니다. 중계의 핵심이 모듈로 떨어져 있으므로 이것은 다시 짜는 일이 아니라 옮기는 일입니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: The QR code the desk shows carries the daemon's public key and a one-time pairing secret that expires within minutes.
  to: The QR code the desk shows carries the daemon's public key, the daemon's addresses and a one-time pairing secret that expires within minutes, and, where the person turns the relay on, the pairing's place on the relay.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: 책상이 보여 주는 QR 코드는 데몬의 공개 키와, 몇 분 안에 만료되는 1회용 짝짓기 비밀을 담습니다.
  to: 책상이 보여 주는 QR 코드는 데몬의 공개 키, 데몬의 주소, 몇 분 안에 만료되는 1회용 짝짓기 비밀을 담고, 사람이 중계를 켜면 중계 위의 그 짝짓기 자리도 담습니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: Tailscale names the node a connection comes from, the pairing names the phone that may act, and both are checked.
  to: The relay and Tailscale carry bytes, and the pairing names the phone that may act.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: 연결이 어느 노드에서 왔는지는 Tailscale이 밝히고, 어느 휴대폰이 움직여도 되는지는 짝짓기가 밝히며, 둘 다 확인합니다.
  to: 중계와 Tailscale은 바이트를 나르고, 어느 휴대폰이 움직여도 되는지는 짝짓기가 밝힙니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: Office and café Wi-Fi often keep their devices from reaching each other, and there the phone goes over Tailscale.
  to: Office and café Wi-Fi often keep their devices from reaching each other, and there the phone goes through the relay, or over Tailscale where the person runs it.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: 회사와 카페의 와이파이는 기기끼리 닿지 못하게 막는 일이 많고, 거기서 휴대폰은 Tailscale로 붙습니다.
  to: 회사와 카페의 와이파이는 기기끼리 닿지 못하게 막는 일이 많고, 거기서 휴대폰은 중계로, 또는 사람이 Tailscale을 돌리면 Tailscale로 붙습니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: - **A network that blocks Tailscale leaves the phone no path from outside in the first version.** Tailscale goes relayed over TCP 443 where UDP is blocked, but a firewall that blocks its relays, or inspects TLS to its coordination server, cuts the node off ([Tailscale's firewall ports](https://tailscale.com/kb/1082/firewall-ports)). Devices already connected keep talking while that server is down, until a key expires, and a first login waits for it.
  to: - **A network that blocks one outside path may leave the other.** The relay is a WebSocket over TLS on port 443, which a network that lets the web through usually lets through too. Tailscale needs more: it goes relayed over TCP 443 where UDP is blocked, but a firewall that blocks its relays, or inspects TLS to its coordination server, cuts it off ([Tailscale's firewall ports](https://tailscale.com/kb/1082/firewall-ports)). On a day the relay has reached its free limit, the same Wi-Fi and Tailscale still reach the desk.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: - **Tailscale을 막는 네트워크에서는 첫 버전의 휴대폰에 밖에서 붙는 경로가 없습니다.** Tailscale은 UDP가 막히면 TCP 443으로 중계를 거쳐 가지만, 그 중계를 막거나 조정 서버로 가는 TLS를 검사하는 방화벽은 노드를 끊습니다([Tailscale의 방화벽 포트](https://tailscale.com/kb/1082/firewall-ports)). 이미 이어진 기기끼리는 그 서버가 멈춘 동안에도 키가 만료될 때까지 계속 주고받고, 처음 하는 로그인은 서버가 돌아올 때까지 기다립니다.
  to: - **밖에서 붙는 경로 하나를 막는 네트워크에도 다른 하나는 남을 수 있습니다.** 중계는 443번 포트의 TLS 위 WebSocket이고, 웹을 통과시키는 네트워크는 대개 이것도 통과시킵니다. Tailscale은 더 많이 요구합니다. UDP가 막히면 TCP 443으로 중계를 거쳐 가지만, 그 중계를 막거나 조정 서버로 가는 TLS를 검사하는 방화벽은 Tailscale을 끊습니다([Tailscale의 방화벽 포트](https://tailscale.com/kb/1082/firewall-ports)). 중계가 무료 한도에 닿은 날에도 같은 와이파이와 Tailscale은 책상에 닿습니다.
- remove
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: - **A relay path is built with the iOS app's connection code, and is not opened.** Its server stands in the repository with its deployment configuration and is not deployed. A case of the suite starts a local relay and has the daemon and a stand-in phone pair and talk through it, so the path does not break unseen. The app sets no relay by default and shows none, and one advanced setting takes a relay address, so a person may run their own. Device authentication and request limits are built with it. Opening it later is a deployment, a domain, a default turned on and a question at pairing. Keeping it unopened costs its case's time, and a path to change with every change of the protocol. Who runs and pays for a relay, should it be opened, is a row of [Open decisions](#open-decisions).
- remove
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: - **중계 경로는 iOS 앱의 연결 코드와 함께 만들고, 열지 않습니다.** 그 서버는 배포 설정과 함께 저장소에 두고 배포하지 않습니다. 테스트 케이스 하나가 로컬 중계를 띄워 데몬과 휴대폰 대역이 그 중계로 짝짓고 주고받게 하므로, 이 경로가 보이지 않는 사이에 깨지지 않습니다. 앱은 기본으로 중계를 두지도 보여 주지도 않고, 고급 설정 하나가 중계 주소를 받아 사람이 자기 중계를 띄울 수 있게 합니다. 기기 인증과 요청 제한은 그와 함께 만듭니다. 나중에 여는 일은 배포, 도메인, 기본값 켜기, 짝지을 때의 질문 하나입니다. 열지 않고 두는 비용은 그 케이스의 시간과, 프로토콜이 바뀔 때마다 함께 고칠 경로 하나입니다. 중계를 연다면 누가 띄우고 누가 비용을 내는지는 [결정을 남겨 둔 것](#결정을-남겨-둔-것)의 행입니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: Tailscale's nodes already try a direct path, and Owlery builds a direct path of its own only where [Measure before building](#measure-before-building) shows it pays.
  to: Tailscale, where the person runs it, already tries a direct path, and Owlery builds a direct path of its own only where [Measure before building](#measure-before-building) shows it pays.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: Tailscale의 노드가 이미 직접 경로를 시도하고, Owlery는 [만들기 전에 잴 것](#만들기-전에-잴-것)이 값이 있다고 보일 때만 자기 직접 경로를 만듭니다.
  to: 사람이 Tailscale을 돌리면 Tailscale이 이미 직접 경로를 시도하고, Owlery는 [만들기 전에 잴 것](#만들기-전에-잴-것)이 값이 있다고 보일 때만 자기 직접 경로를 만듭니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: **The push gateway for Apple's push service is the one server Owlery runs.**
  to: **Beside the relay, Owlery runs a push gateway for Apple's push service.**
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: **Apple 푸시 서비스로 보내는 푸시 서버가 Owlery가 띄우는 유일한 서버입니다.**
  to: **Owlery는 중계 곁에 Apple 푸시 서비스로 보내는 푸시 서버를 띄웁니다.**
- change
  file: docs/architecture.md
  section: Measure before building
  from: **Direct connection rate:** Measure how often the phone's embedded Tailscale node reaches the daemon directly and not through Tailscale's relays, on Korean LTE and 5G, office Wi-Fi and café Wi-Fi, with the round-trip time of a message. The rate decides whether a direct path of Owlery's own is worth building ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)).
  to: **The relay's round trip:** Measure the round-trip time of a message through the relay, and the time to a working connection when the app comes back to the front, on Korean LTE and 5G, office Wi-Fi and café Wi-Fi. A direct path of Owlery's own is weighed only where these show the relay too slow ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)).
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: **직접 연결 비율:** 국내 LTE와 5G, 회사 와이파이, 카페 와이파이에서 휴대폰에 넣은 Tailscale 노드가 Tailscale의 중계를 거치지 않고 데몬에 바로 닿는 비율을, 메시지가 한 번 오가는 시간과 함께 잽니다. 이 비율이 Owlery만의 직접 경로를 만들 값이 있는지를 정합니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)).
  to: **중계를 한 번 오가는 시간:** 국내 LTE와 5G, 회사 와이파이, 카페 와이파이에서 메시지가 중계를 한 번 오가는 시간과, 앱이 다시 앞으로 왔을 때 연결을 다시 쓸 수 있기까지의 시간을 잽니다. Owlery만의 직접 경로는 이 값이 중계가 너무 느리다고 보일 때만 따집니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)).
- change
  file: docs/architecture.md
  section: Measure before building
  from: - **What embedding Tailscale costs:** Measure the iOS app's size with and without the embedded node, its memory, and the time from the app coming back to the front to a working connection over Tailscale and over the local network, and the size the helper adds to the macOS app ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)).
  to: - **What a phone exchanges through the relay, and how the free plan counts it:** Measure the messages and bytes the phone and the daemon send each other per hour of phone use, in each direction, for a session followed while its agent works, a session left open while it waits, and a permission request answered, with the daemon's batching on and off. Send a known number of incoming messages to a pairing's object on a Workers Free account, and read the requests and the rows written the account counts, to learn whether the free daily limit counts the messages twenty to one or one to one, and which of the free limits the relay reaches first. Together they set how many hours of phone use a free day holds, each pairing's daily share, and the paid plan's cost in the relay's second stage (issue #707's last comment, [Connecting from outside](#connecting-from-outside-phones-and-other-machines)).
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: - **Tailscale을 넣는 비용:** 넣은 노드가 있을 때와 없을 때의 iOS 앱 크기, 그 메모리, 앱이 다시 앞으로 왔을 때 Tailscale과 로컬 네트워크 각각으로 연결을 다시 쓸 수 있기까지의 시간, 그리고 보조 프로세스가 macOS 앱에 더하는 크기를 잽니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)).
  to: - **휴대폰이 중계로 주고받는 양과, 무료 요금제가 그것을 세는 방식:** 휴대폰을 쓰는 한 시간마다 휴대폰과 데몬이 서로 보내는 메시지 수와 바이트를 방향마다 잽니다. 에이전트가 일하는 동안 따라가는 세션, 기다리는 동안 열어 둔 세션, 답한 권한 요청 하나를 데몬의 묶음 보내기를 켜고 끄고 각각 잽니다. Workers Free 계정에서 짝짓기의 객체로 들어오는 메시지를 정한 수만큼 보내고 계정이 센 요청과 행 쓰기를 읽어, 무료 하루 한도가 그 메시지를 스물에 하나로 세는지 하나에 하나로 세는지, 그리고 중계가 무료 한도 가운데 어느 것에 먼저 닿는지를 알아냅니다. 둘이 함께, 무료 하루가 휴대폰 사용 몇 시간을 담는지, 짝짓기마다의 하루 몫, 그리고 중계의 둘째 단계에서 유료 요금제가 드는 값을 정합니다(이슈 #707의 마지막 댓글, [밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)).
- remove
  file: docs/architecture.md
  section: Open decisions
  from: | The relay path's server | A small WebSocket relay / `iroh-relay` | Which one the iOS app carries at less cost, the native library iroh needs in the app counted, and which one a person runs on their own more easily. Settled when the iOS app's connection code is built ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)) |
- remove
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  from: | 중계 경로의 서버 | 작은 WebSocket 중계 / `iroh-relay` | iOS 앱이 어느 쪽을 더 적은 비용으로 싣는가(iroh가 앱에 요구하는 네이티브 라이브러리를 셈에 넣고), 사람이 어느 쪽을 더 쉽게 직접 띄우는가. iOS 앱의 연결 코드를 만들 때 정합니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)) |
- change
  file: docs/architecture.md
  section: Open decisions
  from: | Who runs and pays for a relay, should the relay path be opened | Owlery runs a small relay with request limits / a paid relay service / only a relay the person runs, or Tailscale | A relay's cost is mostly an always-on server for each region, its held connections and its operation, and not its bytes. n0's public iroh relay is free but limits requests and promises no uptime, which suits tests (#707). Settled before the relay path is opened ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)) |
  to: | The relay's second stage | When the move to a general WebSocket relay on a small server (Fly.io) is finished, the paid plan left / the paid plan kept beside the server | Weighed from the day cap-hit days reach the count [Connecting from outside](#connecting-from-outside-phones-and-other-machines) states, while the paid plan, with Owlery's own caps, Cloudflare's spending limit and its budget alerts, carries the relay: each one's monthly cost at the measured messages per hour and at the hours of phone use the relay's record shows, the work and the watching a server asks of one maintainer, and the dependence on one company. Paseo, one developer's project, runs an Elixir relay on Fly.io behind a Cloudflare Worker (#707) |
- change
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  from: | 중계 경로를 연다면 누가 띄우고 누가 비용을 내는가 | Owlery가 요청 제한을 둔 작은 중계를 띄움 / 유료 중계 서비스 / 사람이 직접 띄운 중계나 Tailscale만 | 중계의 비용은 대부분 바이트가 아니라 지역마다 늘 켜 둔 서버, 붙잡고 있는 연결, 운영입니다. n0의 공개 iroh 중계는 무료지만 요청을 제한하고 가동을 약속하지 않으므로 시험에 맞습니다(#707). 중계 경로를 열기 전에 정합니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)) |
  to: | 중계의 둘째 단계 | 작은 서버(Fly.io) 위의 일반 WebSocket 중계로 옮기기를 마치면 유료 요금제를 떠남 / 서버 곁에 유료 요금제를 둠 | 상한에 닿은 날이 [밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)가 적은 수에 이른 날부터, Owlery 자신의 상한과 Cloudflare의 지출 한도와 예산 알림을 둔 유료 요금제가 중계를 싣는 동안 따집니다. 잰 시간당 메시지 수와 중계의 기록이 보이는 휴대폰 사용 시간에서 저마다 한 달에 드는 값, 서버 하나가 관리자 한 사람에게 요구하는 일과 지켜보기, 그리고 한 회사에 기대는 정도입니다. 개발자 한 사람의 프로젝트인 Paseo는 Cloudflare Worker 뒤에 Fly.io 위의 Elixir 중계를 띄웁니다(#707) |
- remove
  file: docs/architecture.md
  section: Open decisions
  from: | Whether the iOS app may carry the embedded Tailscale node | As [Connecting from outside](#connecting-from-outside-phones-and-other-machines) states / the relay path opened as the phone's outside path | App Review's reading of guideline 5.4, "Apps offering VPN services", for an app that carries a node for its own traffic alone. It is read first from a minimal app that holds the node alone, sent to TestFlight's external testing before milestone 6 builds on the path (issue #712), and settled by the first App Store submission. Tailscale's terms, which Owlery stays within as [Connecting from outside](#connecting-from-outside-phones-and-other-machines) states, weighed again if Tailscale writes to Owlery or its terms change. An answer of either against the choice opens the relay path, and the row on who runs and pays for a relay is settled then (#707) |
- remove
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  from: | iOS 앱이 넣은 Tailscale 노드를 실을 수 있는가 | [밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)가 적은 대로 / 중계 경로를 휴대폰의 바깥 경로로 엶 | 자기 트래픽만을 위해 노드를 싣는 앱을 App Review가 지침 5.4("Apps offering VPN services")로 어떻게 읽는가. 노드만 담은 작은 앱을 TestFlight 외부 테스트에 보내, 마일스톤 6이 그 경로 위에 만들기 전에 먼저 읽고(이슈 #712), 첫 App Store 제출로 정합니다. Owlery가 [밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)가 적은 대로 그 안에 머무는 Tailscale의 약관은, Tailscale이 Owlery에 연락해 오거나 약관이 바뀌면 다시 따집니다. 어느 쪽이든 이 선택에 어긋나면 중계 경로를 열고, 중계를 누가 띄우고 누가 비용을 내는지를 그때 정합니다(#707) |
- change
  file: docs/roadmap.md
  section: Milestones
  from: The two paths of [Connecting from outside](architecture.md#connecting-from-outside-phones-and-other-machines), the same local network and Tailscale embedded in the app, and the relay path built beside them and not opened.
  to: The paths of [Connecting from outside](architecture.md#connecting-from-outside-phones-and-other-machines): the same local network, Owlery's relay on Cloudflare's free plan, offered at pairing, and the desk's Tailscale address where the person runs Tailscale.
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: [밖에서 붙기](architecture.ko.md#밖에서-붙기-휴대폰과-다른-컴퓨터)의 두 경로인 같은 로컬 네트워크와 앱에 넣은 Tailscale, 그리고 그 곁에 만들어 두되 열지 않는 중계 경로.
  to: [밖에서 붙기](architecture.ko.md#밖에서-붙기-휴대폰과-다른-컴퓨터)의 경로들. 같은 로컬 네트워크, 짝지을 때 권하는 Cloudflare 무료 요금제 위의 Owlery 중계, 그리고 사람이 Tailscale을 돌리면 책상의 Tailscale 주소.
- change
  file: docs/roadmap.md
  section: Milestones
  from: at home over the local network and away over Tailscale.
  to: at home over the local network and away through the relay.
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 집에서는 로컬 네트워크로, 밖에서는 Tailscale로,
  to: 집에서는 로컬 네트워크로, 밖에서는 중계로,
- change
  file: docs/roadmap.md
  section: Milestones
  from: The suite's case of the relay path passes.
  to: At pairing the app says that the relay stops until 00:00 UTC once its free daily limit is reached, and that the same Wi-Fi and Tailscale still work then. The suite's case of the relay's core passes.
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 중계 경로를 지키는 테스트 케이스가 통과합니다.
  to: 짝지을 때 앱은 무료 하루 한도에 닿으면 중계가 00:00 UTC까지 멈추고, 그동안에도 같은 와이파이와 Tailscale은 그대로 된다고 말합니다. 중계의 핵심을 지키는 테스트 케이스가 통과합니다.
- remove
  file: docs/roadmap.md
  section: After the first version
  from: - Opening the relay path of [Connecting from outside](architecture.md#connecting-from-outside-phones-and-other-machines) in architecture.md, once the row of [Open decisions](architecture.md#open-decisions) on who runs and pays for a relay is settled
- remove
  file: docs/roadmap.ko.md
  section: 첫 버전 다음
  from: - architecture.ko.md의 [밖에서 붙기](architecture.ko.md#밖에서-붙기-휴대폰과-다른-컴퓨터)에 있는 중계 경로를 여는 일. [결정을 남겨 둔 것](architecture.ko.md#결정을-남겨-둔-것)에서 중계를 누가 띄우고 누가 비용을 내는지를 정한 뒤입니다

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule that the phone reaches the desk from outside through Tailscale embedded in both apps, through `tsnet`, with Owlery running no relay | `docs/architecture.md` *Connecting from outside: phones and other machines*, both editions, as #707's design leaves it | The relay offered at pairing, and Tailscale the person installs (*Scope* item 1), on the owner's choice of 2026-12-03 |
| The rules on the login to the person's tailnet inside the app, on the embedded nodes' logs, and on the Go helper beside the daemon | The same section, both editions | No node is embedded, so none of the three has a subject; Tailscale's terms bind the person's own account (*Scope* item 1) |
| The rule that a relay is built and not opened, with its question at pairing kept for later | The same section, both editions | The relay opens with milestone 6, its case and its setting kept in the rule on Durable Objects (*Scope* item 1) |
| The ground that the push gateway is the one server Owlery runs | The same section, both editions | The gateway runs beside the relay (*Scope* item 1) |
| The measurements of the embedded node's direct rate and of what embedding Tailscale costs | `docs/architecture.md` *Measure before building*, both editions | The relay's round trip and what a phone exchanges through it (*Scope* item 4) |
| The rows on the relay path's server and on whether the iOS app may carry the embedded node | `docs/architecture.md` *Open decisions*, both editions | The owner chose a WebSocket relay on Durable Objects, and no node is embedded; #712, the early App Review check, closes as moot (*Scope* items 5 and 8) |
| The row on who runs and pays for a relay | The same section, both editions | Owlery runs it, free in stage 1; the row on the relay's second stage replaces it (*Scope* items 3 and 5) |
| Opening the relay after the first version | `docs/roadmap.md` *After the first version*, both editions | The relay opens with milestone 6 (*Scope* item 6) |

The work adds a mechanism to the plan the documents state, a count of cap-hit days that starts a decision. Nothing of the tree goes in return, since the documents describe code milestone 6 has yet to build. The count takes the place of the row on who runs and pays for a relay, which named no measure at all, and it is kept only until it has started stage 2: once the relay has moved, the count and its rule go.

## What the daemon could do beyond the issue

- **Spend the relay last.** The daemon sees each path a phone can take. It can try the same Wi-Fi and the desk's Tailscale address before the relay, and move a phone off the relay when a free path comes back, so the free day lasts.
- **Send less.** The daemon decides what reaches the phone. It can batch a session's output into one message an interval while the phone follows it, and send nothing for sessions the phone does not show, which sets how many hours a free day holds.
- **Show the relay's day in the window.** The relay refuses with a reason, and the daemon can show, on the paired device's line, its share used today and when a pause ends.
- **Measure itself.** The daemon can count the messages and bytes it sends each phone per hour on the owner's own use, the figure *Measure before building* asks for, before any person relays.

Each is outside this issue, which changes documents alone; the orchestrator files the ones it keeps as issues for milestone 6.

Framed 2026-12-03 by framer, before the build.
