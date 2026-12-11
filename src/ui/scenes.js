(() => {
  "use strict";

  const locale = globalThis.CourtyardLocale;
  const { text, number } = locale;
  const html = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const films = {
    opening: {
      title: ["لقينا صورة لِباب المدرسة", "We found a photo of the school door"],
      file: "opening", poster: "gate-archive",
      transcript: [
        "ريم لقت صورة قديمة لمدخل المدرسة. على خريطة الحوش دلوقتي، مكان الباب طلع على خط نصّ الملعب. دلوقتي دورك تراجع القراءات وتساعدها تعرف الزوّار يدخلوا المعرض منين.",
        "Reem found an old photo of the school entrance. On today's map, the doorway lands on the field's center line. Check the clues and help her show visitors where to go."
      ],
      captions: [
        [.30, 3.85, "ده باب المدرسة زمان. [صوت المفصلة]", "This is the old school door. [Hinge creaks]"],
        [4.12, 8.25, "مكان الباب دلوقتي في نصّ الملعب.", "That spot is in the middle of the field today."]
      ]
    },
    scan: {
      title: ["من فوق الحوش لتحت البلاط", "From above the yard to beneath the tiles"],
      file: "fieldwork", poster: "fieldwork-cover",
      transcript: [
        "لقطة قمر صناعي بتورّينا مساحة واسعة. الدرون بتورّينا تفاصيل أقرب. عشان نفتّش تحت السطح، نراجع آثار الرادار ونستخدم قراءة المسح عشان نعرف العمق.",
        "A satellite shows a wide area. A drone shows details up close. Radar helps us look beneath the surface, and the 3D scan shows how deep the feature is."
      ],
      captions: [
        [.25, 2.05, "لقطة واسعة من فوق.", "A wide view from above."],
        [2.14, 4.25, "نقرّب عشان نشوف تفاصيل الحوش.", "Zoom in to see more of the yard."],
        [4.30, 6.65, "نراجع قراءة الرادار عشان نفتّش تحت السطح.", "Check the radar to look under the surface."]
      ]
    },
    sound: {
      title: ["رحلة تسجيل صوت الباب", "How the door sound was recorded"],
      file: "recording", poster: "recording-cover",
      transcript: [
        "الميكروفون بيدخّل الصوت للكمبيوتر. الكمبيوتر بيعالج البيانات ويحفظ التسجيل. ولما نفتح الملف، السماعات بتطلّع الصوت تاني.",
        "The microphone sends the sound to the computer. The computer processes the data and saves the recording. When you open the file, the speakers play it back."
      ],
      captions: [
        [.18, 2.10, "المايكروفون بيدخّل الصوت.", "The microphone captures the sound."],
        [2.15, 4.24, "الكمبيوتر بيعالج البيانات ويحفظ التسجيل.", "The computer processes and saves it."],
        [4.28, 6.23, "السماعات بتطلّع الصوت تاني.", "The speakers play the sound. [Door moves]"]
      ]
    }
  };

  function getFilm(key, language = locale.language) {
    const film = films[key];
    if (!Object.hasOwn(films, key)) return null;
    const index = language === "en" ? 1 : 0;
    return {
      ...film,
      title: film.title[index],
      transcript: film.transcript[index],
      captions: film.captions.map(([start, end, ...copy]) => [start, end, copy[index]])
    };
  }

  function clipLink(key, label) {
    const film = getFilm(key);
    return `<button class="clip-link" type="button" data-action="media" data-value="${key}" aria-label="${html(label || film.title)}">
      <span class="play-symbol" aria-hidden="true"></span>
      <span>${html(label || film.title)}</span>
    </button>`;
  }

  function routeIcon(kind) {
    return `<span class="route-icon route-${kind}" aria-hidden="true"><i></i></span>`;
  }

  function practiceDesk(task) {
    if (task.type === "spot" || ["survey", "access", "devices", "flow"].includes(task.preview)) return "spatial";
    if (task.preview === "message" || task.preview === "visitors") return "language";
    return "logic";
  }

  function taskSheet(kind, { label, steps, title, context, visual, response, back }) {
    const surface = { spatial: "atlas-bench", logic: "log-sheet", language: "letter-exchange" }[kind];
    const meta = `<div class="task-top"><div class="desk-label">${routeIcon(kind)}<span>${html(label)}</span></div>${steps}</div>`;
    return `<section class="play-layout task-page shell desk-${kind}">
      <div class="task-board">
        <header class="task-intro">${meta}${title}${context}</header>
        <div class="${surface}">${visual}<div class="task-body">${response}</div></div>
      </div>${back}
    </section>`;
  }

  function coverMedia(split) {
    return `<figure class="photo-board">
      <div class="photo-compare" id="photo-compare" style="--split:${split}%">
        <img class="compare-now" src="assets/images/schoolyard.webp" width="1130" height="772" alt="${text("الحوش وفيه ملعب الكورة", "The yard with its soccer field")}">
        <img class="compare-archive" src="assets/images/gate-archive.webp" width="1130" height="772" alt="${text("باب المدرسة زمان", "The old school doorway")}">
        <span class="compare-date compare-date-then">${text("زمان", "Then")}</span>
        <span class="compare-date compare-date-now">${text("دلوقتي", "Now")}</span>
        <span class="compare-seam" aria-hidden="true"><i class="compare-handle"></i></span>
      </div>
      <figcaption class="photo-dock">
        <label class="compare-control">
          <span>${text("حرّك الفاصل", "Move the divider")}</span>
          <input type="range" dir="ltr" id="photo-range" min="8" max="92" value="${split}">
        </label>
        ${clipLink("opening", text("شوف المقدّمة", "Watch the intro"))}
      </figcaption>
    </figure>`;
  }

  function fieldBook(revealed, ending = false) {
    return `<div class="field-book ${revealed ? "is-revealed" : ""} ${ending ? "final-map" : ""}" aria-label="${text("خريطة الحوش وصورة الباب القديمة", "Yard map and old doorway photo")}">
      <div class="board-paper">
        <span class="board-label"><span aria-hidden="true">＋</span> ${text("مخطّط الحوش", "Yard map")}</span>
        <span class="board-fold" aria-hidden="true"></span>
        <div class="cover-compass" aria-hidden="true"><i></i><span>${text("ش", "N")}</span></div>
        <img class="cover-yard" src="assets/images/yard.webp" alt="${text("مخطّط مرسوم للمدرسة والمكتبة وملعب الكورة", "Map of the school, library, and soccer field")}">
        ${ending ? `<div class="old-boundary in-reveal">
          <i class="yard-extension" aria-hidden="true"></i><i class="wall-trace" aria-hidden="true"></i>
          <span class="wall-label">${text("السور القديم", "Old wall")}</span><span class="extension-label">${text("الجزء اللي اتضاف للحوش", "The yard grew this way")}</span>
        </div>` : ""}
        <span class="cover-point" aria-hidden="true"></span>
        <span class="cover-location"><span class="in-reveal">${text("مكان الباب زمان", "Old doorway")}</span><span class="before-reveal">${text("خطّ نصّ الملعب", "Field center line")}</span></span>
        <button class="archive-photo" type="button" data-action="reveal" aria-pressed="${revealed}" ${ending && revealed ? "disabled" : ""}>
          <span class="photo-tape" aria-hidden="true"></span>
          <img src="assets/images/gate-archive.webp" alt="">
          <span class="photo-caption"><span class="in-reveal">${ending ? text("صورة الباب", "Doorway photo") : text("رجّع الصورة", "Put the photo back")}</span><span class="before-reveal">${text("الصورة القديمة", "Old photo")}</span></span>
        </button>
      </div>
      <img class="cover-reem" src="assets/images/reem.webp" alt="${text("ريم ماسكة كراستها", "Reem holding her notebook")}">
      <div class="cover-quote"><span>${text("ريم", "Reem")}</span><p class="in-reveal">${ending ? text("دي كانت عتبة المدرسة.", "That's where the doorstep was.") : text("العلامة هنا… على خطّ النص!", "The mark is right on the center line!")}</p><p class="before-reveal">${ending ? text("ارفَع الصورة قدّام خطّ الطباشير.", "Hold the photo up to the chalk line.") : text("الباب ده كان هنا إزاي؟", "How did the door end up there?")}</p></div>
    </div>`;
  }

  function reemNote(line) {
    if (!line) return "";
    return `<div class="reem-note">
      <div class="reem-avatar"><img src="assets/images/reem.webp" alt=""></div>
      <div><span class="speaker-name">${text("ريم", "Reem")}</span><p>${html(line)}</p></div>
    </div>`;
  }

  function tabs(action, choices, active, label) {
    return `<div class="preview-tabs" role="group" aria-label="${html(label)}">${choices.map(([id, name]) =>
      `<button type="button" data-action="${action}" data-value="${id}" aria-pressed="${id === active}">${html(name)}</button>`
    ).join("")}</div>`;
  }

  function mapPanel(kind, task, input, outcome, completed) {
    const layer = input.layer || task?.defaultLayer || "surface";
    const markers = task?.markers || [];
    const upperMarkerY = Math.min(...markers.map((marker) => marker.y));
    const hit = outcome ? input.choice : "";
    const arrival = kind === "visitors" && (outcome?.correct || completed);
    const emptyMap = kind === "library";
    const tabsMarkup = kind === "survey" ? tabs("layer", [
      ["surface", text("السطح", "Surface")], ["scan", "GPR"], ["metal", text("مقياس المغناطيسية", "Magnetometer")], ["depth", "Rover C4"]
    ], layer, text("طبقات الخريطة", "Map layers")) : "";
    const sceneClass = [
      "map-picture", emptyMap ? "library-map" : "yard-map", "map-" + layer,
      kind === "survey" && hit === "drone" ? "map-near" : "",
      kind === "survey" && hit === "satellite" ? "map-wide" : "",
      arrival ? "show-route" : ""
    ].filter(Boolean).join(" ");

    const illustration = emptyMap ?
      `<div class="library-plan" role="img" aria-label="${text("مخطّط المكتبة. الباب تحت على الشمال والشبّاك فوق على اليمين.", "Library floor plan with the door at bottom left and the window at top right")}">
        <i class="floor-lines"></i><i class="plan-window"></i><i class="plan-door"></i>
        <i class="book-row row-a"></i><i class="book-row row-b"></i><i class="library-desk"></i>
      </div>` :
      `<img src="assets/images/yard.webp" class="scene-map-image" alt="${text("مخطّط المدرسة والملعب والمكتبة", "Map of the school, field, and library")}">`;
    const scan = kind === "survey" && layer !== "surface" ?
      `<div class="scan-layer" aria-hidden="true"><i class="scan-angle"></i><i class="scan-dot"></i><i class="scan-grid"></i></div>` : "";
    const scanCaption = {
      scan: text("أ · أثر زاوية   |   ب · أثر صغير منفصل", "A · Corner shape  |  B · Small separate feature"),
      metal: text("أ · إشارة ضعيفة   |   ب · إشارة معدن قوية", "A · Weak signal  |  B · Strong metal signal"),
      depth: task?.defaultLayer === "depth" ? text("مسح ثلاثي الأبعاد عند شجرة الجوافة", "3D scan at the guava tree") :
        text("العمق عند أ · ٤٠ سم   |   العمق عند ب · ٢٥ سم", "Depth at A · 40 cm  |  Depth at B · 25 cm")
    }[layer];
    const reference = task?.reference && {
      bell: [text("صورة الجرس", "Bell photo"), text("جرس فوق درجات طالعة ناحية اليمين", "A bell above steps that rise to the right"), "stairs"],
      shelf: [text("صورة الرفّ", "Shelf photo"), text("رفّ صور جنب شبّاك بأربع ضلف", "A photo shelf beside a four-pane window"), "window"]
    }[task.reference];
    const showPin = markers.length > 0 && !outcome?.correct;
    const showBell = task?.reference === "bell";

    const picture = `<div class="${sceneClass}" dir="ltr">
        ${illustration}${scan}
        ${arrival ? '<span class="walking-line" aria-hidden="true"></span><span class="yard-visitor" aria-hidden="true"></span>' : ""}
        ${markers.map(({ id, label, x, y, landmark }) => `
          <button type="button" class="map-marker ${markers.length > 1 && y === upperMarkerY ? "label-above" : ""} ${hit === id ? outcome.correct ? "map-solved" : "map-missed" : ""}"
            style="--pin-x:${x}%;--pin-y:${y}%" data-action="choice" data-value="${id}"
            data-drop="map"
            aria-label="${text(`على الخريطة، ${html(label)}`, `On the map, ${html(label)}`)}" aria-pressed="${input.choice === id}" ${outcome?.correct ? "disabled" : ""}>
            <i class="${landmark ? "landmark-badge" : ""}" aria-hidden="true">${landmark ? `<b class="landmark-icon landmark-${landmark}"></b>` : ""}</i><span dir="auto">${html(label)}</span>
          </button>`).join("")}
        ${(completed && ["survey", "yard", "visitors"].includes(kind)) || (kind === "survey" && hit === "gps") ?
          '<span class="fixed-marker" aria-hidden="true"></span>' : ""}
      </div>`;
    const tools = showPin || showBell ? `<div class="map-tools">
        ${showPin ? `<button class="evidence-token" type="button" data-drag="map" data-action="arm-pin" aria-pressed="${Boolean(input.pinArmed)}">
          <span class="pin-dot" aria-hidden="true"></span>${text("دبوس الخريطة", "Map pin")}
        </button>` : ""}
        ${showBell ? `<button type="button" class="sound-sample" data-action="listen-bell">
          <span class="icon icon-speaker" aria-hidden="true"></span>${text("اسمع الجرس", "Listen to the bell")}
        </button>` : ""}
        ${showPin ? `<p>${text("اسحب الدبوس أو اضغط على علامة في الخريطة.", "Drag the pin or tap a landmark.")}</p>` : ""}
      </div>` : "";
    const workbench = reference ? `<div class="map-workbench">
      <div class="map-notes">
        <figure class="reference-slip">
          <div class="reference-art reference-${task.reference}" role="img" aria-label="${reference[1]}">
            <i class="reference-object" aria-hidden="true"></i><i class="landmark-icon landmark-${reference[2]}" aria-hidden="true"></i>
          </div>
          <figcaption>${reference[0]}</figcaption>
        </figure>
        ${tools}
      </div>
      ${picture}
    </div>` : picture + tools;
    return tabsMarkup + workbench + (scanCaption && kind === "survey" ? `<p class="preview-detail">${scanCaption}</p>` : "");
  }

  function fieldLog() {
    return `<div class="inner-paper">
      <span class="paper-tag">${text("قراءات الفني", "Technician's readings")}</span>
      <div class="table-scroll"><table class="preview-table">
        <thead><tr><th scope="col">${text("الأداة", "Tool")}</th><th scope="col">${text("أ · خط النص", "A · Center line")}</th><th scope="col">${text("ب · المكتبة", "B · Library")}</th></tr></thead>
        <tbody>
          <tr><th scope="row">GPS</th><td>${text("المكان محفوظ", "Location saved")}</td><td>${text("المكان محفوظ", "Location saved")}</td></tr>
          <tr><th scope="row">GPR</th><td>${text("أثر زاوية", "Corner shape")}</td><td>${text("أثر صغير", "Small feature")}</td></tr>
          <tr><th scope="row">${text("مقياس المغناطيسية", "Magnetometer")}</th><td>${text("إشارة ضعيفة", "Weak signal")}</td><td>${text("إشارة معدن قوية", "Strong metal signal")}</td></tr>
          <tr><th scope="row">Rover C4</th><td>${text("عمق ٤٠ سم", "40 cm deep")}</td><td>${text("عمق ٢٥ سم", "25 cm deep")}</td></tr>
        </tbody>
      </table></div>
    </div>`;
  }

  function devicePanel(input, outcome) {
    const device = input.device || "desktop";
    const labels = [["desktop", text("مكتبي", "Desktop")], ["laptop", text("لابتوب", "Laptop")], ["tablet", text("تابلت", "Tablet")]];
    return `${tabs("device", labels, device, text("أجهزة الركن", "Exhibit devices"))}
      <div class="hardware-preview hardware-${device}">
        <div class="hardware-frame"><div class="hardware-screen">
          <img src="assets/images/gate-archive.webp" alt="${text("صورة الباب على شاشة الجهاز", "Door photo on the device screen")}">
        </div></div><div class="hardware-base" aria-hidden="true"></div>
      </div>
      <p class="preview-detail">${outcome?.correct ? text("اللمسة دخلت للجهاز، والصورة ظهرت على نفس الشاشة.", "The device received the tap and showed the photo on the same screen.") :
        device === "tablet" ? text("اللمسة بتفتح الصورة على شاشة التابلت.", "A tap opens the photo on the tablet screen.") :
        device === "laptop" ? text("الشاشة والكيبورد في نفس الجهاز المحمول.", "The screen and keyboard are built into the laptop.") :
          text("الشاشة والكيبورد والماوس قطع منفصلة في الركن.", "The monitor, keyboard, and mouse are separate parts of the desktop.")}</p>`;
  }

  function flowPanel(task, input, outcome) {
    const filled = input.matches.filter(Boolean).length;
    const signal = (input.matches.length || 0) ? filled / input.matches.length : 0;
    return `<div class="device-flow ${outcome?.correct ? "flow-done" : ""}">
      <div><span class="flow-symbol flow-in" aria-hidden="true"></span><strong>${text("مدخل", "Input")}</strong><small>${text("بيانات", "Data")}</small></div>
      <span class="flow-arrow" aria-hidden="true">${text("←", "→")}</span>
      <div><span class="flow-symbol flow-cpu" aria-hidden="true"></span><strong>CPU</strong><small>${text("معالجة", "Processing")}</small></div>
      <span class="flow-arrow" aria-hidden="true">${text("←", "→")}</span>
      <div><span class="flow-symbol flow-out" aria-hidden="true"></span><strong>${text("مخرج", "Output")}</strong><small>${text("النتيجة", "Result")}</small></div>
    </div>
    <div class="signal-track" aria-hidden="true"><i style="--signal:${signal * 100}%"></i></div>
    ${task?.sample && outcome?.correct ? `<div class="sample-player">
      <strong>${text("التسجيل من السماعة", "Speaker playback")}</strong>
      <audio controls preload="none" aria-label="${text("تسجيل صوت باب بيتفتح ويتقفل", "Recording of a door opening and closing")}">
        <source src="assets/audio/${task.sample}.mp3" type="audio/mpeg">
      </audio>
      <p>${text("صوت حركة الباب من تسجيل توضيحي.", "A sample recording of the door moving.")}</p>
    </div>` : ""}`;
  }

  function repairWindow(task, input, outcome) {
    const step = input.order.length;
    const notes = [
      text("الصورة ثابتة، والساعة وقفت.", "The photo is frozen and the clock has stopped."),
      text("قائمة النظام فتحت. العرض لسه محتاج إعادة تشغيل.", "The system menu is open. Restart the computer to get the slideshow back."),
      text("الكمبيوتر رجع يستجيب. افتح العرض المحفوظ.", "The computer is working. Open the saved slideshow."),
      text("العرض شغّال والساعة اتحرّكت.", "The slideshow is running and the clock is moving again.")
    ];
    const actions = [["system", "Ctrl + Alt + Del"], ["restart", text("إعادة تشغيل", "Restart")], ["open", text("افتح العرض", "Open slideshow")]];
    return `<div class="repair-window">
      ${markedWindows("windows", input, outcome, step === 3)}
      <div class="repair-actions" role="group" aria-label="${text("أزرار محاكاة الكمبيوتر", "Computer simulation controls")}">
        ${actions.map(([id, name]) => `<button type="button" data-action="repair-step" data-value="${id}"
          ${input.order.includes(id) || outcome?.correct ? "disabled" : ""}>${html(name)}</button>`).join("")}
      </div>
      <p class="repair-status ${input.repairNote ? "needs-review" : ""}">${html(input.repairNote ? text(...input.repairNote) : notes[step])}</p>
    </div>`;
  }

  function markedWindows(kind, input, outcome, completed) {
    const open = outcome?.correct || completed;
    const chosen = input.choice;
    const header = kind === "systems" ? (chosen === "excel" ? "Excel" : chosen === "powerpoint" ? "PowerPoint" : "Word") : text("عرض الحوش", "Yard slideshow");
    const view = header === "Excel" ?
      '<div class="cell-grid" aria-hidden="true"></div>' : header === "PowerPoint" ?
      `<div class="projector-screen"><img src="assets/images/gate-archive.webp" alt="${text("الصورة في شريحة عرض", "The photo on a slide")}"></div>` :
      kind === "systems" ?
      `<div class="typed-sheet"><p>${open || input.order.length > 1 ? text("هنا كان باب المدرسة", "The school door was here.") : text("هنا…", "The…")}</p><i></i><i></i><i></i></div>` :
      `<img class="window-photo" src="assets/images/gate-archive.webp" alt="${text("لقطة الباب في عرض الصور", "The doorway in the slideshow")}">`;
    return `<div class="mini-window ${open ? "window-ready" : ""}">
      <div class="window-head"><i aria-hidden="true"></i><span>${header}</span><span class="window-clock" dir="ltr">${number(10)}:${number(open ? 26 : 25)}</span></div>
      <div class="window-view">${view}</div>
      <div class="window-status">
        ${kind === "systems" ?
          '<span>Windows</span><span>Android</span>' :
          `<span>${open ? text("جاهز", "Ready") : text("معاينة كمبيوتر الركن", "Exhibit computer preview")}</span><span>${text("ابدأ", "Start")}</span>`}
      </div>
    </div>`;
  }

  function smallMessages(task, input, outcome) {
    const chosen = task?.options?.find((option) => option.id === input.choice);
    const filled = task?.rows?.filter((row, index) => input.matches[index]) || [];
    const note = task?.context || text("زميل الركن مستنّي تعليماتك عشان يجرّبها.", "Your classmate is waiting for your instructions.");
    return `<div class="messages-preview">
      <div class="messages-head"><span class="reem-avatar"><img src="assets/images/reem.webp" alt=""></span><strong>${text("رسائل المعرض", "Exhibit messages")}</strong></div>
      <p class="chat-bubble">${html(note)}</p>
      ${chosen || filled.length ?
        `<p class="chat-bubble chat-reply">${html(chosen?.label ||
          text(`اتجهّزت ${number(filled.length)} رسالة`, `${number(filled.length)} ${filled.length === 1 ? "message" : "messages"} ready`))}</p>` : ""}
      ${outcome ? `<p class="chat-bubble chat-result">${html(outcome.text)}</p>` :
        '<span class="chat-wait" aria-hidden="true"><i></i><i></i><i></i></span>'}
    </div>`;
  }

  function orderPaper(task, input) {
    return `<div class="inner-paper sequence-paper">
      <span class="paper-tag">${text("من كراسة ريم", "From Reem's notebook")}</span>
      <ol>${task?.options?.length ? Array.from({ length: task.options.length }, (_, i) => {
        const item = task.options.find((option) => option.id === input.order[i]);
        return `<li class="${item ? "filled" : ""}"><span>${number(i + 1)}</span><em>${html(item?.label || "")}</em></li>`;
      }).join("") : ""}</ol>
    </div>`;
  }

  function accessPanel(input, outcome) {
    const zoomed = input.zoom === "large" || outcome?.correct && input.choice === "zoom";
    return `${tabs("zoom", [["regular", text("الحجم العادي", "Regular size")], ["large", text("تكبير", "Magnify")]],
      zoomed ? "large" : "regular", text("حجم تسمية الخريطة", "Map label size"))}
      <div class="magnify-demo ${zoomed ? "magnified" : ""}">
        <img src="assets/images/yard.webp" alt="${text("باب المكتبة على الخريطة", "The library door on the map")}">
        <span>${text("باب المكتبة", "Library door")}</span>
      </div>
      <p class="preview-detail">${zoomed ? text("كبرت الكلمات والصورة في المعاينة.", "The words and picture are bigger now.") :
        text("جرّب تكبير الكتابة على الخريطة.", "Try making the words on the map bigger.")}</p>`;
  }

  function chart(labels, values, ceiling) {
    const description = labels.map((label, index) =>
      `${label} · ${number(values[index])} ${text("من", "of")} ${number(ceiling)}`).join(text("، ", ", "));
    return `<div class="exhibit-chart" role="img" aria-label="${html(description)}">
      <div class="chart-grid" aria-hidden="true">
        <div class="chart-axis"><span>${number(ceiling)}</span><span>${number(ceiling / 2)}</span><span>${number(0)}</span></div>
        ${labels.map((label, index) => `<div class="chart-column" style="--value:${100 * values[index] / ceiling}%">
          <strong class="chart-value">${number(values[index])}</strong><i class="chart-bar"></i><span class="chart-label" dir="${text("rtl", "ltr")}">${html(label)}</span>
        </div>`).join("")}
      </div>
    </div>`;
  }

  const rounds = { first: [1, 3, 4], second: [2, 4, 4], total: [3, 7, 8] };
  function roundPanel(input) {
    const selected = input.round || "first";
    const [library, hall, count] = rounds[selected];
    return `${tabs("round", [["first", text("الجولة الأولى", "Round one")], ["second", text("الجولة التانية", "Round two")],
      ["total", text("المجموع", "Total")]], selected, text("نتائج الجولات", "Results by round"))}
      <div class="inner-paper visitor-tallies">
        ${[[text("عند المكتبة", "By the library"), library], [text("أول الممر", "Hall entrance"), hall]].map(([name, reached]) => `<div class="tally-row">
          <strong>${name}</strong><span>${number(reached)} ${text("من", "of")} ${number(count)}</span>
          <div class="tally-people" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<i class="${i < reached ? "reached" : ""}"></i>`).join("")}</div>
        </div>`).join("")}
        <p class="preview-detail">${text("المتلوّن وصل من غير سؤال.", "Filled figures found the way without asking.")}</p>
      </div>`;
  }

  function records(task, input, outcome) {
    return `<div class="source-papers">
      ${[
        ["book", text("كتاب", "Book"), text("تاريخ المدرسة", "School history")],
        ["survey", text("استبيان", "Survey"), text("الصورة المفضّلة", "Favorite photo")],
        ["record", text("سجلّ", "Log"), text("الجولة · المكان · مين وصل", "Round · Place · Arrivals")],
        ["experiment", text("تجربة", "Test"), text("لون الطباشير", "Chalk color")]
      ].map(([id, label, line]) =>
        `<button class="source-slip" type="button" data-action="choice" data-value="${id}"
          aria-pressed="${input.choice === id}" ${!task?.options?.some((option) => option.id === id) || outcome?.correct ? "disabled" : ""}>
          <small>${label}</small><strong>${line}</strong><i aria-hidden="true"></i>
        </button>`
      ).join("")}
    </div>`;
  }

  function sceneVisual(kind, task, input, outcome, completed = false) {
    let content;
    let label = text("معاينة الركن", "Exhibit preview");
    switch (kind) {
      case "field-log": content = fieldLog(); label = text("سجلّ الفني", "Technician's log"); break;
      case "devices": content = devicePanel(input, outcome); label = text("أجهزة الركن", "Exhibit devices"); break;
      case "flow": content = flowPanel(task, input, outcome); label = text("رحلة المعلومة", "How data moves"); break;
      case "systems": case "windows":
        content = task?.type === "repair" ? repairWindow(task, input, outcome) : markedWindows(kind, input, outcome, completed);
        label = text("شاشة الركن", "Exhibit screen"); break;
      case "message": content = smallMessages(task, input, outcome); label = text("محادثة", "Conversation"); break;
      case "notepaper": content = orderPaper(task, input); label = text("من البروفة", "Practice notes"); break;
      case "access": content = accessPanel(input, outcome); label = text("معاينة الخريطة", "Map preview"); break;
      case "rounds": content = roundPanel(input); label = text("سجلّ الوصول", "Arrival log"); break;
      case "records": content = records(task, input, outcome); label = text("أوراق البروفة", "Practice papers"); break;
      case "read-chart":
        content = chart(task.values.map(([name]) => name), task.values.map(([, value]) => value), task.max);
        label = text("رسم الأعمدة", "Bar chart"); break;
      case "build-chart": content = chart(task.labels, input.bars, task.max); label = text("رسم الأعمدة", "Bar chart"); break;
      default: content = mapPanel(kind, task, input, outcome, completed);
        label = kind === "library" ? text("مخطّط المكتبة", "Library map") : text("مخطّط الحوش", "Yard map");
    }

    const cue = task?.options?.find((option) => option.id === input.choice)?.cue;
    const relatedClip = kind === "survey" ? "scan" : kind === "devices" || kind === "flow" ? "sound" : "";
    return `<aside class="visual-card visual-${kind}" aria-label="${label}">
      <div class="visual-heading"><span class="stamp-icon" aria-hidden="true"></span><span>${label}</span></div>
      ${content}
      ${outcome && cue && kind !== "message" ? `<div class="effect-note">${html(cue)}</div>` : ""}
      ${relatedClip ? `<div class="stage-film">${clipLink(relatedClip)}</div>` : ""}
    </aside>`;
  }

  globalThis.CourtyardScenes = { html, getFilm, coverMedia, fieldBook, reemNote, sceneVisual, routeIcon, practiceDesk, taskSheet };
})();
