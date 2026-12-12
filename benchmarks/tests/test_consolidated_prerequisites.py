import json
from pathlib import Path
import sys
import tempfile
import unittest

from PIL import Image, ImageDraw

BENCH = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BENCH/"harness"))
from physical_timing import interval, analyze, import_record
from raster_policy import WHITE, assess, background_pixel, color_qualification, normalize
from renderer_profiles import classify_primary
from runtime_evidence import png_color_metadata
from serve import renderer_asset_fault, Handler
from unittest.mock import patch


class ConsolidatedPrerequisiteTests(unittest.TestCase):
    def test_profile_pinning_alpha_and_shared_green_violation(self):
        session=BENCH/"results/runtime/session-20261208T034822374247Z"
        statuses=[]
        for c in "ab":
            path=session/f"safari-{c}/flat-raster.png"
            with Image.open(path) as source:
                chunks={k.decode():list(v) for k,v in png_color_metadata(path).items()}
                out,provenance=normalize(source,chunks)
                self.assertEqual(provenance["status"],"NORMALIZATION_AVAILABLE")
                self.assertEqual(out.getchannel("A").tobytes(),source.getchannel("A").tobytes())
                self.assertEqual(out.tobytes(),normalize(source,chunks)[0].tobytes())
                self.assertEqual(out.getpixel((128,512)),(3,255,0,255))
                self.assertEqual(normalize(source,{**chunks,"sRGB":[0]})[1]["status"],"PROFILE_UNSUPPORTED")
                statuses.append(color_qualification([{"index":4,"observed":out.getpixel((128,512)),
                    "expectedSrgb":[0,255,0,255],"maxChannelDelta":3}])["status"])
        self.assertEqual(statuses,["COLOR_QUALIFICATION_FAILED"]*2)
        self.assertEqual(normalize(Image.new("RGBA",(1,1)),{})[1]["status"],"PROFILE_UNSUPPORTED")
        self.assertEqual(normalize(Image.new("RGBA",(1,1)),{"gAMA":[1]})[1]["status"],"PROFILE_UNSUPPORTED")
        unknown=Image.new("RGBA",(1,1))
        unknown.info["icc_profile"]=b"unknown"
        self.assertEqual(normalize(unknown,{})[1]["status"],"PROFILE_UNSUPPORTED")

    def test_signed_coordinate_control_cases(self):
        ground=(217,222,240,255)
        one=(216,222,240,255)
        two=(219,222,240,255)
        cases=[
            ("exact",ground,[],"exact"),
            ("one repeated",one,[one,one],"controlExplained"),
            ("two repeated",two,[two,two],"controlExplained"),
            ("three repeated",(220,222,240,255),[(220,222,240,255)]*2,"beyondTwo"),
            ("opposite sign",one,[(218,222,240,255)]*2,"unexplained"),
            ("neighbor differs",one,[ground,ground],"unexplained"),
            ("missing",one,[],"unexplained"),
            ("candidate-only",one,[one],"unexplained"),
            ("unstable",one,[one,two],"unexplained"),
            ("alpha",(216,222,240,254),[(216,222,240,254)]*2,"alphaMismatch"),
        ]
        for label,actual,controls,expected in cases:
            with self.subTest(label=label):
                self.assertEqual(background_pixel(ground,actual,controls),expected)

    def test_policy_preserves_content_geometry_and_control_scope(self):
        n=512
        blank=Image.new("RGBA",(n,n),WHITE)
        draw=ImageDraw.Draw(blank)
        draw.rectangle((0,230,511,281),fill=(217,222,240,255))
        reference=blank.copy()
        draw=ImageDraw.Draw(reference)
        draw.ellipse((251,251,260,260),fill=(36,61,143,255))
        draw.ellipse((254,254,257,257),fill=(217,222,240,255))
        good=assess(reference,logical_match=True)
        self.assertEqual(good["geometry"]["result"],"REVIEW_REQUIRED")
        for label,point,pixel,expected in (
            ("out of region low contrast",(1,1),(254,255,255,255),"unexplained"),
            ("additional connected component",(12,12),(36,61,143,255),"beyondTwo"),
            ("wrong alpha",(1,1),(255,255,255,254),"alphaMismatch"),
            ("historical band",(1,1),(251,251,251,255),"beyondTwo")):
            with self.subTest(label=label):
                faulty=reference.copy()
                faulty.putpixel(point,pixel)
                result=assess(faulty,blank_controls=[blank,blank],control_qualified=True,logical_match=True)
                self.assertGreater(result["background"][expected],0)
                self.assertEqual(result["mandatoryContent"],"FAIL")
        self.assertGreater(assess(blank,logical_match=True)["geometry"]["missingStrongInk"],0)
        displaced=reference.copy()
        draw=ImageDraw.Draw(displaced)
        draw.rectangle((0,230,511,235),fill="white")
        self.assertEqual(assess(displaced,logical_match=True)["geometry"]["result"],"FAIL")
        self.assertEqual(assess(reference,logical_match=False)["mandatoryContent"],"FAIL")
        variant=reference.copy()
        variant.putpixel((1,1),(254,255,255,255))
        sampled=blank.copy()
        sampled.putpixel((1,1),(254,255,255,255))
        self.assertEqual(assess(variant,blank_controls=[sampled,sampled],control_qualified=False,
                                logical_match=True)["background"]["unexplained"],1)
        sampled.putpixel((2,1),(252,255,255,255))
        contaminated=assess(variant,blank_controls=[sampled,sampled],control_qualified=True,logical_match=True)
        self.assertEqual(contaminated["control"],"CONTAMINATED")
        self.assertEqual(contaminated["background"]["controlExplained"],0)

    def test_renderer_primary_is_not_resource_presence_or_fallback(self):
        self.assertEqual(classify_primary("b",{"ready":[1],"rendererResources":["canvaskit.wasm"]})["primary"],"UNVERIFIED")
        item=classify_primary("b",{"ready":[1],"calls":[{"api":"WebGL2.draw","stack":"canvaskit.wasm"}]})
        self.assertEqual(item["primary"],"OBSERVED")
        self.assertEqual(item["gracefulFailure"],"NOT_RUN")
        self.assertTrue(renderer_asset_fault("b","canvaskit/chromium/canvaskit.wasm","b-canvaskit-wasm"))
        self.assertFalse(renderer_asset_fault("a","canvaskit/chromium/canvaskit.wasm","b-canvaskit-wasm"))

    def test_lan_server_does_not_offer_head_file_traversal(self):
        handler=object.__new__(Handler)
        with patch.object(handler,"send_error") as reject:
            handler.do_HEAD()
        reject.assert_called_once_with(405)

    def test_physical_brackets_and_import(self):
        self.assertEqual(interval([100,104],[130,134],1),{"lowerMs":25,"upperMs":35})
        with self.assertRaises(ValueError):
            interval([104,100],[130,134],1)
        record=json.loads((BENCH/"results/physical-presentation-template.json").read_text())
        record.update(verifiedTimebase=True,camera="test camera",timebaseEvidence="synthetic fixture",
                      position="side",lighting="test",uncertaintyBasis="synthetic 1 ms",extraUncertaintyMs=1)
        record["samples"]=[{"frames":[4,5,10,11],"actuationMs":[100,104],"inkMs":[130,134]},
                           {"invalidReason":"actuation obscured"}]
        self.assertEqual(analyze(record)["measurements"][1]["status"],"INVALID")
        self.assertEqual(analyze({**record,"verifiedTimebase":False})["status"],"BLOCKED_TIMEBASE")
        with tempfile.TemporaryDirectory() as path:
            root=Path(path)
            a=root/"annotation.json"
            v=root/"sample.mov"
            a.write_text(json.dumps(record))
            v.write_bytes(b"synthetic test bytes")
            saved=import_record(a,v,root/"review")
            self.assertEqual((saved/"original.mov").read_bytes(),v.read_bytes())
            self.assertEqual(json.loads((saved/"review.json").read_text())["status"],"REVIEW_REQUIRED")
