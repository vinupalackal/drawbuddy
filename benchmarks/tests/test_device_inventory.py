import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "harness"))
import device_inventory as inventory
from serve import inventory_address, InventoryHandler


class DeviceInventoryTests(unittest.TestCase):
    def test_mac_allowlists_display_fields_and_collects_power(self):
        output = {
            ("system_profiler", "SPDisplaysDataType", "-json"): json.dumps({"SPDisplaysDataType": [{
                "sppci_model":"Apple M5", "spdisplays_metal":"Metal 4", "serialNumber":"private",
                "spdisplays_ndrvs":[{"_spdisplays_pixels":"3024 x 1964",
                    "_spdisplays_resolution":"1512 x 982 @ 120Hz", "serialNumber":"private"}]}]}),
            ("sysctl", "-n", "hw.model"): "Mac17,2",
            ("pmset", "-g", "batt"): "Now drawing from 'AC Power'\nPrivate battery id",
        }
        result = inventory.mac_observations(lambda *args: output.get(args, ""))
        self.assertEqual(result["refreshHz"], [120])
        self.assertEqual(result["model"], "Mac17,2")
        self.assertEqual(result["power"], "AC")
        self.assertNotIn("private", json.dumps(result))
        self.assertIsNone(inventory.mac_observations(lambda *_: "malformed")["gpu"])

    def test_linux_probes_filter_raw_data_and_handle_wayland_missing(self):
        files = {"/proc/cpuinfo": "model name : Example CPU\nSerial : private",
                 "/proc/meminfo": "MemTotal: 8192 kB", "/etc/os-release": 'PRETTY_NAME="Ubuntu 24.04"'}
        outputs = {("lscpu", "-p=Core,Socket"): "# comment\n0,0\n0,0\n1,0",
                   ("xrandr", "--current"): "   1920x1080    144.00*+   60.00"}
        result = inventory.linux_observations(lambda *args: outputs.get(args, ""), files.get)
        self.assertEqual(result["memoryBytes"], 8388608)
        self.assertEqual(result["physicalCores"], 2)
        self.assertEqual(result["refreshHz"], [144])
        self.assertNotIn("private", json.dumps(result))
        self.assertIsNone(inventory.linux_observations(lambda *_: "", files.get)["displayResolution"])

    def test_windows_parse_and_browser_map(self):
        result, browsers = inventory.windows_observations(lambda *_: json.dumps({
            "model":"Example PC","osBuild":"26100","gpu":["Example GPU"],"serialNumber":"private",
            "browsers":{"Chrome":"158.0.1","Edge":"158.0.2"}}))
        self.assertEqual(result["osBuild"], "26100")
        self.assertEqual(result["gpu"], ["Example GPU"])
        self.assertEqual(browsers["Edge"], "158.0.2")
        self.assertNotIn("serialNumber", result)

    def mobile(self):
        record = {"schema":inventory.SCHEMA,"decision":"DB-D19","role":"DB-DEV-05","platform":"iPadOS",
                  "source":"browser-capability-page","collectedAt":"2026-12-04T05:00:00Z",
                  "physicalAccess":"UNVERIFIED","observed":{"secureContext":False,"webgl":False},
                  "browserIdentities":{"Safari":None},"ownerProvided":{"applePencil":"UNVERIFIED"}}
        record.update(missing=inventory.missing_fields(record),blockers=inventory.blockers(record))
        return record

    def test_schema_keeps_false_and_rejects_unapproved_claims(self):
        record = self.mobile()
        inventory.validate(record)
        self.assertIn("SECURE_CONTEXT_NOT_OBSERVED",record["blockers"])
        self.assertIn("ownerProvided.applePencil",record["missing"])
        self.assertNotIn("observed.webgl",record["missing"])
        for modified in ({**record,"role":"DB-DEV-99"}, {**record,"physicalAccess":"VERIFIED"},
                         {**record,"platform":"Android"}, {**record,"browserIdentities":{"Chrome":"158.0"}},
                         {**record,"observed":{"secureContext":"yes"}}):
            with self.assertRaises(ValueError):
                inventory.validate(modified)

    def test_provenance_is_exact_and_duplicate_import_does_not_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            source = root / "source.json"
            source.write_text(json.dumps(self.mobile(),indent=2))
            destination = inventory.import_inventory(source,root / "evidence")
            self.assertEqual(destination.read_bytes(),source.read_bytes())
            digest = hashlib.sha256(source.read_bytes()).hexdigest()
            self.assertEqual(destination.stem,digest)
            provenance = destination.with_suffix(".provenance")
            initial = provenance.read_bytes()
            self.assertEqual(inventory.import_inventory(source,root / "evidence"),destination)
            self.assertEqual(provenance.read_bytes(),initial)
            self.assertEqual(json.loads(initial)["physicalAccess"],"UNVERIFIED")

    def test_sensitive_fields_and_duplicate_keys_rejected(self):
        for owner in ({"serialNumber":"abc"}, {"model":"person@example.org"},
                      {"inputAccessories":"C:\\Users\\Personal"}, {"model":"serial number: private"}):
            with self.assertRaises(ValueError):
                inventory.validate({**self.mobile(),"ownerProvided":owner})
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "duplicate.json"
            path.write_text('{"role":"DB-DEV-01","role":"DB-DEV-05"}')
            with self.assertRaisesRegex(ValueError,"Duplicate"):
                inventory.read_json(path)

    def test_desktop_role_checks_os_and_keeps_missing_browser(self):
        with patch.object(inventory.platform, "system", return_value="Linux"), \
                patch.object(inventory, "linux_observations", return_value={}), \
                patch.object(inventory, "installed_browsers", return_value={"Chrome":"158.0"}):
            with self.assertRaises(ValueError):
                inventory.collect("DB-DEV-01", {})
            record = inventory.collect("DB-DEV-03", {})
        self.assertEqual(record["browserIdentities"],{"Chrome":"158.0","Firefox":None})
        self.assertIn("browserIdentities.Firefox",record["missing"])

    def test_lan_mode_binds_private_interfaces_and_serves_only_page(self):
        self.assertEqual(inventory_address("192.168.1.2"), "192.168.1.2")
        for address in ("0.0.0.0", "127.0.0.1", "8.8.8.8", "100.64.0.2"):
            with self.assertRaises(ValueError):
                inventory_address(address)
        handler = object.__new__(InventoryHandler)
        handler.path = "/a/index.html"
        with patch.object(handler, "send_error") as error:
            handler.do_GET()
            error.assert_called_once_with(404)
