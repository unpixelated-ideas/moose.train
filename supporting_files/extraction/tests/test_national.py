import unittest

from gtfs_importer import default_feed_configs, pacific_calls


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
