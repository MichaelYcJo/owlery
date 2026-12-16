// The close blocks a crafter's pass appends under the sections of a batch
// record of line comments (`src/daemon/comment-batch.ts`), written into the
// record's text for the cases and the screenshot run that read what came
// back on a way back with its close.
const F = "```";

/** The batch record's text with one close block appended under each section, in its order, holding the verdict lines given; a null leaves its section open. */
export function withCloses(text: string, verdicts: readonly (string | null)[]): string {
  // The text before the first section, the heading, the batch block and `## Findings`, takes no close.
  const [opening = "", ...sections] = text.trimEnd().split(/\n(?=### [0-9]+\. )/u);
  return `${[opening, ...sections.map((section, at) => (verdicts[at] ? `${section}\n\n${F}iadd\n${verdicts[at]}\n${F}\n` : section))].join("\n")}\n`;
}
