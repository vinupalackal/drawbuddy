"""Analyze preserved Safari diagnostic PNGs without launching a browser."""
from collections import Counter
import hashlib
from io import BytesIO
import json
from pathlib import Path
import runpy
import sys

import numpy as np
from PIL import Image, ImageCms, __version__ as pillow

HERE = Path(__file__).resolve().parent
helpers = runpy.run_path(str(HERE.parent / "raster-review-20261204/analyze.py"))
regions, png_chunks = helpers["regions"], helpers["png_chunks"]
WHITE = (255, 255, 255, 255)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def histogram(pixels):
    colors = np.unique(pixels.reshape(-1, 4), return_counts=True, axis=0)
    return sorted(zip(colors[1].tolist(), colors[0].tolist()), reverse=True)


def measure(image, expected=WHITE):
    pixels = np.asarray(image.convert("RGBA"))
    delta = abs(pixels.astype("int16") - np.asarray(expected)).max(axis=2)
    exact = delta > 0
    large = delta > 2
    def stats(mask):
        y, x = np.where(mask)
        return {"count": int(mask.sum()), "boundsInclusive": (
                    [int(x.min()), int(y.min()), int(x.max()), int(y.max())] if len(y) else None),
                "rows": mask.sum(axis=1).tolist(),
                "regions": regions(Image.fromarray(mask.astype("uint8") * 255))}
    return {"unexpected": stats(exact), "withinTwo": int((exact & ~large).sum()),
            "beyondTwo": stats(large), "maximumDelta": int(delta.max()),
            "colors": histogram(pixels), "beyondTwoColors": histogram(pixels[large])}, large


def overlap(left, right):
    return {"left":int(left.sum()),"right":int(right.sum()),
            "intersection":int((left & right).sum()),"exclusive":int((left ^ right).sum())}


def metadata(path, image):
    icc = image.info.get("icc_profile")
    return {"sha256":sha(path),"size":image.size,"mode":image.mode,
            "chunks":png_chunks(path),"alpha":image.convert("RGBA").getchannel("A").getextrema(),
            "profile":ImageCms.getProfileDescription(ImageCms.ImageCmsProfile(BytesIO(icc))).strip() if icc else None,
            "profileSha256":hashlib.sha256(icc).hexdigest() if icc else None}


def main(source, output):
    output.mkdir()
    probe = json.loads((source/"probe.json").read_text())
    assert not probe.get("error") and len(probe["cases"]) == 5
    identity = probe["identity"]
    assert identity["name"] == "Safari" and identity["executable"] == "/usr/bin/safaridriver"
    assert identity["version"] == identity["installedVersion"] and identity["engine"] == "WebKit"
    result = {"probeSha256":sha(source/"probe.json"),"identity":identity,"diagnostics":probe["diagnostics"],
              "pillow":pillow,"littleCMS":ImageCms.core.littlecms_version,"cases":{}}
    masks = {}
    for case in probe["cases"]:
        mode = case["mode"]
        assert f"Version/{identity['version']} Safari/" in case["userAgent"]
        path = source/f"{mode}-viewport.png"
        assert sha(path) == case["viewportSha256"]
        image = Image.open(path)
        dpr = case["dpr"]
        assert tuple(dpr*d for d in case["viewport"]) == image.size
        expected_crop = [0,128,1024,1152] if mode=="css-offset" else [0,0,1024,1024]
        assert case["crop"] == expected_crop and dpr == 2
        info = metadata(path,image)
        profile = ImageCms.ImageCmsProfile(BytesIO(image.info["icc_profile"]))
        normalized = ImageCms.profileToProfile(image.convert("RGBA"),profile,ImageCms.createProfile("sRGB"),
                    renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,outputMode="RGBA")
        if mode == "css":
            normalized.save(output/"common-viewport-srgb.png",icc_profile=None)
            full, full_mask = measure(normalized)
            result["normalizedFullViewport"] = full
            result["originalFullViewport"], _ = measure(image)
        cropped = image.crop(expected_crop)
        derived = normalized.crop(expected_crop)
        raw, raw_mask = measure(cropped)
        normalized_stats, mask = measure(derived)
        masks[mode] = mask
        Image.fromarray(mask.astype("uint8")*255).save(output/f"{mode}-srgb-beyond-two.png")
        Image.fromarray(raw_mask.astype("uint8")*255).save(output/f"{mode}-original-beyond-two.png")
        item = {"capture":case,"viewportPng":info,"original":raw,"normalized":normalized_stats}
        result["cases"][mode] = item
        if mode in ("opaque2d","transparent2d"):
            path = source/f"{mode}-surface.png"
            assert sha(path)==case["readback"]["sha256"]
            surface = Image.open(path)
            assert surface.size == cropped.size
            backing_expected = WHITE if mode=="opaque2d" else (0,0,0,0)
            backing, _ = measure(surface,backing_expected)
            composited = Image.alpha_composite(Image.new("RGBA",surface.size,WHITE),surface.convert("RGBA"))
            item["surfacePng"] = metadata(path,surface)
            item["readbackOracle"] = backing
            for name,screenshot in (("original",cropped),("normalized",derived)):
                item[f"{name}VsComposedReadback"], _ = measure(screenshot,np.asarray(composited))
        if mode=="webgl":
            assert case["readback"]["sample"] == list(WHITE)
    result["viewportsByteIdentical"] = len({c["viewportPng"]["sha256"] for c in result["cases"].values()})==1
    result["originVsOffsetSurfaceCoordinates"] = overlap(masks["css"],masks["css-offset"])
    result["historicalOverlap"] = {}
    history = HERE.parent/"raster-review-v4/derived"
    manifest = json.loads((history/"analysis.json").read_text())["derivedSha256"]
    for candidate in "ab":
        name=f"safari-{candidate}-normalized-beyond-two.png"
        assert sha(history/name)==manifest[name]
        original_mask=np.asarray(Image.open(history/name))>0
        historical = overlap(masks["css"],original_mask)
        historical["historicalMaskSha256"] = manifest[name]
        result["historicalOverlap"][candidate]=historical
    result["conversion"] = {"source":"embedded Apple Display ICC", "destination":"sRGB",
                            "intent":"relative colorimetric"}
    result["derivedSha256"] = {p.name:sha(p) for p in output.glob("*.png")}
    (output/"analysis.json").write_text(json.dumps(result,indent=2)+"\n")


if __name__ == "__main__":
    main(*map(Path,sys.argv[1:]))
