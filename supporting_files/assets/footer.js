// The document pages share navigation with the planner, plus a way back to search.
function renderSiteFooter(language) {
  const footer = document.querySelector(".site-footer");
  const locale = { jje: MooseJeju, ga: MooseIrish, fr: MooseFrench, zh: MooseChinese }[language];
  const labels = {
    en: ["Trip search", "FAQs", "Terms of Use", "Departure Board", "Privacy Policy", "About", "Update Log", "Feedback"],
    ko: ["여행 검색", "FAQ", "이용약관", "출발 안내판", "개인정보 처리방침", "소개", "업데이트 로그", "피드백"],
    es: ["Buscar viajes", "Preguntas frecuentes", "Términos de uso", "Panel de salidas", "Política de privacidad", "Acerca de", "Registro de cambios", "Comentarios"],
  }[language] || [locale.pages.footerHome, ...["Faq", "Terms", "DisplayBoard", "Privacy", "About", "UpdateLog", "Feedback"].map(key => locale.search["learnMore" + key])];
  const pages = ["index", "faq", "terms", "moose.train-departure-board", "privacy", "about", "index#update-log", "https://forms.gle/vas2DaTwrqiZf6SHA"];
  footer.replaceChildren(...pages.map((page, i) => {
    const link = document.createElement("a");
    link.textContent = labels[i];
    if (page.startsWith("https:")) {
      MooseLocale.configureFeedback(link, language, page);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      const [name, hash] = page.split("#");
      link.href = name + ".html?lang=" + encodeURIComponent(language) + (hash ? "#" + hash : "");
      if (location.pathname.endsWith("/" + name + ".html")) link.setAttribute("aria-current", "page");
      if (name === "moose.train-departure-board") link.id = "footer-display-board-link";
      if (name === "index" && !hash) link.id = "footer-home-link";
    }
    return link;
  }));
}
