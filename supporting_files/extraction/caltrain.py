"""Caltrain passenger rail from the agency-linked Trillium GTFS archive."""

STATIONS = {
    "stanford": ("CAL_STANFORD", "Stanford Stadium"),  # event service only
    '22nd_street': ('CAL_22ND_STREET', '22nd Street'),
    'bayshore': ('CAL_BAYSHORE', 'Bayshore'),
    'belmont': ('CAL_BELMONT', 'Belmont, CA'),
    'blossom_hill': ('CAL_BLOSSOM_HILL', 'Blossom Hill'),
    'broadway': ('CAL_BROADWAY', 'Broadway, CA'),
    'burlingame': ('CAL_BURLINGAME', 'Burlingame'),
    'california_ave': ('CAL_CALIFORNIA_AVE', 'California Avenue'),
    'capitol': ('CAL_CAPITOL', 'Capitol'),
    'college_park': ('CAL_COLLEGE_PARK', 'College Park, CA'),
    'gilroy': ('CAL_GILROY', 'Gilroy'),
    'hayward_park': ('CAL_HAYWARD_PARK', 'Hayward Park'),
    'hillsdale': ('CAL_HILLSDALE', 'Hillsdale, CA'),
    'lawrence': ('CAL_LAWRENCE', 'Lawrence, CA'),
    'menlo_park': ('CAL_MENLO_PARK', 'Menlo Park'),
    'morgan_hill': ('CAL_MORGAN_HILL', 'Morgan Hill'),
    'mountain_view': ('CAL_MOUNTAIN_VIEW', 'Mountain View, CA'),
    'palo_alto': ('CAL_PALO_ALTO', 'Palo Alto'),
    'place_MLBR': ('CAL_PLACE_MLBR', 'Millbrae'),
    'redwood_city': ('CAL_REDWOOD_CITY', 'Redwood City'),
    'san_antonio': ('CAL_SAN_ANTONIO', 'San Antonio, CA'),
    'san_bruno': ('CAL_SAN_BRUNO', 'San Bruno'),
    'san_carlos': ('CAL_SAN_CARLOS', 'San Carlos'),
    'san_francisco': ('CAL_SAN_FRANCISCO', 'San Francisco'),
    'san_martin': ('CAL_SAN_MARTIN', 'San Martin'),
    'san_mateo': ('CAL_SAN_MATEO', 'San Mateo'),
    'santa_clara': ('AMT_SCC', 'Santa Clara'),
    'sj_diridon': ('AMT_SJC', 'San Jose Diridon'),
    'south_sf': ('CAL_SOUTH_SF', 'South San Francisco'),
    'sunnyvale': ('CAL_SUNNYVALE', 'Sunnyvale'),
    'tamien': ('CAL_TAMIEN', 'Tamien'),
}

SERVICES = {"Local Weekday": "Local", "Local Weekend": "Local",
            "Limited": "Limited", "Express": "Express",
            "South County": "South Santa Clara County Connector"}


def prepare(tables):
    stops = {r["stop_id"]: r for r in tables["stops.txt"]}
    routes = {r["route_id"] for r in tables["routes.txt"]
              if r["route_type"] == "2" and r["agency_id"] == "1000"}
    for route in tables["routes.txt"]:
        if route["route_id"] in routes:
            route["route_long_name"] = SERVICES[route["route_short_name"]]
    trips = {t["trip_id"] for t in tables["trips.txt"] if t["route_id"] in routes}
    for key in {r["stop_id"] for r in tables["stop_times.txt"] if r["trip_id"] in trips}:
        stop = stops[key]
        stop["stop_name"] = STATIONS[stop.get("parent_station") or key][1]
    # The November feed mislabeled Jan 27. Caltrain's modified timetable
    # https://www.caltrain.com/media/38107 specifies Monday Jan 18.
    for row in tables["calendar_dates.txt"]:
        if row["date"] == "20270127" and row.get("holiday_name") == "Martin Luther King Jr. Day":
            row["date"] = "20270118"


def validate(normalized, rows):
    required = {code for code, _ in STATIONS.values()} - {"CAL_STANFORD"}
    if {r["station_id"] for r in rows} - {"CAL_STANFORD"} != required:
        raise ValueError("Review Caltrain station coverage")
    if {r["service_name"] for r in rows} != set(SERVICES.values()):
        raise ValueError("Review Caltrain service patterns")
    if {r["agency_timezone"] for r in normalized["agencies"]} != {"America/Los_Angeles"}:
        raise ValueError("Review Caltrain time zone")


def config():
    from gtfs_importer import GtfsFeedConfig, RouteFilter
    return GtfsFeedConfig(
        "caltrain", "Caltrain", "https://data.trilliumtransit.com/gtfs/caltrain-ca-us/caltrain-ca-us.zip",
        route_filter=RouteFilter(include_route_types={"2"}, include_agency_ids={"1000"}),
        station_id_map={name: code for code, name in STATIONS.values()}, validate_output=validate)
