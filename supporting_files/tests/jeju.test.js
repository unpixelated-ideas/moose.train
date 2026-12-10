const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const index = read("index.html");
const privacy = read("privacy.html");
const context = vm.createContext({
  URLSearchParams,
  location: { search: "?lang=jje" },
  document: { addEventListener() {} },
  window: { addEventListener() {} },
});
vm.runInContext(read("supporting_files/assets/locales/jje.js"), context);
vm.runInContext(read("supporting_files/assets/locales/languages.js"), context);
vm.runInContext(index.slice(index.indexOf("    const translations = "), index.indexOf("    const faqContent = ")), context);
function extract(source, name) {
  const start = source.indexOf("    const " + name + " = ");
  const end = source.indexOf("\n    };", start);
  assert.ok(start >= 0 && end > start, name);
  vm.runInContext(source.slice(start, end + 7), context);
}
extract(index, "faqContent");
extract(index, "termsContent");
extract(privacy, "privacyTranslations");

const local = (expression) => JSON.parse(vm.runInContext("JSON.stringify(" + expression + ")", context));
const tokens = (text) => text.match(/\{[\w]+\}/g)?.sort() || [];
const hrefs = (text) => Array.from(text.matchAll(/href="([^"]+)"/g), ([, link]) => link);
const search = local("MooseJeju.search");
for (const [key, value] of Object.entries(local("translations.en"))) {
  assert.ok(search[key], "Missing search copy for " + key);
  assert.deepEqual(tokens(search[key]), tokens(value), key);
  assert.deepEqual(hrefs(search[key]), hrefs(value), key);
}
const sourceFaqs = local("faqContent.en");
const jejuFaqs = local("MooseJeju.faqContent");
assert.deepEqual(jejuFaqs.map(({ id }) => id), sourceFaqs.map(({ id }) => id));
for (const [index, faq] of jejuFaqs.entries()) {
  const tags = (html) => html.match(/<\/?(?:p|ul|li|strong|time)\b[^>]*>/g);
  assert.deepEqual(tags(faq.content), tags(sourceFaqs[index].content), faq.id);
  assert.deepEqual(hrefs(faq.content), hrefs(sourceFaqs[index].content), faq.id);
}
const counts = (content, sectionKey) => content.sections.map((section) => section[sectionKey].length);
assert.deepEqual(counts(local("MooseJeju.termsContent"), "body"), counts(local("termsContent.en"), "body"));
assert.deepEqual(counts(local("MooseJeju.privacy"), "paragraphs"), counts(local("privacyTranslations.en"), "paragraphs"));
assert.equal(local("MooseJeju.termsContent.intro.length"), local("termsContent.en.intro.length"));
assert.equal(vm.runInContext("MooseLocale.fromUrl()", context), "jje");
assert.equal(vm.runInContext('MooseLocale.normalize("constructor")', context), "en");
assert.equal(vm.runInContext('MooseLocale.format("jje")', context), "ko-KR");
assert.equal(vm.runInContext('MooseJeju.refreshLabel("마지막 새로 고침 2026년 11월 30일")', context),
  "마지막 갱신 2026년 11월 30일");
console.log("Jeju search keys, placeholders, links, document structure and format fallback passed.");
