Closes #2198.

If you renamed, deleted or archived a work item just as Owlery committed or pushed in its folder, git could list files as deleted that were on the disk, or the folder could go while the commit still ran in it. Each of the three now waits for its turn of the folder, reads again whether it can still do what you asked, and its dialog says that it waits. This is phase 2 of the work item; phase 1 merged as #2244.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
