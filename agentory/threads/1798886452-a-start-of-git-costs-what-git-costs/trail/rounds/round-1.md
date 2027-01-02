# Review round 1: 1798886452-a-start-of-git-costs-what-git-costs

```aicd
target: ffdecd2b4840e31c29f8b7b1f1e547eee36831b7 against origin/release/next
```

In this record `<scratch>` is this round's scratch folder. The base is 23cbe4525. "The base's walk" is its code, built beside the target and asked the same question after each change, since it walks anew every time.

## Findings

### 1. On a disk that writes coarse times, a link put in the place of another right after a start is not seen, by any later start

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/path-ways.ts:72`, `apps/desktop/src/daemon/path-ways.ts:90`, `apps/desktop/src/daemon/path-ways.ts:53`, `apps/desktop/src/daemon/path-ways.ts:153`, `apps/desktop/test/path-ways.test.ts:146`
evidence: executed `node <scratch>/probe/test_tmp_last.mjs` over the built module on HFS+, FAT, exFAT and APFS disk images, and `node scripts/test-in-electron.mjs test/path-ways.test.ts -t "times far apart"` with the case below, red at the target in both orders
```

Why it matters: the issue's second *Done when* item and the second point of `frame/plan.md` *What may not change* say that a start sees a `git`, or a link in a folder of `PATH`, that changed between two starts. On HFS+ and FAT it does not, where the change comes within the same tick of the disk's clock as the thing it replaces.

On a disk of another kind than that of `/`, each thing asked for is looked at itself, and it counts as what it was where its disk and its change time are the same (`path-ways.ts:72` and `:176`). HFS+ writes change times in whole seconds and FAT in steps of 2 s. So a second link in the place of the first carries the same time, and so does the folder that holds it. The 2 s of `SETTLED_MS` guard a folder on the kind of disk `/` stands on. Nothing guards the things looked at on other disks.

What the probe did: make the link `git` in a folder of `PATH`, start, then run `ln -sf` with a link into a linked worktree, and start again.

| Disk | Time between the first link and `ln -sf` | Starts at once, and up to 9.5 s later | The base's walk |
|---|---|---|---|
| HFS+ | 0, 300 and 700 ms | each keeps the folder | leaves the folder out |
| FAT | 300 and 1500 ms | each keeps the folder | leaves the folder out |
| exFAT | 300 and 1500 ms | each leaves it out | the same |
| APFS | 0, 300 and 700 ms | each leaves it out | the same |

The answer then stays wrong until something else on the ways changes or the daemon ends. In that time `git` is found through a link that leads into a worktree, whose file a session writes. The opposite order leaves a folder out whose `git` was put right, and every program in it with it. At the base each next start was right.

How a person comes to it: their tools stand on an HFS+ or a FAT disk, and a tool writes a link twice within a second or two, as an unlink and a link of two versions does, with a start of Owlery's between. That is rare. A session cannot bring it about, since it writes nothing outside its worktree. It is `must` because the item of the issue names a link that changes between two starts with no exception, no record names this one, and the base held it.

The inode's number does not mend it: on FAT the second link had the first one's number. What mends it is the rule the file already has for a folder. An answer that stands on a thing too young to tell a second change by is not kept. On these disks a start then walks anew for up to 2 s after a change, and uses the kept answer after that.

With this change the probe gave the base's answer on HFS+ and on FAT at each start, and every case of `path-ways.test.ts` passed, the new one among them. `worktree-starts.test.ts` was not run with it.

What states the old fact: the comment at `path-ways.ts:53` and the second point of the comment at `:153` to `:157`, which the diff rewrites. `changelog.md` says "the next start sees it", which is true once this is mended. The list was made by reading the texts the branch wrote and by `git grep -n -i "change time\|ctime\|same time\|second change\|next start sees" ffdecd2b4`, so it is a sample.

```diff
--- a/apps/desktop/src/daemon/path-ways.ts
+++ b/apps/desktop/src/daemon/path-ways.ts
@@
-/** What was looked at once: null where nothing stood, and otherwise the disk it stood on and its time there. Another thing in its place has one or the other of its own, or the folder that holds it a new time. */
+/** What was looked at once: null where nothing stood, and otherwise the disk it stood on and its time there. Another thing in its place has one or the other of its own, or the folder that holds it a new time, but where a disk that writes times far apart gives both one time. No answer is kept that such a second change could follow (`isYoung`). */
 type Stood = Pick<BigIntStats, "dev" | "ctimeNs"> | null;
@@
 function* entryAt(path: string, tells: boolean, reading: Reading): Steps<{ is: Entry; look: Look }> {
+  const now = Date.now();
   const [look] = yield* take(looksAt([path]));
@@
   if (!tells) reading.stood.set(path, look && { dev: look.dev, ctimeNs: look.ctimeNs });
+  if (!tells && look && isYoung(look, now)) reading.whole = false;
   return { is: look === null ? "nothing" : link !== null ? { link } : look.isDirectory() ? "folder" : "other", look };
 }
 
 /** How long a folder has to have stood as it is before what it is says what it holds. */
 const SETTLED_MS = 2000;
 
+/** Whether a thing was written so short a time before it was read that a second change can carry the same time. FAT writes its times 2 s apart, and HFS+ 1 s. */
+const isYoung = ({ ctimeNs }: BigIntStats, now: number): boolean => now - Number(ctimeNs / 1_000_000n) <= SETTLED_MS;
+
@@
-  const tells = now - Number(ctimeNs / 1_000_000n) > SETTLED_MS && (yield* take(kind));
+  const [young, ofRoot] = [isYoung(look, now), yield* take(kind)];
+  if (young && !ofRoot) reading.whole = false;
+  const tells = !young && ofRoot;
   reading.stood.set(path, { dev, ctimeNs });
@@
  *   disk of another kind than that of `/`, such as one of a network or a FAT
  *   stick; and one that was written less than `SETTLED_MS` before it was read,
  *   since a second change can carry the same time.
  *
- * Where the system did not say what stands at a path, the ways are not kept.
+ * Where the system did not say what stands at a path, the ways are not kept,
+ * nor where such a thing was itself written less than `SETTLED_MS` before.
--- a/apps/desktop/test/path-ways.test.ts
+++ b/apps/desktop/test/path-ways.test.ts
@@ (above the case "a start sees what comes into `/`")
+it.each(WAYS)("a start sees a link put in the place of another within one time of a disk that writes times far apart, %s and then %s", async (first, then) => {
+  const on = scene();
+  const place = join(on.bin, "git");
+  symlinkSync("/usr/bin/git", place);
+  disk.kinds.set(on.bin, -1);
+  const ctimeNs = BigInt(Date.now()) * 1_000_000n;
+  for (const path of [on.bin, place]) says(path, { dev: 99n, ctimeNs });
+  expect((await settled(on, on.bin, first))[0]).toBe(given(on.bin));
+  rmSync(place);
+  symlinkSync(on.leads, place);
+  expect(await READS[then](on, on.bin)).toBe("/usr/bin");
+});
```

```aicd
verdict: fixed 96df9be18
answer: The round's fix was not taken, since a disk whose clock runs behind would still keep an old answer under it. In its place no way through a disk of another kind than that of `/` is kept, so a start walks it anew whatever times the disk writes, a network's among them. Ways are now kept one by one: a folder the daemon may not open, one written less than 2 s before and one on such a disk are each walked at every start, and the other folders of `PATH` are kept beside them. So no answer stands on a refused look, and neither an ACL nor a privacy refusal of macOS needs to be judged by a time. 70acb2028 mends two faults of 96df9be18 found by reading the unit whole: the walk of one way noted a shared folder anew and so hid a change from a kept way, and a program asked for in `/` itself was not noted. What the replaced lines handled, and the case of `path-ways.test.ts` that holds each: a folder whose time speaks for what it holds, "a start sees %s since the one before"; a thing asked for in `/`, a refused look and a refused folder, "a start sees what comes into `/`, whose time says nothing of it, and what the system did not say"; a folder of another kind of disk, a young one and a disk put over another, "a start sees a link made %s". Dropped: comparing a thing on another kind of disk by its time, which is the defect, and comparing the things in a young folder, since a walk of it for 2 s says the same. New cases: "a start sees a link put in the place of another within one time of a disk that writes times far apart" and the same for "the program that a link in a folder leads to", both red at ffdecd2b4 in both orders by `agentic red`; "a start walks a folder of `PATH` it cannot tell of alone, and keeps one that was young once it is not"; "a start sees what was changed in a folder of a kept way while the one before it walked another way through that folder", red at 319dba9e1, where the link is made at the second look at the folder, after the look that kept the way. Mutants: 21 at 96df9be18 with 4 survivors (the folder above not told, a refused look told, the way below a program not told, the old notes left out), each red at 319dba9e1 with the cases added there, and 19 of 19 red at 70acb2028. Runs at 70acb2028: HFS+ and FAT images with the link replaced after 0, 300, 700 and 1500 ms, each next start right, where 9f14732d4 kept the old answer; 6,000 random changes with an HFS+ folder and shut folders in `PATH`, 0 differences from the walk of aac61198d; a hung folder holds 1 look at the first and at a later start. Cost in ms of CPU, five pairs each, aac61198d against the fix: with 47 folders 3.69 to 4.59 against 0.76 to 0.99 at a load of 5 to 6 (319dba9e1), and 4.68 to 4.88 against 0.97 to 1.05 at a load near 30 (70acb2028); with two folders 0.39 to 0.49 against 0.16 to 0.19, and 0.95 to 0.99 against 0.30 to 0.33. With a shut folder beside the 47: 3.84 before, 3.21 at 9f14732d4, 1.12 at 319dba9e1. Sentences of `trail/phases/phase-1.md` that the fix made false of HEAD: "Each thing asked for in these is looked at itself at every start", which now holds for `/` alone, the others being walked; and the ratios 4.0 to 4.5 and 1.5 to 1.9, which are 3.1 to 5.2 and 1.0 to 2.4 over all pairs. The round's `git grep`, run again at 827326328, prints no sentence of the old fact outside this record. `gaps.md` names the union mount, and the nit's note stands in the phase row's *Verified by*, since a Status cell holds a commit alone. Cases that drive another program: none in `apps/desktop/test/path-ways.test.ts`
```

## Confirmations

What matched: does the change do what the issue asks. Its second *Done when* item holds on APFS, in these cases: a link, a folder or a program made, removed, renamed over another or swapped, on the way to a folder and in one; a `.git` made, removed and rewritten; a folder shut and opened by its mode; each asked at once and waited for; a worktree's own files changed; and a disk put over a folder of `PATH`, taken away and replaced by another one of the same device number. It does not hold on HFS+ and FAT (finding 1). The third item holds by the case "a disk that does not answer holds one look of a start", and by reading `turnsOf` and `thereAt`: a path below a folder that has not answered waits for it. The first item is not met, which is known. `frame/plan.md` *Judgments of the run*, `gaps.md` *Not done* and the phase record each say so, and say that the issue stays open. `changelog.md` says "about four times what it takes with two folders" and claims no bound.

What matched: does what worked before still work. The target and the base's walk gave the same environment and the same `standsAt` in 10,400 rounds on APFS, of which about 3,700 changed the tree, with a start after each. They did so too in 750 rounds where three starts read while three more changes came and one read with no turn of the event loop. About half of the asks were answered by a kept way, and two thirds or more in the second run. One difference is known and harms nothing: for a folder of `PATH` written as `a/../b`, where `a` does not stand and `b` is a linked worktree, the base gave the main checkout's place and the target leaves the entry as it is. The system finds nothing by that entry, and a start after `a` is made reads it anew.

What matched: can one start see another's half. Each reading has its own `asked`, `disks` and `stood` (`path-ways.ts:217`). What is stored carries the time each folder had before its entries were read. So a walk that began before a change, or one stored late over a newer one, fails the next start's look and is walked anew. The race run above holds both orders.

What matched: what is not looked at with the ways. What a `.git` file or a `commondir` holds is read at each start (`worktree-starts.ts:98`), and so are the main checkouts Owlery keeps (`checkoutOf`). The key holds the full paths after `folderNamed`, so a relative, an empty and a doubled entry and `GIT_EXEC_PATH` are in it, and it holds the names asked for. Each part of the key taken out fails a case.

What matched: do the tests protect the change. Seven breaks that no claim of the build holds were run, and each failed a case (*Probes*). The cases of #2201 in `worktree-starts.test.ts` hold the rule at a first start, and `path-ways.test.ts` holds it at a second one, in both directions of a change.

What matched: memory. 255 worktrees hold about 1 MiB of kept ways, and one `PATH` of 48 folders about 0.2 MiB. The most the 256 answers came to was 13 MiB, where each of 256 folders has a whole `PATH` of its own. That takes a relative entry of `PATH` and as many main checkouts, since `from` is the main checkout for a linked worktree.

What matched: the two commands of `CLAUDE.md` *Review*. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case needs a word here. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

What matched: both editions of `docs/architecture.md` change the same `check:` line in the same way.

Cases that drive another program: none in `apps/desktop/test/path-ways.test.ts` and `apps/desktop/test/worktree-starts.test.ts`. Their changed cases run `git` to its end before the next read, and call the daemon's functions in the case's own process.

## Nits

| What differs | Location |
|---|---|
| The phase's row says it delivers a start with 48 folders at no more than twice the CPU of one with two, and its status names the commit. A row of *Judgments of the run* says the bound is not met | `agentory/threads/1798886452-a-start-of-git-costs-what-git-costs/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| A folder on a network disk. None stood on this Mac. By reading, a server that writes fine times is seen as APFS is, and one that writes coarse times is finding 1. With finding 1 mended, a server whose clock runs more than 2 s behind this Mac's and that writes coarse times could still keep an old answer | `apps/desktop/src/daemon/path-ways.ts:72` | the orchestrator |
| The clock of the Mac set back. It needs an administrator, so it was read and not run: a folder whose time lies ahead counts as not settled, and a later change would have to carry the old time to the nanosecond | `apps/desktop/src/daemon/path-ways.ts:90` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck are unverified. No run of this round took them, and `gaps.md` row 1 says so | `agentory/threads/1798886452-a-start-of-git-costs-what-git-costs/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/probe/test_tmp_last.mjs` on disk images of HFS+, FAT, exFAT and APFS | The table of finding 1. HFS+ and FAT kept the old answer at each later start, and exFAT and APFS did not. With the change of finding 1, HFS+ and FAT gave the base's answer at each start |
| `node <scratch>/probe/test_tmp_disks.mjs`, six changes of a folder right after a start, 20 times each | On HFS+ each change of a link or a program was missed by the next start in 20 of 20. On FAT 18 to 20 of 20 |
| `node <scratch>/probe/test_tmp_fuzz.mjs`, random changes on APFS with one start after each, compared with the base's walk | 0 differences in 10,400 rounds, with the clock an hour ahead so that each folder counts as settled, and as it is |
| `node <scratch>/probe/test_tmp_dots.mjs`, `PATH` entries written with `..` after a part that is missing, a file, a folder, a shut folder or a link, compared with the base's walk | The same, but where the part does not stand or is a link to itself and the end is a linked worktree. `git` by such an entry ended in `ENOENT` and `ELOOP` |
| `node <scratch>/probe/test_tmp_fuzz_race.mjs`, changes made while three starts read | 0 differences in 750 rounds |
| `python3 -I <scratch>/probe/test_tmp_sys.py`, ways to change a folder of APFS without its time | Two entries swapped in one call, within a folder and between two, moved the time. So did a hard link. A link's text could not be written in place, and the change time could not be set back. 4,000 changes carried 4,000 times |
| `node <scratch>/probe/test_tmp_mount.mjs`, a disk image put over a folder of `PATH`, taken away, and another put there | Each start gave the base's answer, also where two images had the same device number |
| `python3 -I <scratch>/probe/test_tmp_union.py`, an APFS image mounted as a union over a folder | A link made in the covered folder shows through the mount, and the mount's own time stays. So a kept answer would miss it. The covered folder can be reached only by a program that had it open before the mount |
| `node <scratch>/probe/test_tmp_cost.mjs`, 200 starts, in plain Node, at a load above 20 | At the base 1.2 to 1.7 ms of CPU with two folders and 11.7 to 12.3 ms with 48. At the target 0.4 to 0.5 ms and 1.9 to 2.3 ms. With a folder above them changed before each start, 10.7 to 12.7 ms at the target. With one folder of `PATH` below a folder the process may not open, 9.5 to 10.1 ms at the target and 11.5 to 12.3 ms at the base |
| `node --expose-gc <scratch>/probe/test_tmp_memory.mjs` | 1,058 KiB for 255 worktrees, 224 KiB for one `PATH` of 48 folders, 13.1 MiB for 256 such `PATH`s |
| `agentic mutate src/daemon/path-ways.ts` with five breaks, over `path-ways.test.ts` and `worktree-starts.test.ts` | 5 red. The names out of the key: "has a folder outside left out that holds a `git` which is a link into one". The paths out of it: "a folder replaced by a link". An entry's look not noted: "a link made in a folder on a disk of another kind". A refusal read as nothing, waited for and at once: "what comes into `/`, whose time says nothing of it, and what a folder did not say" |
| `agentic mutate src/daemon/worktree-starts.ts` with two breaks, over the same files | The place in the main checkout not asked for its programs: red. A `.git` that is itself a link read as none: survived there, and red over `git-programs.test.ts` "is the same where a link to the worktree's git directory stands in the place of its `.git` file" |
