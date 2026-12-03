# Design: 1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection

## Grounding

The tree as read at `71503861`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *The first version*, *Goal* and *Milestones* | The goal this work widens and the milestone table it gains a row in (*Scope* items 1 and 2) |
| `docs/roadmap.md` *Releases and the tracker* | A goal's GitHub milestone is named by its goal and holds that goal's issues; work after the first version waits with no milestone until the owner places it. Fixes the name of milestone 6 (H1) and why #112, #708 and #709 take no milestone here |
| `docs/architecture.md` *Platforms and their order*, *Connecting from outside: phones and other machines*, *The phone: the terminal session as a chat*, *Measure before building*, *Open decisions* | The sections *Scope* items 4 to 8 rewrite |
| `docs/architecture.md` *Agent adapters*, *Build order* | The two sentences that place another vendor's adapter and the phone app in time (*Scope* item 3) |
| `docs/product.md` *The phone: the same session as a chat*, *What we deliberately don't do*, *Open decisions* | The three sentences that place the phone after the first version and the Codex pane in milestone 4 (*Scope* item 9) |
| `skills/settle/rule-changes.md` *Rule changes* (the plugin's) | Every change is an operation of `## Rule changes`, with an operation on each `.ko.md` edition in the same design |
| `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* (the plugin's) | Which work item edits the policy root directly; the `chosen` row of `plan.md` on the route through `## Rule changes` stands on it |

Facts the scope, the decisions and the phase stand on:

- **The policy root has no index.** `ls docs` at `71503861` lists seven documents and their `.ko.md` editions and no `README.md` (executed). Each `file:` below is picked from that listing, and `agentic fold`'s index check refuses nothing where no index stands (`skills/settle/rule-changes.md` *The index*, read).
- **The documents' leg of the broad gate holds every `docs/*.md` to its `.ko.md` twin by the count of lines that open with `#` and with `|`** (`scripts/documents-check.mjs`, read). Every operation below that adds or removes a heading or a table row does the same on the twin, so the settle's write keeps the counts equal.
- **No case of the suite reads `docs/roadmap.md`, `docs/architecture.md` or `docs/product.md`.** `scripts/suite-reads.mjs` `SUITE_READERS` names `docs/design.md` and its twin and two files of `agentory/` alone (read). The one `check:` line inside a section this work changes is `check: apps/desktop/test/package.test.ts` under *Platforms and their order*, which holds the `.dmg` paragraph, and no operation below touches that paragraph (read).
- **Nothing outside `docs/` states the order of platforms, the phone's paths or Codex's milestone.** `git grep -n -i -E 'android|iphone|ipad|iroh|tailscale|unifiedpush|phone app|after the phone|...'` over the tree outside `docs/` and `agentory/threads/` at `71503861` printed lines of `pnpm-lock.yaml` alone, each a platform tag of a build dependency (executed). Code comments cite *The phone: the terminal session as a chat* by its heading (`apps/desktop/src/daemon/hooks.ts`, `apps/desktop/src/shared/appearance.ts`, read), and no operation below changes a heading.
- **Inside `docs/`, the places that state what this work changes** were found by `git grep -n -i -E 'iroh|relay|android|iphone|ipad|\bios\b|mobile|tailscale|apns|push gateway|unifiedpush|codex|gemini|phone app|hole punch|milestone 4|first version is the macOS' -- docs/*.md README.md CLAUDE.md ':!docs/*.ko.md'` at `71503861` (executed), and the Korean editions were read section by section. The search is a sample of the words. Each printed line is an operation below, or holds as it stands for the reason given here:
  - `docs/architecture.md` *Overall layout*: the diagram's "Phone app (later)" stays true, since the phone app comes after the desk, in milestone 6.
  - `docs/architecture.md` *Rules that keep it portable* rule 1, "The mobile UI uses the same protocol", holds.
  - `docs/architecture.md` *What each session loads* and `docs/product.md` *Foundation*: a pane runs Codex CLI or another CLI as it is, and name no milestone.
  - `docs/architecture.md` *Measure before building*, "Usage limit values ... Also check whether Codex has similar values": a measurement for the Codex pane, which no milestone places.
  - `docs/roadmap.md` *Why this order* ground 4 and the rejected order, and *Open decisions* "The light editor": they name milestone 4 for what stays in it.
  - `docs/architecture.md` *License and code from other projects*, *Authentication of the Claude adapter* and *Options for launching Claude Code*: lines that matched a word of the search and state nothing of the phone, the platforms or Codex's milestone.
- **`docs/architecture.md` *Agent adapters* also carries an operation of the unsettled design `agentory/threads/1796198833-a-role-sessions-file-tool-read-waits-for-a-real-run/frame/design.md`, on the paragraph of `pnpm run role:refusal`** (read). This work changes another sentence of that section, so the settle writes both in merge order and neither `from` holds the other's text.
- **`README.md` and `README.ko.md` count the first version's milestones in their row of `docs/roadmap.md`**, "the six milestones of the first version" and "첫 버전의 마일스톤 여섯" (read; round 1 finding 4 found them, which the search above did not, since it looked for the platforms, the phone's paths and Codex's milestone and not for the count). The settle writes `docs/` alone, so *Scope* item 11 edits the two rows directly.
- **The tracker as read on 2026-12-03**: `gh api repos/:owner/:repo/milestones` listed `milestone 3` to `milestone 5`, the goals' milestones, `release: 0.3.2` and `release: 0.3.3`, and no milestone of an iPad or iPhone app (executed). #112, #708 and #709 stand open with no milestone, and no open issue names the phone app (`gh issue list --search 'phone OR mobile OR iOS OR iPhone OR relay OR push'`, executed).

**The re-weighing of the same local network and embedded Tailscale, against sources, 2026-12-03.** The owner asked for it ("LAN이나 Tailscale 조합도 다시한번 검토하고", quoted in `routing.md`). A research agent of this framing opened the sources marked `agent`, and the framer opened those marked `framer`, again or for the first time, on 2026-12-03. Each row gives what the source says and what it does to the choice.

| Question | What the source says | Source | Opened by | Bears on the choice |
|---|---|---|---|---|
| Does `tsnet` run in an iOS app without a VPN entitlement | `tsnet` "uses a userspace TCP/IP networking stack". Its source falls back where it is "compiled as a framework (via TailscaleKit in libtailscale)" on iOS. `tsnet_flutter` 0.6.0: "No special entitlements or permissions needed. No VPN entitlement required"; the `tailscale` Dart package 0.9.0: "Userspace tsnet, no VPN entitlement" | tailscale.com/kb/1244/tsnet; `tsnet/tsnet.go` of tailscale/tailscale at `c277dd17` (fetched with `curl` and searched, executed); pub.dev/packages/tsnet_flutter; pub.dev/packages/tailscale | framer (source, `tsnet_flutter`), agent (the rest) | Supports. Two community wrappers state it; nobody in this work built one |
| What it costs the iOS app | `tsnet_flutter`: iOS device "~23 MB", "After App Store compression: ~14 MB". Neither wrapper states background behaviour. Apple's TN2277: "When the app is suspended, no code within the app's process executes", and the system may close a suspended app's sockets | pub.dev/packages/tsnet_flutter; developer.apple.com/library/archive/technotes/tn2277 | framer (size), agent (TN2277) | Supports, with its known cost: the connection ends in the background, so the APNs gateway stays (*Scope* item 6) |
| Does App Review accept it | Guideline 5.4: "Apps offering VPN services must utilize the NEVPNManager API and may only be offered by developers enrolled as an organization" (page last updated 2026-10-16). No source found on an app that carries a userspace node for its own traffic alone, and no report of such an app passing or failing review | developer.apple.com/app-store/review/guidelines/ | framer | Unsettled: the text names apps "offering VPN services", which this app does not offer, and no source confirms that reading. `frame/questions.md` Q1, whose early check #712 holds |
| How a person logs in from inside the app | `tsnet` starts an interactive login where the node `NeedsLogin`, and prints "go to: <AuthURL>" to `UserLogf`, which carries "the AuthURL for login". libtailscale's Swift README: watch the IPN bus's `browseToURL` for "interactive web-based sign-in". `tsnet_flutter` takes an auth key alone | `tsnet/tsnet.go` (executed); github.com/tailscale/libtailscale/tree/main/swift; pub.dev/packages/tsnet_flutter | framer (source, `tsnet_flutter`), agent (libtailscale) | Supports, with one correction to #707's comment: the wrapper it names cannot log a person in, so the app's binding is one that surfaces the login address. Which one, libtailscale's C interface or its TailscaleKit, #712 names with its run |
| May an open-source app embed it for its users' own accounts | Tailscale's terms (last updated 2026-08-25) grant use "solely for your own personal use or internal business purposes", and forbid to "commercially exploit any part of the Services". The code is BSD-3-Clause, whose third clause forbids using the holder's name "to endorse or promote products derived from this software". Tailscale's blog of 2026-04-15: "We're building a Rust library version of Tailscale to help more developers bring Tailscale into their applications". No trademark guideline found | tailscale.com/terms; github.com/tailscale/tailscale LICENSE; tailscale.com/blog/tailscale-rs-rust-tsnet-library-preview; tailscale.com/legal | framer (terms), agent (the rest) | Supports, with a residue: nothing forbids it and Tailscale invites embedding, but no text states that a third party's app may sign its users in. `frame/questions.md` Q2, which the owner answered on 2026-12-03: Owlery asks Tailscale for no permission and stays within the terms |
| The free plan's limits | Personal: "Up to 6 users", "Unlimited user devices", "1,000 mins per month for ephemeral resources"; "A user device is simply anything that is not tagged as a resource!" | tailscale.com/pricing | framer | Supports: a phone and a desk are user devices, without limit, where neither node is ephemeral |
| DERP's limits | "DERP servers also limit throughput to ensure fairness between everyone using the DERP server"; "All tailnet connects start using a relayed connection and transition to a direct connection (if one is possible)". No figure is published | tailscale.com/kb/1638/poor-performance-tailnet; tailscale.com/kb/1232/derp-servers | framer (kb/1638), agent (kb/1232) | Supports: a chat's text is small beside a fair share; the measurement of *Scope* item 7 reads the rate |
| What the daemon needs | No official Node binding. libtailscale "is a C library that embeds Tailscale into a process", with Swift, Python and Ruby bindings; the tailscale-rs preview names bindings for Python, Elixir and C, calls itself experimental, and says libtailscale conflicts with other language runtimes in one process | github.com/tailscale/libtailscale; the tailscale-rs blog above | agent | Supports a helper process beside the Node daemon, over an in-process binding (`plan.md` *Alternatives considered*) |
| Log upload | `tsnet`'s `Store` comment: "Logs will automatically be uploaded to log.tailscale.com", and the server starts that uploader unless the build leaves the log feature out | `tsnet/tsnet.go` at `c277dd17` (executed) | framer | Changes the plan: the embedded nodes upload no logs (*Scope* item 6) |
| iOS local network permission | TN3179: "The first time a program accesses the local network, the system displays an alert"; an outgoing TCP connection triggers it; a denied connection "enters the waiting state" with `localNetworkDenied`; an app in the background whose privilege is undetermined is denied without the alert | developer.apple.com TN3179 (its JSON endpoint) | agent | Supports, with a cost the documents state: the LAN path asks once, and is the person's to refuse |
| Wi-Fi client isolation | "Wireless Client Isolation is a security feature that prevents wireless clients from communicating with one another" | documentation.meraki.com, Wireless Client Isolation | agent | Supports, with a cost: the LAN path is sure at home, and Tailscale carries the rest |
| Networks that block Tailscale | Needs TCP 443 out, UDP from 41641 and UDP to 3478. Where UDP is blocked traffic still flows relayed and "won't be as fast"; where DERP is blocked "Nodes might lose all contact". A firewall's TLS inspection of the control plane leaves nodes "unable to connect to Tailscale" | tailscale.com/kb/1082/firewall-ports; tailscale.com/kb/1181/firewalls | framer (kb/1082), agent (kb/1181) | Confirms #707's cost: such a network leaves no outside path, which the relay path, built and not opened, is ready for |
| The coordination server down | "Devices can continue to communicate with each other until one of the device's keys expires"; "New users and devices cannot be added to the network" | tailscale.com/kb/1091 | framer | Supports: a paired phone keeps its path through an outage; a first login waits |
| One account ships both apps | Apple Developer Program: "The App Store makes it easy for over a billion customers on iPhone, iPad, Mac ... to discover and download your apps", and membership generates "the certificates and profiles required to sign your apps and enable features like push notifications" | developer.apple.com/programs/whats-included/ | framer | Supports the ground of the order (*Scope* item 4) |

**Outcome of the re-weighing: no source contradicts the choice, and two leave a residue.** The choice is written as decided, with the relay path built and not opened as the fallback where either residue goes against it: App Review's reading of guideline 5.4 (Q1, checked early by #712), and Tailscale's terms (Q2, which the owner answered on 2026-12-03: Owlery stays within them and asks Tailscale for no permission). The documents keep both where the settle leaves them, in the row of *Open decisions* on whether the iOS app may carry the embedded node, and in the rule on the login. The re-weighing changed the plan in three places: the embedded nodes upload no logs, the app's binding is one that surfaces the login address, and neither node is ephemeral.

Orca's and Paseo's connections are cited from #707's comments of 2026-12-03, and no other text of the ignored research document behind them is carried here.

## Scope

In. Items 1 to 9 are written as operations of `## Rule changes` below, in English and in the `.ko.md` edition, and items 10 and 11 are acts of their own:

1. **`docs/roadmap.md` *Goal*:** the first version is the macOS app and the iPad and iPhone app, and Android, Windows and agents other than Claude extend it afterwards, with the owner's words of 2026-12-03 (scenario *First goal*).
2. **`docs/roadmap.md` *Milestones*, *Why this order*, *Releases and the tracker*, *Done criteria*, *After the first version*:** seven milestones; milestone 6, the iPad and iPhone app, after milestone 5, with the check of the done criteria moved to it; milestones 1 and 4 no longer holding a Codex pane; a sixth done criterion; the goals' milestone table naming `milestone 6: the iPad and iPhone app` (H1); *After the first version* naming Android, Windows, the agent adapters and the opening of the relay path (scenarios *Milestone 6*, *Codex out of milestone 4*, *After the first version*).
3. **`docs/architecture.md` *Agent adapters* and *Build order*:** another vendor's adapter comes after the first version (#709), and the phone app no longer stands after it (scenario *Codex out of milestone 4*).
4. **`docs/architecture.md` *Platforms and their order*:** the order macOS, iPad and iPhone, Android as an APK, Android on the Play Store, Windows, with the grounds of the second place, and the push step of Android's release rewritten against the APNs gateway (scenario *Platforms*).
5. **`docs/architecture.md` *Connecting from outside: phones and other machines*:** its intro and its rules rewritten: the same local network and embedded Tailscale for the first version; the login once into the person's own tailnet, within Tailscale's terms and with no permission asked of Tailscale; the daemon's helper; one protocol encrypted end to end on every path; device identity and revocation of one device; the local network permission and client isolation; a network that blocks Tailscale; the relay path built and not opened; hole punching no goal of its own (scenario *Connection*).
6. **The same section's rules on the push gateway and the logs:** the APNs push gateway as the one server Owlery runs, with bodies hidden by default, and no log upload from the embedded nodes (scenario *Push and logs*).
7. **`docs/architecture.md` *Measure before building*:** the direct connection rate measured for the embedded node; the permission hook's wait measured for Claude Code first; a new measurement of what embedding Tailscale costs (scenario *Measurements*).
8. **`docs/architecture.md` *The phone: the terminal session as a chat* and *Open decisions*:** the phone draws as a chat the sessions of a CLI whose hooks Owlery has read, Claude Code's in the first version, and shows any other as its terminal; Codex's sources checked with the Codex pane after the first version; the rows on the relay path's server, on who runs and pays for a relay, on a notification's body, and on whether the iOS app may carry the embedded node (App Review through #712, and Tailscale's terms); the Codex row no longer naming milestone 4 (scenarios *Open decisions*, *Codex out of milestone 4*).
9. **`docs/product.md` *The phone: the same session as a chat*, *What we deliberately don't do*, *Open decisions*:** the phone is in the first version on the iPad and iPhone, and draws as a chat the sessions of an agent whose hooks Owlery has read; the first version has no Android or Windows app; the Codex pane comes after the first version (scenario *Product*).
10. **H1's milestone on GitHub**, which the orchestrator opens (scenario *Milestone 6*).
11. **`README.md` and `README.ko.md`, their row of `docs/roadmap.md` in the documents' list:** "the milestones of the first version" and "첫 버전의 마일스톤", with no count, which reads true before and after the settle. A direct edit, since the settle writes `docs/` alone (scenario *Milestone 6*).

Out, and why:

- **Any code, case or server of the phone, the relay or the gateway.** This work states the plan in the policy documents; milestone 6 builds it.
- **What a general adapter is.** #709 states it in *Agent adapters* through its own `## Rule changes`; this work moves only the sentence that places it in time.
- **The steps of Android's release.** They keep their grounds one place later, as #707's body asks.
- **A direct edit of `docs/`.** The settle writes these operations, on the grounds `plan.md` *Alternatives considered* gives.
- **A milestone for #112, #708 and #709.** `docs/roadmap.md` *Releases and the tracker* leaves work after the first version with no milestone until the owner places it.
- **The *Overall layout* diagram, the rows on the phone in *Open decisions* that stay open, and the other lines `## Grounding` names as holding.**

## User scenarios & acceptance *(mandatory)*

No case of the suite reads these documents, and no section changed here carries a `check:` line on what changes (`## Grounding`). Every row is therefore held by the settle's reader, which lists each operation under its section with whether its `from` is found, by the documents' leg of the broad gate, which holds the twins' counts once the settle writes them, and by review, which reads each `to`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| First goal | Given the settle has written this design, when a person reads `docs/roadmap.md` *Goal*, then it states the first version as the macOS app and the iPad and iPhone app, and Android, Windows and agents other than Claude after it, with the owner's words and their date; the `.ko.md` edition says the same | `agentic settle --released-at HEAD` lists both operations with `from` found; review reads both `to` |
| Milestone 6 | Given the same, when a person reads *Milestones*, then it names seven milestones, row 6 is the iPad and iPhone app after row 5, and row 6, not row 5, carries the check of the done criteria; *Done criteria* holds six rows; *Releases and the tracker* names `milestone 6: the iPad and iPhone app`, and the GitHub milestone of that title stands open; `README.md` and `README.ko.md` name the first version's milestones with no count | The dry run as above; `node scripts/documents-check.mjs` exits 0 in a clone where `agentic settle --draft` wrote every operation; `gh api repos/:owner/:repo/milestones` lists the title once the orchestrator opens it (H1); review reads the two README rows |
| Codex out of milestone 4 | Given the same, when a person reads milestones 1 and 4, *Agent adapters*, *Build order*, *The phone: the terminal session as a chat* and the two *Open decisions* rows, then none places a Codex pane or another vendor's adapter in milestone 4 or after the phone app, and each places it after the first version; and the opening sentences of both phone sections, in `docs/architecture.md` and `docs/product.md`, say the phone draws as a chat only the sessions of a CLI whose hooks Owlery has read, Claude Code's in the first version, and shows any other as its terminal | The dry run; review |
| After the first version | Given the same, when a person reads *After the first version*, then it names Android, Windows, the agent adapters (#709, #112, #708), *Build order* and the opening of the relay path, and no longer the phone or an order of the phone before the adapters | The dry run; review |
| Platforms | Given the same, when a person reads *Platforms and their order*, then the table reads macOS, iPad and iPhone, Android, Android on the Play Store, Windows, and the grounds of the second place name the one Apple Developer account, the iPad the owner tests on and the owner's words; the push step of Android names the gateway that holds Apple's key | The dry run; review; the twins' `|` counts by the documents' leg |
| Connection | Given the same, when a person reads *Connecting from outside*, then it states the two paths of the first version, that Owlery runs no relay, the login once into the person's own tailnet within Tailscale's terms, with no permission asked of Tailscale and the path weighed again if Tailscale writes or its terms change, the helper beside the daemon, one protocol encrypted end to end on every path, pairing with an identity per device and revocation of one, the local network permission and client isolation, a network that blocks Tailscale, the relay path built and not opened with its case, its one setting and its guards, and hole punching as no goal of its own; and it no longer states iroh first or a direct path first | The dry run; review against this design's `## Grounding` |
| Push and logs | Given the same, when a person reads the same section, then the APNs gateway is the one server Owlery runs, authenticates the daemon by its key with no account, keeps a quota per daemon and hides a notification's body by default; and the embedded nodes upload no logs to Tailscale | The dry run; review |
| Measurements | Given the same, when a person reads *Measure before building*, then the direct connection rate is the embedded node's, the permission hook's wait is measured for Claude Code first, and what embedding Tailscale costs is a measurement of its own | The dry run; review |
| Open decisions | Given the same, when a person reads *Open decisions* of `docs/architecture.md`, then the connection library row is the relay path's server, three rows ask who runs and pays for a relay should it open, how a notification's body is kept, and whether the iOS app may carry the embedded node, the last naming #712's early TestFlight read and the relay path's opening as the answer against the choice, and each row on the phone is settled at the time it names, or before milestone 6 is built where it names none | The dry run; review; the twins' `|` counts by the documents' leg |
| Product | Given the same, when a person reads `docs/product.md`, then the phone is the iPad and iPhone app in the first version and Android after it, *What we deliberately don't do* names Android and Windows and no missing mobile app, and the records row names the Codex pane after the first version | The dry run; review |
| A section another design changed first | Given the settle runs after another design of the release changed one of these sections, when it reads this design's `from`, then a `from` the section no longer holds is reported by the dry run as history, and the settling session writes the section as the latest decision | The dry run's `from` found or not found, per operation |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The GitHub milestone of the iPad and iPhone app is titled exactly `milestone 6: the iPad and iPhone app`, and its description says what the row of *Releases and the tracker* says: row 6 of *Milestones*, and the check of the first version's done criteria. It opens when this work's pull request merges | The orchestrator, which opens it on GitHub; the settle, whose row in *Releases and the tracker* names it |

## Rule changes

- change
  file: docs/roadmap.md
  section: Goal
  from: **A person works at the desk in Owlery all day, and every PR goes out with a cleared inspection.**
  to: **A person works at the desk in Owlery all day, follows and answers the same sessions from an iPad or an iPhone away from it, and every PR goes out with a cleared inspection.**
- change
  file: docs/roadmap.ko.md
  section: 목표
  from: **사람이 하루 종일 책상에서 Owlery로 일하고, 모든 PR이 검수에 합격하고 나갑니다.**
  to: **사람이 하루 종일 책상에서 Owlery로 일하고, 자리를 떠나서는 같은 세션을 iPad나 iPhone에서 따라가며 답하고, 모든 PR이 검수에 합격하고 나갑니다.**
- change
  file: docs/roadmap.md
  section: Goal
  from: The first version is the macOS desktop app only ([Platforms and their order](architecture.md#platforms-and-their-order)).
  to: The first version is the macOS desktop app and the iPad and iPhone app ([Platforms and their order](architecture.md#platforms-and-their-order)). Android, Windows and the agents other than Claude extend that product afterwards ([After the first version](#after-the-first-version)). The owner set this on 2026-12-03: "단기목표는 2번까지를 일차로 잡자 나머지는 하나의 완성된 product뒤에서 확장해도되는개념이니까".
- change
  file: docs/roadmap.ko.md
  section: 목표
  from: 첫 버전은 macOS 데스크톱 앱 하나만 만듭니다([플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)).
  to: 첫 버전은 macOS 데스크톱 앱과 iPad·iPhone 앱을 만듭니다([플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)). 안드로이드, 윈도우, Claude 말고 다른 에이전트는 그 제품 뒤에서 넓힙니다([첫 버전 다음](#첫-버전-다음)). 저장소 소유자가 2026-12-03에 이렇게 정했습니다. "단기목표는 2번까지를 일차로 잡자 나머지는 하나의 완성된 product뒤에서 확장해도되는개념이니까".
- change
  file: docs/roadmap.md
  section: Milestones
  from: The first version is built in six milestones, in this order: milestones 1 to 5, and between milestones 3 and 4 the milestone `workflows: a person's own, and shared`, which issue #324 added on 2026-11-28 and which takes no number, so milestones 4 and 5 keep theirs.
  to: The first version is built in seven milestones, in this order: milestones 1 to 6, and between milestones 3 and 4 the milestone `workflows: a person's own, and shared`, which issue #324 added on 2026-11-28 and which takes no number, so the milestones after it keep theirs.
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 첫 버전은 마일스톤 여섯으로, 아래 순서대로 만듭니다. 마일스톤 1부터 5까지, 그리고 마일스톤 3과 4 사이의 마일스톤 `workflows: a person's own, and shared`입니다. 이 마일스톤은 이슈 #324가 2026-11-28에 더했고 번호를 받지 않으므로, 마일스톤 4와 5는 번호를 그대로 지닙니다.
  to: 첫 버전은 마일스톤 일곱으로, 아래 순서대로 만듭니다. 마일스톤 1부터 6까지, 그리고 마일스톤 3과 4 사이의 마일스톤 `workflows: a person's own, and shared`입니다. 이 마일스톤은 이슈 #324가 2026-11-28에 더했고 번호를 받지 않으므로, 그 뒤의 마일스톤은 번호를 그대로 지닙니다.
- change
  file: docs/roadmap.md
  section: Milestones
  from: The Korean input regression test passes. A Codex session is milestone 4's: the owner took it out of this milestone on 2026-11-19
  to: The Korean input regression test passes
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 한글 입력 회귀 테스트가 통과합니다. Codex 세션은 마일스톤 4에서 다룹니다. 저장소 소유자가 2026-11-19에 이 마일스톤에서 뺐습니다
  to: 한글 입력 회귀 테스트가 통과합니다
- change
  file: docs/roadmap.md
  section: Milestones
  from: after a reboot as well. A Codex session in a terminal pane, with its line in the inbox, which moved here from milestone 1. A diff view
  to: after a reboot as well. A diff view
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 재부팅 뒤에도 이어 갑니다. 터미널 칸에서 도는 Codex 세션과 작업함의 그 줄. 마일스톤 1에서 이리로 옮겼습니다. diff 보기
  to: 재부팅 뒤에도 이어 갑니다. diff 보기
- change
  file: docs/roadmap.md
  section: Milestones
  from: a session from before the reboot resumes. A person works on a work item in a terminal pane with Codex, and the inbox shows that session on the work item's line. A person stages
  to: a session from before the reboot resumes. A person stages
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 재부팅 전의 세션이 이어집니다. 사람이 작업을 터미널 칸에서 Codex로 진행하고, 작업함의 그 작업 줄에 그 세션이 보입니다. 사람이 hunk
  to: 재부팅 전의 세션이 이어집니다. 사람이 hunk
- change
  file: docs/roadmap.md
  section: Milestones
  from: The measurements of the reference scenes and the ledger are public. Each of the [done criteria](#done-criteria) of the first version holds
  to: The measurements of the reference scenes and the ledger are public
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 기준 장면을 잰 값과 장부가 공개되어 있습니다. 첫 버전의 [완료 기준](#완료-기준)이 하나하나 성립합니다
  to: 기준 장면을 잰 값과 장부가 공개되어 있습니다
- add
  file: docs/roadmap.md
  section: Milestones
  to: | 6. The iPad and iPhone app | The app of [The phone: the same session as a chat](product.md#the-phone-the-same-session-as-a-chat) for the iPad and the iPhone. Each session the desk runs, as a chat where its CLI's hooks have been read and as its terminal otherwise, with the answer to a permission request, a reply and a stop. The inbox, the question batch and the inspection, read from the same records as the desk. Pairing with the desk by a QR code, each paired device with an identity of its own that the desk revokes alone. The two paths of [Connecting from outside](architecture.md#connecting-from-outside-phones-and-other-machines), the same local network and Tailscale embedded in the app, and the relay path built beside them and not opened. The push gateway for Apple's push service, with each notification's body hidden. Its release, as row 2 of [Platforms and their order](architecture.md#platforms-and-their-order) states. Each row on the phone in [Open decisions](architecture.md#open-decisions) of architecture.md is settled at the time the row names, and a row that names none before it is built | A person pairs an iPad with the desk by a QR code, and from it follows a Claude Code session as a chat, answers its permission request and stops it, at home over the local network and away over Tailscale. With the app closed, a session that waits brings a notification that does not show the session's text. A device the person removes on the desk no longer connects, and the other paired devices still do. The suite's case of the relay path passes. A person installs the app from the App Store. Each of the [done criteria](#done-criteria) of the first version holds |
- add
  file: docs/roadmap.ko.md
  section: 마일스톤
  to: | 6. iPad·iPhone 앱 | iPad와 iPhone을 위한 [휴대폰: 같은 세션을 채팅 모양으로](product.ko.md#휴대폰-같은-세션을-채팅-모양으로)의 앱. 책상이 돌리는 세션마다, 그 CLI의 훅을 읽어 둔 것은 채팅 모양으로, 아닌 것은 그 터미널로 보여 주고, 권한 요청에 답하기, 답장, 멈추기를 합니다. 작업함, 질문 묶음, 검수도 책상과 같은 기록에서 읽어 보여 줍니다. QR 코드로 책상과 짝짓기. 짝지은 기기마다 자기 신원이 있고, 책상은 그 기기 하나만 철회합니다. [밖에서 붙기](architecture.ko.md#밖에서-붙기-휴대폰과-다른-컴퓨터)의 두 경로인 같은 로컬 네트워크와 앱에 넣은 Tailscale, 그리고 그 곁에 만들어 두되 열지 않는 중계 경로. Apple 푸시 서비스로 보내는 푸시 서버. 알림마다 본문을 가립니다. [플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)의 2행이 적은 대로 냅니다. architecture.ko.md의 [결정을 남겨 둔 것](architecture.ko.md#결정을-남겨-둔-것) 가운데 휴대폰에 관한 행은 그 행이 적은 때에 정하고, 때를 적지 않은 행은 이것을 만들기 전에 정합니다 | 사람이 QR 코드로 iPad를 책상과 짝짓고, 집에서는 로컬 네트워크로, 밖에서는 Tailscale로, 거기서 Claude Code 세션을 채팅 모양으로 따라가고 그 권한 요청에 답하고 세션을 멈춥니다. 앱이 닫혀 있을 때 세션이 기다리면 알림이 오고, 그 알림은 세션의 글을 보여 주지 않습니다. 사람이 책상에서 지운 기기는 더는 붙지 못하고, 짝지은 다른 기기는 그대로 붙습니다. 중계 경로를 지키는 테스트 케이스가 통과합니다. 사람이 App Store에서 앱을 설치합니다. 첫 버전의 [완료 기준](#완료-기준)이 하나하나 성립합니다 |
- add
  file: docs/roadmap.md
  section: Why this order
  to: **Milestone 6, the iPad and iPhone app, comes after milestone 5.** The phone shows what milestones 1 to 5 build: each session's state, the question batch, the inspection, and what comes back after the PR. A phone app built before them would be built again as each arrives. Until then the daemon's protocol is kept open to it ([The phone: the terminal session as a chat](architecture.md#the-phone-the-terminal-session-as-a-chat)). Why the iPad and iPhone come before Android stands in [Platforms and their order](architecture.md#platforms-and-their-order). Issue #707 placed the milestone so on 2026-12-03, on the owner's words that [Goal](#goal) quotes.
- add
  file: docs/roadmap.ko.md
  section: 이 순서인 까닭
  to: **마일스톤 6인 iPad·iPhone 앱은 마일스톤 5 뒤에 옵니다.** 휴대폰은 마일스톤 1부터 5까지가 만드는 것을 보여 줍니다. 세션마다의 상태, 질문 묶음, 검수, 그리고 PR 뒤에 돌아오는 것입니다. 그보다 먼저 만든 휴대폰 앱은 그것들이 하나씩 올 때마다 다시 만들게 됩니다. 그때까지 데몬의 프로토콜은 휴대폰에 열어 둡니다([휴대폰: 터미널 세션을 채팅 모양으로](architecture.ko.md#휴대폰-터미널-세션을-채팅-모양으로)). iPad와 iPhone이 안드로이드보다 앞서는 까닭은 [플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)에 있습니다. 이슈 #707이 2026-12-03에, [목표](#목표)가 옮긴 저장소 소유자의 말에 따라 이 마일스톤을 이 자리에 두었습니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: The table states no order of work beyond the one [Why this order](#why-this-order) gives milestones 1 to 5 and the milestone between milestones 3 and 4.
  to: The table states no order of work beyond the one [Why this order](#why-this-order) gives milestones 1 to 6 and the milestone between milestones 3 and 4.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 이 표의 순서는 [이 순서인 까닭](#이-순서인-까닭)이 마일스톤 1부터 5까지와 마일스톤 3과 4 사이의 마일스톤에 매기는 순서 말고는 일의 순서를 말하지 않습니다.
  to: 이 표의 순서는 [이 순서인 까닭](#이-순서인-까닭)이 마일스톤 1부터 6까지와 마일스톤 3과 4 사이의 마일스톤에 매기는 순서 말고는 일의 순서를 말하지 않습니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: | `milestone 5: after the PR, and limits` | Row 5 of [Milestones](#milestones), and the check of the first version's [done criteria](#done-criteria) |
  to: | `milestone 5: after the PR, and limits` | Row 5 of [Milestones](#milestones) |
    | `milestone 6: the iPad and iPhone app` | Row 6 of [Milestones](#milestones), and the check of the first version's [done criteria](#done-criteria) |
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: | `milestone 5: after the PR, and limits` | [마일스톤](#마일스톤) 표의 5행, 그리고 첫 버전의 [완료 기준](#완료-기준)을 확인하는 일 |
  to: | `milestone 5: after the PR, and limits` | [마일스톤](#마일스톤) 표의 5행 |
    | `milestone 6: the iPad and iPhone app` | [마일스톤](#마일스톤) 표의 6행, 그리고 첫 버전의 [완료 기준](#완료-기준)을 확인하는 일 |
- change
  file: docs/roadmap.md
  section: Done criteria
  from: The first version is done when all five hold.
  to: The first version is done when all six hold.
- change
  file: docs/roadmap.ko.md
  section: 완료 기준
  from: 아래 다섯이 모두 성립하면 첫 버전이 끝난 것입니다.
  to: 아래 여섯이 모두 성립하면 첫 버전이 끝난 것입니다.
- add
  file: docs/roadmap.md
  section: Done criteria
  to: | The iPad and iPhone app is on the App Store | Install it from the App Store on an iPad or an iPhone, pair it with the desk, and from it follow a session as a chat and answer its permission request ([Milestones](#milestones)) |
- add
  file: docs/roadmap.ko.md
  section: 완료 기준
  to: | iPad·iPhone 앱이 App Store에 있습니다 | iPad나 iPhone에 App Store에서 설치하고 책상과 짝지은 뒤, 거기서 세션을 채팅 모양으로 따라가고 그 권한 요청에 답합니다([마일스톤](#마일스톤)) |
- change
  file: docs/roadmap.md
  section: After the first version
  from: The committed documents place later work in these sections, the phone before the agent adapters.
  to: Android, Windows and the agents other than Claude extend the first version's product, in an order not decided yet. The committed documents place later work in these sections.
- change
  file: docs/roadmap.ko.md
  section: 첫 버전 다음
  from: 커밋된 문서들은 뒤의 일을 아래 절에 두고 있고, 휴대폰이 에이전트 어댑터보다 먼저입니다.
  to: 안드로이드, 윈도우, Claude 말고 다른 에이전트가 첫 버전의 제품을 넓히고, 그 사이의 순서는 아직 정하지 않았습니다. 커밋된 문서들은 뒤의 일을 아래 절에 두고 있습니다.
- change
  file: docs/roadmap.md
  section: After the first version
  from: - [The phone: the same session as a chat](product.md#the-phone-the-same-session-as-a-chat) in product.md
    - [Agent adapters](architecture.md#agent-adapters) in architecture.md
    - [Build order](architecture.md#build-order) in architecture.md
    - [Platforms and their order](architecture.md#platforms-and-their-order) in architecture.md
    - The rows on the phone in [Open decisions](architecture.md#open-decisions) in architecture.md, which are settled before the phone app is built
  to: - [Platforms and their order](architecture.md#platforms-and-their-order) in architecture.md: the Android app, first as an APK and then on the Play Store, and the Windows app
    - [Agent adapters](architecture.md#agent-adapters) in architecture.md: the adapter that reaches Codex, Gemini and local models for role sessions (#709), on which a Codex pane (#112) and Gemini (#708) stand
    - [Build order](architecture.md#build-order) in architecture.md
    - Opening the relay path of [Connecting from outside](architecture.md#connecting-from-outside-phones-and-other-machines) in architecture.md, once the row of [Open decisions](architecture.md#open-decisions) on who runs and pays for a relay is settled
- change
  file: docs/roadmap.ko.md
  section: 첫 버전 다음
  from: - product.ko.md의 [휴대폰: 같은 세션을 채팅 모양으로](product.ko.md#휴대폰-같은-세션을-채팅-모양으로)
    - architecture.ko.md의 [에이전트 어댑터](architecture.ko.md#에이전트-어댑터)
    - architecture.ko.md의 [만드는 순서](architecture.ko.md#만드는-순서)
    - architecture.ko.md의 [플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)
    - architecture.ko.md의 [결정을 남겨 둔 것](architecture.ko.md#결정을-남겨-둔-것) 가운데 휴대폰에 관한 행. 휴대폰 앱을 만들기 전에 정합니다
  to: - architecture.ko.md의 [플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서). 먼저 APK로, 그다음 Play 스토어로 내는 안드로이드 앱과 윈도우 앱
    - architecture.ko.md의 [에이전트 어댑터](architecture.ko.md#에이전트-어댑터). 역할 세션을 위해 Codex, Gemini, 로컬 모델에 닿는 어댑터(#709)와, 그 위에 서는 Codex 칸(#112)과 Gemini(#708)
    - architecture.ko.md의 [만드는 순서](architecture.ko.md#만드는-순서)
    - architecture.ko.md의 [밖에서 붙기](architecture.ko.md#밖에서-붙기-휴대폰과-다른-컴퓨터)에 있는 중계 경로를 여는 일. [결정을 남겨 둔 것](architecture.ko.md#결정을-남겨-둔-것)에서 중계를 누가 띄우고 누가 비용을 내는지를 정한 뒤입니다
- change
  file: docs/architecture.md
  section: Agent adapters
  from: When another company's model takes a role (after the phone app), Codex app-server and ACP attach at the same place.
  to: When another company's model takes a role, after the first version ([After the first version](roadmap.md#after-the-first-version)), Codex app-server and ACP attach at the same place (issue #709).
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 다른 회사의 모델이 역할을 맡을 때(휴대폰 앱 다음) Codex app-server와 ACP가 같은 자리에 붙습니다.
  to: 다른 회사의 모델이 역할을 맡을 때는 첫 버전 다음에([첫 버전 다음](roadmap.ko.md#첫-버전-다음)) Codex app-server와 ACP가 같은 자리에 붙습니다(이슈 #709).
- change
  file: docs/architecture.md
  section: Build order
  from: **After the first version come an inspection for a branch another agent built, the phone app (each terminal session as a chat), the Codex adapter for role sessions, and so on.**
  to: **After the first version come an inspection for a branch another agent built, the Android and Windows apps, the adapter that reaches Codex, Gemini and local models for role sessions (issue #709), and so on.**
- change
  file: docs/architecture.ko.md
  section: 만드는 순서
  from: **첫 버전 다음에는 다른 에이전트가 만든 브랜치의 검수, 휴대폰 앱(터미널 세션마다 채팅 모양), 역할 세션을 위한 Codex 어댑터 등이 옵니다.**
  to: **첫 버전 다음에는 다른 에이전트가 만든 브랜치의 검수, 안드로이드와 윈도우 앱, 역할 세션을 위해 Codex, Gemini, 로컬 모델에 닿는 어댑터(이슈 #709) 등이 옵니다.**
- change
  file: docs/architecture.md
  section: Platforms and their order
  from: The first version is the macOS desktop app only. The other platforms follow in this order.
  to: The first version is the macOS desktop app and the iPad and iPhone app. The other platforms follow them in this order.
- change
  file: docs/architecture.ko.md
  section: 플랫폼과 그 순서
  from: 첫 버전은 macOS 데스크톱 앱 하나입니다. 다른 플랫폼은 아래 순서로 더합니다.
  to: 첫 버전은 macOS 데스크톱 앱과 iPad·iPhone 앱입니다. 다른 플랫폼은 그 뒤에 아래 순서로 더합니다.
- change
  file: docs/architecture.md
  section: Platforms and their order
  from: | 2 | Android | A signed APK on GitHub Releases, outside the Play Store | The desktop app is stable |
    | 3 | Android on the Play Store | Play Store listing | People start to gather |
    | 4 | iPhone | App Store | After the Play Store listing |
    | 5 | Windows | Signed through SignPath Foundation, which signs open-source projects for free | After the iPhone app |
  to: | 2 | iPad and iPhone | TestFlight, then the App Store, on the Apple Developer account that signs and notarizes the macOS app | Milestone 5 is done ([Milestones](roadmap.md#milestones)) |
    | 3 | Android | A signed APK on GitHub Releases, outside the Play Store | The first version is done |
    | 4 | Android on the Play Store | Play Store listing | People start to gather |
    | 5 | Windows | Signed through SignPath Foundation, which signs open-source projects for free | After the Android app |
- change
  file: docs/architecture.ko.md
  section: 플랫폼과 그 순서
  from: | 2 | 안드로이드 | Play 스토어 밖에서, 서명한 APK를 GitHub Releases로 | 데스크톱 앱이 안정되면 |
    | 3 | Play 스토어의 안드로이드 | Play 스토어 등록 | 사람들이 모이기 시작하면 |
    | 4 | 아이폰 | App Store | Play 스토어 등록 다음 |
    | 5 | 윈도우 | 오픈소스 프로젝트에 무료로 서명해 주는 SignPath Foundation으로 서명 | 아이폰 앱 다음 |
  to: | 2 | iPad·iPhone | TestFlight를 거쳐 App Store로, macOS 앱에 서명하고 공증하는 Apple Developer 계정으로 | 마일스톤 5가 끝나면([마일스톤](roadmap.ko.md#마일스톤)) |
    | 3 | 안드로이드 | Play 스토어 밖에서, 서명한 APK를 GitHub Releases로 | 첫 버전이 끝나면 |
    | 4 | Play 스토어의 안드로이드 | Play 스토어 등록 | 사람들이 모이기 시작하면 |
    | 5 | 윈도우 | 오픈소스 프로젝트에 무료로 서명해 주는 SignPath Foundation으로 서명 | 안드로이드 앱 다음 |
- change
  file: docs/architecture.md
  section: Platforms and their order
  from: **Android comes before the iPhone because the owner can use it every day.** The phone app gets polished fastest on a phone its maker carries.
  to: **The iPad and iPhone app comes second, inside the first version, because the account that ships the macOS app ships it too.** The Apple Developer Program membership that signs and notarizes the macOS app also ships an iOS app to TestFlight and the App Store, so the second platform needs no new account and no signing identity beyond that account's. The owner tests it on an iPad. Android keeps the steps and grounds below, one place later. The owner set this order on 2026-12-03: "우선 codex나 gemini는 후속으로 관리하고 우리가 가장 많이쓰는 claude, ios, ios-store, android 를 먼저고려할까?", then "ios는 아이패드로 확인해보려고해 내폰이 android인건맞는데 지금 ios mac먼저 develop인증해서 테스트할꺼라면 appStore도 그게더 낫지않나 싶어서".
- change
  file: docs/architecture.ko.md
  section: 플랫폼과 그 순서
  from: **안드로이드가 아이폰보다 앞서는 까닭은 만드는 사람이 매일 쓸 수 있어서입니다.** 휴대폰 앱은 만드는 사람이 들고 다니는 기기에서 가장 빨리 다듬어집니다.
  to: **iPad·iPhone 앱이 첫 버전 안에서 둘째로 오는 까닭은 macOS 앱을 내는 계정이 그 앱도 내기 때문입니다.** macOS 앱에 서명하고 공증하는 Apple Developer Program 멤버십으로 iOS 앱도 TestFlight와 App Store에 냅니다. 그래서 둘째 플랫폼에는 새 계정도, 그 계정의 것 말고 다른 서명 신원도 필요 없습니다. 저장소 소유자는 iPad로 확인합니다. 안드로이드는 아래의 단계와 근거를 그대로 지니고 한 자리 뒤로 갑니다. 저장소 소유자가 2026-12-03에 이 순서를 정했습니다. "우선 codex나 gemini는 후속으로 관리하고 우리가 가장 많이쓰는 claude, ios, ios-store, android 를 먼저고려할까?", 그리고 "ios는 아이패드로 확인해보려고해 내폰이 android인건맞는데 지금 ios mac먼저 develop인증해서 테스트할꺼라면 appStore도 그게더 낫지않나 싶어서".
- change
  file: docs/architecture.md
  section: Platforms and their order
  from: Firebase Cloud Messaging (FCM) would need our own server holding its key and keeps the app out of F-Droid.
  to: Firebase Cloud Messaging (FCM) would put Google's key in the push gateway beside Apple's ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)), and keeps the app out of F-Droid.
- change
  file: docs/architecture.ko.md
  section: 플랫폼과 그 순서
  from: Firebase Cloud Messaging(FCM)을 쓰면 그 키를 쥔 우리 서버가 필요하고, F-Droid에 올릴 수 없습니다.
  to: Firebase Cloud Messaging(FCM)을 쓰면 푸시 서버에 Apple의 키 곁에 Google의 키도 두어야 하고([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)), F-Droid에 올릴 수 없습니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: The first version has no mobile app, and Android comes first ([Platforms and their order](#platforms-and-their-order)). How a phone or another machine reaches the daemon is settled now anyway, because it shapes the daemon's protocol.
  to: The phone of the first version is the iPad and iPhone app of milestone 6 ([Platforms and their order](#platforms-and-their-order), [Milestones](roadmap.md#milestones)). This section states how it reaches the daemon, and another machine uses the same paths. The owner chose the two paths below on 2026-12-03, "LAN이나 Tailscale만 둔다면 어떨꺼같아?", then "대신 우리는 돈을 안내잖아", and asked that a relay be built and not opened: "relay도 구현은 해놓되 공개는 안하는걸 지향하면 필요할때 바로 오픈되지않을까싶은데". Orca's and Paseo's connections, read from their code on 2026-12-03, are summed up in issue #707's comments.
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: 첫 버전에는 모바일 앱이 없고, 휴대폰은 안드로이드가 먼저입니다([플랫폼과 그 순서](#플랫폼과-그-순서)). 그래도 휴대폰이나 다른 컴퓨터가 데몬에 닿는 방식은 지금 정해 둡니다. 데몬의 프로토콜 모양이 여기에 달려 있기 때문입니다.
  to: 첫 버전의 휴대폰은 마일스톤 6의 iPad·iPhone 앱입니다([플랫폼과 그 순서](#플랫폼과-그-순서), [마일스톤](roadmap.ko.md#마일스톤)). 이 절은 그 앱이 데몬에 닿는 방식을 적고, 다른 컴퓨터도 같은 경로를 씁니다. 저장소 소유자는 2026-12-03에 아래의 두 경로를 골랐습니다. "LAN이나 Tailscale만 둔다면 어떨꺼같아?", 그리고 "대신 우리는 돈을 안내잖아". 중계는 만들어 두되 열지 말자고도 했습니다. "relay도 구현은 해놓되 공개는 안하는걸 지향하면 필요할때 바로 오픈되지않을까싶은데". 2026-12-03에 코드로 읽은 Orca와 Paseo의 연결 방식은 이슈 #707의 댓글에 정리되어 있습니다.
- change
  file: docs/architecture.md
  section: Connecting from outside: phones and other machines
  from: - **Connect directly first, and relay only when that fails.** The phone and the daemon each open an outbound connection and learn the address the outside world sees for them. Then both send to each other at the same moment, so each router takes the other side's packets as replies and lets them in (hole punching). This works across different networks, not only on the same Wi-Fi. Once it works, the traffic passes through no server. Only when it fails, for example behind a router that gives each destination a different outside port or on a network that blocks UDP, does the traffic go through a relay.
    - **iroh is considered first.** iroh is a Rust library that connects devices by public key instead of by address. It tries a direct connection and falls back to a relay by itself, and it has official Node bindings for the daemon (`@number0/iroh`, Node 20.3 or later). Pairing becomes a QR code that carries the daemon's public key, and its QUIC connections survive a phone moving between Wi-Fi and cellular. Whether a React Native phone app can use it is not confirmed. If it cannot, WebRTC data channels take its place. They are built into Electron, and their relay (TURN) is rented per gigabyte.
    - **Everything is end-to-end encrypted.** A relay passes bytes it cannot read.
    - **The running cost stays small.** Only connections that fail to go direct use the relay. The relay is iroh's public one or one we run, and its code is published so users can run their own. Connecting over Tailscale or SSH stays supported and costs no one anything.
    - **Push notifications need a server of our own.** Sending a notification to a phone needs Apple's (APNs) and Google's (FCM) keys, which cannot ship inside the app. A small push gateway holds them.
  to: - **In the first version the phone reaches the daemon over the same local network, or over Tailscale embedded in both apps, and Owlery runs no relay.** On the same Wi-Fi the phone connects to the daemon's address. Away from it, the daemon and the app each run a Tailscale node of their own through Tailscale's `tsnet` library, which runs the node on a network stack inside the process, so the person installs no Tailscale app and turns on no VPN. The nodes try a direct path and otherwise pass through Tailscale's relays (DERP), at Tailscale's cost. Those relays limit throughput for fairness between their users ([Tailscale's guide](https://tailscale.com/kb/1638/poor-performance-tailnet)), and a chat's text is small. The daemon, and not the window, holds the phone's connection, so the phone stays connected when the window closes.
    - **A person logs in to their own Tailscale account once, in the app and on the desk, and Owlery shares no tailnet between people.** The node asks for a login and gives a web address for it, which the app opens. Each node is a device of the person's tailnet, which Tailscale's free Personal plan counts without a limit ("Unlimited user devices", read on 2026-12-03), and no node is made ephemeral, since the plan limits an ephemeral node's minutes. The one login costs the person what Orca's relay account costs its users (#707). One tailnet shared by Owlery's users would mix people's devices. Owlery stays within Tailscale's terms, which grant each account holder their own personal or internal business use: the path asks no payment, and the app names Tailscale only where it names the path and its login, never in its own name or icon. Owlery asks Tailscale for no permission, and weighs the path again if Tailscale writes to it or its terms change.
    - **The embedded nodes send Tailscale no logs.** `tsnet` uploads its logs to Tailscale's log service unless its build leaves the feature out (read in `tsnet/tsnet.go` on 2026-12-03). Nothing of a person's sessions or networks leaves the machine for a service the person did not choose.
    - **On the desk the node runs in a helper process the app ships, beside the daemon.** `tsnet` is a Go library and the daemon runs on Node, which no binding of Tailscale's reaches. The daemon starts and stops the helper, and the helper hands it the connections that come over the tailnet.
    - **Every path carries the same protocol, end-to-end encrypted with the keys the pairing exchanged.** The local network has no Tailscale under it, so the encryption is Owlery's own on every path, and a relay passes bytes it cannot read. The handshake guards against replay from the first release, and no older handshake is accepted. The transport sits behind one interface, so a path is added without a change to the protocol above it.
    - **Pairing gives each phone an identity of its own, and the desk revokes one phone alone.** The QR code the desk shows carries the daemon's public key and a one-time pairing secret that expires within minutes. The phone answers with a key of its own, which the daemon keeps in its list of paired devices. A device the person removes from that list is refused at its next connection, and the others keep theirs. A QR code that carried the daemon's key alone would make anyone who saw it an owner, with no device to revoke (#707). Tailscale names the node a connection comes from, the pairing names the phone that may act, and both are checked. The phone keeps its keys in the Keychain, on this device only.
    - **The local network path asks the person once on iOS, and is sure only at home.** iOS asks the person the first time the app reaches the local network, and a connection the person refused waits ([TN3179](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy)). Office and café Wi-Fi often keep their devices from reaching each other, and there the phone goes over Tailscale.
    - **A network that blocks Tailscale leaves the phone no path from outside in the first version.** Tailscale goes relayed over TCP 443 where UDP is blocked, but a firewall that blocks its relays, or inspects TLS to its coordination server, cuts the node off ([Tailscale's firewall ports](https://tailscale.com/kb/1082/firewall-ports)). Devices already connected keep talking while that server is down, until a key expires, and a first login waits for it.
    - **A relay path is built with the iOS app's connection code, and is not opened.** Its server stands in the repository with its deployment configuration and is not deployed. A case of the suite starts a local relay and has the daemon and a stand-in phone pair and talk through it, so the path does not break unseen. The app sets no relay by default and shows none, and one advanced setting takes a relay address, so a person may run their own. Device authentication and request limits are built with it. Opening it later is a deployment, a domain, a default turned on and a question at pairing. Keeping it unopened costs its case's time, and a path to change with every change of the protocol. Who runs and pays for a relay, should it be opened, is a row of [Open decisions](#open-decisions).
    - **Hole punching across the internet is not a goal of its own.** Mobile carriers put phones behind NAT that often maps a new outside port for each destination, and there hole punching fails, nearly always where both sides sit behind one. Neither Orca nor Paseo built it (#707). Tailscale's nodes already try a direct path, and Owlery builds a direct path of its own only where [Measure before building](#measure-before-building) shows it pays.
    - **The push gateway for Apple's push service is the one server Owlery runs.** iOS suspends an app in the background and its connections end, so a notification while the app is not in front comes only through Apple's push service (APNs), whose key cannot ship inside the app. A small gateway holds the key. The daemon authenticates to it with its own key, so it needs no account, and the gateway keeps a quota for each daemon. A notification's body is hidden by default: it says that a session waits or has finished, and the app shows the rest once it connects. Orca and Paseo both send the text in plain by default (#707).
- change
  file: docs/architecture.ko.md
  section: 밖에서 붙기: 휴대폰과 다른 컴퓨터
  from: - **먼저 직접 잇고, 안 될 때만 중계합니다.** 휴대폰과 데몬이 각각 밖으로 연결을 열어, 바깥에서 자기가 어떤 주소로 보이는지 알아냅니다. 그다음 둘이 같은 순간에 서로에게 보내면, 양쪽 공유기는 상대가 보낸 패킷을 답장으로 보고 들여보냅니다(홀 펀칭). 같은 와이파이가 아니어도, 다른 네트워크끼리 됩니다. 이렇게 이어지면 데이터는 어떤 서버도 지나지 않습니다. 상대마다 바깥 포트를 바꿔 붙이는 공유기나 UDP를 막는 네트워크처럼 직접 잇기에 실패할 때만 중계를 거칩니다.
    - **iroh를 먼저 고려합니다.** iroh는 주소 대신 기기의 공개 키로 기기끼리 잇는 Rust 라이브러리입니다. 직접 연결을 먼저 시도하고, 안 되면 스스로 중계로 넘어갑니다. 데몬에서 쓸 공식 Node 패키지가 있습니다(`@number0/iroh`, Node 20.3 이상). 페어링은 데몬의 공개 키를 담은 QR 코드 하나가 되고, QUIC 연결이라 휴대폰이 와이파이와 LTE 사이를 옮겨도 이어집니다. React Native 휴대폰 앱에서 쓸 수 있는지는 확인하지 않았습니다. 쓸 수 없으면 WebRTC 데이터 채널이 그 자리를 맡습니다. Electron에 들어 있고, 중계(TURN)는 GB 단위로 빌려 씁니다.
    - **모든 연결은 종단 간 암호화합니다.** 중계는 읽을 수 없는 바이트만 넘깁니다.
    - **운영비는 작게 유지됩니다.** 직접 잇기에 실패한 연결만 중계를 씁니다. 중계는 iroh의 공개 중계나 우리가 띄운 것을 쓰고, 그 코드를 공개해 사용자가 직접 띄울 수도 있게 합니다. Tailscale이나 SSH로 잇는 길도 계속 지원하고, 이 길은 누구에게도 비용이 들지 않습니다.
    - **푸시 알림에는 우리 서버가 필요합니다.** 휴대폰에 알림을 보내려면 Apple(APNs)과 Google(FCM)의 발송 키가 있어야 하는데, 이 키는 앱에 넣을 수 없습니다. 작은 푸시 서버가 이 키를 갖습니다.
  to: - **첫 버전에서 휴대폰은 같은 로컬 네트워크로, 또는 두 앱에 넣은 Tailscale로 데몬에 닿고, Owlery는 중계를 띄우지 않습니다.** 같은 와이파이에서는 휴대폰이 데몬의 주소로 바로 붙습니다. 밖에서는 데몬과 앱이 저마다 Tailscale의 `tsnet` 라이브러리로 자기 Tailscale 노드를 돌립니다. 이 라이브러리는 프로세스 안의 네트워크 스택 위에서 노드를 돌리므로, 사람은 Tailscale 앱을 설치하지도 VPN을 켜지도 않습니다. 노드는 직접 경로를 먼저 시도하고, 안 되면 Tailscale의 중계(DERP)를 거치며, 그 비용은 Tailscale이 냅니다. 그 중계는 쓰는 사람들 사이의 공정을 위해 처리량을 제한하고([Tailscale의 안내](https://tailscale.com/kb/1638/poor-performance-tailnet)), 채팅의 글은 작습니다. 휴대폰의 연결을 받는 것은 창이 아니라 데몬이므로, 창을 닫아도 휴대폰은 이어져 있습니다.
    - **사람은 자기 Tailscale 계정에 앱과 책상에서 한 번 로그인하고, Owlery는 사람들 사이에 tailnet을 나눠 쓰지 않습니다.** 노드가 로그인을 청하며 그 웹 주소를 주고, 앱이 그 주소를 엽니다. 노드마다 그 사람 tailnet의 기기 하나이고, Tailscale의 무료 Personal 요금제는 이 기기를 제한 없이 셉니다("Unlimited user devices", 2026-12-03에 읽음). 요금제가 임시(ephemeral) 노드의 시간을 제한하므로, 어느 노드도 임시 노드로 만들지 않습니다. 이 한 번의 로그인은 Orca의 중계 계정이 그 사용자에게 드는 만큼의 수고입니다(#707). Owlery 사용자들이 tailnet 하나를 나눠 쓰면 사람들의 기기가 섞입니다. Owlery는 Tailscale의 약관 안에 머뭅니다. 약관은 계정을 가진 사람 자신의 개인 용도나 내부 업무 용도를 허락하므로, 이 경로에는 결제를 걸지 않고, 앱은 경로와 그 로그인을 부르는 자리에서만 Tailscale의 이름을 쓰고 자기 이름이나 아이콘에는 쓰지 않습니다. Owlery는 Tailscale에 허락을 구하지 않고, Tailscale이 연락해 오거나 약관이 바뀌면 이 경로를 다시 따집니다.
    - **넣은 노드는 Tailscale에 로그를 보내지 않습니다.** `tsnet`은 빌드에서 그 기능을 빼지 않으면 로그를 Tailscale의 로그 서비스로 올립니다(2026-12-03에 `tsnet/tsnet.go`에서 읽음). 사람의 세션이나 네트워크에 관한 어떤 것도 그 사람이 고르지 않은 서비스로 나가지 않습니다.
    - **책상에서는 노드가, 앱이 함께 싣는 보조 프로세스 안에서 데몬 곁에 돕니다.** `tsnet`은 Go 라이브러리이고 데몬은 Node에서 돌며, Tailscale의 어느 바인딩도 Node에 닿지 않습니다. 데몬이 보조 프로세스를 띄우고 멈추며, 보조 프로세스는 tailnet으로 들어온 연결을 데몬에 넘깁니다.
    - **모든 경로는 같은 프로토콜을 나르고, 짝지을 때 나눈 키로 종단 간 암호화합니다.** 로컬 네트워크 아래에는 Tailscale이 없으므로 암호화는 모든 경로에서 Owlery의 것이고, 중계는 읽을 수 없는 바이트만 넘깁니다. 핸드셰이크는 첫 릴리스부터 재전송을 막고, 그보다 오래된 핸드셰이크는 받지 않습니다. 전송은 인터페이스 하나 뒤에 있으므로, 경로를 더해도 그 위의 프로토콜은 바뀌지 않습니다.
    - **짝짓기는 휴대폰마다 자기 신원을 주고, 책상은 휴대폰 하나만 철회합니다.** 책상이 보여 주는 QR 코드는 데몬의 공개 키와, 몇 분 안에 만료되는 1회용 짝짓기 비밀을 담습니다. 휴대폰은 자기 키로 답하고, 데몬은 그 키를 짝지은 기기 목록에 둡니다. 사람이 그 목록에서 지운 기기는 다음 연결에서 거절되고, 다른 기기는 그대로 붙습니다. 데몬의 키만 담은 QR 코드는 그것을 본 누구나 주인으로 만들고, 철회할 기기도 남기지 않습니다(#707). 연결이 어느 노드에서 왔는지는 Tailscale이 밝히고, 어느 휴대폰이 움직여도 되는지는 짝짓기가 밝히며, 둘 다 확인합니다. 휴대폰은 자기 키를 키체인에 이 기기 전용으로 둡니다.
    - **로컬 네트워크 경로는 iOS에서 사람에게 한 번 묻고, 집에서만 확실합니다.** iOS는 앱이 처음 로컬 네트워크에 닿을 때 사람에게 묻고, 사람이 거절한 연결은 기다리는 상태에 머뭅니다([TN3179](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy)). 회사와 카페의 와이파이는 기기끼리 닿지 못하게 막는 일이 많고, 거기서 휴대폰은 Tailscale로 붙습니다.
    - **Tailscale을 막는 네트워크에서는 첫 버전의 휴대폰에 밖에서 붙는 경로가 없습니다.** Tailscale은 UDP가 막히면 TCP 443으로 중계를 거쳐 가지만, 그 중계를 막거나 조정 서버로 가는 TLS를 검사하는 방화벽은 노드를 끊습니다([Tailscale의 방화벽 포트](https://tailscale.com/kb/1082/firewall-ports)). 이미 이어진 기기끼리는 그 서버가 멈춘 동안에도 키가 만료될 때까지 계속 주고받고, 처음 하는 로그인은 서버가 돌아올 때까지 기다립니다.
    - **중계 경로는 iOS 앱의 연결 코드와 함께 만들고, 열지 않습니다.** 그 서버는 배포 설정과 함께 저장소에 두고 배포하지 않습니다. 테스트 케이스 하나가 로컬 중계를 띄워 데몬과 휴대폰 대역이 그 중계로 짝짓고 주고받게 하므로, 이 경로가 보이지 않는 사이에 깨지지 않습니다. 앱은 기본으로 중계를 두지도 보여 주지도 않고, 고급 설정 하나가 중계 주소를 받아 사람이 자기 중계를 띄울 수 있게 합니다. 기기 인증과 요청 제한은 그와 함께 만듭니다. 나중에 여는 일은 배포, 도메인, 기본값 켜기, 짝지을 때의 질문 하나입니다. 열지 않고 두는 비용은 그 케이스의 시간과, 프로토콜이 바뀔 때마다 함께 고칠 경로 하나입니다. 중계를 연다면 누가 띄우고 누가 비용을 내는지는 [결정을 남겨 둔 것](#결정을-남겨-둔-것)의 행입니다.
    - **인터넷 너머의 홀 펀칭은 그 자체로 목표가 아닙니다.** 이동통신사는 목적지마다 바깥 포트를 새로 붙이는 일이 많은 NAT 뒤에 휴대폰을 두고, 거기서는 홀 펀칭이 실패합니다. 양쪽이 다 그런 NAT 뒤에 있으면 거의 언제나 실패합니다. Orca도 Paseo도 이것을 만들지 않았습니다(#707). Tailscale의 노드가 이미 직접 경로를 시도하고, Owlery는 [만들기 전에 잴 것](#만들기-전에-잴-것)이 값이 있다고 보일 때만 자기 직접 경로를 만듭니다.
    - **Apple 푸시 서비스로 보내는 푸시 서버가 Owlery가 띄우는 유일한 서버입니다.** iOS는 백그라운드의 앱을 멈추고 그 연결은 끝나므로, 앱이 앞에 없을 때의 알림은 Apple의 푸시 서비스(APNs)로만 오고, 그 키는 앱에 넣을 수 없습니다. 작은 푸시 서버가 그 키를 갖습니다. 데몬은 자기 키로 이 서버에 자신을 증명하므로 계정이 필요 없고, 서버는 데몬마다 할당량을 둡니다. 알림의 본문은 기본으로 가립니다. 세션이 기다린다거나 끝났다고만 말하고, 나머지는 앱이 연결된 뒤에 보여 줍니다. Orca와 Paseo는 둘 다 기본으로 글을 그대로 보냅니다(#707).
- change
  file: docs/architecture.md
  section: The phone: the terminal session as a chat
  from: It is checked in milestone 4, which brings a Codex session's line into the inbox ([Milestones](roadmap.md#milestones)), and so before the phone app is built.
  to: It is checked with the Codex pane after the first version (issue #112). Until then the phone draws Claude Code's sessions as a chat, and shows another CLI's session as its terminal, as [The phone: the same session as a chat](product.md#the-phone-the-same-session-as-a-chat) shows whatever the chat does not hold.
- change
  file: docs/architecture.ko.md
  section: 휴대폰: 터미널 세션을 채팅 모양으로
  from: Codex 세션의 줄을 작업함에 들이는 마일스톤 4에서 확인하므로([마일스톤](roadmap.ko.md#마일스톤)), 휴대폰 앱을 만들기 전에 확인하게 됩니다.
  to: 첫 버전 다음의 Codex 칸에서 확인합니다(이슈 #112). 그때까지 휴대폰은 Claude Code의 세션을 채팅 모양으로 그리고, 다른 CLI의 세션은 [휴대폰: 같은 세션을 채팅 모양으로](product.ko.md#휴대폰-같은-세션을-채팅-모양으로)가 채팅에 담지 않는 것을 보여 주듯 그 터미널로 보여 줍니다.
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
  file: docs/architecture.md
  section: Measure before building
  from: **Direct connection rate:** Measure how often a phone connects to the daemon without the relay, on Korean LTE and 5G, office Wi-Fi and café Wi-Fi, for iroh and WebRTC each ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)).
  to: **Direct connection rate:** Measure how often the phone's embedded Tailscale node reaches the daemon directly and not through Tailscale's relays, on Korean LTE and 5G, office Wi-Fi and café Wi-Fi, with the round-trip time of a message. The rate decides whether a direct path of Owlery's own is worth building ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)).
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: **직접 연결 비율:** 국내 LTE와 5G, 회사 와이파이, 카페 와이파이에서 휴대폰이 중계 없이 데몬에 닿는 비율을 iroh와 WebRTC 각각 잽니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)).
  to: **직접 연결 비율:** 국내 LTE와 5G, 회사 와이파이, 카페 와이파이에서 휴대폰에 넣은 Tailscale 노드가 Tailscale의 중계를 거치지 않고 데몬에 바로 닿는 비율을, 메시지가 한 번 오가는 시간과 함께 잽니다. 이 비율이 Owlery만의 직접 경로를 만들 값이 있는지를 정합니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)).
- change
  file: docs/architecture.md
  section: Measure before building
  from: Check the hook's time limit and what the CLI does when it runs out, for Claude Code and Codex each
  to: Check the hook's time limit and what the CLI does when it runs out, for Claude Code, and for Codex before the phone draws its sessions as a chat
- change
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  from: 훅의 시간 제한과, 그 시간이 다 됐을 때 CLI가 무엇을 하는지를 Claude Code와 Codex 각각 확인합니다
  to: 훅의 시간 제한과, 그 시간이 다 됐을 때 CLI가 무엇을 하는지를 Claude Code에서 확인하고, Codex는 휴대폰이 그 세션을 채팅 모양으로 그리기 전에 확인합니다
- add
  file: docs/architecture.md
  section: Measure before building
  to: - **What embedding Tailscale costs:** Measure the iOS app's size with and without the embedded node, its memory, and the time from the app coming back to the front to a working connection over Tailscale and over the local network, and the size the helper adds to the macOS app ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)).
- add
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  to: - **Tailscale을 넣는 비용:** 넣은 노드가 있을 때와 없을 때의 iOS 앱 크기, 그 메모리, 앱이 다시 앞으로 왔을 때 Tailscale과 로컬 네트워크 각각으로 연결을 다시 쓸 수 있기까지의 시간, 그리고 보조 프로세스가 macOS 앱에 더하는 크기를 잽니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)).
- change
  file: docs/architecture.md
  section: Open decisions
  from: A Codex session runs in a terminal pane from milestone 4 ([Milestones](roadmap.md#milestones)), so what is left is how to record its branches.
  to: A Codex pane comes after the first version (issue #112), and what is left then is how to record its branches.
- change
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  from: Codex 세션은 마일스톤 4부터 터미널 칸에서 돌므로([마일스톤](roadmap.ko.md#마일스톤)), 남은 것은 그 브랜치를 기록에 어떻게 적을지입니다.
  to: Codex 칸은 첫 버전 다음에 오고(이슈 #112), 그때 남는 것은 그 브랜치를 기록에 어떻게 적을지입니다.
- change
  file: docs/architecture.md
  section: Open decisions
  from: | Connection library | iroh / WebRTC data channels | Can the React Native phone app use iroh, and which reaches the daemon directly more often on the networks people actually use ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)) |
  to: | The relay path's server | A small WebSocket relay / `iroh-relay` | Which one the iOS app carries at less cost, the native library iroh needs in the app counted, and which one a person runs on their own more easily. Settled when the iOS app's connection code is built ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)) |
- change
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  from: | 연결 라이브러리 | iroh / WebRTC 데이터 채널 | React Native 휴대폰 앱에서 iroh를 쓸 수 있는가, 사람들이 실제로 쓰는 네트워크에서 어느 쪽이 데몬에 더 자주 직접 닿는가([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)) |
  to: | 중계 경로의 서버 | 작은 WebSocket 중계 / `iroh-relay` | iOS 앱이 어느 쪽을 더 적은 비용으로 싣는가(iroh가 앱에 요구하는 네이티브 라이브러리를 셈에 넣고), 사람이 어느 쪽을 더 쉽게 직접 띄우는가. iOS 앱의 연결 코드를 만들 때 정합니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)) |
- add
  file: docs/architecture.md
  section: Open decisions
  to: | Who runs and pays for a relay, should the relay path be opened | Owlery runs a small relay with request limits / a paid relay service / only a relay the person runs, or Tailscale | A relay's cost is mostly an always-on server for each region, its held connections and its operation, and not its bytes. n0's public iroh relay is free but limits requests and promises no uptime, which suits tests (#707). Settled before the relay path is opened ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)) |
- add
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  to: | 중계 경로를 연다면 누가 띄우고 누가 비용을 내는가 | Owlery가 요청 제한을 둔 작은 중계를 띄움 / 유료 중계 서비스 / 사람이 직접 띄운 중계나 Tailscale만 | 중계의 비용은 대부분 바이트가 아니라 지역마다 늘 켜 둔 서버, 붙잡고 있는 연결, 운영입니다. n0의 공개 iroh 중계는 무료지만 요청을 제한하고 가동을 약속하지 않으므로 시험에 맞습니다(#707). 중계 경로를 열기 전에 정합니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)) |
- add
  file: docs/architecture.md
  section: Open decisions
  to: | A notification's body | Hidden, as by default / encrypted with the pairing's keys and opened on the phone by a Notification Service Extension | Whether the extension opens the body on iOS in the time the system gives it, run on a device ([Connecting from outside](#connecting-from-outside-phones-and-other-machines)) |
- add
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  to: | 알림의 본문 | 기본처럼 가림 / 짝지을 때 나눈 키로 암호화하고 휴대폰의 Notification Service Extension이 풂 | 시스템이 주는 시간 안에 그 확장이 iOS에서 본문을 푸는가를 기기에서 돌려 봅니다([밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)) |
- add
  file: docs/architecture.md
  section: Open decisions
  to: | Whether the iOS app may carry the embedded Tailscale node | As [Connecting from outside](#connecting-from-outside-phones-and-other-machines) states / the relay path opened as the phone's outside path | App Review's reading of guideline 5.4, "Apps offering VPN services", for an app that carries a node for its own traffic alone. It is read first from a minimal app that holds the node alone, sent to TestFlight's external testing before milestone 6 builds on the path (issue #712), and settled by the first App Store submission. Tailscale's terms, which Owlery stays within as [Connecting from outside](#connecting-from-outside-phones-and-other-machines) states, weighed again if Tailscale writes to Owlery or its terms change. An answer of either against the choice opens the relay path, and the row on who runs and pays for a relay is settled then (#707) |
- add
  file: docs/architecture.ko.md
  section: 결정을 남겨 둔 것
  to: | iOS 앱이 넣은 Tailscale 노드를 실을 수 있는가 | [밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)가 적은 대로 / 중계 경로를 휴대폰의 바깥 경로로 엶 | 자기 트래픽만을 위해 노드를 싣는 앱을 App Review가 지침 5.4("Apps offering VPN services")로 어떻게 읽는가. 노드만 담은 작은 앱을 TestFlight 외부 테스트에 보내, 마일스톤 6이 그 경로 위에 만들기 전에 먼저 읽고(이슈 #712), 첫 App Store 제출로 정합니다. Owlery가 [밖에서 붙기](#밖에서-붙기-휴대폰과-다른-컴퓨터)가 적은 대로 그 안에 머무는 Tailscale의 약관은, Tailscale이 Owlery에 연락해 오거나 약관이 바뀌면 다시 따집니다. 어느 쪽이든 이 선택에 어긋나면 중계 경로를 열고, 중계를 누가 띄우고 누가 비용을 내는지를 그때 정합니다(#707) |
- change
  file: docs/product.md
  section: The phone: the same session as a chat
  from: The phone (after the first version, Android first) shows the same terminal session as a chat.
  to: The phone (the iPad and iPhone app in the first version, and Android after it) shows the same terminal session as a chat.
- change
  file: docs/product.ko.md
  section: 휴대폰: 같은 세션을 채팅 모양으로
  from: 휴대폰(첫 버전 다음, 안드로이드가 먼저)은 그 터미널 세션을 채팅 모양으로 보여 줍니다.
  to: 휴대폰(첫 버전에서는 iPad·iPhone 앱, 안드로이드는 그다음)은 그 터미널 세션을 채팅 모양으로 보여 줍니다.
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
- change
  file: docs/product.md
  section: What we deliberately don't do
  from: The first version has no mobile app. The phone comes next, the daemon's protocol is designed for it now, and how a phone reaches the daemon is already settled ("Connecting from outside" in [architecture.md](architecture.md)).
  to: The first version has no Android or Windows app. Both extend it afterwards ([Platforms and their order](architecture.md#platforms-and-their-order)), and the daemon's protocol is kept open to them.
- change
  file: docs/product.ko.md
  section: 일부러 하지 않는 것
  from: 첫 버전에는 모바일 앱을 넣지 않습니다. 휴대폰은 그다음에 붙이고, 데몬의 프로토콜은 지금부터 그에 맞춰 짜며, 휴대폰이 데몬에 닿는 방식은 미리 정해 둡니다([architecture.ko.md](architecture.ko.md)의 「밖에서 붙기」).
  to: 첫 버전에는 안드로이드와 윈도우 앱을 넣지 않습니다. 둘 다 그 뒤에 더하고([플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)), 데몬의 프로토콜은 그들에게도 열어 둡니다.
- change
  file: docs/product.md
  section: Open decisions
  from: What is left is whether the record names that session's agent, which the Codex pane of milestone 4 needs (issue #112)
  to: What is left is whether the record names that session's agent, which the Codex pane needs after the first version (issue #112)
- change
  file: docs/product.ko.md
  section: 결정을 남겨 둔 것
  from: 남은 것은 그 세션의 에이전트를 기록에 적을지이고, 마일스톤 4의 Codex 창에 필요합니다(이슈 #112)
  to: 남은 것은 그 세션의 에이전트를 기록에 적을지이고, 첫 버전 다음의 Codex 창에 필요합니다(이슈 #112)

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule that a phone connects directly first, by hole punching, and relays only on failure | `docs/architecture.md` *Connecting from outside: phones and other machines*, and its `.ko.md` edition | Replaced by the two paths of the first version and the rule that hole punching is no goal of its own (*Scope* item 5), on #707's correction of 2026-12-03 |
| The rule that iroh is considered first, with WebRTC in its place | The same section, and *Open decisions*' row "Connection library", in both editions | iroh stays a candidate for the relay path's server, in the row that replaces "Connection library" (*Scope* item 8) |
| The rule that the relay is iroh's public one or one Owlery runs, and the running cost bullet | The same section, both editions | The relay path built and not opened, and the open row on who runs and pays for it (*Scope* items 5 and 8) |
| The ground that Android comes before the iPhone because the owner can use it every day | `docs/architecture.md` *Platforms and their order*, both editions | The ground of the iPad and iPhone's second place (*Scope* item 4) |
| A Codex session in milestone 4, and its sentence in milestone 1 | `docs/roadmap.md` *Milestones*, both editions | *After the first version* and *Agent adapters* (*Scope* items 2 and 3); #112 left milestone 4 on 2026-12-03 |
| The order "the phone before the agent adapters" after the first version | `docs/roadmap.md` *After the first version*, both editions | The phone is in the first version, and no order after it is decided (*Scope* item 2) |
| "The first version has no mobile app" | `docs/product.md` *What we deliberately don't do*, both editions | The bullet now names Android and Windows (*Scope* item 9) |

The work adds no mechanism to this repository. The relay's case and the push gateway that *Scope* items 5 and 6 state are milestone 6's to build, and its frame weighs each then.

## What the daemon could do beyond the issue

- **Answer a permission request from a notification's action.** #707's comments name it as a place neither Orca nor Paseo reaches. The daemon already holds the pending `PermissionRequest` hook; whether iOS gives a notification's action the time to reach it is a measurement for milestone 6's frame.
- **Tell the phone which path it is on.** The daemon knows whether a connection came over the local network, the tailnet or a relay, and can send that with the session list, so the app names its path.
- **Choose whom to notify by who is connected.** The daemon sees each client's connection, and can send an in-app notice to a phone in front and a push only where none is, with no help from the window.
- **Show the paired devices with their last connection, and revoke one from the window.** The daemon keeps the list this design names.

Each is outside this issue, which changes documents alone; the orchestrator files the ones it keeps as issues for milestone 6.

Framed 2026-12-03 by framer, before the build.
