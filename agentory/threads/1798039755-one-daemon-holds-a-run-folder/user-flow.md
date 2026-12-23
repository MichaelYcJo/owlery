# User flow: opening Owlery, and a background process that does not answer

```mermaid
flowchart TD
    open["Open Owlery"] --> lock{"Does an Owlery already run on this folder?"}
    lock -->|"Yes, and it answers"| front["Its window comes to the front, and the one you opened closes"]
    lock -->|"Yes, and it answers nothing for 20 seconds"| replaced["The frozen one is ended, and the one you opened starts itself again"]
    lock -->|"Yes, and Quit Owlery Completely is stopping its background process"| leaving["The one you opened closes, and none is left once the first has quit"]
    leaving --> open
    lock -->|"No"| window["The window opens"]
    lock -->|"No, and Owlery cannot take its lock on the folder"| dialog["A dialog says so and what to check, and no window opens"]
    dialog --> fix["Make the folder one you can write, or free space on its disk"]
    fix --> open
    replaced --> window
    window --> process{"Does a background process already run?"}
    process -->|"No"| starts["Owlery starts one, and the window shows your work"]
    process -->|"Yes, and it answers within the wait"| attaches["The window attaches to it and shows your work"]
    process -->|"Yes, and it is ending"| starts
    process -->|"Yes, and it does not answer"| silent["The window says that it does not answer, with its process number where that is known"]
    silent --> again["Quit Owlery and open it again"]
    again --> answers{"Does it answer now?"}
    answers -->|"Yes"| attaches
    answers -->|"No, and you have its number"| force["End the process with Force Quit in Activity Monitor, which cuts the sessions it runs"]
    answers -->|"No, and you have no number"| restart["Restart the Mac, which cuts the sessions it runs"]
    force --> open
    restart --> open
```
