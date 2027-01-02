# Closing memo: 1798715304-what-owlery-reads-is-read-as-it-is-written

## Not verified

```aicd
unverified: 1
item: the whole suite, the built app's files (`run test:app`) among it, the repository-wide lint and the typecheck of the whole project
answerer: the broad run: the orchestrator's broad gate, which runs every file at its first run, beside the ones `trail/phases/phase-2.md` says it ran
state: closed
closure: ran `agentic gate` at `63c8ea477d867e65a6a1d42bdcb411d56fb9bd50`: exit 0, as `trail/gate.md` says: every test file ran at `a32f902d2`, where one case of `plan-parts.test.ts` failed, and that file passed here once the case was corrected. The record names the 18 files the whole run skipped, each with the command that runs it
```

```aicd
unverified: 2
item: The whole suite, the repository-wide checks and the lint over the tree of phase 3
answerer: the broad run: the files run in their place stand in trail/phases/phase-3.md
state: closed
closure: ran `agentic gate` at `a4867022d4d9266035ccdf3793edd56d17c91d09`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 3
item: The whole suite over phase 1, the layer app and the test files among it that tests-reading.mjs prints for the phase's paths and the phase did not run, and the repository-wide lint; trail/phases/phase-1.md names the files it ran
answerer: the broad run: the broad gate
state: closed
closure: ran `agentic gate` at `5e07fba55cfcc78f335682b2273a1bbc21c6e0a6`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 4
item: The shots of the views settings and settings-setup, whose settings dialog holds a longer sentence under "Your setup command" since fix pass 1: what the window draws of it was not looked at.
answerer: before the preflight: the orchestrator takes the screenshot run of the two views and opens their shots.
state: closed
closure: ran `pnpm run screenshots` at `96dafe34f15e1d980a846fec6f5a8d6ad6d21d85`: the run passed with its 3 cases, and the sentence on a login shell that is fish, tcsh, csh or nushell stands whole in both themes, with nothing cut or overlapping
```

```aicd
unverified: 5
item: The whole suite over phase 8, the layer app and the test files among it that tests-reading.mjs prints for the phase's paths and the phase did not run, and the repository-wide lint; trail/phases/phase-8.md names the files it ran
answerer: the broad run: the broad gate
state: closed
closure: ran `agentic gate` at `5e07fba55cfcc78f335682b2273a1bbc21c6e0a6`: exit 0, as `trail/gate.md` says
```

## Not done

Two texts are passed over with no word, since they show nothing by which the reader could tell. An example that one slip leaves outside every fence can be read as the record's own, and one text is read otherwise than Markdown has it.

A block between two longer fences is read as a quotation where no other fence of the record is odd, although a person may have left both open by mistake. In a round's record a finding that stands there with its heading and its block is refused only where the findings outside skip its number. Where it is the last of the record, with no higher number below it, the finding is not read and nothing says so. Such a pair comes of a longer fence left open on each side of the finding, of two lines of tildes behind at most three spaces, as a compiler draws them under code at the line's start, of a longer fence left open above one in a list, whose closing line ends it, and of a fence of four backticks closed with three whose leftover closing line pairs with another fence of three. A refusal there would also refuse a record that quotes a whole finding as an example, and a notice would reach nobody in a chain, where no step shows the notices of a round's record. In `decisions.md`, `inspection.md`, `trail/gate.md` and a closing memo a block between two such fences is passed over in the same way.

An opener with a wrong word or with two backticks, such as three backticks and `acid`, is prose. A finding whose own block is spelt so is refused for the block it lacks, and one whose close block is spelt so reads as open.

An example is read as the record's own, with no word, where one slip leaves it outside every fence and every fence of the text still closes. A quoted close then closes a finding. Of 38,601 generated texts with at most one slip 126 are read so, and the base read 203 so. In each of the 126 a later fence of four backticks with a word, such as four backticks and `ts`, stands below the example. The closing line left over from the example shifts the pairs, so that fence's opening line falls inside another fence and none is left open. Markdown shows the example as a block there. The slips have three shapes:

- the line that opens the example's fence was left out, in 40
- the line that opens the example's fence stands behind four spaces, in 65
- a fence above the example was opened or closed wrongly, as behind four spaces, with a word behind the closing line or with another length, so the line that opens the example's fence closes that one, in 21

An example between `<pre>` and `</pre>` is read as the record's own, with no word, where one slip keeps the line that opens it from being such a line: left out, misspelt, behind four spaces or behind a word. Markdown shows the example as a block there, and the lone `</pre>` below it refuses nothing. Of 29,601 generated texts with at most one slip, HTML and fences among them, 1,603 are read so, 1,544 of them for such a line, and the base read 8,257 so. An example in HTML of another kind, such as a `<details>`, is read as the record's own as before, and so is one behind a tag on a line that opens with another, such as `<details><pre>`.

A round's record is tried with a close under each finding as it is handed over, and is refused there where a close could not be read. The trial's answer holds no end of a comment, so a real one that does is still refused below a comment left open.

An inspection's section can still say otherwise than its writer meant, in four ways that give no word:

- a run or a verdict that a person takes back by a comment still counts where the page shows it: where the comment opens behind words in no HTML or in a fence, or where a line above the verdict's block ends it, as an arrow `-->` in the section's own prose can. The page is taken as `commonmark` renders it. Of 580,608 generated texts with a comment around a cleared run, none whose page hides the run reads as cleared, where 134,134 did at `7a373eef2`, and of 200,000 with more places for the opener and the arrow none does. Two kinds of HTML that a person hardly writes in an inspection are left, both read so at `7a373eef2` too: `<?`, `<!DOCTYPE` or `<![CDATA[` opened in one run and ended in another, and a `<pre>` on the line below another tag with a blank line in it. The reader also refuses some runs the page shows, as below a comment behind a mark or a tag that ends on a later line of the same HTML
- a verdict that a later line of prose takes back, or one written in inline code or behind `>`, changes nothing, since no reader takes a sentence for a verdict (#2006)
- a newer section with no heading written with `##`, as one whose heading is underlined, is noticed only by a line that opens with `Verdict:` outside every quotation that holds a block
- a section that quotes an example of a verdict can be taken with the example's verdict in place of its own, where one slip in its fences puts the example outside every quotation and the section's own verdict inside one: 2 of 21,792 generated sections were taken with another verdict than their own, and the base took 91 so

A repository whose records stand in the earlier form, `seal/`, is told to mend a `guarantee.md` that holds a heading of the second level below its newest verdict before its records move, since no reader would take the moved inspection.

An example whose fence stands behind four spaces or a tab with both its lines, and whose block stands at the line's start, is read as the record's own too, since Markdown sees no fence there and none is left open.

A list's item whose text is wrapped onto a line with no indent goes on in Markdown, and the reader takes the item to end at that line. A fence behind one to three spaces below such a line is then paired as one outside the list. So a block between two longer fences behind those spaces is passed over as a quotation, though Markdown shows it, and a block below such a fence of three backticks that is closed at the line's start is read, though Markdown opens a fence at that line. Where the closing line of such a fence stands further in than its opening line, the reader finds the fence never closed and refuses the record at that fence or at each block above it, with the line, though every fence of the text closes. The same comes of a comment at the line's start in such an item. No text of the history holds any of these.

Owlery can add ` -->` to words of an inspection that open no comment, where a line above them in the same paragraph or HTML opens with `<`, as a withheld reason below `</details>` or a quoted sample below a line such as `<name> is read as it stands:`. No decision changes by it (#2250).

Where an inspection leaves a bare fence open below its verdict and the next one holds a closed bare fence above its own, the first sentence of the refusal names that closed fence's last line as still open, and the one that helps, at the next one's heading, comes second. The record is refused either way, and only a file kept by hand holds that (#2250).

Phase 3:

- **A right pattern can be named as matching nothing** where GitHub holds its branch and the clone has not fetched it. Owlery reads the clone and asks no remote, as `frame/design.md` *Cases left out* has it. The text says to leave such a pattern, and the pattern holds the merge all the same.
- **A mistyped pattern that still matches some branch is not told.** `releas*` beside a branch `releases` reads as one that does its work. Owlery cannot know which branch was meant.
- **A remote whose name holds a slash is read wrongly.** `team/origin/release/1.4` is taken as the branch `origin/release/1.4`, so `release/*` can be named although that remote holds a match, and `origin/release/*`, which holds no merge there, is not named. A person who changes the first to the second then loses the hold. The hold of a merge into such a base has read names this way since before this phase (`protocol-route.ts#mergesInto`), and a pull request's merge judges by GitHub's own name.
- **A Save that sets such patterns waits on git with no word in the dialog.** The settings are stored first. Then git lists the branches, for up to ten minutes (`bounded-git.ts#GIT_LIMIT_MS`), and "Save" stays off with nothing said meanwhile. "Cancel" works, and the answer is then said in the status line. With 30,000 remote-tracking branches git's list took 1.1 to 1.6 s in round 25's probe.
- **After a refused Save the text under the field stays away until the settings open again.** The refusal stands in the dialog then, and the pattern is named at the next opening.
- **The answer to a Save stands at the foot of the settings**, where the answers to every Save stand, so a person scrolls up to the field to correct the pattern. At the next opening the pattern is named under the field itself.

Two cases of `frame/design.md` *Cases left out*, as phase 1 leaves them, each `deferred 2026-12-31, nothing owed`:

- A name that fish, tcsh, csh or nushell holds and does not export reads as not set, since `/bin/sh` sees what the shell exports. An exported one is read.
- elvish reads no `rc.elv` for a line it is given, so a `PATH` set there does not reach Owlery. `claude` is found where it stands on the `PATH` the daemon was started with.

Limits of a login shell that phases 1 and 8 leave:

- A program in a shell file that ignores SIGTERM and never ends goes on after the lookup, one more at each ask, where SIGTERM ends the shell, as it does ksh and fish. In tcsh and csh so does one started with `&`. `deferred 2027-01-01, nothing owed`.
- No run met a real disk or network folder that does not answer, since that takes a network folder mounted with an administrator's rights whose server goes away. The case of S42 and S43 and a run of phase 8 simulate it: the signals reach nothing there. Whether macOS then keeps the shell as the case does, and lets it go once the folder is ejected, stays unverified. `deferred 2027-01-01, nothing owed`.
- Where a shell that was given up had answered whole and its `claude` is refused in a worktree, a new path for `claude` is read only once that shell has ended, and the refusal does not say so. `deferred 2027-01-02, nothing owed`.
- The lookup of `claude` and the read of the `PATH` each start a shell where both begin before the first of the two is given up, so two may stand on such a folder. A daemon started anew holds no record of a shell an earlier one gave up, and starts one more at each of the two. `deferred 2027-01-01, nothing owed`.
- A Claude Code pane, a setup's pane and a ready worktree's setup hand their line to the login shell whether or not a shell that was given up stands, and wait in it as a terminal would. `deferred 2027-01-01, nothing owed`.

The other cases of that table belong to the phases that follow.

The cases that start the person's own `claude` run only where a variable asks for them, and phase 1 ran none of them. It changed one line in each of `apps/desktop/test/pane-first-start.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/role-session-cases.ts`: they ask the login shell through `apps/desktop/src/daemon/claude-in-shell.ts#findClaude` in place of a lookup of their own. The typecheck read those lines. A run of them reads the person's own shell files, which the phase was not to do.
