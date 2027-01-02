# Closing memo: 1798886452-a-start-of-git-costs-what-git-costs

## Not verified

```aicd
unverified: 1
item: The whole suite of apps/desktop, the repository-wide lint and the typecheck over the finished branch
answerer: the broad run: the orchestrator, once the review rounds have ended
state: closed
closure: ran `agentic gate` at `357bf9c90ebbe1ce407d4cd441293e38ab30fbfb`: exit 0, as `trail/gate.md` says
```

## Not done

- **The bound of #2290 is not met: a start with 47 folders on `PATH` costs more than twice one with two.** It costs 3.1 to 5.2 times as much where both are measured after the change, and 1.0 to 2.4 times what a start with two folders cost before it. Each range is over pairs taken at a load of the machine between 5 and 30. What is left is one look at each folder on the ways. A thread of its own that reads with no turn of its event loop would bring it nearer: 89 looks took it 0.15 to 0.21 ms of CPU, measured alone, and 8 took it 0.04 to 0.05 ms. It costs 13.8 MB of memory for as long as Owlery runs and 21 ms of CPU once, and needs another thread for each disk that does not answer. The orchestrator decided against it for the memory, and the issue stays open for this item.
- **The first start after a change in a folder on the ways costs what each start cost before**, since the ways are walked anew for the whole `PATH`. In 100 s on the owner's Mac, with agents at work, one such change came, so a walk of the changed part alone was not built. Where a folder high on the ways is written every second or two, such as the person's home by a program that runs all the time, the folders below it are walked at most starts, and little of the saving is left there.
- **Some folders of `PATH` are walked at each start, as before the change, and nothing is kept for them**: one whose way goes through a disk of another kind than that of `/`, a network's among them; one whose way goes through a folder written less than 2 s before; and one where the system does not say what stands, as in a folder the daemon may not open. The other folders are kept beside them. One folder that may not be opened added 0.1 to 0.9 ms of CPU to a start with 47 others.
- **A change under a disk mounted as a union over a folder of a way is not seen.** With such a mount, a link made in the covered folder shows through, and the time of the folder that the mount shows stays as it was. Only a program that had the covered folder open before the mount can make that change. Node's `statfs` gives no flag of a mount, so a start cannot tell one.
