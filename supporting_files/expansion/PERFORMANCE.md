# Local comparison

Chrome, TEST_SAMPLES=3 node supporting_files/tests/rail_performance.browser.js against 127.0.0.1:8765. See before.json and after.json. Three samples per profile, reported p95 is the maximum, not a reliable population estimate. New Haven to Stamford, Nov 30 2026 at 9am, New York Penn board to Stamford. Mobile uses 4x CPU and 625000 bytes/sec, 100 ms latency. Milliseconds.

|Measure|Desktop before|After|Mobile before|After|
|---|---:|---:|---:|---:|
|First search including load|769|760|7457|7507|
|Repeat search|56|27|106|109|
|Board ready|721|687|10601|10723|
|Station switch|9|8|36|37|
|Board refresh|24|18|141|138|

Compact gzip 1,836,892 to 1,855,848 bytes (+1.03%). JSON 44,649,847 to 44,654,001 bytes. 40,933 to 41,018 prepared trips. New builder preparation 51.9 seconds, check 55.3 seconds. Local staged package approximately 908 MiB. Mobile cold start merits partitioning. No isolated measurements of memory, parse, autocomplete, connection-only, empty searches, language switches, initial planner paint or hosted refresh. No pre-change build duration or package measurement.

## Milestone 2

Same three-sample protocol as milestone 1. Compare after.json to mbta-after.json. Desktop and simulated mobile milliseconds, maximum of three.

|Measure|Desktop before|After|Mobile before|After|
|---|---:|---:|---:|---:|
|First search|760|693|7507|7810|
|Repeat|27|26|109|111|
|Board ready|687|667|10723|11297|
|Station switch|8|9|37|45|
|Refresh|18|20|138|148|

Compact schedule 1,855,848 to 1,948,212 bytes (+4.98%). JSON 44,654,001 to 46,159,933 bytes. 41,018 to 41,836 trips. Preparation 52.7 seconds, verification build 59 seconds. Staged 908 to 356 MiB. Direct North Station to Salem 3 ms, mixed New York Penn to Wickford Junction 12.1 ms in English after load. No matching prior trips. No standalone memory, parser, language-switch or hosted CI measurements. Slow-profile cold starts scale with payload. Prioritize partitioning before national expansion.

## Milestone 3

Same three-sample Chrome protocol, p95 equivalent to max. Compare mbta-after.json and pa-de-after.json. Milliseconds.

|Measure|Desktop before|After|Mobile before|After|
|---|---:|---:|---:|---:|
|First search|693|674|7810|7613|
|Repeat|26|27|111|118|
|Board ready|667|681|11297|11453|
|Station switch|9|9|45|41|
|Refresh|20|22|148|143|

1,948,212 to 1,963,626 compressed bytes (+0.79%). 41,836 to 41,875 trips. 358 MiB package, 53.1 s preparation, 59.3 s verification build. Warm English Philadelphia to Harrisburg 4.9 ms and Princeton to Philadelphia 2.9 ms. No separate memory, parse, language timing or hosted CI metrics.

## Milestone 4

Three runs, worst milliseconds from pa-de-after.json and njt-phl-after.json.

|Metric|Desktop before|After|Throttled mobile before|After|
|---|---:|---:|---:|---:|
|First search|674|720|7613|7893|
|Repeat|27|28|118|122|
|Board ready|681|690|11453|11755|
|Station switch|9|8|41|49|
|Refresh|22|20|143|162|

41,875 trips unchanged. JSON grew 4,625 bytes. Gzip 1,963,626 to 1,997,205 bytes (+1.71%) with NJ Transit records in importer order. Package 359 MiB. Preparation 53.6 s and verification under concurrent load 73.6 s. English warm Philadelphia to Atlantic City 2.3 ms, Atlantic City to Harrisburg 1.6 ms. No previous equivalent, isolated memory or hosted timing. Monitor cold loads before the next expansion.

## Milestone 5

Three-run worst timings in milliseconds from njt-phl-after.json and septa-after.json.

|Metric|Desktop before|After|Throttled mobile before|After|
|---|---:|---:|---:|---:|
|First search|720|737|7893|8528|
|Repeat|28|27|122|121|
|Board ready|690|731|11755|12268|
|Station switch|8|9|49|47|
|Refresh|20|31|162|151|

Desktop refresh samples 30.9, 18.8 and 19.4 ms. Cold mobile growth tracks the larger shared payload. Repeat timings remain stable. Revisit geographic data loading before higher-volume expansions. Schedule gzip grew from 1,997,205 to 2,143,032 bytes (+7.3%). Package 359 to 392 MiB. Preparation 53.6 to 53.2 seconds. Warm English West Trenton to Jefferson 6.9 ms and New York Penn to Airport Terminals E & F 18 ms. No equivalent before. Memory, hosted refresh and isolated parsing not measured.

## Milestone 6

Three-run worst milliseconds from septa-after.json and path-after.json. path-before-board-reuse.json records the intermediate unoptimized build.

|Metric|Desktop before|After|Throttled mobile before|After|
|---|---:|---:|---:|---:|
|First search|737|791|8528|8450|
|Repeat|27|31|121|127|
|Board ready|731|851|12268|10010|
|Station switch|9|9|47|44|
|Refresh|31|19|151|146|

47,253 trips. Gzip from 2,143,032 to 2,389,464 bytes (+11.5%). Version check removes the second transfer on a matching board, improving throttled board startup from 13,442 to 10,010 ms. Desktop initial work increased, especially decoding. English warm Newark Penn to WTC 12.5 ms and Trenton to WTC 41.1 ms. No equivalent prior routes. One post-GC CDP JS heap sample on each packaged build, New Haven to Stamford planner 64 to 70 MiB and New York Penn board 63 to 69 MiB. Excludes browser native allocations. Package 392 to 424 MiB, preparation 53.2 to 57.0 s and verification 58.9 s. No hosted refresh timing. Keep monitoring desktop cold loads and memory as coverage expands.

## M7 — 47,255 trips

Three-run maximum, ms. Baseline path-after.json and current mid-atlantic-after.json. First search includes schedule initialization. Mobile simulation uses 4× CPU throttling and 5 Mbps.

|Metric|Desktop M6|Desktop M7|Mobile M6|Mobile M7|
|---|---:|---:|---:|---:|
|First search|791|857|8450|8852|
|Repeat|31|31|127|137|
|Board ready|851|910|10010|10380|
|Station switch|9|9|44|45|
|Refresh|19|20|146|147|

Compressed bytes 2,389,464 to 2,409,288 (+0.83%). Packaged site 424 to 427 MiB. One post-GC JS heap reading per package unchanged at 70 MiB planner and 69 MiB board. Dec 18 warm route calculation medians in ms after one warmup, five samples per package. Philadelphia–Harrisburg 11.8 to 13.5, NJT_124–Philadelphia 6.9 to 7.8, Baltimore–Washington 8.7, NJT_124–Baltimore 2.5. Preparation 88.2 seconds and check 84.7 seconds with other jobs active, not isolated timing. Hosted duration unavailable. Cold startup remains the bottleneck, particularly on throttled mobile. Reassess before larger feeds.

## M8 MARC — 47,427 trips

Three-run maximum, ms. Compare mid-atlantic-after.json and marc-after.json. First search includes initialization. Mobile uses 4× CPU slowdown and 5 Mbps.

|Metric|Desktop M7|Desktop M8|Mobile M7|Mobile M8|
|---|---:|---:|---:|---:|
|First search|857|832|8852|8697|
|Repeat|31|29|137|128|
|Board ready|910|879|10380|10569|
|Station switch|9|9|45|37|
|Refresh|20|20|147|144|

Compressed schedule 2,409,288 to 2,456,700 bytes (+1.97%). Mobile board cold startup remains slow (+189 ms). Post-GC heap in paired local packages 69 to 72 MiB planner and 69 to 70 MiB board. Warm five-run median route calculation in ms for Dec 18, Philadelphia to Harrisburg 13.5 to 13.4 and NJT_124 to Philadelphia 8.0 to 7.9. Odenton to Washington 39.5 and to Philadelphia 38.7. Package 427 to 456 MiB, largely uncompressed CSVs with long service calendars. Preparation 61.9 s, rebuild check 70.9 s, isolated online MARC import 9.9 s. Hosted timing unavailable. Monitor calendar storage and throttled startup ahead of national expansion.

## M9 VRE — 47,501 timetable variants

Maximum of three samples, ms. First search includes schedule initialization. Original M8 and M9 desktop runs had different cold times (832 to 1,035 and board 879 to 1,109). A back-to-back desktop retest with the previous package and current site found similar times for both, suggesting system variability. See vre-desktop-before.json and vre-desktop-after.json. Mobile figures use the original marc-after.json and vre-after.json, at 4× CPU slowdown and 5 Mbps.

|Metric|Desktop M8|Desktop M9|Mobile M8|Mobile M9|
|---|---:|---:|---:|---:|
|First search|1025|1036|8697|9538|
|Repeat|33|34|128|144|
|Board ready|1100|1114|10569|11050|
|Station switch|8|8|37|37|
|Refresh|19|19|144|140|

Compressed schedule 2,456,700 to 2,463,087 bytes (+0.26%). Cold mobile startup remains slow. JS heap after collection in paired packages 71 to 71 MiB planner and 70 to 71 MiB board. Warm five-run median route calculation ms on Dec 18, Philadelphia to Harrisburg 13.5 to 13.2, NJT_124 to Philadelphia 8.3 to 8.0. Broad Run to Washington 6.3 and to Baltimore 7.3. Package 456 to 457 MiB. Preparation 59.0 s, verification 72.0 s and isolated online VRE import 6.1 s. Hosted duration unavailable.

## M10 northern New England

Compare vre-after.json and new-england-after.json. Maximum of three runs in milliseconds. Cold planner includes the first search. Small samples limit precision.

|Profile|First search|Repeat|Board open|Switch|Refresh|
|---|---|---|---|---|---|
|Desktop M9|1035|32|1109|8|20|
|Desktop M10|1021|33|1122|9|25|
|Throttled mobile M9|9538|144|11050|37|140|
|Throttled mobile M10|9457|142|11127|34|148|

Compressed schedule 2,463,087 to 2,468,152 bytes (+0.21%). Package 457 MiB both. JS heap after collection stayed at 72 MiB planner and 71 MiB board. Five warm medians after warmup for December 18 in ms. Philadelphia to Harrisburg 15.3 to 15.6, Princeton to Philadelphia 10.5 to 10.2. Boston North to Portland 1.6 and Lawrence to Portland 0.7. Build 58.3 seconds and check 63.1 seconds. Monitor slow mobile cold starts before expanding nationally.

## M11 national Amtrak

Maximum of three Chrome samples in milliseconds. First search includes schedule initialization. Throttled mobile uses 4× CPU slowdown, 100 ms latency and 625,000 bytes/s. These are local observations, not production percentiles.

|Build|First search|Repeat|Board open|Switch|Refresh|
|---|---:|---:|---:|---:|---:|
|new-england-after desktop|1021|33|1122|9|25|
|new-england-after mobile|9457|142|11127|34|148|
|national-before-board-optimization desktop|805|34|999|11|33|
|national-before-board-optimization mobile|8793|137|11220|49|153|
|national-after desktop|837|35|979|10|23|
|national-after mobile|8808|137|11137|46|176|

Warm paired medians over five searches after one warm-up. Philadelphia to Harrisburg 13.2 to 13.9 ms. Princeton to Philadelphia 7.9 to 6.7 ms. Boston North to Portland 1.2 to 0.6 ms. Lawrence to Portland 0.5 to 0.4 ms. Post-GC JS heap planner 71 to 73 MiB and board 71 to 72 MiB. Compressed schedule 2,468,152 to 2,550,960 bytes. Package 457 to 465 MiB. Build 65.7 seconds, reproducibility check 67 seconds.

The first board run scanned four previous days everywhere. The final build limits that window by station. Confirmed 73:02 service-minute departures at Maricopa in all languages. Retained a single compressed file because the national addition is 82,808 bytes and journeys may cross regions. This still downloads all regions for a local query. Consider separating high-volume commuter schedules if cold starts grow.

## M12 Caltrain
national-after.json to caltrain-after.json. Three samples per profile, p95 is the maximum. Times in ms for first search, repeat, board open, board station selection and refresh respectively. Desktop 837/35/979/10/23 to 859/34/1065/12/25. Throttled mobile 8808/137/11137/46/176 to 8963/160/11492/50/157. Cold mobile startup remains slow. Five warm runs on December 18 journeys measured Philadelphia–Harrisburg 14.7 to 16.4 ms and Princeton–Philadelphia 7.0 to 7.7 ms. San Francisco–Diridon 6.3 ms, San Francisco–Sacramento 8.6 ms and Gilroy–San Francisco 2.6 ms. Post-GC planner/board heaps 72/72 to 73/72 MiB. Schedule gzip 2,550,960 to 2,594,638 bytes. Local package including CSV 465 to 485 MiB.

## M13 Brightline Florida
caltrain-after.json to brightline-after.json. Three samples per profile, p95 equals the maximum. First search, repeat search, board open, selection and refresh in ms. Desktop 859/34/1065/12/25 to 839/33/997/11/23. Throttled mobile 8963/160/11492/50/157 to 8905/139/11223/52/155. Cold mobile loads remain slow. Median of five warm searches after warmup on December 18 journeys in paired local packages: Philadelphia–Harrisburg 14.1 to 13.6 ms, Princeton–Philadelphia 6.5 to 6.3 ms, MiamiCentral–Orlando Airport 13 direct in 0.1 ms. Post-GC heaps planner/board 73/72 to 74/73 MiB. Schedule gzip 2,594,638 to 2,610,608 bytes (+0.62%). Package 486 MiB including CSV.

## Final national audit · 1a14198d482d07f2

Maximum of three local runs in milliseconds. Original before.json vs final-verified.json. final-performance.json was recorded before correcting State Street. Mobile uses 4× CPU slowdown and a constrained connection. Gzip grew from 1,836,892 to 2,611,066 bytes. Package 486 MiB including CSV.

|Metric|Desktop before|Desktop final|Mobile before|Mobile final|
|---|---:|---:|---:|---:|
|firstSearch|769|791|7457|8766|
|repeatSearch|56|34|106|139|
|boardOpen|721|967|10601|11315|
|boardSelect|9|11|36|53|
|boardRefresh|24|32|141|206|

## December 16 mobile optimization

Version db72bf56f9b5ecb4. Compare final-verified.json with mobile-final.json using the same Chrome test, maximum of three runs, 4× CPU throttle, 625,000 bytes/s and 100 ms latency on mobile. First search starts after DOMContentLoaded. Board timing starts at navigation. Mobile-optimized.json records the intermediate build before filtering out inactive trips earlier.

|Metric in ms|Desktop before|Desktop after|Mobile before|Mobile after|
|---|---:|---:|---:|---:|
|First search|791|147|8766|2329|
|Repeat search|34|18|139|84|
|Board open|967|223|11315|2769|
|Station switch|11|7|53|41|
|Board refresh|32|17|206|134|

The new default planner payload is 519,397 bytes, compared with 2,611,066 bytes before the naming changes. The board HTML including the offline timetable fell from 4,223,882 to 915,355 bytes. The full legacy assets remain available for compatibility. No real-device testing.
