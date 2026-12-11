(() => {
  "use strict";

  function createCourse() {
    function options(items) {
      return items.map(([id, label, feedback, cue]) => ({ id, label, feedback, cue }));
    }

    function choice(prompt, items, answer, details) {
      return { type: "choice", prompt, options: options(items), answer, ...details };
    }

    function spot(prompt, items, answer, markers, details) {
      return { ...choice(prompt, items, answer, details), type: "spot", markers };
    }

    function order(prompt, steps, answer, details) {
      return { type: "order", prompt, options: options(steps), answer, ...details };
    }

    function match(prompt, rows, items, details) {
      return { type: "match", prompt, options: options(items), rows: rows.map(([label, answer]) => ({ label, answer })), ...details };
    }

    const tools = [
      ["drone", "Drone"],
      ["gps", "GPS"],
      ["magnetometer", "Magnetometer"],
      ["satellite", "Satellite"],
      ["rover", "Rover C4"],
      ["gpr", "GPR"]
    ];

    const computer = [
      ["screen", "Monitor"],
      ["mic", "Microphone"],
      ["camera", "Camera"],
      ["speakers", "Speakers"],
      ["mouse", "Mouse"],
      ["keyboard", "Keyboard"]
    ];

    const outputs = [
      ["speak", "Speech synthesizer"],
      ["print", "Printer"],
      ["braille", "Braille display"]
    ];

    const apps = [["powerpoint", "PowerPoint"], ["word", "Word"], ["excel", "Excel"]];
    const appTasks = [
      ["Text for the exhibit sign", "word"],
      ["A slideshow of the photos", "powerpoint"],
      ["A table and chart of visitor counts", "excel"]
    ];

    const accessOptions = [
      ["hearing", "Hearing aid"],
      ["tts", "Text to speech"],
      ["zoom", "Screen magnification"],
      ["climb", "Paraclimbing equipment"],
      ["stt", "Speech to text"]
    ];
    const accessRequests = [
      ["Nour wants to read the place names in larger letters.", "zoom"],
      ["The visitor wants to hear the recording through his compatible hearing aid.", "hearing"],
      ["The visitor wants the tablet to read her typed question aloud.", "tts"],
      ["Reem answered aloud and the visitors want to read her answer.", "stt"],
      ["A climber with a limb difference wants to take part.", "climb"]
    ];

    const windowsOptions = [
      ["update", "Check for an app update"],
      ["restart", "Restart the computer"],
      ["reinstall", "Uninstall and reinstall the app"],
      ["support", "Ask the teacher for help"]
    ];
    const fileFolders = [["downloads", "Downloads"], ["picture", "Pictures"], ["documents", "Documents"], ["search", "The search box near Start"]];
    const evidenceOptions = [
      ["book", "A book about the school's history"],
      ["survey", "A survey about visitors' favorite photo"],
      ["record", "The test log for both sign locations"],
      ["experiment", "A test of chalk colors"]
    ];
    const gateMarkers = [
      { id: "a", label: "A · Center line", x: 50, y: 55 },
      { id: "b", label: "B · Near the library", x: 66, y: 46 }
    ];

    const before = [
      spot("Pin the bell on the map", [
        ["library", "By the library door", "Find the same corner by the stairs in both pictures. Put the bell pin there."],
        ["stairs", "By the stairs"]
      ], "stairs", [
        { id: "stairs", label: "Stairs", x: 45, y: 36, landmark: "stairs" },
        { id: "library", label: "Library door", x: 66, y: 46, landmark: "arch" }
      ], {
        context: "Look for the clue under the bell in the photo. Find the same clue on the map.",
        preview: "yard", reference: "bell", hint: "Match the corner by the stairs in the photo to the same place on the map.",
        success: "The bell pin matched the stairs in both pictures."
      }),
      choice("Tell the visitor where to meet you", [
        ["there", "Meet her over there.", "The visitor stopped at the hall entrance and asked where to go.", "The visitor is looking for the meeting spot."],
        ["library", "Meet Reem by the library door.", "", "The visitor found the library door."]
      ], "library", {
        context: "The visitor is in the yard. Reem is standing by the library door.",
        preview: "visitors", hint: "Name a place the visitor can find.",
        success: "The visitor read the directions and found the library door."
      }),
      order("How will you test the route?", [
        ["note", "Record who arrived"],
        ["sign", "Put up the arrow sign"],
        ["try", "Let the visitors try the route"]
      ], ["sign", "try", "note"], {
        context: "Put the cards in order from first to last.",
        preview: "notepaper", hint: "The visitors need to see the sign first. Record what happened after they try the route.",
        success: "You tested the sign and recorded the result in your notebook."
      }),
      choice("Which arrow helped more visitors?", [
        ["first", "The first arrow"],
        ["second", "The second arrow", "Look at how many of the four visitors understood each arrow."]
      ], "first", {
        context: "Three out of four understood the first arrow. One out of four understood the second.",
        preview: "read-chart", values: [["First", 3], ["Second", 1]], max: 4,
        hint: "Compare how many visitors understood the sign in each test.", success: "The first arrow helped three visitors find the way."
      })
    ];

    const after = [
      spot("Pin the photo shelf on the map", [
        ["door", "By the door", "Look for the landmark next to the shelf in the photo. Find it on the map."],
        ["window", "By the window"]
      ], "window", [
        { id: "door", label: "Door", x: 27, y: 69, landmark: "arch" },
        { id: "window", label: "Window", x: 72, y: 31, landmark: "window" }
      ], {
        context: "Look at the clue next to the shelf in the photo. Put the shelf pin by that clue on the library map.",
        preview: "library", reference: "shelf", hint: "The window appears in both the photo and the map.",
        success: "The shelf pin is now by the window."
      }),
      choice("Tell your classmate where the file is", [
        ["window", "Get the photo file from the shelf by the window.", "", "Your classmate found the photo file."],
        ["up", "Get the file from up there.", "Your classmate looked at two shelves and asked which one you meant.", "Your classmate is standing in front of two shelves."]
      ], "window", {
        context: "There is more than one shelf in the library.",
        preview: "visitors", hint: "Include the file name and a nearby landmark.",
        success: "Your classmate went to the shelf by the window and found the file."
      }),
      order("Put the sign test in order", [
        ["ask", "Ask visitors whether they could read it"],
        ["show", "Show the sign on the screen"],
        ["make", "Prepare the sign"]
      ], ["make", "show", "ask"], {
        context: "The sign is still blank. The visitors will try reading it.",
        preview: "notepaper", hint: "Make the sign and show it on the screen before the visitors try reading it.",
        success: "The visitors saw the sign and tried reading it."
      }),
      choice("Which font could more visitors read?", [
        ["first", "The first font", "Count how many visitors could read each font."],
        ["second", "The second font"]
      ], "second", {
        context: "Two out of five read the first font. Four out of five read the second.",
        preview: "read-chart", values: [["First", 2], ["Second", 4]], max: 5,
        hint: "Compare the two counts. Each test had five visitors.",
        success: "The sign was printed in a font four out of five visitors could read."
      })
    ];

    const lessons = [
      {
        title: "Where was the entrance?", trail: "Entrance", subject: "Scientific exploration tools",
        setup: "The school technician left readings from two spots. The old plan shows a corner of the foundation next to the doorway.",
        reem: "If I draw a door in the middle of the field, the team might think it's a new goal. Let's check first.",
        visual: "survey", theme: "survey", evidence: "The old door's location",
        reward: "The corner under the tiles matched the plan. Reem marked the doorway on the field's center line.",
        bridge: "My picture is on paper. Can we make a copy for the exhibit screen?",
        routes: [
          {
            title: "Explore the map", kind: "spatial", description: "Zoom in and look at layers beneath the tiles.",
            tasks: [
              choice("Which image shows the metal cover by the library?", [
                ["satellite", "Satellite image", "This shows the whole school and street from above. Get a closer look at the yard to see the cover.", "Wide view of the school"],
                ["drone", "Drone image", "", "Close view of the yard"],
                ["gps", "GPS pin", "The pin tells us where to look. An image shows what the cover looks like.", "Location coordinates"]
              ], "drone", {
                context: "The drone flew closer to the yard. The satellite captured the school and street together.",
                preview: "survey", hint: "Look for a detailed view of the small area around the cover.",
                success: "The metal cover by the library showed up in the drone image."
              }),
              match("Match each tool to the evidence it gives", [
                ["A pin showing the spot", "gps"], ["A buried feature found by radar", "gpr"],
                ["A magnetic field reading near iron", "magnetometer"], ["A 3D view showing location and depth", "rover"]
              ], tools.filter(([id]) => id !== "drone" && id !== "satellite"), {
                preview: "survey", context: "Switch between layers in the preview to see how they differ.",
                hint: "GPS shows location. GPR detects buried features. A magnetometer measures the magnetic field. Rover C4 shows location and depth in 3D.",
                success: "Your map now shows a location, a radar reading, a metal signal, and a depth reading."
              }),
              spot("Pin the old doorway on the map", [
                ["a", "A · On the field's center line"], ["b", "B · Near the library", "The signal at B tells us there's metal. Check the radar layer for a corner shape."]
              ], "a", gateMarkers, {
                preview: "survey", defaultLayer: "scan",
                context: "The GPR layer shows a corner at A and a small separate feature at B. Find the one that matches the old plan.",
                hint: "Match the shape of the foundation beside the door on the old plan.",
                success: "The corner at A matches the foundation by the doorway."
              })
            ]
          },
          {
            title: "Read the technician's log", kind: "logic", description: "Pick a tool for each question and compare the readings.",
            tasks: [
              match("Choose a tool for each job", [
                ["A wide view of the school and street", "satellite"], ["Close view of the yard", "drone"],
                ["The spot's location on the map", "gps"], ["Use radar to detect a buried feature", "gpr"],
                ["Measure the magnetic field near an iron object", "magnetometer"], ["A 3D image showing location and depth", "rover"]
              ], tools, {
                preview: "field-log",
                hint: "Think about what the job needs. Is it a picture, a location, a radar reading, a magnetic reading, or a 3D view with depth?",
                success: "Each job now has a reading that can answer it."
              }),
              choice("Give Reem a spot and a clue from the log", [
                ["depth", "A, because the feature is 40 cm deep.", "Forty centimeters tells us the depth. Look for the reading that matches the shape on the plan."],
                ["b", "B, because the metal signal is stronger.", "That signal helps us find iron. Compare the shape shown beside the doorway."],
                ["a", "A, because the feature matches the corner on the foundation plan."]
              ], "a", {
                preview: "field-log", context: "Look through the log. Reem wants to know which reading connects a spot to the doorway.",
                hint: "The old plan shows a corner of the foundation next to the doorway.",
                success: "Reem clipped the reading for corner A beside the photo in her notebook."
              })
            ]
          }
        ],
        transfer: choice("What shows how deep the feature is by the guava tree?", [
          ["gps", "GPS", "We already know the spot. We need a reading that shows depth."],
          ["rover", "Rover C4"], ["drone", "Drone", "The drone shows the surface of the yard. Find a tool that makes a 3D view of what lies underneath."]
        ], "rover", {
          context: "The technician found a buried feature near the tree with radar. Show Reem a 3D view that includes its depth.",
          preview: "survey", defaultLayer: "depth",
          hint: "Look for the scanner that draws the feature underground and gives its depth.",
          success: "The Rover C4 view opened with the depth marked beside the feature."
        })
      },
      {
        title: "Get the photo on screen", trail: "Devices", subject: "Computers and their components",
        setup: "Reem has a paper photo and a description to record. Help her get both ready to open again at the exhibit.",
        reem: "Look, my hand covered the door in the first shot. Take another and leave room for a caption.",
        visual: "devices", theme: "devices", evidence: "A photo and recording of the door",
        reward: "The old photo is now a file you can open. Uncle Said's recording is next to it.",
        bridge: "The photo makes it look like the door is still by the street. Leave me a line to write where it was.",
        routes: [
          {
            title: "Wire up the exhibit", kind: "spatial", description: "Send the photo and sound through the right devices.",
            tasks: [
              choice("A visitor tapped the tablet and the photo appeared. What did the touchscreen do?", [
                ["out", "It acted as an output only.", "The photo appeared. The tap also sent a command to the tablet."],
                ["both", "It accepted touch as input and showed the photo as output.", "", "Tap → Photo appears"],
                ["in", "It acted as an input only.", "The tablet received the tap. Look at what the screen showed next."]
              ], "both", {
                context: "Compare the desktop, laptop, and tablet in the preview.",
                preview: "devices", hint: "Ask what went into the tablet and what came out.",
                success: "The same screen received the tap and displayed the photo."
              }),
              match("Connect each job to the device that does it", [
                ["Capture the photo of the door", "camera"], ["Record Reem's voice", "mic"], ["Type the file name", "keyboard"],
                ["Select and move the photo", "mouse"], ["Display the photo after processing", "screen"], ["Play Reem's recording", "speakers"]
              ], computer, {
                context: "Input devices send data in. The CPU processes it, then an output device shows or plays the result.",
                type: "wire", preview: "flow", hint: "The camera captures images and the microphone captures sound. The monitor shows the image and the speakers play the sound.",
                success: "The photo appeared on the monitor and the recording was ready to play."
              }),
              match("Match three ways to share the same description", [
                ["A paper copy to hang at the exhibit", "print"], ["Raised dots you can read by touch", "braille"], ["Written words read aloud", "speak"]
              ], outputs, {
                preview: "flow", hint: "Use a printer for paper, a Braille display for touch, and a speech synthesizer to read words aloud.",
                success: "The exhibit has the description on paper, in Braille, and as spoken words."
              }),
              order("Get the photo ready to reopen after recess", [
                ["open", "Reopen the photo from the exhibit folder"], ["capture", "Take a clear photo"], ["save", "Save the file in the exhibit folder"]
              ], ["capture", "save", "open"], {
                preview: "windows", hint: "Take the photo, save the file, and then open it again.", success: "You closed the preview and reopened the photo from the folder."
              })
            ]
          },
          {
            title: "Write the instructions", kind: "language", description: "Send a step to your classmate and let them try it.",
            tasks: [
              choice("Send instructions to the classmate at the tablet", [
                ["mouse", "Find a mouse so the tablet can display the photo.", "Your classmate has a touchscreen. Explain what the tap does and what the screen shows."],
                ["both", "Tap the photo button. The screen will receive your tap and show the photo.", "", "The photo appeared on the tablet."],
                ["screen", "Look at the screen and wait for the photo to open by itself.", "Your classmate is waiting for instructions to open the photo."]
              ], "both", {
                context: "Your classmate is opening the exhibit for the first time. There is a desktop, a laptop, and a tablet.",
                preview: "message", hint: "The tablet screen can receive a tap and show the result.",
                success: "Your classmate tapped the button and saw the photo on the same screen."
              }),
              match("Finish the instructions for the photo and recording", [
                ["“Take a photo of the paper with the …”", "camera"], ["“Select and move the photo with the …”", "mouse"],
                ["“Type the file name with the …”", "keyboard"], ["“Record the description with the …”", "mic"],
                ["“After the computer processes the photo, look at it on the …”", "screen"], ["“Listen to the recording through the …”", "speakers"]
              ], computer, {
                context: "The CPU processes the input. Then the computer can show the photo and play the sound.",
                preview: "message", hint: "Look at the action in each sentence and choose a tool that does it.",
                success: "Your classmate followed your instructions and sent a clear photo with a recording."
              }),
              match("Finish a reply for each request", [
                ["“Print the description with the …”", "print"],
                ["“Read the description as raised dots on the …”", "braille"],
                ["“Read the written words aloud with a …”", "speak"]
              ], outputs, {
                preview: "message", hint: "Listen or read for the key detail: paper, touch, or spoken words.",
                success: "Each visitor got the description the way they asked for it."
              }),
              choice("What should your classmate do to find both files after recess?", [
                ["close", "Close the photo preview now.", "Your classmate asked, “Which folder do I open when I get back?”"],
                ["save", "Save the photo and recording in the exhibit folder. Open them from there after recess.", "", "Both files were saved in the exhibit folder."],
                ["print", "Print the recording so you can open it later.", "A printer puts things on paper. Tell your classmate to save both files and return to the folder."]
              ], "save", {
                preview: "message", hint: "Pick a folder they can find again and tell them its name.",
                success: "Your classmate saved both files and opened them from the folder."
              })
            ]
          }
        ],
        transfer: match("Record Uncle Said's story and play it for visitors", [
          ["Capture his voice in the recording", "mic"], ["Play his voice for visitors", "speakers"]
        ], computer, {
          context: "Uncle Said remembers the sound of the school door closing. Reem will save the recording beside the photo.",
          preview: "flow", sample: "gate", hint: "Pick one device to record and another to play the sound.",
          success: "Reem opened the audio file. Listen to the door move in the speaker preview."
        })
      },
      {
        title: "Where do the words go?", trail: "Operating systems", subject: "Operating systems",
        setup: "Reem will type “The school door was here.” The exhibit has a Windows computer and an Android tablet.",
        reem: "I typed the first letter. What happened inside the computer before it appeared?",
        visual: "systems", theme: "systems", evidence: "The Door Was Here sign",
        reward: "You saved the sign as a file. The sentence appears beside the photo at the exhibit.",
        bridge: "Nour can see the map. Let's make the place name by the center line bigger.",
        routes: [
          {
            title: "Follow the computer's steps", kind: "logic", description: "Sort the cards and see how the first letter appears.",
            tasks: [
              match("Sort the computer cards", [
                ["Windows", "os"], ["Android", "os"], ["Word, PowerPoint, and Excel", "application"], ["CPU", "hardware"]
              ], [["application", "Applications"], ["hardware", "Hardware"], ["os", "Operating system"]], {
                preview: "systems", hint: "The operating system manages the device and runs apps. The CPU is the part that processes data.",
                success: "Windows or Android runs the app. The CPU is a physical part of the device."
              }),
              order("Follow the sentence from the moment the app opens", [
                ["show", "The operating system helps display the result"], ["process", "The CPU processes the data"],
                ["start", "The operating system opens Word"], ["type", "The keyboard sends the letters in"]
              ], ["start", "type", "process", "show"], {
                preview: "systems", hint: "Open the app and type the letters. The CPU processes the data so the result can appear.",
                success: "“The school door was here” appeared on the exhibit screen."
              }),
              match("Which program suits each exhibit task?", appTasks, apps, {
                preview: "systems", hint: "Use Word for documents, PowerPoint for slides, and Excel for tables and charts.",
                success: "You saved the Door Was Here file. Each exhibit task now has a program."
              })
            ]
          },
          {
            title: "Give each part a line", kind: "language", description: "Let each part tell Reem what it does.",
            tasks: [
              match("Match each line to the part that says it", [
                ["“I manage the computer and open the writing app.”", "windows"],
                ["“I'm the operating system on the exhibit tablet.”", "android"],
                ["“I'm the app that gives you a page to write on.”", "word"],
                ["“I'm the part that processed the data you entered.”", "cpu"]
              ], [["cpu", "CPU"], ["word", "Word"], ["android", "Android"], ["windows", "Windows"]], {
                preview: "message", hint: "Look for the action in each line. Does it run apps, give you a page, or process data?",
                success: "Reem heard from the operating system, the app, and the CPU. The sentence is ready."
              }),
              choice("The sentence is typed. Choose the CPU's reply to Reem", [
                ["open", "I opened the writing app for you.", "Opening apps is the operating system's job. Choose the reply about processing data."],
                ["process", "I processed the letters. The operating system helps show the result on screen.", "", "The school door was here."],
                ["print", "I printed the sentence on paper.", "Printing is the printer's job. The sentence is on the screen now."]
              ], "process", {
                preview: "systems", hint: "The CPU processes the data that came in from the keyboard.",
                success: "The letters appeared on the screen in the preview."
              }),
              match("Name a program for each message to your classmate", [
                ["“Write the sign in …”", "word"],
                ["“Show the photos in order in …”", "powerpoint"],
                ["“Make a table and chart of visitor counts in …”", "excel"]
              ], apps, {
                preview: "message", hint: "Think about what you need to make with each program.",
                success: "Your classmate finished all three jobs and saved the sign."
              })
            ]
          }
        ],
        transfer: choice("Which program lets you make a table and chart for both rounds?", [
          ["word", "Word", "This opens a page for writing. Look for a program that makes tables and charts."],
          ["excel", "Excel"], ["powerpoint", "PowerPoint", "This opens a slide. Reem wants a table where she can add up the counts."]
        ], "excel", {
          preview: "systems", hint: "This program puts numbers in cells and can turn them into a chart.",
          success: "The table for both rounds opened. Reem pinned the sign beside the door photo."
        })
      },
      {
        title: "Who can use the exhibit?", trail: "Access", subject: "Assistive technology",
        setup: "Visitors want to read the map, hear the story, and ask questions in ways that work for them.",
        reem: "Nour asked me to make the place name bigger. Let's try it and ask if she can read it.",
        visual: "access", theme: "access", evidence: "A map you can enlarge",
        reward: "Visitors can now enlarge the map and read the transcript of the recording.",
        bridge: "I need to change one photo before we test the route. Wait … the screen froze.",
        routes: [
          {
            title: "Try the tools", kind: "spatial", description: "Enlarge the map, send audio to a hearing aid, and try changing speech to text.",
            tasks: [
              choice("Which view helps Nour read the library name?", [
                ["normal", "Regular display size.", "Nour can see the map and wants the words and pictures to be clearer."],
                ["zoom", "Enlarge the words and pictures.", "", "Library door"]
              ], "zoom", {
                preview: "access", context: "Compare “Regular size” and “Magnify” in the preview.",
                hint: "Screen magnification makes text and pictures larger.",
                success: "Nour read “Library door” in the enlarged preview."
              }),
              match("Match each tool to what the visitor needs", accessRequests.slice(1), accessOptions, {
                preview: "access", context: "Pick a tool for listening, changing how words are shared, or helping the climber.",
                hint: "A compatible hearing aid plays the recording. Check whether to start with text or speech. Paraclimbing equipment helps the climber take part.",
                success: "The phone sent the audio, the tablet shared the question and answer, and the climbing sign was ready."
              })
            ]
          },
          {
            title: "Reply to the visitors", kind: "language", description: "Name the tool and tell the visitor what it will do.",
            tasks: [
              match("Finish your replies to the three visitors", [
                ["“We'll make the words and pictures bigger with …”", "zoom"],
                ["“We'll play the recording from a phone connected to a …”", "hearing"],
                ["“We'll have the tablet read your question aloud with …”", "tts"]
              ], accessOptions, {
                preview: "message", hint: "Nour wants larger text, one visitor wants to use his hearing aid, and another wants to hear her typed question.",
                success: "Nour read the name, the visitor heard the recording, and the tablet read the question aloud."
              }),
              choice("Reem answered aloud. The visitor wants to read her answer. What will you tell her?", [
                ["tts", "We'll turn the written words into speech.", "The tablet is waiting for written words. Reem's answer is a recording right now."],
                ["stt", "We'll turn Reem's speech into text you can read.", "", "The photo was taken from the street."],
                ["zoom", "We'll make the map bigger on the screen.", "Magnification makes the screen clearer. First we need a written copy of Reem's answer."]
              ], "stt", {
                preview: "message", hint: "We have a voice recording and need written words.",
                success: "Reem's answer appeared as text in the visitor's message."
              }),
              choice("Choose a sentence for the sports sign", [
                ["climb", "Paraclimbing equipment can be adapted to help the climber take part."],
                ["hearing", "A hearing aid helps the climber climb.", "A hearing aid helps someone hear. Pick a tool that helps with climbing."],
                ["zoom", "Making the words bigger helps the climber climb.", "Magnification helps with reading. The sign explains how equipment helps with climbing."]
              ], "climb", {
                preview: "message", context: "A climber with a limb difference is getting ready to take part.",
                hint: "Connect the tool to what the person wants to do.",
                success: "The tool's description appeared under the climber's picture on the sports sign."
              })
            ]
          }
        ],
        transfer: choice("Help your classmate read the recorded message", [
          ["tts", "Turn text into speech."], ["stt", "Turn speech into text."], ["zoom", "Enlarge the picture."]
        ], "stt", {
          preview: "access", context: "The yard is noisy. A visitor left a voice message about the door's location.",
          hint: "Start with what you have right now. It's a recording.",
          success: "The location appeared in writing beside the photo."
        })
      },
      {
        title: "The screen is stuck on the old photo", trail: "Fixes", subject: "Technology problems and solutions",
        setup: "The photo is stuck and the clock in the preview has stopped. Reem needs the slideshow back before testing the route.",
        reem: "I clicked for the next photo. Let's see what stopped working.",
        visual: "windows", theme: "trouble", evidence: "The slideshow is working again",
        reward: "The clock moved and the photo changed. The exhibit is ready for the first test of the route.",
        bridge: "Some visitors by the library are asking for directions. Shall we record who can find the way on their own?",
        routes: [
          {
            title: "Test a fix", kind: "logic", description: "Find the problem and check what happens on the exhibit computer.",
            tasks: [
              order("Get the frozen slideshow working again", [
                ["open", "Reopen the saved slideshow once the computer responds"],
                ["restart", "Restart the computer if the screen is still frozen"],
                ["system", "Use Ctrl + Alt + Del in the simulation"]
              ], ["system", "restart", "open"], {
                type: "repair", preview: "windows", context: "The pointer and clock both stopped. Try the buttons on the exhibit computer.",
                hint: "Open the system options first. Restart if the screen stays frozen.",
                success: "The clock moved after the restart, and the saved slideshow opened."
              }),
              order("The computer works, but the map app won't open. Put the fixes in order", windowsOptions, [
                "restart", "update", "reinstall", "support"
              ], {
                preview: "windows", context: "Only try the next step if the problem is still there.",
                hint: "Restart first. Then check for an update, reinstall if needed, and ask for help if it still won't open.",
                success: "As soon as the app works, you can move on."
              }),
              choice("The clock works, but the pointer won't move. What should you try first?", [
                ["replace", "Replace the mouse right away.", "Check the connection before you replace the mouse."],
                ["connect", "Make sure the mouse cable is plugged in properly.", "", "The mouse was plugged in and the pointer moved."],
                ["search", "Look for the photo in the search box.", "The photo is already on screen. The pointer is what won't move."]
              ], "connect", {
                preview: "windows", hint: "If the cable is connected and the pointer stays still, restart and then try another mouse.",
                success: "The cable is back in place. The pointer responds to the mouse again."
              }),
              match("Choose where to look for each file", [
                ["Photo of the door", "picture"], ["Word document", "documents"], ["A file you just downloaded", "downloads"],
                ["A missing file whose name you know", "search"]
              ], fileFolders, {
                preview: "windows", hint: "Check the folder for that type of file. If you still can't find it, search by name.",
                success: "Reem found the picture file and opened it at the exhibit."
              })
            ]
          },
          {
            title: "Talk Reem through a fix", kind: "language", description: "Ask Reem what she sees and send her a step to try.",
            tasks: [
              choice("Reem says, “I click the photo and nothing moves.” What will you ask?", [
                ["color", "What color is the picture?", "We can see the picture. Ask a question that tells you whether the computer responds."],
                ["clock", "Is the clock ticking? Does the pointer move?", "", "Reem says the clock and pointer have both stopped."],
                ["name", "What was the file called?", "The slideshow is already open. Ask if the computer responds at all."]
              ], "clock", {
                preview: "message", hint: "Checking both the clock and pointer helps you tell a mouse problem from a frozen computer.",
                success: "Reem said both had stopped, so start with the frozen-screen simulation."
              }),
              match("Send a first step for each problem Reem described", [
                ["“The clock and pointer have both stopped.”", "system"], ["“The map app won't open.”", "restart"],
                ["“The clock works, but the pointer won't move.”", "connect"], ["“I had a photo and now I can't find it.”", "picture"]
              ], [
                ["connect", "“Check that the mouse cable is connected.”"], ["picture", "“Open the Pictures folder first.”"],
                ["system", "“Try Ctrl + Alt + Del in the simulation.”"], ["restart", "“Restart the computer.”"]
              ], {
                preview: "message",
                hint: "Start with a step that fits the problem Reem described.",
                success: "Reem tried each step and told you what happened."
              }),
              match("Reem still needs help. Pick her next step", [
                ["“The screen stayed frozen after I opened the system options.”", "restart"],
                ["“I restarted, but the app still won't open.”", "update"],
                ["“I updated the app, but it still won't open.”", "reinstall"],
                ["“I checked the mouse cable and restarted. The pointer still won't move.”", "replace"],
                ["“I checked Pictures, Documents, and Downloads. The file is still missing.”", "search"]
              ], [
                ["update", "“Check for an app update.”"], ["restart", "“Restart the device.”"],
                ["search", "“Type the file name in the search box near Start.”"],
                ["reinstall", "“Try uninstalling and reinstalling the app in the simulation.”"],
                ["replace", "“Try a different mouse.”"]
              ], {
                preview: "message", hint: "Read what she tried last. Send only the next step.",
                success: "Reem got the slideshow back and asked you to try the next photo."
              }),
              choice("If the problem continues, who could you tell and what would you say?", [
                ["again", "I'll keep repeating the same step.", "Reem has already tried that step. Tell someone who can help what happened."],
                ["help", "I'll ask the teacher and explain what stopped working and what we've tried."],
                ["vague", "I'll just say the computer is broken.", "Tell the teacher what stopped working and what you've tried so they know where to start."]
              ], "help", {
                preview: "message", hint: "A teacher or family member can help if they know the problem and what you've tried.",
                success: "The teacher understood the problem and could pick up where you left off."
              })
            ]
          }
        ],
        transfer: order("The keyboard on another computer won't type. Put the fixes in order", [
          ["help", "Ask the teacher and explain what I tried"], ["replace", "Try another keyboard"],
          ["connect", "Check the keyboard connection"], ["restart", "Restart the device"]
        ], ["connect", "restart", "replace", "help"], {
          preview: "windows", hint: "Check the connection, then restart. Try another keyboard before asking for help.",
          success: "The teacher knew where to start after seeing the steps you tried."
        })
      },
      {
        title: "Where should the arrow go?", trail: "Data", subject: "Collecting and analyzing data",
        setup: "We tried the same arrow by the library and at the hall entrance. In each test, four visitors started from the same place.",
        reem: "I've still got the sign. Where did it help more people find the way on their own?",
        visual: "rounds", theme: "data", evidence: "The exhibit arrow and visitor chart",
        reward: "The arrow went up at the hall entrance. The sign and visitor chart are beside it.",
        bridge: "Let's stand at the line and see which way the first visitor comes from.",
        routes: [
          {
            title: "Count from the test log", kind: "logic", description: "Read the two rounds and add up the visitor counts.",
            tasks: [
              choice("Reem wants to know who arrived without asking for help. Which sheet should she open?", [
                [...evidenceOptions[0], "The book tells the school's history. Look for the sheet that records who arrived."],
                [...evidenceOptions[1], "The survey asks which photos people liked. Look for the counts of who arrived."],
                evidenceOptions[2],
                [...evidenceOptions[3], "That test is about seeing chalk clearly. Find the log for both sign locations."]
              ], "record", {
                preview: "records", hint: "Pick a source you can trace that answers the question about who arrived.",
                success: "The log shows when each test took place and how many visitors arrived at each location."
              }),
              choice("What happened across both rounds?", [
                ["tie", "Both locations helped the same number of people.", "Check each row. Count the people who found the way without asking."],
                ["hall", "The hall helped more people in both rounds, with 7 arrivals versus 3 in total."],
                ["library", "The library helped more people in the second round.", "In the second round, 2 arrived at the library and 4 at the hall."]
              ], "hall", {
                preview: "rounds", context: "Check each round and the combined totals in the preview.",
                hint: "Add 1 and 2 for the library, then 3 and 4 for the hall. Compare both rounds.",
                success: "The hall had more arrivals in both rounds. The counts support your choice."
              }),
              order("Put the steps for showing the test results in order", [
                ["graph", "Show the difference with a bar chart in Excel"], ["compare", "Review the counts and compare the results"], ["collect", "Collect the arrival counts from the test log"]
              ], ["collect", "compare", "graph"], {
                preview: "read-chart", values: [["Library", 3], ["Hall", 7]], max: 8,
                hint: "Collect the data first. Then analyze it and show it in a chart.",
                success: "The chart is up beside the map and shows how the locations compare."
              })
            ]
          },
          {
            title: "Build a chart and check the map", kind: "spatial", description: "Turn arrival counts into bars and pin the arrow.",
            tasks: [
              choice("Open the card with the round time and a mark for each visitor", evidenceOptions, "record", {
                preview: "records", context: "The folder has a book page, a survey card, a chalk-test photo, and cards that record arrivals.",
                hint: "The observation card shows where the arrow was and who arrived in that round.",
                success: "The arrival marks appeared for the location where the arrow was tested."
              }),
              {
                type: "bars", prompt: "Count the visitors and build a bar for each place",
                context: "Library: 1 in round one and 2 in round two. Hall: 3 in round one and 4 in round two.",
                preview: "build-chart", labels: ["Library door", "Hall entrance"], answer: [3, 7], max: 8,
                hint: "Each block stands for one visitor who arrived without asking. Add the two rounds for each place.",
                success: "The library bar shows 3 and the hall bar shows 7 on the same scale."
              },
              spot("Pin the arrow at the place with the taller bar", [
                ["library", "By the library door", "Only 3 visitors arrived on their own in this preview. Check the bar for the hall."],
                ["hall", "At the hall entrance"]
              ], "hall", [
                { id: "library", label: "Library door", x: 66, y: 46 }, { id: "hall", label: "Hall entrance", x: 25, y: 66 }
              ], {
                preview: "visitors", context: "Seven out of eight arrived at the hall entrance, compared with three out of eight at the library door.",
                hint: "Pick the place supported by the arrival counts.",
                success: "Seven out of eight visitors arrived without asking when the arrow was at the hall entrance."
              })
            ]
          }
        ],
        transfer: choice("Which card should go under the arrow?", [
          ["a", "Card A", "Three visitors read it as they walked past. Compare that with the other card."], ["b", "Card B"]
        ], "b", {
          preview: "read-chart", values: [["Card A", 3], ["Card B", 5]], max: 6,
          context: "Six visitors tried to read each card. Three read A and five read B.",
          hint: "Pick the card more visitors could read.",
          success: "Reem put Card B under the arrow at the hall entrance."
        })
      }
    ];

    return { before, after, lessons };
  }

  globalThis.CourtyardCourse = createCourse;
})();
