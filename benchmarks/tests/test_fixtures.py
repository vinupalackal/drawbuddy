import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class FixtureTests(unittest.TestCase):
    def test_regeneration(self):
        with tempfile.TemporaryDirectory() as first, tempfile.TemporaryDirectory() as second:
            for out in (first, second):
                subprocess.run([sys.executable, ROOT / "shared/generate.py", out], check=True)
            manifest = (ROOT / "fixtures/manifest.json").read_bytes()
            self.assertEqual((Path(first) / "manifest.json").read_bytes(), manifest)
            self.assertEqual((Path(second) / "manifest.json").read_bytes(), manifest)
            for name, digest in json.loads(manifest)["backupHashes"].items():
                data = (Path(first) / name).read_bytes()
                self.assertEqual(data, (Path(second) / name).read_bytes())
                self.assertEqual(hashlib.sha256(data).hexdigest(), digest)
            meta = json.loads(manifest)
            oracle = meta["referenceProbe"]
            document = json.loads((Path(first) / oracle["file"]).read_bytes())
            # Reference evaluator for single-point opaque brushes, away from raster edges.
            for x, y, expected in oracle["samples"]:
                lower, upper = oracle["guideYRange"]
                back = oracle["guide"] if lower <= y / document["height"] < upper else oracle["background"]
                ink = None
                for stroke in document["strokes"]:
                    self.assertEqual(len(stroke["points"]), 1)
                    sx, sy, _, _ = stroke["points"][0]
                    if (x - sx)**2 + (y - sy)**2 < (stroke["width"] / 2)**2:
                        ink = None if stroke["tool"] == "erase" else stroke["color"]
                self.assertEqual(ink or back, expected)
            for entry in meta["entries"]:
                f = entry["file"]
                data = (Path(first) / f).read_bytes()
                self.assertEqual(data, (Path(second) / f).read_bytes())
                self.assertEqual(hashlib.sha256(data).hexdigest(), entry["sha256"])
                doc = json.loads(data)
                self.assertEqual(len(doc["strokes"]), entry["strokes"])
                self.assertEqual(doc["width"], entry["width"])
                if entry["strokes"] == 500:
                    self.assertTrue(all(len(s["points"]) == 60 for s in doc["strokes"]))
                for stroke in doc["strokes"]:
                    self.assertTrue(all(0 <= p[0] <= doc["width"] and 0 <= p[1] <= doc["height"]
                                        for p in stroke["points"]))


if __name__ == "__main__":
    unittest.main()
