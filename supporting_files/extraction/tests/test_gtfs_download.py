"""Regression tests for temporary upstream GTFS download failures."""
import io
import sys
import unittest
import urllib.error
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from gtfs_importer import DOWNLOAD_RETRY_DELAYS, download_zip, import_feed
from njt import RAIL_URL, njt_feed_config
from test_njt_importer import TODAY, njt_files, write_gtfs_zip


def http_error(status, headers=None):
    return urllib.error.HTTPError(RAIL_URL, status, "source error", headers or {}, io.BytesIO())


class DownloadRetryTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.archive = self.root / "rail_data.zip"
        self.archive.write_bytes(b"previous archive")
        self.sleep = self.enterContext(patch("gtfs_importer.time.sleep"))
        self.urlopen = self.enterContext(patch("gtfs_importer.urllib.request.urlopen"))

    def valid_zip(self):
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as archive:
            archive.writestr("agency.txt", "agency_id\n1\n")
        return buffer.getvalue()

    def test_njt_503_then_fresh_validated_import(self):
        write_gtfs_zip(self.root, "njt", "rail_data.zip", njt_files())
        src = self.root / "supporting_files/source_gtfs/njt/rail_data.zip"
        official_bytes = src.read_bytes()
        src.unlink()
        self.urlopen.side_effect = [http_error(503), http_error(503), io.BytesIO(official_bytes)]
        result = import_feed(self.root, njt_feed_config(today=TODAY), lambda name: "UNMAPPED")
        self.assertEqual(result.errors, [])
        self.assertEqual(result.metadata["success"], "true")
        self.assertTrue(result.rows)
        self.assertEqual(src.read_bytes(), official_bytes)
        self.assertEqual(self.urlopen.call_count, 3)
        self.assertEqual([call.args[0] for call in self.sleep.call_args_list], [10, 30])
        self.assertEqual(self.urlopen.call_args.kwargs["timeout"], 45)

    def test_exhausted_503_preserves_previous_archive_and_cleans_temporary_file(self):
        self.urlopen.side_effect = [http_error(503) for _ in range(5)]
        with self.assertRaises(urllib.error.HTTPError) as error:
            download_zip(RAIL_URL, self.archive)
        self.assertEqual(error.exception.code, 503)
        self.assertEqual(self.urlopen.call_count, 5)
        self.assertEqual([call.args[0] for call in self.sleep.call_args_list], list(DOWNLOAD_RETRY_DELAYS))
        self.assertEqual(self.archive.read_bytes(), b"previous archive")
        self.assertEqual(list(self.root.iterdir()), [self.archive])

    def test_permanent_http_error_fails_without_retry(self):
        self.urlopen.side_effect = http_error(404)
        with self.assertRaises(urllib.error.HTTPError):
            download_zip(RAIL_URL, self.archive)
        self.urlopen.assert_called_once()
        self.sleep.assert_not_called()
        self.assertEqual(self.archive.read_bytes(), b"previous archive")

    def test_retry_after_is_respected(self):
        data = self.valid_zip()
        self.urlopen.side_effect = [http_error(503, {"Retry-After": "45"}), io.BytesIO(data)]
        download_zip(RAIL_URL, self.archive)
        self.sleep.assert_called_once_with(45)
        self.assertEqual(self.archive.read_bytes(), data)

    def test_retry_after_beyond_budget_fails_without_retry(self):
        self.urlopen.side_effect = http_error(503, {"Retry-After": "300"})
        with self.assertRaises(urllib.error.HTTPError):
            download_zip(RAIL_URL, self.archive)
        self.urlopen.assert_called_once()
        self.sleep.assert_not_called()
        self.assertEqual(self.archive.read_bytes(), b"previous archive")

    def test_timeout_then_success(self):
        data = self.valid_zip()
        self.urlopen.side_effect = [urllib.error.URLError(TimeoutError("timed out")), io.BytesIO(data)]
        download_zip(RAIL_URL, self.archive)
        self.sleep.assert_called_once_with(10)
        self.assertEqual(self.archive.read_bytes(), data)

    def test_successful_http_response_must_still_be_a_valid_zip(self):
        self.urlopen.side_effect = [http_error(503), io.BytesIO(b"<html>Unavailable</html>")]
        with self.assertRaisesRegex(ValueError, "Invalid GTFS zip"):
            download_zip(RAIL_URL, self.archive)
        self.assertEqual(self.archive.read_bytes(), b"previous archive")
        self.assertEqual(list(self.root.iterdir()), [self.archive])


if __name__ == "__main__":
    unittest.main()
