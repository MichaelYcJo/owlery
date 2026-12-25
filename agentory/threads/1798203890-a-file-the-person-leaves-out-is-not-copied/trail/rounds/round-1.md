# Review round 1: 1798203890-a-file-the-person-leaves-out-is-not-copied

```aicd
target: d28bcead4 against origin/release/next
```

`<scratch>` in this record is the round's scratch directory, outside the repository.

## Findings

### 1. A line that leaves out a common name holds a new work item up for most of a minute, and nothing the person reads says so

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/frame/plan.md:8`, `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/changelog.md:8`, `apps/desktop/src/daemon/worktree-setup.ts:264`
evidence: executed `node <scratch>/test_tmp_time.mjs <clone> <target folder>`, `node <scratch>/test_tmp_batch.mjs <clone> <target folder>`; read `apps/desktop/src/daemon/daemon-creation.ts:282`
```

Why it matters: a folder that holds something left out is given by its parts, and `copyIncluded` copies the parts one after another, each with a staging folder, a `.gitignore` and a process of its own. Over the `node_modules` of this repository's top, which holds 12,334 entries, the copy took 5.5 s with no line of the person's and 6.0 s with `!.env`. It took 41 s with `!*.map` (2,170 paths) and 59 s with `!README.md` (3,407 paths). The Mac was under heavy load, about 45, and each row is one run. The time grows with the count of paths, so a larger `node_modules` takes minutes.

Decision C2 of `frame/plan.md` was chosen on the words "whose copy takes seconds longer". The release note warns of time and disk for a folder git ignores in part, and is silent about this case. The daemon lists the work item only after the copy, so the person who pressed "Create" waits with no work item to see. A person who has such a line today meets it at the update, because until now the line did nothing inside a folder named whole.

The cut itself is right, and it is what keeps the secret out. The fix the round asks for is the truth in the two records. In `frame/plan.md`, C2's second cell takes the first sentence below, and `changelog.md` takes the second at the end of the paragraph that opens "Some repositories get more files after this".

```text
A line such as `!*.map` over a `node_modules` cuts it into thousands of paths, each copied by a process of its own: 2,170 paths of 12,334 entries took 41 s where the whole folder took 5.5 s, on a loaded Mac

A pattern with `!` that matches many files inside a large folder, such as `!*.map` over a `node_modules/`, also makes a new work item wait longer, up to minutes, because the rest of the folder is then copied part by part.
```

A smaller wait needs code, which this finding does not ask of the pass: one `cp` for all the parts that share a folder took 3.6 s where one `cp` for each took 9.8 s, over the same 2,170 paths and without the staging. Staging, a refusal over what already stands, and the error each path is listed with would all have to stay.

```aicd
verdict: fixed 23fcaaae8a7e1dd3744d05a180cd4f57cf320454
answer: C2 of the plan states the measured wait in place of "seconds longer", and that a new work item is listed only after the copy. The changelog has a paragraph of its own on it, in the pass's words: what a person sees and which pattern avoids it. Text alone, and no code changed. Commit ddc5c2c832aebbb61f5768d30fe362d02035b82a takes the two nits: row S10, and the permissions of the folders made above a copied path in *Operational impact* and the changelog. `trail/phases/phase-1.md` still tells row S10 as it read at its own commit, and stands.
location: `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/frame/plan.md`, `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/frame/design.md`, `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/changelog.md`
```

## Confirmations

What matched: whether the change does what the issue asks. A left-out file reached no worktree through any line the round tried on the real copy: a space inside a name and an escaped one at its end, an escaped star, a name that ends with a backslash, a line that ends with a backslash before another line, a byte-order mark, CRLF, a last line with a bare carriage return or no line end, another case of ASCII letters, both spellings of a Korean file and folder name in both directions and with `core.precomposeunicode` off, names that open with `!`, `#`, `:`, `:(top)` and `-`, a newline in a name, a clone inside a named folder, a nested `.gitignore` that takes the file back, a folder whose name ends with `.asar` read under Electron, and the fallback copy where `cp` fails. Over 370 random repositories the files given equalled what a separate reading by `git ls-files` gives, with the person's lines and without. A named folder that git ignores in part gave its ignored files and no other.

What matched: whether what worked before still works. In the same runs, with nothing of the person's set, no ignored file and no empty folder that the old code gave is missing from the new result, and each file the base gave that is gone is one git does not ignore. A path that opens with `:`, which made the whole copy fail before, is now copied.

What matched: whether each way to a worktree reads the same list. A creation, a hand-over, a restore and a setup run again go through `apps/desktop/src/daemon/worktree-setup.ts#beginSetup`, and the ready worktree through `copyIncluded` with the patterns it was made from. A take compares the paths as they read now, so a ready worktree made by an earlier build, by other patterns, or while a left-out file came to stand is not given to a work item. An archive reads no pattern: it puts back what it kept of its own worktree, a left-out file among it, which is the limit of standing worktrees.

What matched: whether the tests protect the seams the diff touches. The seams are the calls of `includedPaths` in `copyIncluded` and `filesNow`, the failure each reads, the modes of the folders made, and `gitWith` in its new module. Each has a claimed break in `trail/phases/phase-1.md` or an unchanged case that calls it, and the replaced texts are the seams, so the round ran no break again.

What matched: the four departures of the build. A folder that cannot be read for a cause that may pass fails the whole setup, which is the safe side of decision C4: the copy a moment later could carry a file nobody asked git about. A folder above a copied part takes the main checkout's mode, as a folder copied whole always did. Without that, a private folder cut into parts would open to other users of the Mac. The two sentences of the protocol state what holds. `gitWith` runs as it did in `bounded-git.ts`, and the empty repository keeps the exclude file of the person's account and every `.gitignore` out of the answer.

What matched: the limit of a file written while its folder is copied. `gaps.md` *Not done* states it. The settings, the READMEs and the policy documents give the rule and do not speak of a file that appears during the copy, so none of them claims more than the narrow state they leave out. The strongest words are the comment of `copyIncluded`, "never copied, not even beside their place", which holds for each path that was left out when the list was read. A ready worktree that caught such a file is not given out.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints two lines, each `paired`. The case of `apps/desktop/test/view-repository-setup.test.ts:109` stands: it pins the hint, which no other case it is paired with reads. The table of `apps/desktop/test/included-paths.test.ts:75` stands: it shares only the shape of a table with the cases of `left-steps.test.ts`.

What matched: both editions of `docs/architecture.md`, `docs/product.md`, `docs/design.md` and the README say one thing, and hold the items of `## Rule changes`.

## Nits

| What differs | Location |
|---|---|
| Row S10 says a folder that cannot be read is listed as it is. The build does so where the folder may not be read or is gone, and fails the whole setup for any other cause | `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/frame/design.md` *User scenarios & acceptance* |
| *Operational impact* says other paths get the same files as before, and does not say that a folder the worktree lacks above a copied path now takes the main checkout's mode, for a repository with no line of the person's too | `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, which stays `unverified` as the memo says | `agentory/threads/1798203890-a-file-the-person-leaves-out-is-not-copied/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_fuzz.mjs <folder> <runs> <seed>`, over the bundled `included-paths.ts` of the target and `worktree-setup.ts` of the base: random trees, tracked files, `.gitignore`, `.worktreeinclude` and person's lines, against `git ls-files --others --ignored` read file by file, and a second repository with no ignore file for each `!` line | 250, 60 and 60 repositories: none differs from the expected files, and none loses an ignored path the base gave. Of the last 120, 33 gave files with no line of the person's, 37 with them, and 11 differed from the base's result |
| `node <scratch>/test_tmp_adv.mjs <folder>`, `copyIncluded` of the target over 42 hand-made cases, and 12 more through both the base and the target | Every left-out file stayed out where git reads the line as matching it. Copied, as git reads the line: a name whose accented capital differs, `?` or a bracket for one Korean letter, lines parted by a bare carriage return, a line with a space before its `!`, and a link to a folder under a line that ends with a slash, copied as a link |
| `ELECTRON_RUN_AS_NODE=1 <electron> <scratch>/test_tmp_el.mjs <main> <worktree>`, a folder with an archive, a folder named `x.asar` and a left-out file in each folder | The archive came as one file, and no left-out file did |
| `node <scratch>/test_tmp_time.mjs <clone> <target folder>`, `node_modules/` of 12,334 entries named whole | No line: 2 paths, 5.5 s. `!.env`: 2 paths, 6.0 s. `!*.map`: 2,170 paths, 41 s. `!README.md`: 3,407 paths, 59 s |
| `node <scratch>/test_tmp_batch.mjs <clone> <target folder>`, the 2,170 paths by one `cp` each, then by one `cp` for each of the 232 folders | 9.8 s, then 3.6 s |
