# Implementation Plan: a verifying round and a later inspection resume their role's session

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Two bounds on a resume: a context of at most 200,000 tokens, and a cache the provider still keeps (H4 d) | Where the estimates behind the number are wrong, a resume near the bound costs more than a new session | chosen: both follow from what a call pays, and *What a round costs* in `frame/grounding.md` gives the formula. The measurement of Q1 replaces the estimates, and the number is written again from it before phase 2 |
| Keep a new session for every stage, the structure of today | Each verifying round and each later inspection loads again what its role's last session read | chosen for every case H4 leaves out, and as the state the work goes back to where the reading of the saving shows none |
| The conversation is found from the committed records and the ledger at each start (H4 a to c) | A pane's round, or a round whose entry a crash cut, has no session to find | chosen: the daemon keeps no position of its own, and such a stage starts fresh |
| The adapter takes away what the conversation used before (H3) | An earlier entry with no cost would leave its part in the later one | chosen: H4 (c) lets a conversation be resumed only after finished entries, so each has its cost |
| A resume that fails fails the stage, and the next start is fresh | A person whose chain stops there has to start it again | chosen: H4 (f) reads that the conversation is kept before the start, so the case is rare, and one stage keeps one session |
| Resume an inspection after `undecided` and after a lapsed `cleared` too | The issue names `withheld` alone | chosen: the same session, bound and rule serve all three, and after `undecided` the daemon starts the next inspection right after the ruling, when the cache still holds |
| A stage that waits for the machine after the decision may pass the cache's time | It writes the context once more | chosen: it costs money once and is never wrong, and deciding on the cache's time again after the wait would write the prompt twice, while whether somebody took the conversation up is read once more as the session starts (H4 (f)) |
| The name of the units inside `session-resume.ts`, and how the chain hands the decision to the launch | None | left to the build: H1 to H5 state all that crosses a phase, and no other program calls these units |
| Which bytes the digest of the rules covers beyond the three named in H1, and its algorithm | A digest in another spelling reads as another text, so one stage starts fresh | left to the build: only the daemon compares it, and the fresh start is right either way |
| Each further comment, docstring or message that calls a round or an inspection fresh, outside the policy root | A reader is told of a fresh session where one was resumed | left to the build: the proofer of the round after the phase reads what the build found in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

A phase's narrow runs are the test files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the paths it changed, each run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. They belong to the suites `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`, whose whole runs are the broad gate's. Each phase also runs `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs`. Phases 1 and 2 change `apps/desktop/src/shared/`, a path the `screenshots` entry of `Check inputs` in `agentory/config.json` selects; no view changes, so the work item commits no shot.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The cost ledger says, for each role session, how large its context came to stand, until when the provider keeps it, and which rules it ran under. *Scope* item 1; H1; S1, and S2 for `kept`; the part of the ledger's items of `## Rule changes` that names those three, in both editions. It merges on its own. | The narrow runs. S1 on the real path: the build runs the installed Claude Code against `apps/desktop/test/model-stand-in.ts`, by hand as `pnpm --filter @owlery/desktop run role:refusal` does, and reads the entry it leaves. | 2bf8dd51c |
| 2 | H1, and the answer to Q1 | A verifying round goes on from the session of the round before it, under the bound. *Scope* items 2, 3, 4 and 7, and of item 6 the round's docstring; H2 to H4, and of H5 and H6 the round's part; S2 to S6, S8, S11 to S13 and S15 to S17; the items of `## Rule changes`. The sentences of the option's row and of `docs/product.md` that name both stages name the round alone until phase 3. | The narrow runs. The issue's first *Done when* item, for a round, and its second: a run by hand of the installed Claude Code against the same stand-in model that takes a work item through round 1, a fix pass and round 2, and reads both entries. The issue's third: a case that reads the two fields from a ledger file. What a proofer does under the new rule needs a session on a login, so the orchestrator takes it: one chain of the built app through round 2 on a small work item, reading that the second entry names the first session and costs its own part. | b1dcd85fd |
| 3 | H1 to H4 | An inspection after the first goes on from the inspector's last session, under the same bound, and is handed only what changed since. *Scope* item 5, and of item 6 the inspection's docstring; of H5 and H6 the inspection's part; S7, S9, S10 and S14; the rule of *The rule phase 3 writes* below, and that stage's name in the sentences phase 2 left at the round. | The narrow runs. The issue's first and second *Done when* items, for an inspection: the same kind of run, through a `withheld` verdict, a commit and the next inspection. What an inspector does under the new rule needs a session on a login, so the orchestrator takes it with the run of phase 2, on a work item whose first inspection withholds. | 52ffb38db |

**Where the work is cut.** The orchestrator cut it on 2026-12-22: phases 1 and 2 merge as the first pull request, which is part of #1794, and phase 3 as the second, which closes it. The second is built on a branch of a new name, cut from the release branch once the first pull request and #1793 have merged, and the routing record names that branch then. Phases 1 and 2 merge on their own: with them alone a verifying round goes on from the round before it, and every inspection starts a new session as it does today.

### The rule phase 3 writes

`frame/design.md` *Rule changes* holds the rules phases 1 and 2 wrote, as items that quote their documents, and gains this one once phase 3 has written it into both editions, with a check on `apps/desktop/test/session-resume.test.ts`.

| Rule | Document |
|---|---|
| A later inspection resumes the session of the newest one under the bound a verifying round has, is handed what changed since the commit that inspection read, and starts a new session where a review round read the branch after that commit; a first inspection never resumes, and no session that built the work inspects it | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges* |

## Overlap with the release

Read on 2026-12-22: the issues #1790, #1791, #1792, #1793 and #1795, the order in the description of the release's milestone, and the frames of #1792, #1793 and #1795 as their local branches held them. No frame of #1790 or #1791 stood that day.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1793 | Phase 3. The rule of `apps/desktop/role-bundle/agents/inspector.md` on a later run, which H6 has a resumed inspector follow and H4 (a) takes its condition from; `apps/desktop/src/daemon/chain/prompts.ts` and `apps/desktop/src/daemon/stage-records.ts` | #1793 | The rule is written there, and its frame orders it so. Phases 1 and 2 do not wait for it |
| #1790 | Phase 2. `apps/desktop/role-bundle/agents/proofer.md` and `skills/code-review/SKILL.md`, and which round is owed. H4 asks only which round it is and what the round before it left, so it holds under either rule | either | The two change different sentences. Fewer verifying rounds make the saving smaller, so the reading of the saving is taken after both |
| #1791 | Phases 2 and 3. The proofer's and the inspector's definitions, where it has a role open a file at the section its step names | either | Different sentences. It lowers what a fresh session loads, which lowers the break-even of the bound, so the reading is taken after both |
| #1792 | `apps/desktop/src/daemon/daemon-chain-run.ts` and `chain/prompts.ts`. Its hold on an open row stands before the inspection starts | either | The hold starts no session, so it reads the same before a new session and a resumed one |
| #1795 | Phase 3. Its phase 4 adds lines to the inspection's prompt | either | The lines stand beside H5's and neither reads the other |

## Operational impact

The work adds no migration, no environment variable and no dependency. A line of `ledger.jsonl` gains two fields. A daemon of an earlier release reads such a line and drops them, and this one reads an older line with both null, so the first verifying round after an update starts fresh. Every inspection starts a new session until phase 3 merges. A repository whose verifying rounds resume shows two stages with one session id in its ledger.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | Phases 2 and 3 are built, and the bound of H4 (d) stays at 200,000 tokens. | Each resumed run of the verifying round cost less than each fresh one, 0.85 and 0.86 against 1.45 and 1.41 US dollars, and the formula with the measured sizes gives the same bound for a round of the estimated length. | `frame/questions.md` Q1; `frame/grounding.md` *What the measurement of Q1 showed* |
| 2026-12-22 | The adapter gives the digest of the rules a start would run under before the start, by the function phase 1 wrote. | H4 compares the digest before the daemon starts the stage, and phase 1's `RoleRun.rules` exists only once a run has started. | `trail/phases/phase-1.md`; `apps/desktop/src/daemon/adapters/claude-roles.ts#rulesDigest` |
| 2026-12-22 | Which prefix the pull request's title takes: `perf:`, since a verifying round reads again what its role's last session read, and the change takes that cost away. | The issue's title and `trail/phases/phase-2.md` | the titles merged into the release branch |
| 2026-12-22 | A round whose stage runs a repository's own proofer definition starts a new session. | The rule a resumed round works under stands in the bundle's definition alone, and a second copy of it in the prompt would have to be kept in step. The repository keeps what it has today. | `round-1#3`; `docs/architecture.md` *Code runs the order, the orchestrator judges* |
| 2026-12-22 | A round goes on from an earlier session only where nobody wrote to that conversation after its entry ended and no process runs it. | A person's words in it would reach the proofer's judgment with no record saying so, and the size and the cost the ledger holds would no longer be the conversation's. | `round-1#2`; `docs/architecture.md`, the rule that one conversation is not opened in two processes |
| 2026-12-22 | The reading of the saving counts, beside the cost, the findings that resumed and fresh verifying rounds reopen. | In the measurement for Q1 one fresh run reopened a finding that both resumed runs confirmed, and a reading of the cost alone would not show a round that became less strict. | `frame/questions.md` Q1; round 1's *Not judged* |
| 2026-12-22 | `apps/desktop/test/chain-resume.test.ts` stays in the daemon layer past its budget of 60 s: the first broad gate's run read 79.9 s, at a 1-minute load that went from 13 to 45, and the file took 52 and 53 s in two runs beside other work. | Its cases hold what a call of `session-resume.ts` cannot show: which conversation and prompt a round's session is started with, what its ledger entry names after it ended, the wait for a turn, the look at running conversations, the start after a restart of the daemon, and the account and the model the daemon hands the decision. The decision's own cases are calls, in the logic layer, in `session-resume.test.ts`. | `docs/testing.md` *The budget* and *The layers* |
