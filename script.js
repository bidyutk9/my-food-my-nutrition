(() => {
  const $ = (id) => document.getElementById(id);
  let currentLanguage = localStorage.getItem("mfm_language") || "as";
  let selectedPath = "everyday";
  const translations = window.APP_TRANSLATIONS;

  function applyLanguage(language) {
    currentLanguage = language;
    localStorage.setItem("mfm_language", language);
    document.documentElement.lang = language;
    $("languageSelect").value = language;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      const value = translations[language]?.[key];
      if (value) element.textContent = value;
    });
  }

  function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => page.classList.toggle("active", page.id === pageId));
    document.querySelectorAll(".nav-btn").forEach(button => button.classList.toggle("active", button.dataset.page === pageId));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
  });

  document.querySelectorAll(".path-card").forEach(card => {
    card.addEventListener("click", () => {
      selectedPath = card.dataset.profile;
      document.querySelectorAll(".path-card").forEach(item => item.classList.toggle("selected", item === card));
      const goalMap = { everyday: "maintain", weight: "lose", fitness: "muscle", athlete: "performance", vegetarian: "maintain", older: "maintain" };
      $("goal").value = goalMap[selectedPath] || "maintain";
      showPage("profile");
    });
  });

  $("languageSelect").addEventListener("change", event => applyLanguage(event.target.value));
  $("year").textContent = new Date().getFullYear();

  $("profileForm").addEventListener("submit", event => {
    event.preventDefault();
    const age = Number($("age").value);
    const weight = Number($("weight").value);
    const height = Number($("height").value);
    const sex = $("sex").value;
    const activity = Number($("activityLevel").value);
    const goal = $("goal").value;

    if (!Number.isFinite(age) || !Number.isFinite(weight) || !Number.isFinite(height)) return;
    // Mifflin-St Jeor estimate; intended for adults and general educational use.
    const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161);
    const tdee = bmr * activity;
    let target = tdee;
    if (goal === "lose") target = tdee - 300;
    if (goal === "gain" || goal === "muscle") target = tdee + 200;
    // For sports performance, do not automatically add calories without training context.
    if (goal === "performance") target = tdee;

    const labels = translations[currentLanguage];
    $("profileResult").classList.remove("hidden");
    $("profileResult").innerHTML = `
      <h3>${escapeHtml(labels.resultTitle)}</h3>
      <div class="result-grid">
        <div class="metric"><small>${escapeHtml(labels.bmr)}</small><strong>${Math.round(bmr).toLocaleString()} </strong><small>${escapeHtml(labels.kcal)}</small></div>
        <div class="metric"><small>${escapeHtml(labels.tdee)}</small><strong>${Math.round(tdee).toLocaleString()}</strong><small>${escapeHtml(labels.kcal)}</small></div>
        <div class="metric"><small>${escapeHtml(labels.target)}</small><strong>${Math.round(target).toLocaleString()}</strong><small>${escapeHtml(labels.kcal)}</small></div>
      </div>
      <p class="muted">${escapeHtml(labels.resultNote)}</p>`;
    localStorage.setItem("mfm_profile", JSON.stringify({ age, weight, height, sex, activity, goal, selectedPath }));
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  const savedProfile = localStorage.getItem("mfm_profile");
  if (savedProfile) {
    try {
      const profile = JSON.parse(savedProfile);
      $("age").value = profile.age || "";
      $("weight").value = profile.weight || "";
      $("height").value = profile.height || "";
      $("sex").value = profile.sex || "male";
      $("activityLevel").value = String(profile.activity || 1.2);
      $("goal").value = profile.goal || "maintain";
    } catch (_) { localStorage.removeItem("mfm_profile"); }
  }
  applyLanguage(currentLanguage);
})();
