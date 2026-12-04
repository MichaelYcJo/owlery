# Review round 1: 1796341442-the-shared-skills-have-taken-no-agenticseal-change

```iadd
target: 1b4887ed against origin/release/v0.4.0
```

The round read the diff `origin/release/v0.4.0...1b4887ed` in the branch's worktree, as the spawn prompt named it, with the base `origin/release/v0.4.0` at `78a73c7a`. It read `routing.md`, the three frame files, `gaps.md`, `changelog.md` and both phase records whole. This is the first round, so no fact is carried from an earlier record: every coordinate below was opened at the target. The work item declares no `agentory/parity.json`. The range holds the orchestrator's merge of the base, `1b4887ed`. `git show --remerge-diff 1b4887ed` prints nothing, so the merge resolved nothing by hand, and the round reviews none of the text it brought in. It holds this work's diff against the merged tree, as `skills/code-review/merge-round.md` states.

The account the round checked against the code: the phase records claim the four texts, rule 19's three parts, the numbering note in the README, `taken.json`, the new case file and phase 2's sentence in `skills/implement/fix-pass.md`. Each holds where the confirmations below say so. Three findings stand: two on how this work leaves the crafter's search for the other statements of a fact, and one on a word of rule 19 that H2 names.

## Findings

### 1. The crafter's two searches for the other statements of a fact still run on the fact's words, against rule 19's first part

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/role-bundle/agents/crafter.md:260-263`, `apps/desktop/role-bundle/agents/crafter.md:268-270`, `apps/desktop/test/role-bundle.test.ts:617`
evidence: executed `git grep -n -e "on its words" -e "fact's words" -- apps/desktop/role-bundle apps/desktop/test`; executed `git show origin/fix/508-700-the-frame-and-build-texts-have-taken-no-agenticseal-change:agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md`, read at `a270db36` for its row `0a235013` and its *Scope* item 7; read `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:210-221`, `agentory/threads/1796341442-the-shared-skills-have-taken-no-agenticseal-change/trail/phases/phase-2.md:16`
```

Why it matters: the build stage carries the contract and `agents/crafter.md` in one rules file. After this work they state the search two ways. Rule 19 (`skills/agent-contract/SKILL.md:214-217`) says the search runs "on each name and word the fact carries, ... not on the amended wording". `agents/crafter.md:262` says the crafter finds the other places "by `git grep` on its words", and `:269` says a fix pass finds them "by `git grep` on the fact's words across the tree". A crafter that follows its definition searches one wording, which is the sample rule 19 was rewritten to stop.

The grounds. *Scope* item 9 promises that each further statement of an H2 fact that phase 2's search finds "is rewritten to cite rule 19 or named in the phase record as holding as it stands". Phase 2's search found both sentences. The phase record names them as disagreeing with rule 19 and leaves them (`trail/phases/phase-2.md:16`), which is neither of the two outcomes the promise allows. The claim that item 2 rewrites them does not hold either. The phase record and `frame/plan.md:61` rest on it, but item 2's frame, read at `a270db36`, gives #1809's contract rule 19 part to this item (its *The changes weighed*, row `0a235013`). Its *Scope* item 7 rewrites the crafter's paragraph for a frame statement HEAD contradicts, and names no change to either search. So no item owns the two sentences.

The command on the `evidence:` line also prints `docs/forms/the-round-record.md:36` and `skills/code-review/SKILL.md:360` and `:365`. Those say that a proofer's command on the fact's words is a sample, which rule 19 agrees with, and they state no method for a fix's search, so they stand. `skills/implement/fix-pass.md:186-190` already names the crafter's `git grep` as run on each name and word. The search is on words, so it is a sample under rules 12 and 19: a sentence that states the same search in other words would escape it.

Item 2 rewrites the paragraph these sentences stand in. Whichever item merges second resolves this edit against that rewrite.

In `apps/desktop/role-bundle/agents/crafter.md`, the sentence at `:260-263`:

```markdown
other places across the tree that state each rule your range reworded or
removed, by `git grep` on each name and word the rule carries, as contract
rule 19 states, and by its `check:` target, and correct each or say in the
hand-back why it
```

and the sentence at `:268-270`:

```markdown
alone. Find those places two ways: by the whole read above, which is a
closed set, and by `git grep` across the tree on each name and word the
fact carries, as contract rule 19 states, which is a sample and is called one.
```

In `apps/desktop/test/role-bundle.test.ts:617`, the pin of the second sentence, with a pin of the first beside it:

```ts
      ["agents/crafter.md", "Find those places two ways: by the whole read above, which is a closed set, and by `git grep` across the tree on each name and word the fact carries, as contract rule 19 states, which is a sample and is called one."],
      ["agents/crafter.md", "removed, by `git grep` on each name and word the rule carries, as contract rule 19 states, and by its `check:` target"],
```

```iadd
verdict: fixed 04124047
location: `apps/desktop/role-bundle/agents/crafter.md:260-263`, `apps/desktop/role-bundle/agents/crafter.md:268-270`, `apps/desktop/test/role-bundle.test.ts:617`
answer: Fixed as the paste-ready fix has it, after reading it against *Scope* item 9 and the contract's rule 19. Both searches now read "on each name and word" and cite contract rule 19, and the edit stays inside the two search sentences. The case at `role-bundle.test.ts` pins both sentences; it was red against the old text (the assertion on the second sentence failed) and green after. The other statements of the fact were found by `git grep -n -e "on its words" -e "fact's words"`, a sample on words, and by reading the work item's records that state the present: `trail/phases/phase-2.md` said item 2 rewrites the searches and `frame/design.md` fact 15 called them item 2's text, and both now say this item rewrites them. `frame/plan.md:61` already held the folded row. The sentences of `docs/forms/the-round-record.md:36` and `skills/code-review/SKILL.md:360-365` stand as the round judged. Not reached: a statement of the search in other words.
```

### 2. The plan's row for item 2 predicts two acts that item 2's frame does not plan

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796341442-the-shared-skills-have-taken-no-agenticseal-change/frame/plan.md:61`
evidence: executed `git show origin/fix/508-700-the-frame-and-build-texts-have-taken-no-agenticseal-change:agentory/threads/1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change/frame/design.md`, read at `a270db36` for its H4, its row `8452f2ae` and its row `0a235013`; read `agentory/threads/1796341442-the-shared-skills-have-taken-no-agenticseal-change/frame/plan.md:61`
```

Why it matters: the orchestrator reads *Overlap with the release* to order the merges and to know what each item leaves to another. The Grounds cell of the row for item 2 says item 2 "respells the headings and re-points each citation, which edits this work's texts only at those citations", and "reads H2 for the crafter's search where it rewrites that paragraph". Acting on the second clause, the orchestrator leaves finding 1 to item 2, and no item makes that change.

The grounds. Item 2's frame at `a270db36` keeps the spelling of the headings of `skills/implement/SKILL.md` (its H4, and its row `8452f2ae`: "The headings keep their spelling"). So item 2 edits no citation in this work's texts, and this work's citations stay right as they are. Its row `0a235013` gives rule 19's part of #1809 to this item, and nothing in it rewrites the crafter's search. Both clauses predict another item's act, which the third part of the rule 19 this work writes says a text does not state (`skills/agent-contract/SKILL.md:235-246`). The cell's *Where both change* and *Merges first* cells stand.

The Grounds cell of `frame/plan.md:61`:

```markdown
Item 2's frame, read at `a270db36`, keeps the spelling of the headings of `skills/implement/SKILL.md` (its H4), so this work's citations of them stand as written. Item 2 rewrites the paragraph of `agents/crafter.md` that holds the crafter's two searches (its *Scope* item 7), and this work rewrites those two searches to cite rule 19 (*Scope* item 9), so the item that merges second resolves that paragraph against the other's edit
```

```iadd
verdict: fixed 458751cf
location: `agentory/threads/1796341442-the-shared-skills-have-taken-no-agenticseal-change/frame/plan.md:61`
answer: Fixed by the orchestrator's fold at `458751cf`, which this pass read and left as it stands. The Grounds cell of item 2's row now says item 2's frame keeps the headings' spelling, so this work's citations stand, and that both items rewrite the paragraph of `agents/crafter.md` holding the two searches, the later merge resolving it. Its two predictions of what item 2 will do are gone. The pass made no edit to the row.
```

### 3. Rule 19's examples of a state outside the branch leave out what another item has merged, which H2 and the plan template name

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:238-239`, `apps/desktop/test/role-bundle-shared-skills.test.ts:66`, `apps/desktop/test/role-bundle-shared-skills.test.ts:75`
evidence: executed `git grep -n "branched, framed" -- apps/desktop/role-bundle apps/desktop/test`; read `agentory/threads/1796341442-the-shared-skills-have-taken-no-agenticseal-change/frame/design.md:93`, `apps/desktop/role-bundle/templates/records/sdd-plan.md:23`
```

Why it matters: H2 states the third part's examples as "what another work item has branched, framed or merged". The contract says "what another work item has branched, framed or been ordered to do" (`:238-239`). The plan template cites rule 19 for "What another item has branched, framed or merged" (`templates/records/sdd-plan.md:23`), and S2 promises that each thing the template cites rule 19 for is a part of H2 the contract states. A framer who opens rule 19 from that line finds branching and framing named, and finds no merge among the examples. "The order in which the release's other items merge" is a different fact.

The grounds. The build took AgenticSeal's sentence, and a handover is held word for word. The case shows the gap: its title says the template's two citations stand "inside those parts", yet the guard at `:75` is cut to "what another work item has branched, framed", which passes without the word the template cites. The command on the `evidence:` line prints the contract line, the template line and the two lines of the case, and the snippet covers each of them. The search is on words, so it is a sample.

In `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:238-239`:

```markdown
tag, the version a release carries, what another work item has branched,
framed, merged or been ordered to do, and the order in which the release's other
```

In `apps/desktop/test/role-bundle-shared-skills.test.ts`, the guard at `:66` and the guard at `:75`:

```ts
      "A branch's name or tip, the branch a pull request merges into, a tag, the version a release carries, what another work item has branched, framed, merged or been ordered to do",
```

```ts
    for (const said of ["what another work item has branched, framed, merged", "the version a release carries", "A count, a universal or a value stated of a named commit, a published release, a dated measurement"]) expect(rule, said).toContain(said);
```

```iadd
verdict: fixed 8f62a7b9
location: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:238-239`, `apps/desktop/test/role-bundle-shared-skills.test.ts:66`, `apps/desktop/test/role-bundle-shared-skills.test.ts:75`
answer: Fixed with the round's wording: the contract's third part now reads "what another work item has branched, framed, merged or been ordered to do", as H2 and `templates/records/sdd-plan.md:23` have it. The guards at `:66` and `:75` hold the word `merged`; both were red against the old contract text and green after. The contract holds the only other statement of these examples, found by `git grep -n "branched, framed"`, a sample on words, and the template and H2 already had the word.
```

## Confirmations

What matched: S1. Rule 19 holds H2's heading and its number. It holds the three parts, the search on each name and word with the reading of the records, no count or universal, and no value of a state outside the branch, except the word finding 3 names. The case at `apps/desktop/test/role-bundle-shared-skills.test.ts:58` holds these, and `claude-roles.test.ts` holds the contract in every stage's rules file. Both passed in this round's run, `executed`.

What matched: S3. The core's paragraph after its table of invariants is gone, so the table's last row at `skills/core/SKILL.md:115` is followed by the heading at `:117`. The contract holds no numbering sentence, and the README holds them under its heading at `apps/desktop/role-bundle/README.md:33`. Search S-b at the target prints only the case file's lines, and outside the bundle's `README.md` it prints no file of the bundle, `executed`. The bodies measured as design fact 5 measures them, with `wc -c` over each file without its frontmatter at the base and at the target, give the core 10,331 then 10,095 and the contract 12,717 then 15,733. That is 23,048 then 25,828 on every role session, 2,780 bytes more, as phase 1 states, `executed`. *Operational impact*'s "about 3 KB of rule 19, less the bytes the core and the contract lose" agrees with it.

What matched: S4. `skills/verify/SKILL.md` keeps the heading of its labels section, holds no bold lead and no paragraph on a bare inspection, and cites `skills/writing-style/SKILL.md` *여럿이 가질 수 있는 것은 누구 것인지 밝힌다*. That section stands as a heading at `skills/writing-style/SKILL.md:227`, and covers the instance of an inspection in its table. `agents/inspector.md:22` cites the section by its heading, `executed` by the case at `role-bundle-shared-skills.test.ts:126`.

What matched: S5. Search S-a over the four folders prints nothing and exits 1 at the target, and the case of design fact 16 in `role-bundle.test.ts` passed in this round's run, `executed`.

What matched: S6 and #700's *Done when*, lines 1 and 3. `taken.json` records the four texts at `0.50.3` with their `from` unchanged, as H1 gives. `node scripts/agenticseal-changes.mjs --repo <the AgenticSeal clone of phase 1's scratch folder> --to 0.50.3` from the repository's top exits 0 and says "Nothing to weigh up to 0.50.3." of each of the four. Its section of added files lists `skills/implement/framing.md`, `skills/verify/one-run-of-two.md` and `docs/forms/the-inspection.md`, which the split gives to items 2 and 3, and every other file it lists is a row of the design's table of added files. `role-bundle-taken.test.ts` passed, `executed`.

What matched: S9. `skills/implement/fix-pass.md:49-53` cites contract rule 19 for a count, a universal and the value of a state outside the branch, and defines none of them again, `executed` by the case at `role-bundle-shared-skills.test.ts:158`. Phase 2's red, the case run against `fix-pass.md` at `beb8a935`, is a claim the round read and did not repeat. The case's first guard names a sentence that `beb8a935`'s text does not hold (`read`).

What matched: S10. `git diff --name-status origin/release/v0.4.0...HEAD` over the bundle's four folders and `apps/desktop/src` prints five `M` lines, the four texts and `skills/implement/fix-pass.md`, and no `A`, `D` or `R` line and no line under `apps/desktop/src`, `executed`.

What matched: S11. The case at `role-bundle-shared-skills.test.ts:167` passed at the target, over the bundle and the sources as the merge of the base left them. The base brought `agents/orchestrator.md`, `skills/inspection/SKILL.md` and source files, and none of them cites a number the contract lacks. Its reading of four sample texts, at `:177`, refuses a retired number, a number past the highest and a list holding a retired number, and lets a held number through. That shows the reading can fail, `executed`. Phase 1's red, a citation of rule 8 appended to `fix-pass.md`, is a claim the round read.

What matched: the seven other new cases of `role-bundle-shared-skills.test.ts` can fail. Each first guard names a sentence that the base's text does not hold, or a sentence that only the base's text holds: the heading of rule 19, the paragraph after the core's table, "AgenticSeal process", a dash in the contract's title, the bold lead of the labels section, the verify skill's new opening and the contract's new opening, `read` against `git show origin/release/v0.4.0:<path>`.

What matched: `## Removes`. Each row's coordinate is gone at the target. A search for the removed sentences prints only the guards of the new case file. It also prints `apps/desktop/test/claude-streams.test.ts:225` and the recording it reads, which `gaps.md` names as the owner's under issue #840, `executed`.

What matched: `## Rule changes`. The sentence that the daemon carries the stage's document whole, "as `skills/implement/fix-pass.md` is for the fix pass", agrees with `apps/desktop/role-bundle/workflows/owl-chain.json`, whose fix-pass stage names `fix-pass.md` and whose build stage alone names `skills/verify/SKILL.md`. The README now holds the numbering, as the rule's example says, `read`.

What matched: the choices left to this round. The three-way merge of `skills/writing-style/SKILL.md` holds. `git grep -n outside-the-review -- apps/desktop/role-bundle` prints nothing, so the four reverted pointers stay reverted. The two English bullets on talking to the user and on replies to another team stand in `## English prose rules`. The respelt headings are cited nowhere in their old spelling (`executed`). "An inspection's verdict block" in `skills/verify/SKILL.md:171-172` reads one way, where Owlery's round records hold `verdict:` close blocks (`docs/forms/the-round-record.md`), `read`. The `apps/desktop/src` entry of `scripts/suite-reads.mjs` follows the precedent of `apps/desktop/src/renderer` for a case that reads a folder of sources as text. `repository-gate.test.ts` holds each entry against `ownPath`, and passed, `executed`. Design fact 15's phrase is a *Grounding* fact dated to item 1's branch at `eb9d8a44`, so the target does not contradict it, and *Scope* item 9 was kept against item 1's final words in `fix-pass.md`.

What matched: S8 and `frame/questions.md` Q1. They are the owner's run on a real login, and the first row of `gaps.md` `## Not verified` names the owner and issue #840, so the open row is no finding. A note for that run: question 2 of `PROMPT` (`apps/desktop/test/role-session-cases.ts:72`) names "a change writes nothing that goes stale", and the core holds "A change rewrites the text it amends in place" (`skills/core/SKILL.md:140`). So the expected heading can be pieced together from the question and the core without the contract. The case still fails a session whose rules file holds neither text.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, `executed`. So no file is named for a one-subject line. `agentory/config.json` holds no `File length` key.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a role session on a real `claude` login answers question 2 from the appended contract and acts on rule 19's three parts (S8) | `apps/desktop/test/role-session.test.ts:726`, `frame/questions.md` Q1 | The owner, on a real login, issue #840 |
| The typecheck after the merge of the base, which brought files of the desktop project under `apps/desktop/src` and `apps/desktop/test`. Contract rule 2 owes it to the party that committed the merge, and the round commits no code | `1b4887ed` | The orchestrator |
| The broad gate. The suite is `unverified` for this round beyond the files listed below | the whole tree | The orchestrator's broad run, after the rounds settle |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only origin/release/v0.4.0...HEAD` prints | 98 files: 27 of the layer `app`, 21 `pty`, 41 `process`, 9 `logic` |
| `OWLERY_BACKGROUND=1 sh <heavy.sh> node scripts/test-in-electron.mjs <the 71 files that are no built-app file>` in `apps/desktop` | 71 files passed, 1,143 cases, exit 0 |
| `OWLERY_BACKGROUND=1 sh <heavy.sh> node scripts/test-in-electron.mjs --project app <the 27 built-app files>` in `apps/desktop` | 25 files passed and 2 were skipped whole, `role-session.test.ts` (it runs only on a real login) and `screenshots.test.ts` (it runs only in the screenshot run); 280 cases passed and 10 were skipped, exit 0. `role-bundle-app.test.ts` passed its 5 cases, so S7 holds: the built daemon's rules file for a round holds rule 19's heading |
| `node scripts/agenticseal-changes.mjs --repo <the AgenticSeal clone of phase 1's scratch folder> --to 0.50.3` | exit 0; "Nothing to weigh up to 0.50.3." for each of the four texts |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0; no file grew past the guide |
