# Jeju locale

Jeju is registered as `jje` for both ISO 639-3 and BCP 47. Search, About, FAQ, Terms and Privacy use the language in the URL, with English as the default. Departure Board also uses its existing browser preference when the URL omits a language. Language changes replace the active history entry. The site has no onboarding screen. The bilingual rendering notice uses session storage and returns focus to the language control when dismissed.

## Copy and linguistic review

The Jeju catalog contains original translations of the search, saved trips, results and fares, accessibility text, update log, About, FAQ, Terms, Privacy and Departure Board copy. The translation check compares the search catalog keys, token names and link targets, FAQ IDs and markup, and the number of paragraphs in each legal section.

A fluent Jeju speaker should review the consistency and register of `-암수다`, `-염수다`, `-앗수다`, `-쿠과`, `-우과` and `-마씸`, the use and spelling of `이수다` and `어수다`, and present-day usage across generations. Review how best to express shortlist, transfer, peak fare, through fare, live status, time zone and track in a rail interface. In particular, check whether `찜 목록` and `타는 곳` suit both search results and the board, and distinguish departure platform from track assignment where the feed provides it. A bilingual legal reviewer should compare the governing-law, liability, warranty, acceptable-use, and data handling clauses with the English source before publication.

Research references consulted for orthography, pronunciation, and register

- [제주어왓 dictionary and orthography resources](https://www.jeju.go.kr/jejueo/introduction/plan.htm)
- [Jeju Studies Research Center pronunciation research on the Jeju orthography](https://www.jeju.go.kr/jedu/map/jeju.htm?act=view&seq=87)
- [Jeju Studies Research Center oral transcription conventions](https://www.jeju.go.kr/jedu/map/jeju.htm?act=view&seq=500)
- [National Institute of Korean Language regional variation report and Jeju transcription appendix, 2024](https://www.korean.go.kr/common/download.do?c_file_name=ecbc2e07-fb80-40d5-804b-8254964798d9.pdf&file_path=reportData)
- [O’Grady, Yang and Yang, Jejueo: Korea’s Other Language](https://www.cambridge.org/core/books/abs/cambridge-handbook-of-korean-linguistics/jejueo-koreas-other-language/054E5978B9D9331642DA4FEEB09EB36F)

Dictionary definitions, published example sentences, and academic translation or transcription datasets were excluded because redistribution rights were not verified. Third-party re-encodings of the font were also excluded. The bilingual warning and the greeting test sample came from the implementation request.

## Formatting and platform boundaries

The site uses `ko-KR` for Jeju’s numeric Gregorian calendar, digits and grouping, and AM/PM positioning. The Board’s formatted clock and refresh timestamp use the same calendar conventions. The release log and FAQ share the published numeric refresh date used by the Korean version. Relative days, duration units, the board countdown and result counts use project copy or existing shared units. There is no separate weekday vocabulary used in Jeju’s board date display.

Station names use the existing Hangul proper-name transliterations and English aliases. Search compares lowercase normalized lookup text with the existing station catalog. Its Unicode letter filter retains conjoining jamo, and it neither normalizes the displayed text nor splits syllables into elements. The site has no editable names to export or filename truncation for user text. Timetable CSV downloads contain source data, whose operator labels and schema stay in the publisher’s format.

Browser date pickers, validation UI issued by the browser, operating system dialogs, external feedback and ticketing websites, and social previews from crawlers that do not run JavaScript are controlled outside the application. The departure board’s developer-only seasonal test panel remains English. The hosted site provides no service worker or offline installation cache. Local font files are distributed with the package and use the static host’s ordinary cache policy. Screen-reader pronunciation and whether a voice is available for `jje` depend on the device and voice settings.

## Third-party notices

**Nanum Barun Gothic YetHangul Regular.** Version 1.0.0.2, build 20140917, 1,678,500 bytes. Embedded notice credits NHN Corporation (2014) and FONTRIX Inc. The current distributor is NAVER, whose Nanum notice identifies NAVER and NAVER Cultural Foundation and licenses the font under SIL Open Font License 1.1. The WOFF2 is the byte-for-byte publisher binary. Its GSUB and GPOS tables are present. No conversion, subset, glyph substitution, or name change was made.

- [NAVER’s WOFF2 binary](https://hangeul.pstatic.net/hangeul_static/webfont/NanumBarunGothicYetHangul/NanumBarunGothic-YetHangul.woff2)
- [NAVER’s font catalog and copyright notice](https://hangeul.naver.com/font)
- [NAVER’s Nanum license terms](https://help.naver.com/service/30016/contents/18088?osType=PC&lang=ko)
- [Distributed copyright and OFL text](../assets/locales/OFL-Nanum.txt)
- SHA-256 `5d961cfe95481d3ef3b7f90f8d33695fe13193cee65d3104581397189046c239`

The full Hangul face is used by the Jeju UI. Across languages, a narrower Unicode range requests the same file when historical jamo occur in an editable text field. The face is not preloaded, and shares the original asset URL across both rules. Existing locale typography stays in use for ordinary text. The browser can show fallback text while the font loads or when blocked. No other third-party material or production dependency was added.

## Rendering specimen

`supporting_files/tests/yethangul-preview.html` belongs to the development server and is excluded by the public packager. It compares the system stack and NAVER face, shows code points, compares two font sizes and weights, and includes editable text, a button, and light and dark modes.

Chrome on macOS reported the WOFF2 loaded. Separately, at 48 CSS px, `ᄒᆞᆫ` (U+1112 U+119E U+11AB), `ᄀᆞᇀ`, `ᄋᆢ`, and `ᄃᆞᆲ` each measured 42.82 CSS px, the same advance as modern `한`. Measuring the constituent jamo independently produced 85.63 to 132.34 px. Font loading and shaping are separate assertions in the browser test.

## Verification

- Native macOS Chrome 158 and Firefox 161 loaded the publisher WOFF2 and passed the four separate syllable-width checks. Native macOS WKWebView independently passed the same load and shaping checks.
- Chrome exercised direct links, refresh, URL history, all six pages, real timetable search and shortlist, board preference persistence, session dismissal and focus restoration, and a blocked WOFF2 request. A UTF-8 encode/decode round-trip and session storage preserved the input sequence. Clipboard and OS-level text scaling still need device verification.
- Chromium device profiles covered iPhone, iPad and Pixel widths. These are Chromium layout checks only. Narrow layout was also checked in Firefox. The notice remained in the viewport under 150% CSS zoom. Safari remote automation was disabled, and Xcode required license acceptance before the iOS/iPadOS Simulator could run. Safari, physical mobile devices, and Windows Chrome/Edge remain unchecked.
- The catalog check, the JavaScript non-browser suite, 64 extraction tests, the schedule consistency check, and public packaging passed. Extraction tests used pdfplumber 0.11.8 in a temporary Python 3.9 environment because the published requirement’s pdfminer pin needs a newer runtime. The Chrome browser suite passed except for two LIRR fixture failures also reproduced against the original checkout. They concern the Greenport two-transfer explanation and a missing LIRR_132 to LIRR_211 fixture journey.
