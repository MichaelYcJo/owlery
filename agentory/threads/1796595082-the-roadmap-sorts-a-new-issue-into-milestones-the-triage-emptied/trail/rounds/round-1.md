# Review round 1: 1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied

```iadd
target: c59e6689 against origin/release/v0.5.0
```

The work item has no `frame/design.md`, so this round holds the build to the policy documents, to the issue (#922) and its *Done when*, and to the plan the session wrote. Its findings take the kind `unforeseen defect` or `acted-on record`. This is the first round, so no fact is carried from an earlier record: every fact below was read or run at `c59e6689`. The milestones were read with `gh api 'repos/MichaelYcJo/owlery/milestones?state=all&per_page=50'` on 2026-12-07. Both editions of `docs/roadmap.md` *Releases and the tracker* were read whole, each sentence that names a milestone among them, and the changed paragraph was rendered through GitHub's Markdown API.

## Findings

### 1. The new sentence after the table runs into the `owner runs` rule as one paragraph, says the two old milestones are closed while both are open, and says every new issue is sorted into milestones 7 to 10

```iadd
severity: should
kind: unforeseen defect
location: `docs/roadmap.md:89`, `docs/roadmap.ko.md:89`, `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/changelog.md:5`, `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/frame/plan.md:24`
evidence: executed `gh api markdown -f mode=gfm -F text=@<lines 88-91 of each edition>` (one `<p>` for each edition); `gh api 'repos/MichaelYcJo/owlery/milestones?state=all&per_page=50'`; `git grep -n -e 'are closed' -e '닫혔습니다' -e 'both are closed' -e 'sorted into milestones 7 to 10' -e '7부터 10까지에 들어가고' -- docs/roadmap.md docs/roadmap.ko.md agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/`
```

Why it matters: the sentence has three faults, and one replacement fixes all three.

First, line 89 is followed by line 90, the bold lead "An issue labelled `owner runs` is the owner's, and no agent takes it.", with no blank line between them. Before the change a blank line stood there. GitHub renders lines 88 to 91 of each edition as one `<p>`, so the `owner runs` rule no longer opens a paragraph of its own. It now sits in the middle of the paragraph about the closed milestones. Every other rule of the section opens its own paragraph with its bold sentence, and a reader who scans the leads to find the rules no longer sees this one.

Second, the sentence says `after launch: first findings and conveniences` and `hardening: boundaries and edge cases` "are closed" (`닫혔습니다`). On GitHub, milestone 8 (`hardening`) and milestone 10 (`after launch`) both have `state: open`, with 0 open and 8 or 6 closed issues. The plan gives their closing to the orchestrator after the merge (`frame/plan.md:26`), and `gaps.md` *Not done* says the same. So the sentence predicts the state after a later act. Contract rule 19 forbids that, because the act that closes them makes no commit on any branch. The issue's fourth *Done when* item states the rule instead: "The two old milestones are closed once nothing open stands in them."

Third, "A new issue is sorted into milestones 7 to 10 by the list below" says every new issue lands in milestones 7 to 10. The list sends one to a release's milestone, a goal's milestone, `owner: by hand`, or milestone 4 or 5 before test 5 reaches 7 to 10. The claim the sentence needs is narrower: no new issue goes to either old milestone.

The search above printed both editions' line 89, `changelog.md:5`, `frame/plan.md:24` and `trail/phases/phase-1.md:5`. The phase record is the build's account, which no later step acts on, so the fix does not owe it. The search is on the fact's words and is a sample: a statement of the same fact in other words would escape it.

`docs/roadmap.md`, replacing line 89 and putting a blank line before line 90:

```markdown
The triage of 2026-12-05 moved the open issues of the milestones `after launch: first findings and conveniences` and `hardening: boundaries and edge cases`, and the issues that had no milestone, into milestones 7 to 10 by theme, and pulled the blockers of the move to Owlery's daemon into milestones 4 and 5. No new issue goes to either of the two, and each is closed once no open issue stands in it.

**An issue labelled `owner runs` is the owner's, and no agent takes it.** The owner does it by hand or runs it through Owlery itself, so an issue in another milestone than `owner: by hand` can carry the label too.
```

`docs/roadmap.ko.md`, the same way:

```markdown
2026-12-05의 분류가 마일스톤 `after launch: first findings and conveniences`와 `hardening: boundaries and edge cases`의 열린 이슈와 마일스톤이 없던 이슈를 주제별로 마일스톤 7부터 10까지로 옮겼고, Owlery의 데몬으로 옮겨 가는 일을 막는 이슈는 마일스톤 4와 5로 끌어올렸습니다. 새 이슈는 그 둘 어느 쪽에도 들어가지 않고, 둘은 열린 이슈가 하나도 남지 않으면 닫습니다.

**`owner runs` 레이블이 붙은 이슈는 저장소 소유자의 몫이고, 에이전트는 그 이슈를 맡지 않습니다.** 저장소 소유자가 손으로 하거나 Owlery로 직접 돌리는 일이어서, `owner: by hand`가 아닌 마일스톤의 이슈에도 이 레이블이 붙을 수 있습니다.
```

`changelog.md:5`, the second sentence of the bullet:

```markdown
A sentence after the table says where the two old milestones' issues went, that no new issue goes to either, and that each is closed once no open issue stands in it.
```

`frame/plan.md:24`, in the *Delivers* cell, the parenthesis after "says what became of the two":

```markdown
(their open issues moved by theme into milestones 7 to 10 on 2026-12-05, the blockers of the move to the daemon into milestones 4 and 5, no new issue goes to either, and each is closed once no open issue stands in it)
```

```iadd
verdict: fixed fc9ade36
answer: Applied the paste-ready text to `docs/roadmap.md:89` and `docs/roadmap.ko.md:89` with the blank line before the `owner runs` lead restored, to `changelog.md` (the bullet's second sentence), and `frame/plan.md:24` was already folded. The sentence now says no new issue goes to either old milestone and that each is closed once none is open in it, and predicts no state. The `git grep` of the finding's evidence, run again after the fix commit, prints the history lines 41, 59, 62, 63 and 65 of each edition and line 89 of each (the sentence naming the two titles), plus `frame/plan.md:40` (the judgments row that quotes the old wording as what it folded) and `trail/phases/phase-1.md:5` and `:6`, which are the phase record and stay as it reads at its commit: line 5 says the sentence says the two are closed, which HEAD no longer holds. The search is a sample on the fact's words.
```

### 2. Test 4 sends a new issue to any milestone of a row still open, while its own parenthesis says that is milestone 4 or 5 and milestone 6 is open too

```iadd
severity: should
kind: unforeseen defect
location: `docs/roadmap.md:97`, `docs/roadmap.ko.md:97`, `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/changelog.md:6`, `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/changelog.md:13`, `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/frame/plan.md:24`
evidence: executed `gh api 'repos/MichaelYcJo/owlery/milestones?state=all&per_page=50'`; `gh issue view 922 --json body`; `git grep -n -e 'still open' -e '아직 열려' -e 'open milestone it blocks' -e '4 or 5 today' -e '지금은 4나 5' -- docs/roadmap.md docs/roadmap.ko.md agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/`
```

Why it matters: the orchestrator sorts every new issue by this list, and test 4 now has two readings. It says "a milestone of a row of [Milestones](#milestones) that is still open, which is milestone 4 or 5 today". The rows of *Milestones* still open on GitHub on 2026-12-07 are `milestone 4` (number 4), `milestone 5` (number 5), `milestone 6: the iPad and iPhone app` (number 22, open, 1 open issue) and `workflows: a person's own, and shared` (number 14, open, 35 open issues). By its general clause, an issue that blocks milestone 6 goes to milestone 6. By its parenthesis it does not, and test 5 then sends it to 7 to 10 by subject.

The source the test cites says which reading the triage used. Each description of milestones 7 to 10 says its issues "block neither the move of single work items to Owlery's daemon (milestone 4) nor the move of whole releases (milestone 5)". The issue's second *Done when* item says the same: "place a new issue that blocks neither milestone 4 nor 5 in the themed milestone of its subject". So the test is about milestones 4 and 5, and not about every open row.

"Today" also states which milestones are open, a state outside the branch that closing a milestone changes with no commit (contract rule 19). The changelog carries the general clause into the release note: `changelog.md:6` says "blocks a milestone of a row of *Milestones* that is still open", and `changelog.md:13` says "the open milestone it blocks". The plan's *Delivers* cell (`frame/plan.md:24`) prescribed the same wording, "(4 or 5 today)". The search above printed these five places, and is a sample as finding 1 says. Test 5, "It blocks neither" (`둘 다 막지 않는`), reads correctly once test 4 names two milestones, so it stays.

`docs/roadmap.md:97`:

```markdown
4. It blocks milestone 4 or milestone 5 of [Milestones](#milestones): that milestone, as the triage of 2026-12-05 placed the blockers of the move to Owlery's daemon, of single work items in milestone 4 and of whole releases in milestone 5.
```

`docs/roadmap.ko.md:97`:

```markdown
4. [마일스톤](#마일스톤) 표의 마일스톤 4나 5를 막는 이슈는 그 마일스톤에 들어갑니다. 2026-12-05의 분류가 Owlery의 데몬으로 옮겨 가는 일을 막는 이슈를 그렇게 두었고, 작업 하나를 옮기는 일을 막는 이슈는 마일스톤 4에, 릴리스 하나를 통째로 옮기는 일을 막는 이슈는 마일스톤 5에 두었습니다.
```

`changelog.md:6`, the second sentence of the bullet:

```markdown
An issue that blocks milestone 4 or 5 goes to that milestone, and one that blocks neither goes to the themed milestone of its subject, from 7 to 10.
```

`changelog.md:13`, the *Change* cell:

```markdown
`docs/roadmap.md` *Releases and the tracker*: a new issue goes to milestone 4 or 5 where it blocks that milestone, else to milestone 7, 8, 9 or 10 by its subject, and no longer to `after launch` or `hardening`
```

`frame/plan.md:24`, in the *Delivers* cell:

```markdown
Tests 4 and 5 of the sorting list become: an issue that blocks milestone 4 or 5 goes to that milestone, as the triage placed the blockers of the move to the daemon, and an issue that blocks neither goes to the themed milestone of its subject, from 7 to 10.
```

```iadd
verdict: fixed fc9ade36
answer: Applied the paste-ready test 4 to `docs/roadmap.md:97` and `docs/roadmap.ko.md:97`, and the changelog's bullet and its Process changes row. Test 5 stays. The `git grep` on `still open`, `아직 열려`, `open milestone it blocks`, `4 or 5 today` and `지금은 4나 5`, run again after the fix commit, prints none in `docs/` or in `changelog.md`; it prints only `frame/plan.md:40` and the phase record, which quote the old wording as history. The phase record `trail/phases/phase-1.md:5` states test 4 as the plan's phase row gave it at that commit, and stays. A sample on the fact's words.
```

### 3. The bullet on the beta channel still says issue #280 stands "in the same milestone", which the change left with nothing to refer to

```iadd
severity: should
kind: unforeseen defect
location: `docs/roadmap.md:111`, `docs/roadmap.ko.md:111`, `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/changelog.md:7`
evidence: executed `git grep -n -e 'same milestone' -e '같은 마일스톤' -e '#73 and #279' -- docs/roadmap.md docs/roadmap.ko.md agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/`; `gh issue view 280 --json milestone`
```

Why it matters: "issue #280, in the same milestone, holds it" (`같은 마일스톤의 이슈 #280`) meant the milestone the bullet above named for #279, `after launch: first findings and conveniences`. The change removed that clause from #279's bullet (`docs/roadmap.md:110`), so "the same milestone" now refers to nothing in the text. The phase record says the build removed the milestone clause from the sentences on #73 and #279 because "a milestone an issue stands in is a state outside the branch". #280's sentence is the same kind of statement, and it rested on the clause that was removed. Contract rule 19 asks the change to remove such a statement in the same commit. `gh issue view 280` reads it in `milestone 8: the chain and its records` today. The bullet should name no milestone, as the two sentences beside it now do. The changelog bullet that lists the sentences changed (`changelog.md:7`) then names three issues.

`docs/roadmap.md:111`:

```markdown
- **Later, a beta channel lets a release soak before it is stable.** It comes once Owlery has users, and issue #280 holds it.
```

`docs/roadmap.ko.md:111`:

```markdown
- **나중에는 베타 채널에서 릴리스를 안정판 전에 묵혀 봅니다.** Owlery에 사용자가 생기면 하고, 이슈 #280이 그 일을 담습니다.
```

`changelog.md:7`:

```markdown
- **The sentences on issues #73, #279 and #280 no longer name the milestone each stands in.** The triage moved all three.
```

```iadd
verdict: fixed fc9ade36
answer: Applied the paste-ready sentence to `docs/roadmap.md:111` and `docs/roadmap.ko.md:112`, where the second line differs from the finding's `:111` only by the Korean edition's line number, and to the changelog's third bullet. The milestone clause on #280 is gone; the sentences on #73, #279 and #280 name no milestone. The `git grep` of the finding's evidence on `same milestone`, `같은 마일스톤` and `#73 and #279` prints none in `docs/`, and prints the phase record's `:6`, which names the two sentences the build changed and stays as it reads at its commit; HEAD now also holds #280's. A sample on the fact's words.
```

### 4. The plan's phase row names fewer history lines than its own search prints, and does not name the sentences the build changed outside the table and the list

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/frame/plan.md:18`, `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/frame/plan.md:24`
evidence: executed `git grep -n -e 'after launch: first findings' -e 'hardening: boundaries' -- docs/roadmap.md docs/roadmap.ko.md`; `git grep -n -e 'rows of 0.0.3 and 0.1.0' -e 'named under \*Technical context\*' -- agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/`
```

Why it matters: the *Verified by* cell of phase 1 says the `git grep` of both old titles "prints only the lines of history named under *Technical context* and the sentence that says what became of the two". *Technical context* (`frame/plan.md:18`) names *Why this order* item 4 and the rows of 0.0.3 and 0.1.0. At `c59e6689` the command prints, in each edition, lines 41, 59, 62, 63, 65 and 89. So it also prints the rows of 0.2.0 (line 63) and 0.2.2 (line 65). Both rows are dated history ("On that day, at `6fdebd1c`" and "On 2026-11-29, at `b15cc2b2`"), and the build was right to keep them. The plan does not name them, though. The inspector reads a frame sentence that says what the work concludes against HEAD and withholds where HEAD contradicts it (`agents/inspector.md` step 4). This cell's outcome is one HEAD contradicts.

The *Delivers* cell also names only the table, the new sentence and tests 4 and 5. The build changed the sentences on #73 and #279 too, and finding 3 adds #280's. The phase record states that as a departure from the plan. The plan is what the inspector holds the diff to, so it should name them.

The search above printed `frame/plan.md:18` and `frame/plan.md:24`. The fix also owes the *Delivers* changes of findings 1 and 2 in the same cell.

`frame/plan.md:18`, the parenthesis:

```markdown
(*Why this order* item 4, the rows of 0.0.3, 0.1.0, 0.2.0 and 0.2.2 in the releases' table)
```

`frame/plan.md:24`, a sentence added to the *Delivers* cell before "The Korean edition says the same":

```markdown
The sentences of the section on issues #73, #279 and #280 name no milestone, since each states where an issue stands, a state outside the branch.
```

```iadd
verdict: fixed ded323cc
location: `agentory/threads/1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied/frame/plan.md`
answer: The session that planned the work folded both paste-ready texts into `frame/plan.md`: *Technical context* names the rows of 0.2.0 and 0.2.2 among the dated history, and phase 1's *Delivers* names the sentences on issues #73, #279 and #280, with findings 1 and 2's wording of the closing sentence and of test 4. The row of *Judgments of the run* dated 2026-12-07 records the fold.
```

## Confirmations

What matched: the four new rows of the table of milestones named by goal (`docs/roadmap.md:83` to `86`) match, word for word, the first sentence of the GitHub descriptions of milestones 26 to 29, read with `gh api` this round. The Korean rows (`docs/roadmap.ko.md:83` to `86`) say the same. The rows of `after launch` and `hardening` are gone from both tables, which meets the issue's first *Done when* item apart from what finding 1 corrects.

What matched: the phase record's claim that issue #73 stands in milestone 5 and #279 in milestone 8 holds (`gh issue view`, executed). The two sentences at `docs/roadmap.md:104` and `docs/roadmap.md:110`, and the same lines of the Korean edition, no longer name a milestone.

What matched: the phase record's runs hold. `node scripts/documents-check.mjs` exits 0 at `c59e6689`. `node apps/desktop/scripts/tests-reading.mjs docs/roadmap.md docs/roadmap.ko.md` exits 0 and prints no test file, so no case of the suite reads either edition, and no run through the launcher is owed.

What matched: every other mention of the two old titles in both editions is dated history and stays: *Why this order* item 4 (line 41) and the rows of 0.0.3, 0.1.0, 0.2.0 and 0.2.2 (lines 59, 62, 63 and 65), each tied to a date or a commit. The bullet at line 127, "milestones 3, 4 and hardening", is about 2026-11-26. No file outside the two editions names either old title as a place an issue goes (`git grep -n -i -e 'after launch' -e 'hardening'` over the tree, executed).

What matched: the first row of `gaps.md` `## Not verified` names this round as its answerer. The Korean edition says what the English says, sentence by sentence, at lines 83 to 89, 97, 98, 104, 110 and 111. That includes the defects of findings 1, 2 and 3, which each have a Korean fix above. The second row and *Not done* name the orchestrator for closing the two milestones after the merge, as `frame/plan.md:26` gives it.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so there is no file whose subject this round has to judge.

A pre-existing sentence, outside the diff and no finding: `docs/roadmap.md:53` says the two tables state the milestones "as the tracker holds them that day", 2026-11-26. The tables have stated later days since release 0.2.0's row. The same sentence sends a reader to GitHub to count what a milestone holds, so nothing a reader does depends on that date.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`, at the head the inspection reads. The phase record gives no label to it, and the round reads that as `unverified`. For a change to documents alone the gate runs without the suite | the work item's head | the orchestrator |
| Whether *Releases and the tracker* should state the order its milestones' descriptions give milestones 7 to 10, "It comes after milestone 6 unless a release takes an issue on earlier". `docs/roadmap.md:73` says the table states no order beyond milestones 1 to 6 and the milestone between 3 and 4, which does not contradict the descriptions. The issue does not ask for it | `docs/roadmap.md:73`, `docs/roadmap.ko.md:73` | the orchestrator |

Nothing else in this round is left open. What comes next, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, is the fix pass over findings 1 to 4 and a verifying round. Then come the orchestrator's runs on the real path and its broad run, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `gh api markdown -f mode=gfm -F text=@<lines 88-91 of docs/roadmap.md>` | one `<p>` element holding both the new sentence and the `owner runs` rule's bold lead |
| `gh api markdown -f mode=gfm -F text=@<lines 88-91 of docs/roadmap.ko.md>` | one `<p>` element, the same |
| `gh api 'repos/MichaelYcJo/owlery/milestones?state=all&per_page=50'` | milestones 8 and 10 have `state: open`, with 0 open issues; 4, 5, 6 (number 22) and 14 have `state: open` with open issues; 26 to 29 are open with the descriptions the table quotes |
| `gh issue view 73`, `279`, `280` with `--json milestone` | 73 in milestone 5; 279 and 280 in milestone 8 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; no file named |
| `node scripts/documents-check.mjs` | exit 0 |
| `node apps/desktop/scripts/tests-reading.mjs docs/roadmap.md docs/roadmap.ko.md` | exit 0; no test file printed |
| `git grep -n -e 'after launch: first findings' -e 'hardening: boundaries' -- docs/roadmap.md docs/roadmap.ko.md` | lines 41, 59, 62, 63, 65 and 89 of each edition |
