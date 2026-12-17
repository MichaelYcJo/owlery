# Review round 3: 1797491845-the-method-is-renamed-aicd

```iadd
target: ef6ae5d3d against origin/release/v0.10.1
```

This round reads phase 1 and what followed it. The range after round 2's target `fb417b6de` holds `8e4218598`, a merge of `origin/release/v0.10.1` at `239d289fd`, then phase 1 (`0f53bfcf4`, `18363c6ec`, `b12caf5ae`) and the orchestrator's `e3c843b1a` and `ef6ae5d3d`. `git show --remerge-diff` of `8e4218598` prints no path, so git made the merge and its resolution changed nothing. The round reviewed the branch's own commits after it and held them against the merged tree, as `skills/code-review/merge-round.md` states. The round read issue #1405 through `gh issue view`, then `routing.md`, then the diff and the code it calls. It reached its stage 1 answers before it opened the frame, `gaps.md`, `changelog.md`, the phase records and rounds 1 and 2. The branch's worktree is written `<root>` below, and `<keep-N>` stands for `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/keep-N.txt`.

The round carried these facts from rounds 1 and 2 and did not establish them again: where each writer and each reader of a spelling stands, and that the readers' lists are #1426's. It re-derived each verdict, the six lines of `case-candidates.mjs` that round 1 judged among them.

## Findings

### 1. Phase 3's search no longer matches its keep file at HEAD, because the link change after phase 1 moved two lines that `keep-3.txt` holds

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/keep-3.txt:21`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/keep-3.txt:22`
evidence: executed `git -C <root> grep --no-color --no-line-number -P '(?<![A-Za-z0-9_./#-])iadd(?![A-Za-z0-9_.-])' -- . ':!agentory/threads/' ':!apps/desktop/test/' | LC_ALL=C sort | diff - <keep-3>` at `ef6ae5d3d` (exit 1, lines 21 and 22 differ) and the same search at `b12caf5ae` against `keep-3.txt` as that commit holds it (exit 0); executed the searches of phases 1 and 2 with `<keep-1>` and `<keep-2>` at `ef6ae5d3d` (exit 0 each); executed `git -C <root> show --stat e3c843b1a`; read `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:85`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:51`, `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:82`
```

Why it matters: the correction row at `frame/plan.md:82` has phase 1's *Verified by* cell run the searches of phases 2 and 3 with their keep files beside its own. The keep files are the record the inspector reads that cell by. Phase 3's search prints each line outside the tests that holds `iadd` alone. Lines 21 and 22 of `keep-3.txt` hold `docs/product.md:11` and `docs/product.ko.md:11`, kept for the owner's quoted words "iadd워크플로우". `e3c843b1a` changed those two lines, since each also holds a link to the specification, and they now name `aicd-workflows`. The commit refreshed `keep-1.txt` alone. The correction row at `plan.md:85` says only that `keep-1.txt` was refreshed. So at HEAD the diff of phase 3's search prints the two lines. A party that runs the cell, the inspector at its step on the keep files among them, reads that as an `iadd` spelling no keep file allows. It then withholds, or it has to tell this drift from a stray spelling by hand. At `b12caf5ae` the same search matched its file, so the drift is the link change's alone.

The round ran all three searches at HEAD, which lists every keep file a change of `e3c843b1a` could reach. Only `keep-3.txt` differs, and only at those two lines. The text of both lines is a kept kind, a person's words quoted as said, so the fix changes no kind and no other line.

```sh
# From the top of the branch's worktree, at the commit whose tree the keep file describes.
# Precondition: none beyond git's own; the output is sorted with the C locale, as the cell runs it.
git grep --no-color --no-line-number -P '(?<![A-Za-z0-9_./#-])iadd(?![A-Za-z0-9_.-])' -- . ':!agentory/threads/' ':!apps/desktop/test/' \
  | LC_ALL=C sort > agentory/threads/1797491845-the-method-is-renamed-aicd/frame/keep-3.txt
# Lines 21 and 22 then name https://github.com/MichaelYcJo/aicd-workflows/blob/main/spec/aicd.md
# and .../spec/aicd.ko.md in place of the iadd-workflows part, and no other line moves.
```

```iadd
verdict: fixed 82769a0f2
answer: Fixed in 82769a0f2, a commit of `frame/keep-3.txt` alone: the file is now the output of phase 3's search at HEAD, the command the finding gives. Lines 21 and 22 hold `docs/product.md:11` and `docs/product.ko.md:11` with the specification's link on `aicd-workflows`, and no other line changed; the searches of phases 1, 2 and 3 each diff empty with their keep files at 82769a0f2.
```

## Confirmations

What matched: whether phase 1 does what the issue asks of the name, the document and the links, executed. `git ls-files -- '*iadd*' ':!agentory/threads/'` prints nothing, and `docs/aicd.md` and `docs/aicd.ko.md` hold the text of `docs/iadd.md` and `docs/iadd.ko.md` at `8e4218598`. Their headings differ only in the title and the first heading, which read as H2 gives them. Phase 1's name search diffed with `keep-1.txt` prints nothing. The same search, with the kept phrases taken out, names IADD only in `agentory/README.md`, the plugin's root README that `frame/design.md` *Out* keeps whole. `git grep -n -P 'file: docs/iadd' -- agentory/threads/ ':!agentory/threads/1797491845-the-method-is-renamed-aicd/'` prints nothing. The `## Rule changes` diffs of the four other designs change their `file:` lines alone, and `git diff --stat 8e4218598 ef6ae5d3d -- agentory/threads/` names no other file outside this work item (S14). `node scripts/documents-check.mjs` exits 0. An inline reading of every relative markdown link to `aicd.md` or `aicd.ko.md` outside `agentory/threads/`, set against each heading's anchor, found all 104 resolving. Each of the 14 links to the specification names `aicd-workflows/blob/main/spec/aicd.md` or `aicd.ko.md`. `gh api repos/MichaelYcJo/aicd-workflows/contents/spec` lists both files, and their headings hold the anchors `#7-names`, `#5-the-invariants-of-every-workflow`, `#7-이름` and `#5-모든-workflow의-불변식`. `https://aicd-workflows.pages.dev` and its `/ko/` answered 200, and the old site's address gave no answer. The tagline stands as §1 of the specification gives it: `git grep -c -F` of G7's English words prints one line in `README.md`, `apps/desktop/role-bundle/README.md` and `docs/product.md`, and of the Korean words one in `README.ko.md` and `docs/product.ko.md` (S4). The window's, the daemon's and the chain command's words name AICD: the direct route's refusals (`chain-command-setup.ts:35`, `chain-start-refusal.ts:27`, `:30`), the route question (`chain/routing.ts:96`, `:110`), the direct head (`pane-chain.ts:84`), the migration's subject and its dialog (`records-migration.ts:41`, `renderer/view/records.ts:153`, `:157`, `:228`) and the chain command's help (`chain-command-here.ts:77`) (S5).

What matched: whether what worked before still works, read and executed. Phase 1 changes words, comments and a document's path, and no logic. No code reads a changed word to decide anything. `MIGRATE_SUBJECT` is written at `records-migration.ts:417` and compared nowhere (`git grep -n MIGRATE_SUBJECT`), and the direct-route sentences are returned or printed only. The marker `# What IADD keeps in agentory/` stands in `protocol-repository.ts:13` and `pr-check/lib/optin.py:62` as before (S13). No test, script or reader names `docs/iadd.md` at HEAD: the search for `iadd(\.ko)?\.md` prints lines under `agentory/threads/` alone. Phase 3's search at `b12caf5ae` held its keep file, so the base merge brought no `iadd` writer outside the tests.

What matched: whether the tests protect the change, read. The cases that pin each moved word compare whole strings, as `chain-command-setup.test.ts:205` and `view-records.test.ts:132-157` do, and the build's `agentic red` claims of 15 and 4 cases red against `8e4218598` were read as claims and agree with them. `chain-start-stopped.test.ts:182` asserts through `refusedWith` (`:132-140`), which `expect`s the refusal whole. The diff touches no seam of the table in `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. No call moves between modules, and no assertion was removed or narrowed. The one path a reader takes by name is the document's, and no code reads it. So no break is owed.

What matched: the crafter's labels are honest. The phase record names the set `tests-reading.mjs` printed and the files it reran slowed, and leaves the broad gate to the orchestrator. The screenshot run's claim holds: no scene of `apps/desktop/test/screenshots*.ts` holds records in the earlier form (`git grep` of `seal/`, `owlery-seal` and `What AgenticSeal` there exits 1), so no shot shows the words of `renderer/view/records.ts` that phase 1 moved. The two committed shots of `check-move` show the sentence of S10, read in the light one.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed one line: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. It names no file to judge.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed seven lines, and each case stands.
- `paired` `chain-command-stages.test.ts:822` and `daemon-creation-issues.test.ts:198`: one holds the route's judgment a pane's chain command composes, the other the one a creation from an issue composes in the daemon. These are two entry points.
- `paired` `daemon-repositories-records-place.test.ts:209` and `:250`: one holds records git could not read, the other a head the daemon holds no reading of. These are two causes with two sentences.
- `paired` `records-place-workflow.test.ts:88` and `:105`: one holds `Accepted inspectors`, the other `Hotfix prefix`, two keys with two first versions.
- `paired` `chain-command-stages.test.ts:467` and `chain-gate.test.ts:479`: the gate's notes through the chain command and through the daemon's chain.
- `paired` `inspection-records.test.ts:49` and `:315`: a gate record refused and an inspection refused, two writers.
- `unasserted` `chain-start-stopped.test.ts:182`: new to the list since phase 1 moved its expected sentence. It asserts through `refusedWith`, which the tool does not follow, and checks both the sentence and that nothing was committed.
- `unreached` `chain-roles.ts:50` `findingSection`: its `export` stood at the merge base, and `roundRecord` reads it at `chain-roles.ts:65`.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 1 has the *Names* sentence cite `MichaelYcJo/iadd-workflows#19`. `docs/aicd.md:38` and `docs/aicd.ko.md:38` cite `MichaelYcJo/aicd-workflows#19`, which GitHub redirects to the same issue. The correction row of 2026-12-18 names the links and not this reference. | `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/design.md:46` |
| `## Not done` says each link keeps the repository part `iadd-workflows` and the site's address `iadd-workflows.pages.dev`, and leaves the move to the orchestrator. At this target every link names `aicd-workflows`, as the correction row at `frame/plan.md:85` states. | `agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md:16` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The role's records on the real path: a proofer's round record and an inspector's section written from the bundle, committed by the chain command and read by the check at this branch. | `agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md:9` | the orchestrator |
| The built-app run of phase 1's *Verified by* cell, `OWLERY_BACKGROUND=1 pnpm run test:app` with `records-dialog.test.ts`, read as the phase record's claim and not run. | `agentory/threads/1797491845-the-method-is-renamed-aicd/trail/phases/phase-1.md:47` | the orchestrator, through the broad run |
| The broad gate, the suite labelled `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git -C <root> show --ignore-submodules=none --remerge-diff --stat 8e4218598` | no path: git made the merge |
| Phase 1's name search diffed with `<keep-1>`, at `ef6ae5d3d` | exit 0 |
| Phase 2's trailer search diffed with `<keep-2>`, at `ef6ae5d3d` | exit 0 |
| Phase 3's block search diffed with `<keep-3>`, at `ef6ae5d3d` | exit 1: lines 21 and 22, `docs/product.md:11` and `docs/product.ko.md:11`, differ in the specification's link |
| Phase 3's block search at `b12caf5ae`, diffed with `keep-3.txt` as `b12caf5ae` holds it | exit 0 |
| `git -C <root> ls-files -- '*iadd*' ':!agentory/threads/'` and `git -C <root> grep -n -P 'file: docs/iadd' -- agentory/threads/ ':!agentory/threads/1797491845-the-method-is-renamed-aicd/'` | each printed nothing |
| `node scripts/documents-check.mjs` | exit 0, 8 documents, each with its Korean twin |
| An inline Python reading of every relative link to `aicd.md` or `aicd.ko.md` outside `agentory/threads/`, each anchor set against the target's headings | 104 relative links, none missing; the 14 others are the specification's |
| `gh api repos/MichaelYcJo/aicd-workflows/contents/spec`, and the raw `spec/aicd.md` and `spec/aicd.ko.md` | both files listed; §1 holds G7's tagline, and §7 and §5 hold the anchors the links cite |
| `curl -s -o /dev/null -w '%{http_code}'` on `https://aicd-workflows.pages.dev`, its `/ko/`, and `https://iadd-workflows.pages.dev` | 200, 200, and no answer |
| `git -C <root> grep -n -e 'seal/' -e 'owlery-seal' -e 'What AgenticSeal' -- 'apps/desktop/test/screenshots*.ts'` | exit 1, no scene of the earlier form |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` | exit 0, one line: no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` | exit 0, seven lines, judged under `## Confirmations` |
