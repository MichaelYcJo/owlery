# Review round 57: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 1a070ab0e, fixes f83c29cc2..1a070ab0e
```

This is a verifying round over the repair of where a folder ends beside a word of another script, bc3f01197 to c3d7d79b5, and the merge of `release/next` at 5aa08ea11. The inspector found the defect ahead of its verdict, so no finding of a round stands behind the repair, and round 56 left none to confirm. Every home named here is made up, `/Users/ada.b` in the probes.

## Findings

None.

## Confirmations

What matched: no common sentence of Korean, Japanese or English that the probe tried lets the account's name out. Right after the home it tried particles, words and signs of Korean and Japanese, the same in decomposed letters, Cyrillic, Arabic and Thai, an emoji and a superscript, and the signs of an English sentence. Right before it, it tried a word of each script, a word that begins in Latin letters or a digit, and the opening and closing signs. What still keeps the name is rare, and each reads like a name: `/Users/ada.b--and`, a full-width or Arabic digit or a full-width Latin letter right after the home, `/Users/ada.b+/Users/x`, `은_/Users/ada.b/x`, a word that ends in a digit, as in `파일1/Users/ada.b/x`, and a word that ends in a mark, as in Thai `ที่` or a decomposed `が`.

What matched: the rule harms no text it kept before but those `gaps.md` names and the nit below. `/Users/ada.bc`, `/Users/ada.bé` in one sign or in two, `/Users/ada.b2`, `/Users/ada.b-old` and `/Users/ada.b_/x` stay another folder's. An address with a path of another script before the home stays, as `https://a.com/한글/Users/ada.b/x` does.

What matched: a second pass changes nothing. Of 400,000 made-up texts with homes, both checkouts, words of Korean, Japanese and Thai, marks and signs, none changed at a second pass, and none held a home that the rule of round 56's target met and this one leaves. Of 300,000 texts made to close up into another folder's path, none changed either. Texts of about 1 MB took 54 ms at most.

What matched: the worktree and the main checkout keep their old end. `/Volumes/code/app백업/a` and `/Volumes/code/app에서` stay whole, and a checkout in the home gives the home alone, as in `~/trees/owlery/greet는`. A file in one that a word follows is still written from the top. A word of another script right before a checkout no longer leaves a `/` in front of the path, so `は/Volumes/code/app/src/a.ts:3` gives `はsrc/a.ts:3`, where it gave `は/src/a.ts:3`, a place at the top of the disk.

What matched: the sentences on this in both editions of `docs/architecture.md` are true and say the same, and so are the three of the changelog's section, but for the nit below. The comments of `ENDS` and `CHECKOUT_ENDS` say what the code does. The comment of `begins` does not name a disk as the nit below has it, which costs a reader of the code nothing but that case.

What matched: the joined records hold. `frame/design.md` has each row of *Rule changes* once, with the base's words on a crafter's commands and this part's on a commit of records. `gaps.md` has rows 13 and 14 open for the broad run, and its lists stand under the headings of phases 1, 2, 3, 7, 8 and 11. The changelog has five sections in one form. *Judgments of the run* has one title row, and its rows say how the parts stand together. `pr.md` and `routing.md` name phases 8 and 11, #2163 and #2075. No conflict mark is left, and the two sides share only the two documents with their Korean editions and `index.html`, which hold what each side wrote.

Cases that drive another program: none in `apps/desktop/test/machine-paths.test.ts`: functions on a text; the other test files of the range came with the merge and were read at the base's own pull request

One subject: `apps/desktop/src/renderer/index.html` is the window's page with its styles, as round 54 found.

One subject: `apps/desktop/test/build-stages.test.ts` its cases are all over the build's stage and its record's commit, as round 51 found.

One subject: `apps/desktop/test/cut-commit.test.ts` its cases are all over how a kept commit is finished or taken back, as round 51 found.

One subject: `apps/desktop/test/role-bundle-review.test.ts` its cases are all over the sentences the reviewing roles are given, as round 52 found.

One subject: `apps/desktop/test/screenshots-views.ts` is how the screenshot run shows each of its views, as round 54 found.

The command `case-candidates.mjs --new origin/release/next` printed nine lines. Eight stand as round 56 has them. The ninth, `paired bodies` for `apps/desktop/test/machine-paths.test.ts:119` and `:124`, stands: one holds a home at the disk's top, the other a home whose own name ends in Korean, and a break of the folder's end turns the second red alone.

## Nits

| What differs | Location |
|---|---|
| The exception is given as a disk whose name ends "with a space and a word in another script". A disk such as `/Volumes/USB메모리`, `/Volumes/2024백업` or `/Volumes/백업-디스크` is cut the same way, with the name hidden. Better: "or whose name ends with a word in another script that a space, a Latin letter, a digit or a sign stands before, such as `내 백업` or `USB메모리`" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md` *What to know* of the section on #2163, and `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done*, the row on a longer path |
| H5 gives the new end before a letter of another script, and neither the end before signs alone, as in `_` and `->`, nor the beginning right after a word of another script, which the row of *Judgments of the run* has | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at the merged tree, rows 13 and 14 of `gaps.md` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/zz-words.test.ts` in a clone at the target, with the rule of f83c29cc2 beside the target's | the texts above, printed by both rules; 0 of 400,000 and 0 of 300,000 unstable; 0 that only the old rule met |
| `node scripts/test-in-electron.mjs test/machine-paths.test.ts test/machine-paths-readers.test.ts` with the old end put back for the home and Owlery's two | 6 failed, each a case of the repair |
| `node scripts/test-in-electron.mjs test/machine-paths.test.ts` with the beginning after a word of another script taken out | 2 failed, the two cases that hold it |
