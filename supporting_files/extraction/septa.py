"""Normalize the Regional Rail member of SEPTA's public distribution."""
from collections import defaultdict
from pathlib import Path
import tempfile
import zipfile

URL = "https://www3.septa.org/developer/gtfs_public.zip"
LINES = set("AIR CHE CHW CYN FOX LAN MED NOR PAO TRE WAR WIL WTR".split())
SHARED = {
    "90004": ("PHL", "Philadelphia 30th Street"), "90711": ("PHN", "North Philadelphia"),
    "90701": ("TRE", "Trenton"), "90706": ("CWH", "Cornwells Heights"),
    "90201": ("NRK", "Newark, DE"), "90203": ("WIL", "Wilmington"),
    "90518": ("ARD", "Ardmore"), "90506": ("PAO", "Paoli"),
    "90504": ("EXT", "Exton"), "90502": ("DOW", "Downingtown"),
}
LABELS = {"90810": "North Philadelphia (Chestnut Hill West)", "90227": "Main Street, Norristown",
          "90539": "9th Street, Lansdale", "90314": "49th Street"}


def download_rail(path):
    from gtfs_importer import download_zip, validate_zip
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as temp:
        public = Path(temp) / "public.zip"
        download_zip(URL, public)
        rail = Path(temp) / path.name
        with zipfile.ZipFile(public) as archive:
            rail.write_bytes(archive.read("google_rail.zip"))
        validate_zip(rail)
        rail.replace(path)


def prepare(tables):
    routes = {r['route_id']: r['route_long_name'] for r in tables['routes.txt']
              if r['agency_id'] == 'SEPTA' and r['route_type'] == '2'}
    if set(routes) != LINES:
        raise ValueError("Review SEPTA route changes")
    names = {}
    for stop in tables['stops.txt']:
        key = stop['stop_id']
        name = LABELS.get(key, stop['stop_name']).replace(' Av', ' Avenue').replace(' Ln', ' Lane')
        code, label = SHARED.get(key, ('SEPTA_' + key, name))
        if label in names:
            raise ValueError('Review duplicate SEPTA stop ' + label)
        names[label] = code
        stop['stop_name'] = label

    through = {(r['from_trip_id'], r['to_trip_id']) for r in tables['transfers.txt']
               if r['transfer_type'] == '4' and r['from_stop_id'] == r['to_stop_id'] == '90005'}
    calls = defaultdict(list)
    for row in tables['stop_times.txt']:
        calls[row['trip_id']].append(row)
    groups = defaultdict(list)
    for trip in tables['trips.txt']:
        if trip['route_id'] in routes:
            if not trip['block_id'].isdigit():
                raise ValueError('Review SEPTA train number or replacement service')
            groups[trip['service_id'], trip['block_id']].append(trip)
    trains, times = [], []
    for parts in groups.values():
        for part in parts:
            calls[part['trip_id']].sort(key=lambda r: int(r['stop_sequence']))
        parts.sort(key=lambda t: calls[t['trip_id']][0]['departure_time'].zfill(8))
        first = parts[0]
        events = calls[first['trip_id']]
        if len(parts) > 1:
            second = parts[1]
            onward = calls[second['trip_id']]
            if not (len(parts) == 2 and (first['trip_id'], second['trip_id']) in through
                    and events[-1]['stop_id'] == onward[0]['stop_id'] == '90005'
                    and events[-1]['arrival_time'] == onward[0]['departure_time']
                    and first['direction_id'] == second['direction_id']):
                raise ValueError('Review SEPTA through train ' + first['trip_id'])
            first['onward_line'] = routes[second['route_id']]
            events[-1]['pickup_type'] = onward[0]['pickup_type']
            events.extend(onward[1:])
        for i, event in enumerate(events, 1):
            event.update(trip_id=first['trip_id'], stop_sequence=str(i))
        trains.append(first)
        times.extend(events)
    tables['trips.txt'], tables['stop_times.txt'] = trains, times
    return names


def validate(normalized, rows):
    if not {v[0] for v in SHARED.values()} <= {r['station_id'] for r in rows}:
        raise ValueError("Missing SEPTA interchange")
    if len({r[k] for r in rows for k in ('service_name','route_name')}) != len(LINES):
        raise ValueError("Missing SEPTA service")
