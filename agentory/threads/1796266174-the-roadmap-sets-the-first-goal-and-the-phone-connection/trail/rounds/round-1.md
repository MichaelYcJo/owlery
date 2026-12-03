# Review round 1: 1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection

```iadd
target: 26a9dd57 against origin/release/v0.3.3
```

The work changes policy documents only, through the 68 operations of `frame/design.md` `## Rule changes` (34 English and Korean pairs; the spawn prompt's "70 operations" is a claim, and `grep -c -E '^- (change|add|remove)$'` on the design and the dry run's lines for this design both print 68). This round read the issue #707 and its comments of 2026-12-03, `routing.md`, the frame, `gaps.md`, `changelog.md` and the phase record. It ran the settle's dry run and draft on a clone of the branch at the target, read the drafted `docs/roadmap.md`, `docs/architecture.md` and `docs/product.md` whole where the operations land and in the sections that speak of the phone, the platforms, Codex and the first version, and read every Korean `to` against its English one. It opened the sources the frame's *Grounding* cites for `tsnet`, Tailscale's plans and terms, App Review 5.4 and iOS local network privacy. No earlier round exists, so nothing is carried.

## Findings

### 1. After the settle, both phone sections still say the phone draws every agent's session as a chat, while the new text says it shows any CLI but Claude Code as its terminal

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:386-395`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:460-469`
evidence: executed `agentic settle --draft --released-at HEAD` in the clone, then `grep -n 'The phone does this for every' docs/architecture.md docs/product.md` and `grep -n -E '모든 에이전트' docs/architecture.ko.md docs/product.ko.md`; read the drafted `docs/architecture.md:500`, `docs/architecture.md:516`, `docs/product.md:129`, `docs/product.md:137`
```

Why it matters: the operation at `frame/design.md:386-390` rewrites the last bullet of architecture.md *The phone: the terminal session as a chat* to "Until then the phone draws Claude Code's sessions as a chat, and shows another CLI's session as its terminal". The same section's opening paragraph, which no operation touches, still says at the drafted `docs/architecture.md:500` "The phone does this for every agent CLI the person runs". product.md *The phone: the same session as a chat* says at the drafted `docs/product.md:129` "The phone does this for every agent the person runs, not only Claude Code", and the operation at `frame/design.md:460-464` changes only the parenthetical before it. Before this work the two held together, since the old bullet had Codex checked in milestone 4, before the phone app. Now the phone is in the first version and Codex comes after it, so milestone 6's framer reads two answers to whether a Codex session is drawn as a chat on the iPad. Milestone 6's own row (`frame/design.md:179`, "as a chat where its CLI's hooks have been read and as its terminal otherwise") agrees with the new bullet, so the two opening sentences are the ones left standing on the old fact. The Korean editions hold the same pair (`docs/architecture.ko.md:500`, `docs/product.ko.md:129`). The search was on the sentence's words and is a sample under contract rules 12 and 19; the drafted *Conclusions* bullet (`docs/architecture.md:7`) and milestone 6's row say "the same terminal session as a chat" without "every", and stay true.

Add these four operations to `## Rule changes`, after the operations they sit beside:

```text
- change
  file: docs/architecture.md
  section: The phone: the terminal session as a chat
  from: The phone does this for every agent CLI the person runs, and its traffic goes only over the connection above, through no agent company's server.
  to: The phone does this for each agent CLI whose hooks Owlery has read, Claude Code's in the first version, and shows any other CLI's session as its terminal. Its traffic goes only over the connection above, through no agent company's server.
- change
  file: docs/architecture.ko.md
  section: 휴대폰: 터미널 세션을 채팅 모양으로
  from: 휴대폰은 사람이 돌리는 모든 에이전트 CLI에 대해 이렇게 하고, 연결은 위의 길로만 오가며 어느 에이전트 회사의 서버도 거치지 않습니다.
  to: 휴대폰은 Owlery가 훅을 읽어 둔 에이전트 CLI마다 이렇게 하고(첫 버전에서는 Claude Code), 다른 CLI의 세션은 그 터미널로 보여 줍니다. 연결은 위의 길로만 오가며 어느 에이전트 회사의 서버도 거치지 않습니다.
- change
  file: docs/product.md
  section: The phone: the same session as a chat
  from: The phone does this for every agent the person runs, not only Claude Code, and its traffic passes through no agent company's server
  to: The phone does this for each agent whose hooks Owlery has read, Claude Code's in the first version and another agent's once its hooks are checked, and opens any other session's terminal as it is. Its traffic passes through no agent company's server
- change
  file: docs/product.ko.md
  section: 휴대폰: 같은 세션을 채팅 모양으로
  from: 휴대폰은 Claude Code만이 아니라 사람이 돌리는 모든 에이전트에 대해 이렇게 하고, 그 연결은 어느 에이전트 회사의 서버도 거치지 않습니다
  to: 휴대폰은 Owlery가 훅을 읽어 둔 에이전트마다 이렇게 하고(첫 버전에서는 Claude Code, 다른 에이전트는 그 훅을 확인한 뒤), 다른 세션은 그 터미널을 그대로 엽니다. 그 연결은 어느 에이전트 회사의 서버도 거치지 않습니다
```

*Scope* item 8 or 9 and the scenario *Codex out of milestone 4* gain these sentences where the fix pass writes them; each `from` was read verbatim in the drafted documents.

```iadd
verdict: fixed 23ca1964
answer: The four operations stand in `## Rule changes` as proposed, the architecture pair after the operations on the Codex bullet of *The phone: the terminal session as a chat* and the product pair after the parenthetical of *The phone: the same session as a chat*; each `from` was checked with `grep -c -F` against `docs/` at `9ad78f6e` (1 each). *Scope* items 8 and 9 and the scenario *Codex out of milestone 4* now name the opening sentences. In a clone at `23ca1964`, `agentic settle --released-at HEAD` listed 74 operations of this design and none `from not found`, `--draft` placed 146 of 146, and the drafted four documents hold neither "every agent CLI the person runs" nor "모든 에이전트" (grep, executed).
```

### 2. Milestone 6's row says every phone row of *Open decisions* is settled before it is built, while two of the rows this work adds name a later time

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:179`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:183`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:438`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:447`
evidence: read the drafted `docs/roadmap.md:27`, `docs/architecture.md:615`, `docs/architecture.md:619`, `docs/architecture.md:620`, and `frame/design.md:94`
```

Why it matters: the `to` of milestone 6's row ends "The rows on the phone in Open decisions of architecture.md are settled before it is built" (`frame/design.md:179`, and `:183` in Korean). Two rows this design adds to that table say otherwise. *The relay path's server* is "Settled when the iOS app's connection code is built" (`:438`), which is inside milestone 6. *Who runs and pays for a relay* is "Settled before the relay path is opened" (`:447`), which *After the first version* places after the first version. Milestone 6's framer, reading its own row, would settle who pays for a relay and choose the relay's server before building, and so ask the owner a question the row of `:447` defers. The scenario *Open decisions* (`frame/design.md:94`) already says only "each other row on the phone stays to be settled before milestone 6 is built", which is the reading the fix gives the row.

In the `add` operations at `frame/design.md:179` and `:183`, replace the row's last sentence:

```text
EN, in place of "The rows on the phone in [Open decisions](architecture.md#open-decisions) of architecture.md are settled before it is built":
Each row on the phone in [Open decisions](architecture.md#open-decisions) of architecture.md is settled at the time the row names, and a row that names none before it is built

KO, in place of "architecture.ko.md의 [결정을 남겨 둔 것](architecture.ko.md#결정을-남겨-둔-것) 가운데 휴대폰에 관한 행은 이것을 만들기 전에 정합니다":
architecture.ko.md의 [결정을 남겨 둔 것](architecture.ko.md#결정을-남겨-둔-것) 가운데 휴대폰에 관한 행은 그 행이 적은 때에 정하고, 때를 적지 않은 행은 이것을 만들기 전에 정합니다
```

```iadd
verdict: fixed 23ca1964
answer: Both `add` operations of milestone 6's row end with the sentence as proposed, in English and in Korean. The scenario *Open decisions* now says each row on the phone is settled at the time it names, or before milestone 6 is built where it names none, so the frame states one reading of the rows' times.
```

### 3. The safeguards behind Q1's and Q2's defaults stand only in records the settle removes, so the documents state the embedded node as decided with nothing that sends anyone to check it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/questions.md:13-14`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/gaps.md:7-8`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:444-459`
evidence: executed `git grep -n -i -E 'App Review|5\.4|TestFlight|terms' -- docs/architecture.md docs/roadmap.md docs/product.md` in the clone after the draft; read `frame/questions.md:13-14`, `gaps.md:7-8`, and the plugin's `skills/settle/SKILL.md` step 6
```

Why it matters: Q1's default rests on "Milestone 6's frame sends its first build to TestFlight's external testing, whose Beta App Review reads it, before the rest of the app is built on the path". Q2's rests on "The owner, or the orchestrator on the owner's word, asks Tailscale before milestone 6's first App Store submission". Both steps stand only in `frame/questions.md` and in the two `gaps.md` rows. The settle closes those rows and `--apply` removes the directory. Step 6 of `skills/settle/SKILL.md` re-homes a row to an issue only where "a record that outlives the settle" rests on its answer, and it says the row's own design and questions are no such record. In the drafted documents the search above finds TestFlight only in milestone 6's row and the platform table, as a channel. No sentence names App Review's reading of guideline 5.4 or Tailscale's terms as pending, and none names the relay path's opening as the answer to either. Milestone 6's framer then reads the embedded node as settled and plans no early TestFlight read and no letter to Tailscale. A refusal would arrive at the first App Store submission, the late point the defaults were written to avoid.

The defaults themselves are safe. The relay path is built in milestone 6 either way, App Review 5.4 binds "Apps offering VPN services" (read on the guidelines page, last updated 2026-10-16), and Tailscale's terms (last updated 2026-08-25) bind each user's own account to "personal use or internal business purposes". So the fix moves where the safeguard is written, and it does not change the choice. One note for the row: Beta App Review is TestFlight's lighter review, so it gives an early reading, and the App Store submission is what settles it.

Add a row to architecture.md *Open decisions* and its twin:

```text
- add
  file: docs/architecture.md
  section: Open decisions
  to: | Whether the iOS app may carry the embedded Tailscale node | As [Connecting from outside](#connecting-from-outside-phones-and-other-machines) states / the relay path opened as the phone's outside path | App Review's reading of guideline 5.4, "Apps offering VPN services", for an app that carries a node for its own traffic alone: read first from milestone 6's first build sent to TestFlight's external testing, before the rest of the app is built on the path, and settled by the first App Store submission. Tailscale's word on an app whose users log in to their own accounts from inside it, asked before that submission. Either answer against the choice opens the relay path, and the row on who runs and pays for a relay is settled then (#707) |
- add
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  to: | iOS 앱이 넣은 Tailscale 노드를 실을 수 있는가 | [밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)가 적은 대로 / 중계 경로를 휴대폰의 바깥 경로로 엶 | 자기 트래픽만을 위해 노드를 싣는 앱을 App Review가 지침 5.4("Apps offering VPN services")로 어떻게 읽는가. 마일스톤 6의 첫 빌드를 TestFlight 외부 테스트에 보내, 앱의 나머지를 그 경로 위에 만들기 전에 먼저 읽고, 첫 App Store 제출로 정합니다. 사용자가 앱 안에서 자기 계정에 로그인하는 앱을 Tailscale이 받아들이는가는 그 제출 전에 묻습니다. 어느 쪽이든 이 선택에 어긋나면 중계 경로를 열고, 중계를 누가 띄우고 누가 비용을 내는지를 그때 정합니다(#707) |
```

The row adds one `|` line to each twin, so the counts `scripts/documents-check.mjs` holds stay equal. The Q1 and Q2 defaults and the two `gaps.md` rows then cite the row by its decision's name.

```iadd
verdict: fixed 23ca1964
answer: The row stands in `## Rule changes` after the row on a notification's body, in both editions, with two changes from the proposal. The early read is #712's, a minimal app that holds the node alone sent to TestFlight's external testing before milestone 6 builds on the path, and no longer milestone 6's first build. The Tailscale clause no longer has anyone ask Tailscale: the owner answered Q2 on 2026-12-03 ("2는 당연히 직접문의하면 안된다하곘지 무료로 대규모를 쓰는건데"), so the row says Owlery stays within Tailscale's terms as *Connecting from outside* states and weighs the path again if Tailscale writes or its terms change. *Connecting from outside*'s rule on the login gained, in both editions, the terms Owlery keeps (each person's own account, no payment on the path, Tailscale's name only where the path and its login are named) and that Owlery asks Tailscale for no permission; the same rule already makes no node ephemeral. `frame/questions.md` Q1's default cites the row and #712, Q2's `Status` carries the owner's answer, and *Grounding*, *Scope* items 5 and 8 and the scenarios *Connection* and *Open decisions* name the row. The drafted architecture twins hold 131 `|` lines each at `23ca1964` (executed). `gaps.md` is the builder's: its Q1 row names milestone 6's first TestFlight build and its Q2 row still has the owner or the orchestrator ask Tailscale before the first App Store submission, which the fold contradicts.
```

### 4. The README's index still says the first version has six milestones once the settle writes seven

```iadd
severity: should
kind: unforeseen defect
location: `README.md:79`, `README.ko.md:79`
evidence: executed `grep -n -E 'six|여섯|milestone|마일스톤' README.md README.ko.md` at the target; read the drafted `docs/roadmap.md:17`
```

Why it matters: `README.md:79` describes docs/roadmap.md as holding "the six milestones of the first version", and `README.ko.md:79` as "첫 버전의 마일스톤 여섯". After the settle, roadmap.md's *Milestones* opens with "built in seven milestones". The settle writes only `docs/`, and its step 10 changes a README copy only where a check fails, and no check reads this count. So the copy stays false after the release. The frame's search for what changes outside `docs/` (`frame/design.md:22`) looked for the platforms, the phone's paths and Codex's milestone, and not for the count, so its plan states that the work changes no file outside its directory (`frame/plan.md`, *Technical context*). The fix is a direct edit that drops the count, which reads true before and after the settle, and the plan's *Technical context* and the phase's *Delivers* cell then name the two README rows (contract rule 19: a count beside a list it does not open goes stale).

```text
README.md:79, in place of "the six milestones of the first version":
the milestones of the first version

README.ko.md:79, in place of "첫 버전의 마일스톤 여섯":
첫 버전의 마일스톤
```

```iadd
verdict: fixed 17b7854b
answer: Applied as written, by a direct edit of both READMEs, which the settle does not write. `README.md:79` now reads "the milestones of the first version" and `README.ko.md:79` "첫 버전의 마일스톤,", so the row names no count and reads true before and after the settle. `node scripts/documents-check.mjs` exited 0 (8 documents, each with its Korean twin). `tests-reading.mjs README.md README.ko.md` printed no test file and exited 0 (run in the scratch clone, because this worktree has no installed packages). The plan's *Technical context* and the phase's *Delivers* cell naming the two README rows are the framer's.
```

### 5. The direct connection measurement asks for the one-way time in English and the round-trip time in Korean

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:400`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:405`
evidence: read `frame/design.md:400`, `frame/design.md:405`
```

Why it matters: the English `to` asks for "the time a message takes each way", the time in each direction. The Korean `to` asks for "메시지가 한 번 오가는 시간", the time of one there-and-back. A one-way time needs the two clocks in step, and a round trip does not, so the two editions send whoever takes the measurement to two different runs. Of the 34 pairs, this is the only one whose statements differ (read pair by pair). The round trip is the one a phone and a desk can time without a shared clock, so the English edition takes it.

```text
frame/design.md:400, in the `to`:
on Korean LTE and 5G, office Wi-Fi and café Wi-Fi, with the round-trip time of a message.
```

```iadd
verdict: fixed 23ca1964
answer: The English `to` of *Measure before building*'s direct connection rate now reads "with the round-trip time of a message", which says what the Korean "메시지가 한 번 오가는 시간" says; the Korean `to` is unchanged.
```

### 6. Milestone 6's row copies how the iPad and iPhone app ships from the platform table, so the two can drift apart

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:179`, `agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/frame/design.md:183`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root <the branch worktree> --worktree`; read `frame/design.md:179`, `:183`, `:303`, `:314`
```

Why it matters: the check printed this notice at the round's target: "this `to` repeats a passage of `docs/architecture.md`: 2 of its runs of 15 words stand there, one of them "testflight, then the app store, on the apple developer account that signs and notarizes the"". It printed the mirror notice at `frame/design.md:303` against `docs/roadmap.md`. The fact is how the second platform ships. Its home is row 2 of *Platforms and their order*, which this design writes at `:303`, and milestone 6's row at `:179` states it again in the same words. The Korean row at `:183` restates `:314` in another word order, which the check's word runs do not catch, and it is the same copy. A later change to how the app ships, such as a move off TestFlight, would rewrite the table and leave the milestone's row standing on the old fact. The milestone's row needs only the step and a link.

```text
frame/design.md:179, in the `to`, in place of "TestFlight, then the App Store, on the Apple Developer account that signs and notarizes the macOS app.":
Its release, as row 2 of [Platforms and their order](architecture.md#platforms-and-their-order) states.

frame/design.md:183, in the `to`, in place of "macOS 앱에 서명하고 공증하는 Apple Developer 계정으로 TestFlight를 거쳐 App Store에 냅니다.":
[플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)의 2행이 적은 대로 냅니다.
```

The done-when cell's "A person installs the app from the App Store" and the sixth done criterion state the outcome a person checks, not the channel's terms, and stay.

```iadd
verdict: fixed 23ca1964
answer: Milestone 6's row now says "Its release, as row 2 of [Platforms and their order](architecture.md#platforms-and-their-order) states." and its Korean edition "[플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)의 2행이 적은 대로 냅니다.", as proposed; the done-when cell and the sixth done criterion stay. Row 2 of *Platforms and their order* is the one place that states how the app ships.
```

## Confirmations

What matched: the phase record's run on the real path reproduces at the target (executed). In a `git clone --no-local` of the branch at `26a9dd57`, `agentic settle --released-at HEAD` exited 0, listed this design's 68 operations, and printed no `from not found` for any of them. `agentic settle --draft --released-at HEAD` exited 0 and printed `placed 140 of 140 operations in docs/`. `node scripts/documents-check.mjs` then exited 0 with `The documents' leg passed: 8 documents, each with its Korean twin.` The dry run's header reads `20 open rows in 9 records` where the phase record quotes `16 open rows in 8 records` at `394c9663`. The difference is this work item's own `gaps.md` rows, which commit `cc0f47d9` added after that run, and it changes nothing a reader does.

What matched: each `to` states what #707's body, its comments of 2026-12-03 and the owner's words quoted in `routing.md` decide (read). These are the order macOS, iPad and iPhone, Android as an APK, the Play Store and Windows, with its grounds; the first goal, with the owner's words; Codex out of milestones 1 and 4 and after the first version beside #709, #112 and #708; and the two paths with no relay of Owlery's. They also state the relay path built and not opened, with its case, one advanced setting and its guards; pairing with a one-time secret and per-device revocation; the replay-protected handshake with no older one accepted; and the push gateway authenticating the daemon by its key with a quota per daemon and the body hidden. The framer's own additions, no log upload, no ephemeral node, and a binding that surfaces the login address, each rest on a source this round opened.

What matched: the *Grounding* rows this round opened support what the frame says of them (read and executed). `tsnet/tsnet.go` at `c277dd17` holds the `Store` comment "Logs will automatically be uploaded to log.tailscale.com". Its `startLogger` returns early only where `!buildfeatures.HasLogTail || testenv.InTest()`, and it falls back to `"tsnet"` "When compiled as a framework (via TailscaleKit in libtailscale)" on iOS. It prints "go to: %s" with the `AuthURL`. The package `logtail` at that commit also has a process-wide `Disable()`, so the plan's "no log upload" has a runtime switch besides the build tag. That widens the means and changes no decision. `tsnet_flutter` 0.6.0 states "No VPN entitlement required", "~23 MB" and "~14 MB" after App Store compression, and an auth key as its only login. libtailscale's Swift README names `browseToURL` "for interactive web-based auth". The pricing page states "Unlimited user devices" and "1,000 mins per month for ephemeral resources". The terms, last updated 2026-08-25, hold "solely for your own personal use or internal business purposes" and "commercially exploit any part of the Services". Guideline 5.4 reads as the frame quotes it, and the page was last updated 2026-10-16. TN3179 states the first-access alert, the waiting connection, and the denial without an alert for a background app whose privilege is undetermined. kb/1638 states DERP's fairness limit. kb/1082 states the ports, "won't be as fast" and "Nodes might lose all contact". kb/1091 states the outage behaviour. The tailscale-rs post of 2026-04-15 names bindings for Python, Elixir and C, calls itself an experimental preview, and reports libtailscale crashing beside a Ruby VM. One citation in a `to` is narrower than its claim: the firewall bullet (`frame/design.md:363`) links kb/1082 for TLS inspection, which kb/1181 states ("will be unable to connect to Tailscale"). A reader who opens kb/1082 for that clause does not find it, and the claim still holds, so it is no finding.

What matched: the Korean `to` of each of the 34 pairs states what its English one states, except the pair finding 5 names (read pair by pair, from the frame and in the drafted twins).

What matched: no other section of `docs/` that the operations leave unchanged contradicts the drafted text, apart from findings 1 and 2 (executed a `git grep` on `iroh|hole punch|webrtc|after the phone|phone app|no mobile|mobile app|android|iphone|ipad|ios|unifiedpush|fcm|apns|tailscale|six milestones|all five|milestones 1 to 5|macos desktop app only|codex` over the drafted `docs/`, `README.md` and `CLAUDE.md`; a sample of words). *Overall layout*'s "Phone app (later)" (`docs/architecture.md:20`), portability rule 1, *Conclusions*' "Owlery provides no login", product.md's "works locally without an account", and the Linux and UnifiedPush bullets read true beside the new text, as `frame/design.md` `## Grounding` says.

What matched: H1 and the plan's *Operational impact* agree. `gh api repos/:owner/:repo/milestones` lists no milestone 6 at the target, which is what the plan expects before the merge (executed). The repository has no pull request template and no contribution guide for `agentic pr-body` to copy.

What matched: the phase record's claim that no case reads the changed documents agrees with `frame/design.md:21` and the phase's `tests-reading.mjs` run. This round did not run it again, because no code path changed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the head. The suite stays `unverified` here, as the phase record labels it | the branch at `26a9dd57` | the orchestrator |
| The *Grounding* rows this round did not open: the Apple Developer Program page, the `tailscale` Dart package 0.9.0, kb/1232, Meraki's client isolation page, TN2277 and the GitHub LICENSE. No promise of the `to` texts rests on one of them alone | `frame/design.md:37-50` | the inspector, where it reads the frame's grounds |
| Whether App Review accepts the embedded node, and Tailscale's word on it (`frame/questions.md` Q1, Q2). Finding 3 asks where the safeguards are written, not their answer | `frame/questions.md:13-14` | a person: the owner |

Nothing is open beyond the findings above. After the fix pass, the next step is a verifying round on its diff. Then come the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `agentic settle --released-at HEAD` in a `git clone --no-local` of the branch at `26a9dd57` | exit 0; 68 operations of this design listed, none `from not found` |
| `agentic settle --draft --released-at HEAD` in the same clone | exit 0; `placed 140 of 140 operations in docs/`; twelve documents of `docs/` modified |
| `node scripts/documents-check.mjs` in the same clone | exit 0; `The documents' leg passed: 8 documents, each with its Korean twin.` |
| `curl` of `tsnet/tsnet.go`, `logpolicy/logpolicy.go` and `logtail/logtail.go` at `c277dd17`, searched with `grep` | the log comment, `startLogger`'s build-feature check, the iOS framework fallback, the `AuthURL` line, and `logtail.Disable()` |
| `curl` of TN3179's JSON, its text searched with Python under `-I` | the first-access alert, the waiting state, and the background denial without an alert |
