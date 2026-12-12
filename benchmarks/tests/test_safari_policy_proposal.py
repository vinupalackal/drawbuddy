"""Offline checks for the draft policy, independent of normative acceptance."""
from pathlib import Path
import runpy
import unittest

from PIL import Image

PACK = Path(__file__).resolve().parents[1] / "results/safari-v5-policy-review/analyze.py"
proposal = runpy.run_path(str(PACK))
gate = proposal["proposal_gate"]
normalize = proposal["normalize"]


class SafariPolicyProposalTests(unittest.TestCase):
    def test_background_requires_independent_blank_reproduction(self):
        for delta in (1,2):
            self.assertFalse(gate(delta=delta,background=True))
            self.assertTrue(gate(delta=delta,background=True,blank_control_match=True))
        self.assertFalse(gate(delta=3,background=True,blank_control_match=True))
        # A screenshot-only low-contrast mark would pass a blanket threshold.
        # This proposal requires exact signed RGBA reproduction in an independent blank.
        expected, mark, blank = (255,255,255,255),(254,255,255,255),(255,255,255,255)
        delta = max(abs(a-b) for a,b in zip(expected,mark))
        self.assertLessEqual(delta,2)
        self.assertFalse(gate(delta=delta,background=True,blank_control_match=(mark==blank)))

    def test_content_geometry_edge_and_alpha_guards_precede_color(self):
        for case in ({"logical":False},{"geometry":False},{"edge":False},{"alpha":254},
                     {"white_control":False}):
            self.assertFalse(gate(delta=0,**case))
        self.assertFalse(gate(delta=15,background=True))  # Unexpected visible mark
        self.assertFalse(gate(delta=4,background=True,blank_control_match=True))  # Historical band
        self.assertTrue(gate(delta=2))  # Independently established opaque ink interior

    def test_unknown_color_sources_fail_closed(self):
        image=Image.new("RGBA",(1,1),(255,255,255,255))
        with self.assertRaisesRegex(ValueError,"Unverified"):
            normalize(image,None)
        with self.assertRaisesRegex(ValueError,"Unapproved"):
            normalize(image,b"bad ICC")
        self.assertEqual(normalize(image,None,verified_untagged=True).tobytes(),image.tobytes())

    def test_actual_pixel_geometry_exposes_shift_and_missing_ink(self):
        from PIL import ImageDraw
        size=512
        background=Image.new("RGBA",(size,size),"white")
        ImageDraw.Draw(background).rectangle((0,230,511,281),fill=(217,222,240,255))
        shifted=background.copy()
        brush=ImageDraw.Draw(shifted)
        brush.ellipse((256,251,266,261),fill=(36,61,143,255))
        brush.ellipse((259,254,263,258),fill=(217,222,240,255))
        analysis,_=proposal["examine"](shifted)
        self.assertGreater(analysis["strongInkOutsideEdge"],0)
        self.assertGreater(analysis["missingStrongInkInterior"],0)
        missing,_=proposal["examine"](background)
        self.assertGreater(missing["missingStrongInkInterior"],0)
