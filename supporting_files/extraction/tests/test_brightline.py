import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from brightline import config, prepare


class BrightlineTest(unittest.TestCase):
    def direction(self, stops):
        trip = {"trip_id": "test"}
        tables = {"trips.txt": [trip], "stops.txt": [],
                  "stop_times.txt": [{"trip_id": "test", "stop_sequence": str(i),
                                      "stop_id": key} for i, key in reversed(list(enumerate(stops, 1)))]}
        prepare(tables)
        return trip["direction_id"]

    def test_short_turn_and_skipped_stop(self):
        self.assertEqual(self.direction(["EKW", "AVE", "FBT", "WPT"]), "0")
        self.assertEqual(self.direction(["WPT", "RRN", "FBT", "AVE", "EKW"]), "1")

    def test_unexpected_pattern(self):
        with self.assertRaises(ValueError):
            self.direction(["MCO", "FBT", "WPT"])

    def test_separate_facilities(self):
        ids = set(config().station_id_map.values())
        self.assertEqual(ids, {"BL_MCO", "BL_WPT", "BL_RRN", "BL_FBT", "BL_AVE", "BL_EKW"})
