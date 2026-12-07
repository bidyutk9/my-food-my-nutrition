(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const translations = window.APP_TRANSLATIONS;
  const languageSelect = $("languageSelect");
  const form = $("profileForm");
  const results = $("results");
  const formMessage = $("formMessage");
  const STORAGE_PROFILE = "mfm_profile";
  const STORAGE_LANGUAGE = "mfm_language";

  function currentLanguage() {
    return translations[languageSelect.value] ? languageSelect.value : "as";
  }

  function applyLanguage(language) {
    const selectedLanguage = translations[language] ? language : "as";
    const t = translations[selectedLanguage];

    document.documentElement.lang = selectedLanguage;
    languageSelect.value = selectedLanguage;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(t, key)) {
        element.textContent = t[key];
      }
    });

    // Placeholders are translated here as well as being defined in translations.js.
    // This prevents Assamese examples from remaining visible in English mode.
    $("age").placeholder = t.agePlaceholder;
    $("weight").placeholder = t.weightPlaceholder;
    $("height").placeholder = t.heightPlaceholder;

    document.title = `${t.brandName} | BIDYUTSCREATIONS`;

    try {
      localStorage.setItem(STORAGE_LANGUAGE, selectedLanguage);
    } catch (error) {
      // The app remains usable if browser storage is unavailable.
    }

    if (results.dataset.hasResult === "true") {
      const saved = readProfile();
      if (saved) renderResults(saved, false);
    }
  }

  function readProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILE);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(STORAGE_PROFILE, JSON.stringify(profile));
    } catch (error) {
      // Saving is optional; calculation still works.
    }
  }

  function calculate(profile) {
    const sexAdjustment = profile.sex === "male" ? 5 : -161;
    const bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) + sexAdjustment;
    const tdee = bmr * profile.activity;
    let target = tdee;

    if (profile.goal === "lose") target = tdee - 300;
    if (profile.goal === "gain") target = tdee + 200;

    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      target: Math.max(1200, Math.round(target))
    };
  }

  function renderResults(profile, showSavedMessage = true) {
    const t = translations[currentLanguage()];
    const values = calculate(profile);

    results.dataset.hasResult = "true";
    results.className = "results-content";
    results.innerHTML = `
      <div class="result-number">
        <span>${t.dailyCalories}</span>
        <strong>${values.target.toLocaleString(currentLanguage())}</strong>
        <small>${t.kcal}</small>
      </div>
      <div class="metric-grid">
        <div class="metric"><span>${t.maintenance}</span><strong>${values.tdee.toLocaleString(currentLanguage())}</strong></div>
        <div class="metric"><span>${t.bmr}</span><strong>${values.bmr.toLocaleString(currentLanguage())}</strong></div>
      </div>
      <p class="muted" style="font-size:12px;margin-top:12px">${t.activityNeed}: ${values.tdee.toLocaleString(currentLanguage())} ${t.kcal}</p>
    `;

    formMessage.textContent = showSavedMessage ? t.saved : "";
  }

  function getFormProfile() {
    return {
      age: Number($("age").value),
      sex: $("sex").value,
      weight: Number($("weight").value),
      height: Number($("height").value),
      activity: Number($("activity").value),
      goal: $("goal").value,
      lifestyle: $("lifestyle").value
    };
  }

  function validProfile(profile) {
    return Number.isFinite(profile.age) && profile.age >= 15 && profile.age <= 100 &&
      Number.isFinite(profile.weight) && profile.weight >= 25 && profile.weight <= 300 &&
      Number.isFinite(profile.height) && profile.height >= 100 && profile.height <= 230;
  }

  function fillForm(profile) {
    if (!profile) return;
    $("age").value = profile.age ?? "";
    $("sex").value = profile.sex ?? "male";
    $("weight").value = profile.weight ?? "";
    $("height").value = profile.height ?? "";
    $("activity").value = String(profile.activity ?? 1.55);
    $("goal").value = profile.goal ?? "maintain";
    $("lifestyle").value = profile.lifestyle ?? "everyday";
  }

  languageSelect.addEventListener("change", () => {
    applyLanguage(languageSelect.value);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const profile = getFormProfile();
    const t = translations[currentLanguage()];

    if (!validProfile(profile)) {
      formMessage.textContent = t.validation;
      return;
    }

    saveProfile(profile);
    renderResults(profile, true);
  });

  $("year").textContent = new Date().getFullYear();

  let preferredLanguage = "as";
  try {
    preferredLanguage = localStorage.getItem(STORAGE_LANGUAGE) || "as";
  } catch (error) {
    preferredLanguage = "as";
  }
  applyLanguage(preferredLanguage);

  const existingProfile = readProfile();
  if (existingProfile && validProfile(existingProfile)) {
    fillForm(existingProfile);
    renderResults(existingProfile, false);
  }
})();
