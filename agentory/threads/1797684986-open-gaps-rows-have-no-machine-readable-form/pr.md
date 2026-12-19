Closes #1609 and #1608. A closing memo's rows of `## Not verified` now stand in `aicd` blocks: each block holds the row's id, the item, who answers it and its state, and a closed row adds what closed it. The settle reads only those blocks, at the memo's top level, wherever they stand in the file. It keeps a work item's directory while a block is open. It also keeps it, and says why, where the memo holds no block, where a block does not read, and where a line leaves the memo unread, such as one that opens an HTML comment. Before, the settle matched a list of the lines the memo's table and prose took, so a memo spelt another way, or rendered as a second section, could read as one with no open row, and its directory left with a row still open.

A memo of the earlier table form is kept at every settle until it is rewritten as blocks, and the settle dialog says so. The role bundle's template and texts give the new form.

The frame's third phase, which checks a memo where the crafter stage writes it, is cut into #1626 of this release. A gap the third round found in the texts is deferred to #1627.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
