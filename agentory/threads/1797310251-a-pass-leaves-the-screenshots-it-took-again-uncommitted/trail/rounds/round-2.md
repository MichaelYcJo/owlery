# Review round 2: 1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted

```iadd
target: bbd1f255d, fixes 0606b76ca..bbd1f255d
```

This is a verifying round over the commits after round 1's target, `0606b76ca..bbd1f255d`, against `origin/release/v0.8.0` at `d4d4e1a75`. It read round 1's record first, then issue #1281 through `gh issue view 1281` and `routing.md`. It then read the fix diff with the code it calls. Outside the work item's directory the range changes two files, both in `de4760825`: the *Job* of `apps/desktop/role-bundle/agents/crafter.md` and one case title in `apps/desktop/test/gate-failure-stages.test.ts`. The code under `apps/desktop/src` is unchanged since round 1. The range holds no merge of the base. `agentory/parity.json` is not declared.

Stage 2 then read, in this order: the correction row of `frame/plan.md` *Judgments of the run*, `frame/design.md` and `frame/plan.md`, both drawn after round 1 (`948ba0020`, `bbd1f255d`), then `gaps.md`, `changelog.md`, `inspection.md`, `trail/gate.md` and `pr.md`. The work item has no `frame/questions.md` and no phase record.

Carried from round 1 as coordinates only: the three recorders that give `corrected`, and the 13 calls of `commitRecords(`. No verdict of round 1 or of the inspection was carried. The cases the frame names for S1, S2 and S3 were run again at the target (`## Probes`).

## Findings

### 1. The crafter's *Job* forbids the shot of a view the change touches whose shot the work item does not commit yet

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/role-bundle/agents/crafter.md:35-40`
evidence: read `apps/desktop/role-bundle/agents/crafter.md:35-41`, `docs/design.md:564`, `docs/design.md:566`, `apps/desktop/src/daemon/stage-commit.ts:83`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/frame/design.md:9`, `:18`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/changelog.md:11`; executed `git grep -n -F "no other view" HEAD -- apps docs agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted`, `git grep -n -F "whose shot the work item" HEAD -- apps docs`, `git grep -n -F "view the change touches" HEAD -- apps docs agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted`
regression: round-1#1
```

Why it matters: *Job* lists every write the crafter makes, and closes with "A write not named here is a write you do not make" (`crafter.md:41`). The sentence at `:35-40` names one write of a shot. The crafter copies a view's new file only where the view's shot is already committed, and it copies in no other view.

`docs/design.md:564` asks something else. A pull request that changes the window carries a shot of each view it changed. Two kinds of crafter stage break on the sentence as written:

- A pass whose fix changes a view that the work item has no shot of yet copies no shot of that view. The code would commit the file (`stage-commit.ts:83` takes each uncommitted file under `screenshots/`). The definition forbids the crafter to write it, so the pull request lacks that view's shot.
- A build phase is in the same position. The first half of the sentence does not limit itself to passes. In a work item that commits no shot yet, no view's shot is committed, so a build that changes the window copies none.

The frame promises the other reading. *Scope* S2 says that *Job* "names the crafter's copy of the touched views' new files into that folder" (`frame/design.md:18`). *Grounding* reads the policy as "a shot of each view the change touches" (`frame/design.md:9`). The `### Process changes` row says the same: "for each view the change touches and no other" (`changelog.md:11`). The inspection read that row as other words for what *Job* says. The two differ for a view that the change touches and the work item does not commit yet.

Set beside the frame: phase 1 of `frame/plan.md` delivers S2. `frame/design.md` S2 has *Job* name the copy of the touched views' files. The fix `de4760825` applied round 1's paste-ready text word for word. That text named only the views whose shot the work item already commits. So the defect came from round 1's snippet, and the fix pass took it as written.

The base's *Job* named no write of a shot at all. Its last line already kept a build from adding a first shot, so the build's half of the defect is older than this work item. The fix's sentence states the limit outright, and S2 promises the touched views, so the fix is owed here.

The searches above printed `crafter.md:36` and `:38`, `frame/design.md:9` and `:18`, and `changelog.md:11`. The two frame lines and the changelog row already state the reading the fix below gives, and need no change. A search on the fact's words is a sample under contract rules 12 and 19.

The fix stops at *Job*. Step 9 (`crafter.md:143-147`), the failure rule (`:286-289`) and the three prompts say that Owlery commits "each shot of its `screenshots/` folder you took again". They stay true of the shots they name. Owlery commits a first shot through the same code (`stage-commit.ts:83`), so the fix leaves them.

```markdown
The shots of the work item's `screenshots/` folder are yours to write
where a screenshot run you owe draws a view the work item's change
touches: copy that view's new file from the folder the run wrote into the
work item's `screenshots/`, over its committed file where the work item
commits one, and copy in no other view. In a fix pass, a pass on a failed
check or a batch of line comments, Owlery commits them with the pass's
record.
A write not named here is a write you do not make.
```

```iadd
verdict: fixed 1cff5c50e
answer: `crafter.md` *Job* now reads "yours to write where a screenshot run you owe draws a view the work item's change touches: copy that view's new file ... into the work item's `screenshots/`, over its committed file where the work item commits one, and copy in no other view", so a first shot of a touched view is the crafter's write, in a build and in a pass. The sentence needed no unit the frame does not name. Frame lines and changelog row already stated this reading and are unchanged; step 9 and the failure rule stay as the finding says. Sample: `git grep -n -F "whose shot the work item" -- apps docs agentory/threads/<item>` prints none outside the round records. Nit: `frame/design.md:9` now cites *A pull request that changes the window carries its screenshots*; `gaps.md` *Scope confirmation* and *Not done* no longer say no frame was drawn. `frame/plan.md:35`'s correction row is left to the orchestrator, unchanged.
```

### 2. No case holds the crafter's sentences that *Scope* S2 promises, so an edit that takes them back passes

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/role-bundle-review.test.ts`, `apps/desktop/role-bundle/agents/crafter.md:35-40`, `apps/desktop/role-bundle/agents/crafter.md:143-147`, `apps/desktop/role-bundle/agents/crafter.md:286-289`
evidence: executed `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-texts.test.ts test/role-bundle.test.ts test/role-bundle-taken.test.ts test/claude-roles.test.ts test/citations.test.ts` with `crafter.md` at `d4d4e1a75`, `git grep -n -E "yours to replace|copy in no other view|draws again|took again" -- apps/desktop/test`; read `apps/desktop/test/role-bundle-review.test.ts:414-435`, `:537-547`, `docs/testing.md:3`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/frame/design.md:18`, `:25`
```

Why it matters: S2 is a promise: a *Scope* item and an acceptance row. One part of it is that `crafter.md` names the shots beside the records a pass corrected, and that *Job* names the crafter's copy. The frame gives that part to "the review" (`frame/design.md:25`), and no case holds it. The round restored `crafter.md` from `d4d4e1a75`, which holds none of the work item's three shot sentences. The eight test files that read the definition then passed 111 of 111 cases (`## Probes`). That run is a probe of absence, not a proof. The search for the sentences' words found them only in the prompts' cases and the per-pass cases, and in no case that reads the definition.

The question was whether a reader that pins definition text should hold this sentence, or whether review holds it. A case should hold it, for three reasons:

- `skills/code-review/SKILL.md` *A promise is read four ways* has a test hold each promise. A frame that names the review instead does not change that.
- The repository pins each `crafter.md` sentence that a frame's *Scope* states, in `role-bundle-review.test.ts`, named by its item. Examples are "S4 of #1179" at `:414` and "Scope item 9 of #147" at `:537`. `docs/testing.md:3` says review reads the rules of that document that hold no `check:` line. That sentence covers the rules of `docs/testing.md`, not a definition's sentences. No agent definition of the bundle carries a `check:` line, and those cases are what hold their facts.
- The crafter acts on the sentence, and round-1#1 was a defect in this very sentence. An edit that takes the copy out again would leave the pass's shot uncommitted, the defect #1281 fixes, and nothing would fail.

The class is every `crafter.md` sentence S2 promises: *Job* at `:35-40`, step 9 at `:143-147` and the failure rule at `:286-289`. The case below holds all three. It takes the *Job* sentence as finding 1's fix writes it. The fix pass shows the case red by deleting each sentence in turn (contract rule 15).

```ts
  it("tells the crafter that the shot of each view the work item's change touches is its write, copied from the run's folder into the work item's `screenshots/`, and that Owlery commits the shots a pass took again with the pass's record (S2 of #1281)", () => {
    // Read with each run of white space as one space, so a sentence is found however its lines are wrapped.
    const flat = (path: string): string => read(path).replace(/\s+/gu, " ");
    const crafter = flat("agents/crafter.md");
    for (const said of [
      "The shots of the work item's `screenshots/` folder are yours to write where a screenshot run you owe draws a view the work item's change touches: copy that view's new file from the folder the run wrote into the work item's `screenshots/`, over its committed file where the work item commits one, and copy in no other view.",
      "In a fix pass, a pass on a failed check or a batch of line comments, Owlery commits them with the pass's record.",
      "commits the record after the pass, with each other record of the work item's directory you corrected and each shot of its `screenshots/` folder you took again, left uncommitted",
      "Owlery commits the close under the record, with each record of the work item's directory you corrected and each shot of its `screenshots/` folder you took again, left uncommitted.",
    ])
      expect(crafter, said).toContain(said);
  });
```

```iadd
verdict: fixed 1cff5c50e
answer: Case "tells the crafter that the shot of each view ... (S2 of #1281)" added to `apps/desktop/test/role-bundle-review.test.ts` beside the S4 of #1179 case, holding the four sentences (Job at the finding's new text, step 9, the failure rule). Shown red with `agentic red --from da5fdb347 --tests "node apps/desktop/scripts/test-in-electron.mjs test/role-bundle-review.test.ts" apps/desktop/role-bundle/agents/crafter.md`: 1 failed, 28 passed at the old definition, failing on the Job sentence's `toContain` at line 424; green at HEAD. Not shown red separately for the three other sentences: the red run took the whole definition back, and each sentence is one `toContain` of exact text.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: round-1#1's close `fixed de4760825` holds for what the finding named. *Job* no longer says that the screenshot run writes the retaken shot. It names the crafter's copy of a view's new file from the run's folder over the committed one, and limits the copy so that the run's whole folder is not committed (`crafter.md:35-40`, read). Both readings round 1 found are gone. The `### Process changes` row was rewritten as the finding asked (`changelog.md:11`, read). The close holds no `answer:` line. The fix replaced no mechanism, answered no race and closed no finding with a `recurs:` line, so the fix owed no list that an `answer:` would carry. Finding 1 stands on the same unit as a regression of this fix. It is a limit in the snippet round 1 gave, which the fix applied.

What matched: whether the change still does what the issue's first *Done when* line asks. The fix diff changes no file under `apps/desktop/src` (executed, `git diff --stat 0606b76ca..bbd1f255d`). The three per-pass cases and the sibling folder's case passed at the target, in `build-stages.test.ts`, `gate-failure-stages.test.ts` and `comment-stages.test.ts` (executed, `## Probes`).

What matched: whether what worked before still works. The fix diff changes the prose of `crafter.md` *Job* and the title of the case at `gate-failure-stages.test.ts:143`, whose body is unchanged. The eight files that read the definition, the bundle's built copy and the citations passed at the target: 10 files, 125 cases (executed).

What matched: whether the fix diff touches a seam owed a break. It splits no module. It removes, moves and narrows no case. It widens one case's title to name the shots its body already wrote. So no break is owed (read). Whether a case holds the new *Job* sentence is finding 2.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed one line: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.8.0." No file is owed a line.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed nothing and exited 0. No case is owed a line.

## Nits

| What differs | Location |
|---|---|
| *Grounding* cites `docs/design.md` *Screenshots*. That document holds no such heading. The clause stands under *A pull request that changes the window carries its screenshots* (`docs/design.md:562`). | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/frame/design.md:9` |
| The correction row opens with the correction words, but it names two rows of `routing.md`, which is no frame statement. It states what holds in their place only in its `Grounds` cell, and the `Judgment` cell states none. `routing.md` itself was rewritten, so no reader builds from the old rows. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/frame/plan.md:35` |
| *Scope confirmation* says no phase stands in the work. *Not done* says no frame was drawn, so no `frame/plan.md` Status cell was written. At the target, `frame/design.md` stands, and `frame/plan.md` holds phase 1 with its Status cell. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/gaps.md:5`, `:16` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the whole suite, the lint and the typecheck. The suite is `unverified` (contract rule 2), and the closing memo's open row labels it so. The run at `2439c94fb` recorded a failure in `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, and its rerun passed. That run holds no run block. This round ran only narrow files and no typecheck. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/gaps.md:12`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/trail/gate.md` | the orchestrator, at the broad run |
| Whether the frame drawn after the build answers the inspection's reason on the routing: a crafter with no frame. The frame and the `Planning` row now stand. Whether that combination stands under the plugin's *Under agentic* is the inspector's reading. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/inspection.md`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/routing.md` | the inspector |

The round leaves findings 1 and 2 open. Once a fix pass closes them, a verifying round reads the fix. After that, the orchestrator takes its runs on the real path and then its broad run, and then spawns the inspector.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-texts.test.ts test/role-bundle.test.ts test/role-bundle-app.test.ts test/role-bundle-taken.test.ts test/claude-roles.test.ts test/citations.test.ts` in `<root>/apps/desktop` at `bbd1f255d` | exit 0: 10 files, 125 cases passed |
| The eight files of the run above, `role-bundle-app.test.ts` and `gate-failure-stages.test.ts` left out, with `apps/desktop/role-bundle/agents/crafter.md` restored from `d4d4e1a75` through a scratch index (`GIT_INDEX_FILE=<scratch>/index`, contract rule 22), then restored from HEAD, in `<root>/apps/desktop`. `<scratch>` is this round's scratch directory. | exit 0: 8 files, 111 cases passed with none of the work item's three shot sentences in the definition. `git status --porcelain` printed nothing before and after |
| `node scripts/test-in-electron.mjs test/build-stages.test.ts test/comment-stages.test.ts test/shot-links.test.ts test/shot-links-stage.test.ts test/chain-prompts.test.ts test/gate-failure-pass.test.ts` in `<root>/apps/desktop` at `bbd1f255d` | exit 0: 6 files, 69 cases passed |
| `git grep -n -E "yours to replace\|copy in no other view\|draws again\|took again" -- apps/desktop/test` in `<root>` | the shot sentence's words only in the prompts' cases (`chain-prompts.test.ts:319`, `:359`, `gate-failure-pass.test.ts:68`) and the per-pass cases; none in a case that reads `crafter.md` |
| `git grep -n -F "no other view" HEAD -- apps docs agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted` in `<root>` | `crafter.md:38`, `frame/design.md:9`, round 1's and the inspection's quotes, and one comment of `apps/desktop/test/screenshots-views.ts` on another subject |
| `git diff --stat 0606b76ca..bbd1f255d -- apps docs scripts CLAUDE.md` in `<root>` | `crafter.md` and `gate-failure-stages.test.ts` alone |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; printed nothing |
