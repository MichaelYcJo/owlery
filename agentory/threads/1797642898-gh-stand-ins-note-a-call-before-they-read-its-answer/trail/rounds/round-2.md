# Review round 2: 1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer

```aicd
target: 207889010, fixes 71e49dd32..207889010
```

This is a verifying round. It read round 1's record first. Then it read issue #1477 through `gh issue view`, `routing.md`, and the fix diff with the code that diff calls. The fix diff is the branch's own commits of the range, `8c9df7e45`, `0a3fb3cbe` and `699d2ee6f`. The range also holds `207889010`, a merge of the base, so the round read `skills/code-review/merge-round.md` and reviewed that merge's resolution too. After that it read the correction rows of `frame/plan.md` *Judgments of the run*, then the frame, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and round 1's record, each at the target.

It carried these facts as claims and did not run them again: the phase's run of the twenty consumer files; the fix pass's run of `agentic mutate` that set `inside` to empty in the `milestone` arm of `apps/desktop/test/release-gh.ts`, which `apps/desktop/test/daemon-releases.test.ts` failed; and where round 1 found each stand-in's take and note. Its own runs took place in a clone of the target under its scratch directory, written `<clone>` below. The clone had its own `pnpm install --frozen-lockfile`, because the worktree's `apps/desktop/node_modules/.bin` scripts name the worktree's root `node_modules`.

## Findings

### 1. The fix pass took a memo out of `gaps.md` *Not done* without marking it `closed`

```aicd
severity: should
kind: unforeseen defect
location: `agentory/threads/1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer/gaps.md`
evidence: executed `git show 0a3fb3cbe -- agentory/threads/1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer/gaps.md`
regression: round-1#2
```

The unit is `gaps.md` `## Not done`, which the fix pass for round 1's finding 2 changed in `0a3fb3cbe`. Row 7 of `frame/design.md` *User scenarios & acceptance* owes no case for the rewrites, and the build's memo recorded that it wrote none. The fix pass added the two cases and took the memo out where it should have closed it, so the defect came from the fix pass's edit of the memo and not from the frame.

Why it matters: `skills/code-review/SKILL.md` *What the diff removes from a closing memo is read here and by no script* says that a row or memo of `gaps.md` that leaves the file without the word `closed` is a finding. No script reads such a removal. Commit `0a3fb3cbe` removed the first paragraph of `## Not done`, which opened "**The release stand-in's own rewrites are held by no case.**". No line that the commit adds carries that item. The close of round 1's finding 2 says so: "The first paragraph of `gaps.md` *Not done*, which said no case holds the rewrites, was removed." The memo recorded a decision of the build. The settle and the inspector read `gaps.md` to see what the run decided not to do and what later closed it. With the paragraph gone, the build's earlier choice and the fix that reversed it leave no trace in the closing memo.

The fix puts the paragraph back as it stood, opens it with `closed`, and names what closed it:

```markdown
**closed: The release stand-in's own rewrites are held by no case.** A write in place of the list a call of `make` writes, or of the description a call of `describe` writes, passes every case, as mutants 3 and 4 of `trail/phases/phase-1.md` show. Row 7 of `frame/design.md` *User scenarios & acceptance* owes no new case for it, and no stand-in first on `PATH` can hold a call inside the shell's own write. The reader is the proofer. Closed by round 1's finding 2, fixed at `0a3fb3cbe`: two cases of `apps/desktop/test/stand-in-answers.test.ts` hold a make and a change of a description at the `mv` that renames their new text into place, and each fails against the write in place.
```

```aicd
verdict: fixed ee4a63dfb
location: `agentory/threads/1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer/gaps.md`
answer: The finding holds. The paragraph stands again at the top of `gaps.md` *Not done*, opened with `closed` and naming round 1's finding 2, fixed at `0a3fb3cbe`, as what closed it, in the round's words. The change is to the work item's records alone.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: each stand-in's case of the order now fails where the stand-in notes a call before it takes the call's answer. This round re-ran round 1's `evidence: executed` line in `<clone>/apps/desktop`. It moved the note above the take in `apps/desktop/test/creation-issues-cases.ts:49-50`, in `apps/desktop/test/release-gh.ts`, where the note went above the fail's `mv` at line 52, and in `apps/desktop/test/github-stand-in.ts:51-52`, then ran both files. Three cases failed: the case of an issue's read and the case of the release's list in `apps/desktop/test/stand-in-answers.test.ts`, and the case of the order in `apps/desktop/test/github-stand-in.test.ts`. The issue's read and the order printed `out: 'second'`, code 0, where they should have printed `first`, `warned` and 3. The list printed the fail that was set during the hold, with code 4. Each failure was on the answer, not on a wait. The close lists the classes the fix owed, and the `answer:` covers them. The fix replaced `heldCat` and the `sleep: 1` part with `apps/desktop/test/held-after-note.ts#heldAfterNote`. Both old holds held a call only after its take and its note, and the new hold keeps that while also opening the window between note and take. Both importers pass the `calls` file of the stand-in under test (`apps/desktop/test/stand-in-answers.test.ts:60`, `:88`, `apps/desktop/test/github-stand-in.test.ts:44`). The changelog bullet and the *Removes* row of `frame/design.md` are now true of the cases.

```aicd
confirms: round-1#2
```
What holds: this round ran `agentic mutate` on the two writes in place in `<clone>`. One wrote the make's list in place (`apps/desktop/test/release-gh.ts:65`) and the other wrote the description in place (`apps/desktop/test/release-gh.ts:62`), against `apps/desktop/test/stand-in-answers.test.ts`. The run printed "2 mutants, 2 red, 0 SURVIVED". Of that file's cases, only the case of the make runs a `make`, and only the case of the description writes the description, so each mutant fails its own case. That answers round 1's `## Not judged` row on the description, which the round had read and not run. Each of the two cases waits on the hold's `arrived` file or on the end of the call, and fails at `expect(held.arrived()).toBe(true)` where the write runs no `mv`, so neither stands on a span of time.

```aicd
confirms: round-1#3
```
What holds: a call of the kind `milestone` now tests `in-<n>` into `inside` before its note (`apps/desktop/test/release-gh.ts:57`) and answers from `inside` after the note (`apps/desktop/test/release-gh.ts:67`). This round read each command after the note at `apps/desktop/test/release-gh.ts:58-72`. A fail, a hold and the gate are spent or taken before the note. `list`, `describe`, `make`, `issues` and `view` print from descriptor 3, which was opened before the note. `edit` writes `in-<n>` and reads nothing a case sets. In `issueGh` and `githubStandIn`, every read after the note is of the folder `r` that `takeAnswer` resolved before it. So the `answer:` class list is whole. The fix is a race, so its owed case is one that opens the window. The answer says no case opens it, and that holds: after its note, the `milestone` arm runs only shell builtins, so a command first on `PATH` cannot hold it.

What matched: the change does what issue #1477 asks, read at `apps/desktop/test/creation-issues-cases.ts:46-54`, `apps/desktop/test/release-gh.ts:51-72` and `apps/desktop/test/github-stand-in.ts:46-58`, and shown by the breaks in `## Probes`. Each of the three stand-ins answers a noted call with the whole answer that stood when the call was noted. A case of each holds a call that is noted, sets a new answer, and reads that the noted call's answer did not change.

What matched: the merge `207889010` changed no line of its own: `git show 207889010` prints no diff. The files #1574 changed (`581a65dd1`) are `apps/desktop/test/chain-run.ts`, `apps/desktop/test/gh-stand-in.test.ts` and the members of its class. None of them is a file of this branch, and this branch changes none of theirs. #1574's rename of the count is in `ghStandIn`, which *Scope* puts out of this work. In the merged tree, `ghStandIn` still reads its answer's link (`apps/desktop/test/chain-run.ts:279`) before it writes `count.new` and renames it over `count` (`apps/desktop/test/chain-run.ts:282-285`). So `frame/design.md` G2, "takes its answer before the count names it", still holds. The readers of `chain-run.ts` (`calls`, `asked`, `heldBy`, `waits`) read `count` and the files named by its numbers, and no file of this work reads any of them. `heldAfterNote` holds the first `mv` a call runs once the call's `calls` file holds a note. Only `apps/desktop/test/stand-in-answers.test.ts` and `apps/desktop/test/github-stand-in.test.ts` import it, and they put it only on the `PATH` of `issueGh`, `releaseGh` and `githubStandIn`, so it never holds `ghStandIn`'s rename of its count. The three stand-ins of this work note a call with `>>` into `calls` and `held`. *Scope* puts both files out of #1574's class.

What matched: the merged tree holds #1574's `trail/phases/phase-1.md`. Of this work's three files, it names the same two members that this work's `trail/phases/phase-1.md` read from #1574's branch at `5042e2932`. One is the make's rewrite of `milestones.json`, which is fixed. The other is the note of `calledGh`, which was left. The note of `calledGh` (`apps/desktop/test/github-stand-in.ts:121`) is read by `noted()` only after the case has awaited the call, at `apps/desktop/test/tag-runs.test.ts:34`, `:73` and `apps/desktop/test/draft-releases.test.ts:65`, `:106`. So no reader reads it while it is being written. This is what the open row of `gaps.md` `## Not verified` asks its answerer, the orchestrator, to read.

What matched: what worked before still works. The fix diff changes one thing in a stand-in: the `milestone` arm answers from `inside`. `inside` is set from the same file, `in-<n>`, that the arm tested before, now tested before the note, and `apps/desktop/test/daemon-releases.test.ts:212` sets that file before it starts the call that reads it.

What matched: each new or changed case drives the stand-in `gh` as a subprocess, so this round read them by `skills/code-review/when-a-case-acts.md`. Each act and read stands on a state the case waits for through `until`, which is the hold's `arrived` file, joined to the note in `calls()` for the cases of the order. A few acts stand instead on the awaited end of a call. None stands on a span of time. The case of `githubStandIn`'s order no longer has its `sleep: 1` part.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, run at the target, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. So it named no file to judge.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, run from the repository's top at the target, printed no line and exited 0. So it named no case to judge. Each of the two new cases was read against its group, the cases of `releaseGh` in `apps/desktop/test/stand-in-answers.test.ts`, and holds a fact no other case holds: the rename of the make's list, and the rename of the description.

What matched: the fix diff puts the hold of a call after its note in its own module, `apps/desktop/test/held-after-note.ts`, and that module calls `standIn` for its scripts, as `docs/testing.md` *Stand-ins* asks. The publication of an answer is still in `apps/desktop/test/stand-in-answers.ts`, where *Scope* item 5 places it, and the fix diff adds no publication step anywhere else.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 3 says each member of #1574's class that #1574's phase record names in this work's three files "is fixed the same way". The build left the note of `calledGh`, and gives its reason in `trail/phases/phase-1.md`: every reader reads the note after the call ends. No correction row covers this. Behaviour does not change, since no reader reads that note while it is written. | `frame/design.md` *Scope* |
| The first correction row says "each case of the three stand-ins halts a call at the first `cat`, `readlink` or `mv` after its note". The two cases of the renames hold a call at the `mv` whose arguments name the file (`apps/desktop/test/stand-in-answers.test.ts#heldMv`). The case of the take holds a call inside its take, and the case of the fallback (when a read of one issue uses the answer for every read) holds nothing. | `frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad suite is `unverified`. This round ran only the breaks and the mutants in `## Probes`. | the work item | the orchestrator, by its broad run |
| Phase 1's *Verified by* cell asks for one slowed run (`OWLERY_TEST_SLOW=1`) of each file whose cases the phase adds. The fix pass added cases to `apps/desktop/test/stand-in-answers.test.ts` and changed one in `apps/desktop/test/github-stand-in.test.ts`, and the closes of round 1 show no slowed run of either file. | `frame/plan.md` *Phases* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts test/github-stand-in.test.ts` in `<clone>/apps/desktop`, with the note moved above the take in `creation-issues-cases.ts`, `release-gh.ts` and `github-stand-in.ts` through the `Edit` tool, then restored with `git checkout` | exit 1, 3 failed and 4 passed. The cases of an issue's read, of the release's list and of `githubStandIn`'s order each failed on the answer set during the hold. |
| `agentic mutate apps/desktop/test/release-gh.ts --replace '> "$d/milestones.json.$$" && mv -f "$d/milestones.json.$$" "$d/milestones.json"' '> "$d/milestones.json"' --replace '> "$d/description.$$" && mv -f "$d/description.$$" "$d/description"' '> "$d/description"' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts'" --cwd <clone>` | "agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` at `<root>` | exit 0, named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` at `<root>` | exit 0, printed no line |
