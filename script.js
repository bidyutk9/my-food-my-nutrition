(() => {
  "use strict";

  function startApp() {
    const $ = (id) => document.getElementById(id);
    const translations = window.APP_TRANSLATIONS || {};
    const languageSelect = $("languageSelect");
    const form = $("profileForm");
    const calculateButton = $("calculateButton");
    const results = $("results");
    const formMessage = $("formMessage");
    const STORAGE_PROFILE = "mfm_profile";
    const STORAGE_LANGUAGE = "mfm_language";

    if (!languageSelect || !form || !calculateButton || !results || !formMessage) {
      console.error("My Food, My Nutrition: required page elements are missing.");
      return;
    }

    function language() {
      return translations[languageSelect.value] ? languageSelect.value : "en";
    }

    function t() {
      return translations[language()] || {};
    }

    function applyLanguage(code) {
      const selected = translations[code] ? code : (translations.as ? "as" : "en");
      const words = translations[selected] || {};
      document.documentElement.lang = selected;
      languageSelect.value = selected;

      document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.getAttribute("data-i18n");
        if (Object.prototype.hasOwnProperty.call(words, key)) {
          element.textContent = words[key];
        }
      });

      $("age").placeholder = words.agePlaceholder || "Example: 30";
      $("weight").placeholder = words.weightPlaceholder || "Example: 65";
      $("height").placeholder = words.heightPlaceholder || "Example: 165";
      document.title = `${words.brandName || "My Food, My Nutrition"} | BIDYUTSCREATIONS`;

      try { localStorage.setItem(STORAGE_LANGUAGE, selected); } catch (_) {}
      const saved = readProfile();
      if (saved && results.dataset.hasResult === "true") showResults(saved, false);
    }

    function readProfile() {
      try {
        const raw = localStorage.getItem(STORAGE_PROFILE);
        return raw ? JSON.parse(raw) : null;
      } catch (_) { return null; }
    }

    function calculate(profile) {
      const adjustment = profile.sex === "male" ? 5 : -161;
      const bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + adjustment;
      const tdee = bmr * profile.activity;
      let target = tdee;
      if (profile.goal === "lose") target -= 300;
      if (profile.goal === "gain") target += 200;
      return {
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        target: Math.max(1200, Math.round(target))
      };
    }

    function showResults(profile, showMessage) {
      const words = t();
      const value = calculate(profile);
      const locale = language() === "as" ? "as-IN" : language() === "hi" ? "hi-IN" : "en-IN";
      const format = (number) => number.toLocaleString(locale);

      results.dataset.hasResult = "true";
      results.className = "results-content";
      results.innerHTML = `
        <div class="result-number">
          <span>${words.dailyCalories || "Estimated daily calories"}</span>
          <strong>${format(value.target)}</strong>
          <small>${words.kcal || "kcal / day"}</small>
        </div>
        <div class="metric-grid">
          <div class="metric">
            <span>${words.maintenance || "To maintain your weight"}</span>
            <strong>${format(value.tdee)}</strong>
          </div>
          <div class="metric">
            <span>${words.bmr || "Resting calories (BMR)"}</span>
            <strong>${format(value.bmr)}</strong>
          </div>
        </div>
        <p class="muted" style="font-size:12px;margin-top:12px">
          ${words.activityNeed || "Daily energy need (TDEE)"}: ${format(value.tdee)} ${words.kcal || "kcal / day"}
        </p>
      `;
      formMessage.textContent = showMessage ? (words.saved || "Your information has been saved on this device.") : "";
    }

    function calculateFromForm() {
      formMessage.textContent = "";
      const profile = {
        age: Number($("age").value),
        sex: $("sex").value,
        weight: Number($("weight").value),
        height: Number($("height").value),
        activity: Number($("activity").value),
        goal: $("goal").value,
        lifestyle: $("lifestyle").value
      };

      const valid = Number.isFinite(profile.age) && profile.age >= 15 && profile.age <= 100 &&
        Number.isFinite(profile.weight) && profile.weight >= 25 && profile.weight <= 300 &&
        Number.isFinite(profile.height) && profile.height >= 100 && profile.height <= 230;

      if (!valid) {
        formMessage.textContent = t().validation || "Please enter a valid age (15–100), weight (25–300 kg), and height (100–230 cm).";
        results.dataset.hasResult = "false";
        return;
      }

      try { localStorage.setItem(STORAGE_PROFILE, JSON.stringify(profile)); } catch (_) {}
      showResults(profile, true);
    }

    languageSelect.addEventListener("change", () => applyLanguage(languageSelect.value));

    // Use a direct button click handler so the calculation is not dependent on form submission.
    calculateButton.addEventListener("click", calculateFromForm);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      calculateFromForm();
    });

    $("year").textContent = new Date().getFullYear();

    let preferred = "as";
    try { preferred = localStorage.getItem(STORAGE_LANGUAGE) || "as"; } catch (_) {}
    applyLanguage(preferred);

    const saved = readProfile();
    if (saved) {
      $("age").value = saved.age ?? "";
      $("sex").value = saved.sex ?? "male";
      $("weight").value = saved.weight ?? "";
      $("height").value = saved.height ?? "";
      $("activity").value = String(saved.activity ?? 1.55);
      $("goal").value = saved.goal ?? "maintain";
      $("lifestyle").value = saved.lifestyle ?? "everyday";

      if (saved.age >= 15 && saved.age <= 100 &&
          saved.weight >= 25 && saved.weight <= 300 &&
          saved.height >= 100 && saved.height <= 230) {
        showResults(saved, false);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApp);
  } else {
    startApp();
  }
})();
