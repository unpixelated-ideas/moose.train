"""Verify scheduled Caltrain runs and their platform mappings against the public ZIP."""
import csv
import datetime as dt
import gzip
import io
import json
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "extraction"))
from caltrain import SERVICES, STATIONS

archive = zipfile.ZipFile(root / 'source_gtfs/caltrain/caltrain.zip')
data = json.load(gzip.open(root / 'assets/schedule/search.json.gz'))


def rows(name):
    return csv.DictReader(io.TextIOWrapper(archive.open(name+'.txt'), encoding='utf-8-sig'))


def decode(keys, values):
    return dict(zip(keys, (data['strings'][v[0]] if isinstance(v, list) else v for v in values)))


def minutes(value):
    h, m, _ = map(int, value.split(':'))
    return h*60 + m + 180  # Pacific source to Eastern service minutes


def span(start, end):
    while start <= end:
        yield start
        start += dt.timedelta(days=1)


def gtfs_day(text):
    return dt.datetime.strptime(text, '%Y%m%d').date()


# Validate from the untouched archive, with the one documented holiday correction.
tables = {name+".txt": list(rows(name)) for name in
          ("stops", "trips", "stop_times", "calendar", "calendar_dates")}
for item in tables["calendar_dates.txt"]:
    if item["date"] == "20270127" and item.get("holiday_name") == "Martin Luther King Jr. Day":
        item["date"] = "20270118"


def prepared(name):
    return tables[name+".txt"]


calendars = defaultdict(set)
week = 'monday tuesday wednesday thursday friday saturday sunday'.split()
for row in prepared('calendar'):
    calendars[row['service_id']].update(
        day for day in span(gtfs_day(row['start_date']), gtfs_day(row['end_date']))
        if row[week[day.weekday()]] == '1')
for row in prepared('calendar_dates'):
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


routes = {r['route_id']: SERVICES[r['route_short_name']] for r in rows('routes') if r['route_type'] == '2' and r['agency_id'] == '1000'}
trips = {t['trip_id']: t for t in prepared('trips') if t['route_id'] in routes and calendars[t['service_id']]}
expected = {r["stop_id"]: STATIONS.get(r["parent_station"] or r["stop_id"]) for r in prepared("stops")}
events = defaultdict(list)
for row in prepared('stop_times'):
    events[row['trip_id']].append(row)
seen = set()
count = 0
for packed in data['trips']:
    train = decode(data['tripFields'], packed)
    if train['agency'] != 'Caltrain':
        continue
    key = train['staticTripId']
    source = trips.pop(key)
    assert train['service'] == routes[source['route_id']]
    assert train['staticRouteId'] == source['route_id']
    assert train['staticDirectionId'] == source['direction_id']
    assert train['train'] == source['trip_short_name']
    assert train['staticServiceId'] == source['service_id']
    assert active_days(train) == calendars[source['service_id']], key
    calls = sorted(events[key], key=lambda e: int(e['stop_sequence']))
    assert len(calls) == len(packed[-1])
    for raw, encoded in zip(calls, packed[-1]):
        stop = decode(data['stopFields'], encoded)
        assert (stop['id'], stop['name']) == expected[raw['stop_id']]
        assert stop['sequence'] == int(raw['stop_sequence'])
        assert stop['arrival'] == minutes(raw['arrival_time'])
        assert stop['departure'] == minutes(raw['departure_time'])
        assert stop['pickupType'] == (raw['pickup_type'] or '0')
        assert stop['dropOffType'] == (raw['drop_off_type'] or '0')
        seen.add(stop['id'])
        count += 1
    assert train['direction'] == 'To ' + stop['name']
assert not trips, len(trips)
assert len(seen - {"CAL_STANFORD"}) == 30 and set(routes.values()) == set(SERVICES.values())
print(len(routes), 'patterns,', sum(1 for t in prepared('trips') if calendars[t['service_id']]), 'trips,', count, 'calls,', len(seen), 'stations')
