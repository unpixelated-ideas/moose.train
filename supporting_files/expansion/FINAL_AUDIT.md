# National coverage review · December 15, 2026

Local schedule 1a14198d482d07f2 contains 48,438 trip variants. The 12 operators cover 1,277 distinct station IDs and 119 named services. Of those, 1,276 stations and 117 services have at least one call on or after December 15 in these calendars. Counts exclude the two city search groups, repeated platforms, nonpublic stops and nonrail routes outside the approved scope. Port Jervis and Pascack Valley count under NJ Transit. CTrail has two products. See [all services and shared locations](NATIONAL_INVENTORY.md) and [station inventory](STATION_COVERAGE.md).

## What changed

The shared Amtrak source labels NHV and STS as New Haven. Shore Line East had assigned both to NHV. The importer now uses source IDs for both facilities. All 701 calls on 84 train variants survive compilation, up from 625. State Street gains 76 calls. It already appeared under other operators. Train 3604 on December 19 leaves Union Station at 9:13 am and State Street at 9:15 am. Both times passed browser tests in both interfaces in all seven languages.

## Exceptions and release considerations

- Meadowlands Sports Complex remains selectable for historical schedules. Its last local service was September 20. Foxboro Event Service ended December 10 in this snapshot. Foxboro still has Franklin/Foxboro trains.
- Belmont Park has no scheduled calls in the local LIRR snapshot. Stanford Stadium only appears with published event stops. No Berkshire Flyer or Old Orchard Beach service was identified in the local Amtrak schedule. Check future seasonal feeds before advertising those services.
- LIRR Hillside Facility, Metro-North Highbridge Yard and Springdale MW Facility, and Amtrak’s border checkpoint are intentionally excluded. Amtrak Auto Train has special vehicle requirements. A schedule result does not establish a ticket or connection guarantee.
- Six original feed products were imported November 18 and seven on December 15. PATH ends January 1, 2027. Refresh and revalidate before release. This report reconciles the saved operator feeds, not a live census of every operating train.
- All 60 shared IDs and 19 repeated names are listed in the inventory. The two virtual groups are planner-only. All 1,277 physical IDs resolve from their picker labels in seven languages, and the board has 1,277 distinct station slugs. Korean and Jeju share Hangul names. Chinese uses localized names. English, French, Irish and Spanish retain official names. These are automated coverage checks. Native-speaker review and physical PWA installation remain unverified.
- Realtime and fare coverage varies by operator. No new live feeds, fares, through-ticketing or transfer guarantees were added.

## Reproduction

From the repository root, run the verify scripts under supporting_files/expansion, then run audit_inventory.py with 2026-12-15 as the date argument. The original commuter-feed check compares trip IDs and per-trip call counts after exclusions. Other operator checks cover the individual milestones. Run supporting_files/tests/national_inventory.browser.js with Node and Chrome against the local server on port 8765. The December 19 train fixture is specific to this snapshot. See PERFORMANCE.md for benchmark conditions.
