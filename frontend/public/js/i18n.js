(function () {
  var SUPPORTED = ["en", "es"];

  function readStoredLang() {
    try {
      var stored = localStorage.getItem("lang");
      if (SUPPORTED.indexOf(stored) !== -1) return stored;
    } catch (_) {}
    var docLang = document.documentElement.lang;
    if (SUPPORTED.indexOf(docLang) !== -1) return docLang;
    var browser = (navigator.language || "en").toLowerCase();
    return browser.indexOf("es") === 0 ? "es" : "en";
  }

  function getDictionary(lang) {
    var data = document.getElementById("i18n-data");
    if (!data) return null;
    try {
      var parsed = JSON.parse(data.textContent);
      return parsed[lang] || null;
    } catch (_) {
      return null;
    }
  }

  function formatDateElement(date, lang) {
    var parsed = typeof date === "string" ? new Date(date) : date;
    if (isNaN(parsed.getTime())) return null;
    return new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(parsed);
  }

  function formatMonthYear(date, lang) {
    var parsed = typeof date === "string" ? new Date(date) : date;
    if (isNaN(parsed.getTime())) return String(date);
    var month = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-US", {
      month: "short",
    }).format(parsed);
    return month + " " + parsed.getFullYear();
  }

  function applyLanguage(lang) {
    var dict = getDictionary(lang) || getDictionary("en");
    if (!dict) return;
    var fallback = getDictionary("en") || {};
    var siteTitle = (document.body && document.body.dataset.siteTitle) || "";
    function t(key) {
      var value = dict[key] !== undefined ? dict[key] : fallback[key];
      if (value !== undefined && siteTitle) {
        value = value.replaceAll("{site}", siteTitle);
      }
      return value;
    }

    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n"));
      if (value !== undefined) el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-html"));
      if (value !== undefined) el.innerHTML = value;
    });

    document.querySelectorAll("[data-i18n-content]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-content"));
      if (value !== undefined) el.setAttribute("content", value);
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-aria-label"));
      if (value !== undefined) el.setAttribute("aria-label", value);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-placeholder"));
      if (value !== undefined) el.setAttribute("placeholder", value);
    });

    document.querySelectorAll("[data-i18n-lang-label]").forEach(function (el) {
      el.textContent = lang === "en" ? "ES" : "EN";
    });

    document.querySelectorAll("[data-date]").forEach(function (el) {
      var formatted = formatDateElement(el.getAttribute("data-date"), lang);
      if (formatted) el.textContent = formatted;
    });

    document.querySelectorAll("[data-work-range]").forEach(function (el) {
      var start = el.getAttribute("data-start");
      var end = el.getAttribute("data-end");
      var startText = start ? formatMonthYear(start, lang) : "";
      var endText = !end || end === "Present" || end === "Presente"
        ? (t("work.present") || end || "")
        : formatMonthYear(end, lang);
      el.textContent = startText + " - " + endText;
    });

    document.querySelectorAll("[data-lang-toggle]").forEach(function (el) {
      var aria = t("lang.toggleAria");
      if (aria !== undefined) el.setAttribute("aria-label", aria);
    });
  }

  function bindToggles() {
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      if (btn.dataset.i18nBound === "1") return;
      btn.dataset.i18nBound = "1";
      btn.addEventListener("click", function () {
        var current = document.documentElement.lang === "es" ? "es" : "en";
        var next = current === "en" ? "es" : "en";
        try {
          localStorage.setItem("lang", next);
        } catch (_) {}
        applyLanguage(next);
        window.dispatchEvent(new CustomEvent("languagechange", { detail: { lang: next } }));
      });
    });
  }

  function init() {
    applyLanguage(readStoredLang());
    bindToggles();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  document.addEventListener("astro:after-swap", init);
})();
