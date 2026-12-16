"""Northern New England station identity and seasonal service."""
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from test_gtfs_importer import base_files, station_id_for, write_gtfs_zip
from gtfs_importer import default_feed_configs, import_feed


class NewEnglandTests(unittest.TestCase):
    def setUp(self):
        self.config = next(c for c in default_feed_configs() if c.feed_id == "amtrak")

    def test_existing_station_codes_remain_separate(self):
        self.assertEqual(self.config.station_id_map["Portland, ME"], "AMT_POR")
        self.assertEqual(self.config.station_id_map["Brattleboro"], "AMT_BRA")

    def test_seasonal_stop_requires_a_call(self):
        files = base_files(agency_id="51")
        files["routes.txt"][0]["route_long_name"] = "Downeaster"
        for stop, event, code in zip(files["stops.txt"], files["stop_times.txt"], ["SAO", "POR"]):
            stop.update(stop_id=code, stop_name=code)
            event["stop_id"] = code
        files["stops.txt"].append(dict(files["stops.txt"][0], stop_id="ORB", stop_name="Old Orchard Beach"))
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            for expected in [["SAO", "AMT_POR"], ["SAO", "ORB", "AMT_POR"]]:
                write_gtfs_zip(root, "amtrak_official", "GTFS.zip", files)
                result = import_feed(root, self.config, station_id_for, download=False)
                self.assertFalse(result.errors)
                self.assertEqual([r["station_id"] for r in result.rows], expected)
                files["stop_times.txt"][-1]["stop_sequence"] = "3"
                files["stop_times.txt"].insert(1, dict(files["stop_times.txt"][0], stop_id="ORB",
                    stop_sequence="2", arrival_time="08:30:00", departure_time="08:30:00"))
