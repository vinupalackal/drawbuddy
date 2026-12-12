"""Portable DB-D19 prerequisite inventory and append-only import."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = "drawbuddy-device-inventory-v1"
MAX_BYTES = 65536
OWNER_FIELDS = {
    "manufacturer", "model", "osVersion", "browserVersion", "refreshHz",
    "inputAccessories", "applePencil", "powerMode", "thermalConditions",
    "viewport", "browserZoomPercent", "devicePixelRatio", "networkConditions",
}
DESKTOP_FIELDS = {
    "architecture", "manufacturer", "model", "cpu", "logicalCores", "physicalCores",
    "memoryBytes", "osVersion", "osBuild", "gpu", "graphicsApis", "displayResolution",
    "refreshHz", "devicePixelRatio", "power", "inputAccessories",
}
MOBILE_FIELDS = {
    "userAgent", "viewport", "screen", "devicePixelRatio", "maxTouchPoints",
    "coarsePointer", "finePointer", "hover", "canvas2d", "webgl", "webgl2",
    "wasm", "indexedDB", "serviceWorker", "webLocks", "secureContext", "storageEstimate",
    "persistentStorageApi", "webgpu",
}
PLATFORMS = ("Darwin", "Darwin", "Linux", "Windows", "iPadOS", "Android", "iOS")
SENSITIVE = re.compile(
    r"https?://|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?:password|serial number|bearer|api[_ -]?key)\s*[:=]|"
    r"\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b|(?:/Users/|/home/|[A-Z]:\\Users\\)", re.I,
)


def read_json(path):
    with path.open("rb") as source:
        data = source.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Inventory exceeds size limit")
    def unique(fields):
        result = {}
        for key, value in fields:
            if key in result:
                raise ValueError("Duplicate JSON object key")
            result[key] = value
        return result
    return json.loads(data, object_pairs_hook=unique,
                      parse_constant=lambda _: (_ for _ in ()).throw(ValueError("Nonfinite JSON value"))), data


def roles():
    inventory = json.loads((ROOT / "results/device-coverage.json").read_text())
    return {role: (PLATFORMS[int(role[-2:]) - 1], tuple(host["approvedBrowsers"]))
            for role, host in inventory["hosts"].items()}


def run(*args):
    try:
        result = subprocess.run(args, capture_output=True, text=True, timeout=12, check=False)
        return result.stdout.strip() if result.returncode == 0 else ""
    except (OSError, subprocess.SubprocessError, UnicodeError):
        return ""


def read_system(path):
    try:
        return Path(path).read_text().strip()
    except (OSError, UnicodeError):
        return None


def number(value):
    try:
        return int(value)
    except (ValueError, TypeError):
        return None


def version(text):
    match = re.search(r"\b(\d+(?:\.\d+)+)\b", text)
    return match[1] if match else None


def object_output(raw):
    try:
        parsed = json.loads(raw)
    except (TypeError, ValueError):
        return {}
    return parsed if isinstance(parsed, dict) else {}


def mac_observations(run=run):
    def sysctl(name):
        return run("sysctl", "-n", name) or None
    power = run("pmset", "-g", "batt").split("\n")[0]
    raw = run("system_profiler", "SPDisplaysDataType", "-json")
    displays = object_output(raw).get("SPDisplaysDataType", [])
    # Select fields individually. The full profiler payload can contain display identifiers.
    return {
        "manufacturer": "Apple", "model": sysctl("hw.model"), "cpu": sysctl("machdep.cpu.brand_string"),
        "physicalCores": number(sysctl("hw.physicalcpu")), "logicalCores": number(sysctl("hw.logicalcpu")),
        "memoryBytes": number(sysctl("hw.memsize")), "osVersion": run("sw_vers", "-productVersion") or None,
        "osBuild": run("sw_vers", "-buildVersion") or None,
        "gpu": [g["sppci_model"] for g in displays if g.get("sppci_model")] or None,
        "graphicsApis": [g["spdisplays_metal"] for g in displays if g.get("spdisplays_metal")] or None,
        "displayResolution": [d["_spdisplays_pixels"] for g in displays
                              for d in g.get("spdisplays_ndrvs", []) if d.get("_spdisplays_pixels")] or None,
        "refreshHz": [float(hz) for g in displays for d in g.get("spdisplays_ndrvs", [])
                      for hz in re.findall(r"([\d.]+)\s*Hz", d.get("_spdisplays_resolution", ""))] or None,
        "power": "AC" if "AC Power" in power else ("Battery" if "Battery Power" in power else None),
    }


def linux_observations(run=run, read=read_system):
    cpu = (read("/proc/cpuinfo") or "").splitlines()
    fields = dict(tuple(part.strip() for part in line.split(":", 1)) for line in cpu if ":" in line)
    mem = re.search(r"^MemTotal:\s+(\d+)\s+kB", read("/proc/meminfo") or "", re.M)
    os_release = re.search(r'^PRETTY_NAME="?([^"\n]+)', read("/etc/os-release") or "", re.M)
    xrandr = run("xrandr", "--current")
    supply = Path("/sys/class/power_supply")
    power = [read(str(p / "online")) for p in supply.glob("*") if read(str(p / "type")) == "Mains"]
    active = re.findall(r"^\s+(\d+x\d+)\s+[^\n]*?([\d.]+)\*", xrandr, re.M)
    cpu_rows = run("lscpu", "-p=Core,Socket").splitlines()
    cores = {row for row in cpu_rows if re.fullmatch(r"\d+,\d+", row)}
    return {
        "manufacturer": read("/sys/class/dmi/id/sys_vendor"), "model": read("/sys/class/dmi/id/product_name"),
        "cpu": fields.get("model name") or fields.get("Hardware"), "logicalCores": os.cpu_count(),
        "physicalCores": len(cores) or None, "memoryBytes": int(mem[1])*1024 if mem else None,
        "osVersion": os_release[1] if os_release else None, "osBuild": platform.release(),
        "gpu": [line.split(": ",1)[-1] for line in run("lspci").splitlines()
                if any(kind in line for kind in ("VGA compatible controller", "3D controller", "Display controller"))] or None,
        "displayResolution": [resolution for resolution, _ in active] or None,
        "refreshHz": [float(hz) for _, hz in active] or None,
        "power": ("AC" if "1" in power else "Mains offline") if power else None,
        "graphicsApis": [line for line in run("glxinfo", "-B").splitlines()
                         if line.startswith(("OpenGL version string:", "OpenGL core profile version string:"))] or None,
    }


WINDOWS_QUERY = r"""
$ErrorActionPreference = 'Stop'
$c = Get-CimInstance Win32_ComputerSystem
$o = Get-CimInstance Win32_OperatingSystem
$p = @(Get-CimInstance Win32_Processor)
$g = @(Get-CimInstance Win32_VideoController)
$browsers = @{}
foreach ($name in @('Chrome','Edge')) {
  $file = if ($name -eq 'Chrome') { 'chrome.exe' } else { 'msedge.exe' }
  $relative = if ($name -eq 'Chrome') { 'Google\Chrome\Application\chrome.exe' } else { 'Microsoft\Edge\Application\msedge.exe' }
  $roots = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA)
  $paths = @($roots | Where-Object { $_ } | ForEach-Object { Join-Path $_ $relative })
  foreach ($hive in @('HKLM','HKCU')) {
    $entry = Get-ItemProperty -LiteralPath "${hive}:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$file" -ErrorAction SilentlyContinue
    if ($entry.'(default)') { $paths += $entry.'(default)' }
  }
  $app = $paths | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
  if ($app) { $browsers[$name] = (Get-Item -LiteralPath $app).VersionInfo.ProductVersion }
}
$power = if (Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue) {
  'Battery detected, AC state unverified'
} else { $null }
@{
 manufacturer=$c.Manufacturer; model=$c.Model; memoryBytes=$c.TotalPhysicalMemory;
 osVersion=$o.Version; osBuild=$o.BuildNumber;
 cpu=(@($p.Name) -join ' / '); logicalCores=$c.NumberOfLogicalProcessors;
 physicalCores=($p | Measure-Object NumberOfCores -Sum).Sum;
 gpu=@($g.Name); displayResolution=@($g | Where-Object {$_.CurrentHorizontalResolution -and $_.CurrentVerticalResolution} |
  ForEach-Object {"$($_.CurrentHorizontalResolution)x$($_.CurrentVerticalResolution)"});
 refreshHz=@($g.CurrentRefreshRate | Where-Object { $_ -gt 1 });
 inputAccessories=@(foreach ($class in @('Win32_Keyboard','Win32_PointingDevice')) {
  Get-CimInstance -ClassName $class -ErrorAction SilentlyContinue | ForEach-Object {$_.Name}
 });
 power=$power;
 browsers=$browsers
} | ConvertTo-Json -Compress -Depth 4
"""


def windows_observations(run=run):
    raw = run("powershell.exe", "-NoProfile", "-NonInteractive", "-Command", WINDOWS_QUERY)
    data = object_output(raw)
    browsers = data.pop("browsers", {})
    return {key: value for key, value in data.items() if key in DESKTOP_FIELDS}, browsers


def installed_browsers(system, names):
    if system == "Darwin":
        return {name: version(run("/usr/libexec/PlistBuddy", "-c", "Print CFBundleShortVersionString",
                "/Applications/" + ("Google Chrome" if name == "Chrome" else name) +
                ".app/Contents/Info.plist")) for name in names}
    if system == "Linux":
        choices = {"Chrome": ("google-chrome", "google-chrome-stable"), "Firefox": ("firefox",)}
        return {name: next((v for exe in choices[name] if shutil.which(exe)
                                if (v := version(run(exe, "--version")))), None) for name in names}
    return {}


def scalar(value):
    if value is None or isinstance(value, (bool, int)):
        return
    if isinstance(value, float) and abs(value) < float("inf"):
        return
    if isinstance(value, str) and 0 < len(value) <= 512 and not SENSITIVE.search(value) and all(
            ord(ch) >= 32 and ord(ch) != 127 for ch in value):
        return
    raise ValueError("Invalid or sensitive inventory value")


def field_map(data, allowed):
    if not isinstance(data, dict) or not data.keys() <= allowed:
        raise ValueError("Unknown inventory field")
    for value in data.values():
        if isinstance(value, list):
            if len(value) > 32:
                raise ValueError("Too many field values")
            for item in value:
                scalar(item)
        else:
            scalar(value)


def validate(record):
    expected = {"schema", "decision", "role", "collectedAt", "source", "platform", "observed",
                "browserIdentities", "ownerProvided", "physicalAccess", "missing", "blockers"}
    if not isinstance(record, dict) or record.keys() != expected:
        raise ValueError("Invalid inventory schema fields")
    role = record["role"]
    if record["schema"] != SCHEMA or record["decision"] != "DB-D19" or role not in roles():
        raise ValueError("Unknown schema, decision or approved role")
    system, browsers = roles()[role]
    mobile = system in PLATFORMS[4:]
    if record["physicalAccess"] != "UNVERIFIED" or record["platform"] != system or record["source"] != (
            "browser-capability-page" if mobile else "desktop-local-probe"):
        raise ValueError("Source, platform or access assertion is invalid")
    timestamp = record["collectedAt"]
    if not isinstance(timestamp, str) or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z", timestamp):
        raise ValueError("UTC collection timestamp is required")
    datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    field_map(record["observed"], MOBILE_FIELDS if mobile else DESKTOP_FIELDS)
    field_map(record["browserIdentities"], set(browsers))
    if set(record["browserIdentities"]) != set(browsers) or any(
            value is not None and (not isinstance(value, str) or version(value) != value)
            for value in record["browserIdentities"].values()):
        raise ValueError("Record each approved browser version or null")
    field_map(record["ownerProvided"], OWNER_FIELDS)
    if mobile:
        numeric = {"devicePixelRatio", "maxTouchPoints"}
        dimensions = {"viewport", "screen"}
        for key, value in record["observed"].items():
            if value is None:
                continue
            if key in numeric and (type(value) not in (int, float) or value < 0):
                raise ValueError("Invalid numeric browser observation")
            if key in dimensions and (not isinstance(value, list) or len(value) != 2 or
                                      any(type(n) is not int or n < 1 for n in value)):
                raise ValueError("Invalid browser dimensions")
            if key == "userAgent" and not isinstance(value, str):
                raise ValueError("Invalid user agent observation")
            if key not in numeric | dimensions | {"userAgent"} and type(value) is not bool:
                raise ValueError("Capability observations must be boolean or null")
    pencil = record["ownerProvided"].get("applePencil")
    if pencil is not None and (role != "DB-DEV-05" or pencil not in ("AVAILABLE","UNAVAILABLE","UNVERIFIED")):
        raise ValueError("Apple Pencil input is conditional on the iPad role")
    if record["missing"] != missing_fields(record) or record["blockers"] != blockers(record):
        raise ValueError("Missing fields or blockers do not match observations")


def missing_fields(record):
    expected = MOBILE_FIELDS if record["source"] == "browser-capability-page" else DESKTOP_FIELDS
    missing = [f"observed.{key}" for key in expected if record["observed"].get(key) in (None, "", [])]
    missing += [f"browserIdentities.{name}" for name,v in record["browserIdentities"].items() if not v]
    if record["source"] == "browser-capability-page":
        fields = {"manufacturer", "model", "osVersion", "browserVersion", "refreshHz", "inputAccessories"}
        if record["role"] == "DB-DEV-05" and record["ownerProvided"].get("applePencil") in (None, "UNVERIFIED"):
            missing.append("ownerProvided.applePencil")
        missing += [f"ownerProvided.{key}" for key in fields if not record["ownerProvided"].get(key)]
    return sorted(missing)


def blockers(record):
    reasons = ["PHYSICAL_ACCESS_REVIEW_REQUIRED", "FUNCTIONAL_VERIFICATION_NOT_RUN"]
    if record["source"] == "browser-capability-page" and record["observed"].get("secureContext") is not True:
        reasons.append("SECURE_CONTEXT_NOT_OBSERVED")
    return reasons


def collect(role, owner):
    system, names = roles()[role]
    if platform.system() != system or system not in PLATFORMS[:4]:
        raise ValueError("Desktop host OS does not match the role")
    if system == "Windows":
        observed, found = windows_observations()
    else:
        observed = mac_observations() if system == "Darwin" else linux_observations()
        found = installed_browsers(system, names)
    observed["architecture"] = platform.machine()
    record = {"schema":SCHEMA, "decision":"DB-D19", "role":role, "platform":system,
              "collectedAt":datetime.now(timezone.utc).isoformat().replace("+00:00","Z"),
              "source":"desktop-local-probe", "observed":observed,
              "browserIdentities":{name:version(found.get(name) or "") for name in names},
              "ownerProvided":owner, "physicalAccess":"UNVERIFIED"}
    record.update(missing=missing_fields(record), blockers=blockers(record))
    validate(record)
    return record


def import_inventory(source, folder):
    record, data = read_json(source)
    validate(record)
    digest = hashlib.sha256(data).hexdigest()
    role_dir = folder / record["role"]
    role_dir.mkdir(parents=True, exist_ok=True)
    destination = role_dir / f"{digest}.json"
    metadata = role_dir / f"{digest}.provenance"
    try:
        with destination.open("xb") as out:
            out.write(data)
    except FileExistsError:
        if destination.read_bytes() != data:
            raise ValueError("Existing evidence hash does not match stored bytes")
    provenance = {"sha256":digest, "source":record["source"], "collectedAt":record["collectedAt"],
                  "physicalAccess":"UNVERIFIED"}
    try:
        with metadata.open("x") as out:
            json.dump({**provenance, "importedAt":datetime.now(timezone.utc).isoformat()}, out, indent=2)
    except FileExistsError:
        prior = json.loads(metadata.read_text())
        if any(prior.get(key) != value for key, value in provenance.items()):
            raise ValueError("Existing evidence provenance does not match")
    return destination


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    gather = sub.add_parser("device-preflight")
    gather.add_argument("--role", required=True, choices=tuple(role for role, (system, _) in roles().items() if system in PLATFORMS[:4]))
    gather.add_argument("--owner-input", type=Path)
    gather.add_argument("--out", required=True, type=Path)
    importer = sub.add_parser("device-import")
    importer.add_argument("source", type=Path)
    args = parser.parse_args(argv)
    try:
        if args.action == "device-import":
            print(import_inventory(args.source, ROOT / "results/device-inventory"))
        else:
            owner = read_json(args.owner_input)[0] if args.owner_input else {}
            record = collect(args.role,owner)
            with args.out.open("x", encoding="utf-8") as out:
                json.dump(record,out,indent=2)
            print(args.out)
    except (OSError, ValueError, TypeError, KeyError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
