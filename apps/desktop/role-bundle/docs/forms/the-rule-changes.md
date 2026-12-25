# How a design states the rules it changes

The framer writes a design's `## Rule changes` in this form, the proofer
reads it at review, and the pull request check reads it at the pull request.
The settle after the release writes each operation into the policy root.

## Rule changes

A work item whose subject is the code states the rules it changes in its
design's `## Rule changes` section, one item per operation; which work item
edits the policy root directly instead is `skills/implement/SKILL.md`
*Document layout — two roots, three lifetimes*'s. The operation's line
comes first, then one field per line, indented two spaces. The section holds
these lines alone, with no code fence around them: a fence on this page marks
an example, and is no part of the form.

```
- change
  file: docs/forms/the-round-record.md
  section: The round record
  from: the sentence as it reads now.
  to: the sentence as it will read.
```

| Operation | Fields | What it says |
|---|---|---|
| `add` | `file`, `to`; `section` optional | `to` belongs at the end of the section's own text, before its first sub-heading. A `to` that is one table row belongs as the last row of the last table in that text. With no `section`, `to` is a new document, `file` |
| `change` | `file`, `section`, `from`, `to` | the text `from` quotes becomes `to` |
| `remove` | `file`, `section`; `from` optional | the text `from` quotes goes, or with no `from` the whole section, up to the next heading of its level or higher |
| `nothing` | `why` optional | changes no rule, and stands alone in the section |

```
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **The rule, as one bold sentence.** Its grounds, as prose, which
    continue on the lines below indented four spaces.
    check: apps/desktop/test/chain.test.ts
- remove
  file: docs/roadmap.md
  section: Releases and the tracker
  from: The sentence that goes.
```

```
- nothing
  why: the work changes what the code does and no rule of the policy root.
```

- `file` is a `.md` file of the policy root, `agentory/config.json`'s
  `Policy root` key (`docs` when absent), or of one of its groups:
  `<policy root>/<name>.md` or `<policy root>/<group>/<name>.md`, one group
  directory deep and no deeper, joined with `/` and holding no `\` or `:`,
  with no group named `.` or `..`. `section` is a heading's text at any
  level.
- **`from` is the text as the design's framer read it.** It locates the
  change for the settle and for a reviewer, and it is not a precondition: a
  `from` the section no longer holds is history. The settle compares it, and
  `to`, with runs of whitespace collapsed; every other character, emoji
  included, is matched as itself. A framer who changes text that another
  unsettled design's `from` also quotes, and who means to replace what that
  design's `to` writes, quotes that `to` as the `from`.
- **An operation's `to` stands in place of the text its `from` quotes, and
  of nothing else.** Text an earlier operation wrote on the same line, beyond
  what the `from` quotes, stands after the later operation. Where two
  unsettled designs' operations quote one text in one section, or the later
  one's `from` quotes only part of a line the earlier one's `to` writes, the
  later restates nothing of the earlier: the section keeps what each `to`
  adds, and where both cannot stand, the code the rule names decides. A
  later `to` that writes again, beyond its `from`, what an earlier `to`
  added puts that text on the line twice. A later `remove` whose `from`
  quotes only part of a line an earlier `to` wrote leaves the rest of that
  line, the earlier addition among it, standing without the text the
  `remove` took. A later `from` that the earlier operations, placed in
  merge order, took out of its section, or left in it more than once,
  places nowhere. The proofer names each at review.
- A value continues on the lines below it indented four spaces, and lands
  with that indent removed. A code span closes on the line that opens it: a
  line that begins inside a span an earlier line opened is refused at its
  line.
- A design that changes no rule writes the no-change block in place of the
  items, `- nothing` with the reason in its one field `why:`, and the block
  is read in that one spelling, in a code fence or out of one. The reason is
  the proofer's to read, and nothing refuses a block that lacks it. A first
  line that opens like it and is not it is no block: `- none` and
  `nothing — <why>`, where the section holds no operation, are prose, as the
  next item says.
- **A section that holds no operation is not refused for holding none.**
  Another tool writes one: the AgenticSeal plugin writes a table of `Rule` and
  `Document`, or one sentence that no rule changes. The pull request check
  names the section as one it did not read. The proofer reads it at review and
  the settler after the release, each as its definition states. A section is
  this form's where a line of it, in a code fence or out of one, is `- add`,
  `- change`, `- remove` or `- nothing` alone, or opens with `file:`,
  `section:`, `from:` or `to:`. Each of its lines is then held to the form. An operation written otherwise, with no such field below
  it, is not refused: the check's notice quotes the section's first line. A
  line that opens an HTML comment and a fence that never closes are refused in
  any section, since either hides lines from the reader.
- **Operations written in a code fence are read as the same operations
  without it**, by the check and by the settler, where the fence opens at the
  start of a line and its first line of text opens an operation. A heading in
  such a fence does not end the section: it is a line outside the form, and is
  refused.
- A block that does not match whole is refused at its line, and its design
  joins no group: the settle reads it whole.
- The section's heading is `## Rule changes`, spelt exactly so, and no
  other heading is read as it. A heading whose letters, case folded, are
  those of `Rule changes`, that is not that heading and that stands outside
  the section, is another section: the reader names it, the pull request
  check prints it at its line as one it did not read and refuses nothing for
  it, and the settle reads the design whole. Such a heading below level 2
  inside the section is a line of the section, refused where the section holds
  a line of the form, as any line outside an item is. Whether a named heading
  meant the section is the judgment of whoever reads the design, the proofer at
  review among them.

The pull request check reads the section with one reader, for each work
item whose `routing.md` it judges and, on a pull request that declares at
least one work item, for the `frame/design.md` of every work item that the
pull request's own commits add or change.

**An operation on a document that has a `.ko.md` edition carries one on that
edition, in the same design.** The settle writes only the sections its
groups name, so an edition that no operation names keeps its old text, and
after the settle the two editions state different rules. The design's framer
writes the edition's operation with the edition's own heading as its
`section` and the edition's own text as its `from`, and with a `to` that
says in Korean what the English `to` says; a check line stays English in
both. Whether the two `to` values say the same is review's to read: the
proofer's at the design's review, and the owner's at the settle's pull
request.
