# Design: 1797902740-a-crafter-opens-the-section-each-step-names

The tree as read at `6ec1da435`.

## Scope

A crafter of the chain opens the part of a document its step needs, waits on a long run with a bound, and breaks the seams its change touches, and every role reads files in a form that keeps its context small. The work carries issue #1791 and weighs five AgenticSeal commits. A path below that opens with `agents/`, `skills/` or `workflows/` stands under `apps/desktop/role-bundle/`.

Words this file uses. **The rules file** is the text the daemon appends to a role session's system prompt, or the chain command writes for a pane's subagent: a head, the core, the agent contract, then the documents the stage's entry in the workflow file names, each whole. **A seam** is a call that wires in a unit a change moved out of a module, or a behaviour a case held that a change removes, moves or narrows.

What produces the cost the issue reports is the launch and not a step. The rules file of a build and of a fix pass carries `skills/implement/SKILL.md` whole, and a build's carries `skills/verify/SKILL.md` whole too, and the file's head tells the role not to open them again. A change of step 1 alone would leave the bytes where they are (`frame/grounding.md` F1 and F2).

In scope:

1. **`workflows/owl-chain.json`**: the stages `build` and `fix-pass` stop carrying `skills/implement/SKILL.md`, and `build` stops carrying `skills/verify/SKILL.md` (H1).
2. **`agents/crafter.md`** *Order of work*, steps 1, 2, 5, 8 and 9: each names the parts it opens (H2). The openings of `skills/implement/SKILL.md` and of `skills/verify/SKILL.md` stop saying who carries or follows them whole (H3, H4).
3. **`skills/agent-contract/SKILL.md`** gains rule 23, on where a shell command reads, and rule 24, on a search's paths and a file's part (H5). `skills/implement/framing.md` *Bound each call, not the reading* cites rule 24 in place of its own form (H7).
4. **`skills/verify/SKILL.md`** *Scope: cheap and often, broad and once*: the wait on a long run holds a bound inside its command (H4).
5. **The seams a builder breaks**: step 6 of `agents/crafter.md` (H2), one paragraph of `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test* (H3), two rows of the table of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* (H4), and in `skills/code-review/SKILL.md` *Probes and regression tests* the row on a regression test and the paragraph on seams (H6).
6. **`docs/architecture.md` and `docs/architecture.ko.md`** *What each session loads*: the sentences that name the documents of the crafter's two stages (`## Rule changes`).
7. **Two test files of their own**, each named in the reader map of `scripts/suite-reads.mjs` for `apps/desktop/role-bundle`. `apps/desktop/test/role-bundle-opens.test.ts`, of the layer `logic`, holds what a role opens and at which step. `apps/desktop/test/role-bundle-wait.test.ts`, of the layer `process`, runs the wait command that `skills/verify/SKILL.md` states.
8. **The existing cases that state what this work changes**: in `apps/desktop/test/claude-roles.test.ts` and `apps/desktop/test/workflow.test.ts` the documents of the crafter's two stages, with the comment in the first that says why a build carries the verify skill; in `apps/desktop/test/role-bundle-shared-skills.test.ts` the case on the verify skill's opening; and in `apps/desktop/test/role-bundle-texts.test.ts` the expectation on the paragraph that opens **A suite's command runs to its exit code in one call**, with the comment there that names the verify skill as carried by the build's launch.

Out of scope, each with why:

- **`a77887e2`, the test files the plan's last phase leaves to the broad run.** Open issue #1182 holds that question with a measure to take first, and `docs/testing.md` *The runs of a work item* states the set a phase runs today (`frame/grounding.md` F9).
- **The framer's and the settler's rules files**, which carry `skills/implement/SKILL.md` whole too. The issue asks for the crafter alone, and no reading of those two roles' cost stands (*What the daemon could do beyond the issue*, item 1).
- **`agents/framer.md`, `agents/proofer.md`, `agents/inspector.md` and `templates/records/sdd-plan.md`.** The issue lists them, and none of the five commits changed them (F8). Rules 23 and 24 reach each of those roles through the contract, which every rules file carries.
- **`apps/desktop/role-bundle/taken.json` does not change.** Each text this work rewrites still lists a commit that neither this work nor another weighed (F10).
- **A repository's own workflow file.** One that names the two documents for its build goes on carrying them (S4).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, a build's launch | Given a work item on the Owl Chain, when its build starts, then the rules file holds the core and the agent contract and no document after them, in a role session's file and a pane's alike | The cases of the documents of each pair in `apps/desktop/test/claude-roles.test.ts` and `apps/desktop/test/workflow.test.ts`, which read the bundle's workflow in the tree |
| S2, a fix pass's launch | Given the same, when a fix pass starts, on a round, a batch of comments, a failed check or a merge, then the rules file holds `skills/implement/fix-pass.md` alone after the two | The same cases |
| S3, the parts each step opens | Given the crafter's definition, then each step names the parts of `skills/implement/SKILL.md` it opens, each part stands in that file, and no step says to open or follow that file whole | A case that reads the definition and the file in the tree. What a crafter does under it is the orchestrator's run (`frame/plan.md` *Phases*) |
| S4, a workflow of a repository's own | Given one whose build names `skills/implement/SKILL.md`, when a build starts, then its rules file carries the document whole, and rule 24 has the crafter read each part there | The existing cases of a repository's own workflow, and the case that reads rule 24 |
| S5, a part the text no longer holds | Given a step that names a part its file lacks, as after a merge that renamed a heading, then the crafter reads that file whole | The case that reads rule 24. The bundle's case on cited sections refuses such a text before it ships |
| S6, a search and a section | Given any role's rules file, then the contract in it has a search over more than one file print its paths first, and a file opened at the part the step names | A case that reads rule 24 in the tree and that each pair's documents hold the contract |
| S7, a read outside the three directories | Given any role's rules file, then the contract in it keeps a shell command's reads inside the worktree, a clone and the scratch directory, and names `Read` for every other file | A case that reads rule 23 in the tree |
| S8, a wait on a run that ends | Given a run started as H4 shows, when it ends, then the wait ends and the exit-code file holds the run's code | `apps/desktop/test/role-bundle-wait.test.ts` takes the two commands from the file in the tree, puts paths and a command in place of the placeholders, and runs them |
| S9, a wait on a run that was killed | Given such a run killed before its last act, then the wait ends before its bound, and no exit-code file stands | The same file |
| S10, a wait where `kill -0` is refused | Given a PID that runs and that the caller may not signal, as in a role session's sandbox, then the wait does not end as if the run were gone | The same file, with the PID 1 in the PID file: `kill -0 1` is refused to a user who is not root. The case starts the wait, sees it still waiting after its first check, and stops it by its PID |
| S11, no poll | Given the bundle's texts, then none asks a party to poll a run | A case that reads each text of the bundle and finds the word in the one sentence of `skills/verify/SKILL.md` that forbids it |
| S12, a seam the build touched | Given a phase whose diff touches a seam, then the crafter's step 6 has it break the seam and keep a case that fails on the break, and the phase record holds the claim | Cases that read the texts of H2, H3 and H4 in the tree |
| S13, a round reads the claim | Given such a claim, when a round reads the build in stage 2, then it checks the claim against the seams it listed from the diff, and runs no break of its own | A case that reads H6 in the tree |
| S14, a work item in flight | Given a build that ran under an earlier release, when its fix pass runs under this one, then nothing of its records changes form | Read: no field, heading or block of a record changes |

## User flow

The work changes no flow a user follows.

## Data & interfaces

Each handover is the exact text, given as the lines the build takes out (`-`), the lines it puts in (`+`) and a line of context around them. `…` stands between two places of one file. A build that finds a `-` line changed by a merge of the base keeps what the base says and puts the `+` text beside it. The build rewraps a paragraph it changes at the width of its file, and a case reads these texts with runs of white space collapsed.

| # | Handover | Read by |
|---|---|---|
| H1 | The documents of the stages `build` and `fix-pass` | The daemon and the chain command at each launch, and the ledger, whose entry's `given.documents` copies the list |
| H2 | The crafter's *Order of work* | The crafter at a build and at a fix pass |
| H3 | The opening of `skills/implement/SKILL.md` and its paragraph on seams, whose bold opening is cited as *Break each seam the change touches, and keep a case that fails on the break* | The crafter, and the cases on cited sections |
| H4 | The opening of `skills/verify/SKILL.md`, the wait on a run, and the two rows of the table | The crafter, the proofer, and `apps/desktop/test/role-bundle-wait.test.ts`, which runs the two commands |
| H5 | Contract rules 23 and 24, by these numbers and headings | Every role, and each text that cites `contract rule 24` |
| H6 | What a round owes a seam | The proofer |
| H7 | The framer's form of a large read | The framer |

In H1, phase 2 changes both lines. In H2, phase 2 writes steps 1, 2, 5, 8 and 9 and phase 3 step 6. In H3, phase 2 writes the opening and phase 3 the paragraph. In H4, phase 1 writes the wait, phase 2 the opening and phase 3 the rows. Phase 1 writes H5 and H7, and phase 3 writes H6.

**H1, `workflows/owl-chain.json`:**

~~~~diff
     "frame": { "role": "framer", "agent": "agents/framer.md", "documents": ["skills/implement/SKILL.md", "skills/implement/framing.md", "docs/forms/the-rule-changes.md"], "provider": "claude", "model": "opus" },
-    "build": { "role": "crafter", "agent": "agents/crafter.md", "documents": ["skills/implement/SKILL.md", "skills/verify/SKILL.md"], "provider": "claude", "model": "opus" },
+    "build": { "role": "crafter", "agent": "agents/crafter.md", "documents": [], "provider": "claude", "model": "opus" },
     "round": { "role": "proofer", "agent": "agents/proofer.md", "documents": ["skills/code-review/SKILL.md"], "provider": "claude", "model": "opus" },
-    "fix-pass": { "role": "crafter", "agent": "agents/crafter.md", "documents": ["skills/implement/SKILL.md", "skills/implement/fix-pass.md"], "provider": "claude", "model": "opus" },
+    "fix-pass": { "role": "crafter", "agent": "agents/crafter.md", "documents": ["skills/implement/fix-pass.md"], "provider": "claude", "model": "opus" },
     "judgment": { "role": "orchestrator", "agent": "agents/orchestrator.md", "documents": ["docs/forms/the-round-record.md"], "provider": "claude", "model": "opus" }
~~~~

**H2, `agents/crafter.md`:**

~~~~diff

-1. Open `skills/implement/SKILL.md` and follow it: the precedence, the file
-   set, test-first, the closing memo and the fix pass.
+1. Open these parts of `skills/implement/SKILL.md`, and no other part of it
+   at this step: `skills/implement/SKILL.md` *1. Read the documents that
+   outrank the code first*, `skills/implement/SKILL.md` *2. Implement
+   test-first, and let each rule name its test*, and, on a reference root,
+   the paragraph of `skills/implement/SKILL.md` *Document layout — two roots,
+   three lifetimes* that opens "A `specs/` the project kept before the
+   plugin". Each later step names the other parts of that file and of
+   `skills/verify/SKILL.md` that it opens, and opens them there, as contract
+   rule 24 states. List the headings and the bold openings of both files
+   once, at this step, and open a step's parts in the call that makes its
+   other reads, since each further call pays your whole context again.
+   Before the first row of `gaps.md` that you write or close, at whichever
+   step that falls, open `skills/implement/SKILL.md` *4. The closing memo —
+   only what the diff cannot show*, which gives each row its form.
 2. Read the work item: `routing.md`, `frame/design.md`, `frame/plan.md`,
    `frame/questions.md`, the earlier `trail/phases/`, `agentory/follow-up.md`, and
-   every coordinate the handoff names.
+   every coordinate the handoff names. Where a row of `frame/questions.md`
+   gives its question to `the work`, open the paragraph
+   `skills/implement/SKILL.md` *A row's `Who can answer` cell takes one of
+   three values*, which says what the phase does with it.
 3. Say whether the frame holds before you build to it, as the rule *The
…
    session of the daemon alone: a pane's session hands no build stage.
-5. Read what the phase changes against the table in `skills/verify/SKILL.md`
+5. Open `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*,
+   whose subsections are part of it, and `skills/verify/SKILL.md` *A unit: a
+   break by hand*, which this step and the next two work from. Where the
+   phase adds, changes or removes a line of a keep file, open
+   `skills/verify/SKILL.md` *An absence claim is only as good as the search
+   behind it* too. Where the phase changes a document of the policy root,
+   open first the row of the table of `skills/implement/SKILL.md` *Document
+   layout — two roots, three lifetimes* whose first cell reads `docs/`. Read
+   what the phase changes against the table in `skills/verify/SKILL.md`
    *The narrow command still has to be able to fail*. Build the phase as a
…
    `git -C "<worktree>" diff --quiet -- "<file>"`, which exits 0 once the file
-   is the committed one again.
+   is the committed one again. Break each seam your change touches the same
+   way, as `skills/implement/SKILL.md` *Break each seam the change touches,
+   and keep a case that fails on the break* states.
 7. Run the set the *Phase boundary* row of `skills/verify/SKILL.md` *Scope:
…
    language, `## English prose rules`, or `## 문장 규칙` where `Record
-   language` in the `agentory/` root's `config.json` is Korean; then write
+   language` in the `agentory/` root's `config.json` is Korean, and in the
+   same call open the two paragraphs `skills/implement/SKILL.md`
+   *`trail/phases/phase-N.md` holds one section, `## What this phase found`:
+   what a reader in another context acts on that `plan.md`'s cells do not
+   hold* and `skills/implement/SKILL.md` *A record names a commit only after
+   `git` read it, and a pull request or a workflow's run only as the prompt
+   gives it*; then write
    `trail/phases/phase-N.md` from `templates/records/sdd-phase.md`, each
…
    of step 7's run and of the phase record steps 5 and 8 write; steps 5 and
-   6 otherwise hold for each fix. The pass runs in the work item's
+   6 otherwise hold for each fix. Before you write the first close block, open
+   the paragraph `skills/implement/SKILL.md` *A record names a commit only
+   after `git` read it, and a pull request or a workflow's run only as the
+   prompt gives it*. The pass runs in the work item's
    worktree, which the first line of its prompt names by the absolute path
~~~~

**H3, `skills/implement/SKILL.md`:**

~~~~diff
 Methodology for implementing against a written design, leaving a case behind
-each rule, and closing the loop with review. Opened by the `crafter` agent at
-its first step; usable directly.
+each rule, and closing the loop with review. The crafter opens the parts of
+this file that `agents/crafter.md` *Order of work* names, each at the step
+that names it. The file is also usable directly.

…

+**Break each seam the change touches, and keep a case that fails on the
+break.** After its commit the party that builds lists the seams its diff
+touches, by the row of the table of `skills/verify/SKILL.md` *The narrow
+command still has to be able to fail* that opens "A seam the change touches".
+It breaks each one by hand, as `skills/verify/SKILL.md` *A unit: a break by
+hand* states, and runs the narrow tests of the modules on both sides of the
+seam against the break. Where no case fails on a break, it keeps the case or
+the assertion that held the seam, or writes a case that fails on the break.
+Where a row of `frame/design.md` `## Removes`, or a sort the frame gave, had
+it remove that case, keeping the case is a departure from the frame, which
+goes where the rule of `agents/crafter.md` *The frame is judged before it is
+built to* sends one. Each break is a break's claim in the phase record, in the
+form *3. The SDD file set* below gives. The sentence that introduces its
+fenced block names each seam the run broke: a case by its test file and the
+opening words of its title, a call by its `path#unit`. Where a break survived,
+that sentence also names the case the party kept or wrote, and the line of the
+run that shows it red. A fix pass writes no phase record, so it writes the
+seam, the command and the last line it printed in its close block's `answer:`.
+
 **Three failed fixes stop the work.** The same bug through three failed
~~~~

**H4, `skills/verify/SKILL.md`:**

~~~~diff

-The build stage's rules file carries this file whole. Every other party
-opens the section its own text cites. The broad gate is Owlery's to run, as
+Each party opens the section its own text cites, at the step that cites it. The broad gate is Owlery's to run, as
 `agents/inspector.md` *Owlery holds that the gate passed on the audited
…
 17), reads the exit code as contract rule 1 states, and opens the file for
-its failing lines where the code is not 0. A suite that runs longer than
-one call may run starts in the background, and the party waits on it with
-one command that ends when the run ends. No call polls a run or reads its
-output before it ends, since each such call pays the party's whole context
-again.
+its failing lines where the code is not 0.
+
+**A run that lasts longer than one call may run starts in the background, and
+the party waits on it with a bound inside its command.** Any other run the
+party starts to work beside, such as a timing script or a probe, starts the
+same way. The command that starts it writes the run's PID to a file under the
+scratch directory as its first act, and the run's exit code to a file there
+as its last act. Each run has two such files of its own. A command that holds a
+single quote stands in a script under the scratch directory, which `<command>`
+then names, and a double quote in `<command>` stands as it is. Each path in
+these commands stands in double quotes, a path that `<command>` names among
+them, since a scratch folder's path can hold a space:
+
+```
+sh -c 'echo $$ > "<scratch>/<run>.pid"; <command> > "<scratch>/<run>.txt" 2>&1; echo $? > "<scratch>/<run>.exit"'
+```
+
+The party waits with a foreground call, whose timeout is 600,000 ms, the most
+one call may run. Its command ends at the first of three: the exit-code file
+stands, the run's PID is gone, or the bound of 540 seconds has passed:
+
+```
+i=0; until [ -f "<scratch>/<run>.exit" ] || kill -0 "$(cat "<scratch>/<run>.pid")" 2>&1 | grep -qi 'no such process' || [ "$i" -ge 540 ]; do sleep 5; i=$((i+5)); done
+```
+
+The command reads the words `no such process` and not the exit code of
+`kill -0`: in a role session each call runs in a sandbox of its own, which
+refuses `kill -0` on a run that another call started, so its exit code says a
+running run is gone. Where the call ends with no exit-code file and the PID
+still stands, the party takes the next such call. Where it ends with no file
+and the PID gone, the run was killed before its last act. No call waits on a
+run while another call waits on it, and no wait waits for a line of the run's
+output, which a run that dies first never prints. No call polls a run or reads
+its output before it ends, since each such call pays the party's whole context
+again. The party opens the output after that, for its failing lines or for why
+the run died.

…
 | Logic | The tests covering that file. |
-| Names or places only: a unit, file or directory renamed or moved, with its body, signature and output unchanged | Every file that named the old name or path. The existing cases, run at the new name or path, prove it, with a census showing the old spelling is gone from the files no case imports: an entry in the census of old spellings where the repository keeps one, and otherwise the search for the old spelling and its empty result in the phase record. It owes no case written new and no break of a unit, because it adds no behaviour. A unit whose body, signature or output changes beside its name is the *Logic* row. |
+| Names or places only: a unit, file or directory renamed or moved, with its body, signature and output unchanged | Every file that named the old name or path. The existing cases, run at the new name or path, prove it, with a census showing the old spelling is gone from the files no case imports: an entry in the census of old spellings where the repository keeps one, and otherwise the search for the old spelling and its empty result in the phase record. It owes no case written new and no break of a unit, because it adds no behaviour. A move that touches a seam of the next row owes that seam's break. A case only re-pointed to the new name or path, with its assertions unchanged, touches no seam. A unit whose body, signature or output changes beside its name is the *Logic* row. |
+| A seam the change touches: a call that wires in a unit the change moves out of a module it splits, or a behaviour a case held that the change removes, moves or narrows | A break of the seam that a case left after the change fails on: the call taken out or turned into a failed try, or the code changed so that the removed assertion would be false. A call a split wires in is held by the cases of the modules on both sides of it, and a case that holds only the extracted unit does not hold the call. Where no case fails on the break, the seam is unheld: the case or the assertion that held it stays, or a case that fails on the break is written, whether or not a case at the base failed on the same break. No party breaks a seam at the base to decide whether a case is owed. |
 | A merge, or a dependency bump | What reads a path the merge changed: each test file that reads one, each heavy command whose input, as `Check inputs` of the `agentory/` root's `config.json` names it, holds one, and the broad gate after the rounds. A run whose input the merge did not touch still holds, and a crafter's prompt names those it touched since the newest building stage ended. |
~~~~

**H5, `skills/agent-contract/SKILL.md`:**

~~~~diff

+## 23 Keep shell reads inside your three directories, and open no saved result
+
+A shell command that reads a path outside your session's folders can wait for
+a person's approval. In a pane a background agent's prompt waits in the
+session that started it, and nobody may answer it for as long as the run
+lasts. In a role session of the daemon no person is asked, and the system
+refuses some of those reads. Claude Code saves a result longer than it shows
+inline to a folder of its own, so a read of that file is such a read.
+
+- **A shell command reads no file outside the worktree you work in, a clone
+  you made and your scratch directory** (rule 17), by `cat`, `sed`, `head`,
+  `tail`, `grep`, `wc` or a redirect from it. These name the rule, not a list
+  of it. Running a program is not such a read, and neither is a git command
+  run in the worktree, such as `git show <branch>:<path>`.
+- **A file outside the three is opened with the `Read` tool**, a document of
+  the bundle and a file of the records root in the git common directory among
+  them. `Read` pages a file by `offset` and `limit`, and `Grep` and `Glob`
+  search such a file where you hold them. No shell `grep`, `find` or `rg`
+  names its path.
+- **A command whose output may pass what Claude Code shows inline is narrowed,
+  or writes its output to a file of your scratch directory** in the form rule
+  1 gives for its exit code, `cmd >"<scratch>/out.txt" 2>&1; echo $?`, and you
+  read that file by range.
+- **No tool opens a file Claude Code saved a result to**, the path a result
+  names beside its preview. Make the call again, narrowed so that it fits, or
+  with its output in your scratch directory.
+
+## 24 Print a search's paths before its lines, and open a file at its section
+
+A call's output stays in your context, and you pay for it again on every later
+turn. A search over more than one file and a file opened at a section take the
+forms below, and you read the whole of what a form prints.
+
+- **A search over more than one file prints its paths first**: `Grep` in the
+  mode that lists files, `git grep -l '<words>'`, or `git grep -c '<words>'`
+  where the count in each file is what the step reads. A later call prints the
+  matching lines of only the files the step reads next.
+- **A file is opened at the part its step names.** A section runs from its
+  heading's line to the next heading of the same or a higher level. A
+  paragraph a step names by its bold opening, and a row of a table a step
+  names by its first cell, is that paragraph or that row alone. Find the part
+  by the words the step gives, and never by a line range you guess. A `Grep`
+  for `^(#{2,6} |\*\*)` with line numbers lists a document's headings and its
+  bold openings, and `Read` then takes the part by `offset` and `limit`. In
+  the worktree, a clone or your scratch directory,
+  `sed -n '/^## <heading words>/,/^## /p' "<file>"` prints a section whose
+  heading has two `#`, and
+  `sed -n '/^### <heading words>/,/^#\{2,3\} /p' "<file>"` one whose heading has
+  three. A part your rules already hold is read there. Where a step names a
+  file and no part of it, or the part is not found, read the file whole.
+- **A command whose whole output the step acts on stays whole.** Examples, and
+  no list, are a search whose every matching line the step judges, such as the
+  list of a fact's statements that rules 12 and 19 ask for, the absence search
+  of a keep file and a finding's `evidence:` command; a diff a round or an
+  inspection reads; and a probe's figures.
+
~~~~

**H6, `skills/code-review/SKILL.md`:**

~~~~diff
 | Probe | a temporary test that settles what reading cannot | the proofer writes it, named `test_tmp_*`, and runs it once; contract rule 7 says where it is deleted and where it stays; what it settled goes into the record's `## Probes` |
-| Regression test | a test that should exist and does not, judged by `skills/verify/SKILL.md` *The narrow command still has to be able to fail*: a rename or a move owes no case written new and no break of a unit, so neither is missing from one | the proofer does not write it: it is a `should` finding whose `location:` names the file it belongs in |
+| Regression test | a test that should exist and does not, judged by `skills/verify/SKILL.md` *The narrow command still has to be able to fail*: a rename or a move that touches no seam that section's table names owes no case written new and no break, so neither is missing from one | the proofer does not write it: it is a `should` finding whose `location:` names the file it belongs in |

…
 name its test*), and reads the build's claim of that break in stage 2 as
-a claim. A diff that splits no module and removes, moves or narrows no
+a claim. It reads there too the build's claim of a seam's break, in the
+phase record or in a close block's `answer:`: that the claim names each seam
+the round listed, that what the break replaced is the seam, and that the run
+held the tests of the modules on both sides of it. A claim that does not is
+no ground that a case holds the seam. A diff that splits no module and removes, moves or narrows no
 case touches no such seam, and the yes to stage 1's third question says
~~~~

**H7, `skills/implement/framing.md`:**

~~~~diff
 steps 2 and 3 at once; six is a default and not a measured limit. A large
-file is read by range: `Read` pages it, `sed -n '<a>,<b>p'` is the shell
-form, and a `wc -l` goes out beside the other reads.
-
+file is opened at the section the step names, as contract rule 24 states, and
+`Read` pages it where the step names none. A `wc -l` goes out beside the
+other reads.
+
~~~~

## What the daemon could do beyond the issue

None of these is built here.

1. **Carry a part of a document in place of the whole.** The framer's and the settler's rules files hold `skills/implement/SKILL.md` whole, and each role reads a few of its sections. The daemon builds that file, so a stage's entry could name sections, and the role would then spend no call on opening them. That changes the form of a workflow file, which a repository's own workflow shares. No open issue holds it. The framer handed the orchestrator the text of one.
2. **Say what a role opened.** The daemon reads each role session's stream as it arrives, so it could keep, beside a stage's ledger entry, which documents and which parts the session read and how many bytes each call returned. The reading AgenticSeal took from transcripts would then stand in Owlery's own ledger, for each role and each release. The same text names it as the measure the first item needs.
3. **Wait for a run in the agent's place.** The daemon already runs a heavy command for a pane and knows when it ends. It could hand a session one call that returns when a named run ends, in place of the shell loop of H4. No open issue holds it, and the bound of H4 costs one call for each nine minutes, so this framer drafts none.

## The reading that shows the change acted

The saving the issue quotes was read from runs of the plugin. Two readings of the daemon's own ledger, `ledger.jsonl` of its run folder, show it here.

- **That it acted**: an entry whose `chain.kind` is `build` holds an empty `given.documents`, and one of a fix pass holds `skills/implement/fix-pass.md` alone. Entries before this work hold the two documents each. The bytes of the rules file fall from 81,338 to 33,453 for a build and from 75,612 to 48,327 for a fix pass, rules 23 and 24 counted (F3).
- **That it saved**: the sum over `usage.models` of `cacheReadTokens` and `cacheWriteTokens` of an entry, compared as medians between the entries whose `given.documents` names `skills/implement/SKILL.md` and those whose does not, for one kind of stage and one model. The entry holds no count of turns, and a phase's size moves the sum more than this change does: the parts opened early leave about 31 KB less on each turn, near 5 % of a crafter's cache reads (F4). So the ledger shows it only over many entries. The run of `frame/questions.md` Q1 compares two builds of one fixture.

## Rule changes

- change
  file: docs/architecture.md
  section: What each session loads
  from: For a crafter's fix pass they are `skills/implement/SKILL.md` and `skills/implement/fix-pass.md`, and for its build `skills/implement/SKILL.md` and `skills/verify/SKILL.md`. An inspector has none after the two.
  to: For a crafter's fix pass the document after the two is `skills/implement/fix-pass.md`. A crafter's build and an inspector have none after the two. The crafter opens a part of `skills/implement/SKILL.md` or of `skills/verify/SKILL.md` at the step of its definition that names the part, because a session pays on every turn for what its launch carries (issue #1791).
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: crafter의 수정 패스에서는 `skills/implement/SKILL.md`와 `skills/implement/fix-pass.md`이고, 구현 단계에서는 `skills/implement/SKILL.md`와 `skills/verify/SKILL.md`입니다. 검수자는 두 문서 뒤에 오는 것이 없습니다.
  to: crafter의 수정 패스에서는 `skills/implement/fix-pass.md`입니다. crafter의 구현 단계와 검수자는 두 문서 뒤에 오는 것이 없습니다. crafter는 `skills/implement/SKILL.md`와 `skills/verify/SKILL.md`에서 자기 정의의 단계가 이름으로 드는 부분을 그 단계에서 엽니다. 실행이 실어 준 것은 세션이 턴마다 값을 치르기 때문입니다(이슈 #1791).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The crafter's step that opens `skills/implement/SKILL.md` and follows it | `apps/desktop/role-bundle/agents/crafter.md`, *Order of work* step 1 | H2, where each step names its part |
| The carry of `skills/implement/SKILL.md` by a build and a fix pass, and of `skills/verify/SKILL.md` by a build | `apps/desktop/role-bundle/workflows/owl-chain.json`, the stages `build` and `fix-pass` | H1 and H2 |
| The sentence that a build's rules file carries the verify skill whole, and its pin | `apps/desktop/role-bundle/skills/verify/SKILL.md`, its opening; `apps/desktop/test/role-bundle-shared-skills.test.ts`, the case on that opening | H4. The case holds the new sentence, and that the opening claims no whole carry |
| The wait on a long suite with no bound, and its pin | `apps/desktop/role-bundle/skills/verify/SKILL.md`, *Scope: cheap and often, broad and once*; `apps/desktop/test/role-bundle-texts.test.ts`, the expectation on that paragraph | H4 and S8 to S11 |
| The framer's own form of reading a large file by range | `apps/desktop/role-bundle/skills/implement/framing.md`, *Bound each call, not the reading* | Contract rule 24, which H7 cites |

Framed 2026-12-22 by framer, before the build.
