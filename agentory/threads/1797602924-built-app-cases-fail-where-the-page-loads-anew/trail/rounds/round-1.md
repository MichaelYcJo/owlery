# Review round 1: 1797602924-built-app-cases-fail-where-the-page-loads-anew

```aicd
target: 3f9e10f34 against origin/release/v0.10.4
```

This is the first round, so no earlier round's coordinate or verdict was carried. The issue was read with `gh issue view 1315 --json title,body,comments`, and stage 1 was answered from the issue, the diff and the code it calls before the work item's records other than `routing.md` were opened. `agentory/parity.json` is not declared, so no parity review applies. In this record `<round-scratch>` is the round's scratch directory, and `<clone>` is `<round-scratch>/clone`, a `git clone --no-local` of the branch at `3f9e10f34` with the worktree's `node_modules` directories copied in.

## Findings

### 1. A case that reloads the window through the port's `Page.reload` gets a failure clause saying the page itself asked for the reload

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/page-documents.ts:31-35`, `apps/desktop/test/page-documents.ts:135-143`, `apps/desktop/test/built-app.ts:504-507`, `apps/desktop/test/page-documents.test.ts`, `apps/desktop/test/built-app-navigation.test.ts`, `agentory/threads/1797602924-built-app-cases-fail-where-the-page-loads-anew/changelog.md:6`
evidence: executed `PROBE_OUT=<round-scratch>/probe-out.txt OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_port_reload.test.ts` in `<clone>/apps/desktop`; executed `git grep -n -F 'app.cdp("Page.reload")' -- apps/desktop/test` and `git grep -n -F "reload the page asked for" -- .` at `3f9e10f34`; read `apps/desktop/test/page-documents.ts:31-35`, `apps/desktop/src/renderer/renderer.ts:810-814`
```

Why it matters: the clause after "the page loaded anew under the case" exists so that a person or an agent reading a failed run can tell what loaded the page. The frame's chosen row in `frame/plan.md` *Alternatives considered* says the clause lets a reader tell the renderer's own reload apart from the window's load. The renderer reloads itself one second after its socket to the daemon closes (`apps/desktop/src/renderer/renderer.ts:813`), so "by a reload the page asked for" sends that reader to look at the daemon's connection.

`page-documents.ts#cameBy` writes "by a reload the page asked for" for every navigation of the type `reload`. A reload that a case sends through `BuiltApp#cdp("Page.reload")` also has the type `reload`. The round's probe started the built app at the target, sent `Page.reload` through `app.cdp`, and waited until the new page had loaded. The probe then read the type `reload`, and both a failed `evaluate` and a failed `until` ended with `; the page loaded anew under the case, since the app's start or the case's last reload through \`reload\`, by a reload the page asked for`. At the target, the cases and helpers that reload through the port are `daemon-restart.test.ts:130`, `daemon-restart.test.ts:176`, `keep-awake.test.ts:56`, `machine-dialog.test.ts:599`, `notification-click.test.ts:297`, `role-bundle-app.test.ts:288`, `screenshots-app.ts:742` and `theme-controls.test.ts:163`. `machine-dialog.test.ts` is the file of #654 and #305. In each of them, a later failure in the case or in a later case of the file names the page as the source of a reload that the case asked for.

The frame told the build to do this. *User scenarios & acceptance* S3 and the chosen row above name only "a reload the page asked for" and "a load of the window's page". The frame did not account for a reload sent through the port, and the build followed it. The search `git grep -n -F "reload the page asked for"` printed the statements of the fact. They are `apps/desktop/test/page-documents.ts:32`, the two cases `page-documents.test.ts:107-112` and `built-app-navigation.test.ts:85-89`, `changelog.md:6`, frame S3 at `frame/design.md:76`, the chosen row at `frame/plan.md:27`, and the phase record. The two cases are still correct, because each reloads from the page's own script. The search is a sample under contract rules 12 and 19, since a statement in other words escapes it.

The fix below makes the harness note each `Page.reload` that a case sends through `BuiltApp#cdp`, the one way a case reaches the port's `Page` domain. The clause then says which party asked for the reload. The orchestrator owes a correction row for S3 and the chosen row. The fix pass owes `changelog.md:6`.

```ts
// apps/desktop/test/page-documents.ts
/** How the page that loaded anew came, as its navigation's type names it, and whether a call of the debugging port asked for a load since the harness set its last mark, for the clause of a failure. */
function cameBy(type: string | null, byPort: boolean): string {
  if (type === "reload") return byPort ? "by a reload a call of the debugging port asked for, such as a case's `Page.reload`" : "by a reload the page asked for";
  if (type === "navigate") return "by a new load of the window's page";
  return `by a navigation of the type ${JSON.stringify(type)}`;
}

// in class PageDocuments
  /** Whether a call of the debugging port, such as a case's `Page.reload`, asked the window's page to load again since the harness set its last mark. */
  private askedByPort = false;

  /** Notes that a call of the debugging port asked the window's page to load again. `BuiltApp#cdp` calls it for `Page.reload`. */
  portReload(): void {
    this.askedByPort = true;
  }

  private took(mark: string): void {
    this.marked += 1;
    this.current = mark;
    this.askedByPort = false;
  }

  // in loadedAnew
      return `; the page loaded anew under the case, since the app's start or the case's last reload through \`reload\`, ${cameBy(read.type, this.askedByPort)}`;

// apps/desktop/test/built-app.ts, BuiltApp#cdp
  cdp<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    if (isInput(method)) throw new Error(REFUSED_SAYS(method));
    // A reload the case sends through the port is told from one the page asks for, which the clause of a failure names (`page-documents.ts#PageDocuments.loadedAnew`).
    if (method === "Page.reload") this.documents.portReload();
    return this.page.call<T>(method, params);
  }

// apps/desktop/test/page-documents.test.ts, in "the clause a failure adds where the page loaded anew"
  it("says that a call of the debugging port asked for the reload, where one did since the last mark", async () => {
    const documents = new PageDocuments(standInPage(own(), own("complete", { type: "reload" })), OWN);
    await documents.untilOwnPage(5_000);
    documents.portReload();
    expect(await documents.loadedAnew()).toBe("; the page loaded anew under the case, since the app's start or the case's last reload through `reload`, by a reload a call of the debugging port asked for, such as a case's `Page.reload`");
  });

// apps/desktop/test/built-app-navigation.test.ts, after the case of S3
  it("says in a failed evaluate that a call of the debugging port asked for the reload that brought the page, where the case sent `Page.reload`", async () => {
    await app.cdp("Page.reload");
    await untilLoadedElsewhere();
    await expect(app.evaluate("null.nothing")).rejects.toThrow(/; the page loaded anew under the case, .*, by a reload a call of the debugging port asked for, such as a case's `Page\.reload`$/);
  });
```

```md
<!-- changelog.md:6, the sentence after "the page loaded anew under the case" -->
and now adds what brought the new page: a reload the page asked for, a reload a call of the debugging port asked for, such as a case's `Page.reload`, a new load of the window's page, or another type of navigation.
```

```aicd
verdict: fixed faa36370b
answer: The finding holds, and the fix follows the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-19 that names S3, H2 and the chosen row: `BuiltApp#cdp` notes each `Page.reload` a case sends in `PageDocuments`, each mark the harness sets clears the note, and `cameBy` names a reload of the type `reload` "by a reload the case asked for through the debugging port's `Page.reload`" where the note stands and "by a reload the page asked for" otherwise. The paste-ready fix was written in the pass's own words in two places: the note is the public field `portReloaded`, which `BuiltApp#cdp` sets, in place of the method `portReload`, so the fix adds no function the frame does not hold (a class's field is none of the units `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* lists, and the correction row states the record's job), and the words follow the correction row's "a reload the case asked for through the port" in place of "a call of the debugging port … such as". The fix adds a branch to `cameBy` and replaces no mechanism. Cases: `apps/desktop/test/page-documents.test.ts` "says that the case asked for the reload through the debugging port…" and "takes a reload after the harness's next mark for one the page asked for…", and `apps/desktop/test/built-app-navigation.test.ts` "says in a failed evaluate that the case asked for the reload that brought the page through the debugging port…", which first reloads through the harness so its wait reads the page `Page.reload` brought. `agentic mutate` broke the port branch of `cameBy`, the clearing in `took` and the note passed to `cameBy` under the logic file (`3 mutants, 3 red, 0 SURVIVED`), and the seam, `BuiltApp#cdp`'s line that sets the note, under the navigation file filtered to `Page.reload` (`red: the cases failed against the mutation (exit 1)`, failing on the new case's line with "by a reload the page asked for"). At `faa36370b`, in `apps/desktop`: `node scripts/test-in-electron.mjs test/page-documents.test.ts` passed 14 of 14, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` passed 6 of 6, the same under `OWLERY_TEST_SLOW=1` passed 6 of 6, and `pnpm run typecheck` exited 0; the `Fast checks` key is absent from `agentory/config.json`. The phase's runs on the real path were taken again at `faa36370b` in a clone of the fix pass's own, bounded at 30 minutes from 00:28:15 on 2026-12-19 and ended at 00:43:17: with the window's load held 600 ms, 3 of 3 starts returned with the mark in the window's own page, loaded, and kept it for 8 s; at full speed, ten at once under `OWLERY_TEST_ALONE=1`, after 658 s of waiting for the machine's slots, 40 of 40 did, at 1-minute loads of 20.4 to 29.9, and no stop left a process standing. The evidence's searches, run again at `faa36370b`: `git grep -n -F 'app.cdp("Page.reload")' -- apps/desktop/test` prints the eight callers the finding lists and the new case, and each now reads the port's words; `git grep -n -F "reload the page asked for" -- .` prints `page-documents.ts:32`, which keeps the words for a reload the page asked for; `page-documents.test.ts:107-112` and `:129` and `built-app-navigation.test.ts:85-89`, whose pages reload from their own script; `changelog.md:6`, corrected in this pass; `frame/design.md:76` and `frame/plan.md:27`, which the correction row corrects; and `trail/phases/phase-1.md:11`, which states the words at `65ee1ef64`, its Status commit, and stays as it reads, while HEAD adds the port's words. A case that loads the window from the main process through `evaluateMain`, as `apps/desktop/test/launch.ts:257` does, reads "by a new load of the window's page", which is what it did; and a reload the page asks for after a case's `Page.reload` and before the harness's next mark reads as the port's, which the note cannot tell apart.
```

## Confirmations

What matched: whether the change does what the issue asks. #1315 asks that what reloads the window during a case be found once, before each file's own fix, and that each part keep its own *Done when*. The diff moves the start's mark from whichever document the port listed first to the window's own page, loaded, in `apps/desktop/test/page-documents.ts:71-95`. Its clause also names how a new page came, and it closes none of the parts. The round's probe found that the start at the target marked the window's own page, since the mark it read before its `Page.reload` was the start's (`1797607333952-1`). Read at `apps/desktop/test/built-app.ts:466-472` and `apps/desktop/test/page-documents.ts:71-95`, and executed in the probe of `## Probes`.

What matched: whether what worked before still works. The reload's wait moved from `BuiltApp#reload` to `PageDocuments#reload` with the same reads, the same leaving flag, the same mark form `<time>-<count>`, the same handling of the port's navigated answer and the same bound counted from the call. The start's first mark is still numbered 1. The clause keeps its opening words after `; `. The start's new failure path runs inside the `try` whose `catch` stops the app and removes the user data folder (`apps/desktop/test/built-app.ts:466-484`). `focusedAtStart`, which `apps/desktop/test/korean-input.test.ts:98` asserts and `apps/desktop/test/keyboard-trail.ts:67` prints, now comes from the read that finds the window's own page. That read runs inside the start, before the case's own `Emulation.setFocusEmulationEnabled` at `apps/desktop/test/korean-input.test.ts:55`. Read against `git show origin/release/v0.10.4:apps/desktop/test/built-app.ts`.

What matched: whether the tests protect the change. `apps/desktop/test/page-documents.test.ts` holds the start's wait, its message, the navigated read, another error, the clause and the reload's wait with a stand-in session. The seams of `apps/desktop/test/built-app.ts` with the module are its calls `untilOwnPage`, `loadedAnew` in `evaluate` and in `until`, and `reload`, together with the `navigated` predicate and `started.focused`. Phase 1's breaks of each are listed in the phase record's script, and each is red at a case of `apps/desktop/test/built-app-navigation.test.ts` or `apps/desktop/test/korean-input.test.ts`. The round read those breaks as claims against the script and confirmed by reading that each named case fails on its break. It ran none of them again.

The case-candidates command, `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, printed no line at the target, so no case the change adds or changes stands as `gated`, `unreached`, `unasserted` or `paired`. The size command, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, named no file. `apps/desktop/test/built-app.ts` went from 801 lines at the base to 767 lines at the target, and `apps/desktop/test/page-documents.ts` holds 144 lines.

No case pins the start's shared deadline, `windowBy` at `apps/desktop/test/built-app.ts:468`, which the correction row of `frame/plan.md` *Judgments of the run* states. A break that gave the page's wait a `STATE_MS` of its own would change only how long a start that already fails takes to fail. The comment on `START_HOOK_MS` at `apps/desktop/test/running-case.test.ts:36` still names the window's wait as the listing alone. The bound it computes holds as `gaps.md` *Not done* says, because the listing and the page's wait share one `STATE_MS`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite's broad run at the target, which the round did not run (contract rule 2); the suite stands `unverified` | `apps/desktop/test` | the orchestrator |
| Whether the parts #654 and #1041 pass on the hosted runner after this change, which their own *Done when* items ask for after the merge | `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/archive-earlier-daemon.test.ts` | the orchestrator, through those issues |

## Probes

| Command | Result |
|---|---|
| `PROBE_OUT=<round-scratch>/probe-out.txt OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_port_reload.test.ts`, in `<clone>/apps/desktop`; the probe starts the built app, sends `Page.reload` through `app.cdp`, waits for a page with no mark, and writes what a failed `evaluate` and a failed `until` say | 1 of 1 passed after 245 s of waiting for the machine's slots. The mark before the reload was `1797607333952-1`, and the new page's navigation type was `reload`. Both messages ended `; the page loaded anew under the case, since the app's start or the case's last reload through \`reload\`, by a reload the page asked for` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, at `<root>` | exit 0; "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.4." |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, at `<root>` | exit 0, no line printed |
