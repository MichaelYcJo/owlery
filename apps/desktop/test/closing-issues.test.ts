// layer: logic
// Which issues a description closes (`src/daemon/closing-issues.ts`, #2063's
// `frame/design.md` H3, S16 to S18, and #1107's G7). What stands as code, a
// comment or a link's words was read off GitHub's renderer (`gh api markdown`,
// 2026-12-28), which draws a reference there as no link.
import { describe, expect, it } from "vitest";
import { closingIssues, issuesClosed } from "../src/daemon/closing-issues";

describe("the issues a description closes", () => {
  it("reads each keyword GitHub names, in any case and with a colon, before #<number>, and each issue once, ascending", () => {
    const text = ["Close #1", "closes #2", "CLOSED #3", "Fix #4", "fixes: #5", "Fixed #6", "RESOLVE #7", "Resolves #8", "resolved:  #9", "Closes #2", "closes #1"].join("\n");
    expect(closingIssues(text, "owner/project")).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(closingIssues("Closes #30\nFixes #4\ncloses #200", "owner/project")).toEqual([4, 30, 200]);
  });

  it("reads an issue of another repository as none, and one of this repository named in full, whatever its case", () => {
    expect(closingIssues("Closes other/place#5, closes Owner/Project#6, fixes owner/project#7 and resolves owner/project-two#8", "owner/project")).toEqual([6, 7]);
  });

  it("gives the issues of every repository by name, one that names none of the repository given, and each once (S10)", () => {
    expect([...issuesClosed("Closes Other/Place#5, closes #6, fixes [it](https://github.com/other/place/issues/5) and `closes other/place#8`", "Owner/Project")]).toEqual(["other/place#5", "owner/project#6"]);
  });

  it("reads no keyword inside a code span or a fenced code block, as GitHub reads none there, and reads one after either", () => {
    const quoted = "The pull request carries `Closes #73` where each item is met, and ``fixes `#74` `` too.";
    expect(closingIssues(quoted, "owner/project")).toEqual([]);
    const fenced = ["Before.", "```text", "Closes #75", "~~~", "fixes #76", "````", "Closes #77", "~~~", "fixes #78", "~~~~", "Resolves #79"].join("\n");
    expect(closingIssues(fenced, "owner/project")).toEqual([77, 79]);
    expect(closingIssues("```\nCloses #80", "owner/project")).toEqual([]);
    expect(closingIssues(["````", "```", "Closes #83", "````", "Fixes #84"].join("\n"), "owner/project")).toEqual([84]);
    expect(closingIssues(["```", "```js", "Closes #85", "```", "```closes #86", "```"].join("\n"), "owner/project")).toEqual([]);
    expect(closingIssues("``closes #88 `x``", "owner/project")).toEqual([]);
    expect(closingIssues("`a`closes #81 and `b`\nFixes #82", "owner/project")).toEqual([81, 82]);
    expect(closingIssues("The `long\nCloses #89` span of one paragraph.", "owner/project")).toEqual([]);
    expect(closingIssues("A `span`, then Closes\n\n#90 across a paragraph's end.", "owner/project")).toEqual([]);
  });

  it("reads a keyword after a backtick that opens no code span: one no run of its length closes in its own block, or one after a backslash, as GitHub reads a span inside one block (round 1's finding 2)", () => {
    expect(closingIssues("Press the ` key to open it.\n\nCloses #5\n\nThe `config` file.", "owner/project")).toEqual([5]);
    expect(closingIssues("A literal \\` mark.\n\nFixes #6 and the `x` path.", "owner/project")).toEqual([6]);
    expect(closingIssues("A literal \\` mark, then Fixes #8 and the `x` path.", "owner/project")).toEqual([8]);
    expect(closingIssues("Press ` here.\n```\ncode\n```\nCloses #7 and `x`.", "owner/project")).toEqual([7]);
  });

  it.each([
    { block: "a list item after a list item", description: "- Press the ` key\n- Closes #5\n- The `config` file.", closes: [5] },
    { block: "the line after a heading", description: "## The ` key\nCloses #6 and the `x` path.", closes: [6] },
    { block: "a list item after a paragraph", description: "A ` mark in a paragraph\n- Fixes #7 and the `x` path.", closes: [7] },
    { block: "an ordered list item", description: "A ` mark\n1. Fixes #8 and the `x` path.", closes: [8] },
    { block: "a heading after a paragraph", description: "A ` mark\n## Fixes #14 and the `x` path.", closes: [14] },
    { block: "the line after a thematic break", description: "A ` mark\n***\nFixes #9 and the `x` path.", closes: [9] },
    { block: "the line after a setext heading's underline", description: "A ` mark\n===\nFixes #10 and the `x` path.", closes: [10] },
    { block: "a block quote's first line", description: "A ` mark\n> Fixes #11 and the `x` path.", closes: [11] },
  ])("reads a keyword in $block after a backtick that opens no code span in the block before it, which that line ends with no blank line, as GitHub reads a span inside one block (round 2's finding 1)", ({ description, closes }) => {
    expect(closingIssues(description, "owner/project")).toEqual(closes);
  });

  it("reads no keyword inside a code span that runs across the lines of one block quote, whose later lines open no block of their own", () => {
    expect(closingIssues("> The `long\n> Closes #13` span of one quote.", "owner/project")).toEqual([]);
  });

  it("reads no keyword that is part of a longer word, none without a number after it, and the first reference alone of a list", () => {
    expect(closingIssues("The prefix #3, disclose #4 and closes the gap, then enclosed #5, fixes #", "owner/project")).toEqual([]);
    expect(closingIssues("Part of #10. Closes #11, #12", "owner/project")).toEqual([11]);
    expect(closingIssues("Closes #0 and fixes #7a", "owner/project")).toEqual([]);
  });

  it.each([
    ["the issue's address", "Fixes https://github.com/owner/project/issues/8."],
    ["the issue's address, its owner and its name in any case", "fixes: https://github.com/Owner/Project/issues/8, and more"],
    ["GH- before the number", "Fixes GH-8"],
    ["a link with a text", "Fixes [a text](https://github.com/owner/project/issues/8)"],
    ["a link whose words hold code and another number", 'Fixes [`#9` there](https://github.com/owner/project/issues/8 "title")'],
    ["a quoted line", "> Closes #8"],
    ["a line of a list, below an empty line", "- a\n\n    Closes #8"],
    ["a cell of a table", "a|b\n-|-\nCloses #8|`x`"],
    ["a heading", "# Closes #8"],
    ["the first of a list", "Closes #8, #7 and https://github.com/owner/project/issues/9"],
    ["below a code span that runs over a line's end", "The `long\nspan` is there. Closes #8"],
    ["below a comment on its line", "a <!-- fixes #7 --> Closes #8"],
    ["below a comment of its own", "<!--\nfixes #7\n--> Closes #8"],
    ["below a comment that holds a tag", "<!--\n<code>\n-->\n\nCloses #8"],
    ["below a tag's words in code", "a <code>fixes #7</code> Closes #8"],
    ["in a block of HTML", "<details><summary>Closes #8</summary>\n\nx\n</details>"],
    ["in a tag that shows its words", "<kbd>Closes #8</kbd>"],
    ["below a list of boxes", "- [ ] one\n- [x] two\n\nCloses #8"],
    ["below a comment of a block of HTML that holds an open tag", "<div>\n<!-- <b -->\n</div>\n\nCloses #8"],
    ["behind a tag that holds an address", '<b title="https://example.com">Closes #8</b>'],
    ["below a declaration that ends", "<!DOCTYPE html>\n\nCloses #8"],
    ["behind an address, a mention and a link", "See https://example.com/a, thanks @name and [this](https://example.com). Closes #8"],
    ["the issue's address in parentheses", "(closes https://github.com/owner/project/issues/8)."],
    ["below a tag whose name holds an underscore", "<details>\n> <issue_title>a</issue_title>\n</details>\n\n<details>\n<issue_title>a</issue_title>\n</details>\n\nCloses #8"],
    ["below a type's name in a block of HTML", "<pre>\nMap<String, Integer> found\n</pre>\n\nCloses #8"],
    ["behind a tag with no blank between two attributes", '<div>\n<img src="a.png" width="5"height="4"> Closes #8\n</div>'],
    ["behind tags with a quote inside a value, one that opens a name, a value in single quotes, one that is missing and one behind a slash", `<div>\n<img a=b="c> <img "d> <img a='>'> <img a=> <img/a=">"> Closes #8\n</div>`],
    ["behind a declaration that holds a sign of a tag", "<div>\n<!a <b> Closes #8\n</div>"],
    ["below a comment that ends with a sign more", "<div>\n<!-- a --!>\n</div>\n\nCloses #8"],
    ["below a comment that ends where it opens", "<div>\n<!-->\n</div>\n\nCloses #8"],
    ["behind a tag over two lines of a quote", '> a <b title=\n> "x">z</b> Closes #8'],
    ["behind a word in a paragraph that opens like a tag", "Map<String,\nInteger> is there. Closes #8"],
    ["below a line of many blanks", `a\n${" ".repeat(101)}\nCloses #8`],
    ["below a fence that holds a line behind many blanks", `\`\`\`\n- ${" ".repeat(101)}x\n\`\`\`\n\nCloses #8`],
  ])("reads %s as closing (S17)", (_, description) => {
    expect(closingIssues(description, "owner/project")).toEqual([8]);
  });

  it.each([
    ["a comment", "<!-- Closes #12 -->"],
    ["a comment over lines, with an empty one", "<!--\nCloses #12\n\nfixes #13\n-->"],
    ["a comment in a paragraph", "a <!-- x\nCloses #12 --> b"],
    ["a comment in a block of HTML that ends above it", "<details>\n<!--\n\nCloses #12\n-->\n</details>"],
    ["lines indented as code", "a\n\n    Closes #12"],
    ["lines indented as code in a list", "- a\n\n      Closes #12"],
    ["HTML's own code", "<code>Closes #12</code>"],
    ["HTML's own code over an empty line", "a <code>b\n\nCloses #12"],
    ["HTML's own code in another", "<code><code>x</code> Closes #12</code>"],
    ["a block that opens with <?", "<?php\nCloses #12\n?>"],
    ["a block that opens with <!", "<![CDATA[\nCloses #12\n]]>"],
    ["a block of <pre>", "<pre>\nCloses #12\n</pre>"],
    ["a <pre> inside a block of HTML", "<div><pre>Closes #12</pre></div>"],
    ["a link's words", "[Closes #12](https://example.com)"],
    ["the words of a link defined below", "[Closes #12][a]\n\n[a]: https://example.com"],
    ["a definition's words", "[Closes #12]: https://example.com"],
    ["a tag's own text", '<a title="Closes #12">x</a>'],
    ["an image's address", "Closes ![a](https://github.com/owner/project/issues/12)"],
    ["a link's words over two lines", "Read [the note that says it\ncloses #12 here](https://example.com) first."],
    ["an image's words over two lines", "![a picture\nthat fixes #12](https://example.com/a.png)"],
    ["the end of a bare address", "The branch is https://github.com/owner/project/tree/auto-fix #12 follows"],
    ["the end of a bare address in a block of HTML", "<div>\nSee https://example.com/docs/close #12\n</div>"],
    ["the end of an address without its scheme", "See www.example.com/fix #12"],
    ["a mention", "Thanks @fix #12"],
    ["a mail address", "Mail me@fix.fix #12"],
    ["the address of another page", "Closes https://github.com/owner/project/issues/12.html"],
    ["a link to another page", "Closes [a](https://github.com/owner/project/issues/12.html)"],
    ["the text below a tag whose quote never closes", '<div>\n<img alt="a>\n</div>\n\nCloses #12'],
    ["the text of a tag whose name holds an underscore", '<div>\n<a_b x="1"y="Closes #12">\n</div>'],
    ["the text of a tag over two lines of a quote, in a block of HTML", '> <div>\n> <img alt\n> title="Closes #12">\n> </div>'],
    ["the text of a tag over two lines of a quote, whose marks have a tab behind them", '>\t<div>\n>\t<img alt\n>\ttitle="Closes #12">\n>\t</div>'],
    ["the text of a tag that closes another", '<div>\n</b a=">Closes #12">\n</div>'],
    ["the text of a tag over two lines of a quote, in a paragraph", '> a <img alt\n> title="Closes #12"> b'],
    ["the text below a comment whose block ends before it does", "<details>\n<!-- <b>a</b>\n\nb\n-->\n</details>\n\nCloses #12"],
    ["the text below a comment whose list ends before it does", "- <!-- a\n\nb --> Closes #12"],
    ["the words behind a colon with no blank", "Closes:#12"],
    ["HTML's own link", '<a href="#x">Closes #12</a>'],
    ["the words of a video of HTML", "<video>Closes #12</video>"],
    ["a footnote of a list that nothing points to", "- [^1]: Closes #12"],
  ])("reads none in %s (S16)", (_, description) => {
    expect(closingIssues(description, "owner/project")).toEqual([]);
  });

  it.each([
    ["the address of another repository", "Closes https://github.com/owner/other/issues/12"],
    ["a link to another repository, whatever its words", "Closes [#12](https://github.com/owner/other/issues/12)"],
    ["an address whose host holds a capital", "Closes https://GitHub.com/owner/project/issues/12"],
    ["an address on another host", "Closes https://example.com/owner/project/issues/12"],
    ["a comment's address", "Closes https://github.com/owner/project/issues/12#issuecomment-1"],
    ["a pull request's address", "Closes https://github.com/owner/project/pull/12"],
    ["a target in brackets that open no link", "Closes [a](https://github.com/owner/project/issues/12"],
    ["a reference on the next line", "Closes\n#12"],
    ["an escaped sign", "Closes \\#12"],
    ["the text below a comment that never closes", "a <!-- b Closes #12"],
    ["the text of a table's row below a span a cell cuts", "a|b\n-|-\n`x|y` Closes #12|z"],
    ["the text of a table's row below a comment a cell cuts", "a|b\n-|-\nc <!-- x|y --> Closes #12|z"],
    ["the text of a table's row below a tag a cell cuts", 'a|b\n-|-\nc <b title="x|y"> Closes #12|z'],
    ["the lines of a table below one that opens HTML", "a|b\n-|-\n<b>|c\n`x` Closes #12"],
    ["the text below an address that holds a backtick", "https://a.b/` x Closes #12"],
    ["the text below a tag with no end in its block", "<div>\n<img a\n\nCloses #12"],
    ["a formula", "$`Closes #12`$"],
    ["a formula between two pairs of signs", "$$Closes #12$$"],
    ["a fence that holds a formula", "```math\nCloses #12\n```"],
    ["what a footnote holds", "[^1]: Closes #12"],
    ["a line behind many marks", `${"> ".repeat(60)}Closes #12`],
  ])("reads none in %s, where it is not certain that GitHub reads it (S18)", (_, description) => {
    expect(closingIssues(description, "owner/project")).toEqual([]);
  });
});
