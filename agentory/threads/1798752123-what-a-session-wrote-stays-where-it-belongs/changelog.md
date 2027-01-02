# Changelog: the Changes tab and the Files tab show a sign where a character cannot be seen

Issue #2075.

- **The Changes tab and the Files tab show a sign where code holds a character you cannot see (#2075).** A zero-width space, a word spelled in invisible characters or a character that turns the order of a line used to look like nothing, and an agent or a compiler reads each of them. Now a small sign such as `⟨U+202E⟩` stands in its place, set apart from the code, also in the file of a review's finding and in a file you edit. A line with a character that turns its order reads in the order it is written.
- **A file's name shows the same signs**, so you can tell two names apart that differ only by such a character. That is so at the head of a file, in the tree and in what the two tabs say about a file. A press still opens that very file.
- **Emoji and words in scripts such as Persian, Hindi, Thai and Arabic look as they did.** The carriage return that ends each line of a file from Windows has no sign, and one inside a line does.
- **The file itself does not change.** If you copy a line, you get the file's own text and no sign. In a file you edit, the left and right arrow keys pass a sign as one character, and so they do with Option. Backspace or Delete beside it, with Option or without, removes what it stands for and no letter next to it. What you type over a selection beside a sign, in Korean too, goes where the selection was, and a save writes what you typed.

**What to know:** In a file you edit, the byte order mark that some files start with has no sign. The same file has one in the Changes tab. A space that is only wider or narrower than usual has no sign. Other places that name a file, such as a work item's view beside the tabs and the inspection sheet, show the name without signs.
