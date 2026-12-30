# Phase 8: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The frame holds on the tree the build started from**, commit `9eb0e8887`, but for the way row 8 of `frame/plan.md` makes a worktree, which the third paragraph names. `7753ddfd1` holds the change and `508797183` one more case of it.

**Decisions on the programs that reach a remote**, each judged against H6 and S41 of `frame/design.md`. They stand in `git-programs.ts#reachedElsewhere`.

- Git tells how to give an `ssh` its port by the first word of the command, which a `cd` before it would hide. So `GIT_SSH_VARIANT` says the form that git would have read there. Where the configuration or the environment says a form, that one stands.
- The credential helpers are a list that each file of the configuration adds to. Git's environment cannot change an entry of a file, so the list is emptied and given again in its order, with the address of each helper and with the empty entries by which a configuration empties it itself.
- Git starts a program that asks for a password by its path, with no shell. Such a program is started by the kind of script that phase 7 made for the signing programs. A git that such a program starts itself holds that script in its environment already, and it is not given to itself again, since it would then start itself without end.

**The making of a worktree (`round-12#3`) departs from row 8.** The row says that the worktree is made with no file and that its files are written from inside it. A probe on git 2.54.0 showed two faults of that. `git worktree add --no-checkout` runs no `post-checkout`, which S6 keeps. Starting that hook afterwards from inside the worktree runs, where the hooks folder is a relative path, the file the stage committed, where `git worktree add` runs the main checkout's. A `git reset` that is ended also takes nothing back, while a `git worktree add` that is ended does, and #2156's rule for a stop counts on that. So `worktree-making.ts#runAdd` makes the worktree with no file, reads the configuration in it, removes it, and has `git worktree add` make it whole with what it read. A person gets what the row promises. It does so only where the configuration holds an include on the branch or the git directory. Everywhere else the making is one git, as before.

- Each making of a worktree passes it: a creation, also from a remote's branch (`worktrees.ts`), a restore of an archived one (`worktree-archive.ts`), the ready worktree (`ready-worktree.ts`) and a settle's (`release-settle-worktree.ts`), which had a `git worktree add` of its own and now shares this one. The search was `git grep -n '"worktree", "add"' -- apps/desktop/src`.
- What a cut leaves: the steps share the one limit and the one signal of the making. A limit, a stop, a full disk or a filter that fails, at any step, ends in the same words as before, and the worktree is taken back by the caller that took it back before. A crash between two steps leaves a worktree without files, which `gaps.md` *Not done* states.
- The hooks see the whole making alone, since the first one runs none.

**Decisions on what leads git past the rule** (S42 to S45), in `git-programs.ts#leadingNowhere` and `git-hooks.ts`.

- A relative folder of `PATH` and of `GIT_EXEC_PATH` is resolved against the main checkout before the configuration is read too, since that reading starts a `git`. `gh` is looked for the same way (`daemon-pull-request.ts#githubCli`), and so is `du`, which the plan of an archive starts in the worktree. The frame names no `du`. It is the one other program the daemon was found to start in a worktree by `PATH`, and the gap was one line.
- A `gh` in a linked worktree is given the environment of a git there. Where the configuration cannot be read, `gh` does not start and the caller is given git's words, as H1 has it for git.
- A reading that names an include on the branch is not kept. Each git in such a repository's worktrees then costs one more `git config`.

**What the act decides by, beside the step after it.** `runAdd` decides by whether the listing names an include that asks for the branch or the git directory, and the git that follows by whether its condition holds, so a condition that never holds costs one more making and changes no result. `remoteBranchHead` and `pushCommit` decide by git's exit code and output, as before.

**Statements of the frame that the build does not write.** Row 8 of `frame/plan.md` still says that the files are written from inside the worktree. HEAD makes the worktree a second time instead. S39 of `frame/design.md` still names the exception "until phase 8", which has ended.

**Seen red and broken.** Each of 28 breaks is a copy of `src/daemon` with one place changed, and the copy of the case's file that reads it. The breaks are: each of the eight programs left where it stood; the form of `ssh` not told; the list of helpers not emptied; a helper's name taken as a command; the script given to itself; the worktree's path left in a program that asks; `GIT_CONFIG` and `GIT_CONFIG_PARAMETERS` handed on; a relative folder of `PATH` kept, and `gh` and `du` found by it; a reading with an include on the branch kept; each of the three conditions not seen at a making; what was read not given to the making; a refused removal passed over; an unread configuration thrown as it is; the hooks kept at the first making and at a settle's; and `gh` given no rule. In the first run 27 of them held at least one failed case, which is the `seen red` of S41 to S45 and of `round-12#3`. The hooks kept at the first making survived it. The case "has a hook on each change of a ref see the making once" was written for it and fails against it in the second run.

```
node scripts/test-in-electron.mjs test/test_tmp_b1.test.ts … test/test_tmp_b28.test.ts
      Tests  54 failed | 1038 passed (1092)
node scripts/test-in-electron.mjs test/test_tmp_b1.test.ts test/test_tmp_b22.test.ts
      Tests  1 failed | 79 passed (80)
```

In the second run `test_tmp_b1` is the file of the cases with the stand-ins of `ssh`, the filter and the lister of refs each two seconds slower, and it passed.

**The set the phase ran**, under `node scripts/test-in-electron.mjs` in `apps/desktop`: 99 files, `Tests  1685 passed (1685)`. They are the files `git grep -l` found over `apps/desktop/test` that import one of the eight changed modules, or that count gits by `traced(` or `watchedGit`, with `citations`, `file-sizes`, `import-closure`, `tests-reading`, `waits-calls`, `load-rule`, `layers`, `case-candidates`, `held-stop`, `submodule-look`, `daemon-worktree-making` and `worktrees`. `node scripts/documents-check.mjs`: `The documents' leg passed: 8 documents, each with its Korean twin.`

**The run on the real path**, which the orchestrator takes and which answers Q4. The script stands at `<scratch>/1798318087-what-runs-outside-the-sandbox-was-seen/phase-8/real-path.mjs`, and its text follows, since a scratch folder can be cleared. From `apps/desktop` of the worktree, whose branch `origin` holds: `node <the script> <root>`, `<root>` being the worktree's top.

- It reads the commit that the branch stands at on `origin` by the daemon's `remoteBranchHead`, pushes that same commit to that same branch by the daemon's `pushCommit`, and reads the branch again. It moves nothing: git changes no ref for a commit the branch stands at, and refuses an older one where the branch moved meanwhile. Where `origin` holds no such branch, it ends before the push.
- It holds where it prints the same commit twice, `SAME`, and exits 0. Over HTTPS with a helper for the login, the line on helpers shows that git started at least one, and each from another folder.
- A failure looks like this: git's words after `git ls-remote origin exited with code 128:` or `git push to origin failed:`, such as `could not read Username`, where the helper did not answer from the main checkout; `Permission denied (publickey)` over SSH; the sentence that a git `did not end within 120 seconds and was stopped`; or `MOVED` with exit 1.
- It was run against a bare repository in a folder: it refused the branch that repository did not hold with exit 1, and printed `SAME` with exit 0 once it held it.

```js
// Run from apps/desktop: node <this file> <worktree>
// Reads the remote's branch, pushes that same commit to it, and reads it again, by the daemon's own code. It moves nothing: a push of the commit the branch stands at changes no ref, and git refuses an older one.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
const require = createRequire(join(process.cwd(), "package.json"));
const cwd = process.argv[2];
const folder = mkdtempSync(join(tmpdir(), "owlery-real-path-"));
const outfile = join(folder, "github.cjs");
// The two calls start no pane, so the terminal's module is left empty.
const noPane = { name: "no pane", setup: (on) => (on.onResolve({ filter: /^(?:electron|node-pty)$/ }, ({ path }) => ({ path, namespace: "none" })), on.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "" }))) };
await require("esbuild").build({ entryPoints: ["src/daemon/github.ts"], outfile, bundle: true, platform: "node", format: "cjs", plugins: [noPane], logLevel: "error" });
const { remoteBranchHead, pushCommit } = require(outfile);
const branch = execFileSync("git", ["symbolic-ref", "--short", "HEAD"], { cwd, encoding: "utf8" }).trim();
const trace = join(folder, "trace.txt");
const cli = { cwd, env: { ...process.env, GIT_TRACE: trace }, limitMs: 120_000 };
const before = await remoteBranchHead(cli, "origin", branch);
if (before === null) throw new Error(`origin holds no branch ${branch}, so nothing was pushed`);
console.log(`read:   origin's ${branch} stands at ${before}`);
await pushCommit(cli, "origin", before, branch);
console.log("pushed: that commit, to that branch");
const after = await remoteBranchHead(cli, "origin", branch);
const helpers = readFileSync(trace, "utf8").split("\n").filter((line) => /run_command: .*credential/u.test(line));
console.log(`read:   origin's ${branch} stands at ${after}`);
console.log(`helpers of the login that git started: ${helpers.length}, from another folder: ${helpers.filter((line) => line.includes("cd ")).length}`);
if (after !== before) process.exitCode = 1;
console.log(after === before ? "SAME" : "MOVED");
```

Cases that drive another program: none in `apps/desktop/test/git-programs.test.ts`: units of the daemon called in the case's own process, on real git, each awaited
- `apps/desktop/test/git-remote-programs.test.ts` "leaves nothing where the daemon's close ends git in one of them": the `abort` stands on the stand-in's git hanging at the step, shown reached by the `until` on its process id; the read of git's list stands on the making's end, shown reached by the awaited refusal
- none in the other cases of `apps/desktop/test/git-remote-programs.test.ts`: units of the daemon called in the case's own process, on real git and on a server the case runs itself, each awaited
