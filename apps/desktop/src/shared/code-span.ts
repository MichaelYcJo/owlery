// One text as a code span of Markdown, which a sentence of the inspection
// sheet and of a pull request's body holds where the text is a name another
// program or a person wrote, so a backtick in it breaks no span. The window
// reads it back with `renderer/view/inspection.ts#codeParts`.

/** A text that is not empty as one code span, in the form `codeParts` reads back to the text: fenced by one more backtick than the longest run it holds, with a space inside each fence where it begins or ends with a backtick, or begins and ends with a space and is not all spaces, which the reader takes off (issue #1699's R1). */
export function asCode(text: string): string {
  const fence = "`".repeat(Math.max(0, ...[...text.matchAll(/`+/gu)].map(([run]) => run.length)) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") || (text.startsWith(" ") && text.endsWith(" ") && text.trim() !== "") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}
