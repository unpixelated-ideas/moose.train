"""VRE station identity and timetable boundary checks."""
import csv
import io
from pathlib import Path
import sys
import unittest
import zipfile

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / 'extraction'))
import vre


class VreTests(unittest.TestCase):
    def test_lorton_is_separate(self):
        ids = vre.config().station_id_map
        self.assertEqual(len(set(ids.values())), 19)
        self.assertNotIn("LOR", ids.values())
        self.assertEqual(ids["Washington Union Station"], "WAS")
        self.assertEqual(ids["Lorton VRE"], "VRE_LORTON")

    def test_public_platforms_resolve(self):
        with zipfile.ZipFile(root / "source_gtfs/vre/vre.zip") as archive:
            tables = {name: list(csv.DictReader(io.TextIOWrapper(archive.open(name), encoding='utf-8-sig')))
                      for name in ('stops.txt', 'trips.txt', 'stop_times.txt', 'calendar.txt', 'calendar_dates.txt')}
        vre.prepare(tables)
        names = {r["stop_id"]: r["stop_name"] for r in tables["stops.txt"]}
        used = {names[r["stop_id"]] for r in tables["stop_times.txt"]}
        self.assertEqual(used, set(vre.config().station_id_map))
        self.assertNotIn("Station Monitor", used)

    def test_january_change_and_exceptions(self):
        trains = list(vre.SUSPENDED) + ["335", "312", "300"]
        tables = {
            "calendar.txt": [dict(service_id="Regular", start_date="20260504", end_date="20270315")],
            "calendar_dates.txt": [dict(service_id="Regular", date=day, exception_type="2")
                                   for day in ("20261225", "20270118")],
            "trips.txt": [dict(trip_id=n, trip_short_name=n, service_id="Regular") for n in trains],
            "stop_times.txt": [],
        }
        calls = {n: [dict(stop_id=str(i), stop_sequence=str(i)) for i in range(10)] for n in trains}
        vre.apply_january_revision(tables, calls, {"3": {"stop_name": "Alexandria"}})
        self.assertEqual(tables["calendar.txt"][0]["end_date"], "20270103")
        self.assertEqual(tables["calendar.txt"][1]["start_date"], "20270104")
        self.assertEqual([r["service_id"] for r in tables["calendar_dates.txt"]], ["Regular", "VRE-Jan04"])
        self.assertEqual([r["trip_short_name"] for r in tables["trips.txt"] if r["service_id"] == "VRE-Jan04"],
                         ["335", "312", "300"])
        self.assertEqual(tables["stop_times.txt"][0]["departure_time"], "18:48:00")
        self.assertEqual(tables["stop_times.txt"][7]["departure_time"], "07:26:00")
        vre.apply_january_revision(tables, calls, {})
        self.assertEqual(len(tables["calendar.txt"]), 2)

    def test_native_schedule_is_untouched(self):
        calendar = [dict(service_id="Regular", start_date="20270104", end_date="20270401")]
        vre.apply_january_revision({"calendar.txt": calendar}, {}, {})
        self.assertEqual(len(calendar), 1)
