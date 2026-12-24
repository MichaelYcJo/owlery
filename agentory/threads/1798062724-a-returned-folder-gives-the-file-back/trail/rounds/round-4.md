# Review round 4: 1798062724-a-returned-folder-gives-the-file-back

```aicd
target: d0de2cd08, fixes bd864fd94..d0de2cd08
```

## Findings

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `docs/design.md:531`, the comment at `apps/desktop/src/renderer/index.html:626`, *Scope* item 1 and the `to:` line of `frame/design.md`, `changelog.md` and `pr.md` each say that the ring is missing only where a press brought the keyboard to the held text, until the next key. That is what the probes of rounds 2 and 3 saw, and the range changes no line of code or style they ran, so they were not run again. The Korean sentence of `docs/design.ko.md:531` says the same, so the two editions agree. The search the finding carries prints these places and no other statement of the old wording.

What matched: whether the change does what the issue asks and whether what worked before still works. The range changes sentences and one comment alone, so the code is what round 2 confirmed and round 3 held against the merged base. Each item of `## Rule changes` quotes a sentence that the base holds once and one that the target holds once.

What matched: whether the tests protect the change. The range touches no seam, so no break is owed.

One subject: `apps/desktop/src/renderer/index.html` it is the window's one page, and the range rewords one comment in it.

The other lines of the two commands, `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, name files the range does not change, and stand as round 2 judged them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a syllable of macOS's own Korean input source ends whole at the start of a hold | `frame/questions.md` Q1 | a person |
| The desktop suite, the repository-wide lint and the typecheck at this commit | `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -o -E ".{90}(until the next key\|from the next key on).{30}" -- docs apps/desktop agentory/threads/1798062724-a-returned-folder-gives-the-file-back ':(exclude)*/trail/*'` | the reworded sentences, each naming the press that brought the keyboard; `changelog.md` ends its line there and was read in the diff |
