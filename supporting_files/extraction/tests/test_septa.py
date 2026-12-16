import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import septa


class SeptaThroughService(unittest.TestCase):
    def setUp(self):
        self.tables = {
            'routes.txt': [dict(route_id=k, agency_id='SEPTA', route_type='2', route_long_name=k)
                           for k in septa.LINES],
            'stops.txt': [dict(stop_id=k, stop_name=k) for k in ['90004','90005','90006']],
            'trips.txt': [dict(trip_id=k, service_id='weekday', direction_id='0', block_id='101', route_id=k)
                          for k in ['MED','LAN']],
            'transfers.txt': [dict(from_trip_id='MED', to_trip_id='LAN', transfer_type='4',
                                   from_stop_id='90005', to_stop_id='90005')],
            'stop_times.txt': [dict(trip_id=k, stop_id=s, stop_sequence=str(i), arrival_time=t,
                                    departure_time=t, pickup_type='0', drop_off_type='0')
                               for i, (k,s,t) in enumerate([('MED','90004','23:55:00'),
                                                           ('MED','90005','24:00:00'),
                                                           ('LAN','90005','24:00:00'),
                                                           ('LAN','90006','24:05:00')],1)]
        }

    def test_one_seat_after_midnight(self):
        names = septa.prepare(self.tables)
        self.assertEqual(names['Philadelphia 30th Street'], 'PHL')
        self.assertEqual(len(self.tables['trips.txt']), 1)
        self.assertEqual(self.tables['trips.txt'][0]['onward_line'], 'LAN')
        self.assertEqual([s['stop_id'] for s in self.tables['stop_times.txt']], ['90004','90005','90006'])

    def test_number_alone_does_not_guarantee_through_service(self):
        self.tables['transfers.txt'].clear()
        with self.assertRaisesRegex(ValueError, 'through train'):
            septa.prepare(self.tables)

    def test_mismatched_times_require_review(self):
        self.tables['stop_times.txt'][2]['departure_time'] = '24:30:00'
        with self.assertRaisesRegex(ValueError, 'through train'):
            septa.prepare(self.tables)

    def test_no_join_across_calendars(self):
        self.tables['trips.txt'][1]['service_id'] = 'saturday'
        self.tables['transfers.txt'].clear()
        septa.prepare(self.tables)
        self.assertEqual(len(self.tables['trips.txt']), 2)
