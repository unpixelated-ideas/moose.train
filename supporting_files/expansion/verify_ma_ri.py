"""Compare generated passenger calls with the matching local Amtrak snapshot."""
import csv
import io
import re
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
ids = set('BOS BBY BON RTE WOR FRA PIT HLK NHT GFD HHL WOB KIN PVD SPG WLY'.split())
archive = zipfile.ZipFile(root/'source_gtfs/amtrak_official/GTFS.zip')

def table(name):
    return csv.DictReader(io.TextIOWrapper(archive.open(name+'.txt'), encoding='utf-8-sig'))

rail = {r['route_id'] for r in table('routes') if r['agency_id']=='51' and r['route_type']=='2'}
trips = {r['trip_id']:r for r in table('trips') if r['route_id'] in rail}
expected = {(r['trip_id'], r['stop_id'], r['stop_sequence']):r for r in table('stop_times')
            if r['trip_id'] in trips and r['stop_id'] in ids}
seen = set()
for row in csv.DictReader(max((root/'extraction/source_csvs').glob('amtrak_gtfs*.csv')).open()):
    if row['station_id'] not in ids:
        continue
    meta = dict(re.findall(r'(\w+)=([^;]*)', row['raw_notes']))
    key = meta['gtfs_trip_id'], row['station_id'], row['station_sequence']
    stop = expected[key]
    assert key not in seen
    seen.add(key)
    for field in ['departure_time','arrival_time']:
        assert row[field] == stop[field].zfill(8)[:5], (key,field)
    for field in ['pickup_type','drop_off_type']:
        assert meta[field] == stop[field], (key,field)
    assert row['train_number'] == trips[key[0]]['trip_short_name']
assert seen == set(expected), (len(seen), len(expected), list(set(expected)-seen)[:4])
print(len(seen), 'MA/RI calls verified')
