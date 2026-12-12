"""Offline v4 diagnostics. Originals and the protected fixture are read-only."""
from collections import Counter
import hashlib
from io import BytesIO
import json
from pathlib import Path
import runpy
import sys

import numpy as np
from PIL import Image, ImageCms, __version__ as pillow

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "harness"))
from runtime_evidence import flat_samples, sha, verify_recorded_manifest

regions = runpy.run_path(str(Path(__file__).resolve().parents[1] /
                             "raster-review-20261204/analyze.py"))["regions"]


def distribution(values):
    return Counter(map(tuple, values.tolist())).most_common()


def mask_evidence(mask, path):
    im = Image.fromarray(mask.astype("uint8") * 255)
    im.save(path)
    return {"count": int(mask.sum()), "rows": mask.sum(axis=1).tolist(),
            "columns": mask.sum(axis=0).tolist(), **regions(im)}


def reference(image, path):
    n = image.shape[0]
    yy, xx = np.indices((n, n)) + .5
    yy, xx = yy * 2048 / n, xx * 2048 / n
    unit = 2048 / n
    distance = np.hypot(xx - 1024, yy - 1024)
    guide_edge = np.minimum(abs(yy - 921.6), abs(yy - 1126.4)) <= unit
    brush_edge = np.minimum(abs(distance - 8), abs(distance - 20)) <= unit
    edge = guide_edge | brush_edge
    expected = np.full_like(image, 255)
    guide = (yy >= 921.6) & (yy < 1126.4)
    expected[guide] = (217, 222, 240, 255)
    expected[(distance >= 8) & (distance < 20)] = (36, 61, 143, 255)
    delta = abs(image.astype("int16") - expected).max(axis=2)
    aggregate_region = ~(guide_edge | (distance <= 22))
    result = {"probes": [int(delta[int(y*n/2048),int(x*n/2048)]) for x,y in
                         ((1024,1024),(1036,1024),(200,200))],
              "aggregateBeyondTwo": mask_evidence(aggregate_region & (delta > 2),
                                                  path.with_name(path.name+"-beyond-two.png")),
              "aggregateExact": int((aggregate_region & (delta > 0)).sum()),
              "aggregateWithinTwo": int((aggregate_region & (delta > 0) & (delta <= 2)).sum()),
              "strictNonEdgeBeyondTwo": int(((delta > 2) & ~edge).sum()),
              "strictMaxNonEdgeDelta": int(delta[~edge].max()),
              "beyondTwoRGBA": distribution(np.column_stack((expected[aggregate_region & (delta > 2)],
                                                             image[aggregate_region & (delta > 2)]))),
              "pixelRGBA": distribution(image.reshape(-1,4))}
    return result, edge


def main(source, output):
    manifest = next(source.glob("validation-*/manifest.json"))
    verify_recorded_manifest(source,manifest)
    output.mkdir()
    builds = json.loads((source/"builds.json").read_text())
    assert builds["builds"] == json.loads((output.parent.parent/"runtime-release-hashes-v4.json").read_text())
    pinned = json.loads((Path(__file__).resolve().parents[1]/"runtime-release-identity-v4.json").read_text())
    assert builds["shared"] == pinned["shared"]
    for asset,digest in json.loads((source/"http-assets.json").read_text())["sha256"].items():
        c,name = asset.split("/",1)
        assert digest == builds["builds"][c].get(name,builds["shared"].get(name))
    target = source/"fixtures/reference-erase.json"
    assert sha(source/"fixtures/manifest.json") == sha(Path(__file__).resolve().parents[2]/"fixtures/manifest.json")
    result = {"manifest":sha(manifest),"pillow":pillow,"littleCMS":ImageCms.core.littlecms_version,"cells":{},"pairs":{}}
    srgb = ImageCms.createProfile("sRGB")
    for browser in ("chrome","safari"):
        pairs = {"original":[], "normalized":[]}
        for candidate in "ab":
            name = f"{browser}-{candidate}"
            cell = source/name
            runtime, capture, geometry = [json.loads((cell/f"{key}.json").read_text()) for key in ("runtime","capture","geometry")]
            assert runtime["build"] == capture["build"] == {"release":builds["release"],"assets":builds["builds"][candidate],"shared":builds["shared"]}
            assert runtime["fixtureHash"] == capture["fixtureHash"] == sha(target)
            assert capture["document"] == json.loads(target.read_text()) and capture["revision"] == 1
            original = Image.open(cell/"raster.png")
            for prefix in ("","flat-"):
                provenance = json.loads((cell/f"{prefix}raster-source.json").read_text())
                viewport = cell/provenance["original"]
                assert sha(viewport) == provenance["sha256"]
                with Image.open(viewport) as view:
                    assert view.crop(provenance["cropPixels"]).tobytes() == Image.open(cell/f"{prefix}raster.png").tobytes()
            assert original.size == tuple(geometry["deviceCrop"][2:]) and geometry["deviceCrop"][:2] == [0,0]
            flat = json.loads((cell/"flat-analysis.json").read_text())
            flat_definition = json.loads((cell/"flat-target.json").read_text())["definition"]
            flat_deltas = {}
            for fn,details in flat["paths"].items():
                assert details["sha256"] == sha(cell/fn)
                assert [v["maxChannelDelta"] for v in details["originalSamples"]] == [
                    v["maxChannelDelta"] for v in flat_samples(Image.open(cell/fn).convert("RGBA"),flat_definition)]
                if "conversion" in details:
                    conversion = details["conversion"]
                    assert conversion["sha256"] == sha(cell/conversion["png"])
                flat_deltas[fn] = {"raw":[v["maxChannelDelta"] for v in details["originalSamples"]],
                    "srgb":[v["maxChannelDelta"] for v in details.get("conversion",{}).get("samples",[])]}
            data = {"flatDeltas":flat_deltas,"identity":runtime["identity"],"geometry":geometry}
            result["cells"][name] = data
            profile = original.info.get("icc_profile")
            images = {"original":original.convert("RGBA")}
            if profile:
                source_profile = ImageCms.ImageCmsProfile(BytesIO(profile))
                images["normalized"] = ImageCms.profileToProfile(images["original"],source_profile,srgb,
                    renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,outputMode="RGBA")
                images["normalized"].save(output/f"{name}-srgb.png",icc_profile=None)
                data["icc"] = {"source":ImageCms.getProfileDescription(source_profile).strip(),
                    "sha256":hashlib.sha256(profile).hexdigest(),"destination":"sRGB","intent":"relative colorimetric"}
            for variant,image in images.items():
                pixels = np.asarray(image)
                data[variant],edge = reference(pixels,output/f"{name}-{variant}")
                pairs[variant].append(pixels)
        result["pairs"][browser] = {}
        for variant,images in pairs.items():
            if not images:
                continue
            delta = abs(images[0].astype("int16")-images[1]).max(axis=2)
            pair = mask_evidence(delta > 0,output/f"{browser}-{variant}-difference.png")
            pair.update(away=int(((delta > 0) & ~edge).sum()),near=int(((delta > 0) & edge).sum()),
                        maximum=int(delta.max()),histogram=np.bincount(delta.ravel(),minlength=256).tolist())
            result["pairs"][browser][variant]=pair
    result["derivedSha256"] = {p.name:sha(p) for p in sorted(output.glob("*.png"))}
    (output/"analysis.json").write_text(json.dumps(result,indent=2)+"\n")


if __name__=="__main__":
    main(*map(Path,sys.argv[1:]))
