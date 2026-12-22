# Review round 1: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

```aicd
target: 02abcccd3 against origin/release/next
```

## Findings

### 1. No case fails where the daemon tells the orchestrator that a route takes an inspection when it takes none

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-judgments.test.ts:684`
evidence: executed `node scripts/test-in-electron.mjs` over twelve test files, with `inspects` replaced by `inspects: true` in the call of `weighingPrompt` at `apps/desktop/src/daemon/daemon-chain-run.ts:714`; the files stand in *Probes*
```

Why it matters: on a route with no inspection every fix owes a review round, and the orchestrator can weigh a `should` by that only where its prompt says so. The added rule of `docs/architecture.md` states the fact, and scenario S5 of `frame/design.md` rests on it. The daemon passes the fact at `daemon-chain-run.ts:714`. With that argument fixed to `true`, every case of the twelve files passed. The search is a sample of the suite: it holds the files on the weighing, the judgments and the chain's order, and not every file that starts a chain.

The case at `chain-judgments.test.ts:684` holds the other half of S5, where Owlery sends every `should` on and starts no session. The cases of `should-weighing.test.ts` give `inspects` by hand. A route with no inspection where a `must` stands open beside the `should` is run by no case found. If the argument were lost, the orchestrator would be told that a small fix buys no round, would weigh it `fix`, and the round this work removes would come back. At the target the prompt is right, as the probe of that route showed.

The case goes into the `describe` of the weighing, before the case on the refused answer (S7). Every name in it is one the file holds already.

```ts
  it("tells the orchestrator that every fix owes a round where the route takes no inspection and a `must` is open beside the `should` (S5)", async () => {
    const { adapter, started } = noted(roles({ proofer: finds([1, 2], [2], [1, 2]) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(givenWeighing(started[1]?.prompt ?? "")).toEqual({ round: 1, asked: [2], others: [1] });
    expect(started[1]?.prompt).toContain("The work item's route takes no inspection, so no inspector confirms a small fix, and every fix owes a review round.");
  });
```

```aicd
verdict: fixed b088850ff
answer: the case stands in the `describe` of the weighing, before the case on the refused answer. With `inspects: true` in the call of `weighingPrompt` it failed on the sentence of the route, and at the commit it passes.
```

### 2. The comments that list what a `judgment` stage is, and who writes close blocks, leave the weighing out

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-chain.ts:9`, `apps/desktop/src/shared/protocol-chain.ts:73`, `apps/desktop/src/daemon/record-closes.ts:6`
evidence: executed `git grep -n "settlement" -- apps/desktop/src/shared apps/desktop/src/daemon/record-closes.ts apps/desktop/src/daemon/daemon-chain-start.ts`
```

Why it matters: `protocol-chain.ts:9-11` defines the kinds of stage and lists what is stored as a `judgment` of a round: the judgment of convergence, the settlement and the fold. The weighing is now stored so too (`apps/desktop/src/daemon/daemon-chain-run.ts:715`), so one round can hold a `judgment` stage the list does not explain. The comment at line 73 lists the run's stages the same way. `record-closes.ts:6-8` names the settlement alone as the orchestrator's writer of close blocks, and the weighing writes its closes through the same function (`daemon-chain-run.ts:777`). An agent that changes either file reads the list as whole and leaves the weighing out of what it changes. The headers of `daemon-chain-run.ts` and `filing-step.ts` name both already.

The search is on one word, so a list in other words can escape it. Of what it printed, `daemon-chain-start.ts:251` speaks of the settlement alone and is right, and so is the example at `record-closes.ts:43`.

```text
apps/desktop/src/shared/protocol-chain.ts, lines 9 to 11:
 * frame's plan, a review round, a fix pass, the orchestrator's weighing of a
 * round's open `should` findings, its judgment of whether the
 * rounds are converging, its settlement of a round's open findings and its
 * fold, each of these four stored as a `judgment` of the round, its ruling on the

apps/desktop/src/shared/protocol-chain.ts, line 73:
 * rounds, its fix passes, the orchestrator's judgments, weighings, settlements and rulings, and,

apps/desktop/src/daemon/record-closes.ts, lines 6 to 8:
// read back with the record's reader before it is given. A weighing and a
// settlement write their close blocks through it
// (`chain/settlement.ts#withSettlementCloses`), and a pass hands its closes
```

```aicd
verdict: fixed e07dbced8
answer: the three comments name the weighing, with "each of these judgments" in place of a count. A search of the comments under `apps/desktop` that speak of a settlement or of convergence, a sample, found four more that left it out: who a close block defers to, where the weighing's module stands, what a stored `judgment` is, and what the cases on the records hold. The evidence command still prints `daemon-chain-start.ts:251` and `record-closes.ts:43`, right as the finding says, `filing-step.ts:2` and `:3`, which name the weighing beside the settlement, and the corrected lines.
location: `apps/desktop/src/shared/protocol-chain.ts:9`, `apps/desktop/src/shared/protocol-chain.ts:74`, `apps/desktop/src/daemon/record-closes.ts:6`, `apps/desktop/src/daemon/chain/settlement.ts:292`, `apps/desktop/src/daemon/chain/judgments.ts:8`, `apps/desktop/src/daemon/daemon-chain-run.ts:845`, `apps/desktop/test/judgment-records.test.ts:6`
```

## Confirmations

What matched: the change does what issue #1790 asks. An open `should` goes to a follow-up issue unless its fix is small, and a finding that leaves the issue unmet is a `must`. Read at `apps/desktop/src/daemon/chain/should-weighing.ts:56`, `apps/desktop/src/daemon/chain/step.ts:640` and `apps/desktop/role-bundle/skills/code-review/SKILL.md:332`, and run through a daemon in the probes below.

What matched: the seams hold. The weighing comes before the judgment of convergence, the fold and the pass, and a settlement comes before the weighing (`apps/desktop/src/daemon/chain/step.ts:640`). A `no` on convergence after a weighing settles a `should` weighed `fix`, and the pass is then told of the `must` alone. A daemon that starts again before the pass asks no second weighing. A finding that names no place is weighed by the orchestrator. A filing step holds no delegated merge, and any other left step does.

What matched: the rules the diff writes stand in both editions of the policy documents as `frame/design.md` `## Rule changes` gives them, each `to` line found in its document.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the chain's run, its loop and the stages it starts, and the weighing's own logic stands in `chain/should-weighing.ts`.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the pull request's stage, watch and merge, and the change there is a comment.

One subject: `apps/desktop/test/chain-judgments.test.ts` holds the chain where its rounds and fix passes are judged, and the weighing is one of those judgments.

One subject: `apps/desktop/test/chain-prompts.test.ts` holds the prompts a chain gives its stages, and the added case is on the fix pass's prompt.

One subject: `apps/desktop/test/chain.test.ts` holds the order of the steps a chain owes, and the added cases place the weighing in it.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` holds what the role bundle's texts say, and the added cases read the orchestrator's definition.

One subject: `apps/desktop/test/view-line.test.ts` holds the words of a work item's line, and the added case is on a merged line's count of steps.

The case candidates' command printed one line, `unreached export`, for `Roles` at `apps/desktop/test/chain-roles.ts:410`. It is no case. It is the type of the parameter of `roles()` in that file, it stood at the base, and the diff changes comments in it alone, so it stands.

What the round judged of the gaps the build filled: each choice `trail/phases/phase-3.md` and `trail/phases/phase-4.md` name holds. A marked step whose commit has not landed holds no merge, which *Judgments of the run* of `frame/plan.md` records.

A step marked taken after the merge is committed on the work item's branch alone, so the base goes on reading `left`. That stood before this work for every left step of a pull request a person merged, since `apps/desktop/src/daemon/daemon-word.ts` commits a mark on that branch. This work makes it common, because a delegated merge waited for each left step before.

The sentence this work writes into `apps/desktop/role-bundle/agents/inspector.md` on the filing step agrees with the branch of #1793, whose ground on a left step gives no reason for a filing step. The two branches conflict in one other paragraph of the file, on the gate Owlery holds.

## Nits

| What differs | Location |
|---|---|
| The memo says that nothing is left undone, and the phase record names a repair as a work item of its own: a daemon that ends between writing a judgment and its commit leaves the first decision and its step beside the second | `agentory/threads/1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small/gaps.md` *Not done* |
| The record says that a weighing whose commit was cut off is made again. A weighing that sends no finding on is not: it is read from the worktree, the pass goes on from it, and it is committed with a later record | `agentory/threads/1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small/trail/phases/phase-3.md:21` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite with its built-app files, the lint and the typecheck pass over the branch | `gaps.md` *Not verified* | the broad run |
| Whether a finding a weighing sent on, which no pass fixed, should count toward a chain's third finding. It counts today, and the frame leaves the count of three out of scope | `apps/desktop/src/daemon/chain/finding-chains.ts` | #807, which measures that count |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, a probe in a copy of the tree, five cases | four passed. A finding a weighing sent on counts in a chain of three. A `no` after a weighing settled the `should` weighed `fix`, and the pass was given the `must` alone. On a route with no inspection the prompt said that every fix owes a round. A running daemon merged past a filing step and did not merge past another left step. The fifth failed by the probe's own error: its crafter threw |
| the same file, `-t P3`, its crafter corrected | passed: a daemon closed after the weighing's commit and started again ran the pass, a round and the inspection, and asked no second weighing |
| the same file, `-t P6`, a case added after | passed: a weighing of `fix` alone, written and not committed, was read from the worktree and committed later, and was not asked again |
| `node scripts/test-in-electron.mjs` over `chain-judgments`, `chain-handover` and `chain-start`, with `inspects: true` in the call of `weighingPrompt` | 72 cases passed, so none caught the break |
| the same break over `should-weighing`, `chain`, `chain-judgments-route`, `chain-settlement`, `chain-skeletons`, `chain-standing`, `chain-pull-request`, `judgment-records` and `chain-turn` | 223 cases passed, so none caught the break |
| `node scripts/test-in-electron.mjs test/chain-judgments.test.ts -t "every fix owes a round"`, with finding 1's case added in the copy | passed at the target's code, and failed on the sentence of the route with the same break |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the seven files the `One subject:` lines name |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0 and one line, on `Roles` |
| `git merge-tree --write-tree HEAD` with the remote branch of #1793 | exit 1, one conflict, in `apps/desktop/role-bundle/agents/inspector.md` |
