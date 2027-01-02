# Changelog: the number of agents counts all the memory an agent holds

Issue #2239.

- **The number of agents Owlery proposes no longer rises because your Mac runs short of memory (#2239).** When memory gets tight, macOS squeezes part of what a program holds into less space, or moves it to disk. Owlery did not count that part. So an agent could look smaller the less room your Mac had, and Owlery could propose more agents than your Mac holds side by side. It now counts that part too. It also stops counting pages of files that macOS can drop at any moment, which made some agents look larger than they are.
  - **The number can be another one for a while after the update, and it can be higher or lower.** Measurements from before the update counted something else, so Owlery no longer uses them. Until it has measured five agents on your Mac, it takes 679 MB for each. After that it goes by what it measured.
  - The number moves only where your Mac's memory sets it, before the update or after. Where the processor's cores allow fewer agents than the memory, they set it. In the Machine dialog, the sentence under "Agents at once" says which of the two it is. It now ends with "An agent's memory counts what macOS has compressed of it.", once the background process of the new version runs.
  - A number you set yourself stays as it is.
  - As before, Owlery counts the agent itself and not the programs it starts, such as a test run. It looks once a minute, so memory an agent takes and gives back in between is not seen.
