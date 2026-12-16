import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from caltrain import prepare, STATIONS


class CaltrainTest(unittest.TestCase):
    def test_parent_stations(self):
        self.assertEqual(len({v[0] for v in STATIONS.values()}), 31)
        self.assertEqual(STATIONS["sj_diridon"], ("AMT_SJC", "San Jose Diridon"))
        self.assertEqual(STATIONS["santa_clara"], ("AMT_SCC", "Santa Clara"))
        self.assertEqual(STATIONS["stanford"][0], "CAL_STANFORD")

    def test_platform_normalization_and_mlk(self):
        platforms = [dict(stop_id=p, parent_station="sj_diridon") for p in ["70261", "70262"]]
        dates = [dict(date="20270127", holiday_name="Martin Luther King Jr. Day", exception_type=kind)
                 for kind in ("1", "2")] + [dict(date="20270127", holiday_name="Other")]
        tables = {"stops.txt": platforms, "calendar_dates.txt": dates,
                  "routes.txt": [dict(route_id="R", agency_id="1000", route_type="2", route_short_name="Local Weekend")],
                  "trips.txt": [dict(route_id="R", trip_id="T")],
                  "stop_times.txt": [dict(trip_id="T", stop_id=p["stop_id"]) for p in platforms]}
        prepare(tables)
        self.assertEqual({s["stop_name"] for s in platforms}, {"San Jose Diridon"})
        self.assertEqual(tables["routes.txt"][0]["route_long_name"], "Local")
        self.assertEqual([d["date"] for d in dates], ["20270118", "20270118", "20270127"])
