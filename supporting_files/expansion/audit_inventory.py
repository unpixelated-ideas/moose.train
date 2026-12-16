"""Reconcile the versioned schedule with the published station inventory."""
import datetime as dt
import gzip
import json
import sys
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parent
assets = root.parent / 'assets/schedule'
asof = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv)>1 else dt.date.today()
data = json.load(gzip.open(assets / 'search.json.gz'))


def decode(keys, row):
    return dict(zip(keys, (data['strings'][v[0]] if isinstance(v,list) else v for v in row)))


def future(t):
    start = max(asof, dt.date.fromisoformat(t['serviceStartDate']))
    end = dt.date.fromisoformat(t['serviceEndDate'])
    dates = set(t['serviceDates'].split(',')) - {''}
    days = {'daily':range(7),'':range(7),'weekday':range(5),'weekend':[5,6],
            'saturday':[5],'sunday':[6],'friday':[4],'monday_through_thursday':range(4)}
    if dates and t['serviceDays'] in ('','daily'):
        return any(start.isoformat() <= date <= end.isoformat() and
                   'does not operate '+date not in t['rawNotes'].lower() for date in dates)
    while start <= end:
        if (start.weekday() in days[t['serviceDays']] or start.isoformat() in dates) and (
                'does not operate '+start.isoformat() not in t['rawNotes'].lower()):
            return True
        start += dt.timedelta(days=1)
    return False


stations, routes, groups = defaultdict(set), defaultdict(set), defaultdict(set)
active, live, departures, arrivals = set(), set(), set(), set()
end_dates = defaultdict(list)
names = {l[1:].split(' | ')[0]:l.split(' | ')[1] for l in (root/'STATION_COVERAGE.md').read_text().splitlines() if ' | ' in l and l.startswith('|')}
for row in data['trips']:
    t = decode(data['tripFields'],row)
    agency = t['agency']
    route = (agency,t['service'])
    end_dates[agency].append(t['serviceEndDate'])
    runs = future(t)
    if runs:
        live.add(route)
    for i,stop in enumerate(row[-1]):
        s = decode(data['stopFields'],stop)
        k = s['id']
        stations[k].add(agency)
        routes[route].add(k)
        groups[names[k]].add(k)
        if runs:
            active.add(k)
            if i < len(row[-1])-1 and str(s['pickupType'])!='1':
                departures.add(k)
            if i and str(s['dropOffType'])!='1':
                arrivals.add(k)

assert set(names)==set(stations)
shared = {k for k,v in stations.items() if len(v)>1}
duplicates = {n:v for n,v in groups.items() if len(v)>1}
print(len(names),len(active),len(shared),len(duplicates),len(routes),len(live))
print('expired',sorted(set(routes)-live))
out = [f'# National inventory as of {asof}', '', 'Schedule '+(assets/'version.txt').read_text().strip()+'. Counts use distinct physical IDs in the schedule. Operator rows overlap. The last date is the latest calendar endpoint across that operator, not a guarantee for every route.', '',
       '|Operator|Services|Stations|Current or future|Shared|Last date|','|---|---:|---:|---:|---:|---|']
for agency in sorted(end_dates):
    ids = {k for k,v in stations.items() if agency in v}
    out.append(f'|{agency}|{sum(a==agency for a,r in routes)}|{len(ids)}|{len(ids&active)}|{len(ids&shared)}|{max(end_dates[agency])}|')
print(*out[5:],sep='\n')
out += ['', '## Stations requiring review','']
for k in sorted(set(names)-(departures&arrivals)):
    reason = 'No remaining service' if k not in active else 'No boarding' if k not in departures else 'No alighting'
    out.append(f'- {names[k]} ({k}) — {reason}')
    print(out[-1])
out += ['', '## Services', '', '|Operator|Service|Station IDs|Remaining service|','|---|---|---:|---|']
for a,r in sorted(routes):
    out.append(f'|{a}|{r}|{len(routes[a,r])}|{"Yes" if (a,r) in live else "No"}|')
out += ['', '## Shared stations','']
for k in sorted(shared,key=names.get):
    out.append(f'- {names[k]} ({k}) — '+', '.join(sorted(stations[k])))
out += ['', '## Identical station names at distinct locations','']
for name,ids in sorted(duplicates.items()):
    out.append(f'- {name} — '+', '.join(sorted(ids)))
(root/'NATIONAL_INVENTORY.md').write_text('\n'.join(out)+'\n')
