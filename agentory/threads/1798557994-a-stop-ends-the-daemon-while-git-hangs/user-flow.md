# User flow: a stop ends the daemon while git hangs

```mermaid
flowchart TD
    hangs["Git hangs in something you pressed, such as a push, the making of a work item or the list of what a settle would remove, or in a release that closes"]
    act{"What do you do?"}
    asks["Owlery names the running sessions and asks whether to go on"]
    go{"Do you go on?"}
    stays["No session ends, and the press goes on waiting until git's ten minutes are over, and then fails"]
    window["You close Owlery's window or quit, and the background process later ends by itself"]
    writes["The commit, the push or the opening of a pull request you just began gets three seconds"]
    removal{"Does git remove a work item's folder?"}
    ends["The background process ends within ten seconds, and what waited for the hung git has failed"]
    long{"Has the removal ended within 15 seconds?"}
    says["Owlery says that the background process did not stop, with its process number, and stays open"]
    later["The background process ends once the removal has ended"]
    which{"Which did you choose?"}
    quit["Owlery quits"]
    restart["Owlery starts a new background process"]
    open["You open Owlery or its window loads again, and it starts a new background process"]
    again["You press the push again, or make the work item again where the list does not hold it"]

    hangs --> act
    act -->|"Quit Owlery Completely… or Restart Daemon…"| asks
    act -->|"A plain quit"| window
    asks --> go
    go -->|"Cancel"| stays
    go -->|"Yes"| writes
    window --> writes
    writes --> removal
    removal -->|"No"| ends
    removal -->|"Yes"| long
    long -->|"Yes"| ends
    long -->|"No, and you chose it from the menu"| says
    long -->|"No, and it ended by itself"| later
    says --> later
    later --> open
    ends --> which
    which -->|"Quit Owlery Completely…"| quit
    which -->|"Restart Daemon…"| restart
    which -->|"Neither"| open
    quit --> open
    restart --> again
    open --> again
```
