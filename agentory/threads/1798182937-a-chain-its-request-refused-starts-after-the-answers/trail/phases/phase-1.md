# Phase 1: 1798182937-a-chain-its-request-refused-starts-after-the-answers

## What this phase found

**The frame held against the tree, but for one line R1 does not list.** The scenarios, *Scope* and the four items of `## Rule changes` are built as they read. The comment of `answerBatch` in `apps/desktop/src/shared/protocol.ts` also stated the old outcome of a refused start, and none of R1's searches prints it. The last search below found it, and it is rewritten. Three choices are the build's own:

- *The form in which the refusal carries its wait*, a `left to the build` row. `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart` gives a `StartWait`, `{ waits: "request" | "questions", says }`, where a wait refuses the start, and a sentence as before for any other refusal. The start throws a `StartWaits` that holds it, and `apps/desktop/src/daemon/chain-restart.ts#restartStopped` takes what was thrown, so a caller that hands on the error alone hands on its kind. The unit keeps its name. Judged against `frame/design.md` *Scope* item 2.
- *Which marks a chain that is stored `stopped` keeps*, a `left to the build` row. It keeps the marks of its rest, as the four ways that asked `restartStopped` did. The request's turn and the hold on the work a build is built after now do the same. A chain that rests on the request or is `parked` keeps none of them, as S5 asks.
- *The usage limit's turn where a value still holds the chain and its pull request merged* does not ask `restartStopped`. It stores `stopped` with the refusal alone, as before: a merged pull request is no wait (S6).

**A chain is started once.** No case of this phase forces an order inside the daemon, so this rests on a reading. Every start again and the request's turn run as steps of the one queue of changes of the work item's repository, so two of them never run side by side. An answer to the batch writes its record and then queues the request's turn. A start again that is refused stores the rest within its own step. So a turn an answer queues behind that step finds the chain at rest, and an answer written before the start read the record is seen by the start itself. A second start finds the chain `running` and leaves it. The two cases of S4 answer both kinds of question one after the other and at once, and count one build session for the first work item in each.

**The chain is found after the daemon's end.** The next daemon's start queues the turn of each request that holds a parked chain or one that rests on the hold. The case of S1 and S8 ends the daemon between the two answers and reads the rest, then the start, on the next one.

**Where this meets #1258.** Its branch was read at `origin/fix/1258-parallel-work-does-not-fill-the-disk` and none of it was merged. Its wait for disk space holds a session inside a chain that runs. It refuses no start, so it gives `whyNoStart` no new kind, and it changes no source file of this phase. Both change `docs/architecture.md` and `docs/architecture.ko.md`, in different paragraphs. A chain the answers start may then wait for disk space at its first session while it reads `running`.

**The cases fail without the change.** With the sources as they stood before the phase:

```
agentic red --from b4143d85c --timeout 0 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-handover-cut.test.ts -t 1987" apps/desktop/src
```

The last line it printed: `agentic red: red (exit 1 with the paths as b4143d85c holds them, exit 0 at HEAD 8c925cc91; 0 of 1 paths did not stand at b4143d85c, and 0 files of HEAD's were taken out; 403.4s)`. All four cases failed.

**Each caller of the one decision is held.** Each mutant hands on the refusal's words in place of what was thrown, so its kind is lost. `T` stands for `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs`:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --timeout 0 --replace "chain, from, error, () =>" "chain, from, new Error(String(error)), () =>" --replace 'chain, "request", error, () =>' 'chain, "request", new Error(String(error)), () =>' --replace 'chain, "cut", error, () =>' 'chain, "cut", new Error(String(error)), () =>' --tests "T test/chain-handover-cut.test.ts -t 1987 --bail 1"
agentic mutate apps/desktop/src/daemon/daemon-prerequisites.ts --timeout 0 --replace '"prerequisites", error, () =>' '"prerequisites", new Error(String(error)), () =>' --tests "T test/prerequisites-turn.test.ts -t 1987"
agentic mutate apps/desktop/src/daemon/daemon-usage-hold.ts --timeout 0 --replace '"usage", error, () =>' '"usage", new Error(String(error)), () =>' --tests "T test/usage-hold-turns.test.ts -t 1987"
agentic mutate apps/desktop/src/daemon/chain-restart.ts --timeout 0 --replace 'waits === "request" ?' 'waits === "questions" ?' --replace 'const { stages } = chain;' 'const stages = chain.stages.slice(1);' --tests "T test/chain-restart.test.ts"
```

Their verdicts, in that order: `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1208.8s)`; `red: the cases failed against the mutation (exit 1) (37.9s)`; `red: the cases failed against the mutation (exit 1) (5.7s)`; `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.9s)`.

**The search for the facts the phase changed.** The facts are what a start Owlery makes again becomes when it is refused, and the unit that decided it for the request's turn.

```
git grep -nE "restartStopped|turnStopped|notStartedSays|where a parked chain|refused stops the chain|is refused leaves the request" -- apps docs
git grep -nE "own open questions|open questions refuse" -- apps docs
git grep -n "turnStopped" -- apps docs scripts
git grep -nEi "(start|starts|started)[^.]*refus[^.]*(stopp|leaves|park|rest)" -- apps/desktop/src docs/architecture.md docs/roadmap.md README.md
```

Left standing beside the rows R1 marks `stands`:

- `apps/desktop/src/daemon/daemon-chain-start.ts`, "start is refused (`whyNoChain`) the chain is `stopped` with a sentence": the first start after a creation, which *Scope* leaves out.
- `apps/desktop/src/main/main.ts`, "an app that is refused leaves the running one's files": another subject.
- `docs/architecture.md`, "Before each stage of the daemon's chain that runs a session": it says that a merged pull request stops a chain that waited for the usage limit, which still holds.
- `apps/desktop/src/shared/protocol-chain.ts` and `apps/desktop/src/daemon/daemon-usage-hold.ts`: the sentences this phase wrote.

**What was run.** The phase's row names the test files `node apps/desktop/scripts/tests-reading.mjs` prints for the change. They are 471 files, near the whole suite, since the change touches `apps/desktop/src/shared/`. This phase ran the six test files it changed (84 cases passed) and twelve more that hold the chain's starts, its store, the answers and the checks over the whole tree. Those twelve passed with two of the six, 213 cases in all. The broad run takes the rest.
