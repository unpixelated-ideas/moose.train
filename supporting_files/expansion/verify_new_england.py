"""Reconcile VT/NH/ME stop events in the compiled browser data against the Amtrak ZIP."""
import csv
import gzip
import io
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
archive = zipfile.ZipFile(root / 'source_gtfs/amtrak_official/GTFS.zip')
codes = set('BLF BRA BRK BTN CLA CNV DHM DOV ESX EXR FRE MBY MPR ORB POR RPH RUD SAB SAO VRN WAB WEM WNM WRJ'.split())
canonical = {c: 'AMT_'+c if c in {'POR','BRA'} else c for c in codes}
ids = set(canonical.values())


def table(name):
    return csv.DictReader(io.TextIOWrapper(archive.open(name+'.txt'), encoding='utf-8-sig'))


def minutes(clock):
    h, m, _ = map(int, clock.split(':'))
    return h*60+m


def decode(keys, row):
    return dict(zip(keys, (data['strings'][v[0]] if isinstance(v, list) else v for v in row)))


rail = {r['route_id'] for r in table('routes') if r['route_type']=='2' and r['agency_id']=='51'}
source = {r['trip_id']: r for r in table('trips') if r['route_id'] in rail}
expected = {}
for row in table('stop_times'):
    if row['trip_id'] not in source or row['stop_id'] not in codes:
        continue
    code = canonical[row['stop_id']]
    expected[row['trip_id'], code, int(row['stop_sequence'])] = row
data = json.load(gzip.open(root/'assets/schedule/search.json.gz'))
seen = set()
for packed in data['trips']:
    trip = decode(data['tripFields'], packed)
    if trip['agency'] != 'Amtrak':
        continue
    for entry in packed[-1]:
        stop = decode(data['stopFields'],entry)
        if stop['id'] not in ids:
            continue
        key = trip['staticTripId'], stop['id'], stop['sequence']
        assert key not in seen, key
        seen.add(key)
        row = expected[key]
        train = source[key[0]]
        assert train['trip_short_name'] == trip['train'], key
        assert train['service_id'] == trip['staticServiceId'], key
        assert train['route_id'] == trip['staticRouteId'], key
        assert minutes(row['arrival_time']) == stop['arrival'], key
        assert minutes(row['departure_time']) == stop['departure'], key
        assert row['pickup_type'] == stop['pickupType'] and row['drop_off_type'] == stop['dropOffType'], key
assert seen == set(expected), (len(seen),len(expected), list(set(expected)-seen)[:4])
served = {r['stop_id'] for r in expected.values()}
assert codes - served <= {'ORB'}, codes - served
assert {k[1] for k in seen} == {canonical[c] for c in served}
print(len(seen), 'VT/NH/ME stop events and', len(served), 'stations verified')
