"""DB-D19 rp-v1 qualification gates. Historical raster verdicts are immutable."""
from hashlib import sha256
from io import BytesIO
import math
from pathlib import Path

SOURCE_DISPLAY = "a0e1adaa4e3be7b0ae3efa48dc9e733cd6cc4d393d5b0a8ded14a695fb54f083"
DESTINATION_HASH = "b3bc6eda163be902d126597799e90e53a8ca551b4717d78e01cd69661a63b568"
REVISION = "rp-v1"
WHITE = (255,255,255,255)
GUIDE = (217,222,240,255)
INK = (36,61,143,255)


def normalize(image, chunks, *, qualified_untagged=False):
    from PIL import ImageCms, __version__ as pillow
    source = image.info.get("icc_profile")
    source_hash = sha256(source).hexdigest() if source else None
    expected_cicp = [12,13,0,1] if source else [1,13,0,1]
    if (("cICP" in chunks and chunks["cICP"] != expected_cicp)
            or {"cHRM","gAMA"} & chunks.keys() or source and "sRGB" in chunks
            or "sRGB" in chunks and chunks["sRGB"] not in ([0],[1],[2],[3])):
        return None, {"status":"PROFILE_UNSUPPORTED","reason":"Conflicting or unqualified PNG color metadata"}
    if (source and source_hash != SOURCE_DISPLAY
            or not source and "sRGB" not in chunks and not qualified_untagged):
        return None, {"status":"PROFILE_UNSUPPORTED","reason":"Unknown ICC or unqualified untagged source"}
    pin = (Path(__file__).resolve().parent/"profiles/srgb-rp-v1.icc").read_bytes()
    if sha256(pin).hexdigest()!=DESTINATION_HASH:
        raise ValueError("Destination profile digest mismatch")
    if pillow!="12.2.0" or ImageCms.core.littlecms_version!="2.18":
        return None, {"status":"PROFILE_UNSUPPORTED","reason":"Unverified Pillow or LittleCMS version"}
    rgba=image.convert("RGBA")
    if source:
        profile=ImageCms.ImageCmsProfile(BytesIO(source))
        dest=ImageCms.ImageCmsProfile(BytesIO(pin))
        result=ImageCms.profileToProfile(rgba,profile,dest,renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,
                                        outputMode="RGBA")
        if result.getchannel("A").tobytes()!=rgba.getchannel("A").tobytes():
            raise ValueError("Conversion changed alpha")
    else:
        result=rgba
    return result, {"status":"NORMALIZATION_AVAILABLE","sourceSha256":source_hash,
        "source": "Apple Display RGB" if source else "tagged sRGB" if "sRGB" in chunks else "qualified untagged",
        "sourceChunks":chunks,"destinationSha256":DESTINATION_HASH,"destination":"sRGB",
        "implementation":{"Pillow":pillow,"LittleCMS":ImageCms.core.littlecms_version},
        "intent":"relative colorimetric","format":"8-bit straight RGBA; preserve alpha"}


def color_qualification(samples, *, independent_control=False):
    if not samples:
        return {"status":"NORMALIZATION_UNQUALIFIED","violations":[]}
    violations=[sample["index"] for sample in samples
                if sample["maxChannelDelta"]>2 or sample["observed"][3]!=sample["expectedSrgb"][3]]
    return {"status":"COLOR_QUALIFICATION_FAILED" if violations else "NORMALIZATION_QUALIFIED"
            if independent_control else "NORMALIZATION_UNQUALIFIED","violations":violations}


def background_pixel(expected, actual, controls):
    """Controls are already proven independent and compatible by the caller."""
    if actual[3]!=expected[3]:
        return "alphaMismatch"
    signed=tuple(a-b for a,b in zip(actual,expected))
    if not any(signed):
        return "exact"
    if max(map(abs,signed))>2:
        return "beyondTwo"
    if len(controls)>=2 and all(tuple(a-b for a,b in zip(c,expected))==signed for c in controls):
        return "controlExplained"
    return "unexplained"


def components(points):
    points=set(points)
    sizes=[]
    while points:
        stack=[points.pop()]
        size=0
        while stack:
            x,y=stack.pop()
            size+=1
            for neighbor in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
                if neighbor in points:
                    points.remove(neighbor)
                    stack.append(neighbor)
        sizes.append(size)
    return sorted(sizes,reverse=True)


def assess(image, *, blank_controls=(), control_qualified=False, logical_match=False):
    """Independent protected annular-dot/guide geometry. Edge coverage remains reviewable."""
    raw=image.convert("RGBA")
    n=raw.width
    if n!=raw.height or any(c.size!=raw.size for c in blank_controls):
        raise ValueError("Raster or control geometry mismatch")
    control_pixels=[c.convert("RGBA").load() for c in blank_controls] if control_qualified else []
    scale=n/2048
    inner,outer=8*scale,20*scale
    bg=dict.fromkeys(("exact","controlExplained","unexplained","beyondTwo","alphaMismatch"),0)
    interior=dict.fromkeys(("exact","withinTwo","beyondTwo","alphaMismatch"),0)
    strong=set()
    missing=extra=edge_differences=alpha_errors=0
    controls_invalid=False
    weight=wx=wy=0.
    guide_rows=[]
    pixels=raw.load()
    for y in range(n):
        py=y+.5
        guide=.45*n<=py<.55*n
        ground=GUIDE if guide else WHITE
        guide_edge=min(abs(py-.45*n),abs(py-.55*n))<=1
        row_guide=0
        for x in range(n):
            pixel=pixels[x,y]
            px=x+.5
            radius=math.hypot(px-n/2,py-n/2)
            brush_edge=min(abs(radius-inner),abs(radius-outer))<=1
            ink=inner<=radius<outer
            expected=INK if ink else ground
            alpha_errors+=pixel[3]!=255
            observed_strong=pixel[0]<(GUIDE[0]+INK[0])/2
            row_guide+=pixel[0]<(WHITE[0]+GUIDE[0])/2
            if radius<=outer+1:
                coverage=max(0,min(1,(GUIDE[0]-pixel[0])/(GUIDE[0]-INK[0])))
                weight+=coverage
                wx+=px*coverage
                wy+=py*coverage
                if observed_strong:
                    strong.add((x,y))
            extra+=observed_strong and not ink and not brush_edge
            missing+=not observed_strong and ink and not brush_edge
            controls=[c[x,y] for c in control_pixels]
            if not guide_edge and any(c[3]!=255 or max(abs(a-b) for a,b in zip(c,ground))>2 for c in controls):
                controls_invalid=True
            if guide_edge or brush_edge:
                edge_differences+=pixel!=expected
                continue
            if not ink:
                bg[background_pixel(ground,pixel,controls)]+=1
                continue
            delta=max(abs(a-b) for a,b in zip(pixel[:3],INK[:3]))
            interior["alphaMismatch" if pixel[3]!=255 else "exact" if delta==0 else "withinTwo" if delta<=2 else "beyondTwo"]+=1
        guide_rows.append(row_guide>n/2)
    if controls_invalid and bg["controlExplained"]:
        bg["unexplained"]+=bg["controlExplained"]
        bg["controlExplained"]=0
    transitions=[i for i in range(1,n) if guide_rows[i]!=guide_rows[i-1]]
    guide_aligned=len(transitions)==2 and all(abs(row-target)<=1 for row,target in zip(transitions,(.45*n,.55*n)))
    center=[wx/weight,wy/weight] if weight else None
    strong_components=components(strong)
    geometry_ok=(guide_aligned and len(strong_components)==1 and center is not None and
                 math.hypot(center[0]-n/2,center[1]-n/2)<=1 and not missing and not extra)
    return {"background":bg,"strictBackground":"FAIL" if any(v for k,v in bg.items() if k!="exact") else "PASS",
            "control":"CONTAMINATED" if controls_invalid else "MATCHED_INPUTS" if len(control_pixels)>=2 else "UNQUALIFIED",
            "backgroundPolicy":"FAIL" if any(bg[k] for k in ("unexplained","beyondTwo","alphaMismatch")) else "PASS",
            "interior":interior,"alphaMismatches":alpha_errors,"logicalContent":"PASS" if logical_match else "FAIL",
            "geometry":{"result":"REVIEW_REQUIRED" if geometry_ok else "FAIL","guideRows":transitions,
                        "brushCentroid":center,"strongInkComponents":strong_components,"inkCoverage":weight,
                        "missingStrongInk":missing,"additionalStrongInk":extra,"edgeDifferences":edge_differences,
                        "remaining":"Coverage review required; edge-band membership does not grant acceptance"},
            "mandatoryContent":"PASS" if logical_match and geometry_ok and not alpha_errors
                and not any(bg[k] for k in ("unexplained","beyondTwo","alphaMismatch")) else "FAIL"}


def session_report(folder, cell, output, fixture_root, *, controls_requested):
    """Policy analysis can replay archived v5 artifacts without reclassifying them."""
    from PIL import Image
    from runtime_evidence import flat_samples, png_color_metadata
    from safari_offset import validate_cell, verify_crop, load, digest

    reference, white, geometry, _ = validate_cell(folder,cell,fixture_root)
    runtime = load(cell/"runtime.json")
    opaque = white.convert("RGBA").getextrema()==((255,255),)*4
    output.mkdir()
    provenance={}
    def convert(name,image):
        path=cell/name
        chunks={k.decode():list(v) for k,v in png_color_metadata(path).items()}
        derived, metadata=normalize(image,chunks)
        metadata["originalSha256"]=digest(path)
        if derived is not None:
            dest=output/f"{path.stem}-rp-srgb.png"
            derived.save(dest,icc_profile=None)
            metadata.update(derived=dest.name,derivedSha256=digest(dest))
        provenance[name]=metadata
        return derived

    normalized=convert("raster.png",reference)
    expected=load(cell/"capture.json")["document"]
    independent={**expected,"strokes":[]}
    blanks=[]
    identities=[]
    control_state="NOT_COLLECTED"
    if controls_requested:
        try:
            for index in (1,2):
                name=f"blank-{index}"
                observed=load(cell/f"{name}.json")
                css={key:geometry["css"][key] for key in ("x","y","width","height")}
                if (observed["source"]!="independent-empty-project" or observed["document"]!=independent
                        or observed["revision"]!=1 or observed["css"]!=css or observed["dpr"]!=runtime["dpr"]
                        or observed["viewport"]!=runtime["viewport"] or observed["deviceCrop"]!=geometry["deviceCrop"]
                        or observed["identity"]!=runtime["identity"] or observed["userAgent"]!=runtime["identity"]["userAgent"]
                        or observed["visualViewportScale"]!=geometry["visualViewportScale"]
                        or observed["viewportSha256"]!=digest(cell/f"{name}-viewport.png")):
                    raise ValueError("Blank control compatibility or independence failed")
                if cell.name.endswith("-a") and observed["cssBackground"]!=load(cell/"reference-surface.json")["cssBackground"]:
                    raise ValueError("Blank CSS composition mismatch")
                image=verify_crop(cell,f"{name}-raster.png",f"{name}-viewport.png",f"{name}-raster-source.json",geometry,runtime)
                if (image.info.get("icc_profile")!=reference.info.get("icc_profile")
                        or png_color_metadata(cell/f"{name}-raster.png")!=png_color_metadata(cell/"raster.png")):
                    raise ValueError("Blank profile or PNG color metadata mismatch")
                derived=convert(f"{name}-raster.png",image)
                if derived is None:
                    raise ValueError("Blank control color source unqualified")
                identities.append((observed["projectId"],observed["timeOrigin"]))
                blanks.append(derived)
            if identities[0][0]!=identities[1][0] or identities[0][1]==identities[1][1]:
                raise ValueError("Blank controls require separate navigations of the same independent project")
            if blanks[0].tobytes()!=blanks[1].tobytes():
                raise ValueError("Blank controls are not repeatable at exact signed RGBA")
            control_state="COMPATIBLE_REPEATABLE"
        except (OSError, ValueError, KeyError, TypeError) as error:
            control_state=f"UNQUALIFIED: {error}"

    with Image.open(cell/"flat-raster.png") as image:
        flat=convert("flat-raster.png",image)
    definition=load(cell/"flat-target.json")["definition"]
    samples=flat_samples(flat,definition) if flat else []
    css_samples=[]
    if controls_requested and (cell/"css-color-raster.png").exists():
        record=load(cell/"css-color.json")
        if (record["identity"]!=runtime["identity"] or record["viewport"]!=runtime["viewport"]
                or record["deviceCrop"]!=geometry["deviceCrop"] or record["dpr"]!=runtime["dpr"]
                or record["viewportSha256"]!=digest(cell/"css-color-viewport.png")):
            raise ValueError("Independent CSS color control compatibility failed")
        css=verify_crop(cell,"css-color-raster.png","css-color-viewport.png","css-color-raster-source.json",geometry,runtime)
        if (css.info.get("icc_profile")!=reference.info.get("icc_profile")
                or png_color_metadata(cell/"css-color-raster.png")!=png_color_metadata(cell/"raster.png")):
            raise ValueError("Independent CSS color profile mismatch")
        converted=convert("css-color-raster.png",css)
        if converted:
            target={"patches":record["colors"],"columns":record["columns"],"rows":record["rows"],
                    "composite":{"index":-1}}
            css_samples=flat_samples(converted,target)
    color=color_qualification(samples+css_samples,independent_control=bool(samples and css_samples))
    original=assess(reference,logical_match=True)
    policy=assess(normalized,blank_controls=blanks,
                  control_qualified=opaque and control_state=="COMPATIBLE_REPEATABLE" and
                    color["status"]=="NORMALIZATION_QUALIFIED",
                  logical_match=True) if normalized is not None else None
    return {"revision":REVISION,"original":original,"normalized":policy,"transform":provenance,
            "colorQualification":color,"blankControlQualification":control_state,"exactWhite":opaque,
            "flatSamples":samples,"independentCssSamples":css_samples,
            "globalRasterAcceptance":"DEFERRED",
            "perFixtureAcceptance":"FAIL" if not opaque or color["status"]!="NORMALIZATION_QUALIFIED"
                or not policy or policy["mandatoryContent"]=="FAIL"
                or policy["geometry"]["result"]=="FAIL" or policy["interior"]["beyondTwo"]
                else "EDGE_REVIEW_REQUIRED"}
