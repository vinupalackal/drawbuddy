"""Generate versioned synthetic fixtures and an integrity manifest."""
import argparse
import hashlib
import json
from pathlib import Path
import random

SEED = 63209
TIERS = (100, 500, 1000, 10000)
PALETTE = ("#243d8f", "#bd4492", "#17866d", "#e79839")


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=True).encode()


def fixture(size, count, seed=SEED):
    rng = random.Random(seed)
    strokes = []
    for i in range(count):
        x, y = rng.randrange(40, size - 100), rng.randrange(40, size - 100)
        samples = 60 if count == 500 else (8 if i % 2 else 60)
        points = [
            [x + j, y + 2 * (j % 11), (j * 13 + i * 5) % 101, i * 600 + j * 8]
            for j in range(samples)
        ]
        strokes.append({
            "tool": "erase" if i % 13 == 12 else "ink",
            "color": PALETTE[i % len(PALETTE)],
            "width": (2, 5, 9, 15)[i % 4],
            "points": points,
        })
    return {"schema": 1, "width": size, "height": size, "strokes": strokes}


def protected_reference_fixture():
    """Interior pixel probes with no dependency on antialiasing tolerances."""
    strokes = [
        {"tool": "ink", "color": "#243d8f", "width": 40, "points": [[1024, 1024, 50, 0]]},
        {"tool": "erase", "color": "#243d8f", "width": 16, "points": [[1024, 1024, 50, 8]]},
    ]
    return {
        "schema": 1, "width": 2048, "height": 2048, "strokes": strokes,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    entries = []
    for count in TIERS:
        size = 4096 if count == 10000 else 2048
        data = canonical(fixture(size, count))
        name = f"ink-{size}-{count}.json"
        (args.output / name).write_bytes(data)
        entries.append({
            "id": name[:-5], "file": name, "sha256": hashlib.sha256(data).hexdigest(),
            "width": size, "height": size, "strokes": count, "candidates": ["A", "B1"],
        })
    editable = fixture(2048, 100)
    variants = {
        "backup-valid.json": canonical(editable),
        "backup-unsupported.json": canonical({**editable, "schema": 2}),
        "backup-malformed.json": b'{"schema":1,',
    }
    variants["reference-erase.json"] = canonical(protected_reference_fixture())
    variant_hashes = {}
    for name, data in variants.items():
        (args.output / name).write_bytes(data)
        variant_hashes[name] = hashlib.sha256(data).hexdigest()
    manifest = {"fixtureVersion": 1, "generator": "generate.py/v1", "seed": SEED,
                "entries": entries, "backupHashes": variant_hashes,
                "viewportCases": [{"id": "base", "zoom": 1, "pan": 0, "dpr": 1},
                                  {"id": "dense", "zoom": 1, "pan": 0, "dpr": 2},
                                  {"id": "transformed", "zoom": 1.25, "pan": 20, "dpr": 2}],
                "referenceProbe": {
                    "file": "reference-erase.json", "viewport": "base",
                    "background": "#ffffff", "guide": "#d9def0",
                    "guideYRange": [0.45, 0.55],
                    "samples": [[1024, 1024, "#d9def0"], [1036, 1024, "#243d8f"], [1024, 900, "#ffffff"]],
                }}
    (args.output / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    main()
