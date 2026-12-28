# Implementation Plan: 1798314456-the-persons-git-configuration-is-met

## Alternatives considered

Each alternative dropped is a row of `frame/grounding.md` *Alternatives dropped*.

| Approach | Failure scenario | Verdict |
|---|---|---|
| One rule at the start of git says how the daemon reads past the person's settings (*Scope* items 1 and 2) | A later start of git that applies no rule reads the settings again | chosen: the producer is that each call decides for itself (`frame/grounding.md` F1), the issue asks for one place, and `submodule-pointers.ts` has held a rule there with no call left out |
| The rule covers every setting found to change a reading, and not the signature alone | An option breaks a reading nobody ran it over | chosen: the settings share the cause and the place, and the options changed no output of any form without the settings (`frame/grounding.md` F4) |
| The rule pairs no renames in a list of paths and pairs them in a diff's text (*Scope* item 9) | A reader that wants to know that two paths are one move has to ask for it. None does today | chosen: a list decides what is owed, and the path a file left is one of those changed (`frame/grounding.md` F13). Nearly every list says so by itself already (F14). In a text the move is one short entry that names both |
| The pull request check's reading of a merge's resolution changes with the daemon's | A pull request whose merge moved a source file into the records owes a round it did not owe | chosen: that round was missed, and the check and the daemon read one answer by `docs/aicd.md` |
| The options are given, and `-c` only for `trailer.separators` | A git older than an option fails the command | chosen: `-c` cannot clear a program that shows diffs, and git has no option for the trailers. The youngest option of the rule, `--no-relative`, is older than the `--diff-merges=first-parent` that the daemon's list of commits already needs (from git's history, `unverified` here) |
| `core.abbrev`, the diff's algorithm, the limit of renames and a driver's `binary` stay the person's | A person's lists of changes differ in shape from another's | chosen: what is read stays true, and the last is the person's word on their own file |
| The settle's two commits sign through one module, by `commit.gpgsign` as git reads it for the repository's folder | The setting is on for a worktree's folder alone, and the settle does not sign | chosen: the settle belongs to the repository and to no worktree |
| The settler's commit is signed at the push | The commit has two ids in its life, and a reader keeps the first | chosen: a signature at the session's end that fails costs the session (`frame/grounding.md` F10). H2 says who takes the second id |
| A failed signature stops the settle, and tries grow apart from a minute to an hour | A person who mended the key waits up to an hour | chosen: a signer can ask the person at each try (`frame/grounding.md` F11), the daemon has these numbers for the person's own words, and they stand within no limit outside the repository but the person's patience with a dialog |
| A signature has five minutes, the tag's too | A signer that asks holds the reads of the other releases for that long | chosen: it is what every commit Owlery's code makes has, and a person needs longer than the tag's minute of today to answer a dialog |
| The tag's failure is read as a signature's where `tag.gpgSign` is on and `git tag` made none | Git failed for another reason, and the sentence points at the key | chosen: the sentence says that the tag was not made and gives every line of git's, so the reason stands in it. Git has no exit code for a signature (`frame/grounding.md` F8) |
| The two stops carry no kind of their own, and come back by the path the settle's and the tag's other stops take | #2016's table then has no value that says that a signature failed, and its `tag` says that the tag stands on another commit | chosen 2026-12-28, in place of a value `signature` in that table: that work's kinds are built beside this one, and its values are its own. Whichever merges second reads the two stops against the kinds |
| Where the rule's options stand beside `--ignore-submodules` | None | left to the build: git takes them in either order, and the tests alone read the order |
| Whether the two starts of *Scope* item 2 apply the submodule rule too | None | left to the build: neither reads a path from its `log`, so its output is one either way |
| Whether the callers' own `--no-renames` on a list goes | None | left to the build: the rule says the same, and a caller's option that repeats it changes no output |
| How every line of a failed git reaches the sentence, past `github.ts#whyFailed` | None | left to the build: the daemon alone reads it, and the callers that say one line go on so |
| How the signed commit's id reaches the release's kept judgment, and where the tries are held | None | left to the build: the daemon alone reads both, and H2 and H4 state what they give |
| The wording of the sentences of H3 | None | left to the build: H3 states what it says and in which order, and no program reads its text |

## Phases

The two phases share no code, and either can merge without the other.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon reads git the same way whatever the person's git settings say, by one rule where it starts git, and a file moved out of the source owes its round. *Scope* items 1 to 4 and 9, the first two rows of `## Rule changes`, H1, R1, R3 and R4. | `pnpm --filter @owlery/desktop run test` with the files `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, `commit-reads.test.ts`, `branch-since-base.test.ts`, `round-commits.test.ts`, `settle.test.ts`, `role-signing.test.ts`, `submodule-pointers.test.ts`, `merge-resolution.test.ts`, `merge-drops.test.ts` and `daemon-reads-build-commits.test.ts` among them, and the files of the suite that run `pr-check`'s reading of a merge; `node scripts/documents-check.mjs`. The run on the real path is the cases of A1 to A12: the daemon's own readers over a repository of the real git, with commits signed by a throwaway SSH key and the settings written into the repository's configuration. They start no stand-in, and the crafter runs them. | b8ed62b6d |
| 2 | nothing | A release's settle signs its commits where the person's git signs, and where the signature fails it stops, says why, and goes on once the person has mended it. The release's tag does the same. *Scope* items 5 to 7 and 10, the third row of `## Rule changes`, H2, H3, H4 and R2, and `user-flow.md`. | `pnpm --filter @owlery/desktop run test` with the files the same command prints, `release-settle-github.test.ts`, `release-settle-worktree.test.ts`, `release-settle.test.ts`, `daemon-release-settle.test.ts`, `daemon-release-settle-judgment.test.ts`, `release-close-github.test.ts` and `daemon-release-close.test.ts` among them; `node scripts/documents-check.mjs`. The run on the real path is the cases of B1, B2, B4, B5, B11 and B12 over the real git and `ssh-keygen`, with a throwaway key and a bare repository as the remote: a signature that works is read back from the pushed commit, and one fails because its key is gone. `gh` alone is a stand-in there, and it signs nothing. The crafter runs them. No run on GitHub is owed, since the issue asks for the signature and not for what a base does with it. | 82b012233 |

## Overlap with the release

Read on 2026-12-27 in the items' worktrees, where the frames stood uncommitted. The frame of item 11 was being written.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2016, #996 (item 1) | `apps/desktop/src/daemon/daemon-release-settle.ts`, `apps/desktop/src/daemon/daemon-release-close.ts` and their tests. It gives each stop of a release's close a kind, by a value the stop is thrown with, and this work adds two stops, the settle's and the tag's signature, with no kind (H3) | either | The one that merges second reads the two stops against the kinds. The settle's comes back from `daemon-release-settle.ts#startSettle` and the tag's from `release-close-github.ts#tagRelease`, each with `heldForPerson` as the stops beside it |
| #1744, #2010 (item 3) | `apps/desktop/src/daemon/settle.ts`, where phase 1 changes how git starts and that work what is read, `apps/desktop/src/daemon/daemon-release-close.ts` and the tests of the settle | either | It changes what a settle's commit holds, and this work how the commit is made. Git merges the lines |
| #2019, #2066 (item 9) | The head of `apps/desktop/src/daemon/submodule-pointers.ts`, `apps/desktop/src/daemon/chain-command-drops.ts`, and the neighbouring rule of `docs/aicd.md` | either | Different sentences. Its new reads of commits go through the starts of H1, and a list among them names both paths of a moved file |
| #1937 (item 12) | It adds a `git log` the daemon reads, and asks that `log.showSignature` change nothing of it | either | Where this work merges first, that call needs no option of its own. Where it merges second, phase 1 takes the option out with the others |
| #2013 (item 5) | `apps/desktop/test/daemon-release-settle.test.ts` | either | Other cases |
| #2021, #2022 (item 4) and #2054, #2055, #2050 (item 7) | `apps/desktop/src/daemon/build-stages.ts`, where phase 1 takes one option out of a call. Item 7 also changes `apps/desktop/src/daemon/chain/standing.ts`, whose answer phase 1 changes and whose text it does not, and the tests both add cases to | either | Other units and other cases |
| #2017 (item 2) and #2044, #2053 (item 6) | `docs/aicd.md`, in other rules | either | No sentence in common |

#2015's second part (item 8) and #2036 (item 13) change no file or rule of this work.

## Operational impact

No migration, no new dependency and no new environment variable. The first pull request, which holds phase 1, leaves the signatures of a release's settle and of its tag as they were. With phase 2, which the second pull request brings for `#2065`, a person whose git signs commits, and whose key Owlery cannot use, meets a settle that stops where it went on unsigned before. From the first pull request on, a pull request already open whose branch moved a source file into its records inside a merge after its last review round owes a round at the check, once its repository's workflow runs the check of the release that carries this.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 2, agree 0, agree with a change 2, reject 0: a moved file is named by both of its paths, which the framer put into the rule and into the pull request check's reading too; and a tag whose signature fails says the whole of git's words, with the settle's waits and a stop value of its own | the framer's hand-back, `frame/grounding.md` F13 and F14, and the runs of git it names there | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-28 | The work merges as two pull requests, cut after phase 1. The first closes `#583` and refers to `#2065`, and the second, phase 2, closes `#2065` | The two phases share no code. Phase 1 changes files across the daemon, which the release's other work items change too, and is finished, while phase 2 waits for the close's stop values of #2016 | `CLAUDE.md` *Work items across sessions and machines*, the bullet on a unit of work |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. Owlery read git's output wrongly under settings a person may have, and a source file moved into the records inside a merge owed no round | the diff: `apps/desktop/src/daemon/`, `pr-check/`, their cases and the two editions of `docs/aicd.md` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`, for the second pull request, which closes `#2065`. Owlery pushed a release's settle unsigned where the person's git signs commits, and a base that requires signatures refuses it, and a tag whose signature failed said only git's first line and was tried at every read | the diff of phase 2: `apps/desktop/src/daemon/`, its cases and the two editions of `docs/architecture.md` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
