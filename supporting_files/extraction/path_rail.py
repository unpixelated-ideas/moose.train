"""PATH uses platform IDs without parent links. Match verified station names."""
STATIONS = {
    '9th Street': 'PATH_09S', '14th Street': 'PATH_14S', '23rd Street': 'PATH_23S',
    '33rd Street': 'PATH_33S', 'Christopher Street': 'PATH_CHR', 'Exchange Place': 'PATH_EXP',
    'Grove Street': 'PATH_GRV', 'Harrison, NJ': 'PATH_HAR', 'Hoboken': 'NJT_63',
    'Journal Square': 'PATH_JSQ', 'Newport': 'PATH_NEW', 'Newark Penn': 'NWK',
    'World Trade Center': 'PATH_WTC',
}
LINES = {
    'RED': 'Newark – World Trade Center', 'GRE': 'Hoboken – World Trade Center',
    'YEL': 'Journal Square – 33rd Street', 'BLU': 'Hoboken – 33rd Street',
    'ATW': 'Journal Square – 33rd Street via Hoboken',
}


def validate(normalized, rows):
    if {row['station_id'] for row in rows} != set(STATIONS.values()):
        raise ValueError('Review PATH station coverage')
    if {row['service_name'] for row in rows} != set(LINES.values()):
        raise ValueError('Review PATH route coverage')
    for line in LINES:
        if {t['direction_id'] for t in normalized['trips'] if t['source_route_id'] == line} != {'0','1'}:
            raise ValueError('Missing PATH direction on ' + line)


def config():
    from gtfs_importer import GtfsFeedConfig, RouteFilter
    return GtfsFeedConfig(
        'path', 'PATH', 'https://www.panynj.gov/content/dam/path/gtfs/PATH_GTFS.zip',
        zip_filename='PATH_GTFS.zip', route_filter=RouteFilter(include_route_types={'1'}),
        stop_name_aliases={'Newark': 'Newark Penn', 'Harrison': 'Harrison, NJ'},
        station_id_map=STATIONS, route_service_names=LINES, route_names=LINES,
        validate_output=validate)
