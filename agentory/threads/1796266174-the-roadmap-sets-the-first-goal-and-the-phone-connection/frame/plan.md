# Implementation Plan: 1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection

## Technical context

The tree as read at `71503861`.

Outside its own directory, the work changes one row in each of `README.md` and `README.ko.md`, the row of `docs/roadmap.md` in their list of documents, which drops its count of the first version's milestones (*Scope* item 11; round 1 finding 4). Its other change is the `## Rule changes` of `frame/design.md`, which the settle after the release writes into `docs/roadmap.md`, `docs/architecture.md`, `docs/product.md` and their `.ko.md` editions. The structural facts it stands on are rows of `frame/design.md` `## Grounding`: the policy root has no index, the documents' leg holds each twin's count of `#` and `|` lines, no case reads these documents, nothing outside `docs/` states the platforms, the phone's paths or Codex's milestone, and the two README rows count the milestones. The settle's reader is the plugin's `skills/settle/scripts/settle.py`, run as `agentic settle`.

The framer ran the phase's run once on the frame's first commit, `500e1dfa`, in a `git clone --no-local` under its scratch directory (executed, 2026-12-03, AgenticSeal 0.49.0): `agentic settle --released-at HEAD` read 12 work items, none to read whole, and listed every operation of this design with its `from` found; `agentic settle --draft --released-at HEAD` placed 140 of 140 operations of the release's designs, and the drafted `docs/roadmap.md`, `docs/architecture.md` and `docs/product.md` each held as many lines opening with `#` and with `|` as their `.ko.md` editions, counted with `grep -c`. It did not run `scripts/documents-check.mjs`, which phase 1 runs.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| State every change as an operation of `## Rule changes`, for the settle to write | A `from` that another design of the release rewrites first is no longer found at the settle | chosen: the work's subject is the product's plan, which the policy documents record, and not their structure or text, so `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* routes it through `## Rule changes`; #707's *Done when* and `routing.md` ask for it; and `docs/architecture.md` *Agent adapters* already carries another unsettled design's operation in this release, which a direct edit would race. The dry run names a stale `from`, and the settling session writes the section as the latest decision |
| Edit `docs/` directly in this pull request | Two designs of the release rewrite one section, and the settle writes over the direct edit or meets text its operations no longer find | rejected: the reason in the row above |
| Keep the goal's section named *The first version* and widen what it holds | A reader who knew the first version as the macOS app alone reads the old scope from the name | chosen: the name is cited as an anchor across the three documents and by code comments (`apps/desktop/src/daemon/daemon-work-items.ts` cites *Done criteria*), the roadmap names a goal and not a release already, and the owner's "단기목표" is that goal; the widened *Goal* sentence states the new scope where the name is read |
| Rename it *The first goal* | Every `#the-first-version` and `#after-the-first-version` link, and each sentence that says "the first version", changes in the same settle, for a name no person asked for | rejected: the churn buys no reading the widened sentence does not give |
| Make the iPad and iPhone app milestone 6, move the check of the done criteria to it, and add a sixth done criterion | The first version is now done later, with the App Store's review in its path | chosen: #707 asks for a milestone after milestone 5; a first version whose done criteria named no phone could be declared done without the second platform the owner placed in it; the App Store is the end of the platform's "how it ships" |
| Fold the phone into milestone 5 | Milestone 5's row holds two unrelated goals, and its GitHub milestone two kinds of issue | rejected |
| Keep five done criteria | The first version is "done" with the iPad and iPhone app unbuilt | rejected |
| The same local network and Tailscale embedded through `tsnet` for the first version, a relay path built and not opened | App Review reads the embedded node as a VPN service (Q1), or Tailscale's terms turn against a third party's app (Q2), or a network blocks Tailscale; the phone then has no outside path until the relay opens | chosen: the owner's choice of 2026-12-03, re-weighed against sources in `frame/design.md` `## Grounding`, where no source contradicts it; the relay path built and not opened is the fallback for each failure, and opening it is a deployment |
| A relay Owlery runs, as the default path | Owlery pays for and operates a server per region, and its outage stops pairing, as Orca's blocked login server did (#707) | rejected: the owner's "대신 우리는 돈을 안내잖아"; the relay is built and kept ready instead |
| iroh's hole punching as the first path, a relay behind it | Carrier-grade NAT on both sides fails the punch, the iOS app carries a native library, and the relay is needed anyway | rejected: #707's correction of 2026-12-03; iroh stays a candidate for the relay path's server |
| The person installs Tailscale's own app on the phone and the desk | Two apps to install and one VPN slot of the phone taken, which another VPN the person runs contends for | rejected: embedding asks one login and installs nothing; the person who runs Tailscale already loses nothing, since the embedded node is a device of the same tailnet |
| Headscale, so no Tailscale account is needed | Owlery runs a coordination server again | rejected: it brings back a server Owlery runs (#707) |
| The daemon's node in a helper process beside the Node daemon | One more process for the daemon to start, stop and ship | chosen: no binding of Tailscale's reaches Node; libtailscale in the daemon's process is reported to conflict with another language runtime (the tailscale-rs preview, `## Grounding`) |
| libtailscale loaded into the daemon through a native addon | A crash or a runtime conflict in the node takes the daemon and every session down with it | rejected: the daemon outlives the window and holds the sessions; a helper's failure ends one path |
| Owlery's own end-to-end encryption on every path, Tailscale's included | Encryption twice over Tailscale | chosen: the local network path has none beneath it, the relay path needs it, and one protocol on every path keeps a path addable without a change above it |
| Leave `tsnet`'s default log upload on | A person's network and session metadata reach Tailscale's log service unasked, and the App Store privacy label names it | rejected: the re-weighing found the default upload in `tsnet/tsnet.go`, and the embedded nodes upload no logs |
| Keep *Platforms and their order*'s five rows, Android's two steps apart | The issue's table shows four rows | chosen: the bullets below the table give the APK and the Play Store their own conditions, which one merged row could not carry |
| Keep *Overall layout*'s "Phone app (later)" | A reader takes "later" as after the first version | chosen: the phone comes after the desk, in milestone 6, and the diagram is a layout, not an order |
| The push gateway authenticates the daemon by its own key, with a quota per daemon | A daemon's key leaked lets one sender use that daemon's quota | chosen: Owlery provides no login (`docs/architecture.md` *Conclusions*), and #707's comments read Orca's gateway working so with no account |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 to 9, as the settle writes them, checked before the settle: the builder reads each operation of `frame/design.md` `## Rule changes` against the documents at the build's head and records in its phase record each operation whose `from` its section no longer holds, or whose `to` breaks a twin's count. It changes no file of `docs/`, and no file of the frame | The work's change falls in no suite: it is documents under `agentory/threads/` alone, which `scripts/gate.mjs` reads as documents. The run on the real path: in a `git clone --no-local` of the work branch at the build's head, `agentic settle --released-at HEAD` lists every operation of this design with its `from` found; `agentic settle --draft --released-at HEAD` then writes the operations into that clone's `docs/`, and `node scripts/documents-check.mjs` in the clone exits 0, and the written sections of the three documents read as the `to` values state | `cc0f47d9` |

*Scope* item 10 (H1) is the orchestrator's act on GitHub at the merge, outside the phases.

## Overlap with the release

Neither the spawn nor #707 names another open work item of the release. On 2026-12-03 `gh pr list --state open` listed no open pull request, and `git branch -r` no branch of an issue of the release's milestone that is not merged (executed). The milestone's issues still open that day are those whose pull requests merged into the release branch, and #550, #57, #56 and #51, which have no branch and no frame: #550 and #57 are walks of the built app, and #56 and #51 are milestone 3's work on the inbox and the depth judgment, none of which names the sections this work changes in its issue. The unsettled design `1796198833-a-role-sessions-file-tool-read-waits-for-a-real-run`, merged into the release branch before this work branched, changes another sentence of `docs/architecture.md` *Agent adapters*; the settle orders the two by merge, and neither `from` holds the other's text (`frame/design.md` `## Grounding`). None meets this work.

## Operational impact

The pull request changes no policy document; the settle after the release writes this design's operations into `docs/`. The orchestrator opens the GitHub milestone H1 names when the pull request merges.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-03 | Which prefix the pull request's title takes: `docs:`, since the work changes the policy documents alone, through the design's rule changes the settle writes and two README rows: the first version's goal, its milestones, the platforms' and agents' order, and the phone's connection; `feat:` came closest, as milestone 6 is new work, but this pull request builds none of it. | issue #707 and its comments of 2026-12-03; `frame/design.md` *Scope* | the plugin's `skills/commit-pr-convention/SKILL.md`, AgenticSeal 0.47.1 |
