// layer: logic
// A role's text as Owlery sends it to GitHub (`src/daemon/quiet-text.ts`):
// each form GitHub acts on is parted or led elsewhere, code stays byte for
// byte, and a stretch GitHub may read as prose is parted though it looks like
// code. What GitHub reads in each text was run against its renderer
// (`gh api markdown`) on 2026-12-28. The parts of a pull request's body that
// carry such a text stand in `pull-request-sections.test.ts`, and the release's
// in `release-close.test.ts`. A commit's message and a title are no Markdown:
// which closing words GitHub reads in a message was taken from its own drawing
// of 982 public commits, whose `issue-keyword` marks them, on the same day.
import { Parser } from "commonmark";
import { describe, expect, it } from "vitest";
import { closingsOf, quietMessage, quietText, quietTitle } from "../src/daemon/quiet-text";

const M = "<b></b>";
const ISSUE = "https://github.com/octocat/Hello-World/issues/12";
const PARTED = `https:${M}//github.com/octocat/Hello-World/issues/${M}12`;
const LED = "https://redirect.github.com/octocat/Hello-World/issues/12";

/** What a person reads of a text once it is drawn: the characters of its prose and its code, with none of its tags. */
function read(text: string): string {
  const walker = new Parser().parse(text).walker();
  const parts: string[] = [];
  for (let event = walker.next(); event !== null; event = walker.next()) if (event.entering && !event.node.type.startsWith("html_")) parts.push(event.node.literal ?? " ");
  return parts.join("").replace(/\s+/gu, " ").trim();
}

/** Each text a role may write, with the text Owlery sends. */
const FORMS: readonly (readonly [form: string, text: string, sent: string])[] = [
  ["a reference after a closing word", "Closes #12, and fixes: octocat/Hello-World#12", `Closes #${M}12, and fixes: octocat/Hello-World#${M}12`],
  ["the short form, in any case", "resolves GH-12 and gh-12, not XGH-12", `resolves GH-${M}12 and gh-${M}12, not XGH-12`],
  ["an issue's address", `fixes ${ISSUE}.`, `fixes ${PARTED}.`],
  ["a pull request's and a discussion's address, with none of its scheme or its host", "www.github.com/a/b/pull/3 and a/b/discussions/4", `w${M}ww.github.com/a/b/pull/${M}3 and a/b/discussions/${M}4`],
  ["an address between < and >", `<${ISSUE}> and <https://github.com/a/_b_/issues/1>`, `${PARTED} and https:${M}//github.com/a/\\_b\\_/issues/${M}1`],
  ["a link's target, whose title stays", `[text](${ISSUE} "fix #12")`, `[text](${LED} "fix #12")`],
  ["a link's words", `[fixes #12](${ISSUE}) and [${ISSUE}](${ISSUE})`, `[fixes #${M}12](${LED}) and [${PARTED}](${LED})`],
  ["a definition's target", `[the issue]\n\n[the issue]: ${ISSUE}`, `[the issue]\n\n[the issue]: ${LED}`],
  ["a target on another host, or on none", "[a](https://git.example.com/a/b/issues/12) [b](../issues/7)", "[a](https://git.example.com/a/b/issues/%312) [b](../issues/%37)"],
  ["an address in a tag, in a paragraph and in a block of HTML", `an <a href="${ISSUE}">issue</a>\n\n<div>\n<a href="${ISSUE}" title="#12">issue</a> #12\n</div>`, `an <a href="${LED}">issue</a>\n\n<div>\n<a href="${LED}" title="#12">issue</a> #${M}12\n</div>`],
  ["a mention of a person and of a team", "@octocat, @github/docs and _@octocat_, not a@example.com", `@${M}octocat, @${M}github/docs and _@${M}octocat_, not a@example.com`],
  ["an entity or an escape for a sign or a digit", "&num;12 &commat;name &#35;12 &#x23;12 \\#12 \\@name #&#49;2", `&num;${M}12 &commat;${M}name &#35;${M}12 &#x23;${M}12 \\#${M}12 \\@${M}name #${M}&#49;2`],
  ["a list, a quote, a heading and a table", "- closes #1\n  > closes #2\n\n## Closes #3\n\n| a |\n|---|\n| closes #4 |", `- closes #${M}1\n  > closes #${M}2\n\n## Closes #${M}3\n\n| a |\n|---|\n| closes #${M}4 |`],
  ["a sign inside another page's address, which is a link no more", "https://example.com/@octocat/x", `https:${M}//example.com/@${M}octocat/x`],
  ["a formula that holds a sign of its own at its end", "$$closes $#12$$$", `$$${M}closes $#${M}12$$$`],
  ["a reference behind a formula that names none", "$$x^2$$ of #12", `$$x^2$$${M} of #${M}12`],
  ["a bracket with a `^` that closes in another paragraph", "a [^b #12\n\nc] d", `a [^b #${M}12\n\nc] d`],
  ["an address in a tag below one whose quote never closes", `<div>\n<img alt='a>\n<b title="${ISSUE}">`, `<div>\n<img alt='a>\n<b title="${PARTED}">`],
  ["a formula between two pairs of signs", "$$closes #12 @octocat$$", `$$${M}closes #${M}12 @${M}octocat$$`],
];

/** Formulas the renderer takes the markup out of before it links what is left, so a sign joins what it names. Each is given as the signs that open it and what follows them. The mark between the two makes it no formula. */
const FORMULAS: readonly (readonly [what: string, signs: string, rest: string])[] = [
  ["holds a tag", "$$", "closes GH-<i></i>12$$"],
  ["holds a comment", "$$", "closes #<!-- -->12$$"],
  ["holds bold text", "$$", "closes #**12**$$"],
  ["holds a name in bold", "$$", "@__octocat__$$"],
  ["holds a part of the short form in bold", "$$", "closes G**H-12**$$"],
  ["holds struck text, over lines", "$$", "\ncloses #~~12~~\n$$"],
  ["holds a part of an address in bold", "$$", "closes https:/**/github.com/octocat/Hello-World/iss~~ues/12~~**$$"],
  ["holds an image", "$$", "closes G![](x)H-12$$"],
  ["opens around a tag", "$<i></i>$", "closes #**12**$$"],
  ["opens around the signs of bold text", "**$**$", "closes #**12**$$"],
];

/** Texts nothing is written into: code, and what GitHub reads no reference in. */
const KEPT: readonly (readonly [what: string, text: string])[] = [
  ["a code span", `Run \`closes #12 @octocat\` in \`src/a.ts:12\` with \`\`@scope/\`a\` #1\`\` and \`${ISSUE}\`.`],
  ["a code span of a table's cell, one that holds an escaped bar among them", "| `#12` | b |\n|---|---|\n| `a \\| b` | `a \\| @scope/package` |"],
  ["a fence, at the edge, in a list and in a quote", "```ts\ncloses #12 @octocat\n```\n\n- a\n\n  ~~~\n  #12\n  ~~~\n\n> ```\n> @octocat\n> ```"],
  ["lines indented as code", "Run:\n\n    closes #12 @octocat"],
  ["an image's words, another page's address in a target, and an address between < and >", "![fixes #12](https://example.com/a.png) [a](https://example.com/@octocat) [b](#12) <https://example.com/@octocat>"],
  ["an address that leads to an issue and refers to none", `${LED} and [a](${LED})`],
  ["a tag whose name holds an underscore, with no blank between two attributes", '<div>\n<a_b x="#12"y="@octocat">\n</div>'],
  ["a tag of a block of HTML over two lines of a quote", '> <div>\n> <img alt\n> title="#12">\n> </div>'],
  ["code below a line of many blanks", `a\n${" ".repeat(101)}\n\`#12\``],
  ["an entity whose number reads like a reference", "a &#8212; b &#x2014; c"],
  ["a formula that names nothing", "$$E = mc^2$$ and $$\\rho gh + g(h-1) \\cdot a_{i} < b$$"],
  ["two signs in code, before a reference in code", "`kill $$` and `#12`"],
];

/** Texts whose reference or mention looks like code or like a link's target. GitHub reads each as live but three, which another text around them can make live: the span that reaches over a line's end, the fence that never closes and the line behind many marks. */
const LIVE: readonly (readonly [why: string, text: string])[] = [
  ["a backtick that pairs with one of a paragraph below", "fixes `#12 and\n\nthen ` here"],
  ["a backtick that pairs with one of another line, which another reading ends there", "a ` b\nc ` d `#12`"],
  ["a code span two cells of a table part", "| a | b |\n|---|---|\n| ` x | #12 ` |"],
  ["a row of a table that opens HTML", "| a |\n| - |\n<b>\n`#12`"],
  ["a backtick a bare address takes in", "https://example.com/`x #12 `"],
  ["a formula in a line", "$`#12`$"],
  ["a formula in a fence", "```math\n#12\n```"],
  ["a backtick inside a tag", '<a title="`">x</a> #12 `'],
  ["a backtick inside a comment", "a <!-- ` --> b ` c `#12`"],
  ["a backtick inside a tag that a quote's mark parts", '> a <b title=\n> "`">z</b> ` c `#12`'],
  ["code in a block of HTML", "<div>\n`#12`\n</div>"],
  ["what a footnote holds indented", "a [^1]\n\n[^1]: note\n\n    @octocat"],
  ["a fence that never closes", "Look:\n\n```\n#12"],
  ["a target of brackets that hold a link already", "[a [b](https://example.com) c](#12)"],
  ["a definition that stands inside a paragraph", "a\n[b]: #12"],
  ["an image's words that a footnote's note ends", "a[^1] ![b\n[^1]: #12](x)"],
  ["a tag below one whose quote never closes", `<div>\n<img alt="a>\n</div>\n\n<b title='">#12'>`],
  ["a word behind a letter that only looks like one of a tag", 'a <\u017fx title="#12"> b\n\n<div>\n<\u017fx title="@octocat">\n</div>'],
  ["a word behind a blank that parts no tag's name", 'a <b\u00a0title="#12"> b\n\n<div>\n<img\u00a0title=">@octocat">\n</div>'],
  ["a mention behind a letter that is none of ASCII", "\u017f@octocat"],
  ["what stands behind `<!` and a small letter, which is no declaration", "<!x closes #12 @octocat>"],
  ["a line behind more marks than are read", `${"> ".repeat(60)}\`#12\``],
];

describe("a role's text on its way to GitHub", () => {
  it.each(FORMS)("parts %s, or leads it to the address that refers to nothing, and reads as it was written", (_, text, sent) => {
    expect(quietText(text)).toBe(sent);
    expect(read(sent)).toBe(read(text));
  });

  it.each(KEPT)("leaves %s byte for byte", (_, text) => {
    expect(quietText(text)).toBe(text);
  });

  it.each(LIVE)("parts what looks like code or a target and may be prose: %s", (_, text) => {
    expect(quietText(text)).toBe(text.replace(/#(?=12)|@(?=octocat)/gu, `$&${M}`));
  });

  it.each(FORMULAS)("opens a formula that %s with the mark, and writes no other into it", (_, signs, rest) => {
    expect(quietText(`${signs}${rest}`)).toBe(`${signs}${M}${rest}`);
    expect(quietText(`${signs}${M}${rest}`)).toBe(`${signs}${M}${rest}`);
  });

  it("parts a sign in a footnote's label with a hyphen, at the note and where the text points to it, in any case, since GitHub draws a number there and loses the note of a label that holds a tag", () => {
    const sent = "a[^#-12], b[^@-Octocat] and c[^gh--12]\n\n[^#-12]: the note stands here\n\n- [^@-octocat]: and here\n- [^GH--12]: and here";
    expect(quietText("a[^#12], b[^@Octocat] and c[^gh-12]\n\n[^#12]: the note stands here\n\n- [^@octocat]: and here\n- [^GH-12]: and here")).toBe(sent);
    expect(quietText(sent)).toBe(sent);
  });

  // GitHub's renderer drops what stands behind the first tag of such brackets, unless one parts the `^` from them.
  it.each([
    ["with no note", "see [^#12], c", "see [%^#%12], c"],
    ["with no note, more than one sign and other brackets in them, over lines", "a [^x #12 [b]\n@octocat] c", "a [%^x #%12 [b]\n@%octocat] c"],
    ["whose note stands in code", "a [^#12]\n\n```\n[^#12]: x\n```", "a [%^#%12]\n\n```\n[^#12]: x\n```"],
    ["whose words hold a blank, which no label of a note does", "a [^b #12]\n\n[^b #12]: c", "a [%^b #%12]\n\n[%^b #%12]: c"],
  ])("parts the `^` too in brackets that open with one, %s, so that a person reads what stands in them", (_, text, sent) => {
    expect(quietText(text)).toBe(sent.replaceAll("%", M));
    expect(read(quietText(text))).toBe(read(text));
  });

  it("reads a tag with no end in one pass, however long it is", () => {
    for (const text of ["<a:".repeat(60_000), `<a ${"b".repeat(60_000)}`]) expect(quietText(`<div>\n${text}`)).toBe(`<div>\n${text}`);
  });

  it("gives its own result back", () => {
    for (const [, text] of [...FORMS, ...KEPT, ...LIVE]) expect(quietText(quietText(text)), text).toBe(quietText(text));
  });
});

describe("the closing words of a commit's message (#2063, H4)", () => {
  /** Each closing of a message, as its words, its repository and its number. */
  const closings = (message: string): string[] => closingsOf(message, "owner/project").map(({ words, repository, number }) => `${words} | ${repository}#${String(number)}`);

  it.each([
    ["each word GitHub names, in any case, with a colon or none", "close #1 closes #2 Closed: #3 FIX #4 fixes:#5 fixed #6 resolve #7 resolves #8 resolved #9", ["close #1", "closes #2", "Closed: #3", "FIX #4", "fixes:#5", "fixed #6", "resolve #7", "resolves #8", "resolved #9"].map((words, index) => `${words} | owner/project#${String(index + 1)}`)],
    ["another repository's issue and the short form", "fixes other/place#7, resolves gh-8", ["fixes other/place#7 | other/place#7", "resolves gh-8 | owner/project#8"]],
    ["an address of an issue and of a pull request, with an anchor or a query, on any host", "Fixes: https://github.com/a/b/issues/12. Closes https://github.com/a/b/pull/13#issuecomment-1; fixes https://git.example.com/a/b/issues/14?x=1", ["Fixes: https://github.com/a/b/issues/12 | a/b#12", "Closes https://github.com/a/b/pull/13#issuecomment-1 | a/b#13", "fixes https://git.example.com/a/b/issues/14?x=1 | a/b#14"]],
    ["a reference below its word, and one between backticks with it", "Closes\n#15 and `fixes #16`", ["Closes\n#15 | owner/project#15", "fixes #16 | owner/project#16"]],
    ["the first of a list alone", "Closes #17, #18", ["Closes #17 | owner/project#17"]],
  ])("are read as GitHub reads them: %s", (_form, message, expected) => {
    expect(closings(message)).toEqual(expected);
  });

  it("are none before a reference with no closing word right before it, one in backticks, brackets or parentheses, a longer word, a discussion, and a page below a pull request", () => {
    for (const message of ["feat: greet (#12)", "It closes the gap #12 left", "Part of #12", "fixes `#12`", "closes [#12](https://github.com/a/b/issues/12)", "fix (#12)", "_fixes #12_", "prefix #12", "fix(ui): #12", "closes #0", "fixes #12a", "Closes https://github.com/a/b/discussions/12", "fixes https://github.com/a/b/pull/12/files"]) expect(closings(message), message).toEqual([]);
  });

  it("say where the reference stands in the message", () => {
    const message = "fix: greet\n\nCloses other/place#12.";
    const [closing] = closingsOf(message, "owner/project");
    expect(closing).toMatchObject({ reference: "other/place#12" });
    expect(message.slice(closing?.at)).toBe("other/place#12.");
  });
});

describe("a merge's message (#2063, S10)", () => {
  it.each([
    ["each form of a reference after a closing word, one between backticks with it among them", "fixes #1, `closes gh-2`, Resolved: other/place#3\nand closes\nhttps://github.com/a/b/pull/4#x.", "fixes `#1`, `closes `gh-2``, Resolved: `other/place#3`\nand closes\n`https://github.com/a/b/pull/4#x`."],
    ["a reference with no closing word before it, and a mention", "feat: greet (#12)\n\nPart of #1, as @name asked", "feat: greet (#12)\n\nPart of #1, as @name asked"],
    ["a kept issue, however its repository is cased and however it is named", "fixes #7, closes Owner/Project#7, resolves https://github.com/owner/PROJECT/issues/7", "fixes #7, closes Owner/Project#7, resolves https://github.com/owner/PROJECT/issues/7"],
    ["another repository's issue of a kept one's number", "fixes other/place#7 and fixes #7", "fixes `other/place#7` and fixes #7"],
  ])("closes no issue but the kept ones, and gives itself back: %s", (_form, message, sent) => {
    const kept = new Set(["owner/project#7"]);
    expect(quietMessage(message, "owner/project", kept)).toBe(sent);
    expect(quietMessage(sent, "owner/project", kept)).toBe(sent);
  });
});

describe("a title (#2063, S9)", () => {
  it.each([
    ["a closing word before a reference, and a mention", "Crash after closes #12 for @name", "Crash after closes `#12` for `@name`"],
    ["an address after a closing word, a team and a package's scope", "fixes https://github.com/a/b/issues/12 by @org/team, bump @types/node", "fixes `https://github.com/a/b/issues/12` by `@org/team`, bump `@types/node`"],
    ["a reference with no closing word before it", "Follow #12 up (#13), as me@example.com says", "Follow #12 up (#13), as me@example.com says"],
    ["code: a closing word in it reaches a merge's message, and a mention in it notifies nobody", "Quote `closes #12` and `@name`", "Quote `closes `#12`` and `@name`"],
    ["a mention behind a backtick that opens no code", "Press ` as @name does", "Press ` as ``@name`` does"],
  ])("holds nothing live, and gives itself back: %s", (_form, title, sent) => {
    expect(quietTitle(title)).toBe(sent);
    expect(quietTitle(sent)).toBe(sent);
    expect(closingsOf(sent, "owner/project")).toEqual([]);
  });
});
