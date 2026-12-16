# Initial audit and decisions

- The shared Amtrak ZIP also supplies Shore Line East. The Amtrak configuration filters agency 51, rail type 2, and at least two in-scope stops. Preserve exact stop codes, trip calendars, exceptions, restrictions and times beyond 24 hours. Do not extrapolate seasonal traffic. A later expansion must review trips with just one covered stop.
- Source stops BOS, BBY and BON share a city label. Use code-specific names and terminal headsigns. Boston is an endpoint union only. No transfer edges or fare assumptions were added. Westwood alone already names two stations. Westwood, MA is an alias for RTE.
- A clipped train can still depart the last visible stop. Record continuation in existing trip notes from the actual GTFS terminal. The board respects pickup restrictions, deduplicates agency/train/time, uses Eastern civil dates and a rolling day, refreshes the schedule every five minutes and rerenders each minute. Unattended and standalone modes retain embedded Old Saybrook and compact full-network data. Amtrak is scheduled only. Live MTA data and operator fare logic remain separate.
- The planner indexes trips by station and keeps existing one-transfer minimums, date window, route sorting, shortlist and fare links. Retain Eastern-time rules here. Before national work separate departure window from elapsed trip duration and use dated absolute times with per-station zones, DST and international calendars.
- Daily 07:00 UTC refresh-and-publish imports, validates, updates oldest successful freshness, hashes compact data, builds embedded board, tests and packages static Pages output. No release here. Keep current last-good data if imports fail. The current workflow gates the entire publication. Isolate operator failures and use atomic validated manifest swaps before broader rollout.
- Local package includes historical source CSVs (~625 MiB directory). Trim to active linked exports before further major growth. Use a small versioned station catalog plus compressed trip shards indexed by origin and destination for one-transfer joins. Board needs only the selected station's trips. Preserve common trip IDs across shards. Evaluate workers for parsing and cache by content hash before remote regional expansion. Avoid copying the entire national dataset into board HTML. PATH density and any default changes require separate review.

## Milestone 2

Stream only MBTA commuter rail stop times, normalize by parent, exclude canonical templates, other modes, CapeFLYER (separate agency), replacement buses and employee-only River Works. Official parent IDs survive platform changes. Require all regular lines and nine Amtrak connections. Boston terminals remain separate. Same-station interchange list includes shared facilities and diverging branches. Existing minimums apply. Read both bare and prefixed restriction fields. Independently compare compact data to the ZIP in CI.

Only export the seven timetable files linked by the current metadata during packaging. Older downloadable filenames will not be in future builds. Keep historical files in the repository. On the next operator addition, update both refresh validators, tests and packaging if filenames change. The static board cannot rely on direct cross-origin access to the MBTA realtime feed. Revisit with a supported hosted integration.

## Milestone 3

Preserve HAR for Harrison and map Amtrak HAR to AMT_HAR. Legacy Wilmington board slug remains Massachusetts. Wilmington-amtrak selects Delaware. Keep North Philadelphia separate from PHL. Use PHL for a future shared interchange only after approval. Collapse Chicago-bound 49 and 449 only for matching destinations, times and remaining stops on the board. Retain both eastbound destinations.

## Milestone 4

NJ Transit rail stop 1 (95001, 39.956565, -75.182327) shares Amtrak PHL. The existing PHL alias, transfer list and URL remain valid. Mapping the canonical destination also replaces the abbreviated feed headsign. ATLC direction 0 goes west toward Philadelphia, so reverse the general NJ Transit direction filter only for this line. Keep fares unavailable where a verified quote is absent.

## Milestone 5

Download the SEPTA distribution into a temporary folder and retain only google_rail.zip. Map ten shared facilities, using separate IDs for the two North Philadelphia stops supplied by SEPTA. Add shared stations and branch junctions to the existing one-transfer model. Preserve the existing physical terminal choices and URL slugs. Do not connect Trenton and West Trenton by proximity.

Only combine sections sharing an explicit type 4 in-seat transfer at Suburban, train number, service ID, time and direction. Keep the first line in service and the onward line in route. Select the applicable line on either side of Suburban, show both on through journeys and preserve them in saved trips. The board uses each departure's section. Shared numbers alone cannot authorize a join. No inferred fares or realtime. Review license terms before commercial changes.

## Milestone 6

Allow route type 1 only for the dedicated PATH source. Its numeric platform records omit parent links. Match source names to stable place codes and re-use NWK and NJT_63. Map Harrison, NJ separately and retain HAR for Metro-North. Do not treat Herald Square as New York Penn. Keep minimum transfer rules and the original one-change limit. Use final stops for destinations because the same route headsign appears in both directions.

PATH has no public train numbers in this feed. Keep train_number blank, use GTFS trip IDs for run and shortlist identity, and deduplicate board departures by route, direction and minute. Leave route names and the PATH brand intact, localizing the via-Hoboken note. Keep defaults and chronological ordering. Preserve the existing minute-level presentation for sub-minute timestamps. A separate operator filter needs user approval.

The standalone board already contains all trips. A 16-byte SHA-256 prefix in assets/schedule/version.txt is derived from the same uncompressed JSON as the planner. Request the marker without caching on startup and every refresh. If equal, decode the embedded copy once. If new or unavailable, request the normal hosted data with existing conditional requests and standalone fallback. Keep file URLs independent of the host. Build and package the marker together with the schedule.

## M6 correction and M7

User selected Option 1. Board settings at Hoboken and Newark Penn start with all railroads. Save per station. Filtered links carry railroad, and a bare link uses local preference. Preserve Grand Central's existing key. No schedule or planner filtering.

Use the November repository Amtrak source to keep existing release dates consistent. The December 15 download returned the same regional rail station list. Exclude buses and later regions. Use AMT_DAN to protect Danbury. No transfers between separate Richmond stations. The two Lorton records are retained in the board dataset. Only the outbound Auto Train can depart. Until Sanford is added, omit Lorton from both initial and loaded planner options. Revisit the one-stop exceptions in gtfs_importer.py and index.html at national expansion.

## M8 MARC

Use Maryland MTA's dedicated rail feed. Collapse directional platforms by reviewed name and retain static trip IDs and source line assignments, including Brunswick train 830 to Camden. Assign eight physical Amtrak IDs to MARC. No automatic transfers between Baltimore terminals. Retain combined board listings. No fare, real-time or platform estimates. Normalize the Train prefix to keep numbers consistent with other operators.

For December 24, 25 and 31, 2026 only, use the official holiday schedule to supply missing exceptions when the archive provides none for that day. Retain native exceptions when present. Skip service IDs without any enabled day. Review the override after December. Source freshness stays at the oldest successful import across all ten products.

## M9 VRE

Use the linked Virginia Railway Express GTFS archive. Resolve child records using parent_station rather than platform labels. Retain actual terminals, including trains that start or end at Alexandria. Keep shared facilities on stable IDs. Lorton VRE is separate from Lorton Auto Train. Combined board listings remain chronological.

December 15 archive extends the old weekday pattern past the January service change. For this pre-change feed split the Regular calendar at January 4, retain exceptions, suspend six services and apply the published new timings. Use distinct dated IDs so variants cannot collapse. The supplemental period ends by March 15, 2027. Review when VRE replaces the feed. Do not infer Metro transfers, fares or live tracks. See milestones/09.md for source links.

## M10 Northern New England

Keep the November 18 Amtrak GTFS archive for consistent comparisons. All 3,520 dated calls at the new stations matched the December 15 download for December 15 through January 15 inclusive. Exclude bus stops. Count ORB only when scheduled. See https://amtrakdowneaster.com/stations/old-orchard-beach/ and https://www.amtrak.com/stations/orb for seasonal service.

Keep BRA for Branford and POR for Port Chester. Namespace Brattleboro and Portland as AMT_BRA and AMT_POR. Retain separate Burlington and Essex Junction stations. Allow same-station connections at shared hubs including Woburn, Haverhill, Springfield and Hartford.

## M11 national Amtrak

Use AMT_ for all new IDs. Merge LAK and LKL. Keep Vancouver WA and BC separate, as well as Portland ME and OR, each Burbank station, Niagara Falls NY and ON, and both Lorton facilities. Mt Pleasant on Metro-North keeps its old URL. Auto Train is now available at both endpoints. No new shared physical stations with other operators.

Anchor Leave after to the departure station and Arrive by to the arrival station. Preserve 23h59 as the search window and a single change with a three-hour maximum wait. Use a conservative one-hour minimum in Chicago and before a train to Vancouver BC. These are planner assumptions. Use calendar dates beyond midnight and the Eastern agency axis for connections. Apply IANA time zones separately at each endpoint. The board calculates the necessary service dates from the selected station’s departures, with one extra day for late trains. Verify the December VAN time correction and BC seasonal handling at the next schedule change.

Keep the shared November archive locally. Imported the December archive separately and checked all 26,115 calls for nonmonotonic and unexpected overnight gaps. No hosted publish or device installation performed.

## M12 Caltrain
Use CAL_ IDs except existing AMT_SJC and AMT_SCC. Keep Santa Clara Great America separate. Qualify Belmont, Broadway, College Park, Hillsdale, Lawrence, Mountain View and San Antonio with CA. Use Pacific source times and add 180 minutes in the compiled Eastern timeline. Allow the three-minute Diridon transfer only for same-direction Caltrain South County connections per transfers.txt. Move only the two MLK exceptions labeled for January 27, 2027 to January 18 per [holiday schedule](https://www.caltrain.com/media/38107). January 27 retains 112 trains. Recheck on feed replacement.

## M13 Brightline Florida
Use BL_ IDs for all six stations. MiamiCentral, Fort Lauderdale, West Palm Beach and Orlando International Airport are separate facilities from Amtrak. Preserve existing Amtrak names and deep links. Qualify the new names and support MCO and Miami Central aliases. No implied cross-town transfers. Determine direction by physical stop order because this feed omits direction_id. Use actual terminal names instead of headsign codes. Count the one active Mainline route once across eight stopping patterns. No unserved destinations or empty calendar records.

## National audit
Use NHV and STS before matching identical Shore Line East public names. Keep historical event rows searchable. Separate remaining service from all stored records in the national inventory. Use physical IDs rather than counting each operator at interchanges.

## December 16 · Florida and mobile
Use the shared station qualifier map for Amtrak Fort Lauderdale and West Palm Beach. Keep MiamiCentral and Orlando International Airport distinct by name and preserve earlier board links. Pack shared patterns, stop times, notes and calendars into one versioned transport. A single timetable retains every cross-operator search, transfer and standalone station without per-region fetches. Both browser decoders are generated by build_search_schedule.js from pack_schedule.js. The builder checks every reconstructed field against the CSV-derived trips. Decoded repeated stop lists are shared and must remain read-only.
