// Run with Playwright available on NODE_PATH and the static site served at TEST_URL.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const checkLanguage = async language => {
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(await page.locator('#language-select').inputValue(), language);
    };
    for (const [query, language] of [['', 'en'], ['?lang=es', 'es'], ['?lang=ko', 'ko'], ['?lang=fr', 'fr'], ['?lang=zh', 'zh'], ['?lang=de', 'en'], ['?lang=constructor', 'en'], ['?lang=', 'en']]) {
      await page.goto(base + '/' + query);
      await checkLanguage(language);
      await page.reload();
      await checkLanguage(language);
    }
    await page.goto(base + '/?from=GCT&to=NHV&extra=1&extra=2#results');
    const historyLength = await page.evaluate(() => history.length);
    for (const language of ['es', 'fr', 'zh', 'ko', 'en']) {
      await page.selectOption('#language-select', language);
      await checkLanguage(language);
      const url = new URL(page.url());
      assert.equal(url.searchParams.get('lang'), language === 'en' ? null : language);
      assert.equal(url.searchParams.get('from'), 'GCT');
      assert.equal(url.searchParams.get('to'), 'NHV');
      assert.deepEqual(url.searchParams.getAll('extra'), ['1', '2']);
      assert.equal(url.hash, '#results');
      assert.equal(await page.evaluate(() => history.length), historyLength);
    }
    await page.evaluate(() => history.pushState({ test: true }, '', '?lang=ko'));
    await page.reload();
    await checkLanguage('ko');
    await page.goBack();
    await checkLanguage('en');
    await page.goForward();
    await checkLanguage('ko');
    assert.deepEqual(await page.evaluate(() => history.state), { test: true });
    await page.selectOption('#appearance-select', 'dark');
    await page.selectOption('#language-select', 'es');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    assert.equal(await page.locator('.tagline').textContent(), 'Compara Amtrak y trenes regionales en una sola búsqueda.');
    await page.selectOption('#language-select', 'ko');
    assert.equal(await page.locator('.tagline').textContent(), '암트랙과 지역 철도를 한 번의 검색으로 비교하세요.');
    for (const [code, nativeName, amtrakUrl] of [
      ['fr', 'Français', 'https://francais.amtrak.com/'],
      ['zh', '简体中文', 'https://zh.amtrak.com/'],
    ]) {
      await page.selectOption('#language-select', code);
      assert.equal(await page.locator('#language-select option:checked').textContent(), nativeName);
      await page.evaluate(() => {
        document.querySelector('#language-select').insertAdjacentHTML('afterend', renderAmtrakFareLink());
      });
      const fareLink = page.locator('.amtrak-fare-link');
      assert.equal(await fareLink.getAttribute('href'), amtrakUrl);
      assert.equal(await page.locator('.amtrak-fare-picker').count(), 0);
      await fareLink.evaluate(link => link.remove());

      for (const [path, selector] of [
        ['about.html', 'article h1'],
        ['faq.html', '#faq-list details'],
        ['terms.html', '#terms-content h3'],
        ['privacy.html', '#privacy-title'],
        ['moose.train-departure-board.html', 'th'],
      ]) {
        const localizedPage = await browser.newPage();
        localizedPage.on('pageerror', error => errors.push(`${path} (${code}): ${error.message}`));
        await localizedPage.goto(base + '/' + path + '?lang=' + code);
        await localizedPage.locator(selector).first().waitFor();
        const selectorId = path.startsWith('moose.train-') ? '#setting-language' : '#language-select';
        await localizedPage.locator(`${selectorId} option[value="${code}"]`).waitFor({ state: 'attached' });
        assert.equal(await localizedPage.locator(selectorId).inputValue(), code);
        assert.equal(await localizedPage.locator('html').getAttribute('lang'), code);
        if (code === 'zh' && path === 'moose.train-departure-board.html') {
          const station = localizedPage.locator('#station-title');
          assert.match(await station.textContent(), /老塞布鲁克/);
          assert.equal(await station.locator('.sub').textContent(), 'Old Saybrook');
          await station.click();
          await localizedPage.locator('#station-search').fill('斯坦福德');
          await localizedPage.locator('#station-results').getByRole('button', { name: /斯坦福德/ }).click();
          assert.equal(await station.locator('.sub').textContent(), 'Stamford');
          await localizedPage.locator('#board-settings-button').click();
          await localizedPage.getByLabel('同时显示英文站名').uncheck();
          await localizedPage.locator('#board-settings-save').click();
          assert.equal(await station.textContent(), '斯坦福德');
        }
        await localizedPage.close();
      }
    }
    assert.equal(await page.evaluate(() => parseClockInput('下午 3:15')), 15 * 60 + 15);
    await page.locator('#origin').fill('纽黑文');
    await page.getByRole('option', { name: 'New Haven Union Station (纽黑文联合车站)' }).click();
    assert.equal(await page.locator('#origin').inputValue(), 'New Haven Union Station (纽黑文联合车站)');
    // Load real local schedules and exercise the existing shared search engine.
    await page.evaluate(async () => {
      // This checks language-state identity, independent of an asynchronous live
      // provider replacing the search object while the assertions are running.
      getMetroNorthRealtimeSnapshot = async () => null;
      getLirrRealtimeSnapshot = async () => null;
      await ensureScheduleLoaded({ updateStatus: false });
      els.origin.value = 'New Haven'; els.destination.value = 'Stamford';
      els.date.value = '2026-11-19'; els.time.value = '9:00 AM';
      await renderSearch({ requireSchedule: true });
    });
    assert(await page.locator('.result').count() > 0, 'Real search returns trips');
    await page.locator('.shortlist-toggle').first().click();
    await page.evaluate(() => { window.originalSearch = activeSearchState; window.originalShortlist = [...shortlistedTrips.keys()]; window.originalOriginId = findStation(els.origin.value).id; });
    for (const language of ['en', 'es', 'ko', 'fr', 'zh', 'en']) {
      await page.selectOption('#language-select', language);
      assert(await page.evaluate(() => activeSearchState === window.originalSearch), 'Language preserves exact search and route objects');
      assert(await page.evaluate(() => JSON.stringify([...shortlistedTrips.keys()]) === JSON.stringify(window.originalShortlist)));
      assert(await page.evaluate(() => findStation(els.origin.value).id === window.originalOriginId), 'Existing localized station names preserve the selected station');
      assert.equal(await page.evaluate(() => els.date.value), '2026-11-19');
    }
    for (const theme of ['light', 'dark', 'system']) {
      await page.selectOption('#appearance-select', theme);
      assert.equal(await page.locator('html').getAttribute('data-theme-preference'), theme);
    }
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow');
    }
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) assert.equal(await page.locator(selector).getAttribute('content'), 'moose.train');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) assert.equal(await page.locator(selector).getAttribute('content'), description);
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) assert.equal(await page.locator(selector).getAttribute('content'), 'https://unpixelated-ideas.github.io/moose.train/preiewimage.png');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://unpixelated-ideas.github.io/moose.train/');
    const response = await page.request.get(base + '/preiewimage.png');
    assert.equal(response.status(), 200);
    assert.match(response.headers()['content-type'], /image\/png/);
    assert.deepEqual(errors, []);
    console.log('Language URLs, history, real search preservation, appearance, responsive layout, metadata and preview asset passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
