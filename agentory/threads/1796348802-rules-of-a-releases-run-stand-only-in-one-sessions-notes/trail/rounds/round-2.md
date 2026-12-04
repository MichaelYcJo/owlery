# Review round 2: 1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes

```iadd
target: 0650afa0, fixes c0fd2534..0650afa0
```

This is the verifying round. It read the range `c0fd2534..0650afa0`: the orchestrator's fold of `frame/design.md` and `frame/plan.md` at `c5551d6c`, the fix pass at `d65678e2` (`docs/roadmap.md`, `docs/roadmap.ko.md`, `docs/name.md`, `docs/name.ko.md` and the work item's `changelog.md`), and the close blocks at `0650afa0`. The range holds no merge commit (`git log --merges c0fd2534..0650afa0` prints nothing), and `origin/release/v0.4.0` still stands at `6cfd2936` after `git fetch origin`, so no merge of the base is in the round. `CLAUDE.md` is not in the range and was not reviewed again.

Carried from round 1 as coordinates and not re-established: G3, that the plugin's `skills/code-review/scripts/pr_merge.py` refuses the default branch; the 0.3.0 order of commits that G5 cites; and the place of the owner's canonical criteria, *이름을 고르는 기준 (정본, 2026-11-20)* in the owner's untracked research notes, `etcs/research/brand.md` in the main checkout. Every verdict below was reached at `0650afa0`. The owner's section was read again whole, lines 5-44, to judge finding 2's class.

## Findings

None. The round found no defect in the fix diff or in the fold.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the bold sentence at `docs/roadmap.md:106` now reads "A work item's pull request never merges into `main`", and its next sentence says "only the release's pull request merges into `main`". It no longer contradicts `docs/roadmap.md:105`, `:111` and `:112-113`, which have the release's pull request merge into `main`. The Korean twin at `docs/roadmap.ko.md:106` says the same ("작업의 PR은", "`main`에 머지하는 것은 릴리스의 PR 하나뿐"). The work item's `changelog.md:9` reads "A work item's pull request never merges into `main`; only the release's pull request does." The fix pass claimed the paste-ready text was applied word for word; the diff of `d65678e2` shows the round's text at both lines (read). The class was listed by the round's own search and a wider one, run at `0650afa0` (executed): `git grep -n -F "never merges into" -- .` prints the three corrected lines, the frame's folded Scope item 5 (`frame/design.md:53`), the fold's Judgments row (`frame/plan.md:57`), round 1's own record, and the daemon's "Owlery never merges into" lines in `apps/desktop/src`, `apps/desktop/test` and `docs/design.md:490`, which are about the daemon's own merge and stay. `git grep -n -F "에 머지하지 않고" -- docs` prints only `docs/roadmap.ko.md:106`, which the fix pass did not run again and which holds. `git grep -n -iE "(pull requests?|PRs?)[^.]{0,40}(never|not)[^.]{0,20}merge" -- docs CLAUDE.md README.md ':!*.ko.md'` prints `docs/roadmap.md:106` and two lines of `docs/design.md` and `docs/product.md` on other subjects. These searches are a sample under contract rules 12 and 19, since a statement in other words escapes them. The fold of Scope item 5 (`frame/design.md:53`) now states the same rule, so the frame and the build agree.

```iadd
confirms: round-1#2
```
What holds: `docs/name.md:34` and `:35` add the root from a word already heard and the rule against the word of the meaning sought with another word added to it. `docs/name.ko.md:34-35` hold the same, in the same place after the bullet on dictionary words (read). The fix covers the class: the round took the owner's canonical section apart into each of its bullets (the owner's research notes, lines 9-44) and found each in `docs/name.md:27-43`, except the first-letter criterion, which Q2 removed, and the remark on line 25 that the -ic ending is not needed, which round 1 judged no criterion and this round agrees with (read). So R6's promise, "one list of criteria carrying the owner's of 2026-11-20 except the first letter", holds. The fold added both criteria to the frame's list at `frame/design.md:77-78`. The frame words the second as "a word added to *zenith*", and the document words it as "the word of the meaning sought with another word added to it, such as zenithdev". The document keeps the owner's example. It generalises *zenith*, the word of the meaning that one search sought, to the word of the meaning any later search seeks, as the owner's notes make the section the basis of every later search. A session running the next search therefore does nothing the owner's criterion would forbid. The twin counts of lines opening with `#` or `|` stay equal: 5 in each name document and 65 in each roadmap (executed, `grep -c '^[#|]'`), and `node scripts/documents-check.mjs` passed (executed).

```iadd
confirms: round-1#3
```
What holds: `docs/name.md:32` reads "its consonants are crisp", which matches `docs/name.ko.md:32`, "자음이 또렷하며", and the owner's "자음이 또렷합니다" (line 24 of the owner's notes) (read). `git grep -n -wF "plain" -- docs/name.md agentory/threads` prints only round 1's record and the fold's Judgments row, so no other statement of "plain" consonants is left (executed). The fold changed the frame's list to "crisp consonants" at `frame/design.md:78`.

What matched: the fold's row of *Judgments of the run* (`frame/plan.md:57`) names the three sentences it folds, and each stands at `c5551d6c` as the row says (read, `git diff c0fd2534..0650afa0 -- agentory/threads/*/frame`). The fold adds no handover, no `chosen` row and no Scope item. It changes no result's *Verifiable how* cell. The work item's records outside the range, `routing.md`, `frame/questions.md` and `gaps.md`, are unchanged by it.

What matched: no sentence the fix diff adds states the value of a state outside the branch. "the release's pull request" and "the numbered release branch of the bullet above" name roles, not a branch or a version.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0." (executed). It named no file, so no file is owed a line here.

This round leaves nothing open. What comes due is the orchestrator's: its runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and after them the inspector's spawn. The plan's *Verified by* names no run on a real path, since each promise is a sentence of a file.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate (`node scripts/gate.mjs`) at the work item's head. This round ran the documents' leg alone, and the suite stays `unverified` | the whole tree at `0650afa0` | the orchestrator, once after the rounds |
| Whether `gh api users/<name>` and `whois -h whois.verisign-grs.com` still print what `docs/name.md:39` says. The range did not change those lines, and neither round ran the commands | `docs/name.md:39`, `docs/name.ko.md:39` | the next session that runs a name search |

## Probes

| Command | Result |
|---|---|
| `node scripts/documents-check.mjs` | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin." |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0, no file named |
| `git grep -n -F "never merges into" -- .` | the three corrected lines, `frame/design.md:53`, `frame/plan.md:57`, round 1's record, and the daemon's own lines in `apps/desktop/src`, `apps/desktop/test` and `docs/design.md:490` |
| `git grep -n -F "에 머지하지 않고" -- docs` | `docs/roadmap.ko.md:106` only |
| `git grep -n -iE "(pull requests?\|PRs?)[^.]{0,40}(never\|not)[^.]{0,20}merge" -- docs CLAUDE.md README.md ':!*.ko.md'` | `docs/roadmap.md:106`, and lines of `docs/design.md` and `docs/product.md` on other subjects |
| `git grep -n -wF "plain" -- docs/name.md agentory/threads` | round 1's record and `frame/plan.md:57` only |
| `grep -c '^[#\|]'` over the two roadmaps and the two name documents | 65 and 65, 5 and 5 |
| `git log --merges --oneline c0fd2534..0650afa0` | nothing |
