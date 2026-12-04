# Review round 1: 1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes

```iadd
target: c0fd2534 against origin/release/v0.4.0
```

The round read the whole diff of `origin/release/v0.4.0...c0fd2534`: `CLAUDE.md`, `docs/roadmap.md`, `docs/roadmap.ko.md`, `docs/name.md`, `docs/name.ko.md`, and the work item's records. This is the first round, so no fact was carried from an earlier one: each verdict below was reached at this target. The frame's G3 (the plugin refuses the default branch) was opened again at the plugin's `skills/code-review/scripts/pr_merge.py:59`, G1 at `gh issue view 279`, G5 at `git show --stat 6b6a5ccf3 26ef25c69`, and the owner's criteria of 2026-11-20 at the owner's untracked research notes, `etcs/research/brand.md:5-44` in the main checkout.

## Findings

### 1. The roadmap's new bullet says no pull request merges into `main`, beside the bullets that have the release's pull request merge into it

```iadd
severity: should
kind: unforeseen defect
location: `docs/roadmap.md:106`, `docs/roadmap.ko.md:106`, `agentory/threads/1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes/changelog.md:9`
evidence: executed `git grep -n -F "never merges into" -- .`, `git grep -n -F "에 머지하지 않고" -- docs`, `gh issue view 279`; read `docs/roadmap.md:105`, `docs/roadmap.md:111-113`
```

Why it matters: the bold sentence at `docs/roadmap.md:106` reads "A pull request never merges into `main`", and its body says "Today every pull request merges into the numbered release branch of the bullet above, so the rule holds already". That is false of the release's own pull request. The bullet above it, `docs/roadmap.md:105`, says "one pull request merges the branch into `main`". `docs/roadmap.md:111` says the release branch merges into `main` by a merge commit. Two bullets this diff adds, `docs/roadmap.md:112` and `:113`, have the orchestrator merge "the release's pull request into `main`". The rule #279 keeps, which Scope item 5 and G1 follow, has the same exception. `gh issue view 279`, *What stays*, reads "Pull requests from anyone merge into a release branch, never into `main`" and "`main` takes one merge commit per release, from the release pull request". A session that reads the section for the release's merge meets a universal rule and, two bullets later, the act it forbids. The Korean twin says the same at `docs/roadmap.ko.md:106` ("PR은 `main`에 머지하지 않고", "지금도 모든 PR은"). The work item's `changelog.md:9`, which the release note is built from, says it a third time.

The search for the fact's words printed these three lines, and the code lines of `apps/desktop/src/daemon/` that say "Owlery never merges into", which are about the daemon and stay. The search is a sample under contract rules 12 and 19: a statement in other words escapes it. The frame's Scope item 5 (`frame/design.md:53`) words the rule the same way. It is a record of the frame and the orchestrator's fold, and the fix below does not reach it.

```markdown
docs/roadmap.md:106, the bold sentence and the sentence after it:
- **A work item's pull request never merges into `main`, and from issue #279 on it merges into one integration branch behind a merge queue.** Today every work item's pull request merges into the numbered release branch of the bullet above, and only the release's pull request merges into `main`, so the rule holds already. (the rest of the bullet as it stands)

docs/roadmap.ko.md:106, the bold sentence and the sentence after it:
- **작업의 PR은 `main`에 머지하지 않고, 이슈 #279부터는 머지 큐 뒤의 통합 브랜치 하나로 머지합니다.** 지금도 작업의 PR은 모두 위 항목의 번호 있는 릴리스 브랜치로 머지하고, `main`에 머지하는 것은 릴리스의 PR 하나뿐이므로, 이 규칙은 이미 지켜지고 있습니다. (the rest of the bullet as it stands)

agentory/threads/1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes/changelog.md:9:
- **A work item's pull request never merges into `main`; only the release's pull request does.** Today it merges into the numbered release branch, and from #279 on into one integration branch behind a merge queue, with `main` taking one tagged merge commit for each release.
```

```iadd
verdict: fixed d65678e2
answer: The paste-ready text was read against `frame/design.md` Scope item 5 as the orchestrator folded it and applied word for word to `docs/roadmap.md:106` and `docs/roadmap.ko.md:106`. The work item's `changelog.md:9` takes the round's text too, and its location is the finding's own. The command of `evidence:`, `git grep -n -F "never merges into" -- docs agentory`, prints after the fix `docs/roadmap.md:106` and `changelog.md:9`, both the corrected sentences; `docs/design.md:490` is the daemon's own refusal of the default branch and stands; the lines in `frame/design.md:53` and `frame/plan.md:57` are the frame's records of the rule and the fold and stand as the finding says. `git grep -n -F "에 머지하지 않고" -- docs` was not run again; the Korean twin was edited at the one line the finding names and the twin check passed.
```

### 2. The name criteria leave out two of the owner's criteria of 2026-11-20, while the bullet says they are the owner's set

```iadd
severity: should
kind: promise not shown
location: `docs/name.md:26-34`, `docs/name.ko.md:26-34`, `agentory/threads/1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes/frame/design.md:71-79`
evidence: read `etcs/research/brand.md:9-37`, `docs/name.md:26-35`, `docs/name.ko.md:26-35`, `agentory/threads/1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes/frame/design.md:102`
```

Why it matters: R6 (`frame/design.md:102`) promises "one list of criteria carrying the owner's of 2026-11-20 except the first letter". `docs/name.md:26` tells the reader that "The owner set them on 2026-11-20" and that they are "the basis of every later search for a brand or product name". The owner's canonical section, *이름을 고르는 기준 (정본, 2026-11-20)* in the owner's research notes, holds two criteria that stand in neither edition:

- under *딱 감기는 느낌*, line 22: "뿌리가 이미 들어 본 말에서 옵니다(anthropo-가 anthropology에서 오듯)", the root comes from a word the reader has already heard;
- under *꼭 지킬 것*, line 18: "zenith에 낱말을 덧붙인 꼴(zenithdev 등)은 쓰지 않습니다", no name made by adding a word to the word of the meaning sought.

The frame's list in *Decisions* (`frame/design.md:71-79`) left them out too. Its own sentence says the list is "taken as the owner set them", and it drops only the research's candidate lists, rounds and rejected names, none of which these two are. A session that runs the next name search from `docs/name.md` can then propose a name the owner's criteria rule out, such as one with an unfamiliar root, while the document tells it the list is the owner's whole set. The remark on line 25, that a name need not end in -ic and that two joined words rang weakly, is a note on one round's candidates and no criterion, so it is not owed. The list is placed in the tree as `left to the build` names only the wording of a shared criterion (`frame/plan.md:27`), so which criteria stand is the frame's promise and not the build's choice.

```markdown
docs/name.md, after line 33 ("It is a dictionary word, or a compound ..."):
  - Its root comes from a word the reader has already heard, as anthropo- comes from anthropology.
  - It is not the word of the meaning sought with another word added to it, such as zenithdev.

docs/name.ko.md, after line 33 ("사전에 있는 낱말이거나 ..."):
  - 뿌리가 이미 들어 본 말에서 옵니다. anthropo-가 anthropology에서 오는 것과 같습니다.
  - 찾는 뜻의 낱말에 다른 낱말을 덧붙인 꼴이 아닙니다. zenithdev 같은 이름이 그렇습니다.
```

The same two items are owed to the frame's list at `frame/design.md:71-79`, by the orchestrator's fold. The fix adds bullets and no line that opens with `#` or `|`, so the twins' counts stay equal.

```iadd
verdict: fixed d65678e2
answer: Applied the round's two bullets in `docs/name.md` and `docs/name.ko.md`, directly after the bullet of the dictionary word, so the twins keep equal counts of bullets. The orchestrator's fold had already added the two to `frame/design.md`. `node scripts/documents-check.mjs` run through `heavy.sh` exited 0 and printed "The documents' leg passed: 8 documents, each with its Korean twin."
```

### 3. The English criterion says the consonants are "plain", where the Korean twin and the owner's criterion say they are crisp

```iadd
severity: should
kind: promise not shown
location: `docs/name.md:32`, `agentory/threads/1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes/frame/design.md:77`
evidence: read `docs/name.md:32`, `docs/name.ko.md:32`, `etcs/research/brand.md:24`, `agentory/threads/1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes/frame/design.md:102`
```

Why it matters: `docs/name.md:32` reads "its consonants are plain". `docs/name.ko.md:32` reads "자음이 또렷하며", and the owner's criterion reads "자음이 또렷합니다" (the owner's research notes, line 24). 또렷하다 means crisp or distinct. "Plain" means simple or unmarked, and in Korean phonology a plain consonant is a lax one (평음), close to the opposite of a crisp one. A session that searches in English then prefers names the owner's criterion does not ask for. R6 asks the Korean edition to hold the same as the English, and here the two differ. The English took the word from the frame's list, "a plain consonant" (`frame/design.md:77`).

```markdown
docs/name.md:32:
  - It rings: its stress falls on the middle syllable, its consonants are crisp, and it sounds like a concept or an adjective and not like a person's name. Endings such as -os, -a and -ia sound like a name and are avoided, and endings such as -ic, -al, -on and -um sound like a concept.
```

The frame's `frame/design.md:77`, "a plain consonant", is owed "crisp consonants" by the orchestrator's fold.

```iadd
verdict: fixed d65678e2
answer: `docs/name.md:32` now reads "its consonants are crisp"; `docs/name.ko.md:32` still reads "자음이 또렷하며" (`grep -c 또렷 docs/name.ko.md` prints 2, the other being the family list's "또렷함").
```

## Confirmations

What matched: R1 (`docs/roadmap.md:112`, `docs/roadmap.ko.md:112`): the question of who merges and tags stands in each release's opening batch, beside the mode and each work item's merge. An earlier release's answer is no answer for this one, the delegation is quoted in `routing.md` *Why this way* as `CLAUDE.md:19` requires, and the owner does it where there is no delegation. Read in both editions.

What matched: R2 (`docs/roadmap.md:113` and its twin): the merge goes through `gh pr merge --merge` only after every check of the head is read as passed in a call apart from the wait, and a failed or cancelled check leaves the pull request unmerged. The claim that `agentic pr-merge` refuses the default branch holds at the plugin's `skills/code-review/scripts/pr_merge.py:59` (read). The reference to the merge-methods bullet holds at `docs/roadmap.md:111`.

What matched: R3 (`docs/roadmap.md:114` and its twin): the settle's `Broad gate` runs after the version move. The 0.3.0 account holds by `git show --stat` of `6b6a5ccf3` (the settle, 13:21), the release's merge `663dae48` (13:26) and `26ef25c69` ("the check workflow follows the version 0.3.0", 13:31) (executed). The bullet says nothing of batches, as Q1's answer has it. The bullet's case of a settle that moves the version stands beside `docs/roadmap.md:105`, "The first of those pull requests moves the version". The settle bullet names both cases and its rule holds in each, so no reader acts wrongly on it.

What matched: R4 and R5. `git grep -nE "Every release is a git tag with a GitHub Release|모든 릴리스는 git 태그와 GitHub Release" -- .`, `git grep -nF "Later, pull requests merge into" -- .` and `git grep -nF "나중에는 PR을" -- .`, run at `c0fd2534`, print lines of this work item's `frame/design.md` and `trail/phases/phase-1.md` only (executed). That is what the folded R4 and R5 say, and the build's claim of the same in `trail/phases/phase-1.md:23-24` holds. The bullet at `docs/roadmap.md:108` names no tag as a draft and no release as Latest. Its link to *Code runs the order, the orchestrator judges* resolves to the English heading, and the Korean twin's link to `docs/architecture.ko.md:338`'s heading. The paragraph at `docs/architecture.md:366` says an action that leaves the machine, a publication among them, is never taken by a stage, which is what the bullet cites it for.

What matched: R7 and R8 (`CLAUDE.md:18`, `CLAUDE.md:20`): a pushed commit is never amended and its branch never force-pushed, and a conflict with the base is met by merging the base. A session outside a pane holds a lock around each `Heavy commands` entry in its own scratch folder, releases it however the command ended, and the lock orders its own agents and no other session. The clause names no mechanism, as the `left to the build` row on the lock (`frame/plan.md:26`) leaves it. The sentence that the launcher's turn orders the runs other sessions would collide on is the `chosen` row at `frame/plan.md:22`, word for word, and agrees with `docs/testing.md:114`. A search of `CLAUDE.md`, `README.md`, `docs` and the role bundle for `rebase`, `amend` and `--force` finds no sentence that allows what the clause forbids (executed: `git grep -n -iE "rebase|--force|amend" -- CLAUDE.md README.md docs apps/desktop/role-bundle ':!*.ko.md'`).

What matched: R9 and H2: `node scripts/documents-check.mjs` exited 0 and printed "The documents' leg passed: 8 documents, each with its Korean twin." (executed). H1: the headings *Releases and the tracker* and *What to keep in mind* are unchanged; the diff touches no heading line. `CLAUDE.md:13` still links `docs/name.md` for a name search. The new text adds no `path#unit` citation and no `check:` line.

What matched: the Korean twins of the roadmap's five bullets say what the English says, read sentence by sentence (`docs/roadmap.ko.md:106`, `:108`, `:112-114`), and so do the name search's steps (`docs/name.ko.md:36-41`). The one difference between twins is finding 3.

What matched: no new sentence states the value of a state outside the branch. Which tag is a draft, which release is Latest and who has delegated this release are named nowhere. The sentence naming the first-letter criterion's removal (`docs/name.md:26`) is dated. The statement on `agentic pr-merge` is the plugin's rule that a merge into the default branch is the person's, not an incidental behaviour.

What matched: the phase record's claims. The three new bullets stand directly after the merge-methods bullet (`docs/roadmap.md:111-114`). The steps of the name search are the owner's five (`etcs/research/brand.md:40-44`). `gaps.md` names the broad gate as the orchestrator's.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0." (executed), so no file is owed a line here.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate (`node scripts/gate.mjs`) at the work item's head. This round ran the documents' leg alone, and the suite stays `unverified` | the whole tree at `c0fd2534` | the orchestrator, once after the rounds |
| Whether `gh api users/<name>` and `whois -h whois.verisign-grs.com` still print what `docs/name.md:37` says; the round did not run them and took the frame's G6 as a claim | `docs/name.md:37`, `docs/name.ko.md:37` | the next session that runs a name search |

## Probes

| Command | Result |
|---|---|
| `node scripts/documents-check.mjs` | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin." |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0, no file named |
| `git grep -n -F "never merges into" -- .` | `docs/roadmap.md:106`, the work item's `changelog.md:9`, and the daemon's own "Owlery never merges into" lines in `apps/desktop/src` and `apps/desktop/test` |
| `git grep -nE "Every release is a git tag with a GitHub Release\|모든 릴리스는 git 태그와 GitHub Release" -- .`, `git grep -nF "Later, pull requests merge into" -- .`, `git grep -nF "나중에는 PR을" -- .` | lines of this work item's `frame/design.md` and `trail/phases/phase-1.md` only |
| `git show --stat 6b6a5ccf3 26ef25c69`, `git log --first-parent main` | the 0.3.0 settle at 13:21, the release's merge at 13:26, the version follow-up at 13:31 on 2026-12-01 |
