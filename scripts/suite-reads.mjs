// The documents of this repository that the desktop app's suite reads, as
// paths from the repository's top. A change of documents alone skips the
// suite in `scripts/gate.mjs` and in `.github/workflows/check.yml`, except a
// change that holds one of these, which the suite still runs for. A case
// opens such a document through `apps/desktop/test/own-repository.ts#ownFile`,
// which throws for a path this list does not hold, and for a test file it
// does not name among that path's readers.
//
// No import names a document a case opens, nor another file or folder of the
// repository a case reaches by its path, so the listing of the test files
// that read given paths, `apps/desktop/scripts/tests-reading.mjs`, names a
// document's readers from `SUITE_READERS` and the readers of every other
// place from `PATH_READERS`. A case reaches such a place through
// `apps/desktop/test/own-repository.ts#ownPath`, which throws for a place
// `PATH_READERS` does not hold, and for a reader it does not name among that
// place's readers. Two cases read every file under places a module of their
// own lists, as text, and `apps/desktop/test/reader-rows.test.ts` reads every
// module under `apps/desktop/test` so. `WALK_READERS` joins those places to
// them, which `ownPath` reads with `PATH_READERS`.
//
// The setup of every test file loads these maps at run time, through
// `own-repository.ts`, by a path the listing does not follow, so a change of
// them names the files that read them and not the whole suite:
// `apps/desktop/test/reader-rows.test.ts`, which holds them against the calls
// of the two helpers, is one of those files.
//
// The module imports only modules that import nothing, since `scripts/gate.mjs`
// imports it in a job with Node alone.
import { CASE_READS } from "../apps/desktop/scripts/citing.mjs";
import { FOLDERS } from "./file-sizes.mjs";

/** Each document the suite reads, from the repository's top, with the test files that open it, from the repository's top. */
export const SUITE_READERS = {
  // The source of every token's value, in both editions.
  "docs/design.md": ["apps/desktop/test/tests-reading.test.ts", "apps/desktop/test/themes.test.ts", "apps/desktop/test/view-new-inspection.test.ts"],
  "docs/design.ko.md": ["apps/desktop/test/themes.test.ts", "apps/desktop/test/view-new-inspection.test.ts"],
  // A case holds the sentence of both editions that names the two kinds of a run's folder the code counts.
  "docs/architecture.ko.md": ["apps/desktop/test/credential-places.test.ts", "apps/desktop/test/gate-leftovers.test.ts", "apps/desktop/test/role-signing.test.ts", "apps/desktop/test/run-files.test.ts", "apps/desktop/test/view-new-inspection.test.ts"],
  "docs/architecture.md": ["apps/desktop/test/credential-places.test.ts", "apps/desktop/test/gate-leftovers.test.ts", "apps/desktop/test/role-signing.test.ts", "apps/desktop/test/run-files.test.ts", "apps/desktop/test/tests-reading.test.ts", "apps/desktop/test/usage-forecast.test.ts", "apps/desktop/test/usage-hold.test.ts", "apps/desktop/test/view-new-inspection.test.ts"],
  // The method's definition, in both editions, whose sentence of the line Owlery writes a case holds, and whose rule of the check a repository names another.
  "docs/aicd.md": ["apps/desktop/test/pr-check-test-runner.test.ts", "apps/desktop/test/records-place-workflow-text.test.ts"],
  "docs/aicd.ko.md": ["apps/desktop/test/pr-check-test-runner.test.ts", "apps/desktop/test/records-place-workflow-text.test.ts"],
  // The rules of the suite's runs, in both editions, whose rule on load a case holds.
  "docs/testing.md": ["apps/desktop/test/load-rule.test.ts"],
  "docs/testing.ko.md": ["apps/desktop/test/load-rule.test.ts"],
  // This repository's records root: its `config.json` for the heavy commands, their inputs, the listing the daemon reads and the check that runs the suite, and its `README.md` for the marker it opens with.
  "agentory/config.json": ["apps/desktop/test/records-place-config.test.ts", "apps/desktop/test/role-session-listing.ts", "apps/desktop/test/test-runner.test.ts", "apps/desktop/test/version-files.test.ts"],
  "agentory/README.md": ["apps/desktop/test/records-place-config.test.ts", "apps/desktop/test/records-place-workflow-text.test.ts"],
  // The table of the pull request check's titles, in both editions, which holds a row for each title the list of accepted inspectors gives and the title of a hotfix branch, and the names of the files of a worktree's setup and of the variables of its ports.
  "README.md": ["apps/desktop/test/pr-check-hotfix.test.ts", "apps/desktop/test/pr-check-post.test.ts", "apps/desktop/test/worktree-ports.test.ts"],
  "README.ko.md": ["apps/desktop/test/pr-check-hotfix.test.ts", "apps/desktop/test/pr-check-post.test.ts", "apps/desktop/test/worktree-ports.test.ts"],
};

/** The documents the suite reads, from the repository's top. */
export const SUITE_READS = Object.keys(SUITE_READERS);

/**
 * Each place of the repository a case reaches by its path that is no
 * document (`scripts/gate-course.mjs#isDocument`), with the files that reach
 * it. A document stands in `SUITE_READERS`, since a change of documents alone
 * runs the suite only for one of those. A place is the path of a file or a
 * folder from the repository's top, with `/` between names and no trailing
 * `/`. A reader is the path from the top of a test file, or of a helper
 * module under `apps/desktop/test/` that holds the place's path for the test
 * files that import it. The listing names a place's readers for a path that
 * is the place or stands under it, and, for a place that is a JavaScript or
 * TypeScript module, for each module its imports reach at any depth, so a
 * module a declared script imports needs no place of its own. For a helper
 * it names each test file whose imports reach the helper.
 */
export const PATH_READERS = {
  "scripts/gate.mjs": ["apps/desktop/test/repository-gate.test.ts", "apps/desktop/test/gate-course.test.ts", "apps/desktop/test/gate-reruns.test.ts", "apps/desktop/test/tests-reading.test.ts", "apps/desktop/test/chain-gate.test.ts"],
  "scripts/documents-check.mjs": ["apps/desktop/test/documents-check.test.ts"],
  "scripts/file-sizes-notice.mjs": ["apps/desktop/test/file-sizes-notice.test.ts"],
  // A case copies the command beside a record of its own, which the command finds from its own place.
  "scripts/agenticseal-changes.mjs": ["apps/desktop/test/agenticseal-changes.test.ts"],
  "apps/desktop/scripts/tests-reading.mjs": ["apps/desktop/test/tests-reading.test.ts"],
  // The script bundles its entry, which it reads by a path of its own, so the entry is a place of its own and its imports are followed.
  "apps/desktop/scripts/settle.mjs": ["apps/desktop/test/settle.test.ts"],
  "apps/desktop/src/daemon/settle-main.ts": ["apps/desktop/test/settle.test.ts"],
  // Two helpers bundle the daemon a case ends in a process of its own, whose imports are followed too.
  "apps/desktop/test/cut-judgment-daemon.ts": ["apps/desktop/test/cut-daemon-run.ts"],
  "apps/desktop/test/cut-daemon.ts": ["apps/desktop/test/role-session-left.ts"],
  // A case bundles the runner, the full process, the process whose read hangs, or the one whose thread a call holds with the second thread of its stop, which it starts in a process of its own, whose imports are followed too.
  "apps/desktop/test/cut-runner.ts": ["apps/desktop/test/heavy-run-killed.test.ts"],
  "apps/desktop/test/full-process.ts": ["apps/desktop/test/bounded-git.test.ts"],
  "apps/desktop/test/full-process-shell.ts": ["apps/desktop/test/login-shell.test.ts"],
  "apps/desktop/test/hanging-read-process.ts": ["apps/desktop/test/stop-reads.test.ts"],
  "apps/desktop/test/held-stop-process.ts": ["apps/desktop/test/held-stop.test.ts"],
  "apps/desktop/src/daemon/held-stop-main.ts": ["apps/desktop/test/held-stop.test.ts"],
  // A case bundles the chain command and runs it inside a sandbox, in a process of its own, whose imports are followed too.
  "apps/desktop/src/daemon/chain-main.ts": ["apps/desktop/test/chain-command-gate-leftovers.test.ts"],
  // A case bundles the thread that reads the files git ignores, and starts it from the bundle.
  "apps/desktop/src/daemon/ignored-files-main.ts": ["apps/desktop/test/ignored-reads.test.ts"],
  // A helper bundles the program a crafter's git stores the records by, which git starts from the bundle.
  "apps/desktop/src/daemon/record-filter-main.ts": ["apps/desktop/test/record-filter-program.ts"],
  "apps/desktop/scripts/test-in-electron.mjs": ["apps/desktop/test/chain-command-gate-waits.test.ts", "apps/desktop/test/launcher-list.test.ts", "apps/desktop/test/screen-lock.test.ts", "apps/desktop/test/suite-ended-runs.test.ts", "apps/desktop/test/suite-environment.test.ts", "apps/desktop/test/suite-folder-runs.test.ts", "apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/test-failures.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/installed-electron.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  // A case copies the launcher with the modules it imports, and another writes the reporter's path into the configuration of a run it starts.
  "apps/desktop/scripts/suite-turn.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/suite-line.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/suite-port.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/suite-spare.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/suite-gate-wait.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/layers.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/launcher-words.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/screen-lock.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/kept-failures.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/suite-ends.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/suite-folder.mjs": ["apps/desktop/test/suite-folders-left.test.ts", "apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/suite-folders-left.mjs": ["apps/desktop/test/suite-turn.test.ts", "apps/desktop/test/installed-electron.test.ts"],
  "apps/desktop/scripts/test-failures.mjs": ["apps/desktop/test/test-failures.test.ts", "apps/desktop/test/test-failures-record.test.ts"],
  "apps/desktop/scripts/case-times.mjs": ["apps/desktop/test/case-times.test.ts"],
  // A case runs the lister of the candidates over the repository's own suite, the cases of its option `--new` name these folders to git, and the lister reads each file of code of these folders for its imports of the suite's helpers.
  "apps/desktop/scripts/case-candidates.mjs": ["apps/desktop/test/case-candidates-new.test.ts"],
  "apps/desktop/scripts": ["apps/desktop/test/case-candidates.test.ts", "apps/desktop/test/case-candidates-new.test.ts"],
  "scripts": ["apps/desktop/test/case-candidates.test.ts", "apps/desktop/test/case-candidates-new.test.ts"],
  // A build reads the tree's sources and the role bundle by paths of its own, which the entry of `test:app` in `Check inputs` selects. The listing reads from its text the entries it bundles.
  "apps/desktop/build.mjs": ["apps/desktop/test/run-app.ts", "apps/desktop/test/tests-reading.test.ts"],
  // The version and the pins a case compares with what a build or a setup wrote, the scripts that start the launcher, the copy the run's app folder holds, and a path a case hands the listing.
  "apps/desktop/package.json": ["apps/desktop/test/korean-receiver.test.ts", "apps/desktop/test/launcher-words.test.ts", "apps/desktop/test/pr-check-writer.test.ts", "apps/desktop/test/records-dialog.test.ts", "apps/desktop/test/records-place-workflow-text.test.ts", "apps/desktop/test/run-app.test.ts", "apps/desktop/test/run-app.ts", "apps/desktop/test/tests-reading.test.ts", "apps/desktop/test/version-files.test.ts"],
  // Product code a case calls reads the role bundle of the tree from the folder the case or its helper hands it.
  "apps/desktop/role-bundle": [
    "apps/desktop/test/cases-left-out.test.ts",
    "apps/desktop/test/changed-facts.test.ts",
    "apps/desktop/test/chain-command-run.ts",
    "apps/desktop/test/claude-adapter-cases.ts",
    "apps/desktop/test/daemon-role-sessions-cases.ts",
    "apps/desktop/test/daemon-word-questions.test.ts",
    "apps/desktop/test/role-bundle.test.ts",
    "apps/desktop/test/role-bundle-app.test.ts",
    "apps/desktop/test/role-bundle-findings.test.ts",
    "apps/desktop/test/role-bundle-frame.test.ts",
    "apps/desktop/test/role-bundle-opens.test.ts",
    "apps/desktop/test/role-bundle-review.test.ts",
    "apps/desktop/test/role-bundle-samples.test.ts",
    "apps/desktop/test/role-bundle-settle.test.ts",
    "apps/desktop/test/role-bundle-shared-skills.test.ts",
    "apps/desktop/test/role-bundle-taken.test.ts",
    "apps/desktop/test/role-bundle-test-runner.test.ts",
    "apps/desktop/test/role-bundle-texts.test.ts",
    "apps/desktop/test/role-bundle-wait.test.ts",
    "apps/desktop/test/wait-word.test.ts",
    "apps/desktop/test/role-session-git.test.ts",
    "apps/desktop/test/role-session-left.ts",
    "apps/desktop/test/role-session-records.test.ts",
    "apps/desktop/test/role-session-resume.test.ts",
    "apps/desktop/test/role-session-stopped.test.ts",
    "apps/desktop/test/screenshots-scene.ts",
    "apps/desktop/test/stage-models.test.ts",
    "apps/desktop/test/workflow.test.ts",
  ],
  // A case reads every file of the app's sources as text, for the numbers of the contract's rules they cite, another for the one that starts `/bin/ps`, and a third for those that start git by themselves.
  "apps/desktop/src": ["apps/desktop/test/process-list.test.ts", "apps/desktop/test/role-bundle-shared-skills.test.ts", "apps/desktop/test/worktree-starts.test.ts"],
  "apps/desktop/role-bundle/docs/forms/the-rule-changes.md": ["apps/desktop/test/pr-check-records.test.ts"],
  // A configuration of the guards' cases, one of the slowed process's and one of the fixtures of the waits and the case that runs imports it by its absolute path, and the lister of the candidates reads it for its imports.
  "apps/desktop/vitest.config.mts": ["apps/desktop/test/layers.test.ts", "apps/desktop/test/reach-guard.test.ts", "apps/desktop/test/slowed-process.test.ts", "apps/desktop/test/tests-reading.test.ts", "apps/desktop/test/fixture-projects.ts", "apps/desktop/test/case-candidates.test.ts", "apps/desktop/test/case-candidates-new.test.ts"],
  "apps/desktop/role-bundle/templates/records/sdd-round.md": ["apps/desktop/test/round-record.test.ts"],
  "apps/desktop/src/renderer/themes.css": ["apps/desktop/test/appearance.test.ts"],
  // A case reads every module of the window's page and the page itself.
  "apps/desktop/src/renderer": ["apps/desktop/test/themes.test.ts"],
  // A case compares Owlery's own workflow with the one a setup writes.
  ".github/workflows/owlery-inspection.yml": ["apps/desktop/test/records-place-workflow-text.test.ts", "apps/desktop/test/version-files.test.ts"],
  // A case reads the install's bound in the workflow, and a case hands its path to the listing of the test files that read given paths.
  ".github/workflows/check.yml": ["apps/desktop/test/check-workflow-reader.ts", "apps/desktop/test/check-workflow-result.test.ts", "apps/desktop/test/check-workflow.test.ts", "apps/desktop/test/tests-reading.test.ts"],
  // Paths a case hands the listing of the test files that read given paths, whose answer for each it holds.
  "apps/desktop/src/daemon/heavy-runs.ts": ["apps/desktop/test/tests-reading.test.ts"],
  "apps/desktop/src/renderer/index.html": ["apps/desktop/test/tests-reading.test.ts"],
  "apps/desktop/src/renderer/press.ts": ["apps/desktop/test/tests-reading.test.ts"],
  "pr-check/lib/small_change.py": ["apps/desktop/test/tests-reading.test.ts"],
  ".github/scripts/rerun-unstarted.mjs": ["apps/desktop/test/rerun-unstarted.test.ts", "apps/desktop/test/unplaced-checks.test.ts"],
  "scripts/checks-wait.mjs": ["apps/desktop/test/checks-wait.test.ts"],
  "scripts/records-check.mjs": ["apps/desktop/test/records-check.test.ts"],
  // A case hands the listing the path of these maps, and each other file here computes a place or a reader it gives `ownPath` or `ownFile`, which `apps/desktop/test/reader-rows.test.ts` cannot read from its text: a change of the maps runs it, and its own call throws where its row went.
  "scripts/suite-reads.mjs": [
    "apps/desktop/test/case-candidates.test.ts",
    "apps/desktop/test/case-candidates-new.test.ts",
    "apps/desktop/test/citations.test.ts",
    "apps/desktop/test/credential-places.test.ts",
    "apps/desktop/test/file-sizes.test.ts",
    "apps/desktop/test/gate-leftovers.test.ts",
    "apps/desktop/test/launcher-tree.ts",
    "apps/desktop/test/load-rule.test.ts",
    "apps/desktop/test/pr-check-post.test.ts",
    "apps/desktop/test/pr-check-test-runner.test.ts",
    "apps/desktop/test/records-place-config.test.ts",
    "apps/desktop/test/records-place-workflow-text.test.ts",
    "apps/desktop/test/role-signing.test.ts",
    "apps/desktop/test/run-files.test.ts",
    "apps/desktop/test/test-runner.test.ts",
    "apps/desktop/test/tests-reading.test.ts",
    "apps/desktop/test/themes.test.ts",
    "apps/desktop/test/version-files.test.ts",
    "apps/desktop/test/view-new-inspection.test.ts",
    "apps/desktop/test/worktree-ports.test.ts",
  ],
  "pr-check/lib/shots.py": ["apps/desktop/test/shot-links.test.ts"],
  "pr-check/skills/code-review/scripts/chain_check.py": ["apps/desktop/test/pull-request-checks-titles.test.ts"],
  // The check's modules load each other by path strings (`pr-check/lib/sibling.py#load`), so a case that runs the check or puts its library on Python's path reaches the folder whole, and a case reads the licence and the notice beside them.
  "pr-check": [
    "apps/desktop/test/chain-command-left.test.ts",
    "apps/desktop/test/chain-odd-base.test.ts",
    "apps/desktop/test/left-steps.test.ts",
    "apps/desktop/test/daemon-repositories-records-place.test.ts",
    "apps/desktop/test/hotfix-prefix.test.ts",
    "apps/desktop/test/inspection-state.test.ts",
    "apps/desktop/test/merged-rounds.test.ts",
    "apps/desktop/test/pr-check.test.ts",
    "apps/desktop/test/pr-check-base-gained.test.ts",
    "apps/desktop/test/pr-check-body.test.ts",
    "apps/desktop/test/pr-check-body-section.test.ts",
    "apps/desktop/test/pr-check-first-part.test.ts",
    "apps/desktop/test/pr-check-folder.test.ts",
    "apps/desktop/test/pr-check-gate.test.ts",
    "apps/desktop/test/pr-check-hotfix.test.ts",
    "apps/desktop/test/pr-check-merged-parts.test.ts",
    "apps/desktop/test/pr-check-moved-files.test.ts",
    "apps/desktop/test/pr-check-post.test.ts",
    "apps/desktop/test/pr-check-records.test.ts",
    "apps/desktop/test/pr-check-rule-changes.test.ts",
    "apps/desktop/test/pr-check-shared-commits.test.ts",
    "apps/desktop/test/pr-check-shots.test.ts",
    "apps/desktop/test/pr-check-small-change.test.ts",
    "apps/desktop/test/pr-check-submodules.test.ts",
    "apps/desktop/test/pr-check-test-runner.test.ts",
    "apps/desktop/test/pr-check-writer.test.ts",
    "apps/desktop/test/record-blocks.test.ts",
    "apps/desktop/test/record-lines.test.ts",
    "apps/desktop/test/record-texts.ts",
    "apps/desktop/test/records-check.test.ts",
    "apps/desktop/test/records-place-workflow-text.test.ts",
    "apps/desktop/test/round-record.test.ts",
    "apps/desktop/test/shared-state.test.ts",
    "apps/desktop/test/small-change.test.ts",
    "apps/desktop/test/test-runner.test.ts",
  ],
};

/**
 * Each place a case reads whole, as text and running none of it, with the
 * cases that read it, from the repository's top: the case of the bound on a
 * file's size, for each folder of `FOLDERS` of `scripts/file-sizes.mjs`, the
 * case of the citations of a unit, for each place of `CASE_READS` of
 * `apps/desktop/scripts/citing.mjs`, and the case of the rows of these maps,
 * for the suite's folder. The listing names a place's cases for a path that is
 * the place or stands under it, and follows no import of it.
 *
 * @type {Readonly<Record<string, readonly string[]>>}
 */
export const WALK_READERS = (() => {
  /** @type {Record<string, string[]>} */
  const walked = {};
  for (const folder of FOLDERS) (walked[folder] ??= []).push("apps/desktop/test/file-sizes.test.ts");
  for (const place of CASE_READS) (walked[place] ??= []).push("apps/desktop/test/citations.test.ts");
  (walked["apps/desktop/test"] ??= []).push("apps/desktop/test/reader-rows.test.ts");
  return walked;
})();
