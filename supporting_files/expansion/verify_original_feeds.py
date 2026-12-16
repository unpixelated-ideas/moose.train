"""Compare original commuter rail feeds to compiled trip and call coverage."""
import csv
import gzip
import json
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
data = json.load(gzip.open(root/'assets/schedule/search.json.gz'))
feeds = {'lirr':'LIRR','mnr':'Metro-North','njt':'NJ Transit','hartford':'CTrail','sle':'CTrail'}


def value(row, name):
    v = row[data['tripFields'].index(name)]
    return data['strings'][v[0]] if isinstance(v,list) else v


for feed,agency in feeds.items():
    folder = root/'source_gtfs'/('amtrak_official' if feed=='sle' else feed)/'feed'

    def read(name):
        with (folder/(name+'.txt')).open(encoding='utf-8-sig') as f:
            yield from csv.DictReader(f)

    routes = {r['route_id'] for r in read('routes') if r['route_type']=='2'
              and (feed!='sle' or r['agency_id']=='1230')}
    trips = {r['trip_id'] for r in read('trips') if r['route_id'] in routes
             and not (feed=='njt' and r.get('block_id','').startswith(('PJBUS','GBUS')))}
    excluded = {'mnr':{'184','651'},'lirr':{'86'}}.get(feed,set())
    expected = Counter(r['trip_id'] for r in read('stop_times')
                       if r['trip_id'] in trips and r['stop_id'] not in excluded)
    actual = Counter()
    for row in data['trips']:
        if value(row,'agency')==agency and value(row,'sourcePdf').startswith(feed+'_'):
            actual[value(row,'staticTripId')] += len(row[-1])
    print(feed, len(actual), "trips,", sum(actual.values()), "calls")
    assert actual == expected, (feed, (expected-actual).most_common(3), (actual-expected).most_common(3))
