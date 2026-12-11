(() => {
  "use strict";

  const number = new Intl.NumberFormat("en").format;
  const html = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const films = {
    opening: {
      title: "We found a photo of the school door",
      file: "opening", poster: "gate-archive",
      transcript: "Reem found an old photo of the school entrance. On today's map, the doorway lands on the field's center line. Check the clues and help her show visitors where to go.",
      captions: [
        [.30, 3.85, "This is the old school door. [Hinge creaks]"],
        [4.12, 8.25, "That spot is in the middle of the field today."]
      ]
    },
    scan: {
      title: "From above the yard to beneath the tiles",
      file: "fieldwork", poster: "fieldwork-cover",
      transcript: "A satellite shows a wide area. A drone shows details up close. Radar helps us look beneath the surface, and the 3D scan shows how deep the feature is.",
      captions: [
        [.25, 2.05, "A wide view from above."],
        [2.14, 4.25, "Zoom in to see more of the yard."],
        [4.30, 6.65, "Check the radar to look under the surface."]
      ]
    },
    sound: {
      title: "How the door sound was recorded",
      file: "recording", poster: "recording-cover",
      transcript: "The microphone sends the sound to the computer. The computer processes the data and saves the recording. When you open the file, the speakers play it back.",
      captions: [
        [.18, 2.10, "The microphone captures the sound."],
        [2.15, 4.24, "The computer processes and saves it."],
        [4.28, 6.23, "The speakers play the sound. [Door moves]"]
      ]
    }
  };

  function getFilm(key) {
    return Object.hasOwn(films, key) ? films[key] : null;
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
        <img class="compare-now" src="assets/images/schoolyard.webp" width="1130" height="772" alt="The yard with its soccer field">
        <img class="compare-archive" src="assets/images/gate-archive.webp" width="1130" height="772" alt="The old school doorway">
        <span class="compare-date compare-date-then">Then</span>
        <span class="compare-date compare-date-now">Now</span>
        <span class="compare-seam" aria-hidden="true"><i class="compare-handle"></i></span>
      </div>
      <figcaption class="photo-dock">
        <label class="compare-control">
          <span>Move the divider</span>
          <input type="range" id="photo-range" min="8" max="92" value="${split}">
        </label>
        ${clipLink("opening", "Watch the intro")}
      </figcaption>
    </figure>`;
  }

  function fieldBook(revealed, ending = false) {
    return `<div class="field-book ${revealed ? "is-revealed" : ""} ${ending ? "final-map" : ""}" aria-label="Yard map and old doorway photo">
      <div class="board-paper">
        <span class="board-label"><span aria-hidden="true">＋</span> Yard map</span>
        <span class="board-fold" aria-hidden="true"></span>
        <div class="cover-compass" aria-hidden="true"><i></i><span>N</span></div>
        <img class="cover-yard" src="assets/images/yard.webp" alt="Map of the school, library, and soccer field">
        ${ending ? `<div class="old-boundary in-reveal">
          <i class="yard-extension" aria-hidden="true"></i><i class="wall-trace" aria-hidden="true"></i>
          <span class="wall-label">Old wall</span><span class="extension-label">The yard grew this way</span>
        </div>` : ""}
        <span class="cover-point" aria-hidden="true"></span>
        <span class="cover-location"><span class="in-reveal">Old doorway</span><span class="before-reveal">Field center line</span></span>
        <button class="archive-photo" type="button" data-action="reveal" aria-pressed="${revealed}" ${ending && revealed ? "disabled" : ""}>
          <span class="photo-tape" aria-hidden="true"></span>
          <img src="assets/images/gate-archive.webp" alt="">
          <span class="photo-caption"><span class="in-reveal">${ending ? "Doorway photo" : "Put the photo back"}</span><span class="before-reveal">Old photo</span></span>
        </button>
      </div>
      <img class="cover-reem" src="assets/images/reem.webp" alt="Reem holding her notebook">
      <div class="cover-quote"><span>Reem</span><p class="in-reveal">${ending ? "That's where the doorstep was." : "The mark is right on the center line!"}</p><p class="before-reveal">${ending ? "Hold the photo up to the chalk line." : "How did the door end up there?"}</p></div>
    </div>`;
  }

  function reemNote(line) {
    if (!line) return "";
    return `<div class="reem-note">
      <div class="reem-avatar"><img src="assets/images/reem.webp" alt=""></div>
      <div><span class="speaker-name">Reem</span><p>${html(line)}</p></div>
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
      ["surface", "Surface"], ["scan", "GPR"], ["metal", "Magnetometer"], ["depth", "Rover C4"]
    ], layer, "Map layers") : "";
    const sceneClass = [
      "map-picture", emptyMap ? "library-map" : "yard-map", "map-" + layer,
      kind === "survey" && hit === "drone" ? "map-near" : "",
      kind === "survey" && hit === "satellite" ? "map-wide" : "",
      arrival ? "show-route" : ""
    ].filter(Boolean).join(" ");

    const illustration = emptyMap ?
      `<div class="library-plan" role="img" aria-label="Library floor plan with the door at bottom left and the window at top right">
        <i class="floor-lines"></i><i class="plan-window"></i><i class="plan-door"></i>
        <i class="book-row row-a"></i><i class="book-row row-b"></i><i class="library-desk"></i>
      </div>` :
      `<img src="assets/images/yard.webp" class="scene-map-image" alt="Map of the school, field, and library">`;
    const scan = kind === "survey" && layer !== "surface" ?
      `<div class="scan-layer" aria-hidden="true"><i class="scan-angle"></i><i class="scan-dot"></i><i class="scan-grid"></i></div>` : "";
    const scanCaption = {
      scan: "A · Corner shape  |  B · Small separate feature",
      metal: "A · Weak signal  |  B · Strong metal signal",
      depth: task?.defaultLayer === "depth" ? "3D scan at the guava tree" :
        "Depth at A · 40 cm  |  Depth at B · 25 cm"
    }[layer];
    const reference = task?.reference && {
      bell: ["Bell photo", "A bell above steps that rise to the right", "stairs"],
      shelf: ["Shelf photo", "A photo shelf beside a four-pane window", "window"]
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
            aria-label="${`On the map, ${html(label)}`}" aria-pressed="${input.choice === id}" ${outcome?.correct ? "disabled" : ""}>
            <i class="${landmark ? "landmark-badge" : ""}" aria-hidden="true">${landmark ? `<b class="landmark-icon landmark-${landmark}"></b>` : ""}</i><span dir="ltr">${html(label)}</span>
          </button>`).join("")}
        ${(completed && ["survey", "yard", "visitors"].includes(kind)) || (kind === "survey" && hit === "gps") ?
          '<span class="fixed-marker" aria-hidden="true"></span>' : ""}
      </div>`;
    const tools = showPin || showBell ? `<div class="map-tools">
        ${showPin ? `<button class="evidence-token" type="button" data-drag="map" data-action="arm-pin" aria-pressed="${Boolean(input.pinArmed)}">
          <span class="pin-dot" aria-hidden="true"></span>Map pin
        </button>` : ""}
        ${showBell ? `<button type="button" class="sound-sample" data-action="listen-bell">
          <span class="icon icon-speaker" aria-hidden="true"></span>Listen to the bell
        </button>` : ""}
        ${showPin ? `<p>Drag the pin or tap a landmark.</p>` : ""}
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
      <span class="paper-tag">Technician's readings</span>
      <div class="table-scroll"><table class="preview-table">
        <thead><tr><th scope="col">Tool</th><th scope="col">A · Center line</th><th scope="col">B · Library</th></tr></thead>
        <tbody>
          <tr><th scope="row">GPS</th><td>Location saved</td><td>Location saved</td></tr>
          <tr><th scope="row">GPR</th><td>Corner shape</td><td>Small feature</td></tr>
          <tr><th scope="row">Magnetometer</th><td>Weak signal</td><td>Strong metal signal</td></tr>
          <tr><th scope="row">Rover C4</th><td>40 cm deep</td><td>25 cm deep</td></tr>
        </tbody>
      </table></div>
    </div>`;
  }

  function devicePanel(input, outcome) {
    const device = input.device || "desktop";
    const labels = [["desktop", "Desktop"], ["laptop", "Laptop"], ["tablet", "Tablet"]];
    return `${tabs("device", labels, device, "Exhibit devices")}
      <div class="hardware-preview hardware-${device}">
        <div class="hardware-frame"><div class="hardware-screen">
          <img src="assets/images/gate-archive.webp" alt="Door photo on the device screen">
        </div></div><div class="hardware-base" aria-hidden="true"></div>
      </div>
      <p class="preview-detail">${outcome?.correct ? "The device received the tap and showed the photo on the same screen." :
        device === "tablet" ? "A tap opens the photo on the tablet screen." :
        device === "laptop" ? "The screen and keyboard are built into the laptop." :
          "The monitor, keyboard, and mouse are separate parts of the desktop."}</p>`;
  }

  function flowPanel(task, input, outcome) {
    const filled = input.matches.filter(Boolean).length;
    const signal = (input.matches.length || 0) ? filled / input.matches.length : 0;
    return `<div class="device-flow ${outcome?.correct ? "flow-done" : ""}">
      <div><span class="flow-symbol flow-in" aria-hidden="true"></span><strong>Input</strong><small>Data</small></div>
      <span class="flow-arrow" aria-hidden="true">→</span>
      <div><span class="flow-symbol flow-cpu" aria-hidden="true"></span><strong>CPU</strong><small>Processing</small></div>
      <span class="flow-arrow" aria-hidden="true">→</span>
      <div><span class="flow-symbol flow-out" aria-hidden="true"></span><strong>Output</strong><small>Result</small></div>
    </div>
    <div class="signal-track" aria-hidden="true"><i style="--signal:${signal * 100}%"></i></div>
    ${task?.sample && outcome?.correct ? `<div class="sample-player">
      <strong>Speaker playback</strong>
      <audio controls preload="none" aria-label="Recording of a door opening and closing">
        <source src="assets/audio/${task.sample}.mp3" type="audio/mpeg">
      </audio>
      <p>A sample recording of the door moving.</p>
    </div>` : ""}`;
  }

  function repairWindow(task, input, outcome) {
    const step = input.order.length;
    const notes = [
      "The photo is frozen and the clock has stopped.",
      "The system menu is open. Restart the computer to get the slideshow back.",
      "The computer is working. Open the saved slideshow.",
      "The slideshow is running and the clock is moving again."
    ];
    const actions = [["system", "Ctrl + Alt + Del"], ["restart", "Restart"], ["open", "Open slideshow"]];
    return `<div class="repair-window">
      ${markedWindows("windows", input, outcome, step === 3)}
      <div class="repair-actions" role="group" aria-label="Computer simulation controls">
        ${actions.map(([id, name]) => `<button type="button" data-action="repair-step" data-value="${id}"
          ${input.order.includes(id) || outcome?.correct ? "disabled" : ""}>${html(name)}</button>`).join("")}
      </div>
      <p class="repair-status ${input.repairNote ? "needs-review" : ""}">${html(input.repairNote || notes[step])}</p>
    </div>`;
  }

  function markedWindows(kind, input, outcome, completed) {
    const open = outcome?.correct || completed;
    const chosen = input.choice;
    const header = kind === "systems" ? (chosen === "excel" ? "Excel" : chosen === "powerpoint" ? "PowerPoint" : "Word") : "Yard slideshow";
    const view = header === "Excel" ?
      '<div class="cell-grid" aria-hidden="true"></div>' : header === "PowerPoint" ?
      `<div class="projector-screen"><img src="assets/images/gate-archive.webp" alt="The photo on a slide"></div>` :
      kind === "systems" ?
      `<div class="typed-sheet"><p>${open || input.order.length > 1 ? "The school door was here." : "The…"}</p><i></i><i></i><i></i></div>` :
      `<img class="window-photo" src="assets/images/gate-archive.webp" alt="The doorway in the slideshow">`;
    return `<div class="mini-window ${open ? "window-ready" : ""}">
      <div class="window-head"><i aria-hidden="true"></i><span>${header}</span><span class="window-clock" dir="ltr">${number(10)}:${number(open ? 26 : 25)}</span></div>
      <div class="window-view">${view}</div>
      <div class="window-status">
        ${kind === "systems" ?
          '<span>Windows</span><span>Android</span>' :
          `<span>${open ? "Ready" : "Exhibit computer preview"}</span><span dir="ltr">Start</span>`}
      </div>
    </div>`;
  }

  function smallMessages(task, input, outcome) {
    const chosen = task?.options?.find((option) => option.id === input.choice);
    const filled = task?.rows?.filter((row, index) => input.matches[index]) || [];
    const note = task?.context || "Your classmate is waiting for your instructions.";
    return `<div class="messages-preview">
      <div class="messages-head"><span class="reem-avatar"><img src="assets/images/reem.webp" alt=""></span><strong>Exhibit messages</strong></div>
      <p class="chat-bubble">${html(note)}</p>
      ${chosen || filled.length ?
        `<p class="chat-bubble chat-reply">${html(chosen?.label ||
          `${number(filled.length)} ${filled.length === 1 ? "message" : "messages"} ready`)}</p>` : ""}
      ${outcome ? `<p class="chat-bubble chat-result">${html(outcome.text)}</p>` :
        '<span class="chat-wait" aria-hidden="true"><i></i><i></i><i></i></span>'}
    </div>`;
  }

  function orderPaper(task, input) {
    return `<div class="inner-paper sequence-paper">
      <span class="paper-tag">From Reem's notebook</span>
      <ol>${task?.options?.length ? Array.from({ length: task.options.length }, (_, i) => {
        const item = task.options.find((option) => option.id === input.order[i]);
        return `<li class="${item ? "filled" : ""}"><span>${number(i + 1)}</span><em>${html(item?.label || "")}</em></li>`;
      }).join("") : ""}</ol>
    </div>`;
  }

  function accessPanel(input, outcome) {
    const zoomed = input.zoom === "large" || outcome?.correct && input.choice === "zoom";
    return `${tabs("zoom", [["regular", "Regular size"], ["large", "Magnify"]],
      zoomed ? "large" : "regular", "Map label size")}
      <div class="magnify-demo ${zoomed ? "magnified" : ""}">
        <img src="assets/images/yard.webp" alt="The library door on the map">
        <span>Library door</span>
      </div>
      <p class="preview-detail">${zoomed ? "The words and picture are bigger now." :
        "Try making the words on the map bigger."}</p>`;
  }

  function chart(labels, values, ceiling) {
    const description = labels.map((label, index) =>
      `${label} · ${number(values[index])} of ${number(ceiling)}`).join(", ");
    return `<div class="exhibit-chart" role="img" aria-label="${html(description)}">
      <div class="chart-grid" aria-hidden="true">
        <div class="chart-axis"><span>${number(ceiling)}</span><span>${number(ceiling / 2)}</span><span>${number(0)}</span></div>
        ${labels.map((label, index) => `<div class="chart-column" style="--value:${100 * values[index] / ceiling}%">
          <strong class="chart-value">${number(values[index])}</strong><i class="chart-bar"></i><span class="chart-label" dir="ltr">${html(label)}</span>
        </div>`).join("")}
      </div>
    </div>`;
  }

  const rounds = { first: [1, 3, 4], second: [2, 4, 4], total: [3, 7, 8] };
  function roundPanel(input) {
    const selected = input.round || "first";
    const [library, hall, count] = rounds[selected];
    return `${tabs("round", [["first", "Round one"], ["second", "Round two"],
      ["total", "Total"]], selected, "Results by round")}
      <div class="inner-paper visitor-tallies">
        ${[["By the library", library], ["Hall entrance", hall]].map(([name, reached]) => `<div class="tally-row">
          <strong>${name}</strong><span>${number(reached)} of ${number(count)}</span>
          <div class="tally-people" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<i class="${i < reached ? "reached" : ""}"></i>`).join("")}</div>
        </div>`).join("")}
        <p class="preview-detail">Filled figures found the way without asking.</p>
      </div>`;
  }

  function records(task, input, outcome) {
    return `<div class="source-papers">
      ${[
        ["book", "Book", "School history"],
        ["survey", "Survey", "Favorite photo"],
        ["record", "Log", "Round · Place · Arrivals"],
        ["experiment", "Test", "Chalk color"]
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
    let label = "Exhibit preview";
    switch (kind) {
      case "field-log": content = fieldLog(); label = "Technician's log"; break;
      case "devices": content = devicePanel(input, outcome); label = "Exhibit devices"; break;
      case "flow": content = flowPanel(task, input, outcome); label = "How data moves"; break;
      case "systems": case "windows":
        content = task?.type === "repair" ? repairWindow(task, input, outcome) : markedWindows(kind, input, outcome, completed);
        label = "Exhibit screen"; break;
      case "message": content = smallMessages(task, input, outcome); label = "Conversation"; break;
      case "notepaper": content = orderPaper(task, input); label = "Practice notes"; break;
      case "access": content = accessPanel(input, outcome); label = "Map preview"; break;
      case "rounds": content = roundPanel(input); label = "Arrival log"; break;
      case "records": content = records(task, input, outcome); label = "Practice papers"; break;
      case "read-chart":
        content = chart(task.values.map(([name]) => name), task.values.map(([, value]) => value), task.max);
        label = "Bar chart"; break;
      case "build-chart": content = chart(task.labels, input.bars, task.max); label = "Bar chart"; break;
      default: content = mapPanel(kind, task, input, outcome, completed);
        label = kind === "library" ? "Library map" : "Yard map";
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
