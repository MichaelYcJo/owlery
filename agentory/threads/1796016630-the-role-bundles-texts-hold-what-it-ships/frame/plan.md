# Implementation Plan: the role bundle's texts hold what it ships

## Technical context

The tree as read at `7c78de56`, and at `3319ed90`, the tip of #54's branch on 2026-11-30, for the files #54 changes (`frame/design.md` *Grounding*).

The work changes three kinds of file.

- **The bundle's texts**, `apps/desktop/role-bundle/**/*.md`. The build copies the folder whole to `dist/bundle/` (`apps/desktop/role-bundle/README.md`, first paragraph), so every phase changes what the built app is built from.
- **The prompts**, `apps/desktop/src/daemon/chain.ts`: `framePrompt` (`:1537`) and `fixPassPrompt` (`:1270`) at `7c78de56`, and `buildPrompt`, which stands at `3319ed90` alone (`:1691`). Each returns its lines joined, and `test/chain.test.ts` (layer `pty`) pins their words.
- **The cases**, `apps/desktop/test/role-bundle.test.ts` (layer `app`). It reads the bundle with `read(path)` and `filesOf(BUNDLE)`, flattens white space before it compares a sentence, and already imports `MARKER`. A case there pins rule 2's sentence on `OWLERY_RUN` (`:185`), and another the framer's third *Never* item (`:118`); both pins move with *Scope* items 4 and 7.

Constraints.

- The build starts after #54 has squash-merged into the base and this branch has merged the base. Until then `buildPrompt`, #54's `agents/crafter.md` and `skills/verify/SKILL.md`, and the case this work narrows do not stand on this branch.
- The crafter that builds this work runs under the rules in force today, which leave the typecheck to the broad gate. The rule this work writes binds the sessions that load the bundle after it ships, not this build.
- `test/chain.test.ts` is a `pty` file and `test/role-bundle.test.ts` an `app` file, so each runs alone on the machine (`docs/testing.md` *The runs of a work item*).

The failure scenario of the chosen approach, in six months. The citation case reads spans between backticks, fenced lines and `check:` lines. A text that cites a file in another form, a Markdown link or a path in plain words, passes unseen, and the phase's search finds it only where its words match the pattern. Kind M of `frame/design.md` says so, and a reader who trusts the case as a whole census is misled. The names kind H refuses are a list taken at AgenticSeal 0.43.0, and a skill the bundle later drops is not on it. The typecheck rule is a sentence a crafter reads: a crafter that skips it leaves the error to the broad gate, as today, and nothing but the proofer's read of the hand-back says so (`frame/design.md` *What the daemon could do beyond the issue* item 1).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. Copy into the bundle each AgenticSeal file its texts cite: the three `orchestration.md` files, `docs/layout/`, `docs/running/`, `docs/checks/`, `templates/setup/config.md` and the scripts | The bundle then states an order beside the one Owlery's code runs, and the two drift; the copied files cite AgenticSeal's commands and scripts in turn, so the list of citations to nothing grows; each copy is a text Owlery must keep true for a chain it does not run | Rejected. `docs/architecture.md:206` and `:322` decide it: Owlery follows no release of AgenticSeal, and the bundle restates no order |
| 2. Keep the structure that stands: the README's sentence that the taken documents still name AgenticSeal's files, and each stage's issue rewrites its role's text | The premise is that every text belongs to one stage's issue. Checked, it does not hold: `skills/core/SKILL.md`, `skills/agent-contract/SKILL.md` and `skills/implement/SKILL.md` are loaded by several stages and belong to none, and #54, which built the crafter's stage, left 12 such lines in `skills/verify/SKILL.md` (`frame/design.md` *Grounding*). A role keeps being sent to a file it cannot open until the last stage is built | Rejected |
| 3. Replace that structure with one case over every Markdown file of the bundle, which sorts each citation into kinds and holds each kind's rule, and rewrite each citation it refuses | The six-month scenario of *Technical context*: a citation in a form the case does not read | Chosen. It is the issue's *Done when* 2, and the kinds are listed so a round does not find them one at a time |
| 4. Write the citation case as a list of strings no text may hold, as the existing case on the inspector's files does (`test/role-bundle.test.ts:451`) | A list finds the spellings already seen. A new citation of a file the bundle lacks, under a name not on the list, passes | Rejected for paths, sections and commands, which the case reads from the bundle's own file list. Kept for kind H alone, where no file list tells a skill's name from a word |
| 5. The typecheck stays the broad gate's for every checker, and `skills/implement/SKILL.md` loses its sentence. This keeps rule 2 as it stands | The premise is that a late typecheck costs little. Checked against #54: its `gaps.md` *Not verified* holds five typecheck rows (issue #500, read), and a type error a phase makes is fixed after the rounds, where no round reads the fix | Rejected |
| 6. The typecheck is the committing party's: over the files a commit changes where the checker takes files, and once before a phase or a fix pass hands back where the checker reads a project. A repository names it under `Heavy commands` where it is too heavy to run beside other work, and this repository does not | A crafter skips the sentence; or a repository's project typecheck takes minutes and its owner does not name it under `Heavy commands`, so parallel sessions run it at once | Chosen. One step of `check.yml` ran this repository's typecheck in 14 seconds on 2026-11-30 (`frame/design.md` *Grounding*), against the minutes a run of `test` holds the machine's turn, so a turn would cost each phase more than the run. Q2 measures it on a person's machine |
| 7. The project's typecheck before every commit | Its cost multiplies by the commits of a phase, each of which a later commit of the same phase may change. In a repository whose typecheck takes a minute, a phase of ten commits waits ten | Rejected. The hand-back is the first moment another party reads the code |
| 8. A typecheck of the changed files alone, through a configuration the crafter writes, as phase 3 of #54 did (issue #500) | It checks another program than the project's: a file that imports a changed one is not read, and each crafter writes its own configuration | Rejected |
| 9. A new key of `agentory/config.json` that names the typecheck command, which the prompts quote | A key is a mechanism with no record of a catch on the day it is added, and a repository that sets none gets a prompt that names nothing | Rejected for this work. The prompts name the run and the crafter finds the command. The daemon's own run (`frame/design.md` *What the daemon could do beyond the issue* item 1) would need the key, in its own issue |
| 10. The framer's ask as a section of `templates/records/sdd-design.md` | Most designs introduce no sorting rule, so the section stands empty in them, and an empty section reads as a kind list that was checked | Rejected. The ask is a rule of the definition and a sentence of the prompt, as issue #499's *Done when* states, and the rows go into the scenarios' table the template already holds |
| 11. Re-point each `check:` line of the bundle at the case in `apps/desktop/test/role-bundle.test.ts` that holds its sentence | The app does not ship that file, so the shipped text would cite a file no session opens, which is the defect of #489 | Rejected. The lines go |
| 12. Three work items, one for each issue | Each rewrites `agents/framer.md` or `skills/agent-contract/SKILL.md` and `test/role-bundle.test.ts`, and the citation case reads every text the other two change, so each would merge against the others' edits | Rejected at routing (`routing.md` *Why this way*), and not argued again here |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | *Scope* items 1 to 3 of `frame/design.md`; scenarios S1 to S5 | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` alone (layer `app`); `node scripts/test-in-electron.mjs test/chain.test.ts` alone (layer `pty`). Each new case is shown red with its sentence removed from the definition or the prompt. At the phase's end `OWLERY_BACKGROUND=1 pnpm run test:app`, the heavy command `test:app`, since the build copies the bundle and the daemon's script | built `3e0aa89b` |
| 2 | *Scope* items 4 to 9; scenarios C1 to C14 | The same two files, each alone, as in phase 1. The case for C7 is shown red with rule 2's second paragraph removed, and fails where a text still holds "the full suite, the repository-wide lint, the typecheck". From the repository's top: `git grep -n -i typecheck -- apps/desktop/role-bundle ':!agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships'` prints the lines of rule 2, of the paragraph of `skills/implement/SKILL.md`, of the two rows of `skills/verify/SKILL.md`'s scope table, of the framer's third *Never* item, and the fenced `seal deferrals` line phase 3 removes, and no other; the crafter reads each against *Data & interfaces*, *The one typecheck rule*. At the phase's end `OWLERY_BACKGROUND=1 pnpm run test:app` | built `0714162e` |
| 3 | *Scope* items 10 to 14; scenarios A to M | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` alone (layer `app`). The case of item 10 is shown red twice: with one rewritten citation of a missing path restored, and with one cited heading's words changed. From the repository's top, the keep command below prints nothing and exits 0. At `7c78de56` it exits 1, so it can fail. The search prints 105 lines there: one kept as it stands, the line of `agents/proofer.md`; the notice's line in its words before #54; and 103 that go, 14 of them with #54's merge and the others in this build, each named by its target in `frame/design.md` *What each citation becomes* or by *Scope* item 12. At the phase's end `OWLERY_BACKGROUND=1 pnpm run test:app` | built `ecd8146b` |

The typecheck, the whole suite and the broad gate are the orchestrator's after the rounds settle (`agentory/config.json`, `Broad gate`), under the rules this build runs by. Where the environment names `OWLERY_RUN`, `test:app` runs as `"$OWLERY_RUN" test:app`.

Phase 3's keep command, run from the repository's top:

```
git grep --no-color --no-line-number -P 'orchestration\.md|docs/(layout|running|checks)/|templates/setup/|sdd-routing|legacy-parity|parity-setup|commit-pr-convention|skills/settle/|outside-the-review|seal-mutate|\.py\b|\b(seal|agentic) (cost|deferrals|unverified|settle|pact|stamp|rules|layout|mutate|gate|pr-body|pr-wait)\b|^check:' -- apps/desktop/role-bundle ':!agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships' | LC_ALL=C sort | diff - agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships/frame/keep-3.txt
```

`frame/keep-3.txt` holds the two lines the design keeps, each of one kind (`frame/design.md`, the citation rule's rows J and K):

| Line | Kind | Why it is kept |
|---|---|---|
| `README.md`, the paragraph of *Where the files come from* | K | It names `skills/settle/rule-changes.md` as the file of AgenticSeal 0.38.4 that the bundle's form was taken from. The line is #54's at `3319ed90`; where #54's squash merge leaves it in other words, the builder brings the keep file's line in step and names it in the phase's record |
| `agents/proofer.md`, the line that holds `a.py:41` | J | An example of a coordinate in a finding, and no citation |

The phases run in this order because the case of phase 3 reads every text phases 1 and 2 write. Phase 2 and phase 3 both rewrite `skills/agent-contract/SKILL.md`, `skills/implement/SKILL.md` and `skills/verify/SKILL.md`: phase 2 the typecheck's sentences, phase 3 the citations.

## Overlap with the release

The other open work items of the release, as `routing.md` names them and as each branch stood after `git fetch --all --prune` on 2026-11-30. What each changes was read with `git diff --name-only origin/release/v0.3.0...origin/<branch>` over the bundle, `test/role-bundle.test.ts`, `src/daemon/chain.ts`, `src/daemon/stage-records.ts`, `test/chain.test.ts`, `agentory/config.json`, `CLAUDE.md` and `docs/` (executed).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #54, at `3319ed90` | `role-bundle/agents/crafter.md`, `role-bundle/skills/verify/SKILL.md`, `role-bundle/README.md` and `templates/records/sdd-phase.md`; `src/daemon/chain.ts`, where it adds `buildPrompt`; `test/role-bundle.test.ts`, where it adds the case this work narrows; `test/chain.test.ts` | #54 | Its build is done and in review, and this work is not built. The citation case reads every text of the bundle, so it merges after the item that adds text. Once #54 has merged, this work merges the base and builds on it: *Scope* items 6 and 8 and the `skills/verify/SKILL.md` rows of *What each citation becomes* are built on #54's merged text, the builder runs the keep command and brings `frame/keep-3.txt`'s notice line in step with the merged `README.md`, and it checks each place of that table against the merged files, since #54's rounds may still move a line |
| #474, at `62acecb4`, routing only | Not yet readable: its frame is written beside this one. Its issue asks that a role session's prompt name the run of a `pty` or built-app file that waits its turn. That is the prompts of `src/daemon/chain.ts`, `test/chain.test.ts`, and possibly rule 2's paragraph on `OWLERY_RUN`, which this work's *Scope* item 4 rewrites | #474 | It is the smaller change and likelier to clear first, and it may add text to the bundle that the citation case reads. The later of the two merges the base and joins the two edits of rule 2's last paragraph and of each prompt. The orchestrator reads #474's frame once it stands and corrects this row where the frame names other files |
| #410, at `2f5c8cf2` | `test/chain.test.ts`, which #410 changes in 12 lines | #410 | The smaller diff. The two change different cases of the file |

#55 at `529ead61`, #56 at `154871a4`, #239 at `97d482b4`, #393 at `55e400d6` and #425 at `8eee8843` change none of the files read. #426 at `aa4a8931` changes `docs/design.md` and its Korean edition alone, which this work does not touch. None of the six meets this work at those commits. An item among them that later adds a text to the bundle meets the citation case, and merges before this work.

## Operational impact

None a deployer must act on: no migration, no environment variable and no dependency. The bundle ships inside the app, so the texts change with the app's next build. This pull request carries no version move.

A session that loads the new bundle runs the typecheck contract rule 2 owes: over each commit's files where the checker takes files, and once before it hands back a phase or a fix pass where the checker reads a project. In a repository whose typecheck is heavy, the owner names it under `Heavy commands` of `agentory/config.json`.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-11-30 | *What the daemon could do beyond the issue* is taken into no phase and filed: the typecheck at a phase's close as #504, and a role session's turn on the machine as #506, beside #474's frame, which names the same gap. Q1 of `frame/questions.md` stands on its default until the build. | Both items need a new stop of the order or a new place for the daemon's runner, which none of the three issues' *Done when* names. | `CLAUDE.md` *Framing and research* |
| 2026-12-01 | The build starts on `release/v0.3.0` at `ec673461`, merged into the branch at `430f620a`, with #54 merged. The frame's promises stand: #472, merged after the frame, changed `agents/crafter.md`, `skills/verify/SKILL.md` and `chain.ts#buildPrompt`, and states no typecheck rule, and rule 2 of the contract is as the frame read it. The crafter builds on the merged text. | `git diff 2ad4a585 ec673461` over `skills/agent-contract/SKILL.md` prints nothing; `git show ec673461` adds no line that names the typecheck in the files *Scope* items 4 to 8 change. | `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
