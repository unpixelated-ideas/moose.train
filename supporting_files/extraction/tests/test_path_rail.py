"""Guard against accidental platform duplication and unpublished train numbers."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from gtfs_importer import canonical_stop_name
from path_rail import config, LINES, STATIONS, validate


class PathRailTests(unittest.TestCase):
    def test_interchanges_and_nearby_facilities(self):
        feed = config()
        for raw, code in [('Newark','NWK'), ('Hoboken','NJT_63'), ('Harrison','PATH_HAR'),
                          ('33rd Street','PATH_33S'), ('World Trade Center','PATH_WTC')]:
            self.assertEqual(feed.station_id_map[canonical_stop_name(feed, raw)], code)
        self.assertEqual(len(set(STATIONS.values())), 13)
        self.assertNotIn('HAR', STATIONS.values())
        self.assertNotIn('NYP', STATIONS.values())

    def test_non_path_modes_excluded(self):
        allowed = config().route_filter.allows
        self.assertTrue(allowed({'route_type':'1'}))
        for mode in ['0','2','3','4']:
            self.assertFalse(allowed({'route_type':mode}))

    def test_incomplete_direction_is_rejected(self):
        normalized = {'trips':[dict(source_route_id=k, direction_id=d)
                               for k in LINES for d in ('0','1')]}
        rows = [dict(service_name=line, station_id=code) for line in LINES.values()
                for code in STATIONS.values()]
        validate(normalized, rows)
        normalized['trips'].pop()
        with self.assertRaisesRegex(ValueError, 'Missing PATH direction'):
            validate(normalized, rows)
