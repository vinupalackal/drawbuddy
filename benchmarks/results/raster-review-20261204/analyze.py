"""Reproduce the offline diagnostics into a new, separate directory."""
from collections import Counter
from io import BytesIO
import json
from pathlib import Path
import shutil
import struct
import sys

import PIL
from PIL import Image, ImageChops, ImageCms, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "harness"))
from runtime_evidence import compare_pair, sha, verify_recorded_manifest


def png_chunks(path):
    data = path.read_bytes()
    fields = {}
    offset = 8
    while offset < len(data):
        size, name = struct.unpack_from(">I4s", data, offset)
        fields[name.decode()] = list(data[offset + 8:offset + 8 + size]) if name in (
            b"cICP", b"gAMA", b"sRGB"
        ) else None
        offset += size + 12
    return fields


def regions(mask):
    width, height = mask.size
    remaining = bytearray(mask.tobytes())
    found = Counter()
    for start in range(len(remaining)):
        if not remaining[start]:
            continue
        remaining[start] = 0
        work = [start]
        count = 0
        left, top, right, bottom = width, height, 0, 0
        while work:
            index = work.pop()
            y, x = divmod(index, width)
            count += 1
            left, top, right, bottom = min(left, x), min(top, y), max(right, x), max(bottom, y)
            for nx, ny in ((x-1, y), (x+1, y), (x, y-1), (x, y+1)):
                if 0 <= nx < width and 0 <= ny < height:
                    neighbor = ny * width + nx
                    if remaining[neighbor]:
                        remaining[neighbor] = 0
                        work.append(neighbor)
        found[(count, left, top, right, bottom)] += 1
    return {"componentCount": sum(found.values()), "largest": sorted(found, reverse=True)[:20]}


def compare(folder, browser, output, label):
    images = [Image.open(folder / f"{browser}-{c}/raster.png").convert("RGBA") for c in "ab"]
    delta = ImageChops.difference(*images)
    channels = delta.split()
    mask = channels[0]
    for channel in channels[1:]:
        mask = ImageChops.lighter(mask, channel)
    ImageOps.colorize(mask, "black", "red").save(output / f"{label}-heatmap.png")
    return {"oracle": compare_pair(folder, browser), "regions": regions(mask),
            "maxChannelDeltaHistogram": mask.histogram()}


def main(source, output):
    manifest = next(source.glob("validation-*/manifest.json"))
    verify_recorded_manifest(source, manifest)
    output.mkdir()
    normalized = output / "icc-to-srgb"
    (normalized / "fixtures").mkdir(parents=True)
    shutil.copyfile(source / "fixtures/reference-erase.json", normalized / "fixtures/reference-erase.json")
    srgb = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB"))
    result = {"pillow": PIL.__version__, "littleCMS": ImageCms.core.littlecms_version,
              "manifest": sha(manifest), "cells": {}}
    builds = json.loads((source / "builds.json").read_text())
    assert builds["builds"] == json.loads((Path(__file__).resolve().parent.parent /
                                           "runtime-release-hashes.json").read_text())
    for asset, digest in json.loads((source / "http-assets.json").read_text())["sha256"].items():
        candidate, name = asset.split("/", 1)
        assert digest == builds["builds"][candidate].get(name, builds["shared"].get(name))
    for cell in sorted(source.glob("*-*")):
        if not (cell / "raster.png").exists():
            continue
        capture = json.loads((cell / "capture.json").read_text())
        runtime = json.loads((cell / "runtime.json").read_text())
        candidate = cell.name[-1]
        assert capture["build"] == runtime["build"] == {
            "assets": builds["builds"][candidate], "shared": builds["shared"], "release": builds["release"]}
        assert capture["fixtureHash"] == runtime["fixtureHash"] == sha(source / "fixtures/reference-erase.json")
        meta = json.loads((cell / "raster-source.json").read_text())
        viewport = cell / "viewport.png"
        raster = cell / "raster.png"
        original = Image.open(viewport)
        crop = original.crop(meta["cropPixels"])
        assert sha(viewport) == meta["sha256"]
        assert crop.tobytes() == Image.open(raster).tobytes()
        bounds = runtime["rasterBounds"]
        x, y, w, h = [bounds[k] for k in ("x", "y", "width", "height")]
        dpr = runtime["dpr"]
        assert original.size == tuple(round(dpr * n) for n in runtime["viewport"])
        assert meta["cropPixels"] == [round(dpr * n) for n in (x, y, x+w, y+h)]
        pixels = crop.convert("RGBA")
        cell_result = {"viewportSha256": sha(viewport), "rasterSha256": sha(raster),
                       "viewportChunks": png_chunks(viewport), "rasterChunks": png_chunks(raster),
                       "commonRGBA": Counter(pixels.get_flattened_data()).most_common(20),
                       "alphaExtrema": pixels.getchannel("A").getextrema()}
        result["cells"][cell.name] = cell_result
        if cell.name.startswith("safari-"):
            icc = original.info["icc_profile"]
            assert icc == Image.open(raster).info["icc_profile"]
            profile = ImageCms.ImageCmsProfile(BytesIO(icc))
            destination = normalized / cell.name
            destination.mkdir()
            ImageCms.profileToProfile(crop, profile, srgb, renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,
                                     outputMode="RGBA").save(destination / "raster.png")
            shutil.copyfile(cell / "capture.json", destination / "capture.json")
            cell_result.update(iccSha256=__import__("hashlib").sha256(icc).hexdigest(),
                               profile=ImageCms.getProfileDescription(profile).strip(),
                               normalizedCommonRGBA=Counter(Image.open(destination / "raster.png")
                                                            .get_flattened_data()).most_common(20))
    result["chromeOriginal"] = compare(source, "chrome", output, "chrome-original")
    result["safariOriginal"] = compare(source, "safari", output, "safari-original")
    result["safariNormalized"] = compare(normalized, "safari", output, "safari-icc-to-srgb")
    result["derivedSha256"] = {str(p.relative_to(output)): sha(p) for p in output.rglob("*") if p.is_file()}
    (output / "analysis.json").write_text(json.dumps(result, indent=2) + "\n")


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:]))
