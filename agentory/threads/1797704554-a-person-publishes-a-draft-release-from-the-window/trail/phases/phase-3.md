# Phase 3: 1797704554-a-person-publishes-a-draft-release-from-the-window

## What this phase found

**The frame holds as written, read against `frame/design.md` and `frame/plan.md` at `2d5fb3303`.** The plan's *Judgments of the run* holds one correction row, which places the refusal of the publish dialog above its buttons; it corrects phase 2's dialog and nothing this phase builds. `agentory/follow-up.md` does not stand in the tree.

**Choice from the `left to the build` row of what a press on the notification of H5 opens: it brings the window forward** (`window.owlery.comeForward`), as the press on a park's, a chain's or a pull request's notification does, and opens nothing else. The release's page on GitHub would need its address in H5, which the frame does not give it, and the dialog of phase 2 publishes a draft, which a published release no longer is. `apps/desktop/test/draft-releases-view.test.ts` reads that the kept notification holds a handler; what the handler does is `read`. Judged against `frame/plan.md` *Alternatives considered*, the row of the press on the notification.

**Gaps of the frame the build filled, which the proofer of the round reads.**

- **The notification's words.** The frame says what the notification says and gives no words. Its title is the release's title, or its tag where it has none, followed by "is published", as in "Owlery 0.13.0 is published". Its body is one sentence of `apps/desktop/src/renderer/view/notifications.ts#OFFER_SAYS`: "Installed signed apps are offered this version.", "Installed signed apps are not offered this version, because GitHub's latest release is another." or "Installed signed apps are not offered this version, because the release holds no update files." Judged against *Scope* item 11, the scenario *Notice once* and the notice's paragraph of `## Rule changes`.
- **Which title H5 carries.** `PublishedDraft.title` is the release's title as the read that found it published gives it, which may be empty, so a title the person changed on GitHub as they published is the one told. `ReleaseMark` gains `name` for it, beside `latest` and `updateFile`. Judged against H5.
- **The order of "the newest first".** The releases one read finds published stand in that read's order, which is GitHub's, the newest made first, and ahead of what earlier reads found. Judged against H5.
- **A release published again.** A release published, made a draft again and published again joins a second entry of the same tag; the window compares by the tag, so it raises no second notification. Judged against *Scope* item 11.
- **The broadcast.** `daemon-drafts.ts#changed` does not compare `published`, since a read that adds a published draft takes that draft from the drafts, which the comparison already reads. Judged against *Scope* item 6 and the head comment of `daemon-drafts.ts`.
- **The asset's count.** The query reads `releaseAssets(first: 1, name: "latest-mac.yml") { totalCount }` on every release node, the form G4 measured at one point, and a count above 0 reads as holding the update's file.

**The read's new fields on the real path, executed, read-only.** `apps/desktop/src/daemon/draft-releases.ts` and `apps/desktop/src/daemon/release-offer.ts` were bundled into `<scratch>`, the phase's scratch folder outside the repository, with the repository's `esbuild`, and a probe there ran `gh` with `DRAFTS_ARGS` in `<root>` with the person's `gh`, read the answer with `draftsOf` and judged each published release with `offerOf`. It printed `nameWithOwner MichaelYcJo/owlery permission ADMIN drafts 13`, `v0.4.0` alone with `latest` true and offer `no-update`, every other published release `not-latest`, and no release with `updateFile` true, as G4 read. No call published, edited or deleted a release. That a release holding `latest-mac.yml` reads as `updateFile` true stays unverified on the real path, since no release holds one (`gaps.md`).

**The cases were shown red with `agentic mutate`, each unit this phase adds broken one change at a time.** The offer (`release-offer.ts`): the comparison without regard to case, the null name, the guard of another repository, the latest mark and the update's file.

```
agentic mutate apps/desktop/src/daemon/release-offer.ts --replace 'nameWithOwner.toLowerCase() ===' 'nameWithOwner ===' --replace 'return nameWithOwner !== null && ' 'return nameWithOwner === null || ' --replace 'if (!updatesFrom(nameWithOwner)) return null;' '' --replace 'if (!mark.latest) return "not-latest";' '' --replace 'return mark.updateFile ? "offered" : "no-update";' 'return "offered";' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-offer.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mut-release-offer
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (12.7s)
```

The read's new fields (`draft-releases.ts`), under `apps/desktop/test/draft-releases.test.ts`: the latest mark, the update's file, the count's bound, the title, and the two fields of the query.

```
agentic mutate apps/desktop/src/daemon/draft-releases.ts --replace 'latest: node.isLatest === true' 'latest: false' --replace 'updateFile: holdsUpdateFile(node)' 'updateFile: false' --replace 'node.releaseAssets.totalCount > 0' 'node.releaseAssets.totalCount >= 0' --replace '{ tag: node.tagName, name: typeof node.name === "string" ? node.name : "", draft' '{ tag: node.tagName, name: "", draft' --replace 'isPrerelease isLatest url' 'isPrerelease url' --replace ' releaseAssets(first: 1, name: "${UPDATE_FILE}") { totalCount }' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mut-draft-releases
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (18.4s)
```

The notification's decision (`view/notifications.ts`), under `apps/desktop/test/view-notifications.test.ts`: the null offer, the tag held before, the title of a release with none, the repository compared by its id, the words "is published" and the body of each offer.

```
agentic mutate apps/desktop/src/renderer/view/notifications.ts --replace 'offer === null || held.has(tag)' 'held.has(tag)' --replace 'offer === null || held.has(tag)' 'offer === null' --replace 'title === "" ? tag : title' 'title' --replace 'before.find((earlier) => earlier.id === repository.id)' 'before.find(() => true)' --replace '} is published`' '}`' --replace 'body: OFFER_SAYS[offer]' 'body: OFFER_SAYS.offered' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-notifications.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mut-notifications
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (11.3s)
```

The drafts the daemon holds as published (`daemon-drafts.ts`), under `apps/desktop/test/daemon-drafts.test.ts`: a release that was no held draft, a held draft still a draft, what earlier reads found, the newest first across reads, what a failed read keeps, no field before one is held, the title and the repository's name the offer is judged from.

```
agentic mutate apps/desktop/src/daemon/daemon-drafts.ts --replace '!mark.draft && held.has(mark.tag)' '!mark.draft' --replace '!mark.draft && held.has(mark.tag)' 'held.has(mark.tag)' --replace 'published: [...publishedSince(before?.drafts ?? null, read), ...(before?.published ?? [])]' 'published: publishedSince(before?.drafts ?? null, read)' --replace 'published: [...publishedSince(before?.drafts ?? null, read), ...(before?.published ?? [])]' 'published: [...(before?.published ?? []), ...publishedSince(before?.drafts ?? null, read)]' --replace 'published: before?.published ?? [], tags' 'published: [], tags' --replace '...(held.published.length === 0 ? {} : { published: held.published }),' '...{ published: held.published },' --replace 'title: mark.name' 'title: mark.tag' --replace 'offer: offerOf(read.nameWithOwner, mark)' 'offer: offerOf("MichaelYcJo/owlery", mark)' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-drafts.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mut-daemon-drafts --timeout 400
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (165.5s)
```

**Each seam the change touches was broken under `apps/desktop/test/draft-releases-view.test.ts`, and the case opening "raises one notification once a read finds published a draft" failed on each:** the window's raise of the notice (`renderer.ts#takeLists`), the lists before the `inbox` it compares with, and the handler of its click.

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace '    notifier.raise(told.title, told.body).onclick = () => void window.owlery.comeForward();' '' --replace 'const repositoriesBefore = held.repositories;' 'const repositoriesBefore: typeof held.repositories = [];' --replace '.onclick = () => void window.owlery.comeForward();' ';' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts --bail=1" --cwd apps/desktop --out <scratch>/seam-renderer --timeout 500
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (52.4s)
```

**The suites of the phase boundary, executed at `b99db6f49`.** This is the plan's last phase, so its set is the test files it changed: `apps/desktop/test/release-offer.test.ts`, `view-notifications.test.ts`, `draft-releases.test.ts`, `release-latest.test.ts`, whose release marks gained the three fields, `daemon-drafts.test.ts` and the built-app file `draft-releases-view.test.ts`. `pnpm run typecheck` in `apps/desktop` exited 0. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the six files in `apps/desktop` ended `Test Files  6 passed (6)` at `3379a7808`, and over `test/daemon-drafts.test.ts` alone `Test Files  1 passed (1)` at `b99db6f49`, whose one change since takes back a key this phase had added to the case of a daemon that reads no draft: that assertion stays green with its guard removed, since such a daemon holds no read, so it pinned nothing. The files the plan row's listing prints for the phase's paths, and `pnpm run test:app`, are the broad run's, since `node scripts/gate.mjs` runs the test files the change reaches. `agentory/config.json` declares no `Fast checks` key, so no fast check was run.

**The screenshot run was not taken.** The phase draws nothing in the window: the notice is the system's notification, and no row, dialog or answer of `apps/desktop/test/fixtures/sample-gh/gh` changed. Its diff still touches `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` selects (`gaps.md` *Not done*).
