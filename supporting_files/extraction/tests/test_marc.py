"""MARC platform, holiday and refresh safeguards."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import marc


class MarcTests(unittest.TestCase):
    def fixture(self):
        return {
            'stops.txt': [{'stop_name': name} for name in (
                'PENN STATION MARC nb', 'PENN STATION MARC sb', 'CAMDEN STATION MARC')],
            'trips.txt': [{'trip_short_name': 'Train 433'}],
            'calendar.txt': [dict(service_id=s, thursday=th, friday=fr,
                                  start_date='20260101', end_date='20271231')
                             for s, th, fr in [('101P', '1', '1'), ('101PennR', '0', '0')]],
            'calendar_dates.txt': [],
        }

    def test_platform_mapping_and_train_label(self):
        tables = self.fixture()
        marc.prepare(tables)
        ids = marc.config().station_id_map
        self.assertEqual([ids[r['stop_name']] for r in tables['stops.txt']], ['BAL', 'BAL', 'MARC_12006'])
        self.assertEqual(tables['trips.txt'][0]['trip_short_name'], '433')
        self.assertEqual(len(set(ids.values())), 42)

    def test_missing_december_exceptions(self):
        tables = self.fixture()
        marc.prepare(tables)
        rows = tables['calendar_dates.txt']
        for day in ['20261224', '20261231']:
            self.assertEqual({(r['service_id'], r['exception_type']) for r in rows if r['date'] == day},
                             {('101P', '2'), ('101PennR', '1')})
        self.assertEqual([r['exception_type'] for r in rows if r['date'] == '20261225'], ['2'])

    def test_existing_exceptions_take_precedence(self):
        tables = self.fixture()
        official = dict(date='20261224', service_id='101P', exception_type='2')
        tables['calendar_dates.txt'].append(official.copy())
        marc.prepare(tables)
        self.assertEqual([r for r in tables['calendar_dates.txt'] if r['date'] == '20261224'], [official])

    def test_unknown_station_fails_closed(self):
        tables = self.fixture()
        tables['stops.txt'].append({'stop_name': 'UNREVIEWED MARC nb'})
        with self.assertRaises(KeyError):
            marc.prepare(tables)
