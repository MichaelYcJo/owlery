# Changelog: a start of git costs less where your PATH names many folders

Issue #2290.

- **Owlery takes less of your Mac's processor each time it runs `git` or `gh`, most of all where your `PATH` names many folders (#2290).** Before it runs either, Owlery checks that no folder of `PATH` leads it to a program that an agent can write. Until now it looked through every folder each time. It now remembers what it found, and asks only whether the folders it went through are as they were. With 47 folders on `PATH`, what Owlery does before a `git` in a repository's main checkout took a fifth to a quarter of the processor time it took before. It still takes three to five times what it takes with two folders.
  - The check holds as before. If you add, replace or remove a `git` or a `gh` in one of those folders, or change a link that leads to one, the next start sees it. It does not see a change made beneath a disk that is mounted as a union over such a folder.
  - After such a change, and after any file or folder is added, removed or renamed in a folder Owlery went through, the next check looks through every folder again and takes about what it took before this change. So does the first check after Owlery's background process starts.
  - Some folders are still looked into each time: one on a network disk or on a disk of another format than your Mac's own, one that changed less than two seconds ago, and one that Owlery may not open. The other folders of `PATH` are not looked through with them.
