# Design: the records root's marker still names IADD, and no reader takes a second spelling of it (#1448)

## Grounding

The tree as read at `90c6132ee`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *The root and its configuration*, the bullet opening **`agentory/README.md` opens with the line `# What IADD keeps in agentory/`.** | It states one line as the marker, and that a repository whose own `agentory/` lacks it is refused at the setup. Once the readers take a second line, the bullet no longer states what tells a root, so `## Rule changes` rewrites it in both editions (*Scope* item 6). |
| `docs/architecture.md` *Records are committed to the repository*, the rule opening **When a repository is first connected, the place for records and the PR check are created together, in one commit the person reads first.** | It says the setup writes a `README.md` "whose first line is AICD's marker" and refuses an `agentory/` of the project's own "without that marker". It names the marker by its role and spells no line, so it holds after this work, and `docs/aicd.md` states the lines (G8). The rule on the move from the earlier form, in the same section, says the move rewrites the marker; the move still writes the IADD line (*Scope* item 4), so it holds too. |
| `docs/architecture.md` *What each session loads*, the rule opening **Where the person's Claude Code also loads a plugin that routes the work** | It says Owlery's root opens with the same marker as the plugin's, of the plugin's release 0.42.1 as read on 2026-11-29. It is a claim about that dated reading, and Owlery still writes that line (*Scope* item 4), so it holds. |
| `docs/testing.md` *The runs of a work item* | The runs the phase's *Verified by* cell names: the listing of `node apps/desktop/scripts/tests-reading.mjs`, the launcher, the typecheck, the slowed run of a `process` or `daemon` file whose cases the phase adds or changes, and the built-app files in one batch, since the phase changes `apps/desktop/src/` and `apps/desktop/role-bundle/`, which the `test:app` entry of `Check inputs` in `agentory/config.json` selects. |

**G1. What produces the symptom.** Executed: `git grep -n -e 'keeps in agentory' --or -w -e MARKER 90c6132ee -- . ':!agentory/threads' ':!apps/desktop/test'`, each line read. The name `MARKER` in `pr-check/.github/scripts/rules.py` is the pattern of a test's marker name and no reader of the root. Three places compare a `README.md`'s first line, its line end taken off, with the one line `# What IADD keeps in agentory/` and with no other:

- `apps/desktop/src/daemon/records-place.ts`, whose comparison every other reader of the daemon goes through (G2);
- `apps/desktop/src/daemon/records-migration.ts`, whose plan of the move from the earlier form reads whether a commit holds Owlery's root by a comparison of its own, written beside the earlier marker's;
- `pr-check/lib/optin.py`, the check's one comparison (G3).

The line is defined in `apps/desktop/src/shared/protocol-repository.ts` for the daemon and in `pr-check/lib/optin.py` for the check, and both definitions are also what the daemon writes (G7). The producer stands in the repository and is what the issue asks to change, so the frame changes it. `scripts/` holds no reader of the marker: the search printed no line there.

The search's own form, `git grep -n -E 'MARKER\b|…'`, printed none of the lines that name `MARKER` in this tree's git, so the form above takes `-w` in its place.

**G2. Every reader of the daemon but one goes through one comparison.** Executed: `git grep -n -E 'opensWithMarker|rootOf\(' 90c6132ee -- apps/desktop/src`. The comparison of `records-place.ts` is called, for the working tree and for a file at a commit, from `chain-command-here.ts` and `chain-command-setup.ts` (the chain command), `daemon-creation.ts`, `daemon-repositories.ts`, `decision-record.ts`, `records-migration.ts`, `records-place.ts` itself (the records place, the plan of a setup and its comparison of the working tree with the commit), `settle.ts` and `stages-before-build.ts`, each under `apps/desktop/src/daemon/`. The plan of the move in `records-migration.ts` is the one reader that compares the line itself (G1). This is a structural assumption of *Scope* item 1: two files of the daemon decide what tells a root.

**G3. The check reads the root in one module, and the read is bounded by the marker's length.** Executed: `git grep -n -E 'home_at|home_name|marked\(|opted_in' 90c6132ee -- pr-check`. Every caller, `chain_check.py`, `lib/routing.py` and `.github/scripts/rules.py`, resolves the root through `pr-check/lib/optin.py`, which compares the first line in one place for the working tree and for a commit. Read: that module reads a first line only up to the marker's length and the two characters a line end can take. Executed: the probe of G4 also printed the length of each line, 30 for `# What IADD keeps in agentory/` and 30 for `# What AICD keeps in agentory/`. A structural assumption of *Scope* item 2.

**G4. Which build reads which line.** Executed on 2026-12-18, a probe under the framer's scratch folder, `test_tmp_marker.py`, which calls the root reader `home` of three copies of an `optin.py` on two temporary repositories whose `agentory/README.md` opens with the IADD line and with the AICD line. The copies were Owlery's `pr-check/lib/optin.py` at `90c6132ee` (`git show`), the plugin's `lib/optin.py` at its tag `v0.61.1` (a `git clone --depth 1 --branch v0.61.1` of MichaelYcJo/AgenticSeal), and at its tag `v0.63.0` (`gh api repos/MichaelYcJo/AgenticSeal/contents/lib/optin.py?ref=v0.63.0`). The probe printed:

```
owlery IADD root
owlery AICD no root
p0611 IADD root
p0611 AICD no root
p0630 IADD root
p0630 AICD root
lengths 30 30
```

Read in the plugin's 0.63.0 file: it reads the lines `# What IADD keeps in agentory/` and `# What AICD keeps in agentory/` alike, and its comment says the line its setup writes stays the IADD one "until a release that reads `MARKERS` is out, since a release before it reads this line alone". Executed: `gh release list -R MichaelYcJo/AgenticSeal` lists 0.63.0 as published on 2026-12-17. So the issue's second *Done when* item holds in the plugin from its release 0.63.0, outside this repository.

**G5. The plugin this repository's sessions run.** Read: the plugin's directory this frame's session loads names release 0.61.1, and the spawn prompt says the same. G4 shows that release reads the IADD line alone. Whether every session of this repository runs that release is unverified, and the orchestrator answers it; no part of this frame turns on it, since this work moves no writer.

**G6. Which build of the check reads a pull request.** Read: Owlery's own `.github/workflows/owlery-inspection.yml` clones the check from the tag of the release it names, and from the release's branch until the tag exists. Read: `apps/desktop/src/daemon/records-place.ts` writes a connected repository's workflow for the app's version, and the plan of a setup moves a workflow that pins an older version to the app's. So a connected repository's check takes the AICD line once its workflow names a release of Owlery that carries this work, and not before (S9).

**G7. The writers of the marker.** Read: `apps/desktop/src/daemon/records-place.ts` writes a new root's `README.md` with the defined line first, and `apps/desktop/src/daemon/records-migration.ts` rewrites a moved root's first line to it. `agentory/README.md` of this repository opens with the IADD line; the plugin's setup wrote it, and its text cites the plugin's own reader. Read: the cases that pin what is written are `apps/desktop/test/records-place.test.ts`, `apps/desktop/test/chain-command.test.ts`, `apps/desktop/test/records-migration-texts.test.ts` and `apps/desktop/test/records-place-workflow-text.test.ts`, the last of which also holds this repository's own `agentory/README.md` to the line. Read: `apps/desktop/test/pr-check-folder.test.ts` and `apps/desktop/test/records-place-workflow-text.test.ts` each pin that the check's `optin.py` defines the line the daemon defines.

**G8. The places that state what tells a root.** Executed: the search of G1, which covers the documents, `agentory/README.md` and the role bundle, run again over `apps/desktop/test`, where it lists 71 files, and `git grep -n -i marker 90c6132ee -- docs ':!docs/*.ko.md'`, each line read for whether it states which line tells a root. The sentences that state it are:

- in the policy root, the bullet of `docs/aicd.md` *The root and its configuration* and its `.ko.md` edition's;
- in `apps/desktop/role-bundle/skills/core/SKILL.md` *The core*, the sentence "The root has one name, and the same marker tells it: the first line of its `README.md` reads `# What IADD keeps in agentory/`.", which `apps/desktop/test/role-bundle-texts.test.ts` pins; the bundle's `skills/agent-contract/SKILL.md` and `skills/implement/SKILL.md` cite that paragraph and spell no line, so they hold;
- the comments and docstrings that say which line a root is told by, in `apps/desktop/src/shared/protocol-repository.ts`, `apps/desktop/src/daemon/records-place.ts`, `apps/desktop/src/daemon/records-migration.ts` and `pr-check/lib/optin.py`.

The other lines the searches printed hold as they stand. The sentences of `docs/architecture.md` are the policy clauses above. `agentory/README.md` *The first line of this file is the marker* describes the plugin's `lib/optin.py`, whose release 0.61.1 reads that line alone (G4). The test files that write `# What IADD keeps in agentory/`, by its literal or by the defined name, build a root the way Owlery writes one. The searches are a sample of the places that state the fact, and `frame/plan.md` *Alternatives considered* leaves the further places.

**G9. The sizes a check holds.** Executed: `wc -l` at `90c6132ee` gives `apps/desktop/src/shared/protocol-repository.ts` 157, `apps/desktop/src/daemon/records-place.ts` 772, `apps/desktop/src/daemon/records-migration.ts` 610, `apps/desktop/test/records-place.test.ts` 274, `apps/desktop/test/records-migration.test.ts` 537, `apps/desktop/test/daemon-repositories-records-place.test.ts` 268, `apps/desktop/test/chain-command.test.ts` 214, `apps/desktop/test/pr-check-folder.test.ts` 41, `apps/desktop/test/records-place-workflow-text.test.ts` 109, `apps/desktop/test/role-bundle-texts.test.ts` 789 and `apps/desktop/test/pr-check-cases.ts` 350. Read: `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 for `apps/desktop/src` and `apps/desktop/test`; `pr-check/` stands outside those folders. The work adds a few lines to a file, so none reaches the limit. `records-place.ts` and `role-bundle-texts.test.ts` stand near the guide, a notice the proofer judges (`CLAUDE.md` *Review*).

**G10. The cases that run each reader on its real path.** Read: `apps/desktop/test/daemon-repositories-records-place.test.ts`, of the layer `daemon`, starts the daemon, adds a repository whose `agentory/README.md` it wrote, and reads the records place the inbox sends. `apps/desktop/test/chain-command-run.ts` runs the chain command's entry in a temporary repository whose `main` holds a root, in the case's own process, as `apps/desktop/test/chain-command.test.ts` does. `apps/desktop/test/pr-check-cases.ts` commits a root for the cases that run `chain_check.py` with `python3` on a temporary repository, as GitHub runs it. `apps/desktop/test/records-migration.test.ts` plans and makes the move from the earlier form on a real repository.

**G11. The role bundle's texts are Owlery's own.** Read: `apps/desktop/role-bundle/README.md` says the files taken from AgenticSeal are Owlery's own from the day they were taken, and that `taken.json` moves a file's release only when a work item weighs a later AgenticSeal change for it.

**G12. The policy root has no index.** Executed: `ls docs` lists no `README.md`, so each `file:` of `## Rule changes` is the document whose section states the rule, with its `.ko.md` edition.

**G13. The rename's earlier steps left the marker to this issue.** Read at `1e8e08d75`, the merge of #1405, which `origin/main` holds: #1426's design put the marker out of its scope because the plugin's 0.62.0 readers took one marker, and #1405's design kept the line written as `# What IADD keeps in agentory/` because no reader of a second line existed (its G8). Executed: `gh issue list --state open --search "marker in:title,body"` lists no issue that moves the writer of the marker.

## Scope

In:

1. **The daemon takes a root whose `README.md` opens with either line of H1**, in the two files of G2 that decide it, from one list of the lines read that both take. Every reader of G2 goes through them, the chain command among them. H1 and H2. S2, S3, S4, S5 and S6.
2. **The check takes a root whose `README.md` opens with either line of H1**, in `pr-check/lib/optin.py`, for the working tree and for a commit, with its bounded read of a first line covering each line it takes. H1 and H2. S1 and S6.
3. **A case holds that the check takes the lines the daemon takes**, reading the check's `optin.py` in the tree, as the pins of G7 hold the one line today. H1. S8.
4. **Every writer still writes `# What IADD keeps in agentory/`**: the setup of a root, the move from the earlier form, and this repository's own `agentory/README.md`, which the work does not change. H2. S7.
5. **Each sentence G8 lists outside the policy root states what tells a root after this work**: the comments and docstrings of the daemon and the check, and the sentence of the role bundle's core with its pin, which gains that a root is told by either line and that Owlery writes the IADD one. `apps/desktop/role-bundle/taken.json` does not change, since the sentence is Owlery's own and weighs no AgenticSeal change (G11).
6. **The policy root states the two lines the readers take**, as `## Rule changes` writes them.

Out:

- **The move of the writer to the AICD line.** The issue's third *Done when* item gives it to a later issue, and a writer that moved now would leave this repository's plugin release and every connected repository's pinned check finding no root (G4, G5, G6). A draft for it stands in the follow-ups of this work item.
- **The plugin's readers**, which take both lines from its release 0.63.0 (G4). Nothing in this repository builds them.
- **A version of Owlery that first reads both lines, and a sentence of the setup's dialog for a workflow pinned before it.** No writer of this work writes the AICD line, so an older check reads every root Owlery writes. The issue that moves the writer needs both and writes them (H1).
- **`agentory/README.md` *The first line of this file is the marker***, which describes the plugin's reader and holds for the release this repository runs (G8).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The check reads an AICD root | Given a repository whose committed `agentory/README.md` opens with `# What AICD keeps in agentory/`, when the check runs on a pull request whose branch a `routing.md` names, then it judges the work item as it does where the line is the IADD one: a ready pull request with no cleared inspection fails, and one cleared at its head passes. | a case that runs `chain_check.py` with `python3` on a temporary repository (G10) |
| S2. The daemon reads an AICD root | Given a repository whose working tree holds an `agentory/README.md` that opens with the AICD line, when the daemon adds it, then the records place it sends names the root `agentory`, as for the IADD line. | a case of the layer `daemon` that starts the daemon (G10) |
| S3. The chain command reads an AICD root | Given a work item's worktree whose root's `README.md` opens with the AICD line, when the chain command runs a subcommand that reads where it runs, then it finds the root and does not refuse with the sentence that the worktree holds no place for work records. | a case that runs the chain command's entry in a temporary repository (G10) |
| S4. The setup keeps a committed AICD root | Given a commit whose `agentory/README.md` opens with the AICD line, when the daemon plans the setup of the records place, then it keeps that file as it stands, writes no `README.md` and refuses nothing for it. A `README.md` whose line is the IADD one in the commit and the AICD one in the working tree, or the other way, is a root's in both, and the plan reads no difference between them. | a case of the plan of a setup on a real repository |
| S5. The move from the earlier form under an AICD root | Given a commit whose `agentory/README.md` opens with the AICD line and whose tree still holds an earlier root's `threads/`, when the daemon plans the move from the earlier form, then it plans the move of that `threads/` as it does under an IADD root. | a case of the move from the earlier form (G10) |
| S6. A line that is neither | Given a `README.md` whose first line differs from both lines of H1 by its case, a space after it, a byte order mark before it or another word, or a file that is absent, then no reader takes it as a root's, as before this work. A line end of `\r\n` is taken off before the comparison, as before. A local root under the git directory is read by the check under the same two lines. | a case of the daemon's comparison and a case of the check's, each with these first lines |
| S7. Every writer writes IADD | Given a setup of a records place or a move from the earlier form, then the `README.md` it writes opens with `# What IADD keeps in agentory/`, and this repository's own root still opens with it, so a check of an earlier release and the plugin's release 0.61.1 read every root Owlery writes (G4). | the existing cases of G7, which the phase leaves asserting the IADD line |
| S8. The check and the daemon take the same lines | Given the tree, then the check's `optin.py` takes exactly the lines the daemon takes. | a case that reads `pr-check/lib/optin.py` in the tree (G7) |
| S9. A check of an earlier release | Given a connected repository whose workflow names a release of Owlery that does not carry this work, then its check takes the IADD line alone (G4). Owlery writes that line, so every root Owlery writes is read there; a root another tool wrote with the AICD line is no root to that check until the workflow moves. | H1, for the issue that moves the writer (G6) |
| S10. The plugin | Given a session whose plugin is AgenticSeal 0.63.0 or later, then the plugin reads a root under either line; given its release 0.61.1, it reads the IADD line alone. | the framer's probe, G4; no case of this repository |
| S11. The role bundle states both lines | Given the role bundle, then its core says a root is told by either line of H1 and that Owlery writes the IADD one. | the pin of `apps/desktop/test/role-bundle-texts.test.ts`, rewritten (G8) |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The lines that tell a records root.** A directory `agentory/` is a records root where the first line of its `README.md`, with its line end taken off, is exactly `# What IADD keeps in agentory/` or exactly `# What AICD keeps in agentory/`, and nothing else is read of the file. The daemon, the chain command and the check take the two lines alike, the check for the working tree, for a commit and for a local root under the git directory. Owlery writes the IADD line. The plugin's readers take the same two lines from its release 0.63.0 (G4). A connected repository's check takes the AICD line once its workflow names a release of Owlery that carries this work (G6); this work writes no constant that names that release, and the issue that moves the writer reads it with `git tag --contains` of this work's merge commit when it is framed. | the issue that moves the writer of the marker; the plugin's setup, from the release that writes the AICD line, whose roots Owlery's daemon and check read; a person who writes a root by hand |
| H2 | **No reader takes its lines from the written one.** The lines a reader takes are spelt as their own literals, one list in the daemon and one in the check, apart from the line the setup and the move write. The check bounds its read of a first line by the longest line it takes, and not by the written one. A change of the written line changes no line a reader takes. After this work the written line is `# What IADD keeps in agentory/`. | the issue that moves the writer of the marker, which changes the written line and leaves the readers as H1 states them |

## What the daemon could do beyond the issue

- `inside the scope, cheap`: nothing beyond the issue's own readers. The records place the daemon sends already names a root it reads, so a root under the AICD line shows in the window as Owlery's without a new word (S2).
- `beyond the scope`: the daemon knows each connected repository's workflow and the release of Owlery it pins. Before it writes the AICD line into a repository, it could move a workflow pinned before this work's release, and its dialog could say that such a check finds no root under the AICD line. This is the writer issue's, and the follow-up draft carries it (H1).
- `beyond the scope`: Owlery reads none of the person's plugins for a pane today (`docs/architecture.md` *What each session loads*). It could read which release of the plugin a pane loads, and in a repository whose root opens with the AICD line tell the person that a release before 0.63.0 finds no root there, so the plugin's gates and hooks stay silent in that pane. A draft for the orchestrator stands in the follow-ups of this work item.

## Rule changes

- change
  file: docs/aicd.md
  section: The root and its configuration
  from: **`agentory/README.md` opens with the line `# What IADD keeps in agentory/`.** That line is the marker, and a repository that keeps an `agentory/` of its own without it is refused at the setup. Connecting a repository writes the folder with its `README.md` and `config.json`. The root is committed, and Owlery keeps no root outside the tree.
  to: **`agentory/README.md` opens with the line `# What IADD keeps in agentory/`.** That line is the marker Owlery writes. The daemon, the chain command and the pull request check also read a `README.md` that opens with `# What AICD keeps in agentory/`, the marker in the method's new name, as a root's, and each spells the two lines it reads apart from the line Owlery writes. A repository that keeps an `agentory/` of its own whose `README.md` opens with neither line is refused at the setup. Connecting a repository writes the folder with its `README.md` and `config.json`. The root is committed, and Owlery keeps no root outside the tree.
- change
  file: docs/aicd.ko.md
  section: 루트와 그 설정
  from: **`agentory/README.md`는 `# What IADD keeps in agentory/` 줄로 시작합니다.** 이 줄이 표식이고, 이 줄 없이 자기 `agentory/`를 두는 저장소는 설정에서 거절됩니다. 저장소를 연결하면 이 폴더와 그 안의 `README.md`, `config.json`을 씁니다. 루트는 커밋되고, Owlery는 트리 밖에 루트를 두지 않습니다.
  to: **`agentory/README.md`는 `# What IADD keeps in agentory/` 줄로 시작합니다.** 이 줄이 Owlery가 쓰는 표식입니다. 데몬과 체인 명령, PR 검사는 방법론의 새 이름으로 쓴 표식인 `# What AICD keeps in agentory/` 줄로 시작하는 `README.md`도 루트의 것으로 읽고, 저마다 읽는 두 줄을 Owlery가 쓰는 줄과 따로 적습니다. 자기 `agentory/`를 두면서 그 `README.md`가 두 줄 어느 것으로도 시작하지 않는 저장소는 설정에서 거절됩니다. 저장소를 연결하면 이 폴더와 그 안의 `README.md`, `config.json`을 씁니다. 루트는 커밋되고, Owlery는 트리 밖에 루트를 두지 않습니다.

## Removes

- nothing
  why: The work widens what each reader takes and keeps the line it read, so it takes nothing out of the tree. The pins of G7 that the check defines the daemon's line, and the pin of the role bundle's sentence (G8), are rewritten to the lines after this work and assert no less than they did.

Framed 2026-12-18 by framer, before the build.
