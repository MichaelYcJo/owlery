# Design: the method is renamed AICD, and Owlery writes its AICD spellings (#1405, step 2, the writers)

## Grounding

The tree as read at `9bb0bb975`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *Names*, *The record blocks* and *The trailers* | They state the method's name and the spellings Owlery writes. *Scope* items 1, 6 and 7 rewrite them in the renamed document. |
| `docs/architecture.md` *Records are committed to the repository*, the rule opening "A repository whose workflow fetches the check of an older Owlery than the app says so on its row" | The move of an older check is the one way a connected repository's check reaches a release that reads the AICD spellings (G4). *Scope* item 8 adds what an older check does not read, as the dialog already says of `Accepted inspectors` and `Hotfix prefix`. |
| `apps/desktop/role-bundle/README.md` *Where the files come from* | The bundle's texts are Owlery's own, and an AgenticSeal change reaches them only where a work item weighs it. This work weighs none, so `apps/desktop/role-bundle/taken.json` keeps its releases (*Scope*, out). |
| `docs/testing.md` *The runs of a work item* | The suites and the built-app runs each phase of `frame/plan.md` *Phases* runs. |

**G1. What the issue counted** (executed). `git grep -n -I -i 'iadd' -- ':!agentory/threads/'` printed 980 lines in 219 files at this commit, 558 of the lines under `apps/desktop/test/`. The issue's 918 lines in 201 files were counted before it.

**G2. The three searches and the two searches that print nothing** (executed). The commands stand in the *Verified by* cells of `frame/plan.md` *Phases*. At this commit the name search of phase 1 printed 324 lines, the trailer search of phase 2 printed 46 and the block search of phase 3 printed 136, so each pattern finds the spelling it is for. The path search printed `docs/iadd.ko.md` and `docs/iadd.md`. The search for `file:` lines naming the document printed the two lines G12 names. A first form of the name pattern bounded `IADD` with `\b` and printed none of the Korean lines where a particle follows the name, as in `IADD를`, since `git grep -P` reads Korean letters as word characters. The patterns therefore bound each spelling with ASCII classes. Each keep file was written from its search's output at this commit, by the kinds of *Scope* *The lines the searches keep*, with the text phase 1 gives each kept line, the paths of `docs/iadd.md` and `docs/iadd.ko.md` among it.

**G3. Readers take their spellings from the writers' constants** (read). `apps/desktop/src/daemon/chain/record-names.ts` holds the routing and the built-by trailer keys. The commit writers read them there, and so do the readers in `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/inspection-sheet-records.ts` and `apps/desktop/src/daemon/stage-records.ts`, beside the Seal keys. `apps/desktop/src/daemon/record-blocks.ts` reads and writes a block with one opener. A move of a writer's spelling at this commit therefore takes the IADD spelling from those readers.

**G4. An older check in a connected repository** (read). `apps/desktop/src/daemon/records-place.ts` writes a workflow that fetches `pr-check/` at one version of Owlery, and moves it only by a commit the person reads first. At this commit `pr-check/skills/code-review/scripts/chain_check.py` judges no commit whose trailer key it does not read (its arm `trailer`), and refuses a round record whose fields stand in no block it reads (`no round block`). So the check of a release before the readers' passes a commit carrying `AICD-Routing` unjudged, and fails a ready pull request whose records hold `aicd` blocks alone.

**G5. This repository's own check and records** (read). `.github/workflows/owlery-inspection.yml` fetches `pr-check/` at the tag `v0.10.1`, or at the branch `release/v0.10.1` until the tag exists. The AgenticSeal plugin's runs write this repository's records and commits. `agentory/README.md` is the plugin's root README and opens with the marker. `scripts/gate-course.mjs` finds the run block of a gate record by the line of three backticks and `iadd` alone, and `scripts/gate-record.mjs` writes its lines outside every such block.

**G6. The plugin's readers and writers** (executed). `gh pr view 2018 -R MichaelYcJo/AgenticSeal` and `gh pr diff 2018 -R MichaelYcJo/AgenticSeal`, read on 2026-12-17: the pull request merged on 2026-12-17. Its readers take a block opened by three backticks and `aicd`, and the trailer `AICD-Routing`, beside the IADD spellings. Its writers keep IADD until a later release. No file of the plugin reads or writes a trailer ending in `-Built-By`. Whether its records root's marker is renamed is left to its second step. The session that spawned this frame ran the plugin at 0.61.1 on 2026-12-17 (read from the plugin's path), a release before those readers.

**G7. The specification** (executed). `gh issue view 19 -R MichaelYcJo/iadd-workflows`: closed on 2026-12-17. `gh api repos/MichaelYcJo/iadd-workflows/contents/spec` listed `spec/aicd.ko.md` and `spec/aicd.md` on 2026-12-17, and `gh api repos/MichaelYcJo/aicd-workflows` answered 404 the same day, so the repository then still stood under its old name. §1 of `spec/aicd.md` gives the line "Every change is built by one AI and certified by another before you merge it." and the tagline "*Zero Self-Approval: no AI approves its own work.*". §1 of `spec/aicd.ko.md` gives "모든 변경은 한 AI가 만들고, 머지하기 전에 다른 AI가 인증합니다." and "*Zero Self-Approval: 어떤 AI도 자기 작업을 스스로 승인하지 않는다.*". The headings behind the anchors the tree cites, `#7-names`, `#5-the-invariants-of-every-workflow`, `#7-이름` and `#5-모든-workflow의-불변식`, stand in the renamed files.

**G8. The marker has one spelling in every reader** (read). `apps/desktop/src/shared/protocol-repository.ts`, `pr-check/lib/optin.py` and the plugin's `lib/optin.py` (G6) each read the first line `# What IADD keeps in agentory/` alone. No reader of a second marker exists in Owlery, in `pr-check/` or in the plugin.

**G9. No check reads a citation of a document's path** (read). `apps/desktop/scripts/citations.mjs` reads citations of a unit of code alone. `scripts/documents-check.mjs` reads that each `docs/*.md` has its `.ko.md` twin with as many lines opening with `#` and with `|`. Nothing refuses a citation of `docs/iadd.md` written after the rename.

**G10. Which documents the suite reads** (read). `scripts/suite-reads.mjs` names test files that read `README.md`, `README.ko.md`, `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md` and `agentory/README.md`, and none that reads `docs/iadd.md`.

**G11. The migration commit's subject has no reader** (read). `apps/desktop/src/daemon/records-migration.ts` writes its subject, and no file of `apps/desktop/src` compares a commit's subject with it.

**G12. Unsettled designs that name the document** (executed). At this commit `agentory/threads/1797483309-a-neutral-check-reads-as-passed/frame/design.md` names `docs/iadd.md` and `docs/iadd.ko.md` in `file:` lines of `## Rule changes`. On 2026-12-17 the frames on the branches of #1359 and #1388 named the same documents in `file:` lines (`git show origin/<branch>:<path>`).

**G13. A role's record holds the opener its texts show** (read). `apps/desktop/role-bundle/README.md` says the bundle holds no script, Owlery writes and commits every record, and a proofer's answer is written unchanged as its round record. So the opener of a block a role writes is the one its template, form or prompt shows.

**G14. Structural assumption: the readers take both spellings before the writers move** (unverified, answered by the orchestrator when #1426 merges). #1426's issue asks the daemon and `pr-check` to read each trailer and block under its IADD and its AICD spelling. Its frame stood as a skeleton on 2026-12-17, so whether each of its readers keeps a list of its own apart from the writers' constants (G3) was read nowhere. *Scope* items 6 and 7 hold the phases to it either way.

## Scope

In:

1. `docs/iadd.md` becomes `docs/aicd.md`, and `docs/iadd.ko.md` becomes `docs/aicd.ko.md`, with their title and first heading as H2 states. *Names* in each edition gains one sentence that names the former name: the method was named IADD until 2026-12-17 (MichaelYcJo/iadd-workflows#19), and the records and commits written before then keep its spellings, which Owlery reads beside AICD's.
2. Every path, link and anchor of the two documents moves to H2, outside `agentory/threads/`: in `README.md`, `README.ko.md`, `docs/`, the role bundle, `pr-check/`, `scripts/`, and the comments, titles and texts of `apps/desktop/src/` and `apps/desktop/test/`. A sentence about a past release moves its path too, since a path is an address and not the name of a moment.
3. Every link to `spec/iadd.md` or `spec/iadd.ko.md` names `spec/aicd.md` or `spec/aicd.ko.md`, with its anchor. The repository's part of the link and the site's address stay as they are (`frame/plan.md` *Alternatives considered*).
4. Every text that names the method names AICD, outside `agentory/threads/` and the kinds *The lines the searches keep* lists: the documents, both READMEs, `CLAUDE.md`, the role bundle's texts, `pr-check/`'s README and docstrings, the words the daemon, the chain command and the window show, and the comments, titles and expected words of the cases. A sentence about a past moment names AICD too, as the specification does, and *Names* states the former name once (item 1). Where a text expands the name, it reads "AICD, AI-Certified Development". Where a text gives the method's line or tagline, it quotes the words G7 gives, in the edition's language, and restates neither.
5. Each `file:` line of an unsettled design's `## Rule changes` that names `docs/iadd.md` or `docs/iadd.ko.md` names H2's path, in every work item directory but this one that the base holds when the phase runs.
6. Owlery writes the trailers of H1. Every commit the daemon and the chain command make for a work item's records carries the AICD keys: the writers' keys stand in `apps/desktop/src/daemon/chain/record-names.ts`. The direct route's instruction to a pane's session, in `apps/desktop/src/daemon/pane-chain.ts`, names `AICD-Routing: no work item`. Each text that states which trailer Owlery writes states the AICD key: `docs/aicd.md` *The trailers* and *A work item's route*, the sentences of `docs/architecture.md` on what the daemon commits, the role bundle's `skills/inspection/SKILL.md`, and the comments of the writers. A text that warns of the trailers another work item's commits carry names the routing trailer by no spelling, since earlier commits carry the IADD key: the daemon's prompt text that says so, `skills/inspection/SKILL.md` and the sentence of `CLAUDE.md` *Work items across sessions and machines*. Before a writer's key moves, each reader that takes its key from that writer's constant reads a list of its own that holds the AICD, IADD and Seal keys (G3, G14).
7. Owlery writes the block of H1. Each writer of an opener under `apps/desktop/src/daemon/` writes `aicd`: the one block writer of `apps/desktop/src/daemon/record-blocks.ts`, each record whose text the daemon builds, as `issue.md`, `decisions.md`, a batch of comments and a gate failure, and each prompt that shows or asks for a block. The migration from the earlier form rewrites an earlier opener to `aicd`, and reads an opener already of the current form under either spelling. The role bundle's templates, forms, agents and skills show and name the `aicd` block. `docs/aicd.md` *The record blocks* and *A work item's directory*, and the sentences of `docs/architecture.md` and `docs/product.md` that name the block Owlery writes, name `aicd`. Before the writer's opener moves, each reader that compares with it reads both openers (G3, G14).
8. A connected repository's older check says what it does not read. The plan of the records place's move says whether the check of the version the workflow fetches reads the AICD spellings. The first version that reads them is the one `apps/desktop/package.json` names once #1426 has merged into this work's base, and it stands beside the trailer keys in `apps/desktop/src/daemon/chain/record-names.ts`. The move's sentence of the dialog "Records and check" (`apps/desktop/src/renderer/view/records.ts`) says, where that check does not read them, that it reads no record or commit in the spelling this app writes and fails the pull request of each work item the app records until the move (S10). The rule of `docs/architecture.md` *Records are committed to the repository* and its Korean edition says the same.

Out:

- The readers, which #1426 changes: the daemon's readers and `pr-check/`'s, the refusals and notices they print, and every text of `pr-check/` but the method's name and the document's path (items 2 and 4).
- The records root's marker, which stays `# What IADD keeps in agentory/` (G8, *Alternatives considered*). A follow-up draft carries its rename.
- The records of every work item and every commit already written, as the issue states, and the fixtures of the cases that stand for a commit or a record an earlier build wrote. Readers read both spellings, and the cases that assert what Owlery writes move with the writers.
- What this repository's own runs write and read (G5): the plugin's records and commits, `agentory/README.md`, and the readers `scripts/gate-course.mjs` and `scripts/gate-record.mjs`. The plugin moves its writers in a later release, and a follow-up draft carries those two readers.
- `apps/desktop/role-bundle/taken.json`, since no AgenticSeal change is weighed.
- The specification's own text, whose §8 names Owlery's document by its old path. A follow-up draft for that repository carries it.

### The lines the searches keep

A keep file holds each line its phase's search is to print at that phase's close. These are the kinds of line the design keeps.

| Kind | Keep file | Why it stays |
|---|---|---|
| The marker, `# What IADD keeps in agentory/`, as a root's first line, a constant or a quotation | `keep-1.txt` | G8 |
| A phrase naming the earlier rename, from Seal to IADD: "before the rename to IADD", "before IADD", "IADD로 이름을 바꾸기 전" | `keep-1.txt` | It names a past event by the name the method took at that event, which AICD would make false. |
| `agentory/README.md`, whole | `keep-1.txt` | The plugin's root README of this repository, whose first line the plugin reads (G5). |
| A reader case's opener in capitals, `${F}IADD` | `keep-1.txt` | An input whose case the reader folds, which #1426's cases hold. |
| The sentence of *Names* that states the former name, in each edition | `keep-1.txt`, where phase 1 writes it | *Scope* item 1. |
| A reader's literal or statement of the trailer keys it takes, and `pr-check/` whole | `keep-2.txt` | The readers are #1426's, and the commits already written keep the IADD keys. |
| A reader's literal, refusal, notice or statement of the openers it takes, and `pr-check/` whole | `keep-3.txt` | The readers are #1426's, and the records already written keep the IADD opener. |
| `scripts/gate-course.mjs` and `scripts/gate-record.mjs` | `keep-3.txt` | They read this repository's gate records, which the plugin writes with the IADD opener (G5). |
| A person's words quoted as they were said | `keep-3.txt` | The owner's words of 2026-11-28 in `docs/product.md` and `docs/product.ko.md`. |

`keep-2.txt` and `keep-3.txt` were written at this commit, before #1426's readers. The base the build merges holds those readers, so each line of a kept kind it brings is written into the keep files as `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* states for a line a phase writes (`frame/plan.md` *Alternatives considered*, the row of those lines).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The method's name | Given the tree after phase 1, when a person reads any document, README, role text or window word outside `agentory/threads/`, then it names the method AICD, and IADD stands only in the kinds *The lines the searches keep* lists. | Phase 1's name search with `keep-1.txt`. |
| S2. The document's path | Given the tree after phase 1, when a person opens a citation or a link of Owlery's definition of the method, then it leads to `docs/aicd.md` or `docs/aicd.ko.md` at the heading it names, and no file named for IADD stands outside `agentory/threads/`. | Phase 1's path search, its name search, and `node scripts/documents-check.mjs`. |
| S3. The specification's links | When a person follows a link to the specification, then it names `spec/aicd.md` or `spec/aicd.ko.md` and the page opens. | Phase 1's name search, and `gh api` on each file the links name. |
| S4. The line and the tagline | Where a text gives the method's line or tagline, then it holds G7's words as they stand, in its edition's language. | `grep -F` of G7's words in each such text, which phase 1 names in its record, and the round's read. |
| S5. The words the window and the chain command show | When a person meets the route question's option outside the chain, the refusal of a route that makes no records, the chain command's help or the migration's commit, then they name AICD. | The cases that pin each of those words. |
| S6. The trailers Owlery writes | Given a work item on the Owl Chain, when the daemon or the chain command commits one of its records, then the commit's trailer reads `AICD-Routing: <directory>`, and the commit of a phase or a fix pass also carries `AICD-Built-By: <session>`. No commit Owlery writes carries an IADD key. | The cases of the commit writers, and phase 2's run of the chain command on the real path. |
| S7. The direct route | When a pane's session runs the direct route, then Owlery tells it to end each commit with `AICD-Routing: no work item`, and the check passes its pull request as one that declares no work item. | `apps/desktop/test/pane-chain-texts.test.ts`, and the check's cases of a commit that names no work item. |
| S8. The blocks Owlery writes | When the daemon or the chain command writes a record, or a role answers from its template, form or prompt, then each block opens with three backticks and `aicd`, and Owlery's readers and the check at this branch read the record as before. | The cases of the record writers and of `pr-check/`, and phase 3's runs on the real path. |
| S9. A work item begun before the update | Given a work item whose earlier records hold `iadd` blocks and whose earlier commits carry IADD keys, when this build adds records and commits to it, then the daemon and the check read every record and commit of it, in either spelling. | #1426's cases of each reader under both spellings, and phase 3's run of the check on a mixed work item. |
| S10. An older check in a connected repository | Given a repository whose workflow fetches the check of an Owlery release before the first that reads the AICD spellings, when the person opens "Records and check", then the move's sentence says that the check reads no record or commit in the spelling this app writes and fails the pull request of each work item the app records until the move. Where the workflow fetches that release or a later one, the sentence says nothing of it. | The cases of the move's plan and of the dialog, and the built-app file of the dialog. |
| S11. A daemon of an earlier build | Given a daemon of an earlier build still running after the update, when it reads a record this build wrote, then it reads no `aicd` block in it until the updated daemon replaces it, as G4 states of an older check. | No case: an earlier build's reading is that build's (*Operational impact*). |
| S12. This repository's own runs | Given a session of this repository that runs the AgenticSeal plugin, when it writes records and commits after this work merges, then what it writes, and the readers of this repository that read it, are as before: the marker, `agentory/README.md` and the gate scripts stay. | `keep-1.txt` and `keep-3.txt` hold those lines. |
| S13. The marker | When Owlery connects a repository, then its root's `README.md` opens with `# What IADD keeps in agentory/`, and every reader reads that line alone. | The cases of the records place, unchanged. |
| S14. Records already written | When the pull request merges, then it changes no file under `agentory/threads/` outside this work item's directory but the `file:` lines of *Scope* item 5. | `git diff --stat <base>...HEAD -- agentory/threads/` at phase 1's close, read by the round, and the search for those `file:` lines. |

## User flow

The work changes no flow a user follows: it changes words, the spellings Owlery writes and one sentence of a dialog that a person already reads before a move.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The spellings Owlery writes. The routing trailer is the key `AICD-Routing`, then `: `, then the name of the work item's directory under `agentory/threads/`, or `no work item` on a commit of the direct route. The built-by trailer is the key `AICD-Built-By`, then `: `, then the session's id, on the commit that records a phase or a fix pass. Each stands in a commit message's trailers as git reads them. A block opens with a line of three backticks then `aicd`, with nothing before or after on that line, and its fields and its closing fence are as the `iadd` block's at this commit. | #1426's readers in the daemon and in `pr-check/`, which take each beside its IADD and Seal spelling; the check of each connected repository from the first release that carries those readers; the AgenticSeal plugin's readers from release 0.62.0, for the routing trailer and the block (G6); phases 2 and 3. |
| H2 | Owlery's definition of the method stands at `docs/aicd.md` and `docs/aicd.ko.md`, holding the text of `docs/iadd.md` and `docs/iadd.ko.md` as the base holds it when phase 1 runs. Its title is `# AICD in Owlery`, and `# Owlery의 AICD` in Korean. Its first heading is `## How Owlery runs AICD`, anchor `#how-owlery-runs-aicd`, and `## Owlery가 AICD를 돌리는 방식`, anchor `#owlery가-aicd를-돌리는-방식`. Every other heading stays, so every other anchor holds. | Phases 2 and 3, which edit its sections; each citation and link of *Scope* item 2; each `file:` line of *Scope* item 5 and the settle that reads it; the specification's §8, through a follow-up draft. |

## What the daemon could do beyond the issue

- **Say what an older check does not read before the writers' records reach it.** Inside the scope, cheap: *Scope* item 8 adds the sentence to the move the dialog already offers, from the version the daemon already reads.
- **Offer the move of every connected repository's older check in one place.** The daemon reads each repository's pinned version and could list every repository whose check reads no AICD spelling, with one confirm per commit. Beyond the scope: each row already names its older check.
- **Name the older check as the cause on a work item's line.** Where a repository's check fails a pull request with `no round block` while the work item's records hold `aicd` blocks and the workflow fetches an older check, the daemon could say so on the line in place of the check's bare title. Beyond the scope.

## Rule changes

- nothing
  why: this work item's subject is the policy root's text and structure, the method's name and the path of `docs/iadd.md`, so its build edits the documents directly, each change as *Scope* states it (`frame/plan.md` *Alternatives considered*, the row of the subject).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| Owlery's definition of the method under its old path | `docs/iadd.md` | `docs/aicd.md` (H2), by a move that keeps the text. |
| The Korean edition under its old path | `docs/iadd.ko.md` | `docs/aicd.ko.md` (H2), by a move that keeps the text. |

Framed 2026-12-17 by framer, before the build.
