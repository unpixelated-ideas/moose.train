"""Virginia Railway Express passenger stations and dated timetable corrections."""
from collections import defaultdict

STATIONS = {
    'Backlick Road': ('VRE_BACK', 'Backlick Road'),
    'Broad Run': ('VRE_BROAD', 'Broad Run'),
    'Brooke': ('VRE_BROOKE', 'Brooke'),
    'Crystal City': ('VRE_CRYSTAL', 'Crystal City'),
    'Franconia / Springfield': ('VRE_FRAN', 'Franconia-Springfield'),
    'L Enfant': ('VRE_LENFANT', "L'Enfant"),
    'Leeland Road': ('VRE_LEELAND', 'Leeland Road'),
    'Lorton': ('VRE_LORTON', 'Lorton VRE'),
    'Manassas Park': ('VRE_PARK', 'Manassas Park'),
    'Rippon': ('VRE_RIPPON', 'Rippon'),
    'Rolling Road': ('VRE_ROLLING', 'Rolling Road'),
    'Spotsylvania': ('VRE_SPOT', 'Spotsylvania'),
    'Union Station': ('WAS', 'Washington Union Station'),
    'Alexandria': ('ALX', 'Alexandria'),
    'Woodbridge': ('WDB', 'Woodbridge, VA'),
    'Fredericksburg': ('FBG', 'Fredericksburg'),
    'Quantico': ('QAN', 'Quantico'),
    'Manassas': ('MSS', 'Manassas'),
    'Burke Centre': ('BCV', 'Burke Centre'),
}
LINES = {"2": "Fredericksburg Line", "4": "Manassas Line"}

# Official timetable linked at https://www.vre.org/schedule/
# https://www.vre.org/assets/1/6/January_2027_Proposed_Schedule.pdf
SUSPENDED = {"314", "315", "321", "334", "336", "337"}
REVISED = {
    "312": "0726 0737 0744 0750 0802 0811 0818 0825 0833 0845",
    "313": "1820 1828 1835 1843 1854 1901 1909 1915 1927 1946 1955 2003 2016",
    "332": "0731 0739 0745 0759 0804 0812 0825",
    "335": "1848 1859 1909 1917 1933 1942 1952",
    "325": "1330 1338 1345 1353 1404 1414 1422 1438 1447 1457",
    "327": "1520 1528 1535 1543 1554 1604 1612 1628 1637 1647",
    "329": "1610 1618 1625 1633 1644 1654 1702 1718 1727 1737",
    "331": "1710 1718 1725 1733 1744 1754 1802 1818 1827 1837",
    "333": "1730 1738 1745 1753 1804 1814 1822 1838 1847 1857",
}


def prepare(tables):
    stops = {s["stop_id"]: s for s in tables["stops.txt"]}
    calls = defaultdict(list)
    for row in tables["stop_times.txt"]:
        calls[row["trip_id"]].append(row)
    for key in {row["stop_id"] for row in tables["stop_times.txt"]}:
        platform = stops[key]
        parent = stops[platform.get("parent_station") or key]
        platform["stop_name"] = STATIONS[parent["stop_name"]][1]
    apply_january_revision(tables, calls, stops)


def apply_january_revision(tables, calls, stops):
    # Only supplement the pre-change timetable. A replacement feed with
    # its own schedule period or revised train set takes precedence.
    calendar = tables["calendar.txt"]
    if len(calendar) != 1 or calendar[0]["service_id"] != "Regular":
        return
    regular = calendar[0]
    if not regular["start_date"] < "20270104" <= regular["end_date"]:
        return
    trips = {t["trip_short_name"]: t for t in tables["trips.txt"] if t["service_id"] == "Regular"}
    if not SUSPENDED.issubset(trips):
        return
    end = min(regular["end_date"], "20270315")
    calendar.append(dict(regular, service_id="VRE-Jan04", start_date="20270104", end_date=end))
    regular["end_date"] = "20270103"
    for exception in tables["calendar_dates.txt"]:
        if exception["service_id"] == "Regular" and exception["date"] >= "20270104":
            exception["service_id"] = "VRE-Jan04"
    for number, trip in trips.items():
        if number in SUSPENDED:
            continue
        key = trip["trip_id"] + "-Jan04"
        revised = dict(trip, service_id="VRE-Jan04", trip_id=key)
        events = sorted(calls[trip["trip_id"]], key=lambda r: int(r["stop_sequence"]))
        if number == "335":
            events = events[3:]
            if stops[events[0]["stop_id"]]["stop_name"] != "Alexandria":
                raise ValueError("Review VRE 335 origin")
        times = REVISED.get(number, "").split()
        if times and len(times) != len(events):
            raise ValueError("Review VRE timetable for " + number)
        tables["trips.txt"].append(revised)
        for i, event in enumerate(events):
            row = dict(event, trip_id=key)
            if times:
                clock = times[i][:2] + ":" + times[i][2:] + ":00"
                row.update(arrival_time=clock, departure_time=clock)
            tables["stop_times.txt"].append(row)


def validate(normalized, rows):
    if {r["station_id"] for r in rows} != {code for code, name in STATIONS.values()}:
        raise ValueError("Review VRE station coverage")
    if {r["service_name"] for r in rows} != set(LINES.values()):
        raise ValueError("Review VRE lines")
    for line in LINES:
        if {t["direction_id"] for t in normalized["trips"] if t["source_route_id"] == line} != {"0", "1"}:
            raise ValueError("Missing VRE direction on " + line)


def config():
    from gtfs_importer import GtfsFeedConfig, RouteFilter
    return GtfsFeedConfig(
        "vre", "VRE", "https://gtfs.vre.org/containercdngtfsupload/google_transit.zip",
        route_filter=RouteFilter(include_route_types={"2"}, include_agency_ids={"30073"}),
        station_id_map={name: code for code, name in STATIONS.values()},
        route_service_names=LINES, route_names=LINES, validate_output=validate)
