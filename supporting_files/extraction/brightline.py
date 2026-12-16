"""Brightline Florida. None of these platforms are shared with Amtrak."""
STATIONS = {
    "EKW": "MiamiCentral",
    "AVE": "Aventura",
    "FBT": "Fort Lauderdale (Brightline)",
    "RRN": "Boca Raton",
    "WPT": "West Palm Beach (Brightline)",
    "MCO": "Orlando International Airport",
}


def prepare(tables):
    for stop in tables["stops.txt"]:
        if stop["stop_id"] in STATIONS:
            stop["stop_name"] = STATIONS[stop["stop_id"]]
    # The source omits direction_id. Use ordered stops, including short turns.
    calls = {}
    for row in tables["stop_times.txt"]:
        calls.setdefault(row["trip_id"], []).append(row)
    for trip in tables["trips.txt"]:
        ordered = sorted(calls[trip["trip_id"]], key=lambda r: int(r["stop_sequence"]))
        positions = [list(STATIONS).index(r["stop_id"]) for r in ordered]
        south = positions[0] > positions[-1]
        if len(positions) < 2 or positions != sorted(set(positions), reverse=south):
            raise ValueError("Review Brightline stopping pattern")
        trip["direction_id"] = "1" if south else "0"


def validate(normalized, rows):
    if {r["station_id"] for r in rows} != {"BL_" + key for key in STATIONS}:
        raise ValueError("Review Brightline station coverage")
    if {r["agency_timezone"] for r in normalized["agencies"]} != {"America/New_York"}:
        raise ValueError("Review Brightline time zone")


def config():
    from gtfs_importer import GtfsFeedConfig, RouteFilter
    return GtfsFeedConfig(
        "brightline", "Brightline", "https://feed.gobrightline.com/bl_gtfs.zip",
        route_filter=RouteFilter(include_route_types={"2"}, include_agency_ids={"BL"}),
        station_id_map={name: "BL_" + code for code, name in STATIONS.items()},
        validate_output=validate)
