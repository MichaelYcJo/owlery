# Review round 1: 1796129245-a-pull-request-opens-without-its-shots-links

```iadd
target: 3a9ec178 against origin/release/v0.3.2
```

## Findings

### 1. The check prints that it did not read the pull request's body on the runs where its count reads that body and refuses from it

```iadd
severity: should
kind: unforeseen defect
location: `pr-check/skills/code-review/scripts/chain_check.py:2100-2106`, `pr-check/skills/code-review/scripts/chain_check.py:2191`, `pr-check/skills/code-review/scripts/chain_check.py:104-108`, `pr-check/skills/code-review/scripts/chain_check.py:2157-2172`, `apps/desktop/test/pr-check-body.test.ts:94-100`, `apps/desktop/test/pr-check-body.test.ts:123`, `apps/desktop/test/pr-check-post.test.ts:272`, `apps/desktop/test/pr-check.test.ts:214`
evidence: executed `PYTHONDONTWRITEBYTECODE=1 GITHUB_EVENT_PATH=<phase-1 scratch>/payload-518.json python3 pr-check/skills/code-review/scripts/chain_check.py --baseline $(git merge-base ef904887 v0.3.0)` in phase 1's worktree at #518's head, which printed 48 refusals `the pull request's body holds no link to ...` and the notice `not read: the pull request's body, since it holds no ... line`; executed `git grep -n -F "not read: the pull request's body" 3a9ec178 -- . ':!agentory/threads'` and `git grep -n -E "body as not read|body is named as not read" 3a9ec178 -- . ':!agentory/threads'`; read `pr-check/skills/code-review/scripts/chain_check.py:2100-2106`, `pr-check/skills/code-review/scripts/chain_check.py:2180-2191`
```

Why it matters: before this change, a body with no inspection marker was read by no arm, so `BODY_UNREAD` (`chain_check.py:2100`), "not read: the pull request's body, since it holds no `<!-- owlery:inspection -->` line ..., so no inspection section of it is compared with `inspection.md`", said a true thing. After it, the count of `lib/shots.py` reads every line of that same body (`chain_check.py:2735`), and the body arm still returns `BODY_UNREAD` for it (`chain_check.py:2191`). So on every body `agentic pr-body` composes, which holds no Owlery marker (`frame/design.md` G3), the job prints "not read: the pull request's body" beside refusals that the count took from that body. The run above shows it: #518's 48 refusals and that notice in one output. A person reading the job's annotations is told the body was not read while being refused on its content, and may take the refusals for a fault of the check.

The frame's *Scope* item 3 asks that the check's own texts say what it reads, and its `## Removes` rewrote three statements of the old fact: the account at the file's head, the comment above `SECTION_OPEN` and the sentence of `pr-check/README.md`. This notice is a fourth statement of the same fact, a message a person reads, and it was left. Phase 1's record names it and leaves it to the round: "A reader may take the opening words as the whole body unread. The frame asks no change of that sentence, so it stands, and the proofer reads it." The notice of a payload with no body, `BODY_ABSENT`, stays true, since there the count reads nothing either.

The commands on `evidence:` list the statements of the fact: the template and its two uses in `chain_check.py`, the account at the file's head (lines 104 to 108, "name the body as not read"), the docstring of `body` (lines 2157 to 2172, "the body is named as not read"), and the expected texts of four cases, in `pr-check-body.test.ts` lines 94 to 100 and 123, `pr-check-post.test.ts` line 272 and `pr-check.test.ts` line 214. The cases of `pr-check-shots.test.ts` lines 137 and 141 expect `BODY_ABSENT`'s words, which the fix below keeps. A search on words is a sample (contract rules 12 and 19): a statement of the fact in other words escapes it.

```python
BODY_UNREAD = (
    "not read: an inspection section in the pull request's body, since {why}, so "
    f"none is compared with `{INSPECTION_FILE}`, whose newest verdict block "
    "Owlery's daemon copies there"
)
# Where there is no body to read, the count of `lib/shots.py` reads none either.
BODY_ABSENT = (
    "not read: the pull request's body, since {why}, so no inspection section of it "
    f"is compared with `{INSPECTION_FILE}`, whose newest verdict block Owlery's "
    "daemon copies there, and no screenshot's link of it is counted"
)
```

The fix pass owes the other statements too. The account at the file's head then says that a body with no marker line, or with its markers out of order, names its inspection section as not read, and that a payload with no body and `--worktree` name the body as not read. The docstring of `body` says the same. The four cases expect the new words: `pr-check-body.test.ts` line 100 expects `BODY_UNREAD`'s words where the body is a text and `BODY_ABSENT`'s where it is null, and its title at line 94 says which is which. The cases at `pr-check-body.test.ts` line 123, `pr-check-post.test.ts` line 272 and `pr-check.test.ts` line 214 expect the opening "not read: an inspection section in the pull request's body, since". Contract rule 14 asks that the changed message be pinned in the same commit, and those cases pin it.

```iadd
verdict: fixed 04617204
location: `apps/desktop/test/pr-check-shots.test.ts:84-90`
answer: The finding holds, and the round's split is applied as written: `BODY_UNREAD` now reads "not read: an inspection section in the pull request's body, since ..., so none is compared with `inspection.md`, ..." for a body that is a text, which the count reads, and `BODY_ABSENT` keeps the whole-body sentence with "and no screenshot's link of it is counted" for a payload with no body and `--worktree`; the account at the file's head (lines 104 to 109) and the docstring of `body` say which notice is which, and the comment above `BODY_UNREAD` says why. The test edits stand in two commits: `b9d95c05`, the orchestrator's commit under the subject "docs: quote A1's approach cell in #553's pr.md", holds those of `pr-check-body.test.ts` (title and the two expectations), `pr-check-post.test.ts` line 272 and `pr-check.test.ts` lines 211 and 214, swept in from this pass's working tree, and `04617204` holds the code and one case beyond the finding's list, `pr-check-shots.test.ts` lines 84 to 90, which pins the symptom itself: where the count refuses from a body, no notice says "not read: the pull request's body". Seen red (executed): before the code changed, `node scripts/test-in-electron.mjs test/pr-check-body.test.ts test/pr-check-post.test.ts test/pr-check.test.ts test/pr-check-shots.test.ts` in `apps/desktop` failed 4 of 35 cases, each at its notice line, `pr-check-shots.test.ts:95` (the new assertion, through the "hello" body's refusal), `pr-check-body.test.ts:106`, `pr-check-post.test.ts:272` and `pr-check.test.ts:214`; and `agentic mutate` of `chain_check.py` that hands a text body `BODY_ABSENT` in place of `BODY_UNREAD` was red on `test/pr-check-shots.test.ts`. After the fix (executed): the seven files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths changed since `e2c83340` passed, 62 cases, exit 0, and `pnpm run typecheck` exited 0. The round's real-path run again (executed), from phase 1's worktrees and payloads with `--post` to a loopback server: #518 exit 1, 48 refusals, the notice "not read: an inspection section in the pull request's body", no line "not read: the pull request's body", title "The body lacks a screenshot's link"; #537 exit 0, no refusal of the count, the same section notice, title "Cleared at d109285". The `evidence:` searches again at HEAD: `git grep -n -F "not read: the pull request's body" HEAD -- . ':!agentory/threads'` prints `chain_check.py:2110`, the `BODY_ABSENT` template, `pr-check-body.test.ts:101`, its expectation for a null body, `pr-check-shots.test.ts:139` and `:143`, the no-body and `--worktree` notices, and `pr-check-shots.test.ts:90`, the assertion that the sentence is absent, each of which states the no-body case the split keeps; `git grep -n -E "body as not read|body is named as not read" HEAD -- . ':!agentory/threads'` prints `chain_check.py:105` and `:2167`, which name the whole body as not read only for a payload with no body and `--worktree`, and `pr-check-body.test.ts:94`, whose title gives the whole body to the payload with none. A search on words is a sample, and prose that restates the notice in other words outside `pr-check/` and `apps/desktop/test/` is not reached by it.
```

### 2. `pr.md` holds a sentence of the orchestrator's own where its quotes of A1 belong, and leaves out the defaults Q1 and Q2 the run took and the reading of each *Done when* item

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/pr.md:5`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/pr.md:1-4`
evidence: read `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/pr.md:1-7`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/plan.md:16`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/plan.md:71`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/questions.md:13-14`, `docs/roadmap.md:109`, the plugin's `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared*
```

Why it matters: `pr.md` is the first part of the pull request's body, which the owner reads above the fold before the merge. The plugin's rule for it (`skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared*) says that `pr.md` holds the `Closes` and `Part of` lines, quotes of the records and the attribution line, and "no sentence of the orchestrator's own account". It also says that a default the run took, and an act it left for the person, is quoted from its `frame/questions.md` row. Line 5 is no quote: "The issue's first *Done when* item asks the daemon to refuse a body without a shot's link; the daemon also writes the links, ...". It carries a coordinate, A1, but its words are the orchestrator's. `agentic pr-body` checks only lines written as quotes (`skills/code-review/scripts/pr_body.py#first_part`), so these words reach the body with no script reading them. The orchestrator's own row of *Judgments of the run* (`frame/plan.md:71`) says "`pr.md` quotes A1", and the target contradicts it.

What the owner does not see is more than wording. `frame/questions.md` Q1 and Q2 stand open on their defaults. Q2 leaves an act for a person, the look at the first pull request the daemon opens with shots, and Q1 leaves the first run of the check on GitHub with no reader. Neither reaches `pr.md`. `docs/roadmap.md:109` says that "the judgment that closes it says how it reads each item" and that "a judgment that lists some items and is silent on the rest reads to the inspector and to the owner as if every item were met". Line 5 speaks to the first *Done when* item alone, beside `Closes #553`. The reading of both items stands in the spawn's row of *Judgments of the run* ("Phase 1 with H1 to H3 holds the issue's second *Done when* item. For its first, ..."), and `pr.md` does not quote it. Whether `Closes` or `Part of` is right is the orchestrator's judgment. The quotes below put the reading it already wrote, and the defaults it took, in front of the owner who merges.

```markdown
Closes #553

- "Which prefix the pull request's title takes: `fix:`, since a pull request could open with no link to the screenshots its work item committed and nothing counted them, and the work makes the check and the daemon count them and the daemon write them; `feat:` came closest, for the links section the daemon now writes, but it serves the fix alone." (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Judgment` cell)
- "`frame/design.md` *Scope*; `changelog.md`" (`frame/plan.md` *Judgments of the run*, the row on the title's prefix, `Grounds` cell)
- "What did the reading at the spawn propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject. Phase 1 with H1 to H3 holds the issue's second *Done when* item. For its first, the daemon writes the links itself and refuses a body its count would refuse (H4, H5); A1 gives why a refusal alone would fail every pull request the daemon opens with shots, since its body holds no link today (G1), so the frame meets the item and does more, and `pr.md` quotes A1. Q1 and Q2 stand on their defaults." (`frame/plan.md` *Judgments of the run*, the row of the reading at the spawn, `Judgment` cell)
- "The frame at `15c018d9`, read against `gh issue view 553` on 2026-12-01" (`frame/plan.md` *Judgments of the run*, the row of the reading at the spawn, `Grounds` cell)
- "A1. The daemon writes each link itself, from the files at the head, in every body it composes, and refuses a body the count refuses before it sends it" (`frame/plan.md` *Alternatives considered*, row A1, `Approach` cell)
- "chosen: the daemon's body copies no record a link could stand in (G1), so a refusal alone would hold every body of a work item that committed shots, and nothing in the daemon's chain could ever pass it. A script that knows the files writes what the hand-written count missed on two of four pull requests of G4" (`frame/plan.md` *Alternatives considered*, row A1, `Verdict` cell)
- "Does the check, as the workflow runs it on GitHub, refuse a ready pull request whose body lacks a link of a committed shot? No probe here can start a workflow run with GitHub's own event, and the workflow clones the check from the release it pins, which holds this work only after it merges (`frame/design.md` G5)." (`frame/questions.md` Q1, `Question` cell)
- "Phase 1's run on the real path, with the body GitHub holds for #518 and #537, stands for it; the first run of the check on a ready pull request with committed shots after the merge is read for the count's lines" (`frame/questions.md` Q1, `Default until answered` cell)
- "Does the pull request the daemon's stage opens for a work item that committed shots show each one? The stage pushes and opens a pull request on GitHub, an act that leaves the machine, which no build of this work takes." (`frame/questions.md` Q2, `Question` cell)
- "Phase 2's run of the built chain command's `body` and the stage's cases with the `gh` stand-in stand for it; the first such pull request the daemon opens is looked at for its shots" (`frame/questions.md` Q2, `Default until answered` cell)

(the attribution line, as it stands at line 7)
```

Each quote above was copied from the cell its coordinate names at `3a9ec178`. Where finding 3's fix rewrites Q1's row, the Q1 quotes follow the row as rewritten.

```iadd
verdict: fixed b7f62540
location: `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/pr.md`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/plan.md`
answer: The finding holds, and the orchestrator's `b7f62540` answers it: `pr.md` holds `Closes #553`, quotes alone and the attribution line, with the orchestrator's own sentence on A1 gone, and `frame/plan.md` *Judgments of the run* gains the row on whether this pull request closes `#553`, which reads each *Done when* item, the first by H5's refusal, its cases and phase 2's run of the built `body`, the second by phase 1's runs that answer Q1, and says that Q2 is no item of the *Done when* and stays open on its default; `pr.md` quotes that row's `Judgment` cell, A1's `Approach` and `Verdict` cells and Q2's `Question` and `Default until answered` cells. `b9d95c05` corrects the quote of A1's `Approach` cell, which `b7f62540` had taken from its `Failure scenario` cell. Q1 is quoted nowhere, since `e0748510` answers it (finding 3) and the quoted row states that answer, which is the round's own instruction that the Q1 quotes follow the row as rewritten. Read at HEAD `04617204`: a script matched each of the seven quoted texts of `pr.md` as a substring of `frame/plan.md` or `frame/questions.md`, and each was found (executed, `python3 -I` over the three files); every line of `pr.md` other than `Closes #553` and the attribution line is a quote.
```

### 3. The run of the check on GitHub that `frame/questions.md` Q1 defers has no party to read it, and `gaps.md` *Not verified* holds no row for it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/gaps.md:3-8`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/questions.md:13`
evidence: read `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/gaps.md:3-8`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/questions.md:13-14`, `.github/workflows/owlery-inspection.yml:27-46`
```

Why it matters: Q1 asks whether the check refuses such a pull request as the workflow runs it on GitHub. Its `Who can answer` cell reads "a measurement", and its default ends "the first run of the check on a ready pull request with committed shots after the merge is read for the count's lines", with no one named to read it. `gaps.md` *Not verified* is the list the orchestrator closes rows of and the inspector reads for what nobody has run. It holds the broad gate and Q2's look, each with its answerer, and nothing for Q1. A reader acting on these records reads no run of the check on GitHub. The pin of `.github/workflows/owlery-inspection.yml` (lines 33 to 38) holds a release without this work until a later pull request moves it, so the first such run comes after this work merges, where a deferral to nobody is not read at all (contract rule 4). `frame/plan.md` *Operational impact* says that an open pull request without the links fails at its next event once the pin moves. That is the run whose lines Q1 wants read.

```markdown
| whether the check `inspection`, as the workflow runs it on GitHub, refuses a ready pull request whose body lacks a link to a committed screenshot (`frame/questions.md` Q1): phase 1 ran the check of this tree at #518's and #537's heads with the bodies GitHub holds, and no build can start a workflow run with GitHub's own event | the orchestrator, at the first run of the check on a ready pull request with committed screenshots once the workflow's pin names a release whose tree holds this work, as `frame/questions.md` Q1 states |
```

The row goes under the two rows of `## Not verified`. Q1's `Who can answer` cell names the same party in place of "a measurement", which the framer or the orchestrator writes, as the row's keeper.

```iadd
verdict: fixed e0748510
location: `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/questions.md`
answer: The finding holds against the row as it stood, and `e0748510` answers it by another route than the round's paste-ready row: Q1 is answered rather than deferred, so no run is left that a party owes or a `gaps.md` row would name. Q1's `Default until answered` cell no longer holds the clause on the first run after the merge, and its `Status` cell reads "answered 2026-12-01 by the orchestrator: yes, by phase 1's runs on the real path", the check of this tree run with `--post` on the bodies GitHub holds for #518 (exit 1, 48 refusals, the title "The body lacks a screenshot's link") and #537 (exit 0). It says that the workflow's clone of the pinned release on GitHub's own event is the release's observation after its merge and no run this work item owes. `frame/plan.md` *Judgments of the run* records the decision, round 1's finding 3, as a fold the framer agreed to in `e0748510`. This pass ran those two runs again at `04617204` with the same result (finding 1's close). `gaps.md` *Not verified* is unchanged and holds no row for Q1, which agrees with an answered question (read at HEAD).
```

## Confirmations

What matched: *Scope* item 1 and H1 to H3. `pr-check/lib/shots.py#LINK` is H1's form word for word: an alt text with no `[`, `]` or line ending, forty characters of `0-9a-f`, a path with no white space, `(`, `)` or `?`, then `?raw=true)`. `links` decodes the path strictly as UTF-8, and `count` refuses on the work item's directory with the two sentences H3 gives. `files_at` counts only `blob` entries under `<item>/screenshots/` at HEAD, and a commit the clone lacks lists nothing, so its links hold no file (S3). The count stands in its own module, and `chain_check.py:2735` wires it beside the body arm over `bodied`, as A4 and A7 place it. Executed: the narrow run below passed `apps/desktop/test/pr-check-shots.test.ts` and `apps/desktop/test/pr-check-body.test.ts`.

What matched: *Scope* item 2 and A6. `chain_check.py#outcome` returns `SHOTS_TITLE` after the lapsed and the not-cleared titles and before `REFUSED_TITLE`, only where every refusal is the count's. A draft stays neutral, since that branch comes first. The rows in `README.md:59` and `README.ko.md:59` stand between the same neighbours. Read, and executed through the case at `apps/desktop/test/pr-check-shots.test.ts:145`.

What matched: the issue's second *Done when* item on the real path. The target's `chain_check.py`, run in phase 1's worktree at #518's head `ef904887` with phase 1's payload of GitHub's body, exited 1 and printed 48 refusals of the count, one for each of the 48 files `git ls-tree -r --name-only HEAD` lists under that work item's `screenshots/`. At #537's head `6a704ac9` it exited 0 with no refusal of the count. Executed (`## Probes`). This re-derives phase 1's claimed run. Its payload files, and the head each worktree stands at, are carried from phase 1's scratch directory.

What matched: the daemon reads a link as the check does. `shot-links.ts#PYTHON_SPACE` holds exactly the code points Python 3.12's `re` reads as `\s`. A probe compared the two over every code point, 0 to U+10FFFF, and found none in one set and not in the other. Executed. `decodedPath` reads as `urllib.parse.unquote` with strict UTF-8 does, which the case at `apps/desktop/test/shot-links.test.ts:101` compares over 44 texts with the check's own `links`. Executed through the narrow run.

What matched: *Scope* items 4, 5 and 6, H4 and H5. `bodyRecords` composes the section at the head it reads. `pullRequestBody` puts it after the back's section and above every part the limit cuts. The stage counts both bodies before it writes the body file and before `gh pr create` or `gh pr edit`. The chain command's `body` counts before `writeWholeFile`. `withShotsSection` refuses a doubled or misordered marker through `withSection`, and `MARKERS` holds the two new markers, so a part that holds one is replaced. Read at `apps/desktop/src/daemon/github.ts:489-507`, `apps/desktop/src/daemon/github.ts:618-635`, `apps/desktop/src/daemon/daemon-pull-request.ts:230-250`, `apps/desktop/src/daemon/chain-command-stages.ts:470-489`, and executed through `apps/desktop/test/shot-links.test.ts` and `apps/desktop/test/shot-links-stage.test.ts`. The stage's case asserts that after a refused body `gh` was called for `pr list` alone, so no body was sent (H5). A13, the push before the count, holds as the fold wrote it.

What matched: A5. The daemon's reading, section and count stand in `apps/desktop/src/daemon/shot-links.ts`, and `github.ts`, the stage and `body` call into it. `github.ts` keeps the body's marker mechanics, `withSection`, which gained the removal of a section. Read.

What matched: the `from:` sentence of each `## Rule changes` operation stands in the section it names at `3a9ec178`, in both editions (`docs/architecture.md:314`, `docs/architecture.md:348`, `docs/design.md:547` and their `.ko.md` lines). Executed with `git grep -n -F` on each sentence. The plugin's `chain_check.py --worktree` printed no refusal of the rule changes.

What matched: the claim of `gaps.md` *Not done*. `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/shots.py` prints `apps/desktop/test/shot-links.test.ts` alone, and no file that runs `chain_check.py`. Executed. `SCRIPT_READERS` keys a script by the test files that run it by its path, and `pr-check-shots.test.ts` runs `chain_check.py`, so the build's entry follows the key's definition. Issue #528 already names this class, "a folder a test runs through `python3`: `pr-check/lib/`", so the orchestrator who reads that memo has an issue to point to rather than one to file.

The daemon counts the files of its own work item, and the check counts each judged work item's (H3). A branch that declares two work items is S6's case for the check. No scenario of the daemon's names that case, so no promise is broken there.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, named no file under `apps/desktop/src` or `apps/desktop/test` grown past the guide, so this round writes no line for one. Executed. `agentory/config.json` holds no `File length` key, and the plugin's check printed no line for one.

Carried, not re-derived: phase 2's run on the real path, the built chain command's `body` at #537's head with 18 links, which this round did not run again. Also carried are the seen-red and mutation claims of both phase records. The round read each new case against the code it pins, and found no case that pins nothing of the guard its title names.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`, over this tree: the round ran five test files and no suite, lint or typecheck, and the build labels the suite `unverified` | `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/gaps.md:7` | the orchestrator, at its broad run after the rounds settle |
| Whether GitHub draws each image of the section the daemon writes, in a pull request the stage opens (`frame/questions.md` Q2) | `apps/desktop/src/daemon/shot-links.ts#shotsSection` | a person, at the first such pull request, as `gaps.md` *Not verified* names |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/pr-check-shots.test.ts test/shot-links.test.ts test/shot-links-stage.test.ts test/pull-request.test.ts test/pr-check-body.test.ts`, in `apps/desktop` at `3a9ec178` | 5 files and 66 cases passed, exit 0 |
| `python3 -I test_tmp_space.py`, a probe in the round's scratch directory that compares `PYTHON_SPACE`'s ranges with the code points Python's `re` reads as `\s` | Python 3.12.11; no code point in one set and not in the other, exit 0 |
| `PYTHONDONTWRITEBYTECODE=1 GITHUB_EVENT_PATH=<phase-1 scratch>/payload-<N>.json python3 pr-check/skills/code-review/scripts/chain_check.py --baseline $(git merge-base <head> v0.3.0)`, in phase 1's worktrees at #518's and #537's heads | #518: exit 1, 48 refusals that the body holds no link, beside the notice "not read: the pull request's body, since it holds no ... line"; #537: exit 0, no refusal of the count |
| `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/shots.py`, from the worktree's top | printed `apps/desktop/test/shot-links.test.ts` alone, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, from the worktree's top | no file past the guide of 800 lines, exit 0 |
