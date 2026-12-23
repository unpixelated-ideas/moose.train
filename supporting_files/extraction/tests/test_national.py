import unittest

from gtfs_importer import default_feed_configs, maple_leaf_calls, pacific_calls


class NationalRailTests(unittest.TestCase):
    def test_distinct_and_shared_locations(self):
        cfg = next(c for c in default_feed_configs() if c.feed_id == "amtrak")
        self.assertIn("CBN", cfg.exclude_stop_ids)
        self.assertEqual(cfg.stop_id_station_names["LAK"], cfg.stop_id_station_names["LKL"])
        self.assertNotEqual(cfg.stop_id_station_names["VAC"], cfg.stop_id_station_names["VAN"])
        self.assertNotEqual(cfg.station_id_map["Portland, OR"], cfg.station_id_map["Portland, ME"])

    def test_vancouver_day_rollover(self):
        for zone, clocks in [
            ("America/Vancouver", ("10:25", "17:30", "41:09", "42:35")),
            ("America/Los_Angeles", ("11:25", "17:30", "18:09", "18:35")),
            ("America/Los_Angeles", ("10:25", "17:30", "18:09", "18:35")),
        ]:
            stops = ["VAC", "KEL", "VAN", "PDX"]
            tables = {"stops.txt": [{"stop_id": k, "stop_timezone": zone} for k in stops]}
            calls = [dict(trip_id="a", stop_id=k, stop_sequence=str(i),
                          arrival_time=v+":00", departure_time=v+":00")
                     for i, (k, v) in enumerate(zip(stops, clocks))]
            result = pacific_calls(tables, [dict(trip_id="a", trip_short_name="517")], calls)
            self.assertEqual([r["departure_time"] for r in result],
                             ["10:25:00", "17:30:00", "18:09:00", "18:35:00"])

    def test_maple_leaf_split_calendar(self):
        trips = [dict(trip_id=key, trip_short_name="64", service_id=key)
                 for key in ("winter", "spring")]
        calls = [dict(trip_id=t["trip_id"], stop_id="TWO", arrival_time="8:20:00")
                 for t in trips]
        tables = {
            "routes.txt": [dict(route_id="v", agency_id="157", route_long_name="Maple Leaf")],
            "trips.txt": [dict(route_id="v", trip_id="via", service_id="both", trip_short_name="7097")],
            "stop_times.txt": [dict(trip_id="via", stop_id="OKL", arrival_time="8:45:00")],
            "calendar.txt": [
                dict(service_id=key, start_date=start, end_date=end, sunday="1", monday="1")
                for key, start, end in [("winter", "20270103", "20270103"),
                                        ("spring", "20270104", "20270104"),
                                        ("both", "20270103", "20270104")]],
            "calendar_dates.txt": [],
        }
        result = maple_leaf_calls(tables, trips, calls)
        for key in ("winter", "spring"):
            stops = [r for r in result if r["trip_id"] == key]
            self.assertEqual([r["stop_id"] for r in stops], ["TWO", "OKL"])
            self.assertEqual(stops[0]["pickup_type"], "0")

        tables["calendar_dates.txt"].append(dict(service_id="both", date="20270104", exception_type="2"))
        with self.assertRaisesRegex(ValueError, "spring.*7097"):
            maple_leaf_calls(tables, trips, calls)
