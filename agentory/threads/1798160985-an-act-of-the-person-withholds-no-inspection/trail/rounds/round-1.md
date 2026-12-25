# Review round 1: 1798160985-an-act-of-the-person-withholds-no-inspection

```aicd
target: 90763bcd9 against release/next
```

## Findings

### 1. The plan's template still gives every promise a run on the real path, and an act that runs after the merge to a later act

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/templates/records/sdd-plan.md:19`, `apps/desktop/test/role-bundle-frame.test.ts:192`
evidence: executed `git grep -n -E 'the person where that run|Where a later act first applies the promise' -- apps docs`
```

Why it matters: the framer fills the *Verified by* cell from this template. Its guidance asks for "for each promise the phase delivers, one run on the real path", gives the person a run alone, and defines a later act as "an act that runs only after the pull request merges". `apps/desktop/role-bundle/skills/implement/framing.md:172` now says otherwise for an act that leaves the machine: the cell names the act in place of the run, and the act "is no later act of the sentences below, even where the person takes it after the merge". The template cites that section, and its restatement still leaves the act out.

A framer that follows the restatement gives a deployment after the merge to a later act. The crafter then leaves no `leaves:` block for it (`apps/desktop/role-bundle/agents/crafter.md:138`) and writes a row under `a later act, phase <N>`. That row holds the item at the inspection, so the work is cleared. No step stands, so neither "Steps for you" nor the pull request's body tells the person that the act is theirs.

The command prints the template's line and the case that pins its last sentence, `apps/desktop/test/role-bundle-frame.test.ts:215`. The fix below adds a sentence and leaves that pin true. The search is a sample. The other statements of a later act (`crafter.md:135`, `skills/implement/SKILL.md:458`) speak of a run the cell gives to such an act, and hold once the cell is right.

In `sdd-plan.md`, after "with the cause and the person where that run is the person's.":

```text
Where the promise asks for an act that leaves the machine and the person takes it for this work item, the cell names that act in place of the run and says that it is the person's, also where the person takes it after the merge.
```

In the new case of `role-bundle-frame.test.ts` for S6:

```ts
expect(read("templates/records/sdd-plan.md")).toContain("Where the promise asks for an act that leaves the machine and the person takes it for this work item, the cell names that act in place of the run and says that it is the person's, also where the person takes it after the merge.");
```

```aicd
verdict: fixed 92db1b71f
answer: The template's *Verified by* guidance holds the round's sentence, and the S6 case of `apps/desktop/test/role-bundle-frame.test.ts` pins it; the case fails with the template as `07297349c` holds it. Each file under `templates/` and `docs/forms/` of the role bundle was read for a run, a row or a step, and no other one states the old rule.
```

### 2. The changelog tells the person that the roles stopped writing a second record, which they were never told to write

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798160985-an-act-of-the-person-withholds-no-inspection/changelog.md:7`
evidence: executed `git show origin/release/next:apps/desktop/role-bundle/agents/crafter.md`, `git grep -n -E 'no longer write|second record' -- agentory/threads/1798160985-an-act-of-the-person-withholds-no-inspection`
```

Why it matters: the pull request's body and the release note carry this file whole. The sentence "Owlery's roles no longer write a second record of it in the closing memo" says that they wrote one before. At the base, step 10 of the crafter's definition asks for the `leaves:` block alone and names no row. The issue says the same, and gives the missing row as the reason the work was withheld. Line 3 of the changelog says it too: "no row of the work item's closing memo named the act". The bundle's inspector withholds on a changelog sentence that the issue contradicts. The second command prints this line and one line of `frame/design.md` on another fact.

Replace the second sentence of that bullet:

```text
- **An act that is yours is written down once.** The step is its one record. Owlery's roles write no row for it in the closing memo, since such a row would stay open after "Mark taken". A run only you can take, because it starts an agent or needs another platform, still has its row there.
```

```aicd
verdict: fixed 92db1b71f
answer: The sentence is replaced, in words that differ from the round's in one point: it opens "Where Owlery runs the chain itself", since the changelog's last paragraph says that the closing memo holds the act in a chain a pane's session runs. It agrees with that paragraph and with line 3.
```

## Confirmations

What matched: the change does what the issue asks. `apps/desktop/role-bundle/agents/inspector.md:156` has a step hold an item that asks for an act only the person can take, and line 169 keeps an item that no row and no step holds as a reason of ground (a).

What matched: what worked before still works. Rows hold an item as before (`inspector.md:143` to `inspector.md:155`), a run only the person can take keeps its row beside its step (`crafter.md:229`), and a pane keeps its row.

What matched: the tests protect the change. Each rule sentence the diff adds to the inspector's, the crafter's, the framer's and the proofer's texts is pinned by a case that reads the file in the tree. The diff touches no seam between modules, so the round owed no break.

What matched: the inspector's wording, read alone with the files that role is given, against items that must not be cleared:

- A step for an act the crafter could have taken, such as a test run, holds nothing, whatever its `grounds:` say (`inspector.md:162` to `inspector.md:165`). Where the act should have left something in the commit, the item fails before any step is read (`inspector.md:137`).
- A step with words near the item's that names another act holds nothing (`inspector.md:161`).
- A step that covers half of the item holds that half, and the rest is a reason that names the part (`inspector.md:165`, `inspector.md:169`).
- An item that asks for what comes of the act, such as a released page that shows the notice to a visitor, is held by a step that deploys only for the deployment. The look is the part nothing holds. An item that asks for the state the act itself sets, such as a value that stands in an account, is held.
- A step whose `how:` names another setting or value does not name the act in both of its lines, so it holds nothing in either state. While it stands `left`, a line the commit contradicts is a reason of ground (c) as well (`inspector.md:184`).
- A step marked taken for an act that was not taken holds no more than the same step standing `left`, so a wrong mark clears nothing that was not cleared before it. An item the commit has to do still fails on the commit.
- A step that is not in the audited commit, such as one the inspector itself left beside a verdict, holds nothing (`inspector.md:156`).

What matched: the kept run's item, `SHOP_NOTICE` in the hosting account, is held by the kept `decisions.md` step 1 in a new inspection. The step's two lines name the setting, the text and the place, and the kept crafter's step stands in the audited commit. It is held after the withheld verdict too: `inspector.md:560` to `inspector.md:565` read the named item again by the steps, one that stands `taken` among them, and set the earlier verdict's missing row aside. The chain owes that inspection at its next start with no new commit (`apps/desktop/src/daemon/chain/step.ts:532`).

What matched: a reader can tell a pane from a session of the daemon. The head of a daemon's session names the sandbox and the scratch folder of its prompt (`apps/desktop/src/daemon/adapters/claude-roles.ts:108`), which the crafter's definition already tells the two apart by (`crafter.md:286`), and the session of a pane builds from `skills/inspection/SKILL.md`. No step is written from an answer in a pane: `leftStepsOf` is called by `apps/desktop/src/daemon/daemon-chain-stage.ts:320` alone. The further change in `skills/implement/SKILL.md:466` is needed, since the session of a pane takes the openings of a row from there.

What matched: no prompt the daemon builds states the old rule. The prompts of the frame, the build, the fix pass, the round and the inspection in `apps/desktop/src/daemon/chain/prompts.ts` name the records and leave what holds an item to the definitions.

What matched: both editions of `docs/aicd.md` say one thing, and the four items of `## Rule changes` stand in them word for word.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so it names no case to judge.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` still holds one subject, what the bundle's texts state to the roles in common, and its two new lines extend the case that already pins the crafter's `leaves:` paragraph.

The doc comment of `person` in `apps/desktop/src/daemon/memo-openings.ts` names the run alone and leaves out the act of a pane. It leaves a narrow state out and is no finding.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether real roles act on the texts as read here: the crafter leaves the step and no row, the first inspector does not withhold for the act, and the second withholds once the step is taken out | `gaps.md` *Not verified*, row 1 | the orchestrator, by the run on the real path |
| The whole suite, the repository-wide lint and the typecheck, `unverified` | `gaps.md` *Not verified*, row 2 | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -E 'the person where that run\|Where a later act first applies the promise' -- apps docs` | the template's line 19 and the pin at `role-bundle-frame.test.ts:215`: no text there names an act in place of a run |
| `git show origin/release/next:apps/desktop/role-bundle/agents/crafter.md` | step 10 gives the `leaves:` block and no row of `gaps.md` for an action that leaves the machine |
| `git grep -n leftStepsOf -- apps/desktop/src` | one caller, `daemon-chain-stage.ts`, and none in the chain command of a pane |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/test/role-bundle-texts.test.ts`, 948 lines, 946 at the merge base |
