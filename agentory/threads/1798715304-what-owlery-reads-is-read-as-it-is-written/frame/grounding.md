# Grounding: 1798715304-what-owlery-reads-is-read-as-it-is-written

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own, and no file under `apps/desktop/src` or `apps/desktop/test` passes 1,000 lines. It places the new modules of *Scope* 1, 5, 6, 8, 10, 12 and 14 |
| `docs/architecture.md` *Records are committed to the repository* | Owlery follows a rename from the line git logs for it, and from nothing else. *Scope* 10 holds a base to the same rule |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | A chain's base follows round 1's record. *Scope* 11 keeps that and rewrites no record |
| `docs/aicd.md` *The record blocks* | The daemon and the check read one grammar. *Scope* 6 changes both in one phase |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* | An idle line of the files to copy is told at the Save, and stays. *Scope* 8 takes the same form |
| `docs/roadmap.md` *How a finding becomes an issue* | What becomes of the parts of *What the daemon could do beyond the issue* that the work does not take |

## Facts

**What produces each symptom**

- F1. #2099: `apps/desktop/src/daemon/adapters/claude.ts` hands one POSIX script to whatever `SHELL` names, and rejects every answer it cannot read with one sentence. In fish 4.10.0 the script ends with 127, and standard error opens with "`${` is not a valid variable in fish". `executed`: the lookup's line run in the fish of the release archive `fish-4.10.0.app.zip`, unpacked into a scratch folder, with a home of its own. The issue asks to change this producer.
- F2. #2104: the walk of `apps/desktop/src/daemon/markdown-walk.ts` and `pr-check/lib/blocks.py` calls every line below certain lines uncertain, to the file's end, and the records' reader refuses each fence line among them. A line that begins with `<!--` is refused by itself. The walk serves tables, whose readers have a reading to fall back to. The records' reader has none, so the doubt becomes a refusal. The issue asks to change this producer.
- F3. #2080: `apps/desktop/src/daemon/repository-settings.ts` refuses a pattern for its syntax alone, and `apps/desktop/src/daemon/daemon-repositories.ts` answers a Save with a word only of the files to copy. The issue asks to change this producer.
- F4. #2082: `apps/desktop/src/daemon/repositories.ts` takes no base in a write to a work item, and every reader reads the base by its stored name. `apps/desktop/src/daemon/github.ts` takes a local base's name as its name on GitHub. The issue asks to change this producer.

**The login shell**

- F5. Five places write a line for the login shell: the search of R1 of `frame/design.md` prints them. `apps/desktop/src/daemon/pty.ts` starts the shell with `-l` alone and hands it no line. `executed`.
- F6. The lookup's line, the `PATH`'s and a pane's line, each run in fish 4.10.0, nushell 0.118, elvish 0.21, `/bin/tcsh`, `/bin/csh`, `/bin/ksh`, `/bin/dash`, `/bin/zsh` and `/bin/bash`. The last four ran each line as it stands. mksh and yash, which H1 names beside them, were not run: they are `unverified`, and a shell of that name that fails is told by its own words. tcsh and csh ended each with ``Unknown option: `-l'``. nushell and elvish ended the lookup with 0 and printed `$PATH` and `$(command -v claude)` as text, so the read of the `PATH` took `$PATH` as a `PATH`. fish ran the `PATH`'s line and the pane's. nushell and elvish refused the pane's line where a quoted word held an apostrophe. `executed`: a script in a scratch folder that started each shell with a home of its own.
- F7. `exec /bin/sh -c '…'` with the POSIX script inside gave the path of `claude`, the `PATH` and the exported config folder in fish, nushell, tcsh and csh. In elvish it gave the `PATH` the shell was started with, since elvish reads no `rc.elv` for `-c`. `executed`, as F6.
- F8. A line that reaches `/bin/sh` in an environment variable, unset before it runs, kept quotes, an apostrophe, a line end, a backtick, `$HOME` and `!` in fish, nushell, elvish, tcsh, zsh and bash. `executed`, as F6.
- F9. `/bin/bash -c 'exec -a "-tcsh" /bin/tcsh -i -c <line>'` read `.login` and `.tcshrc`, for csh alike. `executed`, as F6. A process started with another name in place of its path does the same, `executed` with Node's `argv0`.
- F10. `gh release download 4.10.0 --repo fish-shell/fish-shell` gives the archive of F1, of 17,249,260 bytes, and the fish inside it runs from any folder with no install, at `fish-4.10.0.app/Contents/Resources/base/usr/local/bin/fish`. `executed`. `/bin/tcsh` and `/bin/csh` stand on this Mac, listed by `/etc/shells`. `executed`.
- F11. The built app's stand-in shell in `apps/desktop/test` answers a line that holds `__owlery_path=`, so the marks stay in the line it is handed for a shell of its kind.
- F28. An earlier local install of Claude Code wrote the alias. Version 1.0.60 of its package builds the line `alias claude="<config folder>/local/claude"` with the whole path, and writes it into `.zshrc`, `.bashrc` or `.config/fish/config.fish` by the shell `SHELL` names. Its own advice, and that of the installed 2.1.358, is `alias claude="~/.claude/local/claude"`. `executed`: a search of the package's file and of the installed program.
- F29. What a shell with such an alias answers. `command -v claude` gives `alias claude=<text>` in zsh, with quotes where the text needs them, `alias claude='<text>'` in bash and dash, and the text alone in ksh, with quotes where needed. For a function zsh and bash give its name. A `/bin/sh` started from fish, nushell or tcsh sees no alias of theirs. fish's `alias` lists `alias claude <text>` and tells a function by `type -t`, tcsh's `alias claude` prints the text, and nushell's `which claude` gives a type and a definition. `executed`, as F6, with a home whose files hold the alias.
- F30. A pane's line, `exec claude …`, ends with 127 and "command not found: claude" in zsh where an alias alone names it. `executed`, as F6. The daemon asks the lookup when a window connects, for the notice of an old version, and keeps the answer. `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/daemon/adapters/claude.ts`.

**A record's prose**

- F12. A prototype of H3's rule and the base's reader were run over each version of a round record, an `inspection.md`, a `gaps.md` and a decisions file that any ref of this repository holds under `agentory/threads/`: 2,736 texts, of which 2,397 hold a block. Both found the same blocks in every one, neither refused a place, and no text holds a block inside a prose fence of three backticks. `executed`: a script in a scratch folder, over a clone. Each text was committed after the base's reader took it, so the run shows that nothing read today is lost, and shows nothing of a refused answer.
- F13. The pull request check runs on Python's standard library alone, and `apps/desktop/test/pr-check-folder.test.ts` names the files its `lib` folder holds.
- F14. `apps/desktop/test/record-blocks.test.ts` holds a table of texts with the lines each is refused at, which both readers can be given.
- F15. `pr-check/skills/settle/scripts/rule_changes.py` refuses a comment line in a design's section by a sentence of `pr-check/lib/fields.py`.

**The branches a person merges**

- F16. The settings dialog sends the patterns only where the person changed them, and stays open where the answer holds `said`. `apps/desktop/src/renderer/repository-dialogs.ts`.
- F17. `apps/desktop/src/shared/protocol-route.ts` matches a base's name without its remote against the patterns, and holds a merge where a pattern's syntax does not read.
- F31. The settings ask a `workItemPlan` each time they open, which names the clone's local branches, the remotes' and the default branch. `apps/desktop/src/renderer/repository-dialogs.ts`, `apps/desktop/src/daemon/worktrees.ts`.

**The base**

- F18. Every reader of the base reads the store's `baseBranch` at its own moment, so a write of it reaches the counts, the changes, the chain, the opening and the merge. `apps/desktop/src/daemon/repositories.ts` holds the one write of a work item's branch, which the rename in the window and the follow both call.
- F19. After `git branch -m`, the log of the renamed branch holds one line that names both names, and the branch still holds the commit a branch was cut from it at. After a delete no log tells of it. `executed`: a repository in a scratch folder. `apps/desktop/src/daemon/renamed-branch.ts` reads that line already.
- F20. `gh api repos/<owner>/<repo>/branches/<old name>` answers a renamed branch's old name with the branch under its new one, and a name that never stood with 404. GraphQL's `ref` and the REST ref of the old name give nothing. `executed` on two public repositories whose `master` became `main`.
- F21. A pull request's opening takes its base from `apps/desktop/src/daemon/github.ts`, and a merge given to Owlery goes on only where the pull request's base is that name. `apps/desktop/src/daemon/chain/pull-request.ts`. So a rename on GitHub, which moves the open pull request to the new name, holds the merge for good today. That GitHub moves it is `unverified`: GitHub's documentation says so, and the run of phase 5 answers it.
- F22. `apps/desktop/src/daemon/push-name.ts` tells the name a branch is pushed under, after a rename too.
- F23. An open pane keeps the environment it was started with, and `apps/desktop/src/daemon/chain-command-here.ts` reads the base from it.
- F24. `pr-check/lib/base_gained.py` reads a base by a commit, and no script of the check compares the name on a round's `target:` line, so a record that names the old base stays good.
- F25. `apps/desktop/src/shared/release-members.ts` finds a release's work items by the name of their base, and the release's own branch is stored by name.
- F26. On #2218's branch, read on 2026-12-31, `apps/desktop/src/daemon/work-item-writes.ts` tells which push, opening or merge of a work item is under way, and a look runs right before each.

**What a check of the tree holds a phase to**

- F27. `node scripts/file-sizes.mjs` refuses a file past 1,000 lines. At the commit read: `daemon-pull-request.ts` 997, `github.ts` 965, `record-blocks.ts` 881, `adapters/claude.ts` 855, `repositories.ts` 846, `daemon-work-items.ts` 807, each under `apps/desktop/src/daemon/`. On the branches of 0.24.0, read on 2026-12-31, `daemon-pull-request.ts` holds 999 and `daemon-work-items.ts` 887. `executed` with `wc -l`.
**#2237 and #2236, read and run on 2027-01-01**

- F32. What produces each place of #2237. The first: `apps/desktop/src/daemon/record-lines.ts` and its port take no HTML for a place that quotes. The second: `apps/desktop/src/daemon/prerequisites-record.ts` drops each refusal marked `unplaced` and asks the reader of answers, which takes the block for quoted. The third: a reader of an inspection takes the newest block that reads, and nothing asks what stands below it. The fourth: the inspection is read as one text, so a line one section leaves open pairs with a line of a later one. Each is what the issue asks to change. No place comes of the two languages differing: round 4 and round 5 of #2104 found no text the two read otherwise.
- F33. A prototype of H3's HTML and of H10, in the Python of the check, read each version of every Markdown text under `agentory/threads/` that a ref holds: 10,296 texts, 473 of them inspections. Every one gave the same blocks, refusals, notices and quotations as at `a4c6f201b`, and no inspection was refused. No text holds a line that opens such HTML, and no inspection a line that is `## Run <N>` alone, since AgenticSeal's inspector writes its own headings. So the history shows that nothing is lost and shows nothing of Owlery's own form. `executed`: a script in a scratch folder over a clone.
- F34. 4,560 first sections with at most one slip, each taken one followed by 24 sound second sections. At `a4c6f201b` 46 of 2,725 taken sections stop a later one. With the trial that round 5 of #2104 tried 11 of 2,690 still do, each by a comment left open below the verdict, which its later text does not meet. With H3's HTML added and that trial kept it is 30 of 2,755, since a `</pre>` ends what an earlier section left open. Read run by run it is none of 2,648. `executed`, as F33. The prototype took HTML left open as hiding nothing in the third count and as H3 has it in the last.
- F35. No version of an inspection in the history holds a heading of the second level, or a line that opens with `verdict:` in any case and stands in no block, below its last verdict. Eight spellings of a misspelt opener, each under `## Run 2` and under a heading of another wording, leave the older `cleared` standing at `a4c6f201b`, but for the indented one, which is refused there. The prototype refuses each at the newer section's heading. `executed`, as F33.
- F36. `apps/desktop/src/daemon/login-shell.ts` at `7fef113a0` answers at the shell's `close` alone, also after SIGKILL. The shell's `PATH` is asked again a minute after an ask that gave none. A shell that outlives SIGKILL was simulated by round 3 of #2099. That a real folder does this is `unverified`, and no run here can show it without an administrator's rights.
- F37. With `[ -z "$TMUX" ] && exec tmux` and a stand-in tmux, zsh and bash gave the lookup's line no answer, and a pane's line in a pseudo-terminal opened tmux in place of the program. With `$TMUX` set both printed `ok`. A line that also asks for a terminal, `[ -t 1 ]`, mended the lookup and not the pane. A line that asks for `$ZSH_EXECUTION_STRING` or `$BASH_EXECUTION_STRING` beside `$TMUX` mended both. `executed` in a scratch folder with a home of its own.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Write the lookup in fish's own language for fish | tcsh, nushell and elvish still fail, and each further shell takes a script of its own | `/bin/sh` runs one script in all of them (F7) |
| Drop `${…:-}` from the script, so fish reads it | nushell and elvish still print the script's words as an answer, and a session gets `$PATH` as its `PATH` | It mends the one form the issue names and leaves its class |
| Ask every shell through `/bin/sh` | zsh keeps `HISTFILE` unexported, so the file of a person's history is no longer kept from a role's commands | It takes something away from the shells that work |
| Install fish on the runner in CI for a case | Each run waits for a download from a package host, and fails with it | `/bin/tcsh` stands on every Mac and holds the mechanism. The run with a real fish is taken once, by the phase |
| Keep the walk and read on below a line of HTML alone | A quoted fence in a list and an unclosed fence still refuse a paid review | *Done when* names whatever Markdown the prose holds |
| Give the records' reader the answer reader's Markdown parser | The check has no such parser (F13), so the two would read one text in two ways | The port has to read as the daemon does |
| Read a block that a comment or a prose fence may be quoting | A finding quoted as an example is counted as one of the review | Guessing wrong is silent, and a refusal names its line |
| Pass over such a block in silence, as the base does for a prose fence | A finding under a fence that was left open is lost with no word | As above |
| Replace the walk for tables too | Tables read otherwise in records that stand | No reader of a table refuses a record, so the symptom does not come there |
| Refuse a pattern that matches no branch | A person cannot keep a branch that is still to come | The issue asks that it may stay |
| Have the window judge a Save's patterns by its plan | The plan is missing or old where git was slow, and the Save says nothing | The daemon reads the branches at the Save, as for #2036. At the opening the plan is the read itself (F31) |
| Tell a typo from a pattern between two branches, by a record of what each pattern matched | The first opening after the update holds no record, and names every pattern or none | One wording is true of both, and nothing is stored |
| Look for `~/.claude/local/claude` as a file where `PATH` holds no `claude` | A leftover the person no longer uses starts, and an alias to any other path stays unread | The alias says what the person starts |
| Expand the alias by running it, `claude --version` in the shell | Text of the person's is run to find out, with whatever it does | The coordinator's decision, and the text can be read |
| Take the `claude` on `PATH` where the alias is more than a path | A session runs without the account or the service the alias sets, and nobody is told | `plan.md` *Alternatives considered* |
| Leave `exec` out of a pane's line, so the shell expands the alias | The pane's process is the shell's, and the alias's options come before Owlery's | The lookup's file does the same with neither |
| Follow a base by looking for a branch that holds the start commit | Every branch cut from the base since holds it, so the work goes into another person's branch | Only git's own line, or GitHub's answer, tells of a rename |
| Rewrite the base in round 1's record | A record of a round that ran would say what the round did not read | The store holds the earlier names in place of it (H5) |
| Open the pull request against the repository's default branch where the base is gone | The work goes into a branch nobody chose | The person names the base |
| Offer "Change the base…" at every time | A base moved by a press during a chain gives rounds that read two bases | The issue asks for it where the base is gone |
| Ask GitHub for each base's name at every read | A call for each work item at each read, against 5,000 requests an hour that the person's other tools share | Asked right before an act, where a wrong name does harm |
| Mend the four places of #2237 by the four fixes the rounds tried | A comment left open below a verdict still stops a later inspection, and the fix of `<pre>` adds a state the trial does not meet | F34. The trial's later text has to hold every line that can end something, and falls behind each change of the rule. Its section count is a second mechanism beside it |
| One reader that both languages share, as the daemon's bundled for the check | A connected repository's check needs Node beside Python, and a bundle is kept in step with its source | None of the four places comes of a difference between the two (F32), so it would end none |
| One trial of every record with what will be written below it | It answers the fourth place alone, and an inspection already committed stays stopped | F34 |
| Read a round's record finding by finding, as an inspection run by run | A finding whose heading stands in a fence is cut in two, and its refusals change again after five rounds | A round is written once, and the trial close of each finding holds there |
| Refuse each opener that is misspelt, in place of asking what stands below the last verdict | Two backticks and another word are still passed over, and a section with no block at all | A list of spellings is never whole |
| Refuse a plan's block in a comment too | A wait that the framer took out by a comment stops the build | A comment that closes is no slip |
| Give up the shell by one line and start another at each ask | One more process each minute that nothing can end, until the folder answers | H11 |
| Have the command of the sentence run with none of the terminal's variables | The words differ by the shell the person types in, and which variables a terminal sets is an open list | The issue asks for what to look for, and H12 says it |
| Tell the person to have the line ask for a terminal, `[ -t 1 ]` | A Claude Code pane has a terminal and still opens tmux | F37 |
