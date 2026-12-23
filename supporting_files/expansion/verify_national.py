"""Compare every passenger rail call against the national Amtrak feed."""
import csv
import gzip
import io
import json
import sys
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "extraction"))
from gtfs_importer import service_dates

archive = ZipFile(root / "source_gtfs/amtrak_official/GTFS.zip")
national = json.loads((root / "reference/amtrak_national.json").read_text())


def rows(table):
    return csv.DictReader(io.TextIOWrapper(archive.open(table + ".txt"), encoding="utf-8-sig"))


def minutes(value):
    h, m, _ = map(int, value.split(":"))
    return h * 60 + m


def unpack(keys, values):
    return dict(zip(keys, (data["strings"][v[0]] if isinstance(v, list) else v for v in values)))


rail = {r["route_id"]: r for r in rows("routes") if r["route_type"] == "2"}
trains = {r["trip_id"]: r for r in rows("trips") if r["route_id"] in rail}
expected = defaultdict(list)
dates = service_dates(rows("calendar"), rows("calendar_dates") if "calendar_dates.txt" in archive.namelist() else [], [])
via_calls = defaultdict(list)
for row in rows("stop_times"):
    key = row["trip_id"]
    if key not in trains or row["stop_id"] == "CBN":
        continue
    train = trains[key]
    agency = rail[train["route_id"]]["agency_id"]
    if agency == "157" and row["stop_id"] in {"AST", "SCA", "OKL", "GMS"}:
        via_calls[key].append(row)
        continue
    elif agency != "51":
        continue
    if row["stop_id"] == "TWO":
        north = train["trip_short_name"] == "63"
        row.update(pickup_type=str(int(north)), drop_off_type=str(int(not north)))
    expected[key].append(row)

# Independently check that Amtrak trips partition each VIA timetable.
for via_id, extra in via_calls.items():
    via = trains[via_id]
    number = {"7097": "64", "7098": "63"}[via["trip_short_name"]]
    operating = dates[via["service_id"]]
    covered = set()
    for key, calls in expected.items():
        train = trains[key]
        if train["trip_short_name"] != number or not any(c["stop_id"] == "TWO" for c in calls):
            continue
        days = dates[train["service_id"]]
        if days.isdisjoint(operating):
            continue
        assert days <= operating and days.isdisjoint(covered), ("Invalid Maple Leaf overlap", key, via_id)
        covered.update(days)
        calls.extend(dict(row) for row in extra)
    assert covered == operating, ("Uncovered VIA dates", via_id, sorted(operating - covered)[:5])

# The Cascades timetable lists 8:25 and 17:55 BC departures and
# 13:30 and 23:00 arrivals in winter. Verify those calls independently.
zones = {r["stop_id"]: r.get("stop_timezone") for r in rows("stops")}
for key, calls in expected.items():
    calls.sort(key=lambda r: int(r["stop_sequence"]))
    rollover = 0
    for pos, call in enumerate(calls):
        adjustment = 0
        if call["stop_id"] == "VAN" and pos and zones["VAN"] == "America/Vancouver":
            if minutes(call["arrival_time"]) - minutes(calls[pos-1]["departure_time"]) > 1320:
                adjustment, rollover = 60, -1440
        call["adjustment"] = adjustment + rollover
        if call["stop_id"] == "VAC":
            scheduled = {"516": 930, "517": 625, "518": 1500, "519": 1195}.get(trains[key]["trip_short_name"])
            if scheduled and abs(minutes(call["departure_time"]) + rollover - scheduled) == 60:
                call["adjustment"] = scheduled - minutes(call["departure_time"])
data = json.load(gzip.open(root / "assets/schedule/search.json.gz"))
seen = set()
stations = set()
count = 0
for packed in data["trips"]:
    trip = unpack(data["tripFields"], packed)
    if trip["agency"] != "Amtrak":
        continue
    key = trip["staticTripId"]
    assert key not in seen, key
    seen.add(key)
    source = trains[key]
    assert source["service_id"] == trip["staticServiceId"]
    assert source["trip_short_name"] == trip["train"]
    assert source["route_id"] == trip["staticRouteId"]
    calls = sorted(expected[key], key=lambda r: minutes(r["arrival_time"]) + r["adjustment"])
    assert len(calls) == len(packed[-1]), (key, len(calls), len(packed[-1]))
    for raw, entry in zip(calls, packed[-1]):
        stop = unpack(data["stopFields"], entry)
        code = raw["stop_id"]
        if code in national:
            assert stop["id"] == "AMT_" + ("LAK" if code == "LKL" else code), (key, code)
            assert stop["name"] == national[code][0]
        for field in ("arrival", "departure"):
            assert stop[field] == minutes(raw[field + "_time"]) + raw["adjustment"], (key, code)
        assert stop["pickupType"] == raw["pickup_type"] and stop["dropOffType"] == raw["drop_off_type"], (key, code)
        stations.add(stop["id"])
        count += 1
assert set(expected) == seen, set(expected) - seen
assert "AMT_TWO" in stations and "AMT_MTR" in stations and "AMT_VAC" in stations
print(len(seen), "Amtrak trips,", count, "passenger calls,", len(stations), "physical stations")
