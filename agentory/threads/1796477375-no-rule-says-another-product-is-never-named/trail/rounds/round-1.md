# Review round 1: 1796477375-no-rule-says-another-product-is-never-named

```iadd
target: ca2395ed against origin/release/v0.5.0
```

This round read the branch against `origin/release/v0.5.0` at `0f038009`, the merge base, over the six commits `fea39e40` to `ca2395ed`. It is the first round, so no earlier record carries a coordinate or a close, and every fact below was established here. The work item has no `frame/design.md`, so stage 1 held the build to the policy documents, to `CLAUDE.md`, to the issue's *Done when* and to the decisions `frame/plan.md` states. A product Owlery is compared with is described in this record by its job and never by its name, as the rule now at `CLAUDE.md:27` asks of a record. The widened list of names this round searched with is therefore not written here; it stands in the round's scratch directory.

## Findings

### 1. The phase's *Verified by* cell says its search prints no product name, and at the head it prints 78 lines the rule keeps, with no keep file to read them against

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/plan.md:16`, `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/plan.md:8`
evidence: executed the `git grep -n -i -w -E` of `frame/plan.md:8` as written, over `-- . ':!agentory/threads/'`, at `ca2395ed` (78 lines in 19 files) and at `0f038009` (109 lines); read `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/trail/phases/phase-1.md:9-13`
```

Why it matters: the *Phases* row of phase 1 in `frame/plan.md:16` is a record a later step acts on. Its *Verified by* cell says "the `git grep` above prints no product name outside `agentory/threads/`". The inspector and any later round rerun that search to check the phase. At `ca2395ed` it prints 78 lines in 19 files. Among them are the editors and terminals of `apps/desktop/src/main/openers.ts:20-27` and their cases in `apps/desktop/test/openers.test.ts`, `editor.test.ts`, `view-menus.test.ts` and `view-pane.test.ts`. Those are product names, and the rule at `CLAUDE.md:27` keeps them as "the editors and terminals a person opens a work item in". The rest are CSS functions, the text cursor and code identifiers, which `frame/plan.md:8` already excludes. A reader who takes the cell as written reads a failed check. A reader who does not must judge all 78 lines again, with nothing that says which lines the work keeps.

The phase record claimed this departure (`trail/phases/phase-1.md:9`): the search prints kept lines, and `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* gives such a search a keep file `frame/keep-1.txt` that the frame has none of. That holds at `ca2395ed`: `frame/` holds `plan.md` alone. The orchestrator's fold in `ca2395ed` took the phase's other departure, on the section names (`frame/plan.md:30`), and left this one standing. The search itself can fail: at `0f038009` it printed 109 lines, the names the work took out among them.

The fix writes the keep file and points the cell at it. Run from the repository's top at the head the fix commits on, with the pattern copied from `frame/plan.md:8`:

```sh
git grep -i -w -E '<the pattern of frame/plan.md:8, copied whole>' -- . ':!agentory/threads/' | LC_ALL=C sort > agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/keep-1.txt
```

Then the *Verified by* cell of `frame/plan.md:16` reads:

```markdown
the `git grep` above, run without `-n` from the repository's top over `-- . ':!agentory/threads/'` and sorted under `LC_ALL=C sort`, prints exactly the lines `frame/keep-1.txt` holds: a CSS function or the text cursor, a code identifier, and an editor or a terminal a person opens a work item in, which `CLAUDE.md` *Framing and research* keeps; the test files that read the fixture pass; `node scripts/documents-check.mjs`
```

And the last sentence of `frame/plan.md:8` names the third kind beside the two it names:

```markdown
A hit that is a CSS function (`linear-gradient`), the text cursor or a code identifier is no product name, and a hit that names an editor or a terminal a person opens a work item in is a name the rule keeps; `frame/keep-1.txt` holds each such line.
```

The statements of the fact were listed with `git grep -n -F 'prints no product name' -- agentory/threads/1796477375-no-rule-says-another-product-is-never-named`, which printed `frame/plan.md:16` and `trail/phases/phase-1.md:9`. The phase record quotes the cell to record the departure and is no record a later step acts on, so the fix owes it nothing. The search is a sample under contract rules 12 and 19, since a sentence that states the claim in other words escapes it.

```iadd
verdict: fixed 26d1e5c4
answer: The orchestrator's fold `26d1e5c4` wrote `frame/keep-1.txt` (78 lines), pointed the *Verified by* cell of `frame/plan.md:16` at it and named the third kind of kept hit in `frame/plan.md:8`, each as the paste-ready fix gives it. This pass checked the keep file at its own head `19ffada6`: `git grep --no-color --no-line-number -i -w -E '<the pattern of frame/plan.md:8>' -- . ':!agentory/threads/' | LC_ALL=C sort | diff - agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/keep-1.txt` printed nothing and exited 0, after the fix of finding 2 as well, which changed no line the pattern matches. The same command against a copy of the keep file without its first line exited 1, and the search at `0f038009` printed 31 lines the keep file lacks, so the diff can fail. The finding's listing, `git grep -n -F 'prints no product name' -- agentory/threads/1796477375-no-rule-says-another-product-is-never-named`, run again at `19ffada6`, prints `trail/phases/phase-1.md:9` and this record's own lines 11, 20 and 42. Line 9 of the phase record states what phase 1 found at `451457b8`, its Status commit, where the frame had no keep file; HEAD now holds `frame/keep-1.txt`, and the sentence stays as the phase record's. This record's lines are the proofer's and quote the cell.
```

### 2. The judgment of the rule's reach reads the owner's rule narrower than its words, and the closing memo says the same reach is a question the frame never asks

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/plan.md:30`, `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/gaps.md:12-18`, `apps/desktop/measurements/suite-times.md:12`
evidence: read `CLAUDE.md:27`, `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/plan.md:30`, `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/gaps.md:12-18`, `apps/desktop/measurements/suite-times.md:12`, `docs/name.md:23`, `docs/iadd.md:47`, `docs/architecture.md` *Code runs the order, the orchestrator judges*; executed `ls agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/` at `ca2395ed`, which printed `plan.md` alone
```

Why it matters: `frame/plan.md` *Judgments of the run* is a record a later step acts on. The settle reads it, and the owner reads it as the reason the tree keeps names after this work. Its row at `frame/plan.md:30` judges that the rule reaches only "a product Owlery is compared with", "no other company's product that does Owlery's job". On that ground it keeps three kinds of names. The first is the name collisions that `docs/name.md:23`, `docs/name.ko.md`, `docs/iadd.md:47` and `docs/iadd.ko.md` record. The second is the three apps `apps/desktop/measurements/suite-times.md:12` names as the machine's state before a measurement. The third is the tools Owlery runs, opens or builds on.

The rule's words reach further than the judgment says. `CLAUDE.md:27` opens "No other product is named in this repository or its tracker." Its third sentence names the one exception: "A product Owlery runs or works with is named where that work needs it". The third kind is inside that exception. The first two kinds are not. The three apps of `suite-times.md:12` are neither compared with Owlery nor run by it. The collisions of `docs/name.md` belong to other companies or projects, and Owlery does not work with them. The judgment's grounds say the rule's second sentence "names what it describes: what another product does, and a comparison". That sentence says how a text describes another product. It does not narrow the first sentence, and nothing in the rule limits it to products that do Owlery's job. The owner's own words, "제품명(타사)", mean the products of other companies, and the judgment adds "that does Owlery's job" to them.

The two records also disagree on what happens next. `gaps.md:18` says "Whether the rule reaches the first two kinds is a question for the owner. The orchestrator writes it as a row of `frame/questions.md`." The work item holds no `frame/questions.md` at `ca2395ed`. The judgment at `frame/plan.md:30` instead decides the reach and says "the owner is told and may widen it", with no coordinate where the owner is told. A reader of the closing memo, the owner through the pull request's body among them, looks for a question that does not exist. And after the settle removes the work item's directory, the narrowing stands nowhere. The repository then holds a rule at `CLAUDE.md:27` that its own `docs/name.md` and `suite-times.md` break as the rule is written. Nothing tells the next agent that reads the rule which reading holds.

`docs/architecture.md` *Code runs the order, the orchestrator judges* lets the orchestrator decide under `agentic` in place of asking. It does not let a decision change what the owner's verbatim rule says. A question raised after the batch is recorded with its default and left for the person to reverse. So the fix has two parts.

First, the apps of `suite-times.md:12` need no name to say what the row says, which is that the machine was quiet. That row is rewritten by job, as the rule asks, and its kind leaves the question:

```markdown
| Each run | alone on the machine, with no other suite, build or agent's run beside it. Before the baseline the container runtime was off, and the web browser and a language-exchange app were closed |
```

Second, a name collision cannot be stated without the name. Whether the rule reaches a collision that `docs/name.md` records is the owner's word on the owner's own rule. The orchestrator writes it as the row `gaps.md:18` already promises, in a new `frame/questions.md` with its default:

```markdown
# Questions for the planner: 1796477375-no-rule-says-another-product-is-never-named

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does the rule at `CLAUDE.md` *Framing and research* reach the names a name search records as colliding with "owl" (`docs/name.md` *What to keep in mind*, `docs/iadd.md`)? Its first sentence reaches every other product, and its exception names only a product Owlery runs or works with | the owner | Reached: the collisions are described without the name, which states no collision a reader can check. Not reached: the rule gains a sentence that keeps a name a name search must state | Not reached: the names stay until the owner answers | open |
```

The header is the plugin's `templates/records/sdd-questions.md`. The judgment row's grounds at `frame/plan.md:30` then lose the sentence that the rule's second sentence narrows its reach. The row keeps the tools Owlery runs, opens or builds on under the exception, and points at the question for the collisions. `gaps.md:12-18` says the measurement's apps are now described by job, and that the collisions stand as the question of `frame/questions.md`.

The statements of the reach were read in `frame/plan.md:30`, `gaps.md:12-18` and `changelog.md:5`. The changelog states the rule's words and not the judgment, so it is no statement the fix owes.

```iadd
verdict: fixed 19ffada6
location: `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/changelog.md`, `agentory/threads/1796477375-no-rule-says-another-product-is-never-named/frame/questions.md`
answer: The frame's part is the orchestrator's fold `26d1e5c4`: the judgment row at `frame/plan.md:30` drops the narrowing and points at the question, and `frame/questions.md` Q1 asks the owner whether the rule reaches the name collisions, with the names kept until answered. This pass's commit `19ffada6` rewrites `apps/desktop/measurements/suite-times.md:12` by job as the paste-ready fix gives it ("the container runtime was off, and the web browser and a language-exchange app were closed"); the file has no Korean or other copy, and a `git grep -n -i` for the language-exchange app's name over `-- . ':!agentory/threads/'` printed only that line before the fix. It rewrites `gaps.md` `## Not done`: the collisions stand as `frame/questions.md` Q1, with an open row of `## Not verified` naming the owner and Q1; the measurement's apps are described by job; and the sentence promising a row of `frame/questions.md` is gone. It adds to `changelog.md` the bullet for `suite-times.md`, which the work now ships, and the rewrites of `docs/architecture.md:136` and `:292` that round 1's confirmations noted the fragment missed. The statements of the reach the finding listed, read again at `19ffada6`: `frame/plan.md:30` and `gaps.md` say the corrected reach, and `changelog.md` states the rule's words and no judgment. `trail/phases/phase-1.md:13` still says the names the census found are each one the rule keeps or one "the frame's scope does not reach", and that `gaps.md` `## Not done` lists them; it states what phase 1 found at `451457b8`, and HEAD holds the collisions as Q1 and the measurement's apps described by job. Runs at `19ffada6`: `node scripts/documents-check.mjs` exited 0 ("8 documents, each with its Korean twin"); the keep-file diff of finding 1 exited 0; `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/suite-times.md` named `apps/desktop/test/citations.test.ts`, and `caffeinate -s -i node scripts/test-in-electron.mjs test/citations.test.ts` in `apps/desktop` exited 0, 1 file and 15 cases passed. No case is new and nothing was mutated: the fixes are prose. Account of the read: at HEAD `19ffada6`, `agentic range agentory/threads/1796477375-no-rule-says-another-product-is-never-named --from ca2395ed --out /private/tmp/claude-501/s/176091547912/scratchpad/1796477375-no-rule-says-another-product-is-never-named/fix-1/range.txt --fix-pass` printed "agentic range: ca2395edff61db8e68f28fdbb716e4318e6be855..19ffada65c50b2ea59960e180517d1fa3524ca47", "wrote: …/fix-1/range.txt, 330 lines", "bytes: 50635 in the file, 45014 in its hunks, 5411 in its records", "bound: 40 lines, printed hunks cut at it: 0", and "not printed whole" for `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md`. The read reached line 330, the file's last. Lines 1-20, 95-159 and 276-330 were read whole. Lines 21-94, the keep file's 78 added lines, were read in place by the keep-file diff above, which compares each of them with the search's output. Lines 160-275, the round record's added lines, were read whole as the file `cat agentory/threads/1796477375-no-rule-says-another-product-is-never-named/trail/rounds/round-1.md` printed at `26d1e5c4`, whose copy of it is `3cb8be84`'s and which `19ffada6` leaves unchanged. Statements the read leaves standing: `trail/phases/phase-1.md:9` and `:13`, as above, the phase record's. `routing.md` *Why this way* still says the rewording spans "the role bundle's texts", which phase 1's hand-back named and the judgment row at `frame/plan.md:30` now answers; it is the orchestrator's to fold. A sample `git grep -n -i -E` for the three apps' names, as `suite-times.md:12` read before the fix, over `apps/desktop/measurements` printed nothing at `19ffada6`; a statement in other words of the same apps is outside it.
```

## Confirmations

What matched: `CLAUDE.md:27` holds the rule word for word as #888 quotes it, as a new bullet after the bullet opening "A comparison with another product inventories every surface" (`CLAUDE.md:26`). Executed: the issue's quoted bullet, taken from `gh issue view 888 --json body`, and the line of `CLAUDE.md` compared with `cmp`, which exited 0, each 680 bytes.

What matched: no text the repository tracks outside `agentory/threads/` names a product Owlery is compared with. Executed, at `ca2395ed`: the search of `frame/plan.md:8`, as finding 1 reports. Also a `git grep -n -i -w -E` over a list widened past the plan's with more than a hundred names. The list covered agent desktop apps, agent CLIs, agent editors, terminals, issue trackers, review bots, cloud workspaces and the Korean spellings of the plan's names. Also a search for the four removed front-page addresses, which printed nothing. And a census of every capitalised word of the tracked Markdown, JSON, YAML and HTML files, `pnpm-lock.yaml` and the images left out, against the system's English word list. Each name these printed is one the rule keeps. They are the editors and terminals of `apps/desktop/src/main/openers.ts`, agents and tools Owlery runs or weighed for its build (`docs/architecture.md:92`, `docs/architecture.md:485`, `docs/architecture.md:498-505`, `docs/product.md:222`), the fonts of `docs/design.md:526`, the registries of `docs/name.md`, or a name finding 2 raises. The widened list and the census are a sample under contract rule 12: a product name that is a lower-case dictionary word, or that the list lacks, escapes both. No commit message of the range names one either (`git log origin/release/v0.5.0..HEAD --format=%B` searched with the plan's list printed nothing). The work item's own `frame/plan.md:8` and `trail/phases/phase-1.md:13` name the products, as the search's pattern and its result; #888 sends the records under `agentory/threads/` to the settle, so they are no finding here.

What matched: each rewritten sentence in `docs/design.md`, `docs/architecture.md` and `docs/roadmap.md` still says what it said, and each Korean edition says the same. Read, by `git diff --word-diff` of each file against `0f038009`. In `docs/design.md` *What to avoid* (`docs/design.md:517-539`), each table row keeps what its page draws and what Owlery does not take, and each first cell describes the product by the job a person does there. The rows stay told apart: one runs agents side by side in worktrees, one hands tasks out and merges them, one is an issue tracker, one is an editor with an agent. Items 3, 5 and 7 and the closing paragraph refer to those rows by the same jobs. The removed knowledge is the four front-page addresses, which the rule takes out, and nothing the review of a window reads against. In `docs/architecture.md`, line 136 loses the other tool's version, which locates nothing once its name goes, and keeps the date it was read. Lines 292, 514, 527-528 and 649 keep each claim, and the bare citation of #707 is folded into "the tools #707 compared". `docs/roadmap.md:126` keeps the refusal of a 1.x number. Each Korean sentence of the same lines says the same thing. Executed: `node scripts/documents-check.mjs` exited 0 at `ca2395ed`.

What matched: the fixture's change keeps what its readers read. `apps/desktop/test/fixtures/claude-interrupted-turn.json` changes only the text of its first `steps` entry. Its readers read `events` and `log` alone: `apps/desktop/test/agent-events.test.ts:113` reads `log`, and `apps/desktop/test/interrupted-turn.ts:12` reads `events` and `log`. Read; `git grep -n interrupted-turn -- apps scripts docs` listed every reader. Executed: the file parses as JSON with the keys `claudeCode`, `recordedAt`, `steps`, `events` and `log`, and `test/agent-events.test.ts` passed through the launcher at `ca2395ed` (12 cases).

What matched: the role bundle holds no text that sends an agent to compare with another product, so the issue's second *Done when* item asks for no change there. Executed: `git grep -n -i -E 'another product|other product|competitor|rival|neighbou?r' -- apps/desktop/role-bundle` printed nothing, and the widened search above printed nothing in the bundle.

What matched: the third kind of names `gaps.md:16` lists, the tools Owlery runs on or weighed for its own build, stands inside the rule's exception, "A product Owlery runs or works with is named where that work needs it". Read `CLAUDE.md:27` and each coordinate the confirmation of the search above names.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.5.0." and exited 0, and the change touches no code file.

The changelog's second bullet (`changelog.md:6`) names the tools of #707 and the tool of the 1.x number as what `docs/architecture.md` and `docs/roadmap.md` rewrote, and leaves out `docs/architecture.md:136` and `docs/architecture.md:292`. A reader of the release notes does nothing different for it, so it is no finding.

Carried: nothing. This is round 1.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop app's whole suite, the repository-wide lint and the typecheck at this head; this round ran one test file and no broad run, by contract rule 2. The suite is `unverified` | `gaps.md:7` | the orchestrator, at the broad gate |
| The screenshot run that `docs/design.md`, a path of the `screenshots` entry of `Check inputs`, owes | `gaps.md:8` | the orchestrator |
| A product name that is a lower-case dictionary word, or that no list this round searched with holds, outside the sample the confirmations name | the tracked tree outside `agentory/threads/` | the inspector, reading the diff and the tree |

## Probes

| Command | Result |
|---|---|
| the `git grep -n -i -w -E` of `frame/plan.md:8`, over `-- . ':!agentory/threads/'`, at `ca2395ed` and at `0f038009` | exit 0 both; 78 lines in 19 files at the head, 109 at the base |
| `cmp` of the rule quoted in #888 and the bullet at `CLAUDE.md:27` | exit 0, 680 bytes each |
| `node scripts/documents-check.mjs` at `ca2395ed` | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0, named no file |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/agent-events.test.ts` in `apps/desktop` at `ca2395ed` | exit 0, 1 file and 12 cases passed |
| the widened `git grep -n -i -w -E` and the census of capitalised words outside `agentory/threads/` | each name printed is one the rule keeps or one finding 2 raises |
