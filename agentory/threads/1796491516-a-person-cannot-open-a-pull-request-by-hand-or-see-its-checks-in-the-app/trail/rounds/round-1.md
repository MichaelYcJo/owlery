# Review round 1: 1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app

```iadd
target: dc3720a7918467ea6909acf29b8efffd7c49c7cc against origin/release/v0.5.0
```

This round reviews phases 1 and 2 at the target, against the merge base `4c2fe41b` with `origin/release/v0.5.0`. Phase 3, #66's control beside the refusal, waits for #66's merge and is not reviewed here, and making a hotfix branch from the app is #950. This is the first round, so no fact is carried from an earlier round: every verdict below was reached at the target. The reads were the frame, `gaps.md`, both phase records, six of the twelve committed shots (`night-watch-dark-pull-request-hotfix.png`, `night-watch-light-pull-request-offered.png`, `night-watch-dark-records.png`, `night-watch-light-lapsed.png`, `night-watch-dark-check-move.png` and `night-watch-dark-view.png`, so each of the six views in one appearance), and the whole diff of the code, the tests, `README.md`, `README.ko.md`, `pr-check/README.md` and `docs/design.md`.

## Findings

### 1. The check's summary on a hotfix branch tells the person that another branch would be refused, where another branch passes as not judged

```iadd
severity: should
kind: unforeseen defect
location: `pr-check/skills/code-review/scripts/chain_check.py:2935-2939`, `pr-check/skills/code-review/scripts/chain_check.py:3384-3387`, `apps/desktop/test/pr-check-hotfix.test.ts:76`, `apps/desktop/test/pr-check-hotfix.test.ts:115`, `apps/desktop/test/pr-check-hotfix.test.ts:130`
evidence: read `pr-check/skills/code-review/scripts/chain_check.py:2935-2939`, `pr-check/skills/code-review/scripts/chain_check.py:3084`, `pr-check/skills/code-review/scripts/chain_check.py:3371-3387`, `apps/desktop/test/pr-check-hotfix.test.ts:93-116`; executed `git grep -n -F "Another branch would be refused" -- . ':(exclude)agentory/threads'`
```

Why it matters: H2 sends two outcomes to the hotfix title: a ready pull request the check would fail, and one it would pass as "Not judged: no work item is declared". The summary's first sentence, `HOTFIX_SAYS` at `chain_check.py:2935-2939`, is the same for both: "so the check concludes neutral where it would otherwise refuse the pull request. Another branch would be refused for what follows." For a pull request that declares no work item, `judge` returns no problem (`chain_check.py:3084`), `summary` writes `judged.why` after the sentence (`chain_check.py:3384-3387`), and what follows is "this pull request declared neither way, so the review-chain check examined nothing". Another branch would pass that pull request, as `pr-check-hotfix.test.ts:99-101` shows for the branch `quick`. The case two blocks later pins the false sentence for the same commits on `hotfix/quick` (`pr-check-hotfix.test.ts:115`). A person who reads the summary of a hotfix pull request that declares nothing is told it has a refusal it does not have. The phase 1 record claims "The summary's first sentence names the prefix and says where it came from"; it does, and it also says the refusal. The wording is the build's by the plan's wording row, so this is judged as code, against the README's row, which says the neutral title stands "where a failed title above or "Not judged: no work item is declared" would stand on another branch" (`README.md:78`).

The `git grep` printed `HOTFIX_SAYS` and the three cases that pin its whole first line, at lines 76, 115 and 130. The search runs on one wording, so it is a sample; the READMEs and `pr-check/README.md` describe the summary without this clause, and stay as they are.

```python
# pr-check/skills/code-review/scripts/chain_check.py, in place of HOTFIX_SAYS
HOTFIX_SAYS = (
    "The branch `{branch}` starts with the hotfix prefix `{prefix}`, {source}, "
    "so the check concludes neutral where it would otherwise refuse the pull "
    "request or pass it as not judged."
)
# What another branch would get, as the summary's next sentence says it: the
# refusals listed under it, or the pass as not judged, whose reason follows.
HOTFIX_REFUSED = "Another branch would be refused for what follows."
HOTFIX_NOT_JUDGED = "Another branch would pass it as not judged, for what follows."

# in summary(judged, result), in place of the two lines that prepend it
    if result.title == HOTFIX_TITLE:
        tail = HOTFIX_REFUSED if judged.problems else HOTFIX_NOT_JUDGED
        text = f"{judged.hotfix} {tail}\n\n{text}"
```

The three cases then expect the first line to end "…refuse the pull request or pass it as not judged. Another branch would be refused for what follows." at lines 76 and 130, and "…refuse the pull request or pass it as not judged. Another branch would pass it as not judged, for what follows." at line 115. `main` prints `judged.hotfix` as a notice at `chain_check.py:3472-3473`, which then holds no tail and stays true.

```iadd
verdict: fixed b96eb102b
answer: Applied as written. `HOTFIX_SAYS` ends "...refuse the pull request or pass it as not judged.", and `summary` adds `HOTFIX_REFUSED` where the check refused something and `HOTFIX_NOT_JUDGED` where it refused nothing; `main`'s notice prints the sentence with no tail, for either title. The three cases' first lines were changed first and seen red, 3 of 5 failing, then green, 5 of 5. Mutants of the tail's choice (always refused, always not judged) and of `summary`'s test of the title were each red in `pr-check-hotfix.test.ts`. The rerun `git grep -n -F "Another branch would be refused" -- . ':(exclude)agentory/threads'` prints `HOTFIX_REFUSED` at `chain_check.py:2942` and the cases' first lines at `pr-check-hotfix.test.ts:80`, `:134` and `:170`, each of a pull request the check refuses; the undeclared case at `:119` now ends "Another branch would pass it as not judged, for what follows."
```

### 2. The hotfix title says the head holds no cleared inspection where it holds one and another arm refuses

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:111`, `pr-check/skills/code-review/scripts/chain_check.py:3269`, `pr-check/skills/code-review/scripts/chain_check.py:3288-3289`, `README.md:78`, `README.ko.md:78`, `pr-check/README.md:5`
evidence: read `pr-check/skills/code-review/scripts/chain_check.py:3279-3334`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:111`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/trail/phases/phase-1.md`; executed `git grep -n -F "no cleared inspection at the head commit" -- . ':(exclude)agentory/threads'`
```

Why it matters: H2 of `frame/design.md:111` titles every neutral hotfix outcome `Skipped for a hotfix branch: no cleared inspection at the head commit`, and `outcome` at `chain_check.py:3288-3289` gives it wherever `judged_outcome` gives exit 1. `judged_outcome` gives exit 1 with a cleared head too: the body that lacks a screenshot's link (`SHOTS_TITLE`, `chain_check.py:3326-3327`) and "The records are refused" (`chain_check.py:3328-3329`) both stand where the inspection arm found the head cleared. On a hotfix branch the check then tells the person that no inspection cleared the head, where one did, and the person who reads the title looks for an inspection that is already there instead of the refusal the summary lists. The issue's *Done when* 6 asks for the title on "a hotfix branch with no cleared inspection", and H2 widened the neutral outcome beyond that case without a title that holds in it. The phase 1 record named this case and the plan's *Judgments of the run* item (4) left its words to the rounds; this round weighs them as false in a reachable case.

The fix is the framer's fold of H2, since the title is a handover GitHub, the README and #67 read word for word: a second title for a hotfix outcome whose head holds a cleared inspection. The `git grep` printed `HOTFIX_TITLE`, the case's `TITLE`, both README rows and `pr-check/README.md:5`; each takes the second title beside the first. The search runs on one wording, so it is a sample.

```python
# pr-check/skills/code-review/scripts/chain_check.py, beside HOTFIX_TITLE
HOTFIX_CLEARED_TITLE = "Skipped for a hotfix branch: the check refuses what its summary lists"

# in outcome(judged), in place of the hotfix branch's return
    if judged.hotfix and judged.strict and (found.exit == 1 or found.title == NOT_JUDGED_TITLE):
        blocks = [block for _rel, block, _lines in judged.verdicts]
        # The head holds a cleared inspection where the inspection arm refused
        # nothing of it: no work item uncleared or lapsed, and no verdict block
        # the base's list of accepted inspectors refuses or cannot read.
        held = not (judged.uncleared or judged.lapsed or judged.unaccepted or judged.unlisted) and bool(cleared_commits(blocks))
        return Outcome(0, NEUTRAL, HOTFIX_CLEARED_TITLE if held else HOTFIX_TITLE)
```

`summary` then opens with the hotfix sentence for either title (`result.title in (HOTFIX_TITLE, HOTFIX_CLEARED_TITLE)`, at `chain_check.py:3385` and in `main` at `chain_check.py:3472`), and `pr-check-hotfix.test.ts` takes a case of a cleared hotfix head whose body lacks a screenshot's link.

```iadd
verdict: fixed 27352205b
answer: H2 is folded in `frame/design.md` with a second title, and the *Rule changes* `to` texts on `docs/iadd.md` and `docs/iadd.ko.md` *The inspection and its check* carry it (3a89eac3f). The title is "Skipped for a hotfix branch: cleared at the head commit, with other refusals", not the paste-ready "the check refuses what its summary lists": a first wording of 17 words made the chain check print that the `to` on `docs/iadd.md` repeats a passage of `README.md`, the row that gives the title, and a title under 15 words reads in both without that (6e0f4997c). `outcome` gives it where `head_cleared` holds: a newest verdict block stands, and `uncleared` and `lapsed` are empty. The paste-ready condition's `unaccepted`, `unlisted` and `judged` terms are left out (27352205b): outside `--inspecting`, `judge` adds an entry to `uncleared` wherever it sets `unlisted` or `unaccepted` (`chain_check.py` lines 3176-3192), and every Judged that judged nothing holds no verdict blocks, so each was an equivalent term. Cases: the cleared hotfix head whose body lacks a screenshot's link takes the second title and another branch fails with "The body lacks a screenshot's link", seen red against the first title alone; a withheld newest verdict and a lapse the inspection arm does not refuse (two commits that change `x` and take it back) each take the first title (b9f9795d); the README case reads both titles in both READMEs and `pr-check/README.md`, seen red before the rows. Mutants: the title fixed to either one, `uncleared` dropped (red at `pr-check-hotfix.test.ts:186`), `lapsed` dropped (red at `:195`), the verdict blocks dropped, and both `in HOTFIX_TITLES` tests narrowed to the first title: 9 of 9 red, `chain_check.py` at `b6e8c38d` before and after. b9f9795d's message names the change of `head_cleared` that only 27352205b carries, because its edit was refused unread; the commit is not amended. The rerun `git grep -n -F "no cleared inspection at the head commit" -- . ':(exclude)agentory/threads'` prints the two README rows, `TITLE` of the case, `pr-check/README.md:5` and `HOTFIX_TITLE`, each now beside the second title. `trail/phases/phase-1.md` paragraph "H2 is built as stated" says the title then reads "no cleared inspection at the head commit" although the head holds one, which no longer holds.
location: `apps/desktop/test/pr-check-hotfix.test.ts`, `pr-check/lib/config.py`
```

### 3. No case holds the press's refusal while a pane's stage stands

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-open-pull-request.ts:156`, `apps/desktop/test/daemon-open-pull-request.test.ts`
evidence: executed `git grep -n -e "pane's chain stands" -e "paneStageOf" -- apps/desktop/test` (no line), and mutant C of `## Probes`
```

Why it matters: acceptance row 9 promises that the press is refused, calling neither git nor `gh`, "for which a pane's stage stands", and `docs/architecture.md`'s added paragraph in `## Rule changes` says the same. The guard at `daemon-open-pull-request.ts:156` is the press's one defence against a pane's Owl Chain opening the same pull request while the press opens it, and no other guard reaches that state: the chain guard above it reads `chains`, the daemon's own chains alone. With the guard switched off, the press's file and `pull-request-send.test.ts` passed whole, 10 cases (mutant C of `## Probes`), so no case can fail where the guard goes. `gaps.md` names this refusal among the row-9 refusals the rounds judge; this round judges it owed a case, and judges the others in *Confirmations*.

```ts
// apps/desktop/test/daemon-open-pull-request.test.ts, a case of row 9
it("refuses while a stage of a pane's chain stands in the work item, since that chain opens the pull request, and calls neither git's push nor gh (acceptance row 9)", async () => {
  const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
  // NAME NOT IN TREE: a helper that has the daemon hold a pane stage for the work item, as `daemon-work-items-pane-stage.test.ts` makes one
  await standPaneStage(stood, 1);
  expect(await press(stood, 1)).toEqual({ type: "error", requestId: 90, message: "The pull request does not open: a stage of a pane's chain stands in work item 1, and that chain opens the pull request." });
  expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
});
```

```iadd
verdict: fixed 4445cbf4a
answer: The case stands after the chain's refusal in `daemon-open-pull-request.test.ts`. In place of the paste-ready helper the tree lacks, it starts a shell pane of the work item and tells the daemon the pane's inspection stage through `stageTold`, as `daemon-work-items-pane-stage.test.ts` does, waits for `paneStage`, and expects the refusal, no `gh` call, no remote branch and no stored pull request. With the guard made `false && ...` the case went red at `daemon-open-pull-request.test.ts:205`, receiving `pullRequestOpened`, one of 10 failing; `daemon-open-pull-request.ts` at `0ee8a474` before and after. The rerun `git grep -n -e "pane's chain stands" -e "paneStageOf" -- apps/desktop/test` prints the case at `:197` and `:205`. `gaps.md` no longer lists this refusal among those no case runs (a188499c6). `trail/phases/phase-2.md` paragraph "What the press's cases do not reach" lists it among them, which no longer holds.
location: `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/gaps.md`
```

### 4. No case holds the press's own read of the inspection at the head

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-open-pull-request.ts:159-161`, `apps/desktop/test/daemon-open-pull-request.test.ts`
evidence: executed mutants A and B of `## Probes`
```

Why it matters: *Scope* item 4 and H5 say the daemon reads the offer again at the press and refuses where it gives a refusal, and the window's control stays pressable on that ground (`frame/plan.md` *Alternatives considered*, the row opening "The press refuses while the daemon's chain runs"). The press passes `pullRequestOffer` the inspection it read at the head just now (`daemon-open-pull-request.ts:159-161`). With that one field dropped, so the offer reads the inspection of the daemon's last read of the branch, every case of the press's file passed, 8 of 8 (mutant A). So no case shows that a head a commit lapsed after the daemon's last read is refused, which is the case the re-read exists for: the window draws "Open pull request" from the last read, and the press would push a head whose inspection lapsed and open its pull request with the cleared body. The prefix's re-read is held: with the prefix dropped in the same way (mutant B), the tie case and the ignored-path case failed at `daemon-open-pull-request.test.ts:135` and `:179`, each pressing right after the base moved.

```ts
// apps/desktop/test/daemon-open-pull-request.test.ts; `write` and `commitAll` are `./chain-work-item`'s, already imported
it("reads the inspection at the head again at the press, and refuses a head a commit lapsed after the daemon's last read of the branch, calling neither git's push nor gh (H5, acceptance row 3)", async () => {
  // Precondition: the daemon reads the branch at its commit poll and at no other moment of this case, so the reading it holds is the cleared one when the press comes.
  const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, commitPollMs: 60_000 });
  const a = stood.workItems[0]!;
  await stood.c.until(() => (stood.c.workItem(a.id)?.inspection?.state === "cleared" ? true : undefined));
  write(a.worktree, "late.ts", "late\n");
  commitAll(a.worktree, "feat: add late.ts after the inspection");
  const answer = await press(stood, a.id);
  expect(answer).toMatchObject({ type: "error", requestId: 90 });
  expect((answer as { message: string }).message).toMatch(/^The inspection cleared at `[0-9a-f]{7}` lapsed/u);
  expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
});
```

The case is seen red against mutant A before it is planted.

```iadd
verdict: fixed 4445cbf4a
answer: Applied as written, with one more line that the lists still read cleared after the commit, so the case shows the press refusing what the daemon's last read did not see. With `inspection` dropped from the object `pullRequestOffer` reads, the case went red at `daemon-open-pull-request.test.ts:219`, receiving `pullRequestOpened`, one of 10 failing; `daemon-open-pull-request.ts` at `0ee8a474` before and after.
```

### 5. The daemon reads a folder at `agentory/config.json` on the base as no file, so the default prefix, where the check reads no prefix

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/hotfix-prefix.ts:128-129`, `apps/desktop/test/hotfix-prefix.test.ts:77-91`
evidence: read `apps/desktop/src/daemon/hotfix-prefix.ts:89-130`, `pr-check/skills/code-review/scripts/chain_check.py:2959-2962`, `pr-check/lib/config.py:766-805`; executed the scratch repository probe of `## Probes`
```

Why it matters: H1 says "a `config.json` that is no JSON object" does not read, so no branch is a hotfix branch, and acceptance row 13 promises one reading in both readers. Where the base holds a folder at `agentory/config.json`, the check runs `git show <baseline>:agentory/config.json`, which exits 0 and prints the folder's listing (the probe), so `hotfix_prefix` refuses a text that does not parse and names no prefix. The daemon asks `git cat-file --batch`, which prints that object as a `tree`, and `fileAtName` gives a text of null for every object that is no `blob` (`hotfix-prefix.ts:129`), so `hotfixPrefix(null)` reads the default `hotfix/`. The daemon then offers the press on a `hotfix/` branch, says the check concludes neutral, and the check fails the pull request. The input is rare, and it is the one place the two readers part, failing open on the daemon's side. A missing path stays as it is: `cat-file` prints `missing` for it and `git show` exits non-zero, which both read as no file.

```ts
// apps/desktop/src/daemon/hotfix-prefix.ts, fileAtName, in place of its last line
  // An object at the path that is no file, such as a folder, is a config.json that does not read, as the check's `git show` prints it as text that is no JSON; a path the commit lacks gives no object, and reads as no file.
  // Precondition: git prints a type of "" here only for a line it answered `missing` or `ambiguous`.
  const at = objects[1];
  return { text: at === undefined || at.type === "" ? null : at.type === "blob" ? at.bytes.toString("utf8") : "" };
```

`hotfixPrefix("")` then refuses it as a text that does not parse. The docstrings of `fileAtName` (`hotfix-prefix.ts:95-104`) and `basePrefix` (`:79-88`), which say "a text of null where the commit holds no file at the path", take the same distinction, and `hotfix-prefix.test.ts:77-91` takes a base with a folder at the path, expecting `{ is: "unread", unread: "parse" }`.

```iadd
verdict: fixed 4e08ae253
answer: The daemon now reads an object at the path that is no blob and exists as an empty text, which `hotfixPrefix` refuses as a text that does not parse; a line git answered `missing` reads as no file. That is the check's reading: `git show` prints a folder's listing and a link's target, neither of them JSON, and gives nothing for a path the commit lacks. The other choice, the check reading a folder as no file, was not taken: it would widen the prefix to the default for a base that holds a broken file, and H1 says a `config.json` that does not read names no prefix. The inputs stand in the shared `hotfix-prefix-cases.ts` as `PREFIX_OBJECTS`, one for each kind of entry a tree holds: no object, a folder, a link and a submodule's commit the repository does not hold. One case in `hotfix-prefix.test.ts` runs `basePrefix` and the check's `hotfix_branch` over each in a repository it makes; it was seen red on the folder ("expected { prefix: 'hotfix/', unread: null } to deeply equal { prefix: null, unread: 'parse' }") and is green for all four. Mutants: a non-blob read as no file (red on the folder), and a `missing` line read as an object (red on no object): 2 red. The mutant that reads every object but a tree as text survived and is equivalent: it differs only for a gitlink whose commit the repository holds, whose text opens `tree <sha>` and so does not parse either. `hotfix-prefix.ts` at `bf261a93` before and after. One reader of the same class stays: `records-place.ts#textOf`, the dialog's read of the main checkout's working tree, reads a folder at `config.json` as no file for every key it shows, `Accepted inspectors` among them; it is shared by all keys, so it goes to `agentory/follow-up.md` through the orchestrator and is not fixed here for one key.
location: `apps/desktop/test/hotfix-prefix-cases.ts`
```

### 6. The rule of the hotfix prefix stands whole in `README.md` and in two `to` texts, so after the settle it has three homes

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:153`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:181`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:186`, `README.md:84`, `README.ko.md:84`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree` from the plugin's root, and `git grep -n -F "Without the key the prefix is" -- . ':(exclude)agentory/threads/*/trail'`; read `README.md:80-84`
```

Why it matters: the chain check's run over this record printed, at `frame/design.md:153`: "this `to` repeats a passage of `README.md`: 1 of its runs of 15 words stand there, one of them "so a branch cannot make itself a hotfix branch. without the key the prefix is"". The `to` at line 153 writes the rule of the prefix into `docs/iadd.md` *The inspection and its check*: read at the base so a branch cannot widen it, `hotfix/` without the key, none for `null`, none for a value that does not read. `README.md:84` states the same rule whole, and so does the `to` at line 181 that `docs/architecture.md` takes ("Without the key the prefix is `hotfix/`, a JSON `null` names none, and a value that does not read names none"), with its Korean edition at line 186 and `README.ko.md:84`. Once the settle writes the two `to` texts, the rule stands in `docs/iadd.md`, `docs/architecture.md` and the README, and the next change of it, such as finding 2's second title, has to find all three. The README's own paragraph on `Accepted inspectors` just above (`README.md:82`) shows the form the repository keeps: it names the key and where it is read, and links to `docs/iadd.md` for what the list accepts. The `git grep` printed lines 153 and 181 and the docstring of `hotfix-prefix.ts:5`, which the module's reader states and keeps; it runs on one wording, so it is a sample.

```markdown
<!-- README.md:84, in place of the paragraph; README.ko.md:84 takes the same cut, linking docs/iadd.ko.md#검수와-그-검사 -->
**A branch whose name starts with the repository's hotfix prefix gets a neutral check where its head holds no cleared inspection.** An urgent fix cannot wait for an inspection. The prefix is the key `Hotfix prefix` of `agentory/config.json`, read on the pull request's base branch at the commit the check is judged against, and [docs/iadd.md](docs/iadd.md#the-inspection-and-its-check) states what the key holds and which results of the check turn neutral. The check's summary opens with the branch, the prefix, the file and the base it was read at, then lists each refusal as on any other branch. A workflow that fetches a check older than the prefix runs one that does not read it, and that check fails such a pull request as any other.
```

```markdown
<!-- frame/design.md:181, the `to` for docs/architecture.md, its fourth sentence in place; line 186 takes the same cut in Korean -->
What the key's value holds, and that a branch cannot change it for itself, is [The inspection and its check](iadd.md#the-inspection-and-its-check)'s.
```

```iadd
verdict: fixed c1046ca1f
answer: Applied as written, with one change to the README's lead sentence: after finding 2's fold a hotfix branch turns neutral where another branch is refused or passed as not judged, its head cleared or not, so the paragraph opens "gets a neutral check where another branch would be refused or passed as not judged". `README.ko.md` takes the same cut with the link to `docs/iadd.ko.md#검수와-그-검사`, and the `to` on `docs/architecture.md` and its Korean edition say that what the key's value holds is *The inspection and its check*'s. The rerun of `chain_check.py --baseline origin/release/v0.5.0 --root . --worktree` from the worktree prints no line that a `to` repeats a passage; the rerun `git grep -n -F "Without the key the prefix is" -- . ':(exclude)agentory/threads/*/trail'` prints `frame/design.md:153`, the `to` on `docs/iadd.md` that is the rule's home, `hotfix-prefix.ts:5`, the module's docstring, and lines 151 and 154 of this record, which the pathspec does not leave out.
```

## Confirmations

What matched, question 1, the check's hotfix arm: no branch that is not a hotfix branch concludes `neutral` but a draft, as before. `outcome` returns the hotfix outcome only where `judged.hotfix` is set (`chain_check.py:3288`), `hotfix_branch` sets it only where the branch starts with a prefix that read (`chain_check.py:2952-2972`), a prefix is never the empty string, which `lib/config.py#hotfix_prefix` refuses (`pr-check/lib/config.py:801-802`), and an empty branch gives none. Outside a workflow, a run with no payload is not strict (`chain_check.py:3050-3052`), so it takes no hotfix outcome either. Read. The two readers give one answer for each input of `apps/desktop/test/hotfix-prefix-cases.ts`, which `hotfix-prefix.test.ts:30-53` runs through both; one input outside that list reads apart, finding 5.

What matched, question 2: both readers read the prefix at the base. The check reads `git show <baseline>:agentory/config.json` (`chain_check.py:2961`), the workflow passes `origin/<base_ref>` (`.github/workflows/owlery-inspection.yml:47`), and `home` is `lib/optin.py#HOME` whatever the head holds (`pr-check/lib/optin.py:181`), so a branch cannot point the read at another file. The daemon reads `<baseBranch>^{commit}:agentory/config.json` (`hotfix-prefix.ts:89-93`). A branch whose own commit sets the key to its own start stays no hotfix branch in both: `pr-check-hotfix.test.ts:146-149` and `hotfix-prefix.test.ts:77-91`, the first of which fails where the check reads the key at the head. Read. A pull request can still edit `.github/workflows/owlery-inspection.yml` itself and pass any `--baseline`; that holds for `Accepted inspectors` and every arm alike, before this work, and is no defect of it.

What matched, question 3: the press reads the branch's head (`daemon-open-pull-request.ts:157`), the inspection at that head and the base's prefix (`:159`) again, refuses where `pullRequestOffer` gives nothing or a refusal (`:161-164`), pushes the head it read by its id (`pull-request-send.ts:101`), and stores the pull request (`daemon-open-pull-request.ts:185`) before `openAtRequest` answers (`:116-118`) and broadcasts. Read, and the answer-then-stored order is executed by the case of row 1 in the baseline run of `## Probes`. Whether a case holds the re-read is finding 4.

What matched, question 4: a refusal of `gh pr create` reaches the person with `gh`'s first line. `createPullRequest` throws `pr`'s sentence, which `whyFailed` ends with the first line of `gh`'s error output (`github.ts:200-207`), and the press keeps it after "The pull request does not open: " (`daemon-open-pull-request.ts:176-178`). The stage's case holds that sentence through the shared `sendHead` (`chain-pull-request.test.ts:301`), and the press's case of a refused push holds the press's own wrapping (`daemon-open-pull-request.test.ts:158-169`). Read.

What matched, question 5: the base's prefix is read at each move of the head (`daemon-reads.ts:306`), again where the distance to the base changes while the head stands (`daemon-reads.ts:288-291`), and at a creation with no branch (`daemon-creation.ts:276`, `066d87c1`). Each has a case: `daemon-open-pull-request.test.ts:82-84` for the base that moves under a standing head, and the case of `daemon-reads-branches.test.ts` opening "reads the base's hotfix prefix at the creation". `WorkItem.hotfix` is computed at each send from the reading and the branch's current name (`daemon-work-items.ts:530`), so a rename takes effect without a read. Read.

What matched, question 6, the row-9 refusals `gaps.md` names and the surviving mutant: a work item being deleted and one whose folder is gone are refused by `WorkItemsSubject.whyNoRun` (`daemon-work-items.ts:350-360`), whose call the archived case holds, since without it that case's sentence would be "offers no pull request" (`daemon-open-pull-request.test.ts:181-183`), and whose sentences its own cases hold; no case of the press is owed. A work item with no branch is held by the typecheck, since `branchHead` takes no null at `:157`. A merged pull request goes through the same sentence as the open one, which the case of row 1 holds (`daemon-open-pull-request.test.ts:74`), and `pull-request-offer.test.ts:53` holds that the offer gives nothing for it. A creation `gh` refuses is question 4. The surviving mutant of the check of `isClosed` after the `try` (`daemon-open-pull-request.ts:182`) is reachable: the close sets `closed`, waits for the commits under way, and only then aborts `ending` (`daemon.ts:826-830`), so a press whose `gh pr view` ends in that wait reaches the line. What the mutant changes is that such a press stores a pull request GitHub did open, before the close, which waits for the press (`daemon.ts:833`), resolves; nothing is written after the close and nothing false is stored, so no case is owed. The pane stage's refusal is owed one, finding 3.

What matched, question 7, the promises of phases 1 and 2 on the real path: acceptance rows 1, 2, 4, 5, 8, 10, 11 and 14 each have a `pty` case through the daemon's socket with a bare remote and a stand-in `gh` (`daemon-open-pull-request.test.ts`, `pull-request-send.test.ts`), rows 6 and 7 run `chain_check.py` itself with `--post` (`pr-check-hotfix.test.ts`), row 13 runs both readers (`hotfix-prefix.test.ts`), row 3's refusal without #66's control has its `logic`, `pty` and built-app cases, row 12's parts each have a case (`view-open-pull-request.test.ts:38`, `pull-request-offer.test.ts:35-36`, `repositories.test.ts`, `view-records.test.ts`), and the built-app cases press the control on a cleared, a hotfix and a refused work item (`open-pull-request-view.test.ts:86-116`). The run with the person's own `gh` against GitHub is `frame/questions.md` Q1's, a person's, and `gaps.md` names that party for *Done when* 2, 4, 6 and 8 to 12, as the *Verified by* cells give it. The gaps are row 9's pane stage (finding 3) and the press's re-read of the inspection (finding 4). Read, and the press's file executed in the baseline run.

What matched: the stage's sending moved whole into `pull-request-send.ts#sendHead`, step for step in the old order (ignored paths, push target, body, title, push, list, create or edit, view), and the stage calls it (`daemon-pull-request.ts:228`); `pull-request-send.test.ts:24-38` reads one body, title, base and environment from both. H3 to H7 match the code word for word: the messages of H4 (`protocol-open-pull-request.ts`), the offer of H5 (`pull-request-offer.ts:29-36`), the store's entry of H6 (`repositories.ts:73-84`, `:640-649`), and the elements of H7 (`index.html`, the section `view-pull-request`). Read.

What matched: claimed in the phase 2 record, "`daemon.ts` now has 969 lines, one more than at the merge base"; `wc -l` gives 969 and the notice below gives 968 at the merge base. Executed.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds one subject, the root that builds each subject of the daemon and wires them, and this work added only the new subject's field, its construction, its handler's entry and its place in the close's wait (G9, *Scope* item 5).

One subject: `apps/desktop/src/renderer/index.html` still holds one subject, the window's page, its markup and style with no logic, which `scripts/file-sizes.mjs` names as its exception past the limit, and this work added the control's markup and its style rules.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #66's way back rewrites the body of a pull request the press opened under the hotfix exception, which holds no inspection section, so that the check turns to cleared as *Done when* 7 and the hotfix body's sentence "concludes neutral on it until an inspection is cleared at its head commit" say. The check compares the body's inspection section with the newest verdict block, and refuses a body that holds none, which on a hotfix branch concludes neutral again. | `apps/desktop/src/daemon/pull-request-send.ts:64-73`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:69` | The round that reads phase 3, after #66's merge |
| The broad gate and the full suite at the head the inspection reads; the suite is `unverified` here. | the whole tree | The orchestrator, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives |
| The press against GitHub with the person's own `gh`, and GitHub's reading of a required neutral `inspection`. | `frame/questions.md` Q1 | A person, as Q1 and `gaps.md` name |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | Named `apps/desktop/src/daemon/daemon.ts` at 969 lines, 968 at the merge base, and `apps/desktop/src/renderer/index.html` at 1618, 1603 at the merge base. Exit 0. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/daemon-open-pull-request.test.ts`, in a `git clone --no-local` of the worktree at the target | Baseline: 1 file, 8 cases passed, after 288 seconds waiting for the machine's turn. |
| Mutant A, in a second clone at the target: `daemon-open-pull-request.ts:161` with `inspection,` taken out of the object `pullRequestOffer` reads, so it reads the daemon's last reading; then the same launcher command over `apps/desktop/test/daemon-open-pull-request.test.ts`. `git hash-object` of the file: `0ee8a474` before, `bc94d523` mutated, and `0ee8a474` in the worktree after. | 8 of 8 passed, after 180 seconds waiting: the mutant survives. |
| Mutant B, in a third clone at the target: the same line with `hotfix: hotfixBranch(prefix, branch),` taken out, so it reads the hotfix reading of the daemon's last read; the same command. File hash `f8e1d814` mutated. | 2 of 8 failed, at `daemon-open-pull-request.test.ts:135` (received an `error` where `pullRequestOpened` under `hotfix` was expected) and `:179` (received the refusal "The head commit holds no inspection…" where the ignored path's sentence was expected): the mutant is killed. |
| Mutant C, in the first clone after its baseline run: `daemon-open-pull-request.ts:156` with the pane stage's guard made `false && …`; the same launcher over `apps/desktop/test/daemon-open-pull-request.test.ts` and `apps/desktop/test/pull-request-send.test.ts`. File hash `a96af741` mutated. | 2 files, 10 of 10 passed, after 94 seconds waiting: the mutant survives. |
| `git grep -n -e "pane's chain stands" -e "paneStageOf" -- apps/desktop/test`, in the worktree | No line, exit 1. |
| In a scratch repository, a folder committed at `agentory/config.json`, then `git cat-file --batch` asked `main^{commit}` and `main^{commit}:agentory/config.json`, and `git show main:agentory/config.json` | `cat-file` printed the second object as `tree`, which `hotfix-prefix.ts:129` reads as no file; `git show` exited 0 and printed `tree main:agentory/config.json` and the folder's entry, which `config.py#hotfix_prefix` reads as a text that does not parse. |
