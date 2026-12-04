# Design: a shared workflow or inspector module cannot be found, adopted or updated (#351)

## Grounding

The tree as read at `bfe4b6cd`. The frames this work stands on, as committed on their branches: #347 at `c5a586a0`, #348 at `931f0aa4`, #756 at `77376d69`, #349 at `c76b5d99`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *Where a workflow is stored, and how one is shared* | A shared workflow or inspector module is its files, in a repository, and a person adopts one by committing a copy that states where it came from (H1, H3, H4). Owlery keeps no gate on which module is good, so no index, list or review of Owlery's stands between a source and a copy (`frame/plan.md` *Alternatives considered*, the rows on where a source is read). |
| `docs/iadd.md` *What no code reads yet* | The sentence the issue's last *Done when* line asks rewritten, by `## Rule changes`. |
| `docs/product.md` *What we deliberately don't do* | Owlery works locally without an account, and a team shares through its repository. So a source is read from its repository's address with the person's own git, and Owlery runs no service that lists or holds shared files. |
| `docs/product.md` *What we promise*, the paragraph on `agentic` | An action that leaves the machine, a publication among them, is the person's. So publishing is the person's push of their repository, and nothing of this work pushes (*Scope* item 6). |
| `docs/architecture.md` *Records are committed to the repository*, the bullet on the setup of the records place | The shape of a commit the person reads first, which adoption and update take (acceptance row 7). |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own (*Scope* items 1 to 5), a file under `apps/desktop/src` stands around 800 lines and never passes 1,000, and the daemon's close leaves no git it started at work (acceptance row 12). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The new dialog's shots (*Scope* item 8). |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell in `frame/plan.md`. |
| `docs/roadmap.md` *Milestones*, the row `Workflows: a person's own, and shared` | Its done criterion "A person adopts a workflow someone shared as a commit that states its source, and sees when the source has a newer version", which this work item meets, and the line on #351, which `## Rule changes` divides with the split. |

Facts the scope, the decisions and the order stand on:

- **read**, #347's frame at `c5a586a0`, `frame/design.md` H1, H2, H4 and H5, and its `frame/plan.md` *Alternatives considered*, the row on a workflow's own documents: a repository's workflow named `<name>` is `agentory/workflows/<name>.json` with its own documents in the folder `agentory/workflows/<name>/`, named by `./` paths; the name is lower-case letters and digits in parts joined by single hyphens, and `owl-chain` is no repository's; the file holds the keys the form names and no other, and a file that holds another key is refused, naming the file and the key; the file and its folder are read as one commit holds them; a refusal stops the stage before any session starts. #347's plan chose the folder so that "a workflow is its file and one folder, which is what #351 copies". This work stands on all of these.
- **read**, #348's frame at `931f0aa4`, `frame/design.md` H1 to H3 and *Overlap with the release*, the row on #351: a repository's inspector module named `<name>` is `agentory/inspectors/<name>.json` with its own documents and record template in `agentory/inspectors/<name>/`; a workflow names `owl-chain` or a module the commit holds by its `inspector` key, and a workflow whose module the commit does not hold is refused. The row says #351 "adds the key by which a copy states its source to the form". So a copy of a workflow that names a module of its own source is refused unless the module is copied with it (H4), and the `source` key is read by both repository readers (*Scope* item 1).
- **read**, #756's frame at `77376d69`, `frame/design.md` H1: a stage's agent definition of the workflow's own is a file of the workflow's folder, named by a `./` path. So a copy of the folder carries it, and this work reads no definition.
- **read**, #349's frame at `c76b5d99`, `frame/plan.md` *Overlap with the release*, the row on #351: a copy that names a skeleton the adopting app does not hold is refused at `skeleton`. So a listing that reads each file with the adopting app's loaders shows that refusal (acceptance row 1).
- **read**, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/daemon/issues.ts`: the daemon reaches GitHub through the person's `gh` alone, for the pull request stage and the issues of a repository, and reads and stores no token. **read**, `apps/desktop/src/daemon/commit-reads.ts`: the daemon reads a file and a folder's files as a commit holds them, through the person's git. A source read with the person's git at a commit reuses that layer and needs no `gh` and no login (`frame/plan.md` *Alternatives considered*).
- **executed**, under the framer's scratch directory with git 2.50.1 on 2026-12-04: `git ls-remote https://github.com/octocat/Hello-World HEAD` printed the commit of the repository's `HEAD` and exited 0. In a bare repository made there, `git fetch --depth=1 --filter=blob:none <that address> <commit>` exited 0 for the head commit and again for its first parent, a commit no branch's tip names, after which `git ls-tree <parent>` listed that commit's tree. `git ls-remote` of `https://127.0.0.1:9/none.git` and of a repository GitHub does not hold, with no input on the terminal, each exited 128. H5's comparison of a copy's commit with the source's head stands on the fetch of a commit by its id from GitHub, and acceptance row 3 on the exit code of a read that fails.
- **read**, `apps/desktop/src/daemon/records-place.ts` and `apps/desktop/src/shared/protocol-repository.ts`: the setup of the records place plans from the commit the main checkout stands at, carries a stamp made from that commit, the branch and the files, commits those paths alone, and on a failed commit takes its files out of the index, removes each file it created and writes a moved file back as it stood. Acceptance row 7 takes the same shape.
- **read**, `apps/desktop/src/daemon/repository-file.ts`: a file of a person's repository whose text the daemon acts on is read as a plain file of at most 1 MiB. #347 and #348 hold a workflow's and a module's files to that bound, and acceptance row 6 holds a source's files to it.
- **read**, `apps/desktop/src/renderer/view/menus.ts` and `apps/desktop/src/renderer/view/records.ts`: a repository's menu offers "Records and check…" where it holds a records place, and that dialog shows each file a commit would write with its subject and branch. *Scope* item 5 adds a dialog of the same kind beside it.
- **executed**, `git grep -n -i -E "adopt|publish(ing|es)? (a|the) (shared|workflow)|shared (workflow|module)|copy states" 6cfd2936 -- apps scripts pr-check README.md README.ko.md docs CLAUDE.md`, a sample by wording: it prints `docs/iadd.md` *Where a workflow is stored, and how one is shared* and *What no code reads yet*, `docs/product.md` *Open decisions*, the row on workflows and inspector modules of a person's own, and `docs/roadmap.md` *Milestones*, each of which `## Rule changes` changes or, for the first, adds to; and `docs/architecture.md` *What a session survives*, where "adopts" is a daemon's taking of terminals, which holds. No code under `apps/` or `pr-check/` matched.
- **executed**, `wc -l` at `bfe4b6cd`: `apps/desktop/src/daemon/records-place.ts` 741, `apps/desktop/src/daemon/daemon-handlers.ts` 135, `apps/desktop/src/daemon/daemon.ts` 841, `apps/desktop/src/renderer/view/menus.ts` 204, `apps/desktop/src/renderer/renderer.ts` 738, `apps/desktop/src/shared/protocol.ts` 211. `scripts/file-sizes.mjs` holds the guide of 800 and the limit of 1,000 for `apps/desktop/src` and `apps/desktop/test`, and lists `apps/desktop/src/renderer/index.html` as the one file past the limit. `daemon.ts` stands past the guide, so this work adds wiring alone to it.
- **executed**, `git log` and `git ls-tree -r --name-only <branch> -- agentory/threads` on 2026-12-04 after `git fetch origin`, for the branches of release 0.4.0's work items: the frames of #347, #348, #756 and #349 at the commits above, #699 and #487's at `1dfc69e2`, #545's at `9378789c`, #418, #419 and #420's at `92cec8dd`, and #700's three at `eb9d8a44`, `ea6416bd` and `534eccf0`; the branches of #768 and #352 held their `routing.md` alone, at `b4270d5e` and `89fd0110`, and #700's split for the shared skills held no frame at `2759c9ee`. `frame/plan.md` *Overlap with the release* is written from those frames, read with `git show`, and from the issues of #768 and #352, read with `gh issue view`.
- **executed**, `git show --shortstat 8fb1e441 -- . ':(exclude)agentory'`, as #347's frame ran it: the work item of #55, whose review took five hours by the release's brief, added 2,126 lines in 50 files. The split of `frame/plan.md` *Alternatives considered* is weighed against it.
- **executed**, a probe under the framer's scratch directory that hands the designs of #347, #348, #349 and #756, at the commits above, and this one to the plugin's reader, `skills/settle/scripts/rule_changes.py`, and applies each operation with its `apply_op` to the documents as `bfe4b6cd` holds them, in memory: once in that order, and once this design's alone. The reader refused no line of this design and left none unread, and each of its operations was placed in both runs. So no phase edits a document of the policy root, and this design's `from` values hold whichever of those designs merge before it.

## Scope

In:

1. **A copy's statement of its source** is a new subject and stands in `apps/desktop/src/daemon/copy-source.ts`: the `source` key of H1, the address grammar of H2, and each refusal of acceptance row 8. The repository's workflow reader that #347 adds and the module reader that #348 adds each read the key through it, so a copy is read by the form as any repository file is.
2. **Reading a source repository** is a new subject and stands in `apps/desktop/src/daemon/source-reads.ts`: the commit a source's `HEAD` names, the files and folders of H3 at a commit, each through the person's git with no terminal prompt and in bounded time, with the failures of acceptance row 3.
3. **The plan of an adoption and of an update** is a new subject and stands in `apps/desktop/src/daemon/adoption.ts`: whether a shared workflow's or module's tree differs between two commits (`differsAt`), and, from what a source holds at a commit and what the checkout's commit holds, which files a commit adds, changes and removes (H4, H5), each refusal of acceptance rows 1, 5 and 6, and each copy's state of acceptance row 9. It acts on no process.
4. **The daemon's handling of adoptions** is a new subject and stands in `apps/desktop/src/daemon/daemon-adoptions.ts`: the listing of a source, the listing of the repository's own files and copies, the check of each copy's source, and the commit of acceptance row 7, reached through rows of the handler table in `apps/desktop/src/daemon/daemon-handlers.ts`. The messages stand in `apps/desktop/src/shared/protocol-adoption.ts`.
5. **The dialog of a repository's shared workflows** is a new subject and stands in `apps/desktop/src/renderer/adoptions.ts`, with what it says in `apps/desktop/src/renderer/view/adoptions.ts`. The repository's menu offers it where the repository holds a records place, beside "Records and check…".
6. **Publishing**: the dialog lists the repository's own workflows and modules, those with no `source` key, under the address another person adopts them by (acceptance row 11). A person publishes by pushing the repository where others can read it, and nothing of this work pushes.
7. **The daemon's close** ends each git process a source read started and waits for it (acceptance row 12).
8. **The screenshot run** takes the dialog: the scene gains a repository that holds a copy and a source it reads, and the views of acceptance rows 1, 7 and 9.

Out:

9. **Finding a shared workflow or module across GitHub, the mark a repository publishes by so that a search finds it, and who uses one.** These are the second half of the issue's second *Done when* line, and `frame/plan.md` *Alternatives considered* splits them into a work item of their own. In this work a person finds a source by its address, and sees who made it and what it checks.
10. **A watch of each copy's source while nobody looks, and a mark on the repository's row.** A copy shows a newer version in the dialog, checked when the dialog opens (acceptance row 9). *What the daemon could do beyond the issue* names the watch.
11. **A name of the person's own for a copy.** A copy takes the source's name, and a name the repository already holds is refused (acceptance row 1). `frame/plan.md` *Alternatives considered* gives why.
12. **A branch or a tag of the source other than the one its `HEAD` names**, and **an address over ssh**. H2 gives the addresses a copy names, and `frame/plan.md` *Alternatives considered* gives why.
13. **Keeping a person's own edits of a copy through an update.** The update writes the source's version, and the dialog shows each line it takes out of the copy (acceptance row 10).
14. **The chain command.** Adoption is the window's, and no subcommand adopts.
15. **The pull request check, the inspection sheet and the verdict block** change nothing. A copy is a workflow or a module of the repository by its name, and a reader opens its file at the inspected commit, where its `source` key stands.
16. **Whether the repository's list of accepted inspectors holds an adopted module** is #352's, and **what a module's checks need of `agentory/config.json`** is #768's.

## What the daemon could do beyond the issue

The daemon keeps every repository of the machine, reads each one's records place and every work item's commits, and holds the ledger and every verdict block. Each line says whether the candidate is cheap and inside the issue's scope. None is in *Scope*.

- **Watch each copy's source while nobody looks, and name a newer version on the repository's row**, with a notification. The check of acceptance row 9 exists, so it is a timer, a field of the repository's row, a line of the sidebar and its shot. Cheap. Beside the scope: the issue's line holds in the dialog, and a timer that reaches every source's host while nobody looks is a cost the person did not ask for.
- **Say on the inspection sheet that an inspection ran under a copy whose source has a newer version.** The verdict block names the workflow and the module, and the copy's `source` key names its commit. Cheap once the watch above exists. Outside the scope.
- **Compare modules by their outcomes** (#348's frame, filed as a comment on this issue): the ledger and the verdict blocks give, per module, how often it withheld and what its inspections cost on this machine, for a person choosing which to adopt. Not cheap: a record of outcomes and a view. Outside the scope, beside the split's "who uses it".
- **Offer a copy adopted in one repository to the person's other repositories.** The daemon keeps every repository, and the plan of an adoption takes any repository's checkout. Cheap. Outside the scope.
- **Show a copy's own edits against its source, and prepare them as a branch for the source's repository.** Not cheap, and the push leaves the machine, so it is a step for the person. Outside the scope.
- **Name in the dialog the keys of `agentory/config.json` an adopted module's checks need, and whether the repository's list of accepted inspectors holds the module.** Cheap once #768 and #352 have merged. Outside the scope.

## User scenarios & acceptance *(mandatory)*

In each row "the dialog" is the dialog of *Scope* item 5, "the checkout" is the repository's main checkout, "the loaders" are the readers of a repository's workflow and module that #347 and #348 add, and "a copy" is a workflow or module file of the checkout's commit that holds a `source` key. A row is cited by the number that opens its first cell.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A source's listing | Given an address of H2 whose repository's `HEAD` names a commit that holds workflows and modules as H3 names them, when the person gives it in the dialog, then the dialog lists each by its kind and name, with the address, for an address on `github.com` the owner its path names, and the commit read. For each, it shows what the loaders read: for a workflow its skeleton, its inspector module and each stage's role, agent, model and documents; for a module each check and its stage's model, documents and record template. A file the loaders refuse as the copy would stand is listed with the loaders' sentence and offers no adoption. A name whose file or folder the checkout's commit holds, other than as a copy of the same source, is listed with that path and offers no adoption, and one held as a copy of the same source offers its update. `owl-chain` is not listed. A source that holds none says so. | Cases of the plan, and the run on the real path of phase 2 |
| 2. An address | `<owner>/<repo>` is read as `https://github.com/<owner>/<repo>`, and an `https://` address that ends in `.git` or `/` is read without it. Refused with a sentence, before git runs: an empty address; an `http://` address; an `https://` address that holds a user, a password, a query or a fragment; an address over ssh; a path that is not a `file://` address. | Cases of the grammar |
| 3. A source that cannot be read | Where git cannot reach the host, the host holds no such repository, it asks for credentials git does not hold, or the read passes its time limit, the dialog says the source could not be read, with git's first line where git printed one, and writes nothing. No read waits on a terminal prompt. Copies already committed run as before, since the chain reads them at the work item's commit. | Cases of the reader over a missing repository and a stalled one |
| 4. Adopting writes a copy that states its source | When the person adopts a workflow or a module, the commit holds H4's files and no other, and each copy's `source` names the address and the commit the listing read. A work item whose routing names the copy runs it, as #347's H3 chooses a workflow. | Cases of the plan and of the commit, and the run on the real path of phase 2 |
| 5. A workflow with its module | Adopting a workflow whose `inspector` names a module other than `owl-chain` adopts or updates that module from the same commit in the same commit. Where the source's commit holds no such module, or the checkout's commit holds that name other than as a copy of the same source, the workflow offers no adoption and the dialog names the path. | Cases of the plan |
| 6. A file of the source past the bounds | A source file larger than the bound of `apps/desktop/src/daemon/repository-file.ts`, and an entry of a folder that is no plain file, a link or a submodule among them, are listed with the path and offer no adoption. | Cases of the plan |
| 7. A commit the person reads first | The dialog shows each path the commit adds, changes or removes, the commit's subject and the branch it lands on, and writes nothing until the person confirms. It refuses while the checkout's working tree differs from its commit at a path the commit writes. The confirmed commit writes what the person read, and is refused, with a sentence, where the checkout's commit or branch, or the source commit the plan read, is no longer the one the plan was made at; the dialog then plans again. The commit holds those paths alone, runs the repository's hooks and is not pushed. A commit that fails takes its files out of the index, removes each file it created and writes each file it changed or removed back as it stood. | Cases of the commit, and the run on the real path of phase 2 |
| 8. A `source` key that does not read | The loaders refuse, naming the file by its path from the repository's top and the key: a `source` that is no object; one with a key other than `repository` and `commit`, or without either; a `repository` outside H2's stated form; a `commit` that is not 40 or 64 lower-case hexadecimal characters. A work item that names such a copy is refused as #347's H5 refuses a workflow file. | A case for each |
| 9. A copy's state | When the dialog opens, each copy shows one of: no newer version; a newer version at the commit H5 gives; the source's `HEAD` no longer holds the copy's file; the source no longer holds the commit the copy came from; the source could not be read, with the sentence of row 3. The second offers the update, the fourth offers the update to the commit the source's `HEAD` names where that commit holds the file, and the others offer none. | Cases of the plan over two commits of a source, and the run on the real path of phase 2 |
| 10. An update | The update is a commit of row 7. It writes the copy as H4 writes it at the source's newer commit, removes each file of the copy's folder that the source's folder does not hold there, and updates the workflow's module as row 5 says. The dialog shows each line the update removes from a file and each it adds, so a change the person made to the copy shows as lines it removes. | Cases of the plan and of the commit, and the run on the real path of phase 2 |
| 11. Publishing | The dialog lists each workflow and module of the checkout's commit that holds no `source` key, under the address another person adopts it by: the URL of the remote `origin` in H2's stated form, where it is an `https://` address, or `git@github.com:<owner>/<repo>`, which is stated as `https://github.com/<owner>/<repo>`. Where `origin` stands at no such address, the dialog says that the repository has no address another person's git can read. | Cases of the view over each kind of remote |
| 12. The daemon's close, and an interruption | The daemon's close ends each git process a source read started and waits until each has exited, so nothing of a read writes after the close. A read cut by the close writes nothing in the checkout. A commit cut by the close ends as every commit Owlery's code makes ends at the close. | A case of the daemon's close during a stalled read |
| 13. Two plans at once | Two dialogs, or two plans of one dialog, plan from the same checkout. The first commit stands, and the second is refused by row 7's sentence and planned again. | A case of the commit |
| 14. An earlier build | A build before #347 reads no workflow file of a repository, so a copy changes nothing there. A build that holds #347's work and not this one refuses a copy at `source`, as it refuses any key its form does not hold. Where a window of this build is connected to a daemon of an earlier build, which answers none of the dialog's messages, the dialog says that the daemon is of another build and writes nothing. | Read for the first two sentences: the earlier builds' code is not this tree's. A case of the dialog where no answer comes holds the third |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A repository's workflow file (#347's H2) and a repository's inspector module file (#348's H2) may hold, at their top, the key `source`, whose value is an object of exactly two keys: `repository`, an address in H2's stated form, and `commit`, the whole id of the source's commit the copy came from, 40 or 64 lower-case hexadecimal characters. A file with no `source` is the repository's own. The role bundle's files hold no `source`. | Phases 1 and 2; the loaders; a person who reads a copy; the split's frame, which finds the copies that name a source |
| H2 | An address as a copy states it is one of: `https://<host>/<path>`, holding no user, password, query or fragment, and ending in neither `/` nor `.git`; or `file://` followed by an absolute path that ends in no `/`. The dialog also takes `<owner>/<repo>`, each part of letters, digits, `-`, `_` and `.`, and states it as `https://github.com/<owner>/<repo>`, and takes an `https://` address that ends in `/` or `.git` and states it without them. Two copies have the same source where their `repository` values are equal. | Phases 1 and 2; a person who gives an address; the split's frame |
| H3 | At a commit of a source, the workflow `<name>` is the file `agentory/workflows/<name>.json` and the folder `agentory/workflows/<name>/`, and the module `<name>` is `agentory/inspectors/<name>.json` and the folder `agentory/inspectors/<name>/`, with `<name>` of #347's H1 grammar and other than `owl-chain`. The dialog reads a source at the commit its `HEAD` names when the listing asks. | Phases 1 and 2; a person who publishes a repository; the split's frame |
| H4 | A copy of the workflow or module `<name>` adopted at a source commit is, in the checkout, the file at the same path holding the source's file's keys and values, with `source` set to the source's address and that commit in place of any `source` the source's file held, and the folder at the same path holding each file of the source's folder at that commit, byte for byte, at the same paths under it, and no other file. | Phases 1 and 2; the loaders; the split's frame |
| H5 | A copy whose `source` names the address `R` and the commit `C` has a newer version at `H`, the commit `R`'s `HEAD` names, where the tree of `H` and the tree of `C` differ at the copy's file or at any path under its folder (H3). Where they do not differ, the copy has no newer version, whatever `H` is. | Phases 1 and 2; a person who reads the dialog |
| H6 | The cases that hold each rule of `## Rule changes` stand in the test files its `check:` line names. These are new with this work, each beside the module of a new subject: `apps/desktop/test/copy-source.test.ts`, `apps/desktop/test/source-reads.test.ts`, `apps/desktop/test/adoption.test.ts`, `apps/desktop/test/daemon-adoptions.test.ts` and `apps/desktop/test/view-adoptions.test.ts`. | Each phase's build; the settle; the pull request check, which refuses a `check:` line that names no file |

## Rule changes

- add
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  to: **A person adopts a shared workflow or inspector module from its repository's address as one commit they read first, and the copy names that address and the commit it came from in its `source` key.** The address is an `https://` address with no user or password in it, or a `file://` address, and `<owner>/<repo>` names a repository on GitHub. Owlery reads the source with the person's own git at the commit its `HEAD` names, and lists each workflow and module it holds at the paths a repository keeps its own, with the address, the owner a GitHub address names, and what the loaders read of each. It offers no adoption of a file the loaders refuse, or of a name the repository already holds as another file. The copy is the source's file, with `source` holding `repository` and `commit`, and the source's folder of the same name, file for file. A workflow whose inspector module is the source's own is adopted with that module. The commit shows each path, its subject and its branch before anything is written, holds those paths alone, runs the repository's hooks and is not pushed. A copy has a newer version where the source's `HEAD` names a commit whose tree differs from the copy's commit at the copy's file or folder, which the dialog checks when it opens, and an update is the same commit read first, writing the source's newer version over the copy. A workflow or module with no `source` key is the repository's own, and a person publishes it by pushing the repository to an address others can read. Owlery runs no service that lists or holds shared files, so a source that cannot be read leaves every committed copy running.
    check: apps/desktop/test/copy-source.test.ts apps/desktop/test/source-reads.test.ts apps/desktop/test/adoption.test.ts apps/desktop/test/daemon-adoptions.test.ts apps/desktop/test/view-adoptions.test.ts
- add
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  to: **사람은 나눠 쓰는 워크플로나 검수자 모듈을 그 저장소의 주소에서, 먼저 읽은 커밋 하나로 받아들이고, 사본은 `source` 키에 그 주소와 자신이 온 커밋을 적습니다.** 주소는 사용자나 비밀번호를 담지 않은 `https://` 주소이거나 `file://` 주소이고, `<owner>/<repo>`는 GitHub의 저장소를 가리킵니다. Owlery는 사람의 git으로 출처의 `HEAD`가 가리키는 커밋에서 출처를 읽고, 저장소가 자기 것을 두는 경로에 있는 워크플로와 모듈을 하나씩 보여 줍니다. 그때 주소, GitHub 주소가 밝히는 소유자, 불러오는 코드가 각 파일에서 읽은 것을 함께 보여 줍니다. 불러오는 코드가 거절하는 파일과, 저장소에 이미 다른 파일로 있는 이름은 받아들이기를 내놓지 않습니다. 사본은 출처의 파일에 `repository`와 `commit`을 담은 `source`를 더한 것과, 같은 이름의 출처 폴더를 파일 하나하나 그대로 옮긴 것입니다. 검수자 모듈이 출처 자신의 것인 워크플로는 그 모듈과 함께 받아들입니다. 커밋은 무엇이든 쓰기 전에 경로 하나하나와 제목과 브랜치를 보여 주고, 그 경로만 담고, 저장소의 훅을 돌리고, 푸시하지 않습니다. 출처의 `HEAD`가 가리키는 커밋의 트리가 사본의 파일이나 폴더에서 사본의 커밋과 다르면 사본에는 새 판이 있습니다. 대화상자는 열릴 때 이를 확인하고, 새 판으로 올리는 일도 먼저 읽는 같은 커밋으로 출처의 새 판을 사본 위에 씁니다. `source` 키가 없는 워크플로나 모듈은 저장소 자신의 것이고, 사람은 다른 사람이 읽을 수 있는 주소로 저장소를 푸시해서 펴냅니다. Owlery는 나눠 쓰는 파일을 모으거나 보관하는 서비스를 돌리지 않습니다. 그래서 출처를 읽을 수 없어도 커밋된 사본은 모두 그대로 돕니다.
    check: apps/desktop/test/copy-source.test.ts apps/desktop/test/source-reads.test.ts apps/desktop/test/adoption.test.ts apps/desktop/test/daemon-adoptions.test.ts apps/desktop/test/view-adoptions.test.ts
- change
  file: docs/iadd.md
  section: What no code reads yet
  from: and publishing and adopting a shared one stand in the milestone
  to: and finding a shared one across GitHub with who adopted it stand in the milestone
- change
  file: docs/iadd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: 나눠 쓰는 워크플로를 펴내고 받아들이는 일은
  to: 나눠 쓰는 워크플로를 GitHub 전체에서 찾고 누가 받아들였는지 보는 일은
- change
  file: docs/architecture.md
  section: Overall layout
  from: the fetches of a base and a commit past its wait among them
  to: the fetches of a base and a commit past its wait and the reads of a shared workflow's source among them
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: 기다림이 지난 베이스와 커밋의 fetch가 그런 것입니다.
  to: 기다림이 지난 베이스와 커밋의 fetch, 나눠 쓰는 워크플로의 출처를 읽는 것이 그런 것입니다.
- change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts
  to: check: apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/daemon-adoptions.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts
  to: check: apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/daemon-adoptions.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Otherwise each file stands written and not staged, except in the setup of the records place, which takes its files out of the index, removes each file it created, and writes a moved workflow back as it stood.
  to: Otherwise each file stands written and not staged, except in the setup of the records place, which takes its files out of the index, removes each file it created, and writes a moved workflow back as it stood, and in an adoption or an update of a shared workflow or inspector module, which takes its files out of the index, removes each file it created, and writes each file it changed or removed back as it stood.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 기록 자리를 만드는 커밋은 그 파일들을 스테이징에서 빼고, 자기가 만든 파일을 지우며, 옮기던 워크플로는 원래대로 다시 씁니다.
  to: 기록 자리를 만드는 커밋은 그 파일들을 스테이징에서 빼고, 자기가 만든 파일을 지우며, 옮기던 워크플로는 원래대로 다시 씁니다. 나눠 쓰는 워크플로나 검수자 모듈을 받아들이거나 새 판으로 올리는 커밋도 그 파일들을 스테이징에서 빼고, 자기가 만든 파일을 지우며, 바꾸거나 지운 파일은 원래대로 다시 씁니다.
- change
  file: docs/roadmap.md
  section: Milestones
  from: Publishing, finding, adopting and updating a workflow or an inspector module someone shared, which is files in a repository (#351).
  to: Publishing, adopting from its repository's address and updating a workflow or an inspector module someone shared, which is files in a repository (#351), and finding one across GitHub with who uses it (the issue split from #351).
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 다른 사람이 나눈 워크플로나 검수자 모듈을 내놓고, 찾고, 받아들이고, 새 판으로 올리는 일. 나눈 것은 저장소 안의 파일입니다(#351).
  to: 다른 사람이 나눈 워크플로나 검수자 모듈을 내놓고, 그 저장소의 주소에서 받아들이고, 새 판으로 올리는 일. 나눈 것은 저장소 안의 파일입니다(#351). 그리고 GitHub 전체에서 그것을 찾고 누가 쓰는지 보는 일(#351에서 나뉜 이슈).
- change
  file: docs/product.md
  section: Open decisions
  from: What is left is how a person builds, shares and adopts one, which issue #324 places, and whether
  to: What is left is how a person finds a shared one across GitHub and sees who uses it, which the issue split from #351 holds, and whether
- change
  file: docs/product.ko.md
  section: 결정을 남겨 둔 것
  from: 남은 것은 사람이 그것을 어떻게 만들고, 나누고, 받아들이는지이고 이슈 #324가 자리를 정합니다.
  to: 남은 것은 사람이 나눠 쓰는 것을 GitHub 전체에서 어떻게 찾고 누가 쓰는지 보는지이고, #351에서 나뉜 이슈가 그것을 맡습니다.

## Removes

- nothing
  why: The work adds the `source` key, the reading of a source and the adoption's commit, and takes nothing out of the tree. The sentences that say adoption is not built are changed by `## Rule changes`, and the form's refusal of a key it does not hold stays for every key but `source`.

Framed 2026-12-04 by framer, before the build.
