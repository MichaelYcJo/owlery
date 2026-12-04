# Phase 1: 1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes

## What this phase found

**The frame held.** Each statement of the frame that the build stands on was read against the tree before the edit: `docs/roadmap.md` and `docs/roadmap.ko.md` hold the bullets Scope items 1 to 5 name, at the spellings the design quotes, and `docs/name.md` and `docs/name.ko.md` hold the one bullet of Scope item 6. `CLAUDE.md` holds the two bullets of item 7. No `chosen` row and no handover was kept otherwise than as stated, and no gap of the frame was filled.

**Choices from the `left to the build` rows, each with the row it came from.**

- The wording and the order of the new bullets (row "The wording of each bullet"): the three new bullets stand directly after the bullet on merge methods, in the order of Scope items 1, 2 and 3, because that bullet already states that the release branch merges into `main` by a merge commit and the new ones say who asks for that merge, how it is made and what the settle runs. The two rewritten bullets keep their places. The Korean bullets say the same in the same places, and the counts of lines opening with `#` and `|` did not change in either twin.
- The mechanism of the lock (row "The mechanism of the lock"): `CLAUDE.md` names no mechanism. It says the lock is held around each command, sits in the session's own scratch folder, is released when the command ends however it ended, and orders that session's own agents only. The orchestrator's spawn prompt names the one in use, as the row says.
- Which criterion takes which wording (row "Which of the criteria that the owner's notes and the existing bullet both state"): the list holds each criterion once. Where the owner's note and the old bullet both stated one, the sentence takes the old bullet's wording and adds the owner's content. The two syllable criteria were joined as "two or three syllables", the owner's, replacing "about three", since the two disagreed. The two domain criteria were joined into one bullet, with the `.com` first. The old bullets on the dictionary meaning, the one reading, the endings and the near names are kept. The owner's bullet on the avoided kinds is one bullet, and the old bullet's "a product of the same field with a near spelling rules the name out" stays as its own, as it is a rule on products and not on the spelling of the name.

**The order of a name search is a second bullet beside the criteria and not a sublist of them,** because the criteria are a list of what a name is and the order is a list of what is done. Its five steps are the owner's. The first names the two commands of G6 with their results, taken from the frame's probe and not run again here.

**The first-letter criterion is written nowhere.** The criteria copy of the owner's notes opens with it. The owner removed it on 2026-12-04 (Q2), so the list starts at the syllables, and the paragraph above the list says that the criterion on the first letter was removed, as the one place where the document names what it leaves out, so that a reader of the owner's notes finds why the lists differ.

**Where a sentence could have dated a state outside the branch, it names none.** The bullet on GitHub Releases says a release is a draft the owner publishes and names no tag as a draft. The bullet on the merge of a release says "where the owner delegates" and names no release. The bullet on the settle names release 0.3.0 as a past case, a published release, and it says "the release's first pull request" for the one that moves the version. The bullet on pull requests says "the numbered release branch of the bullet above" for the branch and names #279 as the issue that changes it, since the issue is open and a later merge of it rewrites the bullet.

**Narrow run.** `node scripts/documents-check.mjs`, run through the lock of the session at `45a86e4c`, printed "The documents' leg passed: 8 documents, each with its Korean twin." and exited 0 (R9, H2). No desktop suite falls in the change (G11). No run on a real path stands in the plan's *Verified by*, so each result R1 to R8 is a sentence read in the tree, and the cases of failure of the design (a bullet that dates a state outside the branch, a bold sentence that is not one sentence) were read for in each bullet.

**Searches the design's results name, run after the build.**

- `git grep -nE "Every release is a git tag with a GitHub Release|모든 릴리스는 git 태그와 GitHub Release" -- .` prints no line outside `agentory/threads/1796348802-rules-of-a-releases-run-stand-only-in-one-sessions-notes/frame/design.md`, where the design quotes its own search (R4).
- `git grep -nF "Later, pull requests merge into" -- .` and `git grep -nF "나중에는 PR을" -- .` print only lines of that `frame/design.md`, the same way (R5).

No unit adds behaviour, so no case was written and no mutation was run: the work writes sentences and no code. No name moved, so no census was taken.
