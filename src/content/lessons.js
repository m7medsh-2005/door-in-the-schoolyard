(() => {
  "use strict";

  function forLanguage(language = globalThis.CourtyardLocale?.language || "en") {
    const text = (arabic, english) => language === "en" ? english : arabic;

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
      ["drone", text("طائرة مسيّرة (درون)", "Drone")],
      ["gps", "GPS"],
      ["magnetometer", text("مقياس المغناطيسية", "Magnetometer")],
      ["satellite", text("قمر صناعي", "Satellite")],
      ["rover", "Rover C4"],
      ["gpr", "GPR"]
    ];

    const computer = [
      ["screen", text("الشاشة · Screen", "Monitor")],
      ["mic", text("المايكروفون · Microphone", "Microphone")],
      ["camera", text("الكاميرا · Camera", "Camera")],
      ["speakers", text("السماعات · Speakers", "Speakers")],
      ["mouse", text("الماوس · Mouse", "Mouse")],
      ["keyboard", text("الكيبورد · Keyboard", "Keyboard")]
    ];

    const outputs = [
      ["speak", text("ناطق النص · Speech synthesizer", "Speech synthesizer")],
      ["print", text("الطابعة · Printer", "Printer")],
      ["braille", text("شاشة برايل · Braille terminal", "Braille display")]
    ];

    const apps = [["powerpoint", "PowerPoint"], ["word", "Word"], ["excel", "Excel"]];
    const appTasks = [
      [text("نص لوحة المعرض", "Text for the exhibit sign"), "word"],
      [text("عرض الصور بالتتابع", "A slideshow of the photos"), "powerpoint"],
      [text("جدول أعداد الزوّار ورسمه", "A table and chart of visitor counts"), "excel"]
    ];

    const accessOptions = [
      ["hearing", text("سماعة طبية · Hearing aid", "Hearing aid")],
      ["tts", text("تحويل النص لصوت · Text to speech", "Text to speech")],
      ["zoom", text("تكبير الشاشة · Screen magnification", "Screen magnification")],
      ["climb", text("أدوات التسلق المكيّف · Paraclimbing tools", "Paraclimbing equipment")],
      ["stt", text("تحويل الصوت لنص · Speech to text", "Speech to text")]
    ];
    const accessRequests = [
      [text("نور عايزة تقرأ أسماء الأماكن بخط أكبر", "Nour wants to read the place names in larger letters."), "zoom"],
      [text("الزائر عايز يسمع التسجيل في سماعته المتوافقة", "The visitor wants to hear the recording through his compatible hearing aid."), "hearing"],
      [text("الزائرة عايزة التابلت ينطق سؤالها المكتوب", "The visitor wants the tablet to read her typed question aloud."), "tts"],
      [text("ريم قالت الإجابة والزوّار عايزين يقروها", "Reem answered aloud and the visitors want to read her answer."), "stt"],
      [text("لاعب عنده اختلاف في أحد الأطراف عايز يشارك في التسلق", "A climber with a limb difference wants to take part."), "climb"]
    ];

    const windowsOptions = [
      ["update", text("أدوّر على تحديث للبرنامج", "Check for an app update")],
      ["restart", text("أعيد تشغيل الكمبيوتر", "Restart the computer")],
      ["reinstall", text("أحذف البرنامج وأثبّته من جديد", "Uninstall and reinstall the app")],
      ["support", text("أطلب مساعدة المدرّس", "Ask the teacher for help")]
    ];
    const fileFolders = [["downloads", text("التنزيلات", "Downloads")], ["picture", text("الصور", "Pictures")], ["documents", text("المستندات", "Documents")], ["search", text("مربع البحث عند زر ابدأ", "The search box near Start")]];
    const evidenceOptions = [
      ["book", text("كتاب تاريخ المدرسة", "A book about the school's history")],
      ["survey", text("استبيان عن الصورة المفضّلة", "A survey about visitors' favorite photo")],
      ["record", text("سجلّ الوصول من تجربة المكانين", "The test log for both sign locations")],
      ["experiment", text("تجربة لون الطباشير", "A test of chalk colors")]
    ];
    const gateMarkers = [
      { id: "a", label: text("أ · خط النص", "A · Center line"), x: 50, y: 55 },
      { id: "b", label: text("ب · جنب المكتبة", "B · Near the library"), x: 66, y: 46 }
    ];

    const before = [
      spot(text("حُطّ علامة الجرس على الخريطة", "Pin the bell on the map"), [
        ["library", text("عند باب المكتبة", "By the library door"), text("الكراستين فيهم علامة ركن السلم. حطّ دبوس الجرس عند نفس العلامة.", "Find the same corner by the stairs in both pictures. Put the bell pin there.")],
        ["stairs", text("عند ركن السلم", "By the stairs")]
      ], "stairs", [
        { id: "stairs", label: text("ركن السلم", "Stairs"), x: 45, y: 36, landmark: "stairs" },
        { id: "library", label: text("باب المكتبة", "Library door"), x: 66, y: 46, landmark: "arch" }
      ], {
        context: text("بُصّ على العلامة اللي تحت الجرس في اللقطة. دور على نفس العلامة في المخطط.", "Look for the clue under the bell in the photo. Find the same clue on the map."),
        preview: "yard", reference: "bell", hint: text("قارن ركن السلم في الصورة بمكانه على الخريطة.", "Match the corner by the stairs in the photo to the same place on the map."),
        success: text("دبوس الجرس ركب على علامة السلم في الورقتين.", "The bell pin matched the stairs in both pictures.")
      }),
      choice(text("اكتب للزائر يقابلكم فين", "Tell the visitor where to meet you"), [
        ["there", text("اتقابل معاها هناك.", "Meet her over there."), text("الزائر وقف عند أول الممر يسأل «فين هناك؟».", "The visitor stopped at the hall entrance and asked where to go."), text("الزائر بيدوّر على المكان", "The visitor is looking for the meeting spot.")],
        ["library", text("اتقابل مع ريم جنب باب المكتبة.", "Meet Reem by the library door."), "", text("الزائر وصل لباب المكتبة", "The visitor found the library door.")]
      ], "library", {
        context: text("الزائر في الحوش، وريم واقفة جنب باب المكتبة.", "The visitor is in the yard. Reem is standing by the library door."),
        preview: "visitors", hint: text("اسم مكان يقدر الزائر يلاقيه بيوضح له يروح فين.", "Name a place the visitor can find."),
        success: text("الزائر قرأ اسم المكان ووصل لباب المكتبة.", "The visitor read the directions and found the library door.")
      }),
      order(text("هنجرّب الطريق إزاي؟", "How will you test the route?"), [
        ["note", text("سجّل مين وصل", "Record who arrived")],
        ["sign", text("حطّ لوحة السهم", "Put up the arrow sign")],
        ["try", text("خلّي الزوّار يمشوا", "Let the visitors try the route")]
      ], ["sign", "try", "note"], {
        context: text("رتّب البطاقات من أول حاجة هتعملوها لآخر حاجة.", "Put the cards in order from first to last."),
        preview: "notepaper", hint: text("الزوّار محتاجين يشوفوا السهم الأول. بعدها تسجّل اللي حصل.", "The visitors need to see the sign first. Record what happened after they try the route."),
        success: text("دلوقتي عندكم سهم اتجرّب ونتيجة مكتوبة في الكراسة.", "You tested the sign and recorded the result in your notebook.")
      }),
      choice(text("أنهي سهم ساعد زوّار أكتر؟", "Which arrow helped more visitors?"), [
        ["first", text("السهم الأول", "The first arrow")],
        ["second", text("السهم التاني", "The second arrow"), text("بصّ على عدد اللي فهموا السهم من الأربع زوّار في كل تجربة.", "Look at how many of the four visitors understood each arrow.")]
      ], "first", {
        context: text("٣ من ٤ فهموا السهم الأول، و١ من ٤ فهم السهم التاني.", "Three out of four understood the first arrow. One out of four understood the second."),
        preview: "read-chart", values: [[text("الأول", "First"), 3], [text("التاني", "Second"), 1]], max: 4,
        hint: text("قارن عدد اللي فهموا في التجربتين.", "Compare how many visitors understood the sign in each test."), success: text("السهم الأول ساعد ٣ زوّار يفهموا الطريق.", "The first arrow helped three visitors find the way.")
      })
    ];

    const after = [
      spot(text("حطّ علامة رفّ الصور على المخطط", "Pin the photo shelf on the map"), [
        ["door", text("جنب الباب", "By the door"), text("بُصّ على المعلم اللي جنب الرفّ في الصورة. دور عليه في المخطط.", "Look for the landmark next to the shelf in the photo. Find it on the map.")],
        ["window", text("جنب الشباك", "By the window")]
      ], "window", [
        { id: "door", label: text("الباب", "Door"), x: 27, y: 69, landmark: "arch" },
        { id: "window", label: text("الشباك", "Window"), x: 72, y: 31, landmark: "window" }
      ], {
        context: text(
          "بُصّ على العلامة اللي جنب الرفّ في اللقطة. حطّ دبوس الرفّ عندها في مخطّط المكتبة.",
          "Look at the clue next to the shelf in the photo. Put the shelf pin by that clue on the library map."
        ),
        preview: "library", reference: "shelf", hint: text("الشباك هو العلامة المشتركة بين الصورة والمخطط.", "The window appears in both the photo and the map."),
        success: text("علامة الرفّ بقت عند الشباك.", "The shelf pin is now by the window.")
      }),
      choice(text("ابعث لزميلك وصف مكان الملف", "Tell your classmate where the file is"), [
        ["window", text("هات ملف الصور من الرفّ اللي جنب الشباك.", "Get the photo file from the shelf by the window."), "", text("الزميل لقى ملف الصور", "Your classmate found the photo file.")],
        ["up", text("هات الملف من فوق.", "Get the file from up there."), text("الزميل بيبصّ على رفّين وبيسأل «أنهي واحد؟».", "Your classmate looked at two shelves and asked which one you meant."), text("الزميل واقف قدّام رفّين", "Your classmate is standing in front of two shelves.")]
      ], "window", {
        context: text("الملف في مكتبة فيها أكتر من رف.", "There is more than one shelf in the library."),
        preview: "visitors", hint: text("ضمّن اسم الملف وعلامة قريبة من مكانه.", "Include the file name and a nearby landmark."),
        success: text("زميلك راح للرفّ اللي جنب الشباك وجاب الملف.", "Your classmate went to the shelf by the window and found the file.")
      }),
      order(text("رتّب تجربة بطاقة الوصف", "Put the sign test in order"), [
        ["ask", text("اسأل الزوّار لو قدروا يقروها", "Ask visitors whether they could read it")],
        ["show", text("اعرض البطاقة على الشاشة", "Show the sign on the screen")],
        ["make", text("جهّز بطاقة الوصف", "Prepare the sign")]
      ], ["make", "show", "ask"], {
        context: text("البطاقة لسه فاضية والزوّار هيجرّبوا يقروها.", "The sign is still blank. The visitors will try reading it."),
        preview: "notepaper", hint: text("عشان الزوّار يقروا الوصف، جهّز البطاقة واعرضها الأول.", "Make the sign and show it on the screen before the visitors try reading it."),
        success: text("البطاقة اتعرضت، والزوّار جرّبوا يقروها.", "The visitors saw the sign and tried reading it.")
      }),
      choice(text("أنهي خط ساعد زوّار أكتر يقروه؟", "Which font could more visitors read?"), [
        ["first", text("الخط الأول", "The first font"), text("عدّ الزوّار اللي قدروا يقروه في كل تجربة.", "Count how many visitors could read each font.")],
        ["second", text("الخط التاني", "The second font")]
      ], "second", {
        context: text("٢ من ٥ قروا الخط الأول و٤ من ٥ قروا الخط التاني.", "Two out of five read the first font. Four out of five read the second."),
        preview: "read-chart", values: [[text("الأول", "First"), 2], [text("التاني", "Second"), 4]], max: 5,
        hint: text("قارن العددين. كل تجربة فيها خمسة زوّار.", "Compare the two counts. Each test had five visitors."),
        success: text("الكارت اتطبَع بخط قدر ٤ من ٥ زوّار يقروه.", "The sign was printed in a font four out of five visitors could read.")
      })
    ];

    const lessons = [
      {
        title: text("فين كان المدخل؟", "Where was the entrance?"), trail: text("المدخل", "Entrance"), subject: text("أدوات الاستكشاف العلمي", "Scientific exploration tools"),
        setup: text(
          "فنيّ المدرسة ساب لنا قراءات من نقطتين. في المخطّط القديم، فيه أساس عامل زاوية جنب فتحة الباب.",
          "The school technician left readings from two spots. The old plan shows a corner of the foundation next to the doorway."
        ),
        reem: text(
          "لو رسمت الباب في نصّ الملعب، فريق الكورة هيحسبه جول جديد. تعالى نتأكد.",
          "If I draw a door in the middle of the field, the team might think it's a new goal. Let's check first."
        ),
        visual: "survey", theme: "survey", evidence: text("علامة الباب القديم", "The old door's location"),
        reward: text(
          "أثر الزاوية تحت البلاط طابق المخطّط. ريم علّمت مكان الباب عند خط نصّ الملعب.",
          "The corner under the tiles matched the plan. Reem marked the doorway on the field's center line."
        ),
        bridge: text("معايا الصورة على ورق. نعمل منها نسخة تظهر على شاشة المعرض؟", "My picture is on paper. Can we make a copy for the exhibit screen?"),
        routes: [
          {
            title: text("افتح الخريطة", "Explore the map"), kind: "spatial", description: text("قرّب الصورة وافتح طبقات تحت البلاط.", "Zoom in and look at layers beneath the tiles."),
            tasks: [
              choice(text("أنهي لقطة تِبين غطا الحديدة جنب المكتبة؟", "Which image shows the metal cover by the library?"), [
                ["satellite", text("لقطة القمر الصناعي · Satellite", "Satellite image"), text(
                  "دي بتورّي المدرسة والشارع من فوق. قرّب من الحوش عشان تشوف الغطا.",
                  "This shows the whole school and street from above. Get a closer look at the yard to see the cover."
                ), text("لقطة واسعة للمدرسة", "Wide view of the school")],
                ["drone", text("لقطة الدرون · Drone", "Drone image"), "", text("لقطة قريبة من الحوش", "Close view of the yard")],
                ["gps", text("دبوس GPS", "GPS pin"), text("الدبوس يورّينا المكان على الخريطة. اللقطة هتورّينا شكل الغطا.", "The pin tells us where to look. An image shows what the cover looks like."), text("إحداثيات النقطة", "Location coordinates")]
              ], "drone", {
                context: text(
                  "الدرون صوّرت الحوش من ارتفاع أقرب. القمر الصناعي جاب المدرسة والشارع مع بعض.",
                  "The drone flew closer to the yard. The satellite captured the school and street together."
                ),
                preview: "survey", hint: text("نحتاج لقطة تفصيلية للمساحة الصغيرة حوالين الغطا.", "Look for a detailed view of the small area around the cover."),
                success: text("في لقطة الدرون بان غطا الحديدة جنب المكتبة.", "The metal cover by the library showed up in the drone image.")
              }),
              match(text("ركّب كل طبقة فوق الدليل اللي بتبيّنه", "Match each tool to the evidence it gives"), [
                [text("دبوس مكان النقطة", "A pin showing the spot"), "gps"], [text("أثر مدفون رصده الرادار", "A buried feature found by radar"), "gpr"],
                [text("قراءة المجال المغناطيسي قرب الحديد", "A magnetic field reading near iron"), "magnetometer"], [text("مجسّم يبيّن مكان الأثر وعمقه", "A 3D view showing location and depth"), "rover"]
              ], tools.filter(([id]) => id !== "drone" && id !== "satellite"), {
                preview: "survey", context: text("اقلب بين طبقات المعاينة عشان تشوف الفرق.", "Switch between layers in the preview to see how they differ."),
                hint: text(
                  "GPS للمكان. GPR لرصد الآثار المدفونة. Magnetometer لإشارات المجال المغناطيسي. Rover C4 بيعرض مكان الأثر وعمقه في صورة تلاتية الأبعاد.",
                  "GPS shows location. GPR detects buried features. A magnetometer measures the magnetic field. Rover C4 shows location and depth in 3D."
                ),
                success: text("دلوقتي الدبوس ثابت، وفيه قراءة مستقلة للأثر والمعدن والعمق.", "Your map now shows a location, a radar reading, a metal signal, and a depth reading.")
              }),
              spot(text("ثبّت مكان الباب على الخريطة", "Pin the old doorway on the map"), [
                ["a", text("أ · عند خط نصّ الملعب", "A · On the field's center line")], ["b", text("ب · ناحية المكتبة", "B · Near the library"), text(
                  "الإشارة عند ب بتقول إن فيه معدن. افتح طبقة الرادار ودور على أثر شكله زاوية.",
                  "The signal at B tells us there's metal. Check the radar layer for a corner shape."
                )]
              ], "a", gateMarkers, {
                preview: "survey", defaultLayer: "scan",
                context: text(
                  "طبقة GPR بتبيّن أثر زاوية عند أ وأثر صغير منفصل عند ب. دور على اللي ماشي مع المخطّط.",
                  "The GPR layer shows a corner at A and a small separate feature at B. Find the one that matches the old plan."
                ),
                hint: text("شكل الأساس جنب الباب في المخطّط هو العلامة اللي بنطابقها.", "Match the shape of the foundation beside the door on the old plan."),
                success: text("الزاوية عند أ راكبة على شكل الأساس جنب الباب.", "The corner at A matches the foundation by the doorway.")
              })
            ]
          },
          {
            title: text("افتح سجلّ الفني", "Read the technician's log"), kind: "logic", description: text("اختار أداة لكل سؤال وقارِن بين القراءات.", "Pick a tool for each question and compare the readings."),
            tasks: [
              match(text("اختار أداة لكل طلب من الفني", "Choose a tool for each job"), [
                [text("لقطة واسعة للمدرسة والشارع", "A wide view of the school and street"), "satellite"], [text("لقطة قريبة من الحوش", "Close view of the yard"), "drone"],
                [text("مكان النقطة على الخريطة", "The spot's location on the map"), "gps"], [text("رصد أثر مدفون بالرادار", "Use radar to detect a buried feature"), "gpr"],
                [text("قياس المجال المغناطيسي قرب جسم حديدي", "Measure the magnetic field near an iron object"), "magnetometer"], [text("صورة تلاتية الأبعاد فيها مكان وعمق", "A 3D image showing location and depth"), "rover"]
              ], tools, {
                preview: "field-log",
                hint: text(
                  "ابدأ بنوع الدليل. صورة، موقع، أثر بالرادار، إشارة مجال مغناطيسي، أو مجسّم وعمق.",
                  "Think about what the job needs. Is it a picture, a location, a radar reading, a magnetic reading, or a 3D view with depth?"
                ),
                success: text("كل طلب بقى قدّامه القراءة اللي هتجاوبه.", "Each job now has a reading that can answer it.")
              }),
              choice(text("ابعت لريم نقطة ودليل من السجلّ", "Give Reem a spot and a clue from the log"), [
                ["depth", text("أ، عشان الأثر على عمق ٤٠ سم.", "A, because the feature is 40 cm deep."), text(
                  "الأربعين سنتي بيقولوا العمق. دور على السطر اللي يربط الأثر بالمخطّط.",
                  "Forty centimeters tells us the depth. Look for the reading that matches the shape on the plan."
                )],
                ["b", text("ب، عشان إشارة الحديد أقوى.", "B, because the metal signal is stronger."), text("الإشارة بتفيد في تتبّع الحديد. قارِن شكل الأثر جنب الباب.", "That signal helps us find iron. Compare the shape shown beside the doorway.")],
                ["a", text("أ، عشان شكل الأثر زي زاوية الأساس في المخطّط.", "A, because the feature matches the corner on the foundation plan.")]
              ], "a", {
                preview: "field-log", context: text("السجلّ قدّامك. ريم عايزة تعرف إيه اللي يربط إحدى القراءتين بالباب.", "Look through the log. Reem wants to know which reading connects a spot to the doorway."),
                hint: text("المخطّط فيه أساس عامل زاوية جنب فتحة الباب.", "The old plan shows a corner of the foundation next to the doorway."),
                success: text("ريم شبّكت قراءة الزاوية عند أ في كراستها جنب الصورة.", "Reem clipped the reading for corner A beside the photo in her notebook.")
              })
            ]
          }
        ],
        transfer: choice(text("هنشوف عمق الأثر عند شجرة الجوافة بإيه؟", "What shows how deep the feature is by the guava tree?"), [
          ["gps", "GPS", text("مكان النقطة معروف. عايزين معاينة للعمق.", "We already know the spot. We need a reading that shows depth.")],
          ["rover", "Rover C4"], ["drone", text("طائرة مسيّرة (درون)", "Drone"), text(
            "الدرون تورّينا سطح الحوش. دور على أداة بتعمل مجسّم للّي تحته.",
            "The drone shows the surface of the yard. Find a tool that makes a 3D view of what lies underneath."
          )]
        ], "rover", {
          context: text(
            "الفني رصد الأثر تحت الشجرة بالرادار. ورّي ريم معاينة تلاتية الأبعاد فيها العمق.",
            "The technician found a buried feature near the tree with radar. Show Reem a 3D view that includes its depth."
          ),
          preview: "survey", defaultLayer: "depth",
          hint: text("أداة المسح دي ترسم مكان الأثر تحت سطح الأرض وتكتب عمقه.", "Look for the scanner that draws the feature underground and gives its depth."),
          success: text("معاينة Rover C4 ظهرت والعمق مكتوب جنب الأثر.", "The Rover C4 view opened with the depth marked beside the feature.")
        })
      },
      {
        title: text("خَلّي الصورة تظهر", "Get the photo on screen"), trail: text("الأجهزة", "Devices"), subject: text("أجهزة الكمبيوتر ومكوّناته", "Computers and their components"),
        setup: text(
          "ريم معاها صورة ورق ووصف هتسجّله للزوّار. جهّزهم عشان يرجعوا يفتحوا على شاشة الركن.",
          "Reem has a paper photo and a description to record. Help her get both ready to open again at the exhibit."
        ),
        reem: text(
          "بصّ، إيدي غطّت الباب في أول لقطة. صوّر تاني وسيب لي مكان أكتب تحتها.",
          "Look, my hand covered the door in the first shot. Take another and leave room for a caption."
        ),
        visual: "devices", theme: "devices", evidence: text("صورة الباب وتسجيله", "A photo and recording of the door"),
        reward: text("الصورة القديمة بقت ملف بيتفتح، وتسجيل عمّ سعيد بقى جنبها.", "The old photo is now a file you can open. Uncle Said's recording is next to it."),
        bridge: text(
          "اللي يشوف الصورة لوحدها ممكن يفتكر الباب لسه في الشارع. سيب لي سطر أكتب فيه مكانه.",
          "The photo makes it look like the door is still by the street. Leave me a line to write where it was."
        ),
        routes: [
          {
            title: text("وصّل الركن", "Wire up the exhibit"), kind: "spatial", description: text("مرّر الصورة والصوت بين الأجهزة.", "Send the photo and sound through the right devices."),
            tasks: [
              choice(text("الزائر لمس التابلت والصورة ظهرت. الشاشة اشتغلت إزاي؟", "A visitor tapped the tablet and the photo appeared. What did the touchscreen do?"), [
                ["out", text("مخرج بس.", "It acted as an output only."), text("شفت الصورة تظهر. اللمسة كمان دخلت أمر للتابلت.", "The photo appeared. The tap also sent a command to the tablet.")],
                ["both", text("مدخل للّمس ومخرج للصورة.", "It accepted touch as input and showed the photo as output."), "", text("لمسة ← ظهور الصورة", "Tap → Photo appears")],
                ["in", text("مدخل بس.", "It acted as an input only."), text("اللمسة دخلت. شوف الشاشة عرضت إيه بعدها.", "The tablet received the tap. Look at what the screen showed next.")]
              ], "both", {
                context: text("اتفرّج على شكل المكتبي واللابتوب والتابلت في المعاينة.", "Compare the desktop, laptop, and tablet in the preview."),
                preview: "devices", hint: text("اسأل إيه اللي دخل الجهاز وإيه اللي خرج منه.", "Ask what went into the tablet and what came out."),
                success: text("نفس الشاشة استقبلت اللمسة وعرضت الصورة.", "The same screen received the tap and displayed the photo.")
              }),
              match(text("وصّل كل وظيفة بالجهاز اللي هينفّذها", "Connect each job to the device that does it"), [
                [text("إدخال صورة الباب", "Capture the photo of the door"), "camera"], [text("إدخال صوت ريم", "Record Reem's voice"), "mic"], [text("كتابة اسم الملف", "Type the file name"), "keyboard"],
                [text("تحديد الصورة وتحريكها", "Select and move the photo"), "mouse"], [text("عرض الصورة بعد المعالجة", "Display the photo after processing"), "screen"], [text("تشغيل تسجيل ريم", "Play Reem's recording"), "speakers"]
              ], computer, {
                context: text(
                  "الجهاز يستقبل بيانات، المعالج CPU يعالجها، وبعدها المخرج يعرض النتيجة.",
                  "Input devices send data in. The CPU processes it, then an output device shows or plays the result."
                ),
                type: "wire", preview: "flow", hint: text(
                  "الكاميرا والمايكروفون يدخلوا صورة وصوت. الشاشة والسماعات يطلعوا الصورة والصوت.",
                  "The camera captures images and the microphone captures sound. The monitor shows the image and the speakers play the sound."
                ),
                success: text("الصورة ظهرت على الشاشة والتسجيل بقى جاهز يتسمع.", "The photo appeared on the monitor and the recording was ready to play.")
              }),
              match(text("وصّل نفس الوصف بتلات مخارج مختلفة", "Match three ways to share the same description"), [
                [text("نسخة ورق تتعلّق في المعرض", "A paper copy to hang at the exhibit"), "print"], [text("نقط بارزة تتقري باللمس", "Raised dots you can read by touch"), "braille"], [text("النص المكتوب يتنطق", "Written words read aloud"), "speak"]
              ], outputs, {
                preview: "flow", hint: text("الطابعة للورق، وبرايل للقراءة باللمس، وناطق النص للصوت.", "Use a printer for paper, a Braille display for touch, and a speech synthesizer to read words aloud."),
                success: text("المعرض جهّز الوصف على ورق وببرايل وفي صورة كلام مسموع.", "The exhibit has the description on paper, in Braille, and as spoken words.")
              }),
              order(text("جهّز النسخة عشان تفتحها بعد الفسحة", "Get the photo ready to reopen after recess"), [
                ["open", text("افتح الصورة تاني من مجلد الركن", "Reopen the photo from the exhibit folder")], ["capture", text("التقط صورة واضحة", "Take a clear photo")], ["save", text("احفظ الملف في مجلد الركن", "Save the file in the exhibit folder")]
              ], ["capture", "save", "open"], {
                preview: "windows", hint: text("بعد التقاط الصورة، احفظ الملف وبعدها ارجع افتحه.", "Take the photo, save the file, and then open it again."), success: text("الصورة اتفتحت من المجلد بعد ما قفلت المعاينة.", "You closed the preview and reopened the photo from the folder.")
              })
            ]
          },
          {
            title: text("اكتب تعليمات التشغيل", "Write the instructions"), kind: "language", description: text("ابعت لزميلك خطوة وخليه يجرّبها.", "Send a step to your classmate and let them try it."),
            tasks: [
              choice(text("ابعث إرشاد للزميل اللي واقف عند التابلت", "Send instructions to the classmate at the tablet"), [
                ["mouse", text("دوّر على ماوس عشان التابلت يعرض الصورة.", "Find a mouse so the tablet can display the photo."), text("الزميل معاه شاشة لمس. جرّب تشرح دور اللمسة والصورة.", "Your classmate has a touchscreen. Explain what the tap does and what the screen shows.")],
                ["both", text("المس زر الصورة. الشاشة هتاخد لمستك وتعرض الصورة.", "Tap the photo button. The screen will receive your tap and show the photo."), "", text("الصورة ظهرت على التابلت", "The photo appeared on the tablet.")],
                ["screen", text("بُصّ للشاشة وسيب الصورة تفتح لوحدها.", "Look at the screen and wait for the photo to open by itself."), text("الزميل مستنّي الإرشاد اللي هيخلّيه يفتح الصورة.", "Your classmate is waiting for instructions to open the photo.")]
              ], "both", {
                context: text(
                  "زميلك فاتح الركن لأول مرة. قدامكم مكتبي ولابتوب وتابلت.",
                  "Your classmate is opening the exhibit for the first time. There is a desktop, a laptop, and a tablet."
                ),
                preview: "message", hint: text("شاشة التابلت بتستقبل اللمسة وبتعرض الناتج.", "The tablet screen can receive a tap and show the result."),
                success: text("زميلك لمس الزر وشاف الصورة على نفس الشاشة.", "Your classmate tapped the button and saw the photo on the same screen.")
              }),
              match(text("كمّل الجُمل عشان زميلك يجهّز التسجيل والصورة", "Finish the instructions for the photo and recording"), [
                [text("«صوّر الورقة باستخدام …»", "“Take a photo of the paper with the …”"), "camera"], [text("«اختار الصورة وحرّكها باستخدام …»", "“Select and move the photo with the …”"), "mouse"],
                [text("«اكتب اسمها باستخدام …»", "“Type the file name with the …”"), "keyboard"], [text("«سجّل الوصف باستخدام …»", "“Record the description with the …”"), "mic"],
                [text("«بعد معالجة البيانات، اتفرّج على الصورة باستخدام …»", "“After the computer processes the photo, look at it on the …”"), "screen"], [text("«واسمع التسجيل من …»", "“Listen to the recording through the …”"), "speakers"]
              ], computer, {
                context: text("CPU بيعالج اللي دخل، وبعدها الصورة بتتعرض والصوت بيتشغّل.", "The CPU processes the input. Then the computer can show the photo and play the sound."),
                preview: "message", hint: text("اختار أداة مناسبة للفعل اللي في بداية كل جملة.", "Look at the action in each sentence and choose a tool that does it."),
                success: text("الزميل نفّذ التعليمات وبعت صورة واضحة مع وصف مسموع.", "Your classmate followed your instructions and sent a clear photo with a recording.")
              }),
              match(text("ردّ بجملة لكل طلب", "Finish a reply for each request"), [
                [text("«لو سمحت، اطبع الوصف باستخدام …»", "“Print the description with the …”"), "print"],
                [text("«اقرأ الوصف بنقط بارزة على …»", "“Read the description as raised dots on the …”"), "braille"],
                [text("«خلّي الكلام المكتوب يتنطق باستخدام …»", "“Read the written words aloud with a …”"), "speak"]
              ], outputs, {
                preview: "message", hint: text("اسمع أو اقرا كلمة الطلب. ورق، لمس، أو نطق للكلام.", "Listen or read for the key detail: paper, touch, or spoken words."),
                success: text("كل زائر أخد الوصف بالشكل اللي طلبه.", "Each visitor got the description the way they asked for it.")
              }),
              choice(text("الزميل هيرجع للملفين بعد الفسحة. تقوله إيه؟", "What should your classmate do to find both files after recess?"), [
                ["close", text("اقفل معاينة الصورة دلوقتي.", "Close the photo preview now."), text("الزميل سأل «هفتحها من أنهي مجلد لما أرجع؟».", "Your classmate asked, “Which folder do I open when I get back?”")],
                ["save", text("احفظ الصورة والتسجيل في مجلد الركن وافتحهم منه بعد الفسحة.", "Save the photo and recording in the exhibit folder. Open them from there after recess."), "", text("الملفان اتحفظوا في مجلد الركن", "Both files were saved in the exhibit folder.")],
                ["print", text("اطبع التسجيل عشان تفتحه بعدين.", "Print the recording so you can open it later."), text("الطابعة تطلّع ورق. وجّه زميلك يحفظ الملفين ويرجع للمجلد.", "A printer puts things on paper. Tell your classmate to save both files and return to the folder.")]
              ], "save", {
                preview: "message", hint: text("قل له يحفظ في مكان معروف ويرجع لنفس المكان.", "Pick a folder they can find again and tell them its name."),
                success: text("الزميل حفظ الملفين ورجع فتحهم من المجلد.", "Your classmate saved both files and opened them from the folder.")
              })
            ]
          }
        ],
        transfer: match(text("سجّل حكاية عمّ سعيد وشغّلها للزوّار", "Record Uncle Said's story and play it for visitors"), [
          [text("دخول صوته في التسجيل", "Capture his voice in the recording"), "mic"], [text("خروج صوته للزوّار", "Play his voice for visitors"), "speakers"]
        ], computer, {
          context: text(
            "عمّ سعيد فاكر صوت باب المدرسة وهو بيتقفل. ريم هتحفظ كلامه جنب الصورة.",
            "Uncle Said remembers the sound of the school door closing. Reem will save the recording beside the photo."
          ),
          preview: "flow", sample: "gate", hint: text("جهاز للتسجيل وجهاز تاني للتشغيل.", "Pick one device to record and another to play the sound."),
          success: text("ريم فتحت ملف الصوت. اسمع حركة الباب من معاينة السماعة.", "Reem opened the audio file. Listen to the door move in the speaker preview.")
        })
      },
      {
        title: text("الجملة بتروح فين؟", "Where do the words go?"), trail: text("النظام", "Operating systems"), subject: text("أنظمة التشغيل", "Operating systems"),
        setup: text(
          "ريم هتكتب «هنا كان باب المدرسة» على الكمبيوتر. في الركن جهاز عليه Windows وتابلت عليه Android.",
          "Reem will type “The school door was here.” The exhibit has a Windows computer and an Android tablet."
        ),
        reem: text("كتبت أول حرف. إيه اللي حصل جوّه الجهاز قبل ما أشوفه قدّامي؟", "I typed the first letter. What happened inside the computer before it appeared?"),
        visual: "systems", theme: "systems", evidence: text("لوحة «هنا كان الباب»", "The Door Was Here sign"),
        reward: text("اللوحة اتكتبت واتحفظت في ملف. الجملة بقت جنب الصورة في المعرض.", "You saved the sign as a file. The sentence appears beside the photo at the exhibit."),
        bridge: text("نور شايفة الخريطة. خلّينا نكبّر لها الاسم اللي جنب خط الملعب.", "Nour can see the map. Let's make the place name by the center line bigger."),
        routes: [
          {
            title: text("تتبّع خطوات الكمبيوتر", "Follow the computer's steps"), kind: "logic", description: text("صنّف البطاقات وحرّك أول حرف.", "Sort the cards and see how the first letter appears."),
            tasks: [
              match(text("حطّ بطاقات الجهاز في أماكنها", "Sort the computer cards"), [
                ["Windows", "os"], ["Android", "os"], [text("Word وPowerPoint وExcel", "Word, PowerPoint, and Excel"), "application"], ["CPU", "hardware"]
              ], [["application", text("تطبيقات", "Applications")], ["hardware", text("مكوّن مادي", "Hardware")], ["os", text("نظام تشغيل", "Operating system")]], {
                preview: "systems", hint: text(
                  "نظام التشغيل بيدير الجهاز ويشغّل البرامج. CPU قطعة بتعالج البيانات.",
                  "The operating system manages the device and runs apps. The CPU is the part that processes data."
                ),
                success: text("Windows أو Android يشغّل التطبيق، والمعالج جزء من الجهاز.", "Windows or Android runs the app. The CPU is a physical part of the device.")
              }),
              order(text("اتتبّع الجملة من أول تشغيل البرنامج", "Follow the sentence from the moment the app opens"), [
                ["show", text("النظام يساعد في ظهور النتيجة على الشاشة", "The operating system helps display the result")], ["process", text("CPU يعالج البيانات", "The CPU processes the data")],
                ["start", text("نظام التشغيل يشغّل برنامج Word", "The operating system opens Word")], ["type", text("الكيبورد يدخّل الجملة", "The keyboard sends the letters in")]
              ], ["start", "type", "process", "show"], {
                preview: "systems", hint: text("افتح البرنامج، اكتب الحروف، المعالج يعالجها، وبعدها تظهر النتيجة.", "Open the app and type the letters. The CPU processes the data so the result can appear."),
                success: text("جملة «هنا كان باب المدرسة» ظهرت على شاشة الركن.", "“The school door was here” appeared on the exhibit screen.")
              }),
              match(text("كل جزء في المعرض محتاج أنهي برنامج؟", "Which program suits each exhibit task?"), appTasks, apps, {
                preview: "systems", hint: text("Word للمستندات، وPowerPoint للعرض، وExcel للجداول والرسوم.", "Use Word for documents, PowerPoint for slides, and Excel for tables and charts."),
                success: text("ملف «هنا كان الباب» اتحفظ، وباقي المهام اتحطّت على الأجهزة المناسبة.", "You saved the Door Was Here file. Each exhibit task now has a program.")
              })
            ]
          },
          {
            title: text("اعمل حوار للجملة", "Give each part a line"), kind: "language", description: text("كل جزء يردّ على ريم ويقول عمل إيه.", "Let each part tell Reem what it does."),
            tasks: [
              match(text("خلّي كل جزء يردّ بالجملة بتاعته", "Match each line to the part that says it"), [
                [text("«أنا نظام الكمبيوتر وبشغّل برنامج الكتابة.»", "“I manage the computer and open the writing app.”"), "windows"],
                [text("«أنا نظام تشغيل التابلت بتاع الركن.»", "“I'm the operating system on the exhibit tablet.”"), "android"],
                [text("«أنا برنامج فيه الصفحة اللي هتكتبي فيها.»", "“I'm the app that gives you a page to write on.”"), "word"],
                [text("«أنا قطعة عالجت البيانات اللي دخلت.»", "“I'm the part that processed the data you entered.”"), "cpu"]
              ], [["cpu", "CPU"], ["word", "Word"], ["android", "Android"], ["windows", "Windows"]], {
                preview: "message", hint: text("دور على الفعل في ردّ كل واحد. يدير ويشغّل، يوفّر صفحة، أو يعالج.", "Look for the action in each line. Does it run apps, give you a page, or process data?"),
                success: text("ريم سمعت من النظام والبرنامج والمعالج. دلوقتي الجملة جاهزة.", "Reem heard from the operating system, the app, and the CPU. The sentence is ready.")
              }),
              choice(text("الجملة اتكتبت. اختار ردّ المعالج لريم", "The sentence is typed. Choose the CPU's reply to Reem"), [
                ["open", text("فتحت لك برنامج الكتابة.", "I opened the writing app for you."), text("دي مهمة نظام التشغيل. اختار الردّ اللي يوصف معالجة البيانات.", "Opening apps is the operating system's job. Choose the reply about processing data.")],
                ["process", text("عالجت بيانات الحروف. النظام هيساعد في عرض النتيجة.", "I processed the letters. The operating system helps show the result on screen."), "", text("هنا كان باب المدرسة", "The school door was here.")],
                ["print", text("طبعت الجملة على ورق.", "I printed the sentence on paper."), text("دي مهمة الطابعة. الجملة دلوقتي على شاشة الكمبيوتر.", "Printing is the printer's job. The sentence is on the screen now.")]
              ], "process", {
                preview: "systems", hint: text("المعالج بيعالج البيانات اللي دخلت من الكيبورد.", "The CPU processes the data that came in from the keyboard."),
                success: text("الرد شغّل معاينة الحروف على الشاشة.", "The letters appeared on the screen in the preview.")
              }),
              match(text("كمّل الرسائل للزميل ببرنامج كل مهمة", "Name a program for each message to your classmate"), [
                [text("«اكتب نص اللوحة في …»", "“Write the sign in …”"), "word"],
                [text("«اعرض الصور بالترتيب في …»", "“Show the photos in order in …”"), "powerpoint"],
                [text("«اعمِل جدول أعداد الزوّار ورسمه في …»", "“Make a table and chart of visitor counts in …”"), "excel"]
              ], apps, {
                preview: "message", hint: text("اسم البرنامج بيختلف حسب اللي هتطلّعه منه.", "Think about what you need to make with each program."),
                success: text("زميلك نفّذ التلات طلبات وحفظ ملف كتابة اللوحة.", "Your classmate finished all three jobs and saved the sign.")
              })
            ]
          }
        ],
        transfer: choice(text("هتحطّ أعداد جولتين في جدول وترسم الفرق في أنهي برنامج؟", "Which program lets you make a table and chart for both rounds?"), [
          ["word", "Word", text("فتح لك صفحة كتابة. جرّب برنامج فيه جداول ورسوم.", "This opens a page for writing. Look for a program that makes tables and charts.")],
          ["excel", "Excel"], ["powerpoint", "PowerPoint", text("فتح لك شريحة عرض. ريم عايزة جدول نقدر نجمع الأعداد فيه.", "This opens a slide. Reem wants a table where she can add up the counts.")]
        ], "excel", {
          preview: "systems", hint: text("البرنامج ده بيعرض الأعداد في خلايا ويحوّلها لرسم.", "This program puts numbers in cells and can turn them into a chart."),
          success: text("جدول الجولتين اتفتح. ريم ثبّتت لوحة الباب جنب الصورة.", "The table for both rounds opened. Reem pinned the sign beside the door photo.")
        })
      },
      {
        title: text("مين يقدر يستخدم الركن؟", "Who can use the exhibit?"), trail: text("الوصول", "Access"), subject: text("التكنولوجيا المساعدة", "Assistive technology"),
        setup: text(
          "الزوّار عايزين يقرو الخريطة ويسمعوا حكاية الباب ويتبادلوا الأسئلة بالشكل اللي يناسبهم.",
          "Visitors want to read the map, hear the story, and ask questions in ways that work for them."
        ),
        reem: text(
          "نور قالت لي تكبّري اسم المكان؟ تعالى نجرّب وهي تقول لنا بقى واضح ولا لأ.",
          "Nour asked me to make the place name bigger. Let's try it and ask if she can read it."
        ),
        visual: "access", theme: "access", evidence: text("خريطة ممكن تتكبّر", "A map you can enlarge"),
        reward: text("الزوّار بقوا يقدروا يكبّروا الخريطة ويقرو النص المكتوب للتسجيل.", "Visitors can now enlarge the map and read the transcript of the recording."),
        bridge: text("فاضل أبدّل الصورة قبل ما نجرب الطريق. ثانية واحدة… الشاشة وقفت.", "I need to change one photo before we test the route. Wait … the screen froze."),
        routes: [
          {
            title: text("شوف المعاينة", "Try the tools"), kind: "spatial", description: text("كبّر الخريطة ووصّل الصوت وجرّب التحويل.", "Enlarge the map, send audio to a hearing aid, and try changing speech to text."),
            tasks: [
              choice(text("أنهي معاينة تساعد نور تقرأ اسم المكتبة؟", "Which view helps Nour read the library name?"), [
                ["normal", text("حجم العرض العادي.", "Regular display size."), text("نور قادرة تشوف الخريطة وعايزة الكلمات والصور أوضح.", "Nour can see the map and wants the words and pictures to be clearer.")],
                ["zoom", text("تكبير الكلمات والصور.", "Enlarge the words and pictures."), "", text("باب المكتبة", "Library door")]
              ], "zoom", {
                preview: "access", context: text("قارن «الحجم العادي» و«تكبير» جوّه المعاينة.", "Compare “Regular size” and “Magnify” in the preview."),
                hint: text("Screen magnification بيخلّي النص والصور أكبر.", "Screen magnification makes text and pictures larger."),
                success: text("نور قرأت «باب المكتبة» من النسخة المكبّرة.", "Nour read “Library door” in the enlarged preview.")
              }),
              match(text("طابِق كل معاينة مع طلب صاحبها", "Match each tool to what the visitor needs"), accessRequests.slice(1), accessOptions, {
                preview: "access", context: text("اختار أداة توصّل التسجيل، أو تغيّر شكل الكلام، أو تساعد المتسلّق.", "Pick a tool for listening, changing how words are shared, or helping the climber."),
                hint: text(
                  "السمّاعة المتوافقة تسمّع التسجيل. حدّد اتجاه التحويل من النص أو الصوت. أدوات التسلق المكيّف بتساعد المتسلّق.",
                  "A compatible hearing aid plays the recording. Check whether to start with text or speech. Paraclimbing equipment helps the climber take part."
                ),
                success: text(
                  "الموبايل وصّل التسجيل، والتابلت نقل السؤال والرد، وكارت التسلق بقى جاهز.",
                  "The phone sent the audio, the tablet shared the question and answer, and the climbing sign was ready."
                )
              })
            ]
          },
          {
            title: text("ردّ على الزوّار", "Reply to the visitors"), kind: "language", description: text("اختار ردّ يسمّي الأداة ويفهّم الزائر اللي هيحصل.", "Name the tool and tell the visitor what it will do."),
            tasks: [
              match(text("أكمل ردّك على التلات زوّار", "Finish your replies to the three visitors"), [
                [text("«هنقرّب الكلمات والصور باستخدام …»", "“We'll make the words and pictures bigger with …”"), "zoom"],
                [text("«هنشغّل التسجيل من الموبايل المتوصّل بـ …»", "“We'll play the recording from a phone connected to a …”"), "hearing"],
                [text("«هنخلّي التابلت ينطق سؤالك باستخدام …»", "“We'll have the tablet read your question aloud with …”"), "tts"]
              ], accessOptions, {
                preview: "message", hint: text(
                  "نور محتاجة تكبير، والزائر عايز سماعته، والسؤال مكتوب وعايزينه يتنطق.",
                  "Nour wants larger text, one visitor wants to use his hearing aid, and another wants to hear her typed question."
                ),
                success: text("نور قرأت المكان، والزائر سمع التسجيل، والتابلت نطق السؤال.", "Nour read the name, the visitor heard the recording, and the tablet read the question aloud.")
              }),
              choice(text("ريم ردّت بصوت. الزائرة عايزة تقرأ الرد. تقولهالها إزاي؟", "Reem answered aloud. The visitor wants to read her answer. What will you tell her?"), [
                ["tts", text("هنحوّل الكلام المكتوب لصوت.", "We'll turn the written words into speech."), text("التابلت مستنّي جملة مكتوبة. ردّ ريم دلوقتي تسجيل.", "The tablet is waiting for written words. Reem's answer is a recording right now.")],
                ["stt", text("هنحوّل صوت ريم لنصّ يظهر في كارت.", "We'll turn Reem's speech into text you can read."), "", text("الصورة اتاخدت من ناحية الشارع.", "The photo was taken from the street.")],
                ["zoom", text("هنكبّر شاشة الخريطة.", "We'll make the map bigger on the screen."), text(
                  "التكبير يوضّح اللي على الشاشة. نحتاج الأول نحطّ ردّ ريم في كارت مكتوب.",
                  "Magnification makes the screen clearer. First we need a written copy of Reem's answer."
                )]
              ], "stt", {
                preview: "message", hint: text("معانا تسجيل وعايزين نطلع منه كلام مكتوب.", "We have a voice recording and need written words."),
                success: text("ردّ ريم ظهر مكتوبًا في رسالة الزائرة.", "Reem's answer appeared as text in the visitor's message.")
              }),
              choice(text("اختار سطر لكارت ركن الرياضة", "Choose a sentence for the sports sign"), [
                ["climb", text("أدوات التسلق المكيّف بتساعد المتسلّق يشارك حسب احتياجه.", "Paraclimbing equipment can be adapted to help the climber take part.")],
                ["hearing", text("السماعة الطبية أداة لمساعدة اللاعب على التسلق.", "A hearing aid helps the climber climb."), text("السماعة بتساعده يسمع. اختار أداة تخص نشاط التسلق.", "A hearing aid helps someone hear. Pick a tool that helps with climbing.")],
                ["zoom", text("تكبير النص يساعد اللاعب يتسلّق.", "Making the words bigger helps the climber climb."), text("التكبير بيوضّح الكلام والصور. الكارت بيتكلم عن حركة المتسلّق.", "Magnification helps with reading. The sign explains how equipment helps with climbing.")]
              ], "climb", {
                preview: "message", context: text("لاعب عنده اختلاف في أحد الأطراف وبيجهّز للمشاركة في التسلق.", "A climber with a limb difference is getting ready to take part."),
                hint: text("ربط الأداة بالنشاط بيشرح دورها في المشاركة.", "Connect the tool to what the person wants to do."),
                success: text("وصف الأداة ظهر تحت صورة المتسلّق على كارت الرياضة.", "The tool's description appeared under the climber's picture on the sports sign.")
              })
            ]
          }
        ],
        transfer: choice(text("خلي زميلك يقرا الرسالة اللي صاحبها سجّلها", "Help your classmate read the recorded message"), [
          ["tts", text("أحوّل النص لصوت.", "Turn text into speech.")], ["stt", text("أحوّل الصوت لنص.", "Turn speech into text.")], ["zoom", text("أكبّر الصورة.", "Enlarge the picture.")]
        ], "stt", {
          preview: "access", context: text("الحوش فيه دوشة، ورسالة مكان الباب متسجّلة بصوت الزائر.", "The yard is noisy. A visitor left a voice message about the door's location."),
          hint: text("ابدأ من شكل الرسالة دلوقتي. هي تسجيل صوتي.", "Start with what you have right now. It's a recording."),
          success: text("المكان ظهر في كارت مكتوب جنب الصورة.", "The location appeared in writing beside the photo.")
        })
      },
      {
        title: text("الشاشة واقفة عند الصورة القديمة", "The screen is stuck on the old photo"), trail: text("الأعطال", "Fixes"), subject: text("المشكلات التكنولوجية وحلولها", "Technology problems and solutions"),
        setup: text(
          "الصورة القديمة ثابتة والساعة في معاينة الكمبيوتر وقفت. ريم محتاجة ترجّع العرض قبل ما تجرّب الطريق.",
          "The photo is stuck and the clock in the preview has stopped. Reem needs the slideshow back before testing the route."
        ),
        reem: text("دست على الصورة اللي بعدها. تعال نشوف إيه اللي وقف.", "I clicked for the next photo. Let's see what stopped working."),
        visual: "windows", theme: "trouble", evidence: text("عرض الصور رجع يشتغل", "The slideshow is working again"),
        reward: text("الساعة اتحرّكت والصورة اتبدلت. المعرض جاهز لأول جولة مشي.", "The clock moved and the photo changed. The exhibit is ready for the first test of the route."),
        bridge: text(
          "فيه ناس عند باب المكتبة بتسأل عن الطريق. نسجّل مين قدر يوصل لوحده؟",
          "Some visitors by the library are asking for directions. Shall we record who can find the way on their own?"
        ),
        routes: [
          {
            title: text("جرّب خطوة وشوف النتيجة", "Test a fix"), kind: "logic", description: text("حدّد العطل واتتبّع حالة كمبيوتر الركن.", "Find the problem and check what happens on the exhibit computer."),
            tasks: [
              order(text("رتّب تجربة شاشة الركن المتجمّدة", "Get the frozen slideshow working again"), [
                ["open", text("افتح العرض المحفوظ بعد ما الكمبيوتر يستجيب", "Reopen the saved slideshow once the computer responds")],
                ["restart", text("أعد تشغيل الجهاز لو الشاشة فضلت متجمّدة", "Restart the computer if the screen is still frozen")],
                ["system", text("اضغط زرّ المحاكاة Ctrl + Alt + Del", "Use Ctrl + Alt + Del in the simulation")]
              ], ["system", "restart", "open"], {
                type: "repair", preview: "windows", context: text("المؤشّر ثابت والساعة وقفت. جرّب الأزرار على شاشة كمبيوتر المعرض قدّامك.", "The pointer and clock both stopped. Try the buttons on the exhibit computer."),
                hint: text("ابدأ بخيارات النظام، وجرّب إعادة التشغيل لو العطل مستمر.", "Open the system options first. Restart if the screen stays frozen."),
                success: text("الساعة اتحرّكت بعد إعادة التشغيل، والعرض المحفوظ اتفتح.", "The clock moved after the restart, and the saved slideshow opened.")
              }),
              order(text("الكمبيوتر استجاب لكن برنامج الخريطة مش بيفتح. جرّب الترتيب", "The computer works, but the map app won't open. Put the fixes in order"), windowsOptions, [
                "restart", "update", "reinstall", "support"
              ], {
                preview: "windows", context: text("كل خطوة تالية تيجي لو المشكلة لسه مستمرة بعد اللي قبلها.", "Only try the next step if the problem is still there."),
                hint: text(
                  "ابدأ بإعادة تشغيل الكمبيوتر. بعدها تحديث، ثم إعادة تثبيت لو لزم، وآخر خطوة طلب المساعدة.",
                  "Restart first. Then check for an update, reinstall if needed, and ask for help if it still won't open."
                ),
                success: text("لو البرنامج اشتغل عند خطوة، تقدر تكمّل من عندها.", "As soon as the app works, you can move on.")
              }),
              choice(text("الساعة شغّالة والمؤشّر ثابت. تبدأ بإيه؟", "The clock works, but the pointer won't move. What should you try first?"), [
                ["replace", text("أبدّل الماوس فورًا.", "Replace the mouse right away."), text("قبل ما تبدّل الماوس، افحص توصيله في الجهاز.", "Check the connection before you replace the mouse.")],
                ["connect", text("أتأكّد إن كابل الماوس متوصّل كويس.", "Make sure the mouse cable is plugged in properly."), "", text("الماوس اتوصل والمؤشّر اتحرّك", "The mouse was plugged in and the pointer moved.")],
                ["search", text("أدوّر على الصورة في صندوق البحث.", "Look for the photo in the search box."), text("الصورة ظاهرة. المشكلة في تحريك المؤشّر.", "The photo is already on screen. The pointer is what won't move.")]
              ], "connect", {
                preview: "windows", hint: text("لو التوصيل سليم ولسه ثابت، أعد التشغيل ثم جرّب ماوس بديل.", "If the cable is connected and the pointer stays still, restart and then try another mouse."),
                success: text("الكابل رجع مكانه. المعاينة دلوقتي بتتحرك مع الماوس.", "The cable is back in place. The pointer responds to the mouse again.")
              }),
              match(text("اختار مكان مناسب تدور فيه على كل ملف", "Choose where to look for each file"), [
                [text("صورة الباب", "Photo of the door"), "picture"], [text("مستند Word", "Word document"), "documents"], [text("ملف لسه نزّلته", "A file you just downloaded"), "downloads"],
                [text("ملف عارف اسمه ولسه بتدوّر عليه", "A missing file whose name you know"), "search"]
              ], fileFolders, {
                preview: "windows", hint: text("افتح المجلد المناسب لنوع الملف. لو لسه غايب، جرّب البحث باسمه.", "Check the folder for that type of file. If you still can't find it, search by name."),
                success: text("ريم لقت ملف الصورة وفتحته جوّه المعرض.", "Reem found the picture file and opened it at the exhibit.")
              })
            ]
          },
          {
            title: text("اعمل مكالمة الدعم", "Talk Reem through a fix"), kind: "language", description: text("اسأل ريم إيه اللي ظاهر عندها وابعث لها خطوة.", "Ask Reem what she sees and send her a step to try."),
            tasks: [
              choice(text("ريم بتقول «كل ما أدوس على الصورة، مافيش حاجة بتتحرّك». هتسألها إيه؟", "Reem says, “I click the photo and nothing moves.” What will you ask?"), [
                ["color", text("لون الصورة إيه؟", "What color is the picture?"), text("لون الصورة ظاهر. اسأل عن حاجة نعرف منها هل الجهاز بيستجيب.", "We can see the picture. Ask a question that tells you whether the computer responds.")],
                ["clock", text("الساعة بتعدّ والمؤشّر بيتحرّك؟", "Is the clock ticking? Does the pointer move?"), "", text("ريم: الساعة ثابتة والمؤشّر واقف", "Reem says the clock and pointer have both stopped.")],
                ["name", text("اسم الملف كان إيه؟", "What was the file called?"), text("العرض مفتوح قدّامها. اسألها هل الجهاز نفسه بيتحرّك.", "The slideshow is already open. Ask if the computer responds at all.")]
              ], "clock", {
                preview: "message", hint: text("سؤال عن الساعة والمؤشّر يفرّق بين المؤشّر لوحده والجهاز كله.", "Checking both the clock and pointer helps you tell a mouse problem from a frozen computer."),
                success: text("ريم ردّت «الاتنين وقفوا». يبقى نبدأ معاينة الشاشة المتجمّدة.", "Reem said both had stopped, so start with the frozen-screen simulation.")
              }),
              match(text("ابعث أول جملة لكل عطل وصفته ريم", "Send a first step for each problem Reem described"), [
                [text("«الساعة والمؤشّر وقفوا.»", "“The clock and pointer have both stopped.”"), "system"], [text("«برنامج الخريطة مش بيفتح.»", "“The map app won't open.”"), "restart"],
                [text("«الساعة شغّالة لكن المؤشّر ثابت.»", "“The clock works, but the pointer won't move.”"), "connect"], [text("«كان عندي صورة ومش لاقياها.»", "“I had a photo and now I can't find it.”"), "picture"]
              ], [
                ["connect", text("«بصّي على توصيل كابل الماوس.»", "“Check that the mouse cable is connected.”")], ["picture", text("«افتحي مجلد Pictures الأول.»", "“Open the Pictures folder first.”")],
                ["system", text("«جرّبي زرّ المحاكاة Ctrl + Alt + Del.»", "“Try Ctrl + Alt + Del in the simulation.”")], ["restart", text("«أعيدي تشغيل الكمبيوتر.»", "“Restart the computer.”")]
              ], {
                preview: "message",
                hint: text("كل جملة لازم تبدأ بأول خطوة مناسبة للعرَض اللي ريم حكيته.", "Start with a step that fits the problem Reem described."),
                success: text("ريم جرّبت كل خطوة ورجعت قالت لك إيه اللي حصل.", "Reem tried each step and told you what happened.")
              }),
              match(text("ريم لسه محتاجة خطوة. اختار الجملة اللي تكمل محاولتها", "Reem still needs help. Pick her next step"), [
                [text("«الشاشة فضلت ثابتة بعد خيارات النظام.»", "“The screen stayed frozen after I opened the system options.”"), "restart"],
                [text("«أعدت التشغيل والبرنامج لسه مش بيفتح.»", "“I restarted, but the app still won't open.”"), "update"],
                [text("«حدّثت البرنامج ولسه مش بيفتح.»", "“I updated the app, but it still won't open.”"), "reinstall"],
                [text("«وصلت الماوس كويس وأعدت التشغيل، والمؤشّر لسه ثابت.»", "“I checked the mouse cable and restarted. The pointer still won't move.”"), "replace"],
                [text("«فتحت الصور والمستندات والتنزيلات والملف غايب.»", "“I checked Pictures, Documents, and Downloads. The file is still missing.”"), "search"]
              ], [
                ["update", text("«شوفي لو فيه تحديث للبرنامج.»", "“Check for an app update.”")], ["restart", text("«أعيدي تشغيل الجهاز.»", "“Restart the device.”")],
                ["search", text("«اكتبي اسم الملف في صندوق البحث عند Start.»", "“Type the file name in the search box near Start.”")],
                ["reinstall", text("«جرّبي تحذفي البرنامج وتثبّتيه من جديد في المعاينة.»", "“Try uninstalling and reinstalling the app in the simulation.”")],
                ["replace", text("«جرّبي ماوس تاني.»", "“Try a different mouse.”")]
              ], {
                preview: "message", hint: text("اقرا آخر خطوة في رسالتها، وابعت اللي بعدها بس.", "Read what she tried last. Send only the next step."),
                success: text("ريم رجّعت العرض وقالت «اتفتح. جرّب تبدّل للصورة اللي بعدها».", "Reem got the slideshow back and asked you to try the next photo.")
              }),
              choice(text("لو العطل كمّل بعد الخطوات، هتوصّفه لمين وإزاي؟", "If the problem continues, who could you tell and what would you say?"), [
                ["again", text("هعيد نفس الخطوة كل مرة.", "I'll keep repeating the same step."), text("ريم بالفعل جرّبت الخطوة. ابعت لحد يقدر يساعدها وصف اللي حصل.", "Reem has already tried that step. Tell someone who can help what happened.")],
                ["help", text("هطلب المدرّس، وأقول إيه اللي وقف والخطوات اللي جرّبناها.", "I'll ask the teacher and explain what stopped working and what we've tried.")],
                ["vague", text("هقول الجهاز تعبان وبس.", "I'll just say the computer is broken."), text(
                  "اذكر الحاجة اللي وقفت والخطوات اللي جرّبتها عشان المدرّس يعرف يبدأ منين.",
                  "Tell the teacher what stopped working and what you've tried so they know where to start."
                )]
              ], "help", {
                preview: "message", hint: text("المدرّس أو الأسرة يقدروا يساعدوا لما يعرفوا العطل وإيه اللي اتجرّب.", "A teacher or family member can help if they know the problem and what you've tried."),
                success: text("المعلم أخد وصف واضح وقدر يكمل المحاولة من عندك.", "The teacher understood the problem and could pick up where you left off.")
              })
            ]
          }
        ],
        transfer: order(text("الكيبورد في جهاز تاني مش بيكتب. رتّب الخطوات لو العطل استمر", "The keyboard on another computer won't type. Put the fixes in order"), [
          ["help", text("أطلب مساعدة المدرّس وأشرح اللي عملته", "Ask the teacher and explain what I tried")], ["replace", text("أجرّب كيبورد تاني", "Try another keyboard")],
          ["connect", text("أفحص توصيل الكيبورد", "Check the keyboard connection")], ["restart", text("أعيد تشغيل الجهاز", "Restart the device")]
        ], ["connect", "restart", "replace", "help"], {
          preview: "windows", hint: text("ابدأ بالتوصيل وبعده إعادة التشغيل. جرّب البديل قبل طلب المساعدة.", "Check the connection, then restart. Try another keyboard before asking for help."),
          success: text("المدرّس عرف منين يبدأ بعد ما شاف خطواتك.", "The teacher knew where to start after seeing the steps you tried.")
        })
      },
      {
        title: text("السهم يتحط فين؟", "Where should the arrow go?"), trail: text("البيانات", "Data"), subject: text("مصادر جمع البيانات وتحليلها", "Collecting and analyzing data"),
        setup: text(
          "نفس السهم اتجرّب عند المكتبة وعند أول الممر. في كل مرة فيه أربعة زوّار بدأوا من نفس المكان.",
          "We tried the same arrow by the library and at the hall entrance. In each test, four visitors started from the same place."
        ),
        reem: text("اللوحة لسه في إيدي. نشوف أنهي مكان خلّى ناس أكتر توصل لوحدها؟", "I've still got the sign. Where did it help more people find the way on their own?"),
        visual: "rounds", theme: "data", evidence: text("سهم المعرض ورسم الزوّار", "The exhibit arrow and visitor chart"),
        reward: text("السهم اتثبّت عند أول الممر، والكارت اتعلّق تحته جنب رسم الزوّار.", "The arrow went up at the hall entrance. The sign and visitor chart are beside it."),
        bridge: text("تعالى نقف عند الخط. نشوف أول واحدة هتوصل منين.", "Let's stand at the line and see which way the first visitor comes from."),
        routes: [
          {
            title: text("احسب من سجلّ البروفة", "Count from the test log"), kind: "logic", description: text("راجع الجولتين واجمع بيانات الوصول.", "Read the two rounds and add up the visitor counts."),
            tasks: [
              choice(text("ريم هتراجع مين وصل من غير سؤال. تفتح أنهي ورقة؟", "Reem wants to know who arrived without asking for help. Which sheet should she open?"), [
                [...evidenceOptions[0], text("الكتاب بيحكي تاريخ المدرسة. دور على الورقة اللي اتسجل فيها الوصول.", "The book tells the school's history. Look for the sheet that records who arrived.")],
                [...evidenceOptions[1], text("الاستبيان جمع رأي الزوّار في الصور. دور على بيانات الوصول.", "The survey asks which photos people liked. Look for the counts of who arrived.")],
                evidenceOptions[2],
                [...evidenceOptions[3], text("التجربة دي عن وضوح الطباشير. اختار سجلّ المكانين.", "That test is about seeing chalk clearly. Find the log for both sign locations.")]
              ], "record", {
                preview: "records", hint: text("اختار مصدر عارف مين سجّله وإمتى، وبيجاوب عن سؤال الوصول.", "Pick a source you can trace that answers the question about who arrived."),
                success: text("سجلّ البروفة فيه وقت الجولتين وعدد اللي وصلوا في كل مكان.", "The log shows when each test took place and how many visitors arrived at each location.")
              }),
              choice(text("إيه اللي حصل في الجولتين؟", "What happened across both rounds?"), [
                ["tie", text("المكانين ساعدوا نفس العدد.", "Both locations helped the same number of people."), text("راجع العدد في كل سطر. المقارنة بين اللي وصلوا لوحدهم.", "Check each row. Count the people who found the way without asking.")],
                ["hall", text("الممر ساعد ناس أكتر في كل جولة. المجموع ٧ قدّام ٣.", "The hall helped more people in both rounds, with 7 arrivals versus 3 in total.")],
                ["library", text("المكتبة ساعدت ناس أكتر في الجولة التانية.", "The library helped more people in the second round."), text("في الجولة التانية، راجع ٢ عند المكتبة و٤ عند الممر.", "In the second round, 2 arrived at the library and 4 at the hall.")]
              ], "hall", {
                preview: "rounds", context: text("افتح نتيجة كل جولة أو إجمالي الجولتين في المعاينة.", "Check each round and the combined totals in the preview."),
                hint: text("اجمع ١ و٢ للمكتبة، و٣ و٤ للممر، وقارن النمط في الجولتين.", "Add 1 and 2 for the library, then 3 and 4 for the hall. Compare both rounds."),
                success: text("الممر كان أعلى في الجولتين. بيانات الوصول هي اللي دعمت الاختيار.", "The hall had more arrivals in both rounds. The counts support your choice.")
              }),
              order(text("رتّب إزاي هنجهّز نتيجة البروفة عشان تتعرض", "Put the steps for showing the test results in order"), [
                ["graph", text("اعرض الفرق برسم أعمدة في Excel", "Show the difference with a bar chart in Excel")], ["compare", text("راجع الأعداد وقارن النتائج", "Review the counts and compare the results")], ["collect", text("اجمع بيانات الوصول من سجلّ البروفة", "Collect the arrival counts from the test log")]
              ], ["collect", "compare", "graph"], {
                preview: "read-chart", values: [[text("المكتبة", "Library"), 3], [text("الممر", "Hall"), 7]], max: 8,
                hint: text("اجمع البيانات الأول. حلّلها وبعدها اعرضها في رسم.", "Collect the data first. Then analyze it and show it in a chart."),
                success: text("الرسم اتعلّق جنب الخريطة وبيوضح الفرق بين المكانين.", "The chart is up beside the map and shows how the locations compare.")
              })
            ]
          },
          {
            title: text("ابنِ الرسم وشوفه على الخريطة", "Build a chart and check the map"), kind: "spatial", description: text("حوّل علامات الوصول لأعمدة وثبّت السهم.", "Turn arrival counts into bars and pin the arrow."),
            tasks: [
              choice(text("افتح الكارت اللي عليه وقت الجولة وعلامة لكل زائر", "Open the card with the round time and a mark for each visitor"), evidenceOptions, "record", {
                preview: "records", context: text(
                  "جوا الملف صفحة كتاب، وكارت استبيان، وصورة تجربة طباشير، وكروت ملاحظة الوصول.",
                  "The folder has a book page, a survey card, a chalk-test photo, and cards that record arrivals."
                ),
                hint: text("كارت الملاحظة بيبيّن مكان السهم ومين وصل في الجولة.", "The observation card shows where the arrow was and who arrived in that round."),
                success: text("علامات الوصول ظهرت عند المكان اللي اتجرب فيه السهم.", "The arrival marks appeared for the location where the arrow was tested.")
              }),
              {
                type: "bars", prompt: text("ابنِ عمود لكل مكان بعد ما تعدّ اللي وصلوا", "Count the visitors and build a bar for each place"),
                context: text("المكتبة ١ في الأولى و٢ في التانية. الممر ٣ في الأولى و٤ في التانية.", "Library: 1 in round one and 2 in round two. Hall: 3 in round one and 4 in round two."),
                preview: "build-chart", labels: [text("باب المكتبة", "Library door"), text("أول الممر", "Hall entrance")], answer: [3, 7], max: 8,
                hint: text("كل مربع يمثل زائر وصل من غير سؤال. اجمع الجولتين لكل مكان.", "Each block stands for one visitor who arrived without asking. Add the two rounds for each place."),
                success: text("عمود المكتبة طوله ٣ وعمود الممر طوله ٧ على نفس التدريج.", "The library bar shows 3 and the hall bar shows 7 on the same scale.")
              },
              spot(text("ثبّت السهم في المكان اللي عموده أعلى", "Pin the arrow at the place with the taller bar"), [
                ["library", text("عند باب المكتبة", "By the library door"), text("٣ بس وصلوا لوحدهم في المعاينة دي. راجع عمود الممر.", "Only 3 visitors arrived on their own in this preview. Check the bar for the hall.")],
                ["hall", text("عند أول الممر", "At the hall entrance")]
              ], "hall", [
                { id: "library", label: text("باب المكتبة", "Library door"), x: 66, y: 46 }, { id: "hall", label: text("أول الممر", "Hall entrance"), x: 25, y: 66 }
              ], {
                preview: "visitors", context: text("أول الممر ٧ من ٨، وباب المكتبة ٣ من ٨.", "Seven out of eight arrived at the hall entrance, compared with three out of eight at the library door."),
                hint: text("شغّل المشي من المكان اللي دعمته أعداد الوصول.", "Pick the place supported by the arrival counts."),
                success: text("٧ من ٨ وصلوا من غير سؤال لما السهم كان أول الممر.", "Seven out of eight visitors arrived without asking when the arrow was at the hall entrance.")
              })
            ]
          }
        ],
        transfer: choice(text("أنهي كارت هنعلّقه تحت السهم؟", "Which card should go under the arrow?"), [
          ["a", text("الكارت أ", "Card A"), text("٣ قدروا يقروه وهما معدّيين. قارن بعدد اللي قروا الكارت التاني.", "Three visitors read it as they walked past. Compare that with the other card.")], ["b", text("الكارت ب", "Card B")]
        ], "b", {
          preview: "read-chart", values: [[text("الكارت أ", "Card A"), 3], [text("الكارت ب", "Card B"), 5]], max: 6,
          context: text("في كل تجربة ٦ زوّار حاولوا يقروه. أ قرأه ٣، وب قرأه ٥.", "Six visitors tried to read each card. Three read A and five read B."),
          hint: text("اختار الكارت اللي ساعد ناس أكتر يقروه.", "Pick the card more visitors could read."),
          success: text("ريم ثبّتت الكارت ب تحت السهم أول الممر.", "Reem put Card B under the arrow at the hall entrance.")
        })
      }
    ];

    return { before, after, lessons };
  }

  globalThis.CourtyardCourse = forLanguage;
})();
