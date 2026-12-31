# Inspection: 1798667263-a-persons-act-holds-while-owlery-works

This inspection covers phase 1 alone, issue #2194. `<clone>` is a clone of the inspector's own at 6c04aa7a9, or at b54eb4a42 where a row says so. The first is the code the first block audited and the second the code the newest block audits. From the one to the other this work item changed two comments and lines 697 and 700 of both editions of `docs/architecture.md`. `<run>` is `node scripts/test-in-electron.mjs` in `<clone>/apps/desktop`. `<base>` is d609daf30cdc376f3cd22cfff0a48ba0ac04e94b.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of a removal during a release's close fail with the sources of the base | `trail/phases/phase-1.md`, the paragraph "Seen red against the base" | `<run> test/daemon-release-removal.test.ts -t 'S1\|S2'`, with `apps/desktop/src` as `<base>` holds it | Holds: 5 failed. In the case of a removal that waits for its turn, GitHub was asked for a merge after the press |
| The close's writes ask whether a removal has begun | `trail/phases/phase-1.md`, the first pair of `m close` | `<run> test/daemon-release-removal.test.ts -t S6`, with the look at the removal taken out of `daemon-release-close.ts#lookOver` | Holds: "opens no pull request of the release" failed, since the pull request was opened |
| A merge, a settle's merge and a tag are each noted while they run, and none starts after the press | `trail/phases/phase-1.md`, the pairs of `m close` on `begins` | At b54eb4a42: `<run> test/daemon-release-removal.test.ts -t 'S1\|S2\|S3'`, with `begins` of the three writes in `daemon-release-close.ts` replaced by one that always goes | Holds: 9 failed. After the press the release was merged and tagged, and no removal was refused |
| round-2#1: the rule on a release's close cites the rule on a removal by the words that rule opens with | `trail/rounds/round-2.md` finding 1 | `git show b343ba81a`, and `docs/architecture.md:697` read against `docs/architecture.md:700` | Holds: line 697 cites "Owlery opens, settles, merges and tags no release", and line 700 opens so |
| The first clause of a small change: what the fix of round-2#1 changed is held by a case | `trail/rounds/round-2.md` finding 1 | `git show --stat b343ba81a` | Holds: one citation of a document changed, and no behaviour |
| The second clause: the fix of round-2#1 needs no verifying round | `trail/rounds/round-2.md` finding 1 | `git show b343ba81a` | Holds: the words of the citation alone changed |
| Right before each write of the close the daemon looks at what it holds and awaits nothing before the start, except for a merge, and for the making and push of the tag as one write, each looked at once and noted until it ends | `docs/architecture.md:697`, `docs/architecture.md:700` | At b54eb4a42: `<run> test/zz-probe.test.ts -t PROBE`, a case on the world of `daemon-release-removal.test.ts`: the person's signing program holds the tag, the person turns on the setting that settles releases, and the program then ends. `apps/desktop/src/daemon/release-merge.ts:123` and `apps/desktop/src/daemon/github.ts:183` for the merges | Holds: the daemon looked once, before it made the tag, and pushed it once it was signed. A merge's `gh` starts after git's configuration is read. Both editions say so |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Owlery neither merges nor tags a release of a repository the person has removed | `apps/desktop/src/daemon/daemon-release-close.ts#lookOver`, `apps/desktop/src/daemon/release-merge.ts:123`, `apps/desktop/src/daemon/release-close-github.ts:237` | Holds: both ask right before the act, and a repository that is gone or whose removal has begun gets neither |
| The removal lands in the seconds GitHub answers, or in the minutes the merge waits for its turn | `apps/desktop/src/daemon/daemon-repositories.ts#removeRepository`, `apps/desktop/src/daemon/release-removal.ts#ReleaseRemovals` | Holds: the hold begins at the press, before the removal waits for its own turn. A removal pressed during the merge or the tag is refused and removes nothing |
| The look also asks whether the store still holds the repository | `apps/desktop/src/daemon/daemon-wiring-work-items.ts:114`, `apps/desktop/src/daemon/release-removal.ts#stands` | Holds |

## Notes

No note.

```aicd
target: c8012e134a6c26182b4b08b41af8704e0b59c054 against d609daf30cdc376f3cd22cfff0a48ba0ac04e94b
confirms: round-2#1
Verdict: withheld reason: `docs/architecture.md:700` and `docs/architecture.ko.md:700`, sentences of this diff, say that the daemon looks right before it starts the git or the `gh` of a write for a release and awaits nothing between the look and the start, for each write to the remote or to GitHub of the settle and the close, and line 697 of both says that right before each other write of the close it looks once more and does not start it where the person turned the settle setting; the code does not do so for the tag and the merges: `release-close-github.ts#tagRelease` looks once before it makes the tag, waits up to five minutes for the person's signature and then pushes without a further look, so a tag was pushed after the person had turned that setting during the signature, and `release-merge.ts#delegatedMerge` looks before `github.ts#runProcess` awaits the read of git's configuration; the note kept from the look to the end is what keeps a removal out there, so the code may stand, and the sentences are to name that exception
```

```aicd
target: bb4052b1f6c93d35e981273a2cc1cde436fd7c4b against ae2677538994053b57f936d803ceeafbc6b9350e
Verdict: cleared
```
