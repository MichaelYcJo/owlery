# Review round 2: 1795962752-the-daemon-reruns-only-what-a-change-touched

```iadd
target: 1a8e76fe, fixes 2e61ef16..1a8e76fe
```

A verifying round over round 1's fixes. The range `2e61ef16..1a8e76fe` holds the framer's fold `b2e80f9e`, the plan note `96903dbc`, the fix commits `12d8894c` and `b0469567`, the close blocks `e1080086` and the orchestrator's drop of the empty row of `frame/plan.md` *Judgments of the run* (`1a8e76fe`). It holds no merge of the base. The code this round reviewed is what those commits changed in `CLAUDE.md`, `apps/desktop/role-bundle/agents/inspector.md`, `apps/desktop/src/daemon/chain.ts`, `apps/desktop/test/pr-check.test.ts` and `pr-check/skills/code-review/scripts/chain_check.py`. The records step 3 names were read whole at `1a8e76fe`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`, then both phase records and `trail/rounds/round-1.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English.

The base has moved since the branch's last merge, `759ba148`: `origin/release/v0.3.0` stands at `23c32bdd`, with `63cd559b` (#478, issue #463) and `23c32bdd` (#480, issue #460). The branch has not merged them, so this round held the work against its own tree. Of the files those two commits change outside `agentory/threads/`, this work also changes `apps/desktop/test/role-bundle.test.ts` alone. #478 adds a pin of `agents/orchestrator.md` there, in a block this work does not touch, and `git merge-tree --write-tree 1a8e76fe 23c32bdd` exits 0. #480 changes `role-grants.ts`, `daemon.test.ts` and `role-session.test.ts`, none of which this work changes. #480's design changes `docs/architecture.md` *Agent adapters* alone, which no record of this work cites, and #478 commits no design.

Carried from round 1 and not established again: its Probes row 1, which showed git 2.54.0 taking each exclusion form in every call the two readers make; its Probes row 3, the reading of every `section:` and `from:` line against the policy documents and #454's design (rows 1 and 6 below re-ran the part the fold changed); and the coordinates of `chain.ts#standingOf`, `chain_check.py#follows` and `#since_run`, each opened at the line round 1 named. The fix pass's account was read as a claim, and each claim's answer stands beside the finding it closes.

## Findings

### 1. Q1's default says its answer changes no gate a reader owes, while under (b) the check owes a run that the daemon does not

```iadd
severity: should
location: `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/questions.md:14`
evidence: executed `python3 -I test_tmp_refused_default.py <clone> <work dir>` (Probes row 1) and `git grep -n -F "changes no gate"` at `1a8e76fe`; read `pr-check/skills/code-review/scripts/chain_check.py:1866-1870`, `pr-check/skills/code-review/scripts/chain_check.py:1902-1909`, `pr-check/skills/code-review/scripts/chain_check.py:1078-1097`, `agentory/config.json:11-13`, `apps/desktop/src/daemon/chain.ts:788-797`
regression: round-1#3
```

Why it matters: the unit is the Default cell of Q1, which the fold at `b2e80f9e` rewrote for round 1's finding 3. It now ends "(a) for what the readers pass, with (b)'s fallback in the check either way, so the answer changes no gate a reader owes." `frame/plan.md` row A9 and `frame/design.md` *Data & interfaces* say a declaration git refuses costs a run and never skips one. The fold wrote the fallback that keeps that true, then added a claim that the fallback gives the same gates under (a) and (b), which holds only for a repository that declares nothing.

Owlery's own declaration, `[":(exclude)agentory/threads/"]` (`agentory/config.json:11-13`), is a list of exclusions alone. Under (b) the runner's git refuses it, and `gate_input_read` falls to the default, which git refuses too, so the pathspecs are None (`chain_check.py:1902-1909`). Probes row 1 shows this: under the refusing git, the history with Owlery's declaration reads `specs=None` with one notice. `follows` and `since_run` then leave out only the work item's own directory (`chain_check.py:1092-1095`, `:1868-1870`). So a path under another work item's `agentory/threads/<other>/` that changed after the gate's run refuses the check's gate arm. On a git that takes the list, the declaration leaves that path out. The daemon runs on the person's git, where the list reads, and its `sinceGate` leaves the path out too (`chain.ts:788-797`). So under (b) the check owes a run the daemon does not. A merge of the base that brought only another work item's records would then leave the pull request's check red while the daemon owes nothing. The answer to Q1 does change the gates the check owes, and the person who reads the measurement's result needs to know that. The search for "changes no gate" printed this cell alone. It is a sample, since the same claim in other words escapes it. `frame/design.md:82` ("costs a run and never skips one, on any git") stays true of each reader taken alone, and the fix leaves it as written.

```markdown
| (a) for what the readers pass, with (b)'s fallback in the check either way, so the answer changes no code of either reader. Under (b) it changes what the check reads of a declaration of exclusions alone, Owlery's own among them: the check then reads every path outside the work item's directory, so a change after the gate's run under another work item's directory refuses its gate arm where the daemon, on a git that takes the list, owes no run. The first pull request after this work's merge whose check runs on the runner answers it: under (b) the check names a declared list of exclusions alone as one git refuses, and reads the default as its gate arm read before `Check inputs` | open |
```

```iadd
verdict: fixed 8562eaa4
answer: The framer's fold at 8562eaa4 rewrites Q1's Default cell so it no longer claims that the answer changes no gate a reader owes. The same fold narrows the claim that the two readers cannot match a path differently to "wherever their gits take the list", in both editions of the `add` of `frame/design.md` `## Rule changes` and in `frame/plan.md` row A1. c8e177a0 narrows the same claim at `changelog.md:7`, which now reads "so the two match a path alike wherever their gits take the list". I read `changelog.md` and `gaps.md` whole for any other statement of it and found none to narrow. `changelog.md:9` already says that the check reads the default by path where git refuses it and that the daemon's chain stops, and that a doubled key reads differently in the two readers. `changelog.md:11` ("reads the same input") names the declaration both readers read, and line 9 qualifies it. `gaps.md:14` states the readers' difference on a doubled key. That read is a sample on the wording of the claim. No test ran: the change is text in the work item's records alone.
location: `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/changelog.md:7`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `frame/design.md:177-196` adds the four operations of the fix, after the operation that changes *Records are committed to the repository*. Each `from:` line at `:180`, `:185`, `:190` and `:195` stands once in the file its `file:` line names (`grep -c -F`, executed, Probes row 2). Each named section stands as a heading: `docs/architecture.md:267`, `docs/architecture.ko.md:267`, `docs/product.md:85` and `docs/product.ko.md:85` (read). The four searches of round 1's `evidence:` line, run again at `1a8e76fe`, print the four policy lines, those `from:` lines and round 1's own lines, and nothing else. Each `to:` states *Scope* item 4's commit (read).

```iadd
confirms: round-1#2
```
What holds: `apps/desktop/role-bundle/agents/inspector.md:5-6`, `chain_check.py:1987-1988` (`NO_VERDICT_BLOCK`), `chain_check.py:2019-2020` and `chain.ts:93-96` (`CLOSING_RECORDS`' docstring) carry the fix's words, and `pr-check.test.ts:1254` and `:1265` pin the two texts of the check (read). `git grep -n -F "broad gate has passed on the"` and `git grep -n -F "may change with the gate still holding"` at `1a8e76fe` print round 1's lines alone (executed). A wider search, for "gate has passed", "gate passed on the", "passed on the branch", "gate's commit may" and "the commit the gate passed on" over every tracked path outside `agentory/threads/`, printed the two case comments round 1 named in its prose, the sentences `## Rule changes` rewrites, and sentences that already state the new rule (`inspector.md:155`, the core skill's row at `:106`) (executed, a sample). The claims of the fix pass hold as read. First, no case pins the inspector's `description`: `git grep` for "audits every party", "independent guarantor", "newest run holds at the branch" and "review rounds settle and" over `apps/desktop/test` and `apps/desktop/src` prints the two `pr-check.test.ts` pins alone (executed). Second, `role-bundle.test.ts` did not run. By reading, no pin of it meets the rewritten `description`: the `daemon`-without-`pane` paragraph scan at `role-bundle.test.ts:196-203` finds no `daemon` in it, and no `not.toContain` names its words. The file stays `unverified` (`## Not judged`). The `description` is not among the sentences *Scope* item 7 asks the bundle's pins to hold, so its missing pin is a gap of a case outside the frame and no finding (`skills/code-review/SKILL.md` *The record*). `trail/phases/phase-1.md:17` stays as phase 1's record of its commit, as the close says.

```iadd
confirms: round-1#3
```
What holds: `gate_input_read` asks git of every list it reads, the default among them (`chain_check.py:1902-1909`). Where git refuses the default, it returns None as the pathspecs. `follows` reads None by the work item's prefix (`:1092-1095`). `since_run` reads None as a diff with no pathspec and leaves out each path under the work item's directory (`:1866-1870`). Its `config.json` comparison keeps a positive pathspec, which a git that refuses exclusions alone still takes (`:1871`). The arm therefore costs a run where git refuses the exclusions-only default and never skips one, as `frame/plan.md` row A9 and `frame/questions.md` Q1 option (b) ask. Probes row 1 executed this at `1a8e76fe` under a stand-in git that refuses every list of exclusions alone, the form the new case's stand-in takes. With no declaration, a source file's commit after the run is found (`follows=('after', 'x')`) and a `decisions.md` commit leaves the arm holding (`follows=None`, `since_run=None`). With Owlery's declaration, the same two answers come back with the notice. Under the real git the same histories give the same answers through the pathspecs. A positive declaration (`["x"]`) is asked of git once and kept. The probe's base-merge rows passed a base older than the merge, so `follows` counted the base's commit and `since_run` was not reached. `since_run`'s None branch was read, not executed. The new case at `apps/desktop/test/pr-check.test.ts:1017` holds the three rows the close names, and its stand-in refuses as Q1 (b) supposes (read). Its red against `c1f017b5` and the two `agentic mutate` runs are the fix pass's claims, which this round did not run (`## Not judged`). `changelog.md:9` and `frame/design.md:82` say what the code does where git refuses the default (read). Finding 1 above is the defect the fold's sentence in Q1 carries.

```iadd
confirms: round-1#4
```
What holds: `gate_input_read` returns `(pathspecs, declared, unread)`, and `broad_gate` picks "names" where `declared` holds, "names none" where no declaration stands and "does not read" where one stands unread or refused (`chain_check.py:1953-1962`). Its only caller is `broad_gate` (`grep -rn "gate_input_read"`, executed). `UNREAD_INPUT` is pinned by the row "a declaration that does not read, and a commit of a source file (S6)", by the row "a declaration git refuses, and a commit of a source file (S6)" (`pr-check.test.ts:996-997`) and by the third row of the new case (read). Probes row 1 shows `unread` set for Owlery's declaration under the refusing git and None with no declaration, which picks the clause the case expects (executed). `changelog.md:11` names the three clauses (read).

```iadd
confirms: round-1#5
```
What holds: `frame/design.md:100` and `:115` end at "... cannot match a path differently" and "... 맞춰 볼 수 없습니다", and `CLAUDE.md:20` ends its broad-gate sentence at "and that file itself", with the Change cell of `changelog.md:20` matching it (read). The chain check run before this record was written prints no notice at a line of `frame/design.md` (Probes row 3, executed), where at `c1f017b5` it printed the notice round 1 quoted. `git grep -n -F "each ask git which paths changed"` prints round 1's lines alone (executed). `trail/phases/phase-2.md:15` still says the bullet names that "both the daemon and the check ask git". That sentence is phase 2's account of what `a1dbbf7c` wrote, and it held at the commit `frame/plan.md`'s phase 2 row closes on (`0518daa4`). It states no present state of the tree, so it is no finding, as the fix pass claimed.

```iadd
confirms: round-1#6
```
What holds: the `to:` lines at `frame/design.md:201`, `:206`, `:211` and `:216` cite the row of a merge in *How Owlery runs IADD* and its Korean twin, and each `from:` line at `:200`, `:205`, `:210` and `:215` stands in #454's unsettled design (`agentory/threads/1795946109-a-base-merge-keeps-the-inspection/frame/design.md`), which the settle writes first (`grep -rln -F`, executed, Probes row 2). `grep -n -F "changed a path of the gate's input"` over `frame/design.md` prints `:161` alone (executed). The chain check prints neither of the two notices round 1 quoted (Probes row 3, executed).

```iadd
confirms: round-1#7
```
What holds: `changelog.md:9` ends "the check reads it as not read, prints its notice and takes the wider input, and the daemon keeps the last value", and `gaps.md:14` reads "The check reads it as not read and takes the wider default input, with the sentence `pr-check/lib/config.py#doubled_row` gives every key written twice" (read). `config.py#gate_input` answers a doubled key with the default and the `doubled_row` sentence (`pr-check/lib/config.py:633`, `:643`), which `gate_input_read` prints as a notice (`chain_check.py:1910-1918`) (read). The diff of `gaps.md` over the range changes the *Not done* paragraph alone, and no row of `## Not verified` left (executed, `git diff c1f017b5 1a8e76fe -- .../gaps.md`).

What matched: `pr.md` quotes *Scope* items 1, 3, 4, 6 and 8 and the title's row of `frame/plan.md` *Judgments of the run* word for word. After `1a8e76fe` dropped the empty template row, that row is row 2 (`frame/plan.md:75`), the row `pr.md:8` names. Read.

What matched: the labels the fix pass handed over are honest. The suite and the typecheck stay `unverified` in `gaps.md:7-9`, named to the orchestrator's broad gate. The fix pass changed `inspector.md`, which `role-bundle.test.ts` reads, and that file stays under the built-app row of `gaps.md:7`. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of every package and the documents' leg at `1a8e76fe`: `unverified` | `node scripts/gate.mjs` | the orchestrator, by the broad gate |
| `apps/desktop/test/role-bundle.test.ts` run as cases after `12d8894c` rewrote the inspector's `description`, and the S10 pins of phase 1: `unverified` | `gaps.md:7` | the orchestrator, by the broad gate |
| `apps/desktop/test/pr-check.test.ts`, a `pty` file, which the fix pass says ran whole after `b0469567` with 35 cases passing; this round ran no case of it | `apps/desktop/test/pr-check.test.ts:1017` | the orchestrator, by the broad gate |
| The fix pass's red runs of the new case and of the S6 rows against `c1f017b5`, and its `agentic mutate` runs of `specs = None`, of the `under` guard and of the clause choice | `trail/rounds/round-1.md` findings 3 and 4, their close blocks | the inspector, where it re-runs a claim |
| Whether the git of GitHub's `ubuntu-latest` runner takes a list of pathspecs that holds exclusions alone | `frame/questions.md` Q1, `gaps.md:10` | a measurement: the run log of the first pull request's `inspection` check after this work merges |

## Probes

| Command | Result |
|---|---|
| `python3 -I test_tmp_refused_default.py <clone> <work dir>`, in the round's scratch directory under the shared lock, against the clone at `1a8e76fe` | Seven histories ran under the real git, then under a stand-in git that exits 128 for every list after `--` made of exclusions alone. Under the real git each declaration was read as written. Under the refusing git, no declaration and Owlery's `[":(exclude)agentory/threads/"]` each gave `specs=None`, and the latter one notice. A source file's commit was found by `follows` in both, a `decisions.md` commit left `follows` and `since_run` at None in both, and `["x"]` stayed declared. The base-merge rows passed the pre-merge base, so `follows` found the base's commit there |
| `grep -c -F` of each `from:` line at `frame/design.md:180-215` in the file its `file:` line names, then `grep -rln -F` of the four not found over the other designs under `agentory/threads/` | lines 180, 185, 190 and 195 each stand once in their document; 200, 205, 210 and 215 stand in #454's design alone |
| `python3 skills/code-review/scripts/chain_check.py --baseline 23c32bdd --root <the branch worktree> --worktree` (the plugin's script), before this record was written | exit 0, with no pull request; round 1's findings 2, 3, 4, 5 and 7 owed a verifying round, the last record's `target:` behind HEAD, and no gate record and no inspection, as owed at this step; no notice at a line of `frame/design.md` |
| `git merge-tree --write-tree 1a8e76fe 23c32bdd` in the clone | exit 0: the branch and the moved base merge with no conflict |
