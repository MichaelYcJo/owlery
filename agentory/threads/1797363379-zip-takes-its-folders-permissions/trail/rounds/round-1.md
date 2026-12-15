# Review round 1: 1797363379-zip-takes-its-folders-permissions

```iadd
target: f4b1a4a06 against origin/release/v0.9.0
```

This is the first round, so no earlier round's fact is carried, and every verdict below was reached at the target. The round did not open round 3 of #266, which the issue and the frame cite: the frame's G4, G5 and G7 stand on it, and the round re-derived what it needed from the code and from the library's sources in `node_modules`. `<clone>` below is a `git clone --no-local` of the branch at the target, made in the round's scratch directory, with the worktree's `node_modules` copied in. `<scratch>` is that scratch directory.

## Findings

### 1. A network error whose name holds a digit, such as `net::ERR_HTTP2_PROTOCOL_ERROR`, is no longer said as a network error

```iadd
severity: should
kind: decision changed
location: `apps/desktop/src/main/update-source.ts:141`, `apps/desktop/src/main/update-source.ts:127`, `apps/desktop/test/update-source.test.ts:100-104`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, which passed on `failedLook(new Error("net::ERR_HTTP2_PROTOCOL_ERROR"))` equal to `{ kind: "failed", reason: "The look failed" }` and the same for `failedDownload`; executed `git grep -n -F -e 'ERR_[A-Z_]' -e 'ERR_<capitals>' f4b1a4a06 -- apps docs`; read `apps/desktop/src/main/update-source.ts:141`
```

Why it matters: the `chosen` row of `frame/plan.md` *Alternatives considered* that opens "A reason reads a value" reads "the network error ... where the message is that network error whole", and S8 of `frame/design.md` says such an error is "said as today". The build reads the network error whole with `/^net::(ERR_[A-Z_]+)$/u` (`update-source.ts:141`). Chromium's names of network errors hold digits, such as `ERR_HTTP2_PROTOCOL_ERROR`, `ERR_HTTP2_PING_FAILED` and `ERR_HTTP_1_1_REQUIRED`, and Electron's `net` rejects with exactly that message. A look or a download to GitHub that fails at HTTP/2 does not match the anchored pattern. Electron's error carries no `code`, so the reason falls to the fixed sentence alone: "The look failed" or "The download failed". The probe above showed it for both. At the base, the unanchored pattern still said "No connection reached GitHub (net::ERR_HTTP)", a cut name. After the change the person is not told that the network failed at all. The pattern for the wrapped `ERR_UPDATER_LATEST_VERSION_NOT_FOUND` lacks digits too, so it still cuts such a name to `net::ERR_HTTP`.

Allowing digits opens no path for a release's text. The pattern stays anchored to the whole message outside the wrapped error, and a tag cannot hold a `:` inside the wrapped one. The search on the evidence line printed the code at `update-source.ts:141` and the docstring at `update-source.ts:127`. It is a sample, since a statement of the pattern in other words escapes it. The snippet covers both lines, and the case of the same fact belongs beside the existing ones at `update-source.test.ts:100-104`.

```ts
// apps/desktop/src/main/update-source.ts, the docstring of reasonOf, line 127
 *   the network's `net::ERR_<capitals, digits and underscores>` inside that message;

// apps/desktop/src/main/update-source.ts:141
  const network = (wrapped ? /\bnet::(ERR_[A-Z0-9_]+)/u : /^net::(ERR_[A-Z0-9_]+)$/u).exec(said)?.[1];

// apps/desktop/test/update-source.test.ts, in the case opening "names no connection by the network's error"
    expect(failedLook(new Error("net::ERR_HTTP2_PROTOCOL_ERROR"))).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_HTTP2_PROTOCOL_ERROR)" });
    expect(failedDownload(new Error("net::ERR_HTTP_1_1_REQUIRED"))).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_HTTP_1_1_REQUIRED)" });
    const http2 = libraryError("Unable to find latest version on GitHub (https://github.com/MichaelYcJo/owlery/releases/latest), please ensure a production release exists: Error: net::ERR_HTTP2_PROTOCOL_ERROR\n    at SimpleURLLoaderWrapper.<anonymous>", "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    expect(failedLook(http2)).toEqual({ kind: "failed", reason: "No connection reached GitHub (net::ERR_HTTP2_PROTOCOL_ERROR)" });
```

The test file imports `failedDownload` already. The snippet has no precondition at an OS boundary.

```iadd
verdict: fixed eb6189392
answer: Applied the paste-ready fix after reading it against the frame and the code. `[A-Z0-9_]` stands in both patterns of `reasonOf` and the docstring says "capitals, digits and underscores"; the three expectations stand in the case of `update-source.test.ts` that names the network's error, with `failedDownload` covered by `net::ERR_HTTP_1_1_REQUIRED`. The patterns decide by the same rule as before (anchored whole message outside the wrapped error, `net::` inside it), so no kind of input is dropped and the fix replaces no mechanism; a digit opens no path for a release's text since the anchor and the `:` of a tag are unchanged. Red: the new expectations failed against the code of f4b1a4a06 (test commit aa41e257a, source untouched, `reason` "The look failed" received), then passed at eb6189392. `agentic mutate` on the two patterns, four mutants (wrapped without digits, anchored without digits, anchored without underscore, wrapped with digits only): 4 red, 0 SURVIVED. The narrow set `test/update-source.test.ts` and `test/update.test.ts` passed; the repository declares no `Fast checks` key. The evidence command run again after the last fix commit, `git grep -n -F -e 'ERR_[A-Z' -e 'ERR_<capitals' -- apps docs`, prints the docstring at `apps/desktop/src/main/update-source.ts:127` and the pattern at `:141`, both now with digits; a search by `A-Z_]` over the tree outside the round record also prints `frame/design.md:43`, which states the base's behaviour as the problem and stands, and `trail/phases/phase-2.md:46`, the command as it ran at the phase's commit, which stands as a record of that run. The range read ran at eb6189392: `agentic range agentory/threads/1797363379-zip-takes-its-folders-permissions --from f4b1a4a06 --out <scratch>/range.txt`, read to its line 236; it shows no statement HEAD contradicts, and S8 of `frame/design.md` holds with the fix, as the round's second nit says.
location: `apps/desktop/src/main/update-source.ts:141`, `apps/desktop/src/main/update-source.ts:127`, `apps/desktop/test/update-source.test.ts:182-190`
```

## Confirmations

What matched: the change does what the issue asks in its first two *Done when* lines. Once the folder exists, the catch arm of `updateTrust` says `codeOf(error)` alone (`update-trust.ts:115`), and before it exists it keeps the first line, which names `mkdtemp`'s path and no file of the zip. `systemTrust#remove` runs `/bin/chmod -R u+rwx` and then `rm` (`update-trust.ts:147-150`). The case at `update-trust-system.test.ts:208` drives an entry `./` of mode 0444 through the Mac's own `ditto`. Executed: breaks 1 and 2 in `## Probes` fail that case and the case at `:215`, on the folder left behind. Read: `update-trust.ts:78-121`, `:126-153`.

What matched: the issue's third *Done when* line holds. The docstring of `reasonOf` (`update-source.ts:118-133`) lists each source a reason reads. Each source is a field the error's producer set, or a message the library builds from the app's own address and the first request's error. Every other failure says a fixed sentence with at most `codeOf`'s code. Read: the throw sites of `electron-updater` 6.8.11 `out/providers/GitHubProvider.js:105-174` and of `builder-util-runtime` 9.7.0 `out/httpExecutor.js:52-75`, `:245`. A git tag holds no `:`, so a release cannot put `net::` or `HttpError:` into the wrapped `ERR_UPDATER_LATEST_VERSION_NOT_FOUND` through its tag.

What matched: what worked before still works, except finding 1. One loss the frame chose: the library's download rejects a status of 400 or above with a plain `Error` whose message is `Cannot download "<url>", status <n>: <text>` (`httpExecutor.js:245`), with no `statusCode`. A download that GitHub refuses now says "The download failed" with no status, where the base said that first line. The probe in `## Probes` showed it. The `chosen` row opening "A reason reads a value" names this cost in its failure scenario ("the person learns less"), and the new sentence of `docs/architecture.md` *Platforms and their order* allows only "a code the system or the library set on the error". So this round opens no finding for it. The case of `update-source.test.ts:231` that "names ... a refused request" for a download pins the `statusCode` arm with an `HttpError`, a shape the library's download path does not make. It is a gap of a case name, and no finding.

What matched: the tests protect the change, and the seams the diff touches were broken. The seams listed from the diff are the call of `CHMOD` from `systemTrust#remove`, its `-R`, its following of no link, and the import of `update-trust.ts#codeOf` into `update-source.ts`. The first three were broken in `<clone>` (`## Probes`, breaks 1 to 3), and each was red on the cases that name it. The import seam is held by the build's mutants that take out each call of `codeOf` in `update-source.ts` (`trail/phases/phase-2.md`), which reading settles: the `MODULE_NOT_FOUND` and `ENOSPC` expectations of `update-source.test.ts:148`, `:175`, `:217` and `:236` fail without the code.

What matched: the new `process` cases of `update-trust-system.test.ts:208-226` are not of the class `skills/code-review/when-a-case-acts.md` reads. Each awaits `trust(...)`, which awaits `execFile` and the removal in its `finally`, before it reads a folder or a mode, so no read stands on a state the system's tools reach later.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed one line: `paired` for `apps/desktop/test/update-trust-system.test.ts:208` and `:215`. Both cases stand. They hold two facts, the rights of the unpacked folder itself and the rights of a folder inside it. Break 2, `chmod` without `-R`, fails the case at `:215` alone and leaves the case at `:208` green.

## Nits

| What differs | Location |
|---|---|
| The phase 2 *Verified by* cell gives the issue's third *Done when* line on the real path to "the orchestrator", taken "as `frame/questions.md` Q1 states", while Q1's `Who can answer` reads `a person` and the row of `gaps.md` names "a person, the owner". | `agentory/threads/1797363379-zip-takes-its-folders-permissions/frame/plan.md` *Phases* |
| S8 says a network error whose message is that error whole is "said as today", which finding 1 shows does not hold for a name with a digit. The sentence stays right once finding 1 is fixed. | `agentory/threads/1797363379-zip-takes-its-folders-permissions/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole, the repository-wide lint and the typecheck are `unverified` by this round, under contract rule 2. After this round, the orchestrator's runs on the real path come due, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn. | `node scripts/gate.mjs` | the orchestrator |
| The issue's third *Done when* line on the real path: a signed app of this release, offered a crafted release, says no word of its feed or zip and leaves no `owlery-update-*` folder. No machine of the round holds a Developer ID signature. | `agentory/threads/1797363379-zip-takes-its-folders-permissions/frame/questions.md` Q1 | a person, the owner |
| Whether Electron's `net` rejects with a message that is the network error's name alone in every path a look and a download take. The round read the shape from the existing cases at `update-source.test.ts:100-104` and `:235` and did not run Electron's `net` against a failing host. | `apps/desktop/src/main/update-source.ts:141` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, a probe file that calls `failedLook` and `failedDownload` with `new Error("net::ERR_HTTP2_PROTOCOL_ERROR")`, and `failedDownload` with the message `httpExecutor.js:245` makes for status 403 | exit 0, 2 cases passed: the HTTP/2 error reads "The look failed" and "The download failed", and the refused download reads "The download failed" |
| Break 1: the line `await run(CHMOD, ["-R", "u+rwx", folder]);` taken out of `systemTrust#remove` in `<clone>` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/update-trust-system.test.ts` | exit 1: the cases at `:208`, `:215` and the link case at `:222` failed, 8 passed |
| Break 2: the call made `run(CHMOD, ["u+rwx", folder])`, with no `-R`, then the same run | exit 1: the case at `:215` failed alone, 10 passed |
| Break 3: the call made `run(CHMOD, ["-R", "-L", "u+rwx", folder])`, then the same run | exit 1: the link case at `:222` failed alone with `expected 448 to be 320`, 10 passed. `<clone>`'s file was restored from HEAD after the run |
| `python3 -I <scratch>/test_tmp_dot_link.py <scratch>/dot-link`: zips whose entry `.`, `./` or `./.` is a symbolic link to a folder of mode 500 outside, unpacked with `/usr/bin/ditto -x -k`, then `/bin/chmod -R u+rwx` on the folder | `ditto` exited 1 on each, the folder stayed a folder and not a link, and the outside folder kept mode 500 |
