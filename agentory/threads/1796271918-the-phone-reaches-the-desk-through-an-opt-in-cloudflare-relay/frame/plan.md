# Implementation Plan: the phone reaches the desk through an opt-in Cloudflare relay (#715)

## Technical context

The tree as read at `a7a6c9d4`.

The work changes no file outside its own directory. Its `## Rule changes` name `docs/architecture.md` and `docs/architecture.ko.md` *Connecting from outside: phones and other machines*, *Measure before building* and *Open decisions*, and `docs/roadmap.md` and `docs/roadmap.ko.md` *Milestones* and *After the first version*, as #707's design leaves them. The structural assumptions stand in `frame/design.md` *Grounding*: the settle's draft writes #707's operations into those sections first, no other unsettled design changes them, no index stands in the policy root, the twins are held by their counts of lines opening with `#` and `|`, and no case of the suite reads them.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Write the change as operations of `## Rule changes` whose `from` is #707's `to`, for the release's settle | The settle's draft places #707's operations first, and an operation whose `from` #707's text does not hold is printed `not placed` and written by hand | chosen: `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* routes a work item whose subject is not the policy root through `## Rule changes`, and #707's operations on the same sections are not settled; the draft on a clone of this design's commit placed every operation (`frame/design.md` *Grounding*) |
| Edit `docs/` directly in this pull request | The settle of the same release then writes #707's operations over sections they no longer hold, and its `from` is not found anywhere | rejected: the policy root is not this work's subject, and #707's operations stand unsettled |
| Write each `from` against the text at the base, before #707 | The draft writes #707's text first, so every such `from` is gone when its turn comes and the settling session writes the whole section by hand | rejected: the settle writes in merge order, and #707 merged first |
| Keep #707's structure: Tailscale embedded in both apps through `tsnet`, a relay built and not opened | Use from outside waits on a Tailscale login per person; the iOS app rests on App Review's reading of guideline 5.4, which nobody has read for such an app (#712 open); the desk ships a Go helper and the nodes' log upload has to be built out. Its premise, that Owlery pays nothing, holds for the relay's free stage too | rejected: the owner chose the relay on 2026-12-03 (`routing.md`), and the premise that kept the structure no longer separates it from the relay |
| Replace it: the same local network directly, Owlery's relay offered at pairing, Tailscale the person installs | A day that reaches the free limit leaves people with no relay until 00:00 UTC, and a growing use makes such days frequent | chosen: the owner's shape in #715; the person is told at pairing, the same Wi-Fi and Tailscale still work on such a day, and the cap-hit count moves the relay to its second stage (`frame/design.md` *Scope* items 1 to 3) |
| Run the relay on a small server (Fly.io) from the start | An always-on server and its bill from the first day, before anyone relays | rejected for the first stage: Durable Objects with hibernation hold idle connections at no cost, and the server is where stage 2 moves the relay |
| Run `iroh-relay` as the relay | The iOS app carries a native library for it, which #707's comments counted as a cost | rejected: the owner chose a WebSocket relay on Durable Objects; the row on the relay's server goes from *Open decisions* (`frame/design.md` *Scope* item 5) |
| Give each pairing a daily share of the free limit from stage 1 | A share set too low stops a person's relay while the account's day still has room | chosen: the free limit is one account's and every pairing shares it, so without a share one person's session spends everyone's day; milestone 6 sets the share from the measurement of `frame/design.md` *Scope* item 4 |
| Keep every cap of the relay's code for stage 2, as #715's body drafted it | One pairing's heavy use reaches the account's free limit early and stops the relay for everyone | rejected: the shared limit makes a share a stage 1 need, and #707 already built request limits with the relay |
| In stage 2 on the paid plan, keep Owlery's caps in the relay's core, with Cloudflare's spending limit for Durable Objects and its budget alerts beside them | A cap in the core that miscounts lets the bill run while connections stay open | chosen: Cloudflare's limit blocks new requests through an object and backs up the core where it fails; the core covers what Cloudflare's limit leaves running (`frame/design.md` *Grounding*, the weighing's spending stop row) |
| Rely on Cloudflare's spending limit alone in stage 2 | Messages on connections already open keep running past the limit, and its blocking is not instantaneous and can overshoot | rejected: the relay's traffic is messages on held connections, which the limit does not block |
| Have the relay record the cap-hit days itself | A record kept where the refused limit also stops it loses the very day it should record | chosen: the record is the relay's own and rests on no report from the daemons; the rule asks for a store the refused limit does not stop, which milestone 6 picks |
| Have each daemon record the days its relay was refused | No daemon reports to Owlery, and telemetry stays an open decision in `docs/roadmap.md` *Open decisions*, so Owlery would never see the count | rejected |
| Count cap-hit days from Cloudflare's analytics alone | The analytics "reflect actual usage" and show no refusal, and their count of incoming messages may not be the free limit's (Q1) | rejected as the measure, kept beside the relay's record as a check |
| Start stage 2 at three cap-hit days in any seven days in a row | A week of three spikes starts the paid plan and the move that a quieter month would not need | chosen as the default (`frame/questions.md` Q3): it reads a growing trend within a week, and what it starts is what the owner set for days that reach the cap, the paid plan's bill billed at 20:1 and a move the core's module keeps small |
| Start stage 2 at any one cap-hit day, or at a count a month | One day starts it on a single spike; a month sees a trend weeks late | rejected |
| State in the rule what the desk and the app say at pairing and at a refusal, and leave their words to milestone 6 | Milestone 6 words them to differ in meaning from the rule | chosen: `docs/design.md` *The voice of the window's words* governs the words, and the app they appear in is not built |
| Take out *After the first version*'s item on opening the relay, and add none for stage 2 | A reader of the roadmap finds no word of the relay's stages there | chosen: the relay opens with milestone 6, and stage 2 is placed by its cap-hit count in `docs/architecture.md`, not by the end of the first version |
| Each further place outside the policy root that states the embedded node, the Go helper or the relay built and not opened, beyond those `frame/design.md` *Grounding* names as printing nothing | A place the search did not reach still states the old path after the settle | left to the build: the search of *Grounding* is a sample of the words; the proofer stands on each further place the build finds, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | `frame/design.md` *Scope* items 1 to 7, as the settle's draft writes them; item 8 is the orchestrator's act after the merge. The phase changes no file outside the work item's directory | No suite's input changes: the phase writes under `agentory/threads/` alone, which every entry of `Check inputs` in `agentory/config.json` leaves out. The run on the real path, for #715's first *Done when* item: in a `git clone --no-local` of the branch at the phase's commit, `agentic settle --draft --released-at HEAD` prints no `not placed` line, reading this design in the tree. In that clone, phase 1's absence search below prints nothing and exits 1, and `node scripts/documents-check.mjs` exits 0. #715's second *Done when* item is `frame/design.md` *Grounding*'s weighing, which review reads; its third, #712's close, is the orchestrator's after the merge | 8f2b2531 |

Phase 1's absence search, run from the clone's top level after the draft. It is to print no line, so it has no keep file:

```
git grep --no-color --no-line-number -P 'tsnet|helper process|[Ee]mbedded Tailscale|Tailscale embedded|embedded node|embedding Tailscale|built and not opened|relay path|보조 프로세스|넣은 Tailscale|넣은 노드|Tailscale을 넣|중계 경로|#712' -- docs ':!agentory/threads/1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay'
```

Run on the drafted clone of `a7a6c9d4`, before this design, it printed the lines `frame/design.md` *Grounding* names, so the pattern finds what it looks for; run on the drafted clone of `01231aae`, which holds this design, it printed nothing (executed).

## Overlap with the release

No open work item of the release meets this work: as read on 2026-12-03, no pull request into the release branch stood open, and #707, whose operations this design writes over, merged as #713 at `304b692c`.

## Operational impact

None for a deployer: the work changes documents through the settle, and no code, dependency or environment variable. Once this work merges, #712 is closed by hand as moot by the orchestrator (#715's *Done when*). The release's settle writes this design after #707's, and #707's open `gaps.md` row on App Review and the embedded node is moot by this design (`frame/design.md` *Scope*, Out).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-03 | Which prefix the pull request's title takes: `docs:`, since the work changes the policy documents alone, through the design's rule changes the settle writes after #707's: the phone's outside path as an opt-in Cloudflare relay with a staged free-to-paid plan, and Tailscale the person installs; `feat:` came closest, as milestone 6 will build the relay, but this pull request builds none of it. | issue #715 and the owner's words in `routing.md`; `frame/design.md` *Scope* | the plugin's `skills/commit-pr-convention/SKILL.md`, AgenticSeal 0.47.1 |
