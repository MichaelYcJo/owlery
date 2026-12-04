# Implementation Plan: the rules of a release's run and of a name search stand where every session reads them (#804)

## Technical context

The tree as read at `c2af8c82`. The work builds on `docs/roadmap.md` and `docs/roadmap.ko.md` *Releases and the tracker*, `docs/name.md` and `docs/name.ko.md` *What to keep in mind*, and `CLAUDE.md` *Work items across sessions and machines*. Each structural assumption stands in its row of the design's *Grounding*: that the plugin refuses the default branch (G3), that the drafts are made by the workflow (G2), that the two editions are held by a count (G7) and that citations of code units in these texts are read (G11). The failure scenario of each approach stands in its row below.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Edit the four policy documents directly in this pull request | A design of the release that quotes a rewritten sentence holds a `from` that no longer matches. The settle's dry run names it as history and refuses nothing. | chosen: the work item's subject is the policy root's text, which `skills/implement/SKILL.md` *Document layout* has edited directly. Checked: the first row of the design's *Grounding* table. |
| State the changes as `## Rule changes` operations for the settle | The settle writes each section a second time after this pull request has already written it, and an operation's `from` quotes the text twice over. | rejected |
| Keep the release's rules in the roadmap's section and add bullets | The section grows by three bullets. A reader of the section meets the rules of a release's run beside the rules of a release's making, which is where they are read. | chosen: premise checked: the design's *Grounding* G9 finds no other place that states who merges a release into `main`, and `CLAUDE.md` already sends releases and merges to this section. |
| Move the release's run into a new document `docs/releasing.md` | A new document needs a Korean twin and an entry in the pointer list of `CLAUDE.md`, and the bullets the settle already writes into the section split across two homes. The issue names the roadmap. | rejected |
| Keep the name criteria in the owner's research folder and point to it | A session on another clone, or the daemon, has no such folder, so a name search runs without the criteria. | rejected |
| Move the criteria into the one bullet of `docs/name.md` that already lists them, and add the steps | A second list of criteria stands beside the old one, and the two disagree on the syllables and on the endings. | chosen: one list, the old bullet rewritten in place. |
| Carry the amend and force-push rule and the lock in `CLAUDE.md` | The two clauses are one sentence each, and the bullets they complete are already there. | chosen: `CLAUDE.md` is what every session reads on whichever machine. |
| Carry the amend and force-push rule and the lock in the roadmap section | The roadmap holds the rules of releases, and a session that pushes or runs a heavy command reads `CLAUDE.md`, not the roadmap. | rejected |
| File the two lessons the plugin lacks only on AgenticSeal | When the plugin is dropped the lesson is lost, as `CLAUDE.md` *Framing and research* says. | rejected: an AgenticSeal issue and an Owlery issue are filed by the orchestrator. |
| Restate in this repository the three lessons the plugin already holds (G4) | A second statement drifts from the plugin's. | rejected |
| Hold a standing delegation of the release's merge, asked once and kept | A delegation given for one release is read as given for the next. The owner decided against it: "매번 묻기를 규칙화". | rejected |
| Name the lock's holder as the session and its scratch folder | A lock that excludes only the session's own agents leaves another session's run alone. | chosen: the launcher's turn already orders the runs that other sessions would collide on (`docs/testing.md`), and the clause says the lock reaches no other session. |
| Write "in small batches" of the issue's lesson into the bullet | A reader takes a guess as the rule and runs a settle in batches of a size nobody chose. | rejected: the owner answered on 2026-12-04 "적지 않음" (Q1). The bullet states the gate's place and no batch. |
| Write the criterion that a name starts with A into `docs/name.md` | The document contradicts the name it is the document of, or needs a dated exception. | rejected: the owner answered on 2026-12-04 "기준에서 뺌" (Q2). |
| The wording of each bullet, the order of the new bullets within the section, and the Korean phrasing | none | left to the build: no other person, program or later phase breaks on either wording, as long as each result of the design's *User scenarios & acceptance* reads true and the counts of lines opening with `#` and `\|` stay equal in the twins. |
| The mechanism of the lock (a directory made with `mkdir`, a file, a tool) | none | left to the build: only the session's own agents take it, and the orchestrator's prompt to each agent names the one in use, so no person, program or other session breaks on the mechanism. |
| Which of the criteria that the owner's notes and the existing bullet both state take the existing bullet's words | none | left to the build: no reader stands on a word, only on the list holding each criterion once, which the design's R6 states. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The design's *Scope* items 1 to 8: the five roadmap bullets and both editions, the criteria and the steps of `docs/name.md` and its twin, and the two clauses of `CLAUDE.md`. Results R1 to R9, and the handovers H1 and H2 stay true. | `node scripts/documents-check.mjs` from the repository's top (R9, H2), run by the crafter as the narrow check of the documents' leg. No desktop suite falls in the change: the design's G11 finds no case that reads these texts for a sentence. The broad gate, `node scripts/gate.mjs`, is the orchestrator's once after the rounds. The citation command `citations.mjs` reads these texts, so the crafter writes no `path#unit` in them. There is no run on a real path to take: each promise is a sentence of a file, and a reader of the file in the tree is the run. | 45a86e4c |

## Overlap with the release

Read on 2026-12-04, after `git fetch origin`, of each branch's frame where one is committed.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #545 (`1796339492-nothing-records-which-agenticseal-changes-the-bundle-took`) | `docs/roadmap.md` and its twin, *Releases and the tracker*: its one `add` appends a bullet at the end of the section's own text. This work adds bullets in the middle and rewrites three, and moves the version in no place. | #804 | The two touch other lines, and the settle applies #545's `add` after both have merged. #804 is a documents-only diff and clears sooner. If #545 merges first the later one merges the base, and a clean merge is all it owes. |
| #801 (`1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree`) | `CLAUDE.md`: #801 rewrites *Review*, this work two bullets of *Work items across sessions and machines*. #801's branch holds its routing record only, no frame, on 2026-12-04. | neither is ordered; the item cleared first | The sections differ, so a merge of the base is clean unless #801's frame names the same two bullets, which the orchestrator reads when it is committed. |
| #348, #351, #768 | `docs/roadmap.md` *Milestones* rows, by `## Rule changes` operations the settle applies. | no order | A different section of the same file, and none of their operations quotes a sentence of this work (G8). |
| The 0.4.0 settle | `docs/roadmap.md` *Releases and the tracker* and `docs/name.md`: it writes the release's row and applies the other designs' operations over the text this work leaves. | #804, before the settle | The settle reads the policy as the branch holds it, so this work merges into the release branch before the settle opens. |
| #700 and its split items, #508, #542 | `apps/desktop/role-bundle/` texts. This work edits no file there. | no order | No file in common. The Owlery issue the orchestrator files for the two plugin lessons would meet them, and is filed after. |

## Operational impact

No migration, no environment variable, no dependency and no compatibility break. This pull request does not carry the release's version move. A person who reads `docs/roadmap.md` finds a release's GitHub Release described as a draft the owner publishes, which is what the tracker already shows.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-04 | What did the orchestrator's reading of the frame against #804 propose before the first crafter spawn? 0 proposals: 0 agree, 0 agree with a change, 0 reject. The owner answered Q1 and Q2 the same day, folded at `3a999a67` and `a05da724`; the candidates of *What the daemon could do beyond the issue* are #809, #810, #811 and #819, and the lessons outside this repository are AgenticSeal#1831 and #808. | `frame/questions.md` Q1 and Q2; the framer's answer | this repository's `CLAUDE.md` *Framing and research*; the plugin's `skills/implement/orchestration.md`, AgenticSeal 0.50.2 |
| 2026-12-04 | Does R4 and R5's search after the build owe a fold? Yes, the orchestrator folds it: the searches print the lines of `frame/design.md` that quote them, so R4 and R5 now say no line outside this work item's records. | phase 1's hand-back, which ran the three searches at `94db80d6` and found only those lines; the roadmap and its Korean twin print none | `frame/design.md` R4 and R5; the plugin's `skills/implement/orchestration.md`, AgenticSeal 0.50.2 |
| 2026-12-04 | Does round 1 owe a fold of the frame before its fix pass? Yes, the orchestrator folds three sentences of `frame/design.md`: Scope item 5 says a work item's pull request never merges into `main` and the release's pull request does; the criteria gain the owner's two left out, a root from a word already heard and no word added to *zenith*; the consonants are crisp, not plain. | round 1's findings 1 to 3, each checked against `docs/roadmap.md`'s bullets on the release's pull request, #279's body and the owner's research notes on the name | `frame/design.md` Scope item 5 and *Decisions*; `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-04 | Which prefix the pull request's title takes, and which issues it closes: `docs:`, closing #804. | The work item writes into `docs/roadmap.md`, `docs/name.md`, their Korean twins and `CLAUDE.md` the rules of a release's run that stood only in one session's notes; it changes no code. Both questions of `frame/questions.md` are answered by the owner, and round 2 confirmed round 1's three closes with nothing new. | the commit convention's prefix table; #804's *Done when*; the plugin's `skills/implement/orchestration.md`, AgenticSeal 0.50.2 |
