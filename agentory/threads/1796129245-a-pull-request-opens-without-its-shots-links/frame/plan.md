# Implementation Plan: a pull request opens without its shots' links (#553)

## Technical context

The tree as read at `00d76b45`.

- `pr-check/skills/code-review/scripts/chain_check.py`, its body arm, the wiring of its arms and its titles, which `frame/design.md` G3, G5 and G6 read; and `pr-check/lib/`, where the count's module goes beside the readers the check loads.
- `pr-check/README.md` *The pull request check*, and `README.md` and `README.ko.md` *The inspection check on GitHub*, whose table of titles gains H3's row.
- `apps/desktop/src/daemon/github.ts`, which composes a new body and rewrites an open one's marked sections (G1); `apps/desktop/src/daemon/daemon-pull-request.ts`, the stage that sends the body; `apps/desktop/src/daemon/chain-command-stages.ts`, the chain command's `body` (G2). G7 gives their sizes.
- `apps/desktop/test/pr-check-cases.ts`, the worlds and the runner the check's cases use, and the cases of the body arm in `apps/desktop/test/pr-check-body.test.ts`; the cases of the stage in `apps/desktop/test/chain-pull-request.test.ts` and `apps/desktop/test/pull-request.test.ts`, and of `body` in `apps/desktop/test/chain-command-stages.test.ts`.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. The daemon writes each link itself, from the files at the head, in every body it composes, and refuses a body the count refuses before it sends it | The count and the section stand in one module, so a defect in the composition is a defect the count then reports on the daemon's own body, and the refusal fires only where the composition fails, as a cut for the limit would | chosen: the daemon's body copies no record a link could stand in (G1), so a refusal alone would hold every body of a work item that committed shots, and nothing in the daemon's chain could ever pass it. A script that knows the files writes what the hand-written count missed on two of four pull requests of G4 |
| A1a. The daemon only refuses, and the crafter writes the links in `gaps.md` *Not done*, which the daemon's body starts to copy | The count by hand that missed on #511 and #518 comes back, a retake leaves links stale until someone rewrites them, and the body gains a copy of a record | rejected |
| A1b. The daemon only refuses, with no place for the links | Every pull request the daemon opens for a work item with shots fails its stage | rejected |
| A2. The check counts the links over every line of the body | A link inside a code fence counts though GitHub draws no image there | chosen: a body `agentic pr-body` composes holds no Owlery marker (G3), so a section-bound count would refuse every such body, this repository's own among them. A link in a fence is a writer's error a person sees in the body |
| A2a. The check counts only the links inside the daemon's section | Every body another tool composes is refused whatever it links | rejected |
| A2b. The check counts only the links GitHub would draw, by reading the body as GFM | A reader of GFM that the standard library lacks, to tell a fence from a line, for a case no body of G4 shows | rejected |
| A3. A link holds a file where its commit's object for the path equals the head commit's | A link to the merge commit GitHub builds, or to any commit with the same content, counts as well as the commit that made the file | chosen: the rule says a run that takes the shots again moves each link to the commit that holds its new file, and an equal object id is that fact, read exactly by git; G4 shows the links of #537 and #571 meet it |
| A3a. A link holds a file where its commit holds the path at all | A retaken file stays linked to its old image, which the body then shows | rejected |
| A3b. A link holds a file where its commit is also an ancestor of the head | Refuses a link to an equal file at a commit of another branch, which GitHub draws the same, for no reader's gain | rejected |
| A4. The count of the check in a module of its own, `pr-check/lib/shots.py`, wired into `chain_check.py` | The wiring meets the body arm's call, which #546 does not change (*Overlap with the release*) | chosen: the count is a subject of its own, one judgment over the body's text, and `chain_check.py` stands at 2951 lines (G7) |
| A4a. The count inside the body arm's function of `chain_check.py` | The arm that holds the inspection section to its record then also answers for the shots, and returns before the count where a body holds no marker (G3) | rejected |
| A5. The daemon's reading, section and count in a module of its own, `apps/desktop/src/daemon/shot-links.ts` | Three callers import it, `github.ts`, the stage and `body` | chosen: one subject, the shots' links, for three callers; `src/daemon/` is no input of the screenshot run (G7) |
| A5a. The same code in `apps/desktop/src/daemon/github.ts` | A file that answers for `gh` and the records' body grows past 800 lines with another subject | rejected |
| A5b. The same code under `apps/desktop/src/shared/` | `shared/` is an input of `screenshots`, so this work would owe the screenshot run for a module no window draws from | rejected |
| A6. A title of its own for the count, H3's | One more row in the table of titles | chosen: the title `The records are refused` names the records when the records hold and the body lacks the links, so a person would look in the wrong place |
| A6a. The count's refusals under `The records are refused` | As A6 says | rejected |
| A7. Keep the body arm, which holds the inspection section, and add the count beside it, both reading the one text `chain_check.py` takes from the payload | Two readers of one body | chosen: the premise that keeps the arm holds, checked in `chain_check.py`: the arm reads the section by its markers and stops where they are missing, and the count must read on where they are missing (G3), so the two share only the text |
| A7a. Replace the body arm by one reader of the whole body that holds both judgments | One function answers for the inspection's copy and for the shots, and a change to either rereads both | rejected |
| A8. The daemon's section is never cut for the body's limit | A body of very many shots passes GitHub's limit, and `gh` refuses it | chosen: a cut link is a refusal of A1, and 48 links, #518's count, at the length of the longest link of #537 take under a sixth of the limit (`frame/design.md` G4) |
| A9. No notice for a text that names a shot in another form | A writer who used a short commit reads only that the file has no link | chosen: the refusal names the file, and the form stands in `docs/design.md`; a reading of what a writer meant by another spelling is the judgment `skills/core/SKILL.md` keeps from a script |
| A10. The commit each link of the daemon names: the head commit the daemon read, or the newest commit that changed the file | | left to the build: H1 accepts any commit whose object for the path equals the head's, the daemon pushes the head before it sends the body, and either commit draws the same image |
| A11. Where the section stands among the body's parts, its heading, and the alt text of each link | | left to the build: the check counts a link on any line (A2), the daemon finds its section by H4's markers, and H1 reads any alt text without `[`, `]` or a line ending |
| A12. Which test files hold the cases beyond those `frame/design.md` *Scope* items 1 and 4 name | | left to the build: no reader names them, and `scripts/file-sizes.mjs` bounds each |
| A13. Whether the pull request stage pushes the head before it counts the body, so a refused body leaves the branch pushed with no pull request opened or edited | | left to the build: H5 holds either way, since no body is sent; the stage already pushes before it lists the branch's pull requests, and the rewrite counts the body GitHub holds, which only that list gives; a stage that fails after the push today, at `gh pr create`, leaves the same pushed branch, and the next stage pushes the same head or a newer one |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 The check counts the links | nothing | *Scope* items 1, 2 and 3; H1 and H2 as the check reads them; H3 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/pr-check-shots.test.ts` and each other file `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, run from the repository's top; `pnpm run typecheck`. For the issue's second *Done when*, a run on the real path: `chain_check.py` of the phase's tree, run as `frame/design.md` G3 runs it, in a clone at #518's head with its body from `gh pr view 518 -R MichaelYcJo/owlery --json body,isDraft`, refuses each of its 48 files with H3's title where nothing else is refused; the same at #537's head with its body prints no refusal of the count | 9d0d3fff |
| 2 The daemon writes and counts the links | H1, H2 | *Scope* items 4, 5 and 6; H4; H5 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/shot-links.test.ts` and each other file `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app`, since the phase changes `apps/desktop/src/`. For the issue's first *Done when*, a run on the real path: `node build.mjs <a folder under the scratch directory>` in `apps/desktop`, then that folder's `chain.js body` run with Electron's Node (`ELECTRON_RUN_AS_NODE=1`) in a clone checked out on #537's branch at its pull request's head; the file it writes holds one link of H1 for each of the 18 files, and phase 1's run with that file as the payload's body prints no refusal of the count. The daemon's stage sends its body to GitHub, an act that leaves the machine, so its run is `frame/questions.md` Q2's | 09d925e8 |

## Overlap with the release

Read on 2026-12-01 from the spawn's list, each issue, and the branches on `origin` that hold more than their routing: #570's at `9a244f98` and #564's at `6c80f565`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #546 `fix/546-the-check-refuses-the-kind-and-recurs-lines` | `pr-check/`: #546's reader of a finding's lines and its cases, and the pin; this work's count, the wiring and titles of `chain_check.py`, and `pr-check/README.md` | #546 | #546 is ordered before this work in the milestone and holds every pull request a session on a newer AgenticSeal opens, and this work's changes to `chain_check.py` stand at the wiring and titles, which a merge of #546's reader meets at most in the account at the file's head |
| #570 `fix/570-the-crafters-place-counts-the-records-commits-as-a-build` | The pin of `.github/workflows/owlery-inspection.yml`, which #570 moves to the release this work merges into; #570 commits shots (its design's S12), which the count reads once that pin reads a tree that holds this work | #570 | #570 is first in the milestone and holds the version move. Should its pull request still be open when this work merges, a run of the check there counts its shots, and its body owes their links by the rule as it stands |
| #564 `refactor/564-importers-and-comments-still-name-the-old-paths` | Imports in `apps/desktop/src/daemon/` and `apps/desktop/test/` that phase 2 changes, and its case that refuses a citation `path#unit` whose unit the named file does not declare, which reads this work's comments | #564 | #564 re-points every import across the folders and adds the case; this work then writes each import and citation to the declaring module and runs that case among the files the listing prints |
| #491 `test/491-a-gh-stand-in-spins-for-ever` | The `gh` stand-in of the suite's harness, which phase 2's cases of the stage use | #491 | #491 is ordered first and changes the stand-in; this work reads it and changes nothing of it |
| #572 (no branch on 2026-12-01) | The split of `apps/desktop/test/chain-run.ts`, which the check's cases import helpers from | this work | #572 is last in the milestone and re-points every importer of the files it splits, this work's new test files among them |

#535, #441/#443/#444/#448, #496 and #529/#541 were read from their issues and the paths the spawn names; none meets this work.

## Operational impact

- A repository whose workflow pins a release that holds this work has every ready pull request that declares a work item counted. An open pull request whose body lacks a link fails at the next event that runs the check, an edit of its body among them, until the body links each file. This repository's pull requests are counted once the pin names a release whose tree holds this work (`frame/design.md` G5).
- No migration, no environment variable and no new dependency: the count uses Python's standard library and git.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | What did the reading at the spawn propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject. Phase 1 with H1 to H3 holds the issue's second *Done when* item. For its first, the daemon writes the links itself and refuses a body its count would refuse (H4, H5); A1 gives why a refusal alone would fail every pull request the daemon opens with shots, since its body holds no link today (G1), so the frame meets the item and does more, and `pr.md` quotes A1. Q1 and Q2 stand on their defaults. | The frame at `15c018d9`, read against `gh issue view 553` on 2026-12-01 | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, of the AgenticSeal plugin 0.45.0 |
