# Design: the role bundle's texts hold what it ships

Issues #489, #499 and #500, one work item. Each changes the texts of the role bundle Owlery ships, `apps/desktop/role-bundle/`, and the prompts the daemon builds for the roles that read them.

## Grounding

The tree as read at `7c78de56`, this branch's head, cut from the release branch at `60b54542`. The two files of the bundle that #54 changes and this work changes too, `agents/crafter.md` and `skills/verify/SKILL.md`, and the bundle's `README.md`, `test/role-bundle.test.ts` and `src/daemon/chain.ts`, were also read at `3319ed90`, the tip of #54's branch on 2026-11-30, with `git show`. Each row says which commit it stands on. A label says how the fact was reached: `executed` for a command's output, `read` for a file opened. The framer ran no suite, no typecheck and no gate.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Where Owlery started*, the paragraph **What Owlery took from AgenticSeal is Owlery's own from the day it was taken, and Owlery follows no release of AgenticSeal** (`:206`, read) | A citation of a file the bundle lacks is not answered by copying AgenticSeal's file in. It is rewritten to what Owlery holds, or the file comes in as an idea of its own, by an issue. `frame/plan.md` *Alternatives considered* row 1 weighs the copy. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph **The role bundle holds one document for a pane's session and one hook, restates no order, and the orchestrator's definition is Owlery's own** (`:322`, read) | The citations of AgenticSeal's three `orchestration.md` files get no document of the order in return. The order is Owlery's code, and the bundle's two texts on it are `skills/inspection/SKILL.md` and `agents/orchestrator.md`. |
| `apps/desktop/role-bundle/README.md` *What the bundle leaves out*, last paragraph (read at `7c78de56` and `3319ed90`) | It says the taken documents "still name AgenticSeal's commands, scripts, the orchestrator and AgenticSeal's local mode", and gives each role's text to the issue that builds its stage. This work takes the citations out of that sentence's reach and rewrites the sentence (*Scope* item 13). The sentences that name the orchestrator's acts or local mode and cite nothing stay with those issues (*Out*). |
| `docs/testing.md` *The runs of a work item*, the paragraph **A work item runs the whole suite in two places** (`:99`, read) | It names the test files a phase and a fix pass run and is silent on the typecheck. *Rule changes* adds the sentence. |
| `agentory/config.json` (read at `7c78de56`) | `Heavy commands` names `test`, `test:app` and `install`. `Broad gate` is `node scripts/gate.mjs`, which runs `pnpm -r run check`, and `apps/desktop/package.json` defines `check` as `pnpm run typecheck && pnpm run test` (read). So the gate runs the typecheck whatever this work decides. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule **A heavy check runs where its input changed** (read) | A merge of the base owes a check only where the merge's diff touches what the check reads. Kind C13 of the typecheck rule follows it. |

| Fact | How it was reached |
|---|---|
| The issues | `gh issue view <N> --json title,body,comments` for 489, 499 and 500 on 2026-11-30 (executed): no issue holds a comment. |
| The latest release's `### Process changes` | `gh release view --json tagName,body` (executed, 2026-11-30): `v0.2.0` holds one row, of 2026-11-28, on the repository's `CLAUDE.md`. It changes nothing this work reads. |
| `agentory/follow-up.md` | It does not stand at `7c78de56` (executed: `ls`). |
| The bundle's citations, by kind | A probe script under the framer's scratch folder read each Markdown file of the bundle through `git ls-tree` and `git show`, at `7c78de56` and at `3319ed90` (executed, exit 0 at both). It sorts each span between backticks, each line of a fenced block and each frontmatter `skills:` entry into the kinds of *Data & interfaces*, *The kinds of citation*. At `7c78de56` it lists 53 paths the bundle does not ship, 3 paths with a unit, 3 folders it does not ship, 17 inline and 6 fenced commands of AgenticSeal's CLI, 1 script's bare name and 3 names of skills it does not ship. It lists 45 section citations, and each cited heading or bold lead stands in its file at both commits. |
| The same list, as a search a reader can run | `git grep --no-color --no-line-number -P '<pattern>' -- apps/desktop/role-bundle ':!agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships'`, with the pattern of `frame/plan.md` *Phases*, from the repository's top (executed). At `7c78de56` it prints 105 lines. At `3319ed90` (`git grep … 3319ed90 -- apps/desktop/role-bundle`) it prints 91: #54 took every such line out of `agents/crafter.md` and left 12 in `skills/verify/SKILL.md`. Outside `agents/crafter.md`, `skills/verify/SKILL.md` and `README.md` the two outputs are the same (executed: `diff`). Two lines are kept, in `frame/keep-3.txt`: the notice's line, in #54's words at `3319ed90`, and the line of `agents/proofer.md` that holds `a.py:41`. *Scope* items 11 and 12 name every other line by its target. The phase's keep command exits 1 at `7c78de56` (executed). |
| What #54 leaves in the two shared files (read and executed at `3319ed90`) | `agents/crafter.md` cites one folder the bundle does not hold, `bin/`, in **Find the runner, and type the narrow form**: it names a folder of the repository worked in, kind J. `skills/verify/SKILL.md` still cites `skills/verify/orchestration.md` (three places), `docs/checks/the-stamp.md`, `seal stamp --guarantee`, `seal cost`, the fenced `seal deferrals`, `seal unverified` and `seal cost` lines, and one `check:` line. #54 ships `templates/records/sdd-phase.md`, which `skills/implement/SKILL.md` *3. The SDD file set* cites and `7c78de56` lacks. |
| The `check:` lines of the bundle | `git grep -n '^check:' 7c78de56 -- apps/desktop/role-bundle` (executed): each names a test or an eval of AgenticSeal (`tests/…`, `evals/…`) or a check's name (`location-touched-by-fix`, `fix-pass-two-lines`). No file of this repository stands at any of those paths (read: `git ls-files`). |
| The marker | `apps/desktop/src/shared/protocol.ts#MARKER` and `pr-check/lib/optin.py#MARKER` are both `# What IADD keeps in agentory/` (executed: `grep`). The bundle cites it as `lib/optin.py#MARKER` in three texts, and ships no `lib/`. |
| The scripts the bundle cites | `lib/fields.py` and `skills/code-review/scripts/chain_check.py` stand under `pr-check/` at the repository's top (executed: `git ls-files pr-check`), which the app does not ship (`pr-check/README.md`, read). A role session in a person's repository opens neither. |
| `Pact` | No file under `apps/desktop/src` reads a `Pact` key (executed: `git grep -i '\bpact\b' -- apps/desktop/src` prints nothing). |
| The typecheck's sentences | `apps/desktop/role-bundle/skills/implement/SKILL.md:218` and `skills/agent-contract/SKILL.md:33` to `:40` (read at `7c78de56`) are the two rules. A third sentence sorts the typecheck: `skills/verify/SKILL.md`, the scope table's row **After the rounds settle** (`:147` at `7c78de56`, `:216` at `3319ed90`). A fourth names it a heavy command: `agents/framer.md:105`. `git grep -n -i typecheck -- apps/desktop/role-bundle` prints these and the fenced `seal deferrals` line, and no other (executed). |
| What TypeScript's check reads here | `apps/desktop/package.json`: `"typecheck": "tsc --noEmit"`. `apps/desktop/tsconfig.json` includes `src`, `test`, `build.mjs` and `scripts`, sets `noEmit` and no `incremental` (read). The run reads the whole project and writes no file. |
| What the typecheck costs | The step `typecheck` of the job `unit (1)` of the newest successful run of `check.yml` on 2026-11-30 took 14 seconds on `macos-latest` (executed: `gh run view <id> --json jobs`). Its time and memory on a person's machine, beside other work items' runs, is `frame/questions.md` Q2. |
| Where a role session's commands reach | `docs/architecture.md:98` (read): a crafter's commands write in the worktree and the repository's git folder. `tsc --noEmit` writes nothing, so the sandbox's write rule does not refuse it. Whether the sandbox refuses it for another reason is `frame/questions.md` Q3, the work's. |
| `OWLERY_RUN` | `apps/desktop/src/daemon/hooks.ts#PANE_VARIABLES` names it for a pane (read). No file under `src/daemon/adapters/` names it (executed: `grep`), so the framer found no place that gives it to a role session of the daemon. *What the daemon could do beyond the issue* item 2 states what follows. |
| The prompts | `chain.ts#framePrompt` (`:1537` at `7c78de56`), `chain.ts#fixPassPrompt` (`:1270`), and `chain.ts#buildPrompt`, which stands at `3319ed90` alone (`:1691`). `test/chain.test.ts` (layer `pty`) calls `framePrompt` at `:522` and `:545` (read). A pane's chain hands the same prompts through the chain command (`chain-command.ts#handed`, read). |
| AgenticSeal 0.43.0 | Its `agents/framer.md` holds no sentence on a rule that sorts (executed: `grep -n 'sort\|kinds'` prints nothing). Its `skills/implement/SKILL.md:235` and its `skills/agent-contract/SKILL.md` rule 2 hold the same two typecheck sentences as the bundle (read). Its `skills/writing-style/outside-the-review.md` stands (executed: `ls`). |
| The orchestrator's finding on the issues' comments | The spawn says that none of the three issues had a comment on 2026-11-30. The framer's own read above agrees. |

**What AgenticSeal would want too.** #499 and #500: AgenticSeal 0.43.0 holds neither the framer's rule nor one typecheck rule, as the row above shows. #489 is Owlery's alone, since AgenticSeal ships the files its texts cite. Whether AgenticSeal holds a case for kind F, a cited heading that its file does not hold, is nobody's finding: the orchestrator answers it when it files the matching issues.

## Scope

In, by issue.

**#499: a frame names the kinds a sorting rule sorts.**

1. `apps/desktop/role-bundle/agents/framer.md` *Rules* gains the paragraph of *Data & interfaces*, *The framer's rule*, after **Replacing a structure is weighed with keeping it**.
2. `chain.ts#framePrompt` names the same ask in one sentence after the sentence that names the files to write, and its docstring says so. The sentence is *Data & interfaces*, *The prompts' sentences*, row 1.
3. `test/role-bundle.test.ts` holds the paragraph in the framer's definition, and `test/chain.test.ts` holds the sentence in both prompts its frame case builds.

**#500: one rule for the typecheck.**

4. `skills/agent-contract/SKILL.md` rule 2 is rewritten as *Data & interfaces*, *The one typecheck rule*, gives. It is the rule's one home. It takes the typecheck out of the broad gate's list and sorts each kind of check a commit owes (*The kinds of check*).
5. `skills/implement/SKILL.md`, the paragraph **Before each commit, lint, format and typecheck the files it changes**, keeps the lint and the format and cites rule 2 for the typecheck, in the words of *The one typecheck rule*.
6. `skills/verify/SKILL.md`, the scope table of *Scope: cheap and often, broad and once*: the row **After the rounds settle** loses the typecheck, and a row before it names the typecheck at a phase's or a fix pass's end. The file is #54's at its tip, so this item is built on the merged text.
7. `agents/framer.md` *Never*, third item, no longer calls the typecheck a heavy command: it names the repository's checks, and beside them the commands `Heavy commands` names. The words are in *The one typecheck rule*.
8. `chain.ts#buildPrompt` and `chain.ts#fixPassPrompt` each name the typecheck the stage owes, in the sentences of *The prompts' sentences*, rows 2 and 3, with their docstrings. `test/chain.test.ts` holds each.
9. `agentory/config.json` is not changed: this repository's typecheck is not a heavy command (`frame/plan.md` *Alternatives considered* row 6, and Q2).

**#489: each citation of the bundle's texts names what the bundle holds.**

10. `test/role-bundle.test.ts` gains one case over every Markdown file of the bundle, which sorts each citation into the kinds of *The kinds of citation* and holds each kind's rule. It replaces the part of #54's case for its scenario 15 that reads the cited paths of `agents/crafter.md` alone (*Removes*).
11. Each citation the case refuses is rewritten, by the target it names, as *Data & interfaces*, *What each citation becomes*, states. A sentence that only sends its reader to a file the bundle lacks goes. A sentence that states a rule keeps the rule, and cites the bundle's file that states it where the table names one.
12. Each line that opens with `check:` goes from the bundle's texts, with no line in its place.
13. `README.md` *What the bundle leaves out*, last paragraph: the two sentences "The other taken documents still name AgenticSeal's commands, scripts, the orchestrator and AgenticSeal's local mode, and so do the sentences of those seven that belong to a stage no issue has built yet." and "The issue that builds each stage rewrites its role's text." become what holds after this work: no text of the bundle cites a file, a section, a script or a command the bundle does not hold; the taken documents still name the orchestrator's acts and AgenticSeal's local mode in sentences that cite nothing, and the issue that builds each stage rewrites those.
14. The work item's `changelog.md`, written in the last phase, with one row under `### Process changes`: a phase and a fix pass run the typecheck under rule 2, over each commit's files where the checker takes files and once before they hand back where it reads a project.

Out.

- **Sentences that name a party or a step the Owl Chain does not have and cite nothing**: the orchestrator's acts, AgenticSeal's local mode, its `SessionStart` and `Stop` hooks where no path or command is named. The bundle's `README.md` gives each to the issue that builds its stage, and no rule this work adds reads them. A sentence among them that holds a citation is in, for the citation.
- **A document of the order, or any other file of AgenticSeal's copied into the bundle.** `frame/plan.md` *Alternatives considered* row 1.
- **The refusals of `pr-check/`'s scripts that still name AgenticSeal's commands** (`pr-check/README.md` *Where the files come from*, read). They are not the bundle's texts, and the app does not ship them.
- **A typecheck the daemon runs itself at a phase's close.** *What the daemon could do beyond the issue* item 1.
- **How a `pty` or built-app test file waits for the machine's turn.** That is #474's.
- **The bundle's templates of a frame.** The framer's rule adds rows to a section the template already holds, so `templates/records/sdd-design.md` does not change.

## User scenarios & acceptance *(mandatory)*

Each row of a sorting rule is one kind that can reach the rule, with what the rule does with it and the case that holds it. The cases stand in `apps/desktop/test/role-bundle.test.ts` (layer `app`) unless the row names another file. `frame/plan.md` *Phases* names each case's command.

**The citation rule (#489).** The kinds are every form a span between backticks, a fenced line or a `check:` line takes in the bundle's Markdown at `7c78de56` and `3319ed90`, as the probe listed them, and the forms the rule does not read.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A. A path of a file under `agents/`, `skills/`, `docs/` or `templates/` | Given any Markdown file of the bundle. When the case reads a span that is such a path with no placeholder and no `*`. Then a file stands at that path in the bundle | The case of *Scope* item 10, over `filesOf(BUNDLE)`. Shown red: with one of the lines *Scope* item 11 rewrites restored, the case fails and names the file and the path |
| B. Such a path with a placeholder or a `*`, such as `agents/<role>.md` | When the case reads it. Then at least one file of the bundle matches it with each placeholder read as any run of characters | The same case |
| C. A folder under those four, or one of them, such as `skills/` | Then a folder of the bundle stands at it | The same case |
| D. A path with a unit or a line after it, `path#unit` or `path:<line>` | Then its file part is held as kind A or kind E holds it | The same case; `lib/optin.py#MARKER` is refused as kind E |
| E. A file under a folder of AgenticSeal's the bundle holds no part of, `lib/`, `bin/`, `scripts/`, `tests/` or `evals/`, or a script's bare name that ends in `.py` | Then the case fails: the app ships no script, so the text names the thing by what it does, such as the pull request check, or states the fact itself, as the marker's line | The same case. The case for the marker's line reads `MARKER` of `src/daemon/records-place.ts`, which the test file already imports |
| F. A section of a shipped file: a kind A path followed by a heading in italics | Then that file holds the words as a heading, or as the bold sentence that opens a paragraph | The same case. Shown red: with one cited heading's words changed in the citing file |
| G. A command of AgenticSeal's CLI, `seal <word>` or `agentic <word>`, in a span or as a line of a fenced block | Then the case fails: the bundle ships no command but the chain command a pane's environment names | The same case |
| H. The bare name of a skill | Then the case refuses `legacy-parity`, `commit-pr-convention` and `parity-setup` anywhere in a text. They are the skills of AgenticSeal 0.43.0 that the bundle lacks and whose names are no common word. Its other skills the bundle lacks, `config`, `settle` and `update`, are common words, and the case decides nothing on them | The same case |
| I. A line that opens with `check:` | Then the case fails: a rule of the bundle is held by a case in Owlery's repository, which the app does not ship, so the line would name a file no session opens | The same case; it covers the `check: tests/` entry of the existing case on the inspector's files, which stays |
| J. A path of the repository a role works in and not of the bundle: `agentory/…`, `frame/…`, `trail/…`, `<policy root>/…`, a bare folder outside the four such as `bin/` or `lib/`, an example path such as `src/import.ts` or `a.py:41` | Then the rule does not read it, since it cites nothing of the bundle | The case passes with `agents/crafter.md`'s `bin/` and `agents/proofer.md`'s `a.py:41` in place; the second is a line of `frame/keep-3.txt` |
| K. A citation in the notice, `README.md`, that names a file AgenticSeal holds and the bundle leaves out, or a file of Owlery's repository under one of the four folders' names | Then it stands only where the case lists it: `docs/iadd.md` and `skills/settle/rule-changes.md`. The case compares the notice's refused citations with that list as a whole, so a new one fails | The same case; the second is a line of `frame/keep-3.txt` |
| L. A frontmatter `skills:` entry of a definition | Then none stands: the existing case "no definition's frontmatter holds a skills key" holds it | That case, unchanged |
| M. A citation the rule cannot see: a path outside backticks, or one a line break splits | Then the rule reads nothing of it and decides nothing on it. The search of phase 3 reads lines and not spans, so it finds one whose words stand on one line | `frame/plan.md` *Phases*, phase 3's keep command prints nothing |

**The typecheck rule (#500).** The kinds are every check a commit can owe under rule 2 and the paragraph of `skills/implement/SKILL.md`, and every party the rule reaches. Each row's case holds the sentence of rule 2 that states it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| C1. The tests of the slice a party touched | Then the party runs them while it works, each file under its suite's command | The case holds rule 2's first sentence, unchanged |
| C2. A test file that is a heavy command, or that the sandbox refuses | Then it runs through `"$OWLERY_RUN"` where the environment names it, or goes to the broad gate with its row, as the crafter's definition states | The existing cases for `OWLERY_RUN` and for the sandbox; the first one's pinned sentence moves as *The one typecheck rule* says |
| C3. The full suite | Then no agent runs it; the hand-back labels it `unverified` and names the broad gate | The case holds the sentence |
| C4. Lint and format of the files a commit changes | Then the party that commits runs them before the commit | The case holds the paragraph of `skills/implement/SKILL.md` |
| C5. The repository-wide lint | Then no agent runs it | The case holds the sentence |
| C6. A typecheck whose checker takes files | Then the party that commits runs it over the files the commit changes, before the commit | The case holds the sentence |
| C7. A typecheck whose checker reads a project, as TypeScript's does | Given a phase or a fix pass that changed a file of the project. When the party is about to hand back. Then it has run the project's typecheck once over its last commit, fixed what the run found in a commit of the same phase or pass, and written no row of `gaps.md` for it | The case holds the sentence, and that the old list "the full suite, the repository-wide lint, the typecheck" is gone. `test/chain.test.ts` holds the sentence of `buildPrompt` and of `fixPassPrompt` |
| C8. A typecheck the repository names under `Heavy commands` | Then the same run goes through `"$OWLERY_RUN" <name>` where the environment names it | The case holds the clause in rule 2's last sentence |
| C9. A typecheck the session cannot run: the sandbox refuses it, or the repository's tool is not installed | Then it is not worked around: one row of `gaps.md` *Not verified* quotes the line that refused it and names the broad gate | The case holds the sentence |
| C10. A repository that configures no typecheck, or no lint | Then the commit owes none, and no row | The case holds the sentence |
| C11. A commit that changes no file a checker reads, such as documents or records alone | Then it owes none | The case holds the sentence |
| C12. A party that commits no code: the framer, the proofer, the inspector, the orchestrator | Then it owes no typecheck and runs none; the framer's *Never* still names it among the repository's checks | The case holds the framer's third *Never* item in its new words |
| C13. A merge of the base | Then the party that commits the merge runs the project's typecheck where the merge brought a file of that project, and not otherwise | The case holds the sentence |
| C14. A repository of several projects | Then the run covers each project a changed file belongs to, and the run over every project at once is the broad gate's where its command makes it | The case holds the sentence |

**The framer's rule (#499).** The rule sorts designs.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A design that introduces a rule that sorts its inputs into kinds | Then the framer's definition asks for every kind that can reach the rule, what the rule does with each, a row of *User scenarios & acceptance* for each, and the case in a phase's *Verified by* cell | The case of *Scope* item 3 holds the paragraph |
| S2. A design that changes such a rule that already stands | Then the same list is owed for the rule as it will read | The case holds the clause |
| S3. A design that introduces no such rule | Then the paragraph asks nothing of it | The case holds the paragraph's first clause, which opens with the condition |
| S4. A kind the rule does not read | Then it is a row too, and the row says that the rule decides nothing on it | The case holds the sentence |
| S5. The frame stage's prompt, in a role session and in a pane | Then it names the ask in one sentence, with and without an issue | `test/chain.test.ts`, the frame prompt's case, on both prompts it builds |

## Data & interfaces

### The framer's rule

The paragraph `agents/framer.md` gains, wrapped as the file wraps its lines:

> **A rule that sorts its inputs names every kind it sorts.** Where the design introduces a rule that sorts things into kinds, such as commits, stages, records, files or citations, or changes one that stands, list every kind that can reach the rule and say what the rule does with each. Build the list from what produces the inputs, and not from the cases the issue names: each party that writes one, each command that makes one, each form the grammar allows. A kind the rule does not read is a kind too, and its row says that the rule decides nothing on it. Each kind is a row of *User scenarios & acceptance*, and the phase that builds the rule names the row's case in its *Verified by* cell. A kind the frame leaves out is found by a review round, one kind a round.

### The prompts' sentences

| # | Prompt | Sentence |
|---|---|---|
| 1 | `framePrompt` | `Where the design introduces or changes a rule that sorts its inputs into kinds, list every kind that can reach the rule, with what the rule does with each and a scenario for each, as your definition states.` |
| 2 | `buildPrompt`, after the sentence on the phase's record | `Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back, over each project a file you changed belongs to. Fix what it finds in this phase.` |
| 3 | `fixPassPrompt`, before the sentence on the close blocks | `Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you append a close block, over each project a file you changed belongs to. Fix what it finds in this pass.` |

The prompts name no command: the repository's own configuration names it, and the crafter finds it as its definition's **Find the runner, and type the narrow form** has it find a runner.

### The one typecheck rule

Rule 2 of `skills/agent-contract/SKILL.md`, as it will read. Its heading stays.

> Run the tests for the slice you touched while you work. The broad gate, the full suite and the repository-wide lint, is one act, taken once after the review rounds settle, and no agent runs either. Hand over with the suite labelled `unverified` and the broad gate named as its answerer: a suite that is not mentioned reads as a suite that passed.
>
> A typecheck is run by the party that commits code, over what its checker reads. Where the checker takes files, run it over the files a commit changes, before that commit. Where it reads a project, as TypeScript's does, run it once before you hand back a phase or a fix pass, over each project a file you changed belongs to, and fix what it finds in a commit of the same phase or pass. A merge of the base owes that run where the merge brought a file of the project. A typecheck you ran and passed is `executed` and owes no row of `gaps.md`. A commit owes no typecheck where the repository configures none, or where it changes no file the checker reads, and a party that commits no code runs none. The run over every project of the repository at once is the broad gate's, where the gate's command makes it. A typecheck your session cannot run, because the sandbox refuses it or its tool is not installed, is not worked around: it is one row of `gaps.md` *Not verified*, which quotes the line that refused it and names the broad gate.
>
> Where the environment names `OWLERY_RUN`, run each command the repository's `agentory/config.json` names under `Heavy commands` through it, a typecheck named there among them, as `"$OWLERY_RUN" <name> -- <words>`, so the command waits its turn on the machine.

The last paragraph is the sentence `test/role-bundle.test.ts` pins today, with the clause on the typecheck set inside it. The case's pin moves with it.

`skills/implement/SKILL.md`, as it will read:

> **Before each commit, lint and format the files it changes**, with the tools the repository configures; the repository-wide run of each is the broad gate's. The typecheck is contract rule 2's: before each commit where the checker takes files, and once before the hand-back of a phase or a fix pass where it reads a project. Nothing runs them when a file is saved, so the party that commits runs them.

The paragraph's last sentence, on the package manager, stays.

`agents/framer.md` *Never*, third item, as it will read:

> Run a check of the repository's, its whole suite, its typecheck, its lint or its broad gate, or a command `Heavy commands` in the `agentory/` root's `config.json` names.

`skills/verify/SKILL.md`, the scope table: the row **After the rounds settle** reads "full suite, lint, **once**", with its last cell unchanged, and the row before it reads: "**Before a phase or a fix pass hands back** | the typecheck contract rule 2 owes: where its checker takes files, over the files each commit changed, before that commit; where it reads a project, over each project a file the phase or the pass changed belongs to | `executed`, by the party that commits".

### The kinds of check

The table *The typecheck rule* under *User scenarios & acceptance* is the list. What produces a check a commit owes: the repository's test files (C1 to C3), its linter and formatter (C4, C5), its typechecker by what the checker reads (C6, C7, C14), `Heavy commands` (C8), the session's sandbox (C9), a repository with no such tool (C10), the commit's own content (C11, C13) and the party (C12).

### The kinds of citation

The table *The citation rule* under *User scenarios & acceptance* is the list. The case reads, in each Markdown file of the bundle: each span between backticks on one line; each line of a fenced block; each line that opens with `check:`; and, for kind F, the italic words that follow a kind A span, across a line break. It reads no other text, and kind M says so.

### What each citation becomes

By the target a refused citation names. Where a cell names a home, the rewritten sentence cites it; where it names none, the clause or the sentence goes. Places are at `7c78de56`, or at `3319ed90` for `skills/verify/SKILL.md`.

| Target | Cited in | What it becomes |
|---|---|---|
| `skills/implement/orchestration.md` | `skills/core/SKILL.md:94`; `skills/implement/SKILL.md:28`, `:165`, `:256`, `:261`, `:320`, `:365`, `:418` | The sentence that tells an orchestrating session to read it (`:28`) goes. The route: `skills/inspection/SKILL.md` *The route, before the first edit*. What is asked before the first edit: `skills/core/SKILL.md` *Asking a person is the most expensive step*, which cites `skills/inspection/SKILL.md` *The route, before the first edit* for what a pane's session asks. What decides a route: `agents/orchestrator.md`, the rule **The route is judged by who decides that the work is done**. The order inside a ticket, and the rows drained before the broad run (`:320`, `:418`): no home, since Owlery's code runs the order |
| `skills/code-review/orchestration.md` | `skills/code-review/SKILL.md:21`; `skills/core/SKILL.md:112`; `skills/implement/SKILL.md:339` | The sentences on a session that orchestrates a review run (`skills/code-review/SKILL.md:17` to `:22`) go. In `skills/core/SKILL.md` the four rows are held, before the pull request, by Owlery's order of the stages, with no citation. The rule that a work item's branch is never rebased keeps its sentence and loses the citation |
| `skills/verify/orchestration.md` | `skills/verify/SKILL.md`, three places | Owlery runs the broad gate: `agents/inspector.md`, the rule **Owlery holds that the gate passed on the audited commit's input** |
| `docs/layout/the-record-layout.md` | `docs/forms/the-round-record.md:23`; `skills/implement/SKILL.md:102`, `:104`; `skills/implement/fix-pass.md:99` | The files of a work item's directory: `skills/implement/SKILL.md` *3. The SDD file set*. The clause on which file owns the changelog rule goes, and `skills/implement/fix-pass.md` states the rule itself |
| `docs/layout/one-root-by-lifetime.md`, `docs/running/the-agent-set.md` | `skills/implement/SKILL.md:53`, `:301`; `skills/agent-contract/SKILL.md:18` | No home: each gives reasons for a person who changes the rule, and no role weighs them |
| `docs/running/the-run.md` | `skills/implement/SKILL.md:158`, `:287` | The handoff's labels: contract rule 5, which the next sentence already cites. The `Reframed` line: the cell states the line and names no owner |
| `docs/checks/the-fold.md`, `docs/checks/the-routing-check.md` | `skills/code-review/SKILL.md:49`; `skills/implement/SKILL.md:193` | "the pull request check", by name |
| `docs/checks/the-stamp.md`, `seal stamp --guarantee` | `skills/verify/SKILL.md`, the item **Form** | The sentences on what draws the stamp go: Owlery draws the inspection from the records (`README.md` *What the bundle leaves out*) |
| `templates/setup/config.md` | `agents/proofer.md:110`; `skills/code-review/SKILL.md:173`; `skills/implement/SKILL.md:58`, `:77` | No home. *What no key governs*: `skills/implement/SKILL.md` *The language the records are written in* states what stays English, and the other texts cite that section. *Reference specs*: the sentence on a reference root keeps its rule and loses the citation |
| `templates/records/sdd-routing.md` | `skills/implement/SKILL.md:286` | The cell reads "no template: Owlery writes it", as the `pr.md` row of that table reads |
| `skills/legacy-parity/SKILL.md`, `legacy-parity`, and the steps on `agentory/parity.json` | `agents/proofer.md:48`, `:123`; `skills/code-review/SKILL.md:94`; `skills/agent-contract/SKILL.md:10`; `skills/implement/SKILL.md:138` | The step, the row and the clauses go: no stage of the Owl Chain runs the parity review (`README.md`, **No `tracer` definition**), as #54's *Scope* item 17 took them from the crafter's definition |
| `skills/settle/rule-changes.md` *A rule has one shape* | `skills/implement/SKILL.md:184` | `docs/forms/the-rule-changes.md` *Rule changes* |
| `skills/settle/SKILL.md` | `skills/implement/SKILL.md:72` | "the settle", by name |
| `skills/verify/scripts/pact_check.py`, `seal pact` | `skills/code-review/SKILL.md`, the paragraph that opens at `:55` | The paragraph goes: Owlery reads no `Pact` key |
| `lib/fields.py` | `agents/proofer.md:59`; `docs/forms/the-round-record.md:16`; `skills/code-review/SKILL.md:167`; `skills/implement/fix-pass.md:68` | `docs/forms/the-round-record.md` is the one statement of the fields' grammar, and the pull request check reads it; that file's own sentence says so without the path |
| `skills/code-review/scripts/chain_check.py`, `chain_check.py` | `docs/forms/the-round-record.md:5`; `skills/core/SKILL.md:104`; `skills/implement/SKILL.md:343` | "the pull request check" |
| `lib/optin.py#MARKER` | `skills/core/SKILL.md:25`; `skills/agent-contract/SKILL.md:123`; `skills/implement/SKILL.md:89` | The marker's own line, `# What IADD keeps in agentory/`, stated in `skills/core/SKILL.md`; the other two cite that paragraph |
| `skills/writing-style/outside-the-review.md`, `outside-the-review.md` | `skills/writing-style/SKILL.md:41`, `:49`, the comment at `:291`, the section at `:304` to `:310`, and `:320` | The section and the pointers go, and the head table says that the bundle holds no rules for a pull request's body, a reply to another team or a conversation: Owlery composes the body, and no role of the Owl Chain writes the other two. `frame/questions.md` Q1 holds the other answer |
| `commit-pr-convention` | `skills/implement/SKILL.md:35`; `skills/writing-style/SKILL.md:13` | The comparison and the `NOT for` clause go |
| `seal rules --check` | `agents/proofer.md:122` | The cell reads "A rule's `check:` target, a test the repository's suite runs" |
| `seal layout --pairs` | `agents/proofer.md:173` | The sentence goes, as #54 took it from the crafter's definition |
| `seal unverified`, `seal settle` | `docs/forms/the-round-record.md:23`; `skills/implement/SKILL.md:288`, `:400`, `:401`; `skills/verify/SKILL.md`, one fenced line | "a row a script reads" keeps its clause without the command. The sentence on what refuses a closed row's cell goes with its commands, and the paragraph's rule, that only a reader catches it, stays |
| `seal deferrals`, `seal cost` | `skills/verify/SKILL.md`, the fenced blocks and the sentence that opens "AgenticSeal's `seal cost`" | The blocks and the sentences that introduce them go. Each section's rule stays where it stands without the command |

## What the daemon could do beyond the issue

1. **Run the typecheck itself when a phase or a fix pass closes.** The daemon commits each phase's record and reads exit codes for the gate already. It could run the repository's typecheck command on the phase's last commit, outside the role session, and hold the phase open where it fails, with the failing lines in the next stage's prompt. A script would then hold what #500 leaves to a sentence a crafter reads. It needs the command named in `agentory/config.json` and a new stop in the order, so it is an issue of its own and not a part of this work.
2. **Give a role session the machine's turn.** The framer found no place that names `OWLERY_RUN` for a role session of the daemon, and the sandbox refuses a role's commands a Unix socket outside its scratch folder. A typecheck a repository names under `Heavy commands` therefore waits its turn in a pane and may not in a role session. The daemon knows every session it started and could take the turn on the session's behalf. #474 changes how a single test file waits, and this may belong beside it.
3. **Show how many kinds a frame names.** The daemon commits `frame/design.md` only where it ends with the framer's mark. It cannot judge whether a design introduces a sorting rule, which is a meaning. It could show the number of scenario rows beside the frame in the window, so a person sees a thin frame before the build.
4. **List the bundle's citations at build time.** `build.mjs` copies the bundle to `dist/bundle/`. The case of *Scope* item 10 already refuses a broken citation in the suite, so a second check in the build would repeat it. Nothing to take.

Cheap and inside the scope: none. Items 1 and 2 are issues for the orchestrator to file, and item 3 is a note for a later issue of the window.

## Rule changes

- add
  file: docs/testing.md
  section: The runs of a work item
  to: **A phase and a fix pass run the project's typecheck once, before they hand back.** A type error a phase makes is then found in that phase, where a review round still reads its fix, and not at the broad gate after the rounds. In `apps/desktop` the run is `pnpm run typecheck`, which reads the whole project and writes no file. It is not one of `Heavy commands` of `agentory/config.json`, so it waits for no turn on the machine. The broad gate runs it again as part of `pnpm -r run check`.
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **단계와 수정 패스는 결과를 넘기기 전에 프로젝트의 타입 검사를 한 번 돌립니다.** 그러면 단계가 만든 타입 오류를 그 단계 안에서 찾고, 고친 내용을 리뷰 회차가 읽습니다. 전체 검사까지 미루면 회차가 모두 끝난 뒤에야 오류를 찾습니다. `apps/desktop`에서는 `pnpm run typecheck`로 돌립니다. 이 명령은 프로젝트 전체를 읽고 파일을 쓰지 않습니다. `agentory/config.json`의 `Heavy commands`에 들어 있지 않으므로 컴퓨터의 차례를 기다리지 않습니다. 전체 검사는 `pnpm -r run check` 안에서 이 검사를 다시 돌립니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The typecheck in the broad gate's list of what no agent runs | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is the orchestrator's* | The same rule's second paragraph, which names who runs each kind of typecheck (*Scope* item 4) |
| The typecheck of "the files it changes" as one rule for every checker | `apps/desktop/role-bundle/skills/implement/SKILL.md`, the paragraph **Before each commit, lint, format and typecheck the files it changes** | Contract rule 2, which the paragraph cites (*Scope* item 5) |
| The typecheck in the row **After the rounds settle** | `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once* | The row before it (*Scope* item 6) |
| The typecheck named as a heavy command | `apps/desktop/role-bundle/agents/framer.md` *Never* | The same item, which names it among the repository's checks (*Scope* item 7) |
| Each citation of a file, a section, a script or a command the bundle does not hold, with the sentence or the clause that only carried it | The places of *Data & interfaces*, *What each citation becomes* | That table's third column, row by row (*Scope* item 11) |
| Each line that opens with `check:` | `apps/desktop/role-bundle/docs/forms/the-round-record.md`, `skills/code-review/SKILL.md`, `skills/implement/SKILL.md`, `skills/implement/fix-pass.md`, `skills/verify/SKILL.md`, `skills/writing-style/SKILL.md` | Nothing: each names a test of AgenticSeal's, and the cases that hold the bundle's sentences stand in `apps/desktop/test/role-bundle.test.ts` (*Scope* item 12) |
| The section that sends three kinds of text to `outside-the-review.md`, and its pointers | `apps/desktop/role-bundle/skills/writing-style/SKILL.md` *리뷰 코멘트가 아닌 글은 `outside-the-review.md` 에 있다* | Nothing: no role of the Owl Chain writes those texts (Q1) |
| The paragraph on a `Pact` key | `apps/desktop/role-bundle/skills/code-review/SKILL.md`, the paragraph that opens "Where `agentory/config.json` has a `Pact` key" | Nothing: Owlery reads no such key |
| The sentences that the taken documents still name AgenticSeal's commands and scripts, and that each stage's issue rewrites its text | `apps/desktop/role-bundle/README.md` *What the bundle leaves out* | The sentence of *Scope* item 13 |
| The read of the paths `agents/crafter.md` cites, in #54's case for its scenario 15 | `apps/desktop/test/role-bundle.test.ts`, the case that opens "sends a build to nothing the bundle lacks" at `3319ed90`: its lines from `const cited` to the loop over `cited`, and its match of an AgenticSeal command | The case of *Scope* item 10, which reads every Markdown file. The case's other assertions stay |

This work adds two mechanisms, a rule of the framer's and a case over the bundle's citations. In return it removes the last row above, the narrower read of one file, and the README's standing exception for citations of files the bundle lacks. The framer's rule has a catch record before it is added: issue #499's table names the two review rounds of #54 that a list of kinds would have saved. The typecheck rule adds no mechanism: it replaces two sentences with one.

Framed 2026-11-30 by framer, before the build.
