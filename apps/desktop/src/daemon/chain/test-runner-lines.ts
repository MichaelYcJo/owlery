// What the inspection's prompt says of the check on GitHub that a work item's
// base names in `Test runner` as the one that runs the broad gate
// (docs/aicd.md, *The inspection and its check*): that the check answers for
// the suite in the place of a run Owlery takes on the machine, and what the
// branch changed of the key and of the files the check may run from. The
// check stands on the pull request's head, which opens after the inspection,
// so the inspector reads no result of it.
//
// The changes are read by `../test-runner-changes.ts`, and
// `prompts.ts#inspectionPrompt` places the lines. Nothing here reads a
// worktree.
import { asCode } from "../../shared/code-span";
import { TEST_RUNNER_KEY } from "../test-runner";
import type { RunnerChanges } from "../test-runner-changes";

/** The line of the prompt's list that stands where the gate's record is named, for the check `name` a base names in the records root's `config.json` at `config`: which check runs the broad gate and where, that no run of it in the gate's record at `record` is owed, and what the absent run is no ground for. */
export function runnerLine(name: string, config: string, record: string): string {
  return `- The broad gate: the work item's base names the check ${asCode(name)} in \`${TEST_RUNNER_KEY}\` of \`${config}\` as the one that runs the \`Broad gate\` command, on the pull request's head, and Owlery merges the pull request only once it passed there. Owlery owes no run of it on this machine before your inspection, so no run of it has to stand in \`${record}\` for your target. That check answers a claim that the suite passes, and the absent run is no ground for \`withheld\` or \`undecided\``;
}

/**
 * The paragraphs at the prompt's end on what the branch changed since the
 * commit it last shared with its base (`RunnerChanges`), each ended by an
 * empty line: the key with both values, `absent` where a commit's file lacks
 * it, whether or not the base names a check; and, where the base names the
 * check `name`, each changed path that may hold the check's steps, with the question
 * the inspector judges from the diff. None where nothing changed.
 */
export function runnerChangeLines(changes: RunnerChanges, name: string | null, config: string): string[] {
  const value = (said: string | null): string => (said === null ? "absent" : asCode(said));
  const { key, workflows } = changes;
  return [
    ...(key === null ? [] : [`The branch changed \`${TEST_RUNNER_KEY}\` of \`${config}\` since the commit it last shared with its base: ${value(key.before)} at that commit, ${value(key.after)} at your target. The key names the check on GitHub that runs the broad gate in the place of Owlery's run on the machine. Owlery reads it as the base holds it, so the change decides nothing for this work item and decides for each later one: read it as a claim to check.`, ""]),
    ...(name === null || workflows.length === 0
      ? []
      : [`The branch changed these paths since the commit it last shared with its base, and they may hold the steps of the check ${asCode(name)}, since a pull request's workflow runs from the pull request's own tree. Judge from what the branch changed there since that commit whether the check still runs the \`Broad gate\` command:`, ...workflows.map((path) => `- ${asCode(path)}`), ""]),
  ];
}
