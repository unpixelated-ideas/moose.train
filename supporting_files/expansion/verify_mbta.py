"""Reconcile bundled commuter rail trips against the original multimodal ZIP."""
import csv
import gzip
import io
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
archive = zipfile.ZipFile(root / 'source_gtfs/mbta/mbta.zip')
def rows(name):
    return csv.DictReader(io.TextIOWrapper(archive.open(name+'.txt'), encoding='utf-8-sig'))

data = json.load(gzip.open(root / 'assets/schedule/search.json.gz'))
def decode(keys, values):
    return dict(zip(keys, (data['strings'][v[0]] if isinstance(v,list) else v for v in values)))

trips = {}
for packed in data['trips']:
    trip = decode(data['tripFields'],packed)
    if trip['agency'] == 'MBTA':
        assert trip['staticTripId'] not in trips
        trip['calls'] = {s['sequence']:s for s in (decode(data['stopFields'],v) for v in packed[-1])}
        trips[trip['staticTripId']] = trip
routes = {r['route_id']:r['route_long_name'] for r in rows('routes') if r['route_type']=='2' and r['agency_id']=='1'}
source = {t['trip_id']:t for t in rows('trips') if t['route_id'] in routes and t['service_id']!='canonical'
          and t['trip_route_type'] in ('','2') and '(Bus)' not in t['trip_headsign']}
assert trips.keys()==source.keys()
for key,t in source.items():
    assert t['trip_short_name']==trips[key]['train']
    assert routes[t['route_id']]==trips[key]['service']
    assert t['service_id']==trips[key]['staticServiceId']
stations={s['stop_id']:s for s in rows('stops')}
seen={}
def minutes(value):
    h,m,s=map(int,value.split(':'))
    return h*60+m
count=0
for event in rows('stop_times'):
    key=event['trip_id']
    if key not in trips:
        continue
    parent=stations[event['stop_id']]['parent_station']
    if 'employees only' in stations[parent]['stop_desc'].lower():
        continue
    stop=trips[key]['calls'].pop(int(event['stop_sequence']))
    assert stop['arrival']==minutes(event['arrival_time'])
    assert stop['departure']==minutes(event['departure_time'])
    assert stop['pickupType']==event['pickup_type'] and stop['dropOffType']==event['drop_off_type'], (key,stop,event)
    assert seen.setdefault(parent,stop['id'])==stop['id']
    count+=1
assert len(set(seen.values()))==len(seen)
assert all(not t['calls'] for t in trips.values())
print(len(trips),'trains,',count,'calls,',len(seen),'public stations verified')
