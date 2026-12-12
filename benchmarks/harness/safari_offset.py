"""Independent Safari reference calibration diagnostics. Original PNGs are read-only."""
from io import BytesIO
import hashlib
import json
import math


PROFILE = "safari-offset-v2"
WHITE = (255, 255, 255, 255)


def load(path):
    return json.loads(path.read_text())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def pixel_delta(a, b):
    return max(abs(x-y) for x,y in zip(a,b))


def white_statistics(image, origin):
    pixels = image.convert("RGBA")
    rows = [0] * pixels.height
    large_rows = rows.copy()
    maximum = within = beyond = 0
    left, top, right, bottom = pixels.width, pixels.height, -1, -1
    for i, pixel in enumerate(pixels.getdata()):
        delta = pixel_delta(pixel, WHITE)
        if not delta:
            continue
        y, x = divmod(i, pixels.width)
        left, top, right, bottom = min(left,x), min(top,y), max(right,x), max(bottom,y)
        rows[y] += 1
        maximum = max(maximum,delta)
        if delta <= 2:
            within += 1
        else:
            beyond += 1
            large_rows[y] += 1
    bounds = [left,top,right,bottom] if maximum else None
    return {"expectedRGBA":WHITE, "exactDifferences":within+beyond,"withinTwo":within,
            "beyondTwo":beyond,"maximumDelta":maximum,"dimensions":pixels.size,
            "surfaceBounds":bounds,"absoluteBounds":(
                [left+origin[0],top+origin[1],right+origin[0],bottom+origin[1]] if bounds else None),
            "affectedPixelsByRow":rows,"beyondTwoByRow":large_rows,
            "verdict":"EXACT_WHITE" if maximum==0 else "UNRESOLVED_CONTROL_DISCREPANCY"}


def reference_statistics(image, probes):
    """Use independent pixel-center geometry for the protected dot and guide fixture."""
    pixels = image.convert("RGBA")
    n = pixels.width
    scale = n / 2048
    dot = (36,61,143,255)
    guide = (217,222,240,255)
    exact = inside = outside = bg = within = beyond = nonedge_beyond = 0
    positions = set()
    masks = set()
    centroid_x = centroid_y = weight = 0
    for i,pixel in enumerate(pixels.getdata()):
        y,x = divmod(i,n)
        dx,dy = x+.5-n/2,y+.5-n/2
        radius = math.hypot(dx,dy)
        margin = min(abs(radius-8*scale),abs(radius-20*scale))
        edge = min(margin,abs(y+.5-.45*n),abs(y+.5-.55*n)) <= 1
        ink = 8*scale <= radius < 20*scale
        base = guide if .45*n <= y+.5 < .55*n else WHITE
        expected = dot if ink else base
        if radius <= 20*scale+1:
            coverage = max(0,min(1,(guide[0]-pixel[0])/(guide[0]-dot[0])))
            weight += coverage
            centroid_x += coverage*(x+.5)
            centroid_y += coverage*(y+.5)
        delta = pixel_delta(pixel,expected)
        if not delta:
            continue
        exact += 1
        inside += edge
        outside += not edge
        if not edge:
            within += delta <= 2
            nonedge_beyond += delta > 2
        if not ink and not edge:
            bg += 1
            positions.add((x,y))
        # This second mask preserves the historical diagnostic region definition.
        if delta > 2 and min(abs(y+.5-.45*n),abs(y+.5-.55*n)) > 1 and radius > 22*scale:
            beyond += 1
            masks.add((x,y))
    center = [centroid_x/weight,centroid_y/weight] if weight else None
    shift = math.hypot(center[0]-n/2,center[1]-n/2) if center else None
    observed = []
    for x,y,color in probes:
        rgba = pixels.getpixel((int(x*scale), int(y*scale)))
        expected = tuple(bytes.fromhex(color.lstrip("#"))) + (255,)
        observed.append({"logical":[x,y],"expected":expected,"observed":rgba,"delta":pixel_delta(rgba,expected)})
    return {"exactDifferences":exact,"insideEdgeMask":inside,"outsideEdgeMask":outside,
            "nonEdgeWithinTwo":within,"nonEdgeBeyondTwo":nonedge_beyond,"unexpectedBackground":bg,
            "historicalRegionBeyondTwo":beyond,"brushCentroidDevicePixels":center,
            "brushCentroidDisplacementDevicePixels":shift,"inkCoverage":weight,
            "referenceProbes":observed,
            "edgeDisposition":"EDGE_REVIEW_REQUIRED" if inside else "NO_EDGE_DIFFERENCES",
            "strictInteriorVerdict":"FAIL" if nonedge_beyond or bg or shift is None or shift > 1
            else "PASS"}, masks, positions


def compare_coordinates(fresh, old, origin):
    absolute = {(x+origin[0],y+origin[1]) for x,y in fresh}
    return {"freshCount":len(fresh),"historicalCount":len(old),
            "surfaceOverlap":len(fresh & old),"absoluteViewportOverlap":len(absolute & old)}


def verify_crop(cell, raster, viewport, source, geometry, runtime):
    from PIL import Image
    record = load(cell/source)
    bounds = geometry["deviceCrop"]
    if record["original"] != viewport or record["sha256"] != digest(cell/viewport) or record["cropPixels"] != bounds or record["resampled"]:
        raise ValueError("Capture provenance mismatch")
    with Image.open(cell/viewport) as original, Image.open(cell/raster) as cropped:
        if any(abs(v*dpr-round(v*dpr))>1e-6 for v,dpr in zip(runtime["viewport"],[runtime["dpr"]]*2)):
            raise ValueError("Fractional screenshot dimensions")
        if original.size != tuple(round(v*runtime["dpr"]) for v in runtime["viewport"]):
            raise ValueError("Screenshot scale mismatch")
        complete = original.crop(bounds)
        if (complete.size != cropped.size or complete.convert("RGBA").tobytes() != cropped.convert("RGBA").tobytes()
                or original.info.get("icc_profile") != cropped.info.get("icc_profile")):
            raise ValueError("Raster pixels or ICC differ from original crop")
        return cropped.copy()


def verify_timing(runtime):
    inputs, paints, windows = (runtime[key] for key in ("inputs","paints","operationWindows"))
    if len(inputs)!=6 or len(windows)!=3 or len(runtime["autosave"])!=3 or len(runtime["correlations"])!=3:
        raise ValueError("Incomplete isolated timing evidence")
    prior = 0
    for i,(window,correlation,save) in enumerate(zip(windows,runtime["correlations"],runtime["autosave"]),1):
        down,up = inputs[2*i-2:2*i]
        close = window["closedMs"]
        match = [p for p in paints if p["operation"]==i and p["timeOrigin"]==up["timeOrigin"]
                 and p["monotonicMs"]>=up["receiptMs"]]
        if ([down["type"],up["type"]]!=["pointerdown","pointerup"]
                or not down["operation"]==up["operation"]==window["operation"]==correlation["operation"]==i
                or not down["timeOrigin"]==up["timeOrigin"]==runtime["timeOrigin"]==correlation["timeOrigin"]
                or not prior < down["receiptMs"] <= up["receiptMs"] <= save["startTime"] <= save["startTime"]+save["duration"] <= close
                or not match or not up["receiptMs"] <= match[0]["monotonicMs"]==correlation["submissionMs"] <= close
                or correlation["receiptMs"]!=up["receiptMs"] or correlation["inputId"]!=up["id"]
                or correlation["status"]!="OBSERVED" or window["reason"]!="SAVE_AND_PAINT_OBSERVED"):
            raise ValueError(f"Invalid isolated timing operation {i}")
        prior = close


def validate_cell(folder, cell, fixture_root):
    config = load(folder/"calibration.json")
    if (config["schema"]!="calibration-v2" or config["protocol"]!="v1"
            or config["safariProfile"]!=PROFILE or config["requestedBrowser"] not in ("safari","all")):
        raise ValueError("Incompatible Safari calibration profile or protocol")
    capture, runtime, geometry, white = [load(cell/f"{name}.json") for name in
                                             ("capture","runtime","geometry","white-capture")]
    dpr = runtime["dpr"]
    css = {key:geometry["css"][key] for key in ("x","y","width","height")}
    edges = [0,64*dpr,512*dpr,576*dpr]
    if (not 0<dpr or any(abs(v-round(v))>1e-6 for v in edges)
            or geometry["profile"]!=PROFILE or css!={"x":0,"y":64,"width":512,"height":512}
            or geometry["deviceCrop"]!=[round(v) for v in edges] or geometry["dpr"]!=dpr
            or capture["dpr"]!=dpr or geometry["cssToScreenshot"]!=dpr or geometry["logicalToCss"]!=[.25,.25]
            or geometry["logical"]!=[2048,2048] or capture["viewport"]!=runtime["viewport"]
            or runtime["viewport"][0]<512 or runtime["viewport"][1]<576):
        raise ValueError("Invalid approved Safari offset geometry")
    identity = runtime["identity"]
    if (identity["name"].lower()!="safari" or identity["executable"]!="/usr/bin/safaridriver"
            or not identity["installedVersion"] or
            f"Version/{identity['installedVersion'].split('.')[0]}." not in identity["userAgent"]
            or " Safari/" not in identity["userAgent"]):
        raise ValueError("Actual Safari identity is missing or incompatible")
    build = load(folder/"builds.json")
    pinned = load(fixture_root.parent/"results/runtime-release-identity-v5.json")
    if any(build.get(key)!=value for key,value in pinned.items()):
        raise ValueError("Session release or shared asset identity differs from the verified v5 inventory")
    candidate = cell.name[-1]
    fixture = folder/"fixtures/reference-erase.json"
    expected_build = {"assets":build["builds"][candidate],"shared":build["shared"],"release":build["release"]}
    if (capture["candidate"]!=candidate or runtime["candidate"]!=candidate
            or capture["build"]!=expected_build or runtime["build"]!=expected_build
            or capture["fixtureHash"]!=digest(fixture) or runtime["fixtureHash"]!=digest(fixture)
            or digest(fixture)!=load(fixture_root/"manifest.json")["backupHashes"][fixture.name]
            or capture["document"]!=load(fixture) or capture["revision"]!=1):
        raise ValueError("Reference document, fixture or build mismatch")
    if (white["rgba"]!=list(WHITE) or white["css"]!=css or white["dpr"]!=dpr
            or white["deviceCrop"]!=geometry["deviceCrop"] or white["viewport"]!=runtime["viewport"]
            or white["identity"]!=identity or white["viewportSha256"]!=digest(cell/"white-viewport.png")):
        raise ValueError("White control conditions differ from reference conditions")
    reference = verify_crop(cell,"raster.png","viewport.png","raster-source.json",geometry,runtime)
    control = verify_crop(cell,"white-raster.png","white-viewport.png","white-raster-source.json",geometry,runtime)
    source_records = [load(cell/name) for name in ("raster-source.json","white-raster-source.json")]
    from runtime_evidence import png_color_metadata
    for record, name in zip(source_records,("viewport.png","white-viewport.png")):
        if record["sourceColorChunks"]!={k.decode():list(v) for k,v in png_color_metadata(cell/name).items()}:
            raise ValueError("Recorded screenshot color metadata differs from the source PNG")
    if (reference.info.get("icc_profile")!=control.info.get("icc_profile")
            or source_records[0]["sourceColorChunks"]!=source_records[1]["sourceColorChunks"]):
        raise ValueError("Control and reference ICC profiles differ")
    timing_issue = None
    try:
        verify_timing(runtime)
    except ValueError as error:
        timing_issue = str(error)
    return reference, control, geometry, timing_issue


def write_mask(path,dimensions,points):
    from PIL import Image
    image=Image.new("L",dimensions)
    for point in points:
        image.putpixel(point,255)
    image.save(path)


def diagnostics(folder, cell, output, fixture_root):
    from PIL import Image, ImageCms, __version__ as pillow
    reference, control, geometry, timing_issue = validate_cell(folder,cell,fixture_root)
    output.mkdir()
    probes = load(fixture_root/"manifest.json")["referenceProbe"]["samples"]
    origin = geometry["deviceCrop"][:2]
    result = {"whiteControl":white_statistics(control,origin),"timingIssue":timing_issue,
              "originalHashes":{name:digest(cell/name) for name in
                     ("viewport.png","raster.png","white-viewport.png","white-raster.png")},
              "colorMetadata":load(cell/"white-raster-source.json")["sourceColorChunks"],
              "controlCrop":geometry["deviceCrop"],"logicalEquivalence":"PASS","finalRasterPolicy":"PENDING_OWNER_DECISIONS"}
    result["originalReference"], raw_mask, raw_background = reference_statistics(reference,probes)
    result["provisionalOracle"] = ("CONTROL_UNQUALIFIED" if result["whiteControl"]["verdict"]!="EXACT_WHITE"
        else result["originalReference"]["strictInteriorVerdict"] if not result["originalReference"]["insideEdgeMask"]
        else "FAIL" if result["originalReference"]["strictInteriorVerdict"]=="FAIL" else "EDGE_REVIEW_REQUIRED")
    profile_bytes = reference.info.get("icc_profile")
    if profile_bytes:
        profile = ImageCms.ImageCmsProfile(BytesIO(profile_bytes))
        srgb = ImageCms.createProfile("sRGB")
        result["conversion"] = {"source":ImageCms.getProfileDescription(profile).strip(),
            "sourceSha256":hashlib.sha256(profile_bytes).hexdigest(),"destination":"sRGB","pillow":pillow,
            "littleCMS":ImageCms.core.littlecms_version,"intent":"relative colorimetric","scope":"diagnostic only"}
        for label,image in (("reference",reference),("white",control)):
            srgb_image = ImageCms.profileToProfile(image.convert("RGBA"),profile,srgb,
                renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,outputMode="RGBA")
            srgb_image.save(output/f"{label}-srgb.png",icc_profile=None)
            if label=="white":
                result["normalizedWhiteControl"]=white_statistics(srgb_image,origin)
            else:
                result["normalizedReference"], normalized_mask, normalized_background=reference_statistics(srgb_image,probes)
        prior=fixture_root.parent/"results/raster-review-v4/derived"
        previous=load(prior/"analysis.json")["derivedSha256"]
        masks=[]
        for c in "ab":
            name=f"safari-{c}-normalized-beyond-two.png"
            assert digest(prior/name)==previous[name]
            with Image.open(prior/name) as im:
                masks.append({(i%im.width,i//im.width) for i,p in enumerate(im.getdata()) if p})
        history={"react":masks[0],"flutter":masks[1],"common":masks[0]&masks[1],"reactOnly":masks[0]-masks[1]}
        if geometry["deviceCrop"][2]==1024:
            result["historicalComparison"]={key:compare_coordinates(normalized_mask,mask,origin)
                                             for key,mask in history.items()}
        else:
            result["historicalComparison"]="UNMATCHED_DPR_FOR_PIXEL_OVERLAP"
        for name,mask in (("normalized-beyond-two",normalized_mask),
                          ("normalized-background",normalized_background)):
            write_mask(output/f"reference-{name}.png",reference.size,mask)
    write_mask(output/"reference-original-beyond-two.png",reference.size,raw_mask)
    write_mask(output/"reference-original-background.png",reference.size,raw_background)
    direct=cell/"reference-surface.png"
    if direct.is_file():
        source=load(cell/"reference-surface.json")
        old=fixture_root.parent/"results/runtime/session-20261204T041107536772Z/safari-a/reference-surface.png"
        result["backingStore"]={"freshSha256":digest(direct),"historicalSha256":digest(old),
                                "byteIdentical":digest(direct)==digest(old),"source":source}
        with Image.open(direct) as bitmap:
            if bitmap.size!=reference.size or list(bitmap.size)!=source["dimensions"]:
                raise ValueError("Direct bitmap dimensions mismatch")
            expected_css = "linear-gradient(rgb(255, 255, 255) 45%, rgb(217, 222, 240) 45%, rgb(217, 222, 240) 55%, rgb(255, 255, 255) 55%)"
            if source.get("cssBackground")==expected_css:
                background=Image.new("RGBA",bitmap.size,WHITE)
                for y in range(bitmap.height):
                    if .45 <= (y+.5)/bitmap.height < .55:
                        background.paste((217,222,240,255),(0,y,bitmap.width,y+1))
                composed=Image.alpha_composite(background,bitmap.convert("RGBA"))
                composed.save(output/"reference-backing-css-composed.png")
                result["backingStore"]["composedReference"],_,_=reference_statistics(composed,probes)
                screenshot = reference.convert("RGBA")
                if profile_bytes:
                    with Image.open(output/"reference-srgb.png") as normalized:
                        screenshot = normalized.convert("RGBA")
                from PIL import ImageChops
                delta = ImageChops.difference(composed,screenshot)
                polygon = {(i % delta.width,i // delta.width) for i,pixel in enumerate(delta.getdata()) if max(pixel)>2}
                write_mask(output/"reference-backing-vs-screenshot-beyond-two.png",reference.size,polygon)
                result["backingStore"]["screenshotBeyondTwo"]=len(polygon)
            else:
                result["backingStore"]["composition"]="BLOCKED_UNRECOGNIZED_CSS_BACKGROUND"
    result["derivedHashes"]={p.name:digest(p) for p in output.glob("*.png")}
    return result
