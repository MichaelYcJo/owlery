# Review round 1: 1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes

```iadd
target: 8977ec15 against release/v0.5.0
```

A finding round over the work item's whole range, `3d6b5be9..8977ec15`, where `3d6b5be9` is the merge base with `origin/release/v0.5.0`. No earlier round record exists, so this round carries no coordinate and no verdict from one. Each fact below was read or run at `8977ec15` in the worktree, which was clean before and after every run.

## Findings

### 1. Three records the later steps act on say the pull request check holds a branch whose round record's commit was amended, and the check reads no such commit

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes/frame/design.md:93`, `agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes/frame/plan.md:21`, `agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes/changelog.md:19`
evidence: executed `grep -n "is_ancestor(" pr-check/skills/code-review/scripts/chain_check.py`, `git grep -n -e "pull request check refuses" -e "pull request check holds" -e "pull request check would refuse" -e "pull request's check refuses" -- agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes apps/desktop/role-bundle docs`; read `pr-check/skills/code-review/scripts/chain_check.py:1115-1141`, `pr-check/skills/code-review/scripts/chain_check.py:1792-1810`, `pr-check/skills/code-review/scripts/chain_check.py:1903-1937`, `apps/desktop/test/chain-judgments.test.ts:195-206`
```

Why it matters: the frame gives two reasons for building no stop in a pane's chain command, and the second is wrong. *Scope*, Out, says "The pull request check refuses a branch whose head left a record's commit" (`frame/design.md:93`). The `chosen` row says "the pull request check holds the pane's branch at the pull request" (`frame/plan.md:21`). The changelog's process row says a fix pass that amended the commit holding the round record "left a rewritten branch, which the pull request check would refuse only after the rounds, the gate and the inspection were spent" (`changelog.md:19`).

The check reads the descent of four kinds of commit, and the commit that holds a round record is none of them. `grep -n "is_ancestor("` prints three calls. `follows` (`chain_check.py:1140`) is called with the last round's `target:` (`chain_check.py:1911`), the newest gate run and the cleared inspection. `chain_check.py:1287` reads the inspection's commit, and `verdict_problems` (`chain_check.py:1803`) reads each `fixed` commit. The commit that adds `round-N.md` is no round's `target:`, since the round's target is the commit before it. In S7's case (`chain-judgments.test.ts:195-206`) the crafter amends `chore: record review round 1`, and the target, the build's commits and the new `fixed` commit all stay ancestors of HEAD. So the check refuses nothing on that branch. In a pane, where the chain command holds no head from before the pass, no mechanism refuses the amend at all, and only the texts forbid it.

Who acts on the sentences: the orchestrator files follow-ups from the frame, and it files only the items of *What the daemon could do beyond the issue*. It does not file the pane's stop, because *Scope* Out says the pull request check already covers it. The settle copies the changelog's process row, which then tells readers that a check covers this case when nothing does. Acting on these sentences, the orchestrator files no issue for a gap that stays open.

The same search prints two more statements of the fact. Both are in records the review does not read for action, and the fix pass owes them too, so that the work item's records agree: `frame/plan.md:22`, a `rejected` row, and *Grounding* fact 9 (`frame/design.md:29`), the sentence "The pull request check refuses such a branch only at the pull request". It also prints `apps/desktop/role-bundle/skills/implement/SKILL.md:229`. That sentence says the check refuses "a record whose `target:` line or `fixed` verdict names a commit the head does not descend from". It claims nothing about a record's own commit, so it stands, and the fix leaves it alone. The search is a sample under contract rules 12 and 19: a sentence that says the same thing in other words escapes it.

```markdown
frame/design.md, Scope, Out:
- **A stop in a pane's chain command.** The command reads its standing after the session's pass (fact 9), so it holds no head from before the pass to compare. The pull request check does not refuse such a branch either: it reads the descent of the last round's `target:`, each `fixed` commit, the gate's run and the inspection's commit, and never the commit that holds a round record. In a pane the texts alone hold the rule, and item 8 has the pane's session rewrite nothing. A stop for the pane is a follow-up issue the orchestrator files.

frame/design.md, Grounding fact 9, last sentence:
The pull request check does not refuse such a branch: the round's `target:` names the commit before the record's, and the check reads no record's own commit (`pr-check/skills/code-review/scripts/chain_check.py`, `follows` and `verdict_problems`).

frame/plan.md, the chosen row on the stop, Verdict cell:
chosen: the build already has the same stop, and git answers it exactly. No check refuses the pane's branch, since the pull request check reads no round record's own commit (*Grounding* fact 9); the pane's stop is a follow-up (`frame/design.md` *Scope*, Out)

frame/plan.md, the rejected row "Hold the rule in the texts alone", Failure scenario cell:
A crafter that amends that commit leaves a head that holds every `fixed` commit, and the daemon commits the round record on a rewritten branch that no later check refuses

changelog.md, the process row on fix-pass.md, Why cell:
A fix pass that amended the commit holding the round record left a rewritten branch, and no check refused it: the round's `target:` and every `fixed` commit still stood in the branch
```

```iadd
verdict: fixed c8e062ce
location: `agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes/trail/phases/phase-2.md:14`
answer: The finding holds as read at `c8e062ce`. `pr-check/skills/code-review/scripts/chain_check.py` calls `is_ancestor` at three places: line 1140 in `follows`, which line 1911 calls with the last round's `target:` and which the gate arm calls with the newest gate run; line 1287 for the inspection's commit; and line 1803 in `verdict_problems` for each `fixed` commit. None of them reads the commit that adds a round record. Fixed in the records the builder writes. In `changelog.md`, `c8e062ce` rewrote the Why cell of the process row on `fix-pass.md`, in my words rather than the pasted text, because it also names the check's reading. It also added to the bullet on the fix pass's stop that the check does not refuse that amend, so that in a pane only the texts hold the rule. `4bf41188` narrowed that sentence to a branch where the only rewritten commit is the one holding a round record, since a rebase that rewrites the target is refused (`follows`, kind `off`). `phase-2.md:14` is a further place of the class, which the round's search did not print. It said the check "refuses a record commit HEAD does not descend from", which was false at its own commit read as the record's own commit. It now names `follows` for the last round's `target:` and `verdict_problems` for each `fixed` commit, and says the check reads no round record's own commit. Not fixed by this pass: `frame/design.md:29` (fact 9's last sentence), `frame/design.md:93` (*Scope*, Out), `frame/plan.md:21` and `frame/plan.md:22`. They are frame lines that the crafter does not write, so the hand-back gives the orchestrator their corrected text to fold, with the decision that now stands: the pane's stop is a follow-up issue, since no mechanism refuses the amend there. The evidence's search, `git grep -n -e "pull request check refuses" -e "pull request check holds" -e "pull request check would refuse" -e "pull request's check refuses" -- <the work item's directory> apps/desktop/role-bundle docs`, rerun at `4bf41188`, still prints the following. The four frame lines above stand until that fold. This record's own finding lines stand as the proofer's. `apps/desktop/role-bundle/skills/implement/SKILL.md:229` stands as the round judged it. `SKILL.md:361`, `skills/inspection/SKILL.md:108`, `agents/proofer.md:71`, `docs/architecture.md:338` and `:405`, and `docs/product.md:70` stand because each speaks of a routing mark, a trailer, an inspector's block or a record's reader, and none of a commit's descent. The search is a sample: a sentence that states the reading in other words escapes it. No test file reads these records (`node apps/desktop/scripts/tests-reading.mjs <changelog.md>` printed nothing), so the pass owes no suite run. The read of the range: `agentic range agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes --from 91b95cd1 --out <scratch>/fix-1/range.txt --fix-pass` at `c8e062ce` wrote 80 lines, and I read them to line 80. `git diff -U0 c8e062ce 4bf41188` printed the narrowing's one changed line. HEAD contradicts no other statement in the hunks or in `gaps.md` and `changelog.md`. The changes touch the work item's records alone.
```

## Confirmations

What matched: H1, word for word. The three leads stand in `apps/desktop/role-bundle/skills/implement/SKILL.md` as the handover spells them: the never-rewritten lead at line 214, the naming lead at line 112, and the second-cell lead at line 419. The framing lead stands unchanged in `skills/implement/framing.md`. Each reader H1 names cites the lead it reads: the contract's rule 6, `fix-pass.md`'s *The narrow set*, `inspection/SKILL.md`, `agents/framer.md`, `verify/SKILL.md`, `agents/crafter.md` step 7 and `SKILL.md` *3. The SDD file set* and *4. The closing memo*. Read in the diff, and executed through `test/citations.test.ts`, which passed in the run of `## Probes`.

What matched: H2. In the diff of `apps/desktop/role-bundle/taken.json` only the `release` value changes, from `0.50.3` to `0.51.0`, in each of the 22 entries. Every `from` and the `own` list are unchanged. Read.

What matched: H3. `apps/desktop/package.json` holds `0.5.0`. `.github/workflows/owlery-inspection.yml` names its step "the check, at Owlery 0.5.0", clones `--branch v0.5.0`, and falls back to `--branch release/v0.5.0`. Read in the diff, and executed through `test/records-place-workflow.test.ts`, which passed.

What matched: S10 on its real path. `node scripts/agenticseal-changes.mjs --repo <the AgenticSeal clone of Grounding fact 1> --to 0.51.0`, run in the worktree at `8977ec15`, exited 0. It printed "Nothing to weigh up to 0.51.0." 22 times, and its section of added files read "None stands.". Executed.

What matched: S7 and S8, the stop of *Scope* item 9. `recordFixPass` throws `ChainStop` before every other check where the worktree's head does not descend from `standing.head` (`apps/desktop/src/daemon/build-stages.ts:419`), and that is before `commitRecords`, so S9's "nothing was committed" holds as read. The daemon's chain reads `standing` before the pass (`daemon-chain-run.ts:313`, handed to `runFixPass` at line 550). The pane reads it after the pass at the head it finds (`chain-command-stages.ts:427-433`), so there the check always holds, as the docstring and `fix-pass.md` say. Without the line, every other check passes the amended branch: the committed record is read at the old head, which git still holds, and the fix commit is held by the head and not by the target. That agrees with phase 2's account that the case was seen red and that its mutant of the stop was red. The group "a fix pass held to its record" passed 8 cases at `8977ec15`. Executed and read.

What matched: *Scope* items 2 to 12 against *The changes weighed* and AgenticSeal 0.51.0's own diff (`git -C <the clone> diff v0.50.3 v0.51.0` over the seven taken paths). Each taken sentence keeps the part of AgenticSeal's rule that Owlery's two launches can act on. Each part that names `gh`, the orchestrator's push or `skills/implement/orchestration.md` is dropped, on the grounds that the `chosen` row on Owlery's words gives. The cases of S2 to S6 read each sentence in the tree and passed (`## Probes`). Read and executed.

What matched: `## Rule changes`. Each `file:` names a policy document and the section it names stands there: `docs/architecture.md:313` *Records are committed to the repository*, and `docs/architecture.ko.md:313` *기록은 저장소에 커밋합니다*. Each `check:` line names a case that pins the stop it describes: `chain-build.test.ts:185` for the build and `chain-judgments.test.ts:203` for the fix pass. The `to:` claims no check that does not exist. Read.

What matched: the phase 3 departure, weighed as a claim. The phase record says the cell named three test files where the *Phase boundary* set was every reader of the changed paths. It says `apps/desktop/package.json` lists all 270 test files only because vitest's module graph holds it for each one, and that the `version` field is read by three test files and by the build alone. `git grep -n -e "package.json" -e "getVersion" -e "APP_VERSION" -e "npm_package_version"` over `apps/desktop/src`, `apps/desktop/scripts` and the build files prints one reader of the version: `apps/desktop/build.mjs:14`, which `test:app` covers. `scripts/suite-reads.mjs:73` names the three test files. So the 55 files and `test:app` that ran are every reader of the version that changed. The other 215 files are owed only as the whole suite, which contract rule 2 gives to the broad gate, and `gaps.md` names the orchestrator for them. The departure holds, and the label is honest: the suite stays `unverified` until the orchestrator's broad run. Executed and read.

What matched: `gaps.md`. Each later-act or person's run that a *Verified by* cell gives to another party has its open row naming that party, as the cell does: Q1 and Q2 for the owner, S12 for the settle's session, and S11 and the 215 files for the orchestrator. No row left the memo, since the range adds it whole. Read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by one line of `runFixPass`'s docstring. It still holds the one subject its opening comment names: the chain's run, the loop over the steps a work item's records owe and each stage it runs.

One subject: `apps/desktop/test/chain-judgments.test.ts` grew by the S7 case, in the group "a fix pass held to its record". It still holds one subject, a chain whose rounds and fix passes are judged against their records, and the new case is one more refusal of a fix pass's record.

One subject: `apps/desktop/test/role-bundle.test.ts` grew by two lines: one pin of crafter step 7 and one rewritten pin of the inspection rule. It still holds one subject, the role bundle's text outside the frame and review stages that its opening comment names. The new rules' cases went to `role-bundle-frame.test.ts`.

Weighed and found no finding:

- A rewrite during a fix pass that the daemon's end cuts before `recordFixPass` escapes the stop. The next start reads `standing` at the rewritten head, and no head from before the pass is kept. The build's stop has the same window. Keeping a head beside the tree would break the core rule that nothing is kept beside the tree to stay in step with it. A pushed commit still meets the push with no force. S9 promises only that nothing was committed, and that holds.
- The naming paragraph's sentence "A role session reaches no host but the loopback" holds for every reader it names, since `apps/desktop/role-bundle/README.md:7` defines a role session as one the daemon launches. In a pane, the lead still lets a session name a pull request only as its prompt gives one. A pane's session that could read one with `gh` then labels it `unverified`. That costs a label and misleads nobody. Phase 2 left this to the round, and the round leaves it as built.
- `skills/implement/fix-pass.md` was left for `889cc22bd`. Its row for a run given to another party names "the party the cell names", and for a later act the cell names the act and its party. The round reads that row by the same party (`skills/code-review/SKILL.md:44-47`). The fix pass's row may name the party without the act, where crafter step 7 asks for both. No reader acts differently on that.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A framer and a crafter on a real `claude` login acting on the rewritten texts (S2 to S6) | `agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes/frame/questions.md` Q1 | the owner |
| The daemon's chain on a real login stopping a fix pass whose real crafter session amended a commit (S7) | `agentory/threads/1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes/frame/questions.md` Q2 | the owner |
| The check `inspection` on GitHub cloning Owlery at `v0.5.0`, or at `release/v0.5.0` until the tag exists (S11) | `.github/workflows/owlery-inspection.yml` | the orchestrator, whose pull request starts the check |
| The whole desktop suite, the repository-wide lint and the typecheck at HEAD, labelled `unverified` | the broad gate | the orchestrator, at its broad run |

This round leaves one finding open. Once it is closed, the orchestrator's runs on the real path, its broad run and the inspector's spawn come due, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0. It named `daemon-chain-run.ts` (876 lines, 875 at the base), `chain-judgments.test.ts` (911, 898) and `role-bundle.test.ts` (850, 848) |
| `node scripts/agenticseal-changes.mjs --repo <the AgenticSeal clone> --to 0.51.0` | exit 0. 22 sections read "Nothing to weigh up to 0.51.0.", and the section of added files read "None stands." |
| `caffeinate -s -i pnpm --filter @owlery/desktop run test test/role-bundle-frame.test.ts test/role-bundle.test.ts test/role-bundle-taken.test.ts test/records-place-workflow.test.ts test/citations.test.ts` | exit 0. 5 files passed, 74 cases |
| `caffeinate -s -i pnpm --filter @owlery/desktop run test test/chain-judgments.test.ts -t "fix pass held to its record"` | exit 0. 8 cases passed, 27 skipped; the S7 case among those passed |
| `grep -n "is_ancestor(" pr-check/skills/code-review/scripts/chain_check.py` | three calls, at lines 1140 (`follows`), 1287 (the inspection's commit) and 1803 (`verdict_problems`), and none that reads a record's own commit |
