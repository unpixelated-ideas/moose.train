"""Read only scheduled commuter rail from the multimodal MBTA archive."""
import csv

SHARED = {
    'Back Bay': ('BBY', 'Boston Back Bay'), 'North Station': ('BON', 'Boston North Station'),
    'South Station': ('BOS', 'Boston South Station'), 'Anderson/Woburn': ('WOB', 'Woburn'),
    'Worcester': ('WOR', 'Worcester Union Station'), 'Framingham': ('FRA', 'Framingham'),
    'Route 128': ('RTE', 'Route 128'), 'Providence': ('PVD', 'Providence'),
    'Haverhill': ('HHL', 'Haverhill'),
}


def rail_tables(folder):
    def rows(table):
        with (folder / (table + '.txt')).open(encoding='utf-8-sig', newline='') as handle:
            yield from csv.DictReader(handle)

    routes = {r['route_id']: r for r in rows('routes')
              if r['route_type'] == '2' and r['agency_id'] == '1' and r['route_id'].startswith('CR-')}
    trips = {t['trip_id']: t for t in rows('trips') if t['route_id'] in routes
             and t['service_id'] != 'canonical' and t.get('trip_route_type') in (None, '', '2')
             and '(Bus)' not in t['trip_headsign']}
    if not trips or any(not t['trip_short_name'] for t in trips.values()):
        raise ValueError('Missing MBTA trains or public numbers')
    stops = {s['stop_id']: s for s in rows('stops')}
    times, parents, names = [], {}, {}
    for event in rows('stop_times'):
        if event['trip_id'] not in trips:
            continue
        platform = stops[event['stop_id']]
        parent = stops[platform['parent_station'] or platform['stop_id']]
        if 'employees only' in parent['stop_desc'].lower() or parent['stop_id'] == 'place-ER-0099':
            continue
        name = parent['stop_name']
        code, label = SHARED.get(name, ('MBTA_' + parent['stop_id'].removeprefix('place-'), name))
        if names.setdefault(label, code) != code:
            raise ValueError('Ambiguous MBTA parent: ' + label)
        parents[code] = dict(parent, stop_id=code, stop_name=label, parent_station='')
        event['stop_id'] = code
        times.append(event)
    tables = {key+'.txt': list(rows(key)) for key in ('agency','calendar','calendar_dates','feed_info')}
    tables.update({'routes.txt': list(routes.values()), 'trips.txt': list(trips.values()),
                   'stops.txt': list(parents.values()), 'stop_times.txt': times,
                   'shapes.txt': [], 'transfers.txt': []})
    return tables, names


def validate_mbta(normalized, rows):
    required = {'CR-Fairmount','CR-NewBedford','CR-Fitchburg','CR-Worcester','CR-Franklin',
                'CR-Greenbush','CR-Haverhill','CR-Kingston','CR-Lowell','CR-Needham',
                'CR-Newburyport','CR-Providence'}
    services = {row['service_name'] for row in rows}
    routes = {r['source_route_id'] for r in normalized['routes'] if r['service_name'] in services}
    if required - routes:
        raise ValueError(f'Missing MBTA lines {required - routes}')
    if not {pair[0] for pair in SHARED.values()} <= {r['station_id'] for r in rows}:
        raise ValueError('Review MBTA interchange mapping')
