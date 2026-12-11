(() => {
  "use strict";

  const locale = globalThis.CourtyardLocale;
  const { text, number, percent } = locale;
  let { before, after, lessons } = globalThis.CourtyardCourse(locale.language);
  const { html, getFilm, coverMedia, fieldBook, reemNote, sceneVisual, routeIcon, practiceDesk, taskSheet } = globalThis.CourtyardScenes;
  const screen = document.querySelector("#screen");
  const trail = document.querySelector("#trail");
  const notebook = document.querySelector("#notebook");
  const notebookContent = document.querySelector("#notebook-content");
  const mediaDialog = document.querySelector("#media-dialog");
  const mediaContent = document.querySelector("#media-content");
  const soundButton = document.querySelector(".sound-button");
  const announcer = document.querySelector("#announcer");
  const storageKey = "courtyard-story-v1";
  const initialPhotoSplit = 57;
  const pages = ["before", "before-score", "lesson", "route", "route-done", "transfer", "reward", "ending", "after", "after-score"];

  function freshProgress() {
    function practice(items) {
      return { step: 0, first: items.map(() => null), repaired: items.map(() => false) };
    }
    return {
      before: practice(before),
      after: practice(after),
      lessons: lessons.map(() => ({ routes: [0, 0], applied: false })),
      revealedEnding: false,
      sound: false,
      resume: null
    };
  }

  function restore() {
    const restored = freshProgress();
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey));
      if (!saved) return restored;
      for (const key of ["before", "after"]) {
        if (Array.isArray(saved[key]?.first)) {
          restored[key].first = restored[key].first.map((_, index) => {
            const answer = saved[key].first[index];
            return typeof answer === "boolean" ? answer : null;
          });
          const firstUnanswered = restored[key].first.indexOf(null);
          const max = firstUnanswered === -1 ? restored[key].first.length : firstUnanswered;
          restored[key].step = Number.isInteger(saved[key].step) ? Math.max(0, Math.min(saved[key].step, max)) : 0;
          restored[key].repaired = restored[key].repaired.map((_, index) => saved[key].repaired?.[index] === true);
        }
      }
      restored.lessons.forEach((progress, index) => {
        const old = saved.lessons?.[index];
        progress.routes = progress.routes.map((_, route) => {
          const count = old?.routes?.[route];
          return Number.isInteger(count) ? Math.max(0, Math.min(count, lessons[index].routes[route].tasks.length)) : 0;
        });
        progress.applied = old?.applied === true &&
          progress.routes.every((count, route) => count === lessons[index].routes[route].tasks.length);
      });
      restored.revealedEnding = saved.revealedEnding === true;
      restored.sound = saved.sound === true;
      restored.resume = saved.resume;
    } catch {
      return restored;
    }
    return restored;
  }

  let progress = restore();
  let place = continuePlace() || { page: "home" };
  let photoSplit = initialPhotoSplit;
  let input = emptyInput();
  let outcome = null;
  let confirmReset = false;
  let lastSound;

  function persist() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // The story remains playable when the browser blocks storage.
    }
  }

  const isDone = (name) => progress[name].step === (name === "before" ? before.length : after.length);
  const passed = (name) => progress[name].first.filter((answer) => answer === true).length;
  const lessonDone = () => progress.lessons.filter((lesson) => lesson.applied).length;
  const exhibitionReady = () => progress.lessons.every((lesson) => lesson.applied);
  const allowedLesson = (index) => isDone("before") && Number.isInteger(index) && index >= 0 &&
    index < lessons.length && (index === 0 || progress.lessons[index - 1].applied);
  const finishedRoute = (index, route) =>
    progress.lessons[index].routes[route] === lessons[index].routes[route].tasks.length;

  function continuePlace() {
    const old = progress.resume;
    if (!old || !pages.includes(old.page)) return null;
    if (old.page === "before" || old.page === "before-score") {
      if (old.replay === true && progress.before.step === before.length && old.step >= 0 && old.step < before.length && Number.isInteger(old.step)) {
        return { page: "before", replay: true, step: old.step };
      }
      return { page: progress.before.step === before.length ? "before-score" : "before" };
    }
    const ready = progress.lessons.every((lesson) => lesson.applied);
    if (["ending", "after", "after-score"].includes(old.page)) {
      if (!ready) return null;
      if (old.page === "ending" || !progress.revealedEnding) return { page: "ending" };
      if (old.replay === true && progress.after.step === after.length && old.step >= 0 && old.step < after.length && Number.isInteger(old.step)) {
        return { page: "after", replay: true, step: old.step };
      }
      return { page: progress.after.step === after.length ? "after-score" : "after" };
    }
    const index = old.lesson;
    if (!Number.isInteger(index) || index < 0 || index >= lessons.length ||
      progress.before.step !== before.length || (index > 0 && !progress.lessons[index - 1].applied)) return null;
    const chapter = progress.lessons[index];
    const both = chapter.routes.every((count, route) => count === lessons[index].routes[route].tasks.length);
    if (old.page === "reward" && chapter.applied) return { page: "reward", lesson: index };
    if (old.page === "transfer" && both) return { page: chapter.applied ? "reward" : "transfer", lesson: index };
    if ((old.page === "route" || old.page === "route-done") && [0, 1].includes(old.route)) {
      const length = lessons[index].routes[old.route].tasks.length;
      if (old.page === "route-done" && chapter.routes[old.route] === length) {
        return { page: "route-done", lesson: index, route: old.route };
      }
      if (old.replay === true && Number.isInteger(old.step) && old.step >= 0 && old.step < length) {
        return { page: "route", lesson: index, route: old.route, replay: true, step: old.step };
      }
      if (chapter.routes[old.route] < length) return { page: "route", lesson: index, route: old.route };
      return { page: "route-done", lesson: index, route: old.route };
    }
    return { page: "lesson", lesson: index };
  }

  function currentTask() {
    if (place.page === "before") return before[place.replay ? place.step : progress.before.step];
    if (place.page === "after") return after[place.replay ? place.step : progress.after.step];
    if (place.page === "route") {
      const step = place.replay ? place.step : progress.lessons[place.lesson].routes[place.route];
      return lessons[place.lesson].routes[place.route].tasks[step];
    }
    if (place.page === "transfer") return lessons[place.lesson].transfer;
    return null;
  }

  function emptyInput() {
    const task = currentTask();
    return {
      choice: "", order: [], matches: task?.rows?.map(() => "") || [],
      bars: task?.labels?.map(() => 0) || [], layer: "", device: "", zoom: "", round: "", help: undefined,
      wirePort: null, repairNote: "", pinArmed: false
    };
  }

  function jump(destination, focus = true) {
    place = destination;
    outcome = null;
    input = emptyInput();
    announcer.textContent = "";
    if (place.page !== "home") {
      progress.resume = { ...place };
      persist();
    }
    render();
    if (focus) {
      screen.querySelector("h1")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function button(action, label, { primary = true, arrow = primary, value, disabled = false } = {}) {
    return `<button type="button" class="${primary ? "button-primary" : "button-secondary"}" data-action="${action}"
      ${value !== undefined ? `data-value="${html(value)}"` : ""} ${disabled ? "disabled" : ""}>
      <span>${html(label)}</span>${arrow ? '<i class="button-arrow" aria-hidden="true"></i>' : ""}
    </button>`;
  }

  function heading(text) {
    return `<h1 tabindex="-1">${html(text)}</h1>`;
  }

  function eyebrow(text) {
    return `<p class="eyebrow"><i aria-hidden="true"></i>${html(text)}</p>`;
  }

  function activityLayout(body, visual, extra = "") {
    return `<section class="play-layout shell ${extra}"><div class="play-copy">${body}</div>${visual}</section>`;
  }

  function landing() {
    const resume = continuePlace();
    return `<section class="hero shell" aria-labelledby="story-title">
      <header class="hero-title">
        ${eyebrow(text("حكاية تفاعلية · رابع ابتدائي", "Interactive story · Grade 4"))}
        <h1 id="story-title" tabindex="-1">${text("باب", "The Door")} <em>${text("في نصّ", "in the")}</em> <span>${text("الحوش", "Schoolyard")}</span></h1>
      </header>
      <div class="photo-mount">${coverMedia(photoSplit)}</div>
      <div class="hero-launch">
        ${reemNote(text("لقيت صورة للباب القديم. إزاي مكانه دلوقتي في نصّ الملعب؟", "I found our old door in a photo. Why is its spot in the middle of today's soccer field?"))}
        ${button("start", resume ? text("كمّل المغامرة", "Keep exploring") : text("ابدأ المغامرة", "Start the adventure"))}
      </div>
    </section>`;
  }

  function smallProgress(count, total, label) {
    const position = countText(count, total);
    return `<div class="steps-mark" aria-label="${html(label)} ${position}">
      <span>${position}</span>
      <div aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < count ? "has-step" : ""}"></i>`).join("")}</div>
    </div>`;
  }

  function countText(count, total) {
    return text(`${number(count)} من ${number(total)}`, `${number(count)} of ${number(total)}`);
  }

  function practiceLabel(type) {
    return type === "before" ? text("بروفة البداية", "Opening practice") : text("بروفة المكتبة", "Library practice");
  }

  function kindScore(kind) {
    const [spatial, language, order, compare] = progress.before.first;
    if (kind === "spatial") return Number(spatial === true);
    if (kind === "language") return Number(language === true);
    return (Number(order === true) + Number(compare === true)) / 2;
  }

  function recommended(lesson) {
    const [first, second] = lesson.routes.map((route) => kindScore(route.kind));
    return first === second ? -1 : first > second ? 0 : 1;
  }

  function lessonPage() {
    const index = place.lesson;
    const lesson = lessons[index];
    const suggestion = recommended(lesson);
    const finished = lesson.routes.map((_, i) => finishedRoute(index, i));
    const stage = sceneVisual(lesson.visual, null, input, null, finished.some(Boolean));
    return `<section class="lesson-hub play-layout shell theme-${lesson.theme}">
       <div class="hub-intro">${eyebrow(`${text("الدرس", "Lesson")} ${countText(index + 1, lessons.length)} · ${lesson.subject}`)}
       ${heading(lesson.title)}
       <p class="context">${html(lesson.setup)}</p>
       ${reemNote(lesson.reem)}
       </div>
       ${stage}
       <div class="route-picker">
         <h2 id="route-picker-title">${finished.every(Boolean) ? text("طرق جرّبتها", "Ways you tried") :
           finished.some(Boolean) ? text("جرّب الطريقة التانية", "Try the other way") :
           text("تحب تبدأ بإيه؟", "How do you want to start?")}</h2>
         <div class="route-list" role="group" aria-labelledby="route-picker-title">
           ${lesson.routes.map((route, i) => `<button type="button" data-action="route" data-value="${i}" class="route-card desk-${route.kind}">
             ${routeIcon(route.kind)}
             <span class="route-copy"><strong>${html(route.title)}</strong><small>${html(route.description)}</small></span>
             ${finished[i] ? `<span class="route-tag route-checked">${text("اكتملت", "Completed")}</span>` :
             suggestion === i && !finished.some(Boolean) ? `<span class="route-tag">${text("اقتراح ريم", "Reem's pick")}</span>` : ""}
             <i class="button-arrow" aria-hidden="true"></i>
           </button>`).join("")}
         </div>
       ${finished.every(Boolean) ?
         `<div class="play-actions">${button(progress.lessons[index].applied ? "show-reward" : "transfer", progress.lessons[index].applied ? text("شوف دليل المعرض", "See your exhibit clue") : text("جرّب موقف جديد", "Try a new challenge"))}</div>` : ""}
       </div>
     </section>`;
  }

  function routeDone() {
    const index = place.lesson;
    const lesson = lessons[index];
    const other = place.route === 0 ? 1 : 0;
    const both = finishedRoute(index, other);
    return activityLayout(
      `<div class="desk-label">${routeIcon(lesson.routes[place.route].kind)}<span>${both ? text("جرّبت الطريقتين", "Both ways completed") : text("جرّبت الطريقة الأولى", "First way completed")}</span></div>
       ${heading(both ? text("جرّب موقف جديد", "Try a new challenge") : text("جاهز للطريقة التانية؟", "Ready to try the other way?"))}
       <p class="context">${both ? text("استخدم اللي اتعلمته عشان تساعد ريم في مهمة كمان.", "Use what you've learned to help Reem with one more task.") :
         text("بعد ما تجرّب الطريقتين هيفتح لك تحدّي صغير عشان تجمع دليل المعرض.", "Try both ways to unlock the challenge that earns your exhibit clue.")}</p>
       ${reemNote(both ? text("خلّينا نشوف نقدر نستخدم اللي لقيناه فين تاني.", "Let's see where else we can use what we found.") :
         text(`المرة دي هنجرب «${lesson.routes[other].title}».`, `This time we'll try “${lesson.routes[other].title}.”`))}
       <div class="play-actions">
         ${both ?
           button(progress.lessons[index].applied ? "show-reward" : "transfer", progress.lessons[index].applied ? text("شوف دليل المعرض", "See your exhibit clue") : text("افتح التحدّي الجديد", "Open the next challenge")) :
           button("route", text("جرّبها بطريقة تانية", "Try the other way"), { value: other })}
         ${button("show-lesson", text("طرق الدرس", "Lesson choices"), { primary: false, value: index })}
       </div>`,
      sceneVisual(lesson.visual, null, input, null, true), `route-done desk-${lesson.routes[place.route].kind}`
    );
  }

  function rewardPage() {
    const index = place.lesson;
    const lesson = lessons[index];
    return activityLayout(
      `<p class="clue-earned"><span aria-hidden="true">✓</span>${text("الدليل دخل كراستك!", "Clue added to your notebook!")}</p>
        ${heading(lesson.evidence)}
        <p class="context">${html(lesson.reward)}</p>
        ${reemNote(lesson.bridge)}
        <div class="play-actions">${button("next-lesson", index === lessons.length - 1 ? text("افتح المعرض", "Open the exhibit") : text("كمّل الطريق", "Keep going"))}
          ${button("notebook", text("شوف كراستي", "See my notebook"), { primary: false })}</div>`,
      sceneVisual(lesson.visual, null, input, null, true), `reward-page theme-${lesson.theme}`
    );
  }

  const scoreExamples = [
    ["طابقت صورة الرفّ مع الشباك على الخريطة من أول مرة.", "You matched the shelf photo to the window on your first try."],
    ["وصفت مكان ملف الصور وخليت زميلك يلاقيه من أول مرة.", "Your directions helped your classmate find the photo file on your first try."],
    ["رتّبت تجربة بطاقة الوصف من أول مرة.", "You put the sign test in order on your first try."],
    ["قارنت نتيجتين واخترت الخط اللي ساعد زوّار أكتر من أول مرة.", "On your first try, you picked the font more people could read."]
  ];

  function scoreTicket(type) {
    const total = type === "before" ? before.length : after.length;
    const correct = passed(type);
    const repaired = progress[type].repaired.filter(Boolean).length;
    const repairLabel = repaired === 1 ? "قرار واحد" : repaired === 2 ? "قرارين" : `${number(repaired)} قرارات`;
    return `<div class="score-ticket">
      <span>${practiceLabel(type)}</span>
      <strong><bdi>${percent(correct / total)}</bdi></strong>
      <p>${countText(correct, total)} ${text("قرارات صح من أول مرة", "correct on the first try")}</p>
      ${repaired ? `<small>${text(`صلّحت ${repairLabel} بعد التجربة.`, `You fixed ${number(repaired)} ${repaired === 1 ? "answer" : "answers"} on another try.`)}</small>` : ""}
    </div>`;
  }

  function scorePage(ending) {
    const signals = progress.after.first;
    const improved = signals.findIndex((answer, i) => answer === true && progress.before.first[i] === false);
    const good = improved === -1 ? signals.indexOf(true) : improved;
    const retry = signals.indexOf(false);
    const revisit = after[retry]?.prompt;
    const line = ending ?
      good === -1 ? text("تقدر تفتح البروفة من كراستك وتجرّب تاني.", "You can open your notebook to try the practice again.") : text(...scoreExamples[good]) :
      passed("before") >= 2 ? text("هقترح عليك بداية، وإنت تختار تحب تبدأ بإيه.", "I'll suggest a place to start. You get to choose which way to play.") :
      text("هوريك مثال صغير في كل مشهد. تعالى نجرّبه سوا.", "I'll show you a quick example in each scene. Let's try it together.");
    const stage = `<aside class="visual-card report-card" aria-label="${text("نتيجتي في البروفة", "My practice results")}">
      ${scoreTicket("before")}${ending ? scoreTicket("after") : ""}
    </aside>`;
    return `<section class="play-layout score-page shell">
      <header class="score-summary">${eyebrow(ending ? text("آخر صفحة في الكراسة", "Last page of the notebook") : text("الكراسة · نتيجتك", "Notebook · Your result"))}
        ${heading(ending ? text("المعرض اتفتح!", "The exhibit is open!") : text("بروفة البداية خلصت", "You've finished the opening practice"))}
        <p class="context">${ending ? text("زائرة مشيت ورا سهمك لحدّ عتبة المدرسة القديمة، وإنت جرّبت نفس المهارات تاني في المكتبة.", "A visitor followed your arrow to the old doorstep. You tried those skills again in the library.") :
          text("ريم تقدر تقترح عليك طريقة تبدأ بيها أو توريك مثال لو احتجته.", "Reem can suggest a way to start or show an example if you need one.")}</p>
      </header>
      <div class="score-spread">${stage}<div class="score-reflection">${reemNote(line)}
        ${ending && revisit ? `<p class="review-caption">${text(`تقدر ترجع تجرّب «${html(revisit)}» من كراستك.`, `You can retry “${html(revisit)}” from your notebook.`)}</p>` : ""}
        <div class="play-actions">${ending ?
          button("notebook", text("افتح كراسة المعرض", "Open the exhibit notebook")) + button("ending", text("ارجع للمعرض", "Back to the exhibit"), { primary: false }) :
          button("show-lesson", text("افتح أول درس", "Open the first lesson"), { value: 0 })}</div>
      </div></div>
    </section>`;
  }

  function endingPage() {
    const revealed = progress.revealedEnding;
    return activityLayout(
      `${eyebrow(text("يوم المعرض", "Exhibit day"))}
        ${heading(text("أول خطوة جوّه المدرسة زمان", "The old school doorstep"))}
        <p class="context">${revealed ?
          text("لما الصورة ركبت على الخريطة، ظهر مكان السور القديم والمساحة اللي اتضافت للحوش بعدين.", "The photo lines up with the old wall. Now you can see how much bigger the yard is today.") :
          text("زائرة مشيت ورا السهم ووقفت عند الخط المرسوم بالطباشير. ريم رفعت الصورة القديمة عشان تطابقها مع الحوش.", "A visitor followed the arrow to the chalk line. Reem held up the old photo to line it up with the yard.")}</p>
        ${reemNote(revealed ? text("أيوه. إنتِ واقفة في نفس مكان عتبة الباب.", "Yes! You're standing where the doorstep used to be.") :
          text("تعالى نحط الصورة قدّام الخط ونشوف الباب كان فين.", "Let's hold the photo by the line and find the old door."))}
        <div class="play-actions">
          ${revealed ? button("start-after", isDone("after") ? text("شوف نتيجة المكتبة", "See your library result") : text("افتح بروفة المكتبة", "Start library practice")) :
            button("reveal-ending", text("طابِق الصورة", "Line up the photo"))}
        </div>`,
      fieldBook(revealed, true), "ending-page"
    );
  }

  const practiceType = () => ["before", "after"].includes(place.page) ? place.page : null;
  const position = (key) => place.replay ? place.step : progress[key].step;

  function optionButtons(task) {
    return `<div class="answer-options" role="group" aria-label="${text("الاختيارات", "Choices")}">
      ${task.options.map((option) => {
        const chosen = input.choice === option.id;
        const result = chosen && outcome ? outcome.correct ? " is-right" : " needs-review" : "";
        return `<button class="answer-option${result}" type="button" data-action="choice" data-value="${option.id}"
          aria-pressed="${chosen}" ${outcome?.correct ? "disabled" : ""}>
          <span class="check-circle" aria-hidden="true"></span><span>${html(option.label)}</span>
        </button>`;
      }).join("")}
    </div>`;
  }

  function ordering(task) {
    const picked = input.order;
    return `<div class="order-control">
      <div class="order-source" role="group" aria-label="${text("بطاقات الترتيب", "Cards to put in order")}">
        ${task.options.map((item) => `<button type="button" class="order-card" data-action="order-add" data-value="${item.id}"
          ${picked.includes(item.id) || outcome?.correct ? "disabled" : ""}>${html(item.label)}</button>`).join("")}
      </div>
      <ol class="order-picked" aria-label="${text("ترتيبك", "Your order")}">
        ${task.answer.map((_, index) => {
          const item = task.options.find((option) => option.id === picked[index]);
          return `<li><span>${number(index + 1)}</span>
            ${item ? `<button type="button" class="order-chosen" data-action="order-remove" data-value="${item.id}"
              aria-label="${text(`شيل من الترتيب ${html(item.label)}`, `Remove ${html(item.label)} from the order`)}" ${outcome?.correct ? "disabled" : ""}>
              <span>${html(item.label)}</span><i aria-hidden="true">×</i></button>` :
              `<em>${text("اختار بطاقة", "Choose a card")}</em>`}
          </li>`;
        }).join("")}
      </ol>
    </div>`;
  }

  function matches(task) {
    return `<div class="match-list">${task.rows.map((row, index) => {
      const selected = task.options.find((option) => option.id === input.matches[index]);
      return `<label class="match-row ${outcome ? input.matches[index] === row.answer ? "match-good" : "match-review" : ""}">
        <span>${html(row.label)}</span>
        <select data-row="${index}" ${selected ? `title="${html(selected.label)}"` : ""} ${outcome?.correct ? "disabled" : ""}>
          <option value="">${text("اختار…", "Choose…")}</option>
          ${task.options.map((option) => `<option value="${option.id}" ${input.matches[index] === option.id ? "selected" : ""}>${html(option.label)}</option>`).join("")}
        </select>
        ${selected?.label.length > 34 ? `<small class="match-choice" aria-hidden="true">${html(selected.label)}</small>` : ""}
      </label>`;
    }).join("")}</div>`;
  }

  function wires(task) {
    return `<div class="wiring-lab" aria-label="${text("لوحة توصيل أجهزة الركن", "Device wiring board")}">
      <p class="lab-instructions">${text("اسحب طرف السلك للجهاز، أو اضغط على الطرف وبعدين الجهاز.", "Drag a wire to a device, or tap a task and then the device.")}</p>
      <div class="wire-board">
        <div class="wire-lines" aria-hidden="true"></div>
        <div class="wire-column">
          ${task.rows.map((row, i) => `<button class="wire-port" type="button" data-action="wire-port" data-drag="wire"
            data-value="${i}" aria-pressed="${input.wirePort === i}" ${outcome?.correct ? "disabled" : ""}>
            <span>${html(row.label)}${input.matches[i] ? `<small>${html(task.options.find((option) => option.id === input.matches[i]).label)}</small>` : ""}</span>
            <i aria-hidden="true"></i>
          </button>`).join("")}
        </div>
        <div class="wire-column">
          ${task.options.map((option) => `<button class="wire-device" type="button" data-action="wire-device" data-drop="wire"
            data-value="${option.id}" ${outcome?.correct ? "disabled" : ""}><i aria-hidden="true"></i><span>${html(option.label)}</span></button>`).join("")}
        </div>
      </div>
    </div>`;
  }

  function paintWires() {
    const board = screen.querySelector(".wire-board");
    if (!board) return;
    const lineLayer = board.querySelector(".wire-lines");
    const bounds = lineLayer.getBoundingClientRect();
    const fragment = document.createDocumentFragment();
    const ports = board.querySelectorAll(".wire-port i");
    const devices = new Map([...board.querySelectorAll(".wire-device")].map((button) => [button.dataset.value, button.querySelector("i")]));
    input.matches.forEach((value, i) => {
      const endSocket = devices.get(value);
      if (!endSocket) return;
      const first = ports[i].getBoundingClientRect();
      const second = endSocket.getBoundingClientRect();
      const start = [first.x + first.width / 2, first.y + first.height / 2];
      const dx = second.x + second.width / 2 - start[0];
      const dy = second.y + second.height / 2 - start[1];
      const line = document.createElement("i");
      line.style.cssText = `left:${start[0] - bounds.x}px;top:${start[1] - bounds.y}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
      if (outcome && currentTask().rows[i].answer !== value) line.className = "wire-error";
      fragment.append(line);
    });
    lineLayer.replaceChildren(fragment);
  }

  function connectWire(index, id) {
    const task = currentTask();
    if (task?.type !== "wire" || outcome?.correct || !task.rows[index] || !task.options.some((option) => option.id === id)) return;
    input.matches[index] = id;
    input.wirePort = null;
    outcome = null;
    render();
    announcer.textContent = text(`اتوصّل السلك عند ${task.rows[index].label}.`, `Wire connected for ${task.rows[index].label}.`);
    keepFocus(ready(task) ? "submit" : "wire-port", ready(task) ? undefined : String(index));
    playEffect("paper");
  }

  function stepRepair(value) {
    const task = currentTask();
    if (task?.type !== "repair" || outcome?.correct) return;
    const step = input.order.length;
    if (value === task.answer[step]) {
      input.order.push(value);
      input.repairNote = "";
      playEffect("paper");
    } else {
      const tips = [
        ["جرّب تفتح قائمة النظام الأول.", "Try opening the system menu first."],
        ["اختار إعادة التشغيل من القائمة.", "Choose Restart from the menu."],
        ["الجهاز اشتغل. افتح العرض المحفوظ.", "The computer is working. Open the saved slideshow."]
      ];
      input.repairNote = tips[step] || "";
    }
    outcome = null;
    render();
    announcer.textContent = input.repairNote ? text(...input.repairNote) : text("المعاينة اتحدّثت.", "The preview changed.");
    keepFocus(ready(task) ? "submit" : "repair-step", ready(task) ? undefined : task.answer[input.order.length]);
  }

  function bars(task) {
    return `<div class="bar-controls">${task.labels.map((label, index) =>
      `<div class="bar-control">
        <strong>${html(label)}</strong>
        <button type="button" data-action="bar-down" data-value="${index}" aria-label="${text(`قلّل عمود ${html(label)}`, `Lower the ${html(label)} bar`)}"
          ${input.bars[index] === 0 || outcome?.correct ? "disabled" : ""}>−</button>
        <output>${number(input.bars[index])}</output>
        <button type="button" data-action="bar-up" data-value="${index}" aria-label="${text(`زوّد عمود ${html(label)}`, `Raise the ${html(label)} bar`)}"
          ${input.bars[index] === task.max || outcome?.correct ? "disabled" : ""}>+</button>
      </div>`).join("")}</div>`;
  }

  function taskControl(task) {
    if (task.type === "order") return ordering(task);
    if (task.type === "match") return matches(task);
    if (task.type === "wire") return wires(task);
    if (task.type === "repair") return "";
    if (task.type === "bars") return bars(task);
    return optionButtons(task);
  }

  function ready(task) {
    if (task.type === "order" || task.type === "repair") return input.order.length === task.answer.length;
    if (task.type === "match" || task.type === "wire") return input.matches.every(Boolean);
    return task.type === "bars" || Boolean(input.choice);
  }

  const starter = {
    choice: ["ابدأ من المطلوب في السؤال وجرّب أنهي اختيار يوصلك له.", "Start with what you need to do. Which choice gets you there?"],
    spot: ["خد أقرب علامة في الوصف ودور عليها في الخريطة.", "Pick a landmark in the clue and find it on the map."],
    order: ["اختار أول خطوة لازم تحصل عشان الباقي ينفع.", "Choose the step that has to happen first."],
    match: ["اقرأ أول طلب واختار حاجة تعمل المطلوب فيه.", "Read the first request and pick something that can do it."],
    bars: ["عدّ اللي وصلوا في كل جولة وبعدين زوّد مربعات العمود.", "Count the visitors who arrived in each round, then raise the bar."],
    wire: ["اختار طرف من جنب الطلب، ووصلّه بالجهاز اللي ينفّذه.", "Pick a task and wire it to the device that does it."],
    repair: ["خلّينا نشوف إيه اللي ثابت قبل ما نختار أول زر.", "Check what stopped moving before you press a button."]
  };

  function guide(task, practice) {
    if (!task.hint) return "";
    const base = passed("before");
    const autoExample = !practice && base <= 1;
    const autoHint = !practice && base > 1 && base < before.length;
    const showExample = input.help ?? autoExample;
    return `<div class="guide">
      ${autoHint && !outcome ? `<p class="starter-cue">${html(text(...starter[task.type]))}</p>` : ""}
      <details id="task-guide" ${showExample ? "open" : ""}>
        <summary>
          <span class="reem-avatar" aria-hidden="true"><img src="assets/images/reem.webp" alt=""></span>
          ${text("ساعديني يا ريم", "Ask Reem for a hint")}
        </summary>
        <p>${html(task.hint)}</p>
      </details>
    </div>`;
  }

  function feedback() {
    if (!outcome) return "";
    return `<div class="feedback ${outcome.correct ? "is-right" : "needs-review"}">
      <div class="feedback-label"><span aria-hidden="true">${outcome.correct ? "✓" : "↻"}</span>
        <strong>${outcome.correct ? text("الاختيار اشتغل", "That worked!") : text("بصّ على اللي حصل", "See what happened")}</strong></div><p>${html(outcome.text)}</p>
    </div>`;
  }

  function taskActions(task, practice) {
    if (outcome?.correct) {
      return `<div class="play-actions">${button("next-task", place.page === "transfer" ? text("ثبّت الدليل في الكراسة", "Save the clue") : text("كمّل", "Continue"))}</div>`;
    }
    if (outcome) {
      return `<div class="play-actions">${button("retry", text("جرّب تاني", "Try again"))}${practice ? button("next-task", text("كمّل البروفة", "Keep going"), { primary: false }) : ""}</div>`;
    }
    const labels = {
      order: ["شغّل الترتيب", "Check the order"],
      match: ["جرّب التوصيلات", "Check the matches"],
      wire: ["جرّب التوصيلات", "Test the wires"],
      bars: ["ثبّت الأعمدة", "Check the bars"],
      repair: ["اختبر العرض", "Test the slideshow"]
    };
    const label = text(...(labels[task.type] || ["ثبّت الاختيار", "Check my choice"]));
    return `<div class="play-actions">${button("submit", label, { disabled: !ready(task) })}</div>`;
  }

  function taskPage() {
    const task = currentTask();
    const practice = practiceType();
    const chapter = lessons[place.lesson];
    let label;
    let steps = "";
    if (practice) {
      const items = practice === "before" ? before : after;
      label = practiceLabel(practice);
      steps = smallProgress(position(practice) + 1, items.length, text("قرار", "Decision"));
    } else if (place.page === "transfer") {
      label = `${text("موقف جديد", "New challenge")} · ${chapter.subject}`;
    } else {
      const route = chapter.routes[place.route];
      const index = place.replay ? place.step : progress.lessons[place.lesson].routes[place.route];
      label = route.title;
      steps = smallProgress(index + 1, route.tasks.length, text("نشاط", "Activity"));
    }
    const kind = place.page === "route" ? chapter.routes[place.route].kind : practiceDesk(task);
    return taskSheet(kind, {
      label, steps, title: heading(task.prompt),
      // Message previews already show this exact context as Reem's opening message.
      context: task.context && task.preview !== "message" ? `<p class="context">${html(task.context)}</p>` : "",
      visual: sceneVisual(task.preview, task, input, outcome),
      response: `${taskControl(task)}${feedback()}<div class="task-footer">${guide(task, practice)}${taskActions(task, practice)}</div>`,
      back: place.page === "route" ? `<button type="button" data-action="show-lesson" data-value="${place.lesson}" class="text-button">${text("ارجع لطرق الدرس", "Back to lesson choices")}</button>` : ""
    });
  }

  function trailStops() {
    const current = ["before", "before-score"].includes(place.page) ? 0 :
      Number.isInteger(place.lesson) ? place.lesson + 1 :
      ["ending", "after", "after-score"].includes(place.page) ? lessons.length + 1 : -1;
    const stops = [
      { label: text("البروفة", "Practice"), value: "before", open: true, complete: isDone("before"), icon: "start" },
      ...lessons.map((lesson, index) => ({
        label: lesson.trail, value: index, open: allowedLesson(index), complete: progress.lessons[index].applied,
        icon: lesson.theme
      })),
      { label: text("المعرض", "Exhibit"), value: "ending", open: exhibitionReady(), complete: isDone("after"), icon: "finish" }
    ];
    const home = place.page === "home";
    const expanded = trail.querySelector("details")?.open;
    const title = text("خريطة الرحلة", "Adventure map");
    const collected = lessonDone();
    const next = stops.findIndex((stop) => stop.open && !stop.complete);
    const count = `<span class="trail-count">
      ${countText(collected, lessons.length)} ${text("أدلة", "clues")}
      <span class="trail-meter" aria-hidden="true">${lessons.map((_, i) =>
        `<i${i < collected ? ' class="has-clue"' : ""}></i>`).join("")}</span>
    </span>`;
    const missions = {
      start: text("حضّر كراستك", "Get ready"),
      survey: text("دوّر على الباب", "Find the door"),
      devices: text("وصّل الأجهزة", "Wire the exhibit"),
      systems: text("اكتب اللوحة", "Make a sign"),
      access: text("ساعد الزوّار", "Help visitors"),
      trouble: text("صلّح الشاشة", "Fix the screen"),
      data: text("ثبّت السهم", "Place the arrow"),
      finish: text("افتح المعرض", "Open the exhibit")
    };
    const list = `<ol class="trail-stops">${stops.map((stop, index) => {
      const label = home ? missions[stop.icon] : stop.label;
      return `<li>
        <button type="button" class="trail-stop ${stop.complete ? "trail-complete" : ""} ${current === index ? "trail-active" : ""} ${home && next === index ? "trail-next" : ""}"
          data-action="trail" data-value="${stop.value}" ${stop.open ? "" : "disabled"}
          ${current === index ? 'aria-current="step"' : ""}
          ${stop.complete ? `aria-label="${html(label)}${text("، اكتملت", ", completed")}"` : ""}>
          <span class="trail-dot" aria-hidden="true">
            ${stop.complete ? '<b class="trail-tick">✓</b>' : `<i class="trail-icon trail-${stop.icon}"></i>`}
            ${stop.open ? "" : '<i class="trail-lock"></i>'}
          </span>
          <span class="trail-label">${html(label)}</span>
          ${stop.open ? '<i class="button-arrow" aria-hidden="true"></i>' : ""}
        </button></li>`;
    }).join("")}</ol>`;
    trail.classList.toggle("trail-home", home);
    trail.innerHTML = home ?
      `<div class="trail-head"><h2><i class="icon icon-map" aria-hidden="true"></i>${title}</h2>${count}</div>
        <div class="trail-spread">
          ${list}
          <figure class="trail-plan">
            <img src="assets/images/yard.webp" width="1125" height="763" alt="" loading="lazy" decoding="async">
            <figcaption>${text("مخطّط الحوش", "Schoolyard plan")}</figcaption>
          </figure>
        </div>` :
      `<details${expanded ? " open" : ""}>
        <summary class="trail-head"><span class="trail-title"><i class="icon icon-map" aria-hidden="true"></i>${title}</span>${count}</summary>
        ${list}
      </details>`;
  }

  function render() {
    if (currentTask()) screen.innerHTML = taskPage();
    else if (place.page === "lesson") screen.innerHTML = lessonPage();
    else if (place.page === "route-done") screen.innerHTML = routeDone();
    else if (place.page === "reward") screen.innerHTML = rewardPage();
    else if (place.page === "before-score" || place.page === "after-score") screen.innerHTML = scorePage(place.page === "after-score");
    else if (place.page === "ending") screen.innerHTML = endingPage();
    else screen.innerHTML = landing();
    trailStops();
    const count = document.querySelector("#notebook-count");
    count.textContent = number(lessonDone());
    count.hidden = lessonDone() === 0;
    updateSoundControl();
    paintWires();
  }

  function renderNotebook() {
    const scores = `<div class="notebook-scores">
      ${isDone("before") ? `<div>${scoreTicket("before")}${button("review", text("جرّب البروفة تاني", "Repeat opening practice"), { primary: false, value: "before" })}</div>` : ""}
      ${isDone("after") ? `<div>${scoreTicket("after")}${button("review", text("جرّب بروفة المكتبة تاني", "Repeat library practice"), { primary: false, value: "after" })}</div>` : ""}
    </div>`;
    notebookContent.innerHTML = `<div class="notebook-head">
      <div>${eyebrow(text("كراسة المعرض", "Exhibit notebook"))}<h2 id="notebook-title" tabindex="-1">${confirmReset ? text("نبدأ من جديد؟", "Start over?") : text("الأدلّة اللي جمعتها", "The clues you've collected")}</h2></div>
      <button type="button" class="close-dialog" data-action="close-notebook" aria-label="${text("اقفل الكراسة", "Close the notebook")}">×</button>
    </div>
    ${confirmReset ?
      `<p>${text("لو بدأت من الأول، الكراسة هتتمسح من المتصفح وتاخد صفحة جديدة.", "Starting over clears the notebook in this browser so you can play a fresh story.")}</p>
       <div class="play-actions">${button("reset", text("ابدأ من الأول", "Start over"))}${button("cancel-reset", text("ارجع للكراسة", "Back to my notebook"), { primary: false })}</div>` :
      `<ul class="evidence-list">${lessons.map((lesson, i) => `<li>
         <span class="evidence-mark ${progress.lessons[i].applied ? "evidence-done" : ""}" aria-hidden="true">${progress.lessons[i].applied ? "✓" : number(i + 1)}</span>
         <span><strong>${html(lesson.evidence)}</strong><small>${html(lesson.subject)}</small></span>
         ${progress.lessons[i].applied ? `<button class="text-button" type="button" data-action="open-evidence" data-value="${i}">${text("افتح", "Open")}</button>` : ""}
       </li>`).join("")}</ul>
       ${isDone("before") ? scores : ""}
       ${progress.resume ? `<button type="button" class="text-button reset-link" data-action="confirm-reset">${text("ابدأ من الأول", "Start over")}</button>` : ""}`}`;
  }

  function openNotebook() {
    confirmReset = false;
    renderNotebook();
    notebook.showModal();
    notebook.querySelector("h2").focus();
  }

  function keepFocus(action, value, className) {
    const controls = [...screen.querySelectorAll("button[data-action]:not(:disabled)")];
    const matches = controls.filter((control) => control.dataset.action === action && (value === undefined || control.dataset.value === value));
    const target = (className && matches.find((control) => control.classList.contains(className))) ||
      matches[0] || controls.find((control) => control.dataset.action === "submit") ||
      controls.find((control) => control.dataset.action === action) || screen.querySelector("h1");
    target?.focus({ preventScroll: true });
  }

  function evaluate(task) {
    if (task.type === "match" || task.type === "wire") {
      const misses = task.rows.filter((row, i) => input.matches[i] !== row.answer);
      return { correct: misses.length === 0, text: misses.length ?
        text(`${countText(task.rows.length - misses.length, task.rows.length)} اختيارات صح. راجع «${misses[0].label}».`,
          `${countText(task.rows.length - misses.length, task.rows.length)} correct. Check “${misses[0].label}.”`) : task.success };
    }
    if (task.type === "order" || task.type === "repair") {
      const index = task.answer.findIndex((id, i) => id !== input.order[i]);
      return { correct: index === -1, text: index === -1 ? task.success :
        text(`الترتيب وقف عند الخطوة ${number(index + 1)}. شوف إيه اللي محتاج يحصل في المكان ده الأول.`,
          `Check step ${number(index + 1)}. What needs to happen at that point?`) };
    }
    if (task.type === "bars") {
      const correct = task.answer.every((value, i) => value === input.bars[i]);
      return { correct, text: correct ? task.success : text(
        "العمود بيعدّ اللي وصلوا من غير سؤال. اجمع نتيجتي المكان من الجولتين.",
        "The bar counts visitors who arrived without asking. Add both rounds for each location."
      ) };
    }
    const correct = input.choice === task.answer;
    const picked = task.options.find((item) => item.id === input.choice);
    return { correct, text: correct ? task.success : picked?.feedback || task.hint };
  }

  function submit() {
    const task = currentTask();
    if (!task || !ready(task) || outcome) return;
    outcome = evaluate(task);
    const practice = practiceType();
    if (practice) {
      const step = position(practice);
      const record = progress[practice];
      if (record.first[step] === null) record.first[step] = outcome.correct;
      else if (!record.first[step] && outcome.correct) record.repaired[step] = true;
      persist();
    }
    render();
    announcer.textContent = outcome.text;
    playEffect(outcome.correct ? "solved" : "retry");
    keepFocus(outcome.correct ? "next-task" : "retry");
  }

  function nextTask() {
    const practice = practiceType();
    if (!(outcome?.correct || (outcome && practice))) return;
    if (practice) {
      const length = practice === "before" ? before.length : after.length;
      const next = position(practice) + 1;
      if (!place.replay) progress[practice].step = next;
      const destination = next >= length ? { page: practice + "-score" } :
        place.replay ? { page: practice, replay: true, step: next } : { page: practice };
      jump(destination);
    } else if (place.page === "transfer") {
      progress.lessons[place.lesson].applied = true;
      jump({ page: "reward", lesson: place.lesson });
    } else if (place.page === "route") {
      const chapter = place.lesson;
      const route = place.route;
      const saved = progress.lessons[chapter].routes;
      const next = place.replay ? place.step + 1 : saved[route] + 1;
      if (!place.replay) saved[route] = next;
      if (next === lessons[chapter].routes[route].tasks.length) jump({ page: "route-done", lesson: chapter, route });
      else jump(place.replay ? { ...place, step: next } : { page: "route", lesson: chapter, route });
    }
  }

  function stepInput(action, value, className) {
    const task = currentTask();
    if (!task || outcome?.correct) return;
    outcome = null;
    if (action === "choice" && task.options?.some((option) => option.id === value)) {
      input.choice = value;
      input.pinArmed = false;
    }
    if (action === "order-add" && !input.order.includes(value) && task.options?.some((option) => option.id === value)) input.order.push(value);
    if (action === "order-remove") input.order = input.order.filter((id) => id !== value);
    if (action === "bar-up" || action === "bar-down") {
      const index = Number(value);
      input.bars[index] = Math.max(0, Math.min(task.max, input.bars[index] + (action === "bar-up" ? 1 : -1)));
    }
    render();
    if (action === "order-add" && !ready(task)) {
      const next = screen.querySelector('[data-action="order-add"]:not(:disabled)');
      if (next) { next.focus({ preventScroll: true }); return; }
    }
    if (action === "order-remove") keepFocus("order-add", value);
    else keepFocus(action, value, className);
  }

  const editActions = ["choice", "order-add", "order-remove", "bar-up", "bar-down"];
  const previewActions = ["layer", "device", "zoom", "round"];
  function openLesson(index) {
    if (allowedLesson(index)) jump({ page: "lesson", lesson: index });
  }

  function openTrail(target) {
    if (target === "before") jump({ page: isDone("before") ? "before-score" : "before" });
    else if (target === "ending" && exhibitionReady()) jump({ page: "ending" });
    else openLesson(Number(target));
  }

  function updateSoundControl() {
    soundButton.setAttribute("aria-pressed", String(progress.sound));
    soundButton.querySelector(".sound-label").textContent = progress.sound ? text("الصوت شغّال", "Sound on") : text("الصوت مقفول", "Sound off");
  }

  function playEffect(name, requested = false) {
    if (!progress.sound && !requested) return;
    lastSound?.pause();
    lastSound = new Audio(`assets/audio/${name}.mp3`);
    lastSound.volume = .32;
    lastSound.play().catch(() => {});
  }

  function setSplit(value) {
    const compare = screen.querySelector("#photo-compare");
    if (!compare) return;
    photoSplit = Math.round(Math.min(92, Math.max(8, value)));
    compare.style.setProperty("--split", `${photoSplit}%`);
    screen.querySelector("#photo-range").value = photoSplit;
  }

  function openFilm(key) {
    const film = getFilm(key);
    if (!film || mediaDialog.open) return;
    mediaContent.innerHTML = `<div class="media-head">
      <h2 id="media-title" tabindex="-1">${html(film.title)}</h2>
      <button type="button" class="close-dialog" data-action="close-media" aria-label="${text("اقفل الفيديو", "Close the video")}">×</button>
    </div>
    <video controls playsinline preload="metadata" poster="assets/images/${film.poster}.webp">
      <source src="assets/video/${film.file}.mp4" type="video/mp4">
      <a href="assets/video/${film.file}.mp4">${text("افتح ملف الفيديو", "Open the video file")}</a>
    </video>
    <details class="film-transcript"><summary>${text("اقرأ اللي في الفيديو", "Read about the video")}</summary><p>${html(film.transcript)}</p></details>
    <a class="media-sources" href="docs/${text("media-credits-ar.txt", "media-credits.txt")}" target="_blank" rel="noopener">${text("مصادر الصور والمقاطع", "Media credits")}</a>`;
    lastSound?.pause();
    mediaDialog.showModal();
    mediaDialog.querySelector("h2").focus();
    const video = mediaDialog.querySelector("video");
    if (typeof VTTCue === "function") {
      const first = locale.language;
      for (const language of [first, first === "ar" ? "en" : "ar"]) {
        const track = video.addTextTrack("captions", language === "ar" ? "العربية" : "English", language);
        for (const [start, end, line] of getFilm(key, language).captions) track.addCue(new VTTCue(start, end, line));
        track.mode = language === first ? "showing" : "disabled";
      }
    }
    video.play().catch(() => {});
  }

  document.addEventListener("click", (event) => {
    const control = event.target.closest("[data-action]");
    if (!control || control.disabled) return;
    const { action, value } = control.dataset;
    event.preventDefault();
    if (editActions.includes(action)) {
      stepInput(action, value, control.classList.contains("map-marker") ? "map-marker" : [...control.classList][0]);
      return;
    }
    if (previewActions.includes(action)) {
      input[action] = value;
      render();
      keepFocus(action, value);
      return;
    }
    const index = Number(value);
    switch (action) {
      case "home": jump({ page: "home" }); break;
      case "language":
        if (locale.select(value)) {
          ({ before, after, lessons } = globalThis.CourtyardCourse(locale.language));
          if (outcome && currentTask()) outcome = evaluate(currentTask());
          announcer.textContent = "";
          render();
          document.fonts?.ready.then(paintWires);
        }
        break;
      case "start": jump(continuePlace() || { page: "before" }); break;
      case "reveal":
        if (place.page === "ending" && !progress.revealedEnding) {
          progress.revealedEnding = true;
          jump({ page: "ending" });
          playEffect("paper");
        }
        break;
      case "sound":
        progress.sound = !progress.sound;
        persist();
        updateSoundControl();
        if (progress.sound) playEffect("paper");
        else lastSound?.pause();
        break;
      case "media": openFilm(value); break;
      case "close-media": mediaDialog.close(); break;
      case "listen-bell":
        playEffect("school-bell", true);
        break;
      case "arm-pin":
        input.pinArmed = !input.pinArmed;
        control.setAttribute("aria-pressed", String(input.pinArmed));
        if (input.pinArmed) {
          announcer.textContent = text("اختار المكان اللي عايز تحطّ فيه الدبوس.", "Choose where to place the pin.");
          screen.querySelector(".map-marker")?.focus({ preventScroll: true });
        }
        break;
      case "wire-port":
        input.wirePort = Number(value);
        render();
        if (event.detail === 0) keepFocus("wire-device");
        else keepFocus("wire-port", value);
        break;
      case "wire-device":
        if (input.wirePort !== null) connectWire(input.wirePort, value);
        else {
          announcer.textContent = text("اختار طرف السلك الأول.", "Pick a task to wire up first.");
          keepFocus("wire-port");
        }
        break;
      case "repair-step": stepRepair(value); break;
      case "trail": openTrail(value); break;
      case "show-lesson": openLesson(index); break;
      case "route":
        if (allowedLesson(place.lesson) && [0, 1].includes(index)) {
          jump({ page: "route", lesson: place.lesson, route: index, ...(finishedRoute(place.lesson, index) ? { replay: true, step: 0 } : {}) });
        }
        break;
      case "transfer":
        if (finishedRoute(place.lesson, 0) && finishedRoute(place.lesson, 1)) jump({ page: "transfer", lesson: place.lesson });
        break;
      case "show-reward": jump({ page: "reward", lesson: place.lesson }); break;
      case "next-lesson":
        if (place.lesson === lessons.length - 1) jump({ page: "ending" });
        else openLesson(place.lesson + 1);
        break;
      case "ending": if (exhibitionReady()) jump({ page: "ending" }); break;
      case "reveal-ending": progress.revealedEnding = true; jump({ page: "ending" }); break;
      case "start-after": jump({ page: isDone("after") ? "after-score" : "after" }); break;
      case "submit": submit(); break;
      case "next-task": nextTask(); break;
      case "retry":
        outcome = null;
        announcer.textContent = "";
        render();
        (screen.querySelector('[data-action="choice"]:not(:disabled), [data-row], .order-chosen, .bar-control button:not(:disabled)') ||
          screen.querySelector("h1"))?.focus({ preventScroll: true });
        break;
      case "notebook": openNotebook(); break;
      case "close-notebook": notebook.close(); break;
      case "open-evidence": notebook.close(); jump({ page: "reward", lesson: index }); break;
      case "review":
        notebook.close();
        if (["before", "after"].includes(value) && isDone(value)) {
          const firstMiss = progress[value].first.indexOf(false);
          jump({ page: value, replay: true, step: Math.max(firstMiss, 0) });
        }
        break;
      case "confirm-reset": case "cancel-reset":
        confirmReset = action === "confirm-reset";
        renderNotebook();
        notebook.querySelector("h2").focus();
        break;
      case "reset":
        progress = freshProgress();
        persist();
        photoSplit = initialPhotoSplit;
        notebook.close();
        jump({ page: "home" });
        break;
      default: break;
    }
  });

  screen.addEventListener("change", (event) => {
    const row = event.target.dataset.row;
    if (row === undefined || outcome?.correct) return;
    input.matches[Number(row)] = event.target.value;
    outcome = null;
    render();
    screen.querySelector(`[data-row="${row}"]`)?.focus({ preventScroll: true });
  });

  screen.addEventListener("input", (event) => {
    if (event.target.id === "photo-range") setSplit(Number(event.target.value));
  });

  mediaDialog.addEventListener("close", () => {
    mediaDialog.querySelector("video")?.pause();
    mediaContent.replaceChildren();
  });

  window.addEventListener("resize", paintWires);
  document.fonts?.ready.then(paintWires);
  globalThis.bindCourtyardPointer(screen, {
    compare: setSplit,
    drop(type, source, value) {
      if (type === "wire") connectWire(Number(source), value);
      else if (type === "map") {
        stepInput("choice", value, "map-marker");
        playEffect("paper");
      }
    }
  });

  screen.addEventListener("toggle", (event) => {
    if (event.target.id === "task-guide" && event.target.isConnected) input.help = event.target.open;
  }, true);

  render();
})();
