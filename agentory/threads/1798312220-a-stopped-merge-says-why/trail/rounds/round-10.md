# Review round 10: 1798312220-a-stopped-merge-says-why

```aicd
target: 44092e1f0ee2021827badddb7bd910e848f09b93, fixes 1cf41f538e4b2fe36c2c6371fbcb5b8f15123cd0..44092e1f0ee2021827badddb7bd910e848f09b93
```

## Findings

None.

## Confirmations

```aicd
confirms: round-9#1
```
What holds: it stands put off to #2006, which holds the case and what a person loses by it. The fixes of this range leave that call as it was, and `changelog.md` still names it.

What matched: the condition of `apps/desktop/src/daemon/daemon-release-close.ts#openClose`. A close the person stopped by closing the settle's pull request tells of no other pull request, and of no release without work, whichever of the release's pull requests is open. `stopsHere` answers for the read that finds that pull request closed, and `liftedBy` for each later one, also once the branch moved past that tip. `stopsHere` is the same condition the lift stood on before, so what lifts the hold has not changed. The word is not lost for good: `hold` forgets who lifted it once the close goes on, or once a settle of a new tip starts. The settle that stopped is still told, at the tip, where no other pull request is open.

What matched: the new case fails where `liftedBy` is not read, and its first read holds the other half, since the settle's pull request and #77 are both there at the daemon's start.

What matched: the four stops of the settle that no case asked for. Each added assertion fails where its own stop is taken away.

What matched, each changed sentence of `changelog.md`:

- What can be told while work is still to merge. A release's pull request closed without a merge and a merged one are read in `followClose` before any work is. Work given to Owlery is left out while the hold stands. Each other stop comes after `closeOwed` or the settle, which wait for work first, and an hour of failed reads counts only where no such work stands (`waitsForWork`).
- Before the close has begun, or once the person stopped it, nothing is told of an open pull request or of a release with no work left, and the row says so.
- "Each line of that list is one reason", the stop that comes while the dialog is in front, and the stop told again after another one. `apps/desktop/src/shared/release-stops.ts#releaseStopNotifications` keeps the last stop of each release alone, by its kind and its place, and keeps one of the repository in front as told.
- More than three notifications that come together, and what a click on the one that counts them opens (`apps/desktop/src/daemon/daemon-notices.ts#toTell`).

What matched: both editions of `docs/architecture.md` say one thing. A wait for work still to merge is no stop, and the words "after the work has merged" are gone, which the tree did not hold. H3, S13 and S22 of `frame/design.md` say the same as the code.

One subject: this range changes none of the four files that `node scripts/file-sizes-notice.mjs --grew origin/release/next` names, and each holds the subject round 8 gave it.

The one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` pairs `release-close.test.ts:224` with `release-settle.test.ts:169`. Both stand: one judges the merge of the release's pull request and the other that of the settle's, by two functions whose holds differ at the tip.

Cases that drive another program:

- `apps/desktop/test/daemon-release-close-stops.test.ts` "carries none for a pull request open into the branch once the person stopped the close by closing the settle's while the release's own is open": the new tip stands on the lifted hold and the sentence that names #77, shown reached by the wait in `close`, and what it reads last on two more reads, shown reached by the wait in `readsMore`
- `apps/desktop/test/daemon-release-settle-judgment.test.ts` "stops with the version file's sentence", "starts no session and pushes and opens nothing where the settle's branch holds", "pushes nothing where the session could not begin" and "does not merge the settle's pull request a settler wrote into": each added assertion reads the release that carries the sentence, shown reached by the wait in `release`

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether macOS shows a release's notification | `apps/desktop/src/daemon/notifier.ts` | the person, in a signed app |

## Probes

Each command runs in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `liftedBy` left out of `began`, with `node scripts/test-in-electron.mjs test/daemon-release-close-stops.test.ts -t "at the read that finds both"` | 1 failed, at its last line: `held` once the branch moved past the tip |
| the stop taken from the four places of `daemon-release-settle.ts` at once, with `node scripts/test-in-electron.mjs test/daemon-release-settle-judgment.test.ts -t S12` | 4 failed, each at its added assertion, and 1 passed that asks for none of the four |
