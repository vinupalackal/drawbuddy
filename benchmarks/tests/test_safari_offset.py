import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"harness"))
from runtime_evidence import make_raster, reuse_session, validate
from safari_offset import compare_coordinates, reference_statistics, verify_crop, verify_timing, white_statistics
from PIL import Image


class SafariOffsetTests(unittest.TestCase):
    def test_complete_white_control_and_provenance(self):
        with tempfile.TemporaryDirectory() as tmp:
            cell=Path(tmp)
            geometry={"deviceCrop":[0,128,1024,1152]}
            runtime={"viewport":[520,580],"dpr":2,"rasterBounds":{"x":0,"y":64,"width":512,"height":512}}
            (cell/"geometry.json").write_text(json.dumps(geometry))
            (cell/"runtime.json").write_text(json.dumps(runtime))
            viewport=cell/"white-viewport.png"
            image=Image.new("RGBA",(1040,1160),"white")
            image.putpixel((3,5),(251,251,251,255))
            image.putpixel((1023,1151),(254,255,255,255))
            image.save(viewport)
            digest=hashlib.sha256(viewport.read_bytes()).hexdigest()
            make_raster(cell,"white-viewport.png","white-raster.png","white-raster-source.json")
            extracted=verify_crop(cell,"white-raster.png","white-viewport.png","white-raster-source.json",geometry,runtime)
            self.assertEqual(extracted.size,(1024,1024))
            self.assertEqual(extracted.getpixel((3,5)),(255,255,255,255))
            stats=white_statistics(extracted,[0,128])
            self.assertEqual(stats["verdict"],"UNRESOLVED_CONTROL_DISCREPANCY")
            self.assertEqual(stats["absoluteBounds"],[1023,1151,1023,1151])
            self.assertEqual(stats["withinTwo"],1)
            self.assertEqual(hashlib.sha256(viewport.read_bytes()).hexdigest(),digest)
            Image.new("RGBA",(1024,1024),"white").save(cell/"white-raster.png")
            with self.assertRaisesRegex(ValueError,"pixels or ICC"):
                verify_crop(cell,"white-raster.png","white-viewport.png","white-raster-source.json",geometry,runtime)
            self.assertEqual(white_statistics(Image.new("RGBA",(8,8),"white"),[0,128])["verdict"],"EXACT_WHITE")

    def test_reference_edge_and_unexpected_drawing_are_distinct(self):
        im=Image.new("RGBA",(128,128),"white")
        for y in range(128):
            if .45 <= (y+.5)/128 < .55:
                im.paste((217,222,240,255),(0,y,128,y+1))
        im.putpixel((0,57),(1,1,1,255))
        im.putpixel((0,2),(1,1,1,255))
        result,mask,_=reference_statistics(im,[])
        self.assertGreater(result["insideEdgeMask"],0)
        self.assertEqual(result["strictInteriorVerdict"],"FAIL")
        self.assertIn((0,2),mask)
        self.assertNotIn((0,57),mask)
        self.assertEqual(compare_coordinates({(0,2)},{(0,130)},[0,128])["absoluteViewportOverlap"],1)
        self.assertEqual(compare_coordinates({(0,2)},{(0,130)},[0,128])["surfaceOverlap"],0)

    def test_safari_only_does_not_mark_chrome_incomplete(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder=Path(tmp)
            (folder/"calibration.json").write_text(json.dumps({"requestedBrowser":"safari","safariProfile":"safari-offset-v2"}))
            out=folder/"validation"
            out.mkdir()
            validate(folder,out)
            result=json.loads((out/"validation.json").read_text())
            self.assertEqual(result["cells"]["chrome-a"]["status"],"NOT_REQUESTED")
            self.assertIn("white-raster.png",result["cells"]["safari-b"]["missing"])
            self.assertNotIn("chrome",result["pairs"])

    def test_historical_release_is_rejected_and_verified_timing_is_reusable(self):
        source=Path(__file__).resolve().parents[1]/"results/runtime/session-20261204T041107536772Z"
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaisesRegex(ValueError,"different release"):
                reuse_session(source,Path(tmp),8765)
        trace=json.loads((source/"safari-a/runtime.json").read_text())
        verify_timing(trace)
        trace["paints"][-1]["operation"]=2
        with self.assertRaisesRegex(ValueError,"timing operation"):
            verify_timing(trace)
