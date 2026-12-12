"""Verify Safari calibration traces and derive an independent backing bitmap comparison."""
import json
from io import BytesIO
from pathlib import Path
import runpy
import sys

import numpy as np
from PIL import Image, ImageCms

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[1]/"harness"))
from runtime_evidence import sha, verify_recorded_manifest

reference = runpy.run_path(str(HERE.parent/"raster-review-v4/analyze.py"))["reference"]
root = HERE.parent/"runtime"
stamps = ("040251447750","041107536772","041237448561")


def main(output):
    output.mkdir()
    results = {}
    for stamp in stamps:
        source = root/f"session-20261204T{stamp}Z"
        manifest = next(source.glob("validation-*/manifest.json"))
        verify_recorded_manifest(source,manifest)
        build = json.loads((source/"builds.json").read_text())
        expected = json.loads((HERE.parent/"runtime-release-hashes-v4.json").read_text())
        assert build["builds"] == expected
        pinned = json.loads((HERE.parent/"runtime-release-identity-v4.json").read_text())
        assert build["shared"] == pinned["shared"]
        for asset,digest in json.loads((source/"http-assets.json").read_text())["sha256"].items():
            c,name = asset.split("/",1)
            assert digest == expected[c].get(name,build["shared"].get(name))
        fixture = source/"fixtures/reference-erase.json"
        assert sha(source/"fixtures/manifest.json")==sha(HERE.parents[1]/"fixtures/manifest.json")
        protocol = json.loads((source/"calibration.json").read_text())
        assert (protocol["schema"],protocol["protocol"]) == ("calibration-v1","v1")
        result = {"manifestEntries":len(json.loads(manifest.read_text())["files"]),"session":source.name,
                  "protocol":protocol,"release":build["release"],"collectorRevision":
                  "operation-window and reference-readback signals observed" if stamp != stamps[0] else "original v4"}
        results[stamp] = result
        for c in "ab":
            cell = source/f"safari-{c}"
            runtime, capture, geometry = [json.loads((cell/f"{key}.json").read_text()) for key in ("runtime","capture","geometry")]
            identity = runtime["identity"]
            assert identity["name"].lower()=="safari" and identity["executable"]=="/usr/bin/safaridriver"
            assert identity["version"]==identity["installedVersion"]=="26.6.2"
            assert "Version/26.6.2 Safari/" in identity["userAgent"]
            assert capture["build"] == runtime["build"] == dict(assets=expected[c],shared=build["shared"],release=build["release"])
            assert capture["fixtureHash"]==runtime["fixtureHash"]==sha(fixture)
            assert capture["document"]==json.loads(fixture.read_text()) and capture["revision"]==1
            assert geometry["deviceCrop"]==[0,0,1024,1024] and geometry["dpr"]==2
            assert geometry["logicalToCss"]==[.25,.25] and capture["viewport"]==runtime["viewport"]==[1200,848]
            for prefix in ("","flat-"):
                meta = json.loads((cell/f"{prefix}raster-source.json").read_text())
                viewport = cell/meta["original"]
                assert sha(viewport)==meta["sha256"] and meta["cropPixels"]==geometry["deviceCrop"]
                view = Image.open(viewport)
                crop = Image.open(cell/f"{prefix}raster.png")
                assert view.crop(meta["cropPixels"]).tobytes()==crop.tobytes()
                assert view.info.get("icc_profile")==crop.info.get("icc_profile")
            flat = json.loads((cell/"flat-analysis.json").read_text())
            for name, details in flat["paths"].items():
                assert sha(cell/name)==details["sha256"]
                if "conversion" in details:
                    conv=details["conversion"]
                    assert sha(cell/conv["png"])==conv["sha256"]
            result[c] = {"raster":sha(cell/"raster.png"),"identity":identity,"geometry":geometry}
            if stamp == stamps[0]:
                continue
            assert len(runtime["inputs"])==6 and len(runtime["autosave"])==3
            assert len(runtime["correlations"])==len(runtime["operationWindows"])==3
            assert [p["operation"] for p in runtime["paints"] if p["operation"] is not None]==[1,2,3]
            prev = 0
            operations = []
            for i,(row,window,save) in enumerate(zip(runtime["correlations"],runtime["operationWindows"],runtime["autosave"]),1):
                down,up = runtime["inputs"][(i-1)*2:i*2]
                assert [down["type"],up["type"]]==["pointerdown","pointerup"]
                assert down["operation"]==up["operation"]==row["operation"]==window["operation"]==i
                assert [down["id"],up["id"],row["inputId"]]==[2*i-1,2*i,2*i]
                paint, = [p for p in runtime["paints"] if p["operation"]==i]
                assert down["timeOrigin"]==up["timeOrigin"]==paint["timeOrigin"]==row["timeOrigin"]==runtime["timeOrigin"]
                assert prev < down["receiptMs"] <= up["receiptMs"]==row["receiptMs"] < paint["monotonicMs"]==row["submissionMs"] <= window["closedMs"]
                end = save["startTime"]+save["duration"]
                assert up["receiptMs"]<=save["startTime"]<end<=window["closedMs"]
                assert row["status"]=="OBSERVED" and window["reason"]=="SAVE_AND_PAINT_OBSERVED"
                assert abs(row["receiptToSubmissionMs"]-(paint["monotonicMs"]-up["receiptMs"]))<1e-8
                operations.append(dict(operation=i,down=down,up=up,paint=paint,saveEndMs=end,
                                       frameCallbacks=[f for f in runtime["frames"] if prev < f <= window["closedMs"]],
                                       window=window,verdict="PASS"))
                prev=window["closedMs"]
            result[c]["operations"]=operations
            if c=="a":
                result[c]["backingSha"]=sha(cell/"reference-surface.png")
    for c in "ab":
        assert len({results[x][c]["raster"] for x in stamps})==1
    assert results[stamps[1]]["a"]["backingSha"]==results[stamps[2]]["a"]["backingSha"]
    cell = root/f"session-20261204T{stamps[1]}Z"/"safari-a"
    bitmap = Image.open(cell/"reference-surface.png")
    meta = json.loads((cell/"reference-surface.json").read_text())
    assert meta["status"]=="CAPTURED" and meta["dimensions"]==list(bitmap.size)
    assert meta["cssBackground"]=="linear-gradient(rgb(255, 255, 255) 45%, rgb(217, 222, 240) 45%, rgb(217, 222, 240) 55%, rgb(255, 255, 255) 55%)"
    n=bitmap.width
    rgba=np.array(bitmap.convert("RGBA"))
    assert not rgba[:30,:,3].any()
    # Pixel-center CSS stops and straight alpha source-over in sRGB. Edge coverage is diagnostic.
    bg=np.full((n,n,4),255,dtype=np.uint8)
    guide=(np.arange(n)+.5)/n
    bg[(guide>=.45)&(guide<.55),:,:]=(217,222,240,255)
    composite=Image.alpha_composite(Image.fromarray(bg),bitmap.convert("RGBA"))
    composite.save(output/"react-backing-css-composite.png")
    compare,_=reference(np.asarray(composite),output/"react-backing")
    shot=Image.open(cell/"raster.png")
    normalized=ImageCms.profileToProfile(shot.convert("RGBA"),ImageCms.ImageCmsProfile(BytesIO(shot.info["icc_profile"])),
        ImageCms.createProfile("sRGB"),renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,outputMode="RGBA")
    residual=np.abs(np.asarray(composite).astype("int16")-np.asarray(normalized)).max(axis=2)
    prior=HERE.parent/"raster-review-v4/derived"
    a=np.asarray(Image.open(prior/"safari-a-normalized-beyond-two.png"))>0
    b=np.asarray(Image.open(prior/"safari-b-normalized-beyond-two.png"))>0
    (output/"review.json").write_text(json.dumps({"sessions":results,"backing":{
        "mode":bitmap.mode,"pngMetadata":list(bitmap.info),"size":bitmap.size,
        "nontransparentPixels":int((rgba[:,:,3]>0).sum()),"alphaTop30Max":int(rgba[:30,:,3].max()),
        "referenceOracle":compare,"normalizedScreenshotTop30BeyondTwo":int((residual[:30]>2).sum()),
        "sharedNormalizedBeyondTwo":int((a&b).sum()),
        "derivedSha256":{p.name:sha(p) for p in output.glob("*.png")}}},indent=2)+"\n")


if __name__=="__main__":
    main(Path(sys.argv[1]))
