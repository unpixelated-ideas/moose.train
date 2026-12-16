Milestone 1 in progress. Baseline fc77f61 plus existing local locale/footer edits. Desktop and mobile baseline captured. Official Dec 14 ZIP checked against Nov 18 repository input, 14 additional codes. No later work authorized.

Testing. Importer, both selectors, translations, build, 64 Python cases, schedule check, offline package and UI checks completed. Westwood disambiguated. LIRR tests passed on an in-range Monday. Final preview verification pending.

Current status — Awaiting review. Planner, board, agency scope and all seven locales implemented. 64 Python tests and 43 JS test files passed across runs including corrections. Both previews verified. No deployment or device installation. See RESUME.md for the approval gate and limitations. Milestones 2–13 not started.
Milestone 1 approved. Milestone 2 in progress. MBTA winter schedule acquired from https://cdn.mbta.com/MBTA_GTFS.zip. Region-wide rail only. No publication or milestone 3 authorized.

M2 testing. 818 trains / 9,227 calls / 142 stations, nine shared. All seven imports validated. Built c43ce4cb0619cda2. Localized names, board and flag-stop notes added. Added explicit transfers after testing NYP to Wickford Junction. Recheck mixed journeys before review.

Rebuilt d4262bc8e268b7d6 after fixing bare pickup/drop-off metadata parsing. All 9,227 compiled MBTA calls verified by verify_mbta.py. New York Penn to Wickford Junction and Boston North to Salem work in seven languages. All seven published downloads checked. Final browser and performance reruns pending.

Milestone 1 approved. Milestone 2 awaiting review. Both product integrations, localization, validation, local previews and performance checks complete. 65 Python tests and 44 JS files passed. See milestones/02.md for scheduled-only scope and unverified items. Milestones 3–13 not started. No publish or push authorization.
Milestone 2 approved. Milestone 3 in progress. Both Nov 18 repository and Dec 14 official Amtrak ZIPs contain 26 new public codes. Protect HAR Harrison and Wilmington MA. No NJ Transit expansion or release authorized.

M3 testing. Local 8b071a454b787226 contains 41,875 trips. All 3,184 PA/DE events verified against the source ZIP, with train numbers, service and route IDs, extended clock times and restrictions. Recheck Chicago-bound combined section and existing Wilmington slug.

M1 and M2 approved. M3 planner, board, localization, integration and regression checks passed. 606 stations, 64 service pairs. See milestones/03.md. M4–13 not started.
M3 approved. M4 in progress. NJ Transit rail_data.zip stop 1 (95001) maps to existing PHL. Reviewing full rail feed and previous build.
M4 testing. Shared PHL enabled, direction corrected for ATLC. Preserved all 43,024 NJ Transit rows by station, train, departure and calendar. Added 98 PHL calls. Reconciled 882/882 calls. e2300b5bc789cec6.

M1–3 approved. M4 awaiting review. Planner, board, localization, tests, local packaging, performance and both in-app previews complete. 65 Python cases and 46 JS files passed including language_url under Chrome. Prior audits passed. See milestones/04.md. M5–13 not authorized.
M4 approved. M5 in progress. Official SEPTA public archive obtained. Rail only, 13 lines, 156 stops, 518 pairs at Suburban.
M5 importer and synthetic tests complete. Joined trains require explicit type 4 continuations. License response pending. Active preview retained on M4. See RESUME.md.
M5 license accepted explicitly by user. Staged eight-feed pipeline restored.
M5 testing. Compiled 5f33d779172838e1. 752 IDs, 77 operator/line pairs. Reconciled 19660 calls, 518 type 4 continuations and 156 stations. Hangul and Chinese coverage verified.

M1–4 approved. M5 awaiting review. Both products, seven languages, through services, 69 Python cases, 47 JS files, prior and current audits, build parity, packaging, previews and performance complete. Legacy URL and station selection corrections verified. See milestones/05.md. No approval for M6 or publication.
M5 approved. M6 in progress. Official PATH_GTFS.zip acquired Dec 15. 13 stations, 5 patterns and 2 shared stations. No public train numbers.
M6 testing. 57a47bc745b1b4c1 compiled. All 4,551 PATH trips and 29,411 stops matched GTFS. Seven languages passed. Hoboken can show eight PATH departures together. Optional selector proposed, no changes to defaults.

M6 performance check identified a redundant schedule download. Added version.txt and matched embedded snapshot reuse with external fallback. Local package 424 MiB. 72 Python cases passed including new PATH scope and identity tests. Browser previews verified. Final benchmark and refresh tests pending.

M1–5 approved. M6 awaiting review. All seven languages, both products, 72 Python tests and 49 JS files passed. Performance, portable fallback, package and in-app previews verified. See milestones/06.md. Optional shared-board selector remains unapproved. M7–13 not started.
M6 correction authorized and implemented. Testing independent board filters. M7 authorized next. Stop before MARC.
M6 filter tests passed. M7 importer, UI labels, schedule and audit added. Verification and previews pending.

M6 approved and Option 1 complete. M7 Testing. Version 20956a718e0aa0b4. 3,238 new records matched in 38 stations. Auto Train board-only exception verified. Python suite and multilingual M7 browser tests passed. Finish regression checks, benchmarks and both in-app previews.
M7 Awaiting review. Local previews, refresh validation, packaging, all audits, 72 Python tests and 51 JS files passed across runs. Performance recorded. No publication. Pause before M8 MARC.
M7 approved. M8 MARC in progress. Feed and station reconciliation underway. Stop before M9.
M8 Testing. Version 21a0ab4e24298047. MARC added to both products. All 42 stations and 1,623 events reconciled. Seven languages passed. Local previews verified at Odenton. Finish full regression and performance runs.

M8 Awaiting review. 76 Python cases, 52 JS files, eight source audits, schedule consistency and local packaging passed. Benchmarks and recovery records saved. Both previews verified. No publication. Wait for explicit approval before M9 Virginia Railway Express.
M8 approved. M9 VRE in progress. Review official data, stop before M10.

M9 Testing. Version dfb0008ea0007bb4. Both VRE lines, all 19 stations, January timetable changes, automated refresh and localized previews implemented. 80 Python cases and VRE Chrome tests passed. Complete remaining regression checks and performance report. Stop before M10.
M9 Awaiting review. 80 Python tests, 53 JS files across runs, nine audits, eleven product checks, local rebuild and packaging passed. MARC shared board test updated for third operator. Performance comparison and previews complete. Wait for explicit approval before M10. Nothing published.
M9 approved. M10 New England Amtrak in progress. Stop before M11.

M10 Testing. Build 605510c269f4cb59. All 742 new calls matched. New England browser tests, 82 Python tests, ten audits, eleven products and rebuild passed. Finish regression and timing report before review.
M10 awaiting review. 870 physical stations, 869 planner, 870 board. All 54 JS files passed across runs. Seasonal insertion and removal, seven languages, both previews, package and performance checks complete. No deployment. Wait for explicit approval before M11.
M10 approved. M11 in progress. Feed uses Eastern minutes beyond 72 hours. Anchor searches at local departure or arrival, retain long journeys, handle DST with IANA zones, merge VIA Ontario by date. Stop before M12.
M11 testing. 84 Python cases and 55 JS files across runs, 11 audits, local package, both live previews and dated Vancouver correction passed. PA/DE check updated for Chicago Union Station and passed on rerun.

M11 complete locally, cd87f60b028a742f. Board time range optimized and 73:02 trip checked. All 1,243 physical stations available on both surfaces. Preview and benchmark checks complete. Wait for M12 approval. No push or deployment.
M11 approved. M12 Caltrain in progress. Stop before M13.
M12 Testing. Compiled 032352e18ed3c1be. Caltrain ZIP downloaded twice, all 5,414 calls and 257 trip calendars reconciled, 86 Python cases and seven-language Chrome checks passed. Timed Diridon transfer, local midnight, holiday correction and conditional Stanford inclusion verified. Finish regression and performance before review.

M12 complete locally, awaiting review. All 86 Python tests, 55 JS files plus Caltrain browser checks across runs, 12 feed audits, package, final schedule --check and previews passed. Updated board URL test fixture and repeated schedule check after refresh label edit. No deployment. Pause before M13.

M12 approved. M13 Awaiting review. Both surfaces, seven languages, automated refresh, inventory, package, previews, performance and final schedule check complete locally. 89 Python tests, 30 JS tests and seven browser suites passed across runs. National Amtrak browser test initially reported MooseIrish undefined, passed on isolated rerun. All 1,271 existing compiled station and service entries unchanged. Final national audit awaits authorization.

M13 approved. National audit complete locally on December 15, 2026. Version 1a14198d482d07f2 corrected Shore Line East State Street. 90 Python tests, 14 source verification scripts across runs, 8 focused JS checks, 7-language inventory, language URL and board version checks, schedule --check and package passed. See FINAL_AUDIT.md. No production deployment.

December 16. Florida labels and mobile optimization complete locally. All four simulated mobile targets met. Schedule --check and local package passed. Verified 90 Python cases, 30 JS unit files, Florida links, both operator audits, compact loading, standalone fallback, shortlist, all 1,277 station IDs in seven languages, board refresh and language URL checks. Irish asset request missing in one local Brightline run, passed on rerun. No deployment.
