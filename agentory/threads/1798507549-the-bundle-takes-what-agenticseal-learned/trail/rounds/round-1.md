# Review round 1: 1798507549-the-bundle-takes-what-agenticseal-learned

```aicd
target: 3eb15fb5b6161010143c88b604905cefbbbdb78f against origin/release/next
```

## Findings

### 1. A framer may list a case in which a *Done when* item is not met, and the round then raises that same case as a finding

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/framer.md:258`, `docs/architecture.md:603`, `docs/architecture.ko.md:603`, `apps/desktop/test/cases-left-out.test.ts:36`, `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/frame/design.md:54`, `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/changelog.md`
evidence: read `apps/desktop/role-bundle/agents/framer.md:258`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:114`, `apps/desktop/role-bundle/agents/inspector.md:114`
```

Why it matters: the framer's rule names two reasons to handle a case. The harm the issue names comes in it, or something that worked stops working. Each other case is a row of `### Cases left out`, and the rule asks for no question to the person about it. The round's rule at `skills/code-review/SKILL.md:114` names a third reason: a *Done when* item or a decision is not met in the case. Its severity is then `must` by *The record* of the same file. The inspector's step 3 reads the item in that case too, and a case it does not do is a `withheld` reason.

An issue can ask for something new, such as an export that covers each kind of record. A kind the frame leaves out brings none of the issue's harm and breaks nothing that worked, yet the item is not met. The framer who follows its rule lists that kind. The round then sends the work back, which costs a fix pass and a reframe. That is the cost this rule was written to end. The finding is a `should`, since the round catches the case before anybody loses anything.

The statements were listed with `git grep -n -E 'harm the issue names comes|in which the harm|which that harm|피해가 나' -- apps/desktop docs agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned`. That list is a sample of the wordings. `docs/architecture.md:603` states the rule in its bold lead and again in its third sentence, and `frame/design.md:90` quotes the lead.

```text
apps/desktop/role-bundle/agents/framer.md, and the pin in apps/desktop/test/cases-left-out.test.ts:36:
  The frame handles each case in which the harm the issue names comes, in
  which a *Done when* item or a decision of the issue would not be met, or in
  which something that worked before the work stops working.

docs/architecture.md:603, the lead, and the same words in frame/design.md:90:
  A frame handles each case its issue's words cover in which the harm the issue names comes or an item or a decision of the issue would not be met, and lists each other case it leaves out.
docs/architecture.md:603, the third sentence:
  The framer finds the cases in the code the work changes and not in the issue's examples, and handles each one in which that harm comes, in which a *Done when* item or a decision would not be met, or in which something that worked stops working.
docs/architecture.md:603, in the sentence on the round:
  a case in which the harm comes or an item or a decision is not met is a finding whatever the frame says, unless the issue's own words or the person's answer leave it out

docs/architecture.ko.md:603, the lead:
  설계는 이슈의 말이 덮는 경우 가운데 이슈가 말한 피해가 나거나 이슈의 항목이나 결정이 지켜지지 않는 것을 모두 처리하고, 처리하지 않는 나머지는 목록으로 적습니다.
docs/architecture.ko.md:603, the third sentence:
  framer는 그 경우를 이슈가 든 예가 아니라 작업이 바꾸는 코드에서 찾고, 그 피해가 나거나 *Done when* 항목이나 결정이 지켜지지 않거나 전에 되던 것이 안 되는 경우를 모두 처리합니다.
docs/architecture.ko.md:603, in the sentence on the round:
  피해가 나거나 항목이나 결정이 지켜지지 않는 경우는 이슈 자신의 말이나 사람의 답이 뺀 것이 아니면 설계가 뭐라고 적었든 지적이 되며

frame/design.md:54, S13:
  Given a case the issue's words cover in which the harm the issue names comes, in which a *Done when* item or a decision would not be met, or in which something that worked stops working, when the framer frames the work, then the frame handles it.

changelog.md, the bullet "A case the issue covers is built, or shown to you as left out.":
  The design handles each case in which the harm the issue describes comes, or in which something the issue asks for would not be met, also where the issue gives no example of it.
```

```aicd
verdict: fixed 887ce25bf
answer: one wording now stands in `agents/framer.md`, `agents/inspector.md` and `skills/code-review/SKILL.md`, held as one constant by `cases-left-out.test.ts`: the harm the issue names comes, a *Done when* item or a decision of the issue is not met, or something that worked before the work stops working. Both editions of the architecture document, S13, S17, the rule-change row and the plan's row state it too, and the changelog says it in a reader's words. These are my words and not the paste-ready ones, since the round's text had its own form. Each of the three role texts was broken once and its case went red. The round's `git grep` for the harm, run again, prints only places that name all three grounds, and one test title. Cases that drive another program: none in `apps/desktop/test/cases-left-out.test.ts`
location: `apps/desktop/role-bundle/agents/inspector.md`, `apps/desktop/role-bundle/skills/code-review/SKILL.md`, `apps/desktop/role-bundle/templates/records/sdd-design.md`, `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/frame/plan.md`
```

### 2. The pass on a conflicted merge of the base is told to write a case's statement into `gaps.md`, a file its own rule forbids it to write

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md:9`, `apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md:88`
evidence: read `apps/desktop/role-bundle/agents/crafter.md:395`, `apps/desktop/role-bundle/skills/implement/SKILL.md:194`
```

Why it matters: the daemon hands the crafter a merge that git could not make alone, and that pass has to add a case where the two works meet. In this repository such a case often drives a daemon or a window. The pass hands back an `account:` block with no `answer:`. The new sentence at line 88 therefore sends its statement to `gaps.md` `## Not done`. `agents/crafter.md:395` says of the same pass: "Write no file of the work item's directory". Owlery commits the merge record alone after that pass (`apps/desktop/src/daemon/merge-pass-stages.ts#recordMerge`), so a row written there is not at the target the next round reads.

The head of the document leaves the pass out in the other direction. It has the building party open the file "in a phase or in a fix pass" and adds "No party opens it otherwise", while `skills/implement/SKILL.md:194` asks it of every party that builds. A crafter that follows the head writes the case with no look at its waits, which is the defect item 4 of the frame is there to end.

```text
apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md, in the first paragraph:
  The party that builds, in a phase, in a fix pass or in the pass on a merge
  of the base that stopped in conflict, opens it before it writes or changes
  such a case,

apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md, in "The statement of a case":
  and a pass whose hand-back has no `answer:` for the change writes them in
  `gaps.md` `## Not done`. The pass on a merge of the base writes no file of
  the work item's directory, so it writes the waits into the case and states
  no item: the round reads the case itself. A phase or a pass that added or
  changed no such case writes nothing.

apps/desktop/test/role-bundle-review.test.ts, in the case that reads the statement's section:
  expect(flat(file)).toContain("The pass on a merge of the base writes no file of the work item's directory, so it writes the waits into the case and states no item: the round reads the case itself.");
```

```aicd
verdict: fixed 887ce25bf
answer: the head of the document names the pass on a merge of the base that stopped in conflict, and that pass writes each statement as a comment above its case, not in `gaps.md` and not in its hand-back, whose `account:` block takes no such line. The merge rule of `agents/crafter.md` opens the document and says the same. The paste-ready text had the pass state no item; the orchestrator asked for a place it may write. Four breaks, two in each text, went red. Cases that drive another program: none in `apps/desktop/test/role-bundle-review.test.ts`
location: `apps/desktop/role-bundle/agents/crafter.md`, `apps/desktop/test/role-bundle-review.test.ts`, `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/frame/design.md`, `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/frame/plan.md`
```

### 3. The change that keeps this machine's path out of a record is left on a ground that does not hold for the crafter and the framer

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/crafter.md:255`, `apps/desktop/role-bundle/agents/framer.md:148`, `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/frame/grounding.md:99`
evidence: executed `git grep -n -E 'real absolute|no absolute path|/Users/x/' -- apps/desktop/role-bundle`
```

Why it matters: `frame/grounding.md:99` leaves `ba42b36e` with the ground "The definitions forbid it". The search above prints lines of `inspector.md`, `orchestrator.md`, `proofer.md` and `settler.md` alone. `crafter.md`, `framer.md` and the agent contract say nothing of it, and those two roles write the records that quote commands.

The texts ask the crafter for commands as typed: a `seen red` claim (`skills/implement/SKILL.md:379`), and with this work each search of the last phase (`agents/crafter.md:482`). Its prompt gives it the worktree by absolute path, and rules have it write that path after `git -C`. The daemon also has it run a test that binds a socket as `TMPDIR=<its scratch folder>`. The records are pushed, and this repository is public, so a typed command can publish the name of a person's home folder. No program refuses such a line. It has happened: twelve record files at `8fb1e441`, of 2026-11-30, hold the owner's home path. The other half of the row's ground holds, since the records at the target hold none.

```text
apps/desktop/role-bundle/agents/crafter.md and apps/desktop/role-bundle/agents/framer.md, one item under "## Never":
- Put a real absolute path of this machine, or a host, in a record or a
  commit message. A command quoted as typed is no exception: write the
  worktree's path there as `<worktree>` and your scratch folder's as
  `<scratch>`. Write any other path from the repository's root, a user path
  as `/Users/x/`, and a host as `example.com`.

apps/desktop/test/role-bundle-texts.test.ts:
  it("keeps this machine's paths out of the records of the two roles that quote their commands as typed", () => {
    for (const role of ["crafter", "framer"])
      expect(readFileSync(join(BUNDLE, "agents", `${role}.md`), "utf8").replace(/\s+/gu, " "), role).toContain("- Put a real absolute path of this machine, or a host, in a record or a commit message. A command quoted as typed is no exception:");
  });

frame/grounding.md:99, the ground:
  The bundle ships no command that could refuse it. The definitions of the proofer, the inspector, the orchestrator and the settler forbid it, this work adds it to the crafter's and the framer's, and a search of the records for this machine's home folder printed nothing
```

```aicd
verdict: fixed 887ce25bf
answer: the *Never* list of `agents/crafter.md` and of `agents/framer.md` forbids a home directory, a worktree's path and a scratch folder's in what is recorded, a command quoted as typed among them, and says what to write instead. The words join the paste-ready item with the orchestrator's, so a home directory is `~`. The row of `ba42b36e` gives the ground that holds. The changelog gained a bullet and a limit, reworded in the commit after this one. One break in each role text went red. The round's `git grep`, run again, prints the lines of the roles that had the rule; the two new items use other words. No program refuses such a path, which is handed back as a finding outside the work. Cases that drive another program: none in `apps/desktop/test/role-bundle-review.test.ts`
location: `apps/desktop/test/role-bundle-review.test.ts`, `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/changelog.md`
```

## Confirmations

What matched: whether the change does what the issue asks, in the cases its words cover. The cases are each listed change, each taken text, a text or a change the list of the issue does not name, and the files under `docs/experiments/`. `node scripts/agenticseal-changes.mjs --to 0.69.7` at the target prints nothing left to weigh for the 23 texts and no added file. With the base's `taken.json` it lists 57 commits, and `frame/grounding.md` *The 57 changes* holds the same 57. The diff touches nothing under `docs/experiments/`. The rows that rest on an issue were read against the tracker: #1798, #1002, #1182, #1004 and #1005 say what the rows say, #2161 holds `c2520eb8`, and a line of #2006 holds `49dd3153`. Finding 3 names the one sampled ground that does not hold.

What matched: whether what worked before still works. The prompt of a phase that a later one follows holds no line of the new paragraph, as `apps/desktop/test/changed-facts.test.ts:38` has it. No code of `apps/desktop/src` or `pr-check/` reads the design's new sections, and `pr-check` ends `## Rule changes` at the next heading, so the section after it adds nothing to the operations.

What matched: whether the tests protect the change. The two seams are the condition on the plan's last phase in `apps/desktop/src/daemon/chain/prompts.ts#buildPrompt` and the commit `apps/desktop/src/daemon/build-stages.ts` hands over for it. Each was broken once and seen red (*Probes*). The paragraph reaches the build of the plan's last phase and no other prompt.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, of the kind `paired`. It sets `apps/desktop/test/cases-left-out.test.ts:85` beside 20 cases of other files whose bodies are one `toContain` of a text. The case stands: it alone holds the inspector's sentence that a listed case takes nothing out of an item (S18), and it fails when that sentence goes.

Cases that drive another program: none in `apps/desktop/test/added-sentences.test.ts`, `apps/desktop/test/cases-left-out.test.ts`, `apps/desktop/test/changed-facts.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle-opens.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: they read files of the bundle or build a prompt's text in the process; `apps/desktop/test/build-stages.test.ts`: its changed case runs git and a command of its own to their exit and reads after it.

## Nits

| What differs | Location |
|---|---|
| The row of `a7e72c6f` cites *A run that follows a lapsed inspection is handed the part that changed*. The behaviour stands in step 1 of *Order of work* and in *The inspection covers the audited commit, and a later run audits what came after* of `agents/inspector.md` | `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/frame/grounding.md:59` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether sessions follow the new texts as written, S1 to S18 as an agent does them. No agent ran in this round | `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/gaps.md` rows 2, 4 and 6 | the orchestrator, in the run on the real path |
| What the row for each printed place costs a frame that renames a widely used name. AgenticSeal's text asks the same, and no measurement of it was found | `apps/desktop/role-bundle/templates/records/sdd-design.md:45` | the orchestrator, from the ledger of the first such work item |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/changed-facts.test.ts test/chain-prompts.test.ts test/build-stages.test.ts`, with the condition in `buildPrompt` made true for every phase and `buildStage` handing over the phase's own start in place of `fork` | 3 failed, 74 passed. `changed-facts.test.ts:38` and `chain-prompts.test.ts:256` failed for the condition, `build-stages.test.ts:453` for the commit |
| `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal> --to 0.69.7`, at the target and with the base's `taken.json` | exit 0 with nothing to weigh; 57 commits with the base's file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, one line, judged above |
