"""Owner-run runtime prerequisite collector. No timed workload execution."""
import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
import hashlib
from io import BytesIO
import json
import math
import os
from pathlib import Path
import platform
import re
import shutil
import socket
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.request

from serve import ROOT, VERSION, release_inventory
from safari_offset import PROFILE as SAFARI_OFFSET_PROFILE, diagnostics as offset_diagnostics
from raster_policy import REVISION as RASTER_POLICY_REVISION, session_report as raster_policy_report
from renderer_profiles import classify_primary

RESULTS = ROOT / "results" / "runtime"
BROWSERS = ("chrome", "safari")
CELLS = {f"{browser}-{candidate}" for browser in BROWSERS for candidate in ("a", "b")}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write(path, data):
    with path.open("x") as out:
        json.dump(data, out, indent=2, sort_keys=True)
        out.write("\n")


def command(*args):
    proc = subprocess.run(args, capture_output=True, text=True, timeout=45, check=False)
    return {"status": proc.returncode, "stdout": proc.stdout, "stderr": proc.stderr}


def preflight(folder, port):
    inventory = release_inventory(VERSION)
    expected = {"a": ("index.html",), "b": ("index.html", "flutter_bootstrap.js", "main.dart.js")}
    for candidate, names in expected.items():
        if not all(name in inventory["builds"][candidate] for name in names):
            raise ValueError(f"Missing {candidate} build; use the documented release build before retrying")
        if candidate == "a" and not any(name.endswith(".js") for name in inventory["builds"][candidate]):
            raise ValueError("Missing React JavaScript bundle")
    approved = json.loads((ROOT / "results/runtime-release-hashes.json").read_text())
    pinned = json.loads((ROOT / "results/runtime-release-identity-v5.json").read_text())
    if inventory != pinned:
        raise ValueError("Release or shared adapter hashes differ from the verified v5 inventory")
    if inventory["builds"] != approved:
        raise ValueError("Release hashes differ from the previously verified builds; verify provenance before collection")
    for name in ("react-canvas/package-lock.json", "flutter-web/pubspec.lock"):
        inventory.setdefault("lockfiles", {})[name] = sha(ROOT / name)
    write(folder / "builds.json", inventory)
    fixture_dir = folder / "fixtures"
    subprocess.run([sys.executable, ROOT / "shared/generate.py", fixture_dir], check=True)
    manifest = ROOT / "fixtures/manifest.json"
    if sha(manifest) != sha(fixture_dir / "manifest.json"):
        raise ValueError("Generated fixtures do not match the committed integrity manifest")
    # Request only fields that do not include serial numbers, UUIDs or hostnames.
    sysctl = ("hw.model", "hw.memsize", "machdep.cpu.brand_string")
    hardware = {key: command("sysctl", "-n", key) for key in sysctl}
    display = json.loads(command("system_profiler", "SPDisplaysDataType", "-json")["stdout"] or "{}")
    gpu_display = [{"gpu": g.get("sppci_model"), "displays": [
        {k: d[k] for k in ("_spdisplays_resolution", "_spdisplays_pixels", "_spdisplays_refresh_rate") if k in d}
        for d in g.get("spdisplays_ndrvs", [])]} for g in display.get("SPDisplaysDataType", [])]
    browsers = {}
    for key, app in {"chrome": "Google Chrome", "safari": "Safari"}.items():
        plist = Path("/Applications") / f"{app}.app/Contents/Info.plist"
        browsers[key] = command("/usr/libexec/PlistBuddy", "-c", "Print CFBundleShortVersionString", str(plist)) if plist.exists() else None
    write(folder / "environment.json", {
        "protocol": "v1", "fixtureManifestSha256": sha(manifest),
        "automaticallyObserved": {"architecture": platform.machine(), "os": command("sw_vers"),
                                  "hardware": hardware, "gpuDisplay": gpu_display, "installedBrowsers": browsers,
                                  "powerSource": command("pmset", "-g", "batt"),
                                  "powerSettings": command("pmset", "-g", "custom"),
                                  "freeBytes": shutil.disk_usage(folder).free},
        "runnerConfiguration": {"host": "127.0.0.1", "port": port, "network": "unshaped loopback"},
        "manualRequired": ["exact device role", "refresh rate if absent", "thermal conditions", "input accessories",
                           "actual browser identity", "device pixel ratio", "instrument details"],
    })


def fetch(port, path):
    with urllib.request.urlopen(f"http://127.0.0.1:{port}/{path}", timeout=2) as response:
        return response.read()


@contextmanager
def server(folder, port):
    proc = None
    expected = release_inventory(VERSION)
    ownership = {"host": "127.0.0.1", "port": port, "owned": False}
    try:
        # A listener on the port is never killed or replaced.
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=.5):
                listening = True
        except ConnectionRefusedError:
            listening = False
        if not listening:
            log = (folder / "server.log").open("x")
            try:
                proc = subprocess.Popen([sys.executable, ROOT / "harness/serve.py", "--port", str(port)],
                                        stdout=log, stderr=subprocess.STDOUT)
            finally:
                log.close()
            ownership.update(owned=True, pid=proc.pid)
        write(folder / "server.json", ownership)
        identity = None
        for _ in range(50 if proc else 1):
            if proc and proc.poll() is not None:
                raise RuntimeError("Benchmark server exited; inspect server.log")
            try:
                identity = json.loads(fetch(port, "benchmark-identity.json"))
                break
            except urllib.error.URLError:
                if not proc:
                    raise
                time.sleep(.1)
        if identity != {**expected, "mismatch": None}:
            raise RuntimeError("Port does not serve this exact benchmark release; existing process left untouched")
        roots = {"a": ["index.html", *[n for n in expected["builds"]["a"] if n.endswith(".js")]],
                 "b": ["index.html", "main.dart.js", "flutter_bootstrap.js"]}
        observed = {}
        for candidate, names in roots.items():
            for name in names:
                rel = f"{candidate}/{name}"
                observed[rel] = hashlib.sha256(fetch(port, rel)).hexdigest()
                if observed[rel] != expected["builds"][candidate][name]:
                    raise RuntimeError(f"Asset hash mismatch: {rel}")
            for name in ("project.js", "session.js", "calibration.js"):
                rel = f"{candidate}/{name}"
                observed[rel] = hashlib.sha256(fetch(port, rel)).hexdigest()
                if observed[rel] != expected["shared"][name]:
                    raise RuntimeError(f"Shared asset hash mismatch: {rel}")
            fetch(port, f"{candidate}/bench-worker.js")
        write(folder / "http-assets.json", {"status": 200, "sha256": observed})
        yield
    finally:
        if proc and proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()


def manual(folder, port):
    for browser in BROWSERS:
        for candidate in ("a", "b"):
            cell = folder / f"{browser}-{candidate}"
            cell.mkdir(exist_ok=True)
            with (cell / "collect-console.js").open("x") as out:
                out.write((ROOT / "harness/runtime_console.js").read_text())
    print(f"Use actual Chrome and Safari at http://127.0.0.1:{port}/a/ and /b/.")
    print(f"Follow benchmarks/README.md; save manual captures under {folder}.")


def compare_pair(folder, browser):
    from PIL import Image, ImageChops
    left, right = (folder / f"{browser}-{c}" / "raster.png" for c in ("a", "b"))
    fixture = json.loads((folder / "fixtures/reference-erase.json").read_text())
    manifest = json.loads((ROOT / "fixtures/manifest.json").read_text())
    oracle = manifest["referenceProbe"]
    result = {"scope": "calibration observations only", "browser": browser, "candidates": {},
              "classification": {
                  "interiorChannelAllowanceProvisional": 2,
                  "backgroundAllowance": "diagnostic split only; exact unexpected pixels remain visible",
                  "edgeRegion": "position near reference edge; permission requires geometry review",
                  "geometryDisplacement": "requires review; maximum color delta is not displacement",
                  "unexpectedContent": "logical fixture match and out-of-region pixels are separate signals",
              }}
    images = []
    for candidate, path in zip(("a", "b"), (left, right)):
        cell = path.parent
        capture = json.loads((cell / "capture.json").read_text())
        image_size_ok = (capture.get("candidate") == candidate and
                         isinstance(capture.get("dpr"), (float, int)) and capture["dpr"] > 0)
        if not image_size_ok:
            raise ValueError(f"Invalid candidate/DPR metadata for {candidate}")
        with Image.open(path) as source:
            if source.format != "PNG" or source.width != source.height or not 1 <= source.width <= 4096:
                raise ValueError("Supply a square canvas-only PNG at original scale (up to 4096 px)")
            image = source.convert("RGBA")
        images.append(image)
        probes = []
        for x, y, color in oracle["samples"]:
            observed = image.getpixel((int(x * image.width / 2048), int(y * image.height / 2048)))
            expected = tuple(bytes.fromhex(color.lstrip("#"))) + (255,)
            probes.append({"logical": [x, y], "observed": observed, "expected": expected,
                           "maxChannelDelta": max(abs(a-b) for a, b in zip(observed, expected))})
        pixels = {"outsideInkOrGuideRegion": 0, "insideGuideEdgeRegion": 0,
                  "backgroundDifferenceWithinTwo": 0, "backgroundDifferenceBeyondTwo": 0}
        # Broad diagnostic regions: use the known horizontal guide and single-dot brush extent.
        for py in range(image.height):
            y = (py + .5) * 2048 / image.height
            for px in range(image.width):
                x = (px + .5) * 2048 / image.width
                pixel = image.getpixel((px, py))
                if ((x - 1024)**2 + (y - 1024)**2) <= 22**2:
                    continue
                if min(abs(y - 2048 * .45), abs(y - 2048 * .55)) * image.height / 2048 <= 1:
                    pixels["insideGuideEdgeRegion"] += 1
                elif pixel != ((217, 222, 240, 255) if .45 <= y / 2048 < .55 else (255,) * 4):
                    pixels["outsideInkOrGuideRegion"] += 1
                    baseline = (217, 222, 240, 255) if .45 <= y / 2048 < .55 else (255,) * 4
                    delta = max(abs(a - b) for a, b in zip(pixel, baseline))
                    scope = "backgroundDifferenceWithinTwo" if delta <= 2 else "backgroundDifferenceBeyondTwo"
                    pixels[scope] += 1
        result["candidates"][candidate] = {
            "originalSha256": sha(path), "dimensions": image.size,
            "logicalMatchesFixture": capture.get("document") == fixture,
            "dpr": capture.get("dpr"), "referenceProbes": probes, **pixels,
        }
    a, b = images
    result["matchingDpr"] = (result["candidates"]["a"]["dpr"] == result["candidates"]["b"]["dpr"])
    result["matchingRasterDimensions"] = a.size == b.size
    if a.size == b.size:
        diff = ImageChops.difference(a, b)
        regions = {"guideOrBrushEdge": 0, "awayFromKnownEdges": 0}
        logical_pixel = 2048 / a.width
        for py in range(a.height):
            y = (py + .5) * logical_pixel
            for px in range(a.width):
                if not any(diff.getpixel((px, py))):
                    continue
                x = (px + .5) * logical_pixel
                distance = math.hypot(x - 1024, y - 1024)
                edge_distance = min(abs(y - 2048 * .45), abs(y - 2048 * .55),
                                    abs(distance - 8), abs(distance - 20))
                region = "guideOrBrushEdge" if edge_distance <= logical_pixel else "awayFromKnownEdges"
                regions[region] += 1
        result["differingPixels"] = sum(regions.values())
        result["differenceRegions"] = regions
        result["maxChannelDelta"] = max(m for _, m in diff.getextrema())
    return result


def validate(folder, output):
    calibration = (folder / "calibration.json").exists()
    config = json.loads((folder/"calibration.json").read_text()) if calibration else {}
    selected = config.get("requestedBrowser", "all")
    policy = config.get("rasterPolicy") == RASTER_POLICY_REVISION
    result = {"stage": "calibration prerequisites" if calibration else "runtime prerequisites", "cells": {}, "pairs": {},
              "sessionMetadata": {name: sha(folder / name) for name in
                                  ("builds.json", "environment.json", "fixtures/manifest.json")
                                  if (folder / name).is_file()}}
    for name in sorted(CELLS):
        browser = name.split("-")[0]
        if selected not in ("all",browser):
            result["cells"][name] = {"missing":[],"issues":[],"status":"NOT_REQUESTED"}
            continue
        offset = browser=="safari" and config.get("safariProfile")==SAFARI_OFFSET_PROFILE
        cell = folder / name
        missing = [f for f in ("capture.json", "runtime.json", "raster.png", "renderer-evidence.txt")
                   if not (cell / f).is_file()]
        if calibration:
            missing += [f for f in ("geometry.json", "flat-viewport.png", "flat-raster.png",
                                    "flat-target.json", "flat-analysis.json") if not (cell / f).is_file()]
        if offset:
            missing += [f for f in ("white-viewport.png","white-raster.png","white-capture.json",
                "white-raster-source.json","viewport.png","raster-source.json") if not (cell/f).is_file()]
            if name.endswith("-a"):
                missing += [f for f in ("reference-surface.png","reference-surface.json") if not (cell/f).is_file()]
        problems = []
        details = None
        policy_details = None
        renderer = None
        if not missing:
            try:
                runtime = json.loads((cell / "runtime.json").read_text())
                if runtime.get("candidate") != name[-1]:
                    problems.append("candidate does not match cell")
                elif policy:
                    renderer = classify_primary(name[-1],runtime)
                if not runtime.get("ready"):
                    problems.append("editor readiness marker missing")
                if not policy and not all(runtime.get(key) for key in ("inputs", "submissions", "autosave")):
                    problems.append("one or more timing calibration marker groups missing")
                if not (cell / "renderer-evidence.txt").read_text().strip():
                    problems.append("manual browser/renderer evidence empty")
                if calibration and not policy:
                    correlations = runtime.get("correlations", [])
                    if [row.get("operation") for row in correlations if row.get("status") == "OBSERVED"] != [1, 2, 3]:
                        problems.append("one or more isolated operations lack a same-clock paint observation")
                if offset and policy:
                    policy_details = raster_policy_report(folder,cell,output/(name+"-rp"),ROOT/"fixtures",
                                                          controls_requested=True)
                    details = {"whiteControl": {"verdict":"EXACT_WHITE" if policy_details["exactWhite"]
                        else "UNRESOLVED_CONTROL_DISCREPANCY"},
                        "timingIssue":"NOT_REQUESTED: targeted color and background evidence"}
                elif offset:
                    details = offset_diagnostics(folder,cell,output/name,ROOT/"fixtures")
                    if details["timingIssue"]:
                        problems.append(details["timingIssue"])
            except (ImportError, OSError, ValueError, AttributeError, TypeError, KeyError, AssertionError) as error:
                problems.append(str(error))
        result["cells"][name] = {"missing": missing, "issues": problems,
                                 "status": "INCOMPLETE" if missing or problems else "REVIEW_REQUIRED"}
        if details is not None:
            result["cells"][name]["offsetReview"] = details
        if renderer is not None:
            result["cells"][name]["rendererPrerequisites"] = renderer
        if policy_details is not None:
            result["cells"][name]["rasterPolicy"] = policy_details
        if policy:
            required = [f"{stem}{suffix}" for stem in ("blank-1","blank-2","css-color")
                        for suffix in (".json","-viewport.png","-raster.png","-raster-source.json")]
            absent = [name for name in required if not (cell/name).is_file()]
            if absent:
                result["cells"][name]["missing"].extend(absent)
                result["cells"][name]["status"]="INCOMPLETE"
    for browser in BROWSERS:
        if selected not in ("all",browser):
            continue
        if all(not result["cells"][f"{browser}-{c}"]["missing"] for c in ("a", "b")):
            try:
                result["pairs"][browser] = compare_pair(folder, browser)
                if calibration:
                    geometries = [json.loads((folder / f"{browser}-{c}/geometry.json").read_text()) for c in "ab"]
                    result["pairs"][browser]["geometryMatches"] = all(
                        geometries[0][key] == geometries[1][key]
                        for key in ("deviceCrop", "dpr", "logicalToCss", "visualViewportScale"))
                    runtimes = [json.loads((folder / f"{browser}-{c}/runtime.json").read_text()) for c in "ab"]
                    result["pairs"][browser]["viewportMatches"] = runtimes[0]["viewport"] == runtimes[1]["viewport"]
                    if not result["pairs"][browser]["geometryMatches"] or not result["pairs"][browser]["viewportMatches"]:
                        result["pairs"][browser]["status"] = "GEOMETRY_MISMATCH"
                    result["pairs"][browser]["flatTarget"] = compare_flat_pair(folder, browser)
                    if browser=="safari" and config.get("safariProfile")==SAFARI_OFFSET_PROFILE:
                        reviews = [result["cells"][f"safari-{c}"].get("offsetReview",{}) for c in "ab"]
                        compatible = all(result["pairs"][browser][key] for key in ("geometryMatches","viewportMatches"))
                        qualified = compatible and all(r.get("whiteControl",{}).get("verdict")=="EXACT_WHITE" for r in reviews)
                        result["pairs"][browser]["offsetQualification"] = (
                            "WHITE_CONTROLS_QUALIFIED" if qualified else "UNRESOLVED_OR_INCOMPATIBLE")
                        result["pairs"][browser]["finalRasterPolicy"] = "PENDING_OWNER_DECISIONS"
            except (ImportError, OSError, ValueError, TypeError, KeyError) as error:
                result["pairs"][browser] = {"status": "BLOCKED", "reason": str(error)}
    write(output / "validation.json", result)
    paths = sorted(p for p in folder.rglob("*") if p.is_file())
    hashes = {str(p.relative_to(folder)): sha(p) for p in paths}
    write(output / "manifest.json", {"session": folder.name, "validation": sha(output / "validation.json"),
                                    "files": hashes})


def existing_session(name):
    if not name or not re.fullmatch(r"session-[0-9TZ]+", name):
        raise ValueError("expected a generated session name")
    folder = RESULTS / name
    if not folder.is_dir() or folder.resolve().parent != RESULTS.resolve():
        raise ValueError("invalid session directory")
    return folder


def verify_recorded_manifest(source, path):
    record = json.loads(path.read_text())
    if record.get("session") != source.name:
        raise ValueError("session manifest identity mismatch")
    for rel, digest in record["files"].items():
        target = (source / rel).resolve()
        if not target.is_relative_to(source.resolve()) or not target.is_file() or sha(target) != digest:
            raise ValueError(f"session manifest file mismatch: {rel}")


def reuse_session(source, output, port):
    prior = sorted(source.glob("validation-*/manifest.json"))
    if prior:
        verify_recorded_manifest(source, prior[-1])
    inventory = json.loads((source / "builds.json").read_text())
    expected = release_inventory(VERSION)
    if any(inventory.get(key) != value for key, value in expected.items()):
        raise ValueError("existing session is from a different release or shared adapter")
    for name in ("react-canvas/package-lock.json", "flutter-web/pubspec.lock"):
        if inventory.get("lockfiles", {}).get(name) != sha(ROOT / name):
            raise ValueError("existing session lockfile mismatch")
    manifest = ROOT / "fixtures/manifest.json"
    environment = json.loads((source / "environment.json").read_text())
    if (environment.get("protocol") != "v1" or environment.get("fixtureManifestSha256") != sha(manifest)
            or sha(source / "fixtures/manifest.json") != sha(manifest)):
        raise ValueError("existing session fixture or protocol mismatch")
    fixture = source / "fixtures/reference-erase.json"
    if sha(fixture) != json.loads(manifest.read_text())["backupHashes"][fixture.name]:
        raise ValueError("existing reference fixture digest mismatch")
    dest = output / "fixtures"
    dest.mkdir()
    shutil.copyfile(manifest, dest / "manifest.json")
    shutil.copyfile(fixture, dest / fixture.name)
    write(output / "builds.json", inventory)
    write(output / "environment.json", {
        "protocol": "v1", "fixtureManifestSha256": sha(manifest),
        "sourceSession": source.name,
        "priorEnvironment": "See parent environment.json; historical host metadata is not a new observation",
        "observed": {"architecture": platform.machine(), "os": command("sw_vers"),
                     "hardwareModel": command("sysctl", "-n", "hw.model"),
                     "powerSource": command("pmset", "-g", "batt")},
        "runnerConfiguration": {"host": "127.0.0.1", "port": port, "network": "unshaped loopback"},
    })



def png_color_metadata(path):
    data = path.read_bytes()
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("Expected an original PNG screenshot")
    offset = 8
    chunks = {}
    while offset + 12 <= len(data):
        length, name = struct.unpack_from(">I4s", data, offset)
        if name in (b"cICP", b"gAMA", b"cHRM", b"sRGB"):
            chunks[name] = data[offset + 8:offset + 8 + length]
        if name == b"IDAT":
            break
        offset += length + 12
    return chunks

def make_raster(cell, viewport_name="viewport.png", raster_name="raster.png", source_name="raster-source.json"):
    """Keep the raw viewport PNG, and derive an unscaled drawing crop only with observed bounds."""
    runtime = json.loads((cell / "runtime.json").read_text())
    bounds = runtime.get("rasterBounds")
    if not bounds:
        raise ValueError("drawing bounds unavailable; capture the square drawing interior manually")
    from PIL import Image, PngImagePlugin
    colors = png_color_metadata(cell / viewport_name)
    color_chunks = PngImagePlugin.PngInfo()
    for name, payload in colors.items():
        color_chunks.add(name, payload)
    with Image.open(cell / viewport_name) as original:
        vw, vh = runtime["viewport"]
        sx, sy = original.width / vw, original.height / vh
        if abs(sx - sy) > .02 or abs(sx - runtime["dpr"]) > .02:
            raise ValueError("screenshot scale differs from the reported viewport/DPR; retain original for review")
        x, y, width, height = (bounds[k] for k in ("x", "y", "width", "height"))
        bounds_px = (round(x*sx), round(y*sy), round((x+width)*sx), round((y+height)*sy))
        if (cell / "geometry.json").exists():
            geometry = json.loads((cell / "geometry.json").read_text())
            scaled = (x*sx, y*sy, (x+width)*sx, (y+height)*sy)
            if list(bounds_px) != geometry["deviceCrop"] or any(
                    abs(value - rounded) > 1e-6 for value, rounded in zip(scaled, bounds_px)):
                raise ValueError("Calibration crop is not on integer device-pixel boundaries")
        l, t, r, b = bounds_px
        if not (0 <= l < r <= original.width and 0 <= t < b <= original.height and r-l == b-t):
            raise ValueError("drawing crop is outside the screenshot or nonsquare")
        with (cell / raster_name).open("xb") as out:
            original.crop(bounds_px).save(out, format="PNG", icc_profile=original.info.get("icc_profile"),
                                          pnginfo=color_chunks)
    write(cell / source_name, {"original": viewport_name, "sha256": sha(cell / viewport_name),
                                      "cropPixels": bounds_px, "resampled": False,
                                      "sourceColorChunks": {k.decode():list(v) for k,v in colors.items()}})


def flat_samples(image, target):
    samples = []
    for i, hex_color in enumerate(target["patches"]):
        expected = tuple(bytes.fromhex(hex_color[1:])) + (255,)
        overlay = target["composite"]
        composite = i == overlay["index"]
        if composite:
            top = bytes.fromhex(overlay["color"][1:])
            a = overlay["opacity"]
            expected = tuple(round(lower * (1 - a) + upper * a)
                             for lower, upper in zip(expected, top)) + (255,)
        columns, rows = target["columns"], target["rows"]
        x = int((i % columns + .5) * image.width / columns)
        y = int((i // columns + .5) * image.height / rows)
        observed = image.getpixel((x, y))
        delta = max(abs(a-b) for a,b in zip(observed, expected))
        samples.append({"index":i, "pixel":[x,y], "expectedSrgb":expected, "observed":observed,
                        "maxChannelDelta":delta, "controlledComposite":composite})
    return samples


def analyze_flat(cell, *, convert_profiles=True):
    from PIL import Image, ImageCms, __version__ as pillow_version

    record = json.loads((cell / "flat-target.json").read_text())
    paths = ["flat-raster.png"]
    if record["readback"]["status"] == "CAPTURED":
        paths.append("flat-surface.png")
    result = {"targetVersion":record["definition"]["version"], "paths":{},
              "status":"DIAGNOSTIC_ONLY", "readback":record["readback"]}
    for name in paths:
        path = cell / name
        with Image.open(path) as original:
            rgba = original.convert("RGBA")
            if name == "flat-surface.png" and list(rgba.size) != record["readback"]["dimensions"]:
                raise ValueError("Actual readback dimensions differ from the observed backing store")
            details = {"sha256":sha(path), "dimensions":rgba.size, "originalSamples":flat_samples(rgba,record["definition"]),
                       "sourceColorChunks":{k.decode():list(v) for k,v in png_color_metadata(path).items()}}
            profile_bytes = original.info.get("icc_profile")
            if profile_bytes and convert_profiles:
                profile = ImageCms.ImageCmsProfile(BytesIO(profile_bytes))
                converted = ImageCms.profileToProfile(rgba, profile, ImageCms.createProfile("sRGB"),
                    renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC, outputMode="RGBA")
                derived = cell / (path.stem + "-icc-to-srgb.png")
                with derived.open("xb") as out:
                    # The target space is declared here in metadata, independent of generated ICC timestamps.
                    converted.save(out, format="PNG", icc_profile=None)
                details["conversion"] = {"from":ImageCms.getProfileDescription(profile).strip(),
                    "profileSha256":hashlib.sha256(profile_bytes).hexdigest(), "to":"sRGB",
                    "intent":"relative colorimetric", "pillow":pillow_version, "littleCMS":ImageCms.core.littlecms_version,
                    "png":derived.name, "sha256":sha(derived), "samples":flat_samples(converted,record["definition"])}
            result["paths"][name] = details
    if len(paths) == 2:
        screenshot = result["paths"][paths[0]]
        surface = result["paths"][paths[1]]
        result["directPathDeltas"] = [max(abs(a-b) for a,b in zip(left["observed"],right["observed"]))
            for left,right in zip(screenshot["originalSamples"],surface["originalSamples"])]
        if "conversion" in screenshot and (
                "conversion" in surface or record["readback"].get("colorSpace") == "srgb"):
            result["commonSrgbPathDeltas"] = [max(abs(a-b) for a,b in zip(left["observed"],right["observed"]))
                for left,right in zip(screenshot["conversion"]["samples"],
                    surface.get("conversion",{}).get("samples",surface["originalSamples"]))]
    write(cell / "flat-analysis.json", result)


def compare_flat_pair(folder, browser):
    analyses = [json.loads((folder / f"{browser}-{c}/flat-analysis.json").read_text()) for c in "ab"]
    screenshots = [analysis["paths"]["flat-raster.png"] for analysis in analyses]
    def deltas(left, right):
        return [max(abs(a-b) for a,b in zip(x["observed"],y["observed"])) for x,y in zip(left,right)]
    return {"status":"DIAGNOSTIC_ONLY",
            "originalPatchDeltas":deltas(*(image["originalSamples"] for image in screenshots)),
            "commonSrgbPatchDeltas":deltas(*(image["conversion"]["samples"] for image in screenshots))
                if all("conversion" in image for image in screenshots) else None}


def capture_browsers(folder, port, selected, calibration=False, policy=False):
    manual(folder, port)
    for browser in (BROWSERS if selected == "all" else (selected,)):
        try:
            with (folder / f"{browser}-driver.log").open("x") as log:
                child = subprocess.run(["node", ROOT / "react-canvas/capture.mjs", str(folder),
                                        f"http://127.0.0.1:{port}", browser, *(["raster-policy" if policy else "calibration"] if calibration else [])],
                                       stdout=log, stderr=subprocess.STDOUT, timeout=300, check=False)
            status = child.returncode
        except (OSError, subprocess.TimeoutExpired) as error:
            status = str(error)
        write(folder / f"{browser}-process.json", {"status": status})
        for candidate in ("a", "b"):
            cell = folder / f"{browser}-{candidate}"
            if (cell / "viewport.png").exists():
                try:
                    make_raster(cell)
                    if calibration:
                        make_raster(cell, "flat-viewport.png", "flat-raster.png", "flat-raster-source.json")
                        analyze_flat(cell,convert_profiles=not policy)
                        if browser == "safari":
                            make_raster(cell,"white-viewport.png","white-raster.png","white-raster-source.json")
                        if policy:
                            for stem in ("blank-1","blank-2","css-color"):
                                make_raster(cell,f"{stem}-viewport.png",f"{stem}-raster.png",f"{stem}-raster-source.json")
                except (OSError, ValueError, ImportError, TypeError, KeyError) as error:
                    write(cell / "raster-blocker.json", {"reason": str(error), "status": "NEEDS_MANUAL_CAPTURE"})
    print("Review the timestamped validation directory and cell failure or raster-blocker files. See benchmarks/README.md for the manual fallback.")


def main():
    if len(sys.argv)>1 and sys.argv[1]=="physical-import":
        from physical_timing import main as physical_main
        physical_main(sys.argv[2:])
        return
    if len(sys.argv) > 1 and sys.argv[1] in ("device-preflight", "device-import"):
        from device_inventory import main as device_main
        device_main(sys.argv[1:])
        return
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", choices=("preflight", "smoke", "renderer", "raster", "timing", "validate", "all", "capture", "calibration", "raster-policy"))
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--session", help="Existing session name for validate or capture")
    parser.add_argument("--browser", choices=(*BROWSERS, "all"), help="Actual browser for capture")
    parser.add_argument("--conditions", type=Path, help="Optional owner-authored calibration condition JSON")
    parser.add_argument("--attempt", help="Validate a capture attempt within an existing session")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("invalid port")
    now = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    if args.browser and args.stage not in ("capture", "calibration", "raster-policy"):
        parser.error("--browser is only for capture, calibration or raster-policy")
    if args.stage == "raster-policy" and args.browser not in (None,"safari"):
        parser.error("raster-policy targets actual Safari only")
    if args.attempt and (args.stage != "validate" or not re.fullmatch(r"capture-[0-9TZ]+", args.attempt)):
        parser.error("--attempt requires validate and a generated capture attempt name")
    if args.stage == "validate":
        folder = existing_session(args.session)
        if args.attempt:
            attempt = folder / args.attempt
            if not attempt.is_dir() or attempt.resolve().parent != folder.resolve():
                parser.error("invalid capture attempt")
            folder = attempt
        out = folder / f"validation-{now}"
        out.mkdir()
        validate(folder, out)
        print(out / "validation.json")
        return
    if args.conditions and args.stage not in ("calibration","raster-policy"):
        parser.error("--conditions is only for calibration or raster-policy")
    conditions = json.loads(args.conditions.read_text()) if args.conditions else {}
    if not isinstance(conditions, dict):
        parser.error("--conditions must contain a JSON object")
    if args.session and args.stage != "capture":
        parser.error("--session is only for validate or capture")
    source = existing_session(args.session) if args.session else None
    folder = source / f"capture-{now}" if source else RESULTS / f"session-{now}"
    folder.mkdir(parents=True)
    print(f"Evidence path: {folder}", flush=True)
    try:
        if source:
            reuse_session(source, folder, args.port)
        else:
            preflight(folder, args.port)
        if args.stage == "preflight":
            return
        if args.stage in ("calibration","raster-policy"):
            policy = args.stage == "raster-policy"
            config = {"schema":"calibration-v2", "ownerConditions":conditions,
                "requestedBrowser":"safari" if policy else args.browser or "all",
                "safariProfile":SAFARI_OFFSET_PROFILE,"protocol":"v1", "scope":"prerequisite only"}
            if policy:
                config["rasterPolicy"] = RASTER_POLICY_REVISION
            write(folder / "calibration.json",config)
        with server(folder, args.port):
            if args.stage in {"smoke", "all"}:
                env = {**os.environ, "DB_BENCH_URL": f"http://127.0.0.1:{args.port}",
                       "DB_SMOKE_OUTPUT_DIR": str(folder)}
                with (folder / "smoke.log").open("x") as log:
                    subprocess.run(["node", ROOT / "react-canvas/smoke.mjs"], env=env,
                                   stdout=log, stderr=subprocess.STDOUT, timeout=180, check=args.stage == "smoke")
            if args.stage == "raster-policy":
                capture_browsers(folder,args.port,"safari",calibration=True,policy=True)
            elif args.stage in ("capture", "calibration"):
                capture_browsers(folder, args.port, args.browser or "all", args.stage == "calibration")
            elif args.stage != "smoke":
                manual(folder, args.port)
                input(f"Complete the {args.stage} manual collection before pressing Return to stop the owned server. ")
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError, EOFError) as error:
        write(folder / "failure.json", {"stage": args.stage, "error": str(error), "status": "BLOCKED_OR_FAILED"})
        raise
    finally:
        if args.stage != "preflight":
            out = folder / f"validation-{now}"
            out.mkdir()
            validate(folder, out)


if __name__ == "__main__":
    main()
