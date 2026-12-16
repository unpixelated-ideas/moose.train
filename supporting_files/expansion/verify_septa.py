"""Compare compact service, including in-seat continuations, to the rail archive."""
import csv
import datetime as dt
import gzip
import io
import json
import zipfile
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
archive = zipfile.ZipFile(root / 'source_gtfs/septa/google_rail.zip')
data = json.load(gzip.open(root / 'assets/schedule/search.json.gz'))


def rows(name):
    return csv.DictReader(io.TextIOWrapper(archive.open(name+'.txt'), encoding='utf-8-sig'))


def decode(keys, values):
    return dict(zip(keys, (data['strings'][v[0]] if isinstance(v, list) else v for v in values)))


def minutes(value):
    h, m, _ = map(int, value.split(':'))
    return h*60 + m


def span(start, end):
    while start <= end:
        yield start
        start += dt.timedelta(days=1)


def gtfs_day(text):
    return dt.datetime.strptime(text, '%Y%m%d').date()


calendars = defaultdict(set)
week = 'monday tuesday wednesday thursday friday saturday sunday'.split()
for row in rows('calendar'):
    calendars[row['service_id']].update(
        day for day in span(gtfs_day(row['start_date']), gtfs_day(row['end_date']))
        if row[week[day.weekday()]] == '1')
for row in rows('calendar_dates'):
    dates = calendars[row['service_id']]
    (dates.add if row['exception_type'] == '1' else dates.discard)(gtfs_day(row['date']))


def active_days(train):
    if train['serviceDates']:
        return set(map(dt.date.fromisoformat, train['serviceDates'].split(',')))
    days = {'daily': range(7), 'weekday': range(5), 'weekend': (5, 6), 'saturday': (5,),
            'sunday': (6,), 'friday': (4,), 'monday_through_thursday': range(4)}
    return {d for d in span(dt.date.fromisoformat(train['serviceStartDate']),
                            dt.date.fromisoformat(train['serviceEndDate']))
            if d.weekday() in days[train['serviceDays']]}


routes = {r['route_id']: r['route_long_name'] for r in rows('routes') if r['route_type'] == '2'}
trips = {t['trip_id']: t for t in rows('trips') if t['route_id'] in routes}
links = {r['from_trip_id']: r['to_trip_id'] for r in rows('transfers') if r['transfer_type'] == '4'}
expected = set(trips) - set(links.values())
events = defaultdict(list)
for row in rows('stop_times'):
    events[row['trip_id']].append(row)
for group in events.values():
    group.sort(key=lambda r: int(r['stop_sequence']))
seen = {}
count = 0
for packed in data['trips']:
    train = decode(data['tripFields'], packed)
    if train['agency'] != 'SEPTA':
        continue
    key = train['staticTripId']
    expected.remove(key)
    source = trips[key]
    assert train['service'] == routes[source['route_id']]
    assert train['route'] == routes[trips[links.get(key, key)]['route_id']]
    assert train['train'] == source['block_id']
    assert train['staticServiceId'] == source['service_id']
    assert active_days(train) == calendars[source['service_id']], key
    calls = events[key]
    if key in links:
        onward = events[links[key]]
        assert calls[-1]['stop_id'] == onward[0]['stop_id']
        assert calls[-1]['departure_time'] == onward[0]['departure_time']
        calls = calls + onward[1:]
    assert len(calls) == len(packed[-1])
    for raw, encoded in zip(calls, packed[-1]):
        stop = decode(data['stopFields'], encoded)
        assert stop['arrival'] == minutes(raw['arrival_time'])
        assert stop['departure'] == minutes(raw['departure_time'])
        assert (stop['pickupType'] or '0') == (raw['pickup_type'] or '0')
        assert (stop['dropOffType'] or '0') == (raw['drop_off_type'] or '0')
        assert seen.setdefault(raw['stop_id'], stop['id']) == stop['id']
        count += 1
assert not expected
assert len(set(seen.values())) == len(seen)
assert seen['90711'] == 'PHN' and seen['90810'] != 'PHN'
assert seen['90004'] == 'PHL' and seen['90701'] == 'TRE' and seen['90327'] != 'TRE'
assert seen['90201'] == 'NRK' and seen['90203'] == 'WIL'
print(len(routes), 'lines,', len(trips), 'sections,', len(links), 'continuations,', count, 'calls,', len(seen), 'stations')
