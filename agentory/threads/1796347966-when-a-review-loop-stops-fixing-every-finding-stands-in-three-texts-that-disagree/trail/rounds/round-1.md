# Review round 1: 1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree

```iadd
target: a23010c7 against origin/release/v0.4.0
```

The round reviewed the branch against `origin/release/v0.4.0` at `df598a17`, which is the merge base and the base tip. The work's own commits are `5b7db81c`, `00b4d890` and `f55788f6`. The merge `a23010c7` brought in #826 (`df598a17`), and `git show --remerge-diff a23010c7` prints no hunk, so git made the resolution and no person changed a line of it. What the merge brought is read here only for whether it contradicts this work: `chain-command-stages.ts` at the head prints `chains` beside #826's `handed` keys, and no key of `given` is named `chains`.

No earlier round exists, so nothing is carried from one. Every verdict below was reached at the target.

## Findings

### 1. The case of the orchestrator's definition cannot fail where the reopen or the regression signal returns

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/role-bundle.test.ts:765`
evidence: read `apps/desktop/test/role-bundle.test.ts:741`, `apps/desktop/test/role-bundle.test.ts:765`, `apps/desktop/role-bundle/agents/orchestrator.md:299-301` at `origin/release/v0.4.0`
```

Why it matters: acceptance row 17 of `frame/design.md` promises that `agents/orchestrator.md` states none of the signals `## Removes` names. The first two rows of `## Removes` are the signal of one `reopens:` line and the signal of one `regression:` line. The case pins their removal with one item of its `gone` list at `role-bundle.test.ts:765`: `` "is enough for `no`:\n- A finding carries a `reopens:` line" ``. That item is checked against `flat`, which line 741 builds as `definition.replace(/\s+/gu, " ")`. `flat` holds no newline, so a string that holds `\n` is never contained in it, and the assertion passes whatever the definition says. Nothing else in the case forbids the two bullets. The positive pin `"Two signals say the rounds are not\nconverging"` holds the count of signals and not which ones they are. So a later edit that brings back `- A finding carries a \`reopens:\` line: a fix that was closed did not hold.` or the `regression:` bullet passes the suite.

The phase record claims that "`test/role-bundle.test.ts` names each removed sentence as gone" (`trail/phases/phase-1.md`, *The census of the removed sentences*). The census search ran on five other phrases, and these two bullets hold none of them. So the claim holds for the other removed sentences and not for these two.

The fix pins each removed bullet as `flat` holds it. The base's text is `orchestrator.md:299-301` at `origin/release/v0.4.0`. The fix takes the dead item out of the list.

```ts
    for (const gone of [
      "a `no` stops the chain for the person",
      "So a `no` argues for its stop",
      "one of four judgments",
      "first four signals",
      "Two rounds in a row each raise",
      "raises it again",
      "raised again",
      "A reopen or a regression located",
      // The two signals `## Removes` of #801 names first, as `flat` holds them.
      "A finding carries a `reopens:` line: a fix that was closed did not hold.",
      "A finding carries a `regression:` line: a fix broke what an earlier round had read as holding.",
    ]) expect(flat, gone).not.toContain(gone);
```

The fix pass shows each new item red against `origin/release/v0.4.0`'s `agents/orchestrator.md` before it commits it (contract rule 15).

```iadd
verdict: fixed d631b9f3
answer: The dead item `is enough for `no`:\n- A finding carries a `reopens:` line` is out of `gone` at `role-bundle.test.ts:765`, and the round's two items stand in its place, as `flat` holds them. Against `agents/orchestrator.md` at `origin/release/v0.4.0` the dead item is absent from `flat` (it passes whatever the text says), and both new items are present, so the case fails there. At HEAD all three are absent, and `role-bundle.test.ts` passes.
```

### 2. The frame and the plan say that an older build fails at a `follow-up` settlement, and it settles the round again instead

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree/frame/plan.md:88`, `agentory/threads/1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree/frame/design.md:84`
evidence: read `apps/desktop/src/daemon/chain/step.ts:383` (unchanged by the diff), `apps/desktop/src/daemon/chain/settlement.ts:132` and `apps/desktop/src/daemon/chain/settlement.ts:263` at `6c743aa4`
```

Why it matters: `frame/plan.md` *Operational impact* is copied into the pull request's body by `agentic pr-body`. It says: "An Owlery built before this work that reads a record holding a `follow-up` settlement fails that stage and says why". Acceptance row 16 of `frame/design.md` says the same thing more precisely: the older build "owes the round's settlement again, and fails that stage because the finding is closed already". The row is marked "Read by the round in `apps/desktop/src/daemon/chain/settlement.ts` at `6c743aa4`". This round read it there, and it does not hold:

- The older build's `settlementsOf` reads `round-3#2 follow-up` as no value, so it reads no settlement, as the row says. Its gate then owes the settlement, because the decision of H2 writes the sentence of a `no`.
- The older build's step names as open only the findings with no close block (`step.ts:383`, a line this diff does not change). The settlement closed each `should` `deferred decision <id>`, so the open findings are the `must` findings left to fix.
- The older build asks the orchestrator to settle those. `settlementOf` refuses only a finding outside `open` (`settlement.ts:132` at `6c743aa4`), and the throw "is closed already" (`settlement.ts:263` at `6c743aa4`) is reached only for a settled finding that is closed. Neither is reached. So the older build spends one more orchestrator session, writes a second settlement of the `must` findings and commits it. Nothing fails, and nothing says why.
- Where the round leaves no finding open, as after scenario 9's settlement of `should` findings alone, the older build owes no settlement at all and goes on.

A person who reads the body before merging is told that going back to an older build stops visibly. In fact it re-settles the round with a second orchestrator session and a second decision in `decisions.md`. The `follow-up` closes and the step stay as written in both cases, so "nothing is rewritten" holds.

The fix rewrites both sentences:

```markdown
- An Owlery built before this work that reads a record holding a `follow-up` settlement reads no settlement there. Where the round still leaves a `must` open, it asks the orchestrator to settle that finding again and records a second settlement of it. Where the round leaves none open, it goes on. Neither case rewrites the `follow-up` closes or the step (`frame/design.md` acceptance row 16).
```

```markdown
| 16. An older build | Given a record of decisions that holds a settlement with a `follow-up` finding, read by an Owlery built before this work, then that build reads no settlement there. Where the round leaves a finding open, it owes the round's settlement again and asks the orchestrator to settle the open findings alone, the `follow-up` findings being closed. Where none is open, it owes none. Nothing is rewritten | Read by the round in `apps/desktop/src/daemon/chain/settlement.ts` and `apps/desktop/src/daemon/chain/step.ts#stepOwed` at `6c743aa4` (fact 5) |
```

```iadd
verdict: fixed 52b096f8
answer: The orchestrator folded both sentences with the round's text: `frame/plan.md` *Operational impact* and acceptance row 16 of `frame/design.md` now say that an older build reads no settlement, settles an open `must` again with a second settlement, and goes on where none is open.
```

### 3. The fix pass's prompt tells a pane that a third return is settled and sent to a follow-up issue, which a pane does not do

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/prompts.ts:184`, `apps/desktop/test/chain-prompts.test.ts:292`, `apps/desktop/test/chain-command-stages.test.ts:374`
evidence: read `apps/desktop/src/daemon/build-stages.ts:381-382`, `apps/desktop/src/daemon/chain-command-stages.ts:274-276`, `apps/desktop/role-bundle/agents/orchestrator.md:42-44`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:204-210`; executed ``git grep -n -F 'an open `must` is settled' -- .``
```

Why it matters: `build-stages.ts#fixPassStage` builds one fix pass prompt for the daemon's chain and for the chain command, so a pane's fix pass reads the same line (`chain-command-stages.ts:274-276`). The line at `prompts.ts:184` says: "One more return of such a finding ends the fixing of every finding: from that round on, an open `must` is settled and each open `should` goes to a follow-up issue." That holds where the daemon runs the chain. In a pane, no settlement runs. `agents/orchestrator.md:42-44` says "No pane asks the settlement: there a `no` and the ceiling of rounds stop the chain for the person's word". `skills/inspection/SKILL.md:204-210` has the pane's session judge `no` on a chain `owed` names and stop for the person. So in a pane the prompt states as fact a step that will not come, and the session or the crafter that makes the pass reads it.

H5 asks only that the prompt "says that one more return ends the fixing of every finding". Acceptance row 21 asks that the daemon's prompt and a pane's be the same. The clause after the colon is the build's wording, and it states the daemon's order alone. The search above printed the two test lines. `prompts.ts:184` escapes its backticks, so `-F` misses it. The search is a sample under contract rule 12. The `frame/design.md` statement of the same fact is finding 4.

```ts
    ...(returning.length === 0 ? [] : [`- The open findings at a chain's second finding, each joined by its \`reopens:\` or \`recurs:\` line to the finding before it. One more return of such a finding ends the fixing of every finding: where Owlery's daemon runs the chain, an open \`must\` is then settled and each open \`should\` goes to a follow-up issue, and in a pane the chain stops for the person's word.`, ...returning.map(({ finding, findings }) => `  - finding ${String(finding)}, after \`${findings.at(-2) ?? ""}\``)]),
```

The same sentence replaces the old one in `chain-prompts.test.ts:292` and `chain-command-stages.test.ts:374`. The fix pass shows each pin red against the old line before it commits.

```iadd
verdict: fixed d631b9f3
answer: The fix pass's prompt at `prompts.ts:184` now reads "where Owlery's daemon runs the chain, an open `must` is then settled and each open `should` goes to a follow-up issue, and in a pane the chain stops for the person's word", the round's sentence. The two pins, `chain-prompts.test.ts:292` and `chain-command-stages.test.ts:374`, carry the same sentence. Both files failed against `prompts.ts` as HEAD held it before the fix, one case each, and passed with the fix.
```

### 4. The rule change to `docs/iadd.md` says the orchestrator settles every third return of the Owl Chain, and a pane settles none

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree/frame/design.md:149`, `agentory/threads/1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree/frame/design.md:153`
evidence: read `apps/desktop/role-bundle/agents/orchestrator.md:42-44`, `apps/desktop/src/daemon/chain/step.ts:515`; executed `git grep -n -F 'From that round on the orchestrator settles each open' -- .`
```

Why it matters: `## Rule changes` is what the settle writes into the policy documents. Its `add` to `docs/iadd.md` *What is the Owl Chain's alone* says: "The rounds of the Owl Chain stop fixing every finding where a chain ... reaches its third finding, where the orchestrator judges that they do not converge, and at the ceiling of rounds. From that round on the orchestrator settles each open `must`, and each open `should` goes to a follow-up issue". The `.ko.md` operation at line 153 says the same. The Owl Chain runs in a pane too. There `gateBefore` gives `chained` only where `run.settles` holds (`step.ts:515`), the session's `no` stops the chain for the person, and nothing settles a `must` or sends a `should` to an issue (`orchestrator.md:42-44`). Once settled, the sentence is a policy statement that a pane breaks. The person, or the next framer reading `docs/iadd.md`, would expect a settlement that a pane does not make. The `add` to `docs/architecture.md` at `design.md:129` names the pane's stop, so the two operations would disagree once settled.

```markdown
- add
  file: docs/iadd.md
  section: What is the Owl Chain's alone
  to: The rounds of the Owl Chain stop fixing every finding where a chain of findings joined by `reopens:` or `recurs:` lines reaches its third finding, where the orchestrator judges that they do not converge, and at the ceiling of rounds. Where Owlery's daemon runs the chain, from that round on the orchestrator settles each open `must`, and each open `should` goes to a follow-up issue. In a pane the chain stops there for the person's word ([Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges)).
- add
  file: docs/iadd.ko.md
  section: Owl Chain에만 있는 것
  to: Owl Chain의 회차는 `reopens:`나 `recurs:` 줄로 이어진 지적의 사슬이 세 번째 지적에 이를 때, orchestrator가 회차가 수렴하지 않는다고 판단할 때, 그리고 회차의 상한에서 모든 지적을 고치기를 멈춥니다. Owlery의 데몬이 체인을 돌리면 그 회차부터 열린 `must`는 orchestrator가 정리하고, 열린 `should`는 저마다 후속 이슈로 갑니다. 칸에서는 체인이 거기서 멈추고 사람의 말을 기다립니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)).
```

```iadd
verdict: fixed 52b096f8
answer: The orchestrator folded the `to` lines of the `docs/iadd.md` and `docs/iadd.ko.md` operations with the round's text, which gives the settlement to the daemon's chain and the person's word to a pane. `agentic rules --check` printed "all 306 check lines in 15 rule files hold".
```

### 5. After the settle, `docs/architecture.md` and `CLAUDE.md` each state what a chain of findings is

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree/frame/design.md:129`, `CLAUDE.md:33`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`; read `CLAUDE.md:3`, `CLAUDE.md:33`
```

Why it matters: the chain check's run over this record printed, at `frame/design.md:129`: "this `to` repeats a passage of `CLAUDE.md`: 15 of its runs of 15 words stand there, one of them "a chain runs back from an open finding of the last round: at each finding"". The `add` to `docs/architecture.md` defines a chain, and `CLAUDE.md:33` defines it again in the same words: it runs back from an open finding through the earlier finding a `reopens:` or `recurs:` line names, the longest run counts, and a finding located in the records alone is passed over. After the settle, the policy document and `CLAUDE.md` both keep that definition. `CLAUDE.md:3` says that a rule whose home is a policy document stands there and that `CLAUDE.md` links to it rather than restating it. So the next change to the definition has two places to amend, and a release session reads whichever copy it opened.

The definition already has a home in the tree that a release session can read before the settle: `apps/desktop/role-bundle/agents/orchestrator.md`, the rule opening **The rounds are converging where each round leaves less to do than the round before it**. The rule in `CLAUDE.md` keeps what is its own, which is who counts, from which round, what the fix pass takes and where a `should` goes, and cites that rule for what a chain is. The settle then repoints the citation to the paragraph it writes into `docs/architecture.md`, as it repoints any citation of a fact.

```markdown
- **From round 3, the session that orchestrates a release under the AgenticSeal plugin counts the chains of findings before each fix pass, as `apps/desktop/role-bundle/agents/orchestrator.md` defines them in the rule opening *The rounds are converging where each round leaves less to do than the round before it*, and where an open finding stands at a chain's third finding, each fix pass from that round on takes the open `must` findings alone.** From that round on, the session files a follow-up issue in this repository for each open `should` and closes the finding `deferred #<issue>`. A first reopen and a regression alone are fixed as any finding is. The rule holds wherever the plugin's own signals table says otherwise, since that table is AgenticSeal#1829's to change. The owner set this on 2026-12-04 (#801): "같은것이 3번째 반복되면 3번째부터로하는거어때?"
```

The `changelog.md` row of `CLAUDE.md` *Review* states no definition of a chain, so it needs no change.

```iadd
verdict: fixed d631b9f3
answer: `CLAUDE.md:33` now takes the round's paste-ready rule: it cites the orchestrator definition's rule opening *The rounds are converging where each round leaves less to do than the round before it* for what a chain is, and keeps who counts, from which round, what the fix pass takes and where a `should` goes. *Scope* item 6 and acceptance row 18 of `frame/design.md` still hold, since they ask for the count as H1 defines it, the `must` alone, the follow-up issue and the owner's words, all of which the rule keeps. `frame/design.md:129` (the `add` to `docs/architecture.md`) states the definition of a chain in the same words as the orchestrator definition, which is what the cited rule now shares with it, and it is not edited here.
```

## Confirmations

What matched: the three texts now say one rule. Each says that a chain runs back through the finding a `reopens:` or `recurs:` line names, that the longest run counts, that a finding located in the records alone is passed over, that a chain's third finding ends the fixing of every finding, that each open `should` then goes to a follow-up issue, and that a first reopen or a regression alone is fixed as any finding is. The places are `apps/desktop/role-bundle/agents/orchestrator.md:295-343`, `apps/desktop/role-bundle/agents/inspector.md:182-187`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:75` and `:204-210`, and `CLAUDE.md:33`. Their differences are the ones the frame chose (*Scope* items 4, 5, 6 and 11): the daemon closes a `should` `deferred decision <id>` with a step, a release session under the plugin closes it `deferred #<issue>`, and a pane stops for the person. The census of `frame/plan.md` phase 1, `git grep -n -e 'first four signals' -e 'raises it again' -e 'raised again' -e 'Two rounds in a row each raise' -e 'A reopen or a regression located' -- apps/desktop/role-bundle docs CLAUDE.md`, printed nothing and exited 1, executed. A wider search for `converging` and `reopens:` across `apps/desktop/role-bundle`, `docs` and `CLAUDE.md` found no other statement of the removed signals, executed. Findings 3 and 4 are the two places that state the daemon's order as the whole Owl Chain's.

What matched: H1's count of a finding matches the pull request check this repository runs, read. `finding-chains.ts:49-52#counted` counts a finding where it names no path, or where any path of its finding block's or its close block's `location:` lines stands outside the directory. That is the negation of `pr-check/skills/code-review/scripts/chain_check.py:1085-1089#located_in_records`, which reads `f.paths`, the finding block's paths followed by the close block's (`:897-905`). `inFolder` (`step.ts:251-254`) and `under` (`chain_check.py:1079-1082`) test a path the same way. The phase record's claim of the same holds. The plugin's own copy at AgenticSeal 0.50.2 reads `located_in_records` otherwise: any path of the finding block alone. H1 and `CLAUDE.md:33` follow the repository's copy, which `owlery-inspection.yml` runs, so this is a coordinate for #1829's work and no finding here.

What matched: the gaps the build filled, each read against the frame. The close block's paths and a finding with no path follow the pull request check, as above. An open finding located in the records alone is named last and not counted (`finding-chains.ts:75` and `:96`), as H7's "the open finding last" asks. A tie takes the `reopens:` run, which changes no count, so no reader breaks on it. A `round-<N>` reference with no finding joins nothing (`finding-chains.ts:69`), as H1's `round-<N>#<n>` gives. "No settlement stands" is read as `Standing.settlements` empty (`build-stages.ts:381`), and scenario 22's case holds it. The reuse of the judgments' commit subject for Owlery's own decision (`daemon-chain-run.ts:601`) is the subject `isRecordSubject` already reads. A person reading `git log` sees "the orchestrator's judgment" on a decision whose `by:` is `owlery`. That is wording, and no reader acts on it.

What matched: `daemon-chain-stage.ts:38` now exports `OWLERY_DECIDES`, which no frame row names, read. It is a choice no other person, program or phase breaks on, so it is judged as code. The constant's text is unchanged. `daemon-chain-run.ts:27` imports it, and `daemon-chain-stage.ts` imports nothing from the run's file, so the value import makes no cycle. `git grep -n '"owlery"'` finds no second copy of the word outside the tests, executed. The docstring at `daemon-chain-stage.ts:37` says the settlement's `follow-up` is Owlery's, and the decision's `by:` is `owlery` only where no orchestrator answer joined it (`daemon-chain-run.ts:632` and `:638`). The step's `by:` is always `owlery`. That is a docstring no agent acts on.

What matched: the gate, the settlement and the run keep H2, H3, H4 and H7 word for word, read. `gateBefore` gives `chained` below the ceiling, only where the run settles and `Standing.atThird` is not empty (`step.ts:515`). `recordUnconverged` writes `convergenceDecided(round, false)` with `by: owlery` and `unconvergedGrounds`, commits the record of decisions, and withdraws the decision on a failed commit (`daemon-chain-run.ts:598-606`). `runSettlement` sends each open `should` to `follow-up` with `followUpsOf`, asks the orchestrator the rest with `follow-up` refused (`settlement.ts:162` and `:167`), and starts no session where nothing else is open (`daemon-chain-run.ts:632`). `recordSettlement` writes the decision, the step with `state: left` and `by: owlery`, and the closes in one commit (`daemon-chain-run.ts:657-684`). `settlementHeavy` names `defer` alone (`settlement.ts:201-205`). `owed` prints `chains` for `fix-pass` alone (`chain-command-stages.ts:276`).

What matched: `CLAUDE.md` *Review* states the rule of *Scope* item 6, read against acceptance row 18 (`CLAUDE.md:33`). It names the release session under the AgenticSeal plugin, the count from round 3, the longest run through `reopens:` and `recurs:` lines, the records-only pass-over, the `must` alone from that round on, a follow-up issue in this repository for each open `should` closed `deferred #<issue>`, the first reopen and regression fixed as any finding, the rule holding over the plugin's signals table, and the owner's words with the date.

What matched: the run on the real path that *Verified by* gives the build, read. `trail/phases/phase-1.md` *The run on the real path* records the decision of H2, the settlement with its closes and the step in two commits, no role session before the broad gate, and `owed` printing `"chains":[["round-1#1","round-2#1","round-3#1"]]` and the line of a chain's second finding. Acceptance rows 2, 8 and 9 with a `must` open on a real login are `gaps.md` `## Not verified`'s first row, owned by the owner by Q1, and the broad gate is its second row, owned by the orchestrator. Neither open row is a finding.

What matched: the mutation runs and the red of the four daemon cases are the build's claims (`trail/phases/phase-1.md` *The red of each new case, and the mutation runs*). This round read them and did not run them again. Every claimed case stands in the file the claim names.

Each new test was read against its group. `chain-finding-chains.test.ts` is a new group for a new module. The two new cases of `chain-command-stages.test.ts` repeat scenarios 4 to 7 through the command, which acceptance row 20 asks for as a case of the chain command. The new case "the chains as the standing reads them" in `chain-judgments.test.ts` holds the standing's filter to open findings, which no other case holds. None covers only what its group already covers.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds one subject, the run of a work item's chain from step to step, since its 60 new lines are two more steps of that run (`recordUnconverged`, and `runSettlement` split into its ask and `recordSettlement`), and what they write is built in `chain/settlement.ts` and `chain/finding-chains.ts`.

One subject: `apps/desktop/test/chain-command-stages.test.ts` still holds one subject, the chain command's stages as `owed` prints and records them, since this work's 71 lines are two cases of `owed`'s step `fix-pass` (and #826 brought the other 71 lines past the merge base as cases of the stage agent `owed` hands).

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds one subject, the orchestrator's judgments in the daemon's chain run through the fake adapter, since the new cases are the judgment of convergence, Owlery's own `no` and the settlement of that chain.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds one subject, the role bundle's texts as the tree holds them, since this work rewrote the pins of the definitions it rewrote, in the cases that already pinned them.

A comment no party acts on is left stale: `standing.ts:351` says a settlement's commit closes "what it rejects or defers", and a `follow-up` finding is closed too. The `ROUNDS_CEILING` docstring at `step.ts:99` names no `follow-up`. Neither is a sentence an agent reads at a step, so neither is a finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the changed and merged paths (27 files of the `app` layer, among them `role-bundle-app.test.ts` and `role-session.test.ts`). The merge brought #826's changes to `apps/desktop/build.mjs` and the role bundle, which the built app is built from. The round ran the other 108 files and not these | `apps/desktop/test/` | The orchestrator, in the broad gate, which runs them (`docs/testing.md` *The runs of a work item*) |
| The typecheck and the broad gate, `node scripts/gate.mjs`, at the head the inspection reads. `unverified`. The spawn prompt names the broad gate as the orchestrator's | the tree at the inspected head | The orchestrator, before the inspection |
| The orchestrator's reading of the rewritten definition on a real `claude` login, where a settlement at a chain's third finding leaves a `must` open (acceptance rows 2, 8 and 9) | `frame/questions.md` Q1, `gaps.md` `## Not verified` | The owner, in the walk of release 0.4.0 |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 108 files of the layers logic, process and pty that tests-reading.mjs names for the paths of the diff and of the merge>` in `apps/desktop` | Exit 0. 106 files passed and 2 were skipped; 1986 cases passed and 5 were skipped. The budget report named `test/chain-judgments.test.ts` at 100.2 s and `test/chain-command-stages.test.ts` at 72.7 s past their 60 s budgets, in a run beside other worktrees' runs; the report fails nothing |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | Exit 0. It named `daemon-chain-run.ts` (844, 784 at the base), `chain-command-stages.test.ts` (963, 892), `chain-judgments.test.ts` (896, 755) and `role-bundle.test.ts` (886, 871) |
| `git show --remerge-diff a23010c7` | No hunk: git made the merge's resolution |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`, AgenticSeal 0.50.2 | Exit 0. It refused nothing in this record but the open findings, which have no close block yet. It named the missing `trail/gate.md` and `inspection.md`, which come later. It printed the notice of finding 5 at `frame/design.md:129`, and no line for the `File length` key |
| `git grep -n -e 'first four signals' -e 'raises it again' -e 'raised again' -e 'Two rounds in a row each raise' -e 'A reopen or a regression located' -- apps/desktop/role-bundle docs CLAUDE.md` | No line, exit 1 |
