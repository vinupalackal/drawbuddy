"""Read-only review and hypothetical policy replay for the two Safari v5 sessions."""
from io import BytesIO
import hashlib
import json
from pathlib import Path
import runpy
import sys

import numpy as np
from PIL import Image, ImageCms, __version__ as pillow

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT/"harness"))
from runtime_evidence import verify_recorded_manifest, png_color_metadata, flat_samples
from safari_offset import validate_cell, load, digest, compare_coordinates

regions = runpy.run_path(str(HERE.parent/"raster-review-20261204/analyze.py"))["regions"]
SOURCE_HASH = "a0e1adaa4e3be7b0ae3efa48dc9e733cd6cc4d393d5b0a8ded14a695fb54f083"
STAMPS = ("034822374247","034903552095")


def normalize(image, source_bytes, *, verified_untagged=False):
    """Proposed diagnostic allowlist, independent of the runtime oracle."""
    rgba = image.convert("RGBA")
    if not source_bytes:
        if "srgb" in image.info or verified_untagged:
            return rgba
        raise ValueError("Unverified untagged color source")
    if hashlib.sha256(source_bytes).hexdigest()!=SOURCE_HASH or "srgb" in image.info:
        raise ValueError("Unapproved or conflicting profile metadata")
    profile = ImageCms.ImageCmsProfile(BytesIO(source_bytes))
    return ImageCms.profileToProfile(rgba,profile,ImageCms.createProfile("sRGB"),
        renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,outputMode="RGBA")


def proposal_gate(*, delta, alpha=255, white_control=True, logical=True,
                  geometry=True, edge=True, background=False, blank_control_match=False):
    """A guard for hypothetical replay, not a change to the accepted oracle."""
    if not all((alpha==255,white_control,logical,geometry,edge,delta<=2)):
        return False
    return not background or delta==0 or blank_control_match


def colors(pixels):
    values, counts = np.unique(pixels.reshape(-1,4),axis=0,return_counts=True)
    return sorted(zip(counts.tolist(),values.tolist()),reverse=True)


def examine(image):
    a = np.asarray(image.convert("RGBA"))
    n = len(a)
    yy,xx = np.indices((n,n)) + .5
    radius = np.hypot(xx-n/2,yy-n/2)
    inner, outer = n*8/2048,n*20/2048
    guide = (yy>=.45*n)&(yy<.55*n)
    brush = (radius>=inner)&(radius<outer)
    guide_edge = np.minimum(abs(yy-.45*n),abs(yy-.55*n))<=1
    brush_edge = np.minimum(abs(radius-inner),abs(radius-outer))<=1
    edge = guide_edge|brush_edge
    expected=np.full_like(a,255)
    expected[guide]=(217,222,240,255)
    expected[brush]=(36,61,143,255)
    offsets=a.astype("int16")-expected
    delta=abs(offsets).max(axis=2)
    background=(delta>0)&~brush&~edge
    far=(delta>2)&~guide_edge&(radius>22*n/2048)
    y,x=np.where(background)
    ink=((217-a[:,:,0].astype(float))/181).clip(0,1)
    ink[radius>outer+1]=0
    weight=ink.sum()
    strong=(a[:,:,0]<126)&guide
    near_expected=(radius>=inner+1)&(radius<=outer-1)
    material_far_ink=strong & (radius>outer+1)
    def components(mask):
        return regions(Image.fromarray(mask.astype("uint8")*255))
    return {"exact":int((delta>0).sum()),"edge":int(((delta>0)&edge).sum()),
        "nonEdgeWithinTwo":int(((delta>0)&(delta<=2)&~edge).sum()),
        "nonEdgeBeyondTwo":int(((delta>2)&~edge).sum()),"background":int(background.sum()),
        "whiteBackground":int((background&~guide).sum()),"guideBackground":int((background&guide).sum()),
        "backgroundColorsWhite":colors(a[background&~guide]),"backgroundColorsGuide":colors(a[background&guide]),
        "backgroundBounds":[int(x.min()),int(y.min()),int(x.max()),int(y.max())] if len(y) else None,
        "backgroundChannelRanges":[[int(offsets[background,c].min()),int(offsets[background,c].max())]
                                   for c in range(4)] if len(y) else None,
        "backgroundDeltaHistogram":np.bincount(delta[background],minlength=4).tolist(),
        "nonopaque":int((a[:,:,3]!=255).sum()),"centroid":[float((ink*axis).sum()/weight) for axis in (xx,yy)] if weight else None,
        "inkCoverage":float(weight),"strongInk":int(strong.sum()),
        "strongInkComponents":components(strong),"missingStrongInkInterior":int((near_expected&~strong).sum()),
        "strongInkOutsideEdge":int(material_far_ink.sum()),
        "guideTransitionRows":[int(i) for i in np.where(np.diff(np.median(a[:,:,:3],axis=1)[:,0]<236))[0]+1],
        "guideEdgeDifferences":components((delta>0)&guide_edge),
        "brushEdgeDifferences":components((delta>0)&brush_edge),
        "referenceProbes":[a[int(y*n/2048),int(x*n/2048)].tolist() for x,y in ((1024,1024),(1036,1024),(200,200))]
        }, {(int(x),int(y)) for y,x in np.argwhere(far)}


def main(output):
    result={"sessions":{},"pillow":pillow,"littleCMS":ImageCms.core.littlecms_version}
    old_path=HERE.parent/"raster-review-v4/derived"
    old_digests=load(old_path/"analysis.json")["derivedSha256"]
    historical={}
    for c in "ab":
        name=f"safari-{c}-normalized-beyond-two.png"
        assert digest(old_path/name)==old_digests[name]
        historical[c]={(int(x),int(y)) for y,x in np.argwhere(np.asarray(Image.open(old_path/name))>0)}
    historic_bitmap=HERE.parent/"runtime/session-20261204T041107536772Z/safari-a/reference-surface.png"
    for stamp in STAMPS:
        name=f"session-20261208T{stamp}Z"
        session=HERE.parent/"runtime"/name
        validation=next(session.glob("validation-*"))
        verify_recorded_manifest(session,validation/"manifest.json")
        manifest=load(validation/"manifest.json")
        report=load(validation/"validation.json")
        assert report["pairs"]["safari"]["offsetQualification"]=="WHITE_CONTROLS_QUALIFIED"
        assert report["pairs"]["safari"]["viewportMatches"] and report["pairs"]["safari"]["geometryMatches"]
        assert all(report["cells"]["chrome-"+c]["status"]=="NOT_REQUESTED" for c in "ab")
        http=load(session/"http-assets.json")
        inventory=load(session/"builds.json")
        for path,digest_value in http["sha256"].items():
            c,asset=path.split("/",1)
            assert digest_value==inventory["builds"][c].get(asset,inventory["shared"].get(asset))
        for name,digest_value in inventory["shared"].items():
            assert digest(ROOT/"shared"/name)==digest_value
        environment=load(session/"environment.json")
        observed=environment["automaticallyObserved"]
        assert environment["fixtureManifestSha256"]==digest(ROOT/"fixtures/manifest.json")
        stats={"manifestFiles":len(manifest["files"]),"protocol":load(session/"calibration.json"),
               "hardwareModel":observed["hardware"]["hw.model"]["stdout"].strip(),
               "os":observed["os"]["stdout"].strip(),"display":observed["gpuDisplay"],
               "power":observed["powerSource"]["stdout"].splitlines()[0],"candidates":{}}
        result["sessions"][stamp]=stats
        for c in "ab":
            cell=session/f"safari-{c}"
            reference,white,geometry,issue=validate_cell(session,cell,ROOT/"fixtures")
            assert issue is None and geometry["deviceCrop"]==[0,128,1024,1152] and geometry["dpr"]==2
            assert white.getextrema()==((255,255),)*4
            runtime=load(cell/"runtime.json")
            scoped=report["cells"][cell.name]["offsetReview"]
            for filename,val in scoped["derivedHashes"].items():
                assert digest(validation/cell.name/filename)==val
            source_bytes=reference.info["icc_profile"]
            derived=normalize(reference,source_bytes)
            assert derived.tobytes()==Image.open(validation/cell.name/"reference-srgb.png").tobytes()
            raw,_=examine(reference)
            norm,mask=examine(derived)
            assert (raw["exact"],norm["exact"],norm["background"],norm["nonEdgeBeyondTwo"])==(
                scoped["originalReference"]["exactDifferences"],scoped["normalizedReference"]["exactDifferences"],
                scoped["normalizedReference"]["unexpectedBackground"],0)
            flat=load(cell/"flat-analysis.json")
            flat_image=Image.open(cell/"flat-raster.png")
            target=load(cell/"flat-target.json")["definition"]
            colorspace=normalize(flat_image,flat_image.info["icc_profile"])
            assert colorspace.tobytes()==Image.open(cell/"flat-raster-icc-to-srgb.png").tobytes()
            candidate={"identity":runtime["identity"],"geometry":geometry,"referenceHash":digest(cell/"raster.png"),
                "whiteHash":digest(cell/"white-raster.png"),"original":raw,"normalized":norm,
                "historical":{"common":compare_coordinates(mask,historical["b"],[0,128]),
                 "reactResidual":compare_coordinates(mask,historical["a"]-historical["b"],[0,128])},
                "timing":[{"operation":i,"receiptToPaintMs":row["receiptToSubmissionMs"],
                           "saveDurationMs":save["duration"],"closureMs":window["closedMs"]}
                           for i,(row,save,window) in enumerate(zip(runtime["correlations"],runtime["autosave"],
                                                                 runtime["operationWindows"]),1)],
                "flatOriginal":flat_samples(flat_image.convert("RGBA"),target),
                "flatNormalized":flat_samples(colorspace,target),
                "colorChunks":{k.decode():list(v) for k,v in png_color_metadata(cell/"raster.png").items()}}
            assert candidate["flatNormalized"]==flat["paths"]["flat-raster.png"]["conversion"]["samples"] or (
                json.loads(json.dumps(candidate["flatNormalized"]))==flat["paths"]["flat-raster.png"]["conversion"]["samples"])
            if c=="a":
                bitmap=Image.open(cell/"reference-surface.png")
                assert digest(cell/"reference-surface.png")==digest(historic_bitmap)
                assert bitmap.size==(1024,1024) and "srgb" in bitmap.info
                bg=Image.new("RGBA",bitmap.size,"white")
                bg.paste((217,222,240,255),(0,461,1024,563))
                composed=Image.alpha_composite(bg,bitmap.convert("RGBA"))
                artifact=Image.open(validation/cell.name/"reference-backing-css-composed.png")
                assert composed.tobytes()==artifact.tobytes()
                checks,_=examine(composed)
                delta=abs(np.asarray(derived).astype("int16")-np.asarray(composed)).max(axis=2)
                candidate["backing"]={"sha256":digest(historic_bitmap),"mode":bitmap.mode,"tags":list(bitmap.info),
                    "composedOracle":checks,"screenshotBeyondTwo":int((delta>2).sum()),
                    "nontransparent":int((np.asarray(bitmap.convert("RGBA"))[:,:,3]>0).sum())}
            stats["candidates"][c]=candidate
    output.write_text(json.dumps(result,indent=2)+"\n")


if __name__=="__main__":
    main(Path(sys.argv[1]))
