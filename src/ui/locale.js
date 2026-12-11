(() => {
  "use strict";

  const preferenceKey = "courtyard-language";
  let language = "ar";
  try {
    if (localStorage.getItem(preferenceKey) === "en") language = "en";
  } catch {
    // Language switching still works if this browser blocks local storage.
  }

  const text = (arabic, english) => language === "en" ? english : arabic;
  const numbers = { ar: new Intl.NumberFormat("ar-EG"), en: new Intl.NumberFormat("en") };
  const percentages = {
    ar: new Intl.NumberFormat("ar-EG", { style: "percent" }),
    en: new Intl.NumberFormat("en", { style: "percent" })
  };
  const labels = {
    skip: ["روح للمشهد", "Skip to the activity"],
    name: ["كراسة الحوش", "Yard Notebook"],
    notebook: ["كراستي", "My notebook"],
    languages: ["لغة الموقع", "Site language"],
    sound: ["أصوات التفاعل", "Sound effects"],
    trail: ["خريطة الرحلة", "Adventure map"]
  };

  function apply() {
    document.documentElement.lang = language;
    document.documentElement.dir = text("rtl", "ltr");
    document.title = text("باب في نصّ الحوش", "The Door in the Schoolyard");
    document.querySelector('meta[name="description"]').content = text(
      "ساعد ريم تكتشف مكان باب المدرسة القديم في حكاية تفاعلية عن التكنولوجيا للصف الرابع الابتدائي.",
      "Help Reem find the old school door in an interactive Grade 4 technology adventure."
    );
    for (const element of document.querySelectorAll("[data-copy]")) {
      element.textContent = text(...labels[element.dataset.copy]);
    }
    for (const element of document.querySelectorAll("[data-label]")) {
      element.setAttribute("aria-label", text(...labels[element.dataset.label]));
    }
    for (const control of document.querySelectorAll('[data-action="language"]')) {
      control.setAttribute("aria-pressed", String(control.dataset.value === language));
    }
  }

  function select(next) {
    if (!["ar", "en"].includes(next) || next === language) return false;
    language = next;
    try {
      localStorage.setItem(preferenceKey, language);
    } catch {
      // Keep the active language for this page even when it cannot be saved.
    }
    apply();
    return true;
  }

  apply();
  globalThis.CourtyardLocale = {
    get language() { return language; },
    text,
    number: (value) => numbers[language].format(value),
    percent: (value) => percentages[language].format(value),
    select
  };
})();
