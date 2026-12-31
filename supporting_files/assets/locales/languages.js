const MooseLocale = (() => {
  const languages = {
    en: { nativeName: "English", englishName: "English", format: "en-US" },
    ko: { nativeName: "한국어", englishName: "Korean", format: "ko-KR" },
    es: { nativeName: "Español", englishName: "Spanish", format: "es-ES" },
    fr: { nativeName: "Français", englishName: "French", format: "fr-FR" },
    zh: { nativeName: "简体中文", englishName: "Simplified Chinese", format: "zh-CN" },
    ga: { nativeName: "Gaeilge", englishName: "Irish", format: "ga-IE" },
    jje: { nativeName: "제주어", englishName: "Jeju", format: "ko-KR", dir: "ltr" },
  };
  const dismissalKey = "moose-yethangul-notice-dismissed";
  let dismissed = false;
  function refreshDismissal() {
    try { dismissed ||= sessionStorage.getItem(dismissalKey) === "1"; } catch {}
    if (dismissed) for (const notice of notices.values()) notice.hidden = true;
  }
  const notices = new Map();
  refreshDismissal();
  const historicalJamo = /[\u1113-\u115F\u1176-\u11A7\u11C3-\u11FF\uA960-\uA97F\uD7B0-\uD7FF]/u;

  function normalize(language) {
    return Object.hasOwn(languages, language) ? language : "en";
  }

  function fromUrl(fallback = "en") {
    return normalize(new URLSearchParams(location.search).get("lang") ?? fallback);
  }

  function format(language, overrides = {}) {
    return overrides[language] ?? languages[normalize(language)].format;
  }

  function scheduleRefreshDate(language, publishedDate) {
    const match = publishedDate.match(/(\d{4})년 (\d{1,2})월 (\d{1,2})일/u);
    if (!match) return "";
    const [, year, month, day] = match.map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return new Intl.DateTimeFormat(format(language), { dateStyle: "long", timeZone: "UTC" }).format(date);
  }

  function apply(language, select) {
    const config = languages[language];
    document.documentElement.lang = language;
    if (config.dir) document.documentElement.dir = config.dir;
    else document.documentElement.removeAttribute("dir");
    for (const code of ["jje", "ga", "fr", "zh"]) {
      if (select.querySelector(`option[value="${code}"]`)) continue;
      const option = new Option(languages[code].nativeName, code);
      option.lang = code;
      select.add(option);
    }
    select.value = language;
    if (language === "jje" && !dismissed && !notices.has(select)) {
      const notice = document.createElement("aside");
      notice.className = "historical-hangul-notice";
      notice.setAttribute("aria-label", "옛한글 표시 안내");
      notice.innerHTML = `<div>
        <p lang="ko"><strong>한국어</strong><br>일부 기기나 브라우저에서는 아래아 같은 제주어 옛한글 글자가 제대로 표시되지 않을 수 있습니다.</p>
        <p lang="jje"><strong>제주어</strong><br>기기나 브라우저에 따라 제주어 아래아 ᄀᆞᇀ은 옛한글이 제대로 안 보일 수 이수다.</p>
        </div><button type="button" aria-label="안내 닫기">×</button>`;
      notice.querySelector("button").addEventListener("click", () => {
        dismissed = true;
        try { sessionStorage.setItem(dismissalKey, "1"); } catch {}
        for (const element of notices.values()) element.hidden = true;
        select.focus();
      });
      const anchor = select.closest("[data-language-notice-anchor]") || select.closest("label, .setting-row, .setting");
      anchor.after(notice);
      notices.set(select, notice);
    }
    if (notices.has(select)) notices.get(select).hidden = language !== "jje" || dismissed;

    // Footer navigation on the informational pages has static hrefs.
    for (const link of document.querySelectorAll("a[data-locale-link]")) {
      if (["jje", "ga", "fr", "zh"].includes(language)) {
        const url = new URL(link.dataset.localeLink, location.href);
        url.searchParams.set("lang", language);
        link.href = url.href;
      } else {
        link.href = link.dataset.localeLink;
      }
    }
  }

  const koreanForm = "https://forms.gle/2WYTgVM5DCpJNYMt7";
  const feedbackForms = {
    ga: "https://forms.gle/csEwmNP8jn5o3Uzw6",
    fr: "https://forms.gle/8EgqruBkcVCUDQuS7",
    zh: "https://forms.gle/GvHUAjCuaSG75phU8",
    jje: koreanForm,
  };

  function configureFeedback(link, language, fallbackUrl) {
    link.href = feedbackForms[language] || fallbackUrl;
    link.onclick = language === "jje" ? showFeedbackNotice : null;
  }

  function showFeedbackNotice(event) {
    event.preventDefault();
    const dialog = document.createElement("dialog");
    dialog.className = "feedback-notice";
    dialog.setAttribute("aria-label", "한국어 피드백 양식 안내");
    dialog.setAttribute("aria-describedby", "feedback-jje feedback-ko");
    dialog.innerHTML = `<div class="historical-hangul-notice">
      <div>
        <p id="feedback-jje" lang="jje"><strong>제주어</strong><br>Google 설문지에선 제주어를 지원ᄒᆞ지 아니ᄒᆞ난 한국어 피드백 양식으로 안내ᄒᆞ쿠다.</p>
        <p id="feedback-ko" lang="ko"><strong>한국어</strong><br>Google 설문지에서는 제주어를 지원하지 않아 한국어 피드백 양식으로 안내합니다.</p>
        <a lang="ko" target="_blank" rel="noopener noreferrer">한국어 양식 열기 ↗</a>
      </div>
      <button type="button" aria-label="안내 닫기">×</button>
    </div>`;
    const openForm = dialog.querySelector("a");
    openForm.href = event.currentTarget.href;
    openForm.addEventListener("click", () => dialog.close());
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
  }

  function styleHistoricalInput(element) {
    if (element.matches("input[type=text], input[type=search], input:not([type]), textarea")) {
      element.classList.toggle("historical-hangul-input", historicalJamo.test(element.value));
    }
  }

  document.addEventListener("input", (event) => styleHistoricalInput(event.target));
  window.addEventListener("pageshow", () => {
    refreshDismissal();
    document.querySelectorAll("input, textarea").forEach(styleHistoricalInput);
  });
  return { normalize, fromUrl, format, scheduleRefreshDate, apply, koreanForm, configureFeedback };
})();
