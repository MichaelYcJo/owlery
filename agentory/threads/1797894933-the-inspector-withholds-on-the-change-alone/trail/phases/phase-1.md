# Phase 1: 1797894933-the-inspector-withholds-on-the-change-alone

## What this phase found

**Choices taken from the `left to the build` rows of `frame/plan.md`.**

- `memo-unread.ts` compares the two readings itself. The base holds no comparison of #1792's to call.
- The memo at the last round record's target is read at the composing of the prompt (`apps/desktop/src/daemon/stage-records.ts#memoRowsUnread`), beside `roundsUnread`, so the reading of the standing does no more work at each step.
- Places outside the policy root that state who reads a row that left the memo, beyond those *Scope* names, for the proofer of the round. The list is a sample: `git grep` over the bundle, `docs/`, `apps/desktop/src` and `apps/desktop/test` for the memo's names and for `deleted block`, with each hit read. The build changed three: `apps/desktop/role-bundle/skills/code-review/SKILL.md`, the paragraph that opens **What the diff removes from a closing memo is read here and by no script**; `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*; and `apps/desktop/role-bundle/skills/verify/SKILL.md` *And something has to read the row afterwards*. Each named the round as the only reader, which the prompt's lines made false. The search `git grep -n -i 'outgoing' -- apps/desktop/role-bundle` prints the places phase 2 rewrites.

**Departures from the frame, each in `apps/desktop/role-bundle/agents/inspector.md`.** The phase's row names one paragraph and one sentence of the definition.

- The rule *The inspection covers the audited commit, and a later run audits what came after* gained words in the last item of its list. That list says what a run after a `withheld` verdict reads and that it opens no other record, so without them such a run would leave the rows its prompt names unread, against S15.
- The sentence of the outgoing records now names the memo's open rows, and gives a closed row to the paragraph on a row no round read. S9 has the inspector read no closed row that no line of the prompt names.

**What phase 2 needs.**

- The paragraph has each row the prompt names take a row of the section's first table, as H2 gives ground (d). The definition reads an open row at step 3 until phase 2 writes S8.
- `apps/desktop/src/daemon/memo-unread.ts#MEMO_RULE_LEAD` holds the words that open the paragraph, and `apps/desktop/test/role-bundle-review.test.ts` holds them to the definition, so the paragraph keeps its opening words, in bold, where phase 2 places it.
- The prompt names no row where the memo at the audited commit reads `old form`, `no block` or `unread`, as S15 states. The paragraph says that a row no line names was read by a round, which does not hold of such a memo. Owlery checks that a memo reads at the commit of a crafter's stage (`apps/desktop/src/daemon/stage-commit.ts#memoStops`) and at no other commit, so a commit made by hand after the last round can bring such a memo to the inspector. No line tells it so. The framer reads this one: S15 decides it, and the build kept it.

**S16 is held by one new case and by cases that stood.** The new one is the chain command's, in `apps/desktop/test/chain-command-inspection-reads.test.ts`. The step owed is held by `apps/desktop/test/chain-skeletons.test.ts`, "owes no inspection and no cleared step where a check of the module does not hold at the head". The daemon's chain is held by two cases of `apps/desktop/test/chain-gate.test.ts`, "stops the chain as before where the command exits with another code" and "ends the command at a client's stopGate", whose chains hold no stage after the gate and no run block. A head that moved is held by `apps/desktop/test/stage-records.test.ts`, "writes no verdict where the tree moved under the inspector".

**Each new case was seen red against a break of what it holds**, by the commands below, run at `7bec33420`. `<out>` is a folder of the build's scratch. The cases of `memo-unread.test.ts`:

```
agentic mutate apps/desktop/src/daemon/memo-unread.ts --replace 'if (rows === null) return none;' 'if (rows === null) return { ...none, gone: [1] };' --replace 'if (target?.is !== "rows") return { ...none, closed: idsOf(closed) };' 'if (target?.is !== "rows") return none;' --replace '?.closure !== closure)' '?.closure === null)' --replace '!stand.has(id)' 'false' --replace 'before.has(id) && before.get(id)?.item !== item' 'false' --replace 'before.has(id) && ' '' --replace '.sort((a, b) => a - b)' '' --replace 'reading.is === "none" ? [] : null' 'null' --replace 'const rows = audited === null ? []' 'const rows = audited === null ? null' --replace 'round ? CLOSED_SINCE_LINE : CLOSED_LINE' 'CLOSED_SINCE_LINE' --replace 'kinds.filter(([, ids]) => ids.length > 0)' 'kinds' --replace '. Read each by the paragraph of your definition that opens ${MEMO_RULE_LEAD}' '' --tests "node apps/desktop/scripts/test-in-electron.mjs test/memo-unread.test.ts --bail 1" --out <out>/mut-memo
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (46.4s)
```

The prompt's seam, `chain/prompts.ts#inspectionPrompt`, which the case "stand in the inspection's prompt as the last of its list" holds:

```
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --replace '...(given.memo ? memoUnreadLines(given.memo) : []),' '' --tests "node apps/desktop/scripts/test-in-electron.mjs test/memo-unread.test.ts --bail 1" --out <out>/mut-prompts
red: the cases failed against the mutation (exit 1) (5.2s)
```

The seam `stage-records.ts#inspectionStage`, which the case "names each row of the closing memo closed, gone and changed" of `chain-command-inspection-reads.test.ts` holds:

```
agentic mutate apps/desktop/src/daemon/stage-records.ts --replace 'memoUnread(await memoAt(inspected), last' 'memoUnread(await memoAt(standing.base), last' --replace 'await memoAt(last.target.commit) }' 'await memoAt(inspected) }' --replace '{ memo: await memoAt(last.target.commit) }' 'null' --replace 'lastRound, memo, batches' 'lastRound, batches' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-command-inspection-reads.test.ts --bail 1" --out <out>/mut-stage2
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (58.5s)
```

The case of S16 holds code that stood, so it was seen red with each guard it names broken, `chain-command-stages.ts#owes` and `chain/step.ts#stepOwed`:

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --replace 'if (step.is === is) return step as Extract<Step, { is: K }>;' 'if (step.is === is || is === "inspection") return step as Extract<Step, { is: K }>;' --replace 'throw new Refusal(`The records owe ${owed}, and' 'throw new Refusal(`The records want ${owed}, and' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-command-inspection-reads.test.ts --bail 1 -t S16" --out <out>/mut-owes2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.2s)
```

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace 'if (owing !== null || standing.inspected === null) return' 'if (false) return' --replace 'if (owing !== null || standing.inspected === null) return' 'if (standing.inspected === null) return' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-command-inspection-reads.test.ts --bail 1 -t S16" --out <out>/mut-step2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.5s)
```

The definition's sentences, which the case "tells the inspector what a row of the memo no round read is" and the changed case on the outgoing records of `role-bundle-review.test.ts` hold:

```
agentic mutate apps/desktop/role-bundle/agents/inspector.md --replace '**A row of the memo that no round read** is read by you' '**A row of the memo no round read** is read by you' --replace 'record does not show the row'"'"'s item, it is' 'record does not show it, it is' --replace 'refuses a block that was deleted.' 'refuses it.' --replace 'Where the line no longer names something it named there,' 'Where the line differs,' --replace 'You do
not read it again' 'You
read it again' --replace 'each row the
  rule that opens **A row of the memo that no round read** has you read,
  and' 'and' --replace 'a closed row being read by the rule
   that opens **A row of the memo that no round read** alone;' '' --tests "node apps/desktop/scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail 1" --out <out>/mut-insp
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (28.0s)
```

**The two runs on the real path**, `executed` with the chain command that `pnpm --filter @owlery/desktop run build` made at `7bec33420`, exit 0, in a repository made for the run and since removed. `chain` stands for `ELECTRON_RUN_AS_NODE=1 <electron> <root>/apps/desktop/dist/chain.js`, typed in that repository, and `<answer>` for the file of an inspector's section. The commits named are that repository's. The head and the worktree's status were read before and after each refused `inspect`, and neither changed.

```
$ chain owed        (after round 1, before the gate ran)
{"step":"gate","round":1,"head":"234c1dc92742aa77f85f30b0ec1c54660017b1cc","check":"broad gate"}
$ chain inspect <answer> --inspected-by agent-inspector --model owl
The records owe the broad gate, and `inspect` records the inspection. Ask `owed` for the step.        (exit 1)
$ chain owed        (after a commit that closed row 1 alone, and a passed `chain gate`: the step is `inspection`, and its prompt's file holds)
- The rows of the closing memo closed since the last round record's target, which no round read: `unverified: 1`. Read each by the paragraph of your definition that opens **A row of the memo that no round read**
$ chain owed        (after a commit that changed a path of the gate's input: the step is `gate`, and `inspect` is refused with the same sentence, exit 1)
$ chain owed        (after the gate passed again and a commit deleted row 2: the step is `inspection`, and its prompt's file also holds)
- The rows of the closing memo that stood at the last round record's target and stand no more, which no round read: `unverified: 2`. Read each by the paragraph of your definition that opens **A row of the memo that no round read**
```

**The narrow runs** ran at `48f45b91d` over the 299 files `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed, in one call of `node scripts/test-in-electron.mjs`: 286 files passed, 12 were skipped by their own conditions, and one failed, exit 1. The failure is `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, "archives a work item whose pane runs only where the archive names the pane", where the pane's replay lacked the line printed before the archive. Issue #1155 holds that failure. The file passed three times alone at the same commit, and it reaches no code the phase changed.
