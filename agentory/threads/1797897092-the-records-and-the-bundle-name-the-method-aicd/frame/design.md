# Design: 1797897092-the-records-and-the-bundle-name-the-method-aicd

The tree as read at `c68d29521`.

## Scope

The work moves this repository's own records root to the line that names the method AICD, repairs two expectations of a hand-run test file that still name the earlier trailers, and takes into the role bundle the one part of AgenticSeal's rename that the bundle lacks. It carries issues #1522 and #1632.

Words this file uses. **The IADD line** is `# What IADD keeps in agentory/` and **the AICD line** is `# What AICD keeps in agentory/`, each a first line that tells a records root. **The plugin** is AgenticSeal. **The two commits** are its `62cfc36e` and `d6d098fb`, which renamed the method there.

In scope:

1. **`agentory/README.md`** opens with the AICD line (H1). Its two other sentences that name the process name AICD: the one on what opts the repository in, and the one on the opt-out file. Its paragraph *The first line of this file is the marker* becomes the text of H2. No other line of the file changes.
2. **`apps/desktop/test/records-place-workflow-text.test.ts`**, the case of S8 of #1480 that holds this repository's own root: it holds the root to the AICD line (S1) and holds that the marker's paragraph names that line (S2). The constant for the line stays a literal of its own, apart from the line Owlery writes. Its comment and the case's title say what now holds, and the reason the file waited goes.
3. **`apps/desktop/test/role-session.test.ts`**, two expectations on a commit Owlery wrote: the crafter case reads each phase's builder under `BUILT_BY_TRAILER` (S3), and the framer case expects the frame's commit to carry `ROUTING_TRAILER` (S4). Both names come from `apps/desktop/src/daemon/chain/record-names.ts`.
4. **`apps/desktop/role-bundle/skills/core/SKILL.md`** *The rule a mechanism is kept against*: the three sentences on what a script reads exactly become the text of H3 (S5).

Out of scope, each with why:

- **Each other place that holds the old name stays.** `frame/grounding.md` *Facts*, **Which occurrences stay**, sorts them: a reader that takes records already written, a fixture that feeds such a reader, or a statement of history.
- **`apps/desktop/role-bundle/taken.json` does not change.** Each text the two commits changed also lists a commit this work does not weigh (`frame/grounding.md` *Facts*, **Which texts' release can move**).
- **The rest of the two commits is not built**, because the bundle already holds it or has no counterpart (`frame/grounding.md` *Facts*, **The weighing of `62cfc36e`** and **The weighing of `d6d098fb`**).
- **The other sentences of `agentory/README.md` that are behind the plugin's own template**, such as its list of a work item's files, which lacks `frame/grounding.md`. Neither issue asks for them.
- **The commits that `apps/desktop/test/role-session.test.ts` and `apps/desktop/test/role-session-cases.ts` make themselves under `IADD-Routing`.** Every reader takes that key, so no case fails on them.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, the root's line | Given the tree of this work, when `agentory/README.md` is read, then its first line is the AICD line | A case that reads the file in the tree |
| S2, the paragraph on the marker | Given the same file, when the paragraph that opens **The first line of this file is the marker.** is read, then it names the file's own first line | A case that reads the file in the tree and compares the two |
| S3, the crafter's run | Given Owlery commits a phase's record with the builder's trailer, when `role:run:crafter` reads the two record commits, then each names a builder and the two differ | `role:run:crafter` passes that expectation; the run starts agents, so the orchestrator takes it (`frame/plan.md` *Phases*) |
| S4, the framer's run | Given Owlery commits a frame, when `role:run:framer` reads that commit, then it expects `AICD-Routing` | The typecheck, and the constant the daemon writes with. No issue asks for a run of it |
| S5, the core's rule | Given a role's rules file, when the core is read, then it says that a form gives more than one spelling only across a rename | A case that reads the core in the tree |
| S6, a session on the plugin from 0.63.0 | Given such a session in a checkout of this work, when it looks for the root, then it finds `agentory/` in the tree as before | `agentic mode`, run in the worktree, says `folder: shared agentory/` and exits 0 |
| S7, a session on the plugin before 0.63.0 | Given such a session in that checkout, then its gates find no root and say nothing, and its first use there asks where to make one. Under the git directory it would make a second root, which a later release passes over while the tree holds one | Executed in `frame/grounding.md` *Facts*; `frame/questions.md` Q1 asks whether such a session exists |
| S8, Owlery's app before 0.10.2 | Given such an app with this repository connected, then its row shows no place for work records, and it takes `agentory/` for the project's own | Read in `frame/grounding.md` *Facts*; Q1 names it |
| S9, the pull request check, the base still on the IADD line | Given a pull request whose head opens the root with either line and whose base opens it with the other, then the check reads the root at the head under `agentory` and judges the declarations as before | Executed in `frame/grounding.md` *Facts* for each commit's line. `apps/desktop/test/pr-check-records.test.ts` holds both lines |
| S10, a branch cut before this work merges | Given a branch that still holds the IADD line, then every reader of S6 and S9 finds its root, and a merge of the base brings the AICD line with no conflict unless the branch changed `agentory/README.md` | The same readers, which take both lines |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The first line of `agentory/README.md`, whole and with nothing before or after it on the line: `# What AICD keeps in agentory/` | The plugin's gates and commands, Owlery's daemon and chain command, and the pull request check |
| H2 | The paragraph of `agentory/README.md` on the marker, given below this table | A session or a person who edits the file |
| H3 | The sentences of the bundle's core on what a script reads exactly, given below this table | Each role session, whose rules file holds the core, and a pane's subagents |

H2, wrapped as the file wraps its lines:

> **The first line of this file is the marker.** It reads `# What AICD keeps in agentory/`. `lib/optin.py#MARKERS` of the plugin holds that line beside `# What IADD keeps in agentory/`, which names the method by its earlier name, and every gate reads either line as the marker. A release of the plugin before 0.63.0 reads the earlier line alone and finds no root here. Every gate passes over an `agentory/` whose `README.md` opens with neither line: such a directory is the project's own, as a package named `agentory` has one. First setup that meets such a directory leaves it alone, and the root goes under the git directory. The line is compared whole, with only its line end taken off, so a space after it, a byte order mark before it or a blank line above it makes it another line. The gates then read the root under the git directory, where its `README.md` opens with a marker, and read the repository as one that never opted in where none does. Leave the line as it is.

H3 takes the place of the sentences from "A script holds a gate only on a fact it reads exactly" to "is the judgment of the agent that reads the text.", wrapped as the file wraps its lines:

> A script holds a gate only on a fact it reads exactly: an exit code, a parser's result, or a line of the plugin's own forms in a spelling its form gives. A form gives more than one spelling only across a rename, one for each name its records were written under. A script names as not read a line or a file that looks like one of its form's and is not one, and decides nothing on it. No script reads a label in a spelling no form gives: what such a line meant is the judgment of the agent that reads the text.

## What the daemon could do beyond the issue

None of these is built here.

1. **Offer the move of a root's line.** The daemon reads the first line of each connected repository's root. Where it is the IADD line, the repository's row could say so and offer a commit the person reads first, as the row does for a workflow pinned to an older check. Today `docs/aicd.md` says Owlery rewrites no root that stands, so this changes a rule.
2. **Name the hand-run test files a change of a written name reaches.** The broad gate already lists each file it skipped whole with its scripts. The daemon could list, beside a phase that changes a name Owlery writes, each skipped file whose text spells the old name, which is how #1632's line went unseen from 0.10.1 on.
3. **Say which plugin release a pane's session loaded.** Where a hook's event carried the release, the daemon could answer Q1 of `frame/questions.md` for its own panes.

## Rule changes

- nothing
  why: The work adds, changes and removes no rule of a policy document. `docs/aicd.md` *The root and its configuration* already says that either line is the marker and that every reader takes both.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The pin of this repository's own root to the IADD line, with the comment that it waits for every session to run the plugin's 0.63.0 | `apps/desktop/test/records-place-workflow-text.test.ts#OWN_ROOT_MARKER` | The same constant holds the AICD line, and the same case holds the file to it (S1) |
| The rule that a form gives one spelling and that no script carries a list of spellings | `apps/desktop/role-bundle/skills/core/SKILL.md`, *The rule a mechanism is kept against* | H3, which allows the spellings a rename left and no other. No case of the suite pins the old sentences |
| The sentence that `lib/optin.py#MARKER` holds the root's line | `agentory/README.md`, the paragraph *The first line of this file is the marker* | H2. In the plugin's 0.67.0 that constant still holds the IADD line, so the sentence would be false once the line moves |

Framed 2026-12-22 by framer, before the build.
