# Codex prompt — moose.train national rail expansion

## 1. Project objective

I want to expand moose.train from its existing regional footprint into a comprehensive passenger rail search and departure information platform covering the United States and applicable international Amtrak destinations.

This expansion must be implemented incrementally, without compromising the existing functionality, reliability, performance or visual design of the product.

There are three equally important requirements throughout this project:

- **Journey Planner:** Every newly supported railroad must be fully integrated into the journey search experience.
- **Departure Board:** Every newly supported railroad must be fully integrated into the Departure Board experience.
- **Localization:** Every expansion must accommodate all existing language options and respect users' saved language preferences.

A milestone is incomplete if any of these three requirements has been neglected.

Preserve the existing design philosophy of moose.train. Prioritize functionality, clarity, responsiveness and ease of use. Maintain the polished, understated visual aesthetic of the existing product.

Avoid unrelated redesigns.

## 2. Expansion sequence

Complete the following milestones in the specified order.

Each numbered milestone constitutes an independent implementation and approval checkpoint.

| Milestone | Railroad                 | Geographic scope                                                           |
| --------- | ------------------------ | -------------------------------------------------------------------------- |
| 1         | Amtrak                   | Remaining Massachusetts and Rhode Island coverage                          |
| 2         | MBTA Commuter Rail       | Entire network                                                             |
| 3         | Amtrak                   | Remaining Pennsylvania and Delaware coverage                               |
| 4         | NJ Transit               | Remaining Philadelphia coverage                                            |
| 5         | SEPTA Regional Rail      | Entire network, including West Trenton and Delaware                        |
| 6         | PATH                     | Entire network                                                             |
| 7         | Amtrak                   | Maryland, Washington D.C., Virginia and West Virginia                      |
| 8         | MARC                     | Entire network                                                             |
| 9         | Virginia Railway Express | Entire network                                                             |
| 10        | Amtrak                   | Remaining New England coverage, including Vermont, New Hampshire and Maine |
| 11        | Amtrak                   | Remaining national network, including Canadian destinations                |
| 12        | Caltrain                 | Entire network                                                             |
| 13        | Brightline Florida       | Entire operating passenger rail network                                    |

For each milestone:

- Include all applicable passenger rail lines, branches and stations.
- Include regularly scheduled and applicable seasonal passenger services.
- Include existing services that extend beyond their currently supported geographic boundaries.
- Confirm coverage against authoritative operator data.
- Account for shared stations and overlapping services.
- Preserve existing coverage.

Exclude unrelated bus, subway, streetcar, light rail, ferry and replacement bus services unless explicitly authorized. PATH is an intentional exception.

Treat Brightline Florida as an independent operator. Exclude proposed stations and future services until they enter scheduled passenger operation.

## 3. Mandatory approval checkpoints

**Complete only one numbered milestone at a time.**

After completing each milestone:

1. Finish implementation across both the Journey Planner and Departure Board.
2. Complete localization for every supported language.
3. Run all relevant automated tests.
4. Conduct functional and visual verification.
5. Complete performance benchmarking.
6. Update all persistent progress documentation.
7. Generate functioning local previews of both the Journey Planner and Departure Board inside the ChatGPT browser.
8. Present a completion report.
9. Stop and wait for my explicit authorization to continue.

Do not automatically proceed to the next milestone, even if there is sufficient time or usage capacity remaining.

Do not combine multiple milestones into a single implementation.

If I request corrections, complete those corrections within the current milestone before proceeding.

When I explicitly authorize the next milestone, resume from the documented checkpoint.

## 4. Initial technical audit

Before implementing Milestone 1, conduct a comprehensive audit of the existing project.

Examine:

- GTFS ingestion architecture
- Station identifiers and normalization
- Geographic restrictions
- Schedule generation and compression
- Journey search algorithms
- Transfer calculations
- Departure Board architecture
- Departure Board refresh behavior
- Fare calculations
- Real-time integrations
- Language selection and persistence
- Translation architecture
- Station name localization
- URL parameters and shared links
- PWA functionality
- GitHub Actions workflows
- Automated schedule refreshes
- GitHub Pages deployment constraints
- Existing automated tests
- Current performance characteristics

Establish a reproducible baseline for the existing product before introducing new coverage.

Identify architectural improvements necessary to accommodate the entire expansion without repeatedly rebuilding the same infrastructure.

You may implement foundational infrastructure necessary for Milestone 1 that will support subsequent milestones. Do not prematurely implement subsequent railroad integrations.

The initial audit and foundational work are included within Milestone 1.

## 5. Usage-limit resilience and persistent progress

This project will likely span multiple five-hour ChatGPT usage windows and potentially multiple conversations.

**Do not rely on conversation history as the sole record of implementation progress.**

Create and maintain persistent documentation within the project repository.

Use an appropriate structure such as:

```
supporting_files/expansion/
    EXPANSION_PLAN.md
    PROGRESS.md
    RESUME.md
    DECISIONS.md
    PERFORMANCE.md
    STATION_COVERAGE.md
    LOCALIZATION.md
    milestones/
```

### EXPANSION_PLAN.md

Maintain:

- The complete approved expansion sequence
- Scope of each milestone
- Overall acceptance criteria
- Dependencies between milestones
- Mandatory approval requirements
- Original project objectives

### PROGRESS.md

Maintain:

- Current milestone
- Current implementation status
- Completed milestones
- Completed subtasks
- Outstanding subtasks
- Known issues
- Tests completed
- Tests still required
- Journey Planner implementation status
- Departure Board implementation status
- Localization implementation status
- Approval status

Use consistent milestone statuses:

- Not started
- In progress
- Blocked
- Testing
- Awaiting review
- Approved
- Complete

### RESUME.md

Maintain a concise, immediately actionable handoff document containing:

- The active milestone
- The last successfully completed step
- The exact next step
- Files modified
- Relevant commands
- Current test results
- Outstanding technical problems
- Temporary workarounds
- Remaining Journey Planner work
- Remaining Departure Board work
- Remaining localization work
- Whether I have authorized the next milestone

Someone opening a completely new Codex conversation should be able to resume the project accurately using this document and the referenced project files.

### DECISIONS.md

Record significant architectural decisions, their rationale, dependencies and trade-offs.

Avoid unnecessarily revisiting previously settled decisions in subsequent sessions.

### PERFORMANCE.md

Record baseline measurements and comparable performance measurements following each milestone.

Track the Journey Planner and Departure Board independently.

### STATION_COVERAGE.md

Maintain an inventory of:

- Supported operators
- Supported routes
- Physical stations
- Shared stations
- Newly introduced stations
- Duplicate station names
- Geographic coverage
- Journey Planner availability
- Departure Board availability
- Remaining coverage gaps

### LOCALIZATION.md

Maintain an inventory of:

- All supported languages
- Publicly available language options
- Hidden language options
- Translation conventions
- Station naming conventions
- Missing translations
- Language preference behavior
- Localization test results
- Outstanding localization work

### Individual milestone documentation

Create a separate implementation record for each milestone containing its detailed scope, authoritative data sources, test cases, results and outstanding issues.

## 6. Checkpoint frequency and interruption recovery

Update progress documentation throughout implementation.

Do not wait until an entire milestone is complete to record progress.

Checkpoint after meaningful subtasks, including:

- Data source discovery
- Successful feed acquisition
- Importer changes
- Station mapping
- Schedule generation
- Journey Planner integration
- Departure Board integration
- Translation additions
- Language preference verification
- Major architectural changes
- Test execution
- Bug fixes
- Performance verification

Structure implementation so that interrupted operations can be safely resumed or rerun without duplicating data or corrupting schedules.

Where practical:

- Make import scripts idempotent.
- Preserve previously working schedules until replacements pass validation.
- Use temporary files and atomic replacement for generated datasets.
- Maintain recoverable intermediate outputs.
- Avoid leaving the product in a partially broken state.
- Preserve unrelated existing changes in the working directory.
- Maintain checkpoints that survive a new conversation or usage-window reset.

Do not assume you will receive advance warning before reaching a usage limit.

At the beginning of every resumed session:

1. Read the expansion documentation.
2. Inspect the actual repository and working tree.
3. Reconcile the documented state against the implementation.
4. Verify the most recent successful checkpoint.
5. Resume the authorized milestone from the first incomplete task.

If the previous milestone is awaiting my review, remain paused until I authorize further implementation.

## 7. Data sources and schedule accuracy

Prefer official operator-provided GTFS feeds, GTFS-Realtime feeds, APIs and published schedules.

For each new operator:

- Identify authoritative data sources.
- Verify accessibility and update frequency.
- Confirm applicable usage and attribution requirements.
- Integrate data acquisition into the existing automated refresh process.
- Validate station, route, trip and service-calendar information.
- Account for weekday, weekend and holiday schedules.
- Support schedule exceptions and seasonal services.
- Validate pickup and drop-off restrictions.
- Handle overnight and after-midnight service correctly.
- Preserve accurate train numbers.
- Display passenger-facing line and service names.
- Maintain accurate schedule freshness indicators.

Do not fabricate schedules, fares, real-time information, platform assignments or station connections.

If an official data source is unavailable or requires credentials, document the limitation and investigate legitimate alternatives.

## 8. Station handling and duplicate names

Continue using the existing moose.train approach to station identification and disambiguation.

Before integrating each milestone, identify all newly introduced station-name conflicts with:

- Existing stations
- Other newly introduced stations
- Stations operated by multiple railroads
- Stations in different cities or states
- Existing combined station selections
- Localized station names

Apply a consistent, scalable rule throughout the product.

In particular:

- Stations with identical names in different locations must remain distinguishable.
- A single physical station served by multiple operators should generally appear as one selectable station.
- Separate facilities with similar names must not be incorrectly merged.
- Existing station URLs and identifiers must remain functional.
- Search aliases should reflect common passenger terminology.
- Combined city selections should be introduced where they provide genuine passenger value.
- Combined selections must not create fictitious walking connections or transfers.
- Geographic disambiguation must remain understandable in every supported language.

Verify station identity using official sources and geographical information.

The Journey Planner and Departure Board must use consistent station identities and passenger-facing naming conventions.

## 9. Journey Planner requirements

Integrate every new railroad into the existing Journey Planner using the same principles as the current operators.

Users should be able to compare applicable journeys across multiple operators in a single search.

Preserve:

- Station autocomplete
- Origin and destination selection
- Origin and destination reversal
- Date and time selection
- Existing search-window controls
- Direct journey identification
- Connecting journeys
- Existing transfer limitations
- Minimum transfer requirements
- Chronological accuracy
- Next-day indicators
- Shortlisting
- Journey comparisons
- Journey sorting
- Fare display conventions
- Service identification
- Existing filters
- Shareable URLs
- Saved preferences
- Localized interface behavior

Do not introduce impossible transfers.

Two stations being located in the same city does not automatically make them a valid interchange.

Before implementing nationwide Amtrak coverage, explicitly evaluate the existing assumptions concerning:

- The 24-hour search window
- Journeys lasting multiple days
- Time-zone changes
- Daylight saving time
- Departure and arrival date differences
- International destinations

Distinguish between a user's departure search window and the total duration of a journey.

Preserve existing behavior for shorter regional journeys.

## 10. Departure Board requirements

**The Departure Board is a core product feature and must receive equal implementation and testing attention throughout this expansion.**

Every applicable newly introduced station must be available in the Departure Board during the same milestone in which it becomes available in the Journey Planner.

Do not defer Departure Board implementation to a subsequent milestone.

### Station selection

Ensure that all new stations:

- Appear in the Departure Board station selector.
- Support autocomplete and existing search aliases.
- Respect existing station disambiguation rules.
- Display correctly in every supported language.
- Have stable, shareable station identifiers.
- Remain selectable following a page refresh.

### Departure information

Verify accurate presentation of:

- Upcoming departures
- Train numbers
- Passenger-facing railroad names
- Individual route and line names
- Destinations
- Scheduled departure times
- Estimated departure times, where available
- Delays and cancellations, where available
- Platform and track information, where available
- Overnight departures
- Next-day departures
- Local station time
- Shared stations with multiple operators

Preserve the distinction between scheduled information and real-time information.

Do not imply that scheduled information is live.

### Existing customization

Preserve all existing Departure Board functionality, including:

- Board settings
- Appearance preferences
- Light and dark modes
- Display configuration
- Existing default settings
- Existing departure-count behavior
- Station preferences
- Language preferences
- Automatic refresh behavior
- Full-screen functionality, where available
- Shareable URLs
- PWA functionality

Do not change existing defaults without my authorization.

### Shared stations

Where multiple operators serve the same physical station, ensure the Departure Board properly accommodates applicable departures from every supported operator.

Pay particular attention to stations such as:

- Boston South Station
- Boston Back Bay
- Providence
- Philadelphia 30th Street
- Trenton
- Newark Penn
- Hoboken
- Washington Union Station
- Baltimore Penn Station
- San Jose Diridon

Ensure that shared services, codeshares or overlapping source feeds do not create duplicate departure listings.

### High-frequency services

Evaluate how high-frequency services such as PATH affect the Departure Board.

Ensure that high-frequency traffic does not unintentionally make the board unusable or obscure other operators.

If accommodating high-frequency services requires a significant change to the current display or filtering behavior, present the proposed change for my approval before introducing it.

### Departure Board-only usage

Remember that some users may exclusively use the Departure Board without ever opening the Journey Planner.

The Departure Board must work independently when:

- Accessed directly through a URL
- Opened from a bookmark
- Installed as a PWA
- Opened on an unattended display
- Refreshed automatically
- Opened after a schedule update
- Opened with a language preference already specified

Do not introduce dependencies that require users to visit the Journey Planner first.

## 11. Language support and user preferences

**Every milestone must support all existing language options from the moment it is completed.**

Begin by auditing the actual repository to establish the complete inventory of supported languages, including hidden, experimental or URL-accessible language options.

This currently includes, where implemented:

- English
- Korean
- Spanish
- French
- Chinese
- Irish
- Jeju

The repository's actual language inventory is authoritative. Accommodate any additional existing languages.

### Translation coverage

Ensure that all newly introduced user-facing content follows the existing translation architecture.

This includes:

- Station names
- Station search aliases
- Geographic disambiguation
- Railroad names
- Service and route names
- Destinations
- Transfer instructions
- Fare descriptions
- Departure information
- Delay and cancellation messages
- Error messages
- Empty states
- Schedule freshness indicators
- Settings
- Tooltips
- Accessibility labels
- Localized date and time formatting

Preserve official brand names where appropriate.

Use natural, passenger-facing translations and established transliteration conventions. Follow the existing linguistic style of each language.

For Korean in particular, preserve existing station-name conventions and avoid inconsistent transliteration, awkward phrasing and unnecessary line breaks.

Do not introduce arbitrary English-language text into translated interfaces.

### Language preference persistence

Preserve the existing language preference architecture and precedence rules.

Verify that a user's selected language is respected when:

- Performing a new search
- Changing stations
- Selecting a newly introduced station
- Opening journey details
- Shortlisting a journey
- Navigating between pages
- Navigating between the Journey Planner and Departure Board
- Refreshing the browser
- Reopening the website
- Opening a shared URL
- Accessing the Departure Board directly
- Installing or reopening the PWA
- Receiving updated schedule data

An operator change, station change, geographic change or schedule refresh must never unexpectedly reset the selected language.

Do not overwrite existing saved preferences during migrations.

### Hidden languages

Preserve existing mechanisms for accessing hidden languages.

Do not inadvertently expose hidden languages in public language selectors.

Do not remove or disable existing language-specific URL functionality.

### Localization quality assurance

Test every supported language against the Journey Planner and Departure Board.

Check for:

- Missing translation keys
- Unexpected English fallback
- Truncated station names
- Overlapping text
- Awkward line wrapping
- Broken alignment
- Incorrect time formatting
- Incorrect language persistence
- Broken language-specific URLs
- Missing localized station search results

Where practical, implement automated tests that detect incomplete translation coverage as future stations and operators are added.

## 12. Performance and scalability

**Performance is a non-negotiable requirement throughout this expansion.**

The product must remain responsive on mobile devices, tablets and desktops.

Establish measurable performance baselines before expanding coverage.

Measure the following independently where applicable:

| Journey Planner           | Departure Board        |
| ------------------------- | ---------------------- |
| Initial page load         | Initial board load     |
| Schedule download size    | Schedule download size |
| Schedule parsing          | Schedule parsing       |
| Memory consumption        | Memory consumption     |
| Station autocomplete      | Station autocomplete   |
| Direct journey search     | Station switching      |
| Connecting journey search | Departure calculation  |
| Zero-result searches      | Automatic refresh      |
| Language switching        | Language switching     |

Also measure schedule generation time, deployment artifact size and automated refresh duration.

Include cold-cache and warm-cache testing where practical.

Use representative existing searches and Departure Board stations as permanent regression benchmarks alongside newly introduced journeys and stations.

Investigate and address meaningful performance regressions before declaring a milestone complete.

Evaluate whether the product would benefit from:

- Geographic schedule partitioning
- Operator-specific datasets
- Lazy loading
- Station indexes
- Route indexes
- Efficient transfer indexes
- Web Workers
- Improved compression
- Cache versioning
- Incremental schedule updates
- Station-specific Departure Board datasets
- On-demand translation loading

Avoid requiring someone searching between two Connecticut stations to download and process the entire California rail network unnecessarily.

Likewise, someone displaying departures from Old Saybrook should not need to download the entire national passenger rail schedule.

Any partitioning strategy must preserve legitimate cross-region and cross-operator journeys, shared stations and accurate Departure Board results.

## 13. Testing and regression prevention

Each milestone must include automated testing and functional verification.

### Journey Planner

Test:

- Existing journeys unaffected by the expansion
- New direct journeys
- New connecting journeys
- Cross-operator journeys
- Duplicate station names
- Shared stations
- Weekday and weekend schedules
- Holiday exceptions
- Overnight service
- Legitimate zero-result searches
- Schedule-loading failures
- Shortlisting
- Existing saved preferences
- Existing shared URLs

### Departure Board

Test:

- Existing stations
- Newly introduced stations
- Shared stations
- Multiple operators
- First and last departures
- Overnight departures
- Automatic refreshes
- Station switching
- Direct URL access
- Saved settings
- Schedule-loading failures
- Legitimate periods with no upcoming departures
- Long station and destination names

### Localization

Test:

- Every supported language
- Every hidden language
- Language switching
- Saved language preferences
- Language-specific URLs
- Cross-page language persistence
- Localized station searching
- Newly introduced station names
- Newly introduced interface text

### Visual verification

Test both products in:

- Light mode
- Dark mode
- Mobile layouts
- Tablet layouts
- Desktop layouts
- Narrow and wide displays

Compare a representative sample of generated journeys and departures against official operator schedules.

Retain existing regression tests and add new tests incrementally.

Do not weaken existing tests to conceal a regression.

## 14. Deployment and reliability

Ensure every milestone remains compatible with the existing hosting and deployment architecture.

Verify:

- GitHub Actions schedule refreshes
- Automated data imports
- Schedule validation
- Build duration
- File-size limitations
- Deployment artifact generation
- Cache invalidation
- Schedule freshness indicators
- Production-compatible configuration
- PWA updates
- Language asset availability

A failure involving one operator should not unnecessarily prevent the remainder of the product from functioning.

Preserve the last known good schedule where practical, with accurate freshness information.

Ensure that the Journey Planner and Departure Board receive consistent, current schedule data.

Do not publish, push to GitHub or deploy changes without my explicit authorization.

## 15. Milestone completion report

At the completion of each milestone, present a concise report using the following structure.

### Implementation summary

- Railroad integrated
- Geographic coverage
- Routes added
- Stations added
- Shared stations identified
- Duplicate station names resolved
- Significant technical changes

### Coverage comparison

| Metric                     | Before | After |
| -------------------------- | ------ | ----- |
| Supported railroads        |        |       |
| Supported routes           |        |       |
| Distinct physical stations |        |       |
| Journey Planner stations   |        |       |
| Departure Board stations   |        |       |
| Supported languages        |        |       |

### Implementation status

| Requirement                     | Status |
| ------------------------------- | ------ |
| Journey Planner integration     |        |
| Departure Board integration     |        |
| Station disambiguation          |        |
| Translation coverage            |        |
| Language preference persistence |        |
| Hidden language functionality   |        |
| Automated schedule refresh      |        |
| Performance verification        |        |
| Regression testing              |        |
| Mobile and desktop verification |        |
| PWA compatibility               |        |

### Performance comparison

| Metric                         | Before | After | Change |
| ------------------------------ | ------ | ----- | ------ |
| Schedule download size         |        |       |        |
| Journey Planner initialization |        |       |        |
| Direct search                  |        |       |        |
| Connecting search              |        |       |        |
| Departure Board initialization |        |       |        |
| Departure Board refresh        |        |       |        |
| Memory usage                   |        |       |        |

Report unavailable measurements honestly.

### Verification

Include:

- Automated tests passed
- Manual checks completed
- Schedule accuracy checks
- Localization checks
- Known limitations
- Outstanding issues
- Recommended journeys for me to test
- Recommended Departure Board stations for me to test

### Live previews

Open functioning local previews of both:

1. The Journey Planner, with a representative newly supported journey.
2. The Departure Board, with a representative newly supported station.

Make both previews available inside the ChatGPT browser.

### Checkpoint

Confirm that the persistent progress and recovery documents have been updated.

Identify the next milestone and wait for my explicit authorization.

## 16. Final national coverage audit

After Milestone 13, conduct a comprehensive audit of all supported railroads.

The completed product should support the following twelve systems:

| Railroad                 | Intended coverage                                              |
| ------------------------ | -------------------------------------------------------------- |
| Amtrak                   | Entire passenger rail network, including Canadian destinations |
| Metro-North Railroad     | Entire network                                                 |
| Long Island Rail Road    | Entire network                                                 |
| NJ Transit Rail          | Entire network                                                 |
| CTrail                   | Entire network                                                 |
| MBTA Commuter Rail       | Entire network                                                 |
| SEPTA Regional Rail      | Entire network                                                 |
| PATH                     | Entire network                                                 |
| MARC                     | Entire network                                                 |
| Virginia Railway Express | Entire network                                                 |
| Caltrain                 | Entire network                                                 |
| Brightline Florida       | Entire operating network                                       |

Produce a comprehensive reconciliation identifying:

- Supported stations
- Supported routes
- Remaining coverage gaps
- Shared stations
- Duplicate station names
- Inactive or questionable station listings
- Journey Planner coverage
- Departure Board coverage
- Translation completeness
- Language preference compatibility
- Remaining functional limitations
- Final performance measurements

Do not inflate station counts by including duplicate facilities, inactive stations, virtual station selections or non-passenger operational locations.

## 17. Begin implementation

You are authorized to begin the initial audit, establish the persistent expansion documentation, and implement **Milestone 1 — remaining Amtrak coverage in Massachusetts and Rhode Island**.

Complete that milestone thoroughly across the Journey Planner, Departure Board and all supported languages.

Generate both local previews, present the completion report and stop.

Do not begin Milestone 2 until I explicitly authorize it.