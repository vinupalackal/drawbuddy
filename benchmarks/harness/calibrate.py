"""Synthetic calibration only. This is not a candidate parity verdict."""
import json
from pathlib import Path


def compare(reference, observed, logical_equal=True, width=16, height=16):
    if (width, height) != (16, 16):
        return ["dimensions"], {}
    if not logical_equal:
        return ["semantic mismatch"], {}
    interior = {(x, y) for x, y in reference if all(
        (x + dx, y + dy) in reference for dx in (-1, 0, 1) for dy in (-1, 0, 1)
    )}
    allowed = {(x + dx, y + dy) for x, y in reference
               for dx in (-1, 0, 1) for dy in (-1, 0, 1)}
    outside = observed.keys() - allowed
    missing = interior - observed.keys()
    delta = max((abs(a - b) for point in interior & observed.keys()
                 for a, b in zip(reference[point], observed[point])), default=0)
    problems = []
    if outside:
        problems.append("outside edge mask")
    if missing:
        problems.append("missing interior")
    if delta > 2:
        problems.append("interior channel deviation")
    return problems, {"outside": len(outside), "missingInterior": len(missing), "maxInteriorDelta": delta}


def calibrate():
    ink, guide = (36, 61, 143, 255), (217, 222, 240, 255)
    ref = {(x, y): ink for x in range(4, 11) for y in range(4, 11)}
    ref[(7, 7)] = guide  # An erased pixel reveals the protected reference.
    cases = [
        ("identical", ref, True, True, 16),
        ("edge-antialias", {**ref, (3, 7): (36, 61, 143, 60)}, True, True, 16),
        ("edge-variation", {k: v for k, v in ref.items() if k != (4, 7)}, True, True, 16),
        ("interior-plus-two", {**ref, (6, 6): (38, 61, 143, 255)}, True, True, 16),
        ("missing-object", {}, False, True, 16),
        ("additional-object", {**ref, (14, 14): ink, (14, 13): ink}, False, False, 16),
        ("incorrect-semantics", ref, False, False, 16),
        ("wrong-color", {**ref, (6, 6): (39, 61, 143, 255)}, False, True, 16),
        ("unerased-guide", {**ref, (7, 7): ink}, False, True, 16),
        ("wrong-width", ref, False, True, 17),
        ("outside-pixel", {**ref, (2, 7): ink}, False, True, 16),
        ("displaced-stroke", {(x + 2, y): v for (x, y), v in ref.items()}, False, True, 16),
    ]
    results = []
    for name, observed, expected, logical_equal, width in cases:
        reasons, deviations = compare(ref, observed, logical_equal, width)
        actual = not reasons
        results.append({"case": name, "expected": expected, "actual": actual,
                        "classificationCorrect": expected == actual, "reasons": reasons,
                        "deviations": deviations})
    return {"kind": "synthetic-only", "reference": "16x16 opaque ink square with protected guide probe",
            "startingTolerance": {"interiorChannelLevels": 2, "edgePixels": 1, "outsidePixels": 0},
            "cases": results}


if __name__ == "__main__":
    evidence = calibrate()
    assert all(row["classificationCorrect"] for row in evidence["cases"])
    out = Path(__file__).resolve().parents[1] / "results" / "synthetic-calibration.json"
    out.write_text(json.dumps(evidence, indent=2) + "\n")
