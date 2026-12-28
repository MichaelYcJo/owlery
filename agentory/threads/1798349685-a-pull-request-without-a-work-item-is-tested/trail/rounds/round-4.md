# Review round 4: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: dd031d5a7, fixes 2312797b3..dd031d5a7
```

A verifying round of phase 1 (#1318), by the proofer of the rounds before. The range holds round 3's texts and its closes, and no merge of the base. No suite command was run, as the prompt asks.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `docs/testing.md:97`, `docs/testing.ko.md:97` and `changelog.md:5` no longer say when Ctrl-C brings the stop. `failed` and `stopNow` both end the app through `ending` (`apps/desktop/test/built-app.ts`), so the order they state is the code's, and the two editions say the same. A search for the dropped clause in either language prints no place in the documents, the frame or the changelog.

```aicd
confirms: round-3#2
```
What holds: `apps/desktop/test/launch.ts:139` names each wait with its interval: the window's listing at 200 ms, the page's at `PAGE_POLL_MS`, the stop's two and the reset's one at the 50 ms of `untilGone`. `launch-measurement.test.ts:124` holds the same words.

What matched: whether what worked before still works, and whether a sentence beside the changed ones was made untrue. The sentences around them in the two editions, the changelog and the table's last line were read at the target, and each still holds. The changelog's last bullet holds round 3's nit text, which is what `remove-folder.ts` does.

What matched: whether the tests protect the change. The range changes one printed line, which `launch-measurement.test.ts:124` pins, and touches no seam.

Cases that drive another program: none in `apps/desktop/test/launch-measurement.test.ts`: the text of a table.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
