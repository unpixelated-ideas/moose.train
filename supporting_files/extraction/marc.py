"""Maryland MTA rail only. Opposite platforms share one station."""
import re

STATIONS = {
    'MARTINSBURG W VA MARC': ('MRB', 'Martinsburg'),
    'DUFFIELDS W VA MARC': ('MARC_11941', 'Duffields'),
    'HARPERS FERRY W VA MARC': ('HFY', 'Harpers Ferry'),
    'BRUNSWICK MD MARC': ('MARC_11943', 'Brunswick'),
    'FREDERICK MARC': ('MARC_11944', 'Frederick'),
    'MONOCACY MARC': ('MARC_11945', 'Monocacy'),
    'POINT OF ROCKS MARC': ('MARC_11946', 'Point of Rocks'),
    'DICKERSON MARC': ('MARC_11947', 'Dickerson'),
    'BARNESVILLE MARC': ('MARC_11948', 'Barnesville'),
    'BOYDS MARC': ('MARC_11949', 'Boyds'),
    'GERMANTOWN MARC': ('MARC_11950', 'Germantown, MD'),
    'METROPOLITAN GROVE MARC': ('MARC_11951', 'Metropolitan Grove'),
    'GAITHERSBURG MARC': ('MARC_11952', 'Gaithersburg'),
    'WASHINGTON GROVE MARC': ('MARC_11953', 'Washington Grove'),
    'ROCKVILLE MARC': ('RKV', 'Rockville'),
    'GARRETT PARK MARC': ('MARC_11955', 'Garrett Park'),
    'KENSINGTON MARC': ('MARC_11956', 'Kensington'),
    'SILVER SPRING MARC': ('MARC_11957', 'Silver Spring'),
    'UNION STATION MARC Washington': ('WAS', 'Washington Union Station'),
    'PERRYVILLE MARC': ('MARC_11976', 'Perryville'),
    'ABERDEEN MARC': ('ABE', 'Aberdeen'),
    'EDGEWOOD MARC': ('MARC_11978', 'Edgewood'),
    'MARTIN AIRPORT MARC': ('MARC_11979', 'Martin State Airport'),
    'PENN STATION MARC': ('BAL', 'Baltimore Penn Station'),
    'WEST BALTIMORE MARC': ('MARC_11981', 'West Baltimore'),
    'HALETHORPE MARC': ('MARC_11982', 'Halethorpe'),
    'BWI RAIL STATION MARC': ('BWI', 'BWI Thurgood Marshall Airport'),
    'ODENTON MARC': ('MARC_11985', 'Odenton'),
    'BOWIE STATE MARC': ('MARC_11986', 'Bowie State'),
    'SEABROOK MARC': ('MARC_11987', 'Seabrook'),
    'NEW CARROLLTON MARC': ('NCR', 'New Carrollton'),
    'CAMDEN STATION MARC': ('MARC_12006', 'Baltimore Camden Station'),
    'ST DENIS MARC': ('MARC_12007', 'St. Denis'),
    'DORSEY MARC': ('MARC_12008', 'Dorsey'),
    'JESSUP MARC': ('MARC_12009', 'Jessup'),
    'SAVAGE MARC': ('MARC_12010', 'Savage'),
    'LAUREL RACETRACK MARC': ('MARC_12011', 'Laurel Racetrack'),
    'LAUREL MARC': ('MARC_12012', 'Laurel'),
    'MUIRKIRK MARC': ('MARC_12013', 'Muirkirk'),
    'GREENBELT MARC': ('MARC_12014', 'Greenbelt'),
    'COLLEGE PARK MARC': ('MARC_12015', 'College Park'),
    'RIVERDALE MARC': ('MARC_12016', 'Riverdale, MD'),
}

LINES = {"11704": "Brunswick Line", "11705": "Penn Line", "11706": "Camden Line"}


def prepare(tables):
    for stop in tables["stops.txt"]:
        key = re.sub(r" (eb|wb|sb|nb)$", "", stop["stop_name"])
        stop["stop_name"] = STATIONS[key][1]
    for trip in tables["trips.txt"]:
        trip["trip_short_name"] = trip["trip_short_name"].removeprefix("Train ")

    # https://www.mta.maryland.gov/marc-holiday-service
    # December 11 release omitted all three dates. Defer to new feed exceptions.
    exceptions = tables["calendar_dates.txt"]
    existing = {row["date"] for row in exceptions}
    for day in ("20261224", "20261225", "20261231"):
        if day in existing:
            continue
        weekday = "friday" if day == "20261225" else "thursday"
        for row in tables["calendar.txt"]:
            if row[weekday] == "1" and row["start_date"] <= day <= row["end_date"]:
                exceptions.append(dict(service_id=row["service_id"], date=day, exception_type="2"))
            if weekday == "thursday" and row["service_id"] in {"101PennR", "101CamdenR", "101BrunswickR"}:
                if row["start_date"] <= day <= row["end_date"]:
                    exceptions.append(dict(service_id=row["service_id"], date=day, exception_type="1"))


def validate(normalized, rows):
    if {r["station_id"] for r in rows} != {code for code, name in STATIONS.values()}:
        raise ValueError("Review MARC station coverage")
    if {r["service_name"] for r in rows} != set(LINES.values()):
        raise ValueError("Review MARC rail lines")
    for line in LINES:
        if {t["direction_id"] for t in normalized["trips"] if t["source_route_id"] == line} != {"0", "1"}:
            raise ValueError("Missing MARC direction on " + line)


def config():
    from gtfs_importer import GtfsFeedConfig, RouteFilter
    return GtfsFeedConfig(
        "marc", "MARC", "https://feeds.mta.maryland.gov/gtfs/marc",
        route_filter=RouteFilter(include_route_types={"2"}, include_agency_ids={"30034"}),
        station_id_map={name: code for code, name in STATIONS.values()},
        route_service_names=LINES, route_names=LINES, validate_output=validate)
