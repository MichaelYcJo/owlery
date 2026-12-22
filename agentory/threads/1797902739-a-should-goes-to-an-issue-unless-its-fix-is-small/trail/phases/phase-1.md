# Phase 1: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

## What this phase found

**For phase 2, a sentence that waits on it.** H1 says that a `should` goes to a follow-up issue unless its fix is small. `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/docs/forms/the-round-record.md` say so already, and the daemon does it only once phase 2 stands. A release of phase 1 alone would ship that sentence untrue, so the plan's "Each phase can end the work item where it stands" does not hold for this phase without rewording the two sentences.

**Departures from the frame:**

- H1 states where a `should` goes for every chain. The two texts say it of a chain Owlery's daemon runs, and that in a pane the fix pass takes the finding, because `frame/design.md` *Scope* leaves a pane's chain as it is and a pane's proofer reads the same definition. `apps/desktop/test/role-bundle-texts.test.ts` also refuses a paragraph of a role's texts that names the daemon and no pane.
- `apps/desktop/role-bundle/skills/implement/fix-pass.md` changed in this phase. The form's paragraph on a finding's `verdict:` opened with "severity is for people", which H1 makes untrue, and that file cites the paragraph by those words. The paragraph now opens "A finding's `verdict:` decides it, and its `severity:` says whether the merge waits for its fix."
- `skills/code-review/SKILL.md` no longer calls "a promise the change breaks" a `must` by itself, since H1 names a *Done when* item or a decision of the issue in its place. A promise that only the frame makes is now a `must` where the round judges it a defect to fix before merge.

**Gaps of the frame, filled, for the proofer of the round to read:**

- Three texts call a kind of finding a `should` whatever it leaves unmet: a missing regression test, a test its group already covers, and a wrong sentence an agent reads. The frame does not say which rule goes first. Each text now says that a finding that leaves the issue unmet is a `must` whichever rule calls its kind a `should`, because the phase's *Delivers* cell says "always".
- S8 says "at code the broad run or the build's run passed" and not how long a passed run answers a case. Both definitions say: until a commit changes what the case reads. The proofer reads the broad gate's newest run, or the run a phase record or a close's `answer:` names, at the step that opens that record, so stage 1 opens no record early (`skills/code-review/SKILL.md` *Two stages, in order*).

**The prompts needed no change.** Neither `roundPrompt` nor `inspectionPrompt` orders a run. The case calls both with every optional line. It does not read the paragraph on the scratch folder, which `apps/desktop/src/daemon/daemon-role-sessions.ts#withScratch` adds when a session starts and which says how to run a test and orders none.

**Claims.** The new and the changed cases of `apps/desktop/test/role-bundle-review.test.ts` were seen red against the bundle as it stood before the phase:

```
agentic red --from 7144014d6 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-review.test.ts" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as 7144014d6 holds them, exit 0 at HEAD 34b8f5b49; 0 of 1 paths did not stand at 7144014d6, and 0 files of HEAD's were taken out; 4.0s)
```

They were also seen red under breaks of single sentences: five of the proofer's definition, two of the inspector's, two of the review skill and five of the form. `<breaks>` stands for the `--replace` pairs of each call:

```
agentic mutate apps/desktop/role-bundle/agents/proofer.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/role-bundle-review.test.ts" <breaks>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (8.4s)
agentic mutate apps/desktop/role-bundle/agents/inspector.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/role-bundle-review.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
agentic mutate apps/desktop/role-bundle/skills/code-review/SKILL.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/role-bundle-review.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
agentic mutate apps/desktop/role-bundle/docs/forms/the-round-record.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/role-bundle-review.test.ts" <breaks>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (7.1s)
```

The case of `apps/desktop/test/chain-prompts.test.ts` passes against the prompts as they stood, so it was seen red with an order to run written into each of four lines: the round's list of paths, its line of the failure records, the inspection's line of the gate's record and its paragraph on the answer:

```
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts -t judge" --out <scratch>/mut5 <breaks>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (26.1s)
```

`<scratch>` is the builder's scratch directory.
