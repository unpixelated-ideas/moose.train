"""Reconcile Atlantic City Line stop events in the compiled browser data against the NJ Transit ZIP."""
import csv
import gzip
import io
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
archive = zipfile.ZipFile(root / 'source_gtfs/njt/rail_data.zip')
stations = json.loads((root/'reference/njt_stations.json').read_text())
codes = {'1','43298','28','71','9','55','39','2','10'}
assert stations['1']['station_id']=='PHL'


def table(name):
    return csv.DictReader(io.TextIOWrapper(archive.open(name+'.txt'), encoding='utf-8-sig'))


def minutes(clock):
    h, m, _ = map(int, clock.split(':'))
    return h*60+m


def decode(keys, row):
    return dict(zip(keys, (data['strings'][v[0]] if isinstance(v, list) else v for v in row)))


rail = {r['route_id'] for r in table('routes') if r['route_type']=='2' and r['route_short_name']=='ATLC'}
source = {r['trip_id']: r for r in table('trips') if r['route_id'] in rail and r['block_id'].isdigit()}
expected = {}
for row in table('stop_times'):
    if row['trip_id'] not in source:
        continue
    code = stations[row['stop_id']]['station_id']
    expected[row['trip_id'], code, int(row['stop_sequence'])] = row
data = json.load(gzip.open(root/'assets/schedule/search.json.gz'))
assert {source[t]['direction_id'] for t, station, _ in expected if station=='PHL'} == {'0','1'}
seen = set()
for packed in data['trips']:
    trip = decode(data['tripFields'], packed)
    if trip['agency'] != 'NJ Transit' or trip['service'] != 'Atlantic City Rail Line':
        continue
    for entry in packed[-1]:
        stop = decode(data['stopFields'],entry)
        key = trip['staticTripId'], stop['id'], stop['sequence']
        assert key not in seen, key
        seen.add(key)
        row = expected[key]
        train = source[key[0]]
        assert train['block_id'] == trip['train'], key
        assert train['service_id'] == trip['staticServiceId'], key
        assert train['route_id'] == trip['staticRouteId'], key
        assert minutes(row['arrival_time']) == stop['arrival'], key
        assert minutes(row['departure_time']) == stop['departure'], key
        assert row['pickup_type'] == stop['pickupType'] and row['drop_off_type'] == stop['dropOffType'], key
assert seen == set(expected), (len(seen),len(expected), list(set(expected)-seen)[:4])
assert {r['stop_id'] for r in expected.values()} == codes
print(len(seen),'Atlantic City Line stop events and',len(codes),'stations verified')
