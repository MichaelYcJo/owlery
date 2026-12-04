# Implementation Plan: 1796339492-nothing-records-which-agenticseal-changes-the-bundle-took

## Technical context

The tree as read at `a26fa1bd`.

The work builds on these files:

- `apps/desktop/role-bundle/README.md` *Where the files come from*, the one statement today of where each taken text came from (`frame/design.md` *Grounding*, the fact on where each file came from).
- The bundle's folders `agents/`, `skills/`, `docs/` and `templates/`, whose files the record lists (*Grounding*, the fact on the four folders).
- `apps/desktop/test/role-bundle.test.ts`, whose cases pin the notice's provenance and list the files beside the four folders (*Grounding*, the facts on the places that state the provenance and on the case that names the files beside the folders).
- `scripts/suite-reads.mjs` and `apps/desktop/test/own-repository.ts`, through which a case reaches a path and is listed as its reader (`docs/testing.md` *A document the suite reads*).
- `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, which the version move changes together (*Grounding*, the fact on the version and the pin).
- A clone of AgenticSeal, which the command reads with git. Its history between two release tags holds renames, removals with no rename and merge commits (*Grounding*, the facts on renames and on merge commits).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. One record, `taken.json` at the bundle's top, beside the notice that ships the licence | A text added to the four folders with no entry escapes the record, which the case of S3 refuses | chosen: one place a script and a case read exactly, which ships with the notice it serves, adds nothing to any role's prompt, and changes no template a role copies into a record |
| 1a. A line in each taken text naming its release | Each line of an agent's definition or a skill is appended to every role session's prompt that loads it. A line in a template is copied into every record a role writes from it, and the case of the design template's last line refuses any line after the mark. A key in a definition's frontmatter is read by Claude Code | rejected |
| 1b. A record outside the bundle, such as at the repository's top | The shipped notice would cite a file the bundle does not hold, and the provenance would stand apart from the licence it serves | rejected |
| 1c. Keep the notice's prose as the record, and have the command and the case read it | A script would read a judgment out of prose, and each new text or release would be a sentence to parse. The notice already misstates one file's origin, which no reader of prose caught | rejected |
| 2. `release` means every AgenticSeal change to the text's paths up to that release has been weighed (H1) | A work item that takes one change and does not move `release` leaves that change in the list, where the settle names it as taken by that work item | chosen: by the owner's rule of 2026-12-03 no text will equal an AgenticSeal text, so "brought up to" can mean weighed and nothing else, and #700's *Done when* moves the release once each change is decided |
| 2a. `release` is the release whose text the bundle's text equals | No text equals one after a fitting, so the record could never move | rejected |
| 2b. `release` is the release of the last change taken | A change filed or left before it would leave the list, unweighed by the work that skipped it, and a change filed would show again at every settle | rejected |
| 3. Owlery's own texts stand in `own` | A text Owlery wrote that later takes AgenticSeal's rules has to move from `own` to `taken`, which only the work item that decides so notices | chosen: without them the case cannot tell a forgotten taken text from one Owlery wrote |
| 3a. Owlery's own texts stand nowhere in the record | A text added to the bundle with no entry reads as Owlery's own, so S3 holds nothing | rejected |
| 4. `agents/framer.md` is a taken text, from AgenticSeal's `agents/framer.md` at 0.41.0 | Where Owlery's framer stops taking AgenticSeal's framer rules, the list keeps naming changes nobody fits, until a work item moves the text to `own` | chosen: the notice says it takes the rules of 0.41.0's framer, and AgenticSeal's later changes to its framer are what #508 fits, so the list must show them |
| 4a. `agents/framer.md` is Owlery's own | AgenticSeal's framer changes would never be listed | rejected |
| 5. The command reads a local clone named by `--repo` | A clone that lacks a tag is refused with the tag named (S10), and the person fetches the tags | chosen: it reads git offline, a case builds the clone it reads, and the settle makes a clone with one command |
| 5a. The command clones AgenticSeal itself on each run | Each run needs the network and the time of a clone, and every case needs a way to point it at a built repository instead | rejected |
| 5b. The command asks GitHub's API | No one call lists the commits that changed one path between two tags while following renames, so the command would make many calls per text, and no case runs without the network | rejected |
| 6. The command walks the range's whole log with rename detection, from each recorded path forward, and names in a section of its own each file AgenticSeal added that no text records (S15) | A file added for scripts or for AgenticSeal's own launch is named too, and the work item that weighs the list leaves it with its grounds | chosen: the probe of *Grounding* finds 17 commits for `agents/sealer.md` this way, and a rule split out of a taken text into a new file, which the removal's commit does not place, is what #545's second *Done when* line has a release read as not taken (the orchestrator's reading, 2026-12-04) |
| 6a. `git log <range> -- <path>` per path | It stops at a rename: 4 commits of 17 for `agents/sealer.md` in the probe | rejected |
| 6b. `git log --follow` per path | It follows a path backward from its name at the newer tag, which the record does not hold | rejected |
| 7. The command stands at `scripts/agenticseal-changes.mjs` | A person who looks for it among the desktop package's scripts does not find it there, and reads its path in the rule of `## Rule changes` item 1 | chosen: it is this repository's own tooling, as the gate and the size check beside it are, ships in no build, and is no part of the suite's harness |
| 7a. The command stands under `apps/desktop/scripts/` | Every path there is the suite's harness, so a change to the command would keep the broad gate from passing over a file that fails under load and passes alone | rejected |
| 7b. Owlery's settle command gains an option for the list | That command is the product's and reads any repository, and the bundle's provenance is this repository's alone | rejected |
| 8. The settle names the list in its pull request body, marks each change, and changes no file of the bundle | A change left at a settle is listed again at the next one until a work item weighs its text, and that settle names the earlier grounds | chosen: weighing is a fitting that needs a frame and review (the owner, 2026-12-03), and a settle that changes no bundle file stays a change of documents and records, for which the broad gate runs no suite |
| 8a. The settle moves each text's release to the release it listed up to | The settle's pull request would change a file the suite reads, run the suite, and weigh changes with no frame and no review | rejected |
| 9. The command prints Markdown | A program that later has to read the list parses Markdown, or takes an option added for it then | chosen: its readers are #700's framer and the settle's session, which read it and carry it into a design or a pull request body, and no program reads it |
| 9a. The command prints JSON | No program reads it, and each reader would have to render it | rejected |
| 10. The new cases stand in two files of their own (H3) | Two more files to declare as readers in `scripts/suite-reads.mjs` (*Scope* item 7), which the suite refuses where they are not declared | chosen: `apps/desktop/test/role-bundle.test.ts` already stands past its guide at 868 lines, the record's case and the command's cases need different layers, and the check lines of `## Rule changes` name the files before the build |
| 10a. The record's case stands in `apps/desktop/test/role-bundle.test.ts` | The file grows further past its guide with a subject that has a file of its own to stand in | rejected |
| 11. The version move stands in phase 2, in the commit that adds `changelog.md` | A phase 1 that merged alone would leave the release's version unmoved, which cannot happen, since the work item merges whole | chosen: the party that writes the changelog fragment moves the version in the same commit, and phase 2 is the last phase |
| 12. The order of the keys in `taken.json`, and its indentation | — | left to the build: the case and the command read it by key, so no reader breaks on either |
| 13. The words of the command's headings, lines and refusals, within what H2 states | — | left to the build: H2 fixes what each entry and each refusal holds, and the readers are a framer and a settle's session, which read the meaning |
| 14. How the command's code is cut inside its module, such as a pure part that reads git's output apart from the part that runs git | — | left to the build: no other program imports the module, and its cases run it as a command |
| 15. A further place outside the policy root that states the bundle's provenance, beyond those the search of *Grounding* printed | — | left to the build: the proofer stands on what the build takes, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1, 2, 3, 4 and 7, the case of item 3 only; H1 and the first file of H3 | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the paths the phase changes, each run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`, `apps/desktop/test/role-bundle-taken.test.ts` and `apps/desktop/test/role-bundle.test.ts` among them. The typecheck, `pnpm run typecheck` in `apps/desktop`. The built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, owed because `apps/desktop/role-bundle/` is in the `test:app` entry of `Check inputs`. *Done when* items 1 and 4, on the real path: the case of *Scope* item 3 reads `taken.json` and the bundle in the tree, with no copy of either | eecfeeb0 |
| 2 | H1 | *Scope* items 5, 6 and 8, and item 7 for the command's cases; H2, the second file of H3, and H4. The commit that adds `changelog.md` carries the version move | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the paths the phase changes, each run as in phase 1, `apps/desktop/test/agenticseal-changes.test.ts` and `apps/desktop/test/records-place-workflow.test.ts` among them. The typecheck as in phase 1. The built-app files as in phase 1, owed because `apps/desktop/package.json` is in the `test:app` entry of `Check inputs`. *Done when* item 2, on the real path: `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal made in the crafter's scratch folder> --to <the newest release tag of that clone>` from the repository's top, whose output shows S6 at `agents/inspector.md`, S7 at `docs/forms/the-inspection.md` and S15 at `skills/implement/framing.md`, with the output kept in the scratch folder and its tag and head named in the phase record. *Done when* item 3 is the rule of `## Rule changes` item 3, read by review; its first application is the settle of the release this work merges into, which the orchestrator runs | 49bc3cc9 |

## Overlap with the release

The other work items' branches were read on 2026-12-04 after `git fetch origin`: each holds its `routing.md` alone, and no frame stands on any of them.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Every other item of the release that changes or adds a text under the bundle's four folders: #347, #418, #419 and #420, #699 and #487, and #348, #349, #351 and #352 after #347. Their issues name `agents/orchestrator.md` (#699), the bundle's workflow file (#699, #347) and the inspection sheet (#419), and no frame stood on 2026-12-04 to say more | `taken.json`, which the case of S1 to S4 reads whole against the four folders; `apps/desktop/role-bundle/README.md` and `apps/desktop/test/role-bundle.test.ts`, where their change to the bundle meets this work's | #545 | Once this work merges, a text they add under the four folders needs its entry, which the case of S3 names at their merge of the base, inside rounds they spend anyway. Their edit of a taken text is Owlery's own and leaves its `release` and `from` as they stand (H1). This work is the smaller diff and carries the version move, which the release's first pull request makes |
| #700, #508 and #542 | `taken.json` and the bundle's taken texts. #700 moves each text's `release` and `from` after weighing every listed change; #508 and #542 fit named changes into the framer's, proofer's, orchestrator's and crafter's texts | #545 | All three stand on H1 and H2: #700's *Done when* reads the list with this work's command and records each text's new release in this work's record |

## Operational impact

- **This pull request carries the release's version move.** Phase 2's commit that adds `changelog.md` moves `apps/desktop/package.json`'s `version` and the pin of `.github/workflows/owlery-inspection.yml` to the number in the name of the release branch the pull request merges into (`frame/design.md` H4). The version is read from `apps/desktop/package.json` once that commit stands.
- **The command needs a clone of AgenticSeal with its release tags.** A clone that lacks a tag is refused with the tag named. The command uses the network for nothing.
- **No migration, no new environment variable and no new dependency.** `taken.json` ships inside the built app's bundle and nothing in the app reads it.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-04 | What did the orchestrator's reading of the frame against #545 propose before the first crafter spawn? 1 proposal: 1 agree, 0 agree with a change, 0 reject. P1 took the frame's candidate 1, the files AgenticSeal added that no `from` records, into the command (S15), folded at `ee631b24`. The other candidates of *What the daemon could do beyond the issue* stand as #748, #749 and #750. | The frame at `49709d1c` | the plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*; this repository's `CLAUDE.md` *Framing and research* |
| 2026-12-04 | Does the pull request close #545, whose third Done-when line asks that the settle of an Owlery release name the list? Yes, `Closes #545`: the rule lands with this pull request, its first application is release 0.4.0's settle, which the orchestrator runs before the release pull request reaches `main`, and the issue closes only at that merge. | #545's Done when; the owner's batch of 2026-12-04, "0.4.0, 태그까지 위임" (`routing.md` *Why this way*) | `docs/roadmap.md` *Releases and the tracker*, the bullet on each release's own branch |
| 2026-12-04 | Which prefix the pull request's title takes: `feat:`. | The work item adds a command that did not exist, which lists the AgenticSeal changes since the version the bundle last took, and a rule that a release's settle names that list; no behaviour that existed was wrong. Round 3's follow-up candidate 1 is filed as #799 (hardening). | the commit convention's prefix table; #545's *Done when* | the plugin's `skills/implement/orchestration.md`, AgenticSeal 0.50.2 |
