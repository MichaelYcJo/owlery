# Review round 1: 1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated

```iadd
target: 3c1906d0 against b092afeb
```

The round read the branch's own work, phases 1 to 3, as `git diff b092afeb..3c1906d0`, where `b092afeb` is the merge base with `origin/release/v0.4.0`. The release branch has moved since, and the merge of the base is a later round's to read. This is the first round, so no fact was carried from an earlier one: every verdict below was reached at `3c1906d0`.

## Findings

### 1. An update writes the source's file through a link the checkout's commit holds under the copy's folder, to a file outside the repository

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-adoptions.ts:255-263`, `apps/desktop/src/daemon/adoption.ts:117-124`, `apps/desktop/src/daemon/adoption.ts:199-206`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_symlink.test.ts` in a clone at `3c1906d0` (`## Probes`); read `apps/desktop/src/daemon/adoption.ts:117-124`, `apps/desktop/src/daemon/adoption.ts:199-206`, `apps/desktop/src/daemon/daemon-adoptions.ts:255-277`, `apps/desktop/src/renderer/view/adoptions.ts:205`
```

Why it matters: `heldAs` judges whether the checkout holds the name as a copy by the name's file alone (`adoption.ts:117-124`), and `planOf` marks a path under the copy's folder `change` wherever the checkout's entry differs in mode or bytes from the copy's, a link among them, whose bytes the checkout's read leaves null (`adoption.ts:202-204`). The commit then reads, writes and `chmod`s that path with `readFileSync`, `writeFileSync` and `chmodSync` (`daemon-adoptions.ts:258-262`), each of which follows a link. The git status check before it passes, since the working tree holds the link as the commit does. So where the checkout's commit holds `agentory/inspectors/m/guide.md` as a link to a file outside the repository, and `m.json` is a copy of the source, the update writes the source's `guide.md` into that outside file and changes its mode, `git add` stages nothing for the link, and the commit of the other paths succeeds. The probe made exactly that: a copy of `m`, then a commit that replaced its guide with a link to a file in another temporary folder, then a newer guide in the source. The plan listed `change agentory/inspectors/m/guide.md` with `before` null, which the dialog shows as "The commit changes this file, which is no text, so its lines are not shown." (`view/adoptions.ts:205`), so the person is shown neither the link nor the lines. The daemon answered `done`, the outside file then held "# Guide of m, newer", and the log held the update's commit. A teammate's commit of a link, or a source and a repository the same person controls, is enough to have a person's update write any file their account can write, with bytes the source chose.

The same class reaches a link at the copy's folder itself. The probe's second case committed `agentory/inspectors/m` as a link to an outside folder; the listing offered the adoption of `m`, since `pathsOf` lists no path under a folder that is a link, and the commit wrote `guide.md` into the outside folder before `git add` refused it with "fatal: pathspec 'agentory/inspectors/m/guide.md' is beyond a symbolic link". The cleanup removed the file through the link again, so that case left the outside folder empty, but it wrote there first, and an adoption with `wx` (`daemon-adoptions.ts:274`) protects only a file that already stood.

The fix refuses, in the plan, any path of the copy or its module at which the checkout's commit holds no plain file, and any path whose folder above it the checkout's commit holds as something other than a folder, with the sentence of a path held otherwise than as a copy; and the commit checks with `lstatSync` before each write that nothing above the path, and the path itself, is a link:

```ts
/** How the checkout's commit holds the name: `free`, `copy`, or the first path that stops the adoption. */
function heldAs(checkout: Tree, kind: SharedKind, name: string, address: string): "free" | "copy" | { path: string } {
  // A link or a submodule at the name's folder, or at any path under it, is written through by a plain write, so it stops the adoption.
  const folder = folderOf(kind, name);
  for (const path of [folder, ...pathsOf(checkout, kind, name)]) {
    const held = checkout.get(path);
    if (held !== undefined && !PLAIN_MODES.includes(held.mode)) return { path };
  }
  // …the checks that stand at adoption.ts:118-123 follow unchanged
}
```

`checkoutTree` lists the tree under `SOURCE_FOLDERS` with `ls-tree -r`, which names a link at `agentory/inspectors/m` as its own entry, so `checkout.get(folder)` finds it. Precondition of the commit's guard: a link the person makes in the working tree after the plan, which no commit holds, still reaches the write, so `commit` also refuses where `lstatSync` of the path or of a folder above it under the repository reports a link. Cases in `apps/desktop/test/adoption.test.ts` (a plan over a checkout that holds a link under the folder and at the folder) and `apps/desktop/test/daemon-adoptions.test.ts` (the commit refused, the outside file unchanged) hold it.

```iadd
verdict: fixed 94665138
answer: The class is every read, write, removal and change of mode the adoption and the update make at a path of the copy or of its module through a link at that path or at a folder above it, in three places: the plan, from the checkout's commit; the commit, from the working tree; and the commit's cleanup after a failure. The plan (`adoption.ts#heldAs`, `#heldSays`) refuses the name where the commit holds an entry at the copy's folder or at a folder above it, a link, a file or a submodule, since a tree holds no entry for a folder, and where it holds a path of the copy's file or folder as no plain file; that check now stands before the check of a copy, so a copy of this source no longer passes with a link under its folder, and a workflow's module goes through the same `heldAs`; each sentence names the path. The commit (`daemon-adoptions.ts#commit`), before it reads, writes, removes or changes the mode of a path, walks it from the repository's top with `lstatSync` (`throughLink`) and refuses at the first link, or the first part above the path that is no folder, naming it: this covers what the working tree alone holds, which git's status does not report above a path the commit does not hold. The cleanup skips each file it made, each file it writes back and each folder it made where a link has come to stand at it or above it since. The source's side was already refused by `pastBounds` and is unchanged. The dialog shows each refusal: the plan's in the entry and in `blocked`, the commit's in `#adoptions-error`, drawn as finding 3's close states. Cases: `apps/desktop/test/adoption.test.ts` *refuses a name whose file or a path under its folder the checkout's commit holds as a link or a submodule, ...* (a link at the guide of a copy of this source and the workflow that takes it, a link at the copy's file, a link at a folder under its folder, a submodule under it, a link and a plain file at the copy's folder, a link at `agentory/inspectors`); `apps/desktop/test/daemon-adoptions.test.ts` *writes, reads and changes the mode of nothing through a link: ...* (the round's two probes as cases, a link the working tree alone holds above a path, and a plain file where the commit writes a folder, each with the outside folder and file unchanged) and *writes back and removes nothing through a link that came to stand during a commit that fails: ...* (a `pre-commit` hook swaps a changed file and a made folder holding a folder for links outside, then fails). Seen red: the first two cases failed against the base's `apps/desktop/src` with the new cases in place; the hook case is held by the cleanup mutants. Mutants: `agentic mutate src/daemon/adoption.ts`, 6 of 6 red (the folder refusal off, the plain refusal off, the walk stopped at the kind's folder, the folder sentence never chosen, and two sentences without backticks); `agentic mutate src/daemon/daemon-adoptions.ts`, 7 of 7 red (the commit's refusal off, the link test off, the no-folder test off, each of the three cleanup skips off, and the status sentence without backticks). The race window: between `throughLink` and the write nothing of the daemon awaits, so only another process can change the path inside it, which no case reaches; a hook runs between the writes and the cleanup, and the hook case holds that window. The changelog's listing and adopting bullets state both refusals. The fix spans `94665138` and the two commits of cases `1c07f8c0` and `fe31bad8`; the runs are stated in finding 5's close block.
location: `apps/desktop/test/adoption.test.ts`, `apps/desktop/test/daemon-adoptions.test.ts`, `agentory/threads/1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated/changelog.md`
```

### 2. A listing and a plan start one git for each file of both folders of a source at once, and hold every file's bytes

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/source-reads.ts:196-208`
evidence: read `apps/desktop/src/daemon/source-reads.ts:197`, `apps/desktop/src/daemon/source-reads.ts:202-208`, `apps/desktop/src/daemon/daemon-adoptions.ts:163-168`, `apps/desktop/src/daemon/daemon-adoptions.ts:92`
```

Why it matters: `contents` lists every plain file within the bound under `agentory/workflows/` and `agentory/inspectors/` and then starts `git cat-file blob` for each of them in one `Promise.all` (`source-reads.ts:203`), so a source whose two folders hold 2,000 files starts 2,000 git processes in the same moment. `listSource` and every `planAdoption` and `adopt` read the source with `contents` true (`daemon-adoptions.ts:167`), whichever single workflow the person asked about, and `checkoutTree` reads the person's own commit the same way (`source-reads.ts:144`). The source is another person's repository, so its size is not the person's to choose. The daemon outlives the window and starts every role session and every git of the machine's work items, and a burst that reaches the user's process limit makes those spawns fail too. The fetch before it passes every blob id on one command line (`source-reads.ts:197`), which grows with the same count. The bytes of every file are then kept in the tree, and copied again as text by `heldOf` (`adoption.ts:89-91`), with no bound on their number, against `docs/architecture.md` *Memory design*, which the phase 1 record cites for this module.

The fix reads the blobs through one `git cat-file --batch` per tree, and fetches only the paths of the name asked for where a plan or a commit reads the source. A sketch of the read:

```ts
// One git for every blob of the tree: `--batch` answers "<oid> blob <size>\n<bytes>\n" for each id on its input.
// Precondition: the store holds each blob, as the fetch above it made sure; a missing one answers "<oid> missing".
const ids = readable.map(([, file]) => file.object);
const batch = await this.gitWithInput(folder, ["cat-file", "--batch"], `${ids.join("\n")}\n`); // NAME NOT IN TREE: `git` takes no input today, since it spawns with stdin "ignore"
```

`SourceReads#git` spawns with no input, so the fix gives it an input stream for this one call, and keeps `GIT_TERMINAL_PROMPT=0` and the process group. A test in `apps/desktop/test/source-reads.test.ts` that reads a source of many files and counts the git processes the read started holds the bound.

```iadd
verdict: fixed c80f7f60
answer: The class is every place a read of a commit starts a process or keeps bytes in proportion to the files of the two folders: the fetch of their blobs, the read of their bytes, and the read of the checkout's commit through the same `contents`. `source-reads.ts#contents` now reads every plain file within the bound with one `git cat-file --batch`, the ids on its input, and reads its output in their order; the fetch passes its ids on its input with `--stdin`, so its command line keeps one length; `SourceReads#git` takes an input and closes git's input at once where none is given; and a commit that holds no such file starts no `cat-file`. What the read keeps stays under `PRINTED_BYTES`, 64 MiB, checked before any file is read, so a commit whose files pass it is refused with a sentence and an output cut short is never read as files, as `docs/architecture.md` *Memory design* asks. The round's second suggestion, a fetch of the asked name's paths alone, was not taken: one read under the 64 MiB bound serves the listing, which needs every name's files, and the plan, which reads the same tree and the module the workflow's file names. Cases in `apps/desktop/test/source-reads.test.ts`: *reads every file of a commit with one git however many it holds, ...* (a git of the case's own first on the PATH logs each command: one `cat-file --batch` for a commit of 41 files, each of the two fetches ending in `--stdin <address>`, the checkout's read, and no `cat-file` for a commit with no such file) and *refuses a commit whose plain files under the two folders pass 64 MiB, ...*. Seen red: both failed against the base's `apps/desktop/src`. Mutants: `agentic mutate src/daemon/source-reads.ts` before `18c14925`, 8 mutants, 7 red (the ids on the command line, the early return off, the bound off, the next entry's start, a file's start, no input given, the unread sentence without backticks); the survivor, a file's end checked with `<=`, showed that an output cut just after a file's last byte read that file whole, so `18c14925` reads the bound before any file. At `18c14925`, 2 mutants: the bound off red, and the file's end checked with `<=` survived, which is equivalent: past the bound git's output is whole, git prints a newline after each file, so `after` never equals the output's length, and a `missing` line gives no size, which both comparisons refuse. The fix spans `c80f7f60` and `18c14925`.
location: `apps/desktop/test/source-reads.test.ts`, `agentory/threads/1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated/changelog.md`
```

### 3. The daemon's own sentences in the dialog put a path, a name or an address in plain text, which the dialog draws in the sans

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/adoption.ts:70-71`, `apps/desktop/src/daemon/adoption.ts:98`, `apps/desktop/src/daemon/adoption.ts:103`, `apps/desktop/src/daemon/adoption.ts:127`, `apps/desktop/src/daemon/adoption.ts:145`, `apps/desktop/src/daemon/adoption.ts:196`, `apps/desktop/src/daemon/daemon-adoptions.ts:222`, `apps/desktop/src/daemon/source-reads.ts:170-179`, `apps/desktop/src/daemon/copy-source.ts:61-85`
evidence: executed `git grep -n -E '\$\{(path|name|module|address|text|inspectorFileOf\(module\)|fileOf\(kind, name\)|named\(differing\))\}' 3c1906d0 -- apps/desktop/src/daemon/adoption.ts apps/desktop/src/daemon/daemon-adoptions.ts apps/desktop/src/daemon/source-reads.ts apps/desktop/src/daemon/copy-source.ts`; read `docs/design.md:28`, `apps/desktop/src/renderer/adoptions.ts:72-75`
```

Why it matters: `docs/design.md` *What every theme shares* sets "a branch, a commit's hash, a path" in the fixed-width face, and `frame/design.md` *Grounding* holds this work to that bullet. The dialog draws a run between backticks as code (`adoptions.ts:72-75`), and the view's own words backtick every name, commit, path and address. The daemon's sentences this work wrote do not: "The source's commit holds agentory/workflows/x/doc.md as no plain file…" (`adoption.ts:70`), "This repository's commit holds agentory/inspectors/m.json, which is no copy of this source…" (`adoption.ts:127`), "This checkout does not hold agentory/inspectors/m/guide.md as the commit it stands at does…" (`daemon-adoptions.ts:222`), "file:///srv/flows could not be read: …" (`source-reads.ts:172`), and each refusal of an address in `copy-source.ts:61-85`, which echoes what the person typed. Each stands in the dialog with its path or address in the sans. The row this work wrote into `docs/design.md` says "Each run of the dialog's words between backticks, a name, a commit, a path or an address, is in `--font-mono`", which a reader takes to mean that the dialog's paths are in that face; these are not. The command above printed the lines this finding names, and the commit subject at `adoption.ts:213-214`, which is a commit's subject and no sentence of the dialog. It is a sample by wording: a sentence that names a path through another variable escapes it. The loaders' own sentences, such as "The workflow file agentory/workflows/legacy.json is refused at `notes`", are #347's and #348's and stand outside this work's diff.

The fix backticks each interpolated path, name and address in those sentences, and changes each case that pins one of them word for word, in `apps/desktop/test/adoption.test.ts`, `apps/desktop/test/daemon-adoptions.test.ts`, `apps/desktop/test/source-reads.test.ts` and `apps/desktop/test/copy-source.test.ts`. For example:

```ts
const heldSays = (kind: SharedKind, name: string, path: string): string => `This repository's commit holds \`${path}\`, which is no copy of this source, so the ${kindSaid(kind)} \`${name}\` is not adopted over it. Rename or remove it in a commit, and read the source again.`;
```

A refusal of the commit stands in `#adoptions-error`, which `dialog.ts` fills with `textContent` (`apps/desktop/src/renderer/dialog.ts:64`), so a backticked sentence that reaches the dialog through a refused `adopt` would show its backticks there. The fix draws that element's text through `codeNodes` after the shared refusal is written, or keeps the backticks out of the sentences `commit` throws (`daemon-adoptions.ts:246-247`).

```iadd
verdict: fixed 5066e1f3
answer: The class is every sentence the daemon puts in the dialog with a path, a name, an address or a commit in it: the listing's refusals and the plan's `blocked` (`adoption.ts`), the commit's refusals (`daemon-adoptions.ts`), a source's unread sentences and git's listing errors (`source-reads.ts`), and the refusals of an address with the sentence of the addresses taken (`copy-source.ts`), and the place the dialog draws a request's refusal, `#adoptions-error`. Each interpolated path, name, address and commit now stands between backticks, `READ_AT`'s `https://`, `file://` and `<owner>/<repo>` among them, and the sentences findings 1 and 2 added carry them too. `dialog.ts#answered` draws a refusal through `codeNodes` where the dialog's `Asking` sets `code`, which `adoptions.ts` sets; the records place's dialog sets none and draws as before, as *Scope* item 18 of `frame/design.md` leaves it. The finding's command, widened to `git grep -n -E '[^`]\$\{(path|name|module|address|text|commit|folder|link|inspectorFileOf\(module\)|fileOf\(kind, name\)|named\(differing\))\}[^`]' HEAD -- apps/desktop/src/daemon/adoption.ts apps/desktop/src/daemon/daemon-adoptions.ts apps/desktop/src/daemon/source-reads.ts apps/desktop/src/daemon/copy-source.ts` and run at `18c14925`, prints one line, `adoption.ts:229` in `subjectOf`, a commit's subject and no sentence of the dialog, which stands as the round judged it; the loaders' sentences stand outside this work, as the finding says. Cases: each case that pins one of these sentences in `adoption.test.ts`, `daemon-adoptions.test.ts`, `source-reads.test.ts` and `copy-source.test.ts` now pins its backticks, and `apps/desktop/test/adoptions-dialog.test.ts` *shows a newer version of the module once the source commits a change of its document, ...* changes a path the plan writes, submits, and waits for `#adoptions-error` to read the sentence without backticks with the path in its `code` element. Seen red: `agentic mutate src/renderer/dialog.ts` (the refusal set as text) and `agentic mutate src/renderer/adoptions.ts` (no `code`), each 1 of 1 red on that case; the mutants of findings 1, 2 and 4 that drop a sentence's backticks are red too. The screenshot run was not taken: no committed shot shows a sentence this pass changed, since the listed view's one refusal is the loaders' sentence for `legacy` and no view opens `#adoptions-error` (`apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots-scene.ts`, read).
location: `apps/desktop/src/renderer/dialog.ts`, `apps/desktop/src/renderer/adoptions.ts`, `apps/desktop/test/adoption.test.ts`, `apps/desktop/test/daemon-adoptions.test.ts`, `apps/desktop/test/source-reads.test.ts`, `apps/desktop/test/copy-source.test.ts`, `apps/desktop/test/adoptions-dialog.test.ts`, `agentory/threads/1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated/changelog.md`
```

### 4. An address that ends in `.git` twice is stated in a form a copy cannot hold, so every entry of its listing is refused at `source.repository`

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/copy-source.ts:38-41`, `apps/desktop/src/daemon/copy-source.ts:73-75`
evidence: read `apps/desktop/src/daemon/copy-source.ts:38-41`, `apps/desktop/src/daemon/copy-source.ts:89-93`, `apps/desktop/src/daemon/copy-source.ts:136`
```

Why it matters: H2 states an address as a copy names it as an `https://` address "ending in neither `/` nor `.git`", and has the dialog take one that ends in `/` or `.git` "and state it without them". `trimmed` takes off the `/` at the end, then one `.git`, then the `/` again, so `https://example.com/x.git.git` and `https://example.com/x.git/.git` are stated as `https://example.com/x.git`, which still ends in `.git`. `addressOf` then returns, as the stated form, an address `isStatedAddress` refuses (`copy-source.ts:89-93`). The listing builds each copy with that address in `source` and runs the loaders over it, and each loader refuses it at `source.repository` (`copy-source.ts:136`), so the person who typed a real address reads the same refusal under every workflow and module, naming a key of a file they have not written. `<owner>/<repo>.git.git` goes the same way through its recursion at `copy-source.ts:60`. Nothing wrong is committed, since an entry the loaders refuse offers no adoption.

```ts
/** The path of an address without each `/` and `.git` at its end, so a repository has one spelling. */
function trimmed(path: string): string {
  let bare = path;
  for (let last = ""; last !== bare; ) {
    last = bare;
    bare = bare.replace(/\/+$/u, "");
    if (bare.endsWith(".git")) bare = bare.slice(0, -".git".length);
  }
  return bare;
}
```

A case of `apps/desktop/test/copy-source.test.ts` *the address of a source* holds that `addressOf("https://example.com/x.git.git")` gives an address `isStatedAddress` takes.

```iadd
verdict: fixed 1a5fdbe0
answer: `copy-source.ts#trimmed` takes off each `/` and each `.git` at the path's end until neither stands there, so every `https://` address `addressOf` takes is stated in the form `isStatedAddress` holds. The class is every address `addressOf` states: an `https://` path through `trimmed`, `<owner>/<repo>` through its recursion into the `https://` branch, and a `file://` address, which strips its `/` alone and keeps `.git`, as H2 has it. The case `apps/desktop/test/copy-source.test.ts` *states every address it takes in the form it holds as stated, ...* pins `x.git.git`, `x.git/.git/`, `<owner>/<repo>.git.git`, and `.git.git` with no repository, which is refused, and holds `isStatedAddress` on what `addressOf` gives for 15 spellings of the three forms. Seen red: the case failed against the base's `apps/desktop/src`. Mutants: `agentic mutate src/daemon/copy-source.ts`, 4 of 4 red (the loop run once, the `/` not stripped inside it, and two sentences without the backticks of finding 3).
location: `apps/desktop/test/copy-source.test.ts`
```

### 5. The Korean edition of `docs/design.md` names the listed kind "검사 모듈" and the records place's dialog "Records place 대화 상자", where the edition's own terms are "검수자 모듈" and "기록 자리의 대화 상자"

```iadd
severity: should
kind: unforeseen defect
location: `docs/design.ko.md:461`, `docs/design.ko.md:481`
evidence: executed `grep -o "검사 모듈\|검수자 모듈\|검수 모듈\|인스펙터 모듈" docs/*.ko.md README.ko.md | sort | uniq -c` and `grep -n "Records place 대화\|기록 자리 대화\|기록 자리의 대화" docs/design.ko.md` at `3c1906d0`
```

Why it matters: the first command printed "검사 모듈" once, in `docs/design.ko.md`, against "검수자 모듈" 3 times in `docs/architecture.ko.md`, 11 in `docs/iadd.ko.md`, 6 in `docs/product.ko.md` and 4 in `docs/roadmap.ko.md`, and this work's own `## Rule changes` writes "검수자 모듈" into `docs/iadd.ko.md`. In `docs/design.ko.md` itself, "검사" is the check, as in the row "저장소 줄의 검사 표시" at line 457, so "검사 모듈" reads as a module of the check, which is another thing. The second command printed line 457, which calls the records place's dialog "기록 자리의 대화 상자", and line 481, this work's row, which calls it "Records place 대화 상자", a name no label of the window carries. An agent that draws the next form from the Korean edition reads two names for one thing in each case. No command reads the Korean edition (`gaps.md` *Not verified*), so the round read it whole against the English row and found its content the same.

```diff
- …리뷰 회차의 지적과 체인의 단계, 저장소의 공유 워크플로 대화 상자가 나열하는 워크플로나 검사 모듈
+ …리뷰 회차의 지적과 체인의 단계, 저장소의 공유 워크플로 대화 상자가 나열하는 워크플로나 검수자 모듈
- | 저장소의 공유 워크플로 대화 상자 | Records place 대화 상자와 같은 너비의 대화 상자 형태이고,
+ | 저장소의 공유 워크플로 대화 상자 | 기록 자리의 대화 상자와 같은 너비의 대화 상자 형태이고,
```

```iadd
verdict: fixed 94f85257
answer: Line 461 names the listed kind "검수자 모듈", and line 481 the records place's dialog "기록 자리의 대화 상자". The class is each name the Korean edition gives this dialog's things against the terms of the other Korean documents: the dialog itself stood as "공유 워크플로 대화 상자" at lines 70, 461 and 481, and line 541 named it the same way, where `docs/iadd.ko.md` names the thing "나눠 쓰는 워크플로", so all four now read "나눠 쓰는 워크플로". The finding's commands at `18c14925`: `grep -o "검사 모듈\|검수자 모듈\|검수 모듈\|인스펙터 모듈" docs/*.ko.md README.ko.md | sort | uniq -c` prints "검수자 모듈" 3 times in `docs/architecture.ko.md`, once in `docs/design.ko.md`, 11 times in `docs/iadd.ko.md`, 6 in `docs/product.ko.md` and 4 in `docs/roadmap.ko.md`, and "검사 모듈" nowhere; `grep -n "Records place 대화\|기록 자리 대화\|기록 자리의 대화" docs/design.ko.md` prints lines 457, 481 and 541, each "기록 자리의 대화 상자", and "Records place 대화" nowhere; `grep -c "공유 워크플로" docs/design.ko.md` prints 0. The runs of the pass, for findings 1 to 5: `pnpm run typecheck` in `apps/desktop` exited 0 at `18c14925`. `node apps/desktop/scripts/tests-reading.mjs` over the 12 paths the pass changed named 84 files, run as `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <the 84>` in `apps/desktop` at `5066e1f3`: exit 0, 82 files passed and 2 skipped, 1,273 cases passed and 7 skipped. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/source-reads.ts apps/desktop/test/daemon-adoptions.test.ts apps/desktop/test/source-reads.test.ts`, the paths changed after that run, named 72 files, run the same way at `18c14925`: exit 0, 71 files passed and 1 skipped, 1,128 cases passed and 6 skipped. Both sets hold `apps/desktop/test/adoptions-dialog.test.ts`, phase 2's run on the real path in its *Verified by* cell, which passed in each. `role-session.test.ts` skipped in both for want of a logged-in `claude`, whose run the open row of `gaps.md` gives the owner, and `screenshots.test.ts` skipped outside the screenshot run, which finding 3's close says why the pass did not take. Each run named four files past the pty layer's budget, none of them this branch's: `chain-pull-request`, `chain-inspection`, `chain-judgments` and `chain-start`, and the first run named `daemon-word` too, at 60.9 s. The broad gate is the orchestrator's, after the rounds, as its open row of `gaps.md` states. The read of the range: `agentic range agentory/threads/1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated --from 97d6c65d --out <scratch>/range-final.txt --fix-pass` at `18c14925` wrote 1,630 lines, read with the Read tool from line 1 to line 1521 and with `sed -n '1522,1630p'` for the lines past it; `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md` hold no hunk of the range, and `gaps.md` and `changelog.md` were read whole at HEAD. `grep -n -E "cat-file|textContent|Promise\.all|heldAs|symbolic|link|\.git\.git|trimmed|one git|each file" trail/phases/*.md frame/*.md` in the work item's directory printed no sentence the pass made false of HEAD. The read found nothing the pass then changed.
```

## Confirmations

What matched: *Scope* items 1 to 5 each stand in the module the frame placed them in, and the other files the diff touches gain wiring alone: the handler rows (`daemon-handlers.ts:93-96`), the subject's construction and its close (`daemon.ts:464`, `daemon.ts:736`), the two loaders' calls of `withoutSource` (`workflow-repository.ts:123`, `inspector-repository.ts:68`), the renderer's three handlers and its `readAgain` (`renderer.ts:280`, `renderer.ts:629-637`), and `codeNodes` taken out of `withCode` in `shared.ts:151-166`, which the inspection sheet keeps calling. `differsAt` stands in `adoption.ts:225-228`, where the fold of *Scope* item 3 placed it. Read.

What matched: H1, H2 (but for finding 4), H3, H4 and H5 against the code, word for word: `sourceOf` refuses a `source` that is no object, a third key, a missing one, a `repository` outside the stated form and a `commit` that is not 40 or 64 lower-case hex characters, each naming the file and the key (`copy-source.ts:131-139`); `copyText` sets `source` in place or last (`copy-source.ts:185-197`); `planOf` writes each file of the source's folder byte for byte with its mode and removes each file of the copy's folder the source no longer holds (`adoption.ts:195-209`); `copyStateOf` compares the source's tree at the copy's commit with the tree at its `HEAD` at the copy's file and folder alone (`adoption.ts:238-244`). Read.

What matched: acceptance rows 1 to 14 each have a case that holds them, named by the row in its title, in `copy-source.test.ts`, `source-reads.test.ts`, `adoption.test.ts`, `daemon-adoptions.test.ts`, `view-adoptions.test.ts` and `adoptions-dialog.test.ts`, and phase 2's run on the real path is `adoptions-dialog.test.ts` on a `file://` source, which passed in this round's run. The run of a source on GitHub over `https://` is `frame/questions.md` Q1 and its `gaps.md` row, which name the owner, so the open row is no finding. Phase 1 claimed that `subjectOf` writes "chore: adopt the workflow `<name>` from `<address>`" with backticks; `adoption.ts:213-214` writes no backtick, which the shot of the plan shows, and a commit subject holds none elsewhere in the repository, so the code is right and the phase record's sentence is not one a later step acts on. Executed and read.

What matched: acceptance row 15 and *Scope* item 17. All 18 shots under `screenshots/` were opened, the 11 phase 3 did not open among them. In every theme "List", "Adopt…" and "Update…" stand with `--control` and `--control-edge` (the page's `.quiet`, `index.html:79` and `index.html:84`); a rule stands between entries in both appearances of Register and none in Night watch or Desk, as each theme's `--line-edge` gives it; every name, commit, path and address the view backticks stands in the fixed-width face with no backtick; the plan's removed line is struck through and its added line marked `+`, in a box that scrolls. The English row of `docs/design.md` *Components and their states* states each of these, the three parts in their order, the plan in place of them, the foot and the five states in which the main button is disabled, and each matches `adoptions.ts`, `view/adoptions.ts`, `index.html:671-686` and the shots. The Korean row says the same, part for part, but for the two names of finding 5. The *Tokens* bullet and the screenshot section's list match in both editions. Read.

What matched: `themes.test.ts` holds `--added` and `--removed` on `--ground-raised` (`themes.test.ts:234-235`). Phase 3 reported that no mutant could show the entry red. A probe set Night watch's dark `--added` to `#808080`, which stands over 4.5 to 1 on `--ground` and under it on `--ground-raised`: the case of words at 4.5 to 1 failed on "night-watch dark --added on --ground-raised: 4.31 to 1" and on no other pair, so the entry can fail and pins its guard. Phase 3's sentence that no mutant of a source file shows it red is wrong, and stands in a record no later step acts on. Executed (`## Probes`).

What matched: phase 3's write of both editions of `docs/design.md` stands on the `chosen` row of `frame/plan.md` *Alternatives considered* that gives phase 3 those rows, and on `docs/design.md` principle 8, which has the pull request that draws a form write its row; the fold `1b0281c5` put the rows in *Scope* item 17, which phase 3's *Delivers* cell names. The write follows a fixed decision of the frame, so it grounds no finding. Read.

What matched: the two clashes phase 3 met with page-wide rules are fixed inside the dialog's own selectors: `#adoptions-dialog .shared .detail` sets `display: block` over the page's column (`index.html:678`), and `#adoptions-plan-files .path` sets `white-space: normal` over the page's cut line (`index.html:685`), and neither changes the page's rule for another view. Read.

What matched: the commit, its stamp and its cleanup in `daemon-adoptions.ts:244-306` copy the shape of `records-place.ts#setUpRecords` rather than share a module with it. The frame leaves the placement to the build, and `records-place.ts` stands in no phase of this frame while #768 and #352 change files beside it, so the round judges the copy as code and opens no finding on it: the two copies hold the same three steps of cleanup, and a later change to one is owed to the other. Read.

What matched: the `from` values of `frame/design.md` `## Rule changes` each stand in their file at `3c1906d0` and at `origin/release/v0.4.0`, as the settle will look for them. Executed (`git show <ref>:<file> | grep -F` for each of the 12).

One subject: `apps/desktop/src/daemon/daemon.ts` grew from 862 to 871 lines with the adoptions subject's construction, its row in the handler table and the close's wait on `SourceReads`, which is the wiring of one more subject into the daemon's root, the subject the file holds.

One subject: `apps/desktop/src/renderer/index.html` grew from 1,402 to 1,459 lines with the markup and the style of the new dialog, which is the window's page, the subject `scripts/file-sizes.mjs` lists it under in `EXCEPTIONS`.

The suite is `unverified` as a whole in this round: the broad gate is the orchestrator's, after the rounds, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives it, then its runs on the real path and the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A read of a source on GitHub over `https://`, and the whole flow of adopt, newer version and update on a build of this branch | `frame/questions.md` Q1, `gaps.md` *Not verified* | the owner |
| The 6 cases of `role-session.test.ts`, which skipped in this round's run for want of a logged-in `claude` | `apps/desktop/test/role-session.test.ts` | the owner |
| The screenshot run itself: the round opened the 18 committed shots and did not run `pnpm run screenshots` again | `agentory/threads/1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated/screenshots/` | the orchestrator, at the merge of the base where it touches the screenshot inputs |
| The merge of `origin/release/v0.4.0`, whose trial merge conflicts in `inspector-repository.ts` and four screenshot test files | `apps/desktop/src/daemon/inspector-repository.ts` | the round that reads that merge |
| The broad gate | the whole tree | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs` over the 89 files `node apps/desktop/scripts/tests-reading.mjs` names for the 31 paths the branch changes, in `apps/desktop` at `3c1906d0` | exit 0: 87 files passed and 2 skipped, 1,334 cases passed and 7 skipped. `screenshots.test.ts` skips outside the screenshot run and `role-session.test.ts` without a logged-in `claude`. The run named four files past their layer's budget, none of them this branch's: `chain-pull-request`, `chain-inspection`, `chain-judgments` and `chain-start`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0; named `apps/desktop/src/daemon/daemon.ts` (871 lines, 862 at the merge base) and `apps/desktop/src/renderer/index.html` (1,459, 1,402 at the merge base) |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_symlink.test.ts`, in `apps/desktop` of a clone at `3c1906d0` under the round's scratch directory, once. Its first case adopts the module `m` of a `file://` source, commits a link at `agentory/inspectors/m/guide.md` to a file in another temporary folder, commits a newer guide in the source, plans the update and commits it. Its second case commits `agentory/inspectors/m` as a link to an empty temporary folder and adopts `m` | First case: the plan listed `change agentory/inspectors/m.json` and `change agentory/inspectors/m/guide.md` with `before` null and was not blocked; `adopt` was answered `done`; the outside file held "# Guide of m, newer"; the log held "chore: update the inspector module m from …". Second case: the plan listed `add` for both paths and was not blocked; `adopt` was refused with "fatal: pathspec 'agentory/inspectors/m/guide.md' is beyond a symbolic link"; the outside folder was empty afterwards. Exit 0, 2 cases. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/themes.test.ts`, in the same clone with Night watch's dark `--added` set to `#808080` in `apps/desktop/src/renderer/themes.css`, once | Exit 1. The case of words at 4.5 to 1 failed on "night-watch dark --added on --ground-raised: 4.31 to 1" alone; the case that holds both editions' token tables failed on the changed value, as it must. |
