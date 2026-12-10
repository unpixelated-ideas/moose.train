const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const base = process.env.TEST_URL || "http://127.0.0.1:8765";
const board = "/moose.train-departure-board.html";
const font = /NanumBarunGothic-YetHangul\.woff2$/;
const sample = "ᄒᆞᆫ저 옵서예";
const notice = ".historical-hangul-notice";

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 768 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const fontRequests = [];
    page.on("request", (request) => { if (font.test(request.url())) fontRequests.push(request.url()); });
    await page.goto(base + "/?other=1#results");
    const language = page.locator("#language-select");
    for (const tag of ["en", "ko", "es", "en"]) {
      await language.selectOption(tag);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator("html").getAttribute("lang"), tag);
    }
    assert.equal(fontRequests.length, 0);
    const origin = page.locator("#origin");
    const fontResponse = page.waitForResponse((response) => font.test(response.url()) && response.ok());
    await origin.fill(sample);
    assert.equal(await origin.inputValue(), sample);
    assert.match(await origin.getAttribute("class"), /historical-hangul-input/);
    await fontResponse;
    assert.deepEqual(await page.evaluate((text) => {
      const decoded = new TextDecoder().decode(new TextEncoder().encode(text));
      return [decoded, normalize(text)];
    }, sample), [sample, sample]);
    await page.evaluate((text) => {
      sessionStorage.setItem("jeju-test", text);
    }, sample);
    await origin.fill("");
    const historyLength = await page.evaluate(() => history.length);
    await language.selectOption("jje");
    await page.locator(notice).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("other"), "1");
    assert.equal(new URL(page.url()).hash, "#results");
    assert.equal(await page.evaluate(() => history.length), historyLength);
    assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
    for (const theme of ["light", "dark", "system"]) {
      await page.locator("#appearance-select").selectOption(theme);
      assert(await page.locator(notice).evaluate((element) => {
        const noticeBounds = element.getBoundingClientRect();
        const textBounds = element.firstElementChild.getBoundingClientRect();
        return noticeBounds.right <= innerWidth && textBounds.width > noticeBounds.width / 2
          && noticeBounds.height < 300;
      }));
    }
    await page.reload();
    await page.locator(notice).waitFor();
    assert.equal(await page.evaluate(() => sessionStorage.getItem("jeju-test")), sample);
    assert.equal(await page.locator(notice + ' p[lang="ko"]').count(), 1);
    assert.match(await page.locator(notice + ' p[lang="jje"]').textContent(), /ᄀᆞᇀ은/);
    await page.locator(notice + " button").click();
    assert(await language.evaluate((element) => element === document.activeElement));
    await page.reload();
    assert.equal(await page.locator(notice + ":visible").count(), 0);
    await page.evaluate(() => history.pushState({ test: true }, "", "?lang=ko"));
    await page.reload();
    await page.goBack();
    assert.equal(await language.inputValue(), "jje");
    await page.goForward();
    assert.equal(await language.inputValue(), "ko");

    await page.goto(base + "/?lang=jje");
    await page.evaluate(async () => {
      getMetroNorthRealtimeSnapshot = async () => null;
      getLirrRealtimeSnapshot = async () => null;
      await ensureScheduleLoaded({ updateStatus: false });
      els.origin.value = "New Haven";
      els.destination.value = "Stamford";
      els.date.value = "2026-11-19";
      els.time.value = "오전 9:00";
      await renderSearch({ requireSchedule: true });
    });
    assert(await page.locator(".result").count(), "Jeju returns real trips");
    await page.locator(".shortlist-toggle").first().click();
    assert.match(await page.locator(".shortlist-toggle").first().getAttribute("aria-label"), /찜/u);

    for (const path of ["/about.html", "/faq.html#when-was-the-data-most-recently-refreshed", "/terms.html", "/privacy.html", board]) {
      const url = new URL(path, base);
      url.searchParams.set("lang", "jje");
      await page.goto(url.href);
      const selector = page.locator(path === board ? "#setting-language" : "#language-select");
      await selector.locator('option[value="jje"]').waitFor({ state: "attached" });
      assert.equal(await selector.inputValue(), "jje", path);
      assert.equal(await page.locator("html").getAttribute("lang"), "jje", path);
      if (path.startsWith("/faq")) {
        assert.match(await page.locator("[data-schedule-refresh-date]").textContent(), /^\d{4}년 \d{1,2}월 \d{1,2}일$/);
      }
    }
    await page.locator("#board-settings-button").click();
    assert.equal(await page.locator("#board-settings-heading").textContent(), "출발 안내판 설정");
    await page.locator("#board-settings-close").click();
    await page.locator("#setting-language").selectOption("en");
    await page.locator("#setting-language").selectOption("jje");
    await page.goto(base + board);
    assert.equal(await page.locator("#setting-language").inputValue(), "jje");
    assert.deepEqual(errors, []);

    const blocked = await browser.newPage({ viewport: { width: 320, height: 768 } });
    await blocked.route(font, (route) => route.abort());
    await blocked.goto(base + "/?lang=jje");
    assert(await blocked.locator(notice).isVisible());
    assert.equal(await blocked.locator("#search-button").textContent(), "기차 찾기");
    assert(await blocked.evaluate(async () => {
      await document.fonts.ready;
      return !document.fonts.check('16px "Nanum Barun Gothic YetHangul"', "ᄒᆞᆫ");
    }));
    const specimen = await browser.newPage();
    await specimen.goto(base + "/supporting_files/tests/yethangul-preview.html");
    await specimen.waitForFunction(() => document.querySelector("#status").textContent !== "");
    const metrics = JSON.parse(await specimen.locator("#status").textContent());
    assert(metrics.loaded, "WOFF2 loaded");
    assert(metrics.result.every((result) => result.pass), "Every historical syllable shapes to one block");
    console.log("Jeju workflows, notice, URL/history, persistence, lazy font, font failure and syllable shaping passed.");
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
