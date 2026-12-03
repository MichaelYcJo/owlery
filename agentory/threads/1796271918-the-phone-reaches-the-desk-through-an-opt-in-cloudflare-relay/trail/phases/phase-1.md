# Phase 1: 1796271918-the-phone-reaches-the-desk-through-an-opt-in-cloudflare-relay

## What this phase found

The phase changed no document under `docs/` and no code, and of the frame only the phase's Status cell in `plan.md`. It ran the settle on a clone and read what the draft wrote. Each run below was made in `git clone --no-local` of this worktree, checked out at `4e63a26a`, under the crafter's scratch directory.

**The draft placed every operation.** `agentic settle --released-at HEAD` printed no `not placed` line, and its 36 operations of this design read `from not found, to not found`, which is the state before any document is written (executed). `agentic settle --draft --released-at HEAD` printed `placed 194 of 194 operations in docs/` and no `not placed` line (executed). The 194 are the operations of every released design of the draft, this design's 36 among them.

**The absence search printed nothing.** The search of `frame/plan.md` *Phases*, run from the clone's top level after the draft, printed no line and exited 1 (executed). A pattern that finds nothing is shown to look at the right words by `frame/plan.md`'s own run on the clone of `a7a6c9d4`, which the frame records; this phase did not repeat that run.

**The documents check passed.** `node scripts/documents-check.mjs` printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0 (executed).

**Each drafted section holds its `to` text.** The `agentic settle` output does not say whether a drafted section reads as the operation's `to` says, so a script of the crafter's (`check_ops.py` in the scratch directory) took each of the 36 operations of `## Rule changes`, read its `to` and `from` fields, and tested the drafted documents:

- For an operation that is `change` or `add`, every non-empty line of its `to` appears in the drafted document named by its `file`.
- For an operation that is `change` or `remove`, no non-empty line of its `from` remains in that document.

All 36 operations passed, both English and Korean documents among them (executed). The script was shown red: on the clone with the draft stashed, 28 of the 36 operations failed, and with the draft back, none did (executed). The 8 that pass without the draft were not traced one by one.

**What the check does not show.** It proves that the text is there, line for line. It does not prove that the lines stand in the order the sections give them, or that a Korean line says what its English twin says. The crafter read the drafted English section *Connecting from outside: phones and other machines* whole, and read the Korean `to` text of the first six operations of that section where it carries a number, a name or a quotation. It did not read the other Korean sections line by line. The proofer stands on that reading of the Korean pairs.

**A place outside the policy root that states the old path: none found.** The frame leaves this to the build (`frame/plan.md` *Alternatives considered*, last row). The crafter searched the clone, outside `docs/` and outside this work item's directory, with:

```
git grep -n -i -l -E 'tailscale|relay|릴레이|중계' -- . ':!docs' ':!agentory/threads/1796271918-*'
git grep -n -i -P 'tsnet|embedded (tailscale|node)|tailscale (node|embedded)|go helper|helper process|relay.*(built|not opened|unopened)|iroh|DERP' -- . ':!docs' ':!agentory' ':!*.lock' ':!pnpm-lock.yaml' ':!package-lock.json'
```

The first listed the records of #707's work item (`agentory/threads/1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection/`, whose settle removes them), `apps/desktop/role-bundle/skills/core/SKILL.md` and `apps/desktop/src/daemon/hooks.ts`. The last two use the word "relay" in an unrelated sense: a sentence about an orchestrator that "relays one finding", and the constant `RELAY` that pipes a hook's event to the daemon's socket. The second printed two lines of `apps/desktop/src/daemon/chain/answers.ts`, where `underPlace` contains `derP` and the search ignores case, so neither is the Go helper or an embedded node (executed). No Go source, no embedded node, no unopened relay and no `tsnet` stand outside `docs/`. The search of words is a sample: a place that states the old path in other words is not reached, and the proofer reads `docs/` where the settle's other designs wrote near these sections (`docs/design.md`, `docs/iadd.md`, `docs/product.md`, `docs/testing.md` also changed in the draft, by those designs and not this one; none of them mentions Tailscale or the relay, by `git grep -n -i -E 'tailscale|relay|중계' -- docs/*.md` outside the two documents this design changes, which printed only the `docs/roadmap.md` and `docs/roadmap.ko.md` milestone 6 rows).

**The cases of the suite that read the changed documents.** `node apps/desktop/scripts/tests-reading.mjs docs/architecture.md docs/architecture.ko.md docs/roadmap.md docs/roadmap.ko.md` printed nothing and exited 0 (executed). Over every document the draft changed, the same command printed `apps/desktop/test/themes.test.ts`, which reads `docs/design.md`, a document another design changes. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/themes.test.ts`, run from `apps/desktop` in the clone, passed 17 of 17 tests (executed). No case was written, because the phase adds no behaviour. The clone had no `node_modules` of its own, so the crafter linked those of the main checkout, which is one release earlier; the run proves that the case passes on the drafted `docs/design.md` and says nothing of the dependencies the release pins.

**The frame holds.** The frame's paths, the 36 operations, the absence search and the commands of its *Verified by* cell exist and behave as stated at `4e63a26a`. No `chosen` row or handover needed to change, and no gap of the frame was filled.

**Q1 to Q3 stay open for a person**, with the defaults of `frame/questions.md`; `gaps.md` lists them. The documents state each default as the frame wrote it: every figure and share on one message to one request, no same-day return of the relay, and the weighing of the second stage at three cap-hit days in any seven in a row.

**The closing read.** The commands of `agentic range` and its output are quoted in the hand-back of the crafter, which wrote this record before it ran them.
