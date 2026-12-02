# Phase 1: 1796129245-a-pull-request-opens-without-its-shots-links

## What this phase found

**The frame holds for phase 1, read against the tree at `6bf9fae5`.** G3 holds in `pr-check/skills/code-review/scripts/chain_check.py#body`: the arm returns its notice before it reads a line where the body holds no marker line, so a count placed inside it would never run on a body `agentic pr-body` composes (read). The tables of titles stand in `README.md` and `README.ko.md` *The inspection check on GitHub* with the same rows, and `pr-check/lib/` holds the readers `lib/sibling.py#load` loads by a path from the check's own file, as G6 says (read). No `chosen` row or handover of the frame was left unkept.

**The frame does not name one file the phase had to change: `scripts/suite-reads.mjs`.** A test file runs the check through `apps/desktop/test/own-repository.ts#ownScript`, which throws for a test file that `SCRIPT_READERS` does not name among the script's readers. The phase adds `apps/desktop/test/pr-check-shots.test.ts` to the readers of `chain_check.py` there. That is the tree's convention, which no person or later phase reads otherwise, so it is no gap of the frame.

**Choices taken from `frame/plan.md` A12, left to the build.** The cases beyond `apps/desktop/test/pr-check-shots.test.ts` stand in two files the check's cases already share. `apps/desktop/test/pr-check-cases.ts`: `declaredBuild`, `reviewedBuild` and `clearedBuild` take `files`, written in the work item's commit, so a world holds screenshots that the cleared inspection covers; `run` takes `payload`, set last in the payload's `pull_request`, so a case sends GitHub's `null` for an empty body. `apps/desktop/test/pr-check-body.test.ts`: the case of the body named as not read expects the new end of the notice where the payload holds no body, as contract rule 14 asks of a changed message. The new file names the layer `process`, since its cases start Python and git and no pane.

**The count reads every link of the body and git twice at most for each commit.** `pr-check/lib/shots.py#count` lists each judged work item's `screenshots/` at HEAD with `git ls-tree -r -z HEAD -- <item>/screenshots/`, and once for each distinct commit the body links to a file of it. A commit the clone does not hold lists nothing, so its links hold no file (S3). Only `blob` entries are files: a submodule's entry under `screenshots/` is not counted, as H2's "every file git carries" reads. The module takes `chain_check.py`'s own `git`, so every git command of the check is built by `lib/gitcmd.py` and answered from one cache. The judgment is against `frame/design.md` H1 to H3 and `frame/plan.md` A2, A3 and A4.

**The notice of a body the check cannot read now says that no link was counted (S4).** Where the payload holds no body, and under `--worktree`, the body arm's notice ends with ", and no screenshot's link of it is counted" (`chain_check.py#BODY_ABSENT`). The notice of a body that holds no inspection marker keeps its words, "not read: the pull request's body, since it holds no ... line, so no inspection section of it is compared with `inspection.md`": its clause after "so" names what that arm leaves unread, while the count reads that body. A reader may take the opening words as the whole body unread. The frame asks no change of that sentence, so it stands, and the proofer reads it.

**The title of H3 comes after the titles of the inspection and before `The records are refused`.** `chain_check.py#outcome` returns `SHOTS_TITLE` where every refusal is the count's (`Judged.shots`, each of which is also among `Judged.problems`), so the order of the other titles is unchanged, as H3 states.

**For phase 2: a link's path excludes white space as Python's `re` reads `\s`.** JavaScript's `\s` takes a different set of characters, `U+FEFF` among those Python's leaves out, and Python's takes `U+001C` to `U+001F`, which JavaScript's leaves out. The daemon writes every byte of a path outside the ASCII letters, digits, `-`, `.`, `_`, `~` and `/` as `%XX`, so its own links hold neither set. A count the daemon writes in TypeScript reads a hand-written link with such a character in its path differently from the check unless it spells the class out.

**In CI the head commit the count reads is the commit the workflow checks out** (`.github/workflows/owlery-inspection.yml`, `actions/checkout@v4` with no `ref`), which for a pull request's event is GitHub's merge commit. A file only the work item adds has the same object there as at the branch's head, so the count is the same (read). The runs below read the branch's head, as `frame/design.md` G3 runs the check, and `frame/questions.md` Q1 holds GitHub's own run.

**Each new case was seen red.**

- Against the tree with the cases written and no `pr-check/lib/shots.py`, `node scripts/test-in-electron.mjs test/pr-check-shots.test.ts` in `apps/desktop` exited 1. Five cases failed, each at the line that expects the count's refusal, the notice's new end or the exit of a refusal: lines 93, 115, 130, 146 and 189 of the file as it stood before `46bbc045` added seven lines above the last three (executed).
- The case that passes every linked file passed there, as it asserts that nothing is refused. With the percent-decoding of a link's path removed (`agentic mutate pr-check/lib/shots.py`, `path = match["path"]`), it failed at line 79, the exit of the body whose second link is percent-encoded (executed).
- The submodule assertion was shown red with the blob filter alone removed (`fields[1] == "blob"` to `fields[1] != "tree"`): it failed at line 134, `not to contain 'holds no link to \`agentory/threads/1-x/screenshots/module\`'` (executed). Its first version asserted that the output held no `screenshots/module` at all. Its baseline failed, because the inspection arm's lapse line names the path too, so it now reads the count's refusal alone (`46bbc045`).

**Each unit that adds behaviour was mutated after its commit, and every mutant was red in the end (executed).** Each run was `agentic mutate <file> --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pr-check-shots.test.ts"`. The first run with a `-t` filter took no verdict: the launcher waited for the machine's turn behind another worktree's `pty` files past the 300-second bound, so the runs read the whole file.

| File | Mutant | Verdict |
|---|---|---|
| `pr-check/lib/shots.py` | the commit of a link takes 7 to 40 characters of either case | red |
| `pr-check/lib/shots.py` | a link's path is not percent-decoded | red |
| `pr-check/lib/shots.py` | the alt text may cross a line ending | red |
| `pr-check/lib/shots.py` | a link counts only at the start of a line | red |
| `pr-check/lib/shots.py` | a commit that holds the path at all holds the file | red |
| `pr-check/lib/shots.py` | an unlinked file is refused on the first work item's directory | red |
| `pr-check/lib/shots.py` | a stale link reads as no link | red |
| `pr-check/lib/shots.py` | every entry but a tree is a file | SURVIVED at `ff2d0377`, then red at `46bbc045` |
| `pr-check/lib/shots.py` | a missing body is counted as an empty one | red |
| `pr-check/skills/code-review/scripts/chain_check.py` | the count's title needs one refusal more than the count's | red |
| `pr-check/skills/code-review/scripts/chain_check.py` | the count's title wherever the count refused | red |
| `pr-check/skills/code-review/scripts/chain_check.py` | the notice of a missing body says nothing of the count | red |
| `pr-check/skills/code-review/scripts/chain_check.py` | the count's refusals are not added to the check's | red |

The blob filter survived because no case held an entry under `screenshots/` that is not a file. `46bbc045` adds a submodule's entry to the case of a work item with no screenshot.

**The run on the real path, as `frame/design.md` G3 runs the check (executed).** In a clone under the scratch directory, `git fetch https://github.com/MichaelYcJo/owlery.git pull/518/head pull/537/head` and the tags, a detached worktree at each head (`ef904887`, `6a704ac9`), and a payload of `{"pull_request": {"draft", "body", "head": {"sha"}}}` from `gh pr view <N> -R MichaelYcJo/owlery --json body,isDraft,headRefOid`. In each worktree, `python3 <this worktree>/pr-check/skills/code-review/scripts/chain_check.py --baseline $(git merge-base <head> v0.3.0) --post`, with `GITHUB_API_URL` naming a server on the loopback address that kept each request, ran at `ff2d0377` and again at `46bbc045`, whose check is the same:

- #518 exited 1. It printed 48 refusals that the body holds no link, one for each file `git ls-tree -r --name-only <head> -- agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/screenshots/` lists (a `diff` of the two sorted lists printed nothing), and the body arm's notice, and no other refusal. The check posted `failure` with the title `The body lacks a screenshot's link`, and a summary holding the 48 refusals.
- #537 exited 0. It printed no refusal of the count for the 18 files under `agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record/screenshots/`, and posted `success` with the title `Cleared at d109285`.

**The run of the phase boundary (executed).** `node apps/desktop/scripts/tests-reading.mjs` over the nine paths `git diff --name-only 6bf9fae5 HEAD` names printed 15 test files. `node scripts/test-in-electron.mjs` over them in `apps/desktop` at `46bbc045` passed 15 files and 154 cases, exit 0. `pnpm run typecheck` in `apps/desktop` exited 0 at `46bbc045`. In that run `apps/desktop/test/pr-check-shots.test.ts` took 38.2 s against the `process` layer's 60 s, and the reporter named `apps/desktop/test/pr-check-gate.test.ts`, which this phase does not change, at 75.4 s against the `pty` layer's 60 s. That is a narrow run beside other worktrees' runs, which `docs/testing.md` *The budget* reads no budget from.

**The read of the range found one comment that said less than HEAD does, and `9d0d3fff` corrects it.** The comment on `bodied` in `chain_check.py#judge` named the body arm alone as its reader, and the count reads it too. The commit changes that comment and nothing else; `python3 -m py_compile` of the file exited 0 after it (executed), and the runs above, at `46bbc045`, read the same code.
