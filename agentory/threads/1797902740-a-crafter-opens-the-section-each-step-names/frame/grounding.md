# Grounding: 1797902740-a-crafter-opens-the-section-each-step-names

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *What each session loads* | It names the documents of the crafter's two stages, so H1 changes it (`frame/design.md` `## Rule changes`) |
| `docs/architecture.md` *What changes because Owlery is not a plugin*, the row on passing the rules to the agent | It lets a launch carry only the parts needed once startup tokens are measured. F3 measures the bytes and `frame/questions.md` Q1 the tokens. The row speaks of the core and the contract, which this work still carries whole, so it stands as written |
| `docs/testing.md` *The runs of a work item* | A phase runs the files that read what it changed, its last phase among them, so `a77887e2` is not taken (F9), and a phase that changes the bundle owes the built-app files |
| `apps/desktop/role-bundle/README.md` *Numbering the contract's rules* | The new rules take 23 and 24, since 22 is the highest number used |
| `apps/desktop/role-bundle/README.md` *Where the files come from* | A change is taken fitted to the daemon, and a text's release moves only once all its commits are weighed (F10) |
| `CLAUDE.md` *Work items across sessions and machines*, the rule on a small unit | A mechanism built for a saving is measured first, so phase 2 can be taken back alone (`frame/questions.md` Q1) |

## Facts

- **F1, what produces the cost.** `apps/desktop/src/daemon/adapters/claude-roles.ts` writes a role's rules file as a head, the core, the contract and each document the stage's entry names, whole. The head says of them: "Each is in your context already, so do not open it again". `apps/desktop/role-bundle/workflows/owl-chain.json` names `skills/implement/SKILL.md` for the stages `build` and `fix-pass`. So a crafter of the chain does not open the file at its first step, as the issue says. It starts with the file in its system prompt.
- **F2, the same producer carries the verify skill.** The same entry names `skills/verify/SKILL.md` for `build`. A fix pass already opens that file's sections at the steps that name them, since its launch does not carry it. The frame of #1179 left AgenticSeal's cut of that file because the launch carried it whole, and named the change of the launch as something the daemon could do.
- **F3, the bytes of a rules file**, `executed` by a script of the framer's over the documents without their frontmatter, at `6ec1da435` and with the texts of `frame/design.md` H1 to H7 put in, the head not counted: a build falls from 81,338 to 33,453, and a fix pass from 75,612 to 48,327. Rules 23 and 24 add 3,524 bytes to every role's file, and the crafter's definition grows by 2,494.
- **F4, the saving, an estimate.** With this work's texts in, the two skills hold 55,371 bytes. The parts steps 1 and 5 open, with the listing of both files' headings, hold about 24,400, and the parts steps 7 and 8 open about 8,400 more, near the end. So about 31,000 bytes less stand in the context on most turns, about 9,700 tokens at the 3.2 bytes a token `docs/architecture.md` *Measure before building* uses. Over the median of 104 turns to a first edit's crafter that the issue quotes, that is about 1.0 million cache-read tokens of a median 19.4 million, near 5 %. One further call at a context of 150,000 tokens costs 150,000 cache-read tokens, so the opening of parts is written into calls a step makes anyway. The byte counts are `executed`; the turns and the medians are AgenticSeal's reading of the plugin's runs.
- **F5, AgenticSeal's wait ends at once in a sandbox**, `executed` with two calls of `sandbox-exec`, one that starts a run and one that waits on it, in bash and in zsh. The profile allowed a signal to `same-sandbox` alone. `kill -0` on the live run printed `Operation not permitted` and exited 1, so `! kill -0` read the run as gone at second 0. The command of H4 waited to the run's end in a sandbox and outside one, ended at its bound where the bound came first, and ended at once where the run was killed. The profile is the framer's own. Whether Claude Code's profile refuses the same call was not read: `unverified`, answered by the orchestrator's run of `frame/plan.md` phase 1. H4 is right in either case.
- **F6, the limits around 540 seconds.** Claude Code's `Bash` tool states 600,000 ms as the longest timeout of a foreground call. The daemon ends a role session at 60 minutes (`docs/architecture.md`, the rule opening **A headless run ends at its limit of 60 minutes**), and a wait spends that time. The bound of 540 leaves one minute for the last check and the call's own start.
- **F7, a round cannot break a seam.** `apps/desktop/role-bundle/skills/code-review/SKILL.md` *Probes and regression tests* says that its clone holds no installed dependency. The crafter works where the dependencies stand, so its break is the one run in the chain that shows a seam held. Open issue #1184 holds a break by the daemon.
- **F8, what the five commits changed**, `executed` with `git show --stat` in the clone of AgenticSeal at its 0.67.0. `7682d8a7`: `agents/crafter.md`, `skills/implement/SKILL.md` and the plugin's orchestration file. `8e22a6c6` and `a64479f1`: `skills/agent-contract/SKILL.md` and `skills/implement/framing.md`. `a0f29b16`: `agents/crafter.md`, `skills/implement/SKILL.md`, `skills/verify/SKILL.md` and `skills/code-review/SKILL.md`. `a77887e2`: `skills/verify/SKILL.md`. None changed `agents/framer.md`, `agents/proofer.md`, `agents/inspector.md` or a template, which the issue lists.
- **F9, the last phase's test set.** `a77887e2` narrows a rule AgenticSeal took in `922fa0ad`: the last phase leaves to the broad run the files that read its change. The bundle did not take that rule. #1179 filed it as #1182, which asks for a measure first and is open. The bundle's *Phase boundary* row gives every phase the same set, and the prompt the daemon writes names the files by a command's listing, so the two readings `a77887e2` repairs do not arise in the chain.
- **F10, no release in `taken.json` can move**, `executed` with `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal> --to 0.67.0`. Each text this work rewrites also lists commits that no issue of the release names, `49dd3153` in each list among them. The draft comment for #1469 lists them by text.
- **F11, the texts of H1 to H7 put into the bundle**, `executed` in a copy of the tree under the framer's scratch folder. Every cited section stands in its file as a heading or a bold opening. Of the long strings in `apps/desktop/test/`, two no longer stand in a text: the ones *Scope* item 8 names for the verify skill. The search is a sample: it reads strings of one line and no pattern.
- **F12, the merges**, `executed` with `git merge-file` over the six Markdown files of H2 to H7, against the local branches of #1792 and of #1793 as they stood on 2026-12-22: no conflict in any file with either.
- **F13, the search of phase 2**, `executed` with `git grep -n -F` at `6ec1da435`: `` Open `skills/implement/SKILL.md` and follow it `` over `apps/desktop/role-bundle` prints one line, step 1 of `agents/crafter.md`, which H2 removes.
- **F14, the hand-run of a real crafter.** `role:run:crafter` of `apps/desktop/package.json` builds two phases of a fixture through the daemon's chain with sessions on a person's login. It keeps the ledger's entries, with `given`, `usage` and `session`, in the folder `OWLERY_ROLE_KEEP` names. The suite skips it.

**The weighing of the five commits:**

| Commit | Weighed as | Where |
|---|---|---|
| `7682d8a7` | Taken, fitted: the launch stops carrying the file, which the plugin's commit had no need of. Not taken: the paragraph on the Phases table and the closing of a Status cell, which Owlery writes, and the drawing of a user's flow and the paragraph on correction rows, which the bundle does not hold | H1, H2, H3 |
| `8e22a6c6` | Taken, fitted: `Grep` beside the shell forms, since a role session holds it, and a part named by a paragraph's bold opening | H5, H7 |
| `a64479f1` | Taken, fitted: the reason differs between a pane and a role session, and a git command in the worktree is no such read | H5 |
| `a0f29b16` | Taken, fitted: the break by hand in place of the plugin's command, a round that reads the claim and runs no break, a fix pass's claim on one line, and the wait that holds in a sandbox | H2, H3, H4, H6 |
| `a77887e2` | Left to #1182 | F9 |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Change step 1 of the crafter's definition alone, as `7682d8a7` does | The rules file still holds the file whole, and no byte leaves the context | It answers the sentence of the issue and not the cost (F1) |
| Keep `skills/verify/SKILL.md` in a build's launch | A build carries 23 KB of which its steps open 11, while the contract says to open a file at its section | It is the same producer, the same line of the same file, and a fix pass already works without the carry (F2) |
| Let a stage's entry name sections, and have the daemon write those alone into the rules file | Each part is carried from the first turn, whichever step needs it. The form of a workflow file changes for every repository that has its own | A larger change than the issue asks, with no reading that it saves more. `frame/design.md` *What the daemon could do beyond the issue* item 1 |
| Cut `skills/implement/SKILL.md` into one file for each step | Each text that cites a section is re-pointed, while #1792 and #1793 rewrite sections of that file | It costs merges by hand and saves nothing over opening a part |
| Write the search and section forms into each role's definition | Several copies of one rule drift apart | The contract opens every rules file, so one statement reaches each role |
| Take the wait as AgenticSeal wrote it, on the exit code of `kill -0` | In a role session the wait can end at second 0 and read a live run as killed | F5 |
| Wait on the exit-code file and the bound alone | A run killed in its first minute is waited on to the bound, nine minutes | The words `kill -0` prints tell the two apart |
| Have a round break each seam by a run, as AgenticSeal's does | Its clone holds no dependency, so the run fails for another reason | F7 |
| Write the seams' rule into `agents/crafter.md` alone | A pane's session that builds or makes a fix pass reads `skills/implement/SKILL.md` and not the crafter's definition | The skill is where both read how a case is made |
