# Design: 1798715304-what-owlery-reads-is-read-as-it-is-written

The tree as read at `ae2677538994053b57f936d803ceeafbc6b9350e`. What #2237 adds was read on 2027-01-01 at `a4c6f201b`, where phase 2 is built, and what #2236 adds at `7fef113a0`, where phase 1 is.

## Scope

Six issues, each merged on its own. The last two came out of the reviews of phases 1 and 2. In each, Owlery reads something a person or an agent wrote and gives up, or goes on wrongly, where it is written in a way it did not expect.

**#2099, the login shell**

1. **One module says how a line is handed to the person's login shell**: `apps/desktop/src/daemon/login-shell.ts`. The lookup of `claude`, the read of the shell's `PATH`, a Claude Code pane, a setup's pane and a ready worktree's setup take it from there (H1). They are the five places the search of R1 finds that write such a line themselves today. The pane that opens the shell alone, with no line, stays as it is.
2. **A shell Owlery does not know as a POSIX shell gets the line through `/bin/sh`**, which that shell starts once it has read its own configuration. fish, nushell and elvish are such shells. S1, S3.
3. **tcsh and csh are started as login shells by their name**, since they refuse the option `-l`. S2.
4. **What the lookup says of a failure is which kind of thing the shell answered** (H2), and no text that may hold a key. S4 to S6. A shell that gave no `PATH` is no longer read as one that has no `gh`. S7.
5. **An alias that names the file of `claude` is read as that file**, by a role session's lookup and by a Claude Code pane. An earlier local install of Claude Code wrote such an alias into the shell's file. S33, S34. What a shell answers for `claude` is read in `apps/desktop/src/daemon/claude-in-shell.ts`, and nothing the shell answers is run to find out more.

**#2104, a record's prose**

6. **The records' reader reads a well-formed block whatever prose stands above it, by one rule (H3), in the daemon and in the pull request check's port.** S8 to S13. The rule stands in a module of its own on each side, `apps/desktop/src/daemon/record-lines.ts` and `pr-check/lib/record_lines.py`. Every reader of blocks goes through `record-blocks.ts` or `fields.py` and so takes the rule: the round's record, the inspection, the broad gate's runs, the closing memo, decisions, comment batches, gate failures, merges, the issue's record, prerequisites, a routing's `route` block, left steps and, on the check's side, the chain check, the first part of the body and the left steps.
7. **The headings of a round's record are found by the same rule**, so a finding and its block are never placed by two readings.

Out of #2104: the walk that readers of tables use (`markdown-walk.ts`, `blocks.py`). It refuses no record: on a line it is not sure of, its readers fall back to their own reading. Also out: AgenticSeal's reader, which is not this repository's.

**#2080, the branches a person merges**

8. **A Save that sets patterns no branch matches now says so, with each pattern**, and stores them all the same (H4). S14 to S17. The judgment and the sentence stand in `apps/desktop/src/shared/idle-merge-patterns.ts`, which the daemon reads at a Save and the window as the settings open.
9. **The settings name such a pattern each time they open, as a state and not as a fault** (H9): a pattern stored before this work, and one whose last branch went later. S35, S36.

**#2082, the base of a work item**

10. **The stored base follows a rename of the branch it names** where Owlery made the rename, where Owlery followed one, and where git's own log tells of one. S18 to S20. What became of a base is judged in `apps/desktop/src/daemon/base-follow.ts`.
11. **A round's record that names the base by an earlier name is read against the stored base**, and a pane's chain command asks the daemon for the base in place of the one its environment holds (H5, H6). S21, S22.
12. **The pull request opens against the name GitHub holds the base under.** Owlery asks GitHub right before the opening. S23, S24. The ask stands in `apps/desktop/src/daemon/base-on-github.ts`.
13. **A merge a person gave to Owlery goes on where GitHub renamed the base, and stays the person's where a pattern of theirs matches the new name or an earlier one.** S25, S26.
14. **Where Owlery cannot tell the new name, the work item's view says that the base is gone and offers "Change the base…"** (H7, H8). S27 to S31. The decision whether a change is taken stands in `apps/desktop/src/daemon/base-change.ts`, and the dialog in `apps/desktop/src/renderer/base-dialog.ts`.

**#2237, a review, an inspection or a plan read otherwise than it was meant**

The four places have no one cause, so no one change ends them (`grounding.md` F32). The third and the fourth stand in one reader, which takes an inspection as one text of blocks and not as runs one after another, and one new module answers both in place of two fixes (F33 to F35). The first and the second are each a change of a reader that stands.

15. **A block in HTML that shows its text as written is refused at its line** (H3). S37. The rule stays in `apps/desktop/src/daemon/record-lines.ts` and `pr-check/lib/record_lines.py`.
16. **A plan's block that names work and that the records' reader refuses, since it may be the plan's own, stops the plan.** S38. `apps/desktop/src/daemon/prerequisites-record.ts` passes that refusal on, and no longer lets the reader of answers overrule it.
17. **An inspection is read run by run, and a run that a comment may hold is refused** (H10). S39, S46, S47. The reading stands in `apps/desktop/src/daemon/inspection-runs.ts` and `pr-check/lib/inspection_runs.py`, a module of its own on each side, and each reader of an inspection goes through it.
18. **An inspection whose newest section holds no verdict that reads is not cleared**, and the sentence names the section (H10). S40, S41.

Out of #2237: an example in `<details>` or `<div>`, which the issue has read as the record's own. Also out: a reading of a round's record finding by finding.

**#2236, a login shell that leaves the person with no way on**

19. **A shell that outlives SIGKILL is given up, and no second one is started while it stands** (H11). S42, S43. It stays in `apps/desktop/src/daemon/login-shell.ts`.
20. **The sentence on a refused line says what to look for where its command prints `ok`** (H12). S44. It stays in `apps/desktop/src/daemon/claude-in-shell.ts`.

What Owlery reads of the base before each act, once the work is built:

| Act | What is read right before it |
|---|---|
| A rename of a branch, in the window or followed | Every work item of the repository whose stored base is the old local name. The new name is written to them in the write that stores the branch |
| A read of the branches that finds no ref of the stored base | A local name: git's log of renames. A remote's branch: GitHub. After two such reads in a row that tell of nothing, neither is asked again until the base stands or changes |
| A start of the chain, a round, a gate | The stored base, and round 1's record, whose earlier name reads as the stored base |
| A merge of the base into the branch | As today. Where the fetch of a remote's base fails, GitHub is asked whether that branch was renamed |
| The opening of a pull request | The stored base, then GitHub's name for it |
| A merge of the pull request | The stored base, the base GitHub gives the pull request, and where the two differ, whether GitHub renamed the first to the second. Then the person's patterns, against the name on GitHub and each earlier name |

**Out.** A base is not followed where it is the branch of a release that Owlery holds open: the release is found by that name, and a work item whose base left it would no longer hold the release's close back. The view says that the base is gone, as in item 14. A base is changed by a person only where it is gone.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| #2099: "the names Owlery asks for, as with zsh and bash" | A name that fish holds and does not export | Nothing is read from fish at all. A run of the lookup's line in fish 4.10.0 ended with 127 and printed no marked line | The name reads as not set. An exported one is read | `/bin/sh` sees what the shell exports. A program the person starts from fish does not see the name either | A line in fish's own language beside the POSIX one, kept in step with it | `deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; nothing is read from fish at the base, and an unexported name reaches no program there either` |
| #2099: "no role session starts where the person's login shell is" one of another kind | elvish, which reads no `rc.elv` for a line given by `-c` | The marked lines are printed as literal text. A run in elvish 0.21 showed it | The answer is read, with the `PATH` the daemon was started with. `claude` is found where it stands on that `PATH`, and otherwise S4 holds | elvish itself reads no configuration there, so a `PATH` set in `rc.elv` is not to be had by a line | A line in elvish's language that loads `rc.elv` first | `deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; no session starts from elvish at the base, and one starts now wherever the daemon's own PATH holds claude, with S4's sentence elsewhere` |
| #2104: "whatever Markdown the prose above them holds" | A line that opens with `<!--` above a block, and a `-->` below the block | The reader refuses each line that begins with `<!--`. `apps/desktop/src/daemon/record-blocks.ts`: "a record carries no HTML comment" | The block is refused at its opener's line, and the sentence names the comment | Whether the comment takes the block out is not to be told, and a finding dropped in silence costs more than a refusal that names its line | A guess at what the writer meant | `deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; both refuse the block, and the sentence now names the comment to take out` |
| #2104: "whatever Markdown the prose above them holds" | A block inside a prose fence of three backticks that shows it as an example | The block is passed over in silence, since Markdown shows its lines as text. `apps/desktop/src/daemon/record-blocks.ts`: "outside every other fence" | The block is refused at its opener's line, and the sentence says to quote an example with four backticks | The same lines come of a prose fence that was left open above a real block, whose loss nobody would be told of | A guess at what the writer meant | `deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; no block is read in either, a refusal with its line takes the place of a silence, and F12 found no record that holds one` |
| #2080: "a pattern that matches no branch of the repository now" | A branch GitHub holds and the person's clone has not fetched | The Save says nothing of any pattern. `apps/desktop/src/daemon/repository-settings.ts`: "unread.length > 0" is the one ground it refuses on beside the form | The pattern is told as matching no branch this clone holds, though GitHub holds one. It is stored and holds the merge | A Save would wait on a remote and fail with it | A listing of the remote's branches at each Save | `deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; the pattern is stored and holds the merge as at the base, and the sentence speaks of the branches this clone holds, which is true` |
| #2082: "a work item based on a branch that was renamed" | Another branch has taken the old name since, in the clone or on GitHub | The work item reads against the other branch of that name. `apps/desktop/src/daemon/worktree-bases.ts`: "the local branch of that name where one exists" | The same, where the rename was made outside Owlery. After a rename in the window the base has followed already | A name that stands is what the person's git reads too, and GitHub gives no redirect once the name is taken again | A record of the commit each base last stood at, and a judgment whether the branch is another | `deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; the work item reads the branch of that name in both, as the person's own git does` |
| #2082: "Where the base was renamed on GitHub too" | GitHub renamed the branch and the clone still holds the old remote-tracking ref | The count is read against the old ref, with no word. `apps/desktop/src/shared/protocol-work-item.ts`: "A remote's branch is counted as the person's clone holds it, so the count moves at a fetch" | The same until Owlery asks GitHub, which is at the opening, at a merge, at a failed fetch of the base, or once the ref is gone | A question to GitHub at every read of every work item's branch costs calls of the person's limit for a rare event | A read of each base on GitHub beside the pull request's read | `deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; the count reads the old ref in both, and GitHub is asked before each act that a wrong name would harm` |
| #2237, place 3: "a newer verdict that is misspelt leaves the older `cleared` standing" | A verdict taken back in words alone below the last block, as "Withheld after all: the case is absent.", with no heading of the second level and no line that opens with `Verdict:` | The older `cleared` stands with no word. A run of the check's reader at `a4c6f201b` on such a text gave one verdict and no refusal | The same | Whether a sentence takes a verdict back is its meaning, which no reader of the form tells. Any line below the last verdict would have to be refused | A refusal of every line of text below the last verdict | `deferred #2006` |
| #2237, place 4: "stops later inspections" | The same state in `trail/gate.md`: the notes of one run leave an HTML comment open, and the notes of a later run hold `-->` | The later run is not written, and the chain stops with the line of the older one. A run of the check's reader at `a4c6f201b` refused the older run's block at its line | The same | The issue names inspections. A run of the gate has no heading of its own to part the text by, and no text of the history holds the state | A heading above each run Owlery writes, and the reading of item 17 for this file | `deferred #2006` |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 fish | The login shell is fish, and its configuration sets `PATH`, `CLAUDE_CONFIG_DIR` and names of the credentials, and prints a line. The lookup gives the path of `claude`, fish's `PATH` and each exported name, and a role session starts | A run with a real fish (`plan.md` phase 1), and a case whose stand-in shell refuses `${` as fish does |
| S2 tcsh and csh | The login shell is `/bin/tcsh` or `/bin/csh`. The lookup answers as in S1, with what `.login` and `.tcshrc` set. A Claude Code pane and a setup's pane start. At the base each of them ends with ``Unknown option: `-l'`` | A case that runs the Mac's own `/bin/tcsh` with a home of its own |
| S3 A pane's line in another shell | The login shell is fish or nushell. The line of a Claude Code pane, whose words hold quotes, apostrophes and line ends, reaches `claude` unchanged, and `claude` takes the pane's process | A case that reads the line's words back through `/bin/sh`, and the run of phase 1 |
| S4 No `claude` | The shell answers and names no `claude`. The person reads "claude was not found by the login shell (…)", as today | The cases of `apps/desktop/test/claude-adapter.test.ts` that hold it now |
| S5 A function, or an alias that is more than a path | The shell answers `claude` with a function, with an alias of more than a path such as one with options or a variable before it, or with an alias whose file is not there. No session starts, also where a `claude` stands on `PATH`. The sentence is H2's | A case for each of the three, one of them with a `claude` on `PATH`. At the base the lookup fails with "claude was not found by the login shell", which `apps/desktop/src/daemon/adapters/claude.ts` says |
| S6 A shell that refuses the line | The shell prints no marked line. The sentence says that the shell could not run what Owlery asked, how it ended, and which command shows the person why, and does not say that `claude` is missing. It holds nothing the shell printed. A shell that does not end is told as today, also where it ignores the signal a program is asked to end with, and is ended with the programs of its process group. A program that left the group goes on | A case with a shell that prints an error and exits with 127, and one that prints nothing. The next lookup asks again, as today: at the base, `apps/desktop/src/daemon/adapters/claude.ts`: "a lookup that failed is asked again" |
| S7 No `PATH` from the shell | The shell gives no marked `PATH`, or gives the text `$PATH` itself as nushell does at the base. No literal is taken as a `PATH`. Where no `gh` is found then, the sentence says that the shell gave no `PATH`, and not that `gh` is not installed. The shell is asked again at the first read a minute after that answer | Cases of `apps/desktop/test/login-shell.test.ts` and of the sentence |
| S8 HTML above a block | A round's record, or an inspection's section, holds a line of HTML, a `<placeholder>`, a closed `<details>` or an open `<div>` above a block. Every block is read, and no line is refused | Cases that give one table of texts to both readers. Each is red at the base |
| S9 Fences above a block | A quoted fence (`> ` and three backticks), a fence in a list, an indented one, a fence of prose that closes, or a comment stands above a block and holds none. Every block is read. A block below a fence that Markdown still has open, of whatever length or character, is S11's | The same table |
| S10 A quotation | A block stands in a closed fence of four or more backticks or of tildes that opens at the line's start and has nothing odd about it, or behind `>`. It is no block of the record, and nothing is refused | The same table |
| S11 A record that cannot be read | One of H3's refusals holds. The record fails, and the sentence names the opener's line, or the line of a fence that never closes, and what to change. It fails as it is handed over, before a fix pass or another inspection is paid for. Where the record stands at the branch's head, the sentence says to mend it and commit it. The blocks around it are read as before, so no other finding is told as missing | The same table, and a case of a round whose second finding is refused |
| S12 A record written before | Each record this repository's history holds reads with the same blocks as before | `grounding.md` F12 gives the run at the base's readers. Phase 2 takes it again with the built ones |
| S13 An older check | A connected repository's check, pinned to an earlier release, or an earlier daemon reads a record that only the new rule takes. It refuses the record with its line, as today, until its pin moves | A text of `docs/aicd.md`, read by review |
| S14 A pattern that matches nothing | The person saves `relase/*` in "Branches you merge", and the clone holds `release/1.4`. The settings are saved and stay open, and name the pattern, that it matches no branch now, and that Owlery can merge into a branch it was meant for | A case of the daemon and one of the settings |
| S15 A branch still to come | As S14, for `release/2.*` before that branch exists. The sentence says the line can stay, and the pattern holds a merge once the branch stands | A case that saves, makes the branch and reads the merge held |
| S16 Patterns that match | Each pattern matches a local branch, a remote's branch by its name without the remote, or is `~DEFAULT_BRANCH` while the repository has a default branch or none could be read. The dialog closes, as today | A case for each |
| S17 Both words, and a failed read | The Save sets patterns of both fields with an idle line in each: one answer holds both sentences. Where git gives no branches, the settings are saved and the sentence says that Owlery could not tell. A later Save during the read leaves the earlier one's sentence unsaid, as #2036's does | Cases of the daemon |
| S18 A base renamed in the window | B is based on A's branch. The person renames A with its branch. B's distance, changes and chain read against the new name at the next read, without a restart. B may be archived, or its session may work | A case of the daemon with two work items, red at the base |
| S19 A base renamed in git, that is a work item's branch | As S18 after `git branch -m`, once Owlery follows A's rename. The daemon ends between the two reads: the next start follows it | A case that restarts the daemon |
| S20 A base renamed in git, that is no work item's branch | The log of one standing branch tells of the rename, and that branch holds the commit B started from. B follows it. With two such branches, or none, nothing is stored and S27 holds | Cases of `base-follow.ts` on a repository each builds |
| S21 The rounds go on | Round 1's record names the old base. Later rounds, the gate, the inspection's reading and the pull request stage read against the stored one, and no record is rewritten | A case that renames after round 1, with a base name the `target:` line takes and one it does not |
| S22 An open pane | A pane was opened before the rename. Its chain command reads against the new name with no restart of the pane. With no daemon, or one of an earlier build, it reads `OWLERY_BASE` as today | Cases of the chain command with a socket and without |
| S23 The opening, base pushed under another name | B's base is a local branch whose name on GitHub is another, as after a rename in the clone alone. The pull request opens against the name on GitHub | A case with a stand-in `gh`, and the run of phase 5 |
| S24 The opening, base renamed on GitHub | GitHub answers the old name with the new one. The pull request opens against the new name, and the stored base takes it once the clone holds that branch. Where GitHub holds no such branch, nothing is pushed or opened, and the refusal says that GitHub holds no branch of the base's name. From phase 6 on the view offers S27's change there too. Where GitHub does not answer, the opening goes on with the stored name and fails or not as today | Cases for each |
| S25 A merge after a rename on GitHub | A person gave Owlery the merge into `a`. GitHub renamed `a` to `b` and moved the pull request. Owlery merges into `b`. Where the pull request's base is another branch for any other reason, the merge is held as today | Cases of the merge, for the rename and for a pull request that a person pointed elsewhere |
| S26 A branch the person keeps | As S25, where a pattern of "Branches you merge" matches `b`, or matched `a`. The merge is held with today's sentence, which names the pattern | A case for each of the two |
| S27 A base that is gone | No ref and no rename tells the base, as after its branch merged and was deleted. After two reads the view says that the base is gone, under which name it was, that the work is read against the commit it started from, and offers "Change the base…". An archived work item, one whose pull request merged and one whose chain runs say nothing | A case of the daemon, of the view and of the built app |
| S28 The person names another base | The dialog lists the repository's branches as the "New work item" form does. It opens on the base of the work item whose branch the gone one was, and otherwise on the repository's default base. After the choice the view, the chain and the opening read against it, and the sentence is gone | A case of the daemon and of the window |
| S29 A choice that is refused | The name stands no more, is the work item's own branch, or shares no commit with it; the chain runs; or Owlery is pushing, opening or merging the work item's pull request. Nothing is stored, and the dialog stays with the reason | A case for each |
| S30 A pull request that is open already | The person changes the base while the pull request on GitHub merges into another. The answer says so and that the person changes it there. The merge is held until the two are one, as today | A case |
| S31 A base changed while Owlery is about to merge | The change is taken before the merge's last look. Nothing is merged into the earlier base | A case that holds the last read before the merge |
| S32 Builds that do not match | An earlier build of Owlery reads the store: the base under its new name, and the earlier names kept unread. A window of an earlier build shows no sentence and no button. A daemon of an earlier build is offered no change | Cases of the store and of the view |
| S33 An alias that names the file | The shell's file holds `alias claude="<home>/.claude/local/claude"`, or the same with `~/` or `$HOME/`, and no `claude` stands on `PATH`. The lookup gives that file, with the shell's `PATH` and names, and a role session starts. Where a `claude` stands on `PATH` too, the alias's file is taken, as the person's terminal takes it | A case for zsh, bash and `/bin/tcsh`, each the Mac's own with a home of its own, red at the base, and one for each spelling. fish and nushell in the run of phase 1 |
| S34 A pane, with such an alias | A Claude Code pane starts the file S33 gives, and that file takes the pane's process. A pane opened before the daemon's first lookup has answered, or where the lookup failed, starts `claude` by its name | A case for each. At the base every pane starts the name, and with such an alias alone it ends with 127: `apps/desktop/src/daemon/hooks.ts`: "exec ${under}claude" |
| S35 The settings open on an idle pattern | `relase/*` was stored by an earlier build, or the last branch of a stored pattern was deleted. When the settings open and the branches are read, H9's text names the pattern. It comes back at each opening for as long as no branch matches, and goes once one does. Where the branches cannot be read, no pattern is named, and the dialog says why as today | A case of the window for each. At the base nothing is said |
| S36 A repository whose releases come and go | The stored pattern is `release/*`, and no release is open. The settings say, in the ink of a hint, that no branch matches it now and that it holds each one from the moment it stands. Nothing is marked, coloured or counted as an error, no notification is sent, and closing the settings or saving another field asks nothing | A case of the window, and the shot of phase 3 |
| S37 An example in `<pre>` | A round, an inspection or a plan quotes a block between `<pre>` and `</pre>`, or below a `<pre>`, `<script>`, `<style>` or `<textarea>` that never closes. The record fails at the block's line, and nothing it quotes closes, confirms or clears. A block below HTML of that kind that has ended is read. Such HTML left open below every block is refused at its own line | Rows of the table both readers are given. The first is red at `a4c6f201b`, where a quoted `verdict: rejected` closes the finding above it. Every version of every record in the history reads as before |
| S38 A plan's wait that may be quoted | A sample above the block `build-after: #12` opens with four backticks and closes with three, and a sound sample stands below. The frame's commit and the step `build` stop, with the block's line and what to change. A block in a comment that closes, and one in a longer fence of a list, stop nothing, as today | A case of `apps/desktop/test/prerequisites-record.test.ts`, red at `a4c6f201b`, where the plan reads as naming no work |
| S39 A section that leaves something open | Run 1's section leaves a fence in a list or a comment open, above its verdict or below it. Every later section is written and read, whatever it holds, and run 1's verdict reads as it did when it was handed over: Owlery ends the comment on the line that opens it, as it takes the section and before it writes the next below one a person left. A committed inspection that stops at `a4c6f201b` for a list's fence reads again with no mend. One that holds a run below a comment left open is S46's. No release wrote one, since the reader of each refuses every line that opens a comment. A section that no reader can read by itself is refused as it is handed over, as today, one that leaves such HTML open among them | Cases of the daemon's writer over two sections, with the fence or the comment above the verdict and with a comment below it, red at `a4c6f201b`. A run over generated pairs of sections, none of which stops |
| S46 A run taken back by a comment | A person puts a cleared run, its section or its verdict's block in a comment, over one line or several, and ends it or forgets to. The comment opens at a line's start, behind the marks of lists or quotes, or behind a tag or another comment on its line. The record is refused at the run's heading or at the block, with the line of the comment, in the window, the chain, the pull request's body and the check, and no verdict the comment holds is given. A comment that holds one of its own may go on past that one's end, up to the end that pairs with it. Below a lone one (H10), whose HTML Markdown closes above its end, the run is refused whatever `-->` stands between, and the sentence says to end the comment on its own line. Where the page shows the run, since the comment opens behind words in no HTML, or ends above the run, the run counts, but below a lone comment | Rows of the table both readers are given, one for each place a comment can open, most of those of a lone one with an arrow between it and the run and red at `7a373eef2`, and a case each of the chain's standing and of the check's exit, red at `030a51f3b`. A run over generated texts that take a cleared run back, each rendered as the page shows it |
| S47 An earlier run quoted in a fence | A section quotes `## Run 2` in a fence that closes, with a word on the fence or none. The record is refused at that line alone, and the sentence names the fence's two lines and says to write `>` before the heading, or, where the section counts, to close the fence above it | Rows of the table both readers are given, red at `030a51f3b`, or at `7a373eef2` for a fence with no word, where the sentence says that the fence never closes |
| S40 A newer verdict that is misspelt | Below a `cleared`, a section holds `withheld` in a block whose opener has a trailing space, a capital, four marks, two backticks or another word. The work item reads as not cleared in the window, the chain and the check, no merge goes on, and the sentence names the section's heading and says to write the block's opener as three backticks and `aicd` | One case for each spelling, in both readers, red at `a4c6f201b` |
| S41 A newer section with no verdict | Below a `cleared` stands a section with a heading of the second level and no block, or a verdict line with no heading. As S40, and the sentence names the heading, or the line where there is none. A heading or a verdict line in a quotation counts for nothing | As S40, in both readers. No version of an inspection in the history is refused for it |
| S42 A shell that cannot be ended | A file of the shell reads a folder that does not answer, and the shell outlives SIGKILL, with nothing of the lookup's answer printed. The lookup is given up 2.5 seconds after its limit, 2 seconds after SIGKILL, with H11's sentence, a session fails with it, and a call of `gh` says that the shell gave no `PATH` | A case in which the signals reach nothing, as the system holds the shell then, and which ends the shell itself. Red at `7fef113a0`, where the answer does not come |
| S43 Asked again meanwhile | While that shell still stands, a further ask is answered at once and starts no shell: with the same sentence, or, where the shell had printed its whole answer before its limit, with that answer, for `claude` and for the `PATH`. Once it has ended, as after the folder answers, the next ask starts one and finds `claude`. A daemon that is told to end does so meanwhile | The case of S42, asked twice and then once more after the shell's end, counting the shells started, and a case of shells that print their answer whole, in part or cut in a line and then stand |
| S44 A shell file that opens tmux | The shell's file holds `[ -z "$TMUX" ] && exec tmux`. The lookup fails, and the sentence says where the command prints `ok` all the same to look for a line that asks for a variable the terminal sets, with that line as the example, and to take it out or have it ask for a command too. With H12's line in its place the lookup finds `claude` and a Claude Code pane starts it, in zsh and in bash | A case of the sentence, and one in a pseudo-terminal with a stand-in tmux that runs the lookup's line and a pane's line with the example and with H12's line |

## User flow

A person who uses Owlery saves the settings of a repository, and a person whose work item lost its base names another. The work changes both flows, so it owes `user-flow.md`. The first is owed by phase 3 and the second by phase 6. Phases 7 and 8 change no flow.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | How a line is started in the login shell, which `SHELL` names and `/bin/zsh` where it is not set. By the last part of the shell's path: `zsh`, `bash`, `sh`, `ksh`, `dash`, `mksh`, `yash`: the shell with `-l -i -c <line>`, as today. `tcsh`, `csh`: the shell as a login shell by the name `-tcsh` or `-csh`, with `-i -c`. Any other: the shell with `-l -i -c`. In both of the last two the shell's own line ends in ``exec /bin/sh -c '…'``, whose quoted text holds no `'`, no `!` and no line end, and the line itself reaches `/bin/sh` by an environment variable that is unset before the line runs. The process that ends up running is the pane's own, as today. For the lookup alone, fish, tcsh, csh and nushell (`nu`) are first asked, in their own words and before that `exec`, what they hold for `claude`, since `/bin/sh` sees no alias of theirs; the others in this row answer it from `command -v`. A shell of any other name is asked for no alias. A Claude Code pane's line starts the file the daemon's last lookup gave where an alias named it, and `claude` otherwise | The daemon's five callers; the person's shell |
| H2 | The lookup's sentences. No path: `claude was not found by the login shell (<shell>)`. An alias is read as the file it names where its text, without the shell's own quoting, is one word that opens with `/`, `~/` or `$HOME/`, holds nothing else a shell would read (white space, a quote, `$`, a backtick, a backslash, `;`, `&`, `\|`, `<`, `>`, a bracket of any kind, `*`, `?`), and names a file the person may run; `~` and `$HOME` are the home the daemon was started with. Any other alias, and a function: the shell, whether it answers with an alias or a function, the command that shows it in that shell (`type claude`, and `which claude` in tcsh, csh and nushell), that Owlery starts the file of `claude` alone and runs neither an alias nor a function, and what to do: have the alias name the file alone, or give it another name and have `claude`'s folder on `PATH`. The text of an alias is shown only where it is one path as above and names no file the person may run; of any other the sentence shows no text. No marked line: the shell, that it could not run what Owlery asked, its exit code or the signal that ended it, a command to run in a terminal, which meets the shell as the lookup does, with no terminal on its input and output, and prints `ok` where the shell runs a line, and what to do where it does not; for a shell that never started, the system's own error in place of these. What a shell printed as an error stands in no sentence, since a failed stage keeps the sentence, in the window, in the daemon's files and in the next stage's prompt. No end within the limit: as today. The marked lines keep their names, `__owlery_cli=`, `__owlery_path=`, `__owlery_config=` and `__owlery_env_<name>=` | The person, under a failed stage and beside an account; the stand-in shell of the suite's built app reads `__owlery_path=` in the line it is given |
| H3 | How a record's blocks are found. **A block** opens at a line that is three backticks and `aicd` or `iadd` alone, at the line's start, and ends at the first line below that closes a fence of three backticks. **A block is read only where Markdown has no fence open at its line.** **A quotation** gives nothing and refuses nothing: a closed fence of four or more backticks or of tildes that stands in no list, behind at most three spaces, with nothing odd about it, and a line behind `>`. A closed longer fence is odd where a line in it would open another, where a fence of three backticks in it pairs with none, where it opens at a line that may end a fence of a list, or where a fence of the text never closes. **A line of prose changes nothing** of the blocks below it: HTML of any other kind than the one below, a fence that is closed above them, a fence in a list that ends above them, a line that stands in no list behind more than three spaces, and a comment that holds no block. **Refused at the opener's line**, with every other block read as before: a block in any other fence, whether the fence never closes, is one of three backticks, stands in a list or is odd; a block that a comment holds, which opens at a line's start above it and closes below it; a block in HTML that shows its text as written, from phase 7 on, which a line opens that begins, behind at most three spaces and outside every fence, with `<pre`, `<script`, `<style` or `<textarea` in any case of its letters, followed by white space, `>` or the line's end, and which ends at the first line from there on that holds the closing tag of any of the four, or at the file's end; a block that Markdown shows, but that a fence opened wrongly or ended too early may quote, which is one above a bare fence that never closes, whose line the sentence names, and one that the end of a list alone parts from a fence whose closing line stands below it; an opener behind white space or a list mark; and a block with no closer above the next opener or the file's end. **Refused at the fence's own line**, where nothing else of the record is refused: a fence in no list that never closes, since Owlery writes blocks below what stands, a close or the next verdict among them, and none could be read, and from phase 7 on HTML of that kind that never closes, for the same reason. A round's record that a proofer hands over is refused also where a close under one of its findings could not be read. A round's record is refused also at a finding that a quotation holds with its heading and its block, where the findings outside every quotation skip its number. A fence whose word is `aicd` or `iadd` in another spelling is named as not read, as today | The daemon and the pull request check, each for the same text alike; the proofer and the inspector, whose definitions say how an example is quoted |
| H4 | The answer to a `setRepository` that sets `personMerges`: `done`, whose `said` opens with "The settings are saved." and names each pattern that matches no branch of the clone, one on a line, in the form #2036's sentence has. It says that no branch of this clone matches the pattern now, that a mistyped one does not stop Owlery from merging into the branch the person meant to keep, and that one which matches a branch still to come, or one on GitHub that the clone has not fetched, can be left as it is. With idle lines of "Your files to copy" in the same Save, one `said` holds both. A branch is matched by its name on GitHub: a local branch's name, and a remote's branch without the remote | The settings dialog, which stays open on a `said`, as today |
| H5 | `StoredWorkItem.earlierBases`: the names the stored base bore before, each once, the latest last, absent where it bore none. Every write of another `baseBranch` adds the name it replaces and takes the new one out. A base recorded in round 1's `target:` line that is one of them, and is not the stored one, reads as the stored one | Phases 5 and 6; an earlier build, which keeps the field unread |
| H6 | The turn socket's answer to `route` gains `"base"`, the stored base or null, and `"earlierBases"`. The chain command takes the base from `--base`, then from that answer, then from `OWLERY_BASE` | The chain command in a pane; one of an earlier build ignores both fields |
| H7 | `WorkItem.baseGone`: the daemon's whole sentence of a base that is gone, or null; absent from a daemon of an earlier build, which reads as null. It names the base, says that git's log and GitHub tell of no rename, or that the base is the branch of an open release, and that the work is read against the commit it started from | The window, which draws it where it draws a branch that is gone, with "Change the base…" |
| H8 | The message `{"type":"setBase","requestId":…,"id":…,"base":<a name as `WorkItem.baseBranch` names one>}`, answered with `done`, with `said` where S30 holds, or with `error` and the reason | The daemon; the window sends it from the dialog alone |
| H9 | The text of the idle patterns as the settings open: H4's sentence without "The settings are saved.", under the hint of "Branches you merge" and in the ink of that hint. The window judges the stored patterns by the branches and the default branch that the `workItemPlan` it asks for at the opening names, by the rule of H4. While the answer to a Save stands in the dialog, the text is not drawn, so the same words never stand twice | The person |
| H10 | How an inspection is read. The text is cut at each line that is `## Run <N>` alone, `<N>` a whole number from 1 with no leading zero, wherever the line stands. Each part, the one above the first such line among them, is read by itself by H3, and its lines keep their numbers in the file. **A comment that opens at a line's start in a part, outside every fence, or anywhere in the HTML of a tag that opens a line there**, reaches to the end that pairs with it, each comment opened within it ended first, and where none does, to the first end below it or to the file's end. **A lone comment** is one no line below its own ends, since Markdown hands its HTML on as it is written and closes that HTML above any end: one left open on its line behind a list's or a quote's mark, behind a tag that opens the line, or behind another comment or the closing tag of a `<pre>`, `<script>`, `<style>` or `<textarea>`; one still open at the blank line below such a tag's HTML, or in the HTML that closing tag ends; and one in an item of a list with a line indented less above its end. It reaches to the file's end. The first line `## Run <N>` or block it holds is refused, and no block it holds is a verdict. **A line `## Run <N>` in a fence of the whole text that closes** is refused in place of what the parts are refused for in that fence, and the part that opens the fence is read without it. The verdicts are those of all parts, in the file's order. **Owlery's writer** ends each comment that a section leaves open, and each lone one, on the line that opens it, as it takes the section, and does the same to what stands before it writes the next below. **Where a verdict reads**, the first of these lines below the last one that reads is refused: a heading of the second level where H3 has a reader look for headings, and a line that opens, past white space, list marks and emphasis, with the word `verdict` in any case and a colon, in no quotation that holds a block. The refusal stands at that line and says that a newer section holds no verdict that reads, and how a verdict's block is opened. An inspection with a refused line is not cleared, as today | Every reader of `inspection.md` in the daemon and in the pull request check; the inspector, whose definition says that nothing follows its verdict's block |
| H11 | The end of an ask of the login shell whose shell still runs after SIGKILL: `overdue`, as for one that ended at the limit, given 2 seconds after that signal. The record of that shell stands until the system tells its end, and until then an ask of the same login shell is answered with no start, from the whole lines that shell had printed by its limit. A line the limit cut is no answer, and a lookup that lacks the last line its script prints is none either. The sentence of the lookup where those lines hold no whole answer: the login shell (`<shell>`) did not answer where claude is and could not be ended, a file of it may read a disk or a network folder that does not answer, the person ejects or disconnects that one, and Owlery asks again only once that shell has ended, as it does once the folder answers or is gone. For a shell that did end at the limit the sentence is today's | The lookup of `claude`, each read of the `PATH`; the person |
| H12 | What the sentence on a refused line gains, before its words on keeping another shell: where the command prints `ok` all the same, look for a line of the shell's files that asks for a variable your terminal sets, as `[ -z "$TMUX" ] && exec tmux` does, and take it out. For zsh and bash it adds: or have it ask for a command too, as `[ -z "$TMUX$ZSH_EXECUTION_STRING" ] && exec tmux` in zsh, with `$BASH_EXECUTION_STRING` in bash | The person |

### What the daemon could do beyond the issue

- **Tell the person that a file of their shell hangs, once and not at each session.** The daemon asks the shell every minute while it gives no `PATH`. Not taken: a notice in the window, which a failed session's sentence stands in for.

- **Name the base to go on with.** Where the gone base was a work item's branch, the daemon knows what that work item was based on. Taken: S28.
- **Name an idle pattern when the settings open, not only at the Save.** The window holds the branches in its plan already. Taken: S35.
- **Follow the branch of an open release after a rename.** The release, its work items and its close would take the new name together. Not taken: it changes how a release is found.
- **Tell a person that their login shell gives Owlery less than a terminal**, as elvish does, before a session fails. Not taken: a line in the dialog of the accounts.
- **Read an answer's blocks and a record's blocks by one reader.** Not taken: the check runs on Python's standard library alone, which has no Markdown parser.

## Rule changes

The second, the third and the fourth row, and the four before the last, are of phases 2 and 7 of `frame/plan.md` *Phases*, which merge together. Each other row comes with its own phase's pull request, and no policy document holds it before that: the first with phase 1, the two on the branches a person merges with phase 3, the four on a base with phases 4 to 6, and the last with phase 8.

| Rule | Document |
|---|---|
| Added: Owlery asks a login shell that is no POSIX shell through `/bin/sh` once the shell has read its configuration, takes the file an alias of `claude` names and runs no alias's text, and says of a lookup that failed what the shell answered | `docs/architecture.md` and `docs/architecture.ko.md`, *Agent adapters* |
| Added: the records' reader reads a well-formed block whatever prose stands above it, and refuses at its line a block that prose may be quoting, in the daemon and in the pull request check alike | `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks* |
| Changed: the record inside a stage's answer is read by that rule, so it is no longer refused for the place its blocks stand in below a list, a quote or a line of HTML | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| Changed: a closing memo is unread for a line only where that rule refuses it, and a comment or a line of HTML alone keeps no directory | `docs/architecture.md` and `docs/architecture.ko.md`, *Records are committed to the repository* |
| Added: a Save of the branches a person merges names each pattern that matches no branch now, and keeps it, and the settings name it at each opening for as long as none does | `docs/product.md` and `docs/product.ko.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* |
| Changed: the row of the branches a person merges in a repository's settings gains that sentence, at a Save and in the hint's ink at an opening | `docs/design.md` and `docs/design.ko.md`, *Components and their states* |
| Changed: a chain's base follows the records and the renames of the base, the chain command asks the daemon for it before it reads its environment, and a person can change the stored base where it is gone | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| Added: the pull request opens against the name GitHub holds the base under, and a merge given to Owlery follows that name but never into a branch the person keeps, by its new name or an earlier one | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| Added: a work item whose base was renamed goes on against it, and otherwise its view says that the base is gone and lets the person name another | `docs/product.md` and `docs/product.ko.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* |
| Added: the sentence of a base that is gone and the dialog "Change the base" | `docs/design.md` and `docs/design.ko.md`, *Components and their states* |
| Changed: a block in HTML that shows its text as written is refused at its line, and such HTML left open is refused at its own | `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks* |
| Added: an inspection is read run by run, so nothing in one section reaches another | `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks* |
| Changed: the state `not cleared` holds also where a section or a verdict line stands below the last verdict that reads | `docs/aicd.md` and `docs/aicd.ko.md`, *The three states, as Owlery reads them* |
| Changed: a plan's block that may be the plan's own and cannot be read stops the plan at its line | `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks* |
| Changed: a login shell that cannot be ended is given up at the limit, no second one is started while it stands, and the sentence on a refused line names a line that asks for a variable of the terminal | `docs/architecture.md` and `docs/architecture.ko.md`, *Agent adapters* |

## Statements of a rewritten fact

R2, R5 and R6 are of phases 2 and 7. Each other one comes with the phase that `frame/plan.md` *Phases* names it under.

### R1 a line is handed to the login shell with `-l -i -c`, and any answer without `claude` reads as not found

*Scope* items 1 to 5.

```
git grep -n -P '"-l", "-i", "-c"|was not found by the login shell|stands on the PATH of the login shell|alias or a shell function|found on the PATH their profile' -- apps/desktop/src docs README.md README.ko.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/adapters/claude.ts`: "The command that finds the CLI: the user's interactive login shell" | `rewritten` |
| `apps/desktop/src/daemon/adapters/claude.ts`: "An alias or a shell function is answered by its name, which is no file to launch" | `rewritten` |
| `apps/desktop/src/daemon/hooks.ts`: "`claude` is found on the PATH their profile sets" | `rewritten`: or by the file their alias names |
| `apps/desktop/src/daemon/adapters/claude.ts`: "claude was not found by the login shell" | `stands`: it is said where the shell answered and named no `claude` |
| `apps/desktop/src/daemon/gate.ts`: `execFile(env.SHELL \|\| "/bin/zsh", ["-l", "-i", "-c", PATH_SCRIPT]` | `rewritten` |
| `apps/desktop/src/daemon/hooks.ts`: the command of a Claude Code pane and that of a setup's pane | `rewritten` |
| `apps/desktop/src/daemon/ready-setup-run.ts`: "handed to the person's interactive login shell as a setup pane hands it" | `rewritten` |
| `apps/desktop/src/daemon/daemon-pull-request.ts`: "no gh stands on the PATH of the login shell" | `rewritten`: it is said only where the shell gave its `PATH` |

### R2 a line of HTML, a comment or a fence in a list has the records' reader refuse the record

*Scope* items 6 and 7, H3.

```
git grep -n -i -P "HTML block|HTML comment|cannot place|records' own reader|outside every other fence" -- docs apps/desktop/role-bundle apps/desktop/src pr-check
git grep -l -i -P "carries no HTML comment|cannot place|COMMENT_LINE" -- apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The record blocks*: "outside every other fence" | `rewritten`, with its Korean edition |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*: "keeps the records' own reader, which refuses a block of the record in such a place with its line" | `rewritten`, with its Korean edition |
| `docs/architecture.md` *Records are committed to the repository*: "a line that opens an HTML comment and each fence line it cannot place" | `rewritten`, with its Korean edition |
| `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/agents/inspector.md`: "A prose line that opens with `<` and a letter" | `rewritten`: they say that an example of a block is quoted with four backticks |
| `apps/desktop/role-bundle/skills/implement/SKILL.md`: "a line that opens an HTML comment, `<!--`, and each fence line the reader cannot place" | `rewritten` |
| `apps/desktop/role-bundle/docs/forms/the-round-record.md`: "this section is the one statement of their grammar" | `rewritten` where it says which fences hide a block |
| `apps/desktop/role-bundle/docs/forms/the-rule-changes.md`: "line that opens an HTML comment and a fence that never closes are refused" | `stands`: it speaks of a design's section, which holds no block |
| `apps/desktop/src/daemon/record-blocks.ts`, its head and its three sentences of a line outside every block | `rewritten` |
| `apps/desktop/src/daemon/closing-memo.ts`, its head | `rewritten` |
| `apps/desktop/src/daemon/chain/answer-blocks.ts`: "decides nothing under a line it cannot place and refuses it" | `rewritten` |
| `apps/desktop/src/daemon/chain/unread-blocks.ts`: "whose own reader refuses what it cannot place" | `rewritten` |
| `apps/desktop/src/daemon/markdown-walk.ts`, `apps/desktop/src/daemon/chain/commonmark.d.ts` | `stands`: they speak of Markdown and of the walk that readers of tables keep |
| `pr-check/lib/fields.py`, its docstring and its three sentences | `rewritten`, but the sentence a design's section is refused in, which `pr-check/skills/settle/scripts/rule_changes.py` takes from here, stays as it reads |
| `pr-check/lib/blocks.py`, `pr-check/lib/lines.py`: that the readers of a record go through the walk and through `readable` | `rewritten` where they name the records' readers |
| `pr-check/lib/left_steps.py`: "or below a line the reader cannot place" | `rewritten` |
| `pr-check/README.md`, `pr-check/lib/tables.py`, `pr-check/lib/routing.py` | `stands`: they speak of tables and of the routing |
| `apps/desktop/test/record-blocks.test.ts`, `closing-memo.test.ts`, `inspection-records.test.ts`, `chain-gate.test.ts`, `chain-command-stages.test.ts`, `chain-gate-leftovers.test.ts`, `chain-command-gate-leftovers.test.ts`, `role-bundle-frame.test.ts` | `rewritten` where a case holds one of the refusals the rule drops, as `## Removes` gives them |
| `apps/desktop/test/markdown-walk.test.ts`, `claude-conversations.test.ts`, `derive-limits.test.ts`, `view-line.test.ts` | `stands`: they speak of the walk that stays, and of other subjects |

### R3 only a Save of the files to copy is told of a line that does nothing

*Scope* items 8 and 9, H4, H9.

```
git grep -n -P "idleSays|does nothing now|personMergesSetting" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/protocol.ts`, the comments of `setRepository` and of `done` | `rewritten` |
| `apps/desktop/src/daemon/daemon-repositories.ts`, the comment of the Save | `rewritten` |
| `apps/desktop/src/renderer/repository-dialogs.ts`: "line of the person's that does nothing now" | `rewritten` |
| `apps/desktop/src/daemon/idle-patterns.ts`, `docs/product.md`, `docs/architecture.md` and `docs/design.md` on the setup of the person's own | `stands`: they speak of the files to copy |

### R4 a work item's stored base never changes, and a pane's base is the one of its environment

*Scope* items 10 to 14, H5, H6, H8.

```
git grep -n -P "No control of the app changes a work item's stored base|앱에는 작업에 저장된 기준을 바꾸는 조작이 없고|OWLERY_BASE" -- docs apps/desktop/src apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*: "No control of the app changes a work item's stored base" | `rewritten`, with its Korean edition |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*: "otherwise the base the pane's environment names in `OWLERY_BASE`" | `rewritten`, with its Korean edition |
| `docs/architecture.md` *What each session loads*: "and `OWLERY_BASE`, the work item's base" | `stands`: the pane still opens with it |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md`: "against the base your environment names in `OWLERY_BASE`" | `rewritten`: the chain command names the base |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` and `apps/desktop/src/daemon/pane-chain.ts`: "and not the base, which `OWLERY_BASE` names" | `stands`: it tells the session not to ask for the base |
| `apps/desktop/src/daemon/chain-command-here.ts`, the comment of the base and the refusal that names no base | `rewritten` |
| `apps/desktop/src/daemon/hooks.ts`: "the work item's base in `OWLERY_BASE`" | `stands`: the variable is set as before |
### R5 HTML hides no block, whatever its kind

*Scope* item 15, H3. The search is run at `a4c6f201b`.

```
git grep -n -P 'hide no block below|HTML$|HTML, a fence that|S8, S9 of #2104|<pre> and a <script> left open|<pre>", block|as one inside any other fence|in a list item or inside a comment' -- docs/aicd.md apps/desktop/role-bundle apps/desktop/src/daemon/record-lines.ts pr-check/lib/record_lines.py apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The record blocks*: "hide no block below them" | `rewritten`, with its Korean edition |
| `apps/desktop/src/daemon/record-lines.ts` and `pr-check/lib/record_lines.py`, the head of each, where HTML hides nothing | `rewritten` |
| `apps/desktop/role-bundle/docs/forms/the-round-record.md`: "as one inside any other fence or inside a comment" | `rewritten`: it names HTML that shows its text as written |
| `apps/desktop/role-bundle/skills/implement/SKILL.md`: "a block in a list item or inside a comment" | `rewritten` in the same way |
| `apps/desktop/test/record-lines.test.ts`, the row "a <pre> and a <script> left open", and `apps/desktop/test/prerequisites-record.test.ts`, the row of `<pre>` | `rewritten`, as `## Removes` gives them |
| `apps/desktop/test/round-record.test.ts`, `apps/desktop/test/closing-memo.test.ts`, `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/record-closes.test.ts` and `apps/desktop/test/role-bundle-frame.test.ts`, each case that names HTML and S8 | `stands`: the HTML is of another kind |

### R6 an inspection is one text, and its newest block that reads is its verdict

*Scope* items 17 and 18, H10. The search is run at `a4c6f201b`.

```
git grep -n -P 'the head holds no verdict block|no verdict block, or a newest block|nothing follows the section|FIELDS\.INSPECTION\b|fields\.INSPECTION\b|read\((text|section), \[VERDICT_BLOCK\]\)' -- docs/aicd.md apps/desktop/role-bundle apps/desktop/src pr-check
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The three states, as Owlery reads them*: "the head holds no verdict block" | `rewritten`, with its Korean edition |
| `apps/desktop/src/daemon/inspection-records.ts` and `apps/desktop/src/daemon/left-steps.ts`, each read of verdict blocks | `rewritten`: they read through `apps/desktop/src/daemon/inspection-runs.ts` |
| `pr-check/skills/code-review/scripts/chain_check.py` and `pr-check/lib/left_steps.py`, each read of an inspection's text | `rewritten`: they read through `pr-check/lib/inspection_runs.py`. The read of the section that a pull request's body copies `stands`, since it is one block |
| `pr-check/skills/code-review/scripts/chain_check.py`: "no verdict block, or a newest block" | `rewritten` |
| `apps/desktop/role-bundle/agents/inspector.md`: "nothing follows the section" | `rewritten`: no heading and no verdict line follows the verdict's block |

### R7 an ask of the login shell ends with that shell, and its command prints `ok` only where the shell runs a line

*Scope* items 19 and 20, H11, H12. The search is run at `7fef113a0`, where phase 1 is built.

```
git grep -n -P 'did not answer where claude is|is waited for ten seconds|should print ok|It prints .ok. where' -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters*: "is waited for ten seconds and is then ended" | `rewritten`, with its Korean edition |
| `apps/desktop/src/daemon/claude-in-shell.ts`: "did not answer where claude is" | `stands` for a shell that ended at the limit, and gains H11's sentence for one that did not |
| `apps/desktop/src/daemon/claude-in-shell.ts`: "it should print ok" | `rewritten`, as H12 has it |
| `apps/desktop/src/daemon/login-shell.ts`: "It prints `ok` where" | `rewritten`: also where a variable of the terminal keeps the shell from ending |
| `apps/desktop/test/claude-in-shell-reads.test.ts`: "it should print ok" | `rewritten` |
| `apps/desktop/test/claude-in-shell.test.ts` and `apps/desktop/test/claude-adapter.test.ts`: "did not answer where claude is" | `stands` |

### R8 a quotation of a plan's block in a longer fence is refused at no step

*Scope* item 16. The search is run at `a4c6f201b`.

```
git grep -n -P 'is refused at neither|nor does a quotation|어느 쪽에서도 거부하지' -- docs apps/desktop/src apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The record blocks*: "is refused at neither" | `rewritten`, with its Korean edition: it holds for a longer fence with nothing odd about it, and for one of a list |
| `apps/desktop/src/daemon/prerequisites-record.ts`: "nor does a quotation" | `rewritten` in the same way |

## Removes

The first row is phase 1's and comes with its pull request. The units it names stand in the tree until then. The others are of phases 2 and 7.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The script that asks a shell for its `PATH`, beside the lookup's | `apps/desktop/src/daemon/gate.ts#PATH_SCRIPT` | `apps/desktop/src/daemon/login-shell.ts` |
| The second reading of a record's fences, which found its headings | `apps/desktop/src/daemon/round-record.ts#readable` | `apps/desktop/src/daemon/record-lines.ts` |
| The refusals of a line for the HTML, the comment or the prose fence above it: the cases "a line that begins with an HTML comment", "a block below an HTML block", "a run block below a command fenced in a list item" and "a block below a fence that never closes" | `apps/desktop/test/record-blocks.test.ts` | The same texts stay in the file, and hold that the block is read, but for the last, which holds the refusal by its line. The refusals that stay are held there also by a block inside a comment, one that may be an example, one in a list and one that never closes |
| The cases that a memo is unread for a comment and for a fence under an HTML heading | `apps/desktop/test/closing-memo.test.ts` | The same file: a memo is unread for a block inside a comment and for one in a list item, and its directory is kept |
| The cases that a run and a verdict are not appended below `<div>` | `apps/desktop/test/inspection-records.test.ts` | The same file: each is appended there and read back, and one is refused below a record whose last lines would hold it as an example |
| The cases that a gate's note is refused for a comment line | `apps/desktop/test/chain-gate.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-gate-leftovers.test.ts`, `apps/desktop/test/chain-command-gate-leftovers.test.ts` | The same files, with a note that the rule still refuses, a block that never closes, so the stage's failure, the untouched branch and the processes left stay held |
| The case row that a block below a `<pre>` and a `<script>` left open is read | `apps/desktop/test/record-lines.test.ts` | The same table, among the texts that are refused at a line. No text of the history holds the state |
| The case row that a plan's block in `<pre>` is read | `apps/desktop/test/prerequisites-record.test.ts` | The same file, among the blocks refused with their line |

Framed 2026-12-31 by framer, before the build.
