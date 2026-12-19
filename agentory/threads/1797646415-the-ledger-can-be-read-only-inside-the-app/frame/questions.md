# Questions for the planner: #76, the ledger can be read only inside the app, its first part

The issue left these judgments open, and the tree answered each. Nobody reopens them here.

- Whether the export is Markdown or a document of data: `frame/plan.md` *Alternatives considered* rows 1 to 3.
- Where the person starts the export and where the document lands on their machine: rows 4, 7, 8 and 17.
- Whether the ledger stays the daemon's file or its costs move into the repository's records: rows 5, 6 and 18.
- What a section holds of a work item the daemon no longer lists: rows 10 to 12.
- Which of an entry's fields the document leaves out: rows 13 and 14, on `frame/design.md` G2 and G4.
- What a repository with no entry is answered: rows 15 and 16.
- Whether the screenshot run gains a view: row 9, on `frame/design.md` G9.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Where the public ledger lives | The row "Where the public ledger lives" of `docs/roadmap.md` *Open decisions* is open, and the issue's first *Done when* item gives its answer to the owner. Which of the row's three places holds the published ledger? The tree cannot answer it and no probe can: it is where the project shows what its work costs, which the owner answers for. This first part builds the same under each answer, since each section of the document reads whole alone (`frame/design.md` H1). The answer decides what the next part of #76 builds. | a person | **In the repository**: the published ledger is a Markdown file of the repository. The next part writes the document into that file, and a commit the person reads carries it, so each change of the ledger shows in git's history and the file opens on GitHub without the app. The file's path is decided with it. The repository already publishes its first measurement this way (`frame/design.md` G12). **In each release's notes**: each release's notes carry the sections of the work items that release merged. The next part needs a choice of work items by release and a bound on the text's length, since GitHub bounds a release's notes; that bound was not read for this frame, and the framer of that part reads it. No one place then shows every work item. **On a web page**: a page built from the document holds the whole ledger. The next part needs a host, a build of the page and an act that publishes it, the most work of the three, and the page may lay the ledger out as neither of the other places can. | **In the repository**. Nothing this first part builds turns on it. | open |
