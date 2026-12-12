import json
from pathlib import Path
import sys
from unittest.mock import patch
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "harness"))
from runtime_evidence import analyze_flat, capture_browsers, make_raster, png_color_metadata, validate, verify_recorded_manifest, write

try:
    from PIL import Image, ImageDraw
except ImportError:
    Image = None


class RuntimeEvidenceTests(unittest.TestCase):
    def test_incomplete_session_is_manifested_without_server(self):
        with tempfile.TemporaryDirectory() as tmp:
            session = Path(tmp)
            output = session / "validation"
            output.mkdir()
            validate(session, output)
            result = json.loads((output / "validation.json").read_text())
            self.assertEqual(len(result["cells"]), 4)
            self.assertTrue(all(cell["status"] == "INCOMPLETE" for cell in result["cells"].values()))
            self.assertIn("validation/validation.json", json.loads((output / "manifest.json").read_text())["files"])
            with self.assertRaises(FileExistsError):
                write(output / "validation.json", {})

    def test_mismatched_manifest_and_path_escape_are_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            session = Path(tmp)
            path = session / "manifest.json"
            write(path, {"session": session.name, "files": {"../escape": "x"}})
            with self.assertRaisesRegex(ValueError, "file mismatch"):
                verify_recorded_manifest(session, path)

    def test_capture_timeout_retains_status_and_other_browser_runs(self):
        import subprocess
        with tempfile.TemporaryDirectory() as tmp:
            session = Path(tmp)
            with patch("runtime_evidence.subprocess.run", side_effect=[
                subprocess.TimeoutExpired("node", 300),
                subprocess.CompletedProcess(["node"], 1),
            ]) as invoke:
                capture_browsers(session, 8765, "all")
            self.assertEqual(invoke.call_count, 2)
            self.assertIn("timed out", json.loads((session / "chrome-process.json").read_text())["status"])
            self.assertEqual(json.loads((session / "safari-process.json").read_text())["status"], 1)

    @unittest.skipUnless(Image, "Pillow is optional")
    def test_raster_requires_recorded_bounds_and_matching_scale(self):
        with tempfile.TemporaryDirectory() as tmp:
            cell = Path(tmp)
            path = cell / "viewport.png"
            Image.new("RGBA", (200, 200), "white").save(path)
            original = path.read_bytes()
            runtime = {"viewport": [100, 100], "dpr": 2}
            record = cell / "runtime.json"
            record.write_text(json.dumps(runtime))
            with self.assertRaisesRegex(ValueError, "bounds unavailable"):
                make_raster(cell)
            runtime.update(rasterBounds={"x": 10, "y": 20, "width": 50, "height": 50})
            record.write_text(json.dumps({**runtime, "dpr": 1}))
            with self.assertRaisesRegex(ValueError, "scale differs"):
                make_raster(cell)
            record.write_text(json.dumps(runtime))
            make_raster(cell)
            with Image.open(cell / "raster.png") as raster:
                self.assertEqual(raster.size, (100, 100))
            self.assertEqual(path.read_bytes(), original)
            meta = json.loads((cell / "raster-source.json").read_text())
            self.assertEqual(meta["cropPixels"], [20, 40, 120, 140])
            self.assertFalse(meta["resampled"])

    @unittest.skipUnless(Image, "Pillow is optional")
    def test_aligned_crop_preserves_icc_and_viewport_and_rejects_fractional_origin(self):
        from PIL import ImageCms, PngImagePlugin
        with tempfile.TemporaryDirectory() as tmp:
            cell = Path(tmp)
            png = cell / "viewport.png"
            profile = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
            metadata = PngImagePlugin.PngInfo()
            metadata.add(b"cICP", bytes((1, 13, 0, 1)))
            Image.new("RGB", (12, 12), "white").save(png, icc_profile=profile, pnginfo=metadata)
            original = png.read_bytes()
            record = cell / "runtime.json"
            runtime = {"viewport":[6,6], "dpr":2, "rasterBounds":{"x":0,"y":.375,"width":4,"height":4}}
            record.write_text(json.dumps(runtime))
            write(cell / "geometry.json", {"deviceCrop":[0,0,8,8]})
            with self.assertRaisesRegex(ValueError, "integer device-pixel"):
                make_raster(cell)
            runtime["rasterBounds"]["y"] = 0
            record.write_text(json.dumps(runtime))
            make_raster(cell)
            self.assertEqual(png.read_bytes(), original)
            crop = cell / "raster.png"
            with Image.open(crop) as output:
                self.assertEqual(output.info["icc_profile"], profile)
            self.assertEqual(png_color_metadata(crop), png_color_metadata(png))

    @unittest.skipUnless(Image, "Pillow is optional")
    def test_flat_analysis_keeps_readback_blocker_and_preserves_original(self):
        with tempfile.TemporaryDirectory() as tmp:
            cell = Path(tmp)
            path = cell / "flat-raster.png"
            Image.new("RGBA",(8,8),(254,255,255,255)).save(path)
            original = path.read_bytes()
            write(cell / "flat-target.json", {"definition":{"version":"test", "columns":1,"rows":1,
                "patches":["#ffffff"],"composite":{"index":-1,"opacity":.5,"color":"#000000"}},
                "readback":{"status":"BLOCKED","reason":"No final surface readback"}})
            analyze_flat(cell)
            result = json.loads((cell / "flat-analysis.json").read_text())
            self.assertEqual(result["readback"]["status"],"BLOCKED")
            self.assertEqual(result["paths"]["flat-raster.png"]["originalSamples"][0]["maxChannelDelta"],1)
            self.assertEqual(path.read_bytes(),original)

    @unittest.skipUnless(Image, "Pillow is optional")
    def test_dual_path_analysis_keeps_source_and_checks_backing_dimensions(self):
        from PIL import ImageCms
        with tempfile.TemporaryDirectory() as tmp:
            cell = Path(tmp)
            profile = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
            screenshot = cell / "flat-raster.png"
            surface = cell / "flat-surface.png"
            Image.new("RGBA",(8,8),(255,255,255,255)).save(screenshot,icc_profile=profile)
            Image.new("RGBA",(8,8),(254,255,255,255)).save(surface)
            original = screenshot.read_bytes()
            target = {"definition":{"version":"test","columns":1,"rows":1,"patches":["#ffffff"],
                                    "composite":{"index":-1,"opacity":.5,"color":"#000000"}},
                      "readback":{"status":"CAPTURED","dimensions":[4,4],"colorSpace":"srgb"}}
            descriptor = cell / "flat-target.json"
            write(descriptor,target)
            with self.assertRaisesRegex(ValueError,"backing store"):
                # Both readbacks are inspected before the final analysis is committed.
                analyze_flat(cell)
            self.assertFalse((cell / "flat-analysis.json").exists())
            target["readback"]["dimensions"] = [8,8]
            descriptor.write_text(json.dumps(target))
            with tempfile.TemporaryDirectory() as retry:
                fresh = Path(retry)
                for path in (screenshot,surface,descriptor):
                    (fresh/path.name).write_bytes(path.read_bytes())
                analyze_flat(fresh)
                result = json.loads((fresh / "flat-analysis.json").read_text())
                self.assertEqual(result["commonSrgbPathDeltas"],[1])
                self.assertEqual(screenshot.read_bytes(),original)
                self.assertEqual((fresh/screenshot.name).read_bytes(),original)

    @unittest.skipUnless(Image, "Pillow is optional for offline raster comparison")
    def test_pairs_keep_original_pngs_and_report_differences(self):
        with tempfile.TemporaryDirectory() as tmp:
            session = Path(tmp)
            (session / "fixtures").mkdir()
            write(session / "fixtures/reference-erase.json", {"schema": 1})
            originals = {}
            for candidate in ("a", "b"):
                cell = session / f"safari-{candidate}"
                cell.mkdir()
                image = Image.new("RGBA", (256, 256), "white")
                ImageDraw.Draw(image).rectangle((0, 116, 255, 139), fill="#d9def0")
                if candidate == "b":
                    image.putpixel((13, 13), (0, 0, 0, 255))
                    image.putpixel((14, 13), (254, 255, 255, 255))
                path = cell / "raster.png"
                image.save(path)
                originals[path] = path.read_bytes()
                write(cell / "runtime.json", {"candidate": candidate, "ready": [1],
                                             "inputs": [1], "submissions": [2], "autosave": [3]})
                write(cell / "capture.json", {"candidate": candidate, "dpr": 1, "document": {"schema": 1}})
                (cell / "renderer-evidence.txt").write_text("synthetic test data\n")
            out = session / "validation"
            out.mkdir()
            validate(session, out)
            result = json.loads((out / "validation.json").read_text())
            pair = result["pairs"]["safari"]
            self.assertEqual(pair["differingPixels"], 2)
            self.assertEqual(pair["candidates"]["b"]["outsideInkOrGuideRegion"], 2)
            self.assertEqual(pair["candidates"]["b"]["backgroundDifferenceWithinTwo"], 1)
            self.assertEqual(pair["candidates"]["b"]["backgroundDifferenceBeyondTwo"], 1)
            self.assertTrue(pair["candidates"]["a"]["logicalMatchesFixture"])
            self.assertEqual(result["cells"]["safari-a"]["status"], "REVIEW_REQUIRED")
            for path, data in originals.items():
                self.assertEqual(path.read_bytes(), data)


if __name__ == "__main__":
    unittest.main()
